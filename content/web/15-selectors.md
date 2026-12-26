---
title: Reach the right elements
goal: Style the elements you mean without adding a class to each one.
min: 15
v: 2
---
You can pick elements by their tag, as with `h1`, or by a class, as with `.price`. Often you want something narrower: the links in the menu, and no other links.

Here's a page for a music festival. Only two of its three links are purple.

@see css Just the links in the menu
nav a {
  color: purple;
}
== html
<nav>
  <a href="days.html">Days</a>
  <a href="tickets.html">Tickets</a>
</nav>
<p>Read about <a href="field.html">the field</a>.</p>
@end

Two selectors with a space between them mean "the second, inside the first".

@pic What nav a looks for
<svg viewBox="0 0 460 240">
  <path d="M230 46L120 86M230 46L350 86M120 122L65 170M120 122L175 170M350 122V170"/>
  <rect class="box" x="180" y="10" width="100" height="36" rx="8"/>
  <text class="code" x="230" y="34">body</text>
  <rect class="mark" x="70" y="86" width="100" height="36" rx="8"/>
  <text class="code" x="120" y="110">nav</text>
  <rect class="box" x="310" y="86" width="80" height="36" rx="8"/>
  <text class="code" x="350" y="110">p</text>
  <rect class="main" x="30" y="170" width="70" height="36" rx="8"/>
  <text class="code" x="65" y="194">a</text>
  <rect class="main" x="140" y="170" width="70" height="36" rx="8"/>
  <text class="code" x="175" y="194">a</text>
  <rect class="box" x="315" y="170" width="70" height="36" rx="8"/>
  <text class="code" x="350" y="194">a</text>
  <text class="soft" x="120" y="230">nav a picks these</text>
</svg>
== alt
The body holds a nav with two links and a paragraph with one link. Only the two links inside the nav are picked.
@end

@anatomy css An a inside a nav
nav a { color: purple; }
== part nav :: Where to look | Only inside a `<nav>`.
== part a :: What gets styled | The last part of a selector is the element that changes.
@end

@quiz Why is the link to the field still blue?
+ It isn't inside a `<nav>` | Right. It's an `a`, but it sits in a paragraph, so `nav a` passes it by.
- Only the first two links on a page can be changed | A rule reaches as many elements as it matches, wherever they come in the page.
- It comes after the menu | Order in the page doesn't matter here. What matters is what the link is inside.

@end

## Only one level down

A space reaches **any depth**. An `li` inside a list inside another list still counts as inside the outer one.

To reach only the next level down, the children, write `>` between them. This line-up has a list inside a list, and `.days > li` picks just the two days.

@pic Children and deeper
<svg viewBox="0 0 460 260">
  <path d="M230 46L125 76M230 46L350 76M125 112V142M125 178L80 208M125 178L220 208"/>
  <rect class="box" x="170" y="10" width="120" height="36" rx="8"/>
  <text class="code" x="230" y="34">ul.days</text>
  <rect class="mark" x="60" y="76" width="130" height="36" rx="8"/>
  <text class="code" x="125" y="100">li Friday</text>
  <rect class="mark" x="280" y="76" width="140" height="36" rx="8"/>
  <text class="code" x="350" y="100">li Saturday</text>
  <rect class="box" x="95" y="142" width="60" height="36" rx="8"/>
  <text class="code" x="125" y="166">ul</text>
  <rect class="box" x="20" y="208" width="120" height="36" rx="8"/>
  <text class="code" x="80" y="232">li Lanterns</text>
  <rect class="box" x="160" y="208" width="120" height="36" rx="8"/>
  <text class="code" x="220" y="232">li Ayo</text>
  <text class="soft" x="375" y="232">deeper down</text>
</svg>
== alt
The two days are children of the list with the class days. The two bands are further down, in a list inside Friday.
== note
`.days > li` picks the two highlighted boxes and stops there.
@end

@see css Children, and nothing deeper
.days > li {
  border: 2px solid teal;
}
== html
<ul class="days">
  <li>Friday
    <ul>
      <li>The Lanterns</li>
      <li>Ayo Bello</li>
    </ul>
  </li>
  <li>Saturday</li>
</ul>
@end

@quiz With `.days li` instead, how many items would get a border?
- 2 | That's what `>` gives. A space also looks deeper.
+ 4 | Right. Friday, Saturday, and the two bands, which are `li` elements somewhere inside `.days`.
- 1 | A selector matches every element that fits it, not only the first.

@end

## By its place in the list

You can pick an item by where it sits, without giving it a class. You add a colon and a word to the selector.

