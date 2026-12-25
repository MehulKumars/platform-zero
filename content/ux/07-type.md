---
title: Type you can read
goal: Build a small type system and give a reason for each size, width, spacing and weight.
min: 27
needs: ux/hierarchy, ux/space
---
A library texts you a booking code, and at the desk you can't tell whether it starts with a capital I, a small l or the number 1. The code was right, but two of its letters looked alike.

A **typeface** is the design of a set of letters, such as Georgia or Arial. Try three kinds on the code below.

@demo html Test a typeface in ten seconds
Switch typefaces. Watch the look-alikes, and watch the orange bar, which is as tall as a small x in the current typeface. The text size stays at 32px throughout.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <fieldset>
    <legend>Typeface</legend>
    <label><input type="radio" name="f" id="sans" checked> Sans serif</label>
    <label><input type="radio" name="f" id="serif"> Serif</label>
    <label><input type="radio" name="f" id="mono"> Monospace</label>
  </fieldset>
  <p class="code"><span class="bar"></span> Il1 O0 rn m 5S</p>
  <p class="text">Your book is ready to collect from the front desk until Friday.</p>
</body>
</html>
== file style.css
body { font-family: Arial, Helvetica, sans-serif; color: #1f2933; padding: 20px; line-height: 1.5; }
.code { font-size: 32px; margin: 16px 0 8px; }
.bar { display: inline-block; width: 10px; height: 1ex; background: #d9730d; }
body:has(#serif:checked) { font-family: Georgia, "Times New Roman", serif; }
body:has(#mono:checked) { font-family: ui-monospace, Consolas, monospace; }
== tests
test('choosing a typeface changes the page', async () => {
  await user.click(screen.getByLabelText('Serif'));
  expect(css('.code', 'fontFamily')).toContain('Georgia');
  await user.click(screen.getByLabelText('Monospace'));
  expect(css('.code', 'fontFamily')).toContain('monospace');
});
== why
**Serif** faces have small strokes at the ends of letters, **sans serif** faces don't, and **monospace** gives every character the same width. What you see depends on the fonts your device has, so test with the fonts your readers will get.
@end

## The parts of a letter

A few names let you say what's wrong with a typeface.

| Part | What it is | Why you care |
|---|---|---|
| x-height | the height of a small x | most letters in a sentence are this tall |
| ascender | the stroke that rises above it, as in b and h | helps tell h from n |
| descender | the stroke that drops below the line, as in p and g | needs room between lines |
| counter | the space inside a letter, as in o and e | if it closes up, small text turns into blobs |

The number you write in `font-size` is the height of an invisible box around the letters, and each typeface fills that box differently. So two typefaces at the same 16px can look like different sizes. The one with the larger x-height usually looks bigger.

@quiz A team swaps its typeface for another and keeps every size the same. Users say the text got smaller. What's the likely reason?
- The browser shrinks some typefaces to fit the line | Browsers don't shrink text to fit. A long line wraps.
+ The new typeface has a smaller x-height | Right. The box is the same size, but the small letters inside it are shorter. Raise the size a step and check again.
- The new typeface is a serif, and serifs take 2px off | No family of typefaces has a fixed penalty. Compare the two faces themselves.
== why
Choose sizes after you've chosen the typeface, and look at them again if the typeface changes.
@end

For look-alikes, check capital I, small l and 1, then capital O and zero, at your smallest size. One typeface is enough for most products. If you pair two, make them clearly different, because two near-twins look like a mistake. That last piece of advice is taste, not measurement.

## Sizes come from a scale

If each size is chosen by eye, a site collects 15px, 16px, 17px and 18px, and no reader can tell them apart. A **type scale** is a short list of sizes made by one rule.

@rule A type scale
1. Choose a **base**, the size of ordinary reading text. 16px is the browser's default.
2. Choose a **ratio**, such as 1.2 or 1.25.
3. Each step up multiplies by the ratio: size = base × ratio^n, where n is the number of steps from the base. A step down divides.
4. Round to whole pixels. Round only the result, and keep the unrounded number for the next step.
5. Use a few of the sizes, and give each one a job.
@end

@walk js A scale of 16px and 1.25
== code
const base = 16;
const ratio = 1.25;
for (const n of [-1, 0, 1, 2, 3]) {
  console.log(n, Math.round(base * ratio ** n));
}
== step 4
| n = -1
| out: -1 13
One step **down** divides: 16 ÷ 1.25 = 12.8, which rounds to 13. This is the size for small print.
== step 4
| n = 0
| out: 0 16
Zero steps leaves the base alone. This is body text.
== step 4
| n = 1
| out: 1 20
16 × 1.25 = 20. A heading for a part of a section.
== step 4
| n = 2
| ask: What will this line print for step 2? :: 25 | 24 | 26
| out: 2 25
The ratio applies to the 20, not to the 16: 20 × 1.25 = 25. A section heading.
== step 4
| n = 3
| out: 3 31
25 × 1.25 = 31.25, shown as 31. The page title.
@end

Multiplying matters because we judge a size difference against the size itself. The jump from 13 to 16 is plain to see, while a 3px jump from 46 to 49 is hard to notice. A ratio makes every step the same proportion bigger than the one below.

Design systems then name the sizes by job. Material Design, Google's system, calls its roles display, headline, title, body and label. A developer asks for "title", and nobody types a number.

@predict js A scale starts at 16px and grows by a fifth each step. What does this print?
const sizes = [0, 1, 2, 3].map((step) => Math.round(16 * 1.2 ** step));
console.log(sizes.join(' '));
== options
16 19 23 28
16 19 22 25
16 20 24 29
== output
16 19 23 28
== why
The gaps grow: 3, then 4, then 5. A smaller ratio packs the sizes closer together, which suits a dense screen such as a table of orders. A larger one suits a page with a big headline. No ratio has been shown to be best, so treat it as a choice you make and can change.
== step
| sizes = [16]
Step 0: 16 × 1.2⁰ is 16.
== step
| sizes = [16, 19]
Step 1: 16 × 1.2 = 19.2, which rounds to 19.
== step
| sizes = [16, 19, 23]
Step 2 uses the unrounded value: 19.2 × 1.2 = 23.04, which rounds to 23.
== step
| sizes = [16, 19, 23, 28]
| out: 16 19 23 28
Step 3: 23.04 × 1.2 = 27.648, which rounds to 28.
@end

@code js Build the scale
Finish `scale(base, ratio, steps)`. It returns an array of `steps` sizes, starting with the base, each rounded to a whole number.
== starter
function scale(base, ratio, steps) {
  return [base];
}
== solution
function scale(base, ratio, steps) {
  return Array.from({ length: steps }, (_, n) => Math.round(base * ratio ** n));
}
== tests
check("four steps of 1.25", scale(16, 1.25, 4), [16, 20, 25, 31]);
check("five steps of 1.2", scale(16, 1.2, 5), [16, 19, 23, 28, 33]);
check("another base", scale(14, 1.2, 3), [14, 17, 20]);
check("one step is the base", scale(18, 1.5, 1), [18]);
== hint
Step `n` is `base * ratio ** n`, and `**` means "to the power of".
== hint
`Array.from({ length: steps }, (_, n) => ...)` builds the array. Round inside it with `Math.round`.
== wrong
function scale(base, ratio, steps) {
  return Array.from({ length: steps }, (_, n) => Math.round(base + n * base * (ratio - 1)));
}
== wrong
function scale(base, ratio, steps) {
  const sizes = [base];
  while (sizes.length < steps) sizes.push(Math.round(sizes.at(-1) * ratio));
  return sizes;
}
== why
Two mistakes are easy to make. Adding the same amount each time makes the top steps crowd together. Multiplying the rounded number lets the errors add up: with 16 and 1.2, the fifth size comes out as 34 where the scale says 33.
@end

## Line length and line height

At the end of a line your eye sweeps back to the start of the next one. If the line is very long, the sweep is long and it can land on the wrong line. If lines sit very close together, there's little to separate the right line from its neighbour.

- **Line length**, also called the measure: 50 to 75 characters is what Baymard, a usability research firm, recommends from its testing and earlier work. Very short lines make the eye jump back so often that reading gets choppy. In CSS, `max-width: 65ch` is a common way to set it. One `ch` is the width of the digit 0, so the character count is only approximate.
- **Line height**: about 1.5 for paragraphs. Write it with no unit, as `line-height: 1.5`, which means 1.5 times this element's own font size. Longer lines can use a little more.
- **Large text** needs relatively less, about 1.1 to 1.3. At 40px, a height of 1.5 leaves a 20px gap, and a two line heading starts to look like two headings.

Try all three on one paragraph.

@demo html Turn the three dials
Push each slider to both ends and read a few lines at each. Find the point where finding the next line starts to take effort.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label>Ratio <input type="range" id="ratio" min="1.05" max="1.6" step="0.05" value="1.25"> <output id="r">1.25</output></label>
  <label>Line length <input type="range" id="measure" min="20" max="120" step="5" value="65"> <output id="m">65ch</output></label>
  <label>Line height <input type="range" id="lh" min="0.9" max="2.2" step="0.1" value="1.5"> <output id="l">1.5</output></label>
  <article>
    <h1>The night ferry</h1>
    <p>The last boat leaves the north pier at twenty past eleven. If the wind is above force seven it stays in harbour, and a bus runs the long way round by the bridge. Tickets bought for the boat are accepted on the bus, so there is no need to queue twice. Bicycles travel free on the boat but cannot be carried on the bus.</p>
  </article>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; --ratio: 1.25; --measure: 65ch; --lh: 1.5; }
label { display: flex; gap: 8px; align-items: center; font-size: 14px; }
article { margin-top: 16px; }
h1 { font-size: calc(16px * var(--ratio) * var(--ratio) * var(--ratio)); line-height: 1.2; margin: 0 0 8px; }
p { max-width: var(--measure); line-height: var(--lh); }
== file app.js
const body = document.body;
const connect = (id, out, name, unit) => {
  document.getElementById(id).addEventListener('input', (event) => {
    const value = event.target.value + unit;
    body.style.setProperty(name, value);
    document.getElementById(out).textContent = value;
  });
};
connect('ratio', 'r', '--ratio', '');
connect('measure', 'm', '--measure', 'ch');
connect('lh', 'l', '--lh', '');
== tests
test('the sliders change the title size, line length and line height', async () => {
  const set = (id, value) => fireEvent.input($(id), { target: { value } });
  set('#ratio', '1.5');
  expect(parseFloat(css('h1', 'fontSize'))).toBeCloseTo(54, 0);
  set('#lh', '2');
  expect(parseFloat(css('p', 'lineHeight'))).toBeCloseTo(32, 0);
  set('#measure', '30');
  expect(rect('p').width).toBeLessThan(400);
});
== why
The title is three steps up the scale, so a small change of ratio moves it a long way while the body text stays put. There's a comfortable band for length and height, not one right number.
@end

## Weight, spacing and colour

Use **weight** sparingly: regular for reading, bold for the few things that lead. Two or three weights are plenty, because with five nobody can tell 500 from 600, and each web font weight can be another file to download.

Very thin, pale grey text looks elegant on a large, bright design monitor and fades away on a cheap phone outdoors. Thin strokes and weak contrast both take away what the eye needs. The next lesson measures contrast.

**Letter spacing** gets small corrections. Large headings often look loose, so designers tighten them a touch (`letter-spacing: -0.01em`). Text in all capitals is harder to separate, so they loosen it (`0.05em`). Leave body text alone.

@web html Rescue an article
A community garden's news page is hard to read. Fix `style.css`: a comfortable size, line length and line height, and no centred or capital-letter paragraphs.
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }

h1 { font-size: 1.9rem; line-height: 2; }
p {
  font-size: 12px;
  line-height: 1.1;
  text-align: center;
  text-transform: uppercase;
}
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Seed swap moves to Sunday</h1>
    <p>This month's seed swap has moved from Saturday to Sunday because the hall roof is being repaired. Come from ten in the morning. Bring seeds if you have them, in an envelope with the name of the plant and the year you collected them.</p>
    <p>If you have none, come anyway. There are usually far more tomato and bean seeds than people to take them, and someone will show you how to start them on a windowsill.</p>
  </main>
</body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 34rem; }

h1 { font-size: 1.9rem; line-height: 1.2; }
p {
  font-size: 1.0625rem;
  line-height: 1.6;
}
== wrong style.css | fixing size and spacing but letting lines run the full width of the window
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }

