---
title: Modules and packages
goal: Split a program into files that share only what they mean to.
min: 20
v: 2
needs: js/errors
---
A kiosk's menu page has grown to hundreds of lines in one file. Prices, the heading and the page code are all mixed, and two people keep editing it at once.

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
`main.js` can use `drinks` and `format` because `menu.js` exports them. It can't see `supplierCost` at all.
@end

### The page lines

These files draw a web page, and you won't have to write that part. `<h1>` is a heading, `<ul>` is a list and `<script src="main.js">` loads the code.

`document.querySelector('#list')` finds the list, `createElement` makes a new item and `append` puts it in. In later exercises, `addEventListener('click', ...)` runs a function on each press.

A **module** is a file with its own private scope. Nothing gets out unless the file says `export`, and nothing gets in unless another file says `import`.

@word ~module, modules :: A file with its own private scope, which shares only what it exports.

@pic What crosses between the files
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="190" height="76" rx="10"/>
  <text class="code" x="105" y="40">menu.js</text>
  <text class="code" x="105" y="66">drinks format</text>
  <rect class="box" x="10" y="106" width="190" height="76" rx="10"/>
  <text class="code" x="105" y="136">title.js</text>
  <text x="105" y="162">the heading</text>
  <rect class="main" x="300" y="66" width="150" height="60" rx="10"/>
  <text class="code" x="375" y="102">main.js</text>
  <path d="M200 48L292 84M200 144L292 108"/>
  <path class="solid" d="M300 87l-12 2 5-12zM300 105l-7 10-5-12z"/>
</svg>
== alt
menu.js hands drinks and format to main.js, and title.js hands it the heading.
@end

## export and import

@anatomy js Sharing out, and taking in
export function format(cents) { return cents / 100; }
import { format } from './menu.js';
== part export :: Export | Makes this name available to other files.
== part { format } :: Named import | Asks for the export with exactly this name.
== part './menu.js' :: Path | Which file. `./` means next to this one.
@end

`type="module"` on the script line is what allows `import`. A module script also waits until the page has been read. In the browser, write the path in full, with `./` and `.js`.

@rule The forms
| In the exporting file | In the importing file |
|---|---|
| `export const x = 1;` (**named**) | `import { x } from './a.js';` |
| the same | `import { x as total } from './a.js';` |
| the same | `import * as a from './a.js';` then `a.x` |
| `export default value;` (one per file) | `import anyName from './a.js';` |

Named imports use braces and the exported name. A default has no braces, and you choose its name.
@end

@quiz `cart.js` contains `export default function total() {}`. Which import works?
- `import { total } from './cart.js'` | Braces ask for a named export called `total`, and there isn't one.
+ `import sum from './cart.js'` | Right. The default has no fixed name, so the importer chooses.
- `import total from 'cart.js'` | Without `./` this means a package called `cart.js`, not the file next to this one.
@end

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
A missing `export`, and a mix-up between default and named, are the two usual import mistakes. A browser won't run the module at all and names the missing export in the console.
@end

Many teams prefer named exports: the name is the same everywhere, and your editor can find and rename it.

## One shared copy

An import isn't a copy. The imported name is a **live binding**: each time you read it, you read the exporter's variable as it is now. It's also read-only for you, so `count = 5` in the importing file throws a `TypeError`.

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
`main.js` gets no variable of its own called `count`. The name leads to the one in `counter.js`.
== step 6
| row main.js: count → counter.js | copy = 0
`copy` is an ordinary `const`, so it takes the value of this moment.
== step 3 7
| row counter.js: count = 1
| ask: What will the last line print? :: 1 0 | 0 0 | 1 1
The function in `counter.js` changes its own variable.
== step 8
| out: 1 0
Reading `count` goes to `counter.js` and finds 1. `copy` still holds 0.
@end

### Each file runs once

The imports are followed first, and a file runs after the files it needs. However many files import a module, it runs **once**, and they all share its values.

@sort When does each file run? `main.js` imports `page.js`. `page.js` imports `money.js` and `stock.js`. `stock.js` imports `money.js`.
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

Two files that import each other make a **cycle**. One has to run first, while the other's `const` values aren't ready yet.

@spot js The page loads cart.js and crashes. Which line reads a value too early?
== code
// cart.js
import { shelfPrice } from './catalog.js';  ~~ importing from a file that imports you back is allowed
export const TAX = 0.2;  ~~ the declaration is fine, it hasn't run yet

// catalog.js
import { TAX } from './cart.js';
export const withTax = 100 * (1 + TAX); //!!
export function shelfPrice() { return withTax; }  ~~ reading inside a function happens later
== why
`cart.js` needs `catalog.js` first. So `catalog.js` runs while `TAX` isn't set up yet, and reading it throws a `ReferenceError`. Move shared values into a third file that imports neither.
@end

## Loading later

A plain `import` loads its file before anything runs. `import()`, with brackets, loads a module while the program runs, when you ask.

The file takes time to arrive, so `import()` gives you a **promise**, an object that stands for a value still on its way. Write `await` before it to wait, and `async` before the function that does the waiting. A later unit is all about these.

@flow The list is fetched on the first click
== between Reader | main.js | allergies.js
== steps
1 > 2 opens the page
1 > 2 presses the button
2 > 3 await import()
3 > 2 the exports
2 > 1 shows the list
@end