@pic Four items and what picks them
<svg viewBox="0 0 460 186">
  <rect class="mark" x="20" y="10" width="180" height="36" rx="8"/>
  <text x="110" y="34">1st item</text>
  <text class="start code" x="220" y="34">:first-child, odd</text>
  <rect class="box" x="20" y="54" width="180" height="36" rx="8"/>
  <text x="110" y="78">2nd item</text>
  <text class="start code" x="220" y="78">even</text>
  <rect class="mark" x="20" y="98" width="180" height="36" rx="8"/>
  <text x="110" y="122">3rd item</text>
  <text class="start code" x="220" y="122">odd</text>
  <rect class="box" x="20" y="142" width="180" height="36" rx="8"/>
  <text x="110" y="166">4th item</text>
  <text class="start code" x="220" y="166">:last-child, even</text>
</svg>
== alt
A list of four items. The first is first-child and odd, the second even, the third odd, the fourth last-child and even.
@end

| Selector | Picks an `li` that is |
|---|---|
| `li:first-child` | the first child of its parent |
| `li:last-child` | the last child of its parent |
| `li:nth-child(odd)` | 1st, 3rd, 5th and so on |
| `li:nth-child(even)` | 2nd, 4th, 6th and so on |

A colon word like this is called a **pseudo-class**. It asks something about the element that no tag or class says. There's no space before the colon.

@word pseudo-class, pseudo-classes :: A word after a colon in a selector, such as `:first-child`, that picks elements by their place or by what's happening to them.

@web html Stripe Saturday's line-up
1. Give every odd item the `background-color` `#eee6ff`.
2. Make the last item, the headliner, have `font-weight: bold`.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Saturday</h1>
<ul>
  <li>Noor and the Kites, 14:00</li>
  <li>Paper Harbour, 16:00</li>
  <li>Tomás Reyes, 18:00</li>
  <li>The Night Ferries, 21:00</li>
</ul>
== file style.css

== solve style.css
li:nth-child(odd) {
  background-color: #eee6ff;
}
li:last-child {
  font-weight: bold;
}
== wrong style.css | a space before the colon, which asks for something inside the li
li :nth-child(odd) {
  background-color: #eee6ff;
}
li :last-child {
  font-weight: bold;
}
== wrong style.css | picking even items in place of odd ones
li:nth-child(even) {
  background-color: #eee6ff;
}
li:last-child {
  font-weight: bold;
}
== tests
test('the first and third acts have a background', () => {
  expect($$('li').map((li) => css(li, 'backgroundColor') === 'rgb(238, 230, 255)'), 'Items 1 and 3 should be coloured, 2 and 4 should not').toEqual([true, false, true, false]);
});
test('only the last act is bold', () => {
  expect($$('li').map((li) => Number(css(li, 'fontWeight')) >= 600)).toEqual([false, false, false, true]);
});
== hint
Two rules. One starts `li:nth-child(odd)`, the other `li:last-child`.
== hint
`li:last-child { font-weight: bold; }` is the second one. Write the first in the same shape.
== why
Add a fifth act and both rules still do the right thing. With classes you'd have to move them by hand.
@end

## While something is happening

Some pseudo-classes are true only for a moment.

- `:hover` is true while the mouse pointer is over the element.
- `:focus-visible` is true when the browser should show where you are, mostly when you move to a link with the Tab key.

In most browsers, pressing Tab moves you from link to link. People who don't use a mouse need to see which one they're on.

@see css Point at a link, or click here and press Tab
a:hover {
  background-color: gold;
}
a:focus-visible {
  outline: 3px solid purple;
}
== html
<a href="map.html">Map</a>
<a href="food.html">Food stalls</a>
<a href="faq.html">Questions</a>
@end

`outline` draws a line around an element. You write it like `border`, and it takes up no room, so nothing on the page moves.

@web html Show which link you're on
1. A link under the pointer gets the `background-color` `gold`.
2. A link reached with Tab gets the `outline` `3px solid purple`.
== lock index.html
<link rel="stylesheet" href="style.css">
<a href="map.html">Map</a>
<a href="food.html">Food stalls</a>
<a href="faq.html">Questions</a>
== file style.css

