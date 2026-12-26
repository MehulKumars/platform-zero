---
title: A page everyone can use
goal: Make a page work with a keyboard, a screen reader, weak eyes and unsteady hands.
min: 32
needs: web/meaning, web/forms, web/positioning
---
Put your mouse aside. In the preview below, click once on the text, then try to add the loaf to your basket using only Tab, Enter and Space. On a phone there's no Tab key, so read the code instead. The checks press the keys for you.

@web html Unplug the mouse
Make "Add to basket" and the heart both reachable and usable by keyboard, give the heart a name, and make it visible which one has focus.
== file index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rye loaf</title>
<link rel="stylesheet" href="style.css">
<p>Rye loaf, €4.50</p>
<div class="btn" id="add">Add to basket</div>
<div class="btn" id="like">♡</div>
<p id="out" role="status"></p>
<script src="app.js"></script>
</html>
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; color: #1f2933; }
*:focus { outline: none; }
.btn { display: inline-block; font: inherit; padding: 0.5rem 1rem; border: 1px solid #52606d; border-radius: 0.5rem; background: white; cursor: pointer; }
== lock app.js
const out = document.querySelector('#out');
document.querySelector('#add').addEventListener('click', () => { out.textContent = 'Added to basket'; });
document.querySelector('#like').addEventListener('click', () => { out.textContent = 'Saved for later'; });
== solve index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rye loaf</title>
<link rel="stylesheet" href="style.css">
<p>Rye loaf, €4.50</p>
<button type="button" class="btn" id="add">Add to basket</button>
<button type="button" class="btn" id="like" aria-label="Save for later">♡</button>
<p id="out" role="status"></p>
<script src="app.js"></script>
</html>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; color: #1f2933; }
:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
.btn { display: inline-block; font: inherit; padding: 0.5rem 1rem; border: 1px solid #52606d; border-radius: 0.5rem; background: white; cursor: pointer; }
== wrong index.html | tabindex and a role on a div: Tab reaches it, but Enter and Space do nothing
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rye loaf</title>
<link rel="stylesheet" href="style.css">
<p>Rye loaf, €4.50</p>
<div class="btn" id="add" role="button" tabindex="0">Add to basket</div>
<div class="btn" id="like" role="button" tabindex="0" aria-label="Save for later">♡</div>
<p id="out" role="status"></p>
<script src="app.js"></script>
</html>
== wrong style.css | real buttons, but the focus outline is still switched off
body { font: 1rem/1.5 system-ui; padding: 1rem; color: #1f2933; }
*:focus { outline: none; }
.btn { display: inline-block; font: inherit; padding: 0.5rem 1rem; border: 1px solid #52606d; border-radius: 0.5rem; background: white; cursor: pointer; }
== tests
const add = () => screen.getByRole('button', { name: 'Add to basket' });
test('Tab reaches the button and Enter presses it', async () => {
  await user.tab();
  expect(add()).toHaveFocus();
  await user.keyboard('{Enter}');
  expect($('#out')).toHaveTextContent('Added to basket');
});
test('Space presses it too', async () => {
  add().focus();
  await user.keyboard(' ');
  expect($('#out')).toHaveTextContent('Added to basket');
});
test('the heart is a button with a name in words', () => {
  expect(screen.getAllByRole('button')).toContain($('#like'));
  expect($('#like')).toHaveAccessibleName(/[a-z]{3}/i);
});
test('you can see where the focus is', async () => {
  await user.tab();
  const style = css(document.activeElement, 'outlineStyle');
  // "auto" is the browser's own ring.
  const outline = style === 'auto' || (style !== 'none' && parseFloat(css(document.activeElement, 'outlineWidth')) >= 2);
  const shadow = css(document.activeElement, 'boxShadow') !== 'none';
  expect(outline || shadow, 'Nothing shows which element has focus').toBe(true);
});
== hint
Use `<button type="button">` instead of the two `div`s. Keyboard support comes with it.
== hint
An icon alone has no words. Add `aria-label="Save for later"`, and replace `*:focus { outline: none; }` with a `:focus-visible` rule that draws an outline.
== why
A native `button` is focusable, answers Enter and Space, and tells a screen reader it's a button. `:focus-visible` shows the ring to keyboard users without showing it after every mouse click.
@end

Never remove the focus outline without putting something visible in its place. Someone using a keyboard has no pointer, so the outline is the only way to know where they are.

## The order of Tab

**Focus** is the one element that the keyboard is talking to. Tab moves it forward and Shift with Tab moves it back.

@rule What Tab visits, and in what order
1. Links with an `href`, buttons and form fields are in the order already, unless disabled or hidden.
2. They're visited in the order of the HTML, wherever CSS has drawn them.
3. `tabindex="0"` adds another element to the order, at its place in the HTML.
4. `tabindex="-1"` leaves it out of the Tab order, but a script (or a link to it) can still put focus on it. It suits a heading you want to move someone to.
5. A positive number such as `tabindex="2"` jumps ahead of **everything** without one. Don't use it: fix the order of the HTML.
@end

@why Why the order comes from the HTML
The browser can't guess what order a picture of a page "should" be read in, and speech has only one order anyway. The HTML order is the one thing that's the same on every screen, in a reader mode and aloud. So CSS that moves things around, with `order` or grid placement, changes what people see and leaves Tab where it was. Write the HTML in reading order and let the layout follow it.
@end

## Roles, names and states

A screen reader doesn't look at pixels. The browser builds a second tree from your page, the **accessibility tree**, and gives each thing in it a **role** (button, link, heading), a **name** (what it's called) and sometimes a **state** (ticked, expanded). HTML elements bring all three. **ARIA** attributes change what's in that tree. They add no behaviour, so `role="button"` on a `div` announces a button that Enter doesn't press.

@rule How the accessible name is chosen
The browser takes the first of these that gives some text:

1. `aria-labelledby="id id"`: the text of those elements, in the order listed.
2. `aria-label="..."`.
3. The element's own HTML: the `<label>` of a form field, the `alt` of a picture, the text inside a button, link or heading.
4. `title`, and for a text field its `placeholder`, as a last resort.

Plain `div` and `span` elements have no role that takes a name, so `aria-label` on them isn't allowed and may be ignored.
@end

@walk html Four buttons, four names
== code
<button aria-label="Close">✕</button>
<h3 id="loaf">Rye loaf</h3> <button id="drop" aria-labelledby="drop loaf">Remove</button>
<button title="Print"><img src="printer.svg" alt=""></button>
<button aria-label="Submit">Book my slot</button>
== step 1
| name = Close
No `aria-labelledby`. There is an `aria-label`, so rule 2 wins and the ✕ sign is never read.
== step 2
| name = Remove Rye loaf
`aria-labelledby` points at two elements. The first is the button itself, giving "Remove", and the second is the heading. Now three "Remove" buttons on a page would each say what they remove.
== step 3
| name = Print
The picture's `alt` is empty, which means "decoration", so the button has no text of its own. Only `title` is left. It works, but a sighted touch user never sees a title, so use words where you can.
== step 4
| ask: Which name does the last button get? :: Submit | Book my slot | Book my slot Submit
| name = Submit
`aria-label` beats the text inside. Someone using voice control says "click Book my slot" and nothing happens, because the button isn't called that. When there are visible words, keep them in the name.
@end

@quiz What is the field called? `<label for="q">Search recipes</label> <input id="q" aria-label="Search" placeholder="Try soup">`
- "Search recipes", because a real label is best | A real label is the best thing to write, but when both are there `aria-label` wins. Delete the `aria-label`.
+ "Search" | Right. Rule 2 comes before rule 3, so the visible label and the spoken name no longer match.
- "Try soup" | The placeholder is the last resort, used only when nothing else gives a name.
- "Search recipes Search" | Names aren't added together. One source wins.
@end

@quiz Which of these uses ARIA well?
- `<div role="button">Save</div>` | It claims to be a button and isn't focusable or pressable. A `<button>` does all of that.
+ `<button aria-expanded="false">Filters</button>`, updated by script | Right. HTML can't say whether a panel your script controls is open. ARIA adds that fact.
- `<nav role="navigation" aria-label="navigation">` | The element already has the role, and it would be announced as "navigation navigation".
@end

@spot html A screen reader user can Tab to something that announces nothing. Which line?
== code
<header>
  <img src="logo.svg" alt="Crumb Bakery home">  ~~ A meaningful picture with words for it.
  <button type="button" aria-hidden="true">✕</button> <!--!! -->
  <span aria-hidden="true">🥖</span>  ~~ Hiding pure decoration from screen readers is the right use.
  <a href="/basket">Basket (2)</a>  ~~ A link with clear text. Nothing to add.
</header>
== why
`aria-hidden="true"` removes it from what screen readers see, but the keyboard can still reach it. Never hide something focusable. Give the button a name such as `aria-label="Close"` instead.
@end

Some facts HTML can't express, and these attributes carry them.

| Attribute | What it says |
|---|---|
| `aria-expanded="true"` or `"false"` | on a button: the thing it controls is open or closed |
| `aria-current="page"` | on a link: this is where you are |
| `aria-describedby="id"` | extra text read after the name, such as a hint or an error |

@web html A button that says whether it's open
"Delivery times" shows and hides a list, but a screen reader user can't tell which state it's in. Keep `aria-expanded` on the button true when the list shows and false when it doesn't. Keep the button's name the same. In the script, `button.setAttribute('aria-expanded', ...)` changes the attribute.
== file index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delivery</title>
<style>body { font: 1rem/1.5 system-ui; padding: 1rem; } button { font: inherit; padding: 0.4rem 0.9rem; }</style>
<button type="button" id="more">Delivery times</button>
<ul id="times" hidden>
  <li>Tuesday, 8 to 12</li>
  <li>Friday, 14 to 18</li>
</ul>
<script src="app.js"></script>
</html>
== file app.js
const button = document.querySelector('#more');
const list = document.querySelector('#times');

button.addEventListener('click', () => {
  const wasHidden = list.hidden;
  list.hidden = !wasHidden;
});
== solve index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delivery</title>
<style>body { font: 1rem/1.5 system-ui; padding: 1rem; } button { font: inherit; padding: 0.4rem 0.9rem; }</style>
<button type="button" id="more" aria-expanded="false">Delivery times</button>
<ul id="times" hidden>
  <li>Tuesday, 8 to 12</li>
  <li>Friday, 14 to 18</li>
</ul>
<script src="app.js"></script>
</html>
== solve app.js
const button = document.querySelector('#more');
const list = document.querySelector('#times');

button.addEventListener('click', () => {
  const wasHidden = list.hidden;
  list.hidden = !wasHidden;
  button.setAttribute('aria-expanded', wasHidden);
});
== wrong app.js | the attribute is set the wrong way round
const button = document.querySelector('#more');
const list = document.querySelector('#times');

button.addEventListener('click', () => {
  const wasHidden = list.hidden;
  list.hidden = !wasHidden;
  button.setAttribute('aria-expanded', !wasHidden);
});
== wrong index.html | correct after a click, but nothing is said before the first one
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delivery</title>
<style>body { font: 1rem/1.5 system-ui; padding: 1rem; } button { font: inherit; padding: 0.4rem 0.9rem; }</style>
<button type="button" id="more">Delivery times</button>
<ul id="times" hidden>
  <li>Tuesday, 8 to 12</li>
  <li>Friday, 14 to 18</li>
</ul>
<script src="app.js"></script>
</html>
== tests
const button = () => screen.getByRole('button', { name: 'Delivery times' });
test('at the start it says closed, and the list is hidden', () => {
  expect(button()).toHaveAttribute('aria-expanded', 'false');
  expect($('#times')).not.toBeVisible();
});
test('opening says open', async () => {
  await user.click(button());
  expect($('#times')).toBeVisible();
  expect(button()).toHaveAttribute('aria-expanded', 'true');
});
test('closing says closed again, from the keyboard too', async () => {
  button().focus();
  await user.keyboard('{Enter}');
  await user.keyboard('{Enter}');
  expect($('#times')).not.toBeVisible();
  expect(button()).toHaveAttribute('aria-expanded', 'false');
});
== hint
Two places need it: the starting value in the HTML and the new value in the click handler.
== hint
`wasHidden` is true exactly when the list is about to show, so it's the new value of `aria-expanded`.
== why
The attribute is only a report. The script still does the showing and hiding, and it has to keep the report true.
@end

### Messages that appear

If text changes somewhere away from the focus, a screen reader says nothing, unless the text is in a **live region**. `role="status"` is read when the reader next has a pause. `role="alert"` interrupts, so keep it for things that can't wait.

@quiz A script shows "Saved". Which way is announced reliably?
+ An empty `<p role="status"></p>` is in the page from the start, and the script puts "Saved" inside it | Right. The browser is already watching the region when the text changes.
- The script creates a `<p role="status">Saved</p>` and adds it to the page | A region that arrives already full often goes unannounced, because nothing was watching it change.
- A `<p>Saved</p>` with `aria-label="status"` | A paragraph takes no name, and nothing here makes it live.
@end

Sometimes the words on screen aren't enough. Three "Add" buttons in a row sound identical. You can add text that's hidden from view but still read aloud.

```css
.visually-hidden {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
```

`display: none` wouldn't do, because it hides the text from screen readers too. The class keeps the element in the page at a size too small to see.

One more helper costs a single line. A **skip link**, the first thing on the page, lets keyboard users jump past the menu to `main`. It can stay out of sight until it has focus.

## Seeing and pointing

WCAG, the Web Content Accessibility Guidelines, is the standard most laws and contracts point to. It's arranged under four principles: content must be **perceivable** (you can see or hear it), **operable** (you can work it), **understandable**, and the last one asks that it keeps working with the browsers and assistive tools people use. Each requirement has a level: A is the bare minimum, AA is what's usually demanded, AAA is stricter still.

At AA, version 2.2 asks for, among other things:

- **Contrast** of at least 4.5:1 for normal text, and 3:1 for large text (24px, or about 19px bold) and for the outlines and icons you need in order to use a control.
- **Reflow**: at 320 CSS pixels wide, content fits without scrolling sideways. That's what a 1280px window becomes at 400% zoom. Things that need two directions, such as maps and data tables, are excused.
- **Text size**: text can be made twice as large with nothing cut off or lost. `rem` units and boxes without fixed heights get you there.
- **Targets** at least 24 by 24 CSS pixels, or with enough space around them. Around 44 is kinder to thumbs.
- A focused element that isn't entirely hidden behind a sticky header or banner.
- Meaning that doesn't rest on colour alone, and a tap or click way to do anything that needs dragging.

The contrast number compares how much light the two colours give off. Each has a **relative luminance** from 0 (black) to 1 (white). The browser's developer tools work it out for you, and the arithmetic is short:

```math
ratio = \frac{L_{lighter} + 0.05}{L_{darker} + 0.05}
```

So white on black is 1.05 divided by 0.05, which is 21, the highest there is. The 0.05 stands for the light a screen reflects even when it shows black.

@quiz A grey has a relative luminance of 0.25. You use it for small body text on white. What's the verdict?
+ 3.5 to 1: fails for small text, but would pass for large text | Right. 1.05 divided by 0.30 is 3.5.
- 4.2 to 1: close enough to pass | That's 1.05 divided by 0.25, leaving out the 0.05 on the darker side. And 4.2 would still fail: the limit isn't rounded.
- 0.25 to 1: fails everything | A ratio is never below 1 to 1, which is two identical colours.
@end

@web html Read it and hit it
The delivery note is too faint, and the quantity buttons are tiny. Fix both. Then add hidden words so the two buttons are announced as "Remove one rye loaf" and "Add one rye loaf".
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; background: white; color: #1f2933; }
.note { color: #a8b3bf; }
.qty { display: flex; align-items: center; gap: 0.25rem; }
.qty button { font-size: 10px; width: 16px; height: 16px; padding: 0; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<h1>Your basket</h1>
<div class="qty">
  <button type="button">−</button>
  <span>2 rye loaves</span>
  <button type="button">+</button>
</div>
<p class="note">Order by 6pm for collection tomorrow.</p>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; background: white; color: #1f2933; }
.note { color: #52606d; }
.qty { display: flex; align-items: center; gap: 0.5rem; }
.qty button { font: inherit; width: 2.75rem; height: 2.75rem; padding: 0; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<h1>Your basket</h1>
<div class="qty">
  <button type="button"><span aria-hidden="true">−</span><span class="visually-hidden">Remove one rye loaf</span></button>
  <span>2 rye loaves</span>
  <button type="button"><span aria-hidden="true">+</span><span class="visually-hidden">Add one rye loaf</span></button>
</div>
<p class="note">Order by 6pm for collection tomorrow.</p>
== wrong style.css | the hidden words use display: none, so nobody hears them
body { font: 1rem/1.5 system-ui; padding: 1rem; background: white; color: #1f2933; }
.note { color: #52606d; }
.qty { display: flex; align-items: center; gap: 0.5rem; }
.qty button { font: inherit; width: 2.75rem; height: 2.75rem; padding: 0; }
.visually-hidden { display: none; }
== wrong style.css | a grey that looks fine on your screen but is still under 4.5 to 1
body { font: 1rem/1.5 system-ui; padding: 1rem; background: white; color: #1f2933; }
.note { color: #8793a0; }
.qty { display: flex; align-items: center; gap: 0.5rem; }
.qty button { font: inherit; width: 2.75rem; height: 2.75rem; padding: 0; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
== tests
const lum = (colour) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = colour; c.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
test('the delivery note has at least 4.5 to 1 contrast', () => {
  expect((1 + 0.05) / (lum(css('.note', 'color')) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
test('both buttons are at least 24 by 24', () => {
  for (const b of $$('button')) {
    expect(rect(b).width).toBeGreaterThanOrEqual(24);
    expect(rect(b).height).toBeGreaterThanOrEqual(24);
  }
});
test('each button says what it changes', () => {
  expect(screen.getByRole('button', { name: /remove one rye loaf/i })).toBeVisible();
  expect(screen.getByRole('button', { name: /add one rye loaf/i })).toBeVisible();
});
== hint
Darken `.note` to something like `#52606d`, and make the buttons `2.75rem` square.
== hint
Inside each button: the symbol in a `span` with `aria-hidden="true"`, then the words in `<span class="visually-hidden">`. Add that class to your CSS.
== why
An `aria-label` on each button would also pass these checks. Either way, the number on screen isn't proof for someone who can't see it, so a real basket would announce the new count in a `role="status"` region.
@end

## What a tool can't tell you

A checker can read your files and do sums on colours. It can't tell whether the words make sense, so a page can pass it and still be unusable.

@sort Can an automated checker settle this?
== buckets
A tool can catch it
A person has to judge
== items
1 An image with no `alt` attribute | It's either there or it isn't.
1 Text contrast on a plain background | It's arithmetic on two colours.
2 Whether the `alt` words describe the picture usefully | `alt="image"` passes a tool and helps nobody.
2 Whether the Tab order matches how the page reads | A tool doesn't know what order makes sense.
2 Whether an error message tells you how to fix the problem | That's meaning, not markup.
== why
Run the automated check first, since it's cheap. Then use the page with a keyboard, at 200% zoom and with a screen reader (VoiceOver on Apple devices, NVDA on Windows).
@end

## Six faults at once

@web html Audit the newsletter page
This page passed a glance from its author. It has six faults that stop or slow real people. Find them by reading the code, by using only Tab and Enter, and by picturing it on a 320px screen. The goals below name the results, and the finding is yours.
== file index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seed swap news</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Seed swap news</h1>
  <img src="seeds.svg">
  <p>One email a month about what to sow and who has spares.</p>
  <form action="#done">
    <input type="email" name="email" placeholder="Your email" required>
    <div class="send">Sign me up</div>
  </form>
  <p><a href="#past" tabindex="1">Past letters</a></p>
</main>
</html>
== file style.css
body { font: 1rem/1.5 system-ui; margin: 0; padding: 1rem; color: #1f2933; }
main { width: 560px; }
img { max-width: 100%; }
input, .send { font: inherit; padding: 0.6rem 1rem; border: 1px solid #52606d; border-radius: 0.5rem; }
.send { display: inline-block; cursor: pointer; }
input:focus { outline: none; }
== lock seeds.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" width="320" height="120"><rect width="320" height="120" fill="#e6ecd9"/><ellipse cx="90" cy="60" rx="24" ry="36" fill="#7a5c2e"/><ellipse cx="170" cy="60" rx="18" ry="28" fill="#4d6b2f"/><ellipse cx="240" cy="60" rx="14" ry="20" fill="#a0522d"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seed swap news</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Seed swap news</h1>
  <img src="seeds.svg" alt="">
  <p>One email a month about what to sow and who has spares.</p>
  <form action="#done">
    <label for="email">Your email</label>
    <input id="email" type="email" name="email" autocomplete="email" required>
    <button class="send">Sign me up</button>
  </form>
  <p><a href="#past">Past letters</a></p>
</main>
</html>
== solve style.css
body { font: 1rem/1.5 system-ui; margin: 0; padding: 1rem; color: #1f2933; }
main { max-width: 560px; }
img { max-width: 100%; }
input, .send { font: inherit; padding: 0.6rem 1rem; border: 1px solid #52606d; border-radius: 0.5rem; max-width: 100%; box-sizing: border-box; }
.send { display: inline-block; cursor: pointer; background: white; }
:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
== wrong index.html | the div got a role and a tabindex, so it takes focus and still sends nothing
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seed swap news</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Seed swap news</h1>
  <img src="seeds.svg" alt="">
  <p>One email a month about what to sow and who has spares.</p>
  <form action="#done">
    <label for="email">Your email</label>
    <input id="email" type="email" name="email" autocomplete="email" required>
    <div class="send" role="button" tabindex="0">Sign me up</div>
  </form>
  <p><a href="#past">Past letters</a></p>
</main>
</html>
== wrong index.html | the field still has only a placeholder, which is gone once you type
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seed swap news</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Seed swap news</h1>
  <img src="seeds.svg" alt="">
  <p>One email a month about what to sow and who has spares.</p>
  <form action="#done">
    <input type="email" name="email" placeholder="Your email" required>
    <button class="send">Sign me up</button>
  </form>
  <p><a href="#past">Past letters</a></p>
</main>
</html>
== wrong index.html | the link still jumps the queue
<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seed swap news</title>
<link rel="stylesheet" href="style.css">
<main>
  <h1>Seed swap news</h1>
  <img src="seeds.svg" alt="">
  <p>One email a month about what to sow and who has spares.</p>
  <form action="#done">
    <label for="email">Your email</label>
    <input id="email" type="email" name="email" autocomplete="email" required>
    <button class="send">Sign me up</button>
  </form>
  <p><a href="#past" tabindex="1">Past letters</a></p>
</main>
</html>
== tests
const send = () => screen.getByRole('button', { name: /sign me up/i });
const field = () => screen.getByRole('textbox');
test('the picture is described or marked as decoration', () => {
  expect($('img').hasAttribute('alt')).toBe(true);
});
test('the email field has a label that stays on screen', () => {
  expect(field().labels.length, 'No label element belongs to the field').toBeGreaterThan(0);
  expect(field().labels[0]).toBeVisible();
});
test('Tab goes field, then sign-up button, then the link', async () => {
  await user.tab();
  expect(field()).toHaveFocus();
  await user.tab();
  expect(send()).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('link', { name: 'Past letters' })).toHaveFocus();
});
test('the keyboard can send the form', async () => {
  await user.type(field(), 'kit@example.com');
  send().focus();
  await user.keyboard('{Enter}');
  expect(submits.length).toBeGreaterThanOrEqual(1);
});
test('you can see the field has focus', async () => {
  await user.tab();
  field().focus();
  const style = css(field(), 'outlineStyle');
  const ring = style === 'auto' || (style !== 'none' && parseFloat(css(field(), 'outlineWidth')) >= 2);
  expect(ring || css(field(), 'boxShadow') !== 'none', 'Nothing shows the field has focus').toBe(true);
});
test('nothing scrolls sideways at 320px', async () => {
  await viewport(320);
  await waitFor(() => expect(window.innerWidth).toBe(320));
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
== hint
Work through one tool at a time: read every element, then Tab, then think about the narrowest screen.
== hint
Look at the `img`, the `input`, the `.send` box and the link's attributes, then at two lines of CSS: a fixed `width` and a removed outline.
== hint
Use a `label`, a `button`, `alt=""`, no positive `tabindex`, `max-width` on `main` and a `:focus-visible` outline.
== why
Each fault has a different victim: no `alt` makes speech read a file name, a placeholder vanishes mid-typing, the `div` can't be pressed, the positive `tabindex` scrambles the order, the hidden outline loses keyboard users and the fixed width loses people who zoom. The seeds drawing adds nothing the text doesn't, so an empty `alt` is right.
@end

@ask
? Do I need to support screen readers if my users don't use them?
You usually can't know who does. The same work helps keyboard users, voice control and people with a broken arm, and many places require it by law.
? Is it enough to add an accessibility widget to the site?
No. A script laid over the page can't know what a nameless button was meant to do. Fix the page itself.
? What's the first thing to check on a site I inherit?
Tab through it. In a minute you'll find unreachable controls, invisible focus and menus you can't leave.
@end

@card What's the first rule of ARIA? :: Use a native HTML element when one does the job. ARIA changes what's announced, not how it behaves.
@card Which wins as the name: <code>aria-label</code> or the text inside a button? :: <code>aria-label</code>. Only <code>aria-labelledby</code> beats it.
@card Minimum contrast for normal text at WCAG AA? :: 4.5 to 1. For large text, 3 to 1.
@card Why must a live region be in the page before its message? :: Screen readers announce changes inside a region they're already watching.
