---
title: Inside React
goal: Build a small React, and use it to explain keys, renders and the rules of hooks.
min: 30
needs: react/rendering, react/own-hooks, react/lists
---
You've used state, keys and effects, and been asked to trust some odd rules about them. Why can't a hook go in an `if`? Why does an index as a key move your text into the wrong row? You can answer both by building the thing that makes the rules, one small piece at a time.

`<li id="a">Tea</li>` looks like HTML inside your JavaScript. The build step turns it into a function call. The classic form is `createElement(type, props, ...children)`, often shortened to `h`, and today's build tools call a similar function named `jsx`. The call returns a plain object called an **element**, a description of what should be on screen. Making one changes nothing on the page.

## Describe, then draw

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

Now something has to turn the description into real DOM nodes. A component is a function inside the tree, so to draw it you call it and draw what comes back.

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

The shortest way to write an update is to throw the page away and draw it again. Try it.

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

So React compares the new description with the old one and changes only what differs. This comparison is called **reconciliation**.

@rule How two trees are compared
1. A different `type` in the same place: remove the old node and everything inside it, and build the new one. Nothing inside is compared.
2. The same `type`: keep the DOM node, and change only the props that differ. Then compare the children.
3. A child **with a key** is paired with the old child that had that key, wherever it was, as long as the type matches.
4. A child **without a key** is paired with the old child in the same position, as long as that one has the same type and no key.
5. Old children that nothing was paired with are removed. New children with no partner are created.
@end

@why Why React guesses instead of finding the smallest change
Finding the fewest edits that turn any tree into any other is possible, but the time it takes grows very fast with the number of elements, far too slowly for something that runs on every key press. So React assumes two things that are nearly always true of screens: a different type means a different thing, and a key names the same thing from one render to the next. One pass over the tree is then enough. The price is rule 1: wrap a form in one extra `div` and React rebuilds the whole form.
@end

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
Put one new name at the front of a list and this reports every row as changed, because rows are matched by position.
@end

Rules 3 and 4 decide which pairs get compared. Write them.

@code js Pair up the children
`before` and `after` are lists of children, each `{ type, props }`. Return `from`: for each new child, the index in `before` that it takes over, or `null` if it's new. Also return `removed`: the old indexes that nothing took over.
== starter
function match(before, after) {
  const from = after.map((child, i) => (before[i] ? i : null));
  const removed = before.map((_, i) => i).filter((i) => i >= after.length);
  return { from, removed };
}
== solution
function match(before, after) {
  const keyed = new Map();
  before.forEach((child, i) => {
    if (child.props.key !== undefined) keyed.set(child.props.key, i);
  });

  const from = after.map((child, i) => {
    const key = child.props.key;
    const j = key !== undefined ? keyed.get(key) : i;
    const old = before[j];
    return old && old.type === child.type && old.props.key === key ? j : null;
  });

  const used = new Set(from);
  const removed = before.map((_, i) => i).filter((i) => !used.has(i));
  return { from, removed };
}
== tests
const li = (key) => ({ type: 'li', props: key === undefined ? {} : { key } });
const p = (key) => ({ type: 'p', props: key === undefined ? {} : { key } });
check("a keyed child inserted at the front", match([li('a'), li('b')], [li('c'), li('a'), li('b')]), { from: [null, 0, 1], removed: [] });
check("two keyed children swapped", match([li('a'), li('b')], [li('b'), li('a')]), { from: [1, 0], removed: [] });
check("a keyed child removed", match([li('a'), li('b')], [li('b')]), { from: [1], removed: [0] });
check("without keys, position decides", match([li(), li()], [li(), li(), li()]), { from: [0, 1, null], removed: [] });
check("same key, different type", match([li('a')], [p('a')]), { from: [null], removed: [0] });
check("a child with no key can't take a keyed one", match([li('a')], [li()]), { from: [null], removed: [0] });
== hint
First build a `Map` from each old key to its index.
== hint
For each new child pick one candidate index: from the map if it has a key, otherwise its own position. Then accept the candidate only if type and key are both equal.
== hint
`removed` is every old index that doesn't appear in `from`. A `Set` of `from` makes that one filter.
== wrong
function match(before, after) {
  const from = after.map((child, i) => {
    const j = child.props.key !== undefined ? before.findIndex((b) => b.props.key === child.props.key) : i;
    return before[j] ? j : null;
  });
  return { from, removed: before.map((_, i) => i).filter((i) => !from.includes(i)) };
}
== why
This is where an index used as a key goes wrong. With `key={i}`, a row inserted at the front gets key 0 and is paired with the old first row, taking over its DOM node and everything typed into it.
@end

