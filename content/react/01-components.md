---
title: Components
goal: Build a screen from components that take props and children.
min: 28
---
A café's screen shows twelve dishes. Each one has a name, a price and the same layout. You don't want to write that layout twelve times, and when the design changes you want to change it in one place.

In React you write that layout once, as a **component**. A component is a JavaScript function that returns a description of what should be on screen. Then you use it like a tag you invented.

@demo react A menu board made from one function
Change a price. Add a fourth dish. Then rename `Dish` to `dish` in all places and watch what the preview does.
== file src/App.jsx
function Dish({ name, price }) {
  return (
    <li>
      {name}: €{price}
    </li>
  );
}

export default function App() {
  return (
    <main>
      <h1>Today</h1>
      <ul>
        <Dish name="Leek soup" price={6} />
        <Dish name="Flatbread" price={9} />
        <Dish name="Plum cake" price={5} />
      </ul>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('one function draws three dishes, each with its own values', () => {
  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(3);
  expect(items[0]).toHaveTextContent('Leek soup: €6');
  expect(items[2]).toHaveTextContent('Plum cake: €5');
});
== why
A capital letter tells React "this is my function". A lowercase name is read as an HTML element, so `<dish />` puts an unknown, empty tag on the page and your function never runs.
@end

The values you write on the tag, such as `name` and `price`, arrive in the function as one object called **props**. `{ name, price }` in the function's brackets is destructuring: it takes those two fields out of the object. Text can go in quotes, `name="Flatbread"`. Anything else goes in braces, `price={9}`, or you'd be passing the string `"9"`.

A real app keeps one component per file and connects the files with modules, which you already know:

```jsx
// Dish.jsx
export default function Dish({ name, price }) { ... }

// App.jsx
import Dish from './Dish.jsx';
```

`export default` marks the one thing the file is for. `import` brings it in under whatever name you write, so keep that name the same.

## JSX is JavaScript

The HTML-looking part is **JSX**. Browsers don't understand it. A build tool rewrites each tag into a function call before the code runs, and that call returns a plain object.

@predict js What does this print?
// Roughly what <h1 className="title">Soup</h1> turns into.
function jsx(type, props) {
  return { type, props };
}
const heading = jsx('h1', { className: 'title', children: 'Soup' });

console.log(typeof heading, heading.props.children);
== options
string <h1>Soup</h1>
object Soup
object undefined
== output
object Soup
== why
JSX is a value. You can store it in a variable, pass it to a function or return it. No HTML text is built, and React reads these objects to decide what to change on the page.
@end

That object is called an **element**. Making one draws nothing. It's a note saying "I want an `h1` with these props".

@walk jsx One tree of JSX, turned into objects
Real elements carry a few extra fields for React's own use. These are the two that matter now.
== code
const board = (
  <ul className="menu">
    <Dish name="Leek soup" price={6} />
    <li>Water is free</li>
  </ul>
);
== step 3
| first = { type: Dish, props: { name: 'Leek soup', price: 6 } }
The inner tags are made first. `Dish` has a capital letter, so `type` is the function itself. `Dish` has **not** been called: the object only remembers which function to call and what to give it.
== step 4
| second = { type: 'li', props: { children: 'Water is free' } }
`li` is lowercase, so `type` is the string `'li'`, the name of an HTML element. The text between the tags is stored as `props.children`.
== step 2 5
| ask: What will the outer object's props.children be? :: an array holding the two objects | a string of HTML | the two objects' names joined together
| board = { type: 'ul', props: { className: 'menu', children: [first, second] } }
Two things sit inside the `ul`, so `children` is an array of the two objects. The result is a tree of ordinary data. React reads it, calls `Dish` when it gets there, and only then makes real elements on the page.
@end

@why Why markup lives inside JavaScript
A screen is worked out from data: which dishes there are, which are sold out, whether someone is signed in. React treats the screen as a function of that data, so the markup lives in the language that has the data.

The older way was a separate template language with its own loops and conditions. With JSX you choose with JavaScript's `?:`, repeat with array methods and reuse with functions, all of which you already know. The price is a build step, and HTML habits that don't quite carry over.
@end

## The rules of JSX

Those habits are worth listing, because each follows from "a tag is a JavaScript value".

@rule Writing JSX
1. **One outer tag.** A function returns one value. If you don't want an extra `div`, wrap the siblings in `<>` and `</>`, a **fragment**, which adds nothing to the page.
2. **Every tag closes**, including `<img />`, `<br />` and `<input />`.
3. **Props are camelCase JavaScript names:** `className`, `htmlFor`, `onClick`, `tabIndex`. The `aria-*` and `data-*` attributes keep their hyphens.
4. **`style` takes an object**, not a string: `style={{ color: 'teal', fontSize: 14 }}`. The outer braces mean "JavaScript here" and the inner ones are the object.
5. **`{...object}` spreads** every field of an object as a prop: `<img {...photo} />` is `<img src={photo.src} alt={photo.alt} />` when `photo` has those two fields.
6. **Comments** inside tags are written `{/* like this */}`.
@end

## What braces can draw

Curly braces drop a JavaScript value into the markup. What appears depends on what kind of value it is.

| Value between the tags | What you see |
|---|---|
| a string or number, including `0` | the text |
| an element, such as `<b>new</b>` | that element |
| an array of the above | each item in turn |
| `true`, `false`, `null`, `undefined` | nothing |
| a plain object, `{ name: 'Ada' }` | React stops with an error |
| a function, `{format}` | nothing, and a warning in the console |

The last row catches people. `{format}` hands React the function itself. `{format()}` calls it and hands React what it returns.

@sort What can go inside `{ }` between two tags?
== buckets
Works
Doesn't work
== items
1 `price * quantity` | It's an expression: it has a value.
1 `open ? 'Open' : 'Closed'` | A ternary is an expression, so it's the usual way to choose.
2 `if (open) { 'Open' }` | `if` is a statement. It has no value to put there. Use a ternary, or decide before `return`.
1 `dishes.length` | A number is drawn as text.
2 `const total = 12` | Declaring a variable doesn't produce a value. Do it above `return`.
2 `{ name: 'Flatbread' }` | React can't draw a plain object and stops with an error. Draw its fields, like `dish.name`.
== why
Braces take anything that produces a value React can draw: text, numbers, JSX, or an array of those. `true`, `false`, `null` and `undefined` draw nothing.
@end

## Defaults and passing props on

Destructuring can give a prop a **default value**, used when the caller leaves it out: `function Tag({ label = 'New' })`. The rule is JavaScript's own, and it's narrower than people expect.

@predict js What does this print?
function Tag({ label = 'New' }) {
  return label;
}

console.log(Tag({}));
console.log(Tag({ label: undefined }));
console.log(Tag({ label: null }));
console.log(Tag({ label: '' }) === '');
== output
New
New
null
true
== why
A default applies only when the value is `undefined`, which includes a prop that wasn't passed at all. `null` and `''` are values somebody chose, so they're kept. (The program calls `Tag` directly to show the destructuring. In JSX you'd write `<Tag />`.)
@end

The other half is `...rest`. In `function Field({ label, ...rest })`, `rest` is an object holding every prop except `label`, ready to spread onto an inner tag.

@web react A field that accepts anything an input does
`Field` should show its `label` next to an input. Its `type` should be `'text'` unless the caller says otherwise. Every other prop the caller gives, such as `name`, `placeholder`, `maxLength` or `required`, must reach the input. Change `Field.jsx` only.
== file src/Field.jsx
export default function Field({ label }) {
  return (
    <label>
      {label} <input />
    </label>
  );
}
== lock src/App.jsx
import Field from './Field.jsx';

export default function App() {
  return (
    <form>
      <Field label="Name" name="guest" required />
      <Field label="Email" type="email" placeholder="you@example.com" />
      <Field label="Table code" maxLength={4} />
    </form>
  );
}
== lock src/style.css
label { display: block; margin-bottom: 8px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Field.jsx
export default function Field({ label, type = 'text', ...rest }) {
  return (
    <label>
      {label} <input type={type} {...rest} />
    </label>
  );
}
== wrong src/Field.jsx | naming only the props the first example uses, so the others never arrive
export default function Field({ label, type = 'text', name, required }) {
  return (
    <label>
      {label} <input type={type} name={name} required={required} />
    </label>
  );
}
== wrong src/Field.jsx | writing the default as a fixed value, so the caller's type is ignored
export default function Field({ label, type, ...rest }) {
  return (
    <label>
      {label} <input type="text" {...rest} />
    </label>
  );
}
== tests
test('each input has the type the caller asked for, or text', () => {
  expect(screen.getByLabelText('Name')).toHaveAttribute('type', 'text');
  expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  expect(screen.getByLabelText('Table code')).toHaveAttribute('type', 'text');
});
test('the other props reach the input', () => {
  expect(screen.getByLabelText('Name')).toHaveAttribute('name', 'guest');
  expect(screen.getByLabelText('Name').required).toBe(true);
  expect(screen.getByLabelText('Email')).toHaveAttribute('placeholder', 'you@example.com');
  expect(screen.getByLabelText('Table code')).toHaveAttribute('maxlength', '4');
});
== hint
Take out `label` and `type` by name, and collect the rest with `...rest`.
== hint
Give `type` its default while destructuring, `type = 'text'`, then spread: `<input type={type} {...rest} />`.
== why
`Field` doesn't need to know the list of things an input can do. It handles what's special to it and passes everything else through, so it won't need editing the day someone wants `autoComplete`.
@end

## Children and composing

Whatever you put between a component's opening and closing tags arrives as the `children` prop. That lets one component supply the frame and another the contents.

@web react One card, many contents
A bike rental repeats the same box by hand. Write a `Card` component that shows a `title` as a level 2 heading, with anything you give it underneath. Keep the `card` class on the box, which the stylesheet uses. Use `Card` for both boxes, and add a third titled **Deposit** that says **€40, returned with the bike**.
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Harbour Bikes</h1>
      <section className="card">
        <h2>Opening hours</h2>
        <p>Every day, 9 to 18</p>
      </section>
      <section className="card">
        <h2>Prices</h2>
        <ul>
          <li>City bike: €12 a day</li>
          <li>E-bike: €25 a day</li>
        </ul>
      </section>
    </main>
  );
}
== file src/Card.jsx
export default function Card() {
  return null;
}
== file src/style.css
.card { border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; margin-bottom: 12px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Card.jsx
export default function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
== solve src/App.jsx
import Card from './Card.jsx';

export default function App() {
  return (
    <main>
      <h1>Harbour Bikes</h1>
      <Card title="Opening hours">
        <p>Every day, 9 to 18</p>
      </Card>
      <Card title="Prices">
        <ul>
          <li>City bike: €12 a day</li>
          <li>E-bike: €25 a day</li>
        </ul>
      </Card>
      <Card title="Deposit">
        <p>€40, returned with the bike</p>
      </Card>
    </main>
  );
}
== wrong src/Card.jsx | taking the title but forgetting to draw the children
export default function Card({ title }) {
  return (
    <section className="card">
      <h2>{title}</h2>
    </section>
  );
}
== tests
test('three boxes, each with its own heading', () => {
  const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent.trim());
  expect(titles).toEqual(['Opening hours', 'Prices', 'Deposit']);
});
test('each box keeps its own contents', () => {
  const box = (name) => screen.getByRole('heading', { name }).closest('.card');
  expect(box('Opening hours')).toHaveTextContent('Every day, 9 to 18');
  expect(box('Prices')).toHaveTextContent('E-bike: €25 a day');
  expect(box('Deposit')).toHaveTextContent('€40, returned with the bike');
});
test('all three are drawn by Card', () => {
  expect($$('.card')).toHaveLength(3);
  expect(source('src/App.jsx')).toMatch(/<Card[\s>]/);
});
== hint
`Card` receives `{ title, children }`. Return the `section` with both inside it.
== hint
Keep `className="card"` on the `section`, and add `import Card from './Card.jsx';` at the top of `App.jsx`.
== why
`Card` knows about the frame and nothing about bikes, so it works for hours, prices and whatever comes next. Building bigger things by putting components inside each other is called **composition**.
@end

## Showing something only sometimes

Components are functions, so you choose with ordinary JavaScript: an early `return` before the markup, a ternary inside braces, or `condition && <Thing />`. An `if` can't go inside braces, because it's a statement and produces no value. The `&&` form has a trap of its own.

@web react The stray zero
A support inbox shows a lonely `0` when there's nothing unread. Fix it. With nothing unread, show **All caught up** instead. With some unread, keep the message as it is.
== file src/Inbox.jsx
export default function Inbox({ name, unread }) {
  return (
    <section>
      <h2>{name}</h2>
      {unread && <p>{unread} unread</p>}
    </section>
  );
}
== lock src/App.jsx
import Inbox from './Inbox.jsx';

export default function App() {
  return (
    <main>
      <Inbox name="Billing" unread={3} />
      <Inbox name="Returns" unread={0} />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Inbox.jsx
export default function Inbox({ name, unread }) {
  return (
    <section>
      <h2>{name}</h2>
      {unread > 0 ? <p>{unread} unread</p> : <p>All caught up</p>}
    </section>
  );
}
== wrong src/Inbox.jsx | adding the message and leaving the number on the left of &&
export default function Inbox({ name, unread }) {
  return (
    <section>
      <h2>{name}</h2>
      {unread && <p>{unread} unread</p>}
      {!unread && <p>All caught up</p>}
    </section>
  );
}
== tests
test('Billing shows its 3 unread', () => {
  const billing = screen.getByRole('heading', { name: 'Billing' }).parentElement;
  expect(billing).toHaveTextContent('3 unread');
  expect(billing).not.toHaveTextContent('All caught up');
});
test('Returns says All caught up, with no stray 0', () => {
  const returns = screen.getByRole('heading', { name: 'Returns' }).parentElement;
  expect(returns.textContent.replace(/\s+/g, '')).toMatch(/^ReturnsAllcaughtup\.?$/i);
});
== hint
`0 && anything` is `0` in JavaScript, and React draws numbers.
== hint
Ask a yes or no question first: `unread > 0`. Then a ternary can pick one of two paragraphs.
== why
`&&` hands back its left side when that side counts as false. `false` draws nothing, but `0` is a number, so it appears. Put a real comparison on the left.
@end

## Use it as a tag, define it at the top

Because a component is a function, two shortcuts look harmless. Both lose something.

@quiz `Price` is a component. What's the difference between `<Price amount={6} />` and `{Price({ amount: 6 })}`?
- None, both put the same thing on screen, so it's a matter of taste | They can look the same today. React still treats them differently.
+ The tag tells React a component is there. The call only hands React whatever `Price` returned | Right. With the tag, React calls `Price` itself and can give it its own memory, which is the next lesson. With the call, React never learns that `Price` exists, and that memory can't work properly.
- The call is faster, because React has one step less to do | The saving is too small to notice, and you give up what makes it a component.

@end

@spot jsx This runs, but one line will make `Row` lose anything it remembers. Which?
== code
export default function Orders({ first, second }) {
  function Row({ order }) { //!!
    return <li>{order}</li>;  ~~ An ordinary return. The trouble is where Row lives.
  }

  return (
    <ul>
      <Row order={first} />  ~~ Using Row as a tag is right.
      <Row order={second} />
    </ul>
  );
}
== why
`Row` is defined inside `Orders`, so every call of `Orders` creates a brand new function. React compares components by identity, sees a different one each time and throws the old row away. You'll see this wipe typed text in two lessons' time. Move `Row` to the top level of the file and pass it what it needs as props.
@end

## Think in components

Given a picture of a screen, draw a box round each part that has one job or repeats. Name each box. Boxes inside boxes give you the tree:

```
ProductPage
  Header
  Product          (one for each product)
    PriceTag
    StockLine
```

Then ask what each box needs to be told. Those are its props.

@quiz A `ProductPage` is 300 lines long. Which split helps most?
- Cut it into three files of 100 lines each, in the order the lines appear | The files get shorter, but each still mixes unrelated jobs and needs the others' variables.
+ Pull out `Gallery`, `PriceBox` and `Reviews`, each with the data it needs as props | Right. Each has one job and a name that says it, and you can change one without reading the rest.
- Turn every `div` and `p` into its own component | Now you jump between dozens of files to read one screen.

@end

@web react Build it from the picture
A tea shop wants this page. Press **Show the goal** to see it. Each product has a name (a level 2 heading), a price, sometimes an old price struck through (`<s>`), a line about stock, a list of features and an **Add to basket** button. The stock line says **Sold out** at 0, **Only N left** from 1 to 3, and **In stock** above that. A sold out product's button is disabled. The numbers are in the starter. Write `Product` once and use it for all three.
== goal
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Kettle & Leaf</h1>
      {/* Assam: €7, was €9, 12 in stock. Features: Loose leaf, 250 g */}
      {/* Sencha: €11, 2 in stock. Features: Japanese green, 100 g */}
      {/* Rooibos: €6, 0 in stock. Features: No caffeine, 200 g */}
    </main>
  );
}
== file src/Product.jsx
export default function Product() {
  return null;
}
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px 16px; margin-bottom: 12px; max-width: 320px; }
s { color: #6b7280; margin-right: 8px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Product.jsx
function Stock({ count }) {
  if (count === 0) return <p>Sold out</p>;
  return <p>{count <= 3 ? `Only ${count} left` : 'In stock'}</p>;
}

export default function Product({ name, price, was, stock, children }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>
        {was && <s>€{was}</s>}
        <strong>€{price}</strong>
      </p>
      <Stock count={stock} />
      <ul>{children}</ul>
      <button disabled={stock === 0}>Add to basket</button>
    </article>
  );
}
== solve src/App.jsx
import Product from './Product.jsx';

export default function App() {
  return (
    <main>
      <h1>Kettle & Leaf</h1>
      <Product name="Assam" price={7} was={9} stock={12}>
        <li>Loose leaf</li>
        <li>250 g</li>
      </Product>
      <Product name="Sencha" price={11} stock={2}>
        <li>Japanese green</li>
        <li>100 g</li>
      </Product>
      <Product name="Rooibos" price={6} stock={0}>
        <li>No caffeine</li>
        <li>200 g</li>
      </Product>
    </main>
  );
}
== wrong src/Product.jsx | using && with the stock number, so a 0 shows up and Sold out is missing
export default function Product({ name, price, was, stock, children }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>
        {was && <s>€{was}</s>}
        <strong>€{price}</strong>
      </p>
      {stock && <p>{stock <= 3 ? `Only ${stock} left` : 'In stock'}</p>}
      <ul>{children}</ul>
      <button disabled={stock === 0}>Add to basket</button>
    </article>
  );
}
== wrong src/Product.jsx | forgetting that a sold out product can't be added
export default function Product({ name, price, was, stock, children }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>
        {was && <s>€{was}</s>}
        <strong>€{price}</strong>
      </p>
      <p>{stock === 0 ? 'Sold out' : stock <= 3 ? `Only ${stock} left` : 'In stock'}</p>
      <ul>{children}</ul>
      <button>Add to basket</button>
    </article>
  );
}
== tests
const card = (name) => screen.getByRole('heading', { level: 2, name }).parentElement;

