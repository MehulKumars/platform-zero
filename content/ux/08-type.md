---
title: Type you can read
goal: Build a small type system and give a reason for each size, width, spacing and weight.
min: 20
v: 2
needs: ux/hierarchy, ux/space
---
A museum texts you a booking code. At the desk you can't tell whether it starts with a capital I, a small l or the number 1. The code was right. The letters looked alike.

A **typeface** is the design of a set of letters, such as Georgia or Arial. Here's the same code in three kinds.

@see css One code, three kinds of typeface
.serif { font-family: Georgia, serif; }
.mono { font-family: monospace; }
== quiet
yes
== html
<small>Sans serif</small><p>Il1 O0 rn m 5S</p>
<small>Serif</small><p class="serif">Il1 O0 rn m 5S</p>
<small>Monospace</small><p class="mono">Il1 O0 rn m 5S</p>
== style
body { font: 28px/1.4 Arial, Helvetica, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
small { display: block; font-size: 13px; color: #556070; }
p { margin: 0 0 8px; }
== note
`font-family` names the typeface. What you see depends on the fonts your device has.
@end

@quiz A booking code must be read aloud over the phone. Which pair of characters needs checking first?
+ Capital O and zero | Right. In many typefaces they're near twins, and so are I, l and 1. Check them at your smallest size.
- A and V | Both are easy to tell apart, even when small.
- 7 and T | They differ clearly in most typefaces.

@end

**Serif** faces have small strokes at the ends of letters, **sans serif** faces don't, and **monospace** gives every character the same width.

## Letters have parts

### Names for what you see

A few names let you say what's wrong with a typeface.

@pic The parts of letters
<svg viewBox="0 0 460 240">
  <path class="dash" d="M20 90h330M20 170h330"/>
  <path d="M60 40v130M60 116c0-34 56-34 56 0v54"/>
  <circle class="open" cx="190" cy="130" r="40"/>
  <path d="M270 90v130M270 110c14-30 62-22 58 20-4 40-44 50-58 24"/>
  <path d="M60 40h-24M190 130h0"/>
  <text class="start" x="20" y="28">ascender</text>
  <text x="190" y="136">counter</text>
  <text class="start" x="286" y="222">descender</text>
  <text class="start soft" x="362" y="95">x-height</text>
  <text class="start soft" x="362" y="175">baseline</text>
  <path d="M354 92v76"/>
</svg>
== alt
Three simple letters on two dashed lines: an h with a tall stroke called the ascender, an o whose inside is the counter, and a p with a stroke below the baseline called the descender. The space between the lines is the x-height.
== note
The **x-height** is the height of a small x. Most letters in a sentence are this tall.
@end

- An **ascender** helps you tell h from n.
- A **descender** needs room between lines.
- A **counter**, the space inside a letter, can close up at small sizes and turn letters into blobs.

### Same size, different looks

The `font-size` number is the height of an invisible box around the letters, and each typeface fills that box its own way. The one with the larger x-height usually looks bigger.

@pic Two typefaces in the same size box
<svg viewBox="0 0 460 190">
  <rect class="box dash" x="40" y="20" width="160" height="130" rx="6"/>
  <rect class="box dash" x="260" y="20" width="160" height="130" rx="6"/>
  <rect class="main" x="60" y="62" width="120" height="70"/>
  <rect class="main" x="280" y="92" width="120" height="40"/>
  <text x="120" y="104">tall x</text>
  <text x="340" y="118">short x</text>
  <text class="soft" x="230" y="178">same font size, the left looks bigger</text>
</svg>
== alt
Two equal dashed boxes. In the left one the shape for the letter x is tall, in the right one it is short.
@end

@quiz A team swaps its typeface for another and keeps every size the same. Users say the text got smaller. What's the likely reason?
- The browser shrinks some typefaces to fit the line | Browsers don't shrink text to fit. A long line wraps.
+ The new typeface has a smaller x-height | Right. The box is the same size, but the small letters inside it are shorter. Raise the size a step and check again.
- The new typeface is a serif, and serifs take 2px off | No family of typefaces has a fixed penalty. Compare the two faces themselves.
== why
Choose sizes after you've chosen the typeface, and look at them again if the typeface changes.
@end

## Sizes come from a scale

### One rule makes them

If each size is chosen by eye, a site collects 15px, 16px, 17px and 18px, and no reader can tell them apart. A **type scale** is a short list of sizes made by one rule: start at a **base**, then multiply by a **ratio** for every step up. 16px is the browser's default base.

@pic A base of 16 and a ratio of 1.25
<svg viewBox="0 0 460 250">
  <rect class="box" x="20" y="180" width="70" height="30" rx="3"/>
  <rect class="main" x="108" y="164" width="70" height="46" rx="3"/>
  <rect class="box" x="196" y="144" width="70" height="66" rx="3"/>
  <rect class="box" x="284" y="120" width="70" height="90" rx="3"/>
  <rect class="box" x="372" y="90" width="70" height="120" rx="3"/>
  <text x="55" y="172">13</text>
  <text x="143" y="156">16</text>
  <text x="231" y="136">20</text>
  <text x="319" y="112">25</text>
  <text x="407" y="82">31</text>
  <text class="soft" x="55" y="236">small</text>
  <text class="soft" x="143" y="236">body</text>
  <text class="soft" x="231" y="236">part</text>
  <text class="soft" x="319" y="236">section</text>
  <text class="soft" x="407" y="236">title</text>
  <text class="soft" x="230" y="40">each step: × 1.25</text>
</svg>
== alt
Five bars rising from 13 to 31 pixels, named small, body, part, section and title.
@end

@walk text Working out the steps
== step
| row Step 0: 16
The base. This is body text.
== step
| row Step 0: 16
| row Step 1: 16 × 1.25 = 20
A heading for a part of a section.
== step
| row Step 2: 20 × 1.25 = 25
| ask: What is step 3, rounded to a whole number? :: 31 | 30 | 32
| row Step 3: 25 × 1.25 = 31.25, shown as 31
Each step multiplies the one before. A step **down** divides: 16 ÷ 1.25 = 12.8, shown as 13. Keep the unrounded number for the next step, so errors don't pile up.
@end

### Why multiply, and not add

We judge a size difference against the size itself. The jump from 13 to 16 is plain to see, while 3px from 46 to 49 is hard to notice. A ratio makes every step the same proportion bigger. No ratio is proven best: 1.2 packs sizes closer and suits a dense table, a bigger one suits a big headline.

Give the sizes jobs, too. Google's design system, Material Design, names its roles display, headline, title, body and label.

This film page uses five sizes. Bring it down to three.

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

## Lines people can follow

### The sweep back

At the end of a line your eye sweeps back to the start of the next. If the line is very long, the sweep can land on the wrong one. If lines sit very close, there's little to separate the right one from its neighbour.

@see css The same words, long and tight, then shorter and open
.z { max-width: 30ch; line-height: 1.6; }
== quiet
yes
== html
<p class="a">The last boat leaves the north pier at twenty past eleven. If the wind is above force seven it stays in harbour, and a bus runs the long way round by the bridge.</p>
<p class="z">The last boat leaves the north pier at twenty past eleven. If the wind is above force seven it stays in harbour, and a bus runs the long way round by the bridge.</p>
== style
body { font: 15px/1.05 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
p { margin: 0 0 16px; }
== note
`max-width` limits the line length. `line-height` sets the distance from line to line. `30ch` is shorter than you'd use on a wide screen, so the change shows here.
@end

@rule Comfortable reading
| What | Aim for |
|---|---|
| line length (the **measure**) | 50 to 75 characters, a range Baymard, a usability research firm, recommends |
| paragraph line height | about 1.5, written with no unit |
| large headings | 1.1 to 1.3 |
@end

In code, `max-width: 65ch` is a common way to set the measure. One `ch` is the width of the digit 0, so the count of characters is only approximate. With no unit, `line-height: 1.5` means 1.5 times that element's own text size.

@web html Rescue an article
A community garden's news page is hard to read. In `style.css`, give it a comfortable size, line length and line height, and take away `text-align: center` and `text-transform: uppercase`. `main` is the box around the whole article.
== file style.css
main { }
h1 { line-height: 2; }
p {
  font-size: 12px;
  line-height: 1.1;
  text-align: center;
  text-transform: uppercase;
}
== lock index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
  <main>
    <h1>Seed swap moves to Sunday</h1>
    <p>This month's seed swap has moved from Saturday to Sunday because the hall roof is being repaired. Come from ten in the morning. Bring seeds if you have them, in an envelope with the name of the plant and the year you collected them.</p>
    <p>If you have none, come anyway. There are usually far more tomato and bean seeds than people to take them, and someone will show you how to start them on a windowsill.</p>
  </main>

== lock base.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
h1 { font-size: 1.9rem; }
== solve style.css
main { max-width: 34rem; }
h1 { line-height: 1.2; }
p {
  font-size: 1.0625rem;
  line-height: 1.6;
}
== wrong style.css | fixing size and spacing but letting lines run the full width of the window
main { }
h1 { line-height: 1.2; }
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
Limit the width of `main` with `max-width`. Around `34rem` holds a comfortable line at this size.
== hint
Delete `text-align` and `text-transform`. Then set the paragraph to about `1.06rem` with a `line-height` of `1.6`.
== why
Capitals give every word the same rectangular shape, and centred lines start in a new place each time. Both are fine for a short label and tiring for a paragraph.
@end

## Weight, capitals and figures

### A few weights are plenty

Use regular for reading and bold for the few things that lead. With five weights, nobody can tell 500 from 600, and each web font weight can be one more file to download.

@see css Three kinds of trouble, and a fix
.fix { font-weight: 400; color: #1f2933; text-transform: none; }
== quiet
yes
== html
<p class="thin">Thin pale grey looks elegant and fades outdoors.</p>
<p class="caps">A long sentence in capitals is slow to read.</p>
<p class="fix">Regular, dark, ordinary letters.</p>
== style
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.thin { font-weight: 200; color: #a8b0ba; }
.caps { text-transform: uppercase; }
@end

Large headings often look loose, so designers tighten them a touch with `letter-spacing: -0.01em`. Capitals are harder to separate, so they loosen them, around `0.05em`. Leave body text alone.

Type includes numbers. Click what makes this table hard to use.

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

## The reader's settings win

### Sizes that follow the reader

Someone with poor sight may raise the browser's base size from 16px to 20px. A size written `1rem` means "one times the reader's base", so it grows with them. `16px` stays put.

@pic The reader asks for bigger text
<svg viewBox="0 0 460 180">
  <text x="117" y="26">written in rem</text>
  <text x="342" y="26">written in px</text>
  <rect class="good" x="30" y="44" width="175" height="50" rx="8"/>
  <rect class="box" x="255" y="44" width="175" height="50" rx="8"/>
  <text x="117" y="75">16</text>
  <text x="342" y="75">16</text>
  <rect class="good" x="30" y="112" width="175" height="56" rx="8"/>
  <rect class="box" x="255" y="112" width="175" height="56" rx="8"/>
  <text class="big" x="117" y="147">20: grows</text>
  <text x="342" y="146">16: stays</text>
</svg>
== alt
With the base raised from 16 to 20, text in rem grows to 20 and text in px stays at 16.
@end

A heading that grows with the window can use `clamp(smallest, preferred, largest)`. Keep a `rem` part in the preferred value. A size made only of `vw`, a hundredth of the window's width, ignores zoom.

@spot css A visitor zooms this page to 200% and one piece of text barely changes size. Which line?
== code
body { font-size: 1rem; line-height: 1.5; }  ~~ rem and a unitless line height both follow the reader.
h1 { font-size: 4vw; line-height: 1.1; } /*!!*/
h2 { font-size: clamp(1.25rem, 1rem + 1vw, 1.75rem); }  ~~ The rem parts grow with zoom, and the window part adds some fluidity.
.fine { font-size: 0.875rem; }  ~~ 14px by default, and it still grows.
article { max-width: 65ch; }  ~~ The width is in characters, so it grows along with the letters.
== why
`vw` is a hundredth of the window's width. Zooming to 200% makes each `px` twice as big and the window half as many `px` wide, so the two cancel and `4vw` stays the same size on the glass. WCAG, the standard for pages everyone can use, asks that text can be enlarged to 200%.
@end

### Spacing the reader changes

Readers can also override spacing. That standard, WCAG, says nothing may be lost when they set line height to 1.5 times the font size, space after paragraphs to 2 times, letter spacing to 0.12 and word spacing to 0.16 times. You don't design with those values. Your boxes have to survive them.

@web html Let the boxes grow
A museum's notice looks fine until a reader widens the spacing, and then text is cut off. The checks widen it the way a reader would. In `style.css`, let every box grow: look for fixed `width` and `height`, `overflow: hidden` and `white-space: nowrap`, and write line heights without `px`.
== file style.css
article { width: 18rem; height: 11rem; overflow: hidden; }
h2 { font-size: 20px; line-height: 24px; height: 24px; overflow: hidden; }
p { font-size: 16px; line-height: 20px; }
button { width: 9rem; height: 2rem; white-space: nowrap; overflow: hidden; }
== lock index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
  <article>
    <h2>Gallery 3 closes early</h2>
    <p>The tapestry room shuts at 3 on Thursday so that conservators can check the lighting.</p>
    <p>Your ticket covers another visit.</p>
    <p><button>Choose another day</button></p>
  </article>
== lock base.css
body { font-family: system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 16px; }
h2 { margin: 12px 0 8px; }
p { margin: 0 0 12px; }
button { font: inherit; }
== solve style.css
article { max-width: 18rem; }
h2 { font-size: 1.25rem; line-height: 1.2; }
p { font-size: 1rem; line-height: 1.5; }
button { padding: 6px 14px; }
== wrong style.css | letting the boxes grow but keeping line heights in pixels
article { max-width: 18rem; }
h2 { font-size: 20px; line-height: 24px; }
p { font-size: 16px; line-height: 20px; }
button { padding: 6px 14px; }
== wrong style.css | fixing line heights and leaving the fixed heights
article { width: 18rem; height: 11rem; overflow: hidden; }
h2 { font-size: 20px; line-height: 1.2; height: 24px; overflow: hidden; }
p { font-size: 16px; line-height: 1.5; }
button { width: 9rem; height: 2rem; white-space: nowrap; overflow: hidden; }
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
Remove every `height`, and every `overflow: hidden` that hides the result. A box with no height is as tall as what's inside it.
== hint
Write line heights as plain numbers, such as `1.5` and `1.2`. Give the button `padding` instead of a width and a height.
== why
Fixed heights are a bet that the text will never be longer or larger than in your mock-up. Padding and `min-height` give you the same look and let the box grow.
@end

@deep Sizes on phones and computers
Apple's interface guidelines, read in December 2026, give a default text size of 17 points on iPhone and iPad with a minimum of 11, and 13 points with a minimum of 10 on the Mac. A point is Apple's screen unit.

The defaults differ because a phone and a laptop are held at different distances and used in different ways. Don't carry the Mac number to a phone.
@end

@ask
? Should I download a web font?
Only if it earns its place. Fonts already on the device load at once: `font-family: system-ui, sans-serif`. A web font adds a download, and text can jump when it arrives.
? Are serif fonts harder to read on screens?
Don't assume it. The particular typeface, its size and its spacing usually matter more than which family it belongs to. If it matters for your readers, test both.
? An interviewer asks how you'd set up type. What do I say?
Pick a base and a ratio, give each size a job, keep lines around 50 to 75 characters with open line height, and size in `rem` so the reader's settings work.
@end

@card What line length is comfortable for reading? :: About 50 to 75 characters.
@card Why write line height without a unit? :: It's then a multiple of each element's own font size, so it still fits when the size changes.
@card Why build sizes with a ratio? :: We judge size differences in proportion, so each step looks equally distinct.