== solve style.css
a:hover {
  background-color: gold;
}
a:focus-visible {
  outline: 3px solid purple;
}
== wrong style.css | leaving the pseudo-classes out, so the links always look that way
a {
  background-color: gold;
  outline: 3px solid purple;
}
== wrong style.css | only handling the mouse, so keyboard users get nothing new
a:hover {
  background-color: gold;
  outline: 3px solid purple;
}
== tests
const rules = () => [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.selectorText);
const has = (state, prop, value) => rules().some((r) => r.style[prop] === value && r.selectorText.split(',').some((s) => s.includes(state) && $('a').matches(s.replace(state, '').trim() || '*')));
test('a link under the pointer turns gold', () => {
  expect(has(':hover', 'backgroundColor', 'gold'), 'Write a rule for a:hover with background-color: gold').toBe(true);
});
test('a link reached with Tab gets a purple outline', () => {
  expect(has(':focus-visible', 'outlineColor', 'purple'), 'Write a rule for a:focus-visible with outline: 3px solid purple').toBe(true);
});
test('the links look plain until then', () => {
  expect(css('a', 'backgroundColor')).toBe('rgba(0, 0, 0, 0)');
  expect(css('a', 'outlineStyle')).toBe('none');
});
== hint
The pseudo-class sticks to the `a` with no space: `a:hover`.
== hint
Two rules: `a:hover` sets `background-color`, and `a:focus-visible` sets `outline`.
== why
Try it in your preview: point at a link, then click in an empty spot and press Tab. Both kinds of visitor can now see where they are.
@end

## Read it from the right

`:not()` turns a test around. `a:not(.sold)` means every `a` that doesn't have the class `sold`.

A longer selector makes sense when you start at its right end. Take `.days li:not(.sold)`: an `li`, without the class `sold`, somewhere inside `.days`.

@pic Start at the right end
<svg viewBox="0 0 460 128">
  <rect class="box" x="10" y="20" width="110" height="44" rx="8"/>
  <text class="code" x="65" y="48">.days</text>
  <rect class="main" x="170" y="20" width="70" height="44" rx="8"/>
  <text class="code" x="205" y="48">li</text>
  <rect class="mark" x="250" y="20" width="140" height="44" rx="8"/>
  <text class="code" x="320" y="48">:not(.sold)</text>
  <text class="soft" x="65" y="92">3. inside this</text>
  <text class="soft" x="205" y="92">1. take</text>
  <text class="soft" x="320" y="92">2. drop sold</text>
</svg>
== alt
Reading .days li:not(.sold): first take every li, then drop the sold ones, then keep those inside .days.
@end

### Where the space matters

The space is where people slip.

@spot css The box with `class="card new"` should turn yellow, and doesn't. Which line is wrong?
== code
.card {  ~~ Matches the box, which has the class card.
  background-color: white;  ~~ A starting colour that the next rule should replace.
}
.card .new {  /*!!*/
  background-color: gold;  ~~ A good declaration that never reaches the box.
}
== why
With a space, `.card .new` looks for an element with the class `new` **inside** a card. One element with both classes is written without a space: `.card.new`.
@end

@web html Mark the tickets you can still buy
In the list of passes, turn every pass that isn't sold out `green`. The class `sold` marks the ones that are. The list further down is about parking, so leave it black.
== lock index.html
<link rel="stylesheet" href="style.css">
<h2>Passes</h2>
<ul class="passes">
  <li class="sold">Friday</li>
  <li>Saturday</li>
  <li>Sunday</li>
  <li class="sold">Whole weekend</li>
</ul>
<h2>Parking</h2>
<ul>
  <li>North field</li>
</ul>
== file style.css

== solve style.css
.passes li:not(.sold) {
  color: green;
}
== wrong style.css | leaving out where to look, so the parking list turns green too
li:not(.sold) {
  color: green;
}
== wrong style.css | colouring every pass, sold out or not
.passes li {
  color: green;
}
== tests
test('Saturday and Sunday are green', () => {
  expect($$('.passes li').map((li) => css(li, 'color') === 'rgb(0, 128, 0)')).toEqual([false, true, true, false]);
});
test('the parking list stays black', () => {
  expect(css('ul:not(.passes) li', 'color')).toBe('rgb(0, 0, 0)');
});
== hint
Say it in words first: an `li`, inside `.passes`, that isn't `.sold`.
== hint
Write the parts in the order outside to inside: `.passes`, a space, then `li:not(.sold)`.
== why
One selector said where to look, what to take and what to leave out. The HTML didn't need a new class.
@end

@ask
? Should I learn a lot of selectors by heart?
No. A tag, a class, a space, `>` and a few pseudo-classes cover most days. Look the others up when you need one.
? What if two rules pick the same element?
The browser has a fixed way to choose between them. That's the next lesson.
? Can I put several pseudo-classes together?
Yes. `li:last-child:not(.sold)` is the last item, if it isn't sold out.
@end

@card What's the difference between <code>nav a</code> and <code>ul > li</code>? :: A space reaches any depth inside. <code>&gt;</code> reaches only direct children.
@card How is <code>.card.new</code> different from <code>.card .new</code>? :: The first is one element with both classes. The second is a <code>new</code> element inside a <code>card</code>.
@card Why style <code>:focus-visible</code>? :: So that someone using the keyboard can see which link they're on.
