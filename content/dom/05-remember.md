---
title: Remember it after a reload
goal: Keep a list and a setting in the browser, so they're still there next time.
min: 17
v: 2
---
You typed eleven things into the camping list, closed the tab to check the weather, and came back to an empty page. A variable lives only as long as the page does. The browser can keep a few things for you after that.

@demo html A page that remembers your name
Type your name and press Save. Then press the reload button above the preview.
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
      <p class="hello">Who is packing?</p>
      <label for="who">Your name</label>
      <form>
        <input id="who">
        <button>Save</button>
      </form>
    </main>
  </body>
</html>
== file script.js
const hello = document.querySelector(".hello");
const form = document.querySelector("form");
const box = document.querySelector("#who");

function greet() {
  const who = localStorage.getItem("who");
  if (who !== null) {
    hello.textContent = `Welcome back, ${who}`;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  localStorage.setItem("who", box.value);
  greet();
});

greet();
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; margin-top: 8px; padding: 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
.hello { font-size: 1.25rem; font-weight: 700; }
.dark { color: #edf2e6; background-color: #172014; }
.dark li { color: #edf2e6; background-color: #232e1f; border: 1px solid #3a4a33; }
== tests
test('the name is saved and greets you', async () => {
  await user.type($('#who'), 'Mira{Enter}');
  expect(localStorage.getItem('who')).toBe('Mira');
  expect($('.hello').textContent).toBe('Welcome back, Mira');
});
== why
The page saved your name in the browser, and read it back when it started again.
@end

## Save a string

### Put it in, take it out

`localStorage` is a small store in the browser, one for each website. You put a value in under a name you choose, the **key**, and read it back with the same key.

@anatomy js Writing and reading
localStorage.setItem("who", "Mira");
const who = localStorage.getItem("who");
== part setItem :: Save | Stores a value under a key.
== part "who" :: The key | Your name for it.
== part "Mira" :: The value | What's kept.
== part getItem :: Read | Gives back what's under the key.
@end

@pic What the store holds
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="440" height="150" rx="14"/>
  <text class="code" x="230" y="36">localStorage</text>
  <rect class="box" x="40" y="54" width="130" height="38" rx="6"/>
  <text class="code" x="105" y="78">"who"</text>
  <rect class="main" x="190" y="54" width="230" height="38" rx="6"/>
  <text class="code" x="305" y="78">"Mira"</text>
  <rect class="box" x="40" y="104" width="130" height="38" rx="6"/>
  <text class="code" x="105" y="128">"theme"</text>
  <rect class="main" x="190" y="104" width="230" height="38" rx="6"/>
  <text class="code" x="305" y="128">"dark"</text>
</svg>
== alt
localStorage drawn as a box with two rows: the key who holds Mira, and the key theme holds dark.
@end

Everything in it is a string. It stays after you close the tab, until your program or the person clears it.

@word ~key, keys :: The name under which something is saved, such as `"who"`.

@web html Save the packer's name
On submit, save what's in the box under the key `who`. Then show `Welcome back, Mira` in the paragraph.
== file script.js
const hello = document.querySelector(".hello");
const form = document.querySelector("form");
const box = document.querySelector("#who");

form.addEventListener("submit", (event) => {
  event.preventDefault();

});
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
      <p class="hello">Who is packing?</p>
      <label for="who">Your name</label>
      <form>
        <input id="who">
        <button>Save</button>
      </form>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; margin-top: 8px; padding: 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
.hello { font-size: 1.25rem; font-weight: 700; }
.dark { color: #edf2e6; background-color: #172014; }
.dark li { color: #edf2e6; background-color: #232e1f; border: 1px solid #3a4a33; }
== solve script.js
const hello = document.querySelector(".hello");
const form = document.querySelector("form");
const box = document.querySelector("#who");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  localStorage.setItem("who", box.value);
  hello.textContent = `Welcome back, ${box.value}`;
});
== wrong script.js | putting the word who where the value goes
const hello = document.querySelector(".hello");
const form = document.querySelector("form");
const box = document.querySelector("#who");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  localStorage.setItem(box.value, "who");
  hello.textContent = `Welcome back, ${box.value}`;
});
== tests
test('the name is saved under who', async () => {
  await user.type($('#who'), 'Mira{Enter}');
  expect(localStorage.getItem('who')).toBe('Mira');
});
test('the page greets you', async () => {
  await user.type($('#who'), 'Jonas{Enter}');
  expect($('.hello').textContent).toBe('Welcome back, Jonas');
});
== hint
`setItem` takes two things: the key first, then the value.
== hint
`localStorage.setItem("who", box.value);`
== why
The value is stored. Reading it back on the next visit is the other half.
@end

## Nothing there the first time

On your first visit nothing has been saved yet. `getItem` then gives `null`, the same "nothing here" you met with `querySelector`.

