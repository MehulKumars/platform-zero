---
title: "Terminus: a board without a framework"
goal: Build a task board that draws from data, works by keyboard, saves itself and can undo.
min: 55
needs: dom/page-as-tree, dom/events, dom/storage, dom/addresses
capstone: yes
---
A two-person guesthouse tracks room turnovers on paper, and the paper gets lost. They want a board: **To do**, **Doing**, **Done**. It has to work on an old tablet, with a keyboard at the desk, and survive the tablet restarting.

You'll build it in five steps, each starting where the last one ended. One rule holds it together: **the data is the truth, and the screen is drawn from it.** You change the array, then draw. You never read the board back off the page.

@walk text One move, from key press to screen
The card "Fix the shower head" is in Doing, and its right button has focus. You press the right arrow key.
== step
| row Data: c: doing
| row Screen: c in Doing, focus on its button
The `keydown` event bubbles to the board, which finds the card's `id` on the `li`.
== step
| row Data: c: done
The array changes first. The screen still shows the old place.
== step
| row Saved: c: done
The array is saved. A restart from here on shows the move.
== step
| ask: draw() replaces the cards' elements. Where is keyboard focus now? :: Nowhere useful, the focused button is gone | On the new button by itself | On the Add button
| row Screen: c in Done, focus lost
`draw` builds new elements from the array. The button you were on has been thrown away.
== step
| row Screen: c in Done, focus on its button
Your code finds the new `li` by `id` and focuses a button in it. Then it announces the move.
@end

@why Why draw from data
With one copy of the truth, every feature is a change to an array. Saving is writing the array out. Undo is keeping earlier arrays. If the truth were spread through the page, each of those would have to read titles and columns back out of elements, and any change to the markup, or a filter that hides cards, would break them.

The price is redrawing, and putting focus back yourself.
@end

@web html Step 1: draw the board and add tasks
Write `draw()` so each column lists its cards and shows how many. Each card is an `<li>` with its title in a `<span>`. Then let the form add a task to **To do**. Blank titles add nothing.
== file app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function draw() {
  // fill each column's list and count from `cards`
}

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Turnover board</h1>
<form id="add">
  <label>New task <input id="title" autocomplete="off"></label>
  <button>Add</button>
</form>
<div id="board">
  <section data-column="todo"><h2>To do <span class="count"></span></h2><ul></ul></section>
  <section data-column="doing"><h2>Doing <span class="count"></span></h2><ul></ul></section>
  <section data-column="done"><h2>Done <span class="count"></span></h2><ul></ul></section>
