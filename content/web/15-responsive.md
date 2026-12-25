---
title: Every screen size
goal: Build a page that fits a phone first and uses the extra room on wider screens.
min: 14
needs: web/grid
---
Spoke & Chain rents bikes by the lake. Most people look up its prices on a phone, standing outside the shop. The page was built on a wide laptop screen.

@demo html A page with one size in mind
Find the line that sets `width: 900px`. Change it to `max-width: 900px` and watch the preview.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <h1>Spoke &amp; Chain</h1>
  <p>City bikes €12 a day. Cargo bikes €25 a day. Helmets and locks are included with every rental.</p>
</main>
== file style.css
body { margin: 0; font: 1rem/1.5 system-ui; }
main { width: 900px; margin: 0 auto; padding: 1rem; }
== tests
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('a fixed width spills off a phone', async () => {
  await size(390);
  expect(rect('main').width).toBeGreaterThan(390);
});
== why
`width: 900px` means 900 pixels, whatever the screen is. `max-width: 900px` means "as wide as there's room for, and no wider than 900". Most sideways scrolling comes from a fixed width like this one.
@end

A **responsive** page is one page that adapts to the room it has. The room is the **viewport**: the part of the window that shows the page. Two things get you most of the way.

The first is this line in the `<head>`. Without it, a phone pretends to be about 980 pixels wide and shrinks the result, so the text is tiny.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

The second is sizes that depend on something else.

| Unit | Measured against |
|---|---|
| `%` | the parent element |
| `rem` | the reader's text size, usually 16px |
| `ch` | the width of the character "0" in this font |
| `vw` | 1% of the viewport's width |
| `dvh` | 1% of the viewport's height, as the phone's toolbars come and go |

@sort Which unit fits the job?
== buckets
rem
ch
% or fr
dvh
== items
1 Body text that grows when someone raises their browser's text size | `rem` follows that setting. `px` text sizes ignore it.
2 A column of article text, about 65 characters wide | `ch` counts in characters, which is what makes a line readable or tiring.
3 Two columns where one takes twice the room of the other | A share of the space available, so it fits any width.
4 A welcome screen exactly as tall as the visible part of a phone | `dvh` follows the toolbars. The older `vh` can leave the bottom hidden behind them.
1 Space between sections that should grow along with the text | With bigger text, the gaps grow too and the rhythm stays.
== why
Pixels are still fine for hairline borders and shadows. Use relative units for anything that has to follow the reader or the screen.
@end

## Start narrow, then add

Write the phone layout first, as ordinary CSS with no conditions. A single column is what HTML does on its own, so there's little to write. Then add a **media query**: rules that apply only when the condition is true. It can sit on its own around whole rules, or inside one rule, like this.

