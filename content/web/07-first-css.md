---
title: Give your page a look
goal: Change the colours and the alignment of a page with CSS.
min: 14
v: 2
---
So far every page you made was black text on white. That's all HTML gives you, because HTML only says what things are. How they look is written in a second language, **CSS**.

Here is one heading with some CSS on it.

@see css A heading with a colour
h1 {
  color: teal;
}
== html
<h1>Green Fork</h1>
<p>Lunch until three.</p>
@end

Read it like a note to a painter: for every `h1`, make the `color` teal.

@quiz The page also has a paragraph. Why did it stay black?
- Paragraphs can't have a colour | They can. Nobody asked for one here.
+ The note only talks about `h1` | Right. What you write in front of the braces decides who gets the change.
- The colour was used up | A colour can be used as often as you like. You'll do that in a minute.

@end

## Change the colour

The page is on one tab and its CSS is on the other. You're looking at the CSS.

@web html Paint the heading
Make the heading `crimson` instead of teal.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Green Fork</h1>
<p>Lunch until three.</p>
== file style.css
h1 {
  color: teal;
}
== solve style.css
h1 {
  color: crimson;
}
== wrong style.css | changing the element instead of the colour
crimson {
  color: teal;
}
== tests
test('the heading is crimson', () => {
  expect(css('h1', 'color'), 'The heading isn\'t crimson yet').toBe('rgb(220, 20, 60)');
});
test('the paragraph is still black', () => {
  expect(css('p', 'color')).toBe('rgb(0, 0, 0)');
});
== hint
Only one word has to change. It's the one after `color:`.
== hint
The line becomes `color: crimson;`
== why
You changed one word in one file, and the page followed. On a site with fifty pages that share this file, all fifty would have changed.
@end

## A rule, taken apart

One note to the painter is called a rule. It always has the same form.

@anatomy css One rule
h1 { color: teal; }
== part h1 :: Selector | Which elements it's for.
== part color :: Property | What you want to change.
== part teal :: Value | What to change it to.
== part color: teal; :: Declaration | A property and its value together. A colon in the middle, a semicolon at the end.
@end

The braces `{` and `}` hold the declarations together. You can put as many between them as you need, each on its own line.

@see css Two declarations in one rule
h1 {
  color: teal;
  text-align: center;
}
== html
<h1>Green Fork</h1>
<p>Lunch until three.</p>
@end

`text-align` decides where the text sits in its line: `left`, `center` or `right`.

@word selector, selectors :: The part of a CSS rule in front of the braces. It says which elements the rule is for, such as `h1`.
@word ~property, properties :: What a rule changes, such as `color` or `text-align`.
@word declaration, declarations :: One property with its value, such as `color: teal;`.

@sort What is each piece?
== buckets
Selector
Property
Value
== items
1 p | It stands in front of the braces and says who the rule is for.
2 text-align | It names what will change.
3 center | It says what to change it to.
1 h2 | An element's name, in front of the braces.
3 navy | A colour is what you give to `color`.
2 color | It names what will change. The colour itself comes after the colon.
== why
In front of the braces: who. Before the colon: what. After the colon: what it becomes.
@end

## Where the rules live

CSS goes into a file of its own, called a style sheet, with a name that ends in `.css`. The page has to say which one it uses. One line does that.

@anatomy html The line that connects them
<link rel="stylesheet" href="style.css">
== part <link :: The tag | It connects the page to another file. It has no closing tag.
== part rel="stylesheet" :: What kind | Says that the file is a style sheet.
== part href="style.css" :: Which file | The file's name, as in a link.
@end

@word style sheet, style sheets, stylesheet :: A file with CSS rules in it. Many pages can use the same one.

