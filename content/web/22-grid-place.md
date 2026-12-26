---
title: Put items where you want them
goal: Place items on chosen columns and rows, and draw a page layout with names.
min: 18
v: 2
---
A community radio station wants its front page laid out like a newspaper: a banner across the top, the schedule beside the news, a line at the bottom. So far grid fills the cells one by one. Here one box is told to take more.

@see css The banner takes two columns
.page {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.banner {
  grid-column: 1 / 3;
}
== html
<div class="page">
  <div class="banner">Radio Delta</div>
  <div>News</div>
  <div>Schedule</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.page { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.page > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 12px; text-align: center; }
@end

@quiz Where did the rule that stretched the banner go?
- On the container, `.page` | The container only says what the columns are.
+ On the item, `.banner` | Right. `grid-column` is a wish that one item makes about its own place.
- On every item | Only the banner has the class. The other two fill in as usual.

@end

## Lines have numbers

### Count the lines, not the columns

The browser numbers the **lines** around and between the columns, starting with 1 at the left. Two columns have three lines.

@pic Two columns, three lines
<svg viewBox="0 0 440 180">
  <text class="big" x="40" y="24">1</text>
  <text class="big" x="220" y="24">2</text>
  <text class="big" x="400" y="24">3</text>
  <path class="dash" d="M40 36v134"/>
  <path class="dash" d="M220 36v134"/>
  <path class="dash" d="M400 36v134"/>
  <rect class="main" x="48" y="48" width="344" height="48" rx="4"/>
  <text class="code" x="220" y="77">grid-column: 1 / 3</text>
  <rect class="box" x="48" y="112" width="164" height="48" rx="4"/>
  <text x="130" y="141">column 1</text>
  <rect class="box" x="228" y="112" width="164" height="48" rx="4"/>
  <text x="310" y="141">column 2</text>
</svg>
== alt
Three upright lines numbered 1, 2 and 3 around two columns. A box that goes from line 1 to line 3 covers both columns.
@end

`grid-column: 1 / 3` reads: from line 1 to line 3. The `/` separates the start line from the end line.

@anatomy css From line to line
grid-column: 2 / 4;
== part grid-column :: Across | Where the item starts and ends, from left to right.
== part 2 :: Start line | The item begins at this line.
== part 4 :: End line | The item stops at this line.
@end

@word ~line, lines :: An edge of a grid column or row. Lines are numbered from 1, so three columns have four lines.

There is also `grid-row`, which does the same from top to bottom.

@see css An item two rows tall
.page {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
.live {
  grid-column: 1 / 3;
  grid-row: 1 / 3;
}
== html
<div class="page">
  <div class="live">On air now</div>
  <div>Jazz</div>
  <div>Talk</div>
  <div>Folk</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.page { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.page > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 14px 8px; text-align: center; }
.page > .live { background: #9ec3ef; border-color: #3466a8; }
@end

@quiz A grid has four columns. Which declaration makes an item fill the last two?
- `grid-column: 3 / 4;` | That's from line 3 to line 4, which is one column.
+ `grid-column: 3 / 5;` | Right. Four columns have five lines, so the last two run from line 3 to line 5.
- `grid-column: 2 / 4;` | Those are the two columns in the middle.

@end

@spot css The news should fill both columns of a two column grid, and it only fills one. Which line is to blame?
== code
.page {
  display: grid;  ~~ this makes the container a grid, which is right
  grid-template-columns: 1fr 1fr;  ~~ two equal columns, as wanted
}
.news {
  grid-column: 1 / 2;  /*!!*/
}
== why
Line 2 is between the two columns, so this covers one column. Two columns end at line 3: `grid-column: 1 / 3`.
@end

## Say how many, not where

Often you don't care where an item starts, only how wide it is. `span 2` means "two columns, wherever you land".

@see css The third item spans two columns
.page {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
.wide {
  grid-column: span 2;
}
== html
<div class="page">
  <div>Mon</div>
  <div>Tue</div>
  <div class="wide">Concert</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.page { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.page > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
@end

Only one column was left in the first row, so the wide item moved down to the next one.

@web html Give the big show more room
The station's week has six boxes in three columns. The one with the class `show` should be two columns wide.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="week">
  <div class="show">Saturday live concert</div>
  <div>Jazz</div>
  <div>Talk</div>
  <div>Folk</div>
  <div>News</div>
  <div>Sport</div>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.week { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.week > div { background: #ffd58a; border-radius: 6px; padding: 12px; }
== file style.css
.show {
}
== solve style.css
.show {
  grid-column: span 2;
}
== wrong style.css | using the number as a line, which puts it in the second column
.show {
  grid-column: 2;
}
== wrong style.css | spanning three, the whole week
.show {
  grid-column: span 3;
}
== tests
test('the show is two columns wide and starts at the left', () => {
  const [show, jazz, talk] = $$('.week > div').map((d) => rect(d));
  expect(show.left).toBeCloseTo(rect('.week').left, 0);
  expect(jazz.top).toBeCloseTo(show.top, 0);
  expect(show.width).toBeCloseTo(jazz.width * 2 + 8, 0);
  expect(talk.top).toBeGreaterThanOrEqual(show.bottom);
});
test('the other boxes are one column each', () => {
  const [, ...rest] = $$('.week > div').map((d) => rect(d));
  for (const r of rest) expect(r.width).toBeCloseTo(rest[0].width, 0);
});
== hint
Use `grid-column` with the word `span`.
== hint
`grid-column: span 2;`
== why
`span 2` says only the width. The item stays in the order of the HTML and the others fill in around it.
@end

## Draw the layout with names

### The picture in your CSS

Line numbers get hard to read on a whole page. You can draw the layout instead. `grid-template-areas` takes one text in quotes for each row, with one name for each column.

Each item then says which name is its own, with `grid-area`.

@see css A page drawn with names
.page {
  display: grid;
  grid-template-columns: 1fr 2fr;
  grid-template-areas:
    "top  top"
    "side main"
    "foot foot";
  gap: 8px;
}
header { grid-area: top; }
aside  { grid-area: side; }
main   { grid-area: main; }
footer { grid-area: foot; }
== html
<div class="page">
  <header>header</header>
  <aside>aside</aside>
  <main>main</main>
  <footer>footer</footer>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.page { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.page > * { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; text-align: center; }
main { padding: 30px 8px; }
@end

@pic The same name in two cells makes one box cover both
<svg viewBox="0 0 440 190">
  <rect class="mark" x="20" y="10" width="400" height="48" rx="4"/>
  <text class="code" x="120" y="39">"top</text>
  <text class="code" x="320" y="39">top"</text>
  <rect class="box" x="20" y="70" width="190" height="48" rx="4"/>
  <text class="code" x="115" y="99">"side</text>
  <rect class="main" x="230" y="70" width="190" height="48" rx="4"/>
  <text class="code" x="325" y="99">main"</text>
  <rect class="good" x="20" y="130" width="400" height="48" rx="4"/>
  <text class="code" x="120" y="159">"foot</text>
  <text class="code" x="320" y="159">foot"</text>
</svg>
== alt
Three rows of names. top fills the whole first row, side and main share the second, and foot fills the third.
@end

A name must cover a rectangle. A dot `.` in place of a name leaves that cell empty.

@word ~area, areas :: A named rectangle of cells in a grid. An item with `grid-area: main` fills the area called main.

@web html Lay out the station's page
Draw this layout with names: the `header` across the top, the `aside` on the left of `main`, and the `footer` across the bottom. The left column is `120px` and the right one takes the rest.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="page">
  <header>Radio Delta, 91.4</header>
  <main>The river festival starts on Friday.</main>
  <aside>Today at five: Talk</aside>
  <footer>Volunteers wanted.</footer>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.page > * { background: #ffd58a; border-radius: 6px; padding: 12px; }
== file style.css
.page {
  display: grid;
  gap: 8px;
}
== solve style.css
.page {
  display: grid;
  gap: 8px;
  grid-template-columns: 120px 1fr;
  grid-template-areas:
    "top  top"
    "side main"
    "foot foot";
}

header { grid-area: top; }
aside { grid-area: side; }
main { grid-area: main; }
footer { grid-area: foot; }
== wrong style.css | the areas are drawn but no item says which one is its own
.page {
  display: grid;
  gap: 8px;
  grid-template-columns: 120px 1fr;
  grid-template-areas:
    "top top"
    "side main"
    "foot foot";
}
== wrong style.css | header and footer named only once in their row, with an empty cell beside them
.page {
  display: grid;
  gap: 8px;
  grid-template-columns: 120px 1fr;
  grid-template-areas:
    "top ."
    "side main"
    "foot .";
}
header { grid-area: top; }
aside { grid-area: side; }
main { grid-area: main; }
footer { grid-area: foot; }
== tests
test('the header and footer run across the whole page', () => {
  const page = rect('.page');
  expect(rect('header').width).toBeCloseTo(page.width, 0);
  expect(rect('footer').width).toBeCloseTo(page.width, 0);
  expect(rect('footer').top).toBeGreaterThanOrEqual(rect('main').bottom);
});
test('the side column is on the left, 120px wide', () => {
  expect(rect('aside').width).toBeCloseTo(120, 0);
  expect(rect('aside').top).toBeCloseTo(rect('main').top, 0);
  expect(rect('main').left).toBeCloseTo(rect('aside').right + 8, 0);
  expect(rect('header').bottom).toBeLessThanOrEqual(rect('aside').top);
});
== goal
== hint
Two parts: draw the three rows on `.page`, then give each of the four elements its name.
== hint
The rows are `"top top"`, `"side main"` and `"foot foot"`.
== hint
`header { grid-area: top; }` and the same for the other three.
== why
In the HTML the `main` comes before the `aside`, and the `aside` still shows on the left. Keep the HTML in an order that makes sense when read aloud, because that's how a screen reader takes it.
@end

## Where things sit in a cell

A grid item stretches to fill its cell. `place-items`, written on the container, says to do something else: `center` puts the content in the middle, across and down.

@see css Without it, the words sit at the top left
.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
== html
<div class="tiles">
  <div>42</div>
  <div>7</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.tiles { grid-auto-rows: 90px; background: #e8eef7; border: 2px dashed #7b8ba3; }
.tiles > div { background: #ffd58a; border: 1px solid #c98a1b; padding: 0 8px; }
@end

@see css place-items: center
.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  place-items: center;
}
== html
<div class="tiles">
  <div>42</div>
  <div>7</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.tiles { grid-auto-rows: 90px; background: #e8eef7; border: 2px dashed #7b8ba3; }
.tiles > div { background: #ffd58a; border: 1px solid #c98a1b; padding: 0 8px; }
@end

The boxes shrank to fit their numbers, and each one went to the middle of its cell. To keep a box big and centre only the words in it, make the box a grid and write `place-items: center` on it.

@web html A dashboard for the studio
The studio's screen shows four numbers. Make the grid two columns of `1fr`, put `.now` across both, and centre the content of every box.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="board">
  <div class="now">On air: Morning Folk</div>
  <div>128 listeners</div>
  <div>3 messages</div>
  <div>Next: News</div>
  <div>14 degrees</div>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.board > div { background: #ffd58a; border-radius: 6px; min-height: 80px; }
== file style.css
.board {
  display: grid;
  gap: 8px;
}

.now {
}

.board > div {
}
== solve style.css
.board {
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 1fr;
}

.now {
  grid-column: 1 / 3;
}

.board > div {
  display: grid;
  place-items: center;
}
== wrong style.css | centring on the board, which shrinks every box to its words
.board {
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 1fr;
  place-items: center;
}
.now { grid-column: 1 / 3; }
== wrong style.css | ending at line 2, which is only one column
.board {
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 1fr;
}
.now { grid-column: 1 / 2; }
.board > div { display: grid; place-items: center; }
== tests
const boxes = () => $$('.board > div').map((d) => rect(d));
test('two columns, with the first box across both', () => {
  const [now, a, b, c] = boxes();
  expect(now.width).toBeCloseTo(rect('.board').width, 0);
  expect(a.top).toBeCloseTo(b.top, 0);
  expect(a.width).toBeCloseTo(b.width, 0);
  expect(c.top).toBeGreaterThanOrEqual(a.bottom);
});
test('the boxes fill their cells and the words are in the middle', () => {
  for (const d of $$('.board > div')) {
    const box = d.getBoundingClientRect(), r = document.createRange();
    r.selectNodeContents(d);
    const words = r.getBoundingClientRect();
    expect(box.width, 'Each box should still fill its cell').toBeGreaterThan(300);
    expect(Math.abs((words.left + words.right) / 2 - (box.left + box.right) / 2)).toBeLessThan(2);
    expect(Math.abs((words.top + words.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThan(2);
  }
});
== goal
== hint
The columns go on `.board`, the wide box on `.now`, and the centring on each box.
== hint
`.board > div` needs `display: grid` and `place-items: center`.
== why
Each box is an item of the board and a small grid of its own. The outer grid places the boxes, the inner one places the words.
@end

@deep Counting from the end, and naming
Line numbers can be negative. `-1` is the last line, so `grid-column: 1 / -1` runs across every column, however many there are. It works for columns you listed in `grid-template-columns`.

`place-items` is short for two properties: `align-items` for up and down, then `justify-items` for left and right. One value sets both.
@end

@ask
? Can two items share the same cells?
Yes. Give both the same lines and they're drawn on top of each other, the later one in front. It's a handy way to put a title over a picture.
? Line numbers or areas?
Areas for the layout of a page, because you can see it. `span` and line numbers for one item among many, such as a wide card.
@end

@card A grid has three columns. Which lines does an item across all of them go between? :: Line 1 and line 4: <code>grid-column: 1 / 4</code>.
@card What does <code>grid-column: span 2</code> do? :: Makes the item two columns wide, wherever it lands.
@card Which two properties draw a layout with names? :: <code>grid-template-areas</code> on the container and <code>grid-area</code> on each item.
