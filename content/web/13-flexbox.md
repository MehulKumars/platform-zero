---
title: Flexbox
goal: Lay out a line of items and calculate each one's size.
min: 30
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
The box with `display: flex` is the **flex container**. It has two directions. The **main axis** is the direction the items line up in: across for `flex-direction: row`, the default, and down for `column`. The **cross axis** is the other one.

| On the container | What it does |
|---|---|
| `justify-content` | places the items along the main axis |
| `align-items` | places them on the cross axis. The default, `stretch`, makes them fill it |
| `gap` | space between items, none around the edges |
| `flex-wrap: wrap` | lets items move to a new line when they don't fit |

One item can also ignore the group. `align-self` overrides `align-items` for it, and a margin of `auto` soaks up spare space: `margin-left: auto` pushes that item, and everything after it, to the far end.

@quiz A container has `flex-direction: column`. You want its items centred from left to right. Which declaration?
- `justify-content: center` | In a column the main axis runs down, so this centres them top to bottom.
+ `align-items: center` | Right. Left to right is now the cross axis.
- `text-align: center` | That centres text inside each item. The items themselves stay as wide as the container.

@end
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
## How the widths are worked out

In that demo the items were as wide as their words. To predict any width you need three properties on the item:

- `flex-basis`: the size it starts from
- `flex-grow`: its share of spare space
- `flex-shrink`: its share of the squeeze when there isn't enough room

The default is `flex: 0 1 auto`, in the order grow, shrink, basis. So an item starts at its own size, may shrink and doesn't grow.

@rule How a row shares out its width
1. **Base size.** Take `flex-basis`. If it's `auto`, take `width`. If that's `auto` too, take the content's width with nothing wrapped, called its **max-content** width.
2. **Starting size.** The base size, pushed inside `min-width` and `max-width`.
3. **Lines.** With wrapping on, fill each line with starting sizes, margins and gaps until the next item won't fit.
4. **Grow or shrink.** For each line: if the starting sizes fit, items grow. If they don't, they shrink. An item with a factor of 0 for that direction keeps its starting size.
5. **Free space** = container width, minus gaps, margins, padding, borders and base sizes.
6. **Growing:** each item gets free space × its `flex-grow` ÷ the total of them. If the total is below 1, only that fraction of the space is handed out.
7. **Shrinking:** each item's weight is `flex-shrink` × its base size. It gives up that fraction of the shortfall.
8. **Limits.** If a result breaks a `min-width` or `max-width`, set that item to the limit, **freeze** it and share again among the rest. If one round breaks minimums and maximums at once, add up the corrections and freeze only the side that outweighs the other (both, if they cancel out).
9. Only now do `auto` margins, and then `justify-content`, place any space still left over.

A column works the same way with heights.
@end

@walk css Growing, with numbers
A 620px container with a 20px gap holds two items.
== code
.a { flex: 1 1 100px; }
.b { flex: 2 1 200px; }
== step 1 2
| base = A 100, B 200
Both have a `flex-basis`, so that's where they start. Their content and `width` don't matter.
== step
| free = 620 - 20 - 100 - 200 = 300
They fit, with 300px to spare. So this is a growing row.
== step
| shares = A 1 of 3, B 2 of 3
| ask: How wide is B at the end? :: 400px | 413px | 300px
The grow factors add to 3. They divide the **spare** 300px, not the whole row.
== step
| width = A 100 + 100 = 200, B 200 + 200 = 400
Each item keeps its base and adds its share.
@end

Here B ends up twice as wide as A, but only because its basis was also twice as big. `flex: 2` means twice the share of the spare space.

@quiz A 600px row, no gap. A has `width: 180px; flex: 1 1 auto`. B has `width: 60px; flex: 2 1 auto`. How wide are they?
- A 200px, B 400px | That splits the whole row 1 to 2, which happens when both bases are 0.
+ A 300px, B 300px | Right. Free space is 600 - 240 = 360. A gets 120 and B gets 240, so both reach 300.
- A 360px, B 240px | Those are the two amounts of free space handled, not the widths. Add each share to its base.

@end

This is why `flex: 1` is so common. It's short for `1 1 0%`: every item starts from nothing, so the whole row is free space and the factors divide all of it.

