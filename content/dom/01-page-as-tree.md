---
title: The page as a tree
goal: Find, change, add and remove elements, and draw a list from data.
min: 14
needs: js/collections
---
A café's menu board says "Lunch". It's four o'clock, and someone needs it to say "Cake and coffee" without editing the HTML file. Press the button.

@demo html A heading you can change
== file index.html
<h1 id="title">Lunch</h1>
<ul>
  <li>Soup <span class="price">€5</span></li>
  <li>Toastie <span class="price">€6</span></li>
</ul>
<button id="swap">Afternoon menu</button>
<script src="app.js"></script>
== file app.js
const title = document.querySelector('#title');
const prices = document.querySelectorAll('.price');
console.log(prices.length, 'prices found');

document.querySelector('#swap').addEventListener('click', () => {
  title.textContent = 'Cake and coffee';
});
== tests
test('the script finds both prices and changes the heading', async () => {
  expect(logs()).toContain('2 prices found');
  await user.click(screen.getByRole('button'));
  expect($('h1')).toHaveTextContent('Cake and coffee');
});
== why
The browser reads your HTML once and builds a **tree** of objects from it, called the **DOM** (Document Object Model). JavaScript changes the objects, and the screen follows. The file on disk stays as it was.
@end

Every element is an object with a parent and children. You find one with a CSS selector, then read or set its properties.

@quiz A page has three elements with the class `price`. What does `document.querySelector('.price')` give you?
- A list of all three | That's `querySelectorAll`. It returns a list you can loop over with `for...of` or `forEach`.
+ The first one in the page | Right. And if nothing matches, you get `null`. Reading a property of `null` is the error "Cannot read properties of null", which usually means a typo in the selector or a script that ran too early.
- The last one in the page | It searches from the top and stops at the first match.

@end

To change how something looks, add or remove a **class** and let CSS do the styling: `element.classList.add('open')` or `.remove('open')`. To add words after what an element already holds, use `element.append(' today')`. To keep a small fact on an element, use a `data-` attribute. `data-stock="0"` in HTML is `element.dataset.stock` in JavaScript, and it's always a string.

@web html Mark what's sold out
The kitchen keeps the stock count on each dish. Give every dish with **0** left the class `sold-out`, and add the words **sold out** to the end of its line. Dishes with stock stay as they are.
== file app.js
const dishes = document.querySelectorAll('#menu li');

for (const dish of dishes) {
  console.log(dish.dataset.stock);
}
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Today</h1>
<ul id="menu">
  <li data-stock="4">Leek soup</li>
  <li data-stock="0">Cheese toastie</li>
  <li data-stock="10">Lemon cake</li>
  <li data-stock="0">Flat bread</li>
