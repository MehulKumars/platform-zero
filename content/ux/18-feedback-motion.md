---
title: Feedback and motion
goal: Answer every action where the person is looking, and use movement only to explain what changed.
min: 20
v: 2
needs: ux/states
---
A florist's page has a button, **Add to order**. You press it. The page looks exactly as it did before.

@see html After the press: silence, or an answer
<section><h2>Nothing changes</h2><h1>Tulips, €14</h1><button>Add to order</button></section>
<section><h2>It answers</h2><h1>Tulips, €14</h1><button class="done">Added &#10003;</button><h2 class="say">1 bunch in your order. Undo</h2></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: flex; flex-wrap: wrap; gap: 12px; }
section { flex: 1 1 10rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 12px; }
h2 { margin: 0 0 6px; font-size: 13px; font-weight: 400; color: #556070; }
h1 { font-size: 17px; margin: 0 0 8px; }
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
.done { background: #1f6f43; }
.say { margin: 8px 0 0; color: #1f2933; }
@end

@quiz The shop received the order, correctly. What will a lot of people do next?
+ Press the button again, and maybe a third time | Right. From where they sit nothing happened, so the sensible thing is to try again. Now they've ordered three bunches.
- Trust that it worked and carry on | Some will. They have no evidence either way, so many won't.
- Refresh the page to see whether the order is there | A few might. It costs them a reload to learn what one line of text could have said.
== why
The program did its job and the design didn't. **Feedback** is the answer a screen gives to an action: what happened, shown where the person can notice it.
@end

## Answer where they're looking

The answer a screen gives to an action is called **feedback**. To give it, a few older words help, from Don Norman's book *The Design of Everyday Things*.

@word ~feedback :: The answer a screen gives to an action: what happened, where the person can notice it.
@word ~signifier, signifiers :: What shows you that something can be done, such as a handle or an underline.
@word ~mapping :: Which control changes which thing, and how clearly you can tell.

A **signifier** shows that something can be done. A row you can swipe, with nothing to say so, might as well not have the feature.

@see html The same row, with and without a signifier
<ul><li>Oat milk</li></ul>
<ul><li>Oat milk <a>&#8942;&#8942;</a> <button>Remove</button></li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
ul { list-style: none; padding: 0; margin: 0 0 10px; max-width: 18rem; }
li { display: flex; align-items: center; gap: 10px; border: 1px solid #ccd4dd; border-radius: 8px; padding: 10px 12px; }
a { margin-left: auto; color: #556070; letter-spacing: -3px; }
button { font: inherit; }
@end

**Mapping** is which control changes which thing.

@pic Light switches, two ways
<svg viewBox="0 0 460 170">
  <text x="100" y="20">Which is which?</text>
  <rect class="bad" x="70" y="34" width="60" height="30" rx="6"/>
  <rect class="bad" x="70" y="74" width="60" height="30" rx="6"/>
  <rect class="bad" x="70" y="114" width="60" height="30" rx="6"/>
  <text x="330" y="20">Laid out like the café</text>
  <rect class="dash" x="220" y="34" width="220" height="120" rx="8"/>
  <rect class="good" x="234" y="48" width="90" height="34" rx="6"/>
  <text x="279" y="70">Terrace</text>
  <rect class="good" x="336" y="48" width="90" height="34" rx="6"/>
  <text x="381" y="70">Counter</text>
  <rect class="good" x="284" y="102" width="90" height="34" rx="6"/>
  <text x="329" y="124">Back room</text>
</svg>
== alt
Three switches in a column with no hint of which room each controls, beside three switches arranged like the rooms themselves.
@end

@rule Answering an action
1. Answer **every** action. If nothing visible changes by itself, add something that does.
2. Put the answer **near the thing that was touched**. A message at the far end of the screen is often not seen.
3. Say it **in words** when the result matters. Colour or movement alone can be missed.
4. Make sure screen readers hear it: put the message in an element with `role="status"` that's **already on the page**, empty, and change its text.
5. Under about 1 second of waiting, a change on the control is enough. Longer, show what's happening. Past about 10 seconds, show how far along it is.
6. Prefer Undo. Ask "are you sure?" only for rare actions that can't be undone.
@end

@inspect Answers that miss
A shop's basket, just after someone pressed Save and removed an item. Click what leaves them guessing.
== html
<main>
  <h3 class="top">Changes saved.</h3>
  <p class="filler">Your basket</p>
  <p>Limes <span class="dot"></span></p>
  <p>Rye bread <span class="dot"></span></p>
  <p class="spin">⟳</p>
  <button class="save">Save</button>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; display: block; padding: 14px; }
main { max-width: 18rem; }
h3 { margin: 0; font-size: 12px; font-weight: 400; color: #8a93a0; text-align: right; }
.filler { font-weight: 700; margin: 110px 0 8px; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #2e8b47; margin-left: 8px; }
.spin { font-size: 22px; margin: 8px 0; }
button { font: inherit; padding: 8px 14px; }
== issues
.top :: The answer is far from the button | It's small, pale and at the other end of the screen. Put it beside Save.
.dot :: A dot with no words | Does green mean saved, in stock or new? Say it in words.
.spin :: A symbol that says nothing | Is it saving, loading or stuck? Name what's happening.
.save :: A button that looks untouched | It can be pressed again and again. Show "Saving..." and then "Saved".
== why
Nothing here is broken. Each answer is just somewhere else, or not in words.
@end

## Slips, mistakes and Undo

A **slip** is the right aim with the wrong action: you meant "Save" and hit "Delete" beside it. A **mistake** is the wrong aim: you pressed "Archive" believing it deletes.

@pic Two ways to go wrong
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="215" height="130" rx="10"/>
  <text class="big" x="117" y="40">Slip</text>
  <text x="117" y="72">right plan,</text>
  <text x="117" y="94">finger misses</text>
  <text class="soft" x="117" y="124">fix: room, limits</text>
  <rect class="box" x="235" y="10" width="215" height="130" rx="10"/>
  <text class="big" x="342" y="40">Mistake</text>
  <text x="342" y="72">wrong idea of</text>
  <text x="342" y="94">how it works</text>
  <text class="soft" x="342" y="124">fix: words, preview</text>
</svg>
== alt
A slip is a right plan done wrong, prevented by space and limits. A mistake is a wrong idea, prevented by clearer words and previews.
@end

@sort Slip or mistake?
== buckets
Slip
Mistake
== items
1 Meaning to open the message below, someone taps Delete on the one above | They knew what they wanted. The finger landed wrong.
2 Someone turns off "Sync" to save battery, not knowing it also stops backups | The action was deliberate. Their picture of what it does was wrong.
1 A cashier types 100 instead of 10 | One key too many. The intention was right.
2 A guest books for the 12th, thinking check-in day is the day you leave home, though the flight lands on the 13th | Every tap was deliberate. The plan behind them was wrong.
1 Typing the new password into the "current password" box | They know the difference. They were on autopilot.
2 Pressing "Reply all" in the belief that it answers only the sender | A wrong model of the button.
== why
Slips happen to experts too, because experts act without looking. You prevent them with room between controls, sensible defaults and **constraints**, which make the wrong action impossible (a date picker that won't offer a return before the departure). Mistakes need a better conceptual model: clearer words, a preview, showing the result before it's final.
@end

Neither kind goes away completely. So the last defence is a way back: **Undo**.

@walk text Ask first, or let them undo?
A mail app, and someone clearing out 20 old messages one at a time.
== step
| row Confirm dialog: press Delete | read "Are you sure?" | press Yes
The first time, the person reads the question. It adds one press to every message.
== step
| row Confirm dialog: press Delete | press Yes | press Yes | press Yes
By the fifth message they no longer read it. "Delete, Yes" has become one movement, so the box that was meant to catch a slip is now part of the slip.
== step
| row Undo: press Delete | message gone | "1 deleted. Undo"
| ask: Someone deletes the wrong message. Which design gets it back? :: Undo, which appears after the action | the dialog, which appeared before it | both equally well
The message goes at once and a short line offers Undo. Nothing interrupts the other 19. Whoever notices a wrong deletion presses Undo, after seeing what happened.
== step
| row When to ask anyway: close the whole account | send money | publish to 4,000 people
Some actions can't be taken back. Those deserve a question, and because it's rare, people still read it. Name the thing in it: "Delete the Wedding album and its 48 photos?"
@end

## What movement is for

Movement links before and after. It has three jobs: show **where something came from**, **confirm** that it worked, and say **look here**. A movement that does none of these costs waiting time on every visit.

### Speed and shape

**Duration** is how long it takes. **Easing** is how the speed changes: `linear` keeps one speed, `ease-out` starts fast and slows to a stop.

@see html Watch both a few times
<h2>800 ms, linear</h2><ul><li class="slow"></li></ul>
<h2>250 ms, ease-out</h2><ul><li class="fast"></li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
h2 { margin: 0 0 6px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0 0 12px; padding: 0; height: 40px; background: #f1f4f8; border-radius: 8px; overflow: hidden; }
li { width: 60%; height: 40px; background: #1d2733; border-radius: 8px; }
.slow { animation: slow 2.4s infinite linear; }
.fast { animation: fast 2.4s infinite; }
@keyframes slow { 0% { transform: translateX(-100%); } 33%, 100% { transform: translateX(0); } }
@keyframes fast { 0% { transform: translateX(-100%); animation-timing-function: ease-out; } 10.4%, 100% { transform: translateX(0); } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
== note
The second seems to answer at once, and still shows where the panel came from. If nothing moves, your device asks for reduced motion.
@end

@rule Timing interface motion
| What moves | Duration | Easing |
|---|---|---|
| A toggle, checkbox or button press | about 100 ms | ease-out |
| A dialog or panel arriving | 200 to 300 ms | ease-out |
| The same thing leaving | a little shorter, such as 200 ms | ease-in or ease-in-out |
| A large move across a big screen | up to about 400 ms | ease-out or ease-in-out |

These ranges come from Nielsen Norman Group, which warns that around 500 ms an animation starts to feel like a drag. Something leaving gets less time because the person has already finished with it.
@end

In a style file, `transition: transform 250ms ease-out;` means: when `transform` changes, take 250 ms to get there. `transform` moves things and `opacity` fades them, and both stay smooth on slow phones. The rule you're moving **to** sets the timing.

@web html Retime the menu
This menu takes 0.8 seconds, at one speed, and animates every change. `style.css` holds that one line. Make the menu:

- **open** in 200 to 300 ms with `ease-out`, in a rule for `.menu.open`
- **close** faster than it opens, but not under 150 ms, in the rule for `.menu`
- animate only `transform`, for example `transition: transform 250ms ease-out;`
== file style.css
.menu { transition: all 800ms linear; }
== lock base.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.menu {
  position: fixed; inset: 0 auto 0 0; width: 14rem; padding: 64px 20px; background: #1d2733; color: white;
  transform: translateX(-100%);
}
.menu.open { transform: translateX(0); }
.menu a { display: block; color: white; padding: 8px 0; }
#toggle { position: relative; z-index: 1; }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="base.css"><link rel="stylesheet" href="style.css"></head>
<body>
  <button id="toggle" aria-expanded="false">Menu</button>
  <nav class="menu" inert><a href="#">Classes</a><a href="#">Prices</a><a href="#">Find us</a></nav>
  <script src="app.js"></script>
</body>
</html>
== lock app.js
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('.menu');
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menu.inert = !open;
  toggle.setAttribute('aria-expanded', open);
});
== solve style.css
.menu { transition: transform 200ms ease-in; }
.menu.open { transition: transform 250ms ease-out; }
== wrong style.css | one transition for both directions
.menu { transition: transform 250ms ease-out; }
== wrong style.css | swapping the two, so it opens fast and closes slowly
.menu { transition: transform 250ms ease-out; }
.menu.open { transition: transform 200ms ease-out; }
== tests
const seconds = () => Math.max(...css('.menu', 'transitionDuration').split(',').map((s) => parseFloat(s)));
test('opening takes 200 to 300 ms and eases out', async () => {
  await user.click(screen.getByRole('button', { name: 'Menu' }));
  expect(seconds()).toBeGreaterThanOrEqual(0.2);
  expect(seconds()).toBeLessThanOrEqual(0.3);
  expect(css('.menu', 'transitionTimingFunction')).toMatch(/^(ease-out|cubic-bezier\(0, 0(\.\d+)?, [\d.]+, 1\))/);
});
test('closing is quicker than opening', async () => {
  const closing = seconds();
  await user.click(screen.getByRole('button', { name: 'Menu' }));
  expect(closing).toBeGreaterThanOrEqual(0.15);
  expect(closing, 'Closing takes as long as opening, or longer').toBeLessThan(seconds());
  expect(css('.menu', 'transitionTimingFunction')).not.toBe('linear');
});
test('only the movement is animated', async () => {
  expect(css('.menu', 'transitionProperty')).toBe('transform');
  await user.click(screen.getByRole('button', { name: 'Menu' }));
  expect(css('.menu', 'transitionProperty')).toBe('transform');
});
== hint
You need two `transition` lines, one in `.menu` and one in `.menu.open`. Which of them runs when the menu is on its way closed?
== hint
`.menu` times the closing, for example `transform 200ms ease-in`. `.menu.open` times the opening, for example `transform 250ms ease-out`.
== why
Writing `all` means any property that changes later, a colour or a width, will start animating without anyone deciding it should.
@end

## When movement hurts

For some people, large movement causes dizziness or nausea. Phones and computers have a "reduce motion" setting, and a page can read it with `@media (prefers-reduced-motion: reduce)`.

@see html Reduced means calmer, not nothing
<h2>Normal: slides and fades</h2><ul><li class="slide">Link copied</li></ul>
<h2>Reduced: only fades</h2><ul><li class="fade">Link copied</li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
h2 { margin: 0 0 6px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0 0 12px; padding: 0; height: 60px; overflow: hidden; }
li { padding: 10px 12px; background: #f1f4f8; border-radius: 8px; }
.slide { animation: slide 2.4s infinite; }
.fade { animation: fade 2.4s infinite; }
@keyframes slide { 0% { opacity: 0; transform: translateY(40px); } 15%, 100% { opacity: 1; transform: none; } }
@keyframes fade { 0% { opacity: 0; } 15%, 100% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
@end

A limit applies to everyone: nothing may flash more than three times in one second, because flashing can cause seizures.

@web html Keep the fade, drop the slide
This panel slides up and fades in. For people who asked for reduced motion, make it fade without moving. In `style.css`, write an `@media (prefers-reduced-motion: reduce)` block. Inside it, give `.sheet` two lines: `transform: none;` and `transition: opacity 200ms ease-out, visibility 200ms;`. Give `.sheet.open` the `transform: none;` line too.
== file style.css
/* Rules for people who asked for less movement */
== lock base.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.sheet {
  margin-top: 16px; padding: 16px; max-width: 20rem; background: #f1f4f8; border-radius: 10px;
  opacity: 0; visibility: hidden;
  transform: translateY(80px);
  transition: transform 250ms ease-out, opacity 250ms ease-out, visibility 250ms;
}
.sheet.open { opacity: 1; visibility: visible; transform: translateY(0); }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="base.css"><link rel="stylesheet" href="style.css"></head>
<body>
  <button id="share">Share</button>
  <div class="sheet">Copy the link, or send it by email.</div>
  <script>
    document.querySelector('#share').addEventListener('click', () => document.querySelector('.sheet').classList.toggle('open'));
  </script>
</body>
</html>
== solve style.css
@media (prefers-reduced-motion: reduce) {
  .sheet {
    transform: none;
    transition: opacity 200ms ease-out, visibility 200ms;
  }
  .sheet.open { transform: none; }
}
== wrong style.css | switching off every transition, fade included
@media (prefers-reduced-motion: reduce) {
  .sheet { transform: none; transition: none; }
}
== wrong style.css | removing the slide for everyone
.sheet { transform: none; transition: opacity 250ms ease-out, visibility 250ms; }
.sheet.open { transform: none; }
== tests
const reduced = () => [...document.styleSheets].flatMap((s) => [...s.cssRules])
  .filter((r) => r.media && /prefers-reduced-motion:\s*reduce/.test(r.media.mediaText))
  .flatMap((r) => [...r.cssRules])
  .filter((r) => r.selectorText && /sheet|\*/.test(r.selectorText));
test('with reduced motion, the sheet no longer travels', () => {
  const still = reduced().some((r) => r.style.transform === 'none' ||
    (r.style.transitionProperty && !/transform|all|none/.test(r.style.transitionProperty)));
  expect(still, 'No rule in the reduced-motion block stops the movement').toBe(true);
});
test('with reduced motion, the fade stays', () => {
  expect(reduced().length).toBeGreaterThan(0);
  for (const r of reduced()) {
    expect(r.style.transitionProperty).not.toBe('none');
    expect(r.style.transitionDuration).not.toBe('0s');
  }
});
test('everyone else still gets the slide, and the sheet opens', async () => {
  expect(css('.sheet', 'transform')).not.toBe('none');
  expect(css('.sheet', 'transitionProperty')).toContain('transform');
  await user.click(screen.getByRole('button', { name: 'Share' }));
  await waitFor(() => expect(css('.sheet', 'opacity')).toBe('1'));
});
== hint
Inside the block, give `.sheet` `transform: none`, so there's no distance to travel.
== hint
Also set its `transition` to `opacity 200ms ease-out, visibility 200ms`, so the fade is what's left.
== why
`transition: none` is a common quick answer and it makes the sheet pop into place. The person asked for less motion, and a fade has none.
@end

### Endings count

The **peak-end rule** says people judge an experience mostly by its most intense moment and by how it ended. So the last screen of a task deserves care: say that it worked, what happens next and when. It doesn't need fireworks.

@open A budgeting app plays 3 seconds of confetti after every saved expense, and the form is blocked until it ends. People enter about six expenses in a row on Sunday evenings. Critique it and say what you'd do.
== model
"The confetti confirms the save, which is a real job, but it takes 3 seconds and blocks the form, so six expenses cost 18 seconds of waiting, every week. It also celebrates something routine, and large flying shapes can make some people ill. I'd add the new line to the list with a short fade, show 'Saved: €12.40, groceries' near the form with Undo, and clear the fields at once so the next one can be typed. If the team wants a celebration, keep it for something rare, such as reaching a savings goal, under a second, not blocking, and off under reduced motion."
== rubric
- Says which job the animation does, and that it can be done faster
- Counts the cost of repeating it, or of blocking the next entry
- Puts text feedback near the action
- Mentions people who asked for reduced motion
@end

@ask
? Is a spinning circle feedback?
It says "something is happening" and nothing else. That's fine for two seconds. For a long job, show progress and say what's being done.
? How long should an Undo stay on screen?
Longer than you think, or until the next action. Someone who reads slowly needs time to reach it. If it must go, keep another way back, such as a bin.
? An interviewer asks when you'd use a confirm dialog. What do I say?
Only for rare actions that can't be undone, such as closing an account. Name the thing in the question. For everything else, do it and offer Undo.
@end

@card Slip or mistake: what's the difference? :: A slip is the right aim with the wrong action. A mistake is the wrong aim, from a wrong idea of how the thing works.
@card Why is Undo usually better than "Are you sure?" :: People learn to press Yes without reading. Undo comes after they've seen what happened and doesn't interrupt everyone else.
@card Roughly how long should interface motion take? :: About 100 ms for a toggle, 200 to 300 ms for a dialog or panel, leaving a little faster than arriving.
@card Which two CSS properties are cheap to animate? :: <code>transform</code> and <code>opacity</code>, because they don't force the page to be laid out again.
