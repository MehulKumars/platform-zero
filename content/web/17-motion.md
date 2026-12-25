---
title: Motion
goal: Animate changes so they're clear and smooth, and calm for people who ask for less.
min: 14
needs: web/selectors, web/grid
---
Press both buttons in the preview. Hover them too. They do the same thing, and one feels broken.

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
A **transition** draws the in-between frames when a value changes. It shows that one thing became another. At 2 seconds you're waiting for the interface, so interface transitions usually last about 100 to 300 milliseconds.
@end

You list the properties, a duration and an **easing**, which is how the speed changes along the way. Put the `transition` on the element's normal state, so it runs both going in and coming out.

The properties worth moving are **transforms**: `translate`, `scale` and `rotate`. They shift how an element is drawn without moving its neighbours.

@web html Give the card a lift
When the card's link is hovered or focused with the keyboard, the card should rise a few pixels, smoothly. Animate only what needs animating.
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
  await wait(600);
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
`:hover` alone leaves keyboard users without the signal. And a phone has no hover at all, so never put information there that people need.
@end

## Some properties are cheaper than others

To show a new frame, the browser may have to work out positions again (**layout**), colour the pixels (**paint**) and stack the layers (**composite**). `transform`, `translate`, `scale`, `rotate` and `opacity` can usually skip straight to the last step. That matters on a cheap phone.

@sort What does animating this make the browser do?
== buckets
Compositing only, usually smooth
Repaint
Layout again, the costly one
== items
1 opacity | The layer is drawn once and faded.
1 translate | The layer is drawn once and moved.
2 background-color | Nothing moves, but pixels are coloured each frame.
3 width | Neighbours may have to move, every frame.
3 top and left | They change position in the layout. Use `translate` for movement.
3 margin | Everything after it shifts.
== why
Repainting a button's colour is fine. Animating sizes and positions of large areas is what stutters.
@end

@quiz A menu slides in from the side. Which easing fits?
+ `ease-out`: fast at first, then settling | Right. It answers the tap at once and lands gently. For something leaving, `ease-in` suits.
- `linear`: the same speed all the way | Good for a spinner that turns forever. For arriving objects it looks mechanical.
- `ease-in`: slow at first, then fast | The slow start reads as lag right after a tap.
@end

## Keyframes, and people who'd rather not

A transition needs a change to react to. An **animation** with `@keyframes` runs on its own, can have several stages and can repeat. Large movement makes some people dizzy or sick, and their system has a "reduce motion" setting that CSS can read with `prefers-reduced-motion`.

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
Name the animation in `@keyframes turn { to { rotate: 1turn; } }`, then use it: `animation: turn 1s linear infinite;`.
== hint
Inside `@media (prefers-reduced-motion: reduce)`, give `.ring` `animation: none`.
== why
Reduced motion means less movement, not less information. A gentle fade is usually fine. Sliding, zooming and spinning are what to remove.
@end

## Between two states of a page

Removing or reordering things can't be done with a transition, because the old element is gone. A **view transition** takes a picture of the page, lets you change it, and animates from the old picture to the new page. For changes within one page it's newly part of Baseline (supported by all the main browsers since October 2025), so check that it exists first. Between two separate pages it only joined Baseline in December 2026.

@demo html Shuffle with a view transition
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font: 1rem/1.5 system-ui; padding: 1rem; }
  @media (prefers-reduced-motion: reduce) { ::view-transition-group(*) { animation: none; } }
</style>
<button>Reverse the queue</button>
<ol>
  <li style="view-transition-name: a">Amara</li>
  <li style="view-transition-name: b">Bo</li>
  <li style="view-transition-name: c">Chen</li>
</ol>
<script>
  const list = document.querySelector('ol');
  const reverse = () => list.append(...[...list.children].reverse());
  document.querySelector('button').onclick = () =>
    document.startViewTransition ? document.startViewTransition(reverse) : reverse();
</script>
== tests
test('the button reverses the list', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Chen'));
});
== why
Each item has its own `view-transition-name`, so the browser can follow it from its old place to its new one. Without support the list still reverses, at once.
@end

@ask
? Do I need a library to animate?
Not for hovers, menus, toasts and spinners. A library earns its weight when you need gestures, physics or long coordinated sequences.
? Why doesn't my element fade out when I set `display: none`?
`display` changes at once. There are newer tools for this, `transition-behavior: allow-discrete` and `@starting-style`, which are newly Baseline, so the element should still work without them.
? Should I add `will-change` to make things faster?
Only when you've seen a stutter and measured that it helps. It uses memory, and on everything at once it makes things worse.
@end

@card Which properties are usually cheapest to animate? :: `transform` (and `translate`, `scale`, `rotate`) and `opacity`, because they can skip layout and paint.
@card What should reduced motion change? :: Remove large movement such as sliding, zooming and spinning. Keep the information.
@card Which easing suits something arriving on screen? :: `ease-out`: quick start, soft landing.
