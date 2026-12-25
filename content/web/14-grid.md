---
title: Grid
goal: Lay out rows and columns together, from a card gallery to a whole page.
min: 16
needs: web/flexbox
---
A flex row arranges items along one line. **Grid** lets you draw the columns first and then put things into them, so edges line up across rows.

```css
.shop {
  display: grid;
  grid-template-columns: 200px 1fr 2fr;
  gap: 20px;
}
```

`fr` means a share of the space that's left over.

@quiz That grid is 840px wide. How wide is the last column?
- 560px | That's two thirds of 840. The fixed column and the gaps come out first.
+ 400px | Right. 840, minus 200, minus two gaps of 20, leaves 600. It splits into three shares, and the last takes two.
- 420px | That's half of 840. `fr` shares only what remains.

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

`repeat(auto-fit, minmax(14rem, 1fr))` means: make as many columns as fit, each at least 14rem, and share what's left. No media query needed. To place a single item, say which lines it runs between: `grid-column: 1 / -1` goes from the first line to the last.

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
? Why did my `1fr` columns come out unequal?
`1fr` won't shrink a column below its content. A long word or wide image makes its column bigger. Write `minmax(0, 1fr)` to force equal shares, and let the content wrap or scroll.
? Can a card's insides line up with the next card's?
Yes, with `subgrid`: the card borrows rows from the outer grid, so titles and buttons align across cards. All current major browsers support it.
? What are the numbers in `grid-column: 2 / 4`?
Grid lines, not columns. Line 1 is the left edge. So this starts at the second line and ends at the fourth, covering two columns.
@end

@card What does `1fr 2fr` share out? :: The space left after fixed columns and gaps, one part to two.
@card How do you get as many columns as fit, without media queries? :: `repeat(auto-fit, minmax(14rem, 1fr))`, with your own minimum.
@card How do you make an item span every column? :: `grid-column: 1 / -1`.
@card Grid or flex: what's the test? :: Should things line up across and down? Grid. One line sized by its content? Flex.
