---
title: CSS that reacts
goal: Style by container and contents, open dialogs without a library and check what browsers support.
min: 15
needs: web/grid, web/responsive
---
The same "class card" appears twice on a studio's site: wide in the main column and narrow in the sidebar. A media query can't help, because the screen is the same width for both.

A **container query** asks about the room an element's parent has. You mark the parent as a container, then query it.

```css
.slot { container-type: inline-size; }

.card {
  display: grid;

  @container (min-width: 24rem) {
    grid-template-columns: 8rem 1fr;
  }
}
```

`inline-size` means width, in ordinary left-to-right text.

@web html One card, two places
Make each card lay its picture beside its words when its own slot is at least 24rem wide, and stack them when it's narrower.
== file style.css
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
.card { display: grid; gap: 0.75rem; border: 1px solid #c5ced9; border-radius: 0.75rem; padding: 0.75rem; }
.pic { min-height: 5rem; border-radius: 0.5rem; background: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="page">
  <main class="slot">
    <article class="card"><div class="pic"></div><div><h2>Wheel throwing</h2><p>Tuesdays at six.</p></div></article>
  </main>
  <aside class="slot">
    <article class="card"><div class="pic"></div><div><h2>Glazing</h2><p>Fridays at four.</p></div></article>
  </aside>
</div>
== solve style.css
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
.slot { container-type: inline-size; }
.card { display: grid; gap: 0.75rem; border: 1px solid #c5ced9; border-radius: 0.75rem; padding: 0.75rem; }
.pic { min-height: 5rem; border-radius: 0.5rem; background: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }

@container (min-width: 24rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
== wrong style.css | a media query, which gives the narrow sidebar the wide layout too
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
.card { display: grid; gap: 0.75rem; border: 1px solid #c5ced9; border-radius: 0.75rem; padding: 0.75rem; }
.pic { min-height: 5rem; border-radius: 0.5rem; background: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }

@media (min-width: 24rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
== goal
== tests
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const beside = (card) => card.querySelector('h2').getBoundingClientRect().left >= card.querySelector('.pic').getBoundingClientRect().right;
test('the card in the wide column sits side by side', async () => {
  await size(900);
  expect(beside($('main .card'))).toBe(true);
});
test('the card in the narrow column stacks, on the same screen', async () => {
  await size(900);
  expect(beside($('aside .card'))).toBe(false);
});
test('the wide column stacks too when it gets narrow', async () => {
  await size(390);
  expect(beside($('main .card'))).toBe(false);
});
== hint
`.slot { container-type: inline-size; }` comes first. A container can't ask about itself, so it's the parent you mark.
== hint
Replace the media idea with `@container (min-width: 24rem) { .card { grid-template-columns: 8rem 1fr; } }`.
== why
The card now fits wherever you put it, which is what a reusable component needs.
@end

## Lining up across cards

Each card is its own box, so a long title in one pushes its text lower than its neighbour's. **Subgrid** lets a card borrow rows from the grid around it.

@demo html Titles that line up
Delete the `grid-template-rows: subgrid` line and watch the two descriptions.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font: 1rem/1.5 system-ui; margin: 1rem; }
  .classes { display: grid; grid-template-columns: 1fr 1fr; column-gap: 1rem; }
  article {
    display: grid;
    grid-row: span 2;
    grid-template-rows: subgrid;
    border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 0 0.75rem;
  }
  h2 { font-size: 1.1rem; }
</style>
<div class="classes">
  <article><h2>Throwing bowls and mugs on the wheel</h2><p>Tuesdays.</p></article>
  <article><h2>Glazing</h2><p>Fridays.</p></article>
</div>
== tests
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('the descriptions start at the same height', async () => {
  await size(360);
  const [a, b] = $$('p').map((p) => p.getBoundingClientRect().top);
  expect(Math.abs(a - b)).toBeLessThan(1);
});
== why
Each card spans two rows of the outer grid and uses those rows for its own title and text. The row is as tall as the longest title, in every card.
@end

## Selecting by what's inside

`:has()` selects an element by what it contains or what state something inside it is in. `form:has(input:invalid)` is the form, not the input. `.card:has(img)` is every card with a picture.

@web html Show which option is chosen
Give the chosen delivery option a border of `#1f5fbf`. Only the chosen one. No JavaScript.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
fieldset { border: 0; padding: 0; display: grid; gap: 0.5rem; max-width: 22rem; }
label { display: flex; gap: 0.5rem; padding: 0.75rem; border: 2px solid #c5ced9; border-radius: 0.5rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<fieldset>
  <legend>How should we send your mug?</legend>
  <label><input type="radio" name="send" checked> Collect at the studio</label>
  <label><input type="radio" name="send"> Post it to me</label>
</fieldset>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
fieldset { border: 0; padding: 0; display: grid; gap: 0.5rem; max-width: 22rem; }
label { display: flex; gap: 0.5rem; padding: 0.75rem; border: 2px solid #c5ced9; border-radius: 0.5rem; }
label:has(input:checked) { border-color: #1f5fbf; }
== wrong style.css | ":checked" on the label, which is never checked itself
body { font: 1rem/1.5 system-ui; padding: 1rem; }
fieldset { border: 0; padding: 0; display: grid; gap: 0.5rem; max-width: 22rem; }
label { display: flex; gap: 0.5rem; padding: 0.75rem; border: 2px solid #c5ced9; border-radius: 0.5rem; }
label:checked { border-color: #1f5fbf; }
== tests
const colour = (i) => css($$('label')[i], 'borderTopColor');
const chosen = 'rgb(31, 95, 191)';
test('the first option is marked at the start', () => {
  expect(colour(0)).toBe(chosen);
  expect(colour(1)).not.toBe(chosen);
});
test('the mark follows the choice', async () => {
  await user.click(screen.getByLabelText('Post it to me'));
  expect(colour(1)).toBe(chosen);
  expect(colour(0)).not.toBe(chosen);
});
== hint
Style the label that **has** a checked input inside it.
== hint
`label:has(input:checked)`, then set `border-color`.
== why
Before `:has()`, this needed a script that added and removed classes.
@end

You've already seen **nesting**: a rule written inside another. One detail catches people.

@spot css The card should lift its own border on hover. Instead, only the things inside it change. Which line?
== code
.card {
  border: 2px solid silver;  ~~ An ordinary declaration for the card.
  h2 { margin: 0; }  ~~ A nested element selector means `.card h2`, which is intended.
  :hover { border-color: navy; } /*!! */
}
== why
A nested selector means "a descendant" unless you say otherwise, so this is `.card :hover`. Write `&:hover`, where `&` stands for the outer selector.
@end

## Dialogs and popovers come built in

A `<dialog>` opened with `showModal()` sits above the page, keeps focus inside, closes with Escape and makes the rest unusable. A **popover** is a lighter panel for menus and tips: add `popover` to an element and `popovertarget` to a button. Clicking outside closes it, with no script at all.

Opening a dialog takes a little JavaScript, which the browser line teaches properly. For now you need one shape: find the two elements, then say what a click on one does to the other.

```js
const menu = document.querySelector('#menu');
document.querySelector('#more').addEventListener('click', () => menu.showModal());
```

@web html Cancel with care
The "Cancel booking" button should open the dialog as a modal. "Keep it" closes it. The "?" button should open the help popover without any JavaScript.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { font: 1rem/1.5 system-ui; padding: 1rem; } button { font: inherit; padding: 0.4rem 0.9rem; }</style>
<p>Wheel throwing, Tuesday at six.</p>
<button id="open">Cancel booking</button>
<button aria-label="Help">?</button>

<div id="help">Free cancellation until the day before.</div>

<dialog id="confirm" aria-labelledby="ask">
  <h2 id="ask">Cancel this booking?</h2>
  <form>
    <button>Keep it</button>
    <button value="cancel">Yes, cancel</button>
  </form>
</dialog>
<script src="app.js"></script>
== file app.js
// Open the dialog from the "Cancel booking" button.
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { font: 1rem/1.5 system-ui; padding: 1rem; } button { font: inherit; padding: 0.4rem 0.9rem; }</style>
<p>Wheel throwing, Tuesday at six.</p>
<button id="open">Cancel booking</button>
<button aria-label="Help" popovertarget="help">?</button>

<div id="help" popover>Free cancellation until the day before.</div>

<dialog id="confirm" aria-labelledby="ask">
  <h2 id="ask">Cancel this booking?</h2>
  <form method="dialog">
    <button>Keep it</button>
    <button value="cancel">Yes, cancel</button>
  </form>
</dialog>
<script src="app.js"></script>
== solve app.js
const dialog = document.querySelector('#confirm');
document.querySelector('#open').addEventListener('click', () => dialog.showModal());
== wrong app.js | show() opens it in place, so the page behind stays usable
const dialog = document.querySelector('#confirm');
document.querySelector('#open').addEventListener('click', () => dialog.show());
== tests
test('the dialog opens as a modal', async () => {
  expect($('dialog').open).toBe(false);
  await user.click(screen.getByRole('button', { name: 'Cancel booking' }));
  expect($('dialog').matches(':modal')).toBe(true);
});
test('"Keep it" closes it', async () => {
  await user.click(screen.getByRole('button', { name: 'Cancel booking' }));
  await user.click(screen.getByRole('button', { name: 'Keep it' }));
  expect($('dialog').open).toBe(false);
});
test('the help popover opens from its button', async () => {
  expect($('#help').matches('[popover]')).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Help' }));
  expect($('#help').matches(':popover-open')).toBe(true);
});
== hint
`dialog.showModal()` in the click handler. A form with `method="dialog"` closes its dialog when any of its buttons is pressed.
== hint
The popover needs two attributes: `popover` on the `div` and `popovertarget="help"` on the button.
== why
You wrote two lines of JavaScript and got focus handling, the Escape key and a backdrop. Building that by hand is where many custom modals go wrong. The newest browsers can even open it with no script, using `commandfor="confirm"` and `command="show-modal"` on the button.
@end

## Can you use it?

**Baseline** is a label for features that work across the main browsers (Chrome, Edge, Firefox and Safari). **Newly available** means all of them have it now. **Widely available** means they've had it for 30 months, so older devices mostly do too. For anything newer, add it on top of something that already works, and test with `@supports`:

```css
.title {
  overflow-wrap: anywhere;

  @supports (text-wrap: pretty) {
    text-wrap: pretty;
  }
}
```

@sort Where did these stand in December 2026?
== buckets
Widely available
Newly available
Not Baseline yet
== items
1 `:has()` | Widely available since June 2026.
1 Container size queries | Widely available since August 2025.
1 `<dialog>` | Has been for a while. Use it freely.
2 The `popover` attribute | Newly available since January 2025. Keep the content reachable if it isn't supported.
2 Anchor positioning, which places a popover beside its button | Newly available since 8 December 2026.
3 `text-wrap: pretty` | An extra. Without it text wraps as it always did.
3 Styling the open list of a `<select>` | Not there yet in all browsers. Treat it as a bonus.
== why
This list goes out of date. Check a feature on MDN, which shows its Baseline status at the top of the page, before you decide.
@end

@ask
? Do container queries replace media queries?
No. Use media queries for the page's overall layout and for user settings. Use container queries for parts that can be placed in different widths.
? Can a container query style the container itself?
No, only what's inside it. If it could change its own width, the answer to the query could flip back and forth. That's why you often add a wrapper.
? Is `:has()` slow?
For ordinary selectors like these, you won't notice it. Avoid very broad ones such as `body:has(*:hover)` on a huge page.
@end

@card What must you set before `@container` works? :: `container-type: inline-size` on a parent of the element you're styling.
@card What does `label:has(input:checked)` select? :: The label that contains a checked input, not the input.
@card What's the difference between `show()` and `showModal()` on a dialog? :: `showModal()` puts it above everything, blocks the rest of the page and closes on Escape.
@card Newly against widely available in Baseline? :: Newly: all main browsers have it now. Widely: they've had it for 30 months.
