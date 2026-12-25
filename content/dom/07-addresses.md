---
title: Addresses
goal: Keep a screen's state in the address, so it can be shared, reloaded and gone back to.
min: 27
needs: dom/events
---
You filter a bike shop's list down to cargo bikes and send the link to a friend. They see every bike. The filter lived in a variable, and variables don't travel. Addresses do.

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

## Building an address safely

Some characters have a job in an address: `?` starts the query, `&` separates pairs, `#` starts the hash, and `/` separates parts of the path. A value that contains one of them has to be **encoded**, written as `%` and a code, or it gets cut apart. A search for "fish & chips" glued on with `+` turns into two pairs.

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

It only handles the query. For one part of a **path**, such as a product named by the user, use `encodeURIComponent`.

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

The browser keeps a list of entries for each tab, with a marker on the one you're looking at. **Back** moves the marker left and **Forward** moves it right. Normally, following a link adds an entry and loads a page. The **History API** lets your script change the list and load nothing.

@rule pushState, replaceState and popstate
1. `history.pushState(state, '', url)` throws away everything to the right of the marker, adds a new entry after it and moves the marker there.
2. `history.replaceState(state, '', url)` rewrites the entry under the marker.
3. Neither one loads a page, draws anything or fires an event. Drawing is your job.
4. `popstate` fires on `window` when the marker moves between these entries, for example by Back or Forward. Its `event.state` is the `state` stored with the entry you landed on.
5. `state` is **copied** when stored, and is `null` for an entry made by loading a page or following an ordinary link.
6. The new `url` must have the same origin as the page, or the call throws a `SecurityError`. The second argument is unused: pass `''`.
@end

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

## A router, and the clicks it should leave alone

A **router** looks at the path and draws the matching screen. It draws once on start, takes over clicks on the site's own links, and draws again on `popstate`.

Taking over means calling `preventDefault()` and then `pushState`. Do that for every click and you break things people rely on. Ctrl or Cmd click opens a new tab, Shift click a new window, and Alt click often downloads. So leave a click to the browser when any of these is true:

| Check | Why the browser should have it |
|---|---|
| `event.button !== 0` | not the main mouse button |
| `ctrlKey`, `metaKey`, `shiftKey` or `altKey` | the person asked for something else |
| the link has a `target` | it opens elsewhere |
| the link has `download` | it saves a file |
| `link.origin !== location.origin` | it's another site |

A browser that loads a new page also announces its title, starts it at the top and resets keyboard focus. A router that swaps content does none of that. Set `document.title`, scroll to the top after a link, and move focus to the new heading. On Back and Forward, the browser restores the old scroll position by default.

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

@quiz A page does `history.pushState({ scroll: 0 }, '', '/bikes')`. Which statements are true?
+ Coming Back to that entry later, `event.state` is a copy of `{ scroll: 0 }` | Yes. It's stored with the entry, as a copy.
- `popstate` fires immediately, so the listener can draw the new screen | `pushState` fires nothing. Call your draw function yourself.
+ `pushState(null, '', 'https://other.example/')` would throw | Right. A script may not make the address bar claim to be another site.
- `event.state` is never `null` | It's `null` for the entry that loading the page made. Read the address instead of relying on state.
@end

@why Why scripts may edit history
When one page began redrawing itself instead of loading new ones, two browser habits broke: Back left the whole site, and copying the address gave a link to the front page. The History API hands scripts the list so they can keep those promises. The limits protect the visitor: you can change only your own origin's addresses, and you can't read where they've been.
@end

@deep hashchange and the Navigation API
Changing only the part after `#` adds an entry without loading anything, and fires `hashchange`. Old single page apps built routers on it because it needs no help from the server: `/index.html#/rooms` always asks for `index.html`.

The **Navigation API** (`window.navigation`) is the newer way. It fires one `navigate` event for links, form posts, Back and your own calls, and `event.intercept()` takes one over. MDN lists it as Baseline since January 2026, which means current browsers have it and older ones don't, so most code you meet still uses the History API.
@end

@ask
? I reload `/rooms` on the real server and get a 404. Why?
The server looks for something at `/rooms`, and the only real file is `index.html`. Configure it to send `index.html` for your app's paths, or produce each page on the server, as Next.js does.
? Do I need a router library?
For anything past a few screens, yes. They handle nested layouts, loading data and code splitting.
? What shouldn't go in the address?
Passwords, tokens and personal details. Addresses end up in history, server logs and screenshots.
@end

@card What should live in the address? :: State someone would want to share, bookmark or return to: the page, the search, filters, the page number.
@card <code>pushState</code> or <code>replaceState</code>? :: Push for a new place Back should return from. Replace for refinements such as typing in a filter.
@card When does <code>popstate</code> fire? :: When Back, Forward or <code>go</code> move between entries. <code>pushState</code> and <code>replaceState</code> fire nothing.
@card Which link clicks should a router leave alone? :: Other buttons, held modifier keys, links with <code>target</code> or <code>download</code>, and other origins.
