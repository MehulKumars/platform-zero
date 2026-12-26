---
title: Space inside and outside
goal: Use padding, border, margin and width to give each thing its room.
min: 15
v: 2
---
An animal shelter puts a card on its website for each cat that needs a home. Both of these have the same words.

@see css Without any space, and with it
.roomy {
  padding: 16px;
  border: 2px solid #c9b8a6;
  border-radius: 12px;
  margin-top: 24px;
}
== html
<div class="tight">
  <h2>Miso</h2>
  <p>Two years old. Likes warm windowsills.</p>
</div>
<div class="roomy">
  <h2>Biscuit</h2>
  <p>Five years old. Sleeps through anything.</p>
</div>
== style
body { font-family: system-ui, sans-serif; line-height: 1.5; }
.tight { background-color: #fdf1e3; }
.roomy { background-color: #fdf1e3; }
@end

To the browser, every element is a rectangle called a box. A box has four layers, and you can set the size of each.

@pic The four layers of a box
<svg viewBox="0 0 460 294">
  <rect class="dash" x="10" y="10" width="440" height="274" rx="10"/>
  <text x="230" y="33">margin: room outside</text>
  <rect class="mark" x="50" y="46" width="360" height="202" rx="8"/>
  <text x="230" y="69">border: the edge</text>
  <rect class="box" x="90" y="82" width="280" height="130" rx="6"/>
  <text x="230" y="105">padding: room inside</text>
  <rect class="main" x="130" y="118" width="200" height="58" rx="6"/>
  <text class="big" x="230" y="154">content</text>
</svg>
== alt
Four rectangles, one inside another. From the middle outwards they are content, padding, border and margin.
@end

@word padding :: The space inside a box, between what's in it and its edge.
@word ~border, borders :: The line around the edge of a box.
@word margin, margins :: The space outside a box, which keeps other boxes away.

@quiz The words on Miso's card touch the edge of the colour. Which layer is missing?
+ Padding | Right. Padding is the room between the words and the edge of the box.
- Margin | Margin is outside the edge. It would move the card away from its neighbours and leave the words touching.
- Border | A border draws a line at the edge. It doesn't move the words much.

@end

## Padding, the room inside

### Add some air

`padding` puts space between the content and the edge. The background colour covers the padding too, so the colour grows with it.

@see css The same note, with padding
.note {
  background-color: #ffe9a8;
  padding: 24px;
}
== html
<p class="note">Visiting hours: 11 to 16.</p>
== style
body { font-family: system-ui, sans-serif; }
@end

@web html Give the words room
Give the card a padding of `20px`.
== lock index.html
<link rel="stylesheet" href="style.css">
<div class="card">
  <h2>Miso</h2>
  <p>Two years old. Likes warm windowsills.</p>
</div>
== file style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
.card {
  background-color: #fdf1e3;
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
.card {
  background-color: #fdf1e3;
  padding: 20px;
}
== wrong style.css | using margin, which pushes the card and leaves the words at the edge
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
.card {
  background-color: #fdf1e3;
  margin: 20px;
}
== tests
test('there is room on the left and right of the words', () => {
  expect(css('.card', 'paddingLeft')).toBe('20px');
  expect(css('.card', 'paddingRight')).toBe('20px');
});
test('there is room above and below them', () => {
  expect(css('.card', 'paddingTop')).toBe('20px');
  expect(css('.card', 'paddingBottom')).toBe('20px');
});
== hint
It's one new declaration in the `.card` rule.
== hint
`padding: 20px;`
== why
One value goes on all four sides.
@end

### Two values, or one side

One value sets all four sides. With two values, the first is for top and bottom and the second for left and right.

@anatomy css Two values
p { padding: 8px 16px; }
== part 8px :: First | The top and the bottom.
== part 16px :: Second | The left and the right.
@end

For a single side, name it: `padding-top`, `padding-right`, `padding-bottom` or `padding-left`.

@quiz How much room is left of the words with `padding: 4px 30px;`?
- 4px | The first value is for the top and the bottom.
+ 30px | Right. The second value goes left and right.
- 34px | The two values aren't added. Each has its own sides.

@end

## Border and rounded corners

### Draw the edge

`border` draws a line around the padding. It takes three things: how thick, what kind of line, and which colour.

@anatomy css A border
div { border: 2px solid teal; }
== part 2px :: Width | How thick the line is.
== part solid :: Style | An unbroken line. `dashed` and `dotted` also work.
== part teal :: Colour | The colour of the line.
@end

Without the word `solid` or another style, no line shows at all.

### Soften the corners

`border-radius` makes the corners rounded. The bigger the number, the bigger the curve.

@see css Three corners
.a {
  border-radius: 0;
}
.b {
  border-radius: 8px;
}
.c {
  border-radius: 24px;
}
== html
<p class="a">Adopted</p>
<p class="b">Reserved</p>
<p class="c">Looking for a home</p>
== style
body { font-family: system-ui, sans-serif; }
p { border: 2px solid #8a5a2b; padding: 10px 16px; }
@end

A border on one side only is `border-left`, `border-top` and so on.

@web html Frame the notice
Give `.notice` a solid border, `3px` thick, in `darkorange`, with corners rounded by `10px`.
== lock index.html
<link rel="stylesheet" href="style.css">
<p class="notice">Kittens arrive on Saturday.</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
}
.notice {
  padding: 16px;
}
== solve style.css
body {
  font-family: system-ui, sans-serif;
}
.notice {
  padding: 16px;
  border: 3px solid darkorange;
  border-radius: 10px;
}
== wrong style.css | leaving out solid, so nothing is drawn
body {
  font-family: system-ui, sans-serif;
}
.notice {
  padding: 16px;
  border: 3px darkorange;
  border-radius: 10px;
}
== tests
test('there is a solid orange line, 3px thick', () => {
  expect(css('.notice', 'borderTopStyle'), 'No line shows without a style word').toBe('solid');
  expect(css('.notice', 'borderTopWidth')).toBe('3px');
  expect(css('.notice', 'borderLeftColor')).toBe('rgb(255, 140, 0)');
});
test('the corners are rounded', () => {
  expect(css('.notice', 'borderTopLeftRadius')).toBe('10px');
});
== hint
You need two declarations: `border` and `border-radius`.
== hint
`border: 3px solid darkorange;` then `border-radius: 10px;`
== why
The line sits right outside the padding, so the words keep their distance from it.
@end

## Margin, the room outside

### Keep your distance

`margin` is space outside the border. It has no colour of its own, and it keeps neighbours away. It takes one value, two, or a single side, the same way `padding` does: `margin: 16px 0;` or `margin-top: 24px;`.

@see css Cards that don't touch
.card {
  margin-bottom: 24px;
}
== html
<p class="card">Miso</p>
<p class="card">Biscuit</p>
== style
body { font-family: system-ui, sans-serif; }
.card { padding: 16px; border: 2px solid #c9b8a6; }
@end

Paragraphs and headings already have some margin that the browser gives them. That's the gap you've seen between them all along.

### Two margins share the space

When one box's bottom margin meets the next box's top margin, they don't add up. The gap is as big as the larger one.

@pic 30px below meets 20px above
<svg viewBox="0 0 460 200">
  <rect class="main" x="80" y="10" width="300" height="50" rx="6"/>
  <text x="230" y="41">margin-bottom: 30px</text>
  <rect class="main" x="80" y="120" width="300" height="50" rx="6"/>
  <text x="230" y="151">margin-top: 20px</text>
  <path d="M50 60v60M42 60h16M42 120h16"/>
  <text x="50" y="46">gap</text>
  <text class="big" x="230" y="96">30px, not 50px</text>
</svg>
== alt
Two boxes with a gap between them. One asks for 30px below and the other for 20px above, and the gap is 30px.
@end

@quiz The first paragraph has `margin-bottom: 10px` and the second `margin-top: 40px`. How far apart are they?
+ 40px | Right. The two margins share the space, and the larger one decides.
- 50px | They would add up if they were padding. Margins above and below overlap.
- 10px | It's the smaller margin that gets covered by the larger one.

@end

## How wide is it really?

### What width sets

`width` sets how wide a box is. By default it sets only the content, and padding and border are added on top.

@walk css A card that asks for 300px
== code
.card {
  width: 300px;
  padding: 20px;
  border: 5px solid;
}
== step 2
| content = 300
`width` goes to the content.
== step 3
| content and padding = 340
Padding is on both sides, so add 20 twice.
== step 4
| ask: The border is 5px on each side. How wide is the card you see? :: 350px | 345px | 300px
| visible = 350
300 and 40 of padding and 10 of border.
@end

### Make width mean the whole box

With `box-sizing: border-box;`, the width covers content, padding and border together. The content shrinks to make room.

@pic The same card, two ways of counting
<svg viewBox="0 0 460 210">
  <text class="start code" x="10" y="18">content-box: 350px on screen</text>
  <rect class="mark" x="10" y="28" width="420" height="56" rx="4"/>
  <rect class="box" x="16" y="34" width="408" height="44"/>
  <rect class="main" x="40" y="40" width="360" height="32"/>
  <text x="220" y="62">content 300</text>
  <text class="start code" x="10" y="128">border-box: 300px on screen</text>
  <rect class="mark" x="10" y="138" width="360" height="56" rx="4"/>
  <rect class="box" x="16" y="144" width="348" height="44"/>
  <rect class="main" x="40" y="150" width="300" height="32"/>
  <text x="190" y="172">content 250</text>
</svg>
== alt
Above, content of 300 with padding and border added makes 350. Below, the whole box is 300 and the content is 250.
@end

Many sites use `border-box`, because the number you write is the number you see. Margin is never inside `width`, either way.

@quiz A box has `box-sizing: border-box; width: 200px; padding: 30px;` and no border. How wide is its content?
+ 140px | Right. 200 minus 30 on the left and 30 on the right.
- 200px | That's the whole box you see. The padding is inside it.
- 260px | That's what you'd get without `border-box`, padding added outside.

@end

## Build the adoption card

@pic The finished card
<svg viewBox="0 0 460 240">
  <rect class="mark" x="90" y="10" width="280" height="220" rx="16"/>
  <rect class="main" x="180" y="30" width="100" height="80" rx="6"/>
  <text x="230" y="76">picture</text>
  <text class="big" x="230" y="142">Miso</text>
  <text x="230" y="172">Two years old</text>
  <rect class="box" x="110" y="186" width="240" height="28" rx="14"/>
  <text x="230" y="206">Ask about me</text>
</svg>
== alt
A rounded card with a picture at the top, then a name, a line of text and a small rounded label.
@end

@web html A card for Miso
Turn the plain page into a card. Everything goes in `style.css`.

1. `.card`: `width: 280px`, counted with `border-box`, `20px` of padding, a `2px solid #e0c9a8` border and corners of `16px`. Centre its text.
2. `.tag`, the last line: padding `8px 16px` and a background of `#ffe9a8`.
3. Space of `24px` between the two cards.
== file style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2a1c;
}
.card {
  background-color: #fffaf3;
}
== lock index.html
<link rel="stylesheet" href="style.css">
<div class="card">
  <img src="miso.svg" alt="Miso, a ginger cat" width="120" height="100">
  <h2>Miso</h2>
  <p>Two years old. Likes warm windowsills.</p>
  <p class="tag">Ask about me</p>
</div>
<div class="card">
  <img src="miso.svg" alt="Biscuit, a ginger cat" width="120" height="100">
  <h2>Biscuit</h2>
  <p>Five years old. Sleeps through anything.</p>
  <p class="tag">Ask about me</p>
</div>
== lock miso.svg
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="100" viewBox="0 0 120 100"><path d="M28 50 24 8l28 20h16L96 8l-4 42z" fill="#e8943f"/><ellipse cx="60" cy="58" rx="36" ry="34" fill="#f2a654"/><circle cx="47" cy="52" r="4" fill="#3b2a1c"/><circle cx="73" cy="52" r="4" fill="#3b2a1c"/><path d="M55 63h10l-5 6z" fill="#8a3f2b"/><path d="M36 66 8 62m28 10L10 76m74-10 28-4m-28 10 26 4" stroke="#8a5a2b" stroke-width="2"/></svg>
== solve style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2a1c;
}
.card {
  background-color: #fffaf3;
  box-sizing: border-box;
  width: 280px;
  padding: 20px;
  border: 2px solid #e0c9a8;
  border-radius: 16px;
  margin-bottom: 24px;
  text-align: center;
}
.tag {
  padding: 8px 16px;
  background-color: #ffe9a8;
  border-radius: 20px;
}
== wrong style.css | leaving out border-box, so the card is wider than 280px
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2a1c;
}
.card {
  background-color: #fffaf3;
  width: 280px;
  padding: 20px;
  border: 2px solid #e0c9a8;
  border-radius: 16px;
  margin-bottom: 24px;
  text-align: center;
}
.tag {
  padding: 8px 16px;
  background-color: #ffe9a8;
}
== wrong style.css | no space between the cards
body {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #3b2a1c;
}
.card {
  background-color: #fffaf3;
  box-sizing: border-box;
  width: 280px;
  padding: 20px;
  border: 2px solid #e0c9a8;
  border-radius: 16px;
  text-align: center;
}
.tag {
  padding: 8px 16px;
  background-color: #ffe9a8;
}
== tests
test('each card is 280px wide on screen', () => {
  expect($$('.card').map((c) => rect(c).width)).toEqual([280, 280]);
});
test('the card has its padding, border and round corners', () => {
  expect(css('.card', 'paddingLeft')).toBe('20px');
  expect(css('.card', 'borderTopStyle')).toBe('solid');
  expect(css('.card', 'borderTopWidth')).toBe('2px');
  expect(css('.card', 'borderTopLeftRadius')).toBe('16px');
});
test('the text is centred', () => {
  expect(css('.card h2', 'textAlign')).toBe('center');
});
test('the label has its own padding and colour', () => {
  expect(css('.tag', 'paddingTop')).toBe('8px');
  expect(css('.tag', 'paddingLeft')).toBe('16px');
  expect(css('.tag', 'backgroundColor')).toBe('rgb(255, 233, 168)');
});
test('the cards are 24px apart', () => {
  const [a, b] = $$('.card').map((c) => rect(c));
  expect(b.top - a.bottom).toBeCloseTo(24, 0);
});
== goal
== hint
Start with `box-sizing` and `width` in the `.card` rule, then add the padding, the border and the radius.
== hint
The space between cards is a margin on `.card`, such as `margin-bottom: 24px;`.
== why
Padding keeps the words off the edge, margin keeps the cards off each other, and `border-box` makes 280 mean 280.
@end

@ask
? Why do some pages have a space around everything that I never asked for?
The browser gives `body` a margin of `8px` on its own. You can change it with `margin: 0;` in a `body` rule.
? When do I use padding and when margin?
Room inside one box, such as between words and a coloured edge, is padding. Room between two boxes is margin.
? Do I have to write border-box on every class?
You can write it on each box that has a width. Many style sheets set it once for everything, with a selector you haven't met yet.
@end

@card What are the four layers of a box, from the inside out? :: Content, padding, border, margin.
@card What does <code>box-sizing: border-box</code> change? :: <code>width</code> then covers content, padding and border together.
@card In <code>padding: 8px 16px</code>, which is which? :: 8px top and bottom, 16px left and right.
