---
title: The page as a tree
goal: Find, change, add and remove elements, and draw a list from data.
min: 30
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
The browser reads your HTML once and builds a **tree** of objects from it, called the **DOM** (Document Object Model). JavaScript changes the objects, and the screen follows. The file on disk stays as it was. `addEventListener` runs a function each time the button is clicked. The next lesson is about it.
@end
## The tree holds more than your tags

Each thing in the tree is a **node**. A tag becomes an **element node**. The text between tags becomes a **text node**, and a comment in your HTML becomes a comment node. So `<p>Soup <b>€5</b></p>` is an element with two children: the text `"Soup "` and the element `b`, which has a text child of its own.

Line breaks and indentation between tags are text too. The browser keeps them as text nodes, which is why two lists of an element's children exist: `childNodes` has every node, and `children` has the elements only.

@quiz How many entries does `ul.childNodes` have for this HTML? It's typed as `<ul>`, a new line, `<li>Tea</li>`, a new line, `<li>Coffee</li>`, a new line, `</ul>`.
- 2 | That's `ul.children`, which counts elements only. `childNodes` counts the line breaks as well.
+ 5 | Text, `li`, text, `li`, text. Each line break with its spaces is one text node.
- 4 | There are three gaps: before the first item, between the two and after the last.
@end

You nearly always want elements, so use `children`, `parentElement`, `nextElementSibling` and `previousElementSibling`. The versions without "Element" in the name can hand you a blank piece of text.

## Finding what you want

@rule Ways to get from here to there
| You write | You get | If there's none |
|---|---|---|
| `box.querySelector(css)` | the first match inside `box` | `null` |
| `box.querySelectorAll(css)` | a list of all matches inside `box` | an empty list |
| `el.closest(css)` | `el` itself or the nearest ancestor that matches | `null` |
| `el.matches(css)` | `true` or `false` for `el` itself | `false` |
| `el.parentElement`, `el.children` | one step up, one step down | `null`, an empty list |
| `el.nextElementSibling`, `el.previousElementSibling` | the neighbour with the same parent | `null` |

`document` can stand where `box` does, to search the whole page.
@end

`closest` searches upwards: from a price, `price.closest('li')` is the dish it belongs to.

To change how something looks, add or remove a **class** and let CSS do the styling: `element.classList.add('open')` or `.remove('open')`. `element.append(' today')` adds text after what's already there. A small fact about an element goes in a `data-` attribute. `data-stock="0"` in HTML is `element.dataset.stock` in JavaScript, and it's always a string. Dashes turn into capitals, so `data-max-price` is `dataset.maxPrice`.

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
## Some lists change while you hold them

`querySelectorAll` gives a **NodeList** that's fixed at the moment you ask. `children` and `getElementsByClassName` give an **HTMLCollection** that is **live**: it's a window onto the tree, so it changes when the tree does. `childNodes` is a NodeList, but a live one.

Neither kind is an array. Both have `length`, `[0]` and `for...of`. A NodeList has `forEach` too, and an HTMLCollection doesn't. For `map` or `filter`, make a real array first with `Array.from(list)` or `[...list]`.

@quiz A list has two items. You run `const a = ul.querySelectorAll('li'); const b = ul.children;` and then append a third `li`. Which are true? Pick all that apply.
+ `b.length` is 3 | `children` is live, so it sees the new item.
+ `a.length` is still 2 | `querySelectorAll` took a snapshot. Ask again to get a fresh one.
- `a.map(...)` works because `a` is a list | A NodeList has no `map`, so this is a TypeError. Use `Array.from(a)` first.
- `a.length` is 3, since it holds the same elements | It holds references to the two elements that matched then. The third wasn't among them.
@end

Live lists cause one famous bug. This code is meant to remove every finished task.

@walk text Removing from a live list
Four tasks, A to D, all with the class `done`.
== code
const done = list.getElementsByClassName('done');
for (let i = 0; i < done.length; i++) {
  done[i].remove();
}
== step 1
| row done: A | B | C | D
| i = not set yet
The collection shows every element that has the class right now.
== step 3
| i = 0
| row done: B | C | D
`done[0]` is A. Removing it from the page also removes it from the live collection, so B slides into position 0.
== step 3
| i = 1
| ask: Which task is removed now? :: C | B | D
`i` moved on, but the items moved too.
== step 3
| row done: B | D
`done[1]` is C. B sat at position 0 and was skipped.
== step 2
| i = 2
`2 < 2` is false, so the loop stops. B and D are still on the page. Every other item was skipped.
@end

