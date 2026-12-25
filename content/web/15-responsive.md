---
title: Every screen size
goal: Build a page that fits a phone first and uses extra room, pictures included.
min: 30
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
A **responsive** page is one page that adapts to the room it has. The room is the **viewport**, the part of the window that shows the page.

The first thing it needs is this line in the `<head>`. Without it, a phone lays the page out as if it were about 980 pixels wide and then shrinks the result, so the text is tiny.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

The second is sizes that depend on something else, such as `%`, `fr`, `rem` and `vw` from earlier lessons.

## Start narrow, then add

Write the phone layout first, as ordinary CSS with no conditions. A single column is what HTML does on its own, so there's little to write. Then add **media queries**: rules that apply only when a condition is true. One can sit around whole rules, or inside a rule like this.

```css
.bikes {
  display: grid;
  gap: 1rem;

  @media (width >= 40rem) {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

`(width >= 40rem)` is the newer **range** way of writing `(min-width: 40rem)`. Both mean the same, and you can also write `(30rem <= width < 60rem)`. The width where a layout changes is a **breakpoint**. Find it by widening the page until it looks stretched, not from a list of device names.

A query can ask about more than width. `(orientation: landscape)` means the viewport is wider than it's tall. `(hover: hover)` means the main pointer can rest over things without pressing, and `(pointer: coarse)` means it's blunt, like a finger, so buttons should be bigger.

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
@quiz A reader has set their browser's default text size to 20px. At what viewport width does `(width >= 40rem)` become true?
- 640px | That's 40 × 16. The reader changed the default from 16.
+ 800px | Right. 40 × 20. With bigger text, the three columns wait until there's room for them.
- It depends on the `font-size` you set on `html` | Inside a media query, `rem` and `em` use the reader's default. Your own `html` rule doesn't change it.

@end

@why Why breakpoints in rem or em
A breakpoint is about whether the content fits, and content grows with the reader's text. A breakpoint in `px` stays put while the words get bigger, so columns get crowded for exactly the people who asked for larger text.
@end

## Sizes that slide

A media query jumps. For type and space you often want a value that grows gradually between two limits. `clamp(smallest, preferred, largest)` does that. It gives the preferred value, unless that's below the smallest or above the largest.

@predict js The same sum the browser does for clamp(2rem, 1rem + 4vw, 4rem)
function size(width) {
  const preferred = 16 + (4 * width) / 100;
  return Math.max(32, Math.min(preferred, 64));
}
console.log(size(390), size(800), size(1600));
== options
32 48 64
31.6 48 80
32 48 80
== output
32 48 64
== why
`1rem` is 16px here, and `4vw` is 4 hundredths of the width. The result is held between 32 and 64.
== step 2
| expr: 16 + (4 * 390) / 100
At 390px the preferred value is 31.6.
== step 3
| expr: Math.max(32, Math.min(31.6, 64))
31.6 is below the smallest, so the answer is 32.
== step 2
| expr: 16 + (4 * 800) / 100
At 800px it's 48, which is between the limits and used as it is.
== step 3
| expr: Math.max(32, Math.min(80, 64))
At 1600px the preferred value would be 80. The largest wins, so it's 64.
@end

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
## Pictures

`max-width: 100%; height: auto` stops a picture pushing the page wide, and `width` and `height` attributes let the browser hold its space before it arrives. To crop a picture into a set shape, give it `aspect-ratio: 16 / 9` and `object-fit: cover`. The picture then fills the box and the edges are trimmed instead of the picture being squashed.

None of that changes what's **downloaded**. A 1600px photo shown 390px wide still costs the full file. `srcset` lists several files, and `sizes` says how wide the picture will be drawn.

```html
<img src="lake-800.jpg" alt="The lake path"
     srcset="lake-480.jpg 480w, lake-800.jpg 800w, lake-1600.jpg 1600w"
     sizes="(width >= 48rem) 50vw, 100vw">
