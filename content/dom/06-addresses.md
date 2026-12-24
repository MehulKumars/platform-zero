---
title: Addresses
goal: Keep a screen's state in the address, so it can be shared, reloaded and gone back to.
min: 15
needs: dom/events
---
You filter a bike shop's list down to cargo bikes and send the link to a friend. They see every bike. The filter lived in a variable, and variables don't travel. Addresses do.

@predict js What does this print?
const url = new URL('https://bikes.example/hire?colour=red&colour=blue&day=2#map');

console.log(url.pathname);
console.log(url.searchParams.get('colour'));
console.log(url.searchParams.getAll('colour').length);
console.log(url.searchParams.get('day') + 1);
== options
/hire\nred\n2\n21
/hire\nblue\n2\n3
/hire?colour=red\nred\n1\n21
== output
/hire
red
2
21
== why
The **path** names the page. The **query** after `?` holds `name=value` pairs, and a name can repeat. `get` returns the first one, always as a string, so `'2' + 1` is `'21'`. The part after `#` is never sent to the server.
@end

Don't glue addresses together with `+`. A search for "fish & chips" contains a character that means "next pair". `URLSearchParams`, the object behind `url.searchParams`, can build a query for you.

@fill js Build a query that survives spaces and symbols.
== code
const params = new [[URLSearchParams]]();
params.[[set]]('q', 'fish & chips');
params.set('page', 2);
console.log(`/search?${params}`);
== output
/search?q=fish+%26+chips&page=2
== why
`URLSearchParams` encodes each value. `set` replaces what's there, and `append` adds another value under the same name.
@end

## Changing the address without loading

`history.replaceState(null, '', url)` rewrites the current entry. `history.pushState(null, '', url)` adds one, so **Back** returns to where you were. Neither loads anything, and neither draws anything. That part is yours.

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

@quiz When a filter changes on each keystroke, which call should record it?
+ `replaceState` | Right. Otherwise Back steps through "c", "ca", "car" and nobody can leave the page.
- `pushState` | It adds an entry per keystroke. Save it for moves that feel like going somewhere, such as opening a product.
- `location.href = ...` | That loads the page again and throws away what's on screen.

@end

## A router in twenty lines

A **router** looks at the path and draws the matching screen. It has three jobs: draw on start, handle link clicks, and handle Back and Forward, which fire `popstate`.

@web html Route a guesthouse site
Make the links swap the text in `main` without a page load, and make Back work. Unknown paths show an `h1` that says **Not found**. Set `document.title` to the screen's heading and move focus to the heading after a click. Leave Ctrl or Cmd clicks alone.
== file app.js
const pages = {
  '/': ['Welcome', 'Four rooms by the river.'],
  '/rooms': ['Rooms', 'Doubles from €60.'],
  '/contact': ['Contact', 'Call us after nine.'],
};
const view = document.querySelector('#view');

function render() {
  const [title, text] = pages['/'];
  view.innerHTML = `<h1 tabindex="-1">${title}</h1><p>${text}</p>`;
}

render();
== file index.html
<nav><a href="/">Home</a> <a href="/rooms">Rooms</a> <a href="/contact">Contact</a></nav>
<main id="view"></main>
<script src="app.js"></script>
== solve app.js
const pages = {
  '/': ['Welcome', 'Four rooms by the river.'],
  '/rooms': ['Rooms', 'Doubles from €60.'],
  '/contact': ['Contact', 'Call us after nine.'],
};
const view = document.querySelector('#view');

function render() {
  const [title, text] = pages[location.pathname] ?? ['Not found', 'No page lives here.'];
  view.innerHTML = `<h1 tabindex="-1">${title}</h1><p>${text}</p>`;
  document.title = title;
}

document.querySelector('nav').addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  history.pushState(null, '', link.getAttribute('href'));
  render();
  view.querySelector('h1').focus();
});
window.addEventListener('popstate', render);

render();
== wrong app.js | pushing addresses but ignoring popstate, so Back changes only the address
const pages = {
  '/': ['Welcome', 'Four rooms by the river.'],
  '/rooms': ['Rooms', 'Doubles from €60.'],
  '/contact': ['Contact', 'Call us after nine.'],
};
const view = document.querySelector('#view');

function render() {
  const [title, text] = pages[location.pathname] ?? ['Not found', 'No page lives here.'];
  view.innerHTML = `<h1 tabindex="-1">${title}</h1><p>${text}</p>`;
  document.title = title;
}

document.querySelector('nav').addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  history.pushState(null, '', link.getAttribute('href'));
  render();
  view.querySelector('h1').focus();
});

render();
== tests
test('a link changes the screen, address, title and focus', async () => {
  await user.click(screen.getByRole('link', { name: 'Rooms' }));
  expect(location.pathname).toBe('/rooms');
  expect($('h1')).toHaveTextContent('Rooms');
  expect(document.title).toBe('Rooms');
  expect($('h1')).toHaveFocus();
});
test('Back returns to the screen before', async () => {
  await user.click(screen.getByRole('link', { name: 'Rooms' }));
  await user.click(screen.getByRole('link', { name: 'Contact' }));
  history.back();
  await waitFor(() => expect($('h1')).toHaveTextContent('Rooms'));
});
test('an unknown path says Not found', async () => {
  history.pushState(null, '', '/breakfast');
  window.dispatchEvent(new PopStateEvent('popstate'));
  await waitFor(() => expect($('h1')).toHaveTextContent('Not found'));
});
test('Ctrl click is left to the browser', () => {
  fireEvent.click(screen.getByRole('link', { name: 'Rooms' }), { ctrlKey: true });
  expect($('h1')).toHaveTextContent('Welcome');
});
== hint
`render` should pick from `pages[location.pathname]`, with a fallback when there's no match.
== hint
In the click listener: `preventDefault`, `pushState` with `link.getAttribute('href')`, `render`, focus the heading. Then add a `popstate` listener that renders.
== why
When a browser loads a page it says so and starts at the top. A router that swaps content does neither, so the title and focus are your job.
@end

@ask
? I reload `/rooms` on the real server and get a 404. Why?
The server looks for something at `/rooms`, and the only real file is `index.html`. Configure it to send `index.html` for your app's paths, or produce each page on the server, as Next.js does.
? Do I need a library router?
For anything past a few screens, yes. They handle nested layouts, loading data and code splitting. The newer Navigation API also covers much of this natively and is in current browsers, though older ones lack it.
? What shouldn't go in the address?
Passwords, tokens and personal details. Addresses end up in history, server logs and screenshots.
@end

@card What should live in the address? :: State someone would want to share, bookmark or return to: the page, the search, filters, the page number.
@card `pushState` or `replaceState`? :: Push for a new place Back should return from. Replace for refinements such as typing in a filter.
@card Which event fires on Back and Forward? :: `popstate`. `pushState` itself fires nothing.
