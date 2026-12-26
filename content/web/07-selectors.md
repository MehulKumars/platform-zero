---
title: Selecting elements
goal: Pick exactly the elements you mean.
min: 30
needs: web/first-page, web/meaning
---
Your HTML says what things are. **CSS** is the language that says how they look. The hard part at the start is aiming: telling the browser which elements you mean, and no others.

@demo html Aim a rule
In `style.css`, change `p` to `h1`, then to `.note`, then to `#last`. Each time, watch which text changes.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Pool notices</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Pool notices</h1>
    <p>Lanes open at seven.</p>
    <p class="note">Bring a coin for the locker.</p>
    <p class="note" id="last">The sauna is closed.</p>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }

p {
  color: #b3261e;
}
== tests
test('a type selector reaches every paragraph and not the heading', () => {
  for (const p of $$('p')) expect(css(p, 'color')).toBe('rgb(179, 38, 30)');
  expect(css('h1', 'color')).not.toBe('rgb(179, 38, 30)');
});
== why
`p` names a kind of element. `.note` names a **class**, a label you put on as many elements as you like with `class="note"`. `#last` names an **id**, a label that one element on the page may have.
@end

## A rule and its parts

```css
p.note {
  color: #b3261e;
  font-weight: bold;
}
```

That's one **rule**. `p.note` is the **selector**, which picks elements. Between the braces are **declarations**, each a **property**, a colon, a **value** and a semicolon. `color` is the text colour. `#b3261e` is a colour written as a code, here a dark red.

CSS can live in three places. A file of its own, loaded with `<link rel="stylesheet" href="style.css">` in the `head`, is the usual one, because every page can share it. A `style` element in the `head` holds rules for one page. A `style="color: red"` attribute holds declarations for one element, with no selector.

As in HTML, a mistake shows no error message, and the two halves of a rule fail differently.

@rule What a typo costs
1. A declaration the browser can't understand is dropped **alone**. The others in the rule still apply.
2. A selector it can't understand drops the **whole rule**.
3. In a list such as `h1, h2, .big`, one bad selector drops the rule for all of them.
@end

A comma in a selector means "and also": `h1, h2` styles both.

@quiz A sheet says `h1, h2:hovver { color: green; letter-spacng: 1px; }`, with two typos. What happens?
- The `h1` turns green, and only the two typos are ignored | That's how it works for the declaration typo. The selector typo is more expensive.
+ Nothing changes at all | Right. `:hovver` isn't a real selector, so the whole rule is dropped, the `h1` with it.
- Both headings turn green | The browser doesn't guess what you meant.

@end

## The simple selectors

| Selector | Picks |
|---|---|
| `li` | every `li` element (a **type** selector) |
| `.price` | every element whose classes include `price` |
| `#menu` | the element with `id="menu"` |
| `*` | every element |
| `[download]` | elements that have a `download` attribute |
| `[type="email"]` | the attribute equals this value |
| `[href^="https:"]` | the value **starts** with this |
| `[href$=".pdf"]` | the value **ends** with this |
| `[href*="map"]` | the value **contains** this |

## Putting them together

Written with **no space**, selectors describe one element that has all of them. `a.button` is a link that also has the class `button`. That's a **compound** selector.

A space or a sign between them relates two **different** elements:

| Written | Picks |
|---|---|
| `nav a` | an `a` anywhere inside a `nav`, at any depth |
| `nav > a` | an `a` that is a direct child of a `nav` |
| `h2 + p` | a `p` that is the very next sibling after an `h2` |
| `h2 ~ p` | every `p` sibling that comes after an `h2` |

Read a selector from the **right**. The last compound is the element that gets styled. Everything to its left is a condition about where it sits.

@walk html What does .menu > li a pick?
== code
<ul class="menu">
  <li><a href="soup.html">Soup</a></li>
  <li>Bread <span><a href="rye.html">rye</a></span></li>
  <li><ul><li><a href="tea.html">Tea</a></li></ul></li>