```

@rule How srcset with widths is read
1. In `srcset`, `480w` states how many pixels wide **the file** is.
2. `sizes` is a list of "condition, then width of the space". The browser takes the first condition that's true. The last entry has no condition and is the default. Without `sizes` it assumes `100vw`.
3. The space is measured in CSS pixels. A screen's **pixel density** says how many real dots make one CSS pixel across. Space × density is the number of dots to fill.
4. The browser chooses a file, usually the smallest that covers that number. It's allowed to use its own judgement, such as keeping a bigger file it already has, or saving data on a slow connection.
@end

@walk text Which file does the phone fetch?
The tag above, on a phone 390px wide with density 3.
== step
| condition = (width >= 48rem) is false, so the space is 100vw
390px is less than 768px, so the first entry doesn't apply.
== step
| space = 390 CSS pixels
`100vw` is the whole width of the phone.
== step
| ask: How many dots wide is that space? :: 1170 | 390 | 130
| needed = 390 × 3 = 1170
Each CSS pixel is 3 real dots across.
== step
| file = lake-1600.jpg
800 is too small to give every dot its own pixel. 1600 is the smallest that covers 1170.
@end

@quiz Same tag, on a laptop 1200px wide with density 1. Which file is the usual choice?
- lake-480.jpg | The space is half of 1200, which is 600. 480 would have to be stretched.
+ lake-800.jpg | Right. The first condition is true, so the space is 50vw, 600px. At density 1 that's 600 dots, and 800 is the smallest file that covers it.
- lake-1600.jpg | That would be right for a 1200px space at density 1, or if `sizes` were missing on a screen with density 2.

@end

@why Why sizes repeats what the CSS already says
The browser starts fetching pictures as soon as it reads the HTML, often before the CSS has arrived. At that moment it doesn't know how wide the picture will be. `sizes` tells it ahead of time. The cost is that you have to keep it in step with your layout.
@end

For a picture of a fixed size, such as a 32px logo, list densities instead: `srcset="logo.png, logo-big.png 2x"`. When a phone needs a **different** picture, such as a tighter crop, use `picture`. There the first true `<source>` is used, and the browser has no say. A `source` can also offer a newer format with `type="image/avif"`.

@web html Offer the lake in three sizes
This picture fills the phone, and from 48rem it takes half the width. Add `srcset` with the files `lake-480.svg`, `lake-800.svg` and `lake-1600.svg`, which are 480, 800 and 1600 pixels wide, and a matching `sizes`. The preview draws each file's width on it, so you can see which one was fetched.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <img src="lake-800.svg" alt="The path round the lake" width="800" height="450">
  <p>The path is flat and takes about an hour by bike.</p>
</main>
<script src="preview.js"></script>
== lock style.css
body { margin: 0; font: 1rem/1.5 system-ui; }
img { display: block; width: 100%; height: auto; }
p { padding: 0 1rem; }
@media (width >= 48rem) { main { display: grid; grid-template-columns: 1fr 1fr; align-items: start; } }
== lock preview.js
// Stands in for the real photo files: draws each one with its width written on it.
const picture = (w) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w * 9 / 16}" viewBox="0 0 160 90">` +
  `<rect width="160" height="90" fill="#6b9ac4"/><text x="80" y="50" text-anchor="middle" font-size="14" fill="white">${w}px file</text></svg>`);
const draw = (text) => text.replace(/lake-(\d+)\.svg/g, (name, w) => picture(w));
for (const img of document.querySelectorAll('img')) {
  img.dataset.srcset = img.getAttribute('srcset') || '';
  if (img.dataset.srcset) img.srcset = draw(img.dataset.srcset);
  img.src = draw(img.getAttribute('src'));
}
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <img src="lake-800.svg" alt="The path round the lake" width="800" height="450"
       srcset="lake-480.svg 480w, lake-800.svg 800w, lake-1600.svg 1600w"
       sizes="(width >= 48rem) 50vw, 100vw">
  <p>The path is flat and takes about an hour by bike.</p>
</main>
<script src="preview.js"></script>
== wrong index.html | no sizes, so the browser assumes the picture is as wide as the screen
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <img src="lake-800.svg" alt="The path round the lake" width="800" height="450"
       srcset="lake-480.svg 480w, lake-800.svg 800w, lake-1600.svg 1600w">
  <p>The path is flat and takes about an hour by bike.</p>
</main>
<script src="preview.js"></script>
== wrong index.html | the default comes first, so the condition after it is never read
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main>
  <img src="lake-800.svg" alt="The path round the lake" width="800" height="450"
       srcset="lake-480.svg 480w, lake-800.svg 800w, lake-1600.svg 1600w"
       sizes="100vw, (width >= 48rem) 50vw">
  <p>The path is flat and takes about an hour by bike.</p>