## State is a list and a counter

Your components run again on every render, and their local variables start fresh each time. A value that survives has to live outside them: in an array, with a counter that says which `useState` call is asking.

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
Slot numbers come from call order. Put a `useState` inside an `if`, and when the condition changes, every later call gets the wrong slot, which is the whole reason for the rules of hooks.
@end

Your setter renders at once, so three calls in one click draw three times, twice for nothing. React waits for your handler to finish. To copy that, a setter only **notes down** the update and asks for one render later.

`queueMicrotask(fn)` runs `fn` as soon as the code now running has finished, in the same queue that promise callbacks use. That's "later, but before the browser handles another event or redraws the page".

@code js Batch the updates
Make each setter add to its slot's `queue` and schedule **one** render with `queueMicrotask`, however many setters were called. Apply the queued updates, in order, when `useState` is next called for that slot.
== starter
let slots = [];
let cursor = 0;
let component;
let result;
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  const set = (next) => {
    slot.value = typeof next === 'function' ? next(slot.value) : next;
    render();
  };
  return [slot.value, set];
}

function render() {
  cursor = 0;
  result = component();
}

function mount(fn) {
  slots = [];
  queued = false;
  component = fn;
  render();
  return () => result;
}
== solution
let slots = [];
let cursor = 0;
let component;
let result;
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) {
    slot.value = typeof next === 'function' ? next(slot.value) : next;
  }
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    schedule();
  };
  return [slot.value, set];
}

function schedule() {
  if (queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    render();
  });
}

function render() {
  cursor = 0;
  result = component();
}

function mount(fn) {
  slots = [];
  queued = false;
  component = fn;
  render();
  return () => result;
}
== tests
let renders = 0;
const app = mount(() => {
  renders++;
  const [n, setN] = useState(0);
  const [label, setLabel] = useState('a');
  return { n, label, setN, setLabel };
});
app().setN((n) => n + 1);
app().setN((n) => n + 1);
app().setLabel('b');
check("nothing is drawn while the handler runs", [app().n, renders], [0, 1]);
await Promise.resolve();
check("three updates, one render", renders, 2);
check("updater functions build on each other", [app().n, app().label], [2, 'b']);
app().setN(5);
app().setN((n) => n + 1);
app().setN(42);
await Promise.resolve();
check("a plain value replaces what was queued", [app().n, renders], [42, 3]);
== hint
The setter becomes two lines: `slot.queue.push(next)` and `schedule()`.
== hint
`schedule` returns at once if `queued` is already true. Otherwise it sets it, and inside the microtask sets it back and calls `render`.
== hint
In `useState`, loop over `slot.queue` before returning, applying functions to the value and replacing it with anything else. Then empty the queue.
== wrong
let slots = [];
let cursor = 0;
let component;
let result;
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) {
    slot.value = typeof next === 'function' ? next(slot.value) : next;
  }
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    schedule();
  };
  return [slot.value, set];
}

function schedule() {
  queueMicrotask(() => {
    queued = false;
    render();
  });
}

function render() {
  cursor = 0;
  result = component();
}

function mount(fn) {
  slots = [];
  queued = false;
  component = fn;
  render();
  return () => result;
}
== why
The queue explains a result you met in the rendering lesson: `5`, then `n => n + 1`, then `42` ends at 42, because the updates are applied one after another at the start of the next render.
@end

## Effects wait for the DOM

An effect uses a slot too. It stores the dependency list and the cleanup function. During the render it only compares and takes a note. The note is carried out **after** the screen has been updated.

