---
title: Events
goal: Predict which listeners run, in what order, and use one for many.
min: 30
needs: dom/page-as-tree, js/functions, js/event-loop
---
A bike rental's page has a button inside a card inside a list. Guess how many of the three listeners run when you click the button, then try it.

@demo html One click, three listeners
== file index.html
<ul id="list">
  <li id="card">City bike <button id="rent">Rent</button></li>
</ul>
<script src="app.js"></script>
== file app.js
for (const id of ['rent', 'card', 'list']) {
  document.querySelector('#' + id).addEventListener('click', (event) => {
    console.log(`heard on ${id}, started at ${event.target.id}`);
  });
}
== tests
test('one click reaches all three, from the inside out', async () => {
  await user.click(screen.getByRole('button'));
  expect(logs()).toEqual(['heard on rent, started at rent', 'heard on card, started at rent', 'heard on list, started at rent']);
});
== why
An event starts at the element you touched and travels up through its parents. This is called **bubbling**. The browser hands your function an **event object**: `event.target` is where it started, and `event.currentTarget` is the element whose listener is running now.
@end
`addEventListener` takes the event's name and a function **to call later**. That last part is where many first listeners go wrong.

@predict js What does this print?
const listeners = [];
const onClick = (fn) => listeners.push(fn);
const save = () => console.log('saved');

console.log('setting up');
onClick(save());
console.log('clicking');
== options
setting up\nclicking\nsaved
setting up\nsaved\nclicking
setting up\nclicking
== output
setting up
saved
clicking
== why
`save()` calls the function now and hands over its result, which is `undefined`. To hand over the function itself, leave off the brackets: `onClick(save)`. In the browser the sign is a button that "runs by itself" on load and then does nothing.
@end
## The path an event takes

When you click the button, the browser first writes down a **path**: the button, its parent, that element's parent, and so on up to `document` and then `window`. Then it walks that path twice. The trip down is the **capture** phase, and the trip back up is the **bubble** phase. A listener joins the trip down when you add it with `{ capture: true }`, and otherwise it waits for the trip up.

@rule Which listeners run, and in what order
1. The path is fixed when the event is sent, from the **target** (where it happened) to `window`. Moving elements during a listener doesn't change it.
2. Capture listeners run from `window` down to the target.
3. Then the other listeners run from the target up to `window`. If the event doesn't bubble, only the target's ones run.
4. So at the target, capture listeners run before the others. Within each group, listeners on one element run in the order they were added.
5. Adding the same function twice for the same event, with the same capture setting, counts once.
@end

@walk text Three boxes, six listeners
`outer` holds `middle`, which holds `inner`. Each has a capture listener and a bubble listener, and you click `inner`.
== code
for (const box of [outer, middle, inner]) {
  box.addEventListener('click', () => console.log(box.id + ' bubble'));
  box.addEventListener('click', () => console.log(box.id + ' capture'), { capture: true });
}
== step
| row Path: inner | middle | outer | document | window
The click landed on `inner`, so the path starts there. `document` and `window` have no listeners here.
== step 3
| out: 1 outer capture
The trip down starts at the top, so the outermost box hears it first.
== step 3
| out: 2 middle capture
One level further down.
== step 3
| out: 3 inner capture
This is the target. Its capture listener goes first, although it was added second.
== step 2
| ask: Which line prints next? :: inner bubble | outer bubble | middle bubble
| out: 4 inner bubble
The trip up starts at the target.
== step 2
| out: 5 middle bubble
Then its parent.
== step 2
| out: 6 outer bubble
Down the path and back up, six lines from one click.
@end

Here's a small model of the same rule in plain JavaScript. The listeners are added in a jumbled order on purpose.