</main>
<script src="preview.js"></script>
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const parts = (text) => {
  const out = ['']; let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && !depth) out.push(''); else out[out.length - 1] += ch;
  }
  return out.map((p) => p.trim()).filter(Boolean);
};
const promised = () => {
  for (const entry of parts($('img').getAttribute('sizes') || '100vw')) {
    let depth = 0, cut = -1;
    [...entry].forEach((ch, i) => { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ' ' && !depth) cut = i; });
    const condition = cut < 0 ? '' : entry.slice(0, cut);
    if (condition && !matchMedia(condition).matches) continue;
    const probe = document.createElement('div');
    probe.style.width = entry.slice(cut + 1);
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  }
  return 0;
};
test('srcset lists the three files with their widths', () => {
  const list = parts($('img').dataset.srcset).map((p) => p.split(/\s+/).join(' ')).sort();
  expect(list).toEqual(['lake-1600.svg 1600w', 'lake-480.svg 480w', 'lake-800.svg 800w']);
});
test('sizes matches the picture on a phone', async () => {
  await size(390);
  expect(Math.abs(promised() - rect('img').width)).toBeLessThan(40);
});
test('sizes matches the picture on a wide screen', async () => {
  await size(1000);
  expect(Math.abs(promised() - rect('img').width)).toBeLessThan(60);
});
== hint
Each entry in `srcset` is a file name, a space and the file's width with a `w`. Commas go between entries.
== hint
`sizes` has two entries: what's true from 48rem, then the default.
== why
`sizes` didn't change how wide the picture is drawn. The CSS does that. It only tells the browser what to expect, so it can pick a file early.
@end

## Paper

Some pages get printed: recipes, tickets, timetables. `@media print { ... }` holds rules that apply only on paper. Usually you hide what can't be pressed, use black text on white, and set the paper margin with `@page { margin: 2cm; }`.

Two more help. `break-inside: avoid` on a block asks the browser not to cut it across two sheets. And since nobody can press a link on paper, you can print its address after it.

```css
@media print {
  a[href^="http"]::after { content: " (" attr(href) ")"; }
}
```

`attr(href)` reads the link's own `href` and puts it into the generated text. To preview, use your browser's print dialog.

