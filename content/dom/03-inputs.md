---
title: Read what somebody types
goal: Take what's in a text box, check it, and answer on the page.
min: 16
v: 2
---
Four friends finish dinner at a harbour restaurant and want to leave a tip. One of them opens a small page, types the bill and gets the total. A button can only tell you that it was pressed. To get the bill, your program has to read a box that somebody typed into.

@demo html The tip calculator
Type a bill such as 42.50 and press the button. Then try typing a word.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tip calculator</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Split the bill</h1>
      <form>
        <label for="bill">Bill</label>
        <input id="bill">
        <button>Add 10% tip</button>
      </form>
      <p class="result"></p>
    </main>
  </body>
</html>
== file script.js
const form = document.querySelector("form");
const bill = document.querySelector("#bill");
const result = document.querySelector(".result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(bill.value);
  if (Number.isNaN(amount) || amount <= 0) {
    result.textContent = "Type the bill as a number, like 42.50";
  } else {
    result.textContent = "Total with tip: " + (amount * 1.1).toFixed(2);
  }
});
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #10283b; background-color: #eef5f8; }
main { max-width: 20rem; margin: 0 auto; padding: 24px; background-color: white; border: 1px solid #cddde5; border-radius: 16px; }
h1 { font-size: 1.4rem; margin-top: 0; }
label { display: block; font-weight: 600; }
input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #6b8797; border-radius: 8px; }
button { width: 100%; margin-top: 16px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #0e5a78; }
.result { font-weight: 700; margin-bottom: 0; }
== tests
test('a number gets a total and a word gets a message', async () => {
  await user.type($('#bill'), '50{Enter}');
  expect($('.result').textContent).toBe('Total with tip: 55.00');
  await user.clear($('#bill'));
  await user.type($('#bill'), 'fifty{Enter}');
  expect($('.result').textContent).toMatch(/number/);
});
== why
The page read your text, turned it into a number, and either did the sum or said what was wrong.
@end

## Read what's in a box

### A box and its label

A box to type in is an `<input>`. It has no closing tag. The words that say what it's for go in a `<label>`, tied to the box by name: the box has an `id`, and the label's `for` has the same name.

@anatomy html A labelled box
<label for="who">Your name</label>
<input id="who">
== part for="who" :: Ties it | Points at the box with that id.
== part id="who" :: The name | Only one element on a page has it.
== part Your name :: The words | A click on them puts the cursor in the box.
@end

### What's in it

The element has a property called `value`: whatever is in the box right now, as a string. An empty box gives `""`.

@see html The box, and what value would be
<label for="who">Your name</label>
<input id="who" value="Noor">
== css
body { font-family: system-ui, sans-serif; }
label { display: block; font-weight: 600; }
input { padding: 8px 10px; font-size: 1rem; }
== note
Here `who.value` is `"Noor"`. The attribute `value` in the HTML only sets what the box starts with.
@end

@web html Print a name tag
When the button is pressed, the tag should say `Hello, ` and then what's in the box. Read the box inside the function, so you get what's there at that moment.
== file script.js
const box = document.querySelector("#who");
const button = document.querySelector("button");
const tag = document.querySelector(".tag");

function printTag() {

}

button.addEventListener("click", printTag);
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Name tags</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <label for="who">Your name</label>
      <input id="who">
      <button>Print the tag</button>
      <p class="tag">Hello</p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #10283b; background-color: #eef5f8; }
main { max-width: 20rem; margin: 0 auto; }
label { display: block; font-weight: 600; }
input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #6b8797; border-radius: 8px; }
button { width: 100%; margin-top: 12px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #0e5a78; }
.tag { padding: 24px; font-size: 1.5rem; font-weight: 700; text-align: center; background-color: white; border: 3px solid #0e5a78; border-radius: 16px; }
== solve script.js
const box = document.querySelector("#who");
const button = document.querySelector("button");
const tag = document.querySelector(".tag");

function printTag() {
  tag.textContent = `Hello, ${box.value}`;
}

button.addEventListener("click", printTag);
== wrong script.js | reading the box once, before anyone has typed
const box = document.querySelector("#who");
const button = document.querySelector("button");
const tag = document.querySelector(".tag");
const name = box.value;

function printTag() {
  tag.textContent = `Hello, ${name}`;
}

button.addEventListener("click", printTag);
== tests
test('the tag greets the typed name', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Sam');
  await user.click(screen.getByRole('button'));
  expect($('.tag').textContent).toBe('Hello, Sam');
});
test('a new name replaces the old one', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Ines');
  await user.click(screen.getByRole('button'));
  await user.clear(screen.getByLabelText('Your name'));
  await user.type(screen.getByLabelText('Your name'), 'Kofi');
  await user.click(screen.getByRole('button'));
  expect($('.tag').textContent).toBe('Hello, Kofi');
});
== hint
The words in the box are `box.value`.
== hint
`tag.textContent = `…` with `${box.value}` inside the template literal.
== why
`value` is read when the line runs. Read it outside the function and you'd keep the empty text from page load forever.
@end

## Answer while they type

A button isn't needed for everything. An `input` element announces an `input` event each time its text changes: every letter, every delete and every paste.

@flow Each keystroke
== between Person | The box | Your program
== steps
1 > 2 types one letter
2 > 3 `input` event
3 . reads `box.value`
3 > 1 updates the page
@end

@web html A badge that follows you
Make the badge show what's in the box as it's typed. When the box is empty, show **Your name here**.
== file script.js
const box = document.querySelector("#who");
const badge = document.querySelector(".badge");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Badge maker</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <label for="who">Your name</label>
      <input id="who">
      <p class="badge">Your name here</p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #10283b; background-color: #eef5f8; }
main { max-width: 20rem; margin: 0 auto; }
label { display: block; font-weight: 600; }
input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #6b8797; border-radius: 8px; }
.badge { padding: 32px 16px; font-size: 1.5rem; font-weight: 700; text-align: center; color: white; background-color: #0e5a78; border-radius: 16px; }
== solve script.js
const box = document.querySelector("#who");
const badge = document.querySelector(".badge");

box.addEventListener("input", () => {
  if (box.value === "") {
    badge.textContent = "Your name here";
  } else {
    badge.textContent = box.value;
  }
});
== wrong script.js | forgetting the empty box
const box = document.querySelector("#who");
const badge = document.querySelector(".badge");
box.addEventListener("input", () => {
  badge.textContent = box.value;
});
== wrong script.js | listening for a click, which typing doesn't cause
const box = document.querySelector("#who");
const badge = document.querySelector(".badge");
box.addEventListener("click", () => {
  badge.textContent = box.value || "Your name here";
});
== tests
test('the badge follows the typing', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Priya');
  expect($('.badge').textContent).toBe('Priya');
});
test('an emptied box brings the words back', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Li');
  await user.clear(screen.getByLabelText('Your name'));
  expect($('.badge').textContent).toBe('Your name here');
});
== hint
Listen on the box for `"input"`, and check `box.value === ""` inside.
== hint
`box.addEventListener("input", () => { ... });` with an `if` and `else` in the braces.
== why
The listener runs again after every change, so the badge never falls behind.
@end

## Text that holds a number

`value` is always a string, even when somebody typed digits. With strings, `+` glues them together.

@predict js What do the two lines show?
const bill = "20";
const tip = "3";
console.log(bill + tip);
console.log(Number(bill) + Number(tip));
== options
203\n23
23\n23
203\n203
== output
203
23
== why
The first line joins two strings, so the digits end up side by side. `Number(...)` turns each one into a number first, and then `+` adds.
@end

### When it isn't a number

`Number()` gives `NaN` for text it can't read, and `Number.isNaN()` checks for that. One surprise: an empty string becomes `0`, not `NaN`. So also check that the number is big enough.

@see js What Number makes of three texts
console.log(Number("42.50"));
console.log(Number("forty"));
console.log(Number(""));
== output
42.5
NaN
0
@end

@quiz Why does the tip calculator check `amount <= 0` as well as `Number.isNaN(amount)`?
+ An empty box becomes 0, which is a number but no bill | Right. `Number.isNaN(0)` is `false`, so the second check catches it.
- `Number.isNaN` doesn't work on text people type | It works on the number that `Number()` made. It has nothing to say about 0.
- A bill can't have decimals | Bills have decimals all the time, and `Number("42.50")` handles them.

@end

## Send it with a form

People expect the Enter key to work. Put your boxes and button in a `<form>`, and both Enter and a button press send it. The form announces a `submit` event.

@pic One form, one event for two ways of sending
<svg viewBox="0 0 460 190">
  <rect class="dash" x="10" y="30" width="270" height="150" rx="12"/>
  <text class="code start" x="10" y="20">&lt;form&gt;</text>
  <rect class="box" x="30" y="50" width="230" height="36" rx="6"/>
  <text x="145" y="73">42.50</text>
  <rect class="main" x="30" y="102" width="230" height="36" rx="6"/>
  <text x="145" y="125">Add tip</text>
  <text class="soft" x="145" y="164">Enter or press</text>
  <path d="M292 105h40"/>
  <path class="solid" d="M332 97l12 8-12 8z"/>
  <rect class="mark" x="356" y="82" width="94" height="46" rx="10"/>
  <text class="code" x="403" y="111">submit</text>
</svg>
== alt
A form with a box and a button. Pressing Enter in the box or pressing the button both lead to one submit event.
@end

### Stop the page from reloading

By default, a browser answers a submit by loading a new page, and your program starts over. `event.preventDefault()` stops that. The browser hands your function an object that describes what happened. We call it `event`.

@anatomy js Handling a submit
form.addEventListener("submit", (event) => {
  event.preventDefault();
});
== part form :: Where | The form, not the button.
== part "submit" :: For what | The form is being sent.
== part event :: What happened | An object the browser hands in.
== part preventDefault :: Stay here | Don't load a new page.
@end

@word ~submit :: To send a form, with Enter or with its button.

@web html Finish the tip calculator
On submit, read the bill and the percentage. If the bill isn't a number above 0, say **Type the bill as a number**. Otherwise show `Tip 4.25, total 46.75` with two decimals.
== file script.js
const form = document.querySelector("form");
const bill = document.querySelector("#bill");
const percent = document.querySelector("#percent");
const result = document.querySelector(".result");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tip calculator</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Split the bill</h1>
      <form>
        <label for="bill">Bill</label>
        <input id="bill">
        <label for="percent">Tip %</label>
        <input id="percent" value="10">
        <button>Work it out</button>
      </form>
      <p class="result"></p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #10283b; background-color: #eef5f8; }
main { max-width: 20rem; margin: 0 auto; padding: 24px; background-color: white; border: 1px solid #cddde5; border-radius: 16px; }
h1 { font-size: 1.4rem; margin-top: 0; }
label { display: block; font-weight: 600; margin-top: 12px; }
input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #6b8797; border-radius: 8px; }
button { width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 8px; color: white; background-color: #0e5a78; }
.result { font-weight: 700; font-size: 1.1rem; margin-bottom: 0; }
== solve script.js
const form = document.querySelector("form");
const bill = document.querySelector("#bill");
const percent = document.querySelector("#percent");
const result = document.querySelector(".result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(bill.value);
  if (Number.isNaN(amount) || amount <= 0) {
    result.textContent = "Type the bill as a number";
    return;
  }
  const tip = amount * Number(percent.value) / 100;
  result.textContent = `Tip ${tip.toFixed(2)}, total ${(amount + tip).toFixed(2)}`;
});
== wrong script.js | adding the strings before turning them into numbers
const form = document.querySelector("form");
const bill = document.querySelector("#bill");
const percent = document.querySelector("#percent");
const result = document.querySelector(".result");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (Number.isNaN(Number(bill.value)) || Number(bill.value) <= 0) {
    result.textContent = "Type the bill as a number";
    return;
  }
  const tip = bill.value * percent.value / 100;
  result.textContent = `Tip ${tip.toFixed(2)}, total ${bill.value + tip.toFixed(2)}`;
});
== wrong script.js | checking only for NaN, so an empty box counts as a bill of 0
const form = document.querySelector("form");
const bill = document.querySelector("#bill");
const percent = document.querySelector("#percent");
const result = document.querySelector(".result");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(bill.value);
  if (Number.isNaN(amount)) {
    result.textContent = "Type the bill as a number";
    return;
  }
  const tip = amount * Number(percent.value) / 100;
  result.textContent = `Tip ${tip.toFixed(2)}, total ${(amount + tip).toFixed(2)}`;
});
== tests
test('a bill gets a tip and a total', async () => {
  await user.type(screen.getByLabelText('Bill'), '42.50{Enter}');
  expect($('.result').textContent).toBe('Tip 4.25, total 46.75');
});
test('another percentage works', async () => {
  await user.type(screen.getByLabelText('Bill'), '80');
  await user.clear(screen.getByLabelText('Tip %'));
  await user.type(screen.getByLabelText('Tip %'), '15');
  await user.click(screen.getByRole('button'));
  expect($('.result').textContent).toBe('Tip 12.00, total 92.00');
});
test('words and an empty box get the message', async () => {
  await user.click(screen.getByRole('button'));
  expect($('.result').textContent).toBe('Type the bill as a number');
  await user.type(screen.getByLabelText('Bill'), 'lots{Enter}');
  expect($('.result').textContent).toBe('Type the bill as a number');
});
== hint
Start with `form.addEventListener("submit", (event) => { event.preventDefault(); });` and put the rest inside.
== hint
Turn both values into numbers. `return;` after the message stops the function there.
== why
Read, check, then calculate. A page that says what's wrong is much friendlier than one that shows `NaN`.
@end

## A search that filters

A film club keeps a list of what it owns, and a box above it narrows the list. Every time the box changes, hide each film whose title doesn't match.

### Many elements at once

`querySelectorAll` gives every element that matches, in a list you can walk with `for...of`. Here it's every `<li>` in the list.

@anatomy js Every film in the list
const films = document.querySelectorAll("li");
== part querySelectorAll :: Find all | Like querySelector, but gives every match.
== part "li" :: Selector | Every list item.
@end

For each one, `hidden` is `true` when the title doesn't contain the search. Lower-case both sides, and "am" finds "Amélie".

@web html Search the film shelf
As the visitor types, show only the films whose title contains the text, whatever the capitals. An empty box shows all of them.
== file script.js
const search = document.querySelector("#search");
const films = document.querySelectorAll("li");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Film shelf</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Film shelf</h1>
      <label for="search">Search</label>
      <input id="search">
      <ul>
        <li>Amélie</li>
        <li>Spirited Away</li>
        <li>The Lunchbox</li>
        <li>Tampopo</li>
        <li>Lagaan</li>
      </ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #221a2e; background-color: #f6f2fa; }
main { max-width: 22rem; margin: 0 auto; }
h1 { font-size: 1.6rem; margin-top: 0; }
label { display: block; font-weight: 600; }
input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 10px 12px; font-family: inherit; font-size: 1rem; border: 1px solid #7d6b95; border-radius: 8px; }
ul { list-style: none; padding: 0; }
li { margin-top: 8px; padding: 12px 16px; background-color: white; border: 1px solid #e0d6ea; border-radius: 10px; }
== solve script.js
const search = document.querySelector("#search");
const films = document.querySelectorAll("li");

search.addEventListener("input", () => {
  const wanted = search.value.trim().toLowerCase();
  for (const film of films) {
    film.hidden = !film.textContent.toLowerCase().includes(wanted);
  }
});
== wrong script.js | comparing with capitals, so "spirited" finds nothing
const search = document.querySelector("#search");
const films = document.querySelectorAll("li");
search.addEventListener("input", () => {
  for (const film of films) {
    film.hidden = !film.textContent.includes(search.value);
  }
});
== wrong script.js | only hiding, so films never come back
const search = document.querySelector("#search");
const films = document.querySelectorAll("li");
search.addEventListener("input", () => {
  for (const film of films) {
    if (!film.textContent.toLowerCase().includes(search.value.toLowerCase())) {
      film.hidden = true;
    }
  }
});
== tests
const shown = () => $$('li').filter((li) => !li.hidden).map((li) => li.textContent);
test('typing narrows the list, whatever the capitals', async () => {
  await user.type(screen.getByLabelText('Search'), 'SPIRIT');
  expect(shown()).toEqual(['Spirited Away']);
});
test('part of a title is enough', async () => {
  await user.type(screen.getByLabelText('Search'), 'am');
  expect(shown()).toEqual(['Amélie', 'Tampopo']);
});
test('an empty box shows them all again', async () => {
  await user.type(screen.getByLabelText('Search'), 'lun');
  await user.clear(screen.getByLabelText('Search'));
  expect(shown()).toHaveLength(5);
});
== hint
Loop over `films`, and set each one's `hidden` from an `includes` check.
== hint
`film.hidden = !film.textContent.toLowerCase().includes(wanted);`
== why
You set `hidden` to `true` or `false` for every film, every time. Nothing is left over from the last search.
@end

@deep When the browser's own number box helps
An `<input type="number">` usually brings up a number keyboard on a phone and is made for digits only. Its `value` is still a string, and it's `""` when the text isn't a number. You still have to convert it and check it.
@end

@ask
? Do I need a label when the box has grey text inside it?
Yes. Text inside the box disappears as soon as somebody types, and software that reads the screen needs a real label.
? Why listen on the form and not on the button?
A form can be sent in several ways, Enter among them. Listening on the form catches them all.
@end

@card What type is <code>input.value</code>? :: Always a string, even when somebody typed digits.
@card Which event fires on every change in a text box? :: <code>input</code>.
@card What does <code>event.preventDefault()</code> do on a submit? :: It stops the browser from loading a new page, so your program keeps running.
