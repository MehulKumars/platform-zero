---
title: Text that's good to read
goal: Choose a typeface, a size, a line height, a width and colours for text.
min: 15
v: 2
---
A community garden has written a welcome page for new members. The words are fine. Look at them with the styles the gardener tried first.

@see css First try
body {
  font-size: 12px;
  line-height: 1;
  color: #9a9a9a;
}
== html
<h1>Welcome to Linden Garden</h1>
<p>Every member gets one raised bed and shares the tools in the green shed. Water your bed in the morning or the evening, because at midday most of the water is lost to the sun. The gate code changes on the first of each month, and the new one is pinned inside the shed door.</p>
@end

Here are the same words again. Only the CSS is different.

@see css Second try
body {
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.6;
  color: #24302a;
  max-width: 60ch;
}
== html
<h1>Welcome to Linden Garden</h1>
<p>Every member gets one raised bed and shares the tools in the green shed. Water your bed in the morning or the evening, because at midday most of the water is lost to the sun. The gate code changes on the first of each month, and the new one is pinned inside the shed door.</p>
@end

@quiz Which page would you rather read on a phone at the garden gate?
+ The second one | Most people would. The letters are bigger and darker, the lines have room between them, and each line is shorter. You'll set all of that yourself.
- The first one | It fits more on the screen, and that's all it does well. Small pale letters packed tightly are hard to read, more so outdoors.

@end

## Pick a typeface

### Name the font

The shape of the letters is called the **font**, or typeface. You choose it with `font-family`.

@anatomy css A font, with a spare
p { font-family: Georgia, serif; }
== part font-family :: Property | Which letter shapes to use.
== part Georgia :: First choice | Used if the reader's device has this font.
== part serif :: Fallback | Used if it doesn't. It names a kind of font, not one font.
@end

### Always give a spare

The browser can only draw a font it can get hold of, and phones and computers don't all have the same ones. So you give a list, and it takes the first one it has. End the list with a kind that every device can fill: `serif` (small feet on the letters), `sans-serif` (no feet) or `monospace` (every letter equally wide).

@see css Three kinds side by side
h1 {
  font-family: Georgia, serif;
}
h2 {
  font-family: Verdana, sans-serif;
}
p {
  font-family: "Courier New", monospace;
}
== html
<h1>Seed swap on Sunday (serif)</h1>
<h2>Seed swap on Sunday (sans-serif)</h2>
<p>Seed swap on Sunday (monospace)</p>
== style
h1, h2, p { font-size: 20px; font-weight: 400; }
== note
The three lines are shown at the same size, so you can compare the letters. A name with a space in it, like `"Courier New"`, goes in quotes.
@end

@word ~font, fonts, typeface :: The design of the letters, such as Georgia or Verdana.
@word ~fallback, fallbacks :: The spare choice that's used when the first one isn't there.

### One rule for the whole page

A rule for `body` changes the font of the whole page, because the text inside `body` takes it over. There's also `system-ui`, which means "the font this device uses for its own menus".

