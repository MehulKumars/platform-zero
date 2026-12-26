---
title: On top, stuck or in the corner
goal: Put a box on top of another, or keep it in view while the page scrolls.
min: 18
v: 2
---
A cinema wants a "Sold out" label in the corner of a film poster, on top of the picture. Flex and grid put boxes side by side. This needs one box **over** another.

@see css A label in the corner
.poster {
  position: relative;
}
.label {
  position: absolute;
  top: 8px;
  right: 8px;
}
== html
<div class="poster">
  <span class="label">Sold out</span>
  <p>The Lighthouse, 8 pm</p>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.poster { width: 220px; height: 130px; background: #3f5f86; color: white; border-radius: 8px; }
.poster p { margin: 0; padding: 90px 12px 0; }
.label { background: #fff1b8; color: #6b1f14; font-weight: 700; padding: 2px 10px; border-radius: 6px; }
@end

@quiz Is the label taking any room away from the words below it?
+ No, it floats over the poster and the words ignore it | Right. A box placed like this is lifted out of the layout.
- Yes, the words start under it | The words are where they would be without the label. It doesn't move anything.

@end

## Nudge a box, keep its place

The property `position` says how a box is placed. Its starting value is `static`, which means "where it falls". `relative` lets you move it from there with `top`, `right`, `bottom` and `left`.

@see css relative, moved 20px down and 30px right
.moved {
  position: relative;
  top: 20px;
  left: 30px;
}
== html
<div>Tickets</div>
<div class="moved">Snacks</div>
<div>Cloakroom</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
div { width: 150px; padding: 6px 10px; background: #e8eef7; border: 1px solid #7b8ba3; }
.moved { background: #ffd58a; border-color: #c98a1b; }
@end

`top: 20px` moves the box **down**: it keeps 20px of distance from where its top used to be. `left: 30px` moves it right.

@pic The old place stays empty
<svg viewBox="0 0 440 210">
  <rect class="box" x="60" y="10" width="200" height="50" rx="4"/>
  <text x="160" y="40">Tickets</text>
  <rect class="dash" x="60" y="70" width="200" height="50" rx="4"/>
  <text class="soft" x="160" y="85">its place</text>
  <rect class="mark" x="90" y="90" width="200" height="50" rx="4"/>
  <text x="190" y="120">Snacks</text>
  <rect class="box" x="60" y="160" width="200" height="40" rx="4"/>
  <text x="160" y="185">Cloakroom</text>
  <text class="code start" x="302" y="108">top: 20px</text>
  <text class="code start" x="302" y="130">left: 30px</text>
</svg>
== alt
The Snacks box is drawn lower and to the right of an empty dashed space where it was. The box after it hasn't moved.
@end

The neighbours don't move. The browser keeps the old space for the box, and draws it somewhere else.

@quiz A box has `position: relative; bottom: 10px;`. Which way does it move?
- Down | `bottom` measures from the box's old bottom edge, towards the inside.
+ Up | Right. It keeps 10px of distance from where its bottom was, so it rises.
- It doesn't move without `top` | Any one of the four is enough.

@end

## Out of the flow

`position: absolute` takes a box out of the layout altogether. The others close the gap. Its `top` and `right` are then measured from a **frame**: the nearest box around it that has a `position` other than `static`.

@word ~positioned :: A box whose `position` is anything other than `static`, such as `relative` or `absolute`.
@word ~frame :: The box an absolute element measures its `top`, `right`, `bottom` and `left` from.

### Which box is the frame

@pic The browser walks outwards until it finds a positioned box
<svg viewBox="0 0 470 210">
  <rect class="main" x="10" y="10" width="450" height="190" rx="10"/>
  <text class="code start" x="24" y="34">.poster  position: relative</text>
  <rect class="box" x="40" y="50" width="390" height="120" rx="8"/>
  <text class="code start" x="54" y="76">div  (static, skipped)</text>
  <rect class="mark" x="300" y="100" width="110" height="44" rx="6"/>
  <text x="355" y="127">label</text>
  <path d="M355 144v36"/>
  <path class="solid" d="M347 180l8 12 8-12z"/>
  <text class="soft" x="200" y="191">found: the frame</text>
</svg>
== alt
The label sits inside a static div, inside a poster with position relative. The static div is skipped, and the poster is the frame.
@end

With no positioned box around it, the frame is the page's first screenful, and the label lands in the corner of that. That's the usual mistake.

That's why you write `position: relative` on the parent. With no offsets it doesn't move at all. It only becomes the frame.

@spot css The label should sit in the poster's corner, and it sits in the corner of the whole page. Which line is missing something?
== code
.poster {
  width: 220px;  /*!!*/
}
.label {
  position: absolute;  ~~ this is what lifts the label out, and it's right
  top: 8px;  ~~ 8px from the frame's top, as wanted
  right: 8px;  ~~ 8px from the frame's right, as wanted
}
== why
`.poster` has no `position`, so it isn't a frame. Add `position: relative;` to it.
@end

### Stretch over the whole frame

`inset: 0` is short for `top: 0; right: 0; bottom: 0; left: 0`. It stretches an absolute box to cover its frame, which is how a shade over a picture is made.

@see css inset: 0 covers the poster
.poster {
  position: relative;
}
.shade {
  position: absolute;
  inset: 0;
}
== html
<div class="poster">
  <p>The Lighthouse</p>
  <div class="shade">Cancelled tonight</div>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.poster { width: 220px; height: 110px; background: #3f5f86; color: white; }
.poster p { margin: 0; padding: 10px; }
.shade { background: rgb(0 0 0 / 0.7); padding-top: 44px; text-align: center; }
@end

@web html Put the badge on the poster
Put the "New" badge `8px` from the top and `8px` from the right of its poster.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<h1>Now showing</h1>
<div class="poster">
  <span class="badge">New</span>
  <p>Salt and Wind</p>
</div>
== lock theme.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.poster { width: 240px; background: #3f5f86; color: white; padding: 80px 12px 4px; border-radius: 8px; }
.badge { background: #fff1b8; color: #6b1f14; font-weight: 700; padding: 2px 10px; border-radius: 6px; }
== file style.css
.poster {
}

.badge {
}
== solve style.css
.poster {
  position: relative;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}
== wrong style.css | the poster isn't positioned, so the badge goes to the corner of the page
.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}
== wrong style.css | relative on the badge, which only nudges it from where it was
.poster {
  position: relative;
}
.badge {
  position: relative;
  top: 8px;
  right: 8px;
}
== tests
test('the badge is 8px inside the top right corner of the poster', () => {
  const p = rect('.poster'), b = rect('.badge');
  expect(b.top - p.top).toBeCloseTo(8, 0);
  expect(p.right - b.right).toBeCloseTo(8, 0);
});
test('the film\'s name stays where it was', () => {
  expect(rect('.poster p').top - rect('.poster').top).toBeLessThan(120);
  expect(rect('.poster').width).toBeCloseTo(264, 0);
});
== goal
== hint
Two rules. One makes the poster the frame, the other places the badge.
== hint
`.poster { position: relative; }` and on the badge `position: absolute` with `top` and `right`.
== why
The badge now stays in the corner wherever the poster goes, and however wide it gets.
@end

## Stay in view

Two more values are about scrolling. `fixed` measures from the window, so the box stays put while the page moves under it. A "Book" link in the bottom corner of a screen is often built this way.

`sticky` is in between. The box sits in its normal place until scrolling would take it past the edge you name, such as `top: 0`. Then it holds there.

@pic A header with position sticky and top 0, before and after scrolling
<svg viewBox="0 0 470 210">
  <rect class="box" x="20" y="10" width="180" height="160" rx="6"/>
  <rect class="box" x="30" y="20" width="160" height="30" rx="3"/>
  <text x="110" y="40">Title</text>
  <rect class="main" x="30" y="56" width="160" height="30" rx="3"/>
  <text x="110" y="76">Header</text>
  <text class="soft" x="110" y="120">film</text>
  <text class="soft" x="110" y="150">film</text>
  <text class="soft" x="110" y="198">At the top</text>
  <rect class="box" x="270" y="10" width="180" height="160" rx="6"/>
  <rect class="main" x="280" y="10" width="160" height="30" rx="3"/>
  <text x="360" y="30">Header</text>
  <text class="soft" x="360" y="80">film</text>
  <text class="soft" x="360" y="115">film</text>
  <text class="soft" x="360" y="150">film</text>
  <text class="soft" x="360" y="198">Scrolled down</text>
</svg>
== alt
Before scrolling the header sits below the title. After scrolling, the title is gone and the header holds at the top of the window.
@end

`height` sets how tall a box is, and with `overflow: auto` a box scrolls inside itself. Scroll this one.

@see css Each day's name holds at the top
.times {
  height: 130px;
  overflow: auto;
}
h2 {
  position: sticky;
  top: 0;
}
== html
<div class="times">
  <h2>Friday</h2>
  <p>5 pm, Salt and Wind</p>
  <p>7 pm, The Lighthouse</p>
  <p>9 pm, Night Train</p>
  <h2>Saturday</h2>
  <p>5 pm, Night Train</p>
  <p>7 pm, Salt and Wind</p>
  <p>9 pm, The Lighthouse</p>
</div>
== style
body { margin: 10px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.times { border: 2px dashed #7b8ba3; }
h2 { margin: 0; font-size: 1em; background: #ffd58a; padding: 4px 8px; }
p { margin: 0; padding: 8px; }
@end

@web html Keep the header on screen
Make the cinema's `header` stay at the top of the window while the page scrolls.
== lock index.html
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="style.css">
<header>Harbour Cinema</header>
<main>
  <p>Salt and Wind, Friday at five.</p>
  <p>The Lighthouse, Friday at seven.</p>
  <p>Night Train, Friday at nine.</p>
</main>
== lock theme.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
header { background: #1d2733; color: white; padding: 12px 16px; font-weight: 700; }
main { padding: 0 16px; }
main p { margin: 0; padding: 200px 0; }
== file style.css
header {
}
== solve style.css
header {
  position: sticky;
  top: 0;
}
== wrong style.css | sticky without saying which edge to hold at
header {
  position: sticky;
}
== wrong style.css | relative, which scrolls away with the page
header {
  position: relative;
  top: 0;
}
== tests
test('the header is still at the top after scrolling', async () => {
  window.scrollTo(0, 500);
  await frame();
  expect(window.scrollY).toBeGreaterThan(400);
  expect(rect('header').top).toBeCloseTo(0, 0);
});
test('it does not cover the first film at the start', () => {
  expect(rect('main p').top).toBeGreaterThanOrEqual(rect('header').bottom);
});
== hint
It takes two declarations: the kind of position, and the edge to hold at.
== hint
`position: sticky;` and `top: 0;`
== why
`sticky` keeps the header's room at the top, so nothing hides under it at the start. With `fixed` it would have been lifted out and would cover the first lines.
@end

## Which one is in front

When positioned boxes overlap, the one that comes later in the HTML is drawn on top. `z-index` changes that: a higher number is nearer to you. It works on positioned boxes, and on flex and grid items.

@see css The first box is lifted above the second
.ticket {
  position: absolute;
}
.first {
  z-index: 1;
}
== html
<div class="ticket first">Row A, seat 4</div>
<div class="ticket second">Row B, seat 9</div>
== style
body { margin: 10px; height: 110px; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
.ticket { width: 160px; padding: 20px 10px; border: 2px solid #3466a8; border-radius: 8px; }
.first { top: 10px; left: 10px; background: #ffd58a; }
.second { top: 50px; left: 70px; background: #cfe0f5; }
@end

@pic z-index says how near to you a box is
<svg viewBox="0 0 470 190">
  <rect class="box" x="10" y="100" width="220" height="70" rx="6"/>
  <text x="90" y="142">page</text>
  <rect class="main" x="90" y="60" width="220" height="70" rx="6"/>
  <text x="200" y="118">z-index 1</text>
  <rect class="mark" x="170" y="20" width="220" height="70" rx="6"/>
  <text x="280" y="60">z-index 2</text>
  <path d="M430 40v112"/>
  <path class="solid" d="M422 40l8-12 8 12z"/>
  <text class="soft end" x="460" y="180">away from you</text>
  <text class="soft end" x="460" y="18">nearer</text>
</svg>
== alt
Three overlapping layers. The page is at the back, a box with z-index 1 is in front of it, and a box with z-index 2 is nearest.
@end

@quiz A sticky header slides under a positioned badge as you scroll, and the badge is drawn over it. What fixes it?
+ `z-index: 1;` on the header | Right. The header then stands in front of boxes that have no number.
- `z-index: 1;` on the badge | That lifts the badge, which is what you don't want.
- `top: 1px;` on the header | `top` moves it. It doesn't change what's in front.

@end

@deep Why a huge z-index sometimes loses
Some boxes make a group of their own, called a **stacking context**: among others, a positioned box with a `z-index` number, and every `fixed` or `sticky` box. Numbers inside a group are compared only with each other, and the whole group takes one place outside.

So a child with `z-index: 9999` can't rise above a neighbour of its group. Change the number on the group, not on the child. Keep numbers small, such as 1, 2 and 3.

A few other properties, such as `transform`, also turn a box into a frame for `absolute` and `fixed` children.
@end

@ask
? Can I build a whole page layout with `absolute`?
No. Boxes placed this way don't move each other aside, so text overlaps when it grows or the screen gets narrow. Use flex or grid for layout, and `absolute` for small things on top.
? Why did my sticky header stop sticking?
A sticky box holds only inside its parent, and against the nearest box that scrolls. A box around it with `overflow: hidden` counts as one that scrolls, though you can't scroll it.
@end

@card What makes a box the frame for an absolute child? :: A <code>position</code> other than <code>static</code>, usually <code>relative</code>.
@card What two declarations make a header stay at the top? :: <code>position: sticky</code> and <code>top: 0</code>.
@card How does <code>relative</code> differ from <code>absolute</code> for the boxes around it? :: With <code>relative</code> they keep its old place free. With <code>absolute</code> they close the gap.