h1 { font-size: 1.9rem; line-height: 1.2; }
p {
  font-size: 1.0625rem;
  line-height: 1.6;
}
== goal
== tests
const size = () => parseFloat(css('p', 'fontSize'));
const lineRatio = (s) => parseFloat(css(s, 'lineHeight')) / parseFloat(css(s, 'fontSize'));
test('paragraph text is at least 16px', () => {
  expect(size()).toBeGreaterThanOrEqual(16);
});
test('lines hold roughly 45 to 80 characters', () => {
  const p = $('p');
  const probe = document.createElement('span');
  probe.textContent = p.textContent;
  probe.style.whiteSpace = 'nowrap';
  probe.style.position = 'absolute';
  p.append(probe);
  const perCharacter = probe.getBoundingClientRect().width / probe.textContent.length;
  probe.remove();
  const count = p.getBoundingClientRect().width / perCharacter;
  expect(count, 'About ' + Math.round(count) + ' characters fit on a line. Change the max-width').toBeGreaterThanOrEqual(45);
  expect(count, 'About ' + Math.round(count) + ' characters fit on a line. Change the max-width').toBeLessThanOrEqual(80);
});
test('paragraphs have open line spacing and the heading a tight one', () => {
  expect(lineRatio('p')).toBeGreaterThanOrEqual(1.45);
  expect(lineRatio('p')).toBeLessThanOrEqual(1.8);
  expect(lineRatio('h1')).toBeLessThanOrEqual(1.35);
});
test('paragraphs are left aligned in normal letters', () => {
  expect(['left', 'start']).toContain(css('p', 'textAlign'));
  expect(css('p', 'textTransform')).toBe('none');
});
== hint
Limit the width of `main` with `max-width`. Around 34rem holds a comfortable line at this size.
== hint
Delete the centring and the capitals. Then set the paragraph to about 1.06rem with a line height of 1.6.
== why
Capitals give every word the same rectangular shape, and centred lines start in a new place each time. Both are fine for a short label and tiring for a paragraph.
@end