@web html Give the garden a new face
Change the list so that the page uses `Georgia`, with `serif` as the fallback.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Linden Garden</h1>
<p>Raised beds, shared tools and tea on Saturdays.</p>
== file style.css
body {
  font-family: Verdana, sans-serif;
}
== solve style.css
body {
  font-family: Georgia, serif;
}
== wrong style.css | changing the first choice and keeping the old kind of fallback
body {
  font-family: Georgia, sans-serif;
}
== tests
test('the page asks for Georgia', () => {
  expect(css('p', 'fontFamily')).toMatch(/^["']?georgia/i);
});
test('serif is the fallback', () => {
  expect(css('p', 'fontFamily'), 'The fallback should be the same kind as Georgia').toMatch(/,\s*serif$/i);
});
== hint
Both names in the list change. Keep the comma between them.
== hint
`font-family: Georgia, serif;`
== why
If a device has no Georgia, it draws some other serif font, and the page keeps roughly the look you wanted.
@end

## Size, and space between lines

### Letter size

`font-size` sets how big the letters are. It's measured in `px`, short for pixels, the small dots of the screen as CSS counts them. Unless you say otherwise, a paragraph is `16px`.

### Line height

`line-height` sets how tall each line is. Write it as a plain number with no unit, and the browser multiplies it by the font size. With letters of `20px`, a `line-height` of `1.5` makes each line `30px` tall.

@pic Two lines of text with font-size 20px and line-height 1.5
<svg viewBox="0 0 460 160">
  <rect class="dash" x="10" y="20" width="330" height="60"/>
  <rect class="main" x="40" y="30" width="270" height="40" rx="4"/>
  <text x="175" y="55">letters: 20px</text>
  <rect class="dash" x="10" y="80" width="330" height="60"/>
  <rect class="main" x="40" y="90" width="270" height="40" rx="4"/>
  <text x="175" y="115">letters: 20px</text>
  <path d="M360 20v60M352 20h16M352 80h16"/>
  <text class="start" x="378" y="55">30px</text>
  <path d="M360 80v60M352 140h16"/>
  <text class="start" x="378" y="115">30px</text>
</svg>
== alt
Two lines stacked. Each line is 30px tall and holds letters of 20px, with the spare room shared above and below them.
== note
The extra room is split, half above the letters and half below.
@end

@see css Lines packed together
p {
  font-size: 18px;
  line-height: 1;
}
== html
<p>Compost goes in the wooden bin behind the shed. Leave out meat, cheese and anything cooked.</p>
== style
body { font-family: system-ui, sans-serif; max-width: 320px; }
== quiet
@end

@see css The same text, with room
p {
  font-size: 18px;
  line-height: 1.5;
}
== html
<p>Compost goes in the wooden bin behind the shed. Leave out meat, cheese and anything cooked.</p>
== style
body { font-family: system-ui, sans-serif; max-width: 320px; }
== quiet
@end

### What reads well

For ordinary paragraphs, `16px` to `20px` is comfortable, with a line height around `1.5`. Big headings need less, about `1.2`.

@quiz A paragraph has `font-size: 16px` and `line-height: 1.5`. How tall is each line?
- 16px | That's the size of the letters. The line height adds room around them.
- 17.5px | The number isn't added to the size. It multiplies it.
+ 24px | Right. 16 times 1.5 is 24.

@end

@web html Open up the watering rules
Give the paragraph a size of `18px` and a line height of `1.6`.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Watering rules</h1>
<p>Water early or late. Give each bed a slow soak twice a week, which is better than a splash every day. Turn the tap fully off when you leave.</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
}
p {
  font-size: 13px;
  line-height: 1;
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
}
p {
  font-size: 18px;
  line-height: 1.6;
}
== wrong style.css | giving the line height a unit, so the lines overlap
body {
  font-family: system-ui, sans-serif;
}
p {
  font-size: 18px;
  line-height: 1.6px;
}
== tests
test('the letters are 18px', () => {
  expect(css('p', 'fontSize')).toBe('18px');
});
test('each line is 1.6 times the letter size', () => {
  expect(parseFloat(css('p', 'lineHeight')), 'Write 1.6 with nothing after it').toBeCloseTo(28.8, 0);
});
== hint
Both declarations are already there. Change their values.
== hint
`line-height: 1.6;` has no `px`. `font-size: 18px;` does.
== why
The line height is a multiple, so if you make the letters bigger later, the lines grow with them.
@end

## Lines you can follow

### The trouble with long lines

On a wide screen a paragraph stretches from edge to edge. By the end of a long line your eye has trouble finding the start of the next one.

@pic The same wide screen, without and with a limit
<svg viewBox="0 0 460 230">
  <text class="start" x="10" y="18">No max-width</text>
  <rect class="box" x="10" y="28" width="440" height="70" rx="8"/>
  <path d="M26 46h408M26 62h408M26 78h380"/>
  <text class="start" x="10" y="128">max-width: 60ch</text>
  <rect class="box" x="10" y="138" width="440" height="82" rx="8"/>
  <path d="M26 156h230M26 172h222M26 188h230M26 204h180"/>
  <path class="dash" d="M270 138v82"/>
  <text class="soft" x="360" y="184">stays empty</text>
</svg>
== alt
Without a limit the lines run across the whole screen. With max-width they stop part of the way and the rest of the screen stays empty.
@end

### Set a limit

`max-width` sets the widest an element may get. On a narrower screen it stays narrower. For text, measure it in `ch`: `1ch` is the width of a `0` in the current font, so `60ch` holds roughly 60 to 75 characters. About 45 to 75 characters in a line reads well.

@web html Keep the lines short
This notice runs the full width of the page. Stop the `body` at `60ch`.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Autumn work day</h1>
<p>On the second Saturday of October we clear the summer beds, turn the compost and mend the fence by the bus stop. Bring gloves and a bottle of water. Lunch is on us, and children are welcome as long as an adult comes with them.</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
  font-size: 17px;
  line-height: 1.6;
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
  font-size: 17px;
  line-height: 1.6;
  max-width: 60ch;
}
== wrong style.css | counting in px, which gives a very narrow column
body {
  font-family: system-ui, sans-serif;
  font-size: 17px;
  line-height: 1.6;
  max-width: 60px;
}
== tests
test('the lines are short enough to follow', () => {
  const chars = rect('p').width / parseFloat(css('p', 'fontSize'));
  expect(chars, 'The lines are still very long').toBeLessThan(42);
  expect(chars, 'The column is far too narrow. Check the unit').toBeGreaterThan(20);
});
test('the text still fits on a narrow phone', async () => {
  await viewport(360);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(360));
  expect(rect('p').right).toBeLessThanOrEqual(360);
});
== hint
It's one new declaration inside the `body` rule.
== hint
`max-width: 60ch;`
== why
You wrote `max-width` and not `width`, so a phone, which is narrower than `60ch`, still gets text that fits.
@end