### A fallback with two question marks

The two question marks `??` mean: use the left side, and if it's `null` or `undefined`, use the right side.

@anatomy js A fallback value
const who = localStorage.getItem("who") ?? "friend";
== part localStorage.getItem("who") :: Try this | The saved value, or `null`.
== part ?? :: Or else | Takes over only for `null` or `undefined`.
== part "friend" :: Fallback | What you use on a first visit.
@end

@predict js Which values survive?
console.log(null ?? "friend");
console.log("Mira" ?? "friend");
console.log(0 ?? 10);
== options
friend\nMira\n0
friend\nMira\n10
null\nMira\n0
== output
friend
Mira
0
== why
Only `null` and `undefined` are replaced. 0 is a real value, so it stays.
@end

## Lists become text

The store only keeps strings, and your list is an array. Save it as it is and you'd get its items glued together with commas.

`JSON.stringify` writes a value out as a string. `JSON.parse` reads that string back into a value. The format is called **JSON**, and it looks much like the way you write arrays and objects.

@walk js There and back
== code
const items = ["Tent", "Stove"];
const text = JSON.stringify(items);
const back = JSON.parse(text);
console.log(text);
console.log(back.length);
== step 1
| items = an array of 2
An array, as usual.
== step 2
| text = '["Tent","Stove"]'
`JSON.stringify` turns it into one string. The brackets and quotes are characters in it.
== step 3
| back = an array of 2
`JSON.parse` builds a new array from the string.
== step 4
| out: ["Tent","Stove"]
This is exactly what would go into `localStorage`.
== step 5
| out: 2
`back` is a real array again, with a `length`.
@end

@word JSON :: A way of writing values as text, such as `["Tent","Stove"]`, made to be saved or sent.

If there's nothing saved, `getItem` gives `null`, `JSON.parse(null)` is `null`, and `??` gives the empty list.

@quiz What goes wrong with `localStorage.setItem("camping", items)`, when `items` is an array?
+ It saves `Tent,Stove`, a string that `JSON.parse` can't read | Right. The array is turned into a string by joining its items with commas.
- It saves the array, and `getItem` gives an array back | The store only keeps strings. You'd get a string back.
- It stops with an error | It doesn't. It quietly saves the joined string, which is harder to notice.

@end

## The list that stays

Two changes to the list from before. Read the saved list when the page starts, and save the list every time it changes.

@flow Two moments that matter
== between Your program | localStorage | The page
== steps
1 > 2 reads `"camping"` at the start
1 > 3 draws the list
1 > 2 saves after each change
@end

@web html Keep the camping list
Start `items` from what's saved under the key `camping`, or an empty list. Save the list after adding a thing.
== file script.js
let items = [];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const name of items) {
    const row = document.createElement("li");
    row.textContent = name;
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
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; margin-top: 8px; padding: 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
.hello { font-size: 1.25rem; font-weight: 700; }
.dark { color: #edf2e6; background-color: #172014; }
.dark li { color: #edf2e6; background-color: #232e1f; border: 1px solid #3a4a33; }
== solve script.js
let items = JSON.parse(localStorage.getItem("camping")) ?? [];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const name of items) {
    const row = document.createElement("li");
    row.textContent = name;
    list.append(row);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = box.value.trim();
  if (name === "") return;
  items.push(name);
  localStorage.setItem("camping", JSON.stringify(items));
  box.value = "";
  render();
});

render();
== wrong script.js | reading the text but never turning it back into a list
let items = localStorage.getItem("camping") ?? [];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const name of items) {
    const row = document.createElement("li");
    row.textContent = name;
    list.append(row);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = box.value.trim();
  if (name === "") return;
  items.push(name);
  localStorage.setItem("camping", JSON.stringify(items));
  box.value = "";
  render();
});

render();
== wrong script.js | saving the list only when the page starts
let items = JSON.parse(localStorage.getItem("camping")) ?? [];
const list = document.querySelector("ul");
const form = document.querySelector("form");
const box = document.querySelector("#thing");

