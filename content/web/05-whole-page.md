---
title: The whole page
goal: Write the skeleton that every page has, and say what each line is for.
min: 15
v: 2
---
Everything you've typed so far was the middle of a page. The browser filled in the rest by guessing. A finished page says those things itself. Here is the page of a swimming pool with nothing left out.

@see html A complete page
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Riverside Pool</title>
  </head>
  <body>
    <h1>Riverside Pool</h1>
    <p>Open every day except Sunday.</p>
  </body>
</html>
@end

It looks like a lot for two lines of text. It's the same on every page, and by the end of this lesson you can type it from memory.

@quiz Most of the new lines are missing from the finished page. Which words are drawn on it?
+ Only the heading and the paragraph | Right. The other lines tell the browser about the page. They aren't part of what you read on it.
- The heading, the paragraph and `en` | `en` says which language the page is in. It's information for the browser.
- Everything, in small print at the top | None of the other lines is drawn. Compare the picture with the code.

@end

## Two halves, head and body

One element goes around everything: `<html>`. Inside it are two more. `<head>` holds facts **about** the page, and `<body>` holds what's **on** the page.

@nest One box with two boxes inside
<html>
  <head>
    <title>Riverside Pool</title>
  </head>
  <body>
    <h1>Riverside Pool</h1>
    <p>Open every day.</p>
  </body>
</html>
@end

@pic Where each half ends up
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="10" width="440" height="190" rx="12"/>
  <rect class="main" x="24" y="24" width="220" height="32" rx="8"/>
  <text x="134" y="45">Riverside Pool</text>
  <text class="start soft" x="262" y="45">from the head</text>
  <path d="M10 68h440"/>
  <text class="big" x="134" y="116">Riverside Pool</text>
  <text x="134" y="148">Open every day.</text>
  <text class="start soft" x="262" y="116">from the body</text>
</svg>
== alt
A browser window. The title from the head is in the tab at the top. The heading and paragraph from the body are in the page below.
@end

@word ~head :: The part of a page that holds facts about it, such as its title.
@word ~body :: The part of a page that holds everything you see on it.

@sort Head or body?
== buckets
head
body
== items
1 The page's title | It names the page. It isn't drawn on it.
2 A picture of the pool | Visitors look at it, so it's on the page.
2 A list of opening hours | It's there to be read.
1 Which way the letters in the file are saved | A fact about the file, for the browser.
== why
Ask whether a visitor reads it on the page. If so, it goes in the body.
@end

## Three lines in the head

### The title

`<title>` names the page. The browser writes it on the tab, and uses it when somebody saves the page as a bookmark. Search results usually show it too. It isn't the `h1`: that one is on the page.

### The letters

A file stores every character as numbers, and there's more than one system for that. `<meta charset="utf-8">` says which one you used: `utf-8`, which covers the letters of nearly every language.

@pic The same word, with and without the line
<svg viewBox="0 0 460 120">
  <rect class="good" x="10" y="14" width="200" height="56" rx="10"/>
  <text class="big" x="110" y="48">Café</text>
  <text class="soft" x="110" y="100">with charset</text>
  <rect class="bad" x="250" y="14" width="200" height="56" rx="10"/>
  <text class="big" x="350" y="48">CafÃ©</text>
  <text class="soft" x="350" y="100">can happen without it</text>
</svg>
== alt
With the charset line the word Café shows correctly. Without it, it can show as CafÃ©.
@end

### The screen

A phone's browser, left alone, draws a page as if the screen were as wide as a computer's and then shrinks it. The words get tiny. This line stops that.

@anatomy html The line for phones
<meta name="viewport" content="width=device-width, initial-scale=1">
== part <meta :: A fact | `meta` is a fact about the page. It has no closing tag.
== part name="viewport" :: About what | This fact is about the area of the screen where the page is drawn.
== part width=device-width :: How wide | As wide as the screen really is.
== part initial-scale=1 :: How zoomed | Not zoomed in or out at the start.
@end

In a `meta` line like this one, `name="..."` says which fact you're giving, and `content="..."` gives it.

@pic A phone without the line, and with it
<svg viewBox="0 0 400 230">
  <rect class="box" x="40" y="10" width="120" height="180" rx="16"/>
  <rect class="bad" x="56" y="30" width="56" height="8" rx="2"/>
  <rect class="bad" x="56" y="46" width="88" height="4" rx="2"/>
  <rect class="bad" x="56" y="56" width="80" height="4" rx="2"/>
  <text class="soft" x="100" y="216">without: tiny</text>
  <rect class="box" x="240" y="10" width="120" height="180" rx="16"/>
  <rect class="good" x="252" y="30" width="96" height="24" rx="4"/>
  <rect class="good" x="252" y="66" width="96" height="14" rx="4"/>
  <rect class="good" x="252" y="90" width="84" height="14" rx="4"/>
  <text class="soft" x="300" y="216">with: readable</text>
</svg>
== alt
Two phones. Without the line the page is drawn very small. With it the text is large enough to read.
@end