@predict js What order do the letters come out in?
const path = ['button', 'card', 'page']; // from the target outwards
const listeners = [
  ['card', 'bubble', 'A'], ['page', 'capture', 'B'], ['button', 'bubble', 'C'],
  ['button', 'capture', 'D'], ['card', 'capture', 'E'], ['page', 'bubble', 'F'],
];
let heard = '';
const run = (node, phase) => {
  for (const [on, when, name] of listeners) if (on === node && when === phase) heard += name;
};
for (const node of path.toReversed()) run(node, 'capture');
for (const node of path) run(node, 'bubble');
console.log(heard);
== options
BEDCAF
CAFDEB
DCEABF
BEDACF
== output
BEDCAF
== why
The position in the list of listeners only matters between two listeners on the same element in the same phase. The path and the phase decide the rest.
== step 10
The path is turned round for the trip down: page, card, button. Their capture listeners are B, E and D.
== step 11
Then up the path: button, card, page, with C, A and F.
@end

@why Why there are two trips
A parent sometimes needs to act **before** its child does, and more often **after**. With both trips, an outer element can do either one without the child knowing about it. A dialog can watch for every click on the way down, and a list can handle clicks on the way up after each button has had its turn.
@end

## One listener for a whole list

Because events bubble, you don't need a listener on every button. Put one on the list and ask where the click came from. `event.target` is where the event started, and `event.currentTarget` is the element whose listener is running now. In a listener written with `function`, `this` is `currentTarget` too. An arrow function has no `this` of its own, so use `currentTarget` there.

`event.target.closest('li')` starts at the element that was touched and walks up until it finds an `li`. This is called **delegation**, and it also covers items added later.

@web html Rent any bike, even new ones
Every **Rent** button should change its bike's line to **Rented**. That includes bikes added with **Add a bike**. Use one listener on the list.
== file app.js
const list = document.querySelector('#bikes');

for (const button of list.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    button.closest('li').querySelector('.state').textContent = 'Rented';
  });
}

document.querySelector('#add').addEventListener('click', () => {
  const li = list.firstElementChild.cloneNode(true);
  li.querySelector('.name').textContent = 'Cargo bike';
  li.querySelector('.state').textContent = 'Free';
  list.append(li);
});
== file index.html
<ul id="bikes">
  <li><span class="name">City bike</span> <span class="state">Free</span> <button><span>Rent</span></button></li>
  <li><span class="name">Road bike</span> <span class="state">Free</span> <button><span>Rent</span></button></li>
</ul>
<button id="add">Add a bike</button>
<script src="app.js"></script>
== solve app.js
const list = document.querySelector('#bikes');

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  button.closest('li').querySelector('.state').textContent = 'Rented';
});

document.querySelector('#add').addEventListener('click', () => {
  const li = list.firstElementChild.cloneNode(true);
  li.querySelector('.name').textContent = 'Cargo bike';
  li.querySelector('.state').textContent = 'Free';
  list.append(li);
});
== wrong app.js | checking the target's tag, when the click lands on the span inside the button
const list = document.querySelector('#bikes');

list.addEventListener('click', (event) => {
  if (event.target.tagName !== 'BUTTON') return;
  event.target.closest('li').querySelector('.state').textContent = 'Rented';
});

document.querySelector('#add').addEventListener('click', () => {
  const li = list.firstElementChild.cloneNode(true);
  li.querySelector('.name').textContent = 'Cargo bike';
  li.querySelector('.state').textContent = 'Free';
  list.append(li);
});
== wrong app.js | reacting to any click on the list, not only on a button
const list = document.querySelector('#bikes');

list.addEventListener('click', (event) => {
  const li = event.target.closest('li');
  if (li) li.querySelector('.state').textContent = 'Rented';
});

document.querySelector('#add').addEventListener('click', () => {
  const li = list.firstElementChild.cloneNode(true);
  li.querySelector('.name').textContent = 'Cargo bike';
  li.querySelector('.state').textContent = 'Free';
  list.append(li);
});
== tests
test('Rent marks only that bike', async () => {
  await user.click(screen.getAllByText('Rent')[1]);
  expect($$('.state').map((s) => s.textContent)).toEqual(['Free', 'Rented']);
});
test('a bike added later can be rented too', async () => {
  await user.click(screen.getByRole('button', { name: 'Add a bike' }));
  await user.click(screen.getAllByText('Rent')[2]);
  expect($$('.state')[2]).toHaveTextContent('Rented');
});
test('clicking a bike name does nothing', async () => {
  await user.click(screen.getByText('City bike'));
  expect($$('.state')[0]).toHaveTextContent('Free');
});
== hint
`list.addEventListener('click', (event) => ...)`, and remove the loop.
== hint
`event.target.closest('button')` finds the button whether the click landed on it or on something inside it. It gives `null` elsewhere, so return early.
== why
Without `closest`, the click lands on the `span` and your check misses it. This is the most common delegation bug, and it only shows once a button gets an icon.
@end
## Stopping things

