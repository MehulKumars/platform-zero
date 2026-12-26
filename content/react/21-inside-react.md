---
title: Inside React
goal: Build a small React, and use it to explain keys, renders and the rules of hooks.
min: 20
v: 2
needs: react/rendering, react/own-hooks, react/lists
---
You've been asked to trust some odd rules. Why can't a hook go in an `if`? Why does an index used as a key move your text into the wrong row? You can answer both by building the thing that makes the rules.

@pic The small React you're going to build
<svg viewBox="0 0 460 130">
  <rect class="main" x="10" y="40" width="96" height="50" rx="8"/>
  <text x="58" y="71">describe</text>
  <rect class="box" x="128" y="40" width="96" height="50" rx="8"/>
  <text x="176" y="71">compare</text>
  <rect class="box" x="246" y="40" width="96" height="50" rx="8"/>
  <text x="294" y="71">patch</text>
  <rect class="box" x="364" y="40" width="86" height="50" rx="8"/>
  <text x="407" y="71">effects</text>
  <path d="M106 65h22M224 65h22M342 65h22"/>
  <text class="soft" x="230" y="116">state starts the next round</text>
</svg>
== alt
Four steps in a row: describe, compare, patch and effects.
@end

`<li id="a">Tea</li>` looks like HTML. The build step turns it into a function call. The classic one is `createElement(type, props, ...children)`, often shortened to `h`, and today's build tools call a similar one named `jsx`.

@predict js What does h give back?
function h(type, props, ...children) {
  return { type, props: props ?? {}, children };
}
const item = h('li', null, 'Tea');
console.log(item.type, item.children.length);
== options
li 1
<li>Tea</li> 1
li 0
== output
li 1
== why
The call returns a plain object, called an **element**. It describes what should be on screen. Making it changes nothing on the page.
@end

## Describe, then draw

### Tidy up the children

`map` puts arrays inside the children, and `&&` leaves `false` behind. Your `h` should deal with both.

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

### Turn description into DOM

A component is a function inside the tree. To draw it, you call it and draw what comes back.

@pic From objects to nodes
<svg viewBox="0 0 460 210">
  <text class="soft" x="110" y="20">description</text>
  <rect class="box" x="60" y="32" width="100" height="40" rx="8"/>
  <text x="110" y="57">main</text>
  <path d="M90 72l-30 40M130 72l30 40"/>
  <rect class="box" x="10" y="112" width="100" height="40" rx="8"/>
  <text x="60" y="137">h1</text>
  <rect class="mark" x="120" y="112" width="100" height="40" rx="8"/>
  <text x="170" y="137">Price</text>
  <path d="M170 152v18"/>
  <rect class="box" x="120" y="170" width="100" height="32" rx="8"/>
  <text x="170" y="191">p</text>
  <path d="M225 92h20"/>
  <path class="solid" d="M245 84l12 8-12 8z"/>
  <text class="soft" x="355" y="20">DOM</text>
  <rect class="good" x="305" y="32" width="100" height="40" rx="8"/>
  <text x="355" y="57">main</text>
  <path d="M335 72l-30 40M375 72l30 40"/>
  <rect class="good" x="255" y="112" width="90" height="40" rx="8"/>
  <text x="300" y="137">h1</text>
  <rect class="good" x="365" y="112" width="90" height="40" rx="8"/>
  <text x="410" y="137">p</text>
</svg>
== alt
The description has main, an h1 and a Price component that returns a p. The DOM has main, h1 and p. The component itself leaves no node.
@end

@web html Put it on the page
Write `render(node, parent)`. A string `type` becomes a DOM element, `#text` becomes text, and a function `type` is a component, so call it with its props and render what it returns. Props starting with `on` are event listeners (`name.startsWith('on')` tells you). Others, such as `className`, are element properties.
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

The shortest way to update is to throw the page away and draw it again. Type your name here, one letter after another.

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

@word reconciliation :: Comparing the new description of the screen with the last one, to decide what to change.

@rule How two trees are compared
1. A different `type` in the same place: remove the old node and everything inside it, and build the new one. Nothing inside is compared.
2. The same `type`: keep the DOM node, and change only the props that differ. Then compare the children.
3. A child **with a key** is paired with the old child that had that key, wherever it was, as long as the type matches.
4. A child **without a key** is paired with the old child in the same position, as long as that one has the same type and no key.
5. Old children that nothing was paired with are removed. New children with no partner are created.
@end

