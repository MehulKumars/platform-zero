---
title: Addresses
goal: Keep a screen's state in the address, so it can be shared, reloaded and gone back to.
min: 20
v: 2
needs: dom/events
---
You filter a bike shop's list down to cargo bikes and send the link to a friend. They see every bike. The filter lived in a variable, and variables don't travel. Addresses do.

@anatomy text What's in an address
https://bikes.example/hire?colour=red&day=2#map
== part /hire :: Path | Which page.
== part ?colour=red&day=2 :: Query | Pairs of `name=value`, joined with `&`.
== part #map :: Hash | A spot in the page. Never sent to the server.
@end

`new URL(text)` takes an address apart for you.

@predict js What does this print?
const url = new URL('https://bikes.example/hire?colour=red&colour=blue&day=2#map');

console.log(url.pathname);
console.log(url.searchParams.get('colour'));
console.log(url.searchParams.getAll('colour').length);
console.log(url.searchParams.get('day') + 1);
console.log(url.hash);
== options
/hire\nred\n2\n21\n#map
/hire\nblue\n2\n3\nmap
/hire?colour=red\nred\n1\n21\n#map
== output
/hire
red
2
21
#map
== why
The **path** names the page. The **query** after `?` holds `name=value` pairs, and a name can repeat: `get` returns the first, `getAll` returns all. Values are always strings, so `'2' + 1` is `'21'`. The part after `#`, the **hash**, is never sent to the server.
@end

Every value you read from an address is a string, so `'2' + 1` is `'21'`.

@word ~query :: The part of an address after `?`, holding `name=value` pairs.
@word ~hash :: The part of an address from `#` onwards.

## Building an address safely

Some characters have a job in an address. `?` starts the query, `&` separates pairs, `#` starts the hash and `/` separates parts of the path.

@pic A name with an ampersand, glued in with +
<svg viewBox="0 0 460 150">
  <text class="code" x="230" y="30">?q=fish&amp;chips</text>
  <path d="M230 44v20M110 64h240M110 64v16M350 64v16"/>
  <rect class="bad" x="30" y="80" width="160" height="50" rx="10"/>
  <text class="code" x="110" y="111">q = fish</text>
  <rect class="bad" x="270" y="80" width="160" height="50" rx="10"/>
  <text class="code" x="350" y="111">chips = ""</text>
</svg>
== alt
The text fish and chips with an ampersand is read as two pairs: q equals fish, and an empty pair called chips.
@end

A value that holds one of these has to be **encoded**, written as `%` and a code, or it gets cut apart.

@fill js Build a query that survives spaces and symbols.
== code
const params = new [[URLSearchParams]]();
params.[[set]]('q', 'fish & chips');
params.set('page', 2);
console.log(`/search?${params}`);
== output
/search?q=fish+%26+chips&page=2
== why
`URLSearchParams`, the object behind `url.searchParams`, encodes each value. `set` replaces what's under a name, and `append` adds another value under the same name.
@end

### One part of a path

`URLSearchParams` only handles the query. For one part of a path, such as a name typed by a user, use `encodeURIComponent`. `decodeURIComponent` turns it back.

@predict js A shop has a category called "AC/DC". What do these print?
const name = 'AC/DC';
const plain = new URL(`https://shop.example/bands/${name}`);
const safe = new URL(`https://shop.example/bands/${encodeURIComponent(name)}`);

console.log(plain.pathname.split('/').length);
console.log(safe.pathname);
console.log(decodeURIComponent(safe.pathname.split('/')[2]));
== output
4
/bands/AC%2FDC
AC/DC
== why
Unencoded, the slash in the name splits the path into an extra part: `''`, `bands`, `AC`, `DC`. Encoded, it stays one part, and whoever reads it decodes it back.
@end

## Changing the address without loading

Each tab keeps a list of **entries**, the places you've been, with a marker on the one you're looking at. **Back** moves the marker left and **Forward** moves it right. The **History API** lets your script change that list without loading anything.