function render() {
  list.replaceChildren();
  for (const name of items) {
    const row = document.createElement("li");
    row.textContent = name;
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
localStorage.setItem("camping", JSON.stringify(items));
== tests
const reload = () => {
  const page = new DOMParser().parseFromString(source('index.html'), 'text/html');
  document.body.replaceWith(page.body);
  new Function(source('script.js'))();
};
test('a first visit shows an empty list and no errors', () => {
  expect($$('li')).toHaveLength(0);
  expect(errors()).toEqual([]);
});
test('the things are still there after a reload', async () => {
  await user.type($('#thing'), 'Tent{Enter}');
  await user.type($('#thing'), 'Stove{Enter}');
  reload();
  expect($$('li').map((li) => li.textContent)).toEqual(['Tent', 'Stove']);
});
test('adding after a reload keeps the old things', async () => {
  await user.type($('#thing'), 'Tent{Enter}');
  reload();
  await user.type($('#thing'), 'Rope{Enter}');
  reload();
  expect($$('li').map((li) => li.textContent)).toEqual(['Tent', 'Rope']);
});
== hint
The first line changes to `JSON.parse(localStorage.getItem("camping")) ?? []`.
== hint
After `items.push(name);`, add `localStorage.setItem("camping", JSON.stringify(items));`
== why
Save right after each change. There's no reliable moment for "the page is closing", especially on a phone.
@end

## A setting that stays

A night mode is a class on the `body`. To remember it, save which one was chosen, and put the class back when the page starts.

`classList.contains("dark")` gives `true` or `false`: does the element have that class right now?

@pic The same choice, two visits
<svg viewBox="0 0 460 180">
  <text class="soft" x="110" y="24">first visit</text>
  <rect class="box" x="10" y="38" width="200" height="56" rx="10"/>
  <text x="110" y="72">press Night mode</text>
  <text class="soft" x="350" y="24">next visit</text>
  <rect class="main" x="250" y="38" width="200" height="56" rx="10"/>
  <text x="350" y="72">starts dark</text>
  <rect class="mark" x="130" y="128" width="200" height="40" rx="10"/>
  <text class="code" x="230" y="153">theme: "dark"</text>
  <path d="M110 94v22h80v12M350 94v22h-80v12"/>
</svg>
== alt
On the first visit a press saves theme dark in the store. On the next visit the page reads it and starts dark.
@end

@web html Night mode that lasts
When the button is pressed the page toggles `dark`. Make the choice survive a reload, under the key `theme`.
== file script.js
const button = document.querySelector("button");

button.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Night mode</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Camping list</h1>
      <button>Night mode</button>
      <ul>
        <li>Tent</li>
        <li>Lantern</li>
      </ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #1f2b1f; background-color: #f3f6ec; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
label { display: block; font-weight: 600; margin-bottom: 4px; }
form { display: flex; gap: 8px; }
input { flex: 1; min-width: 0; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d8a6a; border-radius: 8px; }
button { padding: 10px 16px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #3f6b2f; }
ul { padding: 0; margin: 16px 0 0; }
li { display: flex; margin-top: 8px; padding: 10px 16px; background-color: white; border: 1px solid #dbe4cb; border-radius: 12px; }
.hello { font-size: 1.25rem; font-weight: 700; }
.dark { color: #edf2e6; background-color: #172014; }
.dark li { color: #edf2e6; background-color: #232e1f; border: 1px solid #3a4a33; }
== solve script.js
const button = document.querySelector("button");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

button.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
});
== wrong script.js | saving the choice and never reading it
const button = document.querySelector("button");


button.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
});
== wrong script.js | saving "dark" for every press, even when it was switched off
const button = document.querySelector("button");
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}
button.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", "dark");
});
== tests
const reload = () => {
  const page = new DOMParser().parseFromString(source('index.html'), 'text/html');
  document.body.replaceWith(page.body);
  new Function(source('script.js'))();
};
test('the button switches night mode', async () => {
  await user.click($('button'));
  expect(document.body).toHaveClass('dark');
});
test('night mode is still on after a reload', async () => {
  await user.click($('button'));
  reload();
  expect(document.body).toHaveClass('dark');
});
test('turning it off is remembered too', async () => {
  await user.click($('button'));
  await user.click($('button'));
  reload();
  expect(document.body).not.toHaveClass('dark');
});
== hint
Two places: at the start, read the choice and add the class. In the listener, save the choice after the toggle.
== hint
Use `if (document.body.classList.contains("dark"))` to decide whether to save `"dark"` or `"light"`.
== why
The store keeps what you chose, and the page builds itself from it on every visit.
@end

@deep What localStorage is for, and what it isn't
It's per origin, which means per website and per browser. Another phone won't see it. Each site gets about 5 MB. In a private window it's cleared when you close the private tabs, and a browser set to block storage can refuse it with an error.

Never put passwords or anything secret in it. Any script running on your page can read it.
@end

@ask
? Does my list appear on my other devices?
No. It's saved in this browser on this device. To share it, a server would have to keep it.
? How do I clear it?
From your program with `localStorage.removeItem("camping")`, or by hand in the browser's developer tools, in the part that shows stored data.
@end

@card What does <code>getItem</code> give when nothing was saved? :: <code>null</code>.
@card How do you save an array in <code>localStorage</code>? :: <code>setItem(key, JSON.stringify(array))</code>, and read it back with <code>JSON.parse</code>.
@card What does <code>??</code> do? :: Uses the right side only when the left side is <code>null</code> or <code>undefined</code>.
