---
title: The page as a tree
goal: Walk from one element to another, read it correctly, and change a page without rebuilding it.
min: 20
v: 2
needs: js/collections
---
A bakery's counter screen has a **Sold out** button on every line. Press one, and only that line is crossed out. The same few lines of code serve every button.

@demo html One function, three buttons
Press any **Sold out** button.
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Today</h1>
<ul>
  <li>Rye loaf <button>Sold out</button></li>
  <li>Cardamom bun <button>Sold out</button></li>
  <li>Focaccia <button>Sold out</button></li>
</ul>
<script src="app.js"></script>
== file style.css
.gone { text-decoration: line-through; color: #6b6f76; }
== file app.js
for (const button of document.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    button.parentElement.classList.add('gone');
  });
}
== tests
test('a button crosses out its own line only', async () => {
  await user.click(screen.getAllByRole('button')[1]);
  expect($$('li')[1]).toHaveClass('gone');
  expect($$('li.gone')).toHaveLength(1);
});
== why
Each button asks for its `parentElement`, the element directly around it, which is its own line. No ids and no searching the whole page.
@end

### The browser keeps a tree

The browser reads your HTML once and builds an object for every element. Each object knows what's around it and inside it. Together they're the **DOM**, short for Document Object Model. Your code changes these objects and the screen follows. The HTML file stays as it was.

@nest What's inside what, on the bakery screen
<ul>
  <li>Rye loaf <button>Sold out</button></li>
  <li>Cardamom bun <button>Sold out</button></li>
</ul>
@end

@word DOM :: The tree of objects the browser builds from your HTML, which your code reads and changes.

## More in it than your tags

Each thing in the tree is a **node**. A tag becomes an element node, and the words between tags become a **text node**. A comment becomes a node too.

The line breaks and spaces you indent with are text as well, and the browser keeps them.

@pic A short list, as the browser holds it
<svg viewBox="0 0 460 210">
  <rect class="main" x="185" y="10" width="90" height="40" rx="8"/>
  <text class="code" x="230" y="35">ul</text>
  <path d="M230 50v20M46 70h368M46 70v30M138 70v30M230 70v30M322 70v30M414 70v30"/>
  <rect class="dash" x="10" y="100" width="72" height="40" rx="8"/>
  <text class="soft" x="46" y="125">break</text>
  <rect class="main" x="102" y="100" width="72" height="40" rx="8"/>
  <text class="code" x="138" y="125">li</text>
  <rect class="dash" x="194" y="100" width="72" height="40" rx="8"/>
  <text class="soft" x="230" y="125">break</text>
  <rect class="main" x="286" y="100" width="72" height="40" rx="8"/>
  <text class="code" x="322" y="125">li</text>
  <rect class="dash" x="378" y="100" width="72" height="40" rx="8"/>
  <text class="soft" x="414" y="125">break</text>
  <path d="M138 140v20M322 140v20"/>
  <rect class="box" x="102" y="160" width="72" height="38" rx="8"/>
  <text x="138" y="184">Tea</text>
  <rect class="box" x="286" y="160" width="72" height="38" rx="8"/>
  <text x="322" y="184">Coffee</text>
</svg>
== alt
A ul with five children: a line break, an li, a line break, an li and a line break. Each li has one text child, Tea or Coffee.
@end

So there are two ways to ask for what's inside: `childNodes` gives every node, and `children` gives the elements only.

@quiz The HTML is `<ul>`, a new line, `<li>Tea</li>`, a new line, `<li>Coffee</li>`, a new line, `</ul>`. How long is `ul.childNodes`?
- 2 | That's `ul.children`, which counts elements only. `childNodes` counts the line breaks as well.
+ 5 | Text, `li`, text, `li`, text. Each line break with its spaces is one text node.
- 4 | There are three gaps: before the first item, between the two and after the last.
@end

You nearly always want elements. That's why the names to use have "Element" in them or give elements only. `nextSibling` can hand you a blank piece of text, and `nextElementSibling` gives the next element.

@word ~node, nodes :: One thing in the tree: an element, a piece of text or a comment.

## Walking from one element to another

From any element you can step up, down or sideways. A **sibling** is an element with the same parent.

@pic The steps from one list line
<svg viewBox="0 0 460 250">
  <rect class="box" x="120" y="10" width="220" height="40" rx="8"/>
  <text class="code" x="230" y="35">parentElement</text>
  <path d="M230 50v44"/>
  <rect class="box" x="10" y="94" width="130" height="62" rx="8"/>
  <text class="code" x="75" y="120">previous</text>
  <text class="soft" x="75" y="142">sibling</text>
  <rect class="main" x="165" y="94" width="130" height="62" rx="8"/>
  <text class="code" x="230" y="130">this li</text>
  <rect class="box" x="320" y="94" width="130" height="62" rx="8"/>
  <text class="code" x="385" y="120">next</text>
  <text class="soft" x="385" y="142">sibling</text>
  <path d="M140 125h25M295 125h25M230 156v44"/>
  <rect class="box" x="120" y="200" width="220" height="40" rx="8"/>
  <text class="code" x="230" y="225">children</text>