@web html Print the walking route
On screen this page is dark and has a menu. On paper it should have no menu and no button, black text on white, a 2cm margin, no stop split between two sheets, and the address written after the link. The screen version must stay as it is.
== file style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; background: #15202b; color: #e8eef5; }
nav a { color: #9cc7ff; margin-right: 1rem; }
a { color: #9cc7ff; }
.stop { border: 1px solid #567; border-radius: 8px; padding: 0.5rem 1rem; margin: 0 0 1rem; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<nav><a href="/">Home</a><a href="/routes">All routes</a></nav>
<h1>The mill walk</h1>
<button>Save route</button>
<section class="stop"><h2>1. Station</h2><p>Leave by the river exit.</p></section>
<section class="stop"><h2>2. Old mill</h2><p>Opening times are on <a class="out" href="https://example.org/mill">the mill's page</a>.</p></section>
== solve style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; background: #15202b; color: #e8eef5; }
nav a { color: #9cc7ff; margin-right: 1rem; }
a { color: #9cc7ff; }
.stop { border: 1px solid #567; border-radius: 8px; padding: 0.5rem 1rem; margin: 0 0 1rem; }

@page { margin: 2cm; }
@media print {
  body { background: white; color: black; padding: 0; }
  a { color: black; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
  nav, button { display: none; }
  .stop { break-inside: avoid; }
}
== wrong style.css | the print rules have no media query, so the screen loses its menu too
body { margin: 0; padding: 0; font: 1rem/1.5 system-ui; background: white; color: black; }
a { color: black; }
a[href^="http"]::after { content: " (" attr(href) ")"; }
nav, button { display: none; }
.stop { break-inside: avoid; }
@page { margin: 2cm; }
== wrong style.css | only the body turns black, so links stay pale blue on white paper
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; background: #15202b; color: #e8eef5; }
a { color: #9cc7ff; }
.stop { border: 1px solid #567; padding: 0.5rem 1rem; }
@page { margin: 2cm; }
@media print {
  body { background: white; color: black; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
  nav, button { display: none; }
  .stop { break-inside: avoid; }
}
== tests
const printing = () => {
  const turn = (rules) => { for (const rule of rules) {
    if (rule.media && /print/.test(rule.media.mediaText)) rule.media.mediaText = 'all';
    if (rule.cssRules) turn(rule.cssRules);
  } };
  for (const sheet of document.styleSheets) turn(sheet.cssRules);
};
test('the screen still shows the menu on a dark page', () => {
  expect($('nav')).toBeVisible();
  expect($('button')).toBeVisible();
  expect(css('body', 'backgroundColor')).toBe('rgb(21, 32, 43)');
});
test('paper has no menu and no button', () => {
  printing();
  expect($('nav')).not.toBeVisible();
  expect($('button')).not.toBeVisible();
});
test('paper is black on white', () => {
  printing();
  expect(['rgb(255, 255, 255)', 'rgba(0, 0, 0, 0)']).toContain(css('body', 'backgroundColor'));
  for (const s of ['h1', '.stop p', '.out']) expect(css(s, 'color')).toBe('rgb(0, 0, 0)');
});
test('stops stay whole and the link shows its address', () => {
  printing();
  expect(css('.stop', 'breakInside')).toContain('avoid');
  expect(getComputedStyle($('.out'), '::after').content).toMatch(/https:|attr/);
});
test('the paper has a margin', () => {
  const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]).flatMap((r) => [r, ...(r.cssRules || [])]);
  expect(rules.some((r) => r.constructor.name === 'CSSPageRule' && /2cm/.test(r.cssText))).toBe(true);
});
== hint
Put everything that's only for paper inside `@media print { }`. `@page` can sit outside it.
== hint
Links have their own colour, so changing the `body` colour doesn't reach them. Set `a` too.
== why
Browsers usually leave background colours out of a printout to save ink, unless the reader asks for them. That would leave your pale text on white paper, so set both colours yourself.
@end

## One page, three places

This one mixes the unit. To check a page of your own, use the device toolbar in the developer tools, drag slowly from 320px upward, zoom to 200%, and try a real phone.

@web html The pool timetable
The timetable was made for one laptop. Make it work in three places:

1. **Phone:** the five days stack, nothing scrolls sideways from 320px up, and text isn't shrunk.
2. **From 48rem:** the five days sit side by side in equal columns.
3. **Paper:** no menu or button, and no day split between sheets.
== file style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; color: #1c2430; }
nav a { margin-right: 1rem; }
.week { display: flex; gap: 0.75rem; width: 900px; }
.day { width: 170px; border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 0.75rem; }
.day h2 { margin: 0; font-size: 1.1rem; }
== file index.html
<!doctype html>
<link rel="stylesheet" href="style.css">
<nav><a href="/">Home</a><a href="/prices">Prices</a></nav>
<h1>Pool timetable</h1>
<button>Add to calendar</button>
<main class="week">
  <section class="day"><h2>Monday</h2><p>Lanes 07:00 to 09:00</p></section>
  <section class="day"><h2>Tuesday</h2><p>Lessons 16:00 to 18:00</p></section>
  <section class="day"><h2>Wednesday</h2><p>Lanes 12:00 to 14:00</p></section>
  <section class="day"><h2>Thursday</h2><p>Family swim 17:00 to 19:00</p></section>
  <section class="day"><h2>Friday</h2><p>Lanes 07:00 to 09:00</p></section>
</main>
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<nav><a href="/">Home</a><a href="/prices">Prices</a></nav>
<h1>Pool timetable</h1>
<button>Add to calendar</button>
<main class="week">
  <section class="day"><h2>Monday</h2><p>Lanes 07:00 to 09:00</p></section>
  <section class="day"><h2>Tuesday</h2><p>Lessons 16:00 to 18:00</p></section>
  <section class="day"><h2>Wednesday</h2><p>Lanes 12:00 to 14:00</p></section>
  <section class="day"><h2>Thursday</h2><p>Family swim 17:00 to 19:00</p></section>
  <section class="day"><h2>Friday</h2><p>Lanes 07:00 to 09:00</p></section>
</main>
== solve style.css
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; color: #1c2430; }
nav a { margin-right: 1rem; }
.week { display: grid; gap: 0.75rem; }
.day { border: 1px solid #c5ced9; border-radius: 0.5rem; padding: 0.75rem; break-inside: avoid; }
.day h2 { margin: 0; font-size: 1.1rem; }
@media (width >= 48rem) { .week { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
@media print { nav, button { display: none; } }
== wrong index.html | the CSS is right but there's no viewport line, so a phone still pretends to be wide
<!doctype html>
<link rel="stylesheet" href="style.css">
<nav><a href="/">Home</a><a href="/prices">Prices</a></nav>
<h1>Pool timetable</h1>
<button>Add to calendar</button>
<main class="week">
  <section class="day"><h2>Monday</h2><p>Lanes 07:00 to 09:00</p></section>
  <section class="day"><h2>Tuesday</h2><p>Lessons 16:00 to 18:00</p></section>
  <section class="day"><h2>Wednesday</h2><p>Lanes 12:00 to 14:00</p></section>
  <section class="day"><h2>Thursday</h2><p>Family swim 17:00 to 19:00</p></section>
  <section class="day"><h2>Friday</h2><p>Lanes 07:00 to 09:00</p></section>
</main>
== wrong style.css | five columns at every width, so a phone gets five slivers
body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui; }
.week { display: grid; gap: 0.75rem; grid-template-columns: repeat(5, 1fr); }
.day { border: 1px solid #c5ced9; padding: 0.75rem; break-inside: avoid; }
@media print { nav, button { display: none; } }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const days = () => $$('.day').map((d) => d.getBoundingClientRect());
test('the page tells phones to use their own width', () => {
  expect($('meta[name="viewport"]')?.content ?? '').toContain('width=device-width');
});
test('the days stack on a phone and nothing sticks out', async () => {
  for (const w of [320, 390]) {
    await size(w);
    const d = days();
    for (let i = 1; i < 5; i++) expect(d[i].top).toBeGreaterThanOrEqual(d[i - 1].bottom);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(w);
  }
});
test('five equal columns on a wide screen', async () => {
  for (const w of [800, 1024]) {
    await size(w);
    const d = days();
    for (const x of d) { expect(x.top).toBeCloseTo(d[0].top, 0); expect(x.width).toBeCloseTo(d[0].width, -0.5); }
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(w);
  }
});
test('paper has no menu or button and keeps each day whole', () => {
  const turn = (rules) => { for (const rule of rules) {
    if (rule.media && /print/.test(rule.media.mediaText)) rule.media.mediaText = 'all';
    if (rule.cssRules) turn(rule.cssRules);
  } };
  for (const sheet of document.styleSheets) turn(sheet.cssRules);
  expect($('nav')).not.toBeVisible();
  expect($('button')).not.toBeVisible();
  expect(css('.day', 'breakInside')).toContain('avoid');
});
== hint
Start with what's missing from the `head`, then remove both fixed widths.
== hint
`Wednesday` is a long word for one fifth of a narrow column. `minmax(0, 1fr)` or a small enough font keeps the columns equal.
== hint
Make `.week` a grid with no columns, add five inside `@media (width >= 48rem)`, then write a `print` block.
== why
The phone layout needed almost no CSS. Most of the work was taking away the widths that assumed a screen.
@end

@ask
? Is writing desktop first wrong?
No, but it's usually more work. You build the complex layout and then undo it for narrow screens. Starting narrow, each query only adds.
? Why does my `100vw` element cause a sideways scroll?
On systems with a visible scrollbar, `100vw` includes the space under it. Use `width: 100%`, or nothing at all: a block already fills its parent.
? Can I force the browser to use a certain file from srcset?
No. `srcset` is a list of offers. If the picture itself must change, such as a different crop, use `picture`, whose `media` conditions the browser has to follow.
@end

@card What do the numbers in <code>sizes</code> do? :: They tell the browser how wide the picture will be drawn, so it can choose a file before the CSS arrives. They don't resize anything.
@card Why write breakpoints in rem, not px? :: Queries read rem as the reader's default text size, so the layout changes later for people with larger text.
@card Why <code>clamp(2rem, 1rem + 4vw, 4rem)</code> and not <code>6vw</code>? :: It has a smallest and largest size, and the rem parts follow the reader's text size.