@pic A row added at the front, two ways
<svg viewBox="0 0 460 210">
  <text class="soft" x="110" y="20">by position</text>
  <rect class="box" x="10" y="34" width="80" height="34" rx="6"/>
  <text x="50" y="56">Tea</text>
  <rect class="box" x="10" y="80" width="80" height="34" rx="6"/>
  <text x="50" y="102">Jam</text>
  <rect class="bad" x="130" y="34" width="80" height="34" rx="6"/>
  <text x="170" y="56">Egg</text>
  <rect class="bad" x="130" y="80" width="80" height="34" rx="6"/>
  <text x="170" y="102">Tea</text>
  <rect class="box" x="130" y="126" width="80" height="34" rx="6"/>
  <text x="170" y="148">Jam</text>
  <path d="M90 51h40M90 97h40"/>
  <text class="soft" x="110" y="198">every row changes</text>
  <text class="soft" x="350" y="20">by key</text>
  <rect class="box" x="250" y="34" width="80" height="34" rx="6"/>
  <text x="290" y="56">Tea</text>
  <rect class="box" x="250" y="80" width="80" height="34" rx="6"/>
  <text x="290" y="102">Jam</text>
  <rect class="good" x="370" y="34" width="80" height="34" rx="6"/>
  <text x="410" y="56">Egg</text>
  <rect class="box" x="370" y="80" width="80" height="34" rx="6"/>
  <text x="410" y="102">Tea</text>
  <rect class="box" x="370" y="126" width="80" height="34" rx="6"/>
  <text x="410" y="148">Jam</text>
  <path d="M330 51l40 46M330 97l40 46"/>
  <text class="soft" x="350" y="198">one row is new</text>
</svg>
== alt
Adding Egg at the front. Matched by position, Tea's node becomes Egg and Jam's becomes Tea. Matched by key, Tea and Jam keep their nodes and only Egg is new.
@end

### Pair up the children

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

@why Why React guesses instead of finding the smallest change
Finding the fewest edits that turn any tree into any other is possible, but the time it takes grows very fast with the number of elements, far too slowly for something that runs on every key press.

So React assumes two things that are nearly always true of screens: a different type means a different thing, and a key names the same thing from one render to the next. One pass over the tree is then enough. The price is rule 1: wrap a form in one extra `div` and React rebuilds the whole form.
@end

## State is a list and a counter

Your components run again on every render, and their local variables start fresh. A value that survives has to live outside them: in an array, with a counter that says which `useState` call is asking.

@flow Two calls, two slots
== between Component | Slot list
== steps
1 . render begins: counter back to 0
1 > 2 first `useState`: slot 0
1 > 2 second `useState`: slot 1
2 . keeps both until the next render
@end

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

### One render for many setters

Your setter renders at once, so three calls in one click draw three times. React waits for your handler to finish. To copy that, a setter only notes down the update in a **queue** and asks for one render later.

`queueMicrotask(fn)` runs `fn` as soon as the code now running has finished, before the browser handles another event or redraws.

```js
const set = (next) => {
  slot.queue.push(next);
  if (queued) return;            // a render is already on its way
  queued = true;
  queueMicrotask(() => { queued = false; render(); });
};
// in useState, before returning, apply the queue in order
for (const next of slot.queue) {
  slot.value = typeof next === 'function' ? next(slot.value) : next;
}
slot.queue = [];
```

That's why `5`, then `n => n + 1`, then `42` ends at 42.

## Effects wait for the DOM

An effect uses a slot too. It stores the dependency list and the cleanup function. During the render it only compares and takes a note. The note is carried out **after** the screen has been updated.

@walk text One press of "Add milk"
A counter shows 1, and an effect copies the count into the page title.
== step
| row slots: count 1 | effect with deps [1]
| screen = "Milk: 1"
The slots are what React remembers for this component, in call order.
== step
| row queue: c => c + 1
**Set.** The update is queued and a render is scheduled. `count` in the running handler is still 1.
== step
| row slots: count 2 | effect with deps [1]
| row queue:
| ask: Has the screen changed yet? :: no, only a new description is being made | yes, the DOM updates with the state
**Render.** `useState` applies the queue and returns 2. `useEffect` sees that 2 differs from 1 and takes a note.
== step
**Compare.** Every type matches, and one text differs.
== step
| screen = "Milk: 2"
**Patch.** That one text node gets its new value.
== step
| row slots: count 2 | effect with deps [2]
| title = "Milk: 2"
**Effect.** With the screen up to date, the old cleanup runs if there is one, then the noted effect.
@end