</ul>
<p><a href="map.html">Map</a></p>
== step
| row Candidates: Soup | rye | Tea | Map
Start at the right end, `a`. Four links are candidates.
== step 2 3 4
| row Candidates: Soup | rye | Tea
Move left: `li a`, with a space, asks for an `li` somewhere above. The link in the paragraph has none.
== step 2 3 4
| row Matches: Soup | rye | Tea
| ask: Does Tea survive .menu > li? :: yes | no
Then `.menu > li`: one of the `li` elements above the link must be a direct child of `.menu`.
== step 4
`Tea` passes. Its nearest `li` isn't a child of `.menu`, but the outer `li` is, and a space allows any distance. All three are styled. The `li` elements themselves aren't.
@end

@quiz What's the difference between `.card .new` and `.card.new`?
+ The first is an element with class `new` inside one with class `card`. The second is one element with both classes | Right. The space changes which elements are being talked about.
- They're two ways to write the same thing | One space makes them entirely different selectors.
- The first needs both classes, the second needs either | "Either" is written with a comma: `.card, .new`.

@end

@spot css The warning box in `<div class="box warning">` should be yellow, and stays white. Which line is to blame?
== code
.box {  ~~ This matches the div. It has the class box.
  background: white;  ~~ The starting colour, which the next rule means to replace.
}
.box .warning { /*!!*/
  background: #fff3c4;  ~~ A fine colour, but it never reaches the box.
}
== why
The space asks for a `.warning` **inside** a `.box`. The one `div` carries both classes, so write `.box.warning`.
@end

@web html Style the menu without touching the HTML
Make every price **green** (`#1f6f43`) and bold. Give the first dish in each list a soft background (`#fff4d6`). Make links in the `nav` dark blue (`#163f80`), but leave the link in the text alone. `li:first-child` picks an `li` that is the first child of its parent.
== file styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Café Sol</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <nav><a href="#food">Food</a> <a href="#drinks">Drinks</a></nav>
    <main>
      <h1>Café Sol</h1>
      <p>Everything is baked here. Read about <a class="story" href="about.html">our oven</a>.</p>
      <h2 id="food">Food</h2>
      <ul>
        <li>Cardamom bun <span class="price">3.50</span></li>
        <li>Cheese toast <span class="price">6.00</span></li>
      </ul>
      <h2 id="drinks">Drinks</h2>
      <ul>
        <li>Filter coffee <span class="price">3.00</span></li>
        <li>Mint tea <span class="price">2.80</span></li>
      </ul>
    </main>
  </body>
</html>
== solve styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }

