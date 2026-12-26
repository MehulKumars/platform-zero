---
title: "Checkpoint: why does it look like that?"
goal: Find the cause of a style bug by a method instead of guessing.
min: 30
needs: web/cascade, web/units, web/box-model, web/flow
checkpoint: yes
---
A rule you wrote does nothing. No error appears anywhere. The temptation is to add `!important`, change three things and reload until it looks right.

CSS is silent on purpose. A browser **skips** whatever it doesn't understand and carries on with the rest. That lets a new feature be used today without breaking older browsers, and it also means a typo is skipped without a word.

So you have to ask the browser. Desktop browsers have **developer tools**: right-click something and choose Inspect. (Safari asks you to turn them on in its settings first.) You get the element, a list of the rules that match it, the **computed** values, and a diagram of its box with each size on it.

## Ask these in order

Each question rules out a whole family of causes. Stop at the first "no".

@rule Six questions for a style bug
1. **Is the style sheet loaded?** The network panel shows each file the page asked for and whether it arrived.
2. **Does the selector match?** Select the element. If your rule isn't listed, the selector doesn't match it, or something earlier in the file broke the rule.
3. **Is the declaration valid and winning?** An invalid one is marked with a warning. One that lost the cascade is struck through.
4. **What's the computed value?** It may not be what you think you wrote, for example `em` of an unexpected size.
5. **Does the property apply to this kind of box?** `width` does nothing on an inline box. `z-index`, which you'll meet next, does nothing on an ordinary box.
6. **What is it measured against?** Look at the containing block and the box diagram: padding, border, margin, and whose margin it is.
@end

Change **one thing at a time**, and look. If it didn't help, undo it, or you'll end up with several changes and no idea which one matters.

## The mistakes that make no noise

| You wrote | What the browser does |
|---|---|
| `width: 10 px;` | drops the declaration: a number and its unit can't be apart |
| `colr: red;` | drops it: no such property |
| `color: red background: white;` | drops **both**: with no `;`, it's all one broken value for `color` |
| a rule with its `}` missing | reads the following rules as nested **inside** it, so they match something else or nothing |

A page with no `<!doctype html>` line has a different problem. The browser switches to **quirks mode**, which copies the behaviour of very old browsers so that very old pages still look right. For example it accepts `width: 300` with no unit. Put the doctype first and you never have to learn the differences.

@spot css The card should have a grey border and a white background. It has neither. Which line is to blame?
== code
.card {
  padding: 16px;  ~~ Complete, with its semicolon, and it works on the page.
  border: 1px solid #ccd4dd  /*!!*/
  background: white;  ~~ Written correctly. It's swallowed by the line above.
  border-radius: 12px;  ~~ Fine. This declaration still applies.
}
== why
With no semicolon, `border` gets the value `1px solid #ccd4dd background: white`, which is nonsense, so the whole declaration is dropped and both lines are lost with it. The missing white background points at the `background` line, which is written correctly. In the tools you'd find one bad `border` declaration and no `background` at all.
@end

