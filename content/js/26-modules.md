---
title: Modules and packages
goal: Split a program into files that share only what they mean to.
min: 30
needs: js/errors
---
A **module** is a file with its own private scope. Nothing gets out unless the file `export`s it, and nothing gets in unless it's `import`ed. Start by reading three files that work.

@demo html A menu in three files
Change a price in `menu.js`, or add a drink.
== file index.html
<h1>Menu</h1>
<ul id="list"></ul>
<script type="module" src="main.js"></script>
== file main.js
import heading from './title.js';
import { drinks, format } from './menu.js';

document.querySelector('h1').textContent = heading;

for (const drink of drinks) {
  const li = document.createElement('li');
  li.textContent = `${drink.name} ${format(drink.cents)}`;
  document.querySelector('#list').append(li);
}
== file menu.js
export const drinks = [
  { name: 'Espresso', cents: 220 },
  { name: 'Chai', cents: 310 },
];
export function format(cents) {
  return (cents / 100).toFixed(2);
}
const supplierCost = 90;   // not exported, so no other file can read it
== file title.js
export default 'Kiosk menu';
== tests
test('the page is built from all three files', () => {
  expect($('h1')).toHaveTextContent('Kiosk menu');
  expect($$('li')).toHaveLength(2);
  expect($('li')).toHaveTextContent('Espresso 2.20');
});
== why
`main.js` can use `drinks` and `format` because `menu.js` exports them. It can't see `supplierCost` at all, and it needn't care what else `menu.js` contains.
@end

`type="module"` in the HTML is what allows a script to use `import`. A module script also waits until the page has been read, so `main.js` can find the list. In the browser you write the path in full: `./menu.js`, with the dot, the slash and the ending.

@rule Export and import forms
| In the exporting file | In the importing file |
|---|---|
| `export const x = 1;` or `export function f() {}` (**named**) | `import { x, f } from './a.js';` |
| the same | `import { x as total } from './a.js';` (rename) |
| the same | `import * as a from './a.js';` then `a.x`, `a.f()` |
| `export default something;` (at most **one** per file) | `import anyName from './a.js';` |
| a default and named ones | `import anyName, { x } from './a.js';` |

A named import must use the exported name, inside braces. A default import has no braces and you choose its name.
@end

@quiz `cart.js` contains `export default function total() {}`. Which import works?
- `import { total } from './cart.js'` | Braces ask for a named export called `total`, and there isn't one.
+ `import sum from './cart.js'` | Right. The default has no fixed name, so the importer chooses one.
- `import total from 'cart.js'` | Without `./` this means a package called `cart.js`, not the file next to this one.

@end

Many teams prefer named exports: the name is the same everywhere, and your editor can find and rename it.

@web html Repair the imports
The price board is blank. Fix `main.js` and `price.js` so the three items show with their prices, such as `Bun €1.80`.
== file main.js
import { renderBoard } from './board.js';
import items from './board.js';
import { euros } from './price.js';

renderBoard(document.querySelector('#board'), items, euros);
== file price.js
function euros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}
== file board.js
export const items = [
  { name: 'Bun', cents: 180 },
  { name: 'Soup', cents: 450 },
  { name: 'Tart', cents: 320 },
];

export default function renderBoard(list, things, format) {
  for (const thing of things) {
    const li = document.createElement('li');
    li.textContent = `${thing.name} ${format(thing.cents)}`;
    list.append(li);
  }
}
== lock index.html
<h1>Today</h1>
<ul id="board"></ul>
<script type="module" src="main.js"></script>
== solve main.js
import renderBoard, { items } from './board.js';
import { euros } from './price.js';

renderBoard(document.querySelector('#board'), items, euros);
== solve price.js
export function euros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}
== wrong main.js | braces around the default export
import { renderBoard, items } from './board.js';
import { euros } from './price.js';

renderBoard(document.querySelector('#board'), items, euros);
== tests
test('three items are listed', () => {
  expect($$('#board li')).toHaveLength(3);
});
test('each shows its price in euros', () => {
  expect($$('#board li')[0]).toHaveTextContent('Bun €1.80');
  expect($$('#board li')[2]).toHaveTextContent('Tart €3.20');
});
== hint
`board.js` has one default export and one named export. Which gets braces?
== hint
`import renderBoard, { items } from './board.js';` takes both at once. `price.js` also has to say `export`.
== why
A missing `export` and a mix-up between default and named are the two usual import mistakes. A real browser refuses to run the module at all and names the missing export in the console.
@end

## An import is a window, not a copy

In earlier lessons, `const b = a` copied what `a` held at that moment. Imports don't work like that. The imported name is a **live binding**: every time you read it, you read the exporter's variable as it is now. It's also **read-only** for you. Only the file that declared it can assign to it, and `count = 5` in an importing file throws a `TypeError`.