There are two different things you can stop, and they're often mixed up. One is the event's **travel** along the path. The other is the browser's **default action**, such as following a link or loading a new page when a form is sent.

| Call | What it stops |
|---|---|
| `event.preventDefault()` | the default action. The event keeps travelling |
| `event.stopPropagation()` | nodes later on the path. Other listeners on this node still run |
| `event.stopImmediatePropagation()` | later nodes, and the remaining listeners on this node |

@quiz A form sits inside a clickable card. Which statements are true? Pick all that apply.
- `event.stopPropagation()` in a `submit` listener keeps the page from reloading | It only stops the event going on to the card. The form is still sent.
+ `event.preventDefault()` keeps the page from reloading, and the card still hears the event | Right. The two calls are independent.
- `return false` at the end of an `addEventListener` listener cancels the sending | The return value is ignored. It only cancels in old-style `onsubmit` handlers.
+ If a child calls `stopPropagation()`, a parent's capture listener has already run | Capture listeners above the target go first, so nothing lower down can stop them in time.
@end

Use `stopPropagation` rarely. It hides the event from every ancestor, including a menu or an analytics script you've forgotten about.

## Options, and events that behave differently

The third argument of `addEventListener` takes an object:

| Option | Effect |
|---|---|
| `capture: true` | listen on the way down |
| `once: true` | remove the listener after its first run |
| `passive: true` | promise not to call `preventDefault()`, so scrolling needn't wait for your code |
| `signal` | remove the listener when this `AbortController` signal is aborted |

For `touchstart`, `touchmove` and `wheel`, `passive` is already `true` on `window`, `document` and `body`. To cancel scrolling there you have to say `passive: false`.

`focus`, `blur`, `mouseenter` and `mouseleave` don't bubble. For delegation, use `focusin` and `focusout` for the first two. In a text field, `input` fires on every change to the value, and `change` fires once the person has committed it, for example by leaving the field. To follow a mouse, a finger or a pen with one set of code, use the **pointer** events: `pointerdown`, `pointermove` and `pointerup`.

## Events of your own

A part of your page can announce something and let others decide what to do. `new CustomEvent('added', { detail, bubbles: true })` makes an event carrying your data in `detail`, and `element.dispatchEvent(event)` sends it. It only bubbles if you say so. `composed: true` also lets it leave a component's hidden tree, which the components lesson covers.

@predict js What does this print?
const cart = new EventTarget(); // anything that can have listeners
const hear = (event) => console.log('heard', event.detail);

cart.addEventListener('added', hear);
cart.addEventListener('added', hear);

console.log('before');
cart.dispatchEvent(new CustomEvent('added', { detail: 'tea' }));
console.log('after');
== options
before\nafter\nheard tea
before\nheard tea\nafter
before\nheard tea\nheard tea\nafter
== output
before
heard tea
after
== why
`dispatchEvent` runs the listeners **right away**, inside the call, so "after" waits for them. This differs from a click made by a person, which waits its turn in the event loop's queue. The second `addEventListener` added nothing, since the function and the capture setting were the same.
@end

## Removing listeners, and keys

@spot js The page should stop tracking the pointer when a drag ends, but it never does. Which line is to blame?
== code
function startDrag(card) {
  card.addEventListener('pointermove', (e) => move(card, e));  ~~ Adding it this way works. The trouble comes when you try to take it off.
  card.addEventListener('pointerup', () => {
    card.removeEventListener('pointermove', (e) => move(card, e)); //!!
  });
}
== why
`removeEventListener` needs the **same function**, and this is a new one that only looks alike. Keep it in a variable and pass that both times, or make a `new AbortController()`, pass `{ signal: controller.signal }` when adding and call `controller.abort()` later. That removes everything added with that signal.
@end
Keyboard events are `keydown` and `keyup`, and `event.key` says which key: `'Enter'`, `'Escape'`, `'ArrowRight'`, `'a'`. A real `button` or `form` already answers to Enter, so you rarely listen for that yourself.