</div>
<p id="status" role="status"></p>
<script src="app.js"></script>
== lock style.css
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, sans-serif; color: #24292f; background: #f6f5f2; }
form, .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
input { font: inherit; padding: 6px 10px; border: 1px solid #8a8f96; border-radius: 6px; }
button { font: inherit; min-width: 32px; min-height: 32px; border: 1px solid #c4c2bc; border-radius: 6px; background: #fff; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
:focus-visible { outline: 3px solid #95600a; outline-offset: 2px; }
#board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
section { background: #eceae4; border-radius: 10px; padding: 10px; }
h2 { font-size: 15px; margin: 0 0 8px; }
.count { color: #5c6168; font-weight: 400; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { background: #fff; border-radius: 8px; padding: 8px 10px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
li span { flex: 1 1 100%; overflow-wrap: anywhere; }
== solve app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== wrong app.js | adding cards on every draw without clearing the column
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').append(...mine.map(cardElement));
  }
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== tests
const titles = (column) => $$(`[data-column="${column}"] li span`).map((s) => s.textContent);
const count = (column) => $(`[data-column="${column}"] .count`).textContent.trim();

test('each card is in its column, with a count', () => {
  expect(titles('todo')).toEqual(['Change the sheets', 'Restock the tea tray']);
  expect(titles('doing')).toEqual(['Fix the shower head']);
  expect(titles('done')).toEqual(['Air the loft']);
  expect(count('todo')).toBe('2');
});
test('a new task joins To do, as plain text', async () => {
  await user.type(screen.getByLabelText('New task'), 'Iron <table> linen{Enter}');
  expect(titles('todo')).toEqual(['Change the sheets', 'Restock the tea tray', 'Iron <table> linen']);
  expect(count('todo')).toBe('3');
  expect(screen.getByLabelText('New task')).toHaveValue('');
});
test('a blank task is ignored', async () => {
  await user.type(screen.getByLabelText('New task'), '   {Enter}');
  expect($$('#board li')).toHaveLength(4);
});
== hint
For each name in `COLUMNS`, find the section with `[data-column="..."]` and `filter` the cards that belong there.
== hint
Put each title in a `<span>` inside the `<li>` using `textContent`, and use `replaceChildren` so old cards go.
== hint
In the form's `submit` listener: prevent the default, trim, push a card with `crypto.randomUUID()` as its id, and `draw()`.
== why
There's one array and one function that shows it. Every feature from here is "change the array, then draw".
@end

@web html Step 2: move cards by button and by keyboard
Give each card two buttons named **Move (title) left** and **Move (title) right**, disabled where there's nowhere to go. With focus on a card's button, the arrow keys move it too. Keep focus on the moved card, and say in `#status` which task moved and to which column.
== file app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Turnover board</h1>
<form id="add">
  <label>New task <input id="title" autocomplete="off"></label>
  <button>Add</button>
</form>
<div id="board">
  <section data-column="todo"><h2>To do <span class="count"></span></h2><ul></ul></section>
  <section data-column="doing"><h2>Doing <span class="count"></span></h2><ul></ul></section>
  <section data-column="done"><h2>Done <span class="count"></span></h2><ul></ul></section>
</div>
<p id="status" role="status"></p>
<script src="app.js"></script>
== lock style.css
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, sans-serif; color: #24292f; background: #f6f5f2; }
form, .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
input { font: inherit; padding: 6px 10px; border: 1px solid #8a8f96; border-radius: 6px; }
button { font: inherit; min-width: 32px; min-height: 32px; border: 1px solid #c4c2bc; border-radius: 6px; background: #fff; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
:focus-visible { outline: 3px solid #95600a; outline-offset: 2px; }
#board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
section { background: #eceae4; border-radius: 10px; padding: 10px; }
h2 { font-size: 15px; margin: 0 0 8px; }
.count { color: #5c6168; font-weight: 400; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { background: #fff; border-radius: 8px; padding: 8px 10px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
li span { flex: 1 1 100%; overflow-wrap: anywhere; }
== solve app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  draw();
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== wrong app.js | redrawing and letting focus fall back to the top of the page
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  draw();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== tests
const column = (title) => screen.getByText(title).closest('section').dataset.column;

test('the buttons move a card and stop at the ends', async () => {
  expect(screen.getByRole('button', { name: 'Move Change the sheets left' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Move Air the loft right' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Move Change the sheets right' }));
  expect(column('Change the sheets')).toBe('doing');
  expect($('[data-column="doing"] .count').textContent.trim()).toBe('2');
});
test('arrow keys move the card, and focus stays with it', async () => {
  screen.getByRole('button', { name: 'Move Restock the tea tray right' }).focus();
  await user.keyboard('{ArrowRight}');
  await user.keyboard('{ArrowRight}');
  expect(column('Restock the tea tray')).toBe('done');
  expect(screen.getByText('Restock the tea tray').closest('li').contains(document.activeElement)).toBe(true);
  await user.keyboard('{ArrowLeft}');
  expect(column('Restock the tea tray')).toBe('doing');
});
test('the move is announced', async () => {
  await user.click(screen.getByRole('button', { name: 'Move Fix the shower head right' }));
  expect($('#status')).toHaveTextContent('Fix the shower head');
  expect($('#status')).toHaveTextContent(/done/i);
});
== hint
Store the card's id on its `<li>` as `data-id`, and use one `click` and one `keydown` listener on `#board`.
== hint
Write one `move(id, step)` that changes the card's column using `COLUMNS.indexOf`, then draws.
== hint
Drawing replaces the buttons, so the focused one is gone. After `draw()`, find the new `li[data-id="..."]` and focus an enabled button in it.
== why
Dragging is pleasant, and it can't be the only way: keyboard users and many people on touch screens need buttons. Add dragging on top once this works.
@end

@web html Step 3: survive a restart
Save the board in `localStorage` under `board` after every change, and load it at the start. Yesterday's data has two bad entries. Show the good ones and skip the rest.
== file app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
let cards = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  draw();
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  draw();
  input.value = '';
});

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Turnover board</h1>
<form id="add">
  <label>New task <input id="title" autocomplete="off"></label>
  <button>Add</button>
</form>
<div id="board">
  <section data-column="todo"><h2>To do <span class="count"></span></h2><ul></ul></section>
  <section data-column="doing"><h2>Doing <span class="count"></span></h2><ul></ul></section>
  <section data-column="done"><h2>Done <span class="count"></span></h2><ul></ul></section>
</div>
<p id="status" role="status"></p>
<script src="seed.js"></script>
<script src="app.js"></script>
== lock seed.js
// Pretends the board was used yesterday, with two entries an old version saved badly.
if (localStorage.getItem('board') === null) {
  localStorage.setItem('board', JSON.stringify([
    { id: 's1', title: 'Order new towels', column: 'doing' },
    { id: 's2', title: 'Old entry', column: 'archive' },
    null,
    { id: 's3', title: 'Water the plants', column: 'todo' },
  ]));
}
== lock style.css
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, sans-serif; color: #24292f; background: #f6f5f2; }
form, .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
input { font: inherit; padding: 6px 10px; border: 1px solid #8a8f96; border-radius: 6px; }
button { font: inherit; min-width: 32px; min-height: 32px; border: 1px solid #c4c2bc; border-radius: 6px; background: #fff; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
:focus-visible { outline: 3px solid #95600a; outline-offset: 2px; }
#board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
section { background: #eceae4; border-radius: 10px; padding: 10px; }
h2 { font-size: 15px; margin: 0 0 8px; }
.count { color: #5c6168; font-weight: 400; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { background: #fff; border-radius: 8px; padding: 8px 10px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
li span { flex: 1 1 100%; overflow-wrap: anywhere; }
== solve app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  save();
  draw();
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  save();
  draw();
  input.value = '';
});

draw();
== wrong app.js | trusting whatever was saved, including entries that are not cards
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved;
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  save();
  draw();
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  save();
  draw();
  input.value = '';
});

draw();
== tests
const saved = () => JSON.parse(localStorage.getItem('board'));

test('yesterday’s good cards are shown and bad ones skipped', () => {
  expect($$('#board li span').map((s) => s.textContent).sort()).toEqual(['Order new towels', 'Water the plants']);
  expect(errors()).toEqual([]);
});
test('a move is saved', async () => {
  await user.click(screen.getByRole('button', { name: 'Move Order new towels right' }));
  expect(saved().find((c) => c && c.title === 'Order new towels').column).toBe('done');
});
test('a new task is saved', async () => {
  await user.type(screen.getByLabelText('New task'), 'Call the plumber{Enter}');
  expect(saved().some((c) => c && c.title === 'Call the plumber' && c.column === 'todo')).toBe(true);
});
== hint
Rename the example array to `START`. Write `load()` that returns the saved cards, or `START` when there's nothing usable.
== hint
Parse inside `try`. Check `Array.isArray`, then `filter` for objects with a text title and a known column.
== why
Saved data outlives the code that wrote it. Checking it on the way in costs a few lines and saves the person's board.
@end

@web html Step 4: delete, and undo
Add a **Delete (title)** button to each card. **Undo** reverses the last add, move or delete, as many times as there were changes, and so does Ctrl or Cmd + Z outside the text box. Disable Undo when there's nothing to reverse.
== file app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  card.column = column;
  save();
  draw();
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
  document.querySelector('#status').textContent = `Moved ${card.title} to ${NAMES[column]}.`;
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (button) move(button.closest('li').dataset.id, Number(button.dataset.step));
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  cards.push({ id: crypto.randomUUID(), title, column: 'todo' });
  save();
  draw();
  input.value = '';
});

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Turnover board</h1>
<form id="add">
  <label>New task <input id="title" autocomplete="off"></label>
  <button>Add</button>
</form>
<div class="bar"><button type="button" id="undo" disabled>Undo</button></div>
<div id="board">
  <section data-column="todo"><h2>To do <span class="count"></span></h2><ul></ul></section>
  <section data-column="doing"><h2>Doing <span class="count"></span></h2><ul></ul></section>
  <section data-column="done"><h2>Done <span class="count"></span></h2><ul></ul></section>
</div>
<p id="status" role="status"></p>
<script src="seed.js"></script>
<script src="app.js"></script>
== lock seed.js
// Pretends the board was used yesterday, with two entries an old version saved badly.
if (localStorage.getItem('board') === null) {
  localStorage.setItem('board', JSON.stringify([
    { id: 's1', title: 'Order new towels', column: 'doing' },
    { id: 's2', title: 'Old entry', column: 'archive' },
    null,
    { id: 's3', title: 'Water the plants', column: 'todo' },
  ]));
}
== lock style.css
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, sans-serif; color: #24292f; background: #f6f5f2; }
form, .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
input { font: inherit; padding: 6px 10px; border: 1px solid #8a8f96; border-radius: 6px; }
button { font: inherit; min-width: 32px; min-height: 32px; border: 1px solid #c4c2bc; border-radius: 6px; background: #fff; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
:focus-visible { outline: 3px solid #95600a; outline-offset: 2px; }
#board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
section { background: #eceae4; border-radius: 10px; padding: 10px; }
h2 { font-size: 15px; margin: 0 0 8px; }
.count { color: #5c6168; font-weight: 400; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { background: #fff; border-radius: 8px; padding: 8px 10px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
li span { flex: 1 1 100%; overflow-wrap: anywhere; }
== solve app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

draw();
== wrong app.js | copying the list but changing the card inside it, so the old list changes too
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  past.push([...cards]);
  card.column = column;
  show(`Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

draw();
== wrong app.js | taking Ctrl+Z away from the text box
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

draw();
== tests
const titles = (column) => $$(`[data-column="${column}"] li span`).map((s) => s.textContent);
const undo = () => screen.getByRole('button', { name: 'Undo' });

test('a deleted card comes back where it was', async () => {
  expect(undo()).toBeDisabled();
  await user.type(screen.getByLabelText('New task'), 'Sweep the porch{Enter}');
  await user.click(screen.getByRole('button', { name: 'Delete Water the plants' }));
  expect(titles('todo')).toEqual(['Sweep the porch']);
  await user.click(undo());
  expect(titles('todo')).toEqual(['Water the plants', 'Sweep the porch']);
});
test('moves undo one at a time, and the result is saved', async () => {
  await user.click(screen.getByRole('button', { name: 'Move Water the plants right' }));
  await user.click(screen.getByRole('button', { name: 'Move Water the plants right' }));
  await user.click(undo());
  expect(titles('doing')).toContain('Water the plants');
  await user.click(undo());
  expect(titles('todo')).toEqual(['Water the plants']);
  expect(undo()).toBeDisabled();
  expect(JSON.parse(localStorage.getItem('board')).find((c) => c && c.id === 's3').column).toBe('todo');
});
test('Ctrl+Z undoes on the board but not inside the text box', async () => {
  await user.click(screen.getByRole('button', { name: 'Delete Order new towels' }));
  screen.getByLabelText('New task').focus();
  await user.keyboard('{Control>}z{/Control}');
  expect(titles('doing')).toEqual([]);
  screen.getByRole('button', { name: 'Move Water the plants right' }).focus();
  await user.keyboard('{Control>}z{/Control}');
  expect(titles('doing')).toEqual(['Order new towels']);
});
== hint
Send every change through one function that remembers the old array before using the new one.
== hint
Never edit a card in place. Make a new array with `map` or `filter`, and a new object for the card that changed. Then the old array is still a true picture of before.
== hint
In a `keydown` listener on `document`, return early when `event.target.closest('input, textarea')` matches.
== why
Undo is cheap when changes make new data instead of editing old data. It's also kinder than an "Are you sure?" box, which people learn to click through.
@end

@web html Step 5: a filter in the address, and a second tab
The desk wants to search, and there's now a second screen open. Make **Find a task** show only cards whose title contains the text, whatever the capitals, with counts for what's shown. Keep the text in the address as `?q=`, without adding history entries, and use it when the page opens. When **another tab** saves the board, show its version here, and don't let Undo reverse their work.
== file app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

function draw() {
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column);
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Turnover board</h1>
<form id="add">
  <label>New task <input id="title" autocomplete="off"></label>
  <button>Add</button>
</form>
<div class="bar">
  <button type="button" id="undo" disabled>Undo</button>
  <label>Find a task <input id="find" type="search" autocomplete="off"></label>
</div>
<div id="board">
  <section data-column="todo"><h2>To do <span class="count"></span></h2><ul></ul></section>
  <section data-column="doing"><h2>Doing <span class="count"></span></h2><ul></ul></section>
  <section data-column="done"><h2>Done <span class="count"></span></h2><ul></ul></section>
</div>
<p id="status" role="status"></p>
<script src="seed.js"></script>
<script src="app.js"></script>
== lock seed.js
// Pretends the board was used yesterday, with two entries an old version saved badly.
if (localStorage.getItem('board') === null) {
  localStorage.setItem('board', JSON.stringify([
    { id: 's1', title: 'Order new towels', column: 'doing' },
    { id: 's2', title: 'Old entry', column: 'archive' },
    null,
    { id: 's3', title: 'Water the plants', column: 'todo' },
  ]));
}
== lock style.css
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, sans-serif; color: #24292f; background: #f6f5f2; }
form, .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
input { font: inherit; padding: 6px 10px; border: 1px solid #8a8f96; border-radius: 6px; }
button { font: inherit; min-width: 32px; min-height: 32px; border: 1px solid #c4c2bc; border-radius: 6px; background: #fff; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
:focus-visible { outline: 3px solid #95600a; outline-offset: 2px; }
#board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
section { background: #eceae4; border-radius: 10px; padding: 10px; }
h2 { font-size: 15px; margin: 0 0 8px; }
.count { color: #5c6168; font-weight: 400; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { background: #fff; border-radius: 8px; padding: 8px 10px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
li span { flex: 1 1 100%; overflow-wrap: anywhere; }
== url /?q=TOW
== solve app.js
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

const find = document.querySelector('#find');
find.value = new URLSearchParams(location.search).get('q') ?? '';

function draw() {
  const wanted = find.value.trim().toLowerCase();
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column && card.title.toLowerCase().includes(wanted));
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

find.addEventListener('input', () => {
  const address = new URL(location.href);
  if (find.value) address.searchParams.set('q', find.value);
  else address.searchParams.delete('q');
  history.replaceState(null, '', address);
  draw();
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'board') return;
  cards = load();
  past.length = 0;
  undoButton.disabled = true;
  draw();
});

draw();
== wrong app.js | reading the board back from the page, which loses every card the filter hides
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

const find = document.querySelector('#find');
find.value = new URLSearchParams(location.search).get('q') ?? '';

function draw() {
  const wanted = find.value.trim().toLowerCase();
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column && card.title.toLowerCase().includes(wanted));
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

find.addEventListener('input', () => {
  const address = new URL(location.href);
  if (find.value) address.searchParams.set('q', find.value);
  else address.searchParams.delete('q');
  history.replaceState(null, '', address);
  draw();
  const shown = [...document.querySelectorAll('#board li')].map((li) => li.dataset.id);
  cards = cards.filter((card) => shown.includes(card.id));
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'board') return;
  cards = load();
  past.length = 0;
  undoButton.disabled = true;
  draw();
});

draw();
== wrong app.js | keeping the old undo history, so Undo wipes out the other tab's change
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

const find = document.querySelector('#find');
find.value = new URLSearchParams(location.search).get('q') ?? '';

function draw() {
  const wanted = find.value.trim().toLowerCase();
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column && card.title.toLowerCase().includes(wanted));
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

find.addEventListener('input', () => {
  const address = new URL(location.href);
  if (find.value) address.searchParams.set('q', find.value);
  else address.searchParams.delete('q');
  history.replaceState(null, '', address);
  draw();
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'board') return;
  cards = load();
  draw();
});

draw();
== wrong app.js | never listening for the other tab
const COLUMNS = ['todo', 'doing', 'done'];
const NAMES = { todo: 'To do', doing: 'Doing', done: 'Done' };
const START = [
  { id: 'a', title: 'Change the sheets', column: 'todo' },
  { id: 'b', title: 'Restock the tea tray', column: 'todo' },
  { id: 'c', title: 'Fix the shower head', column: 'doing' },
  { id: 'd', title: 'Air the loft', column: 'done' },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('board'));
    if (Array.isArray(saved)) {
      return saved.filter((c) => c && typeof c.title === 'string' && COLUMNS.includes(c.column));
    }
  } catch {
    // damaged text: start with the example board
  }
  return START;
}

let cards = load();

function save() {
  localStorage.setItem('board', JSON.stringify(cards));
}

function cardElement(card) {
  const li = document.createElement('li');
  li.dataset.id = card.id;
  const name = document.createElement('span');
  name.textContent = card.title;
  li.append(name);
  const at = COLUMNS.indexOf(card.column);
  for (const [step, side, arrow] of [[-1, 'left', '←'], [1, 'right', '→']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = arrow;
    button.setAttribute('aria-label', `Move ${card.title} ${side}`);
    button.dataset.step = step;
    button.disabled = !COLUMNS[at + step];
    li.append(button);
  }
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '✕';
  remove.setAttribute('aria-label', `Delete ${card.title}`);
  remove.dataset.remove = '';
  li.append(remove);
  return li;
}

const find = document.querySelector('#find');
find.value = new URLSearchParams(location.search).get('q') ?? '';

function draw() {
  const wanted = find.value.trim().toLowerCase();
  for (const column of COLUMNS) {
    const section = document.querySelector(`[data-column="${column}"]`);
    const mine = cards.filter((card) => card.column === column && card.title.toLowerCase().includes(wanted));
    section.querySelector('.count').textContent = mine.length;
    section.querySelector('ul').replaceChildren(...mine.map(cardElement));
  }
}

const past = [];
const undoButton = document.querySelector('#undo');

function commit(next, message) {
  past.push(cards);
  cards = next;
  show(message);
}

function show(message) {
  save();
  draw();
  undoButton.disabled = past.length === 0;
  document.querySelector('#status').textContent = message;
}

function undo() {
  if (!past.length) return;
  cards = past.pop();
  show('Undone.');
}

function move(id, step) {
  const card = cards.find((c) => c.id === id);
  const column = COLUMNS[COLUMNS.indexOf(card.column) + step];
  if (!column) return;
  commit(cards.map((c) => (c === card ? { ...c, column } : c)), `Moved ${card.title} to ${NAMES[column]}.`);
  const li = document.querySelector(`li[data-id="${id}"]`);
  (li.querySelector(`[data-step="${step}"]:enabled`) ?? li.querySelector('button:enabled')).focus();
}

const board = document.querySelector('#board');
board.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  if (button.dataset.step) return move(id, Number(button.dataset.step));
  const card = cards.find((c) => c.id === id);
  commit(cards.filter((c) => c !== card), `Deleted ${card.title}. Undo brings it back.`);
  document.querySelector('#title').focus();
});
board.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const li = event.target.closest('li');
  if (!step || !li) return;
  event.preventDefault();
  move(li.dataset.id, step);
});

undoButton.addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
  if (event.target.closest('input, textarea')) return;
  event.preventDefault();
  undo();
});

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  commit([...cards, { id: crypto.randomUUID(), title, column: 'todo' }], `Added ${title}.`);
  input.value = '';
});

find.addEventListener('input', () => {
  const address = new URL(location.href);
  if (find.value) address.searchParams.set('q', find.value);
  else address.searchParams.delete('q');
  history.replaceState(null, '', address);
  draw();
});

draw();
== tests
const titles = () => $$('#board li span').map((s) => s.textContent).sort();
const box = () => screen.getByLabelText('Find a task');
const otherTab = (cards) => {
  localStorage.setItem('board', JSON.stringify(cards));
  window.dispatchEvent(new StorageEvent('storage', { key: 'board', newValue: JSON.stringify(cards) }));
};

test('the address fills the box and filters the board', () => {
  expect(box()).toHaveValue('TOW');
  expect(titles()).toEqual(['Order new towels']);
  expect($('[data-column="todo"] .count').textContent.trim()).toBe('0');
});
test('typing filters and updates the address, without new history entries', async () => {
  const before = history.length;
  await user.clear(box());
  expect(titles()).toEqual(['Order new towels', 'Water the plants']);
  await user.type(box(), 'water');
  expect(titles()).toEqual(['Water the plants']);
  expect(new URLSearchParams(location.search).get('q')).toBe('water');
  expect(history.length).toBe(before);
});
test('hidden cards are still there after filtering', async () => {
  await user.clear(box());
  await user.type(box(), 'water');
  await user.click(screen.getByRole('button', { name: 'Move Water the plants right' }));
  await user.clear(box());
  expect(titles()).toEqual(['Order new towels', 'Water the plants']);
  expect(JSON.parse(localStorage.getItem('board')).filter((c) => c && c.title).length).toBeGreaterThanOrEqual(2);
});
test('a change from another tab appears, and Undo leaves it alone', async () => {
  await user.clear(box());
  await user.click(screen.getByRole('button', { name: 'Move Water the plants right' }));
  otherTab([{ id: 'z', title: 'Collect the keys', column: 'done' }]);
  await waitFor(() => expect(titles()).toEqual(['Collect the keys']));
  expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
});
== hint
Keep `cards` complete. The filter belongs in `draw()`, which decides what to show.
== hint
`new URL(location.href)`, then `searchParams.set` or `delete`, then `history.replaceState(null, '', address)`.
== hint
Listen for `storage` on `window`. When `event.key` is `board`, load again, empty the undo history and draw.
== why
The filter is a second piece of state, and it belongs in the address: it's about this view, and a link or a reload should keep it. The cards are shared, so they live in storage. The old history described a board that no longer exists, so it goes.
@end

@quiz The board is filtered to "towel". A new feature counts all open tasks with `document.querySelectorAll('#board li').length`. What's wrong?
- Nothing, the page always matches the data | It matches what `draw` chose to show, and the filter makes that a part of the data.
+ It counts only the cards on screen. Count in the `cards` array | Right. The page is one view of the data. Questions about the data go to the data.
- `querySelectorAll` returns a live list, so the number changes | Its result is fixed at the moment of the call, and that isn't the problem here.
@end

@open A second tablet should show the same board. What would have to change, and what new problem appears?
== model
The board would move to a server: load it with `fetch`, and send each change to an API, with a database behind it. The page then needs loading and failure states, and sign-in so strangers can't edit. The new problem is two people changing the board at once. Sending whole boards would let one overwrite the other, so send single changes ("move card s1 to done"), let the server apply them in order, and refresh or push updates to the other tablet.
== rubric
- Moves the source of truth to a server
- Names loading, failure or offline handling
- Spots that two people can overwrite each other
- Says who is allowed to change the board
@end

@ask
? Why redraw everything instead of moving one `li`?
It can't drift out of step with the data. For a few dozen cards the cost is nothing. The price is restoring focus, which you did by hand. Frameworks update only what changed, so focus usually stays where it was.
? How would I add dragging?
Listen for pointer events on a card, follow the pointer, and on release call the same `move` logic. Keep the buttons.
@end

@card Why should the screen be drawn from data rather than read back from it? :: One source of truth can't disagree with itself, and saving, undo and testing all work on the data.
@card What makes undo cheap? :: Never editing old data: each change builds a new array, so earlier ones can be kept.
@card After redrawing a list, what has to be restored for keyboard users? :: Focus.
