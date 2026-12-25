---
title: Elements that mean something
goal: Mark up headings, areas, emphasis and data so that software can understand a page.
min: 25
needs: web/first-page
---
A `div` with big bold text looks like a heading. To a screen reader, a search engine or a script, it's a box with some letters in it.

An element does two things besides holding text. It has a **role**, the answer to "what is this?", which software can read. And it may bring **behaviour** for free: a link can be opened, a button can be pressed from the keyboard. A `div` has neither.

The two halves of this demo look alike. The list under them shows what software can find in each.

@demo html Same look, different meaning
In the first half, change `<div class="title">` and its closing tag to `h2`. Watch the report.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Two clinics</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="card" id="a">
      <div class="title">Flu jabs</div>
      <div>Walk in on Fridays.</div>
    </div>
    <div class="card" id="b">
      <h2 class="title">Flu jabs</h2>
      <p>Walk in on Fridays.</p>
    </div>
    <pre id="report"></pre>
    <script src="report.js"></script>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
.card { border: 1px solid #ccd4dd; border-radius: 10px; padding: 0 1rem; margin-bottom: 0.75rem; }
.title { font-size: 1.25rem; font-weight: 700; margin: 1em 0; }
pre { background: #f1f4f8; padding: 1rem; border-radius: 10px; }
== file report.js
const count = (id) => document.querySelectorAll(`#${id} :is(h1, h2, h3, h4, h5, h6)`).length;
document.querySelector('#report').textContent =
  `Headings in the first half: ${count('a')}\nHeadings in the second half: ${count('b')}`;
== tests
test('only the real heading is found', () => {
  expect($('#report')).toHaveTextContent('first half: 0');
  expect($('#report')).toHaveTextContent('second half: 1');
});
== why
Many screen reader users move through a page by jumping from heading to heading. Fake headings aren't on that list. Search engines read headings too, and so will you when you return to this file in a year.
@end

@why Why the element, when the look is what you see
The same file is used in ways you don't see. A screen reader speaks it, a search engine sorts it, a phone's reading mode strips it to the text, and someone's script pulls the prices out. None of them can tell from big bold letters what you meant. Only the element says it.
@end

@rule Choosing an element
1. Ask **what this piece of content is**, never how it should look.
2. If an element means that, use it. CSS can change its look completely.
3. If none does, use `div` for a block or `span` for a few words inside a line. They mean nothing.
@end

@walk text Marking up a recipe, line by line
== code
Lentil soup
Serves 4, ready in 40 minutes
Ingredients
250 g red lentils, 1 onion, 1 litre of stock
Method
Fry the onion. Add the rest. Simmer for 25 minutes.
Do not add salt until the lentils are soft.
== step 1
| element = h1
What is it? The name of the whole page. That's the top heading.
== step 2
| element = p
A sentence about the dish. It's ordinary text, a paragraph. That it sits right under the title doesn't make it a heading.
== step 3
| element = h2
It names the part that follows, inside the recipe. A level 2 heading.
== step 4
| element = ul with li
Several things of one kind. Would shuffling them change anything? No, so an **unordered** list.
== step 5
| element = h2
| ask: Which element for the steps under Method? :: ol | ul | a p for each
It names another part, at the same level as Ingredients.
== step 6
| element = ol with li
Three steps where the order matters, so an **ordered** list. The browser numbers it.
== step 7
| element = strong
A warning that spoils the dish if missed. That's importance, so `strong`, inside a `p`.
@end

## Headings make an outline

`h1` to `h6` are levels in an outline, like the contents page of a book. Use one `h1` that names the page. Under it come `h2` sections, and `h3` inside those. Pick the level by where it sits, never by size. CSS sets the size.

@quiz A page has the `h1` "Clinic services". Under it is a section "Vaccinations", with a part called "For children". The designer wants "For children" to be very small. Which element?
- `h6`, because it's the smallest | The level says where it sits in the outline. `h6` would claim there are three levels missing above it.
+ `h3`, then make it small with CSS | Right. It's one level under "Vaccinations". How big it looks is a separate choice.
- A `p` in bold | It would vanish from the outline, so nobody could jump to it.

@end

## Areas people can jump to

Some elements mark out the regions of a page. Screen readers can list these **landmarks** and jump between them.

| Element | What goes in it |
|---|---|
| `header` | the site's name and what comes with it at the top |
| `nav` | the main sets of links |
| `main` | the content this page exists for, once per page |
| `aside` | something related that the page could do without |
| `footer` | the small print at the end |

`header` and `footer` are only landmarks when they belong to the **whole page**. Put one inside `article`, `aside`, `main`, `nav` or `section`, and it's the top or bottom of that part, with no landmark of its own.

`article` is something that would make sense on its own, such as one news post. `section` is a part of the page that has its own heading. If you only want a box to style, that's a `div`.

@web html Turn boxes into landmarks
This physiotherapy page is all `div`s. Change the tags so that software can find the header, the menu, the main content, the two headings and the footer. Make the two sentences paragraphs. The classes can stay, so it keeps its look.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Northside Physio</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="top">
      <div class="brand">Northside Physio</div>
      <div class="menu"><a href="book.html">Book</a> <a href="fees.html">Fees</a></div>
    </div>
    <div class="content">
      <div class="big">Back on your feet</div>
      <div>We treat sports injuries and stiff backs.</div>
      <div class="medium">First visit</div>
      <div>Allow 45 minutes and bring loose clothes.</div>
    </div>
    <div class="end">12 Mill Road</div>
  </body>
</html>
== file style.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; margin: 0 auto; max-width: 36rem; padding: 0 1rem; }
.top { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem; padding: 1rem 0; border-bottom: 1px solid #dde3ea; }
.brand { font-weight: 700; }
.menu a { color: #1f5fbf; margin-left: 0.75rem; }
.big { font-size: 2rem; font-weight: 700; line-height: 1.2; margin: 1.5rem 0 0.5rem; }
.medium { font-size: 1.25rem; font-weight: 700; margin: 1.5rem 0 0.25rem; }
p { margin: 0 0 0.75rem; }
.end { margin-top: 2rem; padding: 1rem 0; border-top: 1px solid #dde3ea; color: #556070; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Northside Physio</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header class="top">
      <div class="brand">Northside Physio</div>
      <nav class="menu"><a href="book.html">Book</a> <a href="fees.html">Fees</a></nav>
    </header>
    <main class="content">
      <h1 class="big">Back on your feet</h1>
      <p>We treat sports injuries and stiff backs.</p>
      <h2 class="medium">First visit</h2>
      <p>Allow 45 minutes and bring loose clothes.</p>
    </main>
    <footer class="end">12 Mill Road</footer>
  </body>
</html>
== wrong index.html | choosing heading levels by size, which leaves gaps in the outline
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Northside Physio</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header class="top">
      <div class="brand">Northside Physio</div>
      <nav class="menu"><a href="book.html">Book</a> <a href="fees.html">Fees</a></nav>
    </header>
    <main class="content">
      <h1 class="big">Back on your feet</h1>
      <p>We treat sports injuries and stiff backs.</p>
      <h4 class="medium">First visit</h4>
      <p>Allow 45 minutes and bring loose clothes.</p>
    </main>
    <footer class="end">12 Mill Road</footer>
  </body>
</html>
== tests
test('there is a header, a menu, a main area and a footer', () => {
  expect(screen.getByRole('banner')).toHaveTextContent('Northside Physio');
  expect(within(screen.getByRole('navigation')).getAllByRole('link')).toHaveLength(2);
  expect(screen.getByRole('main')).toHaveTextContent('sports injuries');
  expect(screen.getByRole('contentinfo')).toHaveTextContent('12 Mill Road');
});
test('the outline is one h1 followed by an h2', () => {
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Back on your feet');
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('First visit');
});
test('the two sentences are paragraphs', () => {
  expect($$('p').length).toBeGreaterThanOrEqual(2);
});
== hint
`<div class="top">` becomes `<header class="top">`. Change the closing tag too.
== hint
The big line is the `h1`. "First visit" is a section under it, so it's an `h2`.
== why
The page looks the same. It can now be skimmed by ear, and your CSS and tests have real things to point at.
@end

## Words inside the text

`strong` marks something important or urgent. `em` marks stress, the word your voice would lean on. They come out bold and italic, but that's a side effect. For bold with no meaning, use CSS.

@sort Which element fits each piece of text?
== buckets
strong
em
time
== items
1 "Do not eat for eight hours before this test." | Serious and important. That's what `strong` is for.
2 "I said the clinic on *Mill* Road", with the voice leaning on one word | Stress that changes how the sentence reads is `em`.
3 "14 March at 9:30" | `time` can carry a form machines read: `<time datetime="2027-03-14T09:30">`.
1 "Allergic to penicillin" on a patient's notes | Missing it would be harmful.
2 "You should book, you don't *have* to" | The stress carries the meaning.
== why
Ask what would be lost if the page were read aloud in a flat voice. A warning that must stand out is `strong`. A stress that changes the meaning is `em`.
@end

A few more that come up often:

- `ul` and `ol` hold `li` items. On `ol`, `start="5"` begins counting at 5 and `reversed` counts down.
- `dl` holds pairs of name and value: `dt` for the name, `dd` for the value. Opening hours and contact details fit it.
- `code` is a bit of computer code. `pre` keeps spaces and line breaks exactly as typed.
- `blockquote` is a passage quoted from somewhere else, and `cite` is the title of a work.
- `abbr` is an abbreviation, with the long form in `title`: `<abbr title="general practitioner">GP</abbr>`.
- `br` breaks a line where the break is part of the content, as in an address or a poem. To put space between things, use CSS.

One element comes with behaviour you'd otherwise have to program. `details` hides its content until someone opens it, and the `summary` inside it is the line they click.

@web html Answer two questions and list the facts
Replace the plain lines. Each of the two questions becomes a `details` with the question in its `summary` and the answer in a `p`. The three facts become one `dl`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Flu jab questions</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Flu jabs</h1>
      <p>Do I need to book?</p>
      <p>No, walk in on Fridays.</p>
      <p>Does it cost anything?</p>
      <p>It is free if you are over 65.</p>
      <h2>Facts</h2>
      <p>Day: Friday</p>
      <p>Time: 9 to 12</p>
      <p>Room: 4</p>
    </main>
  </body>
</html>
== file style.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 32rem; margin: 0 auto; padding: 1rem; }
summary { font-weight: 600; padding: 0.5rem 0; }
dl { display: grid; grid-template-columns: auto 1fr; gap: 0.25rem 1rem; }
dt { font-weight: 600; }
dd { margin: 0; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Flu jab questions</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Flu jabs</h1>
      <details>
        <summary>Do I need to book?</summary>
        <p>No, walk in on Fridays.</p>
      </details>
      <details>
        <summary>Does it cost anything?</summary>
        <p>It is free if you are over 65.</p>
      </details>
      <h2>Facts</h2>
      <dl>
        <dt>Day</dt><dd>Friday</dd>
        <dt>Time</dt><dd>9 to 12</dd>
        <dt>Room</dt><dd>4</dd>
      </dl>
    </main>
  </body>
</html>
== wrong index.html | putting the answer outside details, so it is never hidden
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Flu jab questions</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <h1>Flu jabs</h1>
      <details><summary>Do I need to book?</summary></details>
      <p>No, walk in on Fridays.</p>
      <details><summary>Does it cost anything?</summary></details>
      <p>It is free if you are over 65.</p>
      <h2>Facts</h2>
      <dl><dt>Day</dt><dd>Friday</dd><dt>Time</dt><dd>9 to 12</dd><dt>Room</dt><dd>4</dd></dl>
    </main>
  </body>
</html>
== wrong index.html | using an ordinary list for the facts, which loses the pairing of name and value
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Flu jab questions</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <h1>Flu jabs</h1>
      <details><summary>Do I need to book?</summary><p>No, walk in on Fridays.</p></details>
      <details><summary>Does it cost anything?</summary><p>It is free if you are over 65.</p></details>
      <h2>Facts</h2>
      <ul><li>Day: Friday</li><li>Time: 9 to 12</li><li>Room: 4</li></ul>
    </main>
  </body>
</html>
== tests
test('two questions that open when clicked', async () => {
  const all = $$('details');
  expect(all).toHaveLength(2);
  expect(all[0].querySelector('summary')).toHaveTextContent('book');
  expect(all[0].open).toBe(false);
  await user.click(all[0].querySelector('summary'));
  expect(all[0].open).toBe(true);
});
test('each answer is inside its own details', () => {
  const all = $$('details');
  expect(all[0]).toHaveTextContent('walk in on Fridays');
  expect(all[1]).toHaveTextContent('over 65');
});
test('three names with three values in a description list', () => {
  expect($$('dl dt').map((x) => x.textContent.trim().replace(':', ''))).toEqual(['Day', 'Time', 'Room']);
  expect($$('dl dd').map((x) => x.textContent.trim())).toEqual(['Friday', '9 to 12', '4']);
});
== hint
The shape is `<details>`, then `<summary>question</summary>`, then `<p>answer</p>`, then `</details>`.
== hint
In the list, the pairs alternate: `<dt>Day</dt><dd>Friday</dd>`, then the next pair, all inside one `<dl>`.
== why
You got opening and closing, keyboard support and an announced "collapsed" or "expanded" without writing a line of script.
@end

## What may go inside what

Elements come in two broad sorts here. **Block** elements, such as `p`, `ul`, `h2` and `div`, start on their own line. **Phrasing** elements, such as `a`, `strong`, `em` and `code`, live inside a line of text.

@rule Nesting that's allowed
1. A `p` or a heading holds phrasing content only. No `div`, list or other paragraph.
2. A link or a button never holds another link or button, at any depth.
3. A `ul` or `ol` has only `li` directly inside. The `li` can hold anything, including another list.
@end

The reason for rule 2 is a plain one: if a button sits inside a link and you click it, which of the two did you ask for? The browser repairs some of these and lets others through, and either way people with keyboards or screen readers get something confusing.

@spot html A keyboard user has to press Tab twice to get past "Book". Which line is to blame?
== code
<nav>  ~~ A set of main links belongs in nav.
  <a href="hours.html">Opening <strong>hours</strong></a>  ~~ strong is phrasing content, fine inside a link.
  <a href="book.html"><button>Book</button></a> <!--!! -->
  <a href="map.html"><img src="pin.svg" alt="Map"></a>  ~~ A picture can be a link. Its alt text is the link's name.
</nav>  ~~ Closes the navigation.
== why
That line has two things that can be focused, one inside the other. It goes to another page, so it's a link: remove the `button` and style the `a` to look like one.
@end

## Tables are for data

If information has rows **and** columns, it's a table. Each `tr` is a row. In it, `th` is a header cell and `td` an ordinary one. A `caption` names the table. `thead` groups the header rows and `tbody` the rest.

`scope="col"` says a header is for the column below it, and `scope="row"` for the row beside it. With that, a screen reader can say "Tuesday, closes, 19:00" instead of a bare number. A cell can stretch across columns with `colspan="2"`, or down rows with `rowspan="2"`.

@web html Make the clinic hours a table
Replace the three lines with a table captioned "Clinic hours". It needs column headers Day, Opens and Closes, and each day should be a row header. Mark which way each header points with `scope`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Clinic hours</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <p>Day, Opens, Closes</p>
    <p>Monday, 08:00, 17:00</p>
    <p>Tuesday, 10:00, 19:00</p>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 1.5rem; }
table { border-collapse: collapse; min-width: 18rem; }
caption { text-align: left; font-weight: 700; font-size: 1.25rem; margin-bottom: 0.5rem; }
th, td { text-align: left; padding: 0.5rem 1.25rem 0.5rem 0; border-bottom: 1px solid #dde3ea; }
thead th { color: #556070; font-size: 0.875rem; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Clinic hours</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <table>
      <caption>Clinic hours</caption>
      <thead>
        <tr><th scope="col">Day</th><th scope="col">Opens</th><th scope="col">Closes</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Monday</th><td>08:00</td><td>17:00</td></tr>
        <tr><th scope="row">Tuesday</th><td>10:00</td><td>19:00</td></tr>
      </tbody>
    </table>
  </body>
</html>
== wrong index.html | using td for every cell, so nothing is a header
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Clinic hours</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <table>
      <caption>Clinic hours</caption>
      <tr><td>Day</td><td>Opens</td><td>Closes</td></tr>
      <tr><td>Monday</td><td>08:00</td><td>17:00</td></tr>
      <tr><td>Tuesday</td><td>10:00</td><td>19:00</td></tr>
    </table>
  </body>
</html>
== tests
test('a table named "Clinic hours"', () => {
  expect(screen.getByRole('table', { name: /clinic hours/i })).toBeVisible();
});
test('three column headers', () => {
  const heads = [...$$('tr')[0].querySelectorAll('th')].map((th) => th.textContent.trim());
  expect(heads).toEqual(['Day', 'Opens', 'Closes']);
});
test('each day is the header of its row', () => {
  for (const day of ['Monday', 'Tuesday']) {
    const th = $$('th').find((x) => x.textContent.trim() === day);
    expect(th, day + ' should be in a th').toBeTruthy();
    expect(th).toHaveAttribute('scope', 'row');
  }
});
test('the times are in ordinary cells', () => {
  expect($$('td').map((td) => td.textContent.trim())).toEqual(['08:00', '17:00', '10:00', '19:00']);
});
== hint
The shape is `table`, then `caption`, then one `tr` per row, with `th` or `td` cells inside.
== hint
Column headers are `<th scope="col">`. The first cell of each day's row is `<th scope="row">`.
== why
Don't use a table to lay out a page. A screen reader announces rows and columns, which is noise when there's no data. Layout is CSS's job.
@end

@studio Build a health advice page
Riverside Clinic wants a page about hay fever. Give it a **header** with the clinic's name, a **main** area with a level 1 heading, then two **sections**, each with a level 2 heading and some text, and a **footer**.
== start
header
  text "Riverside Clinic" weight=bold
== solution
header
  text "Riverside Clinic" weight=bold
main
  heading "Living with hay fever" level=1
  section
    heading "Signs to look for" level=2
    text "Sneezing, itchy eyes and a blocked nose in spring and summer."
  section
    heading "What helps" level=2
    text "Keep windows closed on high pollen days and ask a pharmacist about tablets."
footer
  text "Call 0117 496 0000" tone=quiet
== tests
test('a header, one main area and a footer', () => {
  expect($('header')).toHaveTextContent('Riverside');
  expect($$('main')).toHaveLength(1);
  expect($('footer')).toBeTruthy();
});
test('one level 1 heading, inside main', () => {
  expect($$('h1')).toHaveLength(1);
  expect($$('main h1')).toHaveLength(1);
});
test('two sections, each with an h2 and some text', () => {
  const parts = $$('main section');
  expect(parts).toHaveLength(2);
  for (const part of parts) {
    expect(part.querySelector('h2')).toBeTruthy();
    expect(part.querySelector('p')).toBeTruthy();
  }
});
== hint
Drag **Main** under the header, then a **Heading** into it and set its level to 1.
== hint
Each **Section** goes inside Main and gets its own Heading at level 2 and a Text.
== why
Open the **Code** tab. The tags spell out the outline, and you didn't have to think about how anything looks.
@end

@deep Sections and the outline
Putting an `h1` inside every `section` and expecting the browser to work out the levels was once described in the HTML standard. Browsers and screen readers never did it, and the idea was removed. Write the level you mean: `h2`, `h3` and so on.
@end

@ask
? Does using the right elements help me rank higher in search?
It helps a search engine understand the page, starting with the title and headings. It doesn't make weak content rank.
? `section` or `div`?
If you'd give that part a heading in a table of contents, use `section`. If it exists only so you can style it, use `div`.
? What about ARIA attributes like `role="button"`?
They patch meaning onto elements that lack it. A real `button` or `nav` brings the meaning and the keyboard behaviour with it, so reach for the element first.
@end

@card When is a <code>header</code> or <code>footer</code> a landmark? :: When it belongs to the whole page, not when it's inside article, aside, main, nav or section.
@card How do you choose between `h2` and `h3`? :: By its place in the outline, never by how big it should look.
@card Which element marks the one main content of a page? :: `main`. Screen reader and keyboard users can jump straight to it.
@card What do <code>caption</code> and <code>th scope</code> add to a table? :: A name for the table, and headers that are read out with each cell.