@web html Fill in the head
The pool's events page has an empty head. Add all three lines between `<head>` and `</head>`. Name the page **Pool events**.
== file index.html
<!doctype html>
<html lang="en">
  <head>

  </head>
  <body>
    <h1>Events</h1>
    <p>Family swim, Saturdays at ten. Café open.</p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pool events</title>
  </head>
  <body>
    <h1>Events</h1>
    <p>Family swim, Saturdays at ten. Café open.</p>
  </body>
</html>
== wrong index.html | writing the title as a heading
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <h1>Pool events</h1>
  </head>
  <body>
    <h1>Events</h1>
    <p>Family swim, Saturdays at ten. Café open.</p>
  </body>
</html>
== wrong index.html | forgetting the line for phones
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Pool events</title>
  </head>
  <body>
    <h1>Events</h1>
    <p>Family swim, Saturdays at ten. Café open.</p>
  </body>
</html>
== tests
test('the page is called Pool events', () => {
  expect(document.title.trim(), 'The head needs a <title>').toMatch(/^pool events$/i);
});
test('the letters are declared as utf-8', () => {
  expect($('meta[charset]'), 'Add the meta charset line').toBeTruthy();
  expect($('meta[charset]').getAttribute('charset').toLowerCase()).toBe('utf-8');
});
test('a phone is told to use its real width', () => {
  const m = $('meta[name="viewport"]');
  expect(m, 'Add the meta viewport line').toBeTruthy();
  expect(m.getAttribute('content').replace(/\s/g, '')).toContain('width=device-width');
});
== hint
Two lines start with `<meta`, and the third is `<title>` with its closing tag.
== hint
The first is `<meta charset="utf-8">`. The second has `name="viewport"` and `content="width=device-width, initial-scale=1"`.
== why
None of the three changes what you see here on a computer. They matter on the tab, on a phone and in any word with an accent.
@end

## The first two lines

### The doctype

`<!doctype html>` goes at the very top. It isn't an element and has no closing tag. It tells the browser to follow today's rules. Without it, the browser copies the odd behaviour of very old browsers, called quirks mode, and your page can look wrong.

### The language

`lang="en"` is an attribute on `<html>`. `en` means English, `hi` Hindi, `es` Spanish. Programs that read pages aloud use it to pronounce words properly, and browsers use it when they offer to translate.

@rule What breaks without each line
| Line | Without it |
|---|---|
| `<!doctype html>` | old, odd rules for drawing the page |
| `lang` | read aloud with the wrong accent |
| `charset` | letters such as é can turn into rubbish |
| `viewport` | tiny text on phones |
| `title` | no proper name on the tab |
@end

@web html Make a loose page proper
This page works, and it's only the middle. Put the whole skeleton around it: the doctype, `html` with its language, a `head` with the three lines, and a `body` around the heading and paragraph. Name the page **Lost property**.
== file index.html
<h1>Lost property</h1>
<p>Ask at the front desk.</p>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lost property</title>
  </head>
  <body>
    <h1>Lost property</h1>
    <p>Ask at the front desk.</p>
  </body>
</html>
== wrong index.html | adding the head lines without the doctype and language
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lost property</title>
  </head>
  <body>
    <h1>Lost property</h1>
    <p>Ask at the front desk.</p>
  </body>
</html>
== wrong index.html | a doctype and title with no head or body
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lost property</title>
<h1>Lost property</h1>
<p>Ask at the front desk.</p>
</html>
== tests
const typed = () => source('index.html').replace(/<!--[\s\S]*?-->/g, '');
test('the doctype is at the top', () => {
  expect(typed().trim().toLowerCase().startsWith('<!doctype html>'), 'The first line is <!doctype html>').toBe(true);
});
test('the page says it is in English', () => {
  expect(document.documentElement.getAttribute('lang') || '', 'Add lang="en" to the <html> tag').toMatch(/^en/i);
});
test('there is a head and a body', () => {
  expect(typed()).toMatch(/<head>[\s\S]*<\/head>[\s\S]*<body>[\s\S]*<\/body>/i);
  expect(typed().match(/<body>[\s\S]*<\/body>/i)?.[0] || '', 'The heading belongs inside the body').toMatch(/<h1>/i);
});
test('the head has its three lines', () => {
  expect(document.title.trim()).toMatch(/^lost property$/i);
  expect($('meta[charset]')).toBeTruthy();
  expect($('meta[name="viewport"]')).toBeTruthy();
});
== hint
The doctype comes first, then `<html lang="en">`. The closing `</html>` is the last line of the file.
== hint
The head holds two `meta` lines and the title. The heading and paragraph go between `<body>` and `</body>`.
== why
The page looks the same here. Now it also looks right on a phone, keeps its letters and has a name on its tab.
@end

## Notes only you can see

Sometimes you want to leave a note in the code. A **comment** starts with `<!--` and ends with `-->`. The browser skips everything in between.

@anatomy html A comment
<!-- Check these hours in June -->
== part <!-- :: Start | The browser starts skipping here.
== part Check these hours in June :: The note | Words for whoever reads the code.
== part --> :: End | The browser starts reading again after this.
@end

Visitors don't see comments on the page, but anyone can read the code of a page. Never put a password or anything private in one.