@code js Write useEffect
`effect()` is the function to run. Call it after the render, only the first time or when a dependency fails `Object.is`. With no list, run it after every render. Before running it again, call the cleanup it returned last time.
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

## Put the machine together

The last exercise has everything you built in one file. Only the patching is left. These are the DOM tools it needs.

| Tool | What it does |
|---|---|
| `document.createTextNode(text)` | makes a new text node |
| `dom.nodeValue = text` | changes the words of a text node |
| `dom.childNodes` | the nodes inside `dom`, in order |
| `node.remove()` | takes a node off the page |
| `old.replaceWith(node)` | puts one node where another was |
| `dom.insertBefore(node, other)` | puts or moves `node` in front of `other`, or at the end if `other` is `null` |

@web html Assemble it, and keep the cursor where it was
Everything from the steps above is in `app.js`, plus a shopping list that uses it. One helper is new: `expand` calls every component first, so only elements and text are left to compare. `patch` still throws the page away, so typing loses focus. Rewrite `patch` to change only what differs. Reuse DOM nodes, use `match` for children, and remember that event handlers are props too.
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

React follows the same outline, render and then commit, with much more care. It keeps a tree with one record per element, called a **fiber**, and each component's fiber holds its own list of hooks. Yours has one list for the whole app.

@word fiber, fibers :: React's internal record for one element in the tree, which holds that component's hooks.

### Why rendering can pause

Because the work is split into these records, React can pause a render in the middle, let a key press through, and carry on or start over. That's what makes transitions possible.

@pic Render can stop, commit can't
<svg viewBox="0 0 460 120">
  <text class="soft" x="140" y="24">render: in pieces</text>
  <rect class="box" x="10" y="38" width="70" height="44" rx="6"/>
  <rect class="box" x="90" y="38" width="70" height="44" rx="6"/>
  <rect class="mark" x="170" y="38" width="90" height="44" rx="6"/>
  <text x="215" y="65">key</text>
  <rect class="box" x="270" y="38" width="50" height="44" rx="6"/>
  <text class="soft" x="375" y="24">commit: in one go</text>
  <rect class="main" x="330" y="38" width="100" height="44" rx="6"/>
  <text class="soft" x="215" y="106">a key press gets in</text>
</svg>
== alt
Rendering happens in small pieces with room for a key press between them. The commit is one unbroken block.
@end

The commit is never paused. React applies all the DOM changes in one go, so you don't see half an update.

@quiz Someone says "React is fast because the virtual DOM is faster than the real DOM". What's the accurate reply?
- True, since changing objects replaces changing the page | The page still has to be changed, after the objects have been built and compared.
+ Building and comparing elements is extra work. What you gain is writing what you want, with React finding a reasonably small set of changes | Careful hand-written DOM code does less. It's much harder to keep correct as a screen grows.
- False, because React redraws the whole page on each change | You saw what that does to focus. React patches what differs.
@end

@ask
? An interviewer asks: "What are keys for?"
They tell React which new child is which old one. Then say what goes wrong without them: matched by position, a row inserted at the front takes over the old first row's DOM node, with its typed text and ticks. An index as key does the same.
? An interviewer asks: "Why can't a hook go in an if?"
React finds a component's state by the order of the hook calls. Skip one and every later call reads the wrong slot.
? Why can't each component in my tiny React have its own state?
There's one list of slots. Give each component instance its own list and counter, found by its place in the tree and its key, and you have what React does. That's also why a new type or key loses state.
? How do other libraries differ?
Vue, Svelte and Angular's signals record which values are read while drawing, so a change updates only what read it. React calls the component and those below it again and compares the results.
@end

@card What is a React element? :: A plain object describing what should be on screen: a type, props and children.
@card How does React pair old and new children? :: By key when there is one, otherwise by position, and only if the type matches.
@card How does <code>useState</code> know which value you mean? :: By the order of the hook calls during a render.
@card Why is the commit done in one go while rendering can pause? :: Rendering changes nothing on the page. A half-applied commit would be visible.