@walk text A counter shared by two files
== code
// counter.js
export let count = 0;
export function add() { count += 1; }
// main.js
import { count, add } from './counter.js';
const copy = count;
add();
console.log(count, copy);
== step 2 5
| row counter.js: count = 0
| row main.js: count → counter.js
`main.js` gets no variable of its own called `count`. Its name leads to the one in `counter.js`.
== step 6
| row main.js: count → counter.js | copy = 0
`copy` is an ordinary `const`, so it takes the value of this moment.
== step 3 7
| row counter.js: count = 1
| ask: What will the last line print? :: 1 0 | 0 0 | 1 1
The function in `counter.js` assigns to its own variable.
== step 8
| out: 1 0
Reading `count` goes to `counter.js` and finds 1. `copy` still holds 0.
@end

@demo html See it run
Press the button a few times.
== file index.html
<button type="button">Add to basket</button>
<p id="out"></p>
<script type="module" src="main.js"></script>
== file counter.js
export let count = 0;
export function add() {
  count += 1;
}
== file main.js
import { count, add } from './counter.js';

const copy = count;
const out = document.querySelector('#out');
const draw = () => { out.textContent = `count: ${count}, copy: ${copy}`; };

document.querySelector('button').addEventListener('click', () => {
  add();
  draw();
});
draw();
== tests
test('the import follows the exporter', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  expect($('#out')).toHaveTextContent('count: 2, copy: 0');
});
== why
The page redraws from the imported `count`, which follows the variable in `counter.js`. To change a value in another module, call a function that module exports, such as `add`.
@end

## The order files run in

@rule How a program of modules starts
1. All `import` lines are followed first, to find every file that's needed. Where an import is written in a file makes no difference.
2. A file's dependencies run before the file itself.
3. Each module runs **once**, however many files import it. They all share that one run and its values.
4. Module code is always in strict mode, and its top-level names stay inside the file.
@end

Two files that import each other make a **cycle**. One of them has to run first, while the other's `const` values are still in their temporal dead zone.

@spot js The page loads `cart.js` and crashes. Which line reads a value too early?
== code
// cart.js
import { shelfPrice } from './catalog.js';  ~~ Importing from a file that imports you back is allowed.
export const TAX = 0.2;  ~~ The declaration is fine. It hasn't run yet.

// catalog.js
import { TAX } from './cart.js';
export const withTax = 100 * (1 + TAX); //!!
export function shelfPrice() { return withTax; }  ~~ Reading inside a function happens later.
== why
`cart.js` needs `catalog.js` first. So `catalog.js` runs while `cart.js` hasn't reached `TAX`, and reading it throws a `ReferenceError`. Move shared values into a third file that imports neither.
@end

@sort When does each file run? In this program `main.js` imports `page.js`, `page.js` imports `money.js` and `stock.js`, and `stock.js` imports `money.js`.
== buckets
Runs first
Runs in the middle
Runs last
== items
1 money.js | It imports nothing, and both others need it.
2 stock.js | It needs `money.js`, and `page.js` needs it.
2 page.js | It needs `money.js` and `stock.js`, and `main.js` needs it.
3 main.js | It's the starting file, so everything it depends on runs before it.
== why
The order is `money.js`, `stock.js`, `page.js`, `main.js`. `money.js` is imported twice and runs once.
@end

## Loading later

`import(...)` with brackets loads a module while the program runs, from anywhere in your code. It gives a **promise**, an object standing for a value that arrives later. Inside a function marked `async`, the word `await` waits for it. A later unit covers both. Large pages use this so that a chart or an editor is downloaded only when someone asks for it.

@web html Load it only when asked
The allergy list is big and rarely opened. Change `main.js` so `allergies.js` is loaded when the button is pressed, not before. Keep using `show` to put the items on the page.
== file main.js
import { show } from './show.js';
import { allergies } from './allergies.js';

document.querySelector('button').addEventListener('click', () => {
  show(allergies);
});
== lock index.html
<button type="button">Show allergies</button>
<p id="allergies"></p>
<script type="module" src="main.js"></script>
== lock show.js
export function show(items) {
  document.querySelector('#allergies').textContent = items.join(', ');
}
== lock allergies.js
console.log('allergy list loaded');
export const allergies = ['nuts', 'milk', 'wheat'];
== solve main.js
import { show } from './show.js';

document.querySelector('button').addEventListener('click', async () => {
  const { allergies } = await import('./allergies.js');
  show(allergies);
});
== wrong main.js | loading at the top of the file and only showing it on click
import { show } from './show.js';
import * as data from './allergies.js';

document.querySelector('button').addEventListener('click', () => {
  show(data.allergies);
});
== tests
test('nothing extra is loaded at the start', () => {
  expect(logs()).not.toContain('allergy list loaded');
});
test('pressing the button shows the list', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($('#allergies')).toHaveTextContent('nuts, milk, wheat'));
});
== hint
`await import('./allergies.js')` gives an object holding the module's exports.
== hint
Put `async` before the click handler's arrow function, and remove the line that imports `allergies.js` at the top.
== why
The file is fetched and run at the first click. Later clicks get the same module again, so the log appears once. `show.js` is needed straight away, so it stays a normal import.
@end

## Splitting a file that does everything