</svg>
== alt
An li in the middle. Above it is its parentElement, to the left and right its previous and next sibling, and below it its children.
@end

`closest` goes further up. `price.closest('li')` starts at `price` itself and climbs until an element matches the selector. It climbs through **ancestors**: the parent, the parent's parent and so on.

@rule Ways to get from here to there
| You write | You get | If there's none |
|---|---|---|
| `box.querySelector(css)` | the first match inside `box` | `null` |
| `box.querySelectorAll(css)` | all matches inside `box` | an empty list |
| `el.closest(css)` | `el` or its nearest matching ancestor | `null` |
| `el.matches(css)` | whether `el` itself matches | `false` |
| `el.parentElement` | one step up | `null` |
| `el.previousElementSibling`, `el.nextElementSibling` | the neighbour | `null` |
@end

@word ancestor, ancestors :: An element somewhere above another one: its parent, or its parent's parent, and so on.

### Small facts on an element

An attribute starting with `data-` holds your own fact about an element. `data-stock="0"` in HTML is `element.dataset.stock` in JavaScript, always a string. Dashes turn into capitals, so `data-max-price` is `dataset.maxPrice`.

`element.append(' today')` adds text after what's already inside.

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

## Lists that change while you hold them

`querySelectorAll` gives a list that's fixed at the moment you ask. It's called a **NodeList**. `children` and `getElementsByClassName` give a list that's **live**: it changes whenever the tree does.

@pic After a third li is added
<svg viewBox="0 0 460 170">
  <text class="code" x="115" y="28">querySelectorAll</text>
  <rect class="box" x="10" y="44" width="210" height="76" rx="10"/>
  <rect class="main" x="24" y="62" width="50" height="40" rx="6"/>
  <text x="49" y="87">A</text>
  <rect class="main" x="90" y="62" width="50" height="40" rx="6"/>
  <text x="115" y="87">B</text>
  <text class="soft" x="115" y="148">still 2: a snapshot</text>
  <text class="code" x="345" y="28">children</text>
  <rect class="box" x="240" y="44" width="210" height="76" rx="10"/>
  <rect class="main" x="254" y="62" width="50" height="40" rx="6"/>
  <text x="279" y="87">A</text>
  <rect class="main" x="320" y="62" width="50" height="40" rx="6"/>
  <text x="345" y="87">B</text>
  <rect class="mark" x="386" y="62" width="50" height="40" rx="6"/>
  <text x="411" y="87">C</text>
  <text class="soft" x="345" y="148">now 3: live</text>
</svg>
== alt
The list from querySelectorAll still holds A and B. The list from children holds A, B and the new C.
@end

Live lists cause a famous bug. This code is meant to remove every finished task.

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

With `list.querySelectorAll('.done')` the list stays put while the page changes, and all four go.

### Neither one is an array

Both have `length`, `[0]` and `for...of`. For `map` or `filter`, make a real array first with `Array.from(list)` or `[...list]`.

@quiz A list has two items. You run `const a = ul.querySelectorAll('li'); const b = ul.children;` and then append a third `li`. Which are true? Pick all that apply.
+ `b.length` is 3 | `children` is live, so it sees the new item.
+ `a.length` is still 2 | `querySelectorAll` took a snapshot. Ask again to get a fresh one.
- `a.map(...)` works because `a` is a list | A NodeList has no `map`, so this is a TypeError. Use `Array.from(a)` first.
- `a.length` is 3, since it holds the same elements | It holds references to the two elements that matched then. The third wasn't among them.
@end

@word ~live :: Said of a list that updates itself when the page changes.

@why Why these aren't arrays
The DOM is defined apart from JavaScript. Its standard describes a model that isn't tied to one language, so it names its own collection types. The live `HTMLCollection` is old, pages depend on how it behaves, and the standard itself calls it "a historical artifact".
@end

## Attribute or property

An **attribute** is text written in the HTML. A **property** is a value on the object. The browser sets the property up from the attribute, and for a form field the two then go their own ways.

@pic After Ines replaces the word in the box
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="30" width="200" height="80" rx="10"/>
  <text class="soft" x="110" y="55">the attribute</text>
  <text class="code" x="110" y="90">value="Guest"</text>
  <rect class="main" x="250" y="30" width="200" height="80" rx="10"/>
  <text class="soft" x="350" y="55">the property</text>
  <text class="code" x="350" y="90">.value "Ines"</text>
  <text class="soft" x="110" y="136">where it started</text>
  <text class="soft" x="350" y="136">what's there now</text>
</svg>
== alt
The attribute value still says Guest. The value property says Ines, which is what's in the box now.
@end

Text and style can also be asked in two ways. Type a name in the box, then press **Ask**.

@demo html Ask twice, get two answers
Type in the box, then press the button.
== file index.html
<link rel="stylesheet" href="style.css">
<p id="line">Open <span class="hidden">not today</span></p>
<label>Name <input id="name" value="Guest"></label>
<a id="link" href="menu.html" class="note">Menu</a>
<button>Ask</button>
<script src="app.js"></script>
== file style.css
.note { color: green; }
.hidden { display: none; }
== file app.js
const line = document.querySelector('#line');
const input = document.querySelector('#name');
const link = document.querySelector('#link');