@web html Load it only when asked
The allergy list is big and rarely opened. Change `main.js` so `allergies.js` is loaded when the button is pressed, not before. Keep using `show`.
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
== wrong main.js | loading at the top and only showing it on click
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
The file is fetched and run at the first click. Later clicks get the same module again, so the log appears once.
@end

## Other people's code

A **package** is code published for others to install, mostly from a public collection called **npm**. On your own computer, `npm install zod` downloads it into a folder called `node_modules` and notes it in `package.json`. Then `import { z } from 'zod'` works, with no path.

@word ~package, packages :: Code published for others to install, such as `zod`, which you then import by name.

```json
{
  "type": "module",
  "dependencies": { "zod": "^4.6.0" },
  "devDependencies": { "vitest": "^5.1.0" }
}
```

`dependencies` are needed to run the program. `devDependencies`, such as a test tool, only to work on it.

### What the ^ allows

@pic ^4.6.0 takes later 4.x, never 5
<svg viewBox="0 0 460 100">
  <rect class="bad" x="10" y="24" width="90" height="50" rx="8"/>
  <text class="code" x="55" y="55">4.5.9</text>
  <rect class="good" x="110" y="24" width="90" height="50" rx="8"/>
  <text class="code" x="155" y="55">4.6.0</text>
  <rect class="good" x="210" y="24" width="90" height="50" rx="8"/>
  <text class="code" x="255" y="55">4.9.2</text>
  <rect class="bad" x="360" y="24" width="90" height="50" rx="8"/>
  <text class="code" x="405" y="55">5.0.0</text>
  <text class="soft" x="330" y="55">...</text>
</svg>
== alt
4.6.0 and 4.9.2 are accepted. 4.5.9 is too old and 5.0.0 is too new.
@end

A new first number signals a breaking change. Below 1.0 the rule is tighter: `^0.4.0` stays within 0.4.

@quiz Your `package.json` says `"^4.6.0"`. Which version may be installed?
+ 4.7.1 | Right. Same first number, and not older than 4.6.0.
- 5.0.0 | A new first number can break your code, so `^` stops before it.
- 4.5.0 | It's older than the version you asked for.
@end

A second file, the **lock file**, records the exact versions installed. Keep both files with your code, and leave out `node_modules`, which can be rebuilt from them.

A package's code runs with the same powers as yours, and some published packages are malicious. Check the spelling of the name, who maintains it and whether you need it.

## Split it yourself

A file is easiest to change when it has one reason to change. Data, money sums and page code are three.

@pic main.js asks the other two
<svg viewBox="0 0 460 150">
  <rect class="main" x="10" y="45" width="180" height="60" rx="10"/>
  <text class="code" x="100" y="71">main.js</text>
  <text class="soft" x="100" y="94">page code</text>
  <rect class="box" x="270" y="10" width="180" height="56" rx="10"/>
  <text class="code" x="360" y="35">data.js</text>
  <text class="soft" x="360" y="57">the list</text>
  <rect class="box" x="270" y="84" width="180" height="56" rx="10"/>
  <text class="code" x="360" y="109">money.js</text>
  <text class="soft" x="360" y="131">sums</text>
  <path d="M190 62L270 38M190 88L270 112"/>
</svg>
== alt
main.js holds the page code and imports from data.js, which has the list, and money.js, which has the sums.
@end

@web html One tangled file into three
Move the list into `data.js` as a named export `items`. Move `euros` and `total` into `money.js` and export both. Those two files must not touch the page. The page must look the same.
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
Start with `data.js`. Cut the list out, put `export` before `const`, and import it in `main.js`.
== hint
`money.js` needs no imports. `total` takes the list as its parameter, so it works for any basket.
== why
`money.js` knows nothing about the page or about these items, so it can be reused and tested on its own.
@end

In older Node code you'll see another system, **CommonJS**: `require('fs')` to bring something in and `module.exports = ...` to give it out.

@deep JSON files and top-level await
A module can import a JSON file as data: `import menu from './menu.json' with { type: 'json' };`. The file arrives as the default export.

A module may also use `await` outside any function. Files that import it then wait until it has finished, so one slow load can delay a whole page.
@end

@why Why modules came so late
For twenty years every script on a page shared one set of global names, so two files using the same name overwrote each other. Programmers hid variables inside functions, and Node adopted CommonJS.

The standard modules arrived in ES2015. Because `import` lines sit at the top with literal paths, tools can find every needed file without running the program. That's why they can't sit inside an `if`, and why `import()` exists.
@end

@ask
? Why does my page work online but not when I open the file?
Browsers refuse to load modules from `file://` addresses for security reasons. Run a small local **server**, a program that hands files to the browser. Development tools give you one.
? What's a barrel file?
An `index.js` that re-exports many modules, with lines like `export { euros } from './money.js'`. It shortens imports, but can load far more than you use and makes cycles more likely.
? An interviewer asks how an import differs from a copy. What do I say?
It's a live, read-only view of the exporter's variable. If the exporter changes it, you see the new value, and you can't assign to it yourself.
@end

@card Default or named export: which uses braces to import? :: Named. The default is imported without braces, under any name.
@card Is an imported value a copy? :: No. It's a live, read-only view of the exporter's variable.
@card How often does a module's code run? :: Once. Every importer shares that one copy.
