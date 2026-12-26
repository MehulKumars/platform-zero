---
title: The box model
goal: Work out exactly how big a box is and how much room it takes.
min: 30
needs: web/units
---
Every element you see is drawn as a rectangle. From the inside out it has **content**, then **padding** (space inside the edge), then a **border**, then **margin** (space outside, which pushes neighbours away).

@quiz A box has `width: 200px; padding: 20px; border: 5px solid;` and no other rules. How wide is it on screen, from one outer edge of the border to the other?
- 200px | That would be natural to expect. By default `width` covers only the content.
- 225px | Padding and border are on both sides, so each counts twice.
+ 250px | Right: 5 + 20 + 200 + 20 + 5.

@end

## What width means

The property `box-sizing` decides which part of the box `width` and `height` measure.

@rule The two box sizes
| `box-sizing` | `width: 300px` sets | visible width |
|---|---|---|
| `content-box`, the initial value | the content alone | 300 + padding + border |
| `border-box` | content, padding and border together | 300 |

**Margin is never inside `width`.** The room a box takes in a row is its visible width plus its left and right margins.

Padding, border and margin take one to four values, in the order **top, right, bottom, left**, clockwise from the top. With fewer values, a missing left copies the right, a missing bottom copies the top, and a single value goes on all four.
@end

@walk css How much room does this box take?
== code
.card {
  width: 300px;
  padding: 20px;
  border: 5px solid;
  margin: 10px;
}
== step 2
| content = 300
No `box-sizing` is written, so it's `content-box`, and 300 is the content.
== step 3
| content + padding = 340
Padding is on the left and on the right: 300 + 20 + 20.
== step 4
| visible = 350
The border adds 5 on each side. This is the width you see, with the background reaching under the border.
== step 5
| taken = 370
| ask: With border-box added, what would the visible width be? :: 300 | 350 | 320
The margins add 10 each side. They're empty room that neighbours can't use.
== step 2 3 4
| content = 250
| visible = 300
| taken = 320
With `box-sizing: border-box` the 300 is the visible width, and the content gets what's left: 300 minus 40 of padding minus 10 of border.
@end

@why Why the default is the content
CSS first defined `width` as the width of the content, which is what a picture or a line of text needs: ask for 300 and get 300 of room for it. Page layouts need the other thing, "this column is half the page, whatever padding it has". So many people wanted that, that `box-sizing` was added to let you choose. The default couldn't change, because existing pages depend on it. Many style sheets start with this:

```css
*, *::before, *::after { box-sizing: border-box; }
```
@end

## `auto` fills, `100%` doesn't

A block box, such as a `p` or `div`, has `width: auto` unless you say otherwise. `auto` doesn't mean 100%. It means "whatever is left".

@rule A block box with width: auto
content width = containing block's width − left and right margins − left and right borders − left and right padding

With `width: 100%` the width is the containing block's whole width, and margins, borders and padding are **added** to that (except those that `border-box` takes inside).
@end

Take the same padding, border and margin inside a parent 500px wide. With `auto`, the content is 500 − 20 − 10 − 40 = **430px**, and the box fits exactly. With `width: 100%` and `content-box`, the content is 500, and the box plus margins takes 570.

@demo html Three boxes in one frame
The frame is 260px wide inside. Predict each box's visible width before you read the numbers on them.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Box</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <div class="frame">
      <div class="box a">auto: 260</div>
      <div class="box b">100%, content-box: 316</div>
      <div class="box c">100%, border-box: 260</div>
    </div>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
