---
title: Feedback and motion
goal: Answer every action where the person is looking, and use movement only to explain what changed.
min: 24
needs: ux/states
---
A florist's page has a button, **Add to order**. You press it. The page looks exactly as it did before.

@quiz The order is saved on the server, correctly. What will a lot of people do next?
+ Press the button again, and maybe a third time | Right. From where they sit nothing happened, so the sensible thing is to try again. Now they've ordered three bunches.
- Trust that it worked and carry on | Some will. They have no evidence either way, so many won't.
- Refresh the page to see whether the order is there | A few might. It costs them a reload to learn what one line of text could have said.
== why
The program did its job and the design didn't. **Feedback** is the answer a screen gives to an action: what happened, shown where the person can notice it.
@end

## Before the press and after it

Don Norman's book *The Design of Everyday Things* gave designers most of the words for this. You need five.

| Word | The question it answers | Example |
|---|---|---|
| **Affordance** | What can actually be done with this? | A list row can be swiped away |
| **Signifier** | What shows me that it can? | A small handle, a "Remove" button, an underline under a link |
| **Mapping** | Which control changes which thing? | A volume slider that goes right for louder |
| **Feedback** | What happened when I did it? | The button says "Added", the order count goes from 1 to 2 |
| **Conceptual model** | How do I think this thing works? | "My order is a basket. Nothing is charged until I pay." |

The first two come apart all the time. A row you can swipe, with nothing to say so, has the affordance and no signifier, so for most people the feature doesn't exist.

People build their conceptual model from the other four. If the florist's page never shows the basket, one visitor will believe the press placed the order and another will believe nothing happened at all.

@quiz A café's screen has three light switches, for Terrace, Counter and Back room. Staff keep turning off the wrong one. The switches are stacked in the order they were wired. What's broken?
- Feedback | The lights do go off, so staff find out what they did. They find out too late.
+ Mapping | Right. Nothing about the position of a switch says which room it controls. Lay them out like a floor plan of the café and the question answers itself.
- Affordance | Every switch can be pressed, and everyone knows it.
- Signifier | The switches clearly look pressable. What's unclear is which one does what.
== why
Good mapping puts the control next to the thing it changes, or arranges controls the way the things are arranged. Labels help, but a layout that matches needs less reading.
@end

## Two kinds of error

People get things wrong in two different ways, and each needs a different fix.

A **slip** is the right aim with the wrong action: you meant "Save" and hit "Delete" beside it. A **mistake** is the wrong aim: you pressed "Archive" believing it deletes, and it did exactly what it says.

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

@rule Answering an action
1. Answer **every** action. If nothing visible changes by itself, add something that does.
2. Put the answer **near the thing that was touched**. A message at the far end of the screen is often not seen.
3. Say it **in words** when the result matters. Colour or movement alone can be missed.
4. Make sure screen readers hear it: put the message in an element with `role="status"` that's **already on the page**, empty, and change its text.
5. Under about 1 second of waiting, a change on the control is enough. Longer, show what's happening. Past about 10 seconds, show how far along it is.
6. Prefer Undo. Ask "are you sure?" only for rare actions that can't be undone.
@end

Rule 4 is the one people trip on. `role="status"` makes a **live region**: a screen reader reads out changes inside it without moving focus. It watches for changes, so a box created with its text already in it may be read by nobody.

@web html Delete, then offer Undo
This shopping list removes a line the moment you press it, and says nothing. In `app.js`: announce which item went in the status line, show the Undo button and move focus to it, and make Undo put the item back **where it was**.
== file app.js
const list = document.querySelector('#list');
const said = document.querySelector('#said');
const undo = document.querySelector('#undo');

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const item = button.closest('li');
  item.remove();
});
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Saturday shop</h1>
  <ul id="list">
    <li>Oat milk <button aria-label="Remove Oat milk">Remove</button></li>
    <li>Limes <button aria-label="Remove Limes">Remove</button></li>
    <li>Rye bread <button aria-label="Remove Rye bread">Remove</button></li>
  </ul>
  <p id="said" role="status"></p>
  <button id="undo" hidden>Undo</button>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
ul { list-style: none; padding: 0; max-width: 18rem; }
li { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #ccd4dd; }
button { font: inherit; min-height: 36px; padding: 4px 12px; }
== solve app.js
const list = document.querySelector('#list');
const said = document.querySelector('#said');
const undo = document.querySelector('#undo');
let last = null;

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const item = button.closest('li');
  const name = item.firstChild.textContent.trim();
  last = { item, next: item.nextElementSibling, name };
  item.remove();
  said.textContent = `${name} removed.`;
  undo.hidden = false;
  undo.focus();
});