@pic The list behind the Back button
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="34" width="120" height="50" rx="10"/>
  <text class="code" x="70" y="65">/</text>
  <rect class="main" x="170" y="34" width="120" height="50" rx="10"/>
  <text class="code" x="230" y="65">/bikes</text>
  <rect class="box" x="330" y="34" width="120" height="50" rx="10"/>
  <text class="code" x="390" y="65">/bikes/7</text>
  <path d="M130 59h40M290 59h40M230 116v-28"/>
  <path class="solid" d="M222 94l8-10 8 10z"/>
  <text class="soft" x="230" y="138">you are here</text>
  <text class="soft" x="70" y="20">Back</text>
  <text class="soft" x="390" y="20">Forward</text>
</svg>
== alt
Three entries in a row. The marker is on the middle one, with Back to the left and Forward to the right.
@end

@anatomy js Adding an entry
history.pushState(null, "", "/bikes/7");
== part pushState :: Add | A new entry after the marker. `replaceState` rewrites the current one.
== part null :: State | Your own data, copied and stored with the entry.
== part "" :: Unused | Always pass an empty string.
== part "/bikes/7" :: Address | Must be on the same origin.
@end

Neither call loads a page, draws anything or fires an event. `popstate` fires on `window` when the marker moves, by Back or Forward for example.

@walk js Push, push, replace, Back
The tab starts on `/`. The last entry in the row is the newest.
== code
history.pushState(null, '', '/bikes');
history.pushState(null, '', '/bikes/7');
history.replaceState(null, '', '/bikes/7?day=2');
history.back();
== step 1
| row entries: / | /bikes
| current = /bikes
`pushState` adds an entry and moves the marker to it. The address bar changes and the screen doesn't.
== step 2
| row entries: / | /bikes | /bikes/7
| current = /bikes/7
A second push: the marker was at the end, so the new entry goes after it.
== step 3
| ask: How many entries are there after the replace? :: 3 | 4 | 1
| row entries: / | /bikes | /bikes/7?day=2
| current = /bikes/7?day=2
`replaceState` rewrote the last entry, so choosing a day didn't add a step to go back through.
== step 4
| current = /bikes
The marker moves one to the left and `popstate` fires. Nothing was removed: Forward would return to the third entry, unless a new push threw it away first.
@end

@code js Model the history list
Write `run(ops)`. The list starts as `['/']` with the marker on it. Each op is `['push', url]`, `['replace', url]`, `['back']` or `['forward']`. Back and forward do nothing at the ends. Return `{ entries, current }`, where `current` is the address under the marker.
== starter
function run(ops) {
  const entries = ['/'];
  let at = 0;
  return { entries, current: entries[at] };
}
== solution
function run(ops) {
  const entries = ['/'];
  let at = 0;
  for (const [what, url] of ops) {
    if (what === 'push') {
      entries.splice(at + 1);
      entries.push(url);
      at++;
    } else if (what === 'replace') {
      entries[at] = url;
    } else if (what === 'back') {
      at = Math.max(0, at - 1);
    } else {
      at = Math.min(entries.length - 1, at + 1);
    }
  }
  return { entries, current: entries[at] };
}
== tests
check("push", run([["push", "/a"]]), { entries: ["/", "/a"], current: "/a" });
check("replace keeps the length", run([["push", "/a"], ["replace", "/b"]]), { entries: ["/", "/b"], current: "/b" });
check("back keeps the entries", run([["push", "/a"], ["back"]]), { entries: ["/", "/a"], current: "/" });
check("back at the start", run([["back"], ["back"]]), { entries: ["/"], current: "/" });
check("forward at the end", run([["push", "/a"], ["forward"]]), { entries: ["/", "/a"], current: "/a" });
check("a push after back drops what was ahead", run([["push", "/a"], ["push", "/b"], ["back"], ["back"], ["push", "/c"]]), { entries: ["/", "/c"], current: "/c" });
check("replace in the middle", run([["push", "/a"], ["push", "/b"], ["back"], ["replace", "/x"], ["forward"]]), { entries: ["/", "/x", "/b"], current: "/b" });
== wrong
function run(ops) {
  const entries = ['/'];
  let at = 0;
  for (const [what, url] of ops) {
    if (what === 'push') {
      entries.push(url);
      at = entries.length - 1;
    } else if (what === 'replace') entries[at] = url;
    else if (what === 'back') at = Math.max(0, at - 1);
    else at = Math.min(entries.length - 1, at + 1);
  }
  return { entries, current: entries[at] };
}
== hint
Keep `at`, the position of the marker. Which ops change the list, and which only change `at`?
== hint
Before pushing, cut off everything after `at`: `entries.splice(at + 1)`.
== why
The rule people miss is the cut. After going back twice and clicking something new, the old "forward" pages are gone.
@end