@code js Write useEffect
Run an effect after the render, only the first time or when a dependency fails `Object.is`. With no list, run it after every render. Before running it again, call the cleanup it returned last time.
== starter
let slots = [];
let cursor = 0;
let component;
let pending = [];

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  const set = (next) => {
    slots[i] = next;
    render();
  };
  return [slots[i], set];
}

function useEffect(effect, deps) {
  effect();
}

function render() {
  cursor = 0;
  component();
}

function mount(fn) {
  slots = [];
  component = fn;
  render();
}
== solution
let slots = [];
let cursor = 0;
let component;
let pending = [];

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  const set = (next) => {
    slots[i] = next;
    render();
  };
  return [slots[i], set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || !deps || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) {
    pending.push(() => {
      slot.cleanup?.();
      slot.cleanup = effect();
    });
  }
}

function render() {
  cursor = 0;
  pending = [];
  component();
  for (const run of pending) run();
}

function mount(fn) {
  slots = [];
  component = fn;
  render();
}
== tests
const log = [];
let set;
mount(() => {
  const [room, setRoom] = useState('a');
  const [count, setCount] = useState(0);
  useEffect(() => {
    log.push('join ' + room);
    return () => log.push('leave ' + room);
  }, [room]);
  log.push('render');
  set = { setRoom, setCount };
});
check("the effect runs after the render", log, ['render', 'join a']);
log.length = 0;
set.setCount(1);
check("same dependencies, nothing to do", log, ['render']);
log.length = 0;
set.setRoom('b');
check("old cleanup, then the new effect", log, ['render', 'leave a', 'join b']);
log.length = 0;
let bump;
mount(() => {
  const [n, setN] = useState(0);
  useEffect(() => { log.push('every'); });
  useEffect(() => { log.push('once'); }, []);
  bump = () => setN(n + 1);
});
bump();
check("no list runs each time, an empty list once", log, ['every', 'once', 'every']);
== hint
Take a slot with `cursor++`, as `useState` does. Compare the new list with the stored one, item by item.
== hint
Don't call `effect` inside `useEffect`. Push a function onto `pending`, and have `render` run them after `component()` returns.
== hint
Keep what `effect()` returns in the slot, and carry it over to the new slot when nothing changed.
== wrong
let slots = [];
let cursor = 0;
let component;
let pending = [];

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  const set = (next) => {
    slots[i] = next;
    render();
  };
  return [slots[i], set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || !deps || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) {
    pending.push(() => {
      slot.cleanup = effect();
    });
  }
}

function render() {
  cursor = 0;
  pending = [];
  component();
  for (const run of pending) run();
}

function mount(fn) {
  slots = [];
  component = fn;
  render();
}
== wrong
let slots = [];
let cursor = 0;
let component;
let pending = [];

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = initial;
  const set = (next) => {
    slots[i] = next;
    render();
  };
  return [slots[i], set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || !deps || deps !== old.deps;
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) {
    pending.push(() => {
      slot.cleanup?.();
      slot.cleanup = effect();
    });
  }
}

function render() {
  cursor = 0;
  pending = [];
  component();
  for (const run of pending) run();
}

function mount(fn) {
  slots = [];
  component = fn;
  render();
}
== why
`[room]` is a new array on every render, so comparing the arrays themselves would always say "changed". The items are compared one at a time. And the cleanup was returned during an earlier render, so it still sees that render's `room`, which is why it leaves the old room.
@end

Now put one click through the whole machine.

