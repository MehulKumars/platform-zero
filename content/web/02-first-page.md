---
title: Your first page
goal: Write a complete HTML page and read it the way the browser does.
min: 14
---
A web page starts as a plain text file. The browser reads it from top to bottom and builds the page from what it finds.

The pieces it looks for are **elements**. Most have an opening tag, some content and a closing tag with a slash.

```html
<p>The library opens at nine.</p>
```

An element can hold other elements. That's **nesting**, and the rule is that the one opened last is closed first. An **attribute** adds a detail inside the opening tag, as a name and a value in quotes.

```html
<p>Read our <a href="rules.html">borrowing <strong>rules</strong></a>.</p>
```

@quiz Which line is nested correctly?
- `<p>Open <strong>late</p></strong>` | The paragraph closes while `strong` is still open inside it. They cross over.
+ `<p>Open <strong>late</strong></p>` | Right. `strong` opens inside `p` and closes before `p` does.
- `<p>Open <strong>late<strong></p>` | The second tag has no slash, so it opens another `strong` and neither one is closed.

@end

## The browser builds a tree

The browser turns your text into a tree of elements, each with a parent and perhaps some children. This tree is called the **DOM**. Styles and scripts work on the tree, not on your text.

The file below has mistakes in it. Look at the preview, then read the tree underneath and find what the browser did about them.

@demo html Watch the browser repair a page
Why is the list bold? Add the missing `</strong>` after "side door." and watch the tree change.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Notices</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <p>The lift is out of order.
      <p>Please use the <strong>side door.</p>
      <ul>
        <li>Monday
        <li>Tuesday
      </ul>
    </main>
    <h2>The tree the browser built</h2>
    <pre id="tree"></pre>
    <script src="tree.js"></script>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
