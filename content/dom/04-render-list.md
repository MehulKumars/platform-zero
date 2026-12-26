---
title: Draw a list from data
goal: Keep a list in an array and draw it on the page, with adding and removing.
min: 17
v: 2
---
Six friends are going camping, and somebody has to keep the list of what to bring. It changes all week: somebody adds a lantern, somebody crosses off the second stove. You can't write it into the HTML ahead of time. Your program has to build it.

@demo html The packing list
Add a thing and press Enter. Then remove one.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camping list</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <label for="thing">Thing to pack</label>
      <form>
        <input id="thing">
        <button>Add</button>
      </form>
      <ul></ul>
    </main>
  </body>
</html>
== file script.js
let items = [
  { id: 1, name: "Tent" },
  { id: 2, name: "Lantern" },
  { id: 3, name: "Coffee pot" },
];
let nextId = 4;
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item.name;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => remove(item.id));
    row.append(button);
    list.append(row);
  }
}

function remove(id) {
  items = items.filter((item) => item.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = box.value.trim();
  if (name === "") return;
  items.push({ id: nextId, name: name });
  nextId += 1;
  box.value = "";
  render();
});

render();
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding: 10px 12px 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
li button { padding: 6px 12px; font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
== tests
test('things can be added and removed', async () => {
  await user.type($('#thing'), 'Matches{Enter}');
  expect($$('li')).toHaveLength(4);
  await user.click($$('li button')[0]);
  expect($$('li')).toHaveLength(3);
  expect($('ul').textContent).not.toContain('Tent');
});
== why
The HTML holds an empty `<ul>`. Every row you see was made by the program from an array.
@end

## Make an element

### Create it, fill it, place it

Your program can make new elements. `document.createElement` takes a tag name and gives back a new element. It isn't on the page yet.

You fill it with `textContent`, and then `append` puts it inside another element, after what's already there.

@anatomy js A new list item in three lines
const row = document.createElement("li");
row.textContent = "Lantern";
list.append(row);
== part createElement :: Make | A new element of the kind you name.
== part "li" :: Which tag | Without the angle brackets.
== part textContent :: Fill | Put words in it.
== part append :: Place | Add it at the end of `list`.
@end

@pic Where the new element goes
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="14" width="200" height="182" rx="12"/>
  <text class="code" x="110" y="40">&lt;ul&gt;</text>
  <rect class="box" x="30" y="56" width="160" height="34" rx="6"/>
  <text x="110" y="79">Tent</text>
  <rect class="box" x="30" y="100" width="160" height="34" rx="6"/>
  <text x="110" y="123">Stove</text>
  <rect class="dash" x="30" y="144" width="160" height="34" rx="6"/>
  <text class="soft" x="110" y="167">the end</text>
  <rect class="main" x="280" y="144" width="170" height="34" rx="6"/>
  <text x="365" y="167">Lantern</text>
  <path d="M272 161h-70"/>
  <path class="solid" d="M202 153l-12 8 12 8z"/>
  <text class="code" x="365" y="132">append</text>
</svg>
== alt
A list with Tent and Stove. The new item, Lantern, is being appended at the end of the list.
@end

@web html One more thing to pack
The list has two items. Make a new `li` with the text **Lantern** and append it to the `ul`.
== file script.js
const list = document.querySelector("ul");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camping list</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <ul>
        <li>Tent</li>
        <li>Stove</li>
      </ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding: 10px 12px 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
li button { padding: 6px 12px; font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
== solve script.js
const list = document.querySelector("ul");
const row = document.createElement("li");
row.textContent = "Lantern";
list.append(row);
== wrong script.js | changing the list's text, which wipes the other items
const list = document.querySelector("ul");
list.textContent = "Lantern";
== wrong script.js | making the element and never appending it
const list = document.querySelector("ul");
const row = document.createElement("li");
row.textContent = "Lantern";
== tests
test('there are three items, the lantern last', () => {
  expect($$('li').map((li) => li.textContent)).toEqual(['Tent', 'Stove', 'Lantern']);
});
test('the lantern is inside the list', () => {
  expect($('ul').lastElementChild.tagName).toBe('LI');
});
== hint
Three steps: `createElement`, set the text, `append`.
== hint
`const row = document.createElement("li");` then give it text and `list.append(row);`
== why
The element exists as soon as you create it. Only `append` puts it on the page.
@end

## One function draws the list

### Keep the data in an array

Adding rows one at a time gets messy once things are removed too. Keep the list in an array, and write one function, usually called `render`, that draws the whole list from it.

`replaceChildren()` with nothing in the brackets empties an element. So `render` empties the list, then adds a row for every entry.

@walk text Drawing two things
The array has a tent and a stove.
== step
| row Data: Tent, Stove
| row Page: empty
`render` starts. `replaceChildren()` has emptied the list.
== step
| row Data: Tent, Stove
| row Page: Tent
The loop takes the first entry, makes an `li` and appends it.
== step
| row Data: Tent, Stove
| row Page: Tent, Stove
The second entry gets its own `li`. The page now matches the array.
== step
| row Data: Tent, Stove, Lantern
| row Page: Tent, Stove
| ask: The array got a Lantern. What shows on the page? :: Still two rows, until render runs again | Three rows at once | An empty list
The page doesn't watch the array. You call `render()` after every change.
@end

@why Why draw all of it
Changing one row means finding it and working out what's different. Emptying and drawing again is one path that always matches the data. For a list of this size it's fast enough. This idea, data first and the page drawn from it, is what **React**, a very popular tool for building pages, is built around.
@end

@web html Draw the whole list
Write `render()`. It empties the `ul` and then appends an `li` for every name in `items`. Call it once at the end.
== file script.js
const items = ["Tent", "Stove", "Lantern"];
const list = document.querySelector("ul");

function render() {

}
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camping list</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding: 10px 12px 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
li button { padding: 6px 12px; font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
== solve script.js
const items = ["Tent", "Stove", "Lantern"];
const list = document.querySelector("ul");

function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
}

render();
== wrong script.js | never emptying, so a second render doubles the list
const items = ["Tent", "Stove", "Lantern"];
const list = document.querySelector("ul");
function render() {
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
}
render();
== wrong script.js | making the li once, outside the loop
const items = ["Tent", "Stove", "Lantern"];
const list = document.querySelector("ul");
const row = document.createElement("li");
function render() {
  list.replaceChildren();
  for (const item of items) {
    row.textContent = item;
    list.append(row);
  }
}
render();
== tests
test('every name is a row, in order', () => {
  expect($$('li').map((li) => li.textContent)).toEqual(['Tent', 'Stove', 'Lantern']);
});
test('drawing again does not double the list', () => {
  new Function(source('script.js') + '\nrender();')();
  expect($$('li')).toHaveLength(3);
});
== hint
Empty the list first with `list.replaceChildren();`, then loop with `for (const item of items)`.
== hint
Inside the loop: create an `li`, set its text to `item`, append it. After the function, call `render();`.
== why
Call `render()` as often as you like. The list always ends up as the array says.
@end

## Typed text stays text

### Two ways of putting text in

There's a property called `innerHTML`. It reads a string as HTML. That looks handy, and it's dangerous with anything a person typed.

@demo html The same words, two ways
Both get the string `<b>Free stove</b>`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Two ways</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <p class="a"></p>
    <p class="b"></p>
  </body>
</html>
== file script.js
const typed = "<b>Free stove</b>";
document.querySelector(".a").innerHTML = typed;
document.querySelector(".b").textContent = typed;
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
p { padding: 12px 16px; border: 1px solid #ccc; border-radius: 10px; }
== tests
test('one is bold, the other shows the tags', () => {
  expect($('.a b')).toBeTruthy();
  expect($('.b').textContent).toBe('<b>Free stove</b>');
});
== why
`innerHTML` turned the words into an element. `textContent` showed exactly what was typed.
@end

### Why it matters

A tag can carry code that runs. If someone types one into a list that others see, and you use `innerHTML`, their code runs on those visitors' screens. With `textContent` it's only letters.

@spot js Names typed by visitors go on a public list. Which line lets them run code?
== code
const row = document.createElement("li");  ~~ making an element is harmless
row.innerHTML = box.value;  //!!
list.append(row);  ~~ appending the element is fine
== why
`innerHTML` reads what was typed as HTML. Use `row.textContent = box.value;` and whatever they type stays text.
@end

## Add to the list

Adding is three steps: read the box, change the array, draw. The page is never edited by hand.

@flow One added thing
== between Person | The array | The page
== steps
1 > 2 types "Matches", presses Enter
2 . `push` adds the entry
2 > 3 `render()` draws every entry
3 > 1 shows it
@end

After adding, set `box.value = ""` to empty the box. And check for an empty name, so that pressing Enter twice doesn't add a blank row.

@web html Add things from a box
On submit, take the trimmed text, ignore it if it's empty, `push` it into `items`, empty the box and call `render()`.
== file script.js
const items = ["Tent", "Stove"];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
}

render();
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camping list</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <label for="thing">Thing to pack</label>
      <form>
        <input id="thing">
        <button>Add</button>
      </form>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding: 10px 12px 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
li button { padding: 6px 12px; font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
== solve script.js
const items = ["Tent", "Stove"];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = box.value.trim();
  if (name === "") return;
  items.push(name);
  box.value = "";
  render();
});

render();
== wrong script.js | pushing without checking, so blank rows appear
const items = ["Tent", "Stove"];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");
function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  items.push(box.value);
  box.value = "";
  render();
});
render();
== wrong script.js | adding to the array and not drawing
const items = ["Tent", "Stove"];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");
for (const item of items) {
  const row = document.createElement("li");
  row.textContent = item;
  list.append(row);
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (box.value.trim() === "") return;
  items.push(box.value.trim());
  box.value = "";
});
== tests
const names = () => $$('li').map((li) => li.textContent);
test('Enter adds the thing at the end and empties the box', async () => {
  await user.type($('#thing'), 'Matches{Enter}');
  expect(names()).toEqual(['Tent', 'Stove', 'Matches']);
  expect($('#thing').value).toBe('');
});
test('blank names are ignored', async () => {
  await user.type($('#thing'), '   {Enter}');
  expect(names()).toEqual(['Tent', 'Stove']);
});
test('tags stay as letters', async () => {
  await user.type($('#thing'), '<b>Rope</b>{Enter}');
  expect(names()[2]).toBe('<b>Rope</b>');
});
== hint
Listen for `submit` on the form, call `preventDefault`, and read `box.value.trim()`.
== hint
`if (name === "") return;` before the `push`.
== why
The box, the array and the page each have one job, and `render` connects the last two.
@end

