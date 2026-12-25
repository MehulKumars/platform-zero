---
title: Modules and packages
goal: Split a program into files that share only what they mean to.
min: 14
needs: js/functions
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
`export const` and `export function` are **named** exports. You import them inside braces, by their exact names. `export default` is one main thing per file, imported without braces under any name you like.
@end

`type="module"` is what lets a script use `import` lines. Module scripts also run after the page has been read, so `main.js` can find the list. In the browser, write the path in full: `./menu.js`, with the dot and the ending.

@quiz `cart.js` contains `export default function total() {}`. Which import works?
- `import { total } from './cart.js'` | Braces ask for a named export called `total`, and there isn't one.
+ `import sum from './cart.js'` | Right. The default has no fixed name, so the importer chooses one.
- `import total from 'cart.js'` | Without `./` this means a package called `cart.js`, not the file next door.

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
A missing `export` and a mix-up between default and named are the two usual import errors. A real browser refuses to run the module at all and names the missing export in the console.
@end

## Loading later

`import(...)` with brackets loads a module while the program runs. It gives a **promise**, an object for a value that arrives later, and `await` inside an `async` function waits for it. A later lesson covers both. It's how large pages avoid downloading a chart or an editor until someone asks for it.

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
Make the click handler `async`, and remove the line that imports `allergies.js` at the top.
== why
A module runs once, the first time anyone imports it. Later clicks get the same copy, so there's no second download. `show.js` is needed straight away, so it stays a normal import.
@end

@spot js `cart.js` is loaded first and the page crashes. Which line reads a value too early?
== code
// cart.js
import { shelfPrice } from './catalog.js';  ~~ Importing from a file that imports you back is allowed.
export const TAX = 0.2;  ~~ The declaration is fine. It just hasn't run yet.

// catalog.js
import { TAX } from './cart.js';
export const withTax = 100 * (1 + TAX); //!!
export function shelfPrice() { return withTax; }  ~~ Reading it inside a function happens later.
== why
The two files import each other: a **cycle**. `catalog.js` has to run before `cart.js` can finish, so `TAX` doesn't exist yet. Move shared values into a third file that imports neither.
@end

## Other people's modules

A **package** is code published to a registry, mostly npm. In a project on your computer, `npm install zod` downloads it into `node_modules` and records it in `package.json`. Then `import { z } from 'zod'` works, with no path.

```json
{
  "type": "module",
  "scripts": { "test": "vitest" },
  "dependencies": { "zod": "^4.6.0" },
  "devDependencies": { "vitest": "^5.1.0" }
}
```

`"type": "module"` tells Node that these files use `import`. `^4.6.0` accepts 4.6.0 and later 4.x, not 5. A second file, the lock file, records the exact versions installed. Commit both, and not `node_modules`.

@sort Where does each belong?
== buckets
dependencies
devDependencies
Not in package.json
== items
1 A date library the app calls while running | The finished app needs it.
2 A test runner | Only developers use it.
2 A code formatter | It shapes source files and isn't part of the app.
1 The web framework the server is built on | Without it the server won't start.
3 A database password | Secrets never go in files you commit.
3 The downloaded package files | They live in `node_modules` and can be rebuilt from the lock file.
== why
`scripts` holds named commands, so everyone runs `npm test` the same way.
@end

@ask
? What's `require`?
The older Node format, called CommonJS: `const fs = require('fs')` and `module.exports = ...`. New code uses `import`, but you'll read plenty of `require`.
? Is it safe to install any package?
No. A package can run code on your machine and in your product. Check the name for typos, the download count, the maintainers and how recently it changed, and add fewer than you think you need.
? What's a barrel file?
An `index.js` that re-exports many modules. It shortens import lines, but can pull in far more than you use and makes cycles more likely.
@end

@card Default or named export: which uses braces to import? :: Named. The default is imported without braces, under any name.
@card When does a module's code run? :: Once, the first time it's imported. Everyone shares that copy.
@card What does the lock file do? :: Records the exact versions installed, so every machine gets the same ones.