@spot css After an edit, the menu headings kept their top space and most prices are no longer green. Which line is where it goes wrong?
== code
.menu {
  padding: 1rem;  ~~ Fine, and it applies.
.menu h2 {  /*!!*/
  margin-top: 0;  ~~ Correct in itself.
}
.price {
  color: green;  ~~ Correct in itself, but it ends up in the wrong place.
}
== why
The `}` that should close `.menu` is missing before this line. So `.menu h2` and `.price` are read as rules nested inside `.menu`: they now mean `.menu .menu h2` and `.menu .price`. A price outside `.menu` loses its colour. Indenting your CSS consistently makes this visible.
@end

## Find the box that's too wide

A sideways scrollbar means one box sticks out past the page. It's often hard to see which. Give every box a temporary outline, which takes no room and so changes nothing:

```css
* { outline: 1px solid red; }
```

@walk css One sideways scrollbar, traced
The page is a phone 375px wide, and it scrolls sideways.
== code
main { padding: 16px; }
.promo { width: 100%; padding: 24px; }
== step
| row Suspects: header | main | promo | footer
Add the outline rule. One red rectangle reaches past the right edge of the screen: the promo box.
== step 1
| row Suspects: promo
| main content width = 343px
Question 6: what is it measured against? `main` is 375 wide and has 16px of padding on each side, so its content width is 343.
== step 2
| promo = 343 + 48 = 391px
| ask: Why 391 and not 343? :: content-box adds the padding outside the width | the margin is added to the width | 100% means the screen's width
`width: 100%` sets the content to 343. The initial `box-sizing` puts 24px of padding on each side of that.
== step 2
| promo = 343px
Remove `width: 100%`. A block's `auto` width already fills the space, padding included. Delete the outline rule when you're done.
@end

@web html One box pushes the page sideways
On a 375px phone this page scrolls sideways. Find the box that sticks out and make it fit. Its yellow background and padding should stay.
== file style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
header { background: #1d2733; color: white; padding: 12px 16px; }
main { padding: 16px; }
.card { border: 1px solid #ccd4dd; padding: 16px; margin-bottom: 16px; }
.notice { width: 100vw; background: #ffe29a; padding: 8px 12px; box-sizing: border-box; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pottery classes</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header>Kiln Room</header>
    <main>
      <div class="card">Wheel throwing, Mondays.</div>
      <div class="notice">The kiln is closed on 3 May.</div>
      <div class="card">Glazing, Thursdays.</div>
    </main>
  </body>
</html>
== solve style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
header { background: #1d2733; color: white; padding: 12px 16px; }
main { padding: 16px; }
.card { border: 1px solid #ccd4dd; padding: 16px; margin-bottom: 16px; }
.notice { background: #ffe29a; padding: 8px 12px; margin-bottom: 16px; }
== wrong style.css | hiding the overflow, which leaves the notice too wide
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; overflow-x: hidden; }
header { background: #1d2733; color: white; padding: 12px 16px; }
main { padding: 16px; }
.card { border: 1px solid #ccd4dd; padding: 16px; margin-bottom: 16px; }
.notice { width: 100vw; background: #ffe29a; padding: 8px 12px; box-sizing: border-box; }
== wrong style.css | swapping 100vw for 100% and dropping border-box, so the padding still sticks out
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
header { background: #1d2733; color: white; padding: 12px 16px; }
main { padding: 0 8px; }
.card { border: 1px solid #ccd4dd; padding: 16px; margin-bottom: 16px; }
.notice { width: 100%; background: #ffe29a; padding: 8px 12px; }
== tests
test('nothing sticks out on a 375px phone', async () => {
  await viewport(375);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(375));
  expect(rect('.notice').right).toBeLessThanOrEqual(rect('.card').right);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
});
test('the notice keeps its colour and padding', () => {
  expect(css('.notice', 'backgroundColor')).toBe('rgb(255, 226, 154)');
  expect(css('.notice', 'paddingLeft')).toBe('12px');
});
== hint
Add `* { outline: 1px solid red; }` and look for the rectangle that reaches past the edge.
== hint
`100vw` is the width of the whole viewport. How much room is there inside `main`?
== why
The notice started 16px in and was as wide as the whole screen, so it ended 16px past it. A block with `width: auto` takes the room its parent has, with nothing to calculate.
@end

@web html The button ignores its size
The "Reserve" link should be a button exactly 160px wide and at least 44px tall, so a thumb can hit it. The rule for that is there, and nothing happens. Fix it.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.reserve { width: 160px; min-height: 44px; text-align: center; background: #1f5fbf; color: white; border-radius: 8px; line-height: 44px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Boat hire</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <p>Rowing boat, two hours.</p>
    <a class="reserve" href="#book">Reserve</a>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.reserve { display: inline-block; width: 160px; min-height: 44px; text-align: center; background: #1f5fbf; color: white; border-radius: 8px; line-height: 44px; }
== wrong style.css | adding !important to a property that doesn't apply to this box
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.reserve { width: 160px !important; min-height: 44px !important; text-align: center; background: #1f5fbf; color: white; border-radius: 8px; line-height: 44px; }
== wrong style.css | faking the width with padding, so it depends on the word inside
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.reserve { padding: 12px 40px; background: #1f5fbf; color: white; border-radius: 8px; }
== tests
test('the button is 160px wide', () => {
  expect(rect('.reserve').width).toBe(160);
});
test('it is at least 44px tall', () => {
  expect(rect('.reserve').height).toBeGreaterThanOrEqual(44);
});
== hint
The declaration isn't struck through. Question 5: what kind of box is a link?
== hint
You want something that sits in the line and also takes a size.
== why
`width` and `min-height` don't apply to inline boxes. `inline-block` or `block` both make them count.
@end

The next bug is about the cascade. Here's how the tools would lead you to one.

@walk css Why is this text grey?
The paragraph is `<p class="warning">` inside `<div id="content">`.
== code
.warning { color: #b3261e; }
#content p { color: #556070; }
== step 1
| computed color = grey
The text should be red. Question 2: `.warning` is listed for this element, so it matches.
== step 1
Question 3: its `color` is struck through. It's valid, and it lost.
== step 2
| #content p = (1, 0, 1)
| .warning = (0, 1, 0)
Higher in the list sits `#content p`. It has an id, so it outweighs the class.
== step 2
The cure is to weigh less here or more there, on purpose: `:where(#content) p` drops the id's weight to nothing.
@end

@web html The paid badge stays orange
Paid invoices should show a green badge (`#1f6f43`). They're orange. Fix it in the style sheet without `!important`. Unpaid ones stay orange (`#b85c00`).
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.paid { background: #1f6f43; }
#invoices li .badge { background: #b85c00; color: white; padding: 2px 8px; border-radius: 4px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Invoices</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <ul id="invoices">
      <li>March <span class="badge paid">Paid</span></li>
      <li>April <span class="badge">Due</span></li>
    </ul>
  </body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.badge { background: #b85c00; color: white; padding: 2px 8px; border-radius: 4px; }
.paid { background: #1f6f43; }
== wrong style.css | only moving .paid below, which order can't help with
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
#invoices li .badge { background: #b85c00; color: white; padding: 2px 8px; border-radius: 4px; }
.paid { background: #1f6f43; }
== wrong style.css | lightening the selector but leaving it after .paid, so it wins the tie
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.paid { background: #1f6f43; }
.badge { background: #b85c00; color: white; padding: 2px 8px; border-radius: 4px; }
== wrong style.css | reaching for !important
body { font: 16px/1.5 system-ui, sans-serif; margin: 1rem; }
.paid { background: #1f6f43 !important; }
#invoices li .badge { background: #b85c00; color: white; padding: 2px 8px; border-radius: 4px; }
== tests
test('the paid badge is green', () => {
  expect(css('.paid', 'backgroundColor')).toBe('rgb(31, 111, 67)');
});
test('the due badge is still orange and padded', () => {
  const due = $$('.badge')[1];
  expect(css(due, 'backgroundColor')).toBe('rgb(184, 92, 0)');
  expect(css(due, 'paddingLeft')).toBe('8px');
});
test('no !important', () => {
  expect(source('style.css')).not.toMatch(/!\s*important/);
});
== hint
Inspect the paid badge. Which declaration beat yours, and at which step of the cascade?
== hint
Once both selectors are single classes, they tie on specificity. What decides then?
== why
Both halves were needed: equal weight, then order. The general rule goes first and the variation after it.
@end

This page has four faults at once. Work through the questions for each symptom, one change at a time.

@web html Repair the booking page
The design: the `.panel` fits a 360px phone. The heading sits inside the dark panel, 24px below its top edge, and the panel touches the top of the page. The button is amber (`#ffb000`). The gap between the two fields is 12px.
== file style.css
*, *::before, *::after { box-sizing: content-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
.panel { width: 100%; max-width: 420px; padding: 0 20px 20px; background: #1d2733; color: white; }
h1 { margin: 24px 0 16px; font-size: 1.5rem; }
label { display: block; margin-bottom: 12 px; }
input { font: inherit; width: 100%; padding: 8px; }
.panel button { background: #8a94a0; border: 0; padding: 10px 16px; font: inherit; }
.go { background: #ffb000; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kayak hire</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <form class="panel">
      <h1>Hire a kayak</h1>
      <label>Name <input name="name"></label>
      <label>Day <input name="day" type="date"></label>
      <button class="go">Reserve</button>
    </form>
  </body>
</html>
== solve style.css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
.panel { width: 100%; max-width: 420px; padding: 0 20px 20px; background: #1d2733; color: white; display: flow-root; }
h1 { margin: 24px 0 16px; font-size: 1.5rem; }
label { display: block; margin-bottom: 12px; }
input { font: inherit; width: 100%; padding: 8px; }
button { background: #8a94a0; border: 0; padding: 10px 16px; font: inherit; }
.go { background: #ffb000; }
== wrong style.css | hiding the sideways scroll instead of fixing the sizes
*, *::before, *::after { box-sizing: content-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; overflow: hidden; }
.panel { width: 100%; max-width: 420px; padding: 0 20px 20px; background: #1d2733; color: white; display: flow-root; }
h1 { margin: 24px 0 16px; font-size: 1.5rem; }
label { display: block; margin-bottom: 12px; }
input { font: inherit; width: 100%; padding: 8px; }
button { background: #8a94a0; border: 0; padding: 10px 16px; font: inherit; }
.go { background: #ffb000; }
== wrong style.css | three faults fixed, the heading's margin still escaping
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
.panel { width: 100%; max-width: 420px; padding: 0 20px 20px; background: #1d2733; color: white; }
h1 { margin: 24px 0 16px; font-size: 1.5rem; }
label { display: block; margin-bottom: 12px; }
input { font: inherit; width: 100%; padding: 8px; }
button { background: #8a94a0; border: 0; padding: 10px 16px; font: inherit; }
.go { background: #ffb000; }
== tests
test('the panel and fields fit a 360px phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('.panel').right).toBeLessThanOrEqual(360);
  for (const input of $$('input')) expect(rect(input).right).toBeLessThanOrEqual(340);
});
test('the panel touches the top, and the heading is 24px inside it', () => {
  expect(rect('.panel').top).toBe(0);
  expect(rect('h1').top - rect('.panel').top).toBe(24);
});
test('the button is amber', () => {
  expect(css('.go', 'backgroundColor')).toBe('rgb(255, 176, 0)');
});
test('the fields are 12px apart', () => {
  const [a, b] = $$('label').map((l) => rect(l));
  expect(b.top - a.bottom).toBeCloseTo(12, 0);
});
== hint
One symptom each: too wide, a strip above the panel, a grey button, no space between fields.
== hint
Look at the first line, the button's two selectors, and the spaces inside values. For the strip, ask whose margin it is.
== hint
`border-box`, `display: flow-root` on the panel (or padding at its top), a lighter button selector, and `12px`.
== why
Four causes, four different questions: box sizing, a margin collapsing through the parent, specificity and a typo. Guessing at all four at once rarely works, so take them one at a time.
@end

@open Write up how you found the faults in the booking page. For one of them, say what you saw, what you checked, and how you knew it was the cause.
== model
The button was grey although `.go` asks for amber. I inspected it: `.go` was listed, so the selector matched, but its `background` was struck through. Above it was `.panel button`, which weighs (0, 1, 1) against (0, 1, 0). That told me the cause was specificity, not a typo or a missing file. I changed the general rule to `button`, which weighs (0, 0, 1), and only that, then checked that the button turned amber and kept its padding.
== rubric
- Starts from a symptom you can see on the page
- Names what was checked in the tools and what it showed
- Says which cause was ruled out, or why the found one explains the symptom
- Changes one thing and confirms the result
== why
Writing the path down shows whether you found the cause or stumbled on a change that hides it. It's also what a useful bug report to a teammate looks like.
@end

@ask
? Can I try changes without editing my files?
Yes. In the developer tools you can edit values and untick declarations, and the page updates. Reloading throws the changes away, so copy what worked into your file.
? My change doesn't show at all. What now?
Question 1. Check that you saved, that the page links to the file you're editing, and that the network panel shows it loading. A misspelled file name in `href` styles nothing.
? Is there a tool that finds typos for me?
Yes. A CSS validator or a linter in your editor underlines unknown properties and broken values before you reload.
@end

@card First three questions when a CSS rule does nothing? :: Is the file loaded, does the selector match, is the declaration valid and winning?
@card What happens when a declaration is missing its semicolon? :: It runs into the next one, and both are usually dropped.
@card How do you find the box causing a sideways scrollbar? :: Put a temporary outline on every element. Outlines take no room.
