---
title: "Checkpoint: the menu"
goal: Style a restaurant menu from a picture, then add a section of your own.
min: 20
v: 2
checkpoint: yes
---
Rana has opened a small Lebanese restaurant called Cedar Table. She has the words of her menu in a page, and it looks like a school essay. She sends you this sketch of what she wants.

@pic Rana's sketch
<svg viewBox="0 0 460 340">
  <rect class="box" x="60" y="10" width="340" height="320" rx="10"/>
  <text class="start big" x="80" y="46">Cedar Table</text>
  <text class="start soft" x="80" y="72">Open Tuesday to Sunday</text>
  <text class="start" x="80" y="106">To start</text>
  <rect class="main" x="80" y="118" width="300" height="94" rx="10"/>
  <text class="start" x="96" y="146">Hummus</text>
  <text class="start soft" x="96" y="172">Chickpeas and tahini</text>
  <text class="end" x="364" y="200">6</text>
  <rect class="mark" x="80" y="222" width="300" height="94" rx="10"/>
  <text class="start" x="96" y="250">Fattoush</text>
  <text class="start soft" x="96" y="276">Tomato and sumac</text>
  <text class="end" x="364" y="304">7</text>
</svg>
== alt
A name and opening days, a section title, then one box for each dish with its price at the bottom right. One box is marked as the special.
@end

@quiz Both dish boxes should get the same border, and only one is the special. How do you say that in HTML?
+ Both get the class `dish`, and one also gets `special` | Right. One element can have two classes, so it takes both rules.
- One gets `dish` and the other gets `special` | Then the special one wouldn't get the border of a dish.
- Both get the class `dish special` | Then both would be special.

@end

## Set the type

Start with what the whole page shares. The HTML is finished and locked for these first steps.

@pic Step 1 is about the text
<svg viewBox="0 0 460 120">
  <rect class="main" x="10" y="20" width="140" height="80" rx="10"/>
  <text x="80" y="65">typeface</text>
  <rect class="main" x="160" y="20" width="140" height="80" rx="10"/>
  <text x="230" y="55">size and</text>
  <text x="230" y="78">line height</text>
  <rect class="main" x="310" y="20" width="140" height="80" rx="10"/>
  <text x="380" y="55">width and</text>
  <text x="380" y="78">colours</text>
</svg>
== alt
Three cards: typeface, size and line height, width and colours.
@end

@web html Step 1: the type
In a `body` rule and a `h1, h2` rule, set:

1. `body`: a font list of `Georgia, serif`, size `17px`, line height `1.5`, at most `40ch` wide.
2. `body`: text in `#2b2118` on a background of `#fbf6ee`.
3. Both kinds of heading in `#1f5c3a`.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
== file style.css