@studio Set a film note
A cinema's page for one film uses five sizes and runs edge to edge. Bring it down to **three sizes** and give the words a reading width.
== start
main
  heading "The Lantern Keeper" level=1 size=4
  text "2025, 104 minutes, subtitled" size=1 tone=quiet
  text "A retired ferry pilot takes one last job, guiding a film crew through the channels where she once worked, and finds that the river has moved while her memory of it has not. Quiet, funny and patient." size=3
  heading "Showing" level=2 size=5
  text "Friday 19:00 and Sunday 15:30, Screen 2." size=2
  button "Buy a ticket"
== solution
main width=read
  heading "The Lantern Keeper" level=1 size=5
  text "2025, 104 minutes, subtitled" tone=quiet
  text "A retired ferry pilot takes one last job, guiding a film crew through the channels where she once worked, and finds that the river has moved while her memory of it has not. Quiet, funny and patient."
  heading "Showing" level=2 size=3
  text "Friday 19:00 and Sunday 15:30, Screen 2."
  button "Buy a ticket"
== tests
const size = (el) => parseFloat(css(el, 'fontSize'));
test('the page uses no more than three text sizes besides the button', () => {
  expect(new Set($$('h1, h2, p').map(size)).size).toBeLessThanOrEqual(3);
});
test('the film title is biggest and the description is normal reading size', () => {
  const title = screen.getByRole('heading', { level: 1 });
  for (const el of $$('h2, p')) expect(size(title)).toBeGreaterThan(size(el));
  expect(size(screen.getByText(/ferry pilot/))).toBeLessThanOrEqual(18);
  expect(size(screen.getByText(/ferry pilot/))).toBeGreaterThanOrEqual(16);
});
test('the text is held to a reading width', () => {
  expect(rect(screen.getByText(/ferry pilot/)).width).toBeLessThanOrEqual(640);
});
== hint
The description doesn't need to be large. Set it to 16. The details line can be 16 too, in a quiet colour.
== hint
Make the "Showing" heading 20, smaller than the title. Then set **Width** on Main to Reading.
== why
Title, ordinary text and one size in between cover nearly everything. The "Showing" heading stays a level 2 heading in the page's outline. Only its looks changed.
@end