@why Why scripts may edit history
When a page redraws itself instead of loading new ones, two browser habits break: Back leaves the whole site, and copying the address gives a link to the front page. The History API hands scripts the list so they can keep those promises. You can change only your own origin's addresses.
@end

## A filter you can share

Now the bike list from the start. The address holds the filter, the page reads it when it opens, and writes it when you change the menu.

@flow One place that says which filter is on
== between Address | Page
== steps
1 > 2 read ?type= on start
2 . draws the list
2 > 1 replaceState on change
@end

`location.search` is the query of the current address, such as `?type=cargo`.

@web html A filter you can share
The page opens from a shared link ending in `?type=cargo`. Show that filter in the menu and the list. When the menu changes, update the address, and leave `type` out for **All**.
== file app.js
const bikes = [
  { name: 'Dash', type: 'city' },
  { name: 'Hauler', type: 'cargo' },
  { name: 'Ridge', type: 'road' },
  { name: 'Carrier', type: 'cargo' },
];
const select = document.querySelector('#type');
const list = document.querySelector('#bikes');

function draw() {
  const shown = bikes.filter((b) => !select.value || b.type === select.value);
  list.replaceChildren(...shown.map((b) => Object.assign(document.createElement('li'), { textContent: b.name })));
}

select.addEventListener('change', draw);
draw();
== file index.html
<label>Type
  <select id="type">
    <option value="">All</option>
    <option value="city">City</option>
    <option value="cargo">Cargo</option>
    <option value="road">Road</option>
  </select>
</label>
<ul id="bikes"></ul>
<script src="shared-link.js"></script>
<script src="app.js"></script>
== lock shared-link.js
// Pretends you opened a link a friend sent.
history.replaceState(null, '', '/?type=cargo');
== solve app.js
const bikes = [
  { name: 'Dash', type: 'city' },
  { name: 'Hauler', type: 'cargo' },
  { name: 'Ridge', type: 'road' },
  { name: 'Carrier', type: 'cargo' },
];
const select = document.querySelector('#type');
const list = document.querySelector('#bikes');

function draw() {
  const shown = bikes.filter((b) => !select.value || b.type === select.value);
  list.replaceChildren(...shown.map((b) => Object.assign(document.createElement('li'), { textContent: b.name })));
}

select.value = new URLSearchParams(location.search).get('type') ?? '';

select.addEventListener('change', () => {
  const url = new URL(location.href);
  if (select.value) url.searchParams.set('type', select.value);
  else url.searchParams.delete('type');
  history.replaceState(null, '', url);
  draw();
});
draw();
== wrong app.js | writing the address but never reading it when the page opens
const bikes = [
  { name: 'Dash', type: 'city' },
  { name: 'Hauler', type: 'cargo' },
  { name: 'Ridge', type: 'road' },
  { name: 'Carrier', type: 'cargo' },
];
const select = document.querySelector('#type');
const list = document.querySelector('#bikes');

function draw() {
  const shown = bikes.filter((b) => !select.value || b.type === select.value);
  list.replaceChildren(...shown.map((b) => Object.assign(document.createElement('li'), { textContent: b.name })));
}

select.addEventListener('change', () => {
  history.replaceState(null, '', select.value ? `?type=${select.value}` : location.pathname);
  draw();
});
draw();
== tests
test('the shared link opens filtered', () => {
  expect(screen.getByLabelText('Type')).toHaveValue('cargo');
  expect($$('#bikes li').map((li) => li.textContent)).toEqual(['Hauler', 'Carrier']);
});
test('choosing a type changes the address', async () => {
  await user.selectOptions(screen.getByLabelText('Type'), 'road');
  expect(new URLSearchParams(location.search).get('type')).toBe('road');
  expect($$('#bikes li')).toHaveLength(1);
});
test('All removes it from the address', async () => {
  await user.selectOptions(screen.getByLabelText('Type'), '');
  expect(new URLSearchParams(location.search).has('type')).toBe(false);
  expect($$('#bikes li')).toHaveLength(4);
});
== hint
`new URLSearchParams(location.search).get('type')` reads the filter. Give it to `select.value` before the first `draw()`.
== hint
In the change listener, copy the address with `new URL(location.href)`, change `searchParams`, then `replaceState`.
== why
Read from the address, draw, and write back. The address is now the one place that says which filter is on.
@end

