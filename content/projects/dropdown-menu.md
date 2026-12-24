---
kind: challenge
title: Dropdown menu
pitch: A menu button that behaves like the one in a desktop app, with arrows, type to jump, Escape and a click outside.
line: dom
kit: html
level: 3
hours: 1
skills: keyboard, focus management, ARIA, events
needs: dom/events
stretch: Flip the menu upwards when there's no room below; Add a submenu under Move to folder
---
"Half our archivists never touch a mouse," says Priyanka, who leads the team using your file manager. "The Actions menu opens when clicked and that's all it does. Make it work like the menus on their computers."

@start
== file app.js
const button = document.querySelector('#actions');
const menu = document.querySelector('#menu');
const items = [...menu.querySelectorAll('button')];
const status = document.querySelector('#chosen');

button.addEventListener('click', () => {
  menu.hidden = !menu.hidden;
});
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Files</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Parish records, 1890 to 1899</h1>
    <label for="search">Search files</label>
    <input id="search" type="search">

    <div class="menu-wrap">
      <button id="actions" type="button">Actions</button>
      <ul id="menu" hidden>
        <li><button type="button">Duplicate</button></li>
        <li><button type="button">Rename</button></li>
        <li><button type="button">Move to folder</button></li>
        <li><button type="button">Delete</button></li>
      </ul>
    </div>

    <p id="chosen" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 32rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.35rem; }
label { display: block; font-weight: 600; }
input { box-sizing: border-box; width: 100%; margin-bottom: 1rem; padding: 0.5rem 0.75rem; font: inherit; border: 1px solid #7b8794; border-radius: 8px; }
.menu-wrap { position: relative; display: inline-block; }
#actions { padding: 0.5rem 1rem; font: inherit; font-weight: 600; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
#menu { position: absolute; top: calc(100% + 4px); left: 0; min-width: 12rem; margin: 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #d8dde3; border-radius: 10px; box-shadow: 0 8px 24px rgb(31 41 51 / 0.12); }
#menu button { width: 100%; padding: 0.45rem 0.75rem; font: inherit; text-align: left; background: none; border: 0; border-radius: 6px; cursor: pointer; }
#menu button:hover, #menu button:focus { background: #e6efec; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 1px; }
@end

@milestone A menu that works from the keyboard
Add the roles: the list is a `menu`, each of its buttons a `menuitem` with `tabindex="-1"`, and the Actions button says `aria-haspopup="menu"` and `aria-expanded`.

- Clicking Actions, or pressing Enter, Space or ↓ on it, opens the menu with focus on the **first** item. ↑ opens it on the **last**. Clicking Actions again closes it.
- ↓ and ↑ move through the items and wrap round. Home and End jump.
- Typing a letter moves to the next item that starts with it.
- Escape closes the menu and returns focus to Actions. Tab closes it and moves on.
- Clicking outside closes it, and focus stays where the person clicked.
- Choosing an item closes the menu, returns focus to Actions and writes `Chosen: Rename` in the status line.
== tests
const actions = () => screen.getByRole('button', { name: 'Actions' });
const item = (name) => screen.getByRole('menuitem', { name });
const closed = () => {
  expect(screen.queryByRole('menu')).toBeNull();
  expect(actions()).toHaveAttribute('aria-expanded', 'false');
};
const open = async () => { await user.click(actions()); };
test('the button says it has a menu, and that it is closed', () => {
  expect(actions().getAttribute('aria-haspopup')).toMatch(/^(menu|true)$/);
  closed();
});
test('clicking opens it on the first item, and clicking again closes it', async () => {
  await open();
  expect(screen.getByRole('menu')).toBeVisible();
  expect(screen.getAllByRole('menuitem')).toHaveLength(4);
  expect(actions()).toHaveAttribute('aria-expanded', 'true');
  expect(item('Duplicate')).toHaveFocus();
  await user.click(actions());
  closed();
});
test('down opens on the first item, up opens on the last', async () => {
  actions().focus();
  await user.keyboard('{ArrowDown}');
  expect(item('Duplicate')).toHaveFocus();
  await user.keyboard('{Escape}');
  await user.keyboard('{ArrowUp}');
  expect(item('Delete')).toHaveFocus();
});
test('arrows wrap round, and Home and End jump', async () => {
  await open();
  await user.keyboard('{ArrowDown}');
  expect(item('Rename')).toHaveFocus();
  await user.keyboard('{ArrowUp}{ArrowUp}');
  expect(item('Delete')).toHaveFocus();
  await user.keyboard('{ArrowDown}');
  expect(item('Duplicate')).toHaveFocus();
  await user.keyboard('{End}');
  expect(item('Delete')).toHaveFocus();
  await user.keyboard('{Home}');
  expect(item('Duplicate')).toHaveFocus();
});
test('typing a letter jumps to the next item starting with it', async () => {
  await open();
  await user.keyboard('m');
  expect(item('Move to folder')).toHaveFocus();
  await user.keyboard('d');
  expect(item('Delete')).toHaveFocus();
  await user.keyboard('d');
  expect(item('Duplicate')).toHaveFocus();
  await user.keyboard('R');
  expect(item('Rename')).toHaveFocus();
});
test('Escape closes and returns to Actions, and Tab closes too', async () => {
  await open();
  await user.keyboard('{Escape}');
  closed();
  expect(actions()).toHaveFocus();
  await open();
  await user.tab();
  closed();
});
test('clicking outside closes without stealing focus', async () => {
  await open();
  await user.click(screen.getByLabelText('Search files'));
  closed();
  expect(screen.getByLabelText('Search files')).toHaveFocus();
});
test('choosing an item reports it, closes and returns focus', async () => {
  await open();
  await user.click(item('Rename'));
  expect(screen.getByRole('status')).toHaveTextContent('Chosen: Rename');
  closed();
  expect(actions()).toHaveFocus();
  await user.keyboard('{Enter}');
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('Chosen: Move to folder');
});
== hint
Write `open(index)` and `close()` first. `open` shows the menu, sets `aria-expanded` and focuses `items[index]`. Everything else calls these two.
== hint
`(i + 1) % items.length` wraps forwards, `(i - 1 + items.length) % items.length` wraps back. For letters, search from the item after the current one, then carry on from the top.
== hint
For outside clicks, listen on `document` for `pointerdown` and close when `!menu.parentElement.contains(event.target)`. Don't move focus in that case.
== solve app.js
const button = document.querySelector('#actions');
const menu = document.querySelector('#menu');
const items = [...menu.querySelectorAll('button')];
const status = document.querySelector('#chosen');

button.setAttribute('aria-haspopup', 'menu');
button.setAttribute('aria-expanded', 'false');
menu.setAttribute('role', 'menu');
menu.setAttribute('aria-labelledby', 'actions');
for (const li of menu.children) li.setAttribute('role', 'none');
for (const item of items) {
  item.setAttribute('role', 'menuitem');
  item.tabIndex = -1;
}

function focusAt(index) {
  items[(index + items.length) % items.length].focus();
}

function open(index) {
  menu.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  focusAt(index);
}

function close({ refocus }) {
  menu.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  if (refocus) button.focus();
}

button.addEventListener('click', () => {
  if (menu.hidden) open(0);
  else close({ refocus: true });
});

button.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  open(event.key === 'ArrowDown' ? 0 : -1);
});

