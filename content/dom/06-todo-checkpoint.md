---
title: A to-do app for a school fair
goal: Build a to-do app that adds, ticks off, deletes, filters and remembers.
min: 40
v: 2
checkpoint: yes
---
Ren is organising the school fair, and the jobs are on three scraps of paper. Ren wants one page: tasks that can be added, ticked off and deleted, a way to see only what's left, and nothing lost when the phone restarts.

You've done each piece already. Now they go into one app, in four steps. Every step starts where the one before ended.

@pic The app you're building
<svg viewBox="0 0 440 260">
  <rect class="box" x="60" y="10" width="320" height="240" rx="16"/>
  <text class="big start" x="80" y="46">School fair</text>
  <text class="soft start" x="80" y="70">2 left to do</text>
  <rect class="box" x="80" y="84" width="200" height="34" rx="8"/>
  <rect class="main" x="290" y="84" width="70" height="34" rx="8"/>
  <text x="325" y="107">Add</text>
  <rect class="box" x="80" y="128" width="280" height="34" rx="8"/>
  <text class="start" x="94" y="151">Borrow tables</text>
  <rect class="box" x="80" y="170" width="280" height="34" rx="8"/>
  <text class="start soft" x="94" y="193">Print tickets</text>
  <path d="M94 187h100"/>
  <rect class="main" x="80" y="214" width="88" height="26" rx="6"/>
  <text x="124" y="233">All</text>
  <rect class="box" x="176" y="214" width="88" height="26" rx="6"/>
  <text x="220" y="233">To do</text>
  <rect class="box" x="272" y="214" width="88" height="26" rx="6"/>
  <text x="316" y="233">Done</text>
</svg>
== alt
A sketch of the app: a title and count, a box with Add, two tasks, the second crossed out, and three filter buttons.
@end

@order text Ren presses Delete on one task. Put what the app does in order.
== lines
The browser runs the function that was given to that button.
The function makes a new array without that task.
`render()` empties the list.
`render()` draws a row for each task that's left.
== why
The event changes the data first, and the page is drawn from the data afterwards. Every step of this app works that way.
@end

## Step 1: show the list

A task has a number, a text and whether it's done. The list is an array of those objects.

@anatomy js One task
const task = { id: 2, text: "Print tickets", done: true };
== part id: 2 :: Which one | Never changes. Buttons use it.
== part text: "Print tickets" :: What | The words on the page.
== part done: true :: Finished | `true` or `false`.
@end

@quiz Why does each task need `done` as well as its text?
+ So the page can show it crossed out and count what's left | Right. The page is drawn from the data, so the data has to say it.
- So the browser knows to hide it | The browser knows nothing about tasks. Your `render` decides what to show.
- So `localStorage` accepts it | The store accepts any string. That has nothing to do with `done`.

@end

@web html Step 1: show the list
Write `render()`. It draws an `li` for every task, with a button holding the task's text. The button has the class `toggle`, and a done task's `li` has the class `done`. The paragraph with class `left` says how many are not done, such as **2 left to do**.
== file script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>School fair to-do</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>School fair</h1>
      <p class="left"></p>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2a2140; background-color: #f5f2fc; }
