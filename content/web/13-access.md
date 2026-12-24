---
title: A page everyone can use
goal: Make a page work with a keyboard, a screen reader, weak eyes and unsteady hands.
min: 16
needs: web/forms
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

Never remove the focus outline without putting something visible in its place. Someone using a keyboard has no pointer, so the outline is the only way to know where they are. The same goes for order: Tab follows the order of the HTML, so write the page in the order it should be read, and be wary of CSS that moves things around.

## Names, roles and ARIA

Screen readers announce an element's **role** (button, link, heading) and its **name** (usually its text or label). HTML elements bring both. **ARIA** attributes change what's announced. They don't add any behaviour, as the `role="button"` div showed.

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

WCAG, the Web Content Accessibility Guidelines, is the standard most laws and contracts point to. At level AA, version 2.2 asks for, among other things:

- **Contrast** of at least 4.5:1 for normal text, and 3:1 for large text and for the parts you need to see to use a control, such as a text box's border.
- **Targets** at least 24 by 24 CSS pixels, or with enough space around them. Around 44 is kinder to thumbs.
- A focused element that isn't entirely hidden behind a sticky header or banner.
- Meaning that doesn't rest on colour alone.
- A way to do with plain taps or clicks anything that needs dragging.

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

@ask
? Do I need to support screen readers if my users don't use them?
You usually can't know who does. The same work helps keyboard users, voice control and people with a broken arm, and many places require it by law.
? Is it enough to add an accessibility widget to the site?
No. An overlay can't fix wrong elements or missing names. Fix the page itself.
? What's the first thing to check on a site I inherit?
Tab through it. In a minute you'll find unreachable controls, invisible focus and menus you can't leave.
@end

@card What's the first rule of ARIA? :: Use a native HTML element when one does the job. ARIA changes what's announced, not how it behaves.
@card Minimum contrast for normal text at WCAG AA? :: 4.5 to 1. For large text, 3 to 1.
@card Why not hide screen reader text with `display: none`? :: It hides it from screen readers too. Use a visually hidden class.
@card Minimum target size at WCAG 2.2 AA? :: 24 by 24 CSS pixels, or enough spacing around a smaller target.