@quiz A search box filters as you type. Which call should record each keystroke?
+ `replaceState` | Right. Otherwise Back steps through "c", "ca", "car" and nobody can leave the page.
- `pushState` | It adds an entry per keystroke. Save it for moves that feel like going somewhere, such as opening a product.
- `location.href = ...` | That loads the page again and throws away what's on screen.
@end

## A router, and clicks to leave alone

A **router** looks at the path and draws the matching screen. It draws on start, takes over clicks on the site's own links, and draws again on `popstate`.

Taking over means `preventDefault()` and then `pushState`. Do it for every click and you break things people rely on: Ctrl or Cmd click opens a new tab, and Shift click a new window.

@rule Leave the click to the browser when
| Check | Why |
|---|---|
| `event.button !== 0` | not the main mouse button |
| `ctrlKey`, `metaKey`, `shiftKey` or `altKey` | the person asked for something else |
| the link has a `target` | it opens elsewhere |
| the link has `download` | it saves a file |
| `link.origin !== location.origin` | it's another site |
@end

### What a real page load did for you

A new page gets a title, starts at the top and resets keyboard focus. A router does none of that, so set `document.title`, call `window.scrollTo(0, 0)` and focus the new heading. `tabindex="-1"` lets code focus a heading.

In the exercise, `path.match(/^\/rooms\/([^/]+)$/)` picks the room number out of `/rooms/2`, and `link.hasAttribute('download')` asks whether a link has that attribute.

@web html Route a guesthouse site
Make same-site links swap `main` without a page load, and make Back work. `/rooms/2` shows the room named in `rooms`. Unknown paths, including unknown rooms, show an `h1` that says **Not found**. After a link, set `document.title` to the heading and focus the heading. Leave the clicks in the table above to the browser.
== file app.js
const rooms = { 1: 'Heron room', 2: 'Otter room' };
const view = document.querySelector('#view');

function screenFor(path) {
  if (path === '/') return 'Welcome';
  return 'Not found';
}

function render() {
  view.innerHTML = `<h1 tabindex="-1">${screenFor('/')}</h1>`;
}

render();
== file index.html
<nav>
  <a href="/">Home</a> <a href="/rooms">All rooms</a> <a href="/rooms/2">Otter</a>
  <a href="/menu.pdf" download>Menu</a> <a href="https://maps.example/river">Map</a> <a href="/rooms" target="_blank">Rooms in a new tab</a>
</nav>
<main id="view"></main>
<script src="app.js"></script>
== solve app.js
const rooms = { 1: 'Heron room', 2: 'Otter room' };
const view = document.querySelector('#view');

function screenFor(path) {
  if (path === '/') return 'Welcome';
  if (path === '/rooms') return 'Our rooms';
  const match = path.match(/^\/rooms\/([^/]+)$/);
  if (match && rooms[match[1]]) return rooms[match[1]];
  return 'Not found';
}

function render() {
  const title = screenFor(location.pathname);
  view.innerHTML = `<h1 tabindex="-1">${title}</h1>`;
  document.title = title;
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target || link.hasAttribute('download') || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
  window.scrollTo(0, 0);
  view.querySelector('h1').focus();
});
window.addEventListener('popstate', render);

render();
== wrong app.js | taking over every link click, so new tabs, downloads and other sites break
const rooms = { 1: 'Heron room', 2: 'Otter room' };
const view = document.querySelector('#view');

function screenFor(path) {
  if (path === '/') return 'Welcome';
  if (path === '/rooms') return 'Our rooms';
  const match = path.match(/^\/rooms\/([^/]+)$/);
  if (match && rooms[match[1]]) return rooms[match[1]];
  return 'Not found';
}

function render() {
  const title = screenFor(location.pathname);
  view.innerHTML = `<h1 tabindex="-1">${title}</h1>`;
  document.title = title;
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  event.preventDefault();
  history.pushState(null, '', link.getAttribute('href'));
  render();
  view.querySelector('h1').focus();
});
window.addEventListener('popstate', render);

