---
title: Normal flow and margins
goal: Predict where boxes land before any layout property, including when margins merge.
min: 28
needs: web/box-model
---
Write HTML with no positioning, no rows and no grids, and the browser still puts everything somewhere. That default arrangement is called **normal flow**. Every layout tool you learn later starts from it.

@quiz Two paragraphs are stacked. The first has `margin-bottom: 30px`, the second `margin-top: 20px`. How far apart are they?
- 50px | That would be the sum. Stacked blocks don't add these two up.
+ 30px | Right. The two margins merge, and the larger one is used.
- 20px | The later margin has no special claim. Size decides.

@end

## Two ways of flowing

Normal flow handles the two kinds of box you know in two different ways.

**Block formatting**: block boxes go one under another, in the order of the HTML, each as wide as its containing block allows.

**Inline formatting**: words and inline boxes are placed side by side into rows called **line boxes**. When a row is full, the next one starts. A line box is as tall as it needs to be to hold everything on it.

What if a parent holds loose text **and** a block, as in `<div>Hello <p>World</p></div>`? The `div` can't stack and line up at once, so the browser wraps the loose text in a box of its own, called an **anonymous box**. No selector can reach it. It only inherits.

## Text sits on a baseline

Inside a line box, things are lined up on the **baseline**, the invisible line that letters stand on. Letters such as `g` and `p` hang below it, so the line keeps some room underneath.

An image is inline. It stands on the baseline like a very tall letter, and the room for those hanging tails stays under it, even when the line holds no text at all.

