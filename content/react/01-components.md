---
title: Components
goal: Build a screen from small components that take props and children.
min: 14
---
A React screen is made of **components**. A component is a JavaScript function that returns a description of what should be on screen. You use it like a tag you invented.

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

The values you write on the tag, such as `name` and `price`, arrive in the function as one object called **props**. `{ name, price }` in the brackets unpacks it.

## JSX is JavaScript

The HTML-looking part is **JSX**. Before the browser runs it, each tag becomes a function call that returns a plain object.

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

Because each tag is a value, a few rules follow. A function returns one value, so JSX needs one outer tag. Use an empty `<>` and `</>`, a **fragment**, when you don't want an extra `div`. Every tag closes, including `<img />`. Attribute names are JavaScript names, so it's `className` and `htmlFor`. Curly braces drop a JavaScript value into the markup.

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

Components are functions, so you choose with ordinary JavaScript: an early `return`, a ternary, or `condition && <Thing />`. That last one has a trap.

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

@quiz A `ProductPage` is 300 lines long. Which split helps most?
- Cut it into three files of 100 lines each, in the order the lines appear | The files get shorter, but each still mixes unrelated jobs and needs the others' variables.
+ Pull out `Gallery`, `PriceBox` and `Reviews`, each with the data it needs as props | Right. Each has one job and a name that says it, and you can change one without reading the rest.
- Turn every `div` and `p` into its own component | Now you jump between dozens of files to read one screen.

@end

@ask
? Can a component change its own props?
No. Props belong to whoever passed them. Treat them as read-only. When a component needs something it can change, that's state, which comes next.
? Can I define a component inside another component?
It runs, but don't. The inner function is a new one on every drawing, so React treats it as a different component and throws away what it held, including what someone typed. Define components at the top level of a file.
? When should something become its own component?
When you're repeating it, when it has a name a colleague would use ("the price box"), or when the file has become hard to read. Before that, one component is fine.
@end

@card Why must a component's name start with a capital letter? :: Lowercase tags are read as HTML elements. A capital tells React to call your function.
@card What is `children`? :: The prop that holds whatever you put between a component's opening and closing tags.
@card Why can `{count && <p />}` show a `0`? :: `0 && x` is `0`, and React draws numbers. Write `count > 0 && ...`.
