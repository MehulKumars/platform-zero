---
title: Your first page
goal: Write a complete HTML page and read it the way the browser does.
min: 24
needs: web/how-the-web
---
An HTML file is plain text that you can write in any editor. The browser receives that text and has to work out which parts are words to show and which parts are instructions.

@demo html Write something and see
Change the words that show on screen. Then delete the `<h1>` and `</h1>` around the first line and see what changes.
== file index.html
<h1>Seed swap</h1>
<p>Bring your spare seeds on Sunday.</p>
== tests
test('a heading and a paragraph', () => {
  expect($('h1')).toHaveTextContent('Seed swap');
  expect($('p')).toHaveTextContent('Bring your spare seeds');
});
== why
The text in angle brackets never appears on screen. It tells the browser what the words between are: a heading, a paragraph.
@end

## Tags, elements and attributes

Three words that people mix up, so here they are side by side. The example is a link:

```html
<a href="rules.html">Swap rules</a>
```

- A **tag** is the text in angle brackets. `<a href="rules.html">` is an opening tag and `</a>` is a closing tag, marked by the slash.
- An **element** is the whole thing: opening tag, content and closing tag together. This is an `a` element, a link.
- An **attribute** adds a detail, written `name="value"` inside the opening tag. Here `href` says where the link goes.

Elements go inside other elements, which is called **nesting**. The one opened last must be closed first. The outer one is the **parent**, an element directly inside it is its **child**, and two children of the same parent are **siblings**.

`<strong>` marks important text, and browsers show it in bold.

@quiz In `<p>Read the <a href="rules.html">swap <strong>rules</strong></a>.</p>`, which statement is true?
- `strong` is a child of `p` | `strong` is inside `p`, but not directly. There's an `a` between them, so it's a child of `a`.
+ `strong` is a child of `a`, which is a child of `p` | Right. A child is one level down.
- `a` and `strong` are siblings | Siblings sit side by side in the same parent. Here one is inside the other.

@end

Some elements never have content, so they have no closing tag. They're called **void elements**: `area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track` and `wbr`. An image is one: `<img src="seeds.jpg" alt="Bean seeds">` is the complete element.

Some attributes are switches with no value, called **boolean attributes**. `<button disabled>` is a button that can't be pressed. Being there is what turns it on.

@quiz What does `<button disabled="false">Sign up</button>` give you?
+ A button that can't be pressed | Right. The attribute is there, so it's on. Its value is ignored. To enable the button, remove the attribute.
- A button that works | It reads that way, but the browser only asks whether `disabled` is present.
- An error message | HTML has no error messages on the page. The browser does something with whatever you write.

@end

## Text, spaces and special characters

The browser treats any run of spaces, tabs and line breaks in text as **one space**. An empty line in your file doesn't start a new paragraph. A new `<p>` element does.

A **comment**, written `<!-- like this -->`, is a note for people reading the file. It isn't shown.

Two characters have a special job. `<` starts a tag and `&` starts a **character reference**, a code that stands for one character. To show them as ordinary text, write `&lt;` for `<` and `&amp;` for `&`.

@web html Show the code itself
This page should teach someone about bold text, so the paragraph has to show the characters `<b> & </b>` on screen, exactly like that. Right now the browser reads them as tags.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>HTML tips</title>
  </head>
  <body>
    <p>Type <b> & </b> to see it.</p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>HTML tips</title>
  </head>
  <body>
    <p>Type &lt;b&gt; &amp; &lt;/b&gt; to see it.</p>
  </body>
</html>
== wrong index.html | escaping the opening tag and forgetting that the closing one starts with < too
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>HTML tips</title></head>
  <body><p>Type &lt;b> &amp; </b> to see it.</p></body>
</html>
== wrong index.html | putting quotes round the tags, which changes nothing about how they're read
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>HTML tips</title></head>
  <body><p>Type "<b> & </b>" to see it.</p></body>
