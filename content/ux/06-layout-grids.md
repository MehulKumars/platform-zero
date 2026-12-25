---
title: Grids and responsive layout
goal: Lay a page out on a grid that still works at 320 and 1280 pixels.
min: 30
needs: ux/space
---
You've spaced and aligned single blocks. A whole page needs one shared set of edges, and it needs to survive screens you've never seen. Start by looking at the edges.

@demo html The columns behind a page
Tick **Show the grid**. Then drag the gutter and margin sliders and watch what moves.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p><label><input type="checkbox" id="show"> Show the grid</label>
    <label>Gutter <input type="range" id="gutter" min="0" max="32" value="12"></label>
    <label>Margin <input type="range" id="margin" min="0" max="48" value="16"></label></p>
  <div class="frame">
    <div class="columns" aria-hidden="true"></div>
    <div class="page">
      <header>Field Notes</header>
      <aside>Sections: walks, birds, weather</aside>
      <article>Saw two herons by the lower bridge this morning. The water is high.</article>
      <footer>Posted by the walking group</footer>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.frame { position: relative; --gutter: 12px; --margin: 16px; }
.page, .columns { display: grid; grid-template-columns: repeat(12, 1fr); column-gap: var(--gutter); padding: 0 var(--margin); }
.page { position: relative; row-gap: 12px; }
header, footer { grid-column: span 12; background: #e4e9f0; padding: 8px 0; }
aside { grid-column: span 4; background: #dceadf; padding: 8px 0; }
article { grid-column: span 8; background: #f4ead2; padding: 8px 0; }
.columns { position: absolute; inset: 0; visibility: hidden; }
.columns i { background: rgb(211 47 47 / 0.18); }
body:has(#show:checked) .columns { visibility: visible; z-index: 1; pointer-events: none; }
== file app.js
document.querySelector('.columns').innerHTML = '<i></i>'.repeat(12);
for (const name of ['gutter', 'margin']) {
  document.querySelector(`#${name}`).addEventListener('input', (event) => {
    document.querySelector('.frame').style.setProperty(`--${name}`, `${event.target.value}px`);
  });
}
== tests
test('there are twelve equal columns, shown on request', async () => {
  expect($$('.columns i')).toHaveLength(12);
  expect(css('.columns', 'visibility')).toBe('hidden');
  await user.click(screen.getByLabelText('Show the grid'));
  expect(css('.columns', 'visibility')).toBe('visible');
});
test('the sidebar covers four columns and the article eight', () => {
  const cols = $$('.columns i');
  expect(rect('aside').left).toBeCloseTo(rect(cols[0]).left, 0);
  expect(rect('aside').right).toBeCloseTo(rect(cols[3]).right, 0);
  expect(rect('article').left).toBeCloseTo(rect(cols[4]).left, 0);
});
== why
Every block starts and ends on a column edge. The sidebar is 4 columns, the article 8, and changing the gutter or margin moves them together.
@end

A **grid** divides the width into **columns**, separated by **gutters** (the gaps), with **margins** at the outside. Content **spans** whole columns. Twelve is a common count because it divides by 2, 3, 4 and 6, so halves, thirds and quarters all fit. Print designers had used column grids for a long time before the web, to make many pages agree with each other.

@rule How a layout behaves on unknown widths
1. Flex is for **one** direction (a row or a column). Grid is for **two** (rows and columns together).
2. `repeat(auto-fit, minmax(14rem, 1fr))` means "as many columns as fit, each at least 14rem, sharing the rest". Write `minmax(min(100%, 14rem), 1fr)` so a column can't be wider than its container.
3. Text gets a **maximum** width (`max-width: 65ch`). A sidebar gets a fixed or limited width.
4. Put a **breakpoint**, the width where the layout changes, where your content starts to look wrong, whatever device that is.
5. Design the narrow layout first. It forces you to say what matters most.
6. At 320 CSS pixels wide, no sideways scrolling (**WCAG 1.4.10**, Reflow). Tables, maps and other content that needs two dimensions are exceptions.
@end

**WCAG** is the Web Content Accessibility Guidelines, the standard most accessibility laws point to. 320 is what you get when someone zooms a 1280-pixel window to 400%, so this rule helps people with weak sight on a desktop as much as people with small phones.

## A pixel that isn't a dot

A **CSS pixel** is the unit you write. A screen's **device pixels** are its physical dots, and a sharp phone uses two or three of them per CSS pixel. So a phone 1170 dots wide may be 390 CSS pixels wide.

Phones also need to be told to use that width, with this line in the `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Without it, many mobile browsers lay the page out on a wider pretend screen, often 980 pixels, and shrink it, so your narrow layout never applies.

## One row of cards, three widths

@walk css How auto-fit counts columns
== code
body { padding: 24px; }
.cards { display: grid; gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
== step 3
| row Three cards: minimum 14rem = 224px | gap 16px
The question at every width is how many 224px columns, plus gaps, fit in the space left after the padding.
== step 3
| row At 1200: room 1152 | 4 fit, 3 cards so 3 columns | each about 373px
1152 holds 4 tracks. With 3 cards, `auto-fit` collapses the empty one and the three share the width.
== step 3
| row At 700: room 652 | 2 columns | each 318px
| ask: What happens at 700px, where the room is 652? :: two columns, with the third card on a new line | three narrow columns | one column
Three would need 3 × 224 + 2 × 16 = 704, more than 652. Two need 464, so two fit and each is (652 − 16) / 2 = 318px.
== step 3
| row At 360: room 312 | 1 column | 312px wide
Two would need 464. One fits, and it takes the full width. No `@media` rule was written.
@end

@web html Finish the line
The garden centre's cards stack in one column at every width. Finish the empty `grid-template-columns` line so that there are as many columns as fit, each at least `14rem`, sharing the spare room equally. It's the line from the rule above.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: ; }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 12px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== lock index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <main class="cards">
    <article><h2>Lavender</h2><p>Full sun, dry soil.</p></article>
    <article><h2>Fern</h2><p>Shade, damp soil.</p></article>
    <article><h2>Sage</h2><p>Sun, well drained.</p></article>
    <article><h2>Hosta</h2><p>Part shade.</p></article>
    <article><h2>Thyme</h2><p>Hot and dry.</p></article>
    <article><h2>Iris</h2><p>Sun, moist in spring.</p></article>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 12px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== wrong style.css | fixing the number of columns, so narrow screens get four slivers
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(4, 1fr); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 12px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== wrong style.css | giving the columns a fixed width, so the spare room stays empty
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, 14rem); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 12px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== tests
const across = () => {
  const cards = $$('article');
  return cards.filter((c) => Math.abs(rect(c).top - rect(cards[0]).top) < 2).length;
};
test('four across on a wide screen', async () => {
  await viewport(1200);
  expect(across()).toBe(4);
});
test('two across at 700px, filling the width', async () => {
  await viewport(700);
  expect(across()).toBe(2);
  expect(rect($$('article')[1]).right).toBeCloseTo(rect('.cards').right, 0);
});
test('one across on a small phone', async () => {
  await viewport(320);
  expect(across()).toBe(1);
});
== hint
The shape is `repeat(auto-fit, minmax(SMALLEST, LARGEST))`.
== hint
`repeat(auto-fit, minmax(14rem, 1fr))`. The `1fr` means an equal share of what's left.
== why
You described what a column needs, and the browser works out the count at every width.
@end

@spot css On a 320px phone this sign-up page scrolls sideways. The body has 24px padding on each side. Which line is to blame?
== code
.wrap { max-width: 70rem; margin: 0 auto; }  ~~ A maximum never forces a page to be wide.
img { max-width: 100%; }  ~~ This stops pictures from being wider than their box.
p { max-width: 65ch; }  ~~ Again a maximum, so a narrow screen gets shorter lines.
.plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); } /*!!*/
.plan { padding: 16px; }  ~~ Padding sits inside the column, so it doesn't widen it.
== why
20rem is 320px, and only 272px are left after the padding (320 minus 24 and 24). The minimum can't shrink, so the column sticks out by 48px. `minmax(min(100%, 20rem), 1fr)` uses whichever is smaller, so it gives way.
@end

@web html Cards that survive a small phone
This class timetable scrolls sideways at 320px, and text spills out of its boxes. Fix `style.css` so there is no sideways scrolling, no text spills out of a card, and wide screens still get at least two columns. Look for a fixed `height` and a minimum that's too big.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 16px; height: 72px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== lock index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <main class="cards">
    <article><h2>Beginners' pottery</h2><p>Tuesdays at 18:30 for eight weeks. Clay, glazes and two firings are included in the price.</p></article>
    <article><h2>Life drawing</h2><p>Thursdays at 19:00. Bring your own paper, or buy a pad at the desk. Easels are provided.</p></article>
    <article><h2>Bike repair</h2><p>Saturdays at 10:00. Learn to fix punctures and adjust brakes on your own bicycle.</p></article>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 16px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== wrong style.css | hiding what sticks out, so the words are cut off
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; overflow: hidden; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 16px; height: 72px; overflow: hidden; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== wrong style.css | fixing the width but keeping the fixed height
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); }
article { border: 1px solid #d9dce2; border-radius: 10px; padding: 16px; height: 72px; }
h2, p { margin: 0; }
h2 { font-size: 18px; }
== tests
const fits = () => {
  for (const card of $$('article')) {
    expect(card.scrollHeight, 'Text spills out of a card').toBeLessThanOrEqual(card.clientHeight + 1);
    expect(rect(card).right, 'A card sticks out of the screen').toBeLessThanOrEqual(window.innerWidth + 1);
  }
};
test('at 320px everything fits the screen', async () => {
  await viewport(320);
  fits();
});
test('nothing spills out of its card at 800px', async () => {
  await viewport(800);
  fits();
});
test('two or more columns on a wide screen', async () => {
  await viewport(1000);
  const [a, b] = $$('article');
  expect(rect(b).top).toBeCloseTo(rect(a).top, 0);
});
== hint
A box with `height: 72px` can't grow when its text wraps onto more lines. Delete the height.
== hint
Change the minimum to `min(100%, 20rem)`.
== why
Text decides how tall a box is, and narrow screens make text taller. Leave height alone, and let minimum widths give way.
@end

## A sidebar that wraps by itself

Flex can do a two-part layout without a single breakpoint. Give each part a **flex-basis**, the width it would like, and let the row wrap.

@walk css A main area and a sidebar
== code
.layout { display: flex; flex-wrap: wrap; gap: 24px; }
.results { flex: 999 1 30rem; }
.tips { flex: 1 1 14rem; }
== step 3
| row Wishes: results 30rem = 480px | tips 14rem = 224px | gap 24px
The three numbers in `flex` are how much to grow, whether it may shrink, and the wished-for width.
== step 1
| row Room 952: 480 + 24 + 224 = 728 fits | 224 spare
The two sit side by side. The spare 224px is shared 999 to 1, so nearly all of it goes to the results.
== step 1
| row Room 452: 728 doesn't fit | tips wraps below
| ask: The room is now 452px. What happens to the tips? :: they move below, and each part takes the full width | they shrink into a thin column | they overflow to the right
They don't fit on one line, so the tips wrap. Each line has one item, which grows to fill it.
@end

@web html Results with a sidebar
On wide screens the walking tips should sit to the **right** of the route list, no wider than 340px. On narrow screens they go **below** it. Use `display: flex`, `flex-wrap`, `gap` and `flex` on the two parts, or a `@media` rule if you prefer.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
h1, h2 { margin: 0 0 8px; }
.layout { }
.results { }
.tips { }
== lock index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Walks near you</h1>
    <div class="layout">
      <section class="results"><h2>Routes</h2><p>River path, 5 km. Flat, and muddy after rain.</p><p>Hill loop, 8 km. Steep near the top.</p></section>
      <aside class="tips"><h2>Before you go</h2><p>Check the weather and tell someone your route.</p></aside>
    </div>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
h1, h2 { margin: 0 0 8px; }
.layout { display: flex; flex-wrap: wrap; gap: 24px; }
.results { flex: 999 1 30rem; }
.tips { flex: 1 1 14rem; }
== wrong style.css | putting them side by side without letting the row wrap
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
h1, h2 { margin: 0 0 8px; }
.layout { display: flex; gap: 24px; }
.results { flex: 1; }
.tips { width: 14rem; }
== tests
test('on a wide screen the tips sit beside the routes', async () => {
  await viewport(1000);
  expect(rect('.tips').left).toBeGreaterThan(rect('.results').right);
  expect(rect('.tips').top).toBeCloseTo(rect('.results').top, 0);
});
test('the tips stay narrower than the routes, 340px at most', async () => {
  await viewport(1000);
  expect(rect('.tips').width).toBeLessThanOrEqual(340);
  expect(rect('.results').width).toBeGreaterThan(rect('.tips').width * 1.5);
});
test('on a narrow screen the tips move below', async () => {
  await viewport(500);
  expect(rect('.tips').top).toBeGreaterThanOrEqual(rect('.results').bottom);
  expect(rect('.tips').right).toBeLessThanOrEqual(window.innerWidth);
});
== hint
Start with `.layout { display: flex; flex-wrap: wrap; gap: 24px; }`.
== hint
`.results { flex: 999 1 30rem; }` and `.tips { flex: 1 1 14rem; }`.
== why
The row wraps when both wishes no longer fit, which is a breakpoint that comes from your content.
@end

## Where to break, and what order to keep

@quiz A recipe page puts the ingredients beside the method. At 690px the ingredient lines wrap to two or three words each. Where should the breakpoint go?
- At 768px, because that's a tablet | Device sizes change every year, and this page's trouble starts at its own width.
+ Just above the width where the lines start to break badly, found by narrowing the window | Right. The content tells you where the layout stops working.
- At 320px, the smallest width to support | The columns are already unreadable long before that.
- Nowhere, shrink the text until it fits | Small text hurts reading, and at phone width it still wouldn't fit.
@end

The order in the HTML is also the order for reading aloud and for the Tab key. CSS can move boxes visually, but it doesn't move them in that order.

@quiz On phones, a developer uses `flex-direction: column-reverse` so the "Buy" box, written last in the HTML, appears at the top. What's the trouble?
- Nothing, the screen shows the right order | Only the picture changed. Keyboard and screen reader users still meet it last.
+ The screen and the keyboard order now disagree, so Tab jumps around. Change the HTML order instead | Right. Put it in the source where it belongs, and arrange the wide layout from there.
- `column-reverse` doesn't work on phones | It works. That's why the mismatch is easy to miss.
@end

@web html Rescue a desktop-only page
This page was built for a 960px monitor. Change both files so that: a phone uses its own width (the viewport line), nothing scrolls sideways at 320px, nothing is hidden on a phone, the notes sit beside the article on wide screens, and paragraphs stay under 720px wide on very wide screens.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><strong>Orchard Club</strong> <nav><a href="#">Events</a> <a href="#">Join</a> <a href="#">Contact</a></nav></header>
  <div class="layout">
    <main>
      <h1>Autumn pruning day</h1>
      <p>Members meet at the lower orchard to cut back the old apple trees. No experience is needed, and tools are lent at the gate. Wear strong boots, because the grass is long and often wet in the morning.</p>
      <p>Lunch is shared under the barn roof. Bring something to add to the table if you can.</p>
    </main>
    <aside><h2>Notes</h2><p>Sunday at 09:00. Members free, guests £4.</p></aside>
  </div>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; width: 960px; }
header { display: flex; justify-content: space-between; padding: 16px 24px; }
nav { display: flex; gap: 24px; }
.layout { display: flex; gap: 32px; padding: 0 24px; }
main { width: 640px; }
aside { width: 224px; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><strong>Orchard Club</strong> <nav><a href="#">Events</a> <a href="#">Join</a> <a href="#">Contact</a></nav></header>
  <div class="layout">
    <main>
      <h1>Autumn pruning day</h1>
      <p>Members meet at the lower orchard to cut back the old apple trees. No experience is needed, and tools are lent at the gate. Wear strong boots, because the grass is long and often wet in the morning.</p>
      <p>Lunch is shared under the barn roof. Bring something to add to the table if you can.</p>
    </main>
    <aside><h2>Notes</h2><p>Sunday at 09:00. Members free, guests £4.</p></aside>
  </div>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding: 16px 24px; }
nav { display: flex; flex-wrap: wrap; gap: 24px; }
.layout { display: flex; flex-wrap: wrap; gap: 32px; padding: 0 24px; }
main { flex: 999 1 30rem; }
aside { flex: 1 1 14rem; }
p { max-width: 65ch; }
== wrong style.css | hiding the notes on phones instead of moving them
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding: 16px 24px; }
nav { display: flex; flex-wrap: wrap; gap: 24px; }
.layout { display: flex; gap: 32px; padding: 0 24px; }
main { flex: 1; }
aside { width: 224px; }
p { max-width: 65ch; }
@media (max-width: 600px) { aside { display: none; } }
== wrong style.css | letting the text run the full width of a wide monitor
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding: 16px 24px; }
nav { display: flex; flex-wrap: wrap; gap: 24px; }
.layout { display: flex; flex-wrap: wrap; gap: 32px; padding: 0 24px; }
main { flex: 999 1 30rem; }
aside { flex: 1 1 14rem; }
== tests
test('phones are told to use their own width', () => {
  const meta = $('meta[name="viewport"]');
  expect(meta).toBeTruthy();
  expect(meta.content).toContain('width=device-width');
});
test('nothing sticks out sideways at 320px', async () => {
  await viewport(320);
  for (const el of $$('header, nav a, main, aside, h1, p')) expect(rect(el).right, `${el.tagName} sticks out`).toBeLessThanOrEqual(321);
});
test('the notes and every link are still shown on a phone', async () => {
  await viewport(320);
  expect($('aside')).toBeVisible();
  for (const a of $$('nav a')) expect(a).toBeVisible();
});
test('the notes sit beside the article on a wide screen', async () => {
  await viewport(1100);
  expect(rect('aside').left).toBeGreaterThan(rect('main').right - 1);
  expect(rect('aside').top).toBeLessThan(rect('main').top + 40);
});
test('paragraphs stay a readable width at 1600px', async () => {
  await viewport(1600);
  for (const p of $$('p')) expect(rect(p).width).toBeLessThanOrEqual(720);
});
== hint
Remove `width: 960px` and the two fixed widths on `main` and `aside`. Add the viewport `<meta>` in the head.
== hint
Let `header`, `nav` and `.layout` wrap. Give `main` a large `flex` basis, the aside a small one, and `p` a `max-width: 65ch`.
== why
Order in the source puts the article first, so phones show it first and the notes follow. Nothing was removed to make room.
@end

@deep When the parent is narrow but the window is wide
A card that sits in a narrow sidebar can't learn its own width from a `@media` rule, which only looks at the window. **Container queries** (`@container`) let a component respond to the width of the box around it. You don't need them for this lesson, but they're worth knowing once you build reusable components.
@end

@ask
? Should I design for three widths, such as phone, tablet and desktop?
Design a narrow layout, then widen it and change things where they stop looking right. Three fixed pictures leave every width between them untested.
? Is it fine to hide things on phones?
Hide only what nobody needs, such as decoration. If someone needs it on a laptop, they may need it on a phone, so move it lower or fold it behind a clearly labelled control.
? Do I need 12 columns?
No. It's a convenient default in design tools. A small site may need only one or two, and CSS can size them for you.
@end

@card Grid or flex? :: Flex for one direction, grid for rows and columns together.
@card At what width must a page reflow without sideways scrolling? :: 320 CSS pixels, apart from content that needs two dimensions such as tables and maps (WCAG 1.4.10).
@card Where do you put a breakpoint? :: Where your content starts to look wrong, not at device names.
@card Why keep visual order matching source order? :: Keyboard and screen reader order follow the source.
