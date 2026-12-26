---
title: Change the look in one place
goal: Name your colours and spaces once, and give the page a dark theme.
min: 15
v: 2
---
Saltwater Baths is an outdoor pool by the sea. Its page has one blue, and that blue is typed all over the style sheet. On Monday the manager says: we're painting the changing huts green, make the website match.

@see css One blue, typed three times
h1 {
  color: #14617a;
}
a {
  color: #14617a;
}
button {
  color: white;
  background-color: #14617a;
}
== html
<h1>Saltwater Baths</h1>
<p>Open every day. <a href="#times">See the tide times</a>.</p>
<button>Book a swim</button>
== style
body { font-family: system-ui, sans-serif; line-height: 1.5; }
button { border: 0; border-radius: 8px; padding: 8px 14px; }
@end

@quiz The real style sheet has 40 rules that use this blue. What's the risk in changing them by hand?
+ You miss one, or mistype one, and the page ends up with two colours | Right. Nothing warns you. A missed line stays blue until somebody notices.
- The browser stops reading the style sheet after too many changes | A browser reads a style sheet of any length. The trouble is on your side.
- A colour can only be changed in the first rule that uses it | Every rule has its own copy, and each can be changed. That's the problem: each must be.

@end

## Name a value once

CSS lets you give a value a name, and then use the name wherever you want the value. To change the colour, you change one line.

