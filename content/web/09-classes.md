---
title: Style some and not others
goal: Name elements with classes so a rule reaches only the ones you mean.
min: 15
v: 2
---
A dog wash has a price list, and this month one offer should jump out. Three lines on this page are paragraphs, and only one of them looks different.

@see css One paragraph stands out
.offer {
  background-color: #ffe9a8;
  font-weight: bold;
}
== html
<h1>Soggy Dog Wash</h1>
<p>Wash and dry: 25</p>
<p class="offer">First visit for puppies: half price</p>
<p>Nail trim: 8</p>
== style
body { font-family: system-ui, sans-serif; line-height: 1.5; }
@end

@quiz Why couldn't a rule that starts with `p` do this?
+ It would colour all three paragraphs | Right. `p` means every paragraph. To pick one, it needs a name of its own.
- Paragraphs can't have a background | They can. The one in the picture is a paragraph.
- The rule would only reach the first paragraph | An element's name in a rule reaches every element with that name.

@end

## Give an element a name

You add a `class` to the opening tag. In CSS you write a dot and then that name.

@pic The same name on both sides
<svg viewBox="0 0 460 140">
  <text class="soft" x="100" y="22">index.html</text>
  <rect class="box" x="10" y="36" width="180" height="60" rx="10"/>
  <text class="code" x="100" y="71">class="offer"</text>
  <path d="M202 66h56"/>
  <path class="solid" d="M258 58l12 8-12 8z"/>
  <text class="soft" x="360" y="22">style.css</text>
  <rect class="main" x="282" y="36" width="168" height="60" rx="10"/>
  <text class="code" x="366" y="71">.offer { }</text>
  <text x="230" y="126">the name joins the two</text>
</svg>
== alt
On the left the HTML says class="offer", on the right the CSS says .offer. An arrow joins them by the shared name.
@end

### In the HTML

@anatomy html In the HTML
<p class="offer">Half price for puppies</p>
== part class :: Attribute | The word `class`, the same for every name you give.
== part "offer" :: The name | You invent it. Put it in quotes.
@end

### In the CSS

@anatomy css In the CSS
.offer { color: crimson; }
== part . :: Dot | Means "what follows is a class name".
== part offer :: Name | Spelled exactly as in the HTML, capital letters too.
@end

The dot belongs to CSS only. In the HTML it's `class="offer"`, with no dot.

@word ~class, classes :: A name you give to elements so that CSS can find them, such as `class="offer"`.

The first line of each `index.html` here is the `<link rel="stylesheet">` line you already know.

