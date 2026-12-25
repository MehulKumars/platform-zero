---
title: Inside React
goal: Build a small version of React, and use it to explain keys, re-renders and the rules of hooks.
min: 16
needs: react/own-hooks, react/lists
---
`<li id="a">Tea</li>` looks like HTML inside your JavaScript. The build step turns it into a function call. The classic form of that call is `createElement`, often shortened to `h`. Today's build tools call a function named `jsx`, which does the same job.

@predict js What does this print?
function h(type, props, ...children) {
  return { type, props, children };
}
const tree = h('li', { id: 'a' }, 'Tea ', 2);
console.log(typeof tree, tree.type, tree.children.length);
== options
object li 2
string li 1
object li 1
== output
object li 2
== why
An element is a small plain object that describes what should be on screen. Making one changes nothing on the page. Ours keeps `children` beside the props, and React puts them inside `props`.
@end

@code js Build the description
Improve `h`. Children can arrive inside arrays, as they do from `map`. Drop `null`, `undefined`, `true` and `false`, and turn text and numbers into `{ type: '#text', text }`.
== starter
function h(type, props, ...children) {
  return { type, props: props ?? {}, children };
}
== solution
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}
== tests
check("text becomes a node", h("p", null, "Hi").children, [{ type: "#text", text: "Hi" }]);
check("arrays are flattened", h("ul", null, [h("li", null), h("li", null)]).children.length, 2);
check("false, true and null are dropped", h("p", null, false, null, true, undefined).children, []);
check("zero is kept", h("p", null, 0).children, [{ type: "#text", text: "0" }]);
== hint
`children.flat()` opens up one level of arrays. Then filter, then map.
== hint
Filter by comparing with `null`, `undefined`, `true` and `false`. A truthiness test would also remove `0`.
== wrong
function h(type, props, ...children) {
  return { type, props: props ?? {}, children: children.flat().filter(Boolean).map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })) };
}
== why
This is why `{count && <Badge />}` shows a stray `0`: zero is a value to draw, and `false` isn't.
@end

@web html Put it on the page
Write `render(node, parent)`. A string `type` becomes a DOM element, `#text` becomes text, and a function `type` is a component, so call it with its props and render what it returns. Props starting with `on` are event listeners. Others, such as `className`, are element properties.
== file app.js
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

function render(node, parent) {
  // your code
}

function Price({ amount }) {
  return h('p', { className: 'price' }, 'Total: ', amount);
}

render(
  h('main', null,
    h('h1', null, 'Corner café'),
    h(Price, { amount: 0 }),
    h('button', { onClick: () => console.log('ordered') }, 'Order')
  ),
  document.getElementById('root')
);
== lock index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Tiny React</title></head>
  <body>
    <div id="root"></div>
    <script src="app.js"></script>
  </body>
</html>
== solve app.js
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

function render(node, parent) {
  if (typeof node.type === 'function') {
    return render(node.type({ ...node.props, children: node.children }), parent);
  }
  if (node.type === '#text') return parent.append(node.text);

  const element = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) {
    if (name.startsWith('on')) element.addEventListener(name.slice(2).toLowerCase(), value);
    else element[name] = value;
  }
  for (const child of node.children) render(child, element);
  parent.append(element);
}

function Price({ amount }) {
  return h('p', { className: 'price' }, 'Total: ', amount);
}

render(
  h('main', null,
    h('h1', null, 'Corner café'),
    h(Price, { amount: 0 }),
    h('button', { onClick: () => console.log('ordered') }, 'Order')
  ),
  document.getElementById('root')
);
== wrong app.js | setting a click handler as if it were text in an attribute
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

function render(node, parent) {
  if (typeof node.type === 'function') {
    return render(node.type({ ...node.props, children: node.children }), parent);
  }
  if (node.type === '#text') return parent.append(node.text);

  const element = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) {
    element.setAttribute(name, value);
  }
  for (const child of node.children) render(child, element);
  parent.append(element);
}

function Price({ amount }) {
  return h('p', { className: 'price' }, 'Total: ', amount);
}

render(
  h('main', null,
    h('h1', null, 'Corner café'),
    h(Price, { amount: 0 }),
    h('button', { onClick: () => console.log('ordered') }, 'Order')
  ),
  document.getElementById('root')
);
== tests
test('the heading and the component are drawn', () => {
  expect(screen.getByRole('heading', { name: 'Corner café' })).toBeVisible();
  expect($('p.price')).toHaveTextContent('Total: 0');
});
test('the button responds', async () => {
  await user.click(screen.getByRole('button', { name: 'Order' }));
  expect(logs()).toContain('ordered');
});
== hint
Handle the three kinds in order: function, `#text`, then a real element. `render` calls itself for children.
== hint
`element.addEventListener(name.slice(2).toLowerCase(), value)` for `onClick`, and `element[name] = value` for the rest.
== why
Under fifty lines, and JSX-shaped trees now appear on screen. A component is a function that returns more description.
@end

## Updating is the hard part

The shortest way to write an update is to throw the page away and render it again. Try it.

@demo html Redraw everything
Type your name, one letter after another.
== file app.js
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

let name = '';

function App() {
  return h('main', null,
    h('label', null, 'Name ', h('input', { value: name, oninput: (e) => { name = e.target.value; draw(); } })),
    h('p', null, 'Hello ', name)
  );
}

function render(node, parent) {
  if (node.type === '#text') return parent.append(node.text);
  const element = document.createElement(node.type);
  Object.assign(element, node.props);
  for (const child of node.children) render(child, element);
  parent.append(element);
}

function draw() {
  const root = document.getElementById('root');
  root.replaceChildren();
  render(App(), root);
}

