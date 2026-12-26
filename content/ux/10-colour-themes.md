---
title: Palettes and dark themes
goal: Build a palette of tonal steps, name colours by job, and make a dark theme that stays readable.
min: 30
needs: ux/colour, ux/type
---
A climbing gym's app has 14 blues. Each was picked on the day someone needed "a slightly lighter one". Now the gym wants a dark mode, and nobody can say which of the 14 should change into what.

A **palette** is the fixed set of colours a product is allowed to use. It usually has neutrals in 8 to 10 steps, from nearly white to nearly black, one accent in a similar run of steps, and a few status colours with two or three steps each. A **tonal step** is one version of a hue at one lightness.

## Build steps by lightness

To make ten blues that are evenly spaced, you need a way of writing colour where equal numbers look equal. HSL can't do that, as you saw with yellow and blue. CSS also has `oklch(L C H)`:

- **L** is perceived lightness, from 0 (black) to 1 (white).
- **C** is chroma, how vivid. 0 is grey, and real colours stay under about 0.4.
- **H** is the hue as an angle. Around 255 is blue, around 25 is red.

@demo html Two rainbows at one "lightness"
Each row keeps its lightness fixed and changes only the hue. Tick Grey and compare how even the two rows are. Then drag the slider, which sets L for the top row.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label><input type="checkbox" id="grey"> Grey</label>
  <label>OKLCH lightness <input type="range" id="l" min="0.3" max="0.95" step="0.05" value="0.75"> <output id="out">0.75</output></label>
  <p>oklch, same L</p>
  <div class="row ok"><i style="--h:30"></i><i style="--h:90"></i><i style="--h:150"></i><i style="--h:210"></i><i style="--h:270"></i><i style="--h:330"></i></div>
  <p>hsl, same lightness</p>
  <div class="row hs"><i style="--h:0"></i><i style="--h:60"></i><i style="--h:120"></i><i style="--h:180"></i><i style="--h:240"></i><i style="--h:300"></i></div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