@web html Make today's news stand out
Give the second paragraph the class `news`. Then write a rule for that class with `color: crimson;`.
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Soggy Dog Wash</h1>
<p>Open every day but Monday.</p>
<p>We now wash rabbits too.</p>
== file style.css
h1 {
  color: #14506b;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h1>Soggy Dog Wash</h1>
<p>Open every day but Monday.</p>
<p class="news">We now wash rabbits too.</p>
== solve style.css
h1 {
  color: #14506b;
}
.news {
  color: crimson;
}
== wrong style.css | forgetting the dot, so CSS looks for an element called news
h1 {
  color: #14506b;
}
news {
  color: crimson;
}
== wrong index.html | writing the dot inside the HTML
<link rel="stylesheet" href="style.css">
<h1>Soggy Dog Wash</h1>
<p>Open every day but Monday.</p>
<p class=".news">We now wash rabbits too.</p>
== tests
test('the news is crimson', () => {
  expect($$('p.news'), 'Does the second paragraph have class="news"?').toHaveLength(1);
  expect(css($$('p')[1], 'color'), 'The class is there, the colour isn\'t. Does the rule start with a dot?').toBe('rgb(220, 20, 60)');
});
test('the other paragraph stays black', () => {
  expect(css($$('p')[0], 'color')).toBe('rgb(0, 0, 0)');
});
== hint
The HTML change goes inside the second `<p>`, before the `>`.
== hint
`<p class="news">` in the HTML, and `.news { color: crimson; }` in the CSS.
== why
The name in the HTML and the name after the dot match, so the rule found that one paragraph.
@end

## One name, many elements

### Sharing a class

Any number of elements can share a class. One element can also have several classes: put them in the same quotes with a space between.

@see css Two classes on one line
.sold-out {
  color: #6b6b6b;
}
.new {
  font-weight: bold;
}
== html
<p class="new">Oat shampoo</p>
<p class="sold-out">Tick comb</p>
<p class="new sold-out">Drying towel</p>
== style
body { font-family: system-ui, sans-serif; }
== note
The towel is both, so it gets both rules.
@end

A space separates names, so a name can't contain one. Join words with a hyphen, as in `sold-out`.

### When two rules disagree

When a rule for `p` and a rule for a class set the same property, the class wins, because it's more exact.

@quiz The CSS has `p { color: black; }` and `.new { color: green; }`. What colour is `<p class="new">`?
+ Green | Right. The class rule is more exact than the rule for all paragraphs.
- Black | The `p` rule reaches it too, but the class rule beats it.
- Both, one half each | An element has one text colour. One rule has to win.

@end

## Boxes with no meaning

### Two new elements

Sometimes you want to style something that isn't a heading, a paragraph or a list. There are two elements for that. `<div>` groups whole lines together. `<span>` marks a few words inside a line. On their own they change nothing about the look, except that a `div` starts on a new line.

### What goes inside what

@nest One service, grouped
<div>
  <h2>Full bath</h2>
  <p>Wash, dry and brush for <span>30</span></p>
</div>
@end

@see css A div and a span, styled
.service {
  background-color: #e3f1f7;
}
.price {
  color: #b3261e;
  font-weight: bold;
}
== html
<div class="service">
  <h2>Full bath</h2>
  <p>Wash, dry and brush for <span class="price">30</span></p>
</div>
== style
body { font-family: system-ui, sans-serif; }
@end

If an element with a meaning fits, use that one. Reach for `div` and `span` when nothing does.

@web html Mark the price
Make only the number `8` bold and dark green. Wrap it in a `span` with the class `price`, then write the rule.
== file index.html
<link rel="stylesheet" href="style.css">
<h2>Nail trim</h2>
<p>Quick and calm, for 8 per dog.</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h2>Nail trim</h2>
<p>Quick and calm, for <span class="price">8</span> per dog.</p>
== solve style.css
body {
  font-family: system-ui, sans-serif;
}
.price {
  color: darkgreen;
  font-weight: bold;
}
== wrong index.html | putting the class on the whole paragraph
<link rel="stylesheet" href="style.css">
<h2>Nail trim</h2>
<p class="price">Quick and calm, for 8 per dog.</p>
== tests
test('a span holds just the number', () => {
  expect($$('span.price'), 'There should be one span with class="price"').toHaveLength(1);
  expect($('span.price').textContent.trim()).toBe('8');
});
test('the number is bold and dark green', () => {
  expect(css('span.price', 'color')).toBe('rgb(0, 100, 0)');
  expect(Number(css('span.price', 'fontWeight'))).toBeGreaterThanOrEqual(600);
});
test('the rest of the sentence is unchanged', () => {
  expect(css('p', 'color')).toBe('rgb(0, 0, 0)');
});
== hint
The tags go around the `8` only: `<span class="price">8</span>`
== hint
The rule starts `.price {` and holds `color` and `font-weight`.
== why
A `span` gives you a handle on a few words without saying anything new about them.
@end

## Good names, and the comma

### Name what it is

Name a class after what the thing **is**, not how it looks today. If `.red-text` turns blue next month, the name lies. `.warning` stays true.

@sort Which names will still make sense after a redesign?
== buckets
Says what it is
Says how it looks
== items
1 price | However prices are drawn, this is still a price.
2 big-green | It describes today's size and colour.
1 sold-out | It's about the item, whatever style shows it.
2 left-box | If the box moves to the right, the name is wrong.
== why
Looks change. What something is rarely does.
@end

### One rule, two selectors

When two rules would have the same declarations, write one rule and separate the selectors with a comma. The comma means "and also".

@see css One rule for two kinds of heading
h1, h2 {
  color: #14506b;
  font-family: Georgia, serif;
}
== html
<h1>Soggy Dog Wash</h1>
<h2>Prices</h2>
<p>Cash or card.</p>
@end

You may also meet `id="..."` in HTML. It's a name that only one element on a page can have, and links and forms use it. For styling, stick to classes.

## A price list of your own

@pic What the finished list needs
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="270" height="180" rx="10"/>
  <text class="start big" x="30" y="46">Soggy Dog Wash</text>
  <text class="start" x="30" y="78">Winter prices</text>
  <text class="start" x="30" y="112">Small dog: 18</text>
  <rect class="mark" x="20" y="146" width="250" height="32" rx="6"/>
  <text class="start" x="30" y="167">Muddy paws are free</text>
  <path class="dash" d="M230 56h66M150 107h146M270 162h26"/>
  <text class="start code" x="302" y="61">h1, h2</text>
  <text class="start code" x="302" y="112">.price</text>
  <text class="start code" x="302" y="167">.offer</text>
</svg>
== alt
A sketch of the page. The two headings are reached by h1, h2, the numbers by .price and the last line by .offer.
@end

@web html The winter price list
Build the style so the list reads well and the offer stands out. Add classes in `index.html` as you need them.

1. Both headings (`h1` and `h2`) in the same colour, `#14506b`, using one rule.
2. The three numbers in bold, each in a `span` with the class `price`.
3. The last line, about winter, has the class `offer` and a background of `#ffe9a8`.
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Soggy Dog Wash</h1>
<h2>Winter prices</h2>
<p>Small dog: 18</p>
<p>Large dog: 30</p>
<p>Towel dry only: 10</p>
<p>Muddy paws are free all winter.</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2a30;
  background-color: #fbfaf7;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h1>Soggy Dog Wash</h1>
<h2>Winter prices</h2>
<p>Small dog: <span class="price">18</span></p>
<p>Large dog: <span class="price">30</span></p>
<p>Towel dry only: <span class="price">10</span></p>
<p class="offer">Muddy paws are free all winter.</p>
== solve style.css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2a30;
  background-color: #fbfaf7;
}
h1, h2 {
  color: #14506b;
}
.price {
  font-weight: bold;
}
.offer {
  background-color: #ffe9a8;
}
== wrong style.css | leaving out the comma, which means something else
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2a30;
  background-color: #fbfaf7;
}
h1 h2 {
  color: #14506b;
}
.price {
  font-weight: bold;
}
.offer {
  background-color: #ffe9a8;
}
== wrong style.css | writing the class names without dots
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2a30;
  background-color: #fbfaf7;
}
h1, h2 {
  color: #14506b;
}
price {
  font-weight: bold;
}
offer {
  background-color: #ffe9a8;
}
== tests
test('both headings have the same blue', () => {
  expect(css('h1', 'color')).toBe('rgb(20, 80, 107)');
  expect(css('h2', 'color')).toBe('rgb(20, 80, 107)');
});
test('the three numbers are bold', () => {
  expect($$('span.price').map((e) => e.textContent.trim())).toEqual(['18', '30', '10']);
  for (const e of $$('span.price')) expect(Number(css(e, 'fontWeight'))).toBeGreaterThanOrEqual(600);
});
test('only the offer has the yellow background', () => {
  expect($$('.offer')).toHaveLength(1);
  expect($('.offer').textContent).toMatch(/winter/i);
  expect(css('.offer', 'backgroundColor')).toBe('rgb(255, 233, 168)');
});
== goal
== hint
Do the HTML first: three `span`s around the numbers and one `class` on the last paragraph.
== hint
The CSS needs three new rules: `h1, h2`, `.price` and `.offer`.
== why
The page has six kinds of line and you reached exactly the ones you meant.
@end

@ask
? Can two different elements have the same class?
Yes. A `p`, a `div` and a `span` can all have `class="offer"`, and `.offer` reaches all of them.
? Do I have to give everything a class?
No. When every paragraph should look the same, a rule for `p` is enough. Add a class when some need to differ.
@end

@card How do you write a class in HTML, and how in CSS? :: <code>class="offer"</code> in HTML, <code>.offer</code> in CSS. The dot is only in the CSS.
@card What's the difference between <code>div</code> and <code>span</code>? :: <code>div</code> groups whole lines and starts on a new line. <code>span</code> marks words inside a line.
@card Why name a class <code>warning</code> and not <code>red</code>? :: The look may change, and the name should still be true.
