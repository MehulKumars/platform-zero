---
title: Flexbox
goal: Line things up in a row or column that adapts to the space it has.
min: 16
needs: web/box-model
---
Put `display: flex` on a box and its children become **flex items** in a row. Play with it before reading the rules.

@demo html Push the items around
Try `justify-content: space-between`, then `align-items: center`. Then add `flex-direction: column` and try both again.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Flex</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <div class="row">
      <div>Soup</div>
      <div>Bread<br>and butter</div>
      <div>Tea</div>
    </div>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.row {
  display: flex;
  gap: 12px;
  height: 180px;
  border: 2px dashed #8a94a0;
  border-radius: 10px;
  padding: 12px;
}
.row > div { background: #e6effb; border-radius: 8px; padding: 8px 16px; }
== tests
test('items start side by side and stretched to full height', () => {
  const items = $$('.row > div').map((d) => rect(d));
  expect(items[1].left).toBeGreaterThan(items[0].right);
  expect(items[0].height).toBe(items[1].height);
  expect(items[0].height).toBeGreaterThan(100);
});
== why
`flex-direction` sets the **main axis**: across for `row`, down for `column`. `justify-content` spreads items along it. `align-items` lines them up on the other one, the **cross axis**. Change the direction and the two swap what they appear to do.
@end

@quiz A container has `flex-direction: column`. You want its items centred from left to right. Which declaration?
- `justify-content: center` | In a column the main axis runs down, so this centres them top to bottom.
+ `align-items: center` | Right. Left to right is now the cross axis.
- `text-align: center` | That centres text inside each item. The items themselves stay as wide as the container.

@end

`gap` puts space between items only, not around the edges. `flex-wrap: wrap` lets items move to a new line when they run out of room. And `margin-left: auto` on one item takes all the spare space before it, which pushes it and everything after it to the far end.

@web html Lay out a festival header
Put the name, the links and the button in one line, centred vertically, with the links and button pushed to the right. Separate the links from each other. On a narrow phone, things should wrap, not overflow.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { padding: 12px 16px; border-bottom: 1px solid #dde3ea; }
.name { font-size: 1.25rem; font-weight: 700; }
nav a { color: #1f5fbf; }
.tickets { background: #1f5fbf; color: white; text-decoration: none; font-weight: 600; padding: 8px 16px; border-radius: 8px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hillside Festival</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header>
      <span class="name">Hillside Festival</span>
      <nav><a href="#lineup">Line-up</a> <a href="#map">Map</a> <a href="#travel">Travel</a></nav>
      <a class="tickets" href="#tickets">Get tickets</a>
    </header>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { padding: 12px 16px; border-bottom: 1px solid #dde3ea; display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.name { font-size: 1.25rem; font-weight: 700; }
nav { display: flex; gap: 16px; margin-left: auto; }
nav a { color: #1f5fbf; }
.tickets { background: #1f5fbf; color: white; text-decoration: none; font-weight: 600; padding: 8px 16px; border-radius: 8px; }
== wrong style.css | no wrapping, so the header is wider than a phone
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { padding: 12px 16px; display: flex; align-items: center; gap: 16px; white-space: nowrap; }
.name { font-size: 1.25rem; font-weight: 700; }
nav { display: flex; gap: 16px; margin-left: auto; }
.tickets { background: #1f5fbf; color: white; font-weight: 600; padding: 8px 16px; }
== wrong style.css | spreading three items apart, which leaves the links stranded in the middle
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.name { font-size: 1.25rem; font-weight: 700; }
nav { display: flex; gap: 16px; }
.tickets { background: #1f5fbf; color: white; font-weight: 600; padding: 8px 16px; }
== tests
const mid = (s) => { const r = rect(s); return r.top + r.height / 2; };
test('one line, centred vertically, on a wide screen', () => {
  expect(mid('.name')).toBeCloseTo(mid('nav'), -1);
  expect(mid('.name')).toBeCloseTo(mid('.tickets'), -1);
});
test('the links and button are together on the right', () => {
  expect(rect('header').right - rect('.tickets').right).toBeLessThanOrEqual(24);
  const space = rect('.tickets').left - rect('nav').right;
  expect(space).toBeGreaterThanOrEqual(8);
  expect(space).toBeLessThanOrEqual(48);
});
test('the links have room between them', () => {
  const [a, b] = $$('nav a').map((x) => rect(x));
  expect(b.left - a.right).toBeGreaterThanOrEqual(8);
});
test('nothing sticks out on a 320px phone', async () => {
  await viewport(320);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(320));
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  for (const s of ['.name', 'nav', '.tickets']) expect(rect(s).right).toBeLessThanOrEqual(320);
});
== hint
Start with `display: flex`, `align-items: center` and `flex-wrap: wrap` on the header.
== hint
Make the `nav` a flex row too, so `gap` works between its links.
== hint
`margin-left: auto` on the `nav` pushes it and the button to the right.
== why
Flex containers can sit inside flex items. Most headers are two or three small rows like this.
@end

@sort Where does each declaration go?
== buckets
On the container
On one item
== items
1 gap: 16px | The space between items is a fact about the group.
1 flex-wrap: wrap | The container decides whether there can be a second line.
1 justify-content: center | It places all the items along the main axis.
2 margin-left: auto | It takes the spare space before this one item.
2 align-self: flex-end | It lets one item ignore the container's `align-items`.
2 flex-grow: 1 | It's this item's share of the spare space.
== why
When a flex declaration seems to do nothing, check this first. `align-self` on the container, or `flex-wrap` on an item, changes nothing about the row.
@end

## Sharing the space

Three properties on an item decide its size along the main axis. `flex-basis` is where it starts. `flex-grow` is its share of any spare space. `flex-shrink` is its share of the squeeze when there isn't enough. The shorthand `flex: 2 1 10rem` sets all three.

@quiz A 600px row holds two items with `flex: 1` and `flex: 2`, and no gap or padding. Their words are short. How wide is each?
+ 200px and 400px | Right. `flex: 1` means a basis of 0, so all 600px is shared one part to two.
- 300px and 300px | They'd be equal only with the same grow value.
- 600px and 1200px | The numbers are shares of the row, not multipliers.

@end

@web html Line up three meal plans
Put the plans side by side with equal widths, and keep their buttons level at the bottom. On a phone they should stack, each using the full width.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 44rem; margin: 0 auto; padding: 16px; }
.plan { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; }
.plan h2 { margin: 0; font-size: 1.25rem; }
button { font: inherit; font-weight: 600; border: 0; border-radius: 8px; padding: 8px 12px; background: #1f6f43; color: white; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Meal plans</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main class="plans">
      <article class="plan"><h2>Light</h2><p>Three dinners a week.</p><button>Choose Light</button></article>
      <article class="plan"><h2>Family</h2><p>Five dinners a week for four people, with a fruit box and lunches for two school days.</p><button>Choose Family</button></article>
      <article class="plan"><h2>Full</h2><p>Every dinner, every day.</p><button>Choose Full</button></article>
    </main>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 44rem; margin: 0 auto; padding: 16px; }
.plans { display: flex; flex-wrap: wrap; gap: 16px; }
.plan { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; flex: 1 1 11rem; display: flex; flex-direction: column; }
.plan h2 { margin: 0; font-size: 1.25rem; }
button { font: inherit; font-weight: 600; border: 0; border-radius: 8px; padding: 8px 12px; background: #1f6f43; color: white; margin-top: auto; }
== wrong style.css | equal widths, but each button sits right under its own text
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 44rem; margin: 0 auto; padding: 16px; }
.plans { display: flex; flex-wrap: wrap; gap: 16px; }
.plan { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; flex: 1 1 11rem; }
button { font: inherit; padding: 8px 12px; }
== wrong style.css | a row that never wraps, so a phone gets three thin columns
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 44rem; margin: 0 auto; padding: 16px; }
.plans { display: flex; gap: 16px; }
.plan { border: 1px solid #ccd4dd; border-radius: 12px; padding: 16px; flex: 1; display: flex; flex-direction: column; }
button { font: inherit; padding: 8px 12px; margin-top: auto; }
== tests
const boxes = () => $$('.plan').map((p) => rect(p));
test('three equal plans side by side', () => {
  const [a, b, c] = boxes();
  expect(a.top).toBeCloseTo(b.top, 0);
  expect(b.top).toBeCloseTo(c.top, 0);
  expect(a.width).toBeCloseTo(b.width, -0.5);
  expect(b.width).toBeCloseTo(c.width, -0.5);
});
test('the buttons are level', () => {
  const [a, b, c] = $$('button').map((x) => rect(x).bottom);
  expect(a).toBeCloseTo(b, 0);
  expect(b).toBeCloseTo(c, 0);
});
test('on a phone each plan gets its own full row', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  const [a, b, c] = boxes();
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  expect(c.top).toBeGreaterThanOrEqual(b.bottom);
  for (const x of [a, b, c]) expect(x.width).toBeGreaterThan(300);
});
== hint
On `.plans` use `display: flex`, `flex-wrap: wrap` and a `gap`. On `.plan`, give a basis: `flex: 1 1 11rem`.
== hint
Make each plan a column flex container as well.
== hint
`margin-top: auto` on the button takes up the spare height above it.
== why
The basis is what decides wrapping: when three 11rem boxes don't fit, one moves down and grows to fill its line. No screen sizes were named.
@end

## When an item refuses to shrink

A flex item won't shrink below its content's smallest width, because its `min-width` starts as `auto`. One long unbreakable line can then push the whole row off the screen.

@web html Fix the music player
On a phone, the long track name shoves the Play button off the screen. The name should be cut off with an ellipsis, and the cover and button should stay their size.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.track { display: flex; align-items: center; gap: 12px; padding: 8px; border: 1px solid #ccd4dd; border-radius: 12px; }
.cover { flex: none; width: 48px; height: 48px; border-radius: 8px; background: #7d6aa8; }
.info { flex: 1; }
.title { margin: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.by { margin: 0; color: #556070; font-size: 0.875rem; }
button { flex: none; font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #7b8794; background: white; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Player</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="track">
      <div class="cover"></div>
      <div class="info">
        <p class="title">Songs for the Long Drive Home Through the Mountains (Remastered Anniversary Edition)</p>
        <p class="by">The Night Buses</p>
      </div>
      <button>Play</button>
    </div>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.track { display: flex; align-items: center; gap: 12px; padding: 8px; border: 1px solid #ccd4dd; border-radius: 12px; }
.cover { flex: none; width: 48px; height: 48px; border-radius: 8px; background: #7d6aa8; }
.info { flex: 1; min-width: 0; }
.title { margin: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.by { margin: 0; color: #556070; font-size: 0.875rem; }
button { flex: none; font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #7b8794; background: white; }
== wrong style.css | hiding the overflow of the whole row, which cuts the button off
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.track { display: flex; align-items: center; gap: 12px; padding: 8px; overflow: hidden; }
.cover { flex: none; width: 48px; height: 48px; }
.info { flex: 1; }
.title { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
button { flex: none; }
== tests
test('the Play button is on screen on a 360px phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('button').right).toBeLessThanOrEqual(360);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
});
test('the long name is cut off, not wrapped or lost', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect($('.title').scrollWidth).toBeGreaterThan($('.title').clientWidth);
  expect(css('.title', 'textOverflow')).toBe('ellipsis');
  expect(rect('.title').height).toBeLessThan(30);
});
test('the cover keeps its size', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('.cover').width).toBe(48);
});
== hint
The ellipsis rules are already right. The box around the title is what won't get narrower.
== hint
Give `.info` a `min-width: 0`.
== why
`min-width: 0` gives the item permission to be narrower than its content. Remember it whenever a flex row overflows for no visible reason.
@end

@ask
? Can I change the order of items with CSS?
`order` and `row-reverse` move them on screen only. Keyboard and screen reader users still get the HTML order, so change the HTML instead.
? What does `flex: 1` mean in full?
`flex: 1 1 0%`. Grow, shrink, and start from nothing. An item with no `flex` set is `0 1 auto`: it starts at its content size, can shrink and doesn't grow.
? How do I centre one thing in the middle of a box?
On the box: `display: flex; justify-content: center; align-items: center;`. It needs some height for the vertical part to show.
@end

@card In a flex container, what do `justify-content` and `align-items` work along? :: The main axis and the cross axis. `flex-direction` says which way the main one runs.
@card Why might a flex item overflow instead of shrinking? :: Its `min-width` is `auto`, so it won't go below its content. Set `min-width: 0`.
@card How do you push one flex item to the far end of a row? :: Give it `margin-left: auto`.
