---
title: Type you can read
goal: Choose a typeface, sizes, line length and spacing that make text comfortable to read.
min: 14
needs: ux/hierarchy
---
Most of what's on a screen is words. A **typeface** is the design of the letters, such as Georgia or Arial, and the first job of one is to be read without effort.

@demo html Test a typeface in ten seconds
A library's booking code has a capital I, a small l, a one, a capital O and a zero. Switch typefaces and see which ones keep them apart.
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
  <p class="code">Il1 O0 rn m 5S</p>
  <p class="text">Your book is ready to collect from the front desk until Friday.</p>
</body>
</html>
== file style.css
body { font-family: Arial, Helvetica, sans-serif; color: #1f2933; padding: 20px; line-height: 1.5; }
.code { font-size: 32px; margin: 16px 0 8px; }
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
**Serif** faces have small strokes at the ends of letters, **sans serif** faces don't, and **monospace** gives every character the same width. Serif and sans can both read well. What to check is whether look-alikes stay apart at your smallest size, which matters for codes, medicine names and passwords. The exact look depends on the fonts your device has.
@end

One typeface is enough for most products. If you pair two, make them clearly different, such as a serif for headings and a sans for everything else. Two that are nearly alike look like an error. That advice is craft and taste, not law.

## Sizes from a scale

Pick a few sizes and reuse them. A common way is to multiply by the same ratio at each step, so every size is clearly bigger than the last.

@predict js A scale starts at 16px and grows by a quarter each step. What does this print?
const sizes = [0, 1, 2, 3].map((step) => Math.round(16 * 1.25 ** step));
console.log(sizes.join(' '));
== options
16 20 25 31
16 20 24 28
16 17 18 19
== output
16 20 25 31
== why
Each step is a quarter bigger than the one before, so the gaps widen: 4, then 5, then 6. These are the sizes in the page builder, plus 14 for small print.
@end

## Three settings that decide comfort

- **Size.** 16px is the browser's default and a sensible floor for reading text. Set it in `rem`, so someone who has chosen larger text gets it.
- **Line length.** Around 50 to 75 characters. Longer lines make it hard to find the start of the next one.
- **Line height.** The distance from one line to the next. About 1.5 for paragraphs, tighter (1.1 to 1.3) for large headings.

Add **weight** sparingly: normal for reading, bold for the few things that lead. Very thin letters fade away on many screens, however stylish they look in a design file.

The line length range comes from reading research summarised by Baymard. The accessibility standard WCAG asks, at its strictest level, that readers can get lines of no more than 80 characters with at least 1.5 line spacing.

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
Capitals make every word the same rectangle, and centred lines start in a new place each time. Both are fine for a short label, and tiring for a paragraph.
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
The description doesn't need to be large. Set it to 16. The small details line can be 16 too, and quiet in colour.
== hint
Make the "Showing" heading 20, smaller than the title. Then set **Width** on Main to Reading.
== why
Title, ordinary text and one size in between cover nearly everything. The description reads better small and narrow than big and wide.
@end

@inspect Numbers that can't be compared
A bike shop owner reads this to see which repair cost most. Click three things that make the table harder to use.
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
.fine :: Too small and thin to read | 9px in a light weight disappears on many screens. If it's worth saying, set it at 13px or more in a normal weight.
== why
For columns of figures, also add `font-variant-numeric: tabular-nums`. It asks the font to give every digit the same width, so ones and eights stack neatly.
@end

@ask
? Should I download a web font?
Only if it earns its place. The fonts already on the device load instantly and are made to be read there: `font-family: system-ui, sans-serif`. A web font adds a download, and text can jump when it arrives.
? Are serif fonts harder to read on screens?
Don't assume it. The particular typeface, its size and its spacing usually matter more than which family it belongs to. If it matters for your readers, test both.
? Why `rem` and not `px`?
`1rem` follows the reader's chosen base size. A size in `px` ignores that setting, although zooming the page still enlarges it.
@end

@card What line length is comfortable for reading? :: About 50 to 75 characters.
@card How should numbers in a table column be set? :: Right-aligned, with the same number of decimals, and tabular figures.
@card Why set text sizes in `rem`? :: So they follow the reader's own text size setting.
