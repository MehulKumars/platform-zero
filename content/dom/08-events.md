---
title: Events
goal: Predict which listeners run, in what order, and use one for many.
min: 20
v: 2
needs: dom/page-as-tree, js/functions, js/event-loop
---
A bike rental's page has a **Rent** button inside a card inside a list. All three have a click listener. How many run when you press the button?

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

An event starts at the element you touched and travels up through its parents. This is called **bubbling**.

@anatomy js What your listener is handed
card.addEventListener("click", (event) => {
  console.log(event.target, event.currentTarget);
});
== part event :: Event object | The browser builds it and passes it to your function.
== part event.target :: Target | The element where the event started.
== part event.currentTarget :: Current target | The element whose listener is running now.
@end

@word event object :: The object a listener receives, with the facts about what just happened.

## Down the path, then up

On a click, the browser first notes a **path**: the target, its parent, and so on up to `document` and `window`. Then it walks that path twice.

@pic Two trips for one click
<svg viewBox="0 0 460 250">
  <rect class="box" x="130" y="10" width="200" height="42" rx="8"/>
  <text class="code" x="230" y="36">outer</text>
  <rect class="box" x="130" y="90" width="200" height="42" rx="8"/>
  <text class="code" x="230" y="116">middle</text>
  <rect class="main" x="130" y="170" width="200" height="42" rx="8"/>
  <text class="code" x="230" y="196">inner (target)</text>
  <path d="M70 30v150"/>
  <path class="solid" d="M62 178l8 14 8-14z"/>
  <text x="70" y="232">capture</text>
  <path d="M390 200v-150"/>
  <path class="solid" d="M382 52l8-14 8 14z"/>
  <text x="390" y="232">bubble</text>
</svg>
== alt
Three boxes, outer, middle and inner. The capture trip goes down the left side from outer to inner. The bubble trip goes up the right side.
@end

The trip down is **capture** and the trip up is **bubble**. A listener waits for the trip up, unless you add it with `{ capture: true }`.

@word ~capture, capture phase :: The trip of an event from `window` down to the target, before it bubbles back up.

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

The same rule fits in a few lines of plain JavaScript. The listeners are listed in a jumbled order on purpose, and `path.toReversed()` is the path turned round.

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

@deep The exact rules
The path is fixed when the event is sent. Moving elements during a listener doesn't change it.

If an event doesn't bubble, only the target's listeners run on the way up, though capture listeners above it still run on the way down.

On one element, listeners in the same phase run in the order they were added, and adding the same function twice with the same capture setting counts once.
@end

## One listener for a whole list

Because events bubble, a list hears the clicks of everything inside it. So you don't need a listener on every button. Put one on the list and ask where the click came from. This is called **delegation**.

@pic One listener, any number of buttons
<svg viewBox="0 0 460 210">
  <rect class="main" x="80" y="10" width="300" height="46" rx="8"/>
  <text x="230" y="38">list: the only listener</text>
  <rect class="box" x="20" y="130" width="120" height="44" rx="8"/>
  <text x="80" y="157">Rent</text>
  <rect class="box" x="170" y="130" width="120" height="44" rx="8"/>
  <text x="230" y="157">Rent</text>
  <rect class="dash" x="320" y="130" width="120" height="44" rx="8"/>
  <text x="380" y="157">added later</text>
  <path d="M80 130L160 56M230 130V56M380 130L300 56"/>
  <text class="soft" x="230" y="200">clicks bubble up to it</text>
</svg>
== alt
Three buttons, one of them added later. Their clicks all bubble up to one listener on the list.
@end

A button often has something inside it, such as a `span` with an icon. Then `target` is the span. `closest` climbs from there to the button.

@anatomy js Finding the button that was meant
const button = event.target.closest("button");
if (!button) return;
== part event.target :: Start here | The exact element that was clicked.
== part .closest("button") :: Climb | Up to the first button, itself included.
== part return :: Not a button | A click elsewhere in the list does nothing.
@end

The **Add a bike** button copies the first row with `cloneNode(true)`. That copies the elements, and not their listeners.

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

A few events don't bubble, `focus` and `blur` among them. To delegate those, listen for `focusin` and `focusout`.

@word ~delegation :: One listener on a parent that handles the events of everything inside it.

## Stopping the travel or the default

You can stop two different things, and they're often mixed up. One is the event's **travel** along the path. The other is the browser's **default action**, such as following a link or sending a form.

