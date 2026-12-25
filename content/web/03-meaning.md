---
title: Elements that mean something
goal: Mark up headings, areas, emphasis and data so that software can understand a page.
min: 15
needs: web/first-page
---
A `div` with big bold text looks like a heading. To a screen reader, a search engine or a script, it's a box with some letters in it.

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

## Headings make an outline

`h1` to `h6` are levels in an outline, like the contents page of a book. Use one `h1` that names the page. Under it come `h2` sections, and `h3` inside those. Pick the level by where it sits, never by size. CSS sets the size.

@quiz A page has the `h1` "Clinic services". Under it is a section "Vaccinations", with a part called "For children". The designer wants "For children" to be very small. Which element?
- `h6`, because it's the smallest | The level says where it sits in the outline. `h6` would claim there are three levels missing above it.
+ `h3`, then make it small with CSS | Right. It's one level under "Vaccinations". How big it looks is a separate choice.
- A `p` in bold | It would vanish from the outline, so nobody could jump to it.

@end

## Areas people can jump to

Some elements mark out the regions of a page. `header`, `nav`, `main` and `footer` can become **landmarks**, which screen readers can jump between. A `header` or `footer` counts when it belongs to the whole page, not to one article. `article` is something that stands on its own, such as one news post. `section` is a part with its own heading. A `div` means nothing, and that's fine when you only need a box for styling.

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

## Emphasis, dates and lists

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
Both `strong` and `em` change how it looks, but that's a side effect. For bold or italic with no extra meaning, use CSS. Also use `ul` for items in any order and `ol` when the order matters, such as steps before a scan.
@end

## Tables are for data

If information has rows **and** columns, it's a table. A `caption` names it, and `th` marks header cells. With `scope`, a screen reader can say "Tuesday, closes, 19:00" instead of a bare number.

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

@ask
? Does using the right elements help me rank higher in search?
It helps a search engine understand the page, starting with the title and headings. It doesn't make weak content rank.
? `section` or `div`?
If you'd give that part a heading in a table of contents, use `section`. If it exists only so you can style it, use `div`.
? What about ARIA attributes like `role="button"`?
They patch meaning onto elements that lack it. A real `button` or `nav` brings the meaning and the keyboard behaviour with it, so reach for the element first.
@end

@card How do you choose between `h2` and `h3`? :: By its place in the outline, never by how big it should look.
@card Which element marks the one main content of a page? :: `main`. Screen reader and keyboard users can jump straight to it.
@card What do `caption` and `th scope` add to a table? :: A name for the table, and headers that are read out with each cell.