## The reader's settings win

People change text settings. Someone with poor sight raises the browser's base size from 16px to 20px. A size written as `1rem` means "one times the reader's base size", so it grows with that choice, while `16px` stays put.

A heading that should grow with the window can use `clamp(smallest, preferred, largest)`. Keep a `rem` part inside the preferred value, because a size made only of window units ignores zoom.

@spot css A visitor zooms this page to 200% and one piece of text barely changes size. Which line?
== code
body { font-size: 1rem; line-height: 1.5; }  ~~ rem and a unitless line height both follow the reader.
h1 { font-size: 4vw; line-height: 1.1; } /*!!*/
h2 { font-size: clamp(1.25rem, 1rem + 1vw, 1.75rem); }  ~~ The rem parts grow with zoom, and the window part adds some fluidity.
.fine { font-size: 0.875rem; }  ~~ 14px by default, and it still grows.
article { max-width: 65ch; }  ~~ The width is in characters, so it grows along with the letters.
== why
`vw` is a hundredth of the window's width. Zooming to 200% makes each CSS pixel twice as big and the window half as many pixels wide, so the two cancel and `4vw` stays the same size on the glass. WCAG, the web accessibility standard, asks that text can be enlarged to 200%.
@end

Readers can also override spacing, often with a browser add-on that helps them read. WCAG's text spacing rule says nothing may be lost when they set line height to 1.5 times the font size, space after paragraphs to 2 times, letter spacing to 0.12 times and word spacing to 0.16 times. You don't have to design with those values. Your boxes have to survive them, so a box that holds text must be able to grow.