@pic Two switches, not one
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="20" width="210" height="120" rx="12"/>
  <text class="big" x="115" y="56">travel</text>
  <text class="soft" x="115" y="86">on to the parents</text>
  <text class="code" x="115" y="120">stopPropagation()</text>
  <rect class="box" x="240" y="20" width="210" height="120" rx="12"/>
  <text class="big" x="345" y="56">default</text>
  <text class="soft" x="345" y="86">what the browser does</text>
  <text class="code" x="345" y="120">preventDefault()</text>
</svg>
== alt
stopPropagation stops the event travelling on to the parents. preventDefault cancels what the browser would do. Neither does the other's job.
@end

There's a third call, `stopImmediatePropagation()`. It also skips the listeners still waiting on the same element.

@quiz A form sits inside a clickable card. Which statements are true? Pick all that apply.
- `event.stopPropagation()` in a `submit` listener keeps the page from reloading | It only stops the event going on to the card. The form is still sent.
+ `event.preventDefault()` keeps the page from reloading, and the card still hears the event | Right. The two calls are independent.
- `return false` at the end of an `addEventListener` listener cancels the sending | The return value is ignored. It only cancels in old-style `onsubmit` handlers.
+ If a child calls `stopPropagation()`, a parent's capture listener has already run | Capture listeners above the target go first, so nothing lower down can stop them in time.
@end

Use `stopPropagation` rarely. It hides the event from every ancestor, including code you've forgotten about.

### When other code stops the event

Next you'll meet that problem. A map on the page stops its own clicks, and your menu still has to close. One of the two trips happens before the map has its say.

Keys come as `keydown` events, and `event.key` names the key, such as `'Escape'` or `'Enter'`. `element.focus()` puts the keyboard focus on an element.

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

## Taking listeners off

A listener on something that stays, such as `window` or a long-lived card, keeps running until you remove it. `removeEventListener` takes the same arguments you added it with. In the drag code below, `move()` is the page's own function that shifts the card.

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

### Let the browser do the removing

The third argument of `addEventListener` takes options. One is a `signal`: make a `new AbortController()`, pass its `signal` when adding, and `abort()` later removes every listener added with it.

@rule Listener options
| Option | Effect |
|---|---|
| `capture: true` | listen on the way down |
| `once: true` | remove it after its first run |
| `signal` | remove it when its `AbortController` is aborted |
| `passive: true` | promise not to call `preventDefault()` |
@end

`passive` lets scrolling carry on without waiting for your code. For `touchstart`, `touchmove` and `wheel`, most browsers already set it to `true` on `window`, `document` and `body`, so cancelling a scroll there needs `passive: false`.

## Events of your own

A part of your page can announce something and let others decide what to do. `new CustomEvent()` makes the event, and `dispatchEvent` sends it. A plain `new EventTarget()` is an object that can have listeners without being on a page.

@anatomy js Announcing that something was added
const news = new CustomEvent("added", { detail: "tea", bubbles: true });
cart.dispatchEvent(news);
== part "added" :: Name | What listeners ask for.
== part detail: "tea" :: Your data | Read it as `event.detail`.
== part bubbles: true :: Travel | Without it, only the target hears.
== part dispatchEvent :: Send | On the element it starts from.
@end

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
`dispatchEvent` runs the listeners **right away**, inside the call, so "after" waits for them. This differs from a click made by a person, which waits its turn in the event loop. The second `addEventListener` added nothing, since the function and the capture setting were the same.
@end

@ask
? An interviewer asks what event delegation is. What do I say?
"One listener on a parent, using bubbling and `event.target.closest` to find which child was meant. It covers children added later and keeps one function instead of hundreds."
? Do I have to remove listeners when I remove an element?
No. If nothing else holds the element, it and its listeners are cleaned up. Remove the ones on things that stay.
? Why not put `onclick="save()"` in the HTML?
It works, but it mixes behaviour into markup, allows one handler for each element, and a strict Content Security Policy blocks it.
@end

@card `event.target` or `event.currentTarget`? :: `target` is where the event started. `currentTarget` is the element whose listener is running.
@card In what order do capture and bubble listeners run? :: Capture from `window` down to the target, then bubble from the target up.
@card What's the difference between `preventDefault()` and `stopPropagation()`? :: The first cancels the browser's own action. The second stops the event travelling on.
@card Does `dispatchEvent` run listeners now or later? :: Now, before it returns.