@web html One tangled file into three
`main.js` holds data, money sums and page code. Move the list into `data.js` as a named export `items`. Move `euros` and `total` into `money.js` and export both. Those two files must not touch the page. `main.js` imports what it needs, and the page must look the same.
== file main.js
const items = [
  { name: 'Rope', cents: 1250, qty: 2 },
  { name: 'Lamp', cents: 899, qty: 1 },
];

function euros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

function total(list) {
  let sum = 0;
  for (const item of list) sum += item.cents * item.qty;
  return sum;
}

for (const item of items) {
  const li = document.createElement('li');
  li.textContent = `${item.qty} x ${item.name}`;
  document.querySelector('#list').append(li);
}
document.querySelector('#total').textContent = euros(total(items));
== file data.js
// the list of items goes here
== file money.js
// euros and total go here
== lock index.html
<ul id="list"></ul>
<p id="total"></p>
<script type="module" src="main.js"></script>
== solve data.js
export const items = [
  { name: 'Rope', cents: 1250, qty: 2 },
  { name: 'Lamp', cents: 899, qty: 1 },
];
== solve money.js
export function euros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

export function total(list) {
  let sum = 0;
  for (const item of list) sum += item.cents * item.qty;
  return sum;
}
== solve main.js
import { items } from './data.js';
import { euros, total } from './money.js';

for (const item of items) {
  const li = document.createElement('li');
  li.textContent = `${item.qty} x ${item.name}`;
  document.querySelector('#list').append(li);
}
document.querySelector('#total').textContent = euros(total(items));
== wrong money.js | total reads the list itself instead of taking it as a parameter
import { items } from './data.js';

export function euros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

export function total() {
  let sum = 0;
  for (const item of items) sum += item.cents * item.qty;
  return sum;
}
== tests
test('the page shows the list and the total', () => {
  expect($$('#list li')).toHaveLength(2);
  expect($('#total')).toHaveTextContent('€33.99');
});
test('data.js exports the items', async () => {
  const data = await load('data.js');
  expect(data.items).toHaveLength(2);
});
test('money.js works with any list', async () => {
  const money = await load('money.js');
  expect(money.euros(250)).toBe('€2.50');
  expect(money.total([{ cents: 100, qty: 3 }])).toBe(300);
});
== hint
Start with `data.js`: cut the list out, and put `export` before `const`. Then import it in `main.js`.
== hint
`money.js` needs no imports. `total` takes the list as its parameter, so it works for any basket.
== why
Each file now has one reason to change. `money.js` knows nothing about the page or about these particular items, so it can be reused and tested on its own.
@end

## Other people's modules

A **package** is code published for others to install, mostly from a public collection called **npm**. In a project on your own computer, `npm install zod` downloads it into a folder called `node_modules` and records it in `package.json`. Then `import { z } from 'zod'` works, with no path.

```json
{
  "type": "module",
  "scripts": { "test": "vitest" },
  "dependencies": { "zod": "^4.6.0" },
  "devDependencies": { "vitest": "^5.1.0" }
}
```

`dependencies` are needed to run the program. `devDependencies`, such as a test tool, are needed only to work on it. `^4.6.0` accepts 4.6.0 and any later 4.x, not 5.0, because a new first number signals a breaking change. Below 1.0 the rule is tighter: `^0.4.0` stays within 0.4.

A second file, the **lock file**, records the exact versions that were installed. Commit both files, and not `node_modules`, which can be rebuilt from them.

A package's code runs on your machine and inside your product, with the same powers as yours, and some published packages are malicious. Check the spelling of the name, who maintains it and whether you need it at all.

In older Node code you'll see another module system, **CommonJS**: `const fs = require('fs')` to bring something in and `module.exports = ...` to give it out.

@why Why modules came so late
For twenty years every script on a page shared one set of global names, so two files using the same name overwrote each other. Programmers hid their variables inside functions, and Node adopted CommonJS. Netscape had tried `import` and `export` as early as 1997, for a security feature that other browsers never took up.

The standard modules arrived in ES2015. Because `import` lines are fixed at the top level with literal paths, tools can find every dependency without running the program. That's why they can't sit inside an `if`, and why the separate `import()` exists.
@end

@deep JSON files and top-level await
A module can import a JSON file as data, saying what it expects: `import menu from './menu.json' with { type: 'json' };`. The file arrives as the default export.

A module may also use `await` outside any function. Files that import it then wait until it has finished, so one slow request can delay a whole page. Use it rarely.
@end

@ask
? Why does my page work from a server but not when I open the file?
Browsers refuse to load modules from `file://` addresses for security reasons. Run a small local server, which development tools give you.
? What's a barrel file?
An `index.js` that re-exports many modules, with lines like `export { euros } from './money.js'`. It shortens imports, but can load far more than you use and makes cycles more likely.
? How big should a module be?
Big enough to hold one idea. If you can't name the file after what's in it, it probably holds two things.
@end

@card Default or named export: which uses braces to import? :: Named. The default is imported without braces, under any name.
@card Is an imported value a copy? :: No. It's a live, read-only view of the exporter's variable.
@card How often does a module's code run? :: Once. Every importer shares that one copy.