.price { color: #1f6f43; font-weight: 700; }
li:first-child { background: #fff4d6; }
nav a { color: #163f80; }
== wrong styles.css | styling every link, including the one in the text
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }

.price { color: #1f6f43; font-weight: 700; }
li:first-child { background: #fff4d6; }
a { color: #163f80; }
== tests
test('every price is green and bold', () => {
  for (const price of $$('.price')) {
    expect(css(price, 'color')).toBe('rgb(31, 111, 67)');
    expect(Number(css(price, 'fontWeight'))).toBeGreaterThanOrEqual(600);
  }
});
test('the first dish of each list stands out, and only that one', () => {
  for (const list of $$('ul')) {
    expect(css(list.children[0], 'backgroundColor')).toBe('rgb(255, 244, 214)');
    expect(css(list.children[1], 'backgroundColor')).not.toBe('rgb(255, 244, 214)');
  }
});
test('nav links are dark blue', () => {
  for (const a of $$('nav a')) expect(css(a, 'color')).toBe('rgb(22, 63, 128)');
});
test('the link in the text keeps its own colour', () => {
  expect(css('.story', 'color')).not.toBe('rgb(22, 63, 128)');
});
== hint
A class is written with a dot: `.price`.
== hint
`nav a` picks only the links inside the `nav`.
== why
"The links in the navigation" stays true when you add a third one. A selector that says what you mean keeps working.
@end

## Picking by state and position

A **pseudo-class** starts with a colon and picks elements by something that isn't written in a tag: what the user is doing, or where the element sits.

| Selector | Matches while or when |
|---|---|
| `:hover` | the pointer is over it |
| `:focus-visible` | it has focus and the browser thinks you should see where you are, as after moving there with the keyboard |
| `:checked`, `:disabled` | a box is ticked, a control is switched off |
| `:first-child` | it's the first child of its parent, **of any kind** |
| `:nth-child(2)` | it's the second child |
| `:nth-of-type(2)` | it's the second child **with its tag name** |
| `:not(.done)` | it doesn't match `.done` |
| `:is(h1, h2)` | it matches any one in the list |
| `:has(img)` | it has an `img` somewhere inside |

`:nth-child` also takes a pattern, `an+b`. The browser puts `n = 0, 1, 2, 3` and so on into it, and matches the positions that come out. Positions start at 1.

@walk css li:nth-child(2n+1) on a list of six
== step
| n = 0
| position = 1
2 × 0 + 1 is 1. The first item matches.
== step
| n = 1
| position = 3
2 × 1 + 1 is 3.
== step
| n = 2
| position = 5
| ask: And with n = 3? :: 7, which this list doesn't have | 6 | 4
2 × 2 + 1 is 5.
== step
| n = 3
| position = 7
There's no seventh item, so it stops. Positions 1, 3 and 5: every odd one. `odd` and `even` are accepted as shorthands. `:nth-child(n+4)` gives 4, 5, 6, and `:nth-child(-n+3)` gives 3, 2, 1, the first three.
@end

One trap comes from "of any kind". Take a card that holds an `h2` and then two paragraphs. `.card p:first-child` matches **nothing**: the first child is the heading, so no `p` is a first child. `.card p:first-of-type` picks the first paragraph.

To count only some children, write `:nth-child(2 of .open)`: the second among those that have the class `open`.

`:has()` looks forward or inward, and styles the element **outside** the brackets. `label:has(input:checked)` styles the label, not the box. `h2:has(+ p)` styles a heading that's followed by a paragraph.

## Parts that aren't elements

A **pseudo-element**, written with two colons, styles something that has no tag. `::marker` is a list item's bullet or number and `::placeholder` is the grey text in an empty field. `::before` and `::after` add a box at the start or end of an element's content. They appear only if you set `content`, even to an empty `""`.

@web html Stripe the timetable and mark what's required
In the timetable, give every **even** body row the background `#eef2f7`. The header row stays as it is. After the text of each label that has the class `required`, add `*` in red (`#b3261e`) from CSS.
== file styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
table { border-collapse: collapse; }
th, td { padding: 0.25rem 1rem; text-align: left; }
label { display: block; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Ferry</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <table>
      <thead><tr><th>Leaves</th><th>Arrives</th></tr></thead>
      <tbody>
        <tr><td>07:10</td><td>07:40</td></tr>
        <tr><td>09:10</td><td>09:40</td></tr>
        <tr><td>12:10</td><td>12:40</td></tr>
        <tr><td>16:10</td><td>16:40</td></tr>
      </tbody>
    </table>
    <form>
      <label class="required">Name <input name="name"></label>
      <label>Note <input name="note"></label>
    </form>
  </body>
</html>
== solve styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
table { border-collapse: collapse; }
th, td { padding: 0.25rem 1rem; text-align: left; }
label { display: block; }
tbody tr:nth-child(even) { background: #eef2f7; }
.required::after { content: " *"; color: #b3261e; }
== wrong styles.css | counting all rows, so the header row takes part
body { font: 16px/1.6 system-ui, sans-serif; margin: 1.5rem; }
tr:nth-child(odd) { background: #eef2f7; }
.required::after { content: " *"; color: #b3261e; }
== wrong styles.css | leaving out content, so no box is created
body { font: 16px/1.6 system-ui, sans-serif; margin: 1.5rem; }
tbody tr:nth-child(even) { background: #eef2f7; }
.required::after { color: #b3261e; }
== tests
const bg = (el) => css(el, 'backgroundColor');
test('the second and fourth times are striped, the others are not', () => {
  const rows = $$('tbody tr');
  expect(rows.map((r) => bg(r) === 'rgb(238, 242, 247)')).toEqual([false, true, false, true]);
});
test('the header row is not striped', () => {
  expect(bg($('thead tr'))).not.toBe('rgb(238, 242, 247)');
});
test('the required label gets a red star and the other does not', () => {
  const [a, b] = $$('label');
  expect(css(a, 'content', '::after')).toContain('*');
  expect(css(a, 'color', '::after')).toBe('rgb(179, 38, 30)');
  expect(css(b, 'content', '::after')).not.toContain('*');
});
== hint
Start the row selector with `tbody`, so the header row is out of it.
== hint
The star is `.required::after` with `content: " *"` and a `color`.
== why
`nth-child` counts within one parent. The body rows share `tbody`, so counting starts fresh there. The form itself still needs `required` on the field: a star only informs people who see it.
@end

@web html Frame only the cards with a photo
Give a card a border `3px solid #1f5fbf` **only when it contains an image**. Don't edit the HTML.
== file styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
article { padding: 0.5rem 1rem; margin-bottom: 0.75rem; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Lost and found</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <article><h2>Red scarf</h2><img src="scarf.svg" alt="A red scarf" width="60" height="60"></article>
    <article><h2>Keys</h2><p>Three on a ring.</p></article>
    <article><h2>Umbrella</h2><figure><img src="scarf.svg" alt="A folded umbrella" width="60" height="60"></figure></article>
  </body>
</html>
== lock scarf.svg
<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" rx="8" fill="#c8553d"/></svg>
== solve styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
article { padding: 0.5rem 1rem; margin-bottom: 0.75rem; }
article:has(img) { border: 3px solid #1f5fbf; }
== wrong styles.css | thinking the part inside the brackets is what gets styled
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
img:has(article) { border: 3px solid #1f5fbf; }
article img { border: 3px solid #1f5fbf; }
== wrong styles.css | asking for a direct child, which misses the photo inside a figure
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
article:has(> img) { border: 3px solid #1f5fbf; }
== tests
const framed = () => $$('article').map((a) => css(a, 'borderTopWidth') === '3px' && css(a, 'borderTopColor') === 'rgb(31, 95, 191)');
test('both cards with photos are framed', () => {
  expect([framed()[0], framed()[2]]).toEqual([true, true]);
});
test('the card without a photo is not', () => {
  expect(framed()[1]).toBe(false);
});
== hint
The thing to style is the `article`, so it goes at the front, outside the brackets.
== hint
The umbrella's photo is inside a `figure`. A plain selector in `:has()` looks at any depth.
== why
`article:has(img)` reads "an article that has an image in it". The condition is about what's inside, and the style lands on the article.
@end

@why Why selectors, and why they read this way
Styles are written apart from the content so that one rule can style every page that shares the sheet. Change one line, and a thousand headings change. That only works if a rule can describe elements it has never seen, by their kind, labels and position.

The browser has one question to answer for each element: which rules match me? It starts with the right end of a selector, since most rules fail there at once.
@end

## Six requirements

@web html Aim at exactly these
Without editing the HTML, and using only selectors from this lesson:

1. Every link to a PDF gets `font-weight: 700`.
2. Every link to another site (starting `https:`) gets the colour `#7a3e9d`.
3. The first paragraph right after each `h2` gets `font-size: 18px`, and no other paragraph does.
4. In the list, every third lesson (the 3rd and 6th) gets the background `#fff4d6`.
5. Lessons that are **not** full get `color: #1f6f43`.
6. The label whose box is ticked gets the background `#d9ead3`.
== file styles.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Swim school</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <h2>Forms</h2>
    <p>Print and sign one.</p>
    <p><a href="joining.pdf">Joining form</a>, <a href="pdf-help.html">help with files</a> and the <a href="https://swim.example/safety">national safety rules</a>.</p>
    <h2>Lessons</h2>
    <p>Six groups this term.</p>
    <p>Full groups can't be joined.</p>
    <ul>
      <li>Ducklings</li>
      <li class="full">Frogs</li>
      <li>Seals</li>
      <li>Otters</li>
      <li class="full">Dolphins</li>
      <li>Sharks</li>
    </ul>
    <label><input type="checkbox" checked> Email me the dates</label>
    <label><input type="checkbox"> Text me the dates</label>
  </body>
</html>
== solve styles.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
a[href$=".pdf"] { font-weight: 700; }
a[href^="https:"] { color: #7a3e9d; }
h2 + p { font-size: 18px; }
li:nth-child(3n) { background: #fff4d6; }
li:not(.full) { color: #1f6f43; }
label:has(input:checked) { background: #d9ead3; }
== wrong styles.css | matching "pdf" anywhere in the address, and every later paragraph
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
a[href*="pdf"] { font-weight: 700; }
a[href^="https:"] { color: #7a3e9d; }
h2 ~ p { font-size: 18px; }
li:nth-child(3n) { background: #fff4d6; }
li:not(.full) { color: #1f6f43; }
label:has(input:checked) { background: #d9ead3; }
== wrong styles.css | colouring the ticked box instead of its label
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
a[href$=".pdf"] { font-weight: 700; }
a[href^="https:"] { color: #7a3e9d; }
h2 + p { font-size: 18px; }
li:nth-child(3n) { background: #fff4d6; }
li:not(.full) { color: #1f6f43; }
input:checked { background: #d9ead3; }
== tests
const links = () => $$('a');
test('only the PDF link is bold', () => {
  expect(links().map((a) => css(a, 'fontWeight') === '700')).toEqual([true, false, false]);
});
test('only the link to another site is purple', () => {
  expect(links().map((a) => css(a, 'color') === 'rgb(122, 62, 157)')).toEqual([false, false, true]);
});
test('only the paragraph right after each heading is larger', () => {
  expect($$('p').map((p) => css(p, 'fontSize') === '18px')).toEqual([true, false, true, false]);
});
test('the third and sixth lessons are highlighted', () => {
  expect($$('li').map((l) => css(l, 'backgroundColor') === 'rgb(255, 244, 214)')).toEqual([false, false, true, false, false, true]);
});
test('lessons that are not full are green', () => {
  expect($$('li').map((l) => css(l, 'color') === 'rgb(31, 111, 67)')).toEqual([true, false, true, true, false, true]);
});
test('the ticked label is highlighted', () => {
  expect($$('label').map((l) => css(l, 'backgroundColor') === 'rgb(217, 234, 211)')).toEqual([true, false]);
});
== hint
The first two are attribute selectors: one looks at the end of `href`, one at the start.
== hint
For 3, you want the very next sibling. For 4, try `n = 1, 2` in `3n`.
== hint
For 6, the element to style is the label, and the condition is about what it holds.
== why
Each requirement was a sentence about kind, attribute, position or content, and each had a selector that says the same sentence. None needed a new class.
@end

@deep When two rules pick the same element
They often do, and the browser then has a fixed way to choose, which is the next lesson. One part of it explains things you might notice now: when two selectors are equally precise, the rule written later wins.
@end

@ask
? Should I use classes or ids for styling?
Classes, mostly. You can reuse them, and they're easier to override later. Keep ids for links that jump to a place and for connecting labels to fields.
? Why one colon sometimes and two other times?
One colon is a pseudo-class, a condition on an element. Two is a pseudo-element, a part with no tag. Browsers still accept `:before` with one colon because old sheets wrote it that way.
? How do I see which selectors matched?
Inspect the element in your browser's developer tools. The rules that match it are listed. If yours is missing, the selector didn't match or has a typo.
@end

@card What's the difference between <code>.a .b</code> and <code>.a.b</code>? :: The first is a .b inside an .a. The second is one element with both classes.
@card What does <code>:first-child</code> check? :: That the element is its parent's first child, whatever kind the others are.
@card In <code>article:has(img)</code>, what gets styled? :: The article. The brackets hold the condition.
@card A rule has one invalid selector in its comma list. What happens? :: The whole rule is dropped.
