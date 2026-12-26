---
title: Find out why it looks wrong
goal: Use the developer tools and four questions to find why a style doesn't work.
min: 15
v: 2
---
The pool's opening times should be in large white letters on blue. They aren't, and nothing on the screen says why.

@see css Written, and not working
.times {
  background-color: #0b5c7a;
  color: white;
  font-size: 28 px;
}
== html
<h1>Riverside Pool</h1>
<p class="time">Open 7 to 21</p>
== style
body { font-family: system-ui, sans-serif; }
== note
Two different mistakes are hiding here.
@end

CSS stays silent when something is wrong: it skips what it can't use and carries on. So you need a way to ask the browser what it did with your rules.

@quiz What happens to a declaration the browser can't read?
+ It's left out, and everything else carries on | Right. No message appears on the page.
- An error message appears on the page | CSS never does that. The page is drawn without the declaration.
- The whole style sheet is thrown away | Only the part that can't be read is lost.

@end

## Ask the browser

### Open the developer tools

Every desktop browser has tools for people who build pages. Right click anything on a page and choose **Inspect**. In Safari you first have to switch on the features for web developers in its settings.

@pic The tools, beside the page
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="10" width="200" height="210" rx="8"/>
  <text class="soft" x="110" y="34">Your page</text>
  <rect class="mark" x="30" y="80" width="160" height="40" rx="6"/>
  <text x="110" y="105">Open 7 to 21</text>
  <rect class="box" x="222" y="10" width="228" height="100" rx="8"/>
  <text class="soft" x="336" y="34">Elements: the HTML</text>
  <rect class="mark" x="234" y="56" width="204" height="30" rx="4"/>
  <text class="code" x="336" y="76">&lt;p class="time"&gt;</text>
  <rect class="main" x="222" y="120" width="228" height="100" rx="8"/>
  <text x="336" y="144">Styles: the CSS</text>
  <text class="code" x="336" y="180">.times { … }</text>
  <path class="dash" d="M190 100 234 72"/>
</svg>
== alt
The page on the left. On the right, the Elements view shows the HTML with one element picked, and under it the Styles list shows CSS.
== note
The layout differs a little between browsers, and the tools can sit below the page.
@end

