---
title: Events
goal: React to clicks, keys and form sends, with one listener where many would do.
min: 14
needs: dom/page-as-tree, js/functions
---
A bike rental's page has a button inside a card inside a list. Click the button and read the console. How many of the three listeners ran?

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

## One listener for a whole list

Bubbling means you don't need a listener on every button. Put one on the list and ask where the click came from. `event.target.closest('li')` starts at the element that was touched and walks up until it finds an `li`, or gives `null`. This is called **delegation**, and it also covers items added later.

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

## Stopping what the browser would do

Some events come with a default action. Sending a form loads a new page, and following a link leaves this one. `event.preventDefault()` cancels that action.

@quiz A form sits inside a clickable card. You call `event.preventDefault()` in the form's `submit` listener. What does that stop?
+ The page load that sending a form causes | Right. It cancels the browser's own action, and nothing else.
- The event travelling up to the card | That's `event.stopPropagation()`. Use it rarely: it hides the event from every parent, including ones you forgot about.
- Every other listener on the form | They still run.

@end

Keyboard events are `keydown` and `keyup`, and `event.key` says which key: `'Enter'`, `'Escape'`, `'a'`. A real `button` or `form` already answers to Enter, so you rarely listen for it yourself.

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

## Taking a listener away

@spot js The page should stop tracking the pointer when a drag ends, but it never does. Which line is to blame?
== code
function startDrag(card) {
  card.addEventListener('pointermove', (e) => move(card, e));  ~~ Adding it this way works. The trouble comes when you try to take it off.
  card.addEventListener('pointerup', () => {
    card.removeEventListener('pointermove', (e) => move(card, e)); //!!
  });
}
== why
`removeEventListener` needs the **same function**, and this is a new one that only looks alike. Keep it in a variable and pass that both times, or pass `{ signal }` from an `AbortController` when adding and call `abort()`. That removes everything added with that signal.
@end

@ask
? Do I have to remove listeners when I remove an element?
No. If nothing else holds the element, it and its listeners are cleaned up. Remove them when you listen on something that stays, such as `window` or `document`.
? Why not put `onclick="save()"` in the HTML?
It works, but it mixes behaviour into markup, allows one handler per element, and a strict Content Security Policy blocks it.
? Which events don't bubble?
`focus`, `blur`, and `mouseenter` and `mouseleave` among others. For delegation, use `focusin` and `focusout` instead of the first two.
@end

@card `event.target` or `event.currentTarget`? :: `target` is where the event started. `currentTarget` is the element whose listener is running.
@card What is event delegation? :: One listener on a parent that works out which child was used. It also covers children added later.
@card What does `preventDefault()` stop? :: The browser's own action, such as loading a page on submit. The event still bubbles.