## Weight and colour

### How thick the letters are

`font-weight` sets how thick the letters are. The two you'll use most are `normal` and `bold`. You can also write a number from `100` (thin) to `900` (heavy), where `400` is normal and `700` is bold. Many fonts only have those two.

@see css Thickness changes what you notice first
h1 {
  font-weight: normal;
}
p {
  font-weight: bold;
}
== html
<h1>Lost property</h1>
<p>A blue trowel was left by bed 14.</p>
== style
body { font-family: system-ui, sans-serif; }
== note
Headings are bold already. Here the two are swapped.
@end

### Colour codes

CSS also takes colours as codes. After the `#` come two characters for red, two for green and two for blue.

@anatomy text A very dark green, as a code
#24302a
== part # :: Hash | Says that a colour code follows.
== part 24 :: Red | How much red, from `00` (none) to `ff` (all).
== part 30 :: Green | A little more green than red, so the colour leans green.
== part 2a :: Blue | How much blue.
@end

`#000000` is black and `#ffffff` is white. You don't work codes out. You pick a colour in a colour picker and copy its code.

### Dark on light

What matters for reading is that text and background are far apart: very dark on very light, or very light on very dark.

@spot css This note is hard to read, above all on a phone in sunlight. Which line is to blame?
== code
body {
  background-color: #eeeeee;  ~~ A very light grey. It's a fine background for dark text.
  color: #b5b5b5;  /*!!*/
}
h1 {
  color: #1f3d2b;  ~~ A very dark green on light grey is easy to read.
}
== why
`#b5b5b5` is a light grey, and it sits on another light grey. Something like `#333333` would fix it. Pale grey text looks calm on a good screen in a dim room, and disappears almost everywhere else.
@end

## Fix a wall of text

A new member says she gave up reading the shed rules halfway. Make the page pleasant.

@pic Four things to look at, one at a time
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="10" width="215" height="70" rx="10"/>
  <text x="117" y="40">1. Typeface</text>
  <text class="code" x="117" y="64">font-family</text>
  <rect class="main" x="235" y="10" width="215" height="70" rx="10"/>
  <text x="342" y="40">2. Size and room</text>
  <text class="code" x="342" y="64">font-size</text>
  <rect class="main" x="10" y="90" width="215" height="70" rx="10"/>
  <text x="117" y="120">3. Line length</text>
  <text class="code" x="117" y="144">max-width</text>
  <rect class="main" x="235" y="90" width="215" height="70" rx="10"/>
  <text x="342" y="120">4. Contrast</text>
  <text class="code" x="342" y="144">color</text>