menu.addEventListener('keydown', (event) => {
  const at = items.indexOf(document.activeElement);
  const moves = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 };
  if (event.key in moves) {
    event.preventDefault();
    focusAt(moves[event.key]);
  } else if (event.key === 'Escape') {
    close({ refocus: true });
  } else if (event.key === 'Tab') {
    close({ refocus: true }); // the browser then tabs on from the button
  } else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey) {
    const after = [...items.slice(at + 1), ...items.slice(0, at + 1)];
    after.find((item) => item.textContent.toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
  }
});

for (const item of items) {
  item.addEventListener('click', () => {
    status.textContent = 'Chosen: ' + item.textContent;
    close({ refocus: true });
  });
}

document.addEventListener('pointerdown', (event) => {
  if (!menu.hidden && !menu.parentElement.contains(event.target)) close({ refocus: false });
});
== wrong app.js | pulling focus back to the button after every close, even when the person clicked into the search box
const button = document.querySelector('#actions');
const menu = document.querySelector('#menu');
const items = [...menu.querySelectorAll('button')];
const status = document.querySelector('#chosen');
button.setAttribute('aria-haspopup', 'menu');
button.setAttribute('aria-expanded', 'false');
menu.setAttribute('role', 'menu');
for (const item of items) { item.setAttribute('role', 'menuitem'); item.tabIndex = -1; }
const focusAt = (i) => items[(i + items.length) % items.length].focus();
const open = (i) => { menu.hidden = false; button.setAttribute('aria-expanded', 'true'); focusAt(i); };
const close = () => { menu.hidden = true; button.setAttribute('aria-expanded', 'false'); button.focus(); };
button.addEventListener('click', () => (menu.hidden ? open(0) : close()));
button.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(e.key === 'ArrowDown' ? 0 : -1); }
});
menu.addEventListener('keydown', (e) => {
  const at = items.indexOf(document.activeElement);
  const moves = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 };
  if (e.key in moves) { e.preventDefault(); focusAt(moves[e.key]); }
  else if (e.key === 'Escape' || e.key === 'Tab') close();
  else if (e.key.length === 1) [...items.slice(at + 1), ...items.slice(0, at + 1)].find((x) => x.textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
});
for (const item of items) item.addEventListener('click', () => { status.textContent = 'Chosen: ' + item.textContent; close(); });
document.addEventListener('click', (e) => { if (!menu.hidden && !menu.parentElement.contains(e.target)) close(); });
== why
The interviewer unplugs the mouse. They look for focus that always goes somewhere sensible, one `open` and one `close` that every path uses, and a difference between closing from the keyboard (go back to the button) and closing by clicking elsewhere (leave the person alone). The roles are a promise: once you say `menu`, screen reader users expect these keys.
@end