@word ~comment, comments :: A note in the code, between `<!--` and `-->`, that the browser doesn't show.

@spot html The page shows the heading and nothing under it. Which line is to blame?
== code
<h1>Summer swimming</h1>  ~~ a heading with both of its tags
<!-- Ask Ravi about the badges ->  <!--!!-->
<p>Swim five lengths in July.</p>  ~~ a complete paragraph
<p>Collect your badge at the desk.</p>  ~~ another complete paragraph
== why
The comment ends in `->` where it needs `-->`. The browser never finds the end, so it treats the rest of the page as part of the note.
@end

## From memory

@pic The order of the pieces
<svg viewBox="0 0 400 290">
  <rect class="mark" x="20" y="10" width="360" height="34" rx="8"/>
  <text x="200" y="32">doctype</text>
  <rect class="box" x="20" y="54" width="360" height="226" rx="10"/>
  <text class="start" x="34" y="78">html, with the language</text>
  <rect class="dash" x="40" y="92" width="320" height="88" rx="8"/>
  <text class="start" x="54" y="116">head</text>
  <text x="200" y="138">charset, viewport, title</text>
  <rect class="main" x="40" y="194" width="320" height="70" rx="8"/>
  <text class="start" x="54" y="218">body</text>
  <text x="200" y="244">what people see</text>
</svg>
== alt
The doctype comes first. After it, the html element holds the head with its three lines, and then the body.
@end

@web html Type the whole skeleton
The pool wants a page about its swimming lessons. The file is empty. Type the whole page without looking back, if you can.

Name it **Swimming lessons**, give it a main heading with the same words, and one paragraph: Book at the front desk. Add a comment for yourself somewhere.
== file index.html

== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Swimming lessons</title>
  </head>
  <body>
    <!-- Ask when the next course starts -->
    <h1>Swimming lessons</h1>
    <p>Book at the front desk.</p>
  </body>
</html>
== wrong index.html | the title and heading swapped for one another, with no h1 on the page
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Swimming lessons</title>
  </head>
  <body>
    <!-- note -->
    <p>Book at the front desk.</p>
  </body>
</html>
== wrong index.html | leaving out the comment and the charset
<!doctype html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Swimming lessons</title>
  </head>
  <body>
    <h1>Swimming lessons</h1>
    <p>Book at the front desk.</p>
  </body>
</html>
== tests
const typed = () => source('index.html');
test('the doctype and the language are there', () => {
  expect(typed().replace(/<!--[\s\S]*?-->/g, '').trim().toLowerCase().startsWith('<!doctype html>')).toBe(true);
  expect(document.documentElement.getAttribute('lang') || '').toMatch(/^en/i);
});
test('there is a head and a body', () => {
  expect(typed()).toMatch(/<head>[\s\S]*<\/head>[\s\S]*<body>[\s\S]*<\/body>/i);
});
test('the head has its three lines', () => {
  expect(document.title.trim()).toMatch(/^swimming lessons$/i);
  expect($('meta[charset]'), 'The meta charset line is missing').toBeTruthy();
  expect($('meta[name="viewport"]')?.getAttribute('content') || '').toContain('width=device-width');
});
test('the page shows the heading and the sentence', () => {
  expect($$('h1')).toHaveLength(1);
  expect($('h1').textContent.trim()).toMatch(/^swimming lessons$/i);
  expect($$('p')).toHaveLength(1);
  expect($('p')).toHaveTextContent('Book at the front desk');
});
test('there is a comment', () => {
  expect(typed()).toMatch(/<!--[\s\S]*?\S[\s\S]*?-->/);
});
== hint
Start with `<!doctype html>`, then `<html lang="en">`, then `<head>`.
== hint
The head has `<meta charset="utf-8">`, the viewport line and `<title>Swimming lessons</title>`.
== hint
A comment looks like this: `<!-- Ask when the next course starts -->`
== why
Every page you make from now on starts like this. Most editors can type it for you, and now you know what each line they type is for.
@end

@deep Can I leave some of it out?
HTML's rules do allow you to leave out the `<html>`, `<head>` and `<body>` tags, and the browser creates those elements anyway. That's why your first pages worked. Most teams write them all the same, because the page is easier to read when you can see where each half begins.
@end

@ask
? Do I really type this every time?
In practice you copy it, or your editor writes it for you. Do type it a few times by hand first, so that nothing in it is a mystery.
? Why is it `meta charset` and not inside `<title>`?
Each fact has an element of its own. `meta` is for facts that have no special element, and `title` has one.
? Does indentation matter here?
Not to the browser. It helps you see that the head and the body are inside `html`.
@end

@card What goes in the <code>head</code> and what goes in the <code>body</code>? :: The head holds facts about the page, such as its title. The body holds everything you see on it.
@card A page has tiny text on a phone. Which line is probably missing? :: <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>
@card What does <code>&lt;!doctype html&gt;</code> do? :: It tells the browser to use today's rules. Without it the browser copies very old, odd behaviour.
@card How do you write a comment in HTML? :: <code>&lt;!-- like this --&gt;</code>. It isn't shown, but anyone can read it in the code.