With `for (const task of list.querySelectorAll('.done')) task.remove();` the list stays put while the page changes, and all four go.

@why Why these aren't arrays
The DOM is defined apart from JavaScript. Its standard describes a model that's not tied to one language, so it names its own collection types instead of using JavaScript's arrays. The live `HTMLCollection` is old, and pages depend on how it behaves, so it can't be changed. The standard itself calls it "a historical artifact".
@end

## Reading what's there

Several things on an element can be asked for in two ways that give two answers.

@rule Which question you're asking
| You read | It tells you |
|---|---|
| `el.textContent` | all the text in the tree under `el`, hidden or not |
| `el.innerText` | the text as it's drawn, so CSS such as `display: none` or `text-transform` changes the answer |
| `el.getAttribute('value')` | what's written in the HTML attribute |
| `input.value`, `box.checked` | what the field holds **now**, after typing or clicking |
| `link.getAttribute('href')`, `link.href` | the address as written, and the full address |
| `el.style.color` | only what's in the element's own `style` |
| `getComputedStyle(el).color` | the value CSS ends up using, from every rule |
@end

An **attribute** is text in the HTML. A **property** is a value on the object. The browser sets up the property from the attribute, and for some pairs the two then go their own ways.

@demo html Ask twice, get two answers
Type in the box, then press the button.
== file index.html
<style>.note { color: rgb(0, 128, 0); } .hidden { display: none; }</style>
<p id="line">Open <span class="hidden">not today</span></p>
<label>Name <input id="name" value="Guest"></label>
<a id="link" href="menu.html" class="note">Menu</a>
<button>Ask</button>
<script src="app.js"></script>
== file app.js
const line = document.querySelector('#line');
const input = document.querySelector('#name');
const link = document.querySelector('#link');

document.querySelector('button').addEventListener('click', () => {
  console.log('textContent:', line.textContent);
  console.log('innerText:', line.innerText);
  console.log('attribute:', input.getAttribute('value'), '| property:', input.value);
  console.log('written:', link.getAttribute('href'), '| full:', link.href.endsWith('/menu.html'));
  console.log('style:', link.style.color === '', '| computed:', getComputedStyle(link).color);
});
== tests
test('each pair answers differently', async () => {
  await user.clear(screen.getByLabelText('Name'));
  await user.type(screen.getByLabelText('Name'), 'Ines');
  await user.click(screen.getByRole('button'));
  expect(logs()).toContain('textContent: Open not today');
  expect(logs()).toContain('innerText: Open');
  expect(logs()).toContain('attribute: Guest | property: Ines');
  expect(logs()).toContain('written: menu.html | full: true');
  expect(logs()).toContain('style: true | computed: rgb(0, 128, 0)');
});
== why
Read `value` and `checked` to learn what the person did. The `value` attribute only remembers where the field started.
@end

## Adding, moving and removing

`document.createElement('li')` makes an element that isn't on the page yet. It appears when you put it somewhere: `list.append(li)` at the end, `list.prepend(li)` at the start, `other.before(li)` or `other.after(li)` beside a neighbour, `other.replaceWith(li)` instead of one. `li.remove()` takes it away.

A node has one parent. If you append an element that's already on the page, it **moves**. It keeps its listeners and whatever was typed into it, because it's the same object.

@web html Reorder the stops
A driver's route has notes typed next to each stop. Make **Up** and **Down** move a whole row by one place. A note must travel with its stop. **Up** on the first row and **Down** on the last do nothing.
== file app.js
for (const row of document.querySelectorAll('#stops li')) {
  row.querySelector('.up').addEventListener('click', () => {
    // move this row up
  });
  row.querySelector('.down').addEventListener('click', () => {
    // move this row down
  });
}
== file index.html
<ol id="stops">
  <li><span>Harbour</span> <input aria-label="Note for Harbour"> <button class="up">Up</button> <button class="down">Down</button></li>
  <li><span>Market</span> <input aria-label="Note for Market"> <button class="up">Up</button> <button class="down">Down</button></li>
  <li><span>School</span> <input aria-label="Note for School"> <button class="up">Up</button> <button class="down">Down</button></li>
