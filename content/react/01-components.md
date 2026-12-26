---
title: Components
goal: Build a screen from components that take props and children.
min: 20
v: 2
needs: js/modules, js/destructuring, dom/todo-checkpoint
---
A café's screen shows its dishes: a name and a price on each row, all with the same layout. When the design changes, you want to change it in one place.

**React** is a tool for building pages like this. It's a JavaScript **library**, code other people wrote that you import. You write the row once, as a function, and use it like a tag you invented.

@demo react A menu board made from one function
Change a price, or add a fourth dish.
== file src/App.jsx
import './style.css';

function Dish({ name, price }) {
  return (
    <li>
      <span>{name}</span> <strong>€{price}</strong>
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
== file src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background-color: #f1f7f7; }
h1 { margin-top: 0; }
ul { padding: 0; margin: 0; max-width: 20rem; }
li { display: flex; justify-content: space-between; padding: 12px 16px; margin-bottom: 8px; background-color: white; border: 1px solid #cfe1e3; border-radius: 10px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('one function draws three dishes, each with its own values', () => {
  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(3);
  expect(items[0]).toHaveTextContent('Leek soup €6');
  expect(items[2]).toHaveTextContent('Plum cake €5');
});
== why
Three rows, one `Dish`. The line `import './style.css'` hands the stylesheet to the page.
@end

In your to-do app, `render()` built every element with `createElement` and `append`. With React you only write **what the screen should look like** for the data you have. React does the building.

@pic The same idea as your render()
<svg viewBox="0 0 460 220">
  <text class="soft start" x="10" y="22">your to-do app</text>
  <rect class="box" x="10" y="36" width="80" height="44" rx="8"/>
  <text x="50" y="64">data</text>
  <path d="M90 58h34"/>
  <path class="solid" d="M136 58l-12-7v14z"/>
  <rect class="main" x="136" y="36" width="180" height="44" rx="8"/>
  <text x="226" y="64">render() builds</text>
  <path d="M316 58h58"/>
  <path class="solid" d="M386 58l-12-7v14z"/>
  <rect class="box" x="386" y="36" width="64" height="44" rx="8"/>
  <text x="418" y="64">page</text>
  <text class="soft start" x="10" y="130">with React</text>
  <rect class="box" x="10" y="144" width="80" height="44" rx="8"/>
  <text x="50" y="172">data</text>
  <path d="M90 166h24"/>
  <path class="solid" d="M126 166l-12-7v14z"/>
  <rect class="main" x="126" y="144" width="140" height="44" rx="8"/>
  <text x="196" y="172">you describe</text>
  <path d="M266 166h16"/>
  <path class="solid" d="M294 166l-12-7v14z"/>
  <rect class="mark" x="294" y="144" width="66" height="44" rx="8"/>
  <text x="327" y="172">React</text>
  <path d="M360 166h14"/>
  <path class="solid" d="M386 166l-12-7v14z"/>
  <rect class="box" x="386" y="144" width="64" height="44" rx="8"/>
  <text x="418" y="172">page</text>
  <text class="soft" x="327" y="212">builds</text>
</svg>
== alt
In the to-do app, your render function builds the page from data. With React, you describe the screen and React builds it.
@end

@word ~component, components :: A function that returns a description of part of the screen, used like a tag, such as `<Dish />`.

## Where the app starts

The page itself is nearly empty. Its body holds one element, `<div id="root"></div>`, and a file called `main.jsx` fills it. A `.jsx` file is a JavaScript file that may also contain tags.

### Every line of main.jsx

@anatomy jsx main.jsx, taken apart
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
createRoot(document.getElementById('root')).render(<App />);
== part 'react-dom/client' :: The library | The half of React that works with a page in a browser.
== part App :: Your component | The `export default` of `App.jsx`, imported.
== part getElementById('root') :: The empty box | Finds the element with `id="root"`.
== part createRoot #2 :: Hand it over | React now looks after what's inside that element.
== part render(<App />) :: Show this | Draw `App` in there.
@end

`document.getElementById('root')` does what `querySelector('#root')` does. In the exercises `main.jsx` is locked, because it rarely changes. Your work goes into `App.jsx` and the files beside it.

@order text The browser has loaded the page. What happens next?
== lines
`main.jsx` finds the empty `div` with the id `root`.
`createRoot` gives that element to React.
`render` tells React to show `<App />`.
React calls the function `App`.
React makes real elements inside the `div`.
== why
You never call `App` yourself. You put `<App />` in `render`, and React calls the function when it's ready to draw.
@end

## Tags that are JavaScript values

The tags in a `.jsx` file are called **JSX**. Browsers don't understand it, so a build tool rewrites each tag into a function call before the code runs. The call returns a plain object.

@word JSX :: Tags written inside JavaScript, such as `<li>Soup</li>`, which become objects when the code runs.
@word ~element, elements :: In React, the object a JSX tag makes: a note saying which tag or component is wanted, and with what.

Making an object draws nothing. React reads the objects later.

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

### Five habits that differ from HTML

| In JSX | Because |
|---|---|
| A component returns **one** outer tag. Wrap siblings in `<>` and `</>`, a **fragment**, which adds nothing to the page. | A function returns one value. |
| Every tag closes: `<img />`, `<br />`, `<input />`. | An unclosed tag can't become an object. |
| `className`, `htmlFor`, `tabIndex`. The `aria-*` and `data-*` names keep their hyphens. | Most attributes are written as JavaScript names. |
| `style={{ color: 'teal' }}` | `style` takes an object. |
| `{/* a comment */}` | Comments go in braces. |

## Braces hold JavaScript

Curly braces put a JavaScript value into the markup. You've seen `{name}` and `{price}`. What appears depends on the kind of value.

| Value between the tags | What you see |
|---|---|
| a string or number, including `0` | the text |
| an element, or an array of them | each one |
| `true`, `false`, `null`, `undefined` | nothing |
| a plain object, `{ name: 'Ada' }` | React stops with an error |
| a function, `{format}` | nothing, and a warning. You probably meant `{format()}` |

An **expression** is a piece of code that gives back a value, such as `price * 2`. Braces take expressions. An `if` or a `const` line does something but gives nothing back, so it can't go there.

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

### Showing something only sometimes

Choose with ordinary JavaScript: a ternary inside braces, `condition && <Thing />`, or an early `return`. The `&&` form has a trap.

@anatomy jsx Two ways to choose
{open ? <p>Open</p> : <p>Closed</p>}
{soldOut && <p>Sold out</p>}
== part open ? :: Either | A ternary always draws one of the two.
== part soldOut && :: Or nothing | Draws the paragraph only when the left side counts as true. Otherwise it gives back the left side.
@end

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

## Props: what a component is told

The values on a tag, such as `name="Flatbread"` and `price={9}`, arrive in the function as one object called **props**. `{ name, price }` in the brackets destructures it. Text can go in quotes. Anything else goes in braces.

@word props, prop :: The values written on a component's tag, such as `price={9}`, handed to the function as one object.

@pic One function, told different things
<svg viewBox="0 0 460 190">
  <rect class="main" x="155" y="10" width="150" height="40" rx="8"/>
  <text class="code" x="230" y="36">App</text>
  <path d="M230 50v24M80 74h300M80 74v24M230 74v24M380 74v24"/>
  <rect class="box" x="10" y="98" width="140" height="80" rx="10"/>
  <text class="code" x="80" y="122">Dish</text>
  <text x="80" y="146">Leek soup</text>
  <text x="80" y="168">6</text>
  <rect class="box" x="160" y="98" width="140" height="80" rx="10"/>
  <text class="code" x="230" y="122">Dish</text>
  <text x="230" y="146">Flatbread</text>
  <text x="230" y="168">9</text>
  <rect class="box" x="310" y="98" width="140" height="80" rx="10"/>
  <text class="code" x="380" y="122">Dish</text>
  <text x="380" y="146">Plum cake</text>
  <text x="380" y="168">5</text>
</svg>
== alt
App uses Dish three times and passes each one its own name and price, downwards.
@end

Props go one way, from the component that writes the tag to the one it names. A component reads its props and never changes them.

### Defaults, and passing the rest on

@anatomy jsx A field that accepts anything an input does
function Field({ label, type = 'text', ...rest }) {
  return <label>{label} <input type={type} {...rest} /></label>;
}
== part type = 'text' :: Default | Used only when `type` is `undefined`, such as when it isn't passed. `null` is kept.
== part ...rest :: The others | An object with every prop not named before it.
== part {...rest} :: Spread | Each field of `rest` becomes a prop of the input.
@end

In a real app each component usually has its own file: `export default function Dish` in `Dish.jsx`, and `import Dish from './Dish.jsx'` where it's used.

### Children

Whatever you put between a component's opening and closing tags arrives as the `children` prop. One component can supply the frame and another the contents. Building bigger parts this way is called **composition**.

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

## Build a screen from a picture

Look at a screen and draw a box round each part that repeats or has one job. Name each box. Those are your components, and what a box needs to be told is its props.

@pic A product page as boxes
<svg viewBox="0 0 440 250">
  <rect class="dash" x="10" y="10" width="420" height="230" rx="12"/>
  <text class="code start" x="26" y="36">App</text>
  <rect class="main" x="26" y="50" width="190" height="174" rx="10"/>
  <text class="code start" x="40" y="74">Product</text>
  <text x="121" y="108">Assam</text>
  <text x="121" y="134">€7</text>
  <rect class="box" x="40" y="148" width="162" height="34" rx="6"/>
  <text class="code" x="121" y="170">Stock</text>
  <text x="121" y="210">Add to basket</text>
  <rect class="main" x="224" y="50" width="190" height="174" rx="10"/>
  <text class="code start" x="238" y="74">Product</text>
  <text x="319" y="108">Sencha</text>
  <text x="319" y="134">€11</text>
  <rect class="box" x="238" y="148" width="162" height="34" rx="6"/>
  <text class="code" x="319" y="170">Stock</text>
  <text x="319" y="210">Add to basket</text>
</svg>
== alt
App holds two Product boxes. Each Product has a name, a price, a Stock box and a button.
@end

### Define each component at the top of its file

A component written inside another component is a new function every time the outer one runs. React takes it for a different component and throws the old one away, along with anything it remembered.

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
`Row` is defined inside `Orders`, so every call of `Orders` creates a new function. React compares components by identity, sees a different one each time and throws the old row away. You'll see this wipe typed text in two lessons' time. Move `Row` to the top level of the file and pass it what it needs as props.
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
No. Props belong to whoever passed them. When a component needs something it can change, that's state, the next lesson.
? When should something become its own component?
When you're repeating it, when a colleague would give it a name ("the price box"), or when the file has become hard to read. Before that, one component is fine. In an interview, give those reasons and say that splitting early costs jumping between files.
? Do I need `import React from 'react'` in every file?
Not with current build tools. They add what JSX needs. You'll still see the line in older code.
@end

@card Why must a component's name start with a capital letter? :: A lowercase tag is read as an HTML element name. With a capital, JSX puts your function in the element so React can call it.
@card What draws nothing in JSX? :: <code>true</code>, <code>false</code>, <code>null</code> and <code>undefined</code>. The number <code>0</code> is drawn.
@card What is <code>children</code>? :: The prop that holds whatever you put between a component's opening and closing tags.