@walk text One press of "Add milk"
A counter shows 1, and an effect copies the count into the page title.
== step
| row slots: count 1 | effect with deps [1]
| screen = "Milk: 1"
Before the click. The slots are what React remembers for this component, in call order.
== step
| row queue: c => c + 1
**Set.** The handler calls the setter. The update is queued and a render is scheduled. `count` in the running handler is still 1.
== step
| row slots: count 2 | effect with deps [1]
| row queue:
| ask: Has the screen changed yet? :: no, only a new description is being made | yes, the DOM updates with the state
**Render.** The component runs again. `useState` applies the queue and returns 2, and `useEffect` sees that 2 differs from 1 and takes a note.
== step
**Diff.** The new tree is compared with the old one. Every type matches, and one text differs.
== step
| screen = "Milk: 2"
**Patch.** That one text node gets its new value. No other node is touched.
== step
| row slots: count 2 | effect with deps [2]
| title = "Milk: 2"
**Effect.** With the screen up to date, the old cleanup runs if there is one, then the noted effect.
@end

@web html Assemble it, and keep the cursor where it was
Everything from the steps above is in `app.js`, plus a shopping list that uses it. `patch` still throws the page away, so typing loses focus. Rewrite `patch` to change only what differs. Reuse DOM nodes, use `match` for children, and remember that event handlers are props too.
== file app.js
// ---------- everything you built before ----------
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

// Calls every component, so only elements and text are left. Keys are carried over.
function expand(node) {
  if (typeof node.type === 'function') {
    const out = expand(node.type({ ...node.props, children: node.children }));
    return { ...out, props: { ...out.props, key: node.props.key } };
  }
  if (node.type === '#text') return node;
  return { ...node, children: node.children.map(expand) };
}

// The ?. is there because text nodes have no props.
function match(before, after) {
  const keyed = new Map();
  before.forEach((child, i) => {
    if (child.props?.key !== undefined) keyed.set(child.props?.key, i);
  });

  const from = after.map((child, i) => {
    const key = child.props?.key;
    const j = key !== undefined ? keyed.get(key) : i;
    const old = before[j];
    return old && old.type === child.type && old.props?.key === key ? j : null;
  });

  const used = new Set(from);
  const removed = before.map((_, i) => i).filter((i) => !used.has(i));
  return { from, removed };
}

function setProp(dom, name, value) {
  if (name === 'key') return;
  if (name.startsWith('on')) dom[name.toLowerCase()] = value ?? null;
  else if (dom[name] !== value) dom[name] = value ?? '';
}

function createDom(node) {
  if (node.type === '#text') return document.createTextNode(node.text);
  const dom = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) setProp(dom, name, value);
  for (const child of node.children) dom.append(createDom(child));
  return dom;
}

let slots = [];
let cursor = 0;
let pending = [];
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) slot.value = typeof next === 'function' ? next(slot.value) : next;
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; draw(); });
  };
  return [slot.value, set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
}

let tree;
let dom;

function draw() {
  cursor = 0;
  pending = [];
  const next = expand(h(App, null));
  if (!tree) {
    dom = createDom(next);
    document.getElementById('root').append(dom);
  } else {
    dom = patch(dom, tree, next);
  }
  tree = next;
  for (const run of pending) run();
}

// ---------- your part ----------
// Change the DOM node `dom`, which shows `before`, so that it shows `after`.
// Return the node that is on the page afterwards.
function patch(dom, before, after) {
  const fresh = createDom(after);
  dom.replaceWith(fresh);
  return fresh;
}

// ---------- the app ----------
let nextId = 3;

function Row({ item, onRemove }) {
  return h('li', null,
    h('label', null, h('input', { type: 'checkbox' }), item.name),
    h('button', { onClick: onRemove }, 'Remove ', item.name)
  );
}