h2 { font-size: 1rem; color: #556070; }
pre { font: 14px/1.6 ui-monospace, monospace; background: #f1f4f8; padding: 1rem; border-radius: 10px; }
== file tree.js
function outline(node, depth) {
  let out = '';
  for (const child of node.children) {
    const own = [...child.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent.trim())
      .join(' ')
      .trim();
    out += '  '.repeat(depth) + child.tagName.toLowerCase() + (own ? '  "' + own + '"' : '') + '\n';
    out += outline(child, depth + 1);
  }
  return out;
}

document.querySelector('#tree').textContent = outline(document.querySelector('main'), 0);
== tests
test('the two paragraphs and two list items became neighbours', () => {
  expect($$('main > p')).toHaveLength(2);
  expect($$('main li')).toHaveLength(2);
});
test('the unclosed strong spread over the list', () => {
  expect($$('strong ul')).toHaveLength(1);
});
== why
The browser never shows an error for bad HTML. It guesses. A new `<p>` or `<li>` closes the one before, which works out. The forgotten `</strong>` doesn't: the browser opens `strong` again around the list and everything after it. When a page looks odd, look at the tree. Every browser shows it in its developer tools.
@end

One guess surprises people. In HTML, a slash at the end of `<div />` is ignored, so the `div` stays open and swallows what follows. Only elements that never have content, such as `<img>`, `<meta>` and `<br>`, need no closing tag.

## The skeleton every page needs

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Opening hours, Elm Street Library</title>
  </head>
  <body>
    <!-- what people see -->
  </body>
</html>
```

The **doctype** asks for standard rules. Without it, browsers copy the quirks of very old ones. `lang` tells screen readers which language to speak. The `head` holds facts about the page: the character set, the **title** shown on the tab and in search results, and the **viewport** line. Without that last one, a phone pretends to be a wide desktop screen and shrinks everything.

@web html Give the notice a skeleton
The library's notice is only two loose lines. Turn it into a complete page in English with the title "Saturday story hour". Keep the heading and the paragraph.
== file index.html
<h1>Story hour</h1>
<p>Saturdays at 11 in the children's room.</p>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saturday story hour</title>
  </head>
  <body>
    <h1>Story hour</h1>
    <p>Saturdays at 11 in the children's room.</p>
  </body>
</html>
== wrong index.html | writing the title as a heading in the body, so the tab stays nameless
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <h1>Saturday story hour</h1>
    <p>Saturdays at 11 in the children's room.</p>
  </body>
</html>
== wrong index.html | leaving out the doctype
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saturday story hour</title>
  </head>
  <body>
    <h1>Story hour</h1>
    <p>Saturdays at 11 in the children's room.</p>
  </body>
</html>
== tests
test('the page asks for standard rules', () => {
  expect(document.compatMode).toBe('CSS1Compat');
});
test('the page says it is in English', () => {
  expect(document.documentElement.lang).toMatch(/^en/i);
});
test('the tab is called "Saturday story hour"', () => {
  expect(document.title.trim().toLowerCase()).toBe('saturday story hour');
});
test('the character set and viewport are set', () => {
  expect($('meta[charset]')).toHaveAttribute('charset', /utf-8/i);
  expect($('meta[name="viewport"]')).toHaveAttribute('content', /width\s*=\s*device-width/);
});
test('the heading and the paragraph are still in the body', () => {
  expect($('body h1')).toHaveTextContent('Story hour');
  expect($('body p')).toHaveTextContent('Saturdays at 11');
});
== hint
The order is: doctype, then `html`, and inside it `head` followed by `body`.
== hint
`<title>` goes in the `head`. The two lines you already have go in the `body`.
== hint
The viewport line is `<meta name="viewport" content="width=device-width, initial-scale=1">`.
== why
You'll type this skeleton at the top of every page, or your editor will type it for you. Now you know what each line is for.
@end

@spot html One line breaks the link. Which?
== code
<ul>  ~~ A list opens here and is closed on the last line.
  <li><a href=opening hours.html>Opening hours</a></li> <!--!! -->
  <li><a href="events.html">Events <strong>this week</strong></a></li>  ~~ strong is nested neatly inside the link.
</ul>  ~~ This closes the list.
== why
Without quotes, the value stops at the first space. The link goes to `opening`, and `hours.html` is read as another attribute. Quote every value, and avoid spaces in file names.
@end

@web html Fix the tree
Both sets of hours should sit **under** their own day group: a list inside a list item. Right now all four lines are on one level.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Opening hours</title>
  </head>
  <body>
    <h1>Opening hours</h1>
    <ul>
      <li>Weekdays</li>
      <li>9 to 18</li>
      <li>Weekends</li>
      <li>10 to 16</li>
    </ul>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Opening hours</title>
  </head>
  <body>
    <h1>Opening hours</h1>
    <ul>
      <li>Weekdays
        <ul>
          <li>9 to 18</li>
        </ul>
      </li>
      <li>Weekends
        <ul>
          <li>10 to 16</li>
        </ul>
      </li>
    </ul>
  </body>
</html>
== wrong index.html | putting the inner list between the items instead of inside one
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Opening hours</title>
  </head>
  <body>
    <h1>Opening hours</h1>
    <ul>
      <li>Weekdays</li>
      <ul>
        <li>9 to 18</li>
      </ul>
      <li>Weekends</li>
      <ul>
        <li>10 to 16</li>
      </ul>
    </ul>
  </body>
</html>
== tests
const outer = () => $$('body > ul > li');
test('the outer list has two items, one per group of days', () => {
  expect(outer()).toHaveLength(2);
  expect(outer()[0]).toHaveTextContent('Weekdays');
  expect(outer()[1]).toHaveTextContent('Weekends');
});
test('each group holds its own hours in an inner list', () => {
  expect(outer()[0].querySelector('li')).toHaveTextContent('9 to 18');
  expect(outer()[1].querySelector('li')).toHaveTextContent('10 to 16');
});
test('a list has nothing but list items directly inside', () => {
  expect($$('ul > :not(li)')).toHaveLength(0);
});
== hint
Don't close the "Weekdays" item yet. Open a new `<ul>` inside it first.
== hint
The shape is `<li>Weekdays <ul><li>9 to 18</li></ul></li>`.
== why
Indentation is for you. The browser only looks at which tags are inside which, so the tags have to say it.
@end

@ask
? Do spaces and line breaks in my file matter?
Mostly not. A run of spaces and new lines shows as one space. To start a new paragraph you need a new element, not an empty line.
? If the browser fixes mistakes, why should I care?
It fixes them by rules that may not match what you meant. Then your styles hit the wrong elements. A validator, such as the one at validator.w3.org, lists the mistakes for you.
? Do tags have to be lowercase?
No, `<P>` works. Everyone writes lowercase, and some tools built on HTML expect it, so stick to it.
@end

@card What does the browser build from your HTML text? :: A tree of elements called the DOM. Styles and scripts work on that tree.
@card What happens without the viewport meta tag? :: A phone lays the page out as if the screen were wide, then shrinks it, so everything is tiny.
@card Why write `<!doctype html>` first? :: It puts the browser in standards mode. Without it you get quirks mode, which copies very old browsers.
