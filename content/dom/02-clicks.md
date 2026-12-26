---
title: React to a click
goal: Run your own function when somebody presses a button, and show what changed.
min: 15
v: 2
---
The climbing hall Boulder Yard may only let 60 people in at once. Somebody at the door counts them on a phone: one press for each person who comes in. So far your programs ran once and finished. Now a page has to wait for a person, and answer each time.

@demo html The door counter
Press the buttons and watch the number.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard door</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Inside now</h1>
      <p class="count">0</p>
      <button class="in">Someone came in</button>
      <button class="out">Someone left</button>
    </main>
  </body>
</html>
== file script.js
let inside = 0;
const count = document.querySelector(".count");

function show() {
  count.textContent = inside;
}

function enter() {
  inside += 1;
  show();
}

function leave() {
  inside -= 1;
  show();
}

document.querySelector(".in").addEventListener("click", enter);
document.querySelector(".out").addEventListener("click", leave);
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #f4f1ec; background-color: #1c2127; }
main { max-width: 18rem; margin: 0 auto; padding: 24px; text-align: center; background-color: #272e36; border-radius: 16px; }
h1 { font-size: 1rem; margin: 0; }
.count { font-size: 4rem; font-weight: 700; margin: 8px 0 16px; }
button { display: block; width: 100%; margin-top: 8px; padding: 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; color: #1c2127; background-color: #f2a541; }
== tests
test('the buttons count up and down', async () => {
  await user.click(screen.getByText('Someone came in'));
  await user.click(screen.getByText('Someone came in'));
  await user.click(screen.getByText('Someone left'));
  expect($('.count').textContent).toBe('1');
});
== why
The program ran once, set things up, and then waited. Every press ran a small function.
@end

## A button on the page

### The element

For something people can press, HTML has `<button>`. The words between the tags are what's written on it. It works with a mouse, a finger and the keyboard without any extra work from you.

@see html A button with a little style
<button>Someone came in</button>
== css
button { padding: 14px 20px; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; background-color: #f2a541; }
@end

A new button does nothing when pressed. It waits for a program to say what should happen.

@web html Add the second button
The counter needs a way to count people who leave. Under the first button, add a button that says **Someone left**, with the class `out`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard door</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Inside now</h1>
      <button class="in">Someone came in</button>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #f4f1ec; background-color: #1c2127; }
main { max-width: 18rem; margin: 0 auto; padding: 24px; text-align: center; background-color: #272e36; border-radius: 16px; }
h1 { font-size: 1rem; margin: 0; }
button { display: block; width: 100%; margin-top: 12px; padding: 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; color: #1c2127; background-color: #f2a541; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard door</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Inside now</h1>
      <button class="in">Someone came in</button>
      <button class="out">Someone left</button>
    </main>
  </body>
</html>
== wrong index.html | a paragraph that only looks like something to press
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard door</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Inside now</h1>
      <button class="in">Someone came in</button>
      <p class="out">Someone left</p>
    </main>
  </body>
</html>
== tests
test('there is a button for leaving', () => {
  expect($$('button'), 'There should be two <button> elements').toHaveLength(2);
  expect($('button.out'), 'Give the new button class="out"').toBeTruthy();
  expect($('button.out')).toHaveTextContent('Someone left');
});
test('the first button is still there', () => {
  expect($('button.in')).toHaveTextContent('Someone came in');
});
== hint
It's the same form as the first button, with a different class and other words.
== hint
`<button class="out">Someone left</button>`
== why
Two real buttons, each with a class your program can find.
@end

## Listen for a click

The browser notices everything a person does: a press, a key, a scroll. Each of these is called an **event**. Your program says which event it cares about, on which element, and what to run then.

@anatomy js Listening to one button
button.addEventListener("click", enter);
== part button :: Where | The element to listen to.
== part addEventListener :: Listen | A method every element has.
== part "click" :: For what | The name of the event.
== part enter :: What to run | A function, called each time it happens.
@end

The function you hand over is called an **event listener**.

@walk text From press to new number
The counter stands at 0.
== step
| row Page: count shows 0
The program has run. It told the button: on `"click"`, run `enter`.
== step
| row Page: count shows 0
| row Event: click on "Someone came in"
You press the button. The browser makes an event.
== step
| row Runs: enter
| inside = 1
The browser calls `enter` for you.
== step
| row Page: count shows 1
| row Runs: show
`enter` calls `show`, which puts the new number on the page.
@end

@word ~event, events :: Something that happens on a page, such as a click or a key press.
@word event listener, event listeners :: A function you give to `addEventListener`, which the browser calls each time the event happens.

@web html Make the button answer
When the button is pressed, the paragraph with class `answer` should say **Welcome to Boulder Yard**. The function `greet` is written. Hand it to the button.
== file script.js
const button = document.querySelector("button");
const answer = document.querySelector(".answer");

function greet() {
  answer.textContent = "Welcome to Boulder Yard";
}

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <button>Ring the bell</button>
      <p class="answer">Nobody has rung yet.</p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #f4f1ec; background-color: #1c2127; }
main { max-width: 18rem; margin: 0 auto; padding: 24px; text-align: center; background-color: #272e36; border-radius: 16px; }
button { width: 100%; padding: 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; color: #1c2127; background-color: #f2a541; }
== solve script.js
const button = document.querySelector("button");
const answer = document.querySelector(".answer");

function greet() {
  answer.textContent = "Welcome to Boulder Yard";
}

button.addEventListener("click", greet);
== wrong script.js | calling the function, so it runs at once and the press does nothing
const button = document.querySelector("button");
const answer = document.querySelector(".answer");

function greet() {
  answer.textContent = "Welcome to Boulder Yard";
}

button.addEventListener("click", greet());
== tests
test('nothing happens before the press', () => {
  expect($('.answer').textContent, 'The message appeared before anyone pressed').toBe('Nobody has rung yet.');
});
test('the press shows the greeting', async () => {
  await user.click(screen.getByRole('button'));
  expect($('.answer').textContent).toBe('Welcome to Boulder Yard');
});
== hint
One line, at the end: `button.addEventListener(...)` with the event's name and the function.
== hint
`button.addEventListener("click", greet);`
== why
`greet` has no `()` here. You gave the button the function, and the browser calls it later.
@end

## Hand it over, don't call it

`enter` means the function itself. `enter()` means "run it now and give me what it returns". The second is the most common slip with events.

@pic Now, or later
<svg viewBox="0 0 460 180">
  <rect class="good" x="10" y="14" width="210" height="152" rx="12"/>
  <text class="code" x="115" y="48">enter</text>
  <text x="115" y="90">the button keeps it</text>
  <text x="115" y="118">and runs it on</text>
  <text x="115" y="140">each press</text>
  <rect class="bad" x="240" y="14" width="210" height="152" rx="12"/>
  <text class="code" x="345" y="48">enter()</text>
  <text x="345" y="90">runs once, at once</text>
  <text x="345" y="118">the button gets</text>
  <text x="345" y="140">what it returned</text>
</svg>
== alt
Two boxes. Writing enter gives the button the function to run on each press. Writing enter() runs it immediately, once.
@end

@spot js The count jumps to 1 as soon as the page opens, and the button does nothing. Which line is it?
== code
let inside = 0;  ~~ a `let`, because the number changes
function enter() {  ~~ a normal function
  inside += 1;
  document.querySelector(".count").textContent = inside;
}
document.querySelector(".in").addEventListener("click", enter());  //!!
== why
`enter()` runs while the line is read, so the count goes to 1 before anyone presses. It returns `undefined`, and that's what the button got. Write `enter` without brackets.
@end

### When the function needs a value

Sometimes you want to pass something, say how many people came. Wrap the call in an arrow function: `() => enter(2)`. That is a new function, and it calls `enter` only when the press happens.

## Change, then show

Look back at the door counter. It keeps one number in a variable. Every press does two things, in this order: change the number, then draw it.

@flow One press
== between Person | Your program | The page
== steps
1 > 2 presses "Someone came in"
2 . changes the variable `inside`
2 > 3 writes the new number
3 > 1 shows it
@end

The number on the page is only a picture of the variable. Your program doesn't read the page to find out how many are inside. It asks the variable.

@web html Plus, minus and reset
Finish the counter. **In** adds one, **Out** takes one away, **Reset** goes back to 0. The number must never go below 0.
== file script.js
let inside = 0;
const count = document.querySelector(".count");

function show() {
  count.textContent = inside;
}

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Yard door</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Inside now</h1>
      <p class="count">0</p>
      <div class="buttons">
        <button class="out">Out</button>
        <button class="in">In</button>
      </div>
      <button class="reset">Reset</button>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #f4f1ec; background-color: #1c2127; }
main { max-width: 18rem; margin: 0 auto; padding: 24px; text-align: center; background-color: #272e36; border-radius: 16px; }
h1 { font-size: 1rem; margin: 0; }
.count { font-size: 4rem; font-weight: 700; margin: 8px 0 16px; }
.buttons { display: flex; gap: 8px; }
button { flex: 1; padding: 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; color: #1c2127; background-color: #f2a541; }
.reset { width: 100%; margin-top: 8px; color: #f4f1ec; background-color: #3a434e; }
== solve script.js
let inside = 0;
const count = document.querySelector(".count");

function show() {
  count.textContent = inside;
}

function enter() {
  inside += 1;
  show();
}

function leave() {
  if (inside > 0) {
    inside -= 1;
  }
  show();
}

function reset() {
  inside = 0;
  show();
}

document.querySelector(".in").addEventListener("click", enter);
document.querySelector(".out").addEventListener("click", leave);
document.querySelector(".reset").addEventListener("click", reset);
== wrong script.js | letting the count go below zero
let inside = 0;
const count = document.querySelector(".count");
function show() {
  count.textContent = inside;
}
document.querySelector(".in").addEventListener("click", () => { inside += 1; show(); });
document.querySelector(".out").addEventListener("click", () => { inside -= 1; show(); });
document.querySelector(".reset").addEventListener("click", () => { inside = 0; show(); });
== wrong script.js | resetting the variable and not redrawing
let inside = 0;
const count = document.querySelector(".count");
function show() {
  count.textContent = inside;
}
document.querySelector(".in").addEventListener("click", () => { inside += 1; show(); });
document.querySelector(".out").addEventListener("click", () => { if (inside > 0) inside -= 1; show(); });
document.querySelector(".reset").addEventListener("click", () => { inside = 0; });
== tests
const press = async (name, times = 1) => {
  for (let i = 0; i < times; i++) await user.click(screen.getByRole('button', { name }));
};
test('In and Out count', async () => {
  await press('In', 3);
  await press('Out');
  expect($('.count').textContent).toBe('2');
});
test('never below zero', async () => {
  await press('Out', 2);
  expect($('.count').textContent).toBe('0');
  await press('In');
  expect($('.count').textContent, 'The variable itself must stay at 0 or more').toBe('1');
});
test('Reset goes back to 0', async () => {
  await press('In', 4);
  await press('Reset');
  expect($('.count').textContent).toBe('0');
  await press('In');
  expect($('.count').textContent).toBe('1');
});
== goal
== hint
Write three functions. Each changes `inside` and then calls `show()`. Then add three listeners.
== hint
In the function for Out, subtract only `if (inside > 0)`.
== why
Every button follows the same two steps. You change what the program remembers, and you show it. Much bigger apps work this way too.
@end

## Open and close a menu

The same pattern runs a menu. The thing to remember is whether it's open, and the page shows it.

### Hiding an element

An element with `hidden = true` isn't shown at all. With `false` it's back. In HTML you can write the attribute `hidden` to start out hidden.

### Saying whether it's open

A button that opens something should also say so in an attribute, `aria-expanded`, with the value `"true"` or `"false"`. Software that reads the screen aloud announces it. You set any attribute with `setAttribute(name, value)`.

@pic The two states of the menu
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="30" width="200" height="40" rx="8"/>
  <text x="110" y="56">Menu</text>
  <text class="code soft" x="110" y="100">aria-expanded="false"</text>
  <text class="soft" x="110" y="124">list hidden</text>
  <rect class="box" x="250" y="30" width="200" height="40" rx="8"/>
  <text x="350" y="56">Menu</text>
  <rect class="main" x="250" y="76" width="200" height="66" rx="8"/>
  <text x="350" y="104">Soups</text>
  <text x="350" y="128">Noodles</text>
  <text class="code soft" x="350" y="168">aria-expanded="true"</text>
</svg>
== alt
Closed, the button says aria-expanded false and no list is shown. Open, the list appears and aria-expanded is true.
@end

@web html The menu of a noodle bar
The list starts hidden. Pressing **Menu** opens it, pressing again closes it. Keep `aria-expanded` in step with it.
== file script.js
const button = document.querySelector("button");
const menu = document.querySelector("ul");
let open = false;

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Little Bowl</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Little Bowl</h1>
      <button aria-expanded="false">Menu</button>
      <ul hidden>
        <li>Miso soup</li>
        <li>Sesame noodles</li>
        <li>Green tea</li>
      </ul>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #3a1f12; background-color: #fdf3ea; }
main { max-width: 20rem; margin: 0 auto; }
h1 { font-size: 1.75rem; margin-top: 0; }
button { width: 100%; padding: 14px; font-family: inherit; font-size: 1rem; font-weight: 600; border: 0; border-radius: 10px; color: white; background-color: #a8401e; }
ul { margin: 8px 0 0; padding: 8px 24px; background-color: white; border: 1px solid #efd9c8; border-radius: 10px; }
li { margin: 8px 0; }
== solve script.js
const button = document.querySelector("button");
const menu = document.querySelector("ul");
let open = false;

function toggleMenu() {
  open = !open;
  menu.hidden = !open;
  button.setAttribute("aria-expanded", open);
}

button.addEventListener("click", toggleMenu);
== wrong script.js | opening the list and never telling the button
const button = document.querySelector("button");
const menu = document.querySelector("ul");
let open = false;
button.addEventListener("click", () => {
  open = !open;
  menu.hidden = !open;
});
== wrong script.js | only ever opening it
const button = document.querySelector("button");
const menu = document.querySelector("ul");
button.addEventListener("click", () => {
  menu.hidden = false;
  button.setAttribute("aria-expanded", "true");
});
== tests
test('closed at the start', () => {
  expect($('ul').hidden).toBe(true);
  expect($('button')).toHaveAttribute('aria-expanded', 'false');
});
test('one press opens it', async () => {
  await user.click($('button'));
  expect($('ul').hidden).toBe(false);
  expect($('button')).toHaveAttribute('aria-expanded', 'true');
});
test('a second press closes it', async () => {
  await user.click($('button'));
  await user.click($('button'));
  expect($('ul').hidden).toBe(true);
  expect($('button')).toHaveAttribute('aria-expanded', 'false');
});
== hint
Use `open = !open;` to flip the value. Then set the menu and the button from `open`.
== hint
`menu.hidden = !open;` and `button.setAttribute("aria-expanded", open);`
== why
One variable holds the truth, and both the list and the button are set from it, so they can't disagree. `setAttribute` turns `true` into the text `"true"`.
@end

@deep Listening twice
If you add the same function to the same element for the same event again, the browser keeps it once. Two arrow functions that look alike are two different functions, so both are kept and both run. That's why a listener added inside a function that runs often can pile up.
@end

@ask
? Can one element have listeners for several events?
Yes, one call of `addEventListener` for each. A button can also have two listeners for the same event, and both run.
? Why not write `onclick="..."` in the HTML?
It works, but it mixes the program into the page, and it allows only one. With `addEventListener` the HTML says what's there and the script says what happens.
@end

@card What's the difference between <code>enter</code> and <code>enter()</code> in <code>addEventListener</code>? :: <code>enter</code> hands the function over. <code>enter()</code> runs it now and hands over what it returns.
@card What are the two steps in almost every click handler? :: Change what the program remembers, then show it on the page.
@card What should a button that opens a menu say? :: <code>aria-expanded</code>, <code>"true"</code> when open and <code>"false"</code> when closed.