```css
.bikes {
  display: grid;
  gap: 1rem;

  @media (min-width: 40rem) {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

The width where the layout changes is a **breakpoint**. Pick it by widening the page until it looks stretched or empty, not from a list of device names.

@web html One column, then three
On a phone the three bikes should stack. From 40rem (640px) wide they should sit side by side. Nothing may scroll sideways at any width.
== file style.css
body { margin: 0; font: 1rem/1.5 system-ui; color: #1c2430; }
main { padding: 1rem; }
.bikes { display: flex; gap: 1rem; padding: 0; list-style: none; }
.bikes li { width: 300px; border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 1rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <h1>Bikes to rent</h1>
  <ul class="bikes">
    <li><h2>City</h2><p>Three gears and a basket. €12 a day.</p></li>
    <li><h2>Cargo</h2><p>Room for two children. €25 a day.</p></li>
    <li><h2>Gravel</h2><p>For the lake path. €18 a day.</p></li>
  </ul>
</main>
== solve style.css
body { margin: 0; font: 1rem/1.5 system-ui; color: #1c2430; }
main { padding: 1rem; }
.bikes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.bikes li { border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 1rem; }

@media (min-width: 40rem) {
  .bikes { grid-template-columns: repeat(3, 1fr); }
}
== wrong style.css | three columns at every width, so phones get three slivers
body { margin: 0; font: 1rem/1.5 system-ui; color: #1c2430; }
main { padding: 1rem; }
.bikes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; padding: 0; list-style: none; }
.bikes li { border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 1rem; }
== goal
== tests
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const boxes = () => $$('.bikes li').map((li) => li.getBoundingClientRect());
const fits = () => expect(document.documentElement.scrollWidth, 'Something is wider than the screen').toBeLessThanOrEqual(window.innerWidth);
test('on a phone the bikes stack in one column', async () => {
  await size(390);
  const [a, b, c] = boxes();
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  expect(c.top).toBeGreaterThanOrEqual(b.bottom);
  expect(a.width).toBeGreaterThan(300);
});
test('on a wide screen they sit side by side', async () => {
  await size(900);
  const [a, b, c] = boxes();
  expect(Math.abs(a.top - c.top)).toBeLessThan(2);
  expect(b.left).toBeGreaterThanOrEqual(a.right);
  expect(c.left).toBeGreaterThanOrEqual(b.right);
});
test('nothing scrolls sideways from 320px to 1024px', async () => {
  for (const w of [320, 390, 640, 700, 1024]) { await size(w); fits(); }
});
== hint
Take away the `width: 300px`. A list item in a grid fills its column without being told.
== hint
Make `.bikes` a grid with no columns set. Then, inside `@media (min-width: 40rem)`, set `grid-template-columns`.
== why
The phone layout is the rule with no condition, and wider screens add to it. Grid's `repeat(auto-fit, minmax(14rem, 1fr))` can do this with no media query at all, and it would pass these checks too.
@end

## Sizes that slide

A media query jumps. For type and space you often want a value that grows gradually between two limits. `clamp(smallest, preferred, largest)` does that.

@web html A headline that scales
The headline is fine on a laptop and huge on a phone. Make it about 2rem on a 390px screen, 4rem on a very wide one, and growing gradually in between. It must still follow the reader's text size.
== file style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; }
h1 { font-size: 64px; line-height: 1.1; margin: 0 0 1rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<h1>Ride round the lake</h1>
<p>Open every day from April to October.</p>
== solve style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; }
h1 { font-size: clamp(2rem, 1rem + 4vw, 4rem); line-height: 1.1; margin: 0 0 1rem; }
== wrong style.css | viewport units alone, which ignore the reader's text size and have no limits
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; }
h1 { font-size: 7vw; line-height: 1.1; margin: 0 0 1rem; }
== wrong style.css | limits in px, so a larger text setting changes nothing
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; }
h1 { font-size: clamp(32px, 7vw, 64px); line-height: 1.1; margin: 0 0 1rem; }
== tests
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const fontSize = () => parseFloat(css('h1', 'fontSize'));
test('about 2rem on a phone', async () => {
  await size(390);
  expect(fontSize()).toBeGreaterThanOrEqual(30);
  expect(fontSize()).toBeLessThanOrEqual(40);
});
test('about 4rem on a very wide screen, and no bigger', async () => {
  await size(1600);
  expect(fontSize()).toBeGreaterThanOrEqual(60);
  expect(fontSize()).toBeLessThanOrEqual(68);
});
test('somewhere in between on a tablet', async () => {
  await size(800);
  expect(fontSize()).toBeGreaterThan(36);
  expect(fontSize()).toBeLessThan(60);
});
test('grows when the reader asks for bigger text', async () => {
  await size(390);
  const before = fontSize();
  document.documentElement.style.fontSize = '32px';
  expect(fontSize()).toBeGreaterThanOrEqual(before * 1.5);
});
== hint
`clamp(2rem, something, 4rem)` sets both limits. The middle part is what changes with the screen.
== hint
Mix a fixed part and a viewport part in the middle: `1rem + 4vw`.
== why
At 800px the middle part is 16 + 32 = 48px. Keeping `rem` in every part means a reader who doubles their text size still gets a bigger headline. With `vw` alone, they can't.
@end

@spot html This page works on a phone, but someone with weak eyes can't use it. Which line?
== code
<meta charset="utf-8">  ~~ Says how the file's characters are stored. It belongs here.
<meta name="viewport" content="width=device-width, maximum-scale=1"> <!--!! -->
<link rel="stylesheet" href="style.css">  ~~ Loads the styles. Nothing to do with zoom.
<h1>Spoke &amp; Chain</h1>  ~~ An ordinary heading. It can grow if the page lets it.
== why
`maximum-scale=1` asks the browser not to let people zoom in. Some browsers ignore it for that reason, others obey. Leave it out: `width=device-width, initial-scale=1` is all you need.
@end

## Pictures and checking

Pictures need three things. `max-width: 100%; height: auto` stops them pushing the page wide. `width` and `height` attributes let the browser hold their space before they load. `srcset` with `sizes` offers smaller files to smaller screens.

@quiz A hero photo is 3000px wide. It has `max-width: 100%`. What's still wrong on a phone?
- It spills off the side | `max-width: 100%` keeps it inside its parent.
+ The phone downloads far more picture than it can show | Right. CSS shrinks what's drawn, not what's sent. Offer smaller files with `srcset` and `sizes`.
- It loses its shape | With `height: auto` the proportions are kept.
@end

To check a real page, open your browser's developer tools and turn on the device toolbar. **Drag** the width slowly from 320 to very wide, because layouts often break between the sizes you'd think to try. Then zoom to 200% and try it on a real phone, with your thumb.

@ask
? Which breakpoints should I use?
The ones your content needs. Two or three per page is common. If you find yourself writing one for each phone model, the layout in between needs to be more flexible.
? Is desktop first wrong?
No, but it's usually more work. You build the complex layout and then undo it for narrow screens with `max-width` queries. Starting narrow, each query only adds.
? Why does my `100vw` element cause a sideways scroll?
On systems with a visible scrollbar, `100vw` includes the space under it. Use `width: 100%`, or nothing at all: a block already fills its parent.
@end

@card What does the viewport meta tag do? :: It makes a phone lay the page out at its own width, not shrink a wide pretend one.
@card Why `clamp(2rem, 1rem + 4vw, 4rem)` and not `6vw`? :: It has a smallest and largest size, and the `rem` parts follow the reader's text size.
@card What does "phone first" mean in CSS? :: The narrow layout is written with no condition. `min-width` media queries add to it as there's more room.