function App() {
  const [items, setItems] = useState([{ id: 1, name: 'Milk' }, { id: 2, name: 'Bread' }]);
  const [text, setText] = useState('');

  useEffect(() => {
    document.title = items.length + ' to buy';
  }, [items.length]);

  function add() {
    if (!text.trim()) return;
    setItems([{ id: nextId++, name: text }, ...items]);
    setText('');
  }

  return h('main', null,
    h('h1', null, 'Shopping'),
    h('label', null, 'New item ', h('input', { value: text, onInput: (e) => setText(e.target.value) })),
    h('button', { onClick: add }, 'Add'),
    h('ul', null, items.map((item) =>
      h(Row, { key: item.id, item, onRemove: () => setItems(items.filter((x) => x.id !== item.id)) })
    ))
  );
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
== solve app.js
// ---------- everything you built before ----------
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

// Calls every component, so only elements and text are left. Keys are carried over.
function expand(node) {
  if (typeof node.type === 'function') {
    const out = expand(node.type({ ...node.props, children: node.children }));
    return { ...out, props: { ...out.props, key: node.props.key } };
  }
  if (node.type === '#text') return node;
  return { ...node, children: node.children.map(expand) };
}

// The ?. is there because text nodes have no props.
function match(before, after) {
  const keyed = new Map();
  before.forEach((child, i) => {
    if (child.props?.key !== undefined) keyed.set(child.props?.key, i);
  });

  const from = after.map((child, i) => {
    const key = child.props?.key;
    const j = key !== undefined ? keyed.get(key) : i;
    const old = before[j];
    return old && old.type === child.type && old.props?.key === key ? j : null;
  });

  const used = new Set(from);
  const removed = before.map((_, i) => i).filter((i) => !used.has(i));
  return { from, removed };
}

function setProp(dom, name, value) {
  if (name === 'key') return;
  if (name.startsWith('on')) dom[name.toLowerCase()] = value ?? null;
  else if (dom[name] !== value) dom[name] = value ?? '';
}

function createDom(node) {
  if (node.type === '#text') return document.createTextNode(node.text);
  const dom = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) setProp(dom, name, value);
  for (const child of node.children) dom.append(createDom(child));
  return dom;
}

let slots = [];
let cursor = 0;
let pending = [];
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) slot.value = typeof next === 'function' ? next(slot.value) : next;
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; draw(); });
  };
  return [slot.value, set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
}

let tree;
let dom;

function draw() {
  cursor = 0;
  pending = [];
  const next = expand(h(App, null));
  if (!tree) {
    dom = createDom(next);
    document.getElementById('root').append(dom);
  } else {
    dom = patch(dom, tree, next);
  }
  tree = next;
  for (const run of pending) run();
}

// ---------- your part ----------
function patch(dom, before, after) {
  if (before.type !== after.type) {
    const fresh = createDom(after);
    dom.replaceWith(fresh);
    return fresh;
  }
  if (after.type === '#text') {
    if (before.text !== after.text) dom.nodeValue = after.text;
    return dom;
  }
  for (const name of Object.keys({ ...before.props, ...after.props })) {
    setProp(dom, name, after.props[name]);
  }

  const { from, removed } = match(before.children, after.children);
  const old = [...dom.childNodes];
  for (const i of removed) old[i].remove();
  after.children.forEach((child, i) => {
    const node = from[i] === null
      ? createDom(child)
      : patch(old[from[i]], before.children[from[i]], child);
    if (dom.childNodes[i] !== node) dom.insertBefore(node, dom.childNodes[i] ?? null);
  });
  return dom;
}

// ---------- the app ----------
let nextId = 3;

function Row({ item, onRemove }) {
  return h('li', null,
    h('label', null, h('input', { type: 'checkbox' }), item.name),
    h('button', { onClick: onRemove }, 'Remove ', item.name)
  );
}

function App() {
  const [items, setItems] = useState([{ id: 1, name: 'Milk' }, { id: 2, name: 'Bread' }]);
  const [text, setText] = useState('');

  useEffect(() => {
    document.title = items.length + ' to buy';
  }, [items.length]);

  function add() {
    if (!text.trim()) return;
    setItems([{ id: nextId++, name: text }, ...items]);
    setText('');
  }

  return h('main', null,
    h('h1', null, 'Shopping'),
    h('label', null, 'New item ', h('input', { value: text, onInput: (e) => setText(e.target.value) })),
    h('button', { onClick: add }, 'Add'),
    h('ul', null, items.map((item) =>
      h(Row, { key: item.id, item, onRemove: () => setItems(items.filter((x) => x.id !== item.id)) })
    ))
  );
}

draw();
== wrong app.js | pairing children by position, so a ticked box stays put while the names slide past it
// ---------- everything you built before ----------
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