undo.addEventListener('click', () => {
  list.insertBefore(last.item, last.next);
  said.textContent = `${last.name} is back.`;
  undo.hidden = true;
  last.item.querySelector('button').focus();
});
== wrong app.js | putting the item back at the end instead of where it was
const list = document.querySelector('#list');
const said = document.querySelector('#said');
const undo = document.querySelector('#undo');
let last = null;

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const item = button.closest('li');
  const name = item.firstChild.textContent.trim();
  last = { item, name };
  item.remove();
  said.textContent = `${name} removed.`;
  undo.hidden = false;
  undo.focus();
});

undo.addEventListener('click', () => {
  list.append(last.item);
  undo.hidden = true;
});
== wrong app.js | a message that doesn't say what went
const list = document.querySelector('#list');
const said = document.querySelector('#said');
const undo = document.querySelector('#undo');
let last = null;

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const item = button.closest('li');
  last = { item, next: item.nextElementSibling };
  item.remove();
  said.textContent = 'Done.';
  undo.hidden = false;
  undo.focus();
});

undo.addEventListener('click', () => {
  list.insertBefore(last.item, last.next);
  undo.hidden = true;
});
== tests
const names = () => $$('#list li').map((li) => li.firstChild.textContent.trim());
test('the status line says which item went', async () => {
  await user.click(screen.getByRole('button', { name: 'Remove Limes' }));
  expect(names()).toEqual(['Oat milk', 'Rye bread']);
  expect($('[role=status]')).toHaveTextContent(/limes/i);
});
test('Undo appears and takes focus', async () => {
  await user.click(screen.getByRole('button', { name: 'Remove Limes' }));
  expect(screen.getByRole('button', { name: /undo/i })).toHaveFocus();
});
test('Undo puts the item back in its old place', async () => {
  await user.click(screen.getByRole('button', { name: 'Remove Oat milk' }));
  await user.click(screen.getByRole('button', { name: /undo/i }));
  expect(names()).toEqual(['Oat milk', 'Limes', 'Rye bread']);
});
test('it works for the last line too, and Undo goes away once used', async () => {
  await user.click(screen.getByRole('button', { name: 'Remove Rye bread' }));
  await user.click(screen.getByRole('button', { name: /undo/i }));
  expect(names()).toEqual(['Oat milk', 'Limes', 'Rye bread']);
  expect(screen.queryByRole('button', { name: /undo/i })).toBeNull();
});
== hint
Before removing the item, remember two things: the item itself and the one after it, `item.nextElementSibling`.
== hint
`list.insertBefore(item, next)` puts `item` back before `next`. If `next` is `null`, it goes at the end, which is right for the last line.
== hint
The name is `item.firstChild.textContent.trim()`. Write it into `said.textContent`, then set `undo.hidden = false` and call `undo.focus()`.
== why
Focus matters here: the button that was focused has just left the page, so a keyboard user could lose their place. Undo stays until it's used or replaced. A message that vanishes after three seconds is gone before some people have found it.
@end

## What movement is for

Change something instantly and the eye has to compare before and after from memory. Movement shows the link between them. It has three jobs worth paying for:

1. **Where did it come from?** A panel that slides in from the right tells you it lives on the right, and that closing it sends it back there.
2. **Did it work?** A photo that shrinks into the album icon confirms the save and shows where it went.
3. **Look here.** A new row that fades in gets noticed, because peripheral vision catches change.

If an animation does none of these, it's decoration, and people pay for it in waiting time every single visit.

Two settings decide how it feels. **Duration** is how long it takes. **Easing** is how the speed changes along the way: `linear` keeps one speed, `ease-out` starts fast and slows to a stop, `ease-in` starts slow and speeds up.

@demo html Try durations and easing
Open the panel with 800 ms and linear. Then try 250 ms and ease-out. Open and close each a few times, because the tenth time is what your users live with.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label>Duration <input id="ms" type="range" min="0" max="1000" step="50" value="800"> <output id="shown">800 ms</output></label>
  <label>Easing <select id="ease">
    <option>linear</option>
    <option>ease-out</option>
    <option>ease-in</option>
    <option>ease-in-out</option>
  </select></label>
  <button id="toggle">Open or close the panel</button>
  <div class="stage"><aside id="panel">Filters<br>Price<br>Colour<br>In stock</aside></div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; margin: 0; }
