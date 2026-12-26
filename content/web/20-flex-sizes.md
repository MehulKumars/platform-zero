---
title: Who grows, who shrinks
goal: Decide which item in a row takes the spare room and which gives it up.
min: 18
v: 2
---
A cinema's page has a row with its name, a search field and a help link. The row has room to spare, and you'd like the search field to take it. Here is what you get so far.

@see css Items as wide as their content
.bar {
  display: flex;
  gap: 8px;
}
== html
<div class="bar">
  <div>Rex</div>
  <input>
  <div>Help</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.bar { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.bar > div { background: #ffd58a; border-radius: 6px; padding: 4px 8px; }
input { font: inherit; border: 2px solid #3466a8; border-radius: 6px; width: 90px; }
@end

`<input>` makes a field that people can write in. It has no closing tag. A later lesson is about forms, and here it's only something that needs room.

One declaration on the field gives it everything that's spare.

@see css flex: 1 on the field
.bar {
  display: flex;
  gap: 8px;
}
input {
  flex: 1;
}
== html
<div class="bar">
  <div>Rex</div>
  <input>
  <div>Help</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.bar { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.bar > div { background: #ffd58a; border-radius: 6px; padding: 4px 8px; }
input { font: inherit; border: 2px solid #3466a8; border-radius: 6px; width: 90px; }
@end

@quiz Which box got the `flex: 1`, the container or the item?
- The container, `.bar` | The container got `display: flex` and `gap`. The new rule names the field.
+ The item that should grow | Right. `gap` and `justify-content` go on the container. `flex` goes on an item, because each item can answer differently.

@end

## Share the spare room

`flex: 1` means "give me a share of the room". If several items say it, they split the room. Give all three boxes `flex: 1` and they come out equal, however long their words are.

@see css flex: 1 on every item
.row {
  display: flex;
  gap: 8px;
}
.row > div {
  flex: 1;
}
== html
<div class="row">
  <div>Adult</div>
  <div>Child under twelve</div>
  <div>Family</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 4px; text-align: center; }
@end

The number is how many shares. An item with `flex: 2` gets two shares where an item with `flex: 1` gets one.

@see css One share and two shares
.row {
  display: flex;
  gap: 8px;
}
.one {
  flex: 1;
}
.two {
  flex: 2;
}
== html
<div class="row">
  <div class="one">flex: 1</div>
  <div class="two">flex: 2</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.row > div { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 4px; text-align: center; }
@end

@web html Give the search field the room
The cinema's search row is too short. Make the field take all the spare room. The name and the link stay as wide as their words.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="bar">
  <span class="name">Rex Cinema</span>
  <input aria-label="Search films">
  <a href="help.html">Help</a>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.bar { background: #e8eef7; padding: 8px; }
input { font: inherit; width: 90px; }
== file style.css
.bar {
  display: flex;
  gap: 8px;
  align-items: center;
}
== solve style.css
.bar {
  display: flex;
  gap: 8px;
  align-items: center;
}

input {
  flex: 1;
}
== wrong style.css | letting everything grow, so the name and link get shares too
.bar {
  display: flex;
  gap: 8px;
  align-items: center;
}
.bar > * {
  flex: 1;
}
== wrong style.css | spreading the items apart, which leaves the field small
.bar {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
== tests
test('the field takes all the spare room', () => {
  const space = rect('a').left - rect('input').right;
  expect(space).toBeCloseTo(8, 0);
  expect(rect('input').left - rect('.name').right).toBeCloseTo(8, 0);
  expect(rect('input').width).toBeGreaterThan(500);
});
test('the name and the link stay as wide as their words', () => {
  expect(rect('.name').width).toBeLessThan(140);
  expect(rect('a').width).toBeLessThan(60);
});
== hint
Only one item should grow. Write a rule for it.
== hint
`input { flex: 1; }`
== why
The `aria-label` in the HTML gives the field a name for people who can't see it. Your part was the one rule, and only the field asked for room.
@end

## Where an item starts

Growing starts from somewhere. `flex-basis` is the width an item starts from, before the spare room is shared. You can write all three settings in one line.

@anatomy css The three numbers of flex
.card { flex: 1 1 200px; }
== part 1 :: Grow | How many shares of the spare room it takes. 0 means none.
== part 1 #2 :: Shrink | Whether it gives up width when the row is too narrow. 0 means no.
== part 200px :: Basis | The width it starts from, the same as `flex-basis: 200px`.
@end

The short `flex: 1` you used means grow 1, shrink 1, basis 0. Every item starts at nothing, which is why equal numbers gave equal widths.

### A row worked out by hand

Two items in a row 500px wide. A starts at 100px, B at 200px, and each gets one share of what's left.

@pic Starting widths first, then the spare room is shared
<svg viewBox="0 0 470 210">
  <text class="soft start" x="10" y="22">1. Each item takes its starting width</text>
  <rect class="main" x="10" y="34" width="90" height="48" rx="4"/>
  <text x="55" y="63">A 100</text>
  <rect class="main" x="100" y="34" width="180" height="48" rx="4"/>
  <text x="190" y="63">B 200</text>
  <rect class="dash" x="280" y="34" width="180" height="48" rx="4"/>
  <text x="370" y="63">spare 200</text>
  <text class="soft start" x="10" y="124">2. The spare room is split between them</text>
  <rect class="main" x="10" y="136" width="90" height="48" rx="4"/>
  <text x="55" y="165">A 100</text>
  <rect class="mark" x="100" y="136" width="90" height="48" rx="4"/>
  <text x="145" y="165">+100</text>
  <rect class="main" x="190" y="136" width="180" height="48" rx="4"/>
  <text x="280" y="165">B 200</text>
  <rect class="mark" x="370" y="136" width="90" height="48" rx="4"/>
  <text x="415" y="165">+100</text>
</svg>
== alt
Before sharing, A is 100 wide, B is 200 and 200 is spare. After sharing, A has its 100 plus 100, and B has its 200 plus 100.
@end

The same sums, one line at a time.

@walk text Two items in a row 500px wide
== step
| row = 500
| A = flex: 1 1 100px
| B = flex: 1 1 200px
There is no gap. A starts from 100px and B from 200px.
== step
| spare = 500 - 100 - 200 = 200
First the browser takes the starting widths away from the row. What's left is spare.
== step
| share = 200 ÷ 2 = 100
Both grow numbers are 1, so there are two shares of 100px.
== step
| ask: How wide is B at the end? :: 300px | 250px | 200px
| A = 100 + 100 = 200px
| B = 200 + 100 = 300px
Each keeps its start and adds its share. They aren't equal, because they didn't start equal.
@end

@quiz A row is 600px wide with no gap. A has `flex: 1 1 100px` and B has `flex: 2 1 200px`. How wide is B?
- 300px | 300 is the spare room, 600 minus both starts. B gets two thirds of it on top of its 200px.
+ 400px | Right. Spare is 300. That's three shares of 100, B takes two, and 200 plus 200 is 400.
- 350px | That splits the spare room in half. With 1 and 2 there are three shares, not two.

@end

## Let items wrap

Items in a flex row stay in one line, even when they're squeezed. `flex-wrap: wrap` on the container lets them move to a new line when their starting widths don't fit.

@see css Without wrapping, three cards are squeezed
.cards {
  display: flex;
  gap: 8px;
}
.card {
  flex: 1 1 130px;
}
== html
<div class="cards">
  <div class="card">Short films, Mondays</div>
  <div class="card">Kids' club, Fridays</div>
  <div class="card">Old classics, Sundays</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.cards { max-width: 320px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.card { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; }
@end

@see css With flex-wrap, the third one moves down
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.card {
  flex: 1 1 130px;
}
== html
<div class="cards">
  <div class="card">Short films, Mondays</div>
  <div class="card">Kids' club, Fridays</div>
  <div class="card">Old classics, Sundays</div>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.cards { max-width: 320px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.card { background: #ffd58a; border: 1px solid #c98a1b; border-radius: 6px; padding: 8px; }
@end

Each line shares out its own spare room. The card that moved down is alone, so it grows to fill its whole line.

@web html Cards that wrap
The cinema's three weekly showings should sit side by side on a wide screen. On a phone they should stack, one full width card under another. Give each card a starting width of `180px`.
== lock index.html
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="cards">
  <div class="card">Short films are on Mondays at six.</div>
  <div class="card">Kids' club is on Fridays for under sevens.</div>
  <div class="card">Old classics, Sundays.</div>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.card { background: #ffd58a; border-radius: 8px; padding: 12px; }
== file style.css
.cards {
  display: flex;
  gap: 12px;
}

.card {
}
== solve style.css
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.card {
  flex: 1 1 180px;
}
== wrong style.css | no wrapping, so a phone gets three thin columns
.cards {
  display: flex;
  gap: 12px;
}
.card {
  flex: 1 1 180px;
}
== wrong style.css | wrapping, but the cards never grow to fill the line
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.card {
  flex-basis: 180px;
}
== tests
const boxes = () => $$('.card').map((c) => rect(c));
test('side by side and equal on a wide screen', () => {
  const [a, b, c] = boxes();
  expect(b.top).toBeCloseTo(a.top, 0);
  expect(c.top).toBeCloseTo(a.top, 0);
  expect(Math.abs(a.width - c.width)).toBeLessThan(3);
  expect(rect('.cards').right - c.right).toBeLessThan(3);
});
test('one full width card under another on a phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBe(360));
  const [a, b, c] = boxes();
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  expect(c.top).toBeGreaterThanOrEqual(b.bottom);
  for (const r of [a, b, c]) expect(r.width).toBeGreaterThan(300);
});
== goal
== hint
Two things are needed: the container has to allow wrapping, and each card needs a starting width.
== hint
`flex-wrap: wrap` on `.cards`, and `flex: 1 1 180px` on `.card`.
== why
You never said how wide the screen is. The browser fits as many 180px starts as it can on each line, then shares the rest.
@end

## Stop an item from shrinking

Without wrapping, a row that's too narrow takes width away from its items. A circular badge gets squashed. `flex-shrink: 0` on it means "not from me".

### A badge that keeps its shape

@see css The badge is squashed
.row {
  display: flex;
  gap: 8px;
}
.badge {
  width: 60px;
}
== html
<div class="row">
  <div class="badge"></div>
  <p>Your tickets for the sea bird film are waiting at the front desk until Saturday.</p>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { max-width: 320px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; align-items: flex-start; }
.badge { height: 60px; border-radius: 50%; background: #3466a8; }
p { margin: 0; }
@end

@see css With flex-shrink: 0 it keeps its 60px
.row {
  display: flex;
  gap: 8px;
}
.badge {
  width: 60px;
  flex-shrink: 0;
}
== html
<div class="row">
  <div class="badge"></div>
  <p>Your tickets for the sea bird film are waiting at the front desk until Saturday.</p>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { max-width: 320px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; align-items: flex-start; }
.badge { height: 60px; border-radius: 50%; background: #3466a8; }
p { margin: 0; }
@end

@quiz The paragraph in that row has no `flex-shrink` written. What happens to it when the row gets narrower?
- It stays as wide as its sentence and sticks out | Items shrink unless you say otherwise. The words wrap onto more lines.
+ It gets narrower and its words wrap onto more lines | Right. Every item starts with shrink set to 1.

@end

## Text that won't get narrower

A flex item won't shrink below the widest thing in it that can't break. For a sentence that's the longest word. For a document's name written with no spaces it's the whole name, and the row sticks out.

### Let it shrink anyway

`min-width` is the narrowest a box may be. A flex item starts with an automatic one. `min-width: 0` removes it, so the item can shrink, and `overflow: hidden` on the text cuts off what doesn't fit.

@see css The long name shoves the link out
.info {
  flex: 1;
}
.info p {
  overflow: hidden;
}
== html
<div class="row">
  <div class="info">
    <p>summer_festival_programme_final.pdf</p>
  </div>
  <a href="get.html">Open</a>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { display: flex; gap: 8px; max-width: 260px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.info { background: #ffd58a; }
p { margin: 0; }
@end

@see css With min-width: 0 it stays inside
.info {
  flex: 1;
  min-width: 0;
}
.info p {
  overflow: hidden;
}
== html
<div class="row">
  <div class="info">
    <p>summer_festival_programme_final.pdf</p>
  </div>
  <a href="get.html">Open</a>
</div>
== quiet
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { display: flex; gap: 8px; max-width: 260px; background: #e8eef7; border: 2px dashed #7b8ba3; padding: 8px; }
.info { background: #ffd58a; }
p { margin: 0; }
@end

@web html Keep the button on the screen
On a phone, the long name shoves `Open` off the screen. Fix it so the name is cut off and the link stays.
== lock index.html
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<div class="row">
  <div class="info">
    <p class="file">full_programme_for_the_autumn_film_festival_2026.pdf</p>
    <p>Added on Tuesday</p>
  </div>
  <a href="get.html">Open</a>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.row { background: #e8eef7; padding: 8px; border-radius: 8px; }
p { margin: 0; }
== file style.css
.row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.info {
  flex: 1;
}

.file {
  overflow: hidden;
}
== solve style.css
.row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.info {
  flex: 1;
  min-width: 0;
}

.file {
  overflow: hidden;
}
== wrong style.css | telling the link not to shrink, when the name is what won't give way
.row {
  display: flex;
  gap: 12px;
  align-items: center;
}
.info {
  flex: 1;
}
.file {
  overflow: hidden;
}
a {
  flex-shrink: 0;
}
== wrong style.css | hiding the whole row's overflow, which cuts the link off
.row {
  display: flex;
  gap: 12px;
  align-items: center;
  overflow: hidden;
}
.info {
  flex: 1;
}
== tests
test('Open is on the screen of a 360px phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBe(360));
  expect(rect('a').right).toBeLessThanOrEqual(rect('.row').right);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
});
test('the long name is cut off inside its box', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBe(360));
  expect(rect('.file').right).toBeLessThanOrEqual(rect('a').left);
  expect($('.file').scrollWidth).toBeGreaterThan($('.file').clientWidth);
});
== hint
The box around the name is the flex item. It's the one that refuses to get narrower.
== hint
Add `min-width: 0` to `.info`.
== why
When a row sticks out and you can't see why, look for an item holding something long, and give it `min-width: 0`.
@end

@deep How shrinking is shared out
When the row is too narrow, the browser takes away the missing width in proportion to each item's shrink number **times its starting width**. So with equal shrink numbers a 400px item gives up four times as much as a 100px one, and small items aren't crushed first.

The automatic minimum is skipped for a box that hides or scrolls its overflow. That's why `overflow: hidden` on the item itself also works, and here it was on the paragraph inside, so the item needed `min-width: 0`.
@end

@ask
? What's the difference between `flex-basis` and `width`?
In a row, `flex-basis` wins over `width` when both are set. With `flex-basis` left alone, the item's `width` is used as its start, as with the circular badge.
? Do I need `flex: 1` on everything?
No. Leave an item alone when it should be as wide as its content, such as a logo or a small link. Add it to the one that should take the rest.
@end

@card What does <code>flex: 1</code> on one item in a row do? :: That item takes all the spare room.
@card In <code>flex: 1 1 200px</code>, what are the three settings? :: Grow, shrink and the starting width (basis).
@card A flex row sticks out because of a long name. What do you add, and where? :: <code>min-width: 0</code> on the item that holds it.