</ol>
<script src="app.js"></script>
== solve app.js
for (const row of document.querySelectorAll('#stops li')) {
  row.querySelector('.up').addEventListener('click', () => {
    row.previousElementSibling?.before(row);
  });
  row.querySelector('.down').addEventListener('click', () => {
    row.nextElementSibling?.after(row);
  });
}
== wrong app.js | swapping the names, so the typed note stays behind with another stop
const swap = (a, b) => {
  if (!a || !b) return;
  const x = a.querySelector('span');
  const y = b.querySelector('span');
  [x.textContent, y.textContent] = [y.textContent, x.textContent];
};
for (const row of document.querySelectorAll('#stops li')) {
  row.querySelector('.up').addEventListener('click', () => swap(row, row.previousElementSibling));
  row.querySelector('.down').addEventListener('click', () => swap(row, row.nextElementSibling));
}
== tests
const names = () => $$('#stops li span').map((s) => s.textContent);
test('Down moves a stop one place', async () => {
  await user.click($$('.down')[0]);
  expect(names()).toEqual(['Market', 'Harbour', 'School']);
});
test('a note travels with its stop', async () => {
  await user.type(screen.getByLabelText('Note for School'), 'ring the bell');
  await user.click($$('.up')[2]);
  const second = $$('#stops li')[1];
  expect(second).toHaveTextContent('School');
  expect(second.querySelector('input')).toHaveValue('ring the bell');
});
test('the ends stay where they are', async () => {
  await user.click($$('.up')[0]);
  await user.click($$('.down')[2]);
  expect(names()).toEqual(['Harbour', 'Market', 'School']);
  await user.click($$('.down')[1]);
  expect(names()).toEqual(['Harbour', 'School', 'Market']);
});
== hint
You don't need to copy any text. Move the `li` itself.
== hint
`row.previousElementSibling` is the stop above, or `null`. `neighbour.before(row)` puts the row in front of it, and `?.` skips the call when there's no neighbour.
== why
Moving the element moves everything that belongs to it, including its two listeners. Nothing is rebuilt.
@end

## Drawing a list from data

Real menus come from data. A common first try builds a string of HTML with `map` and puts it in `innerHTML`, a property that reads a string **as HTML** and builds elements from it.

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
list.append(li);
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
`innerHTML +=` looks like it adds to the end. It reads the whole box out as a string, adds to the string, throws the old elements away and builds new ones.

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
Redrawing everything has the same cost: whatever lives only in the old elements is lost. When a row holds something the person typed, give each row an **id** from the data and change only what differs.

@web html Update the orders, keep the notes
`render(orders)` runs each time the kitchen sends news. Right now it rebuilds the list and wipes the staff's notes. Change it so a row whose `id` is already shown is **kept** and only its label changes. Add new ids, remove missing ones, and show the rows in the order of the data.
== file app.js
const updates = [
  [{ id: 1, table: 4, state: 'cooking' }, { id: 2, table: 7, state: 'cooking' }],
  [{ id: 3, table: 2, state: 'new' }, { id: 1, table: 4, state: 'ready' }],
];
const list = document.querySelector('#orders');

function makeRow(order) {
  const li = document.createElement('li');
  li.dataset.id = order.id;
  const label = document.createElement('span');
  const note = document.createElement('input');
  note.setAttribute('aria-label', `Note for table ${order.table}`);
  li.append(label, ' ', note);
  return li;
}

function render(orders) {
  list.replaceChildren();
  for (const order of orders) {
    const li = makeRow(order);
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    list.append(li);
  }
}

document.querySelector('#news').addEventListener('click', () => render(updates[1]));
render(updates[0]);
== file index.html
<button id="news">News from the kitchen</button>
<ul id="orders"></ul>
<script src="app.js"></script>
== solve app.js
const updates = [
  [{ id: 1, table: 4, state: 'cooking' }, { id: 2, table: 7, state: 'cooking' }],
  [{ id: 3, table: 2, state: 'new' }, { id: 1, table: 4, state: 'ready' }],
];
const list = document.querySelector('#orders');

function makeRow(order) {
  const li = document.createElement('li');
  li.dataset.id = order.id;
  const label = document.createElement('span');
  const note = document.createElement('input');
  note.setAttribute('aria-label', `Note for table ${order.table}`);
  li.append(label, ' ', note);
  return li;
}