## Remove from the list

### Which one was pressed

Each row gets its own **Remove** button, made in `render`. The button needs to know which entry it belongs to. So give every entry a number that never changes, called an `id`.

In the listener, an arrow function carries that number: `() => remove(item.id)`. It runs only when the button is pressed. Removing is then a `filter` that keeps every other entry.

@anatomy js The button on each row
button.addEventListener("click", () => remove(item.id));
== part "click" :: When | On a press.
== part () => :: Later | A function made now, run on the press.
== part remove(item.id) :: What | Remove this row's own entry.
@end

@pic Filter keeps everything except one id
<svg viewBox="0 0 460 180">
  <text class="soft start" x="10" y="24">before</text>
  <rect class="box" x="10" y="36" width="134" height="42" rx="8"/>
  <text x="77" y="63">1 Tent</text>
  <rect class="bad" x="163" y="36" width="134" height="42" rx="8"/>
  <text x="230" y="63">2 Stove</text>
  <rect class="box" x="316" y="36" width="134" height="42" rx="8"/>
  <text x="383" y="63">3 Lantern</text>
  <text class="soft start" x="10" y="118">after remove(2)</text>
  <rect class="box" x="10" y="130" width="134" height="42" rx="8"/>
  <text x="77" y="157">1 Tent</text>
  <rect class="box" x="163" y="130" width="134" height="42" rx="8"/>
  <text x="230" y="157">3 Lantern</text>
