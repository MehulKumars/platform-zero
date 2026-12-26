---
title: Positioning and stacking
goal: Place a box where you mean and say which box paints on top.
min: 28
needs: web/box-model
---
A dialog box has `z-index: 9999`. The page header has `z-index: 10`. The header is still drawn on top of the dialog, and no bigger number changes that.

@quiz Guess what could cause it
- 9999 is above the largest number the browser allows | The limit is in the billions. The number is fine.
+ Something around the dialog is being compared with the header, and the 9999 only counts inside it | Right. By the end of this lesson you'll be able to find which element that is, and say why.
- The header comes first in the HTML, and earlier elements win | When nothing else decides, the **later** element wins. So the order in the HTML isn't helping the header.

@end

To get there you need two things: where a positioned box goes, and in what order boxes are painted.

## Five values of position

In normal flow, blocks stack down the page and each takes its own room. The `position` property can change that for one box. The offsets `top`, `right`, `bottom` and `left` then say how far to move it.

| Value | Keeps its room in the flow? | Offsets are measured from |
|---|---|---|
| `static`, the default | yes | nowhere, offsets are ignored |
| `relative` | yes | where the box already is |
| `absolute` | no | the edges of its containing block |
| `fixed` | no | the edges of the window |
| `sticky` | yes | the edges of the scrolling area |

`relative` moves only what you see. The neighbours behave as if the box never moved, so it can end up lying over them.

`absolute` and `fixed` take the box **out of the flow**. The boxes after it close up the gap, and it no longer pushes anything. A **positioned** element is one whose `position` is anything except `static`.

## The containing block

An absolute box needs a rectangle to measure from. That rectangle is called its **containing block**, and it also decides what `width: 50%` means.

@rule Which rectangle is the containing block
1. For `static`, `relative` and `sticky`: the **content box** of the nearest ancestor that lays out blocks, usually the parent.
2. For `absolute`: walk up the ancestors and stop at the first **positioned** one. Use its **padding box**, which is the area inside its border.
3. For `fixed`: the **viewport**, the part of the window that shows the page.
4. Exception for `absolute` and `fixed`: an ancestor with `transform`, `filter`, `perspective`, `contain: paint` or `contain: layout` (or `will-change` naming one of them) stops the walk too. Even a `fixed` box is then measured from that ancestor.
5. If the walk for `absolute` finds nothing, use a rectangle the size of the window at the very top of the page.

And two facts about offsets. With no offsets set, an absolute box **stays where it would have been** in the flow. With `inset: 0`, short for all four offsets at 0, it stretches to cover the containing block, as long as its width and height are `auto`.
@end

`transform` moves, turns or scales how a box is drawn. You'll use it properly in the motion lesson. Here it matters only because of rule 4.

@quiz `.card` has `position: relative; width: 300px; padding: 20px; border: 5px solid;`. Its child has `position: absolute; top: 0; left: 0; width: 50%;`. How wide is the child?
- 150px | That's half of the content width. An absolute box measures the padding box, which includes the padding.
+ 170px | Right. The padding box is 20 + 300 + 20 = 340px, and half of that is 170px. The border is outside it.
- 175px | That counts the border too. The containing block stops at the inside edge of the border.

@end

@why Why relative on the parent is so common
You want a label in the corner of **this** photo, not the corner of the page. CSS needs a way to say which ancestor is the frame of reference.

`position: relative` with no offsets moves nothing and keeps the box in the flow. Its only effect here is to make the box positioned, so the walk in rule 2 stops there.
@end

`sticky` is a mix. The box sits in the flow like any other until scrolling would carry it past the offset, for example `top: 0`. Then it holds there.

It has three conditions. It needs at least one offset. It holds against the nearest ancestor that can scroll, and an ancestor with `overflow: hidden` counts as one even though the reader can't scroll it. And it can't leave its own parent: when the parent scrolls away, the sticky box goes with it.

