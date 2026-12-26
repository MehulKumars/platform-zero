---
title: Rows and columns with grid
goal: Lay out boxes in columns that line up and fit the space they have.
min: 18
v: 2
---
A photo club shows its members' pictures on one page. They should stand in neat columns, all the same width, like stamps in an album. You've made wrapping rows with flex, so try that first.

@see css Five photos in a wrapping flex row
.wall {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.wall > div {
  flex: 1 1 90px;
}
== html
<div class="wall">
  <div>Boats</div>
  <div>Nets</div>
  <div>Gulls</div>
  <div>Pier</div>
  <div>Fog</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { max-width: 330px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 14px 8px; text-align: center; }
@end

The two photos in the last line grew wider than the three above. Each line of a flex row shares out its own room, so nothing lines up. Here are the same five boxes with **grid**.

@see css The same five in a grid
.wall {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
== html
<div class="wall">
  <div>Boats</div>
  <div>Nets</div>
  <div>Gulls</div>
  <div>Pier</div>
  <div>Fog</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { max-width: 330px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 14px 8px; text-align: center; }
@end

@quiz In the grid, why is `Pier` exactly as wide as `Boats`?
- The two words are about the same length | The width has nothing to do with the words here.
+ They stand in the same column, and a column has one width | Right. In a grid the columns are decided for the whole box, and every line of items uses them.
- `Pier` is the fourth box | Its number decides where it goes, not how wide it is.

@end

## Say what the columns are

`display: grid` goes on the container, as with flex. Then `grid-template-columns` lists the columns, one width for each.

@anatomy css Two columns
grid-template-columns: 120px 80px;
== part grid-template-columns :: The columns | A list of column widths, read from left to right.
== part 120px :: First column | This one is 120 pixels wide.
== part 80px :: Second column | This one is 80 pixels wide.
@end

@pic Items fill the grid left to right, then start a new row
<svg viewBox="0 0 440 190">
  <text class="soft" x="140" y="22">120px</text>
  <text class="soft" x="320" y="22">80px</text>
  <rect class="box" x="50" y="34" width="360" height="146" rx="8"/>
  <rect class="main" x="60" y="44" width="160" height="56" rx="4"/>
  <text class="big" x="140" y="79">1</text>
  <rect class="main" x="260" y="44" width="120" height="56" rx="4"/>
  <text class="big" x="320" y="79">2</text>
  <rect class="main" x="60" y="114" width="160" height="56" rx="4"/>
  <text class="big" x="140" y="149">3</text>
  <rect class="dash" x="260" y="114" width="120" height="56" rx="4"/>
  <text class="soft" x="320" y="147">next</text>
</svg>
== alt
A grid with two columns. Items 1 and 2 fill the first row, item 3 starts the second row, and the next one would go beside it.
@end

A line of the grid going across is a **row**. You don't have to make rows yourself. When the columns are full, the next item starts a new one.

@word grid :: The CSS way of laying out the things inside a box in columns and rows.
@word ~column, columns :: One upright strip of a grid, from top to bottom.
@word ~row, rows :: One strip of a grid that goes across, from left to right.

@web html Three columns of 100px
The club's six labels are in one tall stack. Put them in three columns, each `100px` wide, with a `gap` of `10px`.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="wall">
  <div>Boats</div>
  <div>Nets</div>
  <div>Gulls</div>
  <div>Pier</div>
  <div>Fog</div>
  <div>Rope</div>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall > div { background: #ffd58a; border-radius: 6px; padding: 12px; }
== file style.css
.wall {
}
== solve style.css
.wall {
  display: grid;
  grid-template-columns: 100px 100px 100px;
  gap: 10px;
}
== wrong style.css | writing one width, which makes one column
.wall {
  display: grid;
  grid-template-columns: 100px;
  gap: 10px;
}
== wrong style.css | using flex, where nothing says how wide a column is
.wall {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
== tests
test('three columns of 100px', () => {
  const b = $$('.wall > div').map((d) => rect(d));
  for (const r of b) expect(r.width).toBeCloseTo(100, 0);
  expect(b[2].top).toBeCloseTo(b[0].top, 0);
  expect(b[3].top).toBeGreaterThanOrEqual(b[0].bottom);
  expect(b[3].left).toBeCloseTo(b[0].left, 0);
});
test('10px between them, across and down', () => {
  const b = $$('.wall > div').map((d) => rect(d));
  expect(b[1].left - b[0].right).toBeCloseTo(10, 0);
  expect(b[3].top - b[0].bottom).toBeCloseTo(10, 0);
});
== hint
The container needs `display: grid` and then a list of three widths.
== hint
`grid-template-columns: 100px 100px 100px;` and `gap: 10px;`
== why
Six items and three columns gave you two rows. A seventh label would start a third row on its own. `gap` works between rows and between columns.
@end

## Shares of the room

Pixel columns don't stretch with the page. The unit `fr` does. It means one share of the room that's left, much like the grow number in flex.

@see css Three equal shares
.wall {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
== html
<div class="wall">
  <div>1fr</div>
  <div>1fr</div>
  <div>1fr</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
@end

@see css A fixed column and two shares
.wall {
  display: grid;
  grid-template-columns: 90px 2fr 1fr;
  gap: 8px;
}
== html
<div class="wall">
  <div>90px</div>
  <div>2fr</div>
  <div>1fr</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
@end

### How the widths are worked out

Fixed columns and gaps are taken out first. What's left is divided into shares.

@pic A grid 620px wide with columns 200px 1fr 3fr and a 10px gap
<svg viewBox="0 0 470 130">
  <rect class="box" x="10" y="34" width="140" height="54" rx="4"/>
  <text class="code" x="80" y="67">200px</text>
  <rect class="dash" x="150" y="34" width="10" height="54"/>
  <rect class="main" x="160" y="34" width="70" height="54" rx="4"/>
  <text class="code" x="195" y="67">1fr</text>
  <rect class="dash" x="230" y="34" width="10" height="54"/>
  <rect class="main" x="240" y="34" width="210" height="54" rx="4"/>
  <text class="code" x="345" y="67">3fr</text>
  <text class="soft" x="80" y="112">fixed</text>
  <text class="soft" x="195" y="112">100px</text>
  <text class="soft" x="345" y="112">300px</text>
  <text class="soft" x="230" y="20">gaps of 10px each</text>
</svg>
== alt
The first column is 200px. After the two gaps, 400px are left. The column with 1fr gets 100px and the column with 3fr gets 300px.
@end

The sum is 620 minus 200, minus two gaps of 10, which leaves 400. There are four shares, so one `fr` is 100px.

@quiz A grid is 500px wide, with no gap, and `grid-template-columns: 100px 1fr 1fr`. How wide is the last column?
- 250px | That's half of the whole width. The fixed 100px comes out first.
+ 200px | Right. 500 minus 100 is 400, split into two shares.
- 100px | That would be so if there were four shares. There are two.

@end

## Write it once

Six columns of `1fr` would be a long line to type. `repeat()` writes it for you: first how many times, then what.

@see css repeat(4, 1fr) is four equal columns
.wall {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
== html
<div class="wall">
  <div>Jan</div>
  <div>Feb</div>
  <div>Mar</div>
  <div>Apr</div>
  <div>May</div>
  <div>Jun</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
@end

@quiz Which line makes five equal columns, one for each weekday?
- `grid-template-columns: repeat(1fr, 5);` | The number of times comes first, then the width.
+ `grid-template-columns: repeat(5, 1fr);` | Right. It's the same as writing `1fr` five times.
- `grid-template-columns: 5fr;` | That is one column with five shares, so it takes the whole row.

@end

## As many as fit

Four columns look fine on a laptop and are far too thin on a phone. You can let the browser count the columns for you.

`minmax(100px, 1fr)` means: at least 100px, and at most one share. `auto-fit` in the place of the number means: as many columns as fit.

@anatomy css Columns that count themselves
grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
== part auto-fit :: How many | As many columns as there's room for.
== part 100px :: Smallest | No column gets narrower than this.
== part 1fr :: Largest | Spare room is shared equally between the columns.
@end

@see css In a narrow box, three columns fit
.wall {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 8px;
}
== html
<div class="wall">
  <div>Jan</div>
  <div>Feb</div>
  <div>Mar</div>
  <div>Apr</div>
  <div>May</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.wall { max-width: 300px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.wall > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
@end

@pic One rule, two screens
<svg viewBox="0 0 470 170">
  <rect class="box" x="10" y="20" width="290" height="110" rx="8"/>
  <rect class="main" x="20" y="30" width="62" height="40" rx="4"/>
  <rect class="main" x="90" y="30" width="62" height="40" rx="4"/>
  <rect class="main" x="160" y="30" width="62" height="40" rx="4"/>
  <rect class="main" x="230" y="30" width="60" height="40" rx="4"/>
  <rect class="main" x="20" y="80" width="62" height="40" rx="4"/>
  <text class="soft" x="155" y="156">Wide: four columns</text>
  <rect class="box" x="330" y="20" width="130" height="110" rx="8"/>
  <rect class="main" x="340" y="30" width="51" height="24" rx="4"/>
  <rect class="main" x="399" y="30" width="51" height="24" rx="4"/>
  <rect class="main" x="340" y="62" width="51" height="24" rx="4"/>
  <rect class="main" x="399" y="62" width="51" height="24" rx="4"/>
  <rect class="main" x="340" y="94" width="51" height="24" rx="4"/>
  <text class="soft" x="395" y="156">Narrow: two</text>
</svg>
== alt
The same five boxes in four columns on a wide screen, and in two columns on a narrow one.
@end

@quiz A box 320px wide has `grid-template-columns: repeat(auto-fit, minmax(100px, 1fr))` and no gap. How many columns does it get?
- 2 | There is room for more. Three smallest columns need only 300px.
+ 3 | Right. Three of 100px fit, a fourth doesn't, and the spare 20px is shared between them.
- 4 | Four would need at least 400px.

@end

## Build the photo wall

The club wants its pictures on the page with no fixed number of columns. A picture has its own size, so tell it to fill its column: `width: 100%`, and `height: auto` so it keeps its shape.

@web html A photo wall that fits any screen
Make the pictures a grid:

1. As many columns as fit, each at least `140px`, sharing the spare room.
2. A gap of `12px`.
3. Each picture as wide as its column, keeping its shape.
== lock index.html
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<h1>Harbour photo club</h1>
<div class="wall">
  <img src="boat.svg" width="300" height="200" alt="A red boat on calm water">
  <img src="hill.svg" width="300" height="200" alt="A green hill under a pale sky">
  <img src="sun.svg" width="300" height="200" alt="The sun setting over the sea">
  <img src="boat.svg" width="300" height="200" alt="The red boat again, at noon">
  <img src="hill.svg" width="300" height="200" alt="The hill in spring">
  <img src="sun.svg" width="300" height="200" alt="Another evening at the pier">
</div>
== lock boat.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#bfd9ee"/><rect y="130" width="300" height="70" fill="#3f6f99"/><path d="M80 120h140l-25 35H105z" fill="#b8402f"/><path d="M148 40v75H105z" fill="#fff"/></svg>
== lock hill.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#dbe9f5"/><path d="M0 200V140Q110 40 300 150v50z" fill="#5f7f68"/></svg>
== lock sun.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#f3b267"/><circle cx="150" cy="125" r="45" fill="#fbe6a6"/><rect y="125" width="300" height="75" fill="#46597a"/></svg>
== file style.css
body {
  font-family: system-ui, sans-serif;
}

.wall {
}

img {
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
}

.wall {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

img {
  width: 100%;
  height: auto;
}
== wrong style.css | three fixed columns, which stay three on a phone
body { font-family: system-ui, sans-serif; }
.wall { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
img { width: 100%; height: auto; }
== wrong style.css | the columns are right but the pictures keep their own size and overlap
body { font-family: system-ui, sans-serif; }
.wall { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
== wrong style.css | no height auto, so the pictures are stretched out of shape
body { font-family: system-ui, sans-serif; }
.wall { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
img { width: 100%; }
== tests
const pics = () => $$('img').map((i) => rect(i));
const columns = () => new Set(pics().map((r) => Math.round(r.left))).size;
const shape = () => { for (const r of pics()) expect(r.width / r.height, 'The pictures should keep their shape').toBeCloseTo(1.5, 1); };
test('on a wide screen there are several equal columns', () => {
  expect(columns()).toBeGreaterThanOrEqual(5);
  const [a, b] = pics();
  expect(b.left - a.right).toBeCloseTo(12, 0);
  expect(a.width).toBeCloseTo(b.width, 0);
  shape();
});
test('on a phone there are two columns and nothing sticks out', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBe(360));
  expect(columns()).toBe(2);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
  shape();
});
== goal
== hint
The wall needs `display: grid`, the `repeat()` line and `gap`. The pictures need two declarations.
== hint
`grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));`
== hint
On `img` write `width: 100%;` and `height: auto;`
== why
No screen size appears anywhere. The browser counts how many 140px columns fit, and shares what's over.
@end

### Grid or flex?

Both put boxes side by side. Grid suits things that should line up in two directions, across and down. Flex suits one line, where each item can have its own width.

@sort Which would you use?
== buckets
Flex
Grid
== items
1 A menu of links in a header | One line, and each link is as wide as its word.
2 A wall of photos in even columns | Rows and columns should line up.
1 A search field with a link after it | One line where one item takes the spare room.
2 A calendar of a month | Seven columns, and days stacked under days.
== why
If you care only about one line, use flex. If columns have to match from line to line, use grid.
@end

@deep auto-fit and auto-fill
There is also `auto-fill`. Both make as many columns as fit. When there are too few items to fill the line, `auto-fit` collapses the empty columns so the items stretch, and `auto-fill` keeps the empty columns.

A column of `1fr` never gets narrower than its longest word. `minmax(0, 1fr)` allows it to.
@end

@ask
? Do I put anything on the items?
Not for these layouts. The columns are decided on the container and the items drop into them in order. The next lesson places items by hand.
? Can rows have their own heights?
Yes, with `grid-template-rows`. Most of the time you leave them alone, and each row is as tall as its tallest item.
@end

@card What does <code>1fr</code> mean in a grid? :: One share of the room that's left after fixed columns and gaps.
@card Write columns that are as many as fit, at least 200px each. :: <code>grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));</code>
@card When do you choose grid over flex? :: When things should line up both across and down.
