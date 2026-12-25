---
title: Structuring code
goal: Arrange a project so a change stays in one place, and know when sharing code costs more than copying it.
min: 20
needs: ship/starting-a-project, react/components
---
The café's manager wants the discount to start at ₹150 instead of ₹200. How many files must you read to find it? In a tidy project, you can guess the file from its name.

A common first layout groups by **kind**: `components/`, `hooks/`, `utils/`. A change to ordering then touches all of them. Grouping by **feature** keeps what changes together in one place.

```
src/
  features/
    order/     total.js, menu.js, OrderScreen.jsx
    loyalty/   points.js, Stamps.jsx
  shared/      Button.jsx, money.js
  App.jsx
```

@sort Where does each file go?
== buckets
features/order
features/loyalty
shared
== items
1 The rule for when a discount applies to a basket | Part of ordering.
2 The card showing 7 of 10 coffee stamps | Only loyalty uses it.
3 A button used on every screen | It knows nothing about orders or stamps.
3 Turning 3000 paise into "₹30.00" | A general helper with no business rules.
1 The list of what's in the basket | Ordering again.
2 The rule that the tenth coffee is free | A loyalty rule, even though it affects a price.
== why
`shared` is for things that would make sense in another product. The moment a "shared" part mentions orders, it belongs to ordering.
@end

## Two words for this

A feature also needs a **boundary**: a few things it offers to the rest of the app, with everything else private. If `loyalty` needs a basket total, it asks `order` for it through one exported function. It doesn't reach into how `order` stores its items.

**Cohesion** is how much the things inside one folder or file belong together. `features/order` has high cohesion: its files are all about ordering and tend to change together. A `utils.js` holding date formatting, a tax rate and a login check has low cohesion.

**Coupling** is how much one part depends on the insides of another. If `loyalty` reads `order`'s basket object directly, the two are tightly coupled, and renaming a field in `order` breaks stamps. If it only calls `basketTotal(basket)`, you can rebuild the inside of `order` and `loyalty` never notices.

@rule What a good boundary looks like
1. Things that change for the same reason live together (high cohesion).
2. Other parts use a feature only through what it exports on purpose (low coupling).
3. Nobody reads or writes another feature's internal data.
@end

@quiz `loyalty/points.js` does `const paise = order.basket.lines[0].unitPaise * order.basket.lines[0].n;`. What's the trouble?
- The line is too long to read comfortably | Splitting it over two lines changes nothing about what depends on what.
+ Loyalty depends on how order stores its basket, so changing the storage breaks loyalty | Right. That's tight coupling. An exported function such as `basketTotal(basket)` leaves `order` free to change its insides. (It also counts only the first line, which a named function would make easier to spot.)
- Loyalty is allowed to use nothing at all from order | It may use `order`, through what `order` offers.
@end

## Point the arrows inward