@web html A quick note box
Staff type a note about a bike and press Enter. Add it to the list without reloading, then empty the box. **Escape** empties the box without adding. Ignore notes that are only spaces.
== file app.js
const form = document.querySelector('#note-form');
const input = document.querySelector('#note');
const notes = document.querySelector('#notes');

// your listeners
== file index.html
<form id="note-form">
  <label>New note <input id="note" name="note" autocomplete="off"></label>
  <button>Add</button>
</form>
<ul id="notes"></ul>
<script src="app.js"></script>
== solve app.js
const form = document.querySelector('#note-form');
const input = document.querySelector('#note');
const notes = document.querySelector('#notes');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.textContent = text;
  notes.append(li);
  input.value = '';
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') input.value = '';
});
== wrong app.js | listening for Enter on the input, so the Add button does nothing useful
const form = document.querySelector('#note-form');
const input = document.querySelector('#note');
const notes = document.querySelector('#notes');

input.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') input.value = '';
  if (event.key !== 'Enter') return;
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.textContent = text;
  notes.append(li);
  input.value = '';
});
== tests
test('Enter adds the note and empties the box', async () => {
  await user.type(screen.getByLabelText('New note'), 'Flat rear tyre{Enter}');
  expect($$('#notes li')).toHaveLength(1);
  expect($('#notes li')).toHaveTextContent('Flat rear tyre');
  expect(screen.getByLabelText('New note')).toHaveValue('');
});
test('the Add button works too, without reloading the page', async () => {
  await user.type(screen.getByLabelText('New note'), 'Bell missing');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  expect($$('#notes li')).toHaveLength(1);
  expect(submits).toHaveLength(0);
});
test('Escape clears, and blank notes are ignored', async () => {
  const box = screen.getByLabelText('New note');
  await user.type(box, 'oops{Escape}');
  expect(box).toHaveValue('');
  await user.clear(box);
  await user.type(box, '   {Enter}');
  expect($$('#notes li')).toHaveLength(0);
});
== hint
Listen for `submit` on the form. It fires for Enter and for the button, so you write the adding once.
== hint
The first line of that listener is `event.preventDefault()`. Escape is a `keydown` listener checking `event.key`.
== why
Listening to the form's `submit` covers Enter, the button and whatever a phone keyboard calls its send key.
@end
The next one brings the path into it. Another script on the page calls `stopPropagation`.

@web html Close the menu from anywhere
The **Account** menu opens and closes with its button. Also close it when someone clicks anywhere outside it, including on the map, and when they press **Escape**, which should put the focus back on the button. Clicks inside the menu leave it open. You can't change `map.js`.
== file app.js
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');

function setOpen(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setOpen(menu.hidden));
== file index.html
<h1>Bike rental</h1>
<button id="toggle" aria-expanded="false">Account</button>
<ul id="menu" hidden>
  <li><button>My rides</button></li>
  <li><button>Sign out</button></li>
</ul>
<div id="map"><button>Zoom in</button></div>
<script src="map.js"></script>
<script src="app.js"></script>
== lock map.js
// From the map library: it keeps its clicks to itself.
document.querySelector('#map').addEventListener('click', (event) => event.stopPropagation());
== solve app.js
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');

function setOpen(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setOpen(menu.hidden));