main { max-width: 24rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin: 0; }
.left { margin: 4px 0 20px; color: #5d5278; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7a6c9c; border-radius: 8px; }
button { padding: 10px 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #5b3fa8; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 8px; background-color: white; border: 1px solid #e0d9f2; border-radius: 12px; }
li .toggle { flex: 1; text-align: left; font-weight: 500; color: #2a2140; background-color: white; }
li .delete { font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
.done .toggle { color: #8b829f; text-decoration: line-through; }
.filters { display: flex; gap: 8px; margin-top: 20px; }
.filters button { flex: 1; color: #4a3a80; background-color: #e7e0f8; }
.filters .active { color: white; background-color: #5b3fa8; }
== solve script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

render();
== wrong script.js | counting every task
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks;
  left.textContent = `${open.length} left to do`;
}

render();
== wrong script.js | forgetting to mark the done ones
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

render();
== tests
const names = () => $$('li .toggle').map((b) => b.textContent);
const row = (text) => $$('li').find((li) => li.textContent.includes(text));
const press = (text, label) => user.click(within(row(text)).getByRole('button', { name: label ?? text }));
test('three rows, each with its button', () => {
  expect(names()).toEqual(['Borrow tables', 'Print tickets', 'Ask for cake volunteers']);
});
test('the finished one is marked', () => {
  expect(row('Print tickets')).toHaveClass('done');
  expect(row('Borrow tables')).not.toHaveClass('done');
});
test('the count is right', () => {
  expect($('.left').textContent).toBe('2 left to do');
});
== goal
== hint
The row is like the list you drew before: `replaceChildren`, a loop, `createElement`, `append`.
== hint
For the count, `tasks.filter((task) => !task.done).length`.
== why
Everything on the page now comes from `tasks`. The other steps only change `tasks` and call `render()`.
@end

## Step 2: add a task

Adding changes the data, then draws.

@flow Adding a task
== between Ren | tasks | The page
== steps
1 > 2 types "Hang bunting", Enter
2 . gets one more object
2 > 3 `render()`
3 > 1 shows it, and a new count
@end

@web html Step 2: add a task
Make the form work. The new task has a new `id`, the typed text trimmed, and `done: false`. Blank text adds nothing, and the box is empty afterwards. A variable `nextId` starting at 4 gives the ids.
== file script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

render();
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>School fair to-do</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>School fair</h1>
      <p class="left"></p>
      <label for="new">New task</label>
      <form>
        <input id="new">
        <button>Add</button>
      </form>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2a2140; background-color: #f5f2fc; }
main { max-width: 24rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin: 0; }
.left { margin: 4px 0 20px; color: #5d5278; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7a6c9c; border-radius: 8px; }
button { padding: 10px 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #5b3fa8; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 8px; background-color: white; border: 1px solid #e0d9f2; border-radius: 12px; }
li .toggle { flex: 1; text-align: left; font-weight: 500; color: #2a2140; background-color: white; }
li .delete { font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
.done .toggle { color: #8b829f; text-decoration: line-through; }
.filters { display: flex; gap: 8px; margin-top: 20px; }
.filters button { flex: 1; color: #4a3a80; background-color: #e7e0f8; }
.filters .active { color: white; background-color: #5b3fa8; }
== solve script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== wrong script.js | no check for blank text
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== wrong script.js | adding and never drawing
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
});

render();
== tests
const names = () => $$('li .toggle').map((b) => b.textContent);
const row = (text) => $$('li').find((li) => li.textContent.includes(text));
const press = (text, label) => user.click(within(row(text)).getByRole('button', { name: label ?? text }));
test('Enter adds a task and empties the box', async () => {
  await user.type($('#new'), 'Hang bunting{Enter}');
  expect(names().at(-1)).toBe('Hang bunting');
  expect($('#new').value).toBe('');
  expect($('.left').textContent).toBe('3 left to do');
});
test('blank text adds nothing', async () => {
  await user.type($('#new'), '   {Enter}');
  expect($$('li')).toHaveLength(3);
});
== goal
== hint
`submit` on the form, `preventDefault`, then `box.value.trim()`.
== hint
Push `{ id: nextId, text: text, done: false }`, add 1 to `nextId`, clear the box, call `render()`.
== why
The count changed without any extra work, because `render()` works it out every time.
@end

## Step 3: tick off and delete

Each row now has two buttons. Each one carries its task's `id`, in an arrow function that runs on the press.

@pic Two buttons in one row
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="14" width="440" height="56" rx="12"/>
  <rect class="main" x="22" y="24" width="300" height="36" rx="8"/>
  <text x="172" y="47">Borrow tables</text>
  <rect class="bad" x="332" y="24" width="106" height="36" rx="8"/>
  <text x="385" y="47">Delete</text>
  <text class="code soft" x="172" y="104">toggle(1)</text>
  <text class="code soft" x="385" y="104">removeTask(1)</text>
  <path class="dash" d="M172 62v24M385 62v24"/>
</svg>
== alt
A row with two buttons. The task name runs toggle with id 1, and Delete runs removeTask with id 1.
@end

@spot js Ticking off changes nothing on the screen. Which line is missing something after it?
== code
function toggle(id) {
  const task = tasks.find((t) => t.id === id);  ~~ finds the right task by its number
  task.done = !task.done;  /*!!*/
}
== why
The data changed and nobody redrew. Add `render();` after that line. The page only changes when your program draws it.
@end

@web html Step 3: tick off and delete
Pressing a task's button switches `done` on and off. Give every row a second button, with the text **Delete** and the class `delete`, that removes only that task.
== file script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    row.append(name);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>School fair to-do</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>School fair</h1>
      <p class="left"></p>
      <label for="new">New task</label>
      <form>
        <input id="new">
        <button>Add</button>
      </form>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2a2140; background-color: #f5f2fc; }
main { max-width: 24rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin: 0; }
.left { margin: 4px 0 20px; color: #5d5278; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7a6c9c; border-radius: 8px; }
button { padding: 10px 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #5b3fa8; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 8px; background-color: white; border: 1px solid #e0d9f2; border-radius: 12px; }
li .toggle { flex: 1; text-align: left; font-weight: 500; color: #2a2140; background-color: white; }
li .delete { font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
.done .toggle { color: #8b829f; text-decoration: line-through; }
.filters { display: flex; gap: 8px; margin-top: 20px; }
.filters button { flex: 1; color: #4a3a80; background-color: #e7e0f8; }
.filters .active { color: white; background-color: #5b3fa8; }
== solve script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== wrong script.js | removing the task with that text, so a twin goes too
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  const gone = tasks.find((t) => t.id === id);
  tasks = tasks.filter((t) => t.text !== gone.text);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== wrong script.js | changing the data without drawing again
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== tests
const names = () => $$('li .toggle').map((b) => b.textContent);
const row = (text) => $$('li').find((li) => li.textContent.includes(text));
const press = (text, label) => user.click(within(row(text)).getByRole('button', { name: label ?? text }));
test('pressing a task ticks it off and back', async () => {
  await press('Borrow tables');
  expect(row('Borrow tables')).toHaveClass('done');
  expect($('.left').textContent).toBe('1 left to do');
  await press('Borrow tables');
  expect(row('Borrow tables')).not.toHaveClass('done');
});
test('Delete takes away that task only', async () => {
  await user.type($('#new'), 'Borrow tables{Enter}');
  await user.click(within($$('li')[0]).getByRole('button', { name: 'Delete' }));
  expect(names()).toEqual(['Print tickets', 'Ask for cake volunteers', 'Borrow tables']);
});
== goal
== hint
Write `toggle(id)` and `removeTask(id)`. Give each button a listener like `() => toggle(task.id)`.
== hint
In `toggle`, `find` the task by `id` and set `task.done = !task.done`. In `removeTask`, use `filter`.
== why
Both buttons follow the pattern: find the data by `id`, change it, draw.
@end

## Step 4: filter and remember

Filtering changes what you show, never what you keep. Store which view is chosen, and let `render()` draw only those.

@pic Filtering reads the data, it doesn't cut it
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="200" height="150" rx="12"/>
  <text class="code" x="110" y="46">tasks</text>
  <text x="110" y="82">Borrow tables</text>
  <text x="110" y="112">Print tickets ✓</text>
  <text x="110" y="142">Cake helpers</text>
  <path d="M222 95h48"/>
  <path class="solid" d="M270 87l12 8-12 8z"/>
  <text class="soft" x="246" y="76">view</text>
  <rect class="main" x="292" y="60" width="158" height="70" rx="12"/>
  <text x="371" y="92">Print tickets ✓</text>
  <text class="soft" x="371" y="116">view: "done"</text>
</svg>
== alt
All three tasks stay in the data. With the view set to done, only Print tickets is drawn.
@end

@quiz The page shows only the done tasks. You add one. Why doesn't it appear?
+ A new task isn't done, so this view leaves it out | Right. It's in the data, and it shows again under All or To do.
- The filter deleted it | Filtering only chooses what to draw.
- It wasn't saved | It was pushed and saved. It's only hidden from this view.

@end

@web html Step 4: filter and remember
Two last things.

1. **All**, **To do** and **Done** show the matching tasks. The pressed one gets the class `active`, the others lose it. The count still counts all open tasks.
2. Tasks survive a reload. Save them under the key `fair`. Keep `nextId` above every saved `id`.
== file script.js
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

render();
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>School fair to-do</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>School fair</h1>
      <p class="left"></p>
      <label for="new">New task</label>
      <form>
        <input id="new">
        <button>Add</button>
      </form>
      <ul></ul>
      <div class="filters">
        <button id="all" class="active">All</button>
        <button id="open">To do</button>
        <button id="done">Done</button>
      </div>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2a2140; background-color: #f5f2fc; }
main { max-width: 24rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin: 0; }
.left { margin: 4px 0 20px; color: #5d5278; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7a6c9c; border-radius: 8px; }
button { padding: 10px 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #5b3fa8; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 8px; background-color: white; border: 1px solid #e0d9f2; border-radius: 12px; }
li .toggle { flex: 1; text-align: left; font-weight: 500; color: #2a2140; background-color: white; }
li .delete { font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
.done .toggle { color: #8b829f; text-decoration: line-through; }
.filters { display: flex; gap: 8px; margin-top: 20px; }
.filters button { flex: 1; color: #4a3a80; background-color: #e7e0f8; }
.filters .active { color: white; background-color: #5b3fa8; }
== solve script.js
let tasks = JSON.parse(localStorage.getItem("fair")) ?? [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 1;
for (const task of tasks) {
  if (task.id >= nextId) nextId = task.id + 1;
}
let view = "all";

function visible() {
  if (view === "open") return tasks.filter((t) => !t.done);
  if (view === "done") return tasks.filter((t) => t.done);
  return tasks;
}
function render() {
  list.replaceChildren();
  for (const task of visible()) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
  localStorage.setItem("fair", JSON.stringify(tasks));
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

for (const id of ["all", "open", "done"]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    view = id;
    for (const button of document.querySelectorAll(".filters button")) {
      button.classList.remove("active");
    }
    document.querySelector(`#${id}`).classList.add("active");
    render();
  });
}

render();
== wrong script.js | filtering by removing tasks from the data
let tasks = JSON.parse(localStorage.getItem("fair")) ?? [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 1;
for (const task of tasks) {
  if (task.id >= nextId) nextId = task.id + 1;
}
let view = "all";

function visible() {
  if (view === "open") tasks = tasks.filter((t) => !t.done);
  if (view === "done") tasks = tasks.filter((t) => t.done);
  return tasks;
}
function render() {
  list.replaceChildren();
  for (const task of visible()) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
  localStorage.setItem("fair", JSON.stringify(tasks));
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

for (const id of ["all", "open", "done"]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    view = id;
    for (const button of document.querySelectorAll(".filters button")) {
      button.classList.remove("active");
    }
    document.querySelector(`#${id}`).classList.add("active");
    render();
  });
}

render();
== wrong script.js | saving and never reading it back
let tasks = [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 1;
for (const task of tasks) {
  if (task.id >= nextId) nextId = task.id + 1;
}
let view = "all";

function visible() {
  if (view === "open") return tasks.filter((t) => !t.done);
  if (view === "done") return tasks.filter((t) => t.done);
  return tasks;
}
function render() {
  list.replaceChildren();
  for (const task of visible()) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
  localStorage.setItem("fair", JSON.stringify(tasks));
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

for (const id of ["all", "open", "done"]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    view = id;
    for (const button of document.querySelectorAll(".filters button")) {
      button.classList.remove("active");
    }
    document.querySelector(`#${id}`).classList.add("active");
    render();
  });
}

render();
== wrong script.js | starting nextId at 4 again after a reload, so two tasks share an id
let tasks = JSON.parse(localStorage.getItem("fair")) ?? [
  { id: 1, text: "Borrow tables", done: false },
  { id: 2, text: "Print tickets", done: true },
  { id: 3, text: "Ask for cake volunteers", done: false },
];
const list = document.querySelector("ul");
const left = document.querySelector(".left");

const form = document.querySelector("form");
const box = document.querySelector("#new");
let nextId = 4;
let view = "all";

function visible() {
  if (view === "open") return tasks.filter((t) => !t.done);
  if (view === "done") return tasks.filter((t) => t.done);
  return tasks;
}
function render() {
  list.replaceChildren();
  for (const task of visible()) {
    const row = document.createElement("li");
    if (task.done) row.classList.add("done");
    const name = document.createElement("button");
    name.classList.add("toggle");
    name.textContent = task.text;
    name.addEventListener("click", () => toggle(task.id));
    const remove = document.createElement("button");
    remove.classList.add("delete");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => removeTask(task.id));
    row.append(name);
    row.append(remove);
    list.append(row);
  }
  const open = tasks.filter((task) => !task.done);
  left.textContent = `${open.length} left to do`;
  localStorage.setItem("fair", JSON.stringify(tasks));
}

function toggle(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  render();
}

function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = box.value.trim();
  if (text === "") return;
  tasks.push({ id: nextId, text: text, done: false });
  nextId += 1;
  box.value = "";
  render();
});

for (const id of ["all", "open", "done"]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    view = id;
    for (const button of document.querySelectorAll(".filters button")) {
      button.classList.remove("active");
    }
    document.querySelector(`#${id}`).classList.add("active");
    render();
  });
}

render();
== tests
const names = () => $$('li .toggle').map((b) => b.textContent);
const row = (text) => $$('li').find((li) => li.textContent.includes(text));
const press = (text, label) => user.click(within(row(text)).getByRole('button', { name: label ?? text }));
const reload = () => {
  const page = new DOMParser().parseFromString(source('index.html'), 'text/html');
  document.body.replaceWith(page.body);
  new Function(source('script.js'))();
};
test('the filters show the matching tasks', async () => {
  await user.click($('#done'));
  expect(names()).toEqual(['Print tickets']);
  expect($('#done')).toHaveClass('active');
  expect($('#all')).not.toHaveClass('active');
  await user.click($('#open'));
  expect(names()).toEqual(['Borrow tables', 'Ask for cake volunteers']);
  await user.click($('#all'));
  expect(names()).toHaveLength(3);
});
test('changes are still there after a reload', async () => {
  await press('Borrow tables');
  await user.type($('#new'), 'Hang bunting{Enter}');
  reload();
  expect(row('Borrow tables')).toHaveClass('done');
  expect(names()).toContain('Hang bunting');
});
test('new tasks after a reload get their own id', async () => {
  await user.type($('#new'), 'Hang bunting{Enter}');
  reload();
  await user.type($('#new'), 'Sell raffle{Enter}');
  await user.click(within(row('Sell raffle')).getByRole('button', { name: 'Delete' }));
  expect(names()).toContain('Hang bunting');
});
== goal
== hint
Keep a variable `view` with `"all"`, `"open"` or `"done"`, and write a function that gives back the tasks to show. Never remove tasks to filter.
== hint
Save at the end of `render()`, so every change is saved. After loading, loop over the tasks and set `nextId` to one more than the largest `id`.
== why
That is a whole app: data, a `render` function, events that change the data, and storage.
@end

@ask
? Where would a team keep this list, so everyone sees it?
On a server. `localStorage` belongs to one browser on one device.
? Is this how large apps are built?
The idea is the same: data, a function that draws it, and events that change it. Big apps use tools that redraw only what changed.
@end

@card In a to-do app, what do the buttons change: the page or the data? :: The data. Then <code>render()</code> draws the page from it.
@card How should a filter work? :: Draw a filtered copy. Keep all the items in the data.