test('three products, each under its own heading', () => {
  const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent.trim());
  expect(titles).toEqual(['Assam', 'Sencha', 'Rooibos']);
});
test('prices are right, and only Assam has an old price struck through', () => {
  expect(card('Assam')).toHaveTextContent('€7');
  expect(card('Assam').querySelector('s')).toHaveTextContent('€9');
  expect(card('Sencha')).toHaveTextContent('€11');
  expect($$('s')).toHaveLength(1);
});
test('each stock line fits its number', () => {
  expect(card('Assam')).toHaveTextContent('In stock');
  expect(card('Sencha')).toHaveTextContent('Only 2 left');
  expect(card('Rooibos')).toHaveTextContent('Sold out');
  expect(card('Rooibos')).not.toHaveTextContent('In stock');
});
test('only the sold out product has its button disabled', () => {
  const button = (name) => within(card(name)).getByRole('button', { name: 'Add to basket' });
  expect(button('Rooibos')).toBeDisabled();
  expect(button('Assam')).toBeEnabled();
  expect(button('Sencha')).toBeEnabled();
});
test('each product lists its own two features', () => {
  expect(within(card('Sencha')).getAllByRole('listitem').map((x) => x.textContent.trim())).toEqual(['Japanese green', '100 g']);
});
== hint
List what differs between the three: name, price, old price, stock and features. Those are the props. Features can be `children`, written as `<li>` tags.
== hint
For three stock messages, a small `Stock` component with an early `return` reads better than nested ternaries.
== hint
`disabled={stock === 0}` sets the button. `{was && <s>€{was}</s>}` is safe here because a missing `was` is `undefined`, which draws nothing.
== why
One `Product` covers all three because everything that differs comes in from outside. `stock` needs care: it's a number that can be 0, so `&&` would print that 0, the same trap as in the inbox.
@end


@ask
? Can a component change its own props?
No. Props belong to whoever passed them, so treat them as read-only. When a component needs something it can change, that's state, which comes next.
? When should something become its own component?
When you're repeating it, when it has a name a colleague would use ("the price box"), or when the file has become hard to read. Before that, one component is fine.
? Do I need `import React from 'react'` in every file?
Not with current build tools. They add what JSX needs on their own. You'll still see the line in older code.
@end

@card Why must a component's name start with a capital letter? :: Lowercase tags are read as HTML element names. A capital makes JSX put your function itself in the element, so React can call it.
@card What draws nothing in JSX? :: <code>true</code>, <code>false</code>, <code>null</code> and <code>undefined</code>. The number <code>0</code> is drawn.
@card When is a prop's default value used? :: Only when the prop is <code>undefined</code>, which includes not passing it. <code>null</code> is kept.
@card What is <code>children</code>? :: The prop that holds whatever you put between a component's opening and closing tags.