// Calls every component, so only elements and text are left. Keys are carried over.
function expand(node) {
  if (typeof node.type === 'function') {
    const out = expand(node.type({ ...node.props, children: node.children }));
    return { ...out, props: { ...out.props, key: node.props.key } };
  }
  if (node.type === '#text') return node;
  return { ...node, children: node.children.map(expand) };
}

// The ?. is there because text nodes have no props.
function match(before, after) {
  const keyed = new Map();
  before.forEach((child, i) => {
    if (child.props?.key !== undefined) keyed.set(child.props?.key, i);
  });

  const from = after.map((child, i) => {
    const key = child.props?.key;
    const j = key !== undefined ? keyed.get(key) : i;
    const old = before[j];
    return old && old.type === child.type && old.props?.key === key ? j : null;
  });

  const used = new Set(from);
  const removed = before.map((_, i) => i).filter((i) => !used.has(i));
  return { from, removed };
}

function setProp(dom, name, value) {
  if (name === 'key') return;
  if (name.startsWith('on')) dom[name.toLowerCase()] = value ?? null;
  else if (dom[name] !== value) dom[name] = value ?? '';
}

function createDom(node) {
  if (node.type === '#text') return document.createTextNode(node.text);
  const dom = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) setProp(dom, name, value);
  for (const child of node.children) dom.append(createDom(child));
  return dom;
}

let slots = [];
let cursor = 0;
let pending = [];
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) slot.value = typeof next === 'function' ? next(slot.value) : next;
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; draw(); });
  };
  return [slot.value, set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
}

let tree;
let dom;

function draw() {
  cursor = 0;
  pending = [];
  const next = expand(h(App, null));
  if (!tree) {
    dom = createDom(next);
    document.getElementById('root').append(dom);
  } else {
    dom = patch(dom, tree, next);
  }
  tree = next;
  for (const run of pending) run();
}

// ---------- your part ----------
function patch(dom, before, after) {
  if (before.type !== after.type) {
    const fresh = createDom(after);
    dom.replaceWith(fresh);
    return fresh;
  }
  if (after.type === '#text') {
    if (before.text !== after.text) dom.nodeValue = after.text;
    return dom;
  }
  for (const name of Object.keys({ ...before.props, ...after.props })) {
    setProp(dom, name, after.props[name]);
  }

  const old = [...dom.childNodes];
  const length = Math.max(before.children.length, after.children.length);
  for (let i = 0; i < length; i++) {
    if (!after.children[i]) old[i].remove();
    else if (!before.children[i]) dom.append(createDom(after.children[i]));
    else patch(old[i], before.children[i], after.children[i]);
  }
  return dom;
}

// ---------- the app ----------
let nextId = 3;

function Row({ item, onRemove }) {
  return h('li', null,
    h('label', null, h('input', { type: 'checkbox' }), item.name),
    h('button', { onClick: onRemove }, 'Remove ', item.name)
  );
}

function App() {
  const [items, setItems] = useState([{ id: 1, name: 'Milk' }, { id: 2, name: 'Bread' }]);
  const [text, setText] = useState('');

  useEffect(() => {
    document.title = items.length + ' to buy';
  }, [items.length]);

  function add() {
    if (!text.trim()) return;
    setItems([{ id: nextId++, name: text }, ...items]);
    setText('');
  }

  return h('main', null,
    h('h1', null, 'Shopping'),
    h('label', null, 'New item ', h('input', { value: text, onInput: (e) => setText(e.target.value) })),
    h('button', { onClick: add }, 'Add'),
    h('ul', null, items.map((item) =>
      h(Row, { key: item.id, item, onRemove: () => setItems(items.filter((x) => x.id !== item.id)) })
    ))
  );
}

draw();
== wrong app.js | patching text and children but leaving old event handlers in place
// ---------- everything you built before ----------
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

// Calls every component, so only elements and text are left. Keys are carried over.
function expand(node) {
  if (typeof node.type === 'function') {
    const out = expand(node.type({ ...node.props, children: node.children }));
    return { ...out, props: { ...out.props, key: node.props.key } };
  }
  if (node.type === '#text') return node;
  return { ...node, children: node.children.map(expand) };
}

