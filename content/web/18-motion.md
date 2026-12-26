---
title: Motion
goal: Animate changes so they're clear and smooth, and calm for people who ask for less.
min: 30
needs: web/selectors, web/positioning
---
Press both buttons in the preview, or hover over them. They change in the same way, and one of them feels broken.

@demo html With and without a transition
Change `200ms` to `2s`, then to `20ms`, and feel the difference.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font: 1rem/1.5 system-ui; padding: 1.5rem; display: flex; gap: 1rem; }
  button { font: inherit; border: 0; border-radius: 0.5rem; padding: 0.7rem 1.2rem; background: #dbe7f7; color: #12335c; }
  button:hover, button:focus-visible { background: #1f5fbf; color: white; translate: 0 -4px; }
  .smooth { transition: background-color 200ms, color 200ms, translate 200ms ease-out; }
</style>
<button>Jumps</button>
<button class="smooth">Glides</button>
== tests
test('only the second button has a transition', () => {
  const [a, b] = $$('button');
  expect(css(a, 'transitionDuration')).toBe('0s');
  expect(css(b, 'transitionDuration')).toContain('0.2s');
});
== why
A **transition** draws the in-between steps when a value changes, so your eye can see that one thing became another. At 2 seconds you're waiting for the button, and at 20 milliseconds you can't see it happen. Interface transitions usually last about 100 to 300 milliseconds.
@end

A browser redraws the screen many times a second, often 60. Each of those pictures is a **frame**. Without a transition, a hovered button has its old colour in one frame and its new colour in the next. With one, the browser works out a colour for every frame in between.

@rule When a change is animated
A value changes, because of `:hover`, a class, a media query or anything else. The browser then looks at the element's `transition` as it is **after** the change, and animates only if all of these hold:

1. The property that changed is listed.
2. Its duration or its delay is longer than zero.
3. There's an in-between for the old and new values. Numbers, lengths, colours and transforms have one. `display: none` to `block`, or `height: 0` to `height: auto`, don't by default.

The shorthand lists a property, a duration, an easing and a delay: `transition: translate 200ms ease-out 50ms`. The first time is always the duration and the second the delay. Commas separate several properties.
@end

The **delay** is waiting time before anything moves. The **easing** is how the speed changes along the way.

The word **after** in that rule surprises people. Step through a button whose hover rule has its own duration.

@walk css Which duration is used?
== code
.save { background: silver; transition: background-color 2s; }
.save:hover { background: gold; transition: background-color 100ms; }
== step 1
| pointer = outside
| background = silver
At rest only the first rule matches. Nothing has changed, so nothing animates. A transition doesn't run when the page first appears, because there's no old value to start from.
== step 2
| pointer = over the button
| background = gold, arriving in 100ms
| ask: The pointer goes in. Which duration is used? :: 100ms | 2s | 2.1s, one after the other
Both rules match now. The hover rule wins the cascade for `transition` as well as for `background`, so the **new** state says 100ms.
== step 1
| pointer = outside again
| background = silver, arriving in 2s
The pointer leaves. The new state is the resting one, and its transition says 2 seconds.
@end

@quiz A rule has `transition: opacity 0.3s;` only inside `.hint:hover`. What do you see?
- It fades in when you hover and fades out when you leave | Going out, the browser reads the resting state, which has no transition.
+ It fades in when you hover and vanishes at once when you leave | Right. Put the transition on the element's normal state and it runs both ways.
- Nothing fades, because `:hover` can't hold a transition | It can. Going in, the hover state is the new state, so its transition is used.
- It fades once when the page loads | A transition needs a change from one value to another. Loading gives only the first value.
@end

## Easing

With `linear` the speed never changes. The other named easings start or end slowly. This picture computes where a moving box has got to at each moment, using the same curves the browser uses.

@viz How far has it got?
The line across is time, and the line up is how much of the distance is covered. Where the curve is steep, the box is moving fast.
== draw
def curve(x1, y1, x2, y2):
    pts = []
    for i in range(0, 41):
        t = i / 40
        x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3
        y = 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3
        pts.append((x, y))
    return pts
def at(pts, time):
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        if ax <= time <= bx:
            return ay + (by - ay) * (time - ax) / (bx - ax)
    return 1.0
linear = [(0, 0), (1, 1)]
out = curve(0, 0, 0.58, 1)
slow = curve(0.42, 0, 1, 1)
box = (0, 1, 0, 1)
show(plot(lines=[(linear, "linear")], x="time", y="distance", box=box), note="`linear` covers a quarter of the distance in each quarter of the time.")
show(plot(lines=[(linear, "linear"), (out, "ease-out", "hi")], x="time", y="distance", box=box), note=f"`ease-out` is steep at the start. After a quarter of the time the box has covered **{round(at(out, 0.25) * 100)}%** of the way, then it settles.")
show(plot(lines=[(linear, "linear"), (out, "ease-out"), (slow, "ease-in", "hi")], x="time", y="distance", box=box), note=f"`ease-in` is the mirror image. After a quarter of the time it has covered only **{round(at(slow, 0.25) * 100)}%**.")
@end

`ease`, the default, starts gently, speeds up and settles. `ease-in-out` is slow at both ends. Each name is short for a curve written as `cubic-bezier(x1, y1, x2, y2)`, four numbers that bend the line, so you can make your own. `steps(8)` jumps in eight equal hops, which suits a clock hand or a strip of drawn pictures.

@quiz A menu slides in from the side after a tap. Which easing fits?
+ `ease-out`: fast at first, then settling | Right. It answers the tap at once and lands gently. For something leaving, `ease-in` suits.
- `linear`: the same speed all the way | Good for a spinner that turns forever. For something arriving it looks mechanical.
- `ease-in`: slow at first, then fast | The slow start reads as lag right after a tap.
- `steps(3)`: three jumps | The menu would hop, which hides where it came from.
@end

## Move things with transforms

A **transform** changes how an element is drawn without changing where it sits in the layout, so its neighbours stay put. You can use three separate properties, `translate` (move), `rotate` and `scale` (size), or one `transform` property that holds a list of functions such as `translateX(100px) rotate(90deg)`. Transforms work on block boxes and `inline-block`, and do nothing on a plain inline box such as a `span`.

@web html Give the card a lift
When the card's link is hovered or focused with the keyboard, the card should rise a few pixels, smoothly. Animate only what changes.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 2rem; color: #1f2933; }
.card { display: block; max-width: 18rem; padding: 1.25rem; border: 1px solid #c5ced9; border-radius: 0.75rem; color: inherit; text-decoration: none; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<a class="card" href="#sourdough">
  <strong>Sourdough morning class</strong><br>
  Saturdays, 9 to 12. Six places.
</a>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 2rem; color: #1f2933; }
.card { display: block; max-width: 18rem; padding: 1.25rem; border: 1px solid #c5ced9; border-radius: 0.75rem; color: inherit; text-decoration: none; transition: translate 180ms ease-out, box-shadow 180ms ease-out; }
.card:hover, .card:focus-visible { translate: 0 -4px; box-shadow: 0 8px 20px rgb(0 0 0 / 0.12); }
== wrong style.css | only the mouse gets the effect
body { font: 1rem/1.5 system-ui; padding: 2rem; color: #1f2933; }
.card { display: block; max-width: 18rem; padding: 1.25rem; border: 1px solid #c5ced9; border-radius: 0.75rem; color: inherit; text-decoration: none; transition: translate 180ms ease-out; }
.card:hover { translate: 0 -4px; }
== wrong style.css | "transition: all" also animates every change you didn't plan
body { font: 1rem/1.5 system-ui; padding: 2rem; color: #1f2933; }
.card { display: block; max-width: 18rem; padding: 1.25rem; border: 1px solid #c5ced9; border-radius: 0.75rem; color: inherit; text-decoration: none; transition: all 180ms; }
.card:hover, .card:focus-visible { translate: 0 -4px; }
== goal
== tests
const moved = () => { const t = css('.card', 'translate'), m = css('.card', 'transform'); return t !== 'none' || m !== 'none'; };
test('the card rises when reached with the keyboard', async () => {
  expect(moved()).toBe(false);
  await user.tab();
  document.getAnimations().forEach((a) => a.finish());
  expect(moved()).toBe(true);
});
test('it moves smoothly, in half a second or less', () => {
  const times = css('.card', 'transitionDuration').split(',').map(parseFloat);
  expect(Math.max(...times)).toBeGreaterThanOrEqual(0.1);
  expect(Math.max(...times)).toBeLessThanOrEqual(0.5);
});
test('only the properties that change are named', () => {
  const names = css('.card', 'transitionProperty');
  expect(names).not.toContain('all');
  expect(names).toMatch(/translate|transform/);
});
== hint
`.card:hover, .card:focus-visible { translate: 0 -4px; }` covers mouse and keyboard.
== hint
On `.card` itself: `transition: translate 180ms ease-out;`.
== why
`:hover` alone leaves keyboard users without the signal. A phone has no real hover either, so never hide information behind it.
@end

A list of functions in `transform` has an order, and swapping it can put the box somewhere else.

@rule The order of transforms
1. Functions in one `transform` list act on the drawing **from right to left**. The one nearest the semicolon goes first.
2. Each one turns or scales around the same fixed point, the element's `transform-origin`. It's the centre of the box unless you set it.
3. The separate properties always apply in this order, however you write them: the `transform` list first, then `scale`, then `rotate`, then `translate`.
@end

@walk css Turn then move, or move then turn?
A small box starts with its centre on the point we'll call (0, 0). On a screen, y grows downwards.
== code
.a { transform: translateX(100px) rotate(90deg); }
.b { transform: rotate(90deg) translateX(100px); }
== step 1
| centre = (0, 0)
In `.a` the rightmost function goes first. The box turns a quarter turn clockwise around (0, 0). Its centre is on that point, so the centre doesn't move.
== step 1
| centre = (100, 0)
Then `translateX(100px)` moves the turned box 100px to the right.
== step 2
| centre = (100, 0)
In `.b` the rightmost one is the move, so the box goes 100px right first.
== step 2
| centre = (0, 100)
| ask: Now the quarter turn, still around (0, 0). Where does the centre end up? :: 100px below the start | 100px to the right | 100px above the start
The turn is around the original centre, which the box has left. It swings like a weight on a string, a quarter of the way round, and lands 100px **below**.
@end

There's a second way to read the list, left to right, where each function moves the box's own axes. It gives the same answer. Pick one way and stick to it.

@web html Pin the hand to the clock
The hand should point at 3 o'clock, turning around the centre of the dial, which is the hand's bottom end. Use a rotation and say what it turns around. Leave the sizes and positions as they are.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.dial { position: relative; width: 200px; height: 200px; border: 2px solid #52606d; border-radius: 50%; }
.hand { position: absolute; left: 96px; top: 20px; width: 8px; height: 80px; background: #1f5fbf; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="dial"><div class="hand"></div></div>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.dial { position: relative; width: 200px; height: 200px; border: 2px solid #52606d; border-radius: 50%; }
.hand { position: absolute; left: 96px; top: 20px; width: 8px; height: 80px; background: #1f5fbf; transform-origin: 50% 100%; rotate: 90deg; }
== wrong style.css | turned around its own centre, so it comes off the middle of the clock
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.dial { position: relative; width: 200px; height: 200px; border: 2px solid #52606d; border-radius: 50%; }
.hand { position: absolute; left: 96px; top: 20px; width: 8px; height: 80px; background: #1f5fbf; rotate: 90deg; }
== wrong style.css | the origin is at the top end, the far end from the centre
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.dial { position: relative; width: 200px; height: 200px; border: 2px solid #52606d; border-radius: 50%; }
.hand { position: absolute; left: 96px; top: 20px; width: 8px; height: 80px; background: #1f5fbf; transform-origin: top; rotate: 90deg; }
== goal
== tests
test('the hand is rotated, not resized', () => {
  expect([css('.hand', 'width'), css('.hand', 'height')]).toEqual(['8px', '80px']);
  expect(css('.hand', 'rotate') !== 'none' || css('.hand', 'transform') !== 'none', 'Nothing turns the hand').toBe(true);
});
test('the hand lies flat, pointing to the right of the centre', () => {
  const d = rect('.dial'), h = rect('.hand'), cx = d.left + d.width / 2, cy = d.top + d.height / 2;
  expect(Math.abs(h.width - 80)).toBeLessThan(3);
  expect(Math.abs(h.height - 8)).toBeLessThan(3);
  expect(Math.abs(h.left - cx), 'The hand should start at the centre of the dial').toBeLessThan(6);
  expect(Math.abs(h.top + h.height / 2 - cy), 'The hand should sit level with the centre').toBeLessThan(6);
});
== hint
`rotate: 90deg` turns it. By default it turns around its own middle.
== hint
The dial's centre is the middle of the hand's bottom edge: `transform-origin: 50% 100%` (or `bottom`).
== why
`transform-origin` is the nail the element turns around. The first number is across and the second down, so `50% 100%` is the middle of the bottom edge.
@end

## Some properties are cheaper than others

To show a new frame, the browser may have to work out sizes and positions again (**layout**), colour in the pixels (**paint**) and stack the painted layers into the final picture (**composite**). A change to `transform`, `translate`, `rotate`, `scale` or `opacity` can usually skip straight to the last step.

@why Why transforms are the cheap ones
A transform and an opacity change the way a finished drawing is shown. They can't push a neighbour or change where a line of text wraps, so there's nothing to measure again. The price is that the layout doesn't know: a box scaled to twice its size overlaps what's next to it, and the space it left behind after `translate` stays empty. Changing `width` or `margin` does move the neighbours, and that's why the browser has to redo them, in every frame.
@end

@sort What does animating this make the browser do?
== buckets
Compositing only, usually smooth
Paint again
Layout again, the costly one
== items
1 opacity | The painted layer is faded.
1 translate | The painted layer is moved.
2 background-color | Nothing moves, but the pixels are coloured again each frame.
3 width | Neighbours may have to move, every frame.
3 top and left | They change where the box is in the layout. Use `translate` for movement.
3 margin | Everything after it shifts.
== why
Repainting a button's colour is fine. Animating the size or position of large areas is what stutters, above all on a cheap phone.
@end

## Animations that don't wait for a change

A transition needs a value to change. An **animation** runs by itself. `@keyframes` names a list of stages, and each percentage is a point along the duration (`from` is 0% and `to` is 100%). The `animation` shorthand then says which list, and how to play it.

| Property | What it says |
|---|---|
| `animation-name` | which `@keyframes` |
| `animation-duration`, `animation-delay` | how long, and how long to wait first |
| `animation-timing-function` | the easing, applied between each pair of keyframes |
| `animation-iteration-count` | how many times, or `infinite` |
| `animation-fill-mode` | what the element looks like outside the run |

**Fill mode** matters more than it looks. By default an animation only affects the element while it runs, so after it ends the element shows its ordinary styles again. `forwards` keeps the last keyframe afterwards. `backwards` applies the first keyframe during the delay. `both` does both. If you leave out `from` or `to`, that end is the element's own current value.

While an animation runs, its values beat your normal rules, even heavier selectors. It was step 1 of the cascade: only `!important` declarations and transitions are stronger.

@web html One after another
The three results should rise into place one after another: each starts lower and see-through, and fades in as it moves up. None of them may show before its turn.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
li { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #c5ced9; border-radius: 0.5rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<ol>
  <li>Mira, 41 points</li>
  <li>Tunde, 38 points</li>
  <li>Sana, 35 points</li>
</ol>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
li { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #c5ced9; border-radius: 0.5rem; animation: rise 400ms ease-out backwards; }
li:nth-child(2) { animation-delay: 200ms; }
li:nth-child(3) { animation-delay: 400ms; }
@keyframes rise {
  from { opacity: 0; translate: 0 1rem; }
}
== wrong style.css | no fill mode, so the waiting items are fully visible, then vanish and rise
body { font: 1rem/1.5 system-ui; padding: 1rem; }
li { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #c5ced9; border-radius: 0.5rem; animation: rise 400ms ease-out; }
li:nth-child(2) { animation-delay: 200ms; }
li:nth-child(3) { animation-delay: 400ms; }
@keyframes rise {
  from { opacity: 0; translate: 0 1rem; }
}
== wrong style.css | "forwards" fills after the end, but the trouble is before the start
body { font: 1rem/1.5 system-ui; padding: 1rem; }
li { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #c5ced9; border-radius: 0.5rem; animation: rise 400ms ease-out forwards; }
li:nth-child(2) { animation-delay: 200ms; }
li:nth-child(3) { animation-delay: 400ms; }
@keyframes rise {
  from { opacity: 0; translate: 0 1rem; }
}
== wrong style.css | all three start together
body { font: 1rem/1.5 system-ui; padding: 1rem; }
li { margin-bottom: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #c5ced9; border-radius: 0.5rem; animation: rise 400ms ease-out backwards; }
@keyframes rise {
  from { opacity: 0; translate: 0 1rem; }
}
== goal
== tests
// Plays the animations again from the start, then freezes them at one moment.
const freeze = (ms) => {
  for (const li of $$('li')) { li.style.animationName = 'none'; li.offsetWidth; li.style.animationName = ''; }
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }
};
const seen = () => $$('li').map((li) => Number(css(li, 'opacity')));
test('at the very start the second and third are not showing', () => {
  freeze(5);
  expect(seen()[1]).toBeLessThan(0.2);
  expect(seen()[2]).toBeLessThan(0.2);
});
test('a moment later the first is ahead of the second, and the second of the third', () => {
  freeze(300);
  const [a, b, c] = seen();
  expect(a).toBeGreaterThan(b);
  expect(b).toBeGreaterThan(c);
});
test('they start lower and move up', () => {
  freeze(5);
  const low = rect('li').top;
  freeze(5000);
  expect(low).toBeGreaterThan(rect('li').top + 4);
});
test('all three end fully visible', () => {
  freeze(5000);
  expect(seen()).toEqual([1, 1, 1]);
});
== hint
One `@keyframes` with only a `from` is enough: `opacity: 0` and a `translate` downwards. The end is the item's normal style.
== hint
Give the second and third items a longer `animation-delay` with `:nth-child`.
== hint
During its delay an item shows its normal style, which is fully visible. Add `backwards` to the `animation` shorthand.
== why
The delays put the items in a queue, and `backwards` holds each one on the first keyframe while it waits. The `from`-only keyframes mean the finished state is your ordinary CSS, with nothing to keep in step.
@end

## People who'd rather not

Large movement on a screen makes some people dizzy or sick. Their device has a "reduce motion" setting, and CSS can read it with the media query `prefers-reduced-motion`. **Reduced** doesn't have to mean none. Remove sliding, zooming and spinning. A short fade or colour change is usually fine, and the information must stay.

@web html A spinner that can calm down
Make the ring turn once a second, for as long as it's there. For someone who asked for reduced motion, it shouldn't spin. The words stay either way.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 2rem; }
.wait { display: flex; align-items: center; gap: 0.75rem; }
.ring { width: 1.5rem; height: 1.5rem; border: 3px solid #c5ced9; border-top-color: #1f5fbf; border-radius: 50%; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<p class="wait" role="status"><span class="ring" aria-hidden="true"></span> Checking free times…</p>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 2rem; }
.wait { display: flex; align-items: center; gap: 0.75rem; }
.ring { width: 1.5rem; height: 1.5rem; border: 3px solid #c5ced9; border-top-color: #1f5fbf; border-radius: 50%; animation: turn 1s linear infinite; }

@keyframes turn {
  to { rotate: 1turn; }
}

@media (prefers-reduced-motion: reduce) {
  .ring { animation: none; }
}
== wrong style.css | no thought for reduced motion
body { font: 1rem/1.5 system-ui; padding: 2rem; }
.wait { display: flex; align-items: center; gap: 0.75rem; }
.ring { width: 1.5rem; height: 1.5rem; border: 3px solid #c5ced9; border-top-color: #1f5fbf; border-radius: 50%; animation: turn 1s linear infinite; }

@keyframes turn {
  to { rotate: 1turn; }
}
== wrong style.css | hiding the whole message, so nothing says it's still working
body { font: 1rem/1.5 system-ui; padding: 2rem; }
.wait { display: flex; align-items: center; gap: 0.75rem; }
.ring { width: 1.5rem; height: 1.5rem; border: 3px solid #c5ced9; border-top-color: #1f5fbf; border-radius: 50%; animation: turn 1s linear infinite; }

@keyframes turn {
  to { rotate: 1turn; }
}

@media (prefers-reduced-motion: reduce) {
  .wait { display: none; }
}
== goal
== tests
// Turns the reader's "reduce motion" setting on, for this check.
const reduceMotion = (rules = [...document.styleSheets].flatMap((s) => [...s.cssRules])) => {
  for (const r of rules) {
    if (r.media && r.media.mediaText.includes('prefers-reduced-motion')) r.media.mediaText = r.media.mediaText.includes('no-preference') ? 'not all' : 'all';
    if (r.cssRules) reduceMotion([...r.cssRules]);
  }
};
test('the ring turns, about once a second, without stopping', () => {
  expect(css('.ring', 'animationName')).not.toBe('none');
  expect(parseFloat(css('.ring', 'animationDuration'))).toBeGreaterThanOrEqual(0.6);
  expect(parseFloat(css('.ring', 'animationDuration'))).toBeLessThanOrEqual(2);
  expect(css('.ring', 'animationIterationCount')).toBe('infinite');
});
test('it holds still when motion is reduced', () => {
  reduceMotion();
  expect(css('.ring', 'animationName')).toBe('none');
});
test('the message stays for everyone', () => {
  reduceMotion();
  expect(screen.getByText(/Checking free times/)).toBeVisible();
});
== hint
Name the stages in `@keyframes turn { to { rotate: 1turn; } }`, then use them: `animation: turn 1s linear infinite;`.
== hint
Inside `@media (prefers-reduced-motion: reduce)`, give `.ring` `animation: none`.
== why
`linear` is right here, because a wheel that keeps speeding up and slowing down looks like it's struggling. The words carry the message, so stopping the ring loses nothing.
@end

## Things that appear and disappear

A popover, which you'll meet properly in the next lesson, is a box that a button shows and hides. Closed, it has `display: none`. That breaks both directions of a transition. Coming in, there's no old value, because the box wasn't drawn a moment ago. Going out, `display` flips at once and there's nothing left to watch.

@rule Animating from and to display: none
1. `@starting-style { ... }` gives the values to start **from** when an element is first drawn. It fixes the way in.
2. `display` in the transition list, with the word `allow-discrete`, keeps the box drawn until the other transitions end. It fixes the way out.
3. `@starting-style` adds no weight to a selector, so write it **after** the rule whose element it starts, or that rule wins.

An element in a popover or modal dialog also needs `overlay ... allow-discrete`, which keeps it above the page while it leaves. `@starting-style` and `allow-discrete` are newly Baseline, but the way out still doesn't animate in every browser, and `overlay` is missing from some. Where support is missing the box appears or goes at once, and still works.
@end

@web html Let the tip fade both ways
The popover already opens and closes with no script. Make it fade and slide up a little when it opens, and fade and slide back down when it closes.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; padding: 0.4rem 0.9rem; }
.tip { max-width: 16rem; padding: 1rem; border: 1px solid #52606d; border-radius: 0.5rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<button popovertarget="tip">Why sourdough?</button>
<div class="tip" id="tip" popover>It rises slowly, which gives it its flavour.</div>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; padding: 0.4rem 0.9rem; }
.tip { max-width: 16rem; padding: 1rem; border: 1px solid #52606d; border-radius: 0.5rem;
  opacity: 0; translate: 0 1rem;
  transition: opacity 300ms, translate 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
.tip:popover-open { opacity: 1; translate: 0 0; }
@starting-style {
  .tip:popover-open { opacity: 0; translate: 0 1rem; }
}
== wrong style.css | no allow-discrete, so it disappears at once when closing
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; padding: 0.4rem 0.9rem; }
.tip { max-width: 16rem; padding: 1rem; border: 1px solid #52606d; border-radius: 0.5rem; opacity: 0; translate: 0 1rem; transition: opacity 300ms, translate 300ms; }
.tip:popover-open { opacity: 1; translate: 0 0; }
@starting-style {
  .tip:popover-open { opacity: 0; translate: 0 1rem; }
}
== wrong style.css | no starting style, so it pops in fully formed
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; padding: 0.4rem 0.9rem; }
.tip { max-width: 16rem; padding: 1rem; border: 1px solid #52606d; border-radius: 0.5rem; opacity: 0; translate: 0 1rem; transition: opacity 300ms, translate 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
.tip:popover-open { opacity: 1; translate: 0 0; }
== wrong style.css | the starting style comes first, so the open rule overrides it
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; padding: 0.4rem 0.9rem; }
.tip { max-width: 16rem; padding: 1rem; border: 1px solid #52606d; border-radius: 0.5rem; opacity: 0; translate: 0 1rem; transition: opacity 300ms, translate 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
@starting-style {
  .tip:popover-open { opacity: 0; translate: 0 1rem; }
}
.tip:popover-open { opacity: 1; translate: 0 0; }
== tests
const button = () => screen.getByRole('button', { name: 'Why sourdough?' });
const opacity = () => Number(css('#tip', 'opacity'));
// Jumps every running transition to its start or its end, without waiting.
const rewind = () => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; });
const finish = () => document.getAnimations().forEach((a) => a.finish());
const fading = () => document.getAnimations().some((a) => a.transitionProperty === 'opacity');
test('it fades in', async () => {
  await user.click(button());
  expect(fading(), 'It appeared fully formed').toBe(true);
  rewind();
  expect(opacity()).toBeLessThan(0.1);
  finish();
  expect(opacity()).toBe(1);
});
test('it fades out before it goes', async () => {
  await user.click(button());
  finish();
  await user.click(button());
  expect(css('#tip', 'display'), 'It vanished at once').not.toBe('none');
  expect(fading()).toBe(true);
  finish();
  expect(css('#tip', 'display')).toBe('none');
});
== hint
Put the closed look (`opacity: 0` and a small `translate`) on `.tip`, and the open look on `.tip:popover-open`.
== hint
The transition needs four entries: `opacity`, `translate`, `display ... allow-discrete` and `overlay ... allow-discrete`.
== hint
After the open rule, add `@starting-style { .tip:popover-open { opacity: 0; translate: 0 1rem; } }`.
== why
There are three states to describe: closed (on `.tip`), open (`:popover-open`) and the one to start from on the way in (`@starting-style`). On the way out the browser animates towards the closed state while `display` waits.
@end

## A harder one

@web html The sticky accordion
"Show parking details" opens a panel by animating `max-height` up to `999px`. It feels wrong: it opens in a flash, waits before closing, and Tab can still reach the link inside the closed panel. Rebuild the motion so that no property that causes layout is animated. A closed panel must be `display: none`, and it should fade and slide both ways.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.panel { max-height: 0; overflow: hidden; transition: max-height 800ms; }
.more:has(input:checked) + .panel { max-height: 999px; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<label class="more"><input type="checkbox"> Show parking details</label>
<div class="panel">
  <p>Free on Sundays behind the hall. <a href="#map">See the map</a></p>
</div>
<p>Doors open at ten.</p>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.panel { display: none; opacity: 0; translate: 0 -0.5rem; transition: opacity 250ms, translate 250ms, display 250ms allow-discrete; }
.more:has(input:checked) + .panel { display: block; opacity: 1; translate: 0 0; }
@starting-style {
  .more:has(input:checked) + .panel { opacity: 0; translate: 0 -0.5rem; }
}
== wrong style.css | smaller max-height, but layout is still being animated
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.panel { max-height: 0; overflow: hidden; transition: max-height 250ms; }
.more:has(input:checked) + .panel { max-height: 6rem; }
== wrong style.css | only hidden from the eye: the link can still be reached with Tab
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.panel { opacity: 0; translate: 0 -0.5rem; transition: opacity 250ms, translate 250ms; }
.more:has(input:checked) + .panel { opacity: 1; translate: 0 0; }
== wrong style.css | display none with no way to animate out of or into it
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.panel { display: none; opacity: 0; translate: 0 -0.5rem; transition: opacity 250ms, translate 250ms; }
.more:has(input:checked) + .panel { display: block; opacity: 1; translate: 0 0; }
== tests
const box = () => screen.getByRole('checkbox');
const opacity = () => Number(css('.panel', 'opacity'));
// Jumps every running transition to its start or its end, without waiting.
const rewind = () => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; });
const finish = () => document.getAnimations().forEach((a) => a.finish());
const fading = () => document.getAnimations().some((a) => a.transitionProperty === 'opacity');
test('closed, the panel is not there at all', () => {
  expect(css('.panel', 'display')).toBe('none');
});
test('no layout property is animated', () => {
  const names = css('.panel', 'transitionProperty');
  expect(names).not.toMatch(/\ball\b|height|width|margin|padding|grid|top/);
});
test('it fades and slides in', async () => {
  await user.click(box());
  expect(fading(), 'It appeared fully formed').toBe(true);
  rewind();
  expect(opacity()).toBeLessThan(0.1);
  expect(css('.panel', 'translate') !== 'none' || css('.panel', 'transform') !== 'none', 'It fades but does not slide').toBe(true);
  finish();
  expect(opacity()).toBe(1);
});
test('it fades out, then it is gone', async () => {
  await user.click(box());
  finish();
  await user.click(box());
  expect(css('.panel', 'display'), 'It vanished at once').not.toBe('none');
  expect(fading()).toBe(true);
  finish();
  expect(css('.panel', 'display')).toBe('none');
});
== hint
Think about the three states from the popover: closed, open and starting.
== hint
Closed: `display: none; opacity: 0; translate: 0 -0.5rem;`. Open: `display: block` with full opacity. The space below can jump open; the content fades into it.
== hint
The transition lists `opacity`, `translate` and `display 250ms allow-discrete`, and `@starting-style` comes after the open rule.
== why
The old version animated towards 999px for a panel about 50px tall, so opening was over almost at once, and closing spent most of it shrinking through height the panel didn't have. Now the space opens in one step and only the drawing moves. The closed panel is `display: none`, so its link is out of the Tab order too.
@end

@deep Animating between two whole states of a page
Reordering or removing items can't be done with a transition, because the old arrangement is gone. A **view transition** takes a picture of the page, lets your script change it, and animates from the picture to the new page. It's `document.startViewTransition(change)`, where `change` is the function that edits the page. Give an element a `view-transition-name` and the browser follows it from its old place to its new one.

For changes within one page it has been in every main browser since October 2025, so check that the function exists before calling it. Moving between two separate pages this way only reached every main browser in December 2026.
@end

@ask
? Do I need a library to animate?
Not for hovers, menus, toasts and spinners. A library earns its weight when you need dragging with momentum, or long sequences where many things are timed against each other.
? Can I animate to `height: auto` at all?
Not yet in every browser. There are newer properties for it, `interpolate-size` among them, but they aren't Baseline, so treat them as an extra on top of something that works without.
? Should I add `will-change` to make things faster?
Only after you've seen a stutter and measured that it helps. It asks the browser to set aside memory in advance, and on many elements at once it makes things slower.
@end

@card Where should <code>transition</code> be declared, and why? :: On the normal state. The browser reads the transition of the new state, so one only on :hover animates in and snaps back.
@card In <code>transform: rotate(90deg) translateX(100px)</code>, which happens first? :: The translate. Functions act on the drawing from right to left.
@card Why are transform and opacity usually cheap to animate? :: They change how a drawn box is shown, so the browser needn't redo layout or paint.
@card What should reduced motion change? :: Remove large movement such as sliding, zooming and spinning. Keep the information.