render();
== wrong app.js | pushing addresses but ignoring popstate, so Back changes only the address
const rooms = { 1: 'Heron room', 2: 'Otter room' };
const view = document.querySelector('#view');

function screenFor(path) {
  if (path === '/') return 'Welcome';
  if (path === '/rooms') return 'Our rooms';
  const match = path.match(/^\/rooms\/([^/]+)$/);
  if (match && rooms[match[1]]) return rooms[match[1]];
  return 'Not found';
}

function render() {
  const title = screenFor(location.pathname);
  view.innerHTML = `<h1 tabindex="-1">${title}</h1>`;
  document.title = title;
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target || link.hasAttribute('download') || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
  view.querySelector('h1').focus();
});

render();
== tests
const click = (name, extra) => {
  let taken;
  const see = (event) => { taken = event.defaultPrevented; };
  document.addEventListener('click', see);
  fireEvent.click(screen.getByRole('link', { name }), extra);
  document.removeEventListener('click', see);
  return taken;
};
test('a link changes the screen, address, title and focus', async () => {
  await user.click(screen.getByRole('link', { name: 'All rooms' }));
  expect(location.pathname).toBe('/rooms');
  expect($('h1')).toHaveTextContent('Our rooms');
  expect(document.title).toBe('Our rooms');
  expect($('h1')).toHaveFocus();
});
test('a room address shows that room', async () => {
  await user.click(screen.getByRole('link', { name: 'Otter' }));
  expect($('h1')).toHaveTextContent('Otter room');
});
test('Back returns to the screen before', async () => {
  await user.click(screen.getByRole('link', { name: 'All rooms' }));
  await user.click(screen.getByRole('link', { name: 'Otter' }));
  history.back();
  await waitFor(() => expect($('h1')).toHaveTextContent('Our rooms'));
});
test('unknown paths and rooms say Not found', async () => {
  for (const path of ['/breakfast', '/rooms/9']) {
    history.pushState(null, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
    await waitFor(() => expect($('h1')).toHaveTextContent('Not found'));
  }
});
test('Ctrl, Cmd and Shift clicks are left to the browser', () => {
  for (const key of ['ctrlKey', 'metaKey', 'shiftKey']) expect(click('All rooms', { [key]: true }), key).toBe(false);
});
test('downloads, other sites and new tab links are left to the browser', () => {
  for (const name of ['Menu', 'Map', 'Rooms in a new tab']) expect(click(name), name).toBe(false);
});
== hint
`screenFor` can match a room with `path.match(/^\/rooms\/([^/]+)$/)` and look the captured part up in `rooms`. `render` should pass it `location.pathname`.
== hint
In one click listener: find the link with `closest('a[href]')`, return early for each row of the table, then `preventDefault`, `pushState`, `render`, focus.
== hint
Back needs one more line: `window.addEventListener('popstate', render)`.
== why
Every `return` in that listener keeps something a plain link already did for free.
@end

@word router, routers :: Code that reads the address and draws the screen that matches it.

@deep hashchange and the Navigation API
Changing only the part after `#` adds an entry without loading anything, and fires `hashchange`. Older single page apps built routers on it because the server needs no setup.

The **Navigation API** (`window.navigation`) is the newer way. It fires one `navigate` event for links, form posts and Back, and `event.intercept()` takes one over. It works in current browsers and not in older ones, so most code you meet still uses the History API.
@end

@ask
? I reload `/rooms` on the real server and get a 404. Why?
The server looks for something at `/rooms`, and the only real file is `index.html`. Set it to send `index.html` for your app's paths, or produce each page on the server.
? Do I need a router package?
For anything past a few screens, yes. They handle nested layouts and loading data.
? What shouldn't go in the address?
Passwords, tokens and personal details. Addresses end up in history, server logs and screenshots.
@end

@card What should live in the address? :: State someone would want to share, bookmark or return to: the page, the search, filters, the page number.
@card <code>pushState</code> or <code>replaceState</code>? :: Push for a new place Back should return from. Replace for refinements such as typing in a filter.
@card When does <code>popstate</code> fire? :: When Back, Forward or <code>go</code> move between entries. <code>pushState</code> and <code>replaceState</code> fire nothing.
@card Which link clicks should a router leave alone? :: Other buttons, held modifier keys, links with <code>target</code> or <code>download</code>, and other origins.