label { display: block; margin-bottom: 8px; }
button { font: inherit; min-height: 40px; padding: 6px 14px; }
.stage { position: relative; overflow: hidden; height: 140px; margin-top: 10px; background: #f1f4f8; border-radius: 8px; }
#panel { position: absolute; inset: 0 auto 0 0; width: 160px; padding: 12px 16px; background: #1d2733; color: white;
  transform: translateX(-100%); transition-property: transform; transition-duration: 800ms; transition-timing-function: linear; }
#panel.open { transform: translateX(0); }
== file app.js
const panel = document.querySelector('#panel');
const ms = document.querySelector('#ms');
const ease = document.querySelector('#ease');

function apply() {
  panel.style.transitionDuration = ms.value + 'ms';
  panel.style.transitionTimingFunction = ease.value;
  document.querySelector('#shown').textContent = ms.value + ' ms';
}
ms.addEventListener('input', apply);
ease.addEventListener('change', apply);
document.querySelector('#toggle').addEventListener('click', () => panel.classList.toggle('open'));
== tests
test('the slider and the menu change the panel transition', async () => {
  fireEvent.input($('#ms'), { target: { value: '250' } });
  await user.selectOptions($('#ease'), 'ease-out');
  expect(css('#panel', 'transitionDuration')).toBe('0.25s');
  expect(css('#panel', 'transitionTimingFunction')).toBe('ease-out');
});
== why
The 800 ms linear panel feels like waiting for a machine. Real objects don't start and stop at full speed, which is why linear looks mechanical. With ease-out most of the distance is covered early, so the panel seems to answer at once and still shows where it came from.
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

In CSS, `transition: transform 250ms ease-out;` says: when `transform` changes, take 250 ms to get there. The transition used is the one on the state you're **moving to**. So the rule for `.menu.open` times the opening, and the rule for `.menu` times the closing.

@web html Retime the menu
This menu takes 0.8 seconds, at one speed, and animates everything it can. In `style.css`, make it **open** in 200 to 300 ms with ease-out, **close** faster than it opens (not under 150 ms), and animate only `transform`.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.menu {
  position: fixed; inset: 0 auto 0 0; width: 14rem; padding: 64px 20px; background: #1d2733; color: white;
  transform: translateX(-100%);
  transition: all 800ms linear;
}
.menu.open { transform: translateX(0); }
.menu a { display: block; color: white; padding: 8px 0; }
#toggle { position: relative; z-index: 1; }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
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
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.menu {
  position: fixed; inset: 0 auto 0 0; width: 14rem; padding: 64px 20px; background: #1d2733; color: white;
  transform: translateX(-100%);
  transition: transform 200ms ease-in;
}
.menu.open { transform: translateX(0); transition: transform 250ms ease-out; }
.menu a { display: block; color: white; padding: 8px 0; }
#toggle { position: relative; z-index: 1; }
== wrong style.css | one transition for both directions
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.menu {
  position: fixed; inset: 0 auto 0 0; width: 14rem; padding: 64px 20px; background: #1d2733; color: white;
  transform: translateX(-100%);
  transition: transform 250ms ease-out;
}
.menu.open { transform: translateX(0); }
.menu a { display: block; color: white; padding: 8px 0; }
#toggle { position: relative; z-index: 1; }
== wrong style.css | swapping the two, so it opens fast and closes slowly
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.menu {
  position: fixed; inset: 0 auto 0 0; width: 14rem; padding: 64px 20px; background: #1d2733; color: white;
  transform: translateX(-100%);
  transition: transform 250ms ease-out;
}
.menu.open { transform: translateX(0); transition: transform 200ms ease-out; }
.menu a { display: block; color: white; padding: 8px 0; }
#toggle { position: relative; z-index: 1; }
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

Which property you animate matters as well. To draw a frame, the browser may have to work out **layout** (where everything goes), then **paint** the pixels, then put the finished layers together. `transform` and `opacity` can be handled in that last step alone, so they stay smooth on a slow phone.

@spot css This toast stutters on an older phone. Which line makes the browser redo layout on every frame?
== code
.toast { position: fixed; bottom: 16px; }  ~~ sets where it rests, and never changes
.toast { right: -320px; }  ~~ the starting place, which animates nothing by itself
.toast { transition: right 250ms ease-out; } /*!!*/
.toast { opacity: 0; }  ~~ opacity is cheap, and it isn't being transitioned here
.toast.show { right: 16px; opacity: 1; }  ~~ these are the end values, and the trouble is what gets animated on the way
== why
Animating `right`, like `left`, `top` or `width`, moves the element by recalculating layout dozens of times. Keep `right: 16px` fixed, start at `transform: translateX(calc(100% + 16px))`, and transition `transform`.
@end