draw();
== lock index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Tiny React</title></head>
  <body>
    <div id="root"></div>
    <script src="app.js"></script>
  </body>
</html>
== tests
test('the box loses focus after one letter', async () => {
  await user.type(screen.getByRole('textbox'), 'ab');
  expect(screen.getByRole('textbox')).toHaveValue('a');
  expect(document.activeElement).toBe(document.body);
});
== why
The second letter has nowhere to go. The input you were typing into was removed and a new one took its place, along with any focus, selection and scroll position.
@end

So React compares the new description with the old one, and changes only what differs. The comparison is called **reconciliation**.

@code js Compare two trees
Write `diff(before, after, path)` returning a list of changes. A missing `before` gives `add path`, a missing `after` gives `remove path`, a different type gives `replace path`, and different text gives `text path`. Otherwise compare children by position, with paths like `root.0`.
== starter
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

function diff(before, after, path = 'root') {
  return [`replace ${path}`];
}
== solution
function h(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children
      .flat()
      .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
      .map((c) => (typeof c === 'object' ? c : { type: '#text', text: String(c) })),
  };
}

function diff(before, after, path = 'root') {
  if (!before) return [`add ${path}`];
  if (!after) return [`remove ${path}`];
  if (before.type !== after.type) return [`replace ${path}`];
  if (before.type === '#text') return before.text === after.text ? [] : [`text ${path}`];

  const changes = [];
  const length = Math.max(before.children.length, after.children.length);
  for (let i = 0; i < length; i++) {
    changes.push(...diff(before.children[i], after.children[i], `${path}.${i}`));
  }
  return changes;
}
== tests
const list = (...names) => h("ul", null, names.map((n) => h("li", null, n)));
check("same trees, no changes", diff(list("Ana"), list("Ana")), []);
check("changed text", diff(list("Ana"), list("Ben")), ["text root.0.0"]);
check("added and removed", [diff(list("Ana"), list("Ana", "Ben")), diff(list("Ana", "Ben"), list("Ana"))], [["add root.1"], ["remove root.1"]]);
check("a new type replaces the lot", diff(h("p", null, "x"), h("div", null, "x")), ["replace root"]);
check("adding at the front", diff(list("Ana", "Ben"), list("Cy", "Ana", "Ben")), ["text root.0.0", "text root.1.0", "add root.2"]);
== hint
Deal with the four simple cases first and return early. What's left is two elements of the same type.
== hint
Loop up to the longer of the two child lists and call `diff` on each pair.
== why
Read the last check again. One new name at the front, and every row "changed", because rows were matched by position.
@end

@quiz Your `diff` rewrote every row after an insert at the front. What does a `key` give React?
- A faster way to compare the text in two rows | Comparing text is already cheap. The problem is which rows get compared.
+ A way to match old and new children by identity rather than position | Right. Ana's row is recognised wherever it moved, along with its state.
- A promise that a row never has to render again | A keyed row can still change and render.

@end

## State is a list and a counter

Your components are functions that run again each time. Where can a value survive? Outside them, in an array, with a counter that says which `useState` call is asking.

@code js Write useState
Make two pieces of state work. `mount(component)` runs the component and returns a function that gives its latest result. Each `useState` call takes the next slot, and a setter updates its own slot and renders again. A setter also accepts a function of the old value.
== starter
let slot;
let rerender;

function useState(initial) {
  if (slot === undefined) slot = initial;
  const set = (next) => {
    slot = next;
    rerender();
  };
  return [slot, set];
}

function mount(component) {
  let result;
  rerender = () => {
    result = component();
  };
  rerender();
  return () => result;
}
== solution
let slots = [];
let cursor = 0;
let rerender;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  const set = (next) => {
    slots[i] = typeof next === 'function' ? next(slots[i]) : next;
    rerender();
  };
  return [slots[i], set];
}

function mount(component) {
  let result;
  slots = [];
  rerender = () => {
    cursor = 0;
    result = component();
  };
  rerender();
  return () => result;
}
== tests
const app = mount(() => {
  const [name, setName] = useState("Ana");
  const [cups, setCups] = useState(0);
  return { text: `${name}: ${cups}`, add: () => setCups((c) => c + 1), rename: setName };
});
check("first render", app().text, "Ana: 0");
app().add();
app().add();
check("the count goes up on its own", app().text, "Ana: 2");
app().rename("Ben");
check("the name changes on its own", app().text, "Ben: 2");
== hint
Keep `slots = []` and `cursor = 0`. In `useState`, take `const i = cursor++` so the setter remembers its own index.
== hint
`rerender` must set `cursor = 0` before calling the component, or every render uses new slots.
== wrong
let slots = [];
let cursor = 0;
let rerender;
function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  return [slots[i], (next) => { slots[i] = next; rerender(); }];
}
function mount(component) {
  let result;
  rerender = () => { cursor = 0; result = component(); };
  rerender();
  return () => result;
}
== why
Slot numbers come from call order. Put a `useState` inside an `if` and every later call shifts to the wrong slot, which is the whole reason for the rules of hooks.
@end

@ask
? Is real React built like this?
The ideas are the same, the engineering isn't. React keeps state per component instance in a tree of **fibers**, can pause and resume work, and batches updates.
? Is this the "virtual DOM"?
Yes, that's the usual name for the description tree. It isn't faster than careful DOM code. It lets you write what you want and leave the steps to the library.
? How do Vue, Svelte and Angular differ?
Vue, Svelte and Angular's signals track which values are read, so they know what a change affects and redo less work. React re-runs the component and what's under it, then compares.
@end

@card What is a React element? :: A plain object describing what should be on screen: a type, props and children.
@card How does React match old and new children? :: By type and position, or by key when there is one.
@card How does `useState` know which value you mean? :: By the order of the calls during a render.