document.addEventListener('click', (event) => {
  if (!event.target.closest('#menu, #toggle')) setOpen(false);
}, { capture: true });

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.hidden) return;
  setOpen(false);
  toggle.focus();
});
== wrong app.js | listening on the way up, where the map's clicks never arrive
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
function setOpen(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setOpen(menu.hidden));
document.addEventListener('click', (event) => {
  if (!event.target.closest('#menu, #toggle')) setOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.hidden) return;
  setOpen(false);
  toggle.focus();
});
== wrong app.js | forgetting that the toggle button is outside the menu, so the two listeners fight
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
function setOpen(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setOpen(menu.hidden));
document.addEventListener('click', (event) => {
  if (!event.target.closest('#menu')) setOpen(false);
}, { capture: true });
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.hidden) return;
  setOpen(false);
  toggle.focus();
});
== tests
const open = () => user.click(screen.getByRole('button', { name: 'Account' }));
test('a click elsewhere closes the menu', async () => {
  await open();
  await user.click(screen.getByRole('heading'));
  expect($('#menu')).not.toBeVisible();
  expect($('#toggle')).toHaveAttribute('aria-expanded', 'false');
});
test('a click on the map closes it too', async () => {
  await open();
  await user.click(screen.getByRole('button', { name: 'Zoom in' }));
  expect($('#menu')).not.toBeVisible();
});
test('clicks inside keep it open, and the button still closes it', async () => {
  await open();
  await user.click(screen.getByRole('button', { name: 'My rides' }));
  expect($('#menu')).toBeVisible();
  await open();
  expect($('#menu')).not.toBeVisible();
});
test('Escape closes it and returns the focus to the button', async () => {
  await open();
  await user.tab();
  await user.keyboard('{Escape}');
  expect($('#menu')).not.toBeVisible();
  expect($('#toggle')).toHaveFocus();
});
== hint
Listen on `document`, so that you hear clicks from everywhere. `event.target.closest('#menu, #toggle')` is `null` for a click outside both.
== hint
The map stops its clicks on the way up. Which trip happens before the map gets a say?
== hint
Add `{ capture: true }` to the click listener. For Escape, listen for `keydown` on `document`, then call `toggle.focus()`.
== why
On the way down, `document` hears the click before anything on the map can stop it. Real menus and dialogs listen there for this reason.
@end

A set of tabs is expected to work like this from the keyboard: Tab enters the tab row once, at the selected tab, and the arrow keys move along the row. `tabindex="-1"` takes an element out of the Tab order, and `element.focus()` can still focus it.

@web html Tabs that work from the keyboard
Use **one** click listener and **one** keydown listener on the tab list. Choosing a tab sets `aria-selected` to `true` on it and `false` on the others, gives it `tabindex="0"` and the others `-1`, and shows only its panel. **Right** and **Left** choose the next or previous tab and wrap round at the ends. **Home** and **End** choose the first and last. The chosen tab gets the focus.
== file app.js
const list = document.querySelector('[role="tablist"]');
const tabs = [...list.querySelectorAll('[role="tab"]')];

function select(tab) {
  // aria-selected, tabindex and the panels
}

// your two listeners
== file index.html
<div role="tablist" aria-label="Opening hours">
  <button role="tab" aria-controls="week" aria-selected="true"><span>Weekdays</span></button>
  <button role="tab" aria-controls="sat" aria-selected="false" tabindex="-1"><span>Saturday</span></button>
  <button role="tab" aria-controls="sun" aria-selected="false" tabindex="-1"><span>Sunday</span></button>
</div>
<div role="tabpanel" id="week">8 to 18</div>
<div role="tabpanel" id="sat" hidden>9 to 15</div>
<div role="tabpanel" id="sun" hidden>Closed</div>
<a href="#">Directions</a>
<script src="app.js"></script>
== solve app.js
const list = document.querySelector('[role="tablist"]');
const tabs = [...list.querySelectorAll('[role="tab"]')];

function select(tab) {
  for (const other of tabs) {
    const chosen = other === tab;
    other.setAttribute('aria-selected', String(chosen));
    other.tabIndex = chosen ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !chosen;
  }
  tab.focus();
}

list.addEventListener('click', (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) select(tab);
});

