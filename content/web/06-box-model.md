---
title: Boxes and positioning
goal: Work out how big a box will be, and place things exactly where you mean to.
min: 16
needs: web/selectors
---
Every element on a page is a rectangle. From the inside out it has **content**, then **padding** (space inside the edge), then a **border**, then **margin** (space outside, pushing neighbours away).

@quiz A box has `width: 200px; padding: 20px; border: 5px solid;` and no other rules. How wide is it on screen, border to border?
- 200px | That would be natural to expect. By default `width` covers only the content.
- 225px | Padding and border are on both sides, so each counts twice.
+ 250px | Right: 200 + 20 + 20 + 5 + 5.

@end

`box-sizing: border-box` makes `width` mean what you expected: padding and border fit inside it. Most sites switch it on for everything, in their first lines of CSS.

```css
*, *::before, *::after { box-sizing: border-box; }
```

@demo html Feel the difference
Change `content-box` to `border-box` and watch the right edge.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Box</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <div class="frame">
      <div class="box">width: 100%</div>
    </div>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
.frame { width: 260px; border: 2px dashed #8a94a0; }
.box {
  box-sizing: content-box;
  width: 100%;
  padding: 24px;
  border: 4px solid #1f5fbf;
  background: #e6effb;
}
== tests
test('with content-box the box sticks out of its frame', async () => {
  expect(rect('.box').width).toBe(316);
  $('.box').style.boxSizing = 'border-box';
  expect(rect('.box').width).toBe(260);
});
== why
100% of 260 is 260 for the content alone, so padding and border add 56 pixels on top. With `border-box` they come out of the 260.
@end

## Block and inline

A **block** box, such as a `p` or `div`, starts on a new line and fills the width. An **inline** box, such as `a` or `strong`, sits inside a line of text. `display` can change which is which.

@sort What happens to each on an inline element, like a `span`?
== buckets
Works
Ignored
== items
2 width: 200px | An inline box is as wide as its text.
2 height: 60px | Height comes from the line.
2 margin-top: 30px | Top and bottom margins don't move inline boxes.
1 margin-left: 30px | Side margins do push neighbouring words.
1 background-color: gold | It paints behind the words.
== why
When you need both, `display: inline-block` flows with the text and also takes a size and margins.
@end

## Margins that merge

@quiz A paragraph with `margin-bottom: 30px` is followed by one with `margin-top: 20px`. How big is the gap?
+ 30px | Right. Vertical margins of neighbouring blocks **collapse** into the larger one.
- 50px | That's what happens side by side, or inside a flex or grid layout. Stacked blocks don't add up.
- 20px | The larger margin wins, not the later one.

@end

It also happens between a box and its first child: the child's top margin can poke out above the parent. Padding on the parent stops that. So does `display: flow-root`.

When content is bigger than its box it **overflows**, spilling out by default. `overflow: auto` adds a scrollbar when needed, and `overflow: hidden` cuts it off.

@web html Fix the recipe card
On a narrow phone this card is wider than the screen, and a long line of the recipe spills out. Keep the card's padding. Make it fit, and let the `pre` scroll sideways inside it.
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
The `pre` needs `overflow: auto`.
== why
Two lines cure most sideways scrolling: `box-sizing: border-box` for the sizes, and `overflow: auto` on the things that can't wrap.
@end

## Moving a box

`position` takes a box out of the usual stacking, or lets it be nudged. `relative` shifts it but keeps its old space. `absolute` removes it from the flow and places it against the nearest **positioned** ancestor. `fixed` pins it to the screen. `sticky` scrolls normally until it reaches the offset you give, then holds while its parent is still in view.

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
`position: relative` on the parent moves nothing. It's there to be the frame of reference for the absolute child.
@end

@spot css A sticky sidebar inside `.layout` never sticks. Which line is the cause?
== code
.layout {
  max-width: 60rem;  ~~ A width limit has no effect on sticking.
  overflow: hidden; /*!! */
}
.sidebar {
  position: sticky;  ~~ Correct, together with an offset.
  top: 1rem;  ~~ The offset sticky needs.
  align-self: start;  ~~ In a flex or grid layout this stops the sidebar stretching to full height, which would leave it no room to move.
}
== why
`overflow: hidden` on an ancestor makes that ancestor the box that sticky measures against. It never scrolls, so the sidebar never sticks.
@end

@ask
? Margin or padding?
Padding is inside: it grows the background and the area you can click. Margin is outside, between boxes. For gaps in a flex or grid layout, `gap` is tidier than either.
? Why is my `z-index` ignored?
It only works on positioned boxes and on flex or grid items. It's also compared within a group, called a stacking context, so a child can't rise above something its parent sits under.
? Should I lay out a page with `position: absolute`?
No. Absolute boxes don't push each other, so text overlaps when it grows or the screen narrows. Use it for small things pinned to a corner. Use flex or grid for layout.
@end

@card With `box-sizing: border-box`, what does `width` include? :: Content, padding and border. Not margin.
@card Two stacked blocks have margins of 30px and 20px between them. What's the gap? :: 30px. Vertical margins collapse to the larger one.
@card What does an absolute box measure its offsets from? :: Its nearest positioned ancestor, so give the parent `position: relative`.
@card Name two reasons `position: sticky` does nothing. :: No offset such as `top`, or an ancestor with `overflow: hidden`.