The tools pick the element you clicked in a view of the HTML, usually called **Elements** (in Firefox it's **Inspector**). Beside it, a list called **Styles** shows every rule that reaches that element.

@word ~developer tools, inspector :: Tools built into the browser that show the HTML and CSS of any page as the browser sees it.

@order text You want to know why a line isn't blue. Put the steps in order.
== lines
Right click the line on the page.
Choose Inspect.
Check that the right element is picked in the HTML view.
Read the Styles list for that element.
== why
The Styles list always belongs to the element that's picked, so check that before you read.
@end

Try it on a real page when you're at a computer, this one too. Nothing you change there is saved.

## Reading the Styles list

### Three signs of trouble

@rule What you might see
| In the Styles list | What it means |
|---|---|
| Your rule isn't there | The selector doesn't match the element, or the file never arrived |
| Crossed out, with a warning sign | The browser can't read it |
| Crossed out, no sign | It's fine, but another declaration won |
@end

The list puts the strongest rule at the top. The number after `style.css` is the line where the rule starts. Here is a drawing of the list for `<h1 class="title">`.

@inspect Which lines didn't take effect?
Click every declaration the heading is not using.
== html
<div class="pane">
  <div class="rule"><b>.title {</b><span class="file">style.css:9</span></div>
  <p class="ok">color: navy;</p>
  <b>}</b>
  <div class="rule"><b>.title {</b><span class="file">style.css:4</span></div>
  <p class="over">color: teal;</p>
  <p class="bad">⚠ font-size: 28 px;</p>
  <p class="ok">text-align: center;</p>
  <b>}</b>
  <div class="rule"><b>h1 {</b><span class="file">style.css:1</span></div>
  <p class="lost">color: gray;</p>
  <b>}</b>
</div>
== css
:host { font: 15px/1.6 ui-monospace, monospace; color: #1f2933; }
.pane { background: #fff; border: 1px solid #c5ced8; border-radius: 8px; padding: 12px; max-width: 320px; }
.rule { display: flex; justify-content: space-between; }
.file { color: #5b6773; }
p { margin: 0; padding-left: 20px; }
.over, .lost { text-decoration: line-through; color: #5b6773; }
.bad { text-decoration: line-through; color: #8a4b00; }
== issues
.over :: Beaten by a later rule | No warning sign, so it was readable. The `.title` rule on line 9 sets `color` too, and it comes later in the file.
.bad :: Can't be read | The warning sign says so. A number and its unit are written together, as in `28px`.
.lost :: Beaten by a class | It's spelled correctly. A class rule sets `color` too, and a class beats an element name.
== why
Crossed out means "not used". The warning sign tells you whether it's your spelling or a competing rule.
@end

### The box drawing

The tools also draw the four layers of the element you picked, with the size of each in numbers. Look for it beside or under the Styles list, or on a tab called Computed or Layout.

@pic The box drawing for a button
<svg viewBox="0 0 460 250">
  <rect class="dash" x="10" y="10" width="440" height="230" rx="8"/>
  <text class="soft" x="60" y="32">margin</text>
  <text x="230" y="32">16</text>
  <rect class="mark" x="60" y="44" width="340" height="162" rx="6"/>
  <text class="soft" x="112" y="66">border</text>
  <text x="230" y="66">2</text>
  <rect class="box" x="100" y="78" width="260" height="94" rx="6"/>
  <text class="soft" x="152" y="100">padding</text>
  <text x="230" y="100">12</text>
  <rect class="main" x="160" y="112" width="140" height="40" rx="4"/>
  <text class="code" x="230" y="137">160 × 24</text>
</svg>
== alt
Nested rectangles for margin, border, padding and content, with the numbers 16, 2, 12 and 160 by 24.
@end

### Change things and watch

In the Styles list, each declaration has a tick box that appears when you point at it. Untick it to switch the declaration off. Click a value to type a new one, and the page changes at once. Reloading brings your file back, so copy what worked into `style.css`.

@quiz You fix a colour in the tools and reload the page. What happens?
+ The old colour is back | Right. The tools change the page in front of you, never your file.
- The new colour stays | The browser reads your file again, and your file hasn't changed.
- The file gets the new colour | The tools don't write into your file.

@end

## Four questions, in order

### Ask one at a time

When a style does nothing, ask these from the top and stop at the first "no".

@pic Four questions for a style that does nothing
<svg viewBox="0 0 460 290">
  <rect class="box" x="60" y="10" width="340" height="50" rx="8"/>
  <text x="230" y="41">1. Is the style sheet loaded?</text>
  <path d="M230 60v26"/><path class="solid" d="M222 76l8 12 8-12z"/>
  <rect class="box" x="60" y="88" width="340" height="50" rx="8"/>
  <text x="230" y="119">2. Does the selector match?</text>
  <path d="M230 138v26"/><path class="solid" d="M222 154l8 12 8-12z"/>
  <rect class="box" x="60" y="166" width="340" height="50" rx="8"/>
  <text x="230" y="197">3. Can the browser read it?</text>
  <path d="M230 216v26"/><path class="solid" d="M222 232l8 12 8-12z"/>
  <rect class="main" x="60" y="244" width="340" height="40" rx="8"/>
  <text x="230" y="270">4. Does another rule win?</text>
</svg>
== alt
Four boxes from top to bottom: is the sheet loaded, does the selector match, can the browser read it, does another rule win.
@end

- **Loaded:** if not one rule works, check the file name in the `link` line.
- **Match:** compare the selector with the HTML, letter by letter, dot included.
- **Readable:** look for a missing `;` or `}`, a misspelled word, a space before `px`.
- **Winning:** a class beats an element name. Between two rules of the same kind, the later one wins.

@spot css The paragraph is `<p class="times">`. It isn't bold. Which line is to blame?
== code
.time {  /*!!*/
  font-weight: bold;  ~~ A real property with a real value, so it can be read
}
h1 {
  color: teal;  ~~ This rule is about the heading only
}
== why
The HTML says `times` and the selector says `time`. The browser finds no element with that class, so the rule reaches nothing. That's question 2.
@end

@sort Which question finds it?
== buckets
Loaded?
Matches?
Readable?
Which wins?
== items
1 The link says styles.css and the file is style.css. | The whole sheet never arrives.
2 The rule is .Price and the HTML says class="price". | Capital letters count in class names.
3 The line says colr: red; | There's no such property.
4 Two rules for one class set the colour, and the upper one does nothing. | The later one wins.
== why
Work from the biggest thing to the smallest: the file, then the rule, then the line.
@end

## Repair the pool page

The front desk sends you a page where nothing looks right. Work through the four questions.

@pic How it should look
<svg viewBox="0 0 460 170">
  <rect class="box" x="90" y="10" width="280" height="150" rx="10"/>
  <text class="big" x="230" y="44">Riverside Pool</text>
  <rect class="main" x="110" y="58" width="240" height="44" rx="8"/>
  <text x="230" y="85">Open 7 to 21</text>
  <text x="230" y="134">Last swim at 20:30</text>
</svg>
== alt
A heading, then the opening times in a filled box, then a line about the last swim.
== note
Heading in `#0b5c7a`. Times in white on `#0b5c7a`, with `16px` of padding. The last line bold.
@end

@web html Nothing works
There are three faults. The HTML has one and the CSS has two.

1. The heading is `#0b5c7a`.
2. The `.times` line is white on `#0b5c7a` with `16px` of padding.
3. The `.last` line is bold.
== file index.html
<link rel="stylesheet" href="styles.css">
<h1>Riverside Pool</h1>
<p class="times">Open 7 to 21</p>
<p class="last">Last swim at 20:30</p>
== file style.css
body {
  font-family: system-ui, sans-serif;
}
h1 {
  color: #0b5c7a;
}
.times {
  background-color: #0b5c7a;
  color: white
  padding: 16px;
}
last {
  font-weight: bold;
}
== solve index.html
<link rel="stylesheet" href="style.css">
<h1>Riverside Pool</h1>
<p class="times">Open 7 to 21</p>
<p class="last">Last swim at 20:30</p>
== solve style.css
body {
  font-family: system-ui, sans-serif;
}
h1 {
  color: #0b5c7a;
}
.times {
  background-color: #0b5c7a;
  color: white;
  padding: 16px;
}
.last {
  font-weight: bold;
}
== wrong index.html | fixing the CSS and leaving the wrong file name
<link rel="stylesheet" href="styles.css">
<h1>Riverside Pool</h1>
<p class="times">Open 7 to 21</p>
<p class="last">Last swim at 20:30</p>
== wrong style.css | the semicolon is still missing
body {
  font-family: system-ui, sans-serif;
}
h1 {
  color: #0b5c7a;
}
.times {
  background-color: #0b5c7a;
  color: white
  padding: 16px;
}
.last {
  font-weight: bold;
}
== wrong style.css | the dot is still missing
body {
  font-family: system-ui, sans-serif;
}
h1 {
  color: #0b5c7a;
}
.times {
  background-color: #0b5c7a;
  color: white;
  padding: 16px;
}
last {
  font-weight: bold;
}
== tests
test('the style sheet arrives: the heading is blue', () => {
  expect(css('h1', 'color'), 'Not one rule arrives. Which file does the link ask for?').toBe('rgb(11, 92, 122)');
});
test('the times are white on blue with padding', () => {
  expect(css('.times', 'backgroundColor')).toBe('rgb(11, 92, 122)');
  expect(css('.times', 'color')).toBe('rgb(255, 255, 255)');
  expect(css('.times', 'paddingLeft')).toBe('16px');
});
test('the last line is bold', () => {
  expect(Number(css('.last', 'fontWeight'))).toBeGreaterThanOrEqual(600);
});
== hint
Question 1 first: compare the `href` with the name of the CSS file.
== hint
Then look inside `.times` for a missing mark, and check the selector of the last rule.
== why
One fault hid all the others. That's why the file comes first in the list of questions.
@end

@ask
? Can I use the developer tools on a phone?
Not the phone's own browser in the usual way. Desktop browsers have a button in the tools that shows the page at phone size, which covers most cases.
? Can looking at another website's code break it?
No. You're only changing the copy in your own browser. Reload, and it's as before.
@end

@card A declaration is crossed out with a warning sign in the Styles list. What does it mean? :: The browser can't read it, for example because of a spelling mistake or a bad value.
@card None of your rules work. What do you check first? :: That the <code>link</code> line names the right file.