| Shorthand | Means | Behaves |
|---|---|---|
| nothing set | `0 1 auto` | own size, can shrink |
| `flex: 1` | `1 1 0%` | shares the row by factor |
| `flex: auto` | `1 1 auto` | own size, then shares what's spare |
| `flex: none` | `0 0 auto` | own size, never changes |

Padding and borders still count at step 5. In a 600px row, two `flex: 1` items where one has 50px of padding on each side come out 350px and 250px. The 500px of free space is split in half, and then the padding sits on top.

## Shrinking

Shrinking has one twist, in step 7. A bigger item gives up more, even with equal `flex-shrink`.

@walk css Two boxes that don't fit
A 600px container, no gap. B also has a minimum.
== code
.a { flex: 0 1 400px; }
.b { flex: 0 1 300px; min-width: 280px; }
== step 1 2
| short = 400 + 300 - 600 = 100
The bases need 700px, so the items must give up 100px between them.
== step
| weights = A 1 × 400, B 1 × 300
Each weight is shrink factor times base size. Together they make 700.
== step
| ask: Which item gives up more? :: A | B | Both give up 50px
| trial = A 400 - 57.1 = 342.9, B 300 - 42.9 = 257.1
Of every 7 pixels of shortfall, A gives up 4 and B gives up 3, because their weights are 400 and 300.
== step 2
| frozen = B at 280
257.1 breaks B's `min-width: 280px`. B is set to 280 and takes no further part.
== step
| width = A 320, B 280
Share again. What's left for A is 600 - 280 = 320.
@end

@why Why shrinking looks at size
Suppose an 800px box and a 100px box must lose 90px. Split equally, the small one drops from 100 to 55, nearly half of it gone, while the big one barely notices.

Weighted by base size, the big one gives up 80 and the small one 10. Each loses a tenth. Small items survive until the big ones have given something up too.
@end

Now write the two halves of the rule yourself. Growing first.

@code js Share out the spare space
`grow(room, gap, items)` gets the container's width, the gap, and items such as `{ basis: 100, grow: 1 }`. Return their final widths as an array. There are no minimums or maximums here. If nothing is spare, every item keeps its basis.
== starter
function grow(room, gap, items) {
  return items.map((item) => item.basis);
}
== solution
function grow(room, gap, items) {
  let free = room - gap * (items.length - 1);
  let total = 0;
  for (const item of items) {
    free = free - item.basis;
    total = total + item.grow;
  }
  if (free <= 0 || total === 0) return items.map((item) => item.basis);
  return items.map((item) => item.basis + (free * item.grow) / Math.max(total, 1));
}
== tests
check("one part and two parts", grow(600, 0, [{ basis: 100, grow: 1 }, { basis: 200, grow: 2 }]), [200, 400]);
check("the gap comes out first", grow(620, 20, [{ basis: 100, grow: 1 }, { basis: 200, grow: 2 }]), [200, 400]);
check("three from nothing", grow(620, 10, [{ basis: 0, grow: 1 }, { basis: 0, grow: 1 }, { basis: 0, grow: 1 }]), [200, 200, 200]);
check("nobody wants to grow", grow(600, 0, [{ basis: 100, grow: 0 }, { basis: 50, grow: 0 }]), [100, 50]);
check("factors adding to less than 1", grow(600, 0, [{ basis: 100, grow: 0.2 }, { basis: 100, grow: 0.3 }]), [180, 220]);
check("no spare room", grow(300, 0, [{ basis: 200, grow: 1 }, { basis: 200, grow: 1 }]), [200, 200]);
== wrong
function grow(room, gap, items) {
  const total = items.reduce((sum, item) => sum + item.grow, 0);
  return items.map((item) => (room * item.grow) / total);
}
== wrong
function grow(room, gap, items) {
  let free = room;
  let total = 0;
  for (const item of items) {
    free = free - item.basis;
    total = total + item.grow;
  }
  if (free <= 0 || total === 0) return items.map((item) => item.basis);
  return items.map((item) => item.basis + (free * item.grow) / total);
}
== hint
First find the free space: the room, minus one gap fewer than there are items, minus every basis.
== hint
Each item gets `basis + free * grow / total`. Guard against a total of 0.
== hint
When the total is below 1, dividing by 1 instead of the total hands out only that fraction. `Math.max(total, 1)` does both cases.
== why
Dividing the whole room by the factors is the most common wrong picture of flexbox. It's only right when every basis is 0 and there's no gap.
@end