function render(orders) {
  const old = new Map(Array.from(list.children, (li) => [li.dataset.id, li]));
  for (const order of orders) {
    const li = old.get(String(order.id)) ?? makeRow(order);
    old.delete(String(order.id));
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    list.append(li);
  }
  for (const li of old.values()) li.remove();
}

document.querySelector('#news').addEventListener('click', () => render(updates[1]));
render(updates[0]);
== wrong app.js | looking up a number in keys that are strings, so every row is made again
const updates = [
  [{ id: 1, table: 4, state: 'cooking' }, { id: 2, table: 7, state: 'cooking' }],
  [{ id: 3, table: 2, state: 'new' }, { id: 1, table: 4, state: 'ready' }],
];
const list = document.querySelector('#orders');

function makeRow(order) {
  const li = document.createElement('li');
  li.dataset.id = order.id;
  const note = document.createElement('input');
  note.setAttribute('aria-label', `Note for table ${order.table}`);
  li.append(document.createElement('span'), ' ', note);
  return li;
}

function render(orders) {
  const old = new Map(Array.from(list.children, (li) => [li.dataset.id, li]));
  const rows = orders.map((order) => {
    const li = old.get(order.id) ?? makeRow(order);
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    return li;
  });
  list.replaceChildren(...rows);
}

document.querySelector('#news').addEventListener('click', () => render(updates[1]));
render(updates[0]);
== tests
test('a note typed for table 4 is still there after the news', async () => {
  await user.type(screen.getByLabelText('Note for table 4'), 'no onions');
  await user.click(screen.getByRole('button'));
  expect(screen.getByLabelText('Note for table 4')).toHaveValue('no onions');
});
test('the rows match the news, in its order', async () => {
  await user.click(screen.getByRole('button'));
  expect($$('#orders span').map((s) => s.textContent)).toEqual(['Table 2: new', 'Table 4: ready']);
});
test('pressing twice adds no copies', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  expect($$('#orders li')).toHaveLength(2);
});
== hint
Before the loop, note which rows you have: a `Map` from `li.dataset.id` to the `li`.
== hint
`dataset.id` is a string, so look up `String(order.id)`. Appending a row that's already there moves it to the end, so appending in data order sorts the list.
== hint
Delete each id you use from the map. Whatever is left in it at the end has gone from the data, so remove those rows.
== why
The id says which row is which between one drawing and the next. React's `key` does the same job. One thing this doesn't keep is the cursor: moving an element takes the focus off it, so a careful app moves only rows that are out of place.
@end

## When the element isn't there yet

The browser builds the tree from the top of the file as it reads. A plain `<script>` runs the moment it's reached, so it can only find what's above it. A script with `defer` or `type="module"` waits until the whole HTML has been read.

@quiz `<script src="app.js"></script>` sits in `<head>`. Inside, `document.querySelector('#title')` gives `null`, though the page has `<h1 id="title">`. What fixes it?
+ Adding `defer` to the script tag | The script still downloads early, and runs after the tree is complete.
- Changing the selector to `'title'` | `'title'` would look for a `<title>` tag. The `#` was right.
- Using `querySelectorAll` instead | It runs at the same too-early moment and gives an empty list.
@end

So `null` can mean a wrong selector or a right one asked too soon.

@ask
? Is `innerHTML` always wrong?
No. With a fixed string that you wrote, it's fine. The danger is putting anything into it that came from a person or a server. The safety lesson in this course shows why.
? Should I use `textContent` or `innerText`?
`textContent`, unless you need the words as they appear on screen. `innerText` has to work out the styles to answer.
? Isn't rebuilding the whole list slow?
Not for tens of items. It does lose typed text, focus and selection inside the list, so for a list people type into, change only what changed.
@end

@card `textContent` or `innerHTML` for a name someone typed? :: `textContent`. It treats the value as text. `innerHTML` reads it as HTML.
@card Which is live, `querySelectorAll(...)` or `element.children`? :: `children`. The result of `querySelectorAll` is fixed when you ask.
@card What happens when you append an element that's already on the page? :: It moves. An element has one parent.
@card What's the difference between `input.value` and `input.getAttribute('value')`? :: The property is what the field holds now. The attribute is what the HTML said at the start.
