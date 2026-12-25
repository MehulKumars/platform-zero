---
title: Grid
goal: Lay out rows and columns and predict track sizes and item places.
min: 30
needs: web/flexbox
---
A flex row sizes one line at a time, so two rows of cards have no reason to line up. **Grid** works the other way round. You describe the columns and rows first, and the items share them.

```css
.shop {
  display: grid;
  grid-template-columns: 200px 1fr 2fr;
  gap: 20px;
}
```

Each column or row is a **track**. The edges between tracks are **lines**, numbered from 1. One box where a row crosses a column is a **cell**, and a rectangle of cells is an **area**.

`fr` means one share of the space that's left over.

@quiz That grid is 840px wide. How wide is the last column?
- 560px | That's two thirds of 840. The fixed column and the gaps come out first.
+ 400px | Right. 840, minus 200, minus two gaps of 20, leaves 600. It splits into three shares, and the last takes two.
- 420px | That's half of 840. `fr` shares only what remains.

@end

## How the track sizes are decided

Two words from the flexbox lesson matter here. **min-content** is the narrowest something can be without spilling, about its longest word. **max-content** is its width with nothing wrapped.

@rule How grid sizes its columns
1. Take away the gaps and the fixed tracks, such as `200px`.
2. Size the content tracks from what's in them. `min-content` and `max-content` mean what they say. `auto` takes something between the two, as room allows. `fit-content(12rem)` is like `max-content` but stops growing at 12rem (or at min-content, if that's bigger).
3. Divide what's left by the total of the `fr` numbers. That's the size of `1fr`. If the total is below 1, divide by 1 instead.
4. Check each `fr` track against its **minimum**. A plain `1fr` means `minmax(auto, 1fr)`, and here `auto` is the min-content of the items. A track whose share is smaller gets its minimum, is treated as fixed, and step 3 is done again for the others.
5. If there are no `fr` tracks, `auto` tracks stretch to use any space still left.

`minmax(a, b)` makes a track at least `a` and at most `b`. Rows follow the same steps with heights.
@end

@walk css A long word in the middle column
The same grid as above, but the middle column now holds a part number that can't wrap and is 290px wide.
== code
.shop {
  width: 840px;
  grid-template-columns: 200px 1fr 2fr;
  gap: 20px;
}
== step 3 4
| left = 840 - 200 - 2 × 20 = 600
Fixed tracks and gaps come out first.
== step 3
| 1fr = 600 ÷ 3 = 200
A first attempt: the middle gets 200px and the last gets 400px.
== step 3
| ask: The part number needs 290px. How wide is the last column now? :: 310px | 400px | 220px
| middle = 290
200 is below the middle track's minimum of 290. So the middle track is set to 290 and leaves the sharing.
== step 3
| 1fr = (600 - 290) ÷ 2 = 155
| last = 2 × 155 = 310
Only the last track is left, with a factor of 2. It gets all 310px. It's no longer twice the middle one.
@end

So `1fr` columns are equal only while everything fits in its share. If you need them equal whatever happens, write `minmax(0, 1fr)`. The minimum is then 0, and a long word spills out unless you let it wrap, scroll or be cut off.

@why Why a track respects its content
The safe default is that nothing overlaps. A column narrower than its longest word would draw that word across its neighbour.

Flexbox made the same choice with `min-width: auto`. You pay for it with columns that are sometimes unequal for a reason that's hard to see.
@end

## Naming the areas

For a page layout you can draw the grid in words. Each string is a row, and each name in it is a cell. Give an element `grid-area` with the same name and it fills those cells. A **media query** applies rules only when its condition holds, such as a minimum width.