// The ?. is there because text nodes have no props.
function match(before, after) {
  const keyed = new Map();
  before.forEach((child, i) => {
    if (child.props?.key !== undefined) keyed.set(child.props?.key, i);
  });

  const from = after.map((child, i) => {
    const key = child.props?.key;
    const j = key !== undefined ? keyed.get(key) : i;
    const old = before[j];
    return old && old.type === child.type && old.props?.key === key ? j : null;
  });

  const used = new Set(from);
  const removed = before.map((_, i) => i).filter((i) => !used.has(i));
  return { from, removed };
}

function setProp(dom, name, value) {
  if (name === 'key') return;
  if (name.startsWith('on')) dom[name.toLowerCase()] = value ?? null;
  else if (dom[name] !== value) dom[name] = value ?? '';
}

function createDom(node) {
  if (node.type === '#text') return document.createTextNode(node.text);
  const dom = document.createElement(node.type);
  for (const [name, value] of Object.entries(node.props)) setProp(dom, name, value);
  for (const child of node.children) dom.append(createDom(child));
  return dom;
}

let slots = [];
let cursor = 0;
let pending = [];
let queued = false;

function useState(initial) {
  const i = cursor++;
  if (!(i in slots)) slots[i] = { value: initial, queue: [] };
  const slot = slots[i];
  for (const next of slot.queue) slot.value = typeof next === 'function' ? next(slot.value) : next;
  slot.queue = [];
  const set = (next) => {
    slot.queue.push(next);
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; draw(); });
  };
  return [slot.value, set];
}

function useEffect(effect, deps) {
  const i = cursor++;
  const old = slots[i];
  const changed = !old || deps.some((d, k) => !Object.is(d, old.deps[k]));
  const slot = { deps, cleanup: old?.cleanup };
  slots[i] = slot;
  if (changed) pending.push(() => { slot.cleanup?.(); slot.cleanup = effect(); });
}

let tree;
let dom;

function draw() {
  cursor = 0;
  pending = [];
  const next = expand(h(App, null));
  if (!tree) {
    dom = createDom(next);
    document.getElementById('root').append(dom);
  } else {
    dom = patch(dom, tree, next);
  }
  tree = next;
  for (const run of pending) run();
}

// ---------- your part ----------
function patch(dom, before, after) {
  if (before.type !== after.type) {
    const fresh = createDom(after);
    dom.replaceWith(fresh);
    return fresh;
  }
  if (after.type === '#text') {
    if (before.text !== after.text) dom.nodeValue = after.text;
    return dom;
  }

  const { from, removed } = match(before.children, after.children);
  const old = [...dom.childNodes];
  for (const i of removed) old[i].remove();
  after.children.forEach((child, i) => {
    const node = from[i] === null
      ? createDom(child)
      : patch(old[from[i]], before.children[from[i]], child);
    if (dom.childNodes[i] !== node) dom.insertBefore(node, dom.childNodes[i] ?? null);
  });
  return dom;
}

// ---------- the app ----------
let nextId = 3;

function Row({ item, onRemove }) {
  return h('li', null,
    h('label', null, h('input', { type: 'checkbox' }), item.name),
    h('button', { onClick: onRemove }, 'Remove ', item.name)
  );
}

function App() {
  const [items, setItems] = useState([{ id: 1, name: 'Milk' }, { id: 2, name: 'Bread' }]);
  const [text, setText] = useState('');

  useEffect(() => {
    document.title = items.length + ' to buy';
  }, [items.length]);

  function add() {
    if (!text.trim()) return;
    setItems([{ id: nextId++, name: text }, ...items]);
    setText('');
  }

  return h('main', null,
    h('h1', null, 'Shopping'),
    h('label', null, 'New item ', h('input', { value: text, onInput: (e) => setText(e.target.value) })),
    h('button', { onClick: add }, 'Add'),
    h('ul', null, items.map((item) =>
      h(Row, { key: item.id, item, onRemove: () => setItems(items.filter((x) => x.id !== item.id)) })
    ))
  );
}