@code js Shrink, with minimums
`shrink(room, items)` gets items such as `{ basis: 400, shrink: 1, min: 0 }` whose bases are too wide for the room. Return the final widths, following steps 7 and 8. There's no gap, and every `shrink` is 0 or at least 1.
== starter
function shrink(room, items) {
  return items.map((item) => item.basis);
}
== solution
function shrink(room, items) {
  const size = items.map((item) => item.basis);
  const frozen = items.map((item) => item.shrink === 0);
  while (true) {
    let short = -room;
    let weight = 0;
    items.forEach((item, i) => {
      short += frozen[i] ? size[i] : item.basis;
      if (!frozen[i]) weight += item.shrink * item.basis;
    });
    let again = false;
    items.forEach((item, i) => {
      if (frozen[i]) return;
      size[i] = item.basis - (short * item.shrink * item.basis) / weight;
      if (size[i] < item.min) {
        size[i] = item.min;
        frozen[i] = true;
        again = true;
      }
    });
    if (!again) return size;
  }
}
== tests
const item = (basis, shrink = 1, min = 0) => ({ basis, shrink, min });
check("bigger gives up more", shrink(300, [item(400), item(200)]), [200, 100]);
check("the factor counts too", shrink(500, [item(200, 2), item(400, 1)]), [150, 350]);
check("shrink 0 keeps its size", shrink(300, [item(200, 0), item(400)]), [200, 100]);
check("one minimum, then share again", shrink(600, [item(400), item(300, 1, 280)]), [320, 280]);
check("a second minimum appears later", shrink(400, [item(300, 1, 250), item(300, 1, 130), item(300)]), [250, 130, 20]);
== wrong
function shrink(room, items) {
  const short = items.reduce((sum, i) => sum + i.basis, 0) - room;
  const total = items.reduce((sum, i) => sum + i.shrink, 0);
  return items.map((i) => Math.max(i.min, i.basis - (short * i.shrink) / total));
}
== wrong
function shrink(room, items) {
  const short = items.reduce((sum, i) => sum + i.basis, 0) - room;
  const weight = items.reduce((sum, i) => sum + i.shrink * i.basis, 0);
  return items.map((i) => Math.max(i.min, i.basis - (short * i.shrink * i.basis) / weight));
}
== hint
One pass isn't enough. Keep a list of which items are frozen, and loop until a pass freezes nothing new.
== hint
In each pass the shortfall is: the sizes of frozen items, plus the **bases** of the others, minus the room.
== hint
Work out each unfrozen item from its basis again, not from the last trial. If it lands below `min`, set it to `min`, freeze it and go round again.
== why
The last test needs three passes. Freezing one item leaves more for the others to give up, and that can push a second item under its minimum.
@end

## When an item refuses to shrink

Step 8 has a limit you never wrote. A flex item's `min-width` starts as `auto`, and here `auto` means the item's **min-content** width: the narrowest it can be without its content spilling, about the width of its longest word. If the item has a `width` smaller than that, the width is the limit instead.

So one long unbreakable line makes a high minimum, the item gets frozen there, and the row spills off the screen. An item with `overflow` set to `hidden`, `auto` or `scroll` has no such minimum, and `min-width: 0` removes it too.

@why Why the minimum isn't zero
With a minimum of 0, a squeezed row could crush a button to nothing and draw its words over its neighbour. Stopping at min-content keeps text readable by default. The price is this surprise with long lines, which you fix once you know where to look.
@end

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
This next one uses the same rule where it's harder to see. An `input` has a min-content width of its own, around 200px, even when it's empty.