@web html Let the boxes grow
A museum's notice looks fine until a reader widens the spacing, and then text is cut off. The checks apply the four WCAG values to the page. Change `style.css` so nothing is clipped, and so line height still fits if the text size changes.
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { width: 18rem; height: 11rem; overflow: hidden; border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; }
h2 { font-size: 20px; line-height: 24px; height: 24px; overflow: hidden; margin: 12px 0 8px; }
p { font-size: 16px; line-height: 20px; margin: 0 0 12px; }
button { font: inherit; width: 9rem; height: 2rem; white-space: nowrap; overflow: hidden; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <h2>Gallery 3 closes early</h2>
    <p>The tapestry room shuts at 3 on Thursday so that conservators can check the lighting.</p>
    <p>Your ticket covers another visit.</p>
    <p><button>Choose another day</button></p>
  </article>
</body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { max-width: 18rem; border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; }
h2 { font-size: 1.25rem; line-height: 1.2; margin: 12px 0 8px; }
p { font-size: 1rem; line-height: 1.5; margin: 0 0 12px; }
button { font: inherit; padding: 6px 14px; }
== wrong style.css | letting the boxes grow but keeping line heights in pixels
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { max-width: 18rem; border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; }
h2 { font-size: 20px; line-height: 24px; margin: 12px 0 8px; }
p { font-size: 16px; line-height: 20px; margin: 0 0 12px; }
button { font: inherit; padding: 6px 14px; }
== wrong style.css | fixing line heights and leaving the fixed heights
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { width: 18rem; height: 11rem; overflow: hidden; border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; }
h2 { font-size: 20px; line-height: 1.2; height: 24px; overflow: hidden; margin: 12px 0 8px; }
p { font-size: 16px; line-height: 1.5; margin: 0 0 12px; }
button { font: inherit; width: 9rem; height: 2rem; white-space: nowrap; overflow: hidden; }
== tests
test('nothing is clipped with the reader\'s wider spacing', () => {
  const style = document.createElement('style');
  style.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';
  document.head.append(style);
  for (const el of $$('article, h2, p, button')) {
    expect(el.scrollHeight, `Something is cut off or spills out of the ${el.tagName.toLowerCase()}`).toBeLessThanOrEqual(el.clientHeight + 1);
    expect(el.scrollWidth, `Something is too wide for the ${el.tagName.toLowerCase()}`).toBeLessThanOrEqual(el.clientWidth + 1);
  }
  style.remove();
});
test('line height follows the text size', () => {
  for (const el of $$('p, h2')) {
    el.style.fontSize = '40px';
    expect(parseFloat(css(el, 'lineHeight')) || 48, 'The line height stayed small when the text grew. Write it without a unit').toBeGreaterThanOrEqual(44);
    el.style.fontSize = '';
  }
});
== hint
Look for every `height`, and every `overflow: hidden` that hides the result. A box with no height is as tall as what's inside it.
== hint
Write line heights as plain numbers, such as `1.5` and `1.2`. Give the button padding instead of a width and a height.
== why
Fixed heights are a bet that the text will never be longer or larger than in your mock-up. Padding and `min-height` give you the same look and let the box grow.
@end

@inspect Numbers that can't be compared
Type includes numbers. A bike shop owner reads this to see which repair cost most. Click three things that make the table harder to use.
== html
<table>
  <caption>Repairs this week</caption>
  <tr><th>Job</th><th>Done</th><th class="h2">Cost</th></tr>
  <tr><td>Brake cable</td><td class="d">4 Jan</td><td class="n">€18</td></tr>
  <tr><td>New wheel</td><td class="d">05/01</td><td class="n">€112.5</td></tr>
  <tr><td>Puncture</td><td class="d">Wed</td><td class="n">€9.00</td></tr>
  <tr><td class="fine" colspan="3">Prices include parts and labour</td></tr>
</table>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
table { border-collapse: collapse; width: 100%; margin: 12px; max-width: 20rem; }
caption { text-align: left; font-weight: 700; padding-bottom: 8px; }
th, td { border-bottom: 1px solid #d9dce2; padding: 8px 4px; text-align: left; }
.h2 { text-align: center; }
.n { text-align: center; }
.fine { font-size: 9px; font-weight: 300; }
== issues
.n :: Amounts that can't be compared | They're centred, and €18, €112.5 and €9.00 are three formats. Right-align the column, heading included, with two decimals every time. Then a longer number is visibly bigger.
.d :: Three ways of writing a date | "4 Jan", "05/01" and "Wed" make the reader translate. Pick one. A month written as a word can't be read the wrong way round.
.fine :: Too small and thin to read | 9px in a light weight disappears on many screens. If it's worth saying, set it at 13px or more in a regular weight.
== why
For columns of figures, also add `font-variant-numeric: tabular-nums`. It asks the font to give every digit the same width, so ones and eights stack neatly.
@end

@deep Sizes on phones and computers
Apple's interface guidelines, read in December 2026, give a default text size of 17 points on iPhone and iPad with a minimum of 11, and 13 points with a minimum of 10 on the Mac. A point is Apple's screen unit. The defaults differ because a phone and a laptop are held at different distances and used in different ways. Don't carry the Mac number to a phone.
@end

@ask
? Should I download a web font?
Only if it earns its place. Fonts already on the device load at once: `font-family: system-ui, sans-serif`. A web font adds a download, and text can jump when it arrives.
? Are serif fonts harder to read on screens?
Don't assume it. The particular typeface, its size and its spacing usually matter more than which family it belongs to. If it matters for your readers, test both.
? My scale gives 31.25. Do I have to round?
Whole pixels are easier to discuss and to check. The reader won't see the quarter pixel either way.
@end

@card What line length is comfortable for reading? :: About 50 to 75 characters.
@card Why write line height without a unit? :: It's then a multiple of each element's own font size, so it still fits when the size changes.
@card Why build sizes with a ratio? :: We judge size differences in proportion, so each step looks equally distinct.
@card What does the WCAG text spacing rule demand of your boxes? :: That they grow: nothing may be cut off when a reader widens line, paragraph, letter and word spacing.