== solve style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
== wrong style.css | colouring only the main heading
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1 {
  color: #1f5c3a;
}
== tests
test('the page uses Georgia at 17px, with room between lines', () => {
  expect(css('body', 'fontFamily')).toMatch(/^["']?georgia["']?,\s*serif$/i);
  expect(css('body', 'fontSize')).toBe('17px');
  expect(parseFloat(css('body', 'lineHeight'))).toBeCloseTo(25.5, 0);
});
test('the column is narrow', () => {
  expect(rect('body').width).toBeLessThan(480);
  expect(rect('body').width).toBeGreaterThan(250);
});
test('the text is dark brown on cream', () => {
  expect(css('body', 'color')).toBe('rgb(43, 33, 24)');
  expect(css('body', 'backgroundColor')).toBe('rgb(251, 246, 238)');
});
test('both headings are green', () => {
  expect(css('h1', 'color')).toBe('rgb(31, 92, 58)');
  expect(css('h2', 'color')).toBe('rgb(31, 92, 58)');
});
== goal
== hint
Six declarations go in `body` and one in `h1, h2`.
== hint
The width is `max-width: 40ch;`, and the two colours are `color` and `background-color`.
== why
Everything inside `body` takes its font and text colour, so one rule dressed the whole menu.
@end

## Box up each dish

Now each dish gets its own box. Think about which room is inside the box and which is outside it.

@pic Inside and outside a dish
<svg viewBox="0 0 460 200">
  <rect class="mark" x="90" y="20" width="280" height="70" rx="12"/>
  <rect class="box" x="110" y="36" width="240" height="38"/>
  <text x="230" y="61">Hummus</text>
  <rect class="mark" x="90" y="120" width="280" height="70" rx="12"/>
  <rect class="box" x="110" y="136" width="240" height="38"/>
  <text x="230" y="161">Fattoush</text>
  <path d="M230 90v30M220 90h20M220 120h20"/>
  <text class="start" x="248" y="111">margin</text>
  <path class="dash" d="M370 28h30"/>
  <text class="start" x="404" y="33">border</text>
  <path class="dash" d="M98 55H70"/>
  <text class="end" x="66" y="60">padding</text>
</svg>
== alt
Two dish boxes. Padding is between the words and the border, and margin is between the two boxes.
@end

@web html Step 2: the dishes
Add a `.dish` rule.

1. A white background, `#ffffff`, and `16px` of padding.
2. A solid border, `1px`, in `#e3d5bf`, with corners of `12px`.
3. `16px` of space under each dish.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
== file style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
== solve style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
.dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
== wrong style.css | styling an element called dish, without the dot
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
== tests
test('each dish is a white box with room inside', () => {
  for (const d of $$('.dish')) {
    expect(css(d, 'backgroundColor')).toBe('rgb(255, 255, 255)');
    expect(css(d, 'paddingLeft')).toBe('16px');
  }
});
test('it has a thin border and round corners', () => {
  expect(css('.dish', 'borderTopStyle')).toBe('solid');
  expect(css('.dish', 'borderTopWidth')).toBe('1px');
  expect(css('.dish', 'borderTopColor')).toBe('rgb(227, 213, 191)');
  expect(css('.dish', 'borderTopLeftRadius')).toBe('12px');
});
test('the dishes are 16px apart', () => {
  const [a, b] = $$('.dish').map((d) => rect(d));
  expect(b.top - a.bottom).toBeCloseTo(16, 0);
});
== goal
== hint
One rule, `.dish`, with five declarations.
== hint
The last one is `margin-bottom: 16px;`.
== why
A class did it for every dish at once, and it will for every dish Rana adds.
@end

## Prices and the special

The price should be easy to find, and the special should catch the eye without shouting.

@pic What changes in this step
<svg viewBox="0 0 460 150">
  <rect class="box" x="40" y="20" width="160" height="110" rx="12"/>
  <text x="120" y="60">any dish</text>
  <text class="big end" x="182" y="110">6</text>
  <rect class="mark" x="260" y="20" width="160" height="110" rx="12"/>
  <text x="340" y="60">special</text>
  <text class="big end" x="402" y="110">7</text>
</svg>
== alt
Two dish boxes. Both have a large price on the right, and the special has a marked box.
@end

@web html Step 3: the finishing touches
1. `.price`: bold, on the right, in `#9a3b12`.
2. `.special`: a `2px solid #d98b2b` border and a background of `#fff4dc`.

Put the `.special` rule below `.dish`, so that it wins where they both set something.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
== file style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
.dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
== solve style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
.dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
.price {
  font-weight: bold;
  text-align: right;
  color: #9a3b12;
}
.special {
  border: 2px solid #d98b2b;
  background-color: #fff4dc;
}
== wrong style.css | the special rule above the dish rule, so the dish rule wins
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
.special {
  border: 2px solid #d98b2b;
  background-color: #fff4dc;
}
.dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
.price {
  font-weight: bold;
  text-align: right;
  color: #9a3b12;
}
== tests
test('the prices are bold, red-brown and on the right', () => {
  for (const p of $$('.price')) {
    expect(Number(css(p, 'fontWeight'))).toBeGreaterThanOrEqual(600);
    expect(css(p, 'textAlign')).toBe('right');
    expect(css(p, 'color')).toBe('rgb(154, 59, 18)');
  }
});
test('the special has its own border and background', () => {
  expect(css('.special', 'borderTopWidth')).toBe('2px');
  expect(css('.special', 'borderTopColor')).toBe('rgb(217, 139, 43)');
  expect(css('.special', 'backgroundColor')).toBe('rgb(255, 244, 220)');
});
test('the other dish stays white', () => {
  expect(css('.dish', 'backgroundColor')).toBe('rgb(255, 255, 255)');
});
== goal
== hint
Two new rules at the end of the file.
== hint
`.price` has `font-weight`, `text-align` and `color`. `.special` has `border` and `background-color`.
== why
`.dish` and `.special` are both classes, so between them the later rule wins.
@end

## Add the sweets

Rana writes again: she forgot dessert. The style sheet is ready, so this time you only write HTML.

@pic The new section follows the same pattern
<svg viewBox="0 0 460 210">
  <rect class="box" x="120" y="10" width="220" height="40" rx="8"/>
  <text x="230" y="36">h2: Sweets</text>
  <rect class="main" x="120" y="60" width="220" height="140" rx="12"/>
  <text class="code" x="230" y="86">div.dish</text>
  <rect class="box" x="140" y="98" width="180" height="26" rx="4"/>
  <text x="230" y="116">name</text>
  <rect class="box" x="140" y="130" width="180" height="26" rx="4"/>
  <text x="230" y="148">description</text>
  <rect class="box" x="140" y="162" width="180" height="26" rx="4"/>
  <text x="230" y="180">price</text>
</svg>
== alt
A section title, then one dish box that holds a name, a description and a price.
== note
`div.dish` is short for a `div` with the class `dish`.
@end

@web html Step 4: a section of your own
Below the fattoush, add a section title **Sweets** and two dishes: **Baklava**, `4`, and **Muhallabia**, `5`. Write a short description for each, in the same form as the other dishes.
== file index.html
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
== lock style.css
body {
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1.5;
  max-width: 40ch;
  color: #2b2118;
  background-color: #fbf6ee;
}
h1, h2 {
  color: #1f5c3a;
}
.dish {
  background-color: #ffffff;
  padding: 16px;
  border: 1px solid #e3d5bf;
  border-radius: 12px;
  margin-bottom: 16px;
}
.price {
  font-weight: bold;
  text-align: right;
  color: #9a3b12;
}
.special {
  border: 2px solid #d98b2b;
  background-color: #fff4dc;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
<h2>Sweets</h2>
<div class="dish">
  <h3>Baklava</h3>
  <p>Thin pastry, pistachios and syrup.</p>
  <p class="price">4</p>
</div>
<div class="dish">
  <h3>Muhallabia</h3>
  <p>Milk pudding with rose water.</p>
  <p class="price">5</p>
</div>
== wrong index.html | both sweets in one box
<link rel="stylesheet" href="style.css">
<h1>Cedar Table</h1>
<p>Open Tuesday to Sunday, 12 to 22.</p>
<h2>To start</h2>
<div class="dish">
  <h3>Hummus</h3>
  <p>Chickpeas, tahini and lemon, with warm bread.</p>
  <p class="price">6</p>
</div>
<div class="dish special">
  <h3>Fattoush</h3>
  <p>Crisp bread, tomato, cucumber and sumac.</p>
  <p class="price">7</p>
</div>
<h2>Sweets</h2>
<div class="dish">
  <h3>Baklava</h3>
  <p>Thin pastry, pistachios and syrup.</p>
  <p class="price">4</p>
  <h3>Muhallabia</h3>
  <p>Milk pudding with rose water.</p>
  <p class="price">5</p>
</div>
== tests
test('there is a second section called Sweets', () => {
  expect($$('h2').map((h) => h.textContent.trim().toLowerCase())).toEqual(['to start', 'sweets']);
});
test('each sweet has its own dish box, name and price', () => {
  const dishes = $$('.dish').slice(2);
  expect(dishes).toHaveLength(2);
  expect(dishes.map((d) => d.querySelector('h3')?.textContent.trim().toLowerCase())).toEqual(['baklava', 'muhallabia']);
  expect(dishes.map((d) => d.querySelector('.price')?.textContent.trim())).toEqual(['4', '5']);
});
test('each sweet has a description', () => {
  for (const d of $$('.dish').slice(2)) expect(d.querySelectorAll('p:not(.price)').length).toBeGreaterThanOrEqual(1);
});
== hint
Copy the shape of one dish: a `div` with `class="dish"`, and inside it an `h3` and two paragraphs.
== hint
The price paragraph is `<p class="price">4</p>`. The new `h2` goes before the first sweet.
== why
You didn't write any CSS, and the new dishes already match. That's what classes are for.
@end

## When a dish looks wrong

@spot html Rana adds a dish herself, and it has no box. Which line is to blame?
== code
<div class="Dish">  <!--!!-->
  <h3>Lentil soup</h3>  ~~ A heading inside the dish, as in the others
  <p>With lemon and cumin.</p>  ~~ An ordinary description, which needs no class
  <p class="price">5</p>  ~~ The price has its class, so it's styled
</div>
== why
Class names count capital letters. `Dish` and `dish` are two different names, so the `.dish` rule doesn't reach it.
@end

@ask
? Could I put the price on the same line as the name?
Yes, and many menus do. It needs a way of placing things side by side, which comes with layouts.
? Should the special be written in the HTML or only in the CSS?
In both, in a sense. The HTML says which dish is special with a class, and the CSS says what special looks like.
@end

@card An element has <code>class="dish special"</code>. Both classes set the background. Which wins? :: The rule that comes later in the style sheet.
@card A class rule reaches nothing although the names look the same. What do you check? :: The dot, the spelling and the capital letters.