@web html A toolbar for 320 and 900
Put the four things on one line, centred vertically. The two buttons keep their own width. The title and the search box split the remaining room 1 to 2, whatever the title says. At 320px nothing may stick out, and the title is cut off with an ellipsis.
== goal
== file style.css
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.bar { padding: 8px; border-bottom: 1px solid #ccd4dd; }
.title { margin: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
input, button { font: inherit; padding: 6px 8px; border: 1px solid #7b8794; border-radius: 8px; background: white; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="bar">
  <button>Back</button>
  <p class="title">Minutes of the allotment society, spring meeting, final copy</p>
  <input type="search" aria-label="Search this document">
  <button>Share</button>
</div>
== solve style.css
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.bar { padding: 8px; border-bottom: 1px solid #ccd4dd; display: flex; align-items: center; gap: 8px; }
.title { margin: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }
input, button { font: inherit; padding: 6px 8px; border: 1px solid #7b8794; border-radius: 8px; background: white; }
input { flex: 2; min-width: 0; }
== wrong style.css | the search box keeps its automatic minimum and pushes Share off a phone
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; }
.bar { padding: 8px; display: flex; align-items: center; gap: 8px; }
.title { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }
input, button { font: inherit; padding: 6px 8px; border: 1px solid #7b8794; }
input { flex: 2; }
== wrong style.css | grow factors with a basis of auto, so the long title takes most of the room
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; }
.bar { padding: 8px; display: flex; align-items: center; gap: 8px; }
.title { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex-grow: 1; }
input, button { font: inherit; padding: 6px 8px; border: 1px solid #7b8794; }
input { flex-grow: 2; min-width: 0; }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const mid = (el) => { const r = rect(el); return r.top + r.height / 2; };
const line = () => { for (const el of $$('.bar > *')) expect(mid(el)).toBeCloseTo(mid('.title'), -1); };
test('one line at 900px, the search box about twice the title', async () => {
  await size(900);
  line();
  const ratio = rect('input').width / rect('.title').width;
  expect(ratio).toBeGreaterThan(1.85);
  expect(ratio).toBeLessThan(2.2);
  expect(900 - rect($$('button')[1]).right).toBeLessThanOrEqual(16);
});
test('one line at 320px with nothing sticking out', async () => {
  await size(320);
  line();
  for (const el of $$('.bar > *')) expect(rect(el).right).toBeLessThanOrEqual(320);
});
test('the title is cut off on a phone', async () => {
  await size(320);
  expect($('.title').scrollWidth).toBeGreaterThan($('.title').clientWidth);
});
test('the buttons are the same width on both', async () => {
  await size(900);
  const wide = $$('button').map((b) => rect(b).width);
  await size(320);
  $$('button').forEach((b, i) => expect(rect(b).width).toBeCloseTo(wide[i], 0));
});
== hint
For a split that ignores the content, both items must start from a basis of 0. Which shorthand does that?
== hint
`flex: 1` on the title and `flex: 2` on the input. Then look at 320px.
== hint
The title may already shrink, because its `overflow` is hidden. The input needs `min-width: 0`.
== why
The title needed no `min-width: 0`: with `overflow: hidden` it has no automatic minimum. The input does. The ratio isn't exactly 2 because the input's padding and border sit on top of its share.
@end

## Several lines

With `flex-wrap: wrap`, step 3 decides who shares a line, and each line then does the sums alone. Take three items with `flex: 1 1 200px` and a 16px gap in a 500px row. Two need 416px and three would need 632px, so the lines are two and one. The first two get 242px each and the third grows to 500px.

Once there are several lines, `align-content` spaces the lines themselves along the cross axis. On a single line it has nothing to do.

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
@ask
? Can I change the order of items with CSS?
`order` and `row-reverse` move them on screen only. Keyboard and screen reader users still get the HTML order, so change the HTML instead.
? Why didn't `align-items: stretch` stretch my item?
It only stretches an item whose size in that direction is `auto`. A set `height` in a row, or a set `width` in a column, wins.
? How do I centre one thing in the middle of a box?
On the box: `display: flex; justify-content: center; align-items: center;`. The box needs some height for the vertical part to show.
@end

@card What does <code>flex: 1</code> stand for, and why does it give equal widths? :: <code>1 1 0%</code>. Everything starts from 0, so the whole row is free space, split by the equal factors.
@card How is a shortfall shared between flex items? :: In proportion to flex-shrink times base size, so big items give up more.
@card Why might a flex item overflow instead of shrinking? :: Its <code>min-width</code> is <code>auto</code>, the width of its content. Set <code>min-width: 0</code>.