</svg>
== alt
Four cards: typeface with font-family, size and room with font-size, line length with max-width, and contrast with color.
== note
Size and room also needs `line-height`, and contrast also needs `background-color`.
@end

@web html The shed rules
Change only `style.css`. There's more than one right answer.

1. A font list for `body` that ends in `serif` or `sans-serif`.
2. Paragraphs between `16px` and `20px`, with a line height from `1.4` to `1.8`.
3. Lines no longer than about `70ch`.
4. Dark text on a light background.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Shed rules</h1>
<p>The shed is open to members from seven in the morning until dusk. Take any tool you need, clean the soil off it when you're done and hang it back on the hook with its number. If something breaks, don't hide it. Write it in the book by the door so that it can be mended.</p>
<p>The last person to leave closes both windows, shuts the water off at the tap outside and locks the padlock.</p>
== file style.css
body {
  font-size: 11px;
  line-height: 1;
  color: #a8a8a8;
  background-color: #d8d8d8;
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
  font-size: 17px;
  line-height: 1.6;
  max-width: 62ch;
  color: #24302a;
  background-color: #faf8f2;
}
h1 {
  color: #1f5c3a;
  line-height: 1.2;
}
== wrong style.css | bigger letters, but still pale grey on grey
body {
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.6;
  max-width: 60ch;
  color: #a8a8a8;
  background-color: #d8d8d8;
}
== wrong style.css | everything fixed except the length of the lines
body {
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.6;
  color: #222222;
  background-color: white;
}
== tests
test('the font list ends in a kind of font', () => {
  expect(css('p', 'fontFamily'), 'End the list with serif or sans-serif').toMatch(/(^|,)\s*(sans-serif|serif|system-ui)$/i);
});
test('the paragraphs are a comfortable size', () => {
  const size = parseFloat(css('p', 'fontSize'));
  expect(size).toBeGreaterThanOrEqual(16);
  expect(size).toBeLessThanOrEqual(20);
});
test('the lines have room between them', () => {
  const ratio = parseFloat(css('p', 'lineHeight')) / parseFloat(css('p', 'fontSize'));
  expect(ratio).toBeGreaterThanOrEqual(1.39);
  expect(ratio).toBeLessThanOrEqual(1.81);
});
test('the lines are short enough to follow', () => {
  const chars = rect('p').width / parseFloat(css('p', 'fontSize'));
  expect(chars).toBeLessThan(44);
  expect(chars).toBeGreaterThan(20);
});
test('the text is dark enough to read', () => {
  const light = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const back = [css('p', 'backgroundColor'), css('body', 'backgroundColor')].find((c) => c !== 'rgba(0, 0, 0, 0)') || 'rgb(255, 255, 255)';
  const a = light(css('p', 'color')), b = light(back);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), 'Put the text and the background further apart').toBeGreaterThanOrEqual(4.5);
});
== goal
== hint
Start with the two colours. A very dark `color` and an almost white `background-color`.
== hint
Then add `font-family` and `max-width`, and change the numbers for `font-size` and `line-height`.
== why
Five declarations turned a wall into a page. None of them changed a word of it.
@end

@ask
? Can I use any font I find?
You can name any font, but only devices that have it will show it. To send a font along with your page you need the font itself and a licence that allows it. The fonts devices already have are enough for now.
? Which is better, serif or sans-serif?
For screens either works well at a good size. Choose by the mood you want, and use one or two fonts on a page, not five.
@end

@card What do you write at the end of a <code>font-family</code> list, and why? :: A kind of font such as <code>serif</code> or <code>sans-serif</code>, so there's always something suitable if the named fonts are missing.
@card What does <code>line-height: 1.5</code> mean? :: Each line is one and a half times as tall as the font size.
@card How do you stop lines of text from getting too long? :: Give the text a <code>max-width</code> in <code>ch</code>, about <code>60ch</code>.