@web html The page forgot its style sheet
The rules in `style.css` are fine, and the page shows none of them. Add the missing line at the top of `index.html`.
== file index.html
<h1>Harbour Cinema</h1>
<p>Tonight at eight.</p>
== lock style.css
h1 {
  color: purple;
}
p {
  text-align: right;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h1>Harbour Cinema</h1>
<p>Tonight at eight.</p>
== wrong index.html | a link you can click instead of a link to the style sheet
<a href="style.css">style.css</a>
<h1>Harbour Cinema</h1>
<p>Tonight at eight.</p>
== tests
test('the heading is purple', () => {
  expect(css('h1', 'color'), 'The rules still don\'t arrive. Check the spelling in your line').toBe('rgb(128, 0, 128)');
});
test('the paragraph is on the right', () => {
  expect(css('p', 'textAlign')).toBe('right');
});
== hint
It's the line in the picture above. It needs three things: `link`, `rel` and `href`.
== hint
`<link rel="stylesheet" href="style.css">` goes above the heading.
== why
A page without that line has no idea the file exists. When none of your CSS works, look here first.
@end

## When nothing happens

CSS never shows an error. When a browser can't read a declaration, it leaves that one out and goes on. So a small slip looks like nothing at all.

@spot css The paragraph should be navy and centred, and it's neither. Which line is to blame?
== code
h1 {
  color: teal;  ~~ a property, a colon, a value and a semicolon, so it's fine
}
p {
  color: navy  /*!!*/
  text-align: center;  ~~ this line is right, but the one above it never ended
}
== why
There's no semicolon after `navy`. The browser reads on until it finds one, so it sees `color: navy text-align: center;` as a single declaration. That isn't a colour, and it drops the whole thing. One missing mark cost you two lines.
@end

## Dress the bike shop

Your bike shop is back. This time the style sheet is empty.

@web html Colours for Pedal Works
1. A page with a pale background: `background-color` for `body`, with the value `ivory`. `body` is everything you see on the page.
2. The main heading `darkgreen` and in the centre.
3. The section title `darkgreen` too.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Pedal Works</h1>
<p>We fix bikes while you wait.</p>
<h2>Opening hours</h2>
<p>Tuesday to Saturday, 9 to 17.</p>
== file style.css

== solve style.css
body {
  background-color: ivory;
}
h1 {
  color: darkgreen;
  text-align: center;
}
h2 {
  color: darkgreen;
}
== wrong style.css | a background on the heading instead of the page
h1 {
  background-color: ivory;
  color: darkgreen;
  text-align: center;
}
h2 {
  color: darkgreen;
}
== wrong style.css | a missing brace, so the rules after it are lost
body {
  background-color: ivory;
h1 {
  color: darkgreen;
  text-align: center;
}
== tests
test('the page has an ivory background', () => {
  expect(css('body', 'backgroundColor')).toBe('rgb(255, 255, 240)');
});
test('the main heading is dark green and centred', () => {
  expect(css('h1', 'color')).toBe('rgb(0, 100, 0)');
  expect(css('h1', 'textAlign')).toBe('center');
});
test('the section title is dark green', () => {
  expect(css('h2', 'color')).toBe('rgb(0, 100, 0)');
});
test('the paragraphs keep their own colour', () => {
  expect(css('p', 'color')).toBe('rgb(0, 0, 0)');
});
== goal
== hint
You need three rules: one for `body`, one for `h1`, one for `h2`.
== hint
The first one is
`body { background-color: ivory; }`
== hint
The rule for `h1` holds two declarations. Every rule ends with its own `}`.
== why
Three rules, and it looks like someone cared. Later you'll learn to write one rule for `h1` and `h2` together, so that you don't say the same thing twice.
@end

@deep More colours than the ones with names
About 150 colours have a name in CSS. For any other colour you write a code such as `#0f766e`: a `#` and six characters that say how much red, green and blue to mix, two characters for each. `00` is none and `ff` is all of it.

Nobody works these out by hand. You pick a colour in a design tool or in the browser's colour picker and copy its code.
@end

@ask
? Why isn't it all one language?
It used to be mixed: early pages had colours written into the HTML, on every heading of every page. Changing a colour meant changing all of them. With CSS in its own file, the look is in one place.
? Does it matter that I write "color" and not "colour"?
Yes. CSS uses the American spelling, and it ignores a property called `colour`.
@end

@card What are the three parts of <code>h1 { color: teal; }</code>? :: The selector (<code>h1</code>, who), the property (<code>color</code>, what) and the value (<code>teal</code>, what it becomes).
@card None of your CSS works. What do you check first? :: Whether the page has the line <code>&lt;link rel="stylesheet" href="style.css"&gt;</code>, spelled right.
@card What does a browser do with a declaration it can't read? :: It skips it without a message and goes on with the next one.