document.querySelector('button').addEventListener('click', () => {
  console.log('textContent:', line.textContent);
  console.log('innerText:', line.innerText);
  console.log('attribute:', input.getAttribute('value'), '| property:', input.value);
  console.log('written:', link.getAttribute('href'), '| full:', link.href.includes('/menu.html'));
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

@rule Which question you're asking
| You want | Read |
|---|---|
| all the text in the tree, hidden or not | `textContent` |
| the text as CSS draws it | `innerText` |
| what the field holds now | `.value`, `.checked` |
| what the HTML said | `getAttribute(...)` |
| the style CSS ends up using | `getComputedStyle(el)` |
@end

`el.style.color` only sees the element's own `style`, so it's often empty. Prefer `textContent` unless you need the words as they appear, because `innerText` has to work out the styles to answer.

## Move and keep, don't rebuild

An element has one parent. Append one that's already on the page and it **moves**, with its listeners and whatever was typed into it. `other.before(el)` and `other.after(el)` move it beside a neighbour.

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

### Redrawing throws things away

Your `render` function from earlier empties the list and builds it again. Anything that lived only in the old elements is lost: typed text, ticked boxes, the cursor. `innerHTML +=` does the same, although it looks like adding.

When a row holds something a person typed, give it an **id** from the data. Then you can tell which rows to keep.

@pic Matching old rows to new data by id
<svg viewBox="0 0 460 220">
  <text class="soft" x="90" y="24">on the page</text>
  <text class="soft" x="370" y="24">new data</text>
  <rect class="good" x="20" y="40" width="140" height="40" rx="8"/>
  <text x="90" y="65">id 1, noted</text>
  <rect class="bad" x="20" y="100" width="140" height="40" rx="8"/>
  <text x="90" y="125">id 2</text>
  <rect class="box" x="300" y="40" width="140" height="40" rx="8"/>
  <text x="370" y="65">id 3</text>
  <rect class="box" x="300" y="100" width="140" height="40" rx="8"/>
  <text x="370" y="125">id 1</text>
  <path d="M160 66L300 114"/>
  <text x="90" y="170">gone: remove it</text>
  <text x="370" y="170">new: make it</text>
  <text class="soft" x="230" y="204">the line: keep the row, change its words</text>
</svg>
== alt
The old row with id 1 matches id 1 in the new data and is kept. The old row with id 2 has no match and is removed. Id 3 is new and gets a row made.
@end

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
  for (const order of orders) {
    const li = list.querySelector(`li[data-id="${order.id}"]`) ?? makeRow(order);
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    list.append(li);
  }
  const ids = orders.map((order) => `${order.id}`);
  for (const li of Array.from(list.children)) {
    if (!ids.includes(li.dataset.id)) li.remove();
  }
}

document.querySelector('#news').addEventListener('click', () => render(updates[1]));
render(updates[0]);
== wrong app.js | looking for a number among the strings from dataset, so every row is removed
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
  for (const order of orders) {
    const li = list.querySelector(`li[data-id="${order.id}"]`) ?? makeRow(order);
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    list.append(li);
  }
  const ids = orders.map((order) => order.id);
  for (const li of Array.from(list.children)) {
    if (!ids.includes(li.dataset.id)) li.remove();
  }
}

document.querySelector('#news').addEventListener('click', () => render(updates[1]));
render(updates[0]);
== wrong app.js | keeping and adding rows but never removing the ones that have gone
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
  for (const order of orders) {
    const li = list.querySelector(`li[data-id="${order.id}"]`) ?? makeRow(order);
    li.querySelector('span').textContent = `Table ${order.table}: ${order.state}`;
    list.append(li);
  }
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
Before making a row, look for one you have: `list.querySelector(`li[data-id="${order.id}"]`)`. `??` covers the case where there's none.
== hint
Appending a row that's already there moves it to the end, so appending in data order sorts the list.
== hint
Afterwards, remove every row whose `dataset.id` isn't among the ids in the data. `dataset` gives strings, so compare strings.
== why
The id says which row is which between one drawing and the next. React's `key` does the same job. One thing this doesn't keep is the cursor: moving an element takes the focus off it, so a careful app moves only rows that are out of place.
@end

@ask
? Is `innerHTML` always wrong?
No. With a fixed string that you wrote, it's fine. The danger is putting anything into it that came from a person or a server.
? Isn't rebuilding the whole list slow?
Not for tens of items. The real cost is losing typed text, focus and selection, so for a list people type into, change only what changed.
? A script in the head finds `null` for an element that's on the page. Why?
It ran before the browser had read that far. Load it with `type="module"` or `defer`, and it waits until the whole page has been read.
@end

@card Which is live, `querySelectorAll(...)` or `element.children`? :: `children`. The result of `querySelectorAll` is fixed when you ask.
@card What happens when you append an element that's already on the page? :: It moves. An element has one parent.
@card What's the difference between `input.value` and `input.getAttribute('value')`? :: The property is what the field holds now. The attribute is what the HTML said at the start.
