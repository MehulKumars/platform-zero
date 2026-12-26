---
title: Movement that helps
goal: Ease changes and add small animations, and keep still for people who ask.
min: 18
v: 2
---
Boulder Barn is a climbing wall with a booking page. Point at each of these two buttons, or tap them.

@see css Two buttons, the same new colour
button {
  background-color: #1d4e89;
}
button:hover {
  background-color: #b4531a;
}
.soft {
  transition: background-color 200ms;
}
== html
<button>Book a climb</button>
<button class="soft">Book a lesson</button>
== style
body { font-family: system-ui, sans-serif; }
button { color: white; border: 0; border-radius: 8px; padding: 10px 16px; font-size: 1rem; margin-right: 8px; }
@end

@quiz What's different about the second button?
+ Its colour changes over a short moment instead of all at once | Right. It passes through the colours in between, for a fifth of a second.
- It ends up a different colour | Both end on the same orange. Only the way there differs.
- It waits longer before it starts | It starts at once. It takes a moment to arrive.

@end

## Ease from one style to another

A **transition** tells the browser: when this property changes, don't jump, move there step by step.

@anatomy css The line that does it
.soft {
  transition: background-color 200ms ease-out;
}
== part transition :: Property | Asks for smooth changes.
== part background-color :: What | The one property to watch.
== part 200ms :: How long | 200 milliseconds, a fifth of a second.
== part ease-out :: Pace | Starts fast and slows down at the end. You can leave it out.
@end

@pic What happens during 200 milliseconds
<svg viewBox="0 0 460 140">
  <rect class="main" x="20" y="30" width="76" height="50" rx="8"/>
  <rect class="box" x="118" y="30" width="76" height="50" rx="8"/>
  <rect class="box" x="216" y="30" width="76" height="50" rx="8"/>
  <rect class="box" x="314" y="30" width="76" height="50" rx="8"/>
  <path d="M20 100h370"/>
  <path class="solid" d="M390 92l14 8-14 8z"/>
  <text x="58" y="60">blue</text>
  <text class="soft" x="156" y="60">mix</text>
  <text class="soft" x="254" y="60">mix</text>
  <text x="352" y="60">orange</text>
  <text class="start" x="20" y="126">0ms</text>
  <text class="end" x="390" y="126">200ms</text>
</svg>
== alt
Over 200 milliseconds the button goes from blue through two in-between mixes to orange.
@end

Small changes on a page feel right at about 150 to 250 milliseconds. Shorter looks like a jump. Longer makes people wait.

### Where the line goes

Put `transition` on the element's ordinary rule, not on the `:hover` rule. Then it works both ways, when the pointer arrives and when it leaves.

@spot css The button eases to orange, then snaps back to blue. Which line is in the wrong place?
== code
button { background-color: #1d4e89; }  ~~ The resting colour. It's where the button returns to.
button:hover {
  background-color: #b4531a;  ~~ The colour under the pointer. It belongs here.
  transition: background-color 200ms;  /*!!*/
}
== why
The `transition` only exists while the pointer is over the button. When the pointer leaves, the line is gone too, so the way back is a jump. Move it into the `button` rule.
@end

@web html Soften the booking button
Make the colour change take `200ms`, on the way in and on the way out.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Barn</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Boulder Barn</h1>
    <button>Book a climb</button>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; padding: 16px; }