</html>
== tests
test('the characters appear on screen', () => {
  expect($('p')).toHaveTextContent('<b> & </b>');
});
test('nothing in the paragraph became bold', () => {
  expect($$('p b')).toHaveLength(0);
});
== hint
Replace each `<` in the paragraph's text with `&lt;`. Leave the `<p>` tags alone.
== hint
There are two `<` to replace, and one `&`, which becomes `&amp;`.
== why
`&lt;` puts a `<` character into the text without starting a tag. `>` alone is harmless, though many people write `&gt;` to match.
@end

## The tree, and how mistakes are repaired

The browser turns your text into a **tree** of elements: every element has one parent, and may have children. This tree is called the **DOM**. Everything later, how the page looks and what scripts change, works on the tree and never on your text.

When the text breaks the rules, the browser doesn't stop. It repairs, in fixed ways.

@rule Repairs you'll meet often
1. A `<p>` can't contain a block such as `div`, `ul`, `h2` or another `p`. When one starts, the paragraph is closed first.
2. A `<li>` closes the `<li>` before it.
3. A slash in `<div />` is ignored. The `div` stays open and takes in what follows.
4. A `</p>` with no open paragraph creates an empty one.
5. Table rows written directly inside `<table>` are wrapped in a `tbody` element (the table's body).
6. Elements still open at the end of their parent are closed there.
@end

A **block** element here means one that starts on its own line, such as a paragraph, a list or a `div`. A `div` is a box with no meaning of its own.

@walk html Reading a paragraph that can't exist
== code
<p>One<div>Two</div>three</p>
== step 1
| row Open stack: body | p
| tree = p("One")
`<p>` opens a paragraph, and `One` goes inside it.
== step 1
| row Open stack: body | div
| tree = p("One"), div
Then `<div>` starts. A paragraph can't contain a `div`, so rule 1 closes the paragraph first. The `div` is its sibling, not its child.
== step 1
| row Open stack: body
| tree = p("One"), div("Two")
`Two` goes into the `div`, and `</div>` closes it.
== step 1
| tree = p("One"), div("Two"), "three"
The text `three` comes next. No paragraph is open, so it goes directly into `body`.
== step 1
| ask: What happens at the last </p>? :: An empty paragraph is added | It is ignored | The first paragraph opens again
| tree = p("One"), div("Two"), "three", p()
`</p>` arrives with nothing to close. Rule 4 makes an empty paragraph. One line of text became two paragraphs, a `div` and some loose text.
@end

@quiz Which tree does `<ul><li>Beans<li>Peas</ul>` give?
+ A `ul` with two `li` children, side by side | Right. The second `<li>` closes the first, and `</ul>` closes the second.
- A `ul` with one `li`, which has another `li` inside it | It looks like that in the text, because neither is closed. Rule 2 stops an `li` going straight inside an `li`.
- A `ul` with one `li` that reads "BeansPeas" | The second tag isn't thrown away. It starts a new item.

@end

The next file has mistakes in it. The list under the preview shows the tree the browser built.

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
      <p>The greenhouse is locked.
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
A new `<p>` or `<li>` closed the one before, which did no harm. The forgotten `</strong>` did: the browser opened `strong` again around the list. When a page looks odd, look at the tree. Your browser's developer tools show it.
@end

@why Why a browser never rejects a page
A great many pages were written by hand, with mistakes, and people still want to read them. A browser that refused them would look broken itself, and people would switch to one that didn't.

So the HTML standard, the document that browser makers follow, writes down the repair for every mistake. That way the same broken file gives the same tree in every browser. The price is that nothing warns you, and you have to check the tree yourself.
@end

## The skeleton every page needs

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Seed swap, Green Lane Gardens</title>
    <meta name="description" content="Swap seeds on Sunday at Green Lane Gardens.">
  </head>
  <body>
    <!-- what people see -->
  </body>
</html>
```

The first line, the **doctype**, asks for the standard rules. Without it, the browser copies the quirks of very old browsers. `lang` names the page's language, so a screen reader (a program that reads the page aloud) pronounces it properly. The `head` holds facts about the page, and the `body` holds what people see.

- `charset="utf-8"` says how to turn the file's bytes (the numbers it's stored as) back into letters, so that `é` doesn't arrive as `Ã©`. It has to be near the top, within the first 1024 bytes, because the browser needs it to read the rest.
- The `viewport` line tells a phone to lay the page out at the phone's own width. Without it, the phone pretends to be a wide desktop screen and shrinks everything.
- `title` is the name on the browser tab, in bookmarks and in search results.
- `description` is a sentence that search results may show under the title.

@web html Give the notice a skeleton
The gardens' notice is only two loose lines. Turn it into a complete page in English with the title "Sunday seed swap". Keep the heading and the paragraph.
== file index.html
<h1>Seed swap</h1>
<p>Sunday at 2 by the big greenhouse.</p>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sunday seed swap</title>
  </head>
  <body>
    <h1>Seed swap</h1>
    <p>Sunday at 2 by the big greenhouse.</p>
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
    <h1>Sunday seed swap</h1>
    <p>Sunday at 2 by the big greenhouse.</p>
  </body>
</html>
== wrong index.html | leaving out the doctype
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sunday seed swap</title>
  </head>
  <body>
    <h1>Seed swap</h1>
    <p>Sunday at 2 by the big greenhouse.</p>
  </body>
</html>
== tests
test('the page asks for standard rules', () => {
  expect(document.compatMode).toBe('CSS1Compat');
});
test('the page says it is in English', () => {
  expect(document.documentElement.lang).toMatch(/^en/i);
});
test('the tab is called "Sunday seed swap"', () => {
  expect(document.title.trim().toLowerCase()).toBe('sunday seed swap');
});
test('the character set and viewport are set', () => {
  expect($('meta[charset]')).toHaveAttribute('charset', /utf-8/i);
  expect($('meta[name="viewport"]')).toHaveAttribute('content', /width\s*=\s*device-width/);
});
test('the heading and the paragraph are still in the body', () => {
  expect($('body h1')).toHaveTextContent('Seed swap');
  expect($('body p')).toHaveTextContent('Sunday at 2');
});
== hint
The order is: doctype, then `html`, and inside it `head` followed by `body`.
== hint
`<title>` goes in the `head`. The two lines you already have go in the `body`.
== hint
The viewport line is `<meta name="viewport" content="width=device-width, initial-scale=1">`.
== why
You'll put this skeleton at the top of every page, or your editor will type it for you. Now you know what each line is for.
@end

@spot html One line breaks the link. Which?
== code
<ul>  ~~ A list opens here and is closed on the last line.
  <li><a href=opening hours.html>Opening hours</a></li> <!--!! -->
  <li><a href="events.html">Events <strong>this week</strong></a></li>  ~~ strong is nested neatly inside the link.
</ul>  ~~ This closes the list.
== why
Without quotes, a value stops at the first space. The link goes to `opening`, and `hours.html` is read as another attribute. Quote every value, and avoid spaces in file names.
@end

Indentation is for you. The browser only looks at which tags are inside which. In the last task, the tags have to say what the indentation can't.

@web html Fix the tree
Each set of hours should sit **under** its own day group: a list inside a list item. Right now all four lines are on one level.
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
A list may only have list items directly inside, so the inner list has to live in one of them. The browser shows the wrong version without complaint, which is why you check the structure and not only the look.
@end

@deep References that need no semicolon
For the sake of very old pages, a few character references work even without the closing `;`. Write `Tom &copy of the list` and you get a © in the middle of your sentence. A `&` followed by a space is left alone, which is why a lone `&` usually looks fine. Writing `&amp;` every time means you never have to remember which case you're in.
@end

@ask
? Do tags have to be lowercase?
No, `<P>` works. Everyone writes lowercase, and some tools built on HTML expect it, so stick to it.
? Can I check my page for mistakes?
Yes. A validator, such as the one at validator.w3.org, lists what breaks the rules, including mistakes the browser repaired without telling you.
? What should the file be called?
Call the front page `index.html`. Servers usually send that file when the address ends in a folder.
@end

@card What's the difference between a tag and an element? :: A tag is the text in angle brackets. An element is the opening tag, the content and the closing tag together.
@card What does <code>disabled="false"</code> do? :: It disables. A boolean attribute is on whenever it's there.
@card What does the browser build from your HTML text? :: A tree of elements called the DOM. Styles and scripts work on that tree.
@card What happens without the viewport meta tag? :: A phone lays the page out as if the screen were wide, then shrinks it.