@web html Close the gap under the photo
The frame's blue background shows as a strip under the picture. Make the frame fit the picture exactly, without setting any height.
== file style.css
body { margin: 1rem; font: 16px/1.5 system-ui, sans-serif; }
.frame { background: #31507a; width: 240px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Gallery</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="frame"><img src="hill.svg" width="240" height="150" alt="A green hill under a pale sky"></div>
    <p>Above the village, early spring.</p>
  </body>
</html>
== lock hill.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150"><rect width="240" height="150" fill="#cfe4f5"/><path d="M0 150 L0 110 Q90 30 240 120 L240 150 Z" fill="#5f7f68"/></svg>
== solve style.css
body { margin: 1rem; font: 16px/1.5 system-ui, sans-serif; }
.frame { background: #31507a; width: 240px; }
img { display: block; }
== wrong style.css | removing margins and padding, but the gap is neither
body { margin: 1rem; font: 16px/1.5 system-ui, sans-serif; }
.frame { background: #31507a; width: 240px; padding: 0; }
img { margin: 0; }
== wrong style.css | forcing the frame's height, which the task ruled out
body { margin: 1rem; font: 16px/1.5 system-ui, sans-serif; }
.frame { background: #31507a; width: 240px; height: 150px; }
== tests
test('the frame is exactly as tall as the picture', () => {
  expect(rect('.frame').height).toBe(150);
  expect(rect('img').height).toBe(150);
});
test('no height was set on the frame', () => {
  expect(source('style.css')).not.toMatch(/(^|[^-\w])height\s*:/);
});
== hint
The space isn't margin or padding. It belongs to the line the picture stands in.
== hint
Either take the picture out of the line (`display: block`) or stop lining it up on the baseline (`vertical-align`).
== why
`display: block` means there's no line box any more. `vertical-align: bottom` also works: the picture then lines up with the bottom of the line instead of the baseline.
@end

## When margins merge

Merging two vertical margins into one is called **margin collapsing**. It happens in block formatting only, and only top with bottom, never left with right.

@rule Which margins collapse
Two vertical margins collapse when nothing separates them:

1. the bottom of a box and the top of the **next sibling**
2. the top of a parent and the top of its **first child**, unless the parent has a top border or top padding, or has its own block formatting context (below), or there's text before the child
3. the bottom of a parent and the bottom of its **last child**, under the same conditions for the bottom, and only if the parent's `height` is `auto` and it has no `min-height` pushing them apart
4. the top and bottom of an **empty block** with no height, border or padding

Margins of floated boxes, absolutely positioned boxes (a later lesson), and the items of a flex or grid layout never collapse.
@end

@rule How big the merged margin is
| The margins are | Result |
|---|---|
| all positive | the largest |
| positive and negative | the largest positive plus the most negative |
| all negative | the most negative |
@end

So 30 and 20 give 30. And 30 with −20 gives 30 + (−20) = **10**. Any number of margins that touch become one, so work them all out together, not two at a time.

@quiz Three pairs of stacked blocks. What are the three gaps? Pair A: bottom 16, top 40. Pair B: bottom 24, top −8. Pair C: bottom −10, top −30.
- 56, 16, −40 | These are sums. A only takes the larger, and C takes the most negative.
+ 40, 16, −30 | Right. Largest, then positive plus negative, then most negative, so C overlaps by 30px.
- 40, 24, −10 | The negative margin in B does count, and in C "most negative" means −30.

@end

## The margin that escapes

Rule 2 is the one that surprises people. Here it is step by step.

@walk css A heading pushes its whole card down
The HTML is a `div class="card"` with a coloured background, holding an `h2`.
== code
.card { background: gold; }
h2 { margin-top: 30px; }
== step 1
| card margin-top = 0
The card has no border and no top padding, and no text before the heading.
== step 2
| h2 margin-top = 30
| ask: Where do the 30px appear? :: above the card, outside its gold | inside the card, above the heading | nowhere
The heading wants 30px above it. Nothing separates its top margin from the card's top margin, so rule 2 applies.
== step 1 2
| merged margin = 30
The two become one margin of 30px, the larger of 0 and 30. That margin sits **outside** the card, and the heading is flush with the card's top edge.
== step 1
| card = its own formatting context
Now add `display: flow-root` to the card. Its children's margins can no longer pass through its edge.
== step 2
| gap inside card = 30
The 30px are inside the gold, between the card's edge and the heading.
@end

This is how flow is designed, not a browser bug.

@why Why margins collapse at all
Normal flow is typesetting for documents. A paragraph wants some space above and below it, and so does the next one. If those added up, the space **between** two paragraphs would be double the space before the first.

The same goes for a paragraph inside a section inside an article: the outermost space should be one paragraph's worth, not three stacked. The price is that the rule also applies where you're thinking about boxes rather than paragraphs, such as a coloured card, and then it looks wrong.
@end

@demo html Catch the escaping margin
Add `display: flow-root;` to `.card` and watch the gold.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Escape</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <p class="before">Above the card</p>
    <div class="card"><h2>Tide times</h2></div>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.before { margin: 0; }
.card { background: gold; }
h2 { margin: 30px 0 0; }
== tests
test('the margin escapes until the card gets a formatting context', () => {
  expect(rect('h2').top).toBe(rect('.card').top);
  expect(rect('.card').top - rect('.before').bottom).toBe(30);
  $('.card').style.display = 'flow-root';
  expect(rect('h2').top - rect('.card').top).toBe(30);
});
== why
The heading is in the same place on screen both times. What moved is the card's top edge.
@end

@spot css A strip of page background shows between the dark top bar and the coloured banner. Which line causes it?
== code
.bar { margin: 0; background: #1d2733; color: white; }  ~~ No margin, so it adds no gap.
.banner { background: #f6c667; padding: 0 24px; }  ~~ Side padding only. It's why nothing holds the top, but it isn't what asks for space.
.banner h1 {
  margin-top: 40px;  /*!!*/
  margin-bottom: 0;  ~~ Removes space at the bottom.
}
== why
The heading is the banner's first child and the banner has no top border or padding, so the 40px pass through and appear above the banner. Move the space to `padding-top` on the banner, or give the banner `display: flow-root`.
@end

## Block formatting contexts

A **block formatting context**, or BFC, is a region that does its block layout on its own, cut off from the outside in three ways.

@rule What a BFC does, and what makes one
A box with a BFC:

- **contains its floats**: it grows tall enough to hold them
- **stays clear of floats outside it**: it sits beside them, not under them
- **keeps its children's margins inside**

Boxes that have one: the root element `html`; floated boxes; boxes with `position: absolute` or `fixed`; `inline-block` boxes; table cells; flex and grid items; boxes with `overflow` other than `visible` or `clip`; `display: flow-root`; boxes with `contain` set to `layout`, `paint` or `content`; containers for container queries (a later lesson); multi-column containers.
@end

`display: flow-root` exists for exactly this and does nothing else. `overflow: hidden` also works, and people reach for it, but it cuts off anything that sticks out, such as a menu or a shadow.

@quiz A card holds a dropdown menu that hangs below the card's bottom edge. To stop a heading's margin escaping, someone adds `overflow: hidden` to the card. What happens?
- The margin stays in, and nothing else changes | The margin does stay in, but `overflow: hidden` has a second job.
+ The margin stays in, and the menu is cut off at the card's edge | Right. Hiding overflow is what the property is for. `display: flow-root` gives the context without the cutting.
- The menu gets a scrollbar | That would be `auto` or `scroll`. With `hidden` there's no way to reach the rest.

@end

## Floats

`float: left` or `right` slides a box to one side and lets the **text** that follows wrap around it. Use it for that, a picture inside an article. `clear: both` on a later element moves it below the floats before it.

A float is taken out of the flow of blocks, so its parent doesn't count it when working out its own height.

@web html Keep the photo in its card
The photo is taller than the text, so it hangs out of its card and pushes into the next one. Make each card hold its own photo. The text should still wrap around it.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; max-width: 26rem; }
.card { background: #eef2f7; margin-bottom: 1rem; padding: 0.5rem; }
.card img { float: left; margin-right: 0.75rem; }
.card p { margin: 0; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Lodgers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="card"><img src="cat.svg" width="96" height="120" alt="A grey cat"><p>Miso, four years old.</p></div>
    <div class="card"><img src="cat.svg" width="96" height="120" alt="A grey cat"><p>Pepper, seven years old.</p></div>
  </body>
</html>
== lock cat.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 120"><rect width="96" height="120" fill="#d9d2c5"/><path d="M24 50 L28 24 L42 40 L54 40 L68 24 L72 50 Q76 80 48 82 Q20 80 24 50Z" fill="#6d7178"/><ellipse cx="48" cy="104" rx="28" ry="24" fill="#6d7178"/></svg>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; max-width: 26rem; }
.card { background: #eef2f7; margin-bottom: 1rem; padding: 0.5rem; display: flow-root; }
.card img { float: left; margin-right: 0.75rem; }
.card p { margin: 0; }
== wrong style.css | clearing the next card, so the first card still doesn't hold its photo
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; max-width: 26rem; }
.card { background: #eef2f7; margin-bottom: 1rem; padding: 0.5rem; clear: both; }
.card img { float: left; margin-right: 0.75rem; }
.card p { margin: 0; }
== wrong style.css | dropping the float, so the text no longer wraps
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; max-width: 26rem; }
.card { background: #eef2f7; margin-bottom: 1rem; padding: 0.5rem; }
.card img { margin-right: 0.75rem; display: block; }
.card p { margin: 0; }
== tests
test('each card is at least as tall as its photo', () => {
  for (const card of $$('.card')) expect(rect(card).bottom).toBeGreaterThanOrEqual(rect(card.querySelector('img')).bottom);
});
test('the text still sits beside the photo', () => {
  const img = rect('.card img'), p = rect('.card p');
  expect(p.top).toBeLessThan(img.bottom - 50);
  expect(css('.card img', 'float')).toBe('left');
});
test('the second photo starts inside the second card', () => {
  const [a, b] = $$('.card');
  expect(rect(b.querySelector('img')).left).toBe(rect(a.querySelector('img')).left);
});
== hint
The problem is the card's height, not the next card's position.
== hint
Which value of `display` gives a box a block formatting context and nothing else?
== why
With its own BFC, the card must contain its floats. The second card then starts below the first one, with its margin where you expect it.
@end

The last exercise applies the whole rule, the way the browser has to: first find every margin that touches, then merge them all at once.

@code js How big is the gap?
`a` is a box and `b` is the sibling right after it. Return the gap between them. A box is an object with `top` and `bottom` margins. It may also have:

- `edgeTop` or `edgeBottom`: `true` if it has a border or padding on that side
- `flowRoot`: `true` if it has its own block formatting context
- `first` and `last`: its first and last child boxes (auto height, no text around them)
== starter
function gap(a, b) {
  return Math.max(a.bottom, b.top);
}
== solution
function gap(a, b) {
  const margins = [];
  let box = a;
  while (box) {
    margins.push(box.bottom);
    box = box.edgeBottom || box.flowRoot ? undefined : box.last;
  }
  box = b;
  while (box) {
    margins.push(box.top);
    box = box.edgeTop || box.flowRoot ? undefined : box.first;
  }
  return Math.max(0, ...margins) + Math.min(0, ...margins);
}
== tests
check("the larger wins", gap({ top: 0, bottom: 30 }, { top: 20, bottom: 0 }), 30);
check("positive and negative", gap({ top: 0, bottom: 30 }, { top: -20, bottom: 0 }), 10);
check("two negatives", gap({ top: 0, bottom: -10 }, { top: -30, bottom: 0 }), -30);
check("a child's margin comes through", gap({ top: 0, bottom: 10 }, { top: 0, bottom: 0, first: { top: 50, bottom: 0 } }), 50);
check("padding stops it", gap({ top: 0, bottom: 10 }, { top: 0, bottom: 0, edgeTop: true, first: { top: 50, bottom: 0 } }), 10);
check("flow-root stops it", gap({ top: 0, bottom: 5, flowRoot: true, last: { top: 0, bottom: 40 } }, { top: 8, bottom: 0 }), 8);
check("grandchildren on both sides", gap({ top: 0, bottom: 12, last: { top: 0, bottom: 4, last: { top: 0, bottom: 25 } } }, { top: 16, bottom: 0, first: { top: -10, bottom: 0 } }), 15);
== wrong
function gap(a, b) {
  const merge = (x, y) => Math.max(0, x, y) + Math.min(0, x, y);
  const outer = (box, side, child, edge) =>
    box[child] && !box[edge] && !box.flowRoot ? merge(box[side], outer(box[child], side, child, edge)) : box[side];
  return merge(outer(a, "bottom", "last", "edgeBottom"), outer(b, "top", "first", "edgeTop"));
}
== hint
Walk down from `a` through `last` children, collecting each `bottom` margin, and stop where an edge or a BFC blocks the way. The box that has the edge still counts, its child doesn't.
== hint
Do the same from `b` with `first` and `top`, into the same list.
== hint
Then use the table once on the whole list: `Math.max(0, ...margins) + Math.min(0, ...margins)`.
== why
Merging two at a time goes wrong as soon as negatives are mixed in. Merging 30 with −10 gives 20, and 20 with 25 then gives 25, but all three together give 30 − 10 = 20.
@end

@deep Clearance, and floats beside blocks
When `clear` pushes an element down, the space it adds is called **clearance**, and it stops that element's margin from collapsing through its parent.

A normal block after a float is laid out as though the float weren't there: its background runs **underneath** the float. Only its lines of text are shortened to go round. A block with its own BFC can't overlap, so it becomes narrower and sits beside the float.
@end

@ask
? Should I use floats to build a layout?
No. They were used that way for years because there was nothing better. Use flexbox or grid, which come in the next unit, and keep floats for text around pictures.
? How do I avoid being surprised by collapsing?
Many people space things in one direction only, with margin at the bottom, or use `gap` in flex and grid layouts, where margins never collapse.
? Do side margins ever collapse?
No. Two inline boxes or two floats side by side keep both margins, and the gap is the sum.
@end

@card Two touching margins of 30px and -20px give what gap? :: 10px: the largest positive plus the most negative.
@card When does a child's top margin escape its parent? :: When the parent has no top border or padding, no BFC and no text before the child.
@card What does <code>display: flow-root</code> do? :: Gives the box a block formatting context: it holds its floats and keeps children's margins inside.
@card Why is there a gap under an image in a box? :: The image is inline and sits on the baseline, leaving room below for letters' tails.