@anatomy css A name, and a place that uses it
:root { --brand: #14617a; }
h1 { color: var(--brand); }
== part :root :: Root | A selector for the outermost element of the page, `<html>`.
== part --brand :: Name | You make it up. It must start with two dashes.
== part #14617a :: Value | What the name stands for.
== part var(--brand) :: Use | `var()` means: put the value of this name here.
@end

A name you make up like this is called a **custom property**. It goes inside braces, like any declaration.

@word custom property, custom properties :: A value with a name you choose, such as `--brand: teal;`, that other rules read with `var(--brand)`.

### Why it goes on `:root`

A custom property is handed down from parents to children, as `color` is. Every element on the page is inside `<html>`, so a name declared on `:root` can be used anywhere.

@pic One name at the top reaches everything
<svg viewBox="0 0 460 220">
  <rect class="main" x="130" y="12" width="200" height="50" rx="8"/>
  <text class="code" x="230" y="34">:root</text>
  <text class="code" x="230" y="54">--brand: teal</text>
  <path d="M230 62v32M80 94h300M80 94v30M230 94v30M380 94v30"/>
  <rect class="box" x="30" y="124" width="100" height="44" rx="8"/>
  <text class="code" x="80" y="151">h1</text>
  <rect class="box" x="180" y="124" width="100" height="44" rx="8"/>
  <text class="code" x="230" y="151">a</text>
  <rect class="box" x="330" y="124" width="100" height="44" rx="8"/>
  <text class="code" x="380" y="151">button</text>
  <text class="soft" x="230" y="202">Each can read var(--brand)</text>
</svg>
== alt
The root element holds --brand. Below it, a heading, a link and a button can all read it.
@end

@web html Give the blue a name
Make one custom property called `--brand` on `:root`, with the value `#14617a`. Then use `var(--brand)` in the three places where the blue is typed.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saltwater Baths</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saltwater Baths</h1>
    <p>Open every day. <a href="#times">See the tide times</a>.</p>
    <button>Book a swim</button>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
h1 { color: #14617a; }
a { color: #14617a; }
button { color: white; background-color: #14617a; border: 0; border-radius: 8px; padding: 8px 14px; }
== solve style.css
:root { --brand: #14617a; }
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
h1 { color: var(--brand); }
a { color: var(--brand); }
button { color: white; background-color: var(--brand); border: 0; border-radius: 8px; padding: 8px 14px; }
== wrong style.css | the name was made, but the link still has its own typed colour
:root { --brand: #14617a; }
h1 { color: var(--brand); }
a { color: #14617a; }
button { color: white; background-color: var(--brand); }
== tests
test('--brand is declared on :root', () => {
  expect(css('html', '--brand'), 'There is no --brand on :root yet').not.toBe('');
});
test('changing --brand changes the heading, the link and the button', () => {
  const green = 'rgb(20, 110, 60)';
  document.documentElement.style.setProperty('--brand', green);
  expect(css('h1', 'color')).toBe(green);
  expect(css('a', 'color')).toBe(green);
  expect(css('button', 'backgroundColor')).toBe(green);
});
== hint
Start the file with `:root { --brand: #14617a; }`
== hint
Each `#14617a` further down becomes `var(--brand)`.
== why
The colour now lives in one line. When the huts turn green, you edit that line and the heading, the link and the button follow.
@end

@spot css The link should be in the pool's blue, and it isn't. Which line is wrong?
== code
:root { --brand: #14617a; }  ~~ Declares the name correctly, with two dashes and a value.
h1 { color: var(--brand); }  ~~ Reads the name through `var()`, as it should.
a { color: --brand; }  /*!!*/
== why
A name by itself isn't a value. It has to be `var(--brand)`. The browser can't read `color: --brand`, so it skips the declaration and the link keeps its usual colour.
@end

## Name the job, not the colour

You could have called it `--blue`. Then the huts turn green, and you have a line that says `--blue: green;`. So name a value after what it's **for**.

@pic Each part asks for a job
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="120" height="44" rx="8"/>
  <text x="70" y="48">heading</text>
  <rect class="box" x="10" y="74" width="120" height="44" rx="8"/>
  <text x="70" y="102">link</text>
  <rect class="box" x="10" y="128" width="120" height="44" rx="8"/>
  <text x="70" y="156">button</text>
  <path d="M130 42L190 96M130 96h60M130 150L190 96"/>
  <rect class="main" x="190" y="74" width="120" height="44" rx="8"/>
  <text class="code" x="250" y="101">--brand</text>
  <path d="M310 96h50"/>
  <rect class="mark" x="360" y="74" width="90" height="44" rx="8"/>
  <text class="code" x="405" y="101">#14617a</text>
</svg>
== alt
The heading, the link and the button all point to the name --brand, and only that name points to a colour value.
@end

### Spaces too

Colours aren't the only values that repeat. Gaps, padding and corner sizes do as well. A short list of space sizes makes a page look planned.

```css
:root {
  --brand: #14617a;
  --ink: #1c2b33;
  --paper: #ffffff;
  --space-s: 0.5rem;
  --space-m: 1rem;
  --space-l: 2rem;
}
```

`--ink` is the colour of the text and `--paper` is the colour behind it. Each name records one decision about the design, made once.

@sort A rebrand is coming. Which names will still make sense afterwards?
== buckets
Says the job
Says the look
== items
1 --brand | It stays true whatever colour the company picks.
2 --blue | It lies as soon as the value is green.
1 --paper | The thing behind the text, in any colour.
2 --white | In a dark theme the background isn't white.
1 --space-m | A medium space. The number can change under it.
2 --sixteen | It can't become 20 without a new name everywhere.
== why
A job name survives a change of value. A look name has to be renamed in every place that uses it.
@end

## The closest value wins

A custom property can be declared on any element, not only on `:root`. That element and everything inside it then get the new value.

@see css The same button rule, two colours
:root {
  --brand: #14617a;
}
.kids {
  --brand: #a4401c;
}
button {
  background-color: var(--brand);
}
== html
<p><button>Book a lane</button></p>
<div class="kids">
  <button>Book a splash hour</button>
</div>
== style
body { font-family: system-ui, sans-serif; }
button { color: white; border: 0; border-radius: 8px; padding: 8px 14px; }
@end

There's one `button` rule. Each button looks up the tree for the nearest `--brand`. The one inside `.kids` finds the orange first.

@pic Looking up for the nearest value
<svg viewBox="0 0 440 230">
  <rect class="box" x="10" y="10" width="420" height="210" rx="10"/>
  <text class="code start" x="26" y="36">:root  --brand: blue</text>
  <rect class="mark" x="200" y="56" width="214" height="148" rx="8"/>
  <text class="code start" x="216" y="82">.kids</text>
  <text class="code start" x="216" y="104">--brand: orange</text>
  <rect class="box" x="36" y="134" width="130" height="50" rx="8"/>
  <text x="101" y="164">gets blue</text>
  <rect class="main" x="240" y="134" width="134" height="50" rx="8"/>
  <text x="307" y="164">gets orange</text>
</svg>
== alt
A button directly on the page gets blue from the root. A button inside the kids box gets orange, because that box is closer.
@end

### A value to fall back on

`var()` can take a second value after a comma. It's used when nothing has given the name a value.

```css
button {
  border-radius: var(--corner, 8px);
}
```

This button has `8px` corners, unless an element around it declares `--corner`.

@quiz The only rules are these. What colour is the text of a paragraph inside `<footer>`?

```css
:root { --ink: black; }
footer { --ink: grey; }
p { color: var(--ink, navy); }
```

- Black, because `:root` is the most important | `:root` is the furthest away. The footer is closer to the paragraph.
+ Grey | Right. The paragraph gets `--ink` from the nearest element above it that declares one.
- Navy | That's the fallback, and it's only for when there's no value at all.

@end

## A dark theme

Phones and computers have a setting for light or dark. Your CSS can ask about it with a media query, and hand out different values. A set of colours like this is called a **theme**.

@see css One rule for the card, two sets of values
.card {
  background-color: var(--paper);
  color: var(--ink);
}
== html
<div class="card day">High tide at 14:10</div>
<div class="card night">High tide at 14:10</div>
== style
body { font-family: system-ui, sans-serif; }
.card { border: 1px solid #9ab; border-radius: 10px; padding: 16px; margin-bottom: 8px; }
.day { --paper: #ffffff; --ink: #1c2b33; }
.night { --paper: #101c24; --ink: #e4f0f5; }
@end

@word ~theme, themes :: One full set of a page's colours, such as a light theme and a dark theme.

### Asking the reader's setting

`prefers-color-scheme` is `dark` when the reader has chosen dark. You don't rewrite any rules. You declare the same names again, with new values.

```css
:root {
  color-scheme: light dark;
  --paper: #ffffff;
  --ink: #1c2b33;
}

@media (prefers-color-scheme: dark) {
  :root {
    --paper: #101c24;
    --ink: #e4f0f5;
  }
}
```

### What `color-scheme` is for

Some parts of a page are drawn by the browser: empty boxes to type in, scrollbars, the background you never set. `color-scheme: light dark` tells it that your page works both ways, so those parts follow the setting too.

@web html The pool after dark
The colours are already named. Add a dark theme: put `color-scheme: light dark` on `:root`, then a media query for `prefers-color-scheme: dark` that gives `--paper`, `--ink` and `--brand` new values. Use a dark paper, light ink and a pale blue brand. The checks switch the setting for you.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saltwater Baths</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saltwater Baths</h1>
    <p>Open every day. <a href="#times">See the tide times</a>.</p>
    <button>Book a swim</button>
  </body>
</html>
== file style.css
:root {
  --paper: #ffffff;
  --ink: #1c2b33;
  --brand: #14617a;
}
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 16px; color: var(--ink); background-color: var(--paper); }
h1, a { color: var(--brand); }
button { color: var(--paper); background-color: var(--brand); border: 0; border-radius: 8px; padding: 8px 14px; }
== solve style.css
:root {
  color-scheme: light dark;
  --paper: #ffffff;
  --ink: #1c2b33;
  --brand: #14617a;
}
@media (prefers-color-scheme: dark) {
  :root {
    --paper: #101c24;
    --ink: #e4f0f5;
    --brand: #8fd0e6;
  }
}
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 16px; color: var(--ink); background-color: var(--paper); }
h1, a { color: var(--brand); }
button { color: var(--paper); background-color: var(--brand); border: 0; border-radius: 8px; padding: 8px 14px; }
== wrong style.css | only the paper got a dark value, so dark words sit on a dark page
:root {
  color-scheme: light dark;
  --paper: #ffffff;
  --ink: #1c2b33;
  --brand: #14617a;
}
@media (prefers-color-scheme: dark) {
  :root { --paper: #101c24; }
}
body { color: var(--ink); background-color: var(--paper); }
h1, a { color: var(--brand); }
button { color: var(--paper); background-color: var(--brand); }
== wrong style.css | no color-scheme line, so the parts the browser draws stay light
:root {
  --paper: #ffffff;
  --ink: #1c2b33;
  --brand: #14617a;
}
@media (prefers-color-scheme: dark) {
  :root { --paper: #101c24; --ink: #e4f0f5; --brand: #8fd0e6; }
}
body { color: var(--ink); background-color: var(--paper); }
h1, a { color: var(--brand); }
button { color: var(--paper); background-color: var(--brand); }
== tests
const setting = (dark) => {
  for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
    if (rule.media && rule.media.mediaText.includes('prefers-color-scheme')) rule.media.mediaText = rule.media.mediaText.includes('dark') === dark ? 'all' : 'not all';
  }
};
const light = (colour) => { const [r, g, b] = colour.match(/\d+/g).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const paper = () => css('body', 'backgroundColor');
test('the page tells the browser it works light and dark', () => {
  expect(css('html', 'colorScheme')).toContain('light');
  expect(css('html', 'colorScheme')).toContain('dark');
});
test('with the light setting the page is light', () => {
  setting(false);
  expect(light(paper())).toBeGreaterThan(0.6);
});
test('with the dark setting the page is dark', () => {
  setting(true);
  expect(light(paper()), 'The paper is still light when the setting is dark').toBeLessThan(0.1);
});
test('in the dark, the words, the link and the button are easy to read', () => {
  setting(true);
  expect(contrast(paper(), css('p', 'color'))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(paper(), css('a', 'color')), 'The link needs a paler brand colour').toBeGreaterThanOrEqual(4.5);
  expect(contrast(css('button', 'backgroundColor'), css('button', 'color'))).toBeGreaterThanOrEqual(4.5);
});
== hint
Under the first `:root` rule, write `@media (prefers-color-scheme: dark) {` and another `:root` rule inside it.
== hint
Inside it you could use `--paper: #101c24;`, `--ink: #e4f0f5;` and `--brand: #8fd0e6;`
== why
None of the rules for the heading, link or button changed. They read names, and the names got new values. The button's words use `var(--paper)`, so they turn dark when the button turns pale.
@end

## Name a whole page

A ferry ticket stall wants the same treatment. This time there are no names yet, and one section needs its own colour.

@web html The ferry stall
1. Declare `--brand`, `--ink`, `--paper` and `--space` on `:root`, and use them. No colour or padding value should be typed twice.
2. The `.night` section has its own brand colour, `#6b3fa0`. Do that by declaring `--brand` on it, without a second `h2` rule.
3. Add a dark theme.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Harbour Ferry tickets</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <section class="day"><h2>Day boats</h2><p>Every half hour from 7.</p></section>
    <section class="night"><h2>Night boat</h2><p>Fridays at 23:00.</p></section>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 16px; color: #222831; background-color: #ffffff; }
section { border: 2px solid #0b6e4f; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
h2 { color: #0b6e4f; margin: 0; }
.night { border: 2px solid #6b3fa0; }
== solve style.css
:root {
  color-scheme: light dark;
  --brand: #0b6e4f;
  --ink: #222831;
  --paper: #ffffff;
  --space: 16px;
}
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: var(--space); color: var(--ink); background-color: var(--paper); }
section { border: 2px solid var(--brand); border-radius: 10px; padding: var(--space); margin-bottom: var(--space); }
h2 { color: var(--brand); margin: 0; }
.night { --brand: #6b3fa0; }
@media (prefers-color-scheme: dark) {
  :root { --brand: #6fd9b2; --ink: #e9eef2; --paper: #12181d; }
  .night { --brand: #c4a3f0; }
}
== wrong style.css | the night section only changes its border, so the heading stays green
:root { --brand: #0b6e4f; --ink: #222831; --paper: #ffffff; --space: 16px; }
@media (prefers-color-scheme: dark) { :root { --ink: #e9eef2; --paper: #12181d; } }
body { padding: var(--space); color: var(--ink); background-color: var(--paper); }
section { border: 2px solid var(--brand); padding: var(--space); }
h2 { color: var(--brand); }
.night { border: 2px solid #6b3fa0; }
== tests
const setting = (dark) => {
  for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
    if (rule.media && rule.media.mediaText.includes('prefers-color-scheme')) rule.media.mediaText = rule.media.mediaText.includes('dark') === dark ? 'all' : 'not all';
  }
};
const sum = (colour) => colour.match(/\d+/g).slice(0, 3).reduce((a, b) => a + Number(b), 0);
test('the four names are declared on :root', () => {
  setting(false);
  for (const name of ['--brand', '--ink', '--paper', '--space']) expect(css('html', name), `${name} is missing from :root`).not.toBe('');
});
test('the day boats are green and the night boat purple', () => {
  setting(false);
  expect(css('.day h2', 'color')).toBe('rgb(11, 110, 79)');
  expect(css('.night h2', 'color')).toBe('rgb(107, 63, 160)');
  expect(css('.night', 'borderTopColor')).toBe('rgb(107, 63, 160)');
});
test('each section follows its own --brand', () => {
  setting(false);
  const night = document.querySelector('.night');
  night.style.setProperty('--brand', 'rgb(1, 2, 3)');
  expect(css('.night h2', 'color')).toBe('rgb(1, 2, 3)');
  expect(css('.night', 'borderTopColor')).toBe('rgb(1, 2, 3)');
});
test('the dark theme has a dark page and light words', () => {
  setting(true);
  expect(sum(css('body', 'backgroundColor'))).toBeLessThan(150);
  expect(sum(css('.day p', 'color'))).toBeGreaterThan(550);
});
== hint
Write the light theme first. Then replace each typed value with its `var()`.
== hint
The night section needs one line: `.night { --brand: #6b3fa0; }`. The `h2` and the border inside it will pick it up.
== hint
In the dark, green and purple need paler versions, such as `#6fd9b2` and `#c4a3f0`. Declare them after the light ones.
== why
`section` and `h2` are written once and serve both boats. A new season or a new section is a matter of giving names new values.
@end

@deep Where the value is filled in
`var()` is filled in on the element whose rule uses it. So `--card-edge: var(--brand);` declared on `:root` is worked out there, with the root's `--brand`. A section that later changes `--brand` still inherits the finished `--card-edge`. If a name should follow local changes, use `var(--brand)` in the rule of the element itself.

CSS also has `light-dark(white, black)`, which picks one of two colours by the current `color-scheme`. It lets you write both themes in one line per colour.

A custom property can't be used in the condition of a media query.
@end

@ask
? Can I offer a light or dark button on the page?
Yes, and many sites do. It takes a little programming to change a class or an attribute on `<html>`, and your CSS declares the colours again for it.
? Is the dark theme the light one inverted?
Not quite. Pure white words on pure black glare. A very dark grey or blue with off-white words is calmer, and strong colours usually need a paler version.
@end

@card How do you declare a custom property and use it? :: <code>--brand: teal;</code> inside a rule, usually <code>:root</code>, then <code>color: var(--brand);</code>.
@card Two elements declare <code>--brand</code>. Which value does a button get? :: The one from the nearest element above it, or its own.
@card What does <code>color-scheme: light dark</code> do? :: It tells the browser the page works both ways, so the parts it draws itself follow the reader's setting.