## People for whom movement hurts

For some people, large movement on screen causes dizziness, nausea or headache. Operating systems have a "reduce motion" setting, and a page can read it:

```css
@media (prefers-reduced-motion: reduce) {
  /* rules for people who asked for less movement */
}
```

Reduced doesn't have to mean nothing changes. A short fade still tells you something arrived, without anything travelling. Honouring this for motion that a tap or scroll sets off is WCAG 2.3.3, at level AAA. A stricter limit applies to everyone at the lowest level, A: nothing may flash more than three times in one second, because flashing can cause seizures (the criterion, 2.3.1, makes an exception only for very small or faint flashes).

@web html Keep the fade, drop the slide
This sheet slides up and fades in. For people who asked for reduced motion, make it fade without moving. Add your rules inside an `@media (prefers-reduced-motion: reduce)` block and leave the normal animation alone.
== file style.css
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
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <button id="share">Share</button>
  <div class="sheet">Copy the link, or send it by email.</div>
  <script>
    document.querySelector('#share').addEventListener('click', () => document.querySelector('.sheet').classList.toggle('open'));
  </script>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.sheet {
  margin-top: 16px; padding: 16px; max-width: 20rem; background: #f1f4f8; border-radius: 10px;
  opacity: 0; visibility: hidden;
  transform: translateY(80px);
  transition: transform 250ms ease-out, opacity 250ms ease-out, visibility 250ms;
}
.sheet.open { opacity: 1; visibility: visible; transform: translateY(0); }
@media (prefers-reduced-motion: reduce) {
  .sheet {
    transform: none;
    transition: opacity 200ms ease-out, visibility 200ms;
  }
  .sheet.open { transform: none; }
}
== wrong style.css | switching off every transition, fade included
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.sheet {
  margin-top: 16px; padding: 16px; max-width: 20rem; background: #f1f4f8; border-radius: 10px;
  opacity: 0; visibility: hidden;
  transform: translateY(80px);
  transition: transform 250ms ease-out, opacity 250ms ease-out, visibility 250ms;
}
.sheet.open { opacity: 1; visibility: visible; transform: translateY(0); }
@media (prefers-reduced-motion: reduce) {
  .sheet { transform: none; transition: none; }
}
== wrong style.css | removing the slide for everyone
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; }
button { font: inherit; min-height: 44px; padding: 8px 16px; }
.sheet {
  margin-top: 16px; padding: 16px; max-width: 20rem; background: #f1f4f8; border-radius: 10px;
  opacity: 0; visibility: hidden;
  transition: opacity 250ms ease-out, visibility 250ms;
}
.sheet.open { opacity: 1; visibility: visible; }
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

## Endings count

The **peak-end rule** says people judge an experience mostly by its most intense moment and by how it ended, much less by the average. It comes from psychology experiments, including a 1993 one with hands in painfully cold water. For a designer it means the last screen of a flow deserves care: say clearly that it worked, what happens next and when. A booking that ends on a blank page is remembered as a worry.

A good ending informs. It doesn't need fireworks.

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
? Is a spinner feedback?
It says "something is happening" and nothing else. That's fine for two seconds. For a button press, "Saving" then "Saved" says more, and for a long job show progress and what's being done.
? Should everything have a small animation so the product feels alive?
Each one should have a job you can name. Movement pulls the eye, so ten small ones compete with the thing you wanted noticed.
? How long should an Undo stay on screen?
Longer than you think, or until the next action. A screen reader user or a slow reader needs time to hear it and reach it. If it must disappear, keep another way back, such as a bin that holds deleted items.
@end

@card Slip or mistake: what's the difference? :: A slip is the right aim with the wrong action. A mistake is the wrong aim, from a wrong idea of how the thing works.
@card Why is Undo usually better than "Are you sure?" :: People learn to press Yes without reading. Undo comes after they've seen what happened and doesn't interrupt everyone else.
@card Roughly how long should interface motion take? :: About 100 ms for a toggle, 200 to 300 ms for a dialog or panel, leaving a little faster than arriving.
@card Which two CSS properties are cheap to animate? :: <code>transform</code> and <code>opacity</code>, because they don't force layout or repainting.