.frame { width: 260px; border: 2px dashed #8a94a0; }
.box { padding: 24px; border: 4px solid #1f5fbf; background: #e6effb; margin-block: 8px; }
.b { width: 100%; }
.c { width: 100%; box-sizing: border-box; }
== tests
test('the three widths are 260, 316 and 260', () => {
  expect(rect('.a').width).toBe(260);
  expect(rect('.b').width).toBe(316);
  expect(rect('.c').width).toBe(260);
});
== why
The second box sticks out by 56px: 24 + 24 of padding and 4 + 4 of border on top of 100%.
@end

## Centring, limits and height

`margin-left: auto` and `margin-right: auto` share the leftover room equally, which centres a block that has a width. `margin-inline: auto` writes both at once. It can't centre a box that fills its parent, since nothing is left over. Vertical `auto` margins in ordinary block layout become zero, so this doesn't centre from top to bottom.

`height: auto`, the default, makes a box as tall as its content.

`max-width` and `min-width` set limits on whatever `width` comes to. When they disagree, `min-width` wins over `max-width`, and both win over `width`.

Margins may be negative, which pulls boxes towards each other or out past the parent's edge. Padding and border can't be negative, and the browser drops such a value.

@web html Centre a reading column
This article stretches across the whole screen. Make it at most `36rem` wide and centred. On a 360px phone it must still fit, keeping its padding.
== file style.css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
article { padding: 0 1rem; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Night trains</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <article>
      <h1>Night trains are back</h1>
      <p>Sleeper services leave the city at ten and reach the coast by breakfast. Berths come with a blanket, a reading lamp and a window you can open a little.</p>
    </article>
  </body>
</html>
== solve style.css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
article { padding: 0 1rem; max-width: 36rem; margin-inline: auto; }
== wrong style.css | a fixed width, which can't shrink on a phone
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
article { padding: 0 1rem; width: 36rem; margin-inline: auto; }
== wrong style.css | centring the text, which leaves the box where it was
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
article { padding: 0 1rem; max-width: 36rem; text-align: center; }
== tests
test('on a wide screen the column is 36rem at most and centred', async () => {
  await viewport(1024);
  const r = rect('article');
  expect(r.width).toBeLessThanOrEqual(576);
  expect(r.width).toBeGreaterThan(400);
  expect(Math.abs(r.left - (document.documentElement.clientWidth - r.right))).toBeLessThan(2);
});
test('on a phone it fits', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('article').right).toBeLessThanOrEqual(360);
  expect(css('article', 'paddingLeft')).toBe('16px');
});
== hint
"At most" is `max-width`.
== hint
Once the box is narrower than the screen, `margin-inline: auto` shares what's left.
== why
`max-width` lets `width: auto` keep doing its job on small screens and stops it on large ones.
@end

@quiz A link styled as a card has `padding: 20px` and `margin: 20px` and a yellow background. Where can it be clicked, and where is it yellow?
- Both across the padding and the margin | Margin is outside the box. It's never painted by the box and clicking there doesn't reach it.
+ Across content, padding and border, not the margin | Right. The margin is only distance.
- Only on the words themselves | Padding is part of the box, so it's painted and it's clickable.

@end

## Block, inline and the rest

A **block** box starts on a new line and fills the width. An **inline** box, such as `a`, `span` or `strong`, sits inside a line of text, and can be split over two lines like the words it wraps. That's why it can't have a size of its own. A picture is the exception: it sits in the line and still takes a size.

@sort What happens to each on an inline element, such as a `span`?
== buckets
Works
Ignored or doesn't push
== items
2 width: 200px | An inline box is as wide as its contents.
2 height: 60px | Its height comes from the font.
2 margin-top: 30px | Top and bottom margins do nothing on an inline box.
2 padding-top: 20px | The background grows, but the lines don't move apart, so it paints over the line above.
1 margin-left: 30px | Side margins push the neighbouring words.
1 padding-right: 10px | Side padding takes room in the line.
== why
In a line, only sideways space moves things. `display: inline-block` sits in the line like a word and still takes a width, a height and margins on all sides.
@end

`display` chooses among these. It has one more value you'll use a lot: `display: none` removes the element from the layout, as if it weren't there. `visibility: hidden` hides it and **keeps** its room. Screen readers skip both.

## When content doesn't fit

A box with a set size can be too small for what's in it. `overflow` decides what happens:

- `visible` (the default): the content spills out, and later boxes ignore the spill.
- `hidden` cuts it off. `clip` also cuts it off, and doesn't let even a script scroll it.
- `scroll` always shows scrollbars, `auto` only when needed.

`text-overflow: ellipsis` ends a cut line with "…". It draws nothing by itself. It needs a line that can't wrap (`white-space: nowrap`) **and** `overflow` set to something other than `visible`.

Two more tools. `outline` draws a line around a box and takes **no room**, so adding it never moves anything. And **logical properties** such as `margin-inline` (start and end of a line) and `padding-block` (above and below) follow the writing direction, so a page in Arabic, read right to left, mirrors correctly.

@web html Fix the recipe card
On a narrow phone this card is wider than the screen, and a long line of the recipe spills out. Keep the card's padding. Make it fit, and let the `pre` (text shown exactly as typed) scroll sideways inside it.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.card { width: 100%; max-width: 420px; margin: 0 auto; padding: 24px; border: 1px solid #ccd4dd; border-radius: 12px; }
pre { background: #f1f4f8; padding: 12px; border-radius: 8px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Flatbread</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main class="card">
      <h1>Flatbread</h1>
      <p>Mix, rest for half an hour, then cook in a dry pan.</p>
      <pre>flour 250g   water 150ml   yoghurt 2 tbsp   salt 1 tsp   oil 1 tbsp</pre>
    </main>
  </body>
</html>
== solve style.css
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.card { width: 100%; max-width: 420px; margin: 0 auto; padding: 24px; border: 1px solid #ccd4dd; border-radius: 12px; }
pre { background: #f1f4f8; padding: 12px; border-radius: 8px; overflow: auto; }
== wrong style.css | cutting the overflow off, so part of the recipe can never be read
*, *::before, *::after { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.card { width: 100%; max-width: 420px; margin: 0 auto; padding: 24px; border: 1px solid #ccd4dd; border-radius: 12px; }
pre { background: #f1f4f8; padding: 12px; border-radius: 8px; overflow: hidden; }
== tests
test('the card fits a 360px phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('.card').width).toBeLessThanOrEqual(360);
  expect(rect('.card').right).toBeLessThanOrEqual(360);
});
test('the card keeps its padding', () => {
  expect(css('.card', 'paddingLeft')).toBe('24px');
});
test('the long line scrolls inside its own box', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(css('pre', 'overflowX')).toMatch(/auto|scroll/);
  expect($('pre').scrollWidth).toBeGreaterThan($('pre').clientWidth);
  expect(rect('pre').right).toBeLessThanOrEqual(360);
});
== hint
`width: 100%` plus padding is more than 100%. Which property changes what `width` includes?
== hint
The `pre` needs a value of `overflow` that lets people reach the rest.
== why
`box-sizing: border-box` for the sizes and `overflow: auto` on the things that can't wrap cure most sideways scrolling.
@end

Now write the browser's width rules yourself.

@code js The visible width of a box
Return the visible width (border edge to border edge) of a block box in a containing block `parent` pixels wide. `s` holds numbers in pixels: `padding`, `border` and `margin` are the amount on **each** side. `width` is a number or `"auto"`. `boxSizing` is `"content-box"` or `"border-box"`. `minWidth` and `maxWidth` may be missing, and they measure the same thing `width` does.
== starter
function boxWidth(s, parent) {
  return s.width;
}
== solution
function boxWidth(s, parent) {
  const edges = 2 * s.padding + 2 * s.border;
  const inside = s.boxSizing === "border-box" ? edges : 0;
  let width = s.width;
  if (width === "auto") width = parent - 2 * s.margin - edges + inside;
  if (s.maxWidth !== undefined) width = Math.min(width, s.maxWidth);
  if (s.minWidth !== undefined) width = Math.max(width, s.minWidth);
  return Math.max(width - inside, 0) + edges;
}
== tests
check("content-box adds the edges", boxWidth({ width: 300, padding: 20, border: 5, margin: 10, boxSizing: "content-box" }, 500), 350);
check("border-box keeps them inside", boxWidth({ width: 300, padding: 20, border: 5, margin: 10, boxSizing: "border-box" }, 500), 300);
check("auto fills what the margins leave", boxWidth({ width: "auto", padding: 20, border: 5, margin: 10, boxSizing: "content-box" }, 500), 480);
check("auto with border-box fills the same", boxWidth({ width: "auto", padding: 20, border: 5, margin: 10, boxSizing: "border-box" }, 500), 480);
check("max-width limits auto", boxWidth({ width: "auto", padding: 20, border: 0, margin: 0, boxSizing: "content-box", maxWidth: 200 }, 500), 240);
check("min beats max", boxWidth({ width: 300, padding: 0, border: 0, margin: 0, boxSizing: "content-box", minWidth: 250, maxWidth: 100 }, 500), 250);
check("border-box can't be smaller than its edges", boxWidth({ width: 20, padding: 20, border: 5, margin: 0, boxSizing: "border-box" }, 500), 50);
== wrong
function boxWidth(s, parent) {
  const edges = 2 * s.padding + 2 * s.border;
  let width = s.width;
  if (width === "auto") width = parent;
  if (s.minWidth !== undefined) width = Math.max(width, s.minWidth);
  if (s.maxWidth !== undefined) width = Math.min(width, s.maxWidth);
  return s.boxSizing === "border-box" ? Math.max(width, edges) : width + edges;
}
== hint
Start with `edges`, the padding and border of both sides together.
== hint
For `auto`, work out the space left after margins and edges. That's a content width. With `border-box`, `width` also includes the edges, so add them back before applying limits.
== hint
Apply `maxWidth` first and `minWidth` second, so that the minimum has the last word.
== why
The order of the two limit lines is what makes `min-width` win. Without limits, `auto` gives the same visible width in both box sizes: the box fits between its margins.
@end

The last one is a drawing to match. Read the numbers carefully and decide, for each, which part of the box it belongs to.

@web html Build the event passes to the pixel
Match this spec. The goal tab shows the result.

- `.wall`: 400px from outer edge to outer edge, with 20px of padding inside that.
- Each `.pass` fills the wall. It has a 2px border, except the left one, which is 8px, and 16px of padding.
- Inside a pass: the title has a 24px line height, then 4px of space, then the date with a 20px line height, then 12px of space, then the `.tag`, 72px wide and 28px tall.
- 16px of space between the two passes.
== goal
== file style.css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.wall { }
.pass { border: 2px solid #31507a; }
.title { font-size: 20px; line-height: 24px; }
.date { line-height: 20px; }
.tag { background: #ffe29a; text-align: center; line-height: 28px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Passes</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main class="wall">
      <article class="pass">
        <h2 class="title">Night market</h2>
        <p class="date">Friday, 19:00</p>
        <span class="tag">Free</span>
      </article>
      <article class="pass">
        <h2 class="title">Repair café</h2>
        <p class="date">Sunday, 11:00</p>
        <span class="tag">Free</span>
      </article>
    </main>
  </body>
</html>
== solve style.css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.wall { width: 400px; padding: 20px; }
.pass { border: 2px solid #31507a; border-left-width: 8px; padding: 16px; margin-bottom: 16px; }
.title { font-size: 20px; line-height: 24px; margin: 0; }
.date { line-height: 20px; margin: 4px 0 12px; }
.tag { display: block; width: 72px; height: 28px; background: #ffe29a; text-align: center; line-height: 28px; }
== wrong style.css | leaving the tag inline, so it ignores width and height
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.wall { width: 400px; padding: 20px; }
.pass { border: 2px solid #31507a; border-left-width: 8px; padding: 16px; margin-bottom: 16px; }
.title { font-size: 20px; line-height: 24px; margin: 0; }
.date { line-height: 20px; margin: 4px 0 12px; }
.tag { width: 72px; height: 28px; background: #ffe29a; text-align: center; line-height: 28px; }
== wrong style.css | keeping the browser's own margins on the heading and paragraph
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.wall { width: 400px; padding: 20px; }
.pass { border: 2px solid #31507a; border-left-width: 8px; padding: 16px; margin-bottom: 16px; }
.title { font-size: 20px; line-height: 24px; }
.date { line-height: 20px; margin-bottom: 12px; }
.tag { display: block; width: 72px; height: 28px; background: #ffe29a; text-align: center; line-height: 28px; }
== tests
test('the passes are 360px wide, 20px in from the left and top', () => {
  const r = rect('.pass');
  expect([r.left, r.top, r.width]).toEqual([20, 20, 360]);
});
test('each pass is 124px tall', () => {
  expect($$('.pass').map((p) => rect(p).height)).toEqual([124, 124]);
});
test('the text starts inside the border and padding', () => {
  expect(rect('.title').left).toBe(44);
});
test('the tag is 72 by 28, 12px under the date', () => {
  const t = rect('.tag');
  expect([t.width, t.height]).toEqual([72, 28]);
  expect(t.top - rect('.date').bottom).toBe(12);
  expect(rect('.date').top - rect('.title').bottom).toBe(4);
});
test('there is 16px between the passes', () => {
  const [a, b] = $$('.pass').map((p) => rect(p));
  expect(b.top - a.bottom).toBe(16);
});
== hint
With `border-box`, "400px from edge to edge" is `width: 400px`, padding included.
== hint
The browser gives `h2` and `p` margins of its own. Set them yourself. An inline `span` ignores a size.
== why
The height adds up as 2 + 16 + 24 + 4 + 20 + 12 + 28 + 16 + 2 = 124. When a box is a few pixels off, write its sum out like this and find the term you didn't choose.
@end

@ask
? Margin or padding?
Padding is inside: it grows the background and the area you can click. Margin is outside, between boxes. If the space should be coloured or clickable, use padding.
? Why does my page have a small white edge all round?
The browser's style sheet gives `body` a margin of 8px. Set `body { margin: 0; }` if you don't want it.
? Why is there a surprise about gaps between stacked blocks?
Top and bottom margins that touch can merge instead of adding up. That's the next lesson.
@end

@card With <code>box-sizing: border-box</code>, what does <code>width</code> include? :: Content, padding and border. Never margin.
@card How is <code>width: auto</code> on a block different from <code>100%</code>? :: auto takes what's left after margins, borders and padding. 100% adds them on top.
@card In what order are four values of <code>margin</code> or <code>padding</code> read? :: Top, right, bottom, left.
@card What does <code>text-overflow: ellipsis</code> need? :: A line that can't wrap and an overflow that isn't visible.