list.addEventListener('keydown', (event) => {
  const at = tabs.indexOf(event.target.closest('[role="tab"]'));
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  select(tabs[(to + tabs.length) % tabs.length]);
});
== wrong app.js | not wrapping round, so Left on the first tab has nowhere to go
const list = document.querySelector('[role="tablist"]');
const tabs = [...list.querySelectorAll('[role="tab"]')];
function select(tab) {
  if (!tab) return;
  for (const other of tabs) {
    other.setAttribute('aria-selected', String(other === tab));
    other.tabIndex = other === tab ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = other !== tab;
  }
  tab.focus();
}
list.addEventListener('click', (e) => select(e.target.closest('[role="tab"]')));
list.addEventListener('keydown', (e) => {
  const at = tabs.indexOf(e.target.closest('[role="tab"]'));
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: 2 }[e.key];
  if (to !== undefined) select(tabs[to]);
});
== wrong app.js | leaving tabindex as it was, so Tab stops on the wrong button
const list = document.querySelector('[role="tablist"]');
const tabs = [...list.querySelectorAll('[role="tab"]')];
function select(tab) {
  for (const other of tabs) {
    other.setAttribute('aria-selected', String(other === tab));
    document.getElementById(other.getAttribute('aria-controls')).hidden = other !== tab;
  }
  tab.focus();
}
list.addEventListener('click', (e) => {
  const tab = e.target.closest('[role="tab"]');
  if (tab) select(tab);
});
list.addEventListener('keydown', (e) => {
  const at = tabs.indexOf(e.target.closest('[role="tab"]'));
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: 2 }[e.key];
  if (to !== undefined) select(tabs[(to + 3) % 3]);
});
== tests
const tab = (name) => screen.getByRole('tab', { name });
test('clicking a tab shows its panel only', async () => {
  await user.click(screen.getByText('Saturday'));
  expect(tab('Saturday')).toHaveAttribute('aria-selected', 'true');
  expect(tab('Weekdays')).toHaveAttribute('aria-selected', 'false');
  expect($('#sat')).toBeVisible();
  expect($('#week')).not.toBeVisible();
});
test('Right and Left move and wrap round', async () => {
  await user.click(tab('Weekdays'));
  await user.keyboard('{ArrowLeft}');
  expect(tab('Sunday')).toHaveFocus();
  expect($('#sun')).toBeVisible();
  await user.keyboard('{ArrowRight}');
  expect(tab('Weekdays')).toHaveFocus();
});
test('Home and End jump to the ends', async () => {
  await user.click(tab('Saturday'));
  await user.keyboard('{End}');
  expect(tab('Sunday')).toHaveFocus();
  await user.keyboard('{Home}');
  expect(tab('Weekdays')).toHaveFocus();
});
test('Tab leaves the row from the chosen tab', async () => {
  await user.click(tab('Saturday'));
  await user.tab();
  expect(screen.getByRole('link')).toHaveFocus();
  await user.tab({ shift: true });
  expect(tab('Saturday')).toHaveFocus();
});
== hint
Write `select` first and test it by clicking. Each tab's `aria-controls` holds the id of its panel.
== hint
In the keydown listener, find the position with `tabs.indexOf(...)`, then work out the new position from `event.key`.
== hint
`(to + tabs.length) % tabs.length` turns -1 into the last position and 3 into 0.
== why
One listener for each kind of event covers any number of tabs. The click listener needs `closest` because the click lands on the `span` inside the button.
@end

@ask
? Do I have to remove listeners when I remove an element?
No. If nothing else holds the element, it and its listeners are cleaned up. Remove them when you listen on something that stays, such as `window` or `document`.
? Why not put `onclick="save()"` in the HTML?
It works, but it mixes behaviour into markup, allows one handler for each element, and a strict Content Security Policy blocks it.
? In what order do two listeners on one button run?
The order you added them, as long as both are capture listeners or both aren't.
@end

@card `event.target` or `event.currentTarget`? :: `target` is where the event started. `currentTarget` is the element whose listener is running.
@card In what order do capture and bubble listeners run? :: Capture from `window` down to the target, then bubble from the target up.
@card What's the difference between `preventDefault()` and `stopPropagation()`? :: The first cancels the browser's own action. The second stops the event travelling on.
@card Does `dispatchEvent` run listeners now or later? :: Now, before it returns.