button { color: white; border: 0; border-radius: 8px; padding: 12px 18px; font-size: 1rem; background-color: #1d4e89; }
button:hover { background-color: #b4531a; }
== solve style.css
body { font-family: system-ui, sans-serif; padding: 16px; }
button { color: white; border: 0; border-radius: 8px; padding: 12px 18px; font-size: 1rem; background-color: #1d4e89; transition: background-color 200ms; }
button:hover { background-color: #b4531a; }
== wrong style.css | on the hover rule, so the way back jumps
button { color: white; background-color: #1d4e89; }
button:hover { background-color: #b4531a; transition: background-color 200ms; }
== wrong style.css | no unit, so the whole line is skipped
button { color: white; background-color: #1d4e89; transition: background-color 200; }
button:hover { background-color: #b4531a; }
== tests
test('the button has a transition of 200ms even when nobody points at it', () => {
  expect(css('button', 'transitionDuration'), 'The button rule needs transition: background-color 200ms').toBe('0.2s');
  expect(css('button', 'transitionProperty')).toMatch(/background|all/);
});
test('the two colours are still blue and orange', () => {
  expect(css('button', 'backgroundColor')).toBe('rgb(29, 78, 137)');
});
== hint
The line goes in the `button` rule, next to the colour.
== hint
`transition: background-color 200ms;`
== why
The browser now works out every colour between the two, in both directions.
@end

@word ~transition, transitions :: A change of style that takes a moment, such as a colour that fades to another over 200 milliseconds.

## Move without pushing

A card that lifts a little under the pointer says "you can press me". For movement, use `transform`. It moves, grows or turns a box **where it's drawn**, and the boxes around it stay put.

@see css Three kinds of transform
.a { transform: translateY(-10px); }
.b { transform: scale(1.15); }
.c { transform: rotate(-6deg); }
== html
<div class="row">
  <div>still</div>
  <div class="a">up</div>
  <div class="b">bigger</div>
  <div class="c">turned</div>
</div>
== style
body { font-family: system-ui, sans-serif; }
.row { display: flex; gap: 20px; padding: 16px 8px; }
.row div { width: 64px; height: 48px; display: grid; place-items: center; background-color: #dbe7f5; border-radius: 8px; font-size: 0.85rem; }
@end

`translateY(-10px)` moves up by 10 pixels, and `translateX()` moves sideways. `scale(1.15)` draws it 15 percent bigger. `rotate(-6deg)` turns it 6 degrees to the left.

@word ~transform, transforms :: A property that moves, resizes or turns a box as it's drawn, without moving anything else on the page.

### Why not `margin`?

@pic A margin moves neighbours, a transform doesn't
<svg viewBox="0 0 460 210">
  <text x="115" y="24">bigger margin-top</text>
  <rect class="main" x="50" y="60" width="130" height="46" rx="8"/>
  <rect class="bad" x="50" y="130" width="130" height="46" rx="8"/>
  <text x="115" y="160">pushed down</text>
  <text x="345" y="24">translateY</text>
  <rect class="main" x="280" y="44" width="130" height="46" rx="8"/>
  <rect class="dash" x="280" y="60" width="130" height="46" rx="8"/>
  <rect class="box" x="280" y="116" width="130" height="46" rx="8"/>
  <text x="345" y="146">stays put</text>
</svg>
== alt
On the left, a bigger top margin moves a box and the one below it with it. On the right, translateY draws the box higher and the one below doesn't move.
@end

Changing `margin` or `width` makes the browser work out the layout again, many times a second. `transform` only redraws the box, so it stays smooth on a cheap phone.

@web html Lift the class cards
1. A card moves up `6px` when the pointer is over it.
2. Do the same when the link inside has the keyboard's focus. The selector `.card:focus-within` matches a card while something inside it has focus.
3. The movement takes `200ms`.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Classes at Boulder Barn</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <article class="card"><h2>First climb</h2><p>Tuesdays at 18:00.</p><a href="#a">Book</a></article>
    <article class="card"><h2>Kids' club</h2><p>Saturdays at 10:00.</p><a href="#b">Book</a></article>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.card { border: 1px solid #c9d3df; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
.card h2 { margin: 0; }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.card { border: 1px solid #c9d3df; border-radius: 12px; padding: 16px; margin-bottom: 16px; transition: transform 200ms; }
.card:hover, .card:focus-within { transform: translateY(-6px); }
.card h2 { margin: 0; }
== wrong style.css | only the mouse gets the lift
.card { transition: transform 200ms; }
.card:hover { transform: translateY(-6px); }
== wrong style.css | moving with margin, which moves the second card around
.card { transition: margin-top 200ms; }
.card:hover, .card:focus-within { margin-top: -6px; }
== tests
const rules = () => [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.selectorText);
const lifted = (state) => rules().some((r) => r.style.transform.replace(/\s/g, '').match(/translate(Y\(|\(0(px)?,)-6px\)/) && r.selectorText.split(',').some((s) => s.includes(state) && $('.card').matches(s.replace(state, '').trim() || '*')));
test('a card under the pointer moves up 6px', () => {
  expect(lifted(':hover'), 'Write .card:hover with transform: translateY(-6px)').toBe(true);
});
test('a card with keyboard focus inside moves up too', () => {
  expect(lifted(':focus-within'), 'Add .card:focus-within to the same rule').toBe(true);
});
test('the cards rest in place and the movement takes 200ms', () => {
  expect(css('.card', 'transform')).toBe('none');
  expect(css('.card', 'transitionDuration')).toBe('0.2s');
});
== hint
Two selectors can share a rule with a comma between them.
== hint
`.card:hover, .card:focus-within { transform: translateY(-6px); }` and in `.card`: `transition: transform 200ms;`
== why
The card lifts, nothing around it shifts, and somebody who uses the Tab key sees the same hint as somebody with a mouse.
@end

## A movement of your own

A transition needs a change, such as a pointer arriving. To move something when the page opens, or again and again, you write an **animation**. It has two halves.

@anatomy css Describe the movement, then use it
@keyframes drop-in { from { opacity: 0; transform: translateY(-12px); } }
.notice { animation: drop-in 250ms ease-out; }
== part @keyframes :: Keyframes | A named list of how things look at moments along the way.
== part drop-in :: Its name | You make it up.
== part from { opacity: 0; transform: translateY(-12px); } :: The start | `opacity: 0` is fully see-through. It ends at the element's normal style.
== part animation :: Use it | Which keyframes, how long and at what pace.
@end

`from` is the first moment and `to` is the last. In between you can use percentages, such as `50%`. To repeat for ever, add the word `infinite`.

@word ~animation, animations :: Movement that follows a plan you wrote with `@keyframes`, such as a notice that slides in.
@word keyframes :: The named list of styles that an animation passes through, written with `@keyframes`.

@pic The notice on its way in
<svg viewBox="0 0 460 150">
  <rect class="dash" x="20" y="20" width="120" height="40" rx="8"/>
  <rect class="box" x="170" y="34" width="120" height="40" rx="8"/>
  <rect class="main" x="320" y="48" width="120" height="40" rx="8"/>
  <text class="soft" x="80" y="45">unseen</text>
  <text class="soft" x="230" y="59">half there</text>
  <text x="380" y="73">Booked</text>
  <text x="80" y="128">from</text>
  <text x="230" y="128">on the way</text>
  <text x="380" y="128">the end</text>
</svg>
== alt
Three moments. At the start the notice is invisible and a little high. Halfway it is faint and lower. At the end it is solid and in place.
@end

@web html Slide the notice in
After a booking, this page shows "You're booked". Write `@keyframes` called `drop-in` that starts see-through and `12px` higher. Play it on `.notice` for `250ms`.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Booked</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <p class="notice">You're booked for Tuesday at 18:00.</p>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.notice { background-color: #e2f3e8; border: 1px solid #2f7d4f; border-radius: 8px; padding: 12px 16px; }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.notice { background-color: #e2f3e8; border: 1px solid #2f7d4f; border-radius: 8px; padding: 12px 16px; animation: drop-in 250ms ease-out; }
@keyframes drop-in {
  from { opacity: 0; transform: translateY(-12px); }
}
== wrong style.css | the keyframes exist but nothing plays them
.notice { padding: 12px 16px; }
@keyframes drop-in {
  from { opacity: 0; transform: translateY(-12px); }
}
== wrong style.css | the two names don't match, so nothing moves
.notice { animation: dropin 250ms; }
@keyframes drop-in {
  from { opacity: 0; transform: translateY(-12px); }
}
== tests
const frames = () => [...document.styleSheets].flatMap((s) => [...s.cssRules]).find((r) => r.name === 'drop-in');
test('there are keyframes called drop-in that start see-through and higher', () => {
  const k = frames();
  expect(k, 'Write @keyframes drop-in').toBeTruthy();
  const start = [...k.cssRules].find((r) => r.keyText === '0%');
  expect(start.style.opacity).toBe('0');
  expect(start.style.transform.replace(/\s/g, '')).toMatch(/-12px/);
});
test('the notice plays them for 250ms', () => {
  expect(css('.notice', 'animationName')).toBe('drop-in');
  expect(css('.notice', 'animationDuration')).toBe('0.25s');
});
== hint
`@keyframes drop-in { from { ... } }` goes on its own, outside every other rule.
== hint
In `.notice` add `animation: drop-in 250ms;`
== why
Press the reload button above the preview to see it again. You only wrote the start. The browser takes the end from the notice's own style.
@end

## Some people need less motion

Big movement on a screen makes some people dizzy or sick. Phones and computers have a setting for it, usually called "Reduce motion". Your CSS can ask about that setting, as it asks about dark mode.

@anatomy css Calm the page on request
@media (prefers-reduced-motion: reduce) {
  .notice { animation: none; }
  .card { transition: none; }
}
== part prefers-reduced-motion: reduce :: The question | True when the reader has asked for less motion.
== part animation: none :: No animation | The notice is there at once.
== part transition: none :: No easing | Changes happen in one step.
@end

Put this **after** the rules it overrides. The two selectors are equally specific, so the later one wins.

You don't have to remove every change. A colour that fades is calm. Sliding, zooming and spinning are what cause trouble.

@web html Keep still when asked
This page slides and lifts. Add a media query for `prefers-reduced-motion: reduce` that stops the animation on `.notice` and stops `.card` from sliding. The checks switch the setting for you.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Boulder Barn</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <p class="notice">The wall opens at 9 today.</p>
    <article class="card"><h2>Open climbing</h2><a href="#c">Book</a></article>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
@keyframes drop-in { from { opacity: 0; transform: translateY(-12px); } }
.notice { animation: drop-in 250ms; }
.card { border: 1px solid #c9d3df; border-radius: 12px; padding: 16px; transition: transform 200ms; }
.card:hover { transform: translateY(-6px); }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
@keyframes drop-in { from { opacity: 0; transform: translateY(-12px); } }
.notice { animation: drop-in 250ms; }
.card { border: 1px solid #c9d3df; border-radius: 12px; padding: 16px; transition: transform 200ms; }
.card:hover { transform: translateY(-6px); }
@media (prefers-reduced-motion: reduce) {
  .notice { animation: none; }
  .card { transition: none; }
  .card:hover { transform: none; }
}
== wrong style.css | the query comes first, so the later rules undo it
@media (prefers-reduced-motion: reduce) {
  .notice { animation: none; }
  .card { transition: none; }
  .card:hover { transform: none; }
}
@keyframes drop-in { from { opacity: 0; transform: translateY(-12px); } }
.notice { animation: drop-in 250ms; }
.card { transition: transform 200ms; }
.card:hover { transform: translateY(-6px); }
== wrong style.css | only the animation is stopped, and the card still jumps
@keyframes drop-in { from { opacity: 0; transform: translateY(-12px); } }
.notice { animation: drop-in 250ms; }
.card { transition: transform 200ms; }
.card:hover { transform: translateY(-6px); }
@media (prefers-reduced-motion: reduce) {
  .notice { animation: none; }
}
== tests
const setting = (less) => {
  for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
    if (rule.media && rule.media.mediaText.includes('prefers-reduced-motion')) rule.media.mediaText = rule.media.mediaText.includes('no-preference') !== less ? 'all' : 'not all';
  }
};
const hoverMoves = () => {
  const found = [];
  const walk = (list) => { for (const r of list) { if (r.media) { if (matchMedia(r.media.mediaText).matches) walk(r.cssRules); } else if (r.selectorText?.includes('.card:hover') && r.style.transform) found.push(r.style.transform); } };
  for (const s of document.styleSheets) walk(s.cssRules);
  return found.length > 0 && found.at(-1) !== 'none';
};
test('without the setting, the page still moves as before', () => {
  setting(false);
  expect(css('.notice', 'animationName')).toBe('drop-in');
  expect(css('.card', 'transitionDuration')).toBe('0.2s');
});
test('with less motion, the notice simply appears', () => {
  setting(true);
  expect(css('.notice', 'animationName')).toBe('none');
});
test('with less motion, the card stops sliding', () => {
  setting(true);
  expect(hoverMoves() && css('.card', 'transitionDuration') !== '0s', 'The card still slides. Stop its transition, or its movement').toBe(false);
});
== hint
Start with `@media (prefers-reduced-motion: reduce) {` at the end of the file.
== hint
Inside: `.notice { animation: none; }` and `.card { transition: none; }`
== why
Most visitors see the movement. Those who asked for less get the same page and the same news, standing still.
@end

## When to keep still

Movement pulls the eye. That's useful when something has changed and the reader should notice. It's a nuisance when nothing has happened.

@sort Should it move?
== buckets
A little movement helps
Keep it still
== items
1 A "Saved" notice that appears after pressing Save | Something changed, and the movement says where to look.
1 A button that shades darker under the pointer | It answers the person straight away.
2 A logo that spins for as long as the page is open | It says nothing and pulls the eye from the words.
2 Paragraphs that fly in one by one while someone scrolls | Readers have to wait for the text they came for.
1 A menu that slides out from the side it lives on | It shows where the menu came from and where it'll go.
2 An opening-hours table that pulses to look important | Important things are said with size, place and words.
== why
Move something to answer an action or to show a change. If you can't say what the movement tells the reader, leave it out.
@end

@ask
? Can I animate any property?
Many of them, but not all. Stick to `transform`, `opacity` and colours until you have a reason. They're the ones that stay smooth.
? My transition from `display: none` doesn't work.
`display` doesn't ease like a size or a colour. For something that appears, use an animation with `from`, as the notice does.
@end

@card Where do you write <code>transition</code> so that it works both ways? :: On the element's ordinary rule, not on <code>:hover</code>.
@card Why move a box with <code>transform</code> rather than <code>margin</code>? :: Nothing around it moves, and the browser doesn't have to work out the layout again.
@card How do you respect someone who asked for less motion? :: A media query for <code>prefers-reduced-motion: reduce</code> that stops sliding, zooming and spinning.