@web html Pin the badge and keep the header
Put the "Sold out" badge in the top right corner of its photo, 8px in from each edge. Make the header stay at the top of the screen while the page scrolls.
== goal
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { background: #1d2733; color: white; padding: 12px 16px; font-weight: 700; }
main { padding: 16px; max-width: 320px; margin: 0 auto; }
.photo { height: 160px; border-radius: 12px; background: linear-gradient(140deg, #b7c9b0, #5f7f68); }
.badge { display: inline-block; background: white; color: #8a1c15; font-weight: 700; font-size: 0.875rem; padding: 2px 10px; border-radius: 999px; }
.long { min-height: 1400px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plant shop</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header>Fern &amp; Pot</header>
    <main>
      <div class="photo"><span class="badge">Sold out</span></div>
      <h1>Boston fern</h1>
      <p class="long">Likes shade and damp soil. Scroll to test the header.</p>
    </main>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { background: #1d2733; color: white; padding: 12px 16px; font-weight: 700; position: sticky; top: 0; z-index: 1; }
main { padding: 16px; max-width: 320px; margin: 0 auto; }
.photo { height: 160px; border-radius: 12px; background: linear-gradient(140deg, #b7c9b0, #5f7f68); position: relative; }
.badge { display: inline-block; background: white; color: #8a1c15; font-weight: 700; font-size: 0.875rem; padding: 2px 10px; border-radius: 999px; position: absolute; top: 8px; right: 8px; }
.long { min-height: 1400px; }
== wrong style.css | making the badge absolute without making the photo positioned
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { background: #1d2733; color: white; padding: 12px 16px; font-weight: 700; position: sticky; top: 0; z-index: 1; }
main { padding: 16px; max-width: 320px; margin: 0 auto; }
.photo { height: 160px; border-radius: 12px; background: linear-gradient(140deg, #b7c9b0, #5f7f68); }
.badge { display: inline-block; background: white; color: #8a1c15; font-weight: 700; font-size: 0.875rem; padding: 2px 10px; border-radius: 999px; position: absolute; top: 8px; right: 8px; }
.long { min-height: 1400px; }
== wrong style.css | writing sticky without saying where it should stick
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { background: #1d2733; color: white; padding: 12px 16px; font-weight: 700; position: sticky; }
main { padding: 16px; max-width: 320px; margin: 0 auto; }
.photo { height: 160px; border-radius: 12px; background: linear-gradient(140deg, #b7c9b0, #5f7f68); position: relative; }
.badge { display: inline-block; background: white; color: #8a1c15; font-weight: 700; font-size: 0.875rem; padding: 2px 10px; border-radius: 999px; position: absolute; top: 8px; right: 8px; }
.long { min-height: 1400px; }
== tests
test('the badge sits in the top right of the photo', () => {
  const photo = rect('.photo'), badge = rect('.badge');
  expect(badge.top - photo.top).toBeCloseTo(8, 0);
  expect(photo.right - badge.right).toBeCloseTo(8, 0);
});
test('the header is still there after scrolling', async () => {
  window.scrollTo(0, 600);
  await frame();
  expect(window.scrollY).toBeGreaterThan(500);
  expect(rect('header').top).toBeCloseTo(0, 0);
});
test('the header does not cover the start of the page', () => {
  expect(rect('.photo').top).toBeGreaterThanOrEqual(rect('header').bottom);
});
== hint
The badge is placed against the closest ancestor that has a `position`. Give the photo `position: relative`.
== hint
`sticky` needs an offset. Add `top: 0` to the header.
== why
The photo didn't move when it became positioned. The header kept its room in the flow, which is why the photo starts below it. A `fixed` header would have left the flow and covered the top of the page.
@end

@spot css A sticky sidebar inside `.layout` never sticks. Which line is the cause?
== code
.layout {
  max-width: 60rem;  ~~ A width limit has no effect on sticking.
  overflow: hidden; /*!!*/
}
.sidebar {
  position: sticky;  ~~ Correct, together with an offset.
  top: 1rem;  ~~ The offset sticky needs.
}
== why
`overflow: hidden` makes `.layout` the box that sticky holds against, instead of the page. `.layout` never scrolls, so there's never anything to hold against.
@end

@web html The button that scrolls away
The Help button is `fixed`, so it should sit 16px from the bottom right of the window. Instead it's at the far end of the page. Find the cause and fix it. The HTML is locked.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.page { padding: 16px; transform: translateX(0); }
.story { min-height: 1600px; }
.help { position: fixed; right: 16px; bottom: 16px; padding: 10px 16px; border: 0; border-radius: 999px; background: #1f5fbf; color: white; font: inherit; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="page">
  <h1>Returning a parcel</h1>
  <p class="story">Pack the item, print the label and drop it at any post office.</p>
  <button class="help">Help</button>
</div>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.page { padding: 16px; }
.story { min-height: 1600px; }
.help { position: fixed; right: 16px; bottom: 16px; padding: 10px 16px; border: 0; border-radius: 999px; background: #1f5fbf; color: white; font: inherit; }
== wrong style.css | changing fixed to absolute, which still scrolls with the page
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.page { padding: 16px; transform: translateX(0); }
.story { min-height: 1600px; }
.help { position: absolute; right: 16px; bottom: 16px; padding: 10px 16px; border: 0; border-radius: 999px; background: #1f5fbf; color: white; font: inherit; }
== tests
const near = () => {
  const r = rect('.help');
  expect(window.innerHeight - r.bottom).toBeCloseTo(16, 0);
  expect(document.documentElement.clientWidth - r.right).toBeCloseTo(16, 0);
};
test('the button is in the corner of the window at the start', () => near());
test('and still there after scrolling', async () => {
  window.scrollTo(0, 700);
  await frame();
  expect(window.scrollY).toBeGreaterThan(600);
  near();
});
== hint
The `.help` rule is correct. Read rule 4 of the containing block and look at the button's ancestors.
== hint
`translateX(0)` moves nothing on screen, but it still counts as a `transform`. Remove it.
== why
A leftover `transform` from a slide-in effect is the usual way this happens. It draws nothing different, so nobody suspects it.
@end

## Who paints on top

The browser paints boxes one after another, and a later one covers an earlier one. `z-index` changes the order, but only for positioned boxes and for items inside a flex or grid container (the next two lessons).

The browser doesn't sort the whole page by `z-index`. It sorts inside groups called **stacking contexts**.

@rule What starts a stacking context
- the root element, `<html>`
- a positioned element with a `z-index` other than `auto` (the default)
- any `fixed` or `sticky` element
- a flex or grid item with a `z-index` other than `auto`
- `opacity` below 1, which makes a box partly see-through
- `transform`, `filter`, `perspective`, `clip-path`, `mask`, or `mix-blend-mode` other than `normal`
- `isolation: isolate`, or `will-change` naming one of these properties
- elements in the **top layer**, such as a dialog opened with `showModal()`, which paint above everything else
@end

@rule The order inside one stacking context
1. The background and border of the element that started it.
2. Positioned children with a negative `z-index`.
3. Ordinary blocks in the flow.
4. Floats.
5. Text and other inline content.
6. Positioned boxes with `z-index` `auto` or `0`, and contexts started by things like `opacity`.
7. Positive `z-index`, smallest first.

Within one step, the box that comes later in the HTML paints later. A whole stacking context takes **one** place in this order, and everything inside it goes there together.
@end

"Children" here means everything inside, down to the nearest element that starts its own context.

@walk html Numbering five boxes
Which order are these painted in, from the bottom up?
== code
<body>
  <div style="position: relative; z-index: 2">A</div>
  <div style="position: absolute">B</div>
  <div>C</div>
  <div style="position: relative; z-index: -1">D</div>
  <div style="position: relative; z-index: 1">E</div>
</body>
== step 5
| painted = D
D has a negative `z-index`, so it goes in step 2, before any ordinary block.
== step 4
| painted = D, C
C isn't positioned. It's an ordinary block, painted in step 3 (its text in step 5).
== step 3
| painted = D, C, B
| ask: A and E are still left. Which is painted next? :: E | A
B is positioned with `z-index: auto`, so it goes in step 6.
== step 6
| painted = D, C, B, E
E has `z-index: 1`. Both A and E are in step 7, and the smaller number goes first.
== step 2
| painted = D, C, B, E, A
A comes first in the HTML, but 2 is the largest number, so A ends up on top.
@end

@quiz Three boxes overlap. In the HTML they come in this order: a `.toast` with `position: fixed` and no `z-index`, a `.note` with `opacity: 0.9` and no position, and a plain `div`. Which is on top?
- The plain div, because it comes last | Source order only settles boxes in the same step. The plain div is in step 3, below the other two.
+ The note | Right. The toast and the note are both in step 6, and the note comes later in the HTML.
- The toast, because `fixed` floats above the page | `fixed` with `z-index: auto` is in step 6 like the note. It comes earlier, so the note covers it.

@end

Now the dialog from the start.

@walk css Why 9999 loses to 10
The HTML has a `header`, then a `main` with the `.modal` inside it.
== code
header { position: relative; z-index: 10; }
main   { opacity: 0.99; }
.modal { position: fixed; z-index: 9999; }
== step 2
| row The root context: main
`opacity` below 1 makes `main` start a stacking context. From outside it's now one unit.
== step 3
| row Inside main: modal 9999
The modal's 9999 is compared only with other boxes **inside** `main`.
== step 1
| row The root context: main, header 10
| ask: What does the browser compare to decide between the header and the modal? :: header (10) with main (no z-index) | header (10) with the modal (9999)
In the root context the two competitors are the header, in step 7, and all of `main`, in step 6. Step 7 paints after step 6, so the header covers `main` and the modal with it.
@end

The fix is to remove what started the context (here, the odd `opacity`), or to move the dialog out of `main` in the HTML. Raising 9999 does nothing.

@why Why layers are grouped
Picture a date picker that uses 1, 2 and 3 internally. If every number on the page were compared directly, another team's banner with `z-index: 2` could slip between the picker's own layers.

Grouping keeps a component's layers together whatever numbers its neighbours use. The price is the surprise you saw: an innocent `opacity` can create a group you didn't ask for. When you want one on purpose, write `isolation: isolate`, which does nothing else.
@end

@web html Free the trapped tooltip
The tooltip under the Sort button is hidden behind the list's sticky heading, even with `z-index: 9999`. Make the whole tooltip visible, with **no `z-index` above 10** anywhere. The heading must still stay on top of the rows when the list scrolls.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.toolbar { position: relative; z-index: 1; padding: 8px 16px; background: white; }
.tip { position: absolute; top: 44px; left: 16px; z-index: 9999; background: #1d2733; color: white; padding: 12px; border-radius: 8px; width: 12rem; }
.head { position: sticky; top: 0; z-index: 2; margin: 0; padding: 10px 16px; background: #dfe7f0; font-weight: 700; }
.row { margin: 0; padding: 24px 16px; border-bottom: 1px solid #dde3ea; }
.new { position: relative; background: #fff1b8; border-radius: 4px; padding: 0 6px; }
.end { height: 1200px; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="toolbar">
  <button>Sort</button>
  <div class="tip" role="tooltip">Newest orders are shown first. Press again to reverse.</div>
</div>
<div class="list">
  <p class="head">Orders</p>
  <p class="row">Order 1041 <span class="new">new</span></p>
  <p class="row">Order 1040</p>
  <p class="row">Order 1039</p>
</div>
<div class="end"></div>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.toolbar { position: relative; padding: 8px 16px; background: white; }
.tip { position: absolute; top: 44px; left: 16px; z-index: 10; background: #1d2733; color: white; padding: 12px; border-radius: 8px; width: 12rem; }
.head { position: sticky; top: 0; z-index: 2; margin: 0; padding: 10px 16px; background: #dfe7f0; font-weight: 700; }
.row { margin: 0; padding: 24px 16px; border-bottom: 1px solid #dde3ea; }
.new { position: relative; background: #fff1b8; border-radius: 4px; padding: 0 6px; }
.end { height: 1200px; }
== wrong style.css | only lowering the tooltip's number, which leaves it inside the toolbar's context
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.toolbar { position: relative; z-index: 1; padding: 8px 16px; background: white; }
.tip { position: absolute; top: 44px; left: 16px; z-index: 10; background: #1d2733; color: white; padding: 12px; border-radius: 8px; width: 12rem; }
.head { position: sticky; top: 0; z-index: 2; margin: 0; padding: 10px 16px; background: #dfe7f0; font-weight: 700; }
.row { margin: 0; padding: 24px 16px; border-bottom: 1px solid #dde3ea; }
.new { position: relative; background: #fff1b8; border-radius: 4px; padding: 0 6px; }
.end { height: 1200px; }
== wrong style.css | taking the number off the heading, so the "new" labels scroll over it
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
.toolbar { position: relative; z-index: 1; padding: 8px 16px; background: white; }
.tip { position: absolute; top: 44px; left: 16px; z-index: 10; background: #1d2733; color: white; padding: 12px; border-radius: 8px; width: 12rem; }
.head { position: sticky; top: 0; z-index: auto; margin: 0; padding: 10px 16px; background: #dfe7f0; font-weight: 700; }
.row { margin: 0; padding: 24px 16px; border-bottom: 1px solid #dde3ea; }
.new { position: relative; background: #fff1b8; border-radius: 4px; padding: 0 6px; }
.end { height: 1200px; }
== tests
const onTop = (el, x, y) => el.contains(document.elementFromPoint(x, y));
test('the whole tooltip is visible', () => {
  const tip = $('.tip'), r = rect('.tip');
  for (const y of [r.top + 4, r.top + r.height / 2, r.bottom - 4]) expect(onTop(tip, r.left + r.width / 2, y), 'Something covers the tooltip').toBe(true);
});
test('no z-index above 10', () => {
  for (const el of $$('*')) {
    const z = Number(css(el, 'zIndex'));
    if (!Number.isNaN(z)) expect(z).toBeLessThanOrEqual(10);
  }
});
test('the heading stays on top of the rows', async () => {
  $('.tip').style.display = 'none';
  const tag = $('.new');
  window.scrollTo(0, rect('.new').top - 8);
  await frame();
  const r = tag.getBoundingClientRect();
  expect(onTop($('.head'), r.left + r.width / 2, r.top + r.height / 2), 'A row paints over the heading').toBe(true);
});
== hint
Which ancestor of the tooltip starts a stacking context? Its number is what the heading is really compared with.
== hint
The toolbar has `z-index: 1` and the heading has 2. Take the toolbar's `z-index` away, or raise it above the heading's.
== why
Without its `z-index`, the toolbar no longer starts a context, so the tooltip's own number is compared with the heading's. Raising the toolbar to 3 or more also works: then the whole group outranks the heading.
@end

The last one has two traps. Work out which contexts exist before you type.

@web html Drawer, backdrop and toast
The menu drawer is open. Layer the page like this, using no `z-index` above 40:

1. The **backdrop** darkens everything behind the menu, including the header.
2. The **drawer** (the menu) is above the backdrop.
3. The **toast** (the "Saved" message) is above all of it.

You may edit both files. Write your layer numbers in a comment at the top of the CSS, so the next person knows them.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { position: sticky; top: 0; z-index: 10; padding: 16px; background: #1d2733; color: white; }
.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 300px; z-index: 9999; background: white; color: #1f2933; padding: 16px; }
main { padding: 16px; opacity: 0.99; }
.badge { position: relative; z-index: 1; background: #fff1b8; padding: 2px 8px; }
.backdrop { position: fixed; inset: 0; z-index: 20; background: rgb(0 0 0 / 0.5); }
.toast { position: fixed; right: 16px; bottom: 16px; width: 340px; background: #1f6f43; color: white; padding: 16px; border-radius: 8px; }
.end { height: 1200px; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<header>
  <strong>Tool Library</strong>
  <nav class="drawer"><a href="#loans">My loans</a></nav>
</header>
<main>
  <p>Cordless drill <span class="badge">due Friday</span></p>
  <div class="end"></div>
  <div class="toast" role="status">Saved</div>
</main>
<div class="backdrop"></div>
== solve style.css
/* Layers: header 10, backdrop 20, drawer 30, toast 40 */
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { position: sticky; top: 0; z-index: 10; padding: 16px; background: #1d2733; color: white; }
.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 300px; z-index: 30; background: white; color: #1f2933; padding: 16px; }
main { padding: 16px; }
.badge { position: relative; z-index: 1; background: #fff1b8; padding: 2px 8px; }
.backdrop { position: fixed; inset: 0; z-index: 20; background: rgb(0 0 0 / 0.5); }
.toast { position: fixed; right: 16px; bottom: 16px; width: 340px; z-index: 40; background: #1f6f43; color: white; padding: 16px; border-radius: 8px; }
.end { height: 1200px; }
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<header>
  <strong>Tool Library</strong>
</header>
<nav class="drawer"><a href="#loans">My loans</a></nav>
<main>
  <p>Cordless drill <span class="badge">due Friday</span></p>
  <div class="end"></div>
  <div class="toast" role="status">Saved</div>
</main>
<div class="backdrop"></div>
== wrong style.css | new numbers, but the drawer is still shut inside the header's context
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { position: sticky; top: 0; z-index: 10; padding: 16px; background: #1d2733; color: white; }
.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 300px; z-index: 30; background: white; color: #1f2933; padding: 16px; }
main { padding: 16px; }
.badge { position: relative; z-index: 1; background: #fff1b8; padding: 2px 8px; }
.backdrop { position: fixed; inset: 0; z-index: 20; background: rgb(0 0 0 / 0.5); }
.toast { position: fixed; right: 16px; bottom: 16px; width: 340px; z-index: 40; background: #1f6f43; color: white; padding: 16px; border-radius: 8px; }
.end { height: 1200px; }
== also index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<header>
  <strong>Tool Library</strong>
  <nav class="drawer"><a href="#loans">My loans</a></nav>
</header>
<main>
  <p>Cordless drill <span class="badge">due Friday</span></p>
  <div class="end"></div>
  <div class="toast" role="status">Saved</div>
</main>
<div class="backdrop"></div>
== wrong style.css | main still has its opacity, so the toast stays under the backdrop
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { position: sticky; top: 0; z-index: 10; padding: 16px; background: #1d2733; color: white; }
.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 300px; z-index: 30; background: white; color: #1f2933; padding: 16px; }
main { padding: 16px; opacity: 0.99; }
.badge { position: relative; z-index: 1; background: #fff1b8; padding: 2px 8px; }
.backdrop { position: fixed; inset: 0; z-index: 20; background: rgb(0 0 0 / 0.5); }
.toast { position: fixed; right: 16px; bottom: 16px; width: 340px; z-index: 40; background: #1f6f43; color: white; padding: 16px; border-radius: 8px; }
.end { height: 1200px; }
== tests
const at = (x, y) => document.elementFromPoint(x, y);
const mid = (s) => { const r = rect(s); return [r.left + r.width / 2, r.top + r.height / 2]; };
test('the backdrop covers the header and the page', () => {
  for (const [x, y] of [[20, 20], [mid('.badge')[0], mid('.badge')[1]], [20, 400]]) expect(at(x, y) === $('.backdrop'), 'Something shows above the backdrop').toBe(true);
});
test('the drawer is above the backdrop', () => {
  expect($('.drawer').contains(at(...mid('.drawer'))), 'The drawer is covered').toBe(true);
});
test('the toast is above everything', () => {
  const r = rect('.toast');
  for (const x of [r.left + 6, r.right - 6]) expect($('.toast').contains(at(x, r.top + r.height / 2)), 'Something covers the toast').toBe(true);
});
test('no z-index above 40', () => {
  for (const el of $$('*')) {
    const z = Number(css(el, 'zIndex'));
    if (!Number.isNaN(z)) expect(z).toBeLessThanOrEqual(40);
  }
});
== hint
Two ancestors start stacking contexts: the header (sticky) and `main` (look at its rules).
== hint
The drawer sits inside the header, so it's compared with the backdrop as part of the header. You can move it in the HTML.
== hint
Remove `opacity` from `main`, then give the backdrop, drawer and toast rising numbers.
== why
A short written list of layers beats a race to bigger numbers. Things that must cover the page, such as drawers, dialogs and toasts, are safest near the end of `body`, outside every component's context. The browser's own modal dialogs and popovers solve this by using the top layer.
@end

@ask
? Should I lay out a whole page with `position: absolute`?
No. Absolute boxes don't push each other, so text overlaps when it grows or the screen narrows. Use it for small things pinned to a corner, and flex or grid for layout.
? How do I find which element started a context?
Start at the covered element and walk up through its ancestors in the developer tools, checking each against the list above. The one compared with the covering element is the outermost of these that doesn't also contain that element.
? Is there anything wrong with `z-index: -1`?
It paints the box behind the ordinary content of its stacking context. If that context is far up the page, the box can vanish behind a background. `isolation: isolate` on the parent keeps it just behind that parent's content.
@end

@card What does an absolute box measure its offsets from? :: The padding box of the nearest positioned ancestor (or one with a transform, filter or containment).
@card Why might a fixed box scroll away with the page? :: An ancestor has a transform, filter, perspective or containment, so the box is measured from it instead of the window.
@card Why can a child with z-index 9999 be covered by z-index 10? :: An ancestor starts a stacking context. The 9999 only counts inside it, and the whole context is compared with the 10.