draw();
== tests
const row = (name) => $$('li').find((li) => li.textContent.startsWith(name));
const box = () => screen.getByRole('textbox');
test('typing keeps the focus and every letter', async () => {
  await user.type(box(), 'Eggs');
  expect(box()).toHaveValue('Eggs');
  expect(box()).toHaveFocus();
});
test('a new item goes on top and the old rows keep their ticks', async () => {
  const milk = row('Milk');
  await user.click(within(milk).getByRole('checkbox'));
  await user.type(box(), 'Eggs');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  expect($$('li').map((li) => li.querySelector('label').textContent)).toEqual(['Eggs', 'Milk', 'Bread']);
  expect(row('Milk') === milk, 'the Milk row was rebuilt or reused for another item').toBe(true);
  expect(within(milk).getByRole('checkbox')).toBeChecked();
  expect(within(row('Eggs')).getByRole('checkbox')).not.toBeChecked();
  expect(box()).toHaveValue('');
});
test('removing takes away that row and no other', async () => {
  const bread = row('Bread');
  await user.click(within(bread).getByRole('checkbox'));
  await user.click(screen.getByRole('button', { name: 'Remove Milk' }));
  expect($$('li')).toHaveLength(1);
  expect(row('Bread') === bread).toBe(true);
  expect(within(bread).getByRole('checkbox')).toBeChecked();
});
test('the effect keeps the page title up to date', async () => {
  expect(document.title).toBe('2 to buy');
  await user.click(screen.getByRole('button', { name: 'Remove Bread' }));
  expect(document.title).toBe('1 to buy');
});
== hint
Start with the two short cases: a different `type` means replace, as now. Two text nodes mean set `dom.nodeValue` if the text differs.
== hint
For the same element type, call `setProp` for every name found in either set of props. That swaps in the new handlers, which see the new state.
== hint
`match(before.children, after.children)` gives `from` and `removed`. Copy `dom.childNodes` into an array first. Remove, then for each new child patch or create its node and `insertBefore` it at index `i` if it isn't there already.
== why
That's a working, small React: describe, compare, patch, then run effects. The input keeps focus because its node is never replaced, and a tick follows its row because the key, not the position, picks the node.
@end

## What the real one adds

React follows the same outline, render and then commit, with much more care inside. It keeps a tree with one record per element, called a **fiber**, and each component's fiber holds its own list of hooks, so every component has its own state, where yours has one list for the whole app. Because the work is split into these records, React can pause a render in the middle, let a key press through, and carry on or start over. That's what makes transitions possible.

The commit is never paused. React applies all the DOM changes in one go, so you don't see half an update.

@quiz Someone says "React is fast because the virtual DOM is faster than the real DOM". What's the accurate reply?
- True, since changing objects replaces changing the page | The page still has to be changed, after the objects have been built and compared.
+ Building and comparing elements is extra work. What you gain is writing what you want, with React finding a reasonably small set of changes | Careful hand-written DOM code does less. It's much harder to keep correct as a screen grows.
- False, because React redraws the whole page on each change | You saw what that does to focus. React patches what differs.
@end

@ask
? Why can't each component in my tiny React have its own state?
There's one list of slots. Give each component instance its own list and counter, found by its place in the tree and its key, and you have what React does. It also explains why a new type or key loses state: it gets a new list.
? Does React really call my component again for every update?
It calls the component whose state changed and, by default, everything below it. It can skip one when the element is the very same object as last time, or with `memo`.
? How do other libraries differ?
Vue, Svelte and Angular's signals record which values are read while drawing, so a change updates only what read it. React calls the component and those below it again and compares the results.
@end

@card What is a React element? :: A plain object describing what should be on screen: a type, props and children.
@card How does React pair old and new children? :: By key when there is one, otherwise by position, and only if the type matches.
@card How does <code>useState</code> know which value you mean? :: By the order of the hook calls during a render.
@card Why is the commit done in one go while rendering can pause? :: Rendering changes nothing on the page. A half-applied commit would be visible.