The rules of your business, such as prices and limits, change for business reasons. Screens, databases and libraries change for technical ones. Let the outer parts import the rules, and never the other way round. Then you can test a price without drawing a screen. [Structure and configuration](#/learn/api/structure) does the same for a server.

@spot js Which line points the wrong way?
== code
// features/order/total.js
import { PRICES } from './menu.js';  ~~ Rules using the feature's own data.
import { rupees } from '../../shared/money.js';  ~~ A small general helper is fine to depend on.
import { showToast } from './OrderScreen.jsx'; //!!

export function orderTotal(counts) {  ~~ The basket comes in as an argument, which is what we want.
  const total = Object.entries(counts).reduce((t, [id, n]) => t + PRICES[id] * n, 0);
  if (total > 500000) showToast(`Large order: ${rupees(total)}`);  ~~ A symptom. The import above is what ties the rule to the screen.
  return total;
}
== why
The price rule now depends on a screen. You can't test it or reuse it in a kitchen printout without loading React and the whole order page. Return the total, and let the screen decide whether to show a message.
@end

## When two files import each other

Suppose `total.js` imports a list from `menu.js`, and `menu.js` imports a number from `total.js`. That's a **circular import**, a loop of files that need each other. It can seem to work for months and then fail when someone adds one line.

The reason is order. Before your code runs, JavaScript follows the imports and runs each file once. In a loop, one file has to run first, before the other has made its values.

@walk js A loop of two files
`main.js` does `import './a.js';`. Both files are shown one after the other.
== code
// a.js
import { LIMIT } from './b.js';
export const RATE = 10;
console.log('a sees', LIMIT);

// b.js
import { RATE } from './a.js';
export const LIMIT = RATE * 20;
== step 2
| row Running: a.js
JavaScript starts on `a.js`. It sees an import of `b.js`, so `b.js` has to run before the rest of `a.js`.
== step 7
| row Running: a.js | b.js
`b.js` imports from `a.js`. `a.js` is already started and waiting, so JavaScript doesn't start it again. It carries on into `b.js`.
== step 8
| RATE = not created yet
| ask: b.js needs RATE now, and line 3 of a.js hasn't run. What happens? :: ReferenceError, the program stops | RATE is read as 0 | JavaScript runs line 3 first and comes back
Using a `const` before the line that creates it is an error: `Cannot access 'RATE' before initialization`. Neither file finishes.
@end

The fix is to break the loop. Move what both need, here `RATE`, into a third file such as `rates.js` that imports neither. A loop usually means two files are really one thing, or that a shared piece wants its own home.

@quiz `order` imports from `loyalty` to add stamps, and `loyalty` imports from `order` to read the total. What's the best repair?
- Put the `import` lines at the bottom of each file | Imports are handled before any of the file's code runs, wherever you write them.
+ Let one side receive what it needs: the screen computes the total and passes it to loyalty | Right. `loyalty` no longer needs to import `order`, so the arrow goes one way and the loop is gone.
- Merge every feature into one file so there's nothing to import | The loop goes, and so does every boundary.
@end

@web react Untangle the order screen
It works, but rules, data and screen are one lump. Move the menu to `features/order/menu.js` and export it as `menu`. Move the maths into `orderTotal(menu, counts)` in `features/order/total.js`, returning `{ subtotal, discount, total }` in paise. Orders of ₹200 or more get 10% off, rounded down. The screen must behave as before.
== file src/App.jsx
import { useState } from 'react';

const d = [
  { id: 'tea', name: 'Masala tea', price: 3000 },
  { id: 'samosa', name: 'Samosa', price: 2500 },
  { id: 'thali', name: 'Lunch thali', price: 14000 },
];

export default function App() {
  const [c, setC] = useState({});
  let t = 0;
  for (const i of d) t += i.price * (c[i.id] || 0);
  let x = 0;
  if (t >= 20000) x = Math.floor(t / 10);

  return (
    <main>
      <h1>Order</h1>
      {d.map((i) => (
        <p key={i.id}>
          {i.name}, ₹{i.price / 100}{' '}
          <button onClick={() => setC({ ...c, [i.id]: (c[i.id] || 0) + 1 })}>Add {i.name}</button>
        </p>
      ))}
      <p>Discount ₹{x / 100}</p>
      <p>Total ₹{(t - x) / 100}</p>
    </main>
  );
}
== file src/features/order/menu.js
// export the menu from here
== file src/features/order/total.js
// export function orderTotal(menu, counts)
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import { menu } from './features/order/menu.js';
import { orderTotal } from './features/order/total.js';

export default function App() {
  const [counts, setCounts] = useState({});
  const bill = orderTotal(menu, counts);
  const add = (id) => setCounts({ ...counts, [id]: (counts[id] || 0) + 1 });

  return (
    <main>
      <h1>Order</h1>
      {menu.map((item) => (
        <p key={item.id}>
          {item.name}, ₹{item.price / 100}{' '}
          <button onClick={() => add(item.id)}>Add {item.name}</button>
        </p>
      ))}
      <p>Discount ₹{bill.discount / 100}</p>
      <p>Total ₹{bill.total / 100}</p>
    </main>
  );
}
== solve src/features/order/menu.js
export const menu = [
  { id: 'tea', name: 'Masala tea', price: 3000 },
  { id: 'samosa', name: 'Samosa', price: 2500 },
  { id: 'thali', name: 'Lunch thali', price: 14000 },
];
== solve src/features/order/total.js
const DISCOUNT_FROM = 20000;

export function orderTotal(menu, counts) {
  const subtotal = menu.reduce((sum, item) => sum + item.price * (counts[item.id] || 0), 0);
  const discount = subtotal >= DISCOUNT_FROM ? Math.floor(subtotal / 10) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
== wrong src/features/order/total.js | changing the rule while moving it, from "₹200 or more" to "more than ₹200"
export function orderTotal(menu, counts) {
  const subtotal = menu.reduce((sum, item) => sum + item.price * (counts[item.id] || 0), 0);
  const discount = subtotal > 20000 ? Math.floor(subtotal / 10) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
== wrong src/features/order/total.js | ignoring the menu that was passed in and using the imported one
import { menu as fixed } from './menu.js';

export function orderTotal(menu, counts) {
  const subtotal = fixed.reduce((sum, item) => sum + item.price * (counts[item.id] || 0), 0);
  const discount = subtotal >= 20000 ? Math.floor(subtotal / 10) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
== tests
test('adding items still updates the total', async () => {
  await user.click(screen.getByRole('button', { name: 'Add Masala tea' }));
  await user.click(screen.getByRole('button', { name: 'Add Samosa' }));
  expect($('main')).toHaveTextContent('Total ₹55');
});
test('the discount still starts at exactly ₹200', async () => {
  for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Add Samosa' }));
  expect($('main')).toHaveTextContent('Discount ₹20');
  expect($('main')).toHaveTextContent('Total ₹180');
});
test('orderTotal works on any menu, without a screen', () => {
  const { orderTotal } = load('src/features/order/total.js');
  const menu = [{ id: 'a', price: 9999 }, { id: 'b', price: 1 }];
  expect(orderTotal(menu, { a: 1 })).toEqual({ subtotal: 9999, discount: 0, total: 9999 });
  expect(orderTotal(menu, { a: 2, b: 7 })).toEqual({ subtotal: 20005, discount: 2000, total: 18005 });
});
test('the menu lives in its own file', () => {
  expect(load('src/features/order/menu.js').menu).toHaveLength(3);
});
== hint
Move one thing at a time and look at the page after each move. Start with the menu: `export const menu = [...]`, then import it.
== hint
In `orderTotal`, use the `menu` argument. Keep `>=`, because a refactor changes the shape of the code and not what it does.
== why
This is **refactoring**: better structure, same behaviour. The tests are how you know the behaviour stayed the same.
@end

@why Why structure by what changes together
Code is read and changed far more often than it's first written. Most changes come as one request, such as "stamps should expire". If the files for that request sit together and hide their insides, the person making the change has less to read and less to break.

The price is some up-front judgement. A boundary drawn in the wrong place forces every change through two features, and moving it later is work. That's why it's fine to start flat and draw boundaries once you can see what changes together.
@end

## Names and file size

A name should say what something is for: `counts`, not `c`. A file is worth splitting when you keep scrolling past one job to reach another, or when two people keep colliding in it. A line count alone isn't a reason.

## Two copies or one wrong helper

Duplication is worth removing when the copies **must change together**, such as a tax rate. Code that merely looks alike today may drift apart. Forcing it into one function breeds flags, and each new flag makes every caller harder to follow.

@quiz Which pair should become one function?
- A 10% member discount and a 10% late fee, which both multiply by 0.1 | The number matches by chance. Changing the discount mustn't change the fee.
+ The tax calculation used on the receipt and again in the monthly report | Right. If the rate or the rounding changes, both must change, or the books won't match.
- The sign-up form and the contact form, which both have a name box and a button | They look alike and serve different needs. Sharing the input is fine, one giant form isn't.
@end

@code js Undo a helper that grew flags
`label(item, opts)` prints both receipt lines and kitchen tickets. Replace it with `receiptLine(item)`, giving `2 x Samosa ₹50`, and `kitchenTicket(item)`, giving `NUTS | 2 x Samosa (no chutney)`. A ticket shows allergens first, in capitals, and no price. Without allergens or a note, leave that part out. Share only what must agree: the `2 x Samosa` text.
== starter
function label(item, opts) {
  let text = item.qty + " x " + item.name;
  if (opts.kitchen && item.note) text += " (" + item.note + ")";
  if (!opts.kitchen) text += " ₹" + (item.price * item.qty) / 100;
  return text;
}
== solution
const what = (item) => item.qty + " x " + item.name;

function receiptLine(item) {
  return what(item) + " ₹" + (item.price * item.qty) / 100;
}

function kitchenTicket(item) {
  const warning = item.allergens.length ? item.allergens.join(", ").toUpperCase() + " | " : "";
  const note = item.note ? " (" + item.note + ")" : "";
  return warning + what(item) + note;
}
== tests
const samosa = { name: "Samosa", qty: 2, price: 2500, note: "no chutney", allergens: ["nuts"] };
const tea = { name: "Masala tea", qty: 1, price: 3000, note: "", allergens: [] };
check("receipt line", receiptLine(samosa), "2 x Samosa ₹50");
check("receipts leave kitchen details out", receiptLine(tea), "1 x Masala tea ₹30");
check("ticket warns first", kitchenTicket(samosa), "NUTS | 2 x Samosa (no chutney)");
check("a plain ticket stays plain", kitchenTicket(tea), "1 x Masala tea");
check("two allergens", kitchenTicket({ ...tea, allergens: ["milk", "soy"] }), "MILK, SOY | 1 x Masala tea");
== wrong
const receiptLine = (item) => item.qty + " x " + item.name + " ₹" + (item.price * item.qty) / 100;
const kitchenTicket = (item) => item.qty + " x " + item.name + " (" + item.note + ")";
== hint
Write the two functions separately first. Then look for the piece that has to be identical in both.
== hint
`item.allergens.join(", ").toUpperCase()` makes the warning. Only add it when the list isn't empty.
== why
The two outputs have different readers, so they'll change for different reasons. The quantity and name must match, so that's the part they share.
@end

@ask
? Is there one right folder structure?
No. Start flat, group by feature when the list gets hard to scan, and follow the conventions of your framework.
? When should I refactor?
Before a change that the current shape makes hard, with tests in place. Refactor and add the feature in separate commits.
? Should I build for things we might need later?
Usually not. Guesses about the future are often wrong, and unused flexibility still has to be read.
@end

@card Group by kind or by feature? :: By feature as a project grows, so that one change stays in one place.
@card When is duplication worth removing? :: When the copies must change together. Looking alike isn't enough.
@card What's the difference between coupling and cohesion? :: Cohesion is how much the inside of one part belongs together. Coupling is how much one part depends on the insides of another.
@card Which way should imports point? :: From screens and databases toward the business rules, never back.
