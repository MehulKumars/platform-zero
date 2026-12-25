---
title: CSS that reacts
goal: Style by container and contents, open dialogs without a library and check what browsers support.
min: 30
needs: web/grid, web/responsive, web/cascade
---
The same "class card" appears twice on a pottery studio's page: wide in the main column and narrow in the sidebar. You want the picture beside the words where there's room, and above them where there isn't. A media query can't do it, because the screen is the same width for both cards.

A **container query** asks how wide an ancestor of the element is, instead of how wide the screen is. First you mark that ancestor as a **query container**, then you ask about it.

```css
.slot { container-type: inline-size; }

@container (width >= 24rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
```

`inline-size` means the size along a line of text, which is the width in English.

@rule Which box a container query asks about
1. For each element the query's rules could style, the browser walks **up** from that element's parent. An element never answers its own query.
2. It stops at the first ancestor with a `container-type`. If the query has a name, as in `@container side (width >= 24rem)`, it stops at the first one whose `container-name` is `side`.
3. The size compared is that ancestor's content box.
4. If no ancestor qualifies, the rules inside don't apply.

`container: side / inline-size;` sets the name and the type in one line.
@end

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

@container (width >= 24rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
== wrong style.css | a media query, which gives the narrow sidebar the wide layout too
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
.card { display: grid; gap: 0.75rem; border: 1px solid #c5ced9; border-radius: 0.75rem; padding: 0.75rem; }
.pic { min-height: 5rem; border-radius: 0.5rem; background: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }

@media (width >= 24rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
== wrong style.css | the card is made its own container, so there's nothing above it to ask
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
.card { container-type: inline-size; display: grid; gap: 0.75rem; border: 1px solid #c5ced9; border-radius: 0.75rem; padding: 0.75rem; }
.pic { min-height: 5rem; border-radius: 0.5rem; background: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }

@container (width >= 24rem) {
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
The container has to be an ancestor of `.card`. There's a class on each card's parent already.
== hint
`.slot { container-type: inline-size; }`, then the `@container (width >= 24rem)` rule around `.card`.
== why
The card now fits wherever you put it. Nobody has to know which column it's in.
@end

## A container gives up sizing from its content

Marking a box as a container has a price. From then on its width is worked out **as if it were empty**. A block that stretches across its parent doesn't care. A box that normally shrinks to fit what's inside it does.

@walk css A badge that collapses
The badge is as wide as its words, until it becomes a container.
== code
.badge {
  width: fit-content;
  padding: 0 16px;
  border: 1px solid;
  container-type: inline-size;
}
== step 2
| content width = the words, say 90px
| total width = 124px
`fit-content` means "as wide as what's inside". With 16px of padding and 1px of border on each side, the badge is 90 + 32 + 2 wide. That's the state before line 5.
== step 5
| content width = 0px
| ask: The badge is now a container. How wide is it? :: 34px | 124px | 0px
Its contents no longer count towards its width, so `fit-content` has nothing to fit.
== step 5
| total width = 34px
Padding and border remain: 32 + 2. The words spill out of a thin box.
@end

@why Why a container can't size from its content
Suppose it could. A card is shrink-wrapped to its words, and a query says "when the container is under 200px, make the text large". The text grows, so the card grows past 200px, so the rule switches off, the text shrinks, and the rule switches on again. There's no answer. The designers cut the loop by making the container's width independent of what's in it. Then the browser can size the container first and style the inside second.
@end

So put `container-type` on something whose width comes from outside: a column, a grid cell, a stretched block. When you need a wrapper for that, add one.

@quiz A `.card` has `container-type: inline-size`, and `@container (width >= 30rem) { .card { display: flex; } }`. The card is 40rem wide and nothing above it is a container. What happens?
- It becomes a flex box, since it's wider than 30rem | The card can't answer a question about itself. The search starts at its parent.
+ Nothing changes, because no ancestor is a container | Right. Wrap it in an element and make that the container.
- The query uses the screen's width in its place | A container query never falls back to the screen. With no container the rules don't apply.
@end

## Sizes that follow the container

Inside a container you also get units. `1cqi` is 1% of the query container's inline size, so `5cqi` in a 600px container is 30px. Give it a floor and a ceiling with `clamp`, and include a `rem` part so that the reader's text size still counts.

@web html A headline that fits its column
The poster title should grow with the width of its column, not the screen's. It must never be smaller than 1.25rem or larger than 3rem.
== file style.css
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
h2 { margin: 0; line-height: 1.15; font-size: 1.25rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div class="page">
  <main class="column"><h2>Open studio night</h2></main>
  <aside class="column"><h2>Kiln sale</h2></aside>
</div>
== solve style.css
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
h2 { margin: 0; line-height: 1.15; font-size: clamp(1.25rem, 0.5rem + 6cqi, 3rem); }
.column { container-type: inline-size; }
== wrong style.css | vw follows the screen, so both headlines get the same size
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
h2 { margin: 0; line-height: 1.15; font-size: clamp(1.25rem, 0.5rem + 4vw, 3rem); }
== wrong style.css | cqi with no container, which falls back to the screen's size
body { font: 1rem/1.5 system-ui; margin: 1rem; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; }
h2 { margin: 0; line-height: 1.15; font-size: clamp(1.25rem, 0.5rem + 6cqi, 3rem); }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const px = (el) => parseFloat(css(el, 'fontSize'));
test('the wide column gets the bigger headline', async () => {
  await size(700);
  expect(px('main h2')).toBeGreaterThan(px('aside h2') + 4);
});
test('it grows as the column grows', async () => {
  await size(400);
  const small = px('main h2');
  await size(700);
  expect(px('main h2')).toBeGreaterThan(small + 4);
});
test('it stays between 20px and 48px', async () => {
  await size(320);
  expect(px('aside h2')).toBeGreaterThanOrEqual(20);
  await size(1600);
  expect(px('main h2')).toBeLessThanOrEqual(48);
});
== hint
First make each `.column` a container.
== hint
`font-size: clamp(1.25rem, 0.5rem + 6cqi, 3rem)`. The middle part is what grows.
== why
Without a container, `cqi` quietly measures the screen, which is why the mistake is easy to miss on a page with one column.
@end

## Selecting by what's inside

You used `:has()` in the selectors lesson: `.card:has(img)` is every card with a picture inside. What's in the brackets can be a **state**, which is where it starts to react. `label:has(input:checked)` is the label whose box is ticked. You can't put one `:has()` inside another.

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
Style the label that **has** a ticked input inside it.
== hint
`label:has(input:checked)`, then set `border-color`.
== why
Before `:has()`, this needed a script that added and removed a class.
@end

## Nesting, exactly

You've seen a rule written inside another. The `&` stands for the outer selector.

@rule How a nested selector is read
| You write, inside `.card` | It means |
|---|---|
| `h2 { }` or `& h2 { }` | `.card h2`, a descendant |
| `> p { }` | `.card > p` |
| `&:hover { }` | `.card:hover` |
| `:hover { }` | `.card :hover`, anything hovered **inside** the card |
| `& + & { }` | `.card + .card`, a card right after a card |
| `@media (...) { gap: 0; }` | `.card { gap: 0 }`, when the query matches |

For specificity, `&` weighs as much as `:is()` around the whole outer selector list. In a list, the heaviest one counts, whichever one matched.
@end

@spot css The card should change its own border on hover. Instead, only the things inside it change. Which line?
== code
.card {
  border: 2px solid silver;  ~~ An ordinary declaration for the card.
  h2 { margin: 0; }  ~~ This means `.card h2`, which is intended.
  :hover { border-color: navy; } /*!! */
}
== why
With no `&`, a nested selector means a descendant, so this is `.card :hover`. Write `&:hover`.
@end

@quiz Which colour is the paragraph in `<div class="note"><p class="warn">`? The stylesheet is `#tip, .note { p { color: green; } }` followed by `.note p.warn { color: red; }`.
+ Green | Right. The nested `p` acts as `:is(#tip, .note) p`, which weighs one id and one type, even though this `div` matched as `.note`. That beats two classes and a type.
- Red, because `.note p.warn` is more specific than `.note p` | It would be, if the nested rule were written out as `.note p`. Inside nesting, the list's heaviest selector, `#tip`, sets the weight.
- Red, because it comes later | Order only decides between equal specificity, and these differ.
@end

## Dialogs and popovers come built in

A `<dialog>` opened with `showModal()` sits above the page, keeps you out of the rest of it and closes with Escape. A **popover** is a lighter panel for menus and tips: add `popover` to an element and `popovertarget="its-id"` to a button. A click outside or Escape closes it, with no script at all.

Opening a dialog this way takes a little JavaScript, which a later course teaches. For now you need one shape: find the two elements, then say what a click on one does to the other.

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
Two lines of JavaScript got you focus handling, the Escape key and a shaded backdrop. Building those by hand is where many homemade popups go wrong. Recent browsers can even open it with no script, with `commandfor="confirm"` and `command="show-modal"` on the button.
@end

## Can you use it yet?

**Baseline** is a label for features that work across the main browsers: Chrome, Edge, Firefox and Safari. **Newly available** means all of them have it now. **Widely available** means they've had it for 30 months, so older devices mostly do too.

For anything newer, build something that works without it, then add the extra inside `@supports`. The browser applies the block only if it understands what's in the brackets. `@supports selector(...)` asks the same about a selector.

```css
.tip { margin: auto; }              /* everyone: centred on the screen */

@supports (position-area: bottom) { /* where it exists: under its button */
  .tip { position-area: bottom; inset: auto; margin: 0.25rem; }
}
```

That's **anchor positioning**: placing one box against another, here a popover against the button that opened it. It reached every main browser in January 2026, and `@scope` in March 2026. It limits rules to one part of the page: `@scope (.card) to (.comments)` styles inside each card but stops at its comments. Both are newly available, so both need a page that still works without them.

@sort Where did these stand in December 2026?
== buckets
Widely available
Newly available
Not Baseline yet
== items
1 `:has()` | Widely available since June 2026.
1 Container size queries | Widely available since August 2025.
2 The `popover` attribute | Newly available since January 2025. Keep the content reachable if it isn't supported.
2 Anchor positioning | Newly available since January 2026.
2 `@scope` | Newly available since March 2026.
3 `text-wrap: pretty` | An extra. Without it text wraps as it always did.
3 Styling the open list of a `<select>` | Not in all browsers yet. Treat it as a bonus.
== why
This list goes out of date. MDN shows each feature's Baseline status at the top of its page, so check there before you decide.
@end

## A form that reacts

`:invalid` matches an empty required field from the moment the page loads, which scolds people who haven't typed anything. `:user-invalid` matches an invalid field only after the person has had a go at it: changed it and moved on, or tried to send the form.

@web html Errors at the right moment
Using CSS only: when a field is wrong **after the person has tried**, show the message in its `.field` and give that `.field` a left border of `#a11d2a`. Show the line at the top of the form while any field is in that state. Nothing may show before they try, and a correct field stays unmarked.
== file style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
form { display: grid; gap: 0.75rem; max-width: 20rem; }
input, button { font: inherit; padding: 0.4rem; }
.field { display: grid; gap: 0.25rem; padding-left: 0.5rem; border-left: 4px solid transparent; }
.summary, .error { display: none; margin: 0; color: #a11d2a; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<form>
  <p class="summary">Please check the marked fields.</p>
  <div class="field">
    <label for="name">Name</label>
    <input id="name" required aria-describedby="name-error">
    <p class="error" id="name-error">Tell us your name.</p>
  </div>
  <div class="field">
    <label for="mail">Email</label>
    <input id="mail" type="email" required aria-describedby="mail-error">
    <p class="error" id="mail-error">Enter an address like sam@example.com.</p>
  </div>
  <button>Join the class</button>
</form>
== solve style.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
form { display: grid; gap: 0.75rem; max-width: 20rem; }
input, button { font: inherit; padding: 0.4rem; }
.field { display: grid; gap: 0.25rem; padding-left: 0.5rem; border-left: 4px solid transparent; }
.summary, .error { display: none; margin: 0; color: #a11d2a; }
.field:has(:user-invalid) { border-left-color: #a11d2a; }
.field:has(:user-invalid) .error { display: block; }
form:has(:user-invalid) .summary { display: block; }
== wrong style.css | ":invalid" marks every empty field before the person has done anything
body { font: 1rem/1.5 system-ui; padding: 1rem; }
form { display: grid; gap: 0.75rem; max-width: 20rem; }
input, button { font: inherit; padding: 0.4rem; }
.field { display: grid; gap: 0.25rem; padding-left: 0.5rem; border-left: 4px solid transparent; }
.summary, .error { display: none; margin: 0; color: #a11d2a; }
.field:has(:invalid) { border-left-color: #a11d2a; }
.field:has(:invalid) .error { display: block; }
form:has(:invalid) .summary { display: block; }
== wrong style.css | asking the whole form, so one bad field marks them all
body { font: 1rem/1.5 system-ui; padding: 1rem; }
form { display: grid; gap: 0.75rem; max-width: 20rem; }
input, button { font: inherit; padding: 0.4rem; }
.field { display: grid; gap: 0.25rem; padding-left: 0.5rem; border-left: 4px solid transparent; }
.summary, .error { display: none; margin: 0; color: #a11d2a; }
form:has(:user-invalid) .field { border-left-color: #a11d2a; }
form:has(:user-invalid) .error, form:has(:user-invalid) .summary { display: block; }
== tests
const shown = (s) => css(s, 'display') !== 'none';
const red = (i) => css($$('.field')[i], 'borderLeftColor') === 'rgb(161, 29, 42)';
const send = () => user.click(screen.getByRole('button', { name: 'Join the class' }));
test('nothing is marked before the person tries', () => {
  expect([shown('.summary'), shown('#name-error'), shown('#mail-error'), red(0), red(1)]).toEqual([false, false, false, false, false]);
});
test('sending an empty form marks both fields and shows the top line', async () => {
  await send();
  expect([shown('.summary'), shown('#name-error'), shown('#mail-error'), red(0), red(1)]).toEqual([true, true, true, true, true]);
});
test('only the field that is still wrong stays marked', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ines');
  await user.type(screen.getByLabelText('Email'), 'ines');
  await send();
  expect([shown('#name-error'), shown('#mail-error'), red(0), red(1), shown('.summary')]).toEqual([false, true, false, true, true]);
});
test('a correct form shows nothing', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ines');
  await user.type(screen.getByLabelText('Email'), 'ines@example.com');
  expect([shown('.summary'), red(0), red(1)]).toEqual([false, false, false]);
});
== hint
The summary and the borders are **above** or around the inputs, so the selector has to start higher and look inside.
== hint
`.field:has(:user-invalid)` is one field's box. `form:has(:user-invalid)` is the whole form.
== hint
Three rules: the field's border, the field's `.error` and the form's `.summary`.
== why
Each rule asks at the level it styles: the field asks about itself, and the form asks about any field. A real server still has to check the data again.
@end

@deep Lining up rows across cards with subgrid
You met `subgrid` in the grid lesson. It earns its place in a row of cards, where a long title in one card would push its text lower than its neighbour's. Give each card `grid-row: span 2; display: grid; grid-template-rows: subgrid;` and the cards share the outer grid's rows, so every title row is as tall as the longest title.
@end

@ask
? Do container queries replace media queries?
No. Use media queries for the page's overall layout and for the reader's settings. Use container queries for parts that get placed in different widths.
? Can a container query style the container itself?
No, only what's inside it, for the same reason it can't size from its content.
? Is `:has()` slow?
For selectors like these you won't notice. Avoid very broad ones such as `body:has(*:hover)` on a huge page.
@end

@card What must you set before <code>@container</code> works? :: <code>container-type</code> on an ancestor of the element you're styling. An element can't query itself.
@card Why can't a query container be sized by its content? :: The content's style depends on the size, so sizing from the content could loop with no answer.
@card Inside <code>.card</code>, what does <code>:hover { }</code> select? :: Hovered elements inside the card. The card itself is <code>&amp;:hover</code>.
@card Newly against widely available in Baseline? :: Newly: all main browsers have it now. Widely: they've had it for 30 months.