</ul>
<script src="app.js"></script>
== file style.css
.sold-out { color: #6b6f76; text-decoration: line-through; }
== solve app.js
const dishes = document.querySelectorAll('#menu li');

for (const dish of dishes) {
  if (Number(dish.dataset.stock) === 0) {
    dish.classList.add('sold-out');
    dish.append(' (sold out)');
  }
}
== wrong app.js | replacing the whole text, so the dish loses its name
const dishes = document.querySelectorAll('#menu li');

for (const dish of dishes) {
  if (dish.dataset.stock === '0') {
    dish.classList.add('sold-out');
    dish.textContent = 'sold out';
  }
}
== wrong app.js | comparing the string from dataset with a number
const dishes = document.querySelectorAll('#menu li');

for (const dish of dishes) {
  if (dish.dataset.stock === 0) {
    dish.classList.add('sold-out');
    dish.append(' (sold out)');
  }
}
== tests
test('the two empty dishes get the class sold-out', () => {
  const marked = $$('#menu li.sold-out').map((li) => li.textContent);
  expect(marked).toHaveLength(2);
  expect(marked[0]).toContain('Cheese toastie');
  expect(marked[1]).toContain('Flat bread');
});
test('they keep their names and say sold out', () => {
  expect($$('#menu li')[1]).toHaveTextContent(/Cheese toastie.*sold out/i);
  expect($$('#menu li')[3]).toHaveTextContent(/Flat bread.*sold out/i);
});
test('dishes in stock are left alone', () => {
  expect($$('#menu li')[0].textContent.trim()).toBe('Leek soup');
  expect($$('#menu li')[2]).not.toHaveClass('sold-out');
});
== hint
`dataset.stock` is text. `'0' === 0` is false, so turn it into a number first, or compare with `'0'`.
== hint
`dish.classList.add('sold-out')` adds the class. `dish.append(' (sold out)')` adds text after what's already there.
== why
The class says what's true about the dish, and `style.css` decides how that looks. The words matter too: a line through text isn't read out by every screen reader.
@end

## Drawing a list from data

Real menus come from data. A common first try builds a string of HTML with `map` and puts it in `innerHTML`.

@predict js What does this print?
const dishes = ['Soup', 'Cake'];
const html = '<ul>' + dishes.map((d) => `<li>${d}</li>`) + '</ul>';
console.log(html);
== options
<ul><li>Soup</li><li>Cake</li></ul>
<ul><li>Soup</li>,<li>Cake</li></ul>
<ul>[object Array]</ul>
== output
<ul><li>Soup</li>,<li>Cake</li></ul>
== why
An array turned into text puts commas between its items, and they show up on the page. `.join('')` fixes that, but the bigger problem is that `innerHTML` reads your data **as HTML**. A dish named `<b>` would become a tag, and worse things can too.
@end

The safer habit is to create elements and set their `textContent`. Text stays text.

```js
list.replaceChildren();   // empties the list
const li = document.createElement('li');
li.textContent = dish.name;
list.append(li);          // element.remove() takes one away
```

@web html A menu drawn from data
Write `render(items)` so the list shows one `<li>` per dish, with its name and then its price. The two buttons call it with all dishes or the vegan ones. Pressing them must never leave old lines behind.
== file app.js
const dishes = [
  { name: 'Leek soup', price: 5, vegan: true },
  { name: 'Cheese toastie', price: 6, vegan: false },
  { name: 'Bean chilli <mild>', price: 7, vegan: true },
];
const list = document.querySelector('#menu');

function render(items) {
  // your code
}

document.querySelector('#all').addEventListener('click', () => render(dishes));
document.querySelector('#vegan').addEventListener('click', () => render(dishes.filter((d) => d.vegan)));
render(dishes);
== file index.html
<h1>Menu</h1>
<button id="all">Everything</button>
<button id="vegan">Vegan only</button>
<ul id="menu"></ul>
<script src="app.js"></script>
== solve app.js
const dishes = [
  { name: 'Leek soup', price: 5, vegan: true },
  { name: 'Cheese toastie', price: 6, vegan: false },
  { name: 'Bean chilli <mild>', price: 7, vegan: true },
];
const list = document.querySelector('#menu');

function render(items) {
  list.replaceChildren(
    ...items.map((dish) => {
      const li = document.createElement('li');
      li.textContent = `${dish.name}, €${dish.price}`;
      return li;
    }),
  );
}

document.querySelector('#all').addEventListener('click', () => render(dishes));
document.querySelector('#vegan').addEventListener('click', () => render(dishes.filter((d) => d.vegan)));
render(dishes);
== wrong app.js | adding to the list without clearing it first
const dishes = [
  { name: 'Leek soup', price: 5, vegan: true },
  { name: 'Cheese toastie', price: 6, vegan: false },
  { name: 'Bean chilli <mild>', price: 7, vegan: true },
];
const list = document.querySelector('#menu');

function render(items) {
  for (const dish of items) {
    const li = document.createElement('li');
    li.textContent = `${dish.name}, €${dish.price}`;
    list.append(li);
  }
}

document.querySelector('#all').addEventListener('click', () => render(dishes));
document.querySelector('#vegan').addEventListener('click', () => render(dishes.filter((d) => d.vegan)));
render(dishes);
== wrong app.js | putting data into innerHTML, so part of a name is read as a tag
const dishes = [
  { name: 'Leek soup', price: 5, vegan: true },
  { name: 'Cheese toastie', price: 6, vegan: false },
  { name: 'Bean chilli <mild>', price: 7, vegan: true },
];
const list = document.querySelector('#menu');

function render(items) {
  list.innerHTML = items.map((d) => `<li>${d.name}, €${d.price}</li>`).join('');
}

document.querySelector('#all').addEventListener('click', () => render(dishes));
document.querySelector('#vegan').addEventListener('click', () => render(dishes.filter((d) => d.vegan)));
render(dishes);
== tests
test('one line per dish, with name and price', () => {
  expect($$('#menu li')).toHaveLength(3);
  expect($$('#menu li')[0]).toHaveTextContent(/Leek soup.*5/);
});
test('a name with < and > shows exactly as written', () => {
  expect($$('#menu li')[2]).toHaveTextContent('Bean chilli <mild>');
});
test('switching filters leaves no old lines', async () => {
  await user.click(screen.getByRole('button', { name: 'Vegan only' }));
  expect($$('#menu li')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Everything' }));
  await user.click(screen.getByRole('button', { name: 'Everything' }));
  expect($$('#menu li')).toHaveLength(3);
});
== hint
Start `render` by emptying the list: `list.replaceChildren()`.
== hint
Loop over `items`. For each, `createElement('li')`, set `textContent`, then `list.append(li)`.
== why
`render` makes the screen match the data, whatever was there before. React, Vue and the rest are built around the same idea, and they also work out which elements can be kept.
@end

@spot js One line wipes what a customer has typed into the notes box. Which?
== code
const order = document.querySelector('#order');
// #order already holds: <label>Notes <input></label>
function addLine(name) {
  const count = order.querySelectorAll('p').length;  ~~ Reading the page changes nothing.
  order.innerHTML += '<p></p>'; //!!
  order.lastElementChild.textContent = `${count + 1}. ${name}`;  ~~ textContent on the new paragraph only touches that paragraph.
}
== why
`innerHTML +=` turns the whole box into a string, then builds **every** element again from it. The new input is empty, and any listeners on the old elements are gone. `order.append(document.createElement('p'))` leaves the others alone.
@end

@ask
? Why does `querySelector` return `null` when the element is right there in my HTML?
Most often the script ran before the browser reached that element. Put the script at the end of the body, or load it with `defer` or `type="module"`. Otherwise check the selector for a missing `.` or `#`.
? Is `innerHTML` always wrong?
No. With a fixed string that you wrote, it's fine. The danger is putting anything into it that came from a person or a server. The safety lesson on this line shows why.
? Isn't rebuilding the whole list slow?
Not for tens or hundreds of items. It does lose focus and selection inside the list, so for a list people type into, change only what changed.
@end

@card `textContent` or `innerHTML` for a name someone typed? :: `textContent`. It treats the value as text. `innerHTML` reads it as HTML.
@card What does `querySelector` return when nothing matches? :: `null`.
@card Why clear a list before drawing it again? :: So the screen matches the data, with no old items left over.
