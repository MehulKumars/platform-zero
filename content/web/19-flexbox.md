---
title: Put things in a row
goal: Line things up side by side or in a column, and space them out.
min: 18
v: 2
---
A climbing gym wants its opening times side by side: three short boxes in one line. You know that blocks stack, one under another. One declaration changes that.

@see css Three boxes, one on top of another
.row {
}
== html
<div class="row">
  <div>Monday</div>
  <div>Friday</div>
  <div>Sunday</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css The same boxes, with display: flex
.row {
  display: flex;
}
== html
<div class="row">
  <div>Monday</div>
  <div>Friday</div>
  <div>Sunday</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

This is **flexbox**. You write `display: flex` on the box **around** the things you want in a row. That outer box is now called the **container**, and each element directly inside it is an **item**. The items line up and become only as wide as their words.

@nest One container, three items
<div class="row">
  <div>Monday</div>
  <div>Friday</div>
  <div>Sunday</div>
</div>
@end

@word flexbox :: The CSS way of laying out the things inside a box in one line, across or down.
@word ~container, containers :: The box that has `display: flex` or a similar rule, and so arranges what's inside it.
@word ~item, items :: An element directly inside a flex container, such as each link in a menu that is a row.

@web html Put the prices in a row
The gym's three prices are stacked. Put them side by side.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="prices">
  <div>Day pass 12</div>
  <div>Ten visits 95</div>
  <div>One month 55</div>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.prices { border: 2px dashed #7b8ba3; padding: 8px; }
.prices > div { background: #ffd58a; border-radius: 6px; padding: 8px 12px; }
== file style.css
.prices {
}
== solve style.css
.prices {
  display: flex;
}
== wrong style.css | putting the rule on the items instead of the box around them
.prices div {
  display: flex;
}
== tests
test('the three prices are side by side', () => {
  const [a, b, c] = $$('.prices > div').map((d) => rect(d));
  expect(b.left, 'The second price should start to the right of the first').toBeGreaterThanOrEqual(a.right);
  expect(c.left).toBeGreaterThanOrEqual(b.right);
  expect(b.top).toBeCloseTo(a.top, 0);
});
test('each price is only as wide as its words', () => {
  for (const d of $$('.prices > div')) expect(rect(d).width).toBeLessThan(220);
});
== hint
The declaration goes on the container, which is the `div` with the class `prices`.
== hint
Inside `.prices { }` write `display: flex;`
== why
You told the container how to arrange its items. You didn't have to say anything to the items.
@end

## Space between and around

### Space between the items

The items are touching. `gap` puts space between them, and only between them, not at the two ends. It goes on the container.

@see css gap: 16px
.row {
  display: flex;
  gap: 16px;
}
== html
<div class="row">
  <div>Ropes</div>
  <div>Shoes</div>
  <div>Chalk</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

### Where the spare room goes

The row often has room left over. `justify-content` says where that empty room goes. With nothing written it works like `flex-start`: items at the start, room at the end.

@see css justify-content: center
.row {
  display: flex;
  gap: 8px;
  justify-content: center;
}
== html
<div class="row">
  <div>Ropes</div>
  <div>Shoes</div>
  <div>Chalk</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css justify-content: flex-end
.row {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
== html
<div class="row">
  <div>Ropes</div>
  <div>Shoes</div>
  <div>Chalk</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css justify-content: space-between
.row {
  display: flex;
  justify-content: space-between;
}
== html
<div class="row">
  <div>Ropes</div>
  <div>Shoes</div>
  <div>Chalk</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

With `space-between`, the first item sits at one end, the last at the other, and the room is shared out between them.

@spot css The links in this menu should have 20px between them, and they're touching. Which line is to blame?
== code
nav {
  display: flex;  ~~ this makes the nav a container, which is right
}
nav a {
  gap: 20px;  /*!!*/
  color: teal;  ~~ a colour for each link, nothing to do with space
}
== why
`gap` belongs on the container. Here it's on the links, and a link has no items of its own to keep apart. Move the line into the `nav` rule.
@end

## Up, middle or stretched

A row also has a height. It's as tall as its tallest item, unless something makes it taller. `align-items` says where each item sits from top to bottom. It goes on the container too.

In these pictures the row is taller than the words. With nothing written it works like `stretch`: every item is made as tall as the row.

@see css align-items: stretch
.row {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
== html
<div class="row">
  <div>Slab</div>
  <div>Steep<br>wall</div>
  <div>Cave</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { height: 110px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css align-items: flex-start
.row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
== html
<div class="row">
  <div>Slab</div>
  <div>Steep<br>wall</div>
  <div>Cave</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { height: 110px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css align-items: center
.row {
  display: flex;
  gap: 8px;
  align-items: center;
}
== html
<div class="row">
  <div>Slab</div>
  <div>Steep<br>wall</div>
  <div>Cave</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { height: 110px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@see css align-items: flex-end
.row {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}
== html
<div class="row">
  <div>Slab</div>
  <div>Steep<br>wall</div>
  <div>Cave</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { height: 110px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

The `<br>` in the middle item is a tag that starts a new line. It has no closing tag.

@quiz You want the words in a menu bar to sit halfway down the bar, and to stay at its left end. Which declaration goes on the bar, next to `display: flex`?
+ `align-items: center;` | Right. It works from top to bottom in a row, and leaves left and right alone.
- `justify-content: center;` | That moves the items to the middle from left to right.
- `text-align: center;` | That centres words inside their own box. The boxes are only as wide as the words, so nothing seems to happen.

@end

## Turn the row into a column

A container can also run downwards. Write `flex-direction: column`. The usual value is `row`.

Why use flex for a column, when blocks already stack? You get `gap`, and you can place the items.

@see css A column with a gap, items centred
.menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}
== html
<div class="menu">
  <div>Book a lesson</div>
  <div>Prices</div>
  <div>Find us</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.menu { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.menu > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

### The two directions swap

Now look which property did the centring from left to right. It was `align-items`. In a column, the two swap the directions they work in.

@pic The same two properties, turned with the container
<svg viewBox="0 0 470 250">
  <text class="code" x="110" y="22">row</text>
  <rect class="box" x="10" y="36" width="200" height="200" rx="8"/>
  <rect class="main" x="22" y="48" width="40" height="40" rx="4"/>
  <rect class="main" x="70" y="48" width="40" height="40" rx="4"/>
  <rect class="main" x="118" y="48" width="40" height="40" rx="4"/>
  <path d="M22 116h156"/>
  <path class="solid" d="M178 108l12 8-12 8z"/>
  <text class="code" x="110" y="143">justify-content</text>
  <path d="M22 156v32"/>
  <path class="solid" d="M14 188l8 12 8-12z"/>
  <text class="code" x="110" y="222">align-items</text>
  <text class="code" x="360" y="22">column</text>
  <rect class="box" x="260" y="36" width="200" height="200" rx="8"/>
  <rect class="main" x="272" y="48" width="40" height="40" rx="4"/>
  <rect class="main" x="272" y="96" width="40" height="40" rx="4"/>
  <rect class="main" x="272" y="144" width="40" height="40" rx="4"/>
  <path d="M336 48v120"/>
  <path class="solid" d="M328 168l8 12 8-12z"/>
  <text class="code start" x="272" y="222">align-items</text>
  <path d="M376 222h68"/>
  <path class="solid" d="M444 214l12 8-12 8z"/>
  <text class="code" x="404" y="112">justify-</text>
  <text class="code" x="404" y="132">content</text>
</svg>
== alt
In a row, justify-content points to the right and align-items points down. In a column, justify-content points down and align-items points to the right.
@end

| | `flex-direction: row` | `flex-direction: column` |
|---|---|---|
| `justify-content` works | left to right | top to bottom |
| `align-items` works | top to bottom | left to right |

@quiz A column has `display: flex; flex-direction: column;` and is 400px tall. Its three items should be grouped halfway down. Which declaration does it?
- `align-items: center;` | In a column that centres each item from left to right.
+ `justify-content: center;` | Right. `justify-content` works along the direction the items run, and here that's down.
- `flex-direction: center;` | `flex-direction` only takes a direction, such as `row` or `column`. The browser would skip this line.

@end

## Send one item to the far end

Site headers often have the name on the left and the links on the right. You can do that with one declaration on one item: `margin-left: auto`.

`auto` here means "take all the room that's spare". The margin grows on the left of that item and moves it, and everything after it, to the right.

@pic The spare room turns into that item's margin
<svg viewBox="0 0 470 100">
  <rect class="box" x="10" y="20" width="450" height="60" rx="8"/>
  <rect class="main" x="20" y="30" width="100" height="40" rx="4"/>
  <text x="70" y="55">Name</text>
  <rect class="main" x="128" y="30" width="80" height="40" rx="4"/>
  <text x="168" y="55">Prices</text>
  <rect class="dash" x="216" y="30" width="156" height="40" rx="4"/>
  <text class="code" x="294" y="55">margin-left</text>
  <rect class="mark" x="372" y="30" width="78" height="40" rx="4"/>
  <text x="411" y="55">Join</text>
</svg>
== alt
Name and Prices sit at the left. A wide dashed space, the left margin of Join, fills the rest of the row, and Join is at the right end.
@end

@see css margin-left: auto on the last item
.row {
  display: flex;
  gap: 8px;
}
.join {
  margin-left: auto;
}
== html
<div class="row">
  <div>Northwall</div>
  <div>Prices</div>
  <div class="join">Join</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 6px 12px; }
@end

@web html Build the gym's header
The header holds the gym's name and a `nav` with three links. Make it look like a site header:

1. Name and links in one row, with their middles level.
2. The links at the right end.
3. The links side by side with `16px` between them.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<header>
  <p class="name">Northwall</p>
  <nav>
    <a href="routes.html">Routes</a>
    <a href="prices.html">Prices</a>
    <a href="visit.html">Visit</a>
  </nav>
</header>
== lock theme.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
header { background: #e8eef7; padding: 8px 16px; }
.name { font-size: 22px; font-weight: 700; }
== file style.css
header {
}

nav {
}
== solve style.css
header {
  display: flex;
  align-items: center;
}

nav {
  display: flex;
  gap: 16px;
  margin-left: auto;
}
== wrong style.css | the header is a row, but the links are never moved to the end
header {
  display: flex;
  align-items: center;
}
nav {
  display: flex;
  gap: 16px;
}
== wrong style.css | nothing lines the name and the links up from top to bottom
header {
  display: flex;
}
nav {
  display: flex;
  gap: 16px;
  margin-left: auto;
}
== wrong style.css | the gap is on the header, so the links have none
header {
  display: flex;
  align-items: center;
  gap: 16px;
}
nav {
  margin-left: auto;
}
== tests
const mid = (s) => { const r = rect(s); return r.top + r.height / 2; };
test('the name and the links share one line, middles level', () => {
  expect(rect('nav').left).toBeGreaterThanOrEqual(rect('.name').right);
  expect(Math.abs(mid('.name') - mid('nav a')), 'Their middles should be at the same height').toBeLessThan(3);
  expect(rect('nav a').height, 'The links are stretched to the height of the header').toBeLessThan(40);
});
test('the links are at the right end', () => {
  expect(rect('header').right - rect('nav').right).toBeLessThanOrEqual(18);
});
test('the links have 16px between them', () => {
  const [a, b, c] = $$('nav a').map((x) => rect(x));
  expect(b.left - a.right).toBeCloseTo(16, 0);
  expect(c.left - b.right).toBeCloseTo(16, 0);
});
== goal
== hint
There are two containers here. The `header` arranges the name and the `nav`. The `nav` arranges its links.
== hint
`header` needs `display: flex` and `align-items: center`.
== hint
`nav` needs `display: flex`, `gap: 16px` and `margin-left: auto`.
== why
The `nav` is an item of the header and a container for its links at the same time. Most pages are built like this: rows inside rows and columns.
@end

## Build a toolbar

One more, with less help. A toolbar is a bar of small tools. This one belongs to the gym's photo page.

@web html A toolbar for the photo page
Build it from this list:

1. All four words in one row, `8px` apart.
2. `Delete` alone at the right end.
3. The words with their middles level, even though `Select` is bigger.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="toolbar">
  <span class="big">Select</span>
  <span>Share</span>
  <span>Download</span>
  <span class="delete">Delete</span>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.toolbar { background: #e8eef7; padding: 8px; }
.toolbar span { background: white; border: 1px solid #7b8ba3; border-radius: 6px; padding: 4px 10px; }
.toolbar .big { font-size: 22px; }
== file style.css

== solve style.css
.toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
}

.delete {
  margin-left: auto;
}
== wrong style.css | spreading all four apart, so Delete isn't alone at the end
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
== wrong style.css | the small words are stretched to the height of the big one
.toolbar {
  display: flex;
  gap: 8px;
}
.delete {
  margin-left: auto;
}
== tests
const items = () => $$('.toolbar span').map((x) => rect(x));
const mid = (r) => r.top + r.height / 2;
test('the first three words are in a row, 8px apart', () => {
  const [a, b, c] = items();
  expect(b.left - a.right).toBeCloseTo(8, 0);
  expect(c.left - b.right).toBeCloseTo(8, 0);
});
test('Delete is alone at the right end', () => {
  const [, , c, d] = items();
  expect(rect('.toolbar').right - d.right).toBeLessThanOrEqual(10);
  expect(d.left - c.right).toBeGreaterThan(40);
});
test('their middles are level', () => {
  const [a, b, c, d] = items();
  for (const r of [b, c, d]) expect(Math.abs(mid(r) - mid(a))).toBeLessThan(2);
  expect(b.height, 'The small words shouldn\'t be stretched').toBeLessThan(a.height);
});
== goal
== hint
The container is the element with the class `toolbar`. Start with `display: flex` there.
== hint
Add `gap: 8px` and `align-items: center`.
== hint
Give the class `delete` its own rule with `margin-left: auto`.
== why
Four declarations on the container and one on a single item. That covers most bars you'll ever build.
@end

@deep The proper names: main axis and cross axis
Documentation such as MDN names the direction the items run the **main axis**, and the direction across it the **cross axis**. `justify-content` works on the main axis and `align-items` on the cross axis. That's the whole table above in one sentence.

There are also `row-reverse` and `column-reverse`, which start from the other end. They move things on screen only. The order in your HTML, which screen readers and the keyboard follow, stays the same.
@end

@ask
? Why did my items only become as wide as their words?
In a row, a flex item starts as wide as its content. A block on its own fills the line, and inside a flex row it no longer does. The next lesson is about making items wider.
? Does `display: flex` reach the elements inside the items?
No. It arranges only the elements directly inside the container. For a row deeper down, give that box its own `display: flex`, as you did with the `nav`.
@end

@card Where does <code>display: flex</code> go, on the things you want in a row or on the box around them? :: On the box around them, the container.
@card In a flex row, what does <code>justify-content</code> do and what does <code>align-items</code> do? :: <code>justify-content</code> places items from left to right, <code>align-items</code> from top to bottom.
@card How do you move one flex item to the far right? :: Give that item <code>margin-left: auto</code>.