@web html Lay out a library catalogue
On narrow screens, keep everything in one column. From 640px wide, put the header across the top, `main` beside a 14rem `aside`, and the footer across the bottom.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.page { display: grid; gap: 12px; }
.page > * { border-radius: 10px; padding: 12px 16px; }
header { background: #1d2733; color: white; font-weight: 700; }
main { background: #f1f4f8; min-height: 180px; }
aside { background: #fff4d6; }
footer { border: 1px solid #ccd4dd; color: #556070; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Catalogue</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="page">
      <header>Town Library</header>
      <main>42 books match "gardening".</main>
      <aside>Filter by language or shelf.</aside>
      <footer>Open Monday to Saturday.</footer>
    </div>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.page { display: grid; gap: 12px; }
.page > * { border-radius: 10px; padding: 12px 16px; }
header { background: #1d2733; color: white; font-weight: 700; }
main { background: #f1f4f8; min-height: 180px; }
aside { background: #fff4d6; }
footer { border: 1px solid #ccd4dd; color: #556070; }

@media (min-width: 640px) {
  .page {
    grid-template-columns: 1fr 14rem;
    grid-template-areas:
      "header header"
      "main   aside"
      "footer footer";
  }
  header { grid-area: header; }
  main { grid-area: main; }
  aside { grid-area: aside; }
  footer { grid-area: footer; }
}
== wrong style.css | two columns at every width, which squeezes a phone
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.page { display: grid; gap: 12px; grid-template-columns: 1fr 14rem; grid-template-areas: "header header" "main aside" "footer footer"; }
header { grid-area: header; }
main { grid-area: main; }
aside { grid-area: aside; }
footer { grid-area: footer; }
== wrong style.css | making two columns and letting the four boxes fill them in turn
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.page { display: grid; gap: 12px; }
@media (min-width: 640px) { .page { grid-template-columns: 1fr 14rem; } }
== tests
test('main and aside are side by side, with a 14rem aside', () => {
  expect(rect('main').top).toBeCloseTo(rect('aside').top, 0);
  expect(rect('aside').left).toBeGreaterThan(rect('main').right);
  expect(rect('aside').width).toBeCloseTo(224, -0.5);
  expect(rect('main').width).toBeGreaterThan(600);
});
test('header and footer span both columns', () => {
  for (const s of ['header', 'footer']) {
    expect(rect(s).left).toBeCloseTo(rect('main').left, 0);
    expect(rect(s).right).toBeCloseTo(rect('aside').right, 0);
  }
  expect(rect('footer').top).toBeGreaterThan(rect('main').bottom);
});
test('on a phone the four boxes stack in order', async () => {
  await viewport(390);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(390));
  const tops = ['header', 'main', 'aside', 'footer'].map((s) => rect(s).top);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  for (const s of ['main', 'aside']) expect(rect(s).width).toBeGreaterThan(340);
});
== hint
Put the two columns inside `@media (min-width: 640px) { ... }`.
== hint
`grid-template-areas: "header header" "main aside" "footer footer";`
== hint
Each of the four elements needs its `grid-area`.
== why
The strings are a picture of the layout. To move the sidebar, you redraw the picture and touch no HTML. Keep the order close to the HTML order, so keyboard users aren't thrown around.
@end
@spot css The browser ignores this layout. Which line breaks it?
== code
.page {
  display: grid;
  grid-template-columns: 1fr 14rem;  ~~ Two columns, so each row string needs two names.
  grid-template-areas:
    "header header"  ~~ One name twice makes the header span both columns.
    "main   aside"  ~~ Extra spaces inside a string are allowed, and help line things up.
    "footer"; /*!! */
}
== why
Every row string needs the same number of cells, and each area must form a rectangle. Break either rule and the whole property is dropped. A dot, `.`, stands for an empty cell.
@end
## Galleries that fit themselves

`repeat(3, 1fr)` is short for `1fr 1fr 1fr`. In place of the number you can write `auto-fill` or `auto-fit`, and the browser counts the columns for you.

`repeat(auto-fit, minmax(200px, 1fr))` in a 700px grid with a 16px gap works like this. Each column needs 200px, and each one after the first needs a gap too. Three need 632px and four would need 848px, so there are three, each (700 − 32) ÷ 3, about 222.7px.

The two words differ only when there are fewer items than columns.

@demo html auto-fit or auto-fill
There are only two items here. Change `auto-fill` to `auto-fit` and watch their width.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Fill and fit</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <div class="grid"><div>One</div><div>Two</div></div>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.grid { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); }
.grid > div { background: #e6effb; border-radius: 8px; padding: 12px; }
== tests
test('auto-fill keeps empty columns, auto-fit gives their room to the items', () => {
  const before = rect('.grid > div').width;
  expect(before).toBeLessThan(200);
  $('.grid').style.gridTemplateColumns = 'repeat(auto-fit, minmax(100px, 1fr))';
  expect(rect('.grid > div').width).toBeGreaterThan(before * 2);
});
== why
Both make as many columns as fit. `auto-fill` keeps the unused ones as empty space. `auto-fit` folds them away, so the items stretch.
@end
To place a single item, say which lines it runs between. `grid-column: 1 / -1` goes from the first line to the last, and `grid-column: span 2` covers two columns from wherever the item lands.

@web html Fill the nursery shelves
Lay the plants out in as many equal columns as fit, each at least 12rem wide. The **featured** plant spans the whole top row. It must work on a 320px phone.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
ul { list-style: none; padding: 0; margin: 0; }
li { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; }
.featured { background: #e7f1e4; border-color: #9dbd92; font-weight: 600; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Nursery</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <ul class="shelf">
      <li class="featured">Plant of the month: lavender</li>
      <li>Rosemary</li>
      <li>Thyme</li>
      <li>Mint</li>
      <li>Sage</li>
      <li>Chives</li>
    </ul>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
ul { list-style: none; padding: 0; margin: 0; }
li { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; }
.featured { background: #e7f1e4; border-color: #9dbd92; font-weight: 600; grid-column: 1 / -1; }
.shelf { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
== wrong style.css | a fixed number of columns, which is too many for a phone
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
ul { list-style: none; padding: 0; margin: 0; }
li { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; }
.featured { grid-column: 1 / -1; }
.shelf { display: grid; gap: 12px; grid-template-columns: repeat(4, 1fr); }
== wrong style.css | spanning a fixed number of columns, so the featured plant stops short
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
ul { list-style: none; padding: 0; margin: 0; }
li { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; }
.featured { grid-column: span 2; }
.shelf { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
== tests
const plants = () => $$('li:not(.featured)').map((li) => rect(li));
const perRow = () => plants().filter((r) => Math.abs(r.top - plants()[0].top) < 2).length;
test('several equal columns on a wide screen', () => {
  expect(perRow()).toBeGreaterThanOrEqual(3);
  const widths = plants().map((r) => r.width);
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(2);
  expect(widths[0]).toBeGreaterThanOrEqual(190);
});
test('the featured plant spans the whole row', async () => {
  for (const w of [1024, 720]) {
    await viewport(w);
    await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(w));
    expect(rect('.featured').width).toBeCloseTo(rect('.shelf').width, -0.5);
  }
});
test('one column on a 320px phone, with nothing sticking out', async () => {
  await viewport(320);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(320));
  expect(perRow()).toBe(1);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
== hint
On `.shelf`: `display: grid`, a `gap`, and `grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr))`.
== hint
`grid-column: 1 / -1` reaches the last line however many columns there are.
== why
One line of CSS covers every screen width. If the minimum could be wider than the screen, write `minmax(min(12rem, 100%), 1fr)` so the column can still shrink.
@end
## Where items land

You don't have to place anything. The browser does it, in a fixed order.

@rule How grid places items
1. Items given **both** a row and a column go exactly there. They may overlap.
2. Items given only a row go into the first free columns of that row.
3. All the others are placed in HTML order. A **cursor** starts at the top left and moves right, then down, to the first gap the item fits. It never goes back.
4. `grid-auto-flow: dense` lets the search start from the top for every item, so later small items fill earlier holes.

Rows you didn't declare are created as needed. They're **implicit** rows, sized by `grid-auto-rows`, which is `auto` unless you set it. Negative line numbers count back from the end of the rows and columns you **did** declare, the explicit grid.
@end

@walk css Seven items, three columns
Items A to G come in that order in the HTML.
== code
.grid { grid-template-columns: repeat(3, 1fr); }
.c    { grid-column: span 2; }
.f    { grid-column: 3; grid-row: 2; }
== step 3
| row Row 1: . | . | .
| row Row 2: . | . | F
F has both a row and a column, so it's placed before all the others.
== step 1
| row Row 1: A | B | .
A and B take the first two cells.
== step 2
| row Row 2: C | C | F
C needs two cells side by side. Row 1 has only one left, so the cursor moves to row 2.
== step
| ask: Where does D go? :: Row 3, column 1 | Row 1, column 3 | Row 2, column 3
| row Row 3: D | . | .
The cursor is after C. The next cell holds F, so D goes to row 3. The hole in row 1 is behind the cursor.
== step
| row Row 3: D | E | G
E and G fill the rest. Row 1, column 3 stays empty. With `dense`, D would have filled it.
@end

`dense` closes holes by showing items in a different order from the HTML. Keyboard and screen reader users still follow the HTML, so use it for things like photo walls, where order means nothing.

@quiz A grid has `grid-template-columns: repeat(2, 1fr)` and no `grid-template-rows`. It holds six cards, so there are three rows. A sidebar also gets `grid-row: 1 / -1`. Does it run down all three rows?
- Yes, `-1` is always the last line | It's the last line of the **explicit** grid. All three rows here are implicit.
+ No, it covers only the first row | Right. With no rows declared, the explicit grid has one row line, so `-1` points back at the top and the browser gives the item one row.
- No, the whole declaration is dropped as an error | It's valid CSS. It only means less than you'd hope.

@end

## Lining up inside the cells

By default an item stretches to fill its area. `justify-items` moves items across inside their cells and `align-items` moves them up and down. `place-items: center` sets both. `justify-content` is different: it moves the **whole set of columns** when they're narrower than the grid.

Two items can also share cells. The later one in the HTML paints on top, which gives you overlays without `position`.

@web html A caption over a photo
Lay the caption across the bottom of the photo, the same width as the photo. Don't use `position`.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 16px; }
figure { margin: 0; max-width: 360px; }
.photo { height: 220px; background: linear-gradient(160deg, #9fc3e0, #41618a); }
figcaption { background: rgb(0 0 0 / 0.65); color: white; padding: 8px 12px; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<figure>
  <div class="photo" role="img" aria-label="A harbour at dusk"></div>
  <figcaption>The north harbour, seen from the lighthouse steps.</figcaption>
</figure>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 16px; }
figure { margin: 0; max-width: 360px; display: grid; }
.photo { height: 220px; background: linear-gradient(160deg, #9fc3e0, #41618a); grid-area: 1 / 1; }
figcaption { background: rgb(0 0 0 / 0.65); color: white; padding: 8px 12px; grid-area: 1 / 1; align-self: end; }
== wrong style.css | sharing the cell but leaving the caption stretched, which darkens the whole photo
body { font: 16px/1.5 system-ui, sans-serif; margin: 16px; }
figure { margin: 0; max-width: 360px; display: grid; }
.photo { height: 220px; background: #41618a; grid-area: 1 / 1; }
figcaption { background: rgb(0 0 0 / 0.65); color: white; padding: 8px 12px; grid-area: 1 / 1; }
== tests
test('the caption sits along the bottom of the photo', () => {
  expect(rect('figcaption').bottom).toBeCloseTo(rect('.photo').bottom, 0);
  expect(rect('figcaption').top).toBeGreaterThan(rect('.photo').top + 100);
});
test('it is as wide as the photo', () => {
  expect(rect('figcaption').width).toBeCloseTo(rect('.photo').width, 0);
});
test('no positioning is used', () => {
  expect(css('figcaption', 'position')).toBe('static');
});
== hint
Put both children in the same cell: `grid-area: 1 / 1` means row line 1, column line 1.
== hint
The caption now covers the whole photo. `align-self: end` moves it to the bottom and lets it be only as tall as its text.
== why
The cell is as tall as the taller of the two, which is the photo. If the caption ever grew taller than the photo, the cell would grow with it, something an absolute caption can't do.
@end

## Lining up across cards

The insides of one card are invisible to the grid around it, so a two-line title in one card pushes its text lower than its neighbour's. **`subgrid`** fixes that. A card spans several rows of the outer grid and uses those rows for its own children.

```css
.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
```

@web html A dashboard that lines up
Six figures for a bakery. Under 600px show one card per row, from 600px two, and from 900px three. Within a row of cards, the titles, the numbers and the notes must each start at the same height, however long the titles are.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 16px; }
.board { display: grid; gap: 12px; }
.card { border: 1px solid #ccd4dd; border-radius: 12px; padding: 12px; }
.card h2, .card p { margin: 0; }
.card h2 { font-size: 1rem; }
.card strong { font-size: 2rem; }
.card small { color: #556070; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="board">
  <section class="card"><h2>Loaves</h2><p><strong>212</strong></p><p><small>Up on last week.</small></p></section>
  <section class="card"><h2>Orders waiting to be collected from the side door before closing</h2><p><strong>9</strong></p><p><small>Two are large.</small></p></section>
  <section class="card"><h2>Flour left</h2><p><strong>40kg</strong></p><p><small>Delivery on Friday.</small></p></section>
  <section class="card"><h2>Waste</h2><p><strong>3%</strong></p><p><small>Mostly rye.</small></p></section>
  <section class="card"><h2>Staff in today, including the two new apprentices</h2><p><strong>6</strong></p><p><small>One leaves at noon.</small></p></section>
  <section class="card"><h2>Takings</h2><p><strong>€1,840</strong></p><p><small>Card and cash.</small></p></section>
</main>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 16px; }
.board { display: grid; gap: 12px; }
.card { border: 1px solid #ccd4dd; border-radius: 12px; padding: 12px; display: grid; grid-row: span 3; grid-template-rows: subgrid; row-gap: 4px; }
.card h2, .card p { margin: 0; }
.card h2 { font-size: 1rem; }
.card strong { font-size: 2rem; }
.card small { color: #556070; }
@media (min-width: 600px) { .board { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .board { grid-template-columns: repeat(3, 1fr); } }
== wrong style.css | the right columns, but each card sizes its own rows
body { font: 16px/1.5 system-ui, sans-serif; margin: 16px; }
.board { display: grid; gap: 12px; }
.card { border: 1px solid #ccd4dd; padding: 12px; }
.card h2, .card p { margin: 0; }
.card h2 { font-size: 1rem; }
@media (min-width: 600px) { .board { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .board { grid-template-columns: repeat(3, 1fr); } }
== wrong style.css | subgrid without spanning three rows, so there is only one row to borrow
body { font: 16px/1.5 system-ui, sans-serif; margin: 16px; }
.board { display: grid; gap: 12px; }
.card { border: 1px solid #ccd4dd; padding: 12px; display: grid; grid-template-rows: subgrid; }
.card h2, .card p { margin: 0; }
.card h2 { font-size: 1rem; }
@media (min-width: 600px) { .board { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px) { .board { grid-template-columns: repeat(3, 1fr); } }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const top = (el) => el.getBoundingClientRect().top;
async function check(width, per) {
  await size(width);
  const cards = $$('.card');
  expect(cards.filter((c) => Math.abs(top(c) - top(cards[0])) < 2)).toHaveLength(per);
  for (let i = 0; i < cards.length; i += per) {
    const row = cards.slice(i, i + per);
    for (const part of ['h2', 'strong', 'small']) {
      for (const c of row) expect(top(c.querySelector(part)), 'The ' + part + ' parts should line up').toBeCloseTo(top(row[0].querySelector(part)), 0);
    }
  }
  for (const c of cards) {
    const boxes = [...c.children].map((e) => e.getBoundingClientRect());
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].top, 'The parts of a card must not overlap').toBeGreaterThanOrEqual(boxes[i - 1].bottom);
  }
}
test('one card per row at 390px', () => check(390, 1));
test('two per row, lined up, at 700px', () => check(700, 2));
test('three per row, lined up, at 960px', () => check(960, 3));
== hint
Start with the columns: one by default, then `repeat(2, 1fr)` and `repeat(3, 1fr)` inside media queries.
== hint
Each card has three children. Make the card a grid that spans three rows and takes them over with `grid-template-rows: subgrid`.
== hint
A subgrid inherits the outer `gap`. Set `row-gap` on the card if its parts look too far apart.
== why
The three rows belong to the outer grid, so the tallest title in a row of cards sets the height of the title row for all of them.
@end

@sort Grid or flex?
== buckets
Grid
Flex
== items
1 A page with header, sidebar, content and footer | Rows and columns have to agree with each other.
2 Icon and label inside a button | A short line in one direction.
1 A photo gallery with aligned rows and columns | Every column should be the same width, including on the last row.
2 A row of tags of different lengths that wraps | Each tag takes its own width.
1 A price list where names and amounts line up down the page | Lining up across rows is what grid is for.
2 A toolbar with one button pushed to the end | One line, with spare space in one place.
== why
If items should line up both across and down, use grid. If the content's own size should decide where things go along one line, use flex. A page normally uses both.
@end
@ask
? What are the numbers in `grid-column: 2 / 4`?
Grid lines, not columns. Line 1 is the left edge. So this starts at the second line and ends at the fourth, covering two columns.
? Why is my `repeat(auto-fit, minmax(20rem, 1fr))` wider than a phone?
The minimum holds even when the screen is narrower than 20rem. Write `minmax(min(20rem, 100%), 1fr)`, so the minimum is never more than the room there is.
? Does `subgrid` work everywhere?
All the current major browsers have it. Very old ones ignore it, and the cards then size their own rows, which still reads fine.
@end

@card How does grid find the size of 1fr? :: Take away gaps, fixed and content tracks, then divide what's left by the sum of the fr numbers, at least 1.
@card Why can two <code>1fr</code> columns be unequal? :: <code>1fr</code> won't go below its content. <code>minmax(0, 1fr)</code> forces equal shares.
@card Why doesn't <code>grid-row: 1 / -1</code> cover implicit rows? :: Negative lines count from the end of the explicit grid, the one you declared.
