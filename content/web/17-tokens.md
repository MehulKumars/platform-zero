---
title: Colours, sizes and themes
goal: Name your design decisions once, reuse them everywhere and switch themes by changing them.
min: 30
needs: web/box-model
---
A clinic's booking page was built by three people over a year. Nothing on it is broken. It still looks a bit off.

@inspect Find what doesn't match
Click the things that should be the same and aren't.
== html
<h2 class="t">Book a visit</h2>
<div class="card a"><h3>Dr. Osei</h3><p>Next free: Tuesday 10:30</p><span class="btn one">Book</span></div>
<div class="card b"><h3>Dr. Lind</h3><p>Next free: Wednesday 09:00</p><span class="btn two">Book</span></div>
<p class="note">Cancel up to a day before, free of charge.</p>
== css
:host { font: 16px/1.5 system-ui; color: #1f2933; }
.t { font-size: 23px; margin: 0 0 14px; }
.card { border: 1px solid #ccd4dd; margin-bottom: 11px; }
.card h3, .card p { margin: 0 0 8px; }
.a { padding: 16px; border-radius: 10px; }
.b { padding: 13px; border-radius: 4px; }
.btn { display: inline-block; color: white; padding: 6px 14px; }
.one { background: #1f5fbf; border-radius: 8px; }
.two { background: #2a6fd6; border-radius: 3px; }
.note { font-size: 15px; color: #52606d; margin: 7px 0 0; }
== issues
.two :: A second, slightly different blue | It's the same action as the first button, so it should be the same colour and shape. Two near-blues look like a mistake.
.b :: A card with its own spacing and corners | 13px against 16px, 4px against 10px. Readers notice the unevenness even if they can't name it.
.note :: A text size that's nearly the body size | 15px beside 16px isn't a level of importance. Use the body size, or a clearly smaller one.
== why
Nobody chose two blues on purpose. Each person typed a value that looked right. The fix is to decide once, give the decision a name, and use the name.
@end
A **design token** is a named design decision, such as "the accent colour" or "a medium gap". In CSS you store one in a **custom property**, a name starting with `--`, and read it with `var()`.

```css
:root { --accent: oklch(0.52 0.17 255); --space-3: 1rem; }
.btn  { background: var(--accent); padding: var(--space-3); }
```

`:root` is the `<html>` element, so everything inside it can read the value. Unlike property names such as `color`, these names are case sensitive: `--Accent` and `--accent` are two different properties.

@web html Name the blue
The same colour is typed three times, slightly differently. Make one `--accent` on `:root` and use it for the button, the link and the card's top border, so that changing that one line changes all three.
== file style.css
body { font: 1rem/1.5 system-ui; color: #1f2933; padding: 1rem; }
.card { border-top: 4px solid #1f5fbf; background: #f2f5f9; padding: 1rem; max-width: 24rem; }
a { color: #2160b8; }
button { background: #2a6fd6; color: white; border: 0; border-radius: 0.5rem; padding: 0.5rem 1rem; font: inherit; }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<article class="card">
  <h2>Dr. Osei</h2>
  <p>Next free: Tuesday 10:30. <a href="#about">About Dr. Osei</a></p>
  <button>Book this time</button>
</article>
== solve style.css
:root { --accent: #1f5fbf; }
body { font: 1rem/1.5 system-ui; color: #1f2933; padding: 1rem; }
.card { border-top: 4px solid var(--accent); background: #f2f5f9; padding: 1rem; max-width: 24rem; }
a { color: var(--accent); }
button { background: var(--accent); color: white; border: 0; border-radius: 0.5rem; padding: 0.5rem 1rem; font: inherit; }
== wrong style.css | the property exists, but the link still has its own typed colour
:root { --accent: #1f5fbf; }
body { font: 1rem/1.5 system-ui; color: #1f2933; padding: 1rem; }
.card { border-top: 4px solid var(--accent); background: #f2f5f9; padding: 1rem; max-width: 24rem; }
a { color: #2160b8; }
button { background: var(--accent); color: white; border: 0; border-radius: 0.5rem; padding: 0.5rem 1rem; font: inherit; }
== goal
== tests
test('--accent is defined on :root', () => {
  expect(css('html', '--accent')).not.toBe('');
});
test('changing --accent changes all three', () => {
  document.documentElement.style.setProperty('--accent', 'rgb(120, 10, 10)');
  const red = 'rgb(120, 10, 10)';
  expect(css('button', 'backgroundColor')).toBe(red);
  expect(css('a', 'color')).toBe(red);
  expect(css('.card', 'borderTopColor')).toBe(red);
});
== hint
Start with `:root { --accent: #1f5fbf; }` at the top of the file.
== hint
Wherever a blue was typed, write `var(--accent)`.
== why
There's now one place to change the brand colour. Custom properties are also live: the browser recalculates when the value changes, which is what makes themes possible.
@end
## Custom properties follow the tree

A custom property is not a find-and-replace rule for your file. It's a real property on real elements. The cascade decides its value on each element, and it's inherited like `color` is.

@quiz What colour is the button?

```css
:root   { --accent: blue; }
.danger { --accent: red; }
button  { background: var(--accent); }
```

```html
<div class="danger"><button>Delete account</button></div>
```

+ Red | The button reads the nearest value above it, which is on `.danger`. One button style, two colours.
- Blue, because `:root` has the highest priority | `:root` is the furthest away. A closer element's own value wins over an inherited one.
- Red, but only if `.danger button` has its own rule | No extra rule is needed. The value is inherited.
@end
@rule How var() gets its value
1. The cascade picks the winning declaration of the custom property on each element. If there's none, the element inherits its parent's value.
2. `var(--x)` is filled in on the element that **uses** it, with that element's value of `--x`.
3. `var(--x, something)` uses `something`, the **fallback**, when `--x` has no value there. Everything after the first comma is the fallback, further commas included.
4. A custom property that's built from another, such as `--b: var(--a)`, is filled in on the element where `--b` is **declared**. Children inherit the finished result.
@end

@quiz No `--font` is set anywhere. What does `font-family: var(--font, Georgia, serif);` become?
- `Georgia` | The fallback doesn't stop at the second comma. That comma belongs to the font list.
+ `Georgia, serif` | Right. Everything after the first comma is the fallback, so a whole font list fits.
- Nothing, because `var()` takes two arguments | It splits only at the first comma, so this is two arguments.

@end

Fallbacks let you write a component that works on its own and can still be adjusted from outside. The component reads a property without ever setting it, so whatever an ancestor sets gets through.

@web html A chip that can be themed
Style `.chip` so that it reads three properties: `--chip-bg`, `--chip-text` and `--accent-soft`. The background is `--chip-bg` if set, otherwise `--accent-soft` if set, otherwise `#dfe7f0`. The text is `--chip-text` if set, otherwise `#1f2933`. The sale area in `page.css` must be able to restyle its chips.
== file chip.css
.chip {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 999px;
}
== lock page.css
body { font: 1rem/1.5 system-ui; padding: 1rem; }
.sale { --chip-bg: #8a1c15; --chip-text: white; }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="chip.css">
<p><span class="chip plain">New in</span></p>
<p class="sale"><span class="chip">Half price</span></p>
== solve chip.css
.chip {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--chip-bg, var(--accent-soft, #dfe7f0));
  color: var(--chip-text, #1f2933);
}
== wrong chip.css | setting the properties on the chip itself, which beats anything inherited from the sale area
.chip {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 999px;
  --chip-bg: #dfe7f0;
  --chip-text: #1f2933;
  background: var(--chip-bg);
  color: var(--chip-text);
}
== wrong chip.css | one fallback only, so a page-wide accent is ignored
.chip {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--chip-bg, #dfe7f0);
  color: var(--chip-text, #1f2933);
}
== tests
test('an ordinary chip uses the built-in colours', () => {
  expect(css('.plain', 'backgroundColor')).toBe('rgb(223, 231, 240)');
  expect(css('.plain', 'color')).toBe('rgb(31, 41, 51)');
});
test('the sale area restyles its chip', () => {
  expect(css('.sale .chip', 'backgroundColor')).toBe('rgb(138, 28, 21)');
  expect(css('.sale .chip', 'color')).toBe('rgb(255, 255, 255)');
});
test('a page-wide soft accent reaches ordinary chips only', () => {
  document.documentElement.style.setProperty('--accent-soft', 'rgb(1, 100, 2)');
  expect(css('.plain', 'backgroundColor')).toBe('rgb(1, 100, 2)');
  expect(css('.sale .chip', 'backgroundColor')).toBe('rgb(138, 28, 21)');
});
== hint
Don't declare `--chip-bg` anywhere in `chip.css`. Only read it.
== hint
A fallback can be another `var()`, with its own fallback inside.
== why
A value set on the chip itself always beats an inherited one, however weak the selector. Keeping the default inside `var()` leaves the property free for the page to set.
@end

## Built from another token

Rule 4 has a consequence that's easy to miss.

@web html The button that stayed blue
The charity section sets its own `--brand`, but its button stays blue. Fix it so that any element can set `--brand` and the buttons inside follow. The `.quiet` button must keep its grey.
== file style.css
:root {
  --brand: #1f5fbf;
  --button-bg: var(--brand);
}
.charity { --brand: #1f6f43; }
.quiet { --button-bg: #52606d; }
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; color: white; border: 0; border-radius: 8px; padding: 8px 14px; background: var(--button-bg); }
== lock index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<p><button class="shop">Buy</button> <button class="quiet">Later</button></p>
<section class="charity"><button class="give">Donate</button></section>
== solve style.css
:root {
  --brand: #1f5fbf;
}
.charity { --brand: #1f6f43; }
.quiet { --button-bg: #52606d; }
body { font: 1rem/1.5 system-ui; padding: 1rem; }
button { font: inherit; color: white; border: 0; border-radius: 8px; padding: 8px 14px; background: var(--button-bg, var(--brand)); }
== wrong style.css | repeating the line for this one section, so the next section has the same bug
:root {
  --brand: #1f5fbf;
  --button-bg: var(--brand);
}
.charity { --brand: #1f6f43; --button-bg: var(--brand); }
.quiet { --button-bg: #52606d; }
button { color: white; background: var(--button-bg); }
== wrong style.css | reading the brand directly, which loses the quiet button's own colour
:root {
  --brand: #1f5fbf;
}
.charity { --brand: #1f6f43; }
.quiet { --button-bg: #52606d; }
button { color: white; background: var(--brand); }
== tests
const bg = (el) => css(el, 'backgroundColor');
test('the shop button is blue and the donate button green', () => {
  expect(bg('.shop')).toBe('rgb(31, 95, 191)');
  expect(bg('.give')).toBe('rgb(31, 111, 67)');
});
test('the quiet button stays grey', () => {
  expect(bg('.quiet')).toBe('rgb(82, 96, 109)');
});
test('a new section that only sets --brand works too', () => {
  const s = document.createElement('section');
  s.style.setProperty('--brand', 'rgb(120, 10, 10)');
  s.innerHTML = '<button>New</button>';
  document.body.append(s);
  expect(bg(s.firstChild)).toBe('rgb(120, 10, 10)');
});
== hint
Where is `--button-bg: var(--brand)` filled in? On `:root`, where `--brand` is still blue. Every element inherits that finished blue.
== hint
Delete that line and let the button choose: its own `--button-bg`, and if there's none, `--brand`.
== why
The fallback is worked out on the button, where `--brand` has the section's value. A token that must follow local changes has to be resolved at the place of use.
@end

## When the value is wrong

Normally, if you write nonsense such as `color: 16px`, the browser drops that line while reading the file, and an earlier `color` declaration still applies. A `var()` can't be checked that early.

@walk css A size used as a colour
The paragraph sits inside a `body` whose text is green.
== code
:root { --c: 16px; }
body  { color: green; }
p     { color: blue; }
p     { color: var(--c); }
== step 4
| winner = color: var(--c)
While reading the file the browser can't know what `--c` will be, so it accepts the line. The two `p` rules are equally specific, and the later one wins.
== step 3
| blue = discarded
The cascade is over before any value is filled in. The losing `blue` is gone.
== step 1 4
| filled in = color: 16px
Now `var()` is replaced on the paragraph. `16px` is not a colour.
== step 2
| ask: What colour is the paragraph? :: green | blue | black
| result = green
The declaration is **invalid at computed-value time**. The property then acts as if it had been set to `unset`. `color` is inherited, so the paragraph takes the green of `body`.
@end

@quiz `.box { width: 200px; width: var(--w); }` and `--w` is `red`. How wide is the box, if it's a `div` in a wide page?
- 200px | That's what happens if you type `width: red`, because that line is dropped early. The `var()` line was accepted, and it won.
+ As wide as its container allows, because `width` becomes `auto` | Right. `width` isn't inherited, so it gets its initial value.
- As wide as its parent's `width` value | Only inherited properties take from the parent, and `width` isn't one.

@end

@why Why it doesn't fall back to the earlier line
The browser can't check a custom property until something uses it. By then the cascade has finished and the losing declarations have been thrown away, so there's nothing to go back to. The fallback in `var()` doesn't help either: it's for a property with **no** value, and `16px` is a value.
@end

@deep Giving a custom property a type
`@property` registers a custom property, with a type, whether it's inherited and a starting value.

```css
@property --gap {
  syntax: "<length>";
  inherits: false;
  initial-value: 8px;
}
```

Now `--gap: banana` is rejected for this property and the element gets 8px (or the parent's value, if `inherits` is true). Because the browser knows it's a length, it can also animate it smoothly, which it can't do with an untyped property.

One limit of `var()` to know: it can't be used in a media query's condition. `@media (width >= var(--bp))` never works, because a query doesn't belong to any element that could supply the value.
@end

## Colour and size scales

`oklch(lightness chroma hue)` describes a colour the way you'd adjust it: how light (0 to 1), how intense (0 is grey), and which hue (an angle from 0 to 360). Equal lightness numbers look about equally light across hues, which older notations don't promise. So you can make a matching set by changing one number.

@demo html Same lightness, different hue
Change the lightness of every swatch from `0.55` to `0.9`, then change the text colour to suit.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font: 1rem/1.5 system-ui; display: flex; flex-wrap: wrap; gap: 0.5rem; }
  b { padding: 1rem 1.5rem; border-radius: 0.5rem; color: white; }
</style>
<b style="background: oklch(0.55 0.13 250)">Info</b>
<b style="background: oklch(0.55 0.13 150)">Saved</b>
<b style="background: oklch(0.55 0.13 30)">Failed</b>
== tests
test('all three are drawn in oklch', () => {
  for (const b of $$('b')) expect(css(b, 'backgroundColor')).toContain('oklch');
});
== why
Keep lightness and intensity, turn the hue, and you get a set that belongs together.
@end
Sizes work the same way. A **type scale** is a short list of sizes, each clearly bigger than the last, such as 1, 1.25, 1.563 and 1.953rem, each 1.25 times the one before. A **space scale** is a list like 4, 8, 12, 16, 24, 32 and 48px. Choosing from a short list is faster than inventing a number, and the page looks deliberate.

@sort Is the name about what the colour is, or what it's for?
== buckets
Raw palette: what it is
Token with a job: what it's for
== items
1 --blue-600 | Says nothing about where to use it.
2 --color-action | Buttons and links. A rebrand can make it green and the name still holds.
1 --grey-100 | A shade. In a dark theme it stays light grey, which is wrong for a background.
2 --color-surface | The background of a card, whatever colour that is today.
2 --color-text-quiet | Secondary text. Themes can give it any value that's readable.
== why
Components should use the job names. The raw palette sits behind them, and a theme changes which shade each job points to.
@end
## A theme that switches

`light-dark(a, b)` gives colour `a` when the element's `color-scheme` is light and `b` when it's dark. With `color-scheme: light dark`, the reader's system setting decides. Set it to `light` or `dark` and you decide.

@web html Light, dark and system
The three choices already set `data-theme` on `<html>`. Write the CSS: give `--surface` and `--text` a light and a dark value, follow the system by default, and obey the choice when there is one. Use `color-scheme` and `light-dark()`, which are explained just above. Text must stay readable in both.
== file style.css
:root {
  --surface: white;
  --text: #1f2933;
}
body { margin: 0; min-height: 100dvh; padding: 1rem; font: 1rem/1.5 system-ui; background: var(--surface); color: var(--text); }
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<fieldset>
  <legend>Theme</legend>
  <label><input type="radio" name="theme" value="system" checked> System</label>
  <label><input type="radio" name="theme" value="light"> Light</label>
  <label><input type="radio" name="theme" value="dark"> Dark</label>
</fieldset>
<p>Your appointment is on Tuesday at 10:30.</p>
<script src="theme.js"></script>
== lock theme.js
for (const radio of document.querySelectorAll('input[name="theme"]')) {
  radio.addEventListener('change', () => {
    if (radio.value === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = radio.value;
  });
}
== solve style.css
:root {
  color-scheme: light dark;
  --surface: light-dark(white, oklch(0.2 0.02 255));
  --text: light-dark(#1f2933, oklch(0.93 0.01 255));
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
body { margin: 0; min-height: 100dvh; padding: 1rem; font: 1rem/1.5 system-ui; background: var(--surface); color: var(--text); }
== wrong style.css | only the background got a dark value, so dark text sits on a dark page
:root {
  color-scheme: light dark;
  --surface: light-dark(white, oklch(0.2 0.02 255));
  --text: #1f2933;
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
body { margin: 0; min-height: 100dvh; padding: 1rem; font: 1rem/1.5 system-ui; background: var(--surface); color: var(--text); }
== wrong style.css | the system setting is ignored because color-scheme never offers both
:root {
  --surface: light-dark(white, oklch(0.2 0.02 255));
  --text: light-dark(#1f2933, oklch(0.93 0.01 255));
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
body { margin: 0; min-height: 100dvh; padding: 1rem; font: 1rem/1.5 system-ui; background: var(--surface); color: var(--text); }
== tests
const lum = (colour) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = colour; c.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const back = () => lum(css('body', 'backgroundColor'));
const contrast = () => { const [hi, lo] = [back(), lum(css('body', 'color'))].sort((a, b) => b - a); return (hi + 0.05) / (lo + 0.05); };
test('follows the system setting until someone chooses', () => {
  const scheme = css('html', 'colorScheme');
  expect(scheme).toContain('light');
  expect(scheme).toContain('dark');
});
test('Dark gives a dark page with readable text', async () => {
  await user.click(screen.getByLabelText('Dark'));
  expect(back()).toBeLessThan(0.1);
  expect(contrast()).toBeGreaterThanOrEqual(4.5);
});
test('Light gives a light page with readable text', async () => {
  await user.click(screen.getByLabelText('Dark'));
  await user.click(screen.getByLabelText('Light'));
  expect(back()).toBeGreaterThan(0.7);
  expect(contrast()).toBeGreaterThanOrEqual(4.5);
});
== hint
`color-scheme: light dark;` on `:root`, then `light-dark(white, #111827)` as the value of `--surface`.
== hint
Two more rules: `:root[data-theme="dark"] { color-scheme: dark; }` and the same for light.
== why
The colours are written once, as pairs. Switching theme changes one property, `color-scheme`, which also turns the browser's own form controls and scrollbars dark.
@end
@ask
? Is dark mode the light colours inverted?
No. Pure white on pure black glares, and bright colours seem to vibrate on dark backgrounds. Use a very dark grey, off-white text and slightly less intense accents, then check contrast again.
? How many tokens do I need?
Fewer than you think. A handful of colours by job, five to seven sizes and a space scale cover most sites. Add one when a real need appears twice.
? How do I remember the choice after a reload?
Save it with `localStorage` in JavaScript and apply it before the page is drawn, or the wrong theme flashes first. The browser line covers storage.
@end

@card Where is a <code>var()</code> filled in? :: On the element that declares the property using it. So <code>--b: var(--a)</code> on :root is fixed there, and children inherit the result.
@card What happens when a <code>var()</code> gives a value the property can't take? :: The property acts as unset: inherited or initial. It doesn't fall back to an earlier declaration.
@card Why name a colour <code>--color-surface</code> and not <code>--white</code>? :: The name says the job, so a theme can change the value without the name turning into a lie.