:root { --l: 0.75; }
body { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
label { display: block; }
p { margin: 14px 0 4px; }
.row { display: flex; gap: 4px; }
i { flex: 1; height: 56px; }
.ok i { background: oklch(var(--l) 0.11 var(--h)); }
.hs i { background: hsl(var(--h) 100% 50%); }
body:has(#grey:checked) .row { filter: grayscale(1); }
== file app.js
document.getElementById('l').addEventListener('input', (event) => {
  document.documentElement.style.setProperty('--l', event.target.value);
  document.getElementById('out').textContent = event.target.value;
});
== tests
test('the slider changes the top row only', () => {
  const top = css('.ok i', 'backgroundColor');
  const bottom = css('.hs i', 'backgroundColor');
  fireEvent.input($('#l'), { target: { value: '0.4' } });
  expect(css('.ok i', 'backgroundColor')).not.toBe(top);
  expect(css('.hs i', 'backgroundColor')).toBe(bottom);
});
== why
In grey, the top row is close to one even band and the bottom row jumps from pale to dark. So in OKLCH you can decide the lightness of a step once and reuse it for every hue.
@end

A screen can't show every colour you can write. If a light or dark step asks for more chroma than the screen has, the browser shows a near colour that fits, so lower C at the ends of the ramp.

@walk text One blue, from 50 to 900
A run of steps is often numbered 50, 100, 200 and so on to 900, lightest first. The hue stays at 255.
== step
| row Steps: 50 | 900
| blue-50 = oklch(0.97 0.015 255)
| blue-900 = oklch(0.30 0.09 255)
Fix the two ends first: a tint pale enough to sit behind text, and a shade dark enough to be text. Both have little chroma, because very light and very dark colours can't be vivid on a screen.
== step
| blue-500 = oklch(0.62 0.17 255)
| row Steps: 50 | 500 | 900
The middle gets the most chroma. This is the blue people would call "our blue".
== step
| row Steps: 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
| L = .97 .93 .87 .79 .70 .62 .54 .46 .38 .30
Fill the gaps with L falling in steps of 0.08 through the middle. The steps are smaller at the pale end, where backgrounds need fine differences.
== step
| blue-500 on white = 3.7 to 1
| blue-600 on white = 5.1 to 1
| ask: Which of the two can be a text link on a white page? :: 600 | 500 | both
Now measure. 600 is the first step that reaches 4.5 on white, so links and filled buttons with white labels start there. 500 is still fine for large text and borders.
@end

## Names by job, pointing at steps

`blue-600` says what a colour looks like. A screen needs to say what a colour is for. So there's a second layer of names, called **semantic** names: `surface` (the page behind everything), `surface-raised` (cards and menus), `text`, `text-muted`, `border`, `action`, `on-action` (the label on a filled button) and `danger`.

Components use only the semantic names. Each theme says which step every name points at.

@fill js Point the names at steps
In the light theme, the action colour is the first blue that reaches 4.5 on white, with a white label. In the dark theme it's a lighter blue, with a very dark blue label.
== code
const blue = { 300: "#8fbefa", 500: "#3186e9", 600: "#106dce", 900: "#062d59" };
const light = { action: blue[ [[600]] ], onAction: "#ffffff" };
const dark = { action: blue[ [[300]] ], onAction: blue[ [[900]] ] };
console.log(light.action, dark.action, dark.onAction);
== output
#106dce #8fbefa #062d59
== why
The names `action` and `onAction` are the same in both themes. Only what they point at differs, so no button style has to know which theme is on.
@end

## Dark is its own design

Inverting every colour turns a calm blue into orange, a photo into a negative and a shadow into a glow. A dark theme chooses each value again. These are habits that work, and you still measure each one:

- Use a very dark grey for the page, such as `#14171d`, rather than pure black.
- Use off-white text, since pure white on near black is harsh for long reading.
- Make raised surfaces **lighter** than the page. Shadows hardly show on a dark background, so lightness has to say "this is on top".
- Use lighter, less saturated accents. A deep vivid blue has too little contrast on dark grey.

@walk css Moving a card to dark, one name at a time
== code
--surface: #ffffff -> #14171d;
--surface-raised: #f1f4f8 -> #1e232b;
--text: #1f2933 -> #dce0e5;
--text-muted: #556070 -> #a2a8b2;
--action: #106dce -> #8fbefa;
--on-action: #ffffff -> #062d59;
== step 1 2
| page = #14171d
| card = #1e232b
The page goes dark grey. The card was slightly darker than the page in light. In dark it becomes slightly lighter, because it sits on top.
== step 3 4
| text on card = 11.9 to 1
| muted on card = 6.6 to 1
Text flips to off-white and muted text to a mid grey. Keeping the light theme's muted `#556070` would give 2.5 on the card.
== step 5
| old action on card = 3.1 to 1
| new action on card = 8.2 to 1
| ask: The button is now pale blue. What happens to its white label? :: It fails, at about 1.9 | It still passes | White always passes on blue
The accent has to move to a lighter step, here blue 300.
== step 6
| label on button = 7.2 to 1
So the label changes too, to blue 900. This is why `on-action` needs its own name.
@end

@code js Check every pair
A theme is an object of named colours. `pairs` lists what has to be readable, as `[foreground, background, minimum]`. Finish `failures` so it returns a string such as `"text-muted on surface"` for each pair that falls short, in the order given.
== starter
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function failures(theme, pairs) {
  return [];
}
== solution
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function failures(theme, pairs) {
  return pairs
    .filter(([fg, bg, min]) => contrast(theme[fg], theme[bg]) < min)
    .map(([fg, bg]) => `${fg} on ${bg}`);
}
== tests
const pairs = [["text", "surface", 4.5], ["text-muted", "surface", 4.5], ["on-action", "action", 4.5], ["border", "surface", 3]];
const light = { surface: "#ffffff", text: "#1f2933", "text-muted": "#556070", action: "#106dce", "on-action": "#ffffff", border: "#7b8794" };
const halfDone = { surface: "#14171d", text: "#dce0e5", "text-muted": "#556070", action: "#8fbefa", "on-action": "#ffffff", border: "#39414d" };
check("a good theme has no failures", failures(light, pairs), []);
check("a half-made dark theme", failures(halfDone, pairs), ["text-muted on surface", "on-action on action", "border on surface"]);
check("a border only needs 3", failures({ surface: "#ffffff", border: "#8a94a3" }, [["border", "surface", 3]]), []);
check("the same colour as text does not", failures({ surface: "#ffffff", text: "#8a94a3" }, [["text", "surface", 4.5]]), ["text on surface"]);
== hint
The pair holds names, so look each one up: `theme[fg]`.
== hint
`pairs.filter(...)` keeps the pairs where the contrast is below `min`, and `.map(...)` turns each into the string.
== wrong
function contrast(one, two) { return 21; }
function failures(theme, pairs) {
  return pairs.filter(([fg, bg]) => theme[fg] === theme[bg]).map(([fg, bg]) => `${fg} on ${bg}`);
}
== why
Run a check like this whenever a token changes. It catches the pair that nobody happened to look at.
@end

## Following the reader's choice

Phones and computers have a system setting for dark mode, and CSS can read it with `@media (prefers-color-scheme: dark)`. Add `color-scheme: light dark` or `color-scheme: dark` so that the browser draws its own parts, such as scrollbars and form controls, to match. Offer a switch in your product too, and let an explicit choice beat the system setting:

```css
:root { --surface: #ffffff; --text: #1f2933; color-scheme: light; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --surface: #14171d; --text: #dce0e5; color-scheme: dark; }
}
:root[data-theme="dark"] { --surface: #14171d; --text: #dce0e5; color-scheme: dark; }
```

@why Why offer a choice at all
Research that Nielsen Norman Group reviewed found that people with normal vision usually read better in light mode, especially small text. Some people with cloudy vision, for example from cataracts, read faster in dark mode, and many people prefer it at night. Some say bright text on black seems to glow or smear for them. That's often blamed on astigmatism, but treat the link as unconfirmed. No single theme is best for everyone, so the reader decides.
@end

@spot css Dark mode is on, and one heading has vanished. Which line?
== code
:root { --surface: #ffffff; --text: #1f2933; --title: #233147; }  ~~ Raw values belong here, where the names are defined.
:root[data-theme="dark"] { --surface: #14171d; --text: #dce0e5; --title: #c9d7ee; }  ~~ The dark values of the same three names.
body { background: var(--surface); color: var(--text); }  ~~ Uses names, so it follows the theme.
h1 { color: var(--title); }  ~~ A name with a value in each theme.
.card h2 { color: #233147; } /*!!*/
== why
The value was typed straight into a component, so no theme can change it. Dark navy on dark grey is about 1.4 to 1. In a themed product, a hex code outside the token definitions is a bug waiting for the other theme.
@end

@web html Fix the light theme, then add a dark one
In a yoga studio's class card, the small text is too pale and the button's label is hard to read. Fix the values in `style.css`, then fill in the dark block so ticking **Dark** works. Change values only.
== file style.css
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #a9b2bd;
  --accent: #f2b705;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label><input type="checkbox" id="dark"> Dark</label>
  <h1>Morning stretch</h1>
  <p class="muted">Tuesdays 07:30, studio 2, 6 places left</p>
  <button>Book a place</button>
</body>
</html>
== solve style.css
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #556070;
  --accent: #233147;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
  --page: #14171d;
  --text: #dce0e5;
  --muted: #a2a8b2;
  --accent: #f4ca5d;
  --on-accent: #151d2b;
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== wrong style.css | swapping the background and text but keeping the light theme's grey and button
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #556070;
  --accent: #233147;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
  --page: #14171d;
  --text: #dce0e5;
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== tests
const lum = (rgb) => {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const painted = (colour) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext('2d');
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 1, 1);
  return `rgb(${[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).join(',')})`;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(painted(a)), lum(painted(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const readable = () => {
  const page = css('body', 'backgroundColor');
  expect(ratio(css('h1', 'color'), page), 'The heading').toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('.muted', 'color'), page), 'The small grey text').toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('button', 'color'), css('button', 'backgroundColor')), 'The button label').toBeGreaterThanOrEqual(4.5);
};
test('everything can be read in the light theme', () => {
  readable();
});
test('ticking Dark gives a dark page that can be read', async () => {
  await user.click(screen.getByLabelText('Dark'));
  expect(lum(painted(css('body', 'backgroundColor')))).toBeLessThan(0.05);
  readable();
});
== hint
The light button can be a deep colour with white text, or keep the yellow and use dark text.
== hint
In the dark block, give all five names new values. The grey needs to be lighter than in the light theme, and so does the button.
== why
You changed values and no rules. That's what names by job buy you.
@end

## Put the whole unit together

Space, type, colour and themes meet on one page. Work in this order: type, then space, then colour in light, then colour in dark.

@web html Restyle the library's events page
The page has four text sizes that are nearly alike, the same gap everywhere and faint grey text. Restyle it from the tokens at the top of `style.css`. Ticking **Dark** must give a readable dark theme with cards lighter than the page.
== file style.css
:root {
  --page: #ffffff;
  --card: #ffffff;
  --text: #444c56;
  --muted: #a0a8b3;
  --action: #5fa1f3;
  --on-action: #ffffff;
}
:root:has(#dark:checked) {
}

body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: var(--page); color: var(--text); }
h1 { font-size: 19px; margin: 12px 0; }
h2 { font-size: 17px; margin: 12px 0; }
p { font-size: 14px; line-height: 1.1; margin: 12px 0; }
.meta { font-size: 13px; color: var(--muted); }
article { background: var(--card); border: 1px solid #ccd4dd; border-radius: 8px; padding: 4px 8px; margin: 12px 0; }
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: var(--action); color: var(--on-action); }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <label><input type="checkbox" id="dark"> Dark</label>
  <main>
    <h1>This week at the library</h1>
    <article>
      <h2>Repair café</h2>
      <p class="meta">Saturday 10:00, ground floor</p>
      <p>Bring one broken thing that you can carry, and a volunteer will try to mend it with you. Lamps, toys and clothes are welcome.</p>
      <button>Save a place</button>
    </article>
    <article>
      <h2>Reading hour</h2>
      <p class="meta">Sunday 15:00, children's room</p>
      <p>Stories read aloud for ages three to six, followed by drawing. A grown-up stays in the room.</p>
      <button>Save a seat</button>
    </article>
  </main>
</body>
</html>
== solve style.css
:root {
  --page: #ffffff;
  --card: #f1f4f8;
  --text: #1f2933;
  --muted: #556070;
  --action: #106dce;
  --on-action: #ffffff;
}
:root:has(#dark:checked) {
  --page: #14171d;
  --card: #1e232b;
  --text: #dce0e5;
  --muted: #a2a8b2;
  --action: #8fbefa;
  --on-action: #062d59;
  color-scheme: dark;
}

body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: var(--page); color: var(--text); }
main { max-width: 36rem; }
h1 { font-size: 1.563rem; line-height: 1.2; margin: 16px 0 24px; }
h2 { font-size: 1.25rem; line-height: 1.2; margin: 0 0 4px; }
p { font-size: 1rem; line-height: 1.5; margin: 0 0 12px; }
.meta { color: var(--muted); }
article { background: var(--card); border: 1px solid #ccd4dd; border-radius: 8px; padding: 16px; margin: 0 0 24px; }
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: var(--action); color: var(--on-action); }
== wrong style.css | tidying type, space and the light colours but leaving the dark block empty
:root {
  --page: #ffffff;
  --card: #f1f4f8;
  --text: #1f2933;
  --muted: #556070;
  --action: #106dce;
  --on-action: #ffffff;
}
:root:has(#dark:checked) {
}

body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: var(--page); color: var(--text); }
main { max-width: 36rem; }
h1 { font-size: 1.563rem; line-height: 1.2; margin: 16px 0 24px; }
h2 { font-size: 1.25rem; line-height: 1.2; margin: 0 0 4px; }
p { font-size: 1rem; line-height: 1.5; margin: 0 0 12px; }
.meta { color: var(--muted); }
article { background: var(--card); border: 1px solid #ccd4dd; border-radius: 8px; padding: 16px; margin: 0 0 24px; }
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: var(--action); color: var(--on-action); }
== goal
== tests
const painted = (colour) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext('2d');
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
};
const lum = (colour) => {
  const [r, g, b] = painted(colour).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const behind = (el) => {
  for (let x = el; x; x = x.parentElement) {
    const c = css(x, 'backgroundColor');
    if (c !== 'rgba(0, 0, 0, 0)') return c;
  }
  return 'rgb(255, 255, 255)';
};
const readable = () => {
  for (const el of $$('h1, h2, p, button')) {
    const [hi, lo] = [lum(css(el, 'color')), lum(behind(el))].sort((a, b) => b - a);
    expect((hi + 0.05) / (lo + 0.05), `"${el.textContent.trim().slice(0, 24)}" is hard to read`).toBeGreaterThanOrEqual(4.5);
  }
};
const size = (el) => parseFloat(css(el, 'fontSize'));
test('three clear text sizes at most, and paragraphs at 16px or more', () => {
  const sizes = [...new Set($$('h1, h2, p').map(size))].sort((a, b) => a - b);
  expect(sizes.length).toBeLessThanOrEqual(3);
  expect(Math.min(...$$('p').map(size))).toBeGreaterThanOrEqual(16);
  for (let i = 1; i < sizes.length; i++) expect(sizes[i] / sizes[i - 1], 'Two sizes are too close to tell apart').toBeGreaterThanOrEqual(1.15);
});
test('paragraphs have open lines and a reading width', () => {
  for (const p of $$('p')) expect(parseFloat(css(p, 'lineHeight')) / size(p)).toBeGreaterThanOrEqual(1.4);
  expect(rect('p').width).toBeLessThanOrEqual(640);
});
test('the gap between cards is larger than the gaps inside one', () => {
  const [one, two] = $$('article');
  const between = rect(two).top - rect(one).bottom;
  const inside = rect(one.querySelector('.meta')).top - rect(one.querySelector('h2')).bottom;
  expect(between).toBeGreaterThan(inside);
  expect(between).toBeGreaterThanOrEqual(16);
});
test('everything can be read in the light theme', () => {
  readable();
});
test('the dark theme is readable, with cards lighter than the page', async () => {
  await user.click(screen.getByLabelText('Dark'));
  expect(lum(css('body', 'backgroundColor'))).toBeLessThan(0.05);
  expect(lum(css('article', 'backgroundColor'))).toBeGreaterThan(lum(css('body', 'backgroundColor')));
  readable();
});
== hint
Sizes: 1rem for paragraphs, 1.25rem for card headings, about 1.6rem for the title. Give `main` a `max-width`.
== hint
Make the gaps between lines inside a card small (4 to 12px) and space between cards larger (24px). Then darken `--muted` and `--action` for light.
== hint
In the dark block give all six names new values: a dark grey page, a slightly lighter card, off-white text, a mid grey, a pale blue button and a very dark label.
== why
Every choice here has a rule you can say out loud: sizes from a scale, gaps that show grouping, pairs that measure at least 4.5, and one set of names with two sets of values.
@end

@ask
? Do I need ten steps for every colour?
No. Neutrals use most of them. A status colour often needs three: a pale background, a middle for borders and icons, and a dark one for text.
? Should the dark theme ship with the first version?
Only if you'll test it. But name colours by job from the first day, because that's what makes a second theme a short task later.
@end

@card Why use OKLCH to build colour steps? :: Its L is perceived lightness, so equal L looks about equally light across hues.
@card What two layers of colour names does a themable product have? :: Steps named by look, such as blue-600, and semantic names by job that point at them.
@card In a dark theme, how does a raised surface show that it's on top? :: It's lighter than the page, because shadows hardly show.
@card Why does an accent usually need a different step in a dark theme? :: A deep colour has too little contrast on a dark background, so a lighter one is needed, with a dark label.