</svg>
== alt
Three entries with ids 1, 2 and 3. After removing id 2, the entries with ids 1 and 3 are left.
@end

@web html The whole list, on your own
Build the list from the array. **Add** (or Enter) adds a thing with a new `id`, blank names are ignored, and every row has a **Remove** button. Put the name in the row first, then append the button to the row.
== file script.js
let items = [
  { id: 1, name: "Tent" },
  { id: 2, name: "Stove" },
];
let nextId = 3;
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Camping list</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <label for="thing">Thing to pack</label>
      <form>
        <input id="thing">
        <button>Add</button>
      </form>
      <ul></ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding: 10px 12px 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
li button { padding: 6px 12px; font-size: 0.875rem; color: #7f1d1d; background-color: #fbe4e0; }
== solve script.js
let items = [
  { id: 1, name: "Tent" },
  { id: 2, name: "Stove" },
];
let nextId = 3;
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item.name;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => remove(item.id));
    row.append(button);
    list.append(row);
  }
}

function remove(id) {
  items = items.filter((item) => item.id !== id);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = box.value.trim();
  if (name === "") return;
  items.push({ id: nextId, name: name });
  nextId += 1;
  box.value = "";
  render();
});

render();
== wrong script.js | filtering without keeping the result
let items = [
  { id: 1, name: "Tent" },
  { id: 2, name: "Stove" },
];
let nextId = 3;
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");
function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item.name;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => { items.filter((x) => x.id !== item.id); render(); });
    row.append(button);
    list.append(row);
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (box.value.trim() === "") return;
  items.push({ id: nextId, name: box.value.trim() });
  nextId += 1;
  box.value = "";
  render();
});
render();
== wrong script.js | removing by name, so two things with the same name both go
let items = [
  { id: 1, name: "Tent" },
  { id: 2, name: "Stove" },
];
let nextId = 3;
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");
function render() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item.name;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => { items = items.filter((x) => x.name !== item.name); render(); });
    row.append(button);
    list.append(row);
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (box.value.trim() === "") return;
  items.push({ id: nextId, name: box.value.trim() });
  nextId += 1;
  box.value = "";
  render();
});
render();
== tests
const names = () => $$('li').map((li) => li.firstChild.textContent);
const removeAt = (i) => user.click(within($$('li')[i]).getByRole('button', { name: 'Remove' }));
test('the list starts with both things, each with a button', () => {
  expect(names()).toEqual(['Tent', 'Stove']);
  expect($$('li button')).toHaveLength(2);
});
test('adding works, and blanks are ignored', async () => {
  await user.type($('#thing'), 'Rope{Enter}');
  await user.type($('#thing'), '  {Enter}');
  expect(names()).toEqual(['Tent', 'Stove', 'Rope']);
});
test('Remove takes away only that row', async () => {
  await user.type($('#thing'), 'Tent{Enter}');
  await removeAt(0);
  expect(names()).toEqual(['Stove', 'Tent']);
  await removeAt(1);
  expect(names()).toEqual(['Stove']);
});
== hint
Write `render` first and check the two rows. Then `remove(id)`, then the submit listener.
== hint
In `remove`, give `items` the result: `items = items.filter((item) => item.id !== id);` and then `render()`.
== why
You've built the loop that most apps run: an event changes the data, and `render` draws the data.
@end

@ask
? Does emptying and drawing again make the page flicker?
No. The browser draws the screen after your function has finished, so nobody sees the empty list in between.
? Why does each thing need an `id`?
Two things can have the same name. The `id` is different for every one, so you remove the right one.
@end

@card What does <code>createElement("li")</code> give you, and when does it show? :: A new element that isn't on the page. It shows once you <code>append</code> it somewhere.
@card Why put typed text in with <code>textContent</code> and not <code>innerHTML</code>? :: <code>innerHTML</code> reads it as HTML, so a visitor could put code on your page.
@card What happens after every change to the array? :: You call <code>render()</code> again.
