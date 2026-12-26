---
title: Tables for facts
goal: Show facts in rows and columns that are easy to read on any screen.
min: 15
v: 2
---
The ferry to Skerry island sails four times a day, and people stand on the pier with a phone, asking one thing: when's the next boat, and when does it get there?

Times like these have rows and columns. HTML has an element for exactly that, the **table**.

@see html The same times, twice
<p>07:30 08:10 12:00 12:40 17:15 17:55</p>

<table>
  <tr><th>Leaves</th><th>Arrives</th></tr>
  <tr><td>07:30</td><td>08:10</td></tr>
  <tr><td>12:00</td><td>12:40</td></tr>
  <tr><td>17:15</td><td>17:55</td></tr>
</table>
== style
th, td { padding: 4px 16px; text-align: left; border-bottom: 1px solid #99a; }
table { border-collapse: collapse; }
@end

@quiz What does the table tell you that the line of numbers doesn't?
+ Which time is a departure, which is an arrival, and which two belong together | Right. A column says what the number is, and a row says what goes with what.
- How long the trip takes, worked out for you | Nobody worked anything out. You can do it, because the pairs sit side by side.
- Nothing, it only looks tidier | Try finding the arrival of the noon boat in the line of numbers. The table answers it.

@end

@word ~table, tables :: Facts laid out in rows and columns, such as a timetable or a price list.

## Rows and cells

A table is written row by row. `<table>` holds everything. Each row is a `<tr>`, short for table row. Inside a row are the cells: `<th>` for a heading and `<td>` for a fact.

@pic One row at a time
<svg viewBox="0 0 440 190">
  <rect class="main" x="90" y="20" width="160" height="40"/>
  <rect class="main" x="250" y="20" width="160" height="40"/>
  <text x="170" y="46">Leaves</text>
  <text x="330" y="46">Arrives</text>
  <rect class="box" x="90" y="60" width="160" height="40"/>
  <rect class="box" x="250" y="60" width="160" height="40"/>
  <text x="170" y="86">07:30</text>
  <text x="330" y="86">08:10</text>
  <rect class="box" x="90" y="100" width="160" height="40"/>
  <rect class="box" x="250" y="100" width="160" height="40"/>
  <text x="170" y="126">12:00</text>
  <text x="330" y="126">12:40</text>
  <text class="code" x="44" y="46">&lt;tr&gt;</text>
  <text class="code" x="44" y="86">&lt;tr&gt;</text>
  <text class="code" x="44" y="126">&lt;tr&gt;</text>
  <text class="code" x="170" y="172">&lt;th&gt; on top</text>
  <text class="code" x="330" y="172">&lt;td&gt; below</text>
</svg>
== alt
Three rows, each a tr. The top row holds th cells, Leaves and Arrives. The rows below hold td cells with times.
@end

You never write columns. The first cell of every row lines up to make the first column, the second cells make the second, and so on.

@word ~row, rows :: One line of cells running across a table.
@word ~column, columns :: The cells that line up from top to bottom in a table.
@word ~cell, cells :: One box in a table, holding one fact or heading.

@web html Add the noon boat
The timetable is missing a sailing. Add a third row: it leaves at 12:00 and arrives at 12:40.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Skerry Ferry</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <tr>
        <th>Leaves</th>
        <th>Arrives</th>
      </tr>
      <tr>
        <td>07:30</td>
        <td>08:10</td>
      </tr>
    </table>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Skerry Ferry</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <tr>
        <th>Leaves</th>
        <th>Arrives</th>
      </tr>
      <tr>
        <td>07:30</td>
        <td>08:10</td>
      </tr>
      <tr>
        <td>12:00</td>
        <td>12:40</td>
      </tr>
    </table>
  </body>
</html>
== wrong index.html | the two new cells put into the row above
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Skerry Ferry</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <tr>
        <th>Leaves</th>
        <th>Arrives</th>
      </tr>
      <tr>
        <td>07:30</td>
        <td>08:10</td>
        <td>12:00</td>
        <td>12:40</td>
      </tr>
    </table>
  </body>
</html>
== tests
test('there are three rows now', () => {
  expect($$('tr')).toHaveLength(3);
});
test('the noon boat is a row of its own', () => {
  const cells = [...$$('tr')[2].querySelectorAll('td')].map((c) => c.textContent.trim());
  expect(cells).toEqual(['12:00', '12:40']);
});
== hint
A row is `<tr>` and `</tr>` with two `<td>` elements between them.
== why
Two columns, three rows, and you only ever wrote rows.
@end

## Headings and a title

### A name for the whole table

`<caption>` is the table's title. It goes first, right inside `<table>`. A screen reader reads it out, so people know what they've landed on.

Two more elements group the rows. `<thead>` holds the row of headings, and `<tbody>` holds the rows of facts.

@nest Where the parts go
<table>
  <caption>Fares</caption>
  <thead>
    <tr><th>Ticket</th></tr>
  </thead>
  <tbody>
    <tr><td>Adult</td></tr>
  </tbody>
</table>
@end

### Which way a heading points

A table can have headings across the top and down the side. Each `<th>` says which with the attribute `scope`: `col` for the column below it, `row` for the row beside it.

@pic Two kinds of heading
<svg viewBox="0 0 440 180">
  <rect class="box" x="60" y="20" width="120" height="40"/>
  <rect class="main" x="180" y="20" width="120" height="40"/>
  <rect class="box" x="300" y="20" width="120" height="40"/>
  <rect class="mark" x="60" y="60" width="120" height="40"/>
  <rect class="box" x="180" y="60" width="120" height="40"/>
  <rect class="box" x="300" y="60" width="120" height="40"/>
  <text x="120" y="46">Ticket</text>
  <text x="240" y="46">One way</text>
  <text x="360" y="46">Return</text>
  <text x="120" y="86">Adult</text>
  <text x="240" y="86">€6</text>
  <text x="360" y="86">€10</text>
  <path d="M240 108v24"/>
  <path class="solid" d="M232 132l8 12 8-12z"/>
  <text class="code" x="240" y="168">scope="col"</text>
  <path d="M24 80h12"/>
  <path class="solid" d="M36 72l12 8-12 8z"/>
  <text class="code start" x="10" y="134">scope="row"</text>
</svg>
== alt
One way heads a column and points down. Adult heads a row and points across.
@end

With that, a screen reader can say "Adult, Return, €10" instead of a bare price.

@word ~caption, captions :: The title of a table, such as "Fares from 1 May".

@web html Name the fares
Every cell here is a `<td>`. Turn the top row into column headings and the words Adult and Child into row headings, each with its `scope`. Then add the caption **Fares from 1 May**.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ferry fares</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <thead>
        <tr><td>Ticket</td><td>One way</td><td>Return</td></tr>
      </thead>
      <tbody>
        <tr><td>Adult</td><td>€6</td><td>€10</td></tr>
        <tr><td>Child</td><td>€3</td><td>€5</td></tr>
      </tbody>
    </table>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ferry fares</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <caption>Fares from 1 May</caption>
      <thead>
        <tr><th scope="col">Ticket</th><th scope="col">One way</th><th scope="col">Return</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Adult</th><td>€6</td><td>€10</td></tr>
        <tr><th scope="row">Child</th><td>€3</td><td>€5</td></tr>
      </tbody>
    </table>
  </body>
</html>
== wrong index.html | headings with no scope
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ferry fares</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <caption>Fares from 1 May</caption>
      <thead>
        <tr><th>Ticket</th><th>One way</th><th>Return</th></tr>
      </thead>
      <tbody>
        <tr><th>Adult</th><td>€6</td><td>€10</td></tr>
        <tr><th>Child</th><td>€3</td><td>€5</td></tr>
      </tbody>
    </table>
  </body>
</html>
== wrong index.html | only the top row turned into headings
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ferry fares</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <caption>Fares from 1 May</caption>
      <thead>
        <tr><th scope="col">Ticket</th><th scope="col">One way</th><th scope="col">Return</th></tr>
      </thead>
      <tbody>
        <tr><td>Adult</td><td>€6</td><td>€10</td></tr>
        <tr><td>Child</td><td>€3</td><td>€5</td></tr>
      </tbody>
    </table>
  </body>
</html>
== tests
test('the table is called Fares from 1 May', () => {
  expect(screen.getByRole('table', { name: /fares from 1 may/i })).toBeTruthy();
});
test('the top row is three column headings', () => {
  const heads = [...$('thead tr').children];
  expect(heads.map((c) => c.tagName)).toEqual(['TH', 'TH', 'TH']);
  for (const h of heads) expect(h).toHaveAttribute('scope', 'col');
});
test('Adult and Child head their rows', () => {
  for (const row of $$('tbody tr')) {
    expect(row.children[0].tagName).toBe('TH');
    expect(row.children[0]).toHaveAttribute('scope', 'row');
    expect(row.children[1].tagName).toBe('TD');
  }
});
== hint
A column heading looks like `<th scope="col">One way</th>`.
== hint
The caption goes on the line after `<table>`.
== why
The table now says what it is and what each number means, to people who see it and people who hear it.
@end

## Make it easy to read

A plain table has no lines and no room. Three small things fix it.

- **Room and lines.** `padding` in the cells, and a `border-bottom` under each, which is a border on the bottom side only. `border-collapse: collapse` on the table joins the borders of neighbouring cells, so the lines have no gaps.
- **Numbers to the right.** `text-align: right` lines up the ends, so 135 is visibly bigger than 18.
- **Stripes.** Every other row gets a pale background, so the eye doesn't slip to the next one.

@pic Numbers, left and right
<svg viewBox="0 0 420 180">
  <text class="soft" x="100" y="24">Left</text>
  <rect class="box" x="30" y="36" width="140" height="120" rx="8"/>
  <text class="code start" x="48" y="70">€2</text>
  <text class="code start" x="48" y="106">€18</text>
  <text class="code start" x="48" y="142">€135</text>
  <text class="soft" x="320" y="24">Right</text>
  <rect class="main" x="250" y="36" width="140" height="120" rx="8"/>
  <text class="code end" x="372" y="70">€2</text>
  <text class="code end" x="372" y="106">€18</text>
  <text class="code end" x="372" y="142">€135</text>
</svg>
== alt
The same three prices. Aligned left, their ends are ragged. Aligned right, the units line up.
@end

For the stripes you know `:nth-child(odd)`. `:nth-child(even)` takes the second, fourth and so on. Put it on the rows in `tbody`.

@web html Tidy the freight prices
The number cells have the class `num`. Make them line up on the right, and give every second row of the body the background `#e6f1f3`.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bringing things</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <caption>Bringing things aboard</caption>
      <thead>
        <tr><th scope="col">What</th><th scope="col" class="num">Spaces used</th><th scope="col" class="num">Price</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Bicycle</th><td class="num">1</td><td class="num">€2</td></tr>
        <tr><th scope="row">Dog</th><td class="num">1</td><td class="num">€0</td></tr>
        <tr><th scope="row">Small car</th><td class="num">12</td><td class="num">€18</td></tr>
        <tr><th scope="row">Van</th><td class="num">24</td><td class="num">€135</td></tr>
      </tbody>
    </table>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }

== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }

.num { text-align: right; }
tbody tr:nth-child(even) { background-color: #e6f1f3; }
== wrong style.css | only the cells moved, so the headings of those columns stay on the left
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }

td { text-align: right; }
tbody tr:nth-child(even) { background-color: #e6f1f3; }
== wrong style.css | stripes counted on every cell instead of every row
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }

.num { text-align: right; }
tbody td:nth-child(even) { background-color: #e6f1f3; }
== tests
test('numbers and their headings line up on the right', () => {
  for (const x of $$('.num')) expect(css(x, 'textAlign')).toBe('right');
});
test('the words stay on the left', () => {
  for (const x of $$('tbody th')) expect(css(x, 'textAlign')).toBe('left');
});
test('every second row has a pale stripe', () => {
  const rows = $$('tbody tr').map((r) => css(r, 'backgroundColor'));
  expect(rows[1]).toBe('rgb(230, 241, 243)');
  expect(rows[3]).toBe('rgb(230, 241, 243)');
  expect(rows[0]).not.toBe('rgb(230, 241, 243)');
  expect(rows[2]).not.toBe('rgb(230, 241, 243)');
});
== goal
== hint
One rule for `.num` and one for `tbody tr:nth-child(even)`.
== hint
`.num` is a class, so it beats the rule for `th, td` and its `text-align: left`.
== why
Nothing about the facts changed. They're only quicker to find.
@end

## A wide table on a phone

A table with many columns can't squeeze below a certain width. On a phone it sticks out past the edge, and the whole page slides sideways.

The fix is to let only the table scroll. Put it in a `<div>`, and give that box `overflow: auto`, which you've met: the box shows a scroll bar when what's inside is too wide.

@pic Only the box scrolls
<svg viewBox="0 0 440 250">
  <rect class="box" x="90" y="16" width="190" height="218" rx="16"/>
  <text x="185" y="48">Skerry Ferry</text>
  <rect class="main" x="104" y="66" width="162" height="90"/>
  <rect class="dash" x="266" y="66" width="130" height="90"/>
  <text x="185" y="116">Mon Tue Wed</text>
  <text class="soft" x="331" y="116">Sat Sun</text>
  <text x="185" y="194">Sailing takes</text>
  <text x="185" y="216">forty minutes.</text>
  <path d="M316 180h56"/>
  <path class="solid" d="M372 172l12 8-12 8z"/>
  <path class="solid" d="M316 172l-12 8 12 8z"/>
  <text class="soft" x="344" y="210">scroll</text>
</svg>
== alt
A phone showing the first columns of a table. The other columns are off to the right, reached by scrolling the table while the rest of the page stays put.
@end

@web html Keep the page still
On a phone this week's timetable drags the whole page with it. Wrap the table in a `div` with the class `scroll`, and make that box scroll.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>The week</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <table>
      <caption>Boats this summer</caption>
      <thead>
        <tr><th scope="col">Boat</th><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th><th scope="col">Sun</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">First boat</th><td>07:30</td><td>07:30</td><td>07:30</td><td>07:30</td><td>07:30</td><td>09:00</td><td>10:00</td></tr>
        <tr><th scope="row">Last boat</th><td>18:00</td><td>18:00</td><td>18:00</td><td>18:00</td><td>21:00</td><td>21:00</td><td>17:00</td></tr>
      </tbody>
    </table>
    <p>Sailing takes forty minutes.</p>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
table { min-width: 32rem; }

== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>The week</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Skerry Ferry</h1>
    <div class="scroll">
    <table>
      <caption>Boats this summer</caption>
      <thead>
        <tr><th scope="col">Boat</th><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th><th scope="col">Sun</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">First boat</th><td>07:30</td><td>07:30</td><td>07:30</td><td>07:30</td><td>07:30</td><td>09:00</td><td>10:00</td></tr>
        <tr><th scope="row">Last boat</th><td>18:00</td><td>18:00</td><td>18:00</td><td>18:00</td><td>21:00</td><td>21:00</td><td>17:00</td></tr>
      </tbody>
    </table>
    </div>
    <p>Sailing takes forty minutes.</p>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
table { min-width: 32rem; }

.scroll { overflow: auto; }
== wrong style.css | the div is there and nothing tells it to scroll
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
table { min-width: 32rem; }
== wrong style.css | hiding what sticks out, so the weekend can't be reached
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
table { min-width: 32rem; }
.scroll { overflow: hidden; }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('the page itself does not scroll sideways on a phone', async () => {
  await size(390);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
});
test('the whole week can be reached by scrolling the table', async () => {
  await size(390);
  const box = $('table').parentElement;
  expect(box.tagName, 'Put the table inside a div').toBe('DIV');
  expect(['auto', 'scroll']).toContain(css(box, 'overflowX'));
  expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
});
== hint
`<div class="scroll">` goes before `<table>`, and `</div>` after `</table>`.
== hint
The rule is `.scroll { overflow: auto; }`
== why
Try the Phone button above the preview and drag the table sideways. The heading and the sentence below stay where they are.
@end

## On your own

### A table or a list?

A table is for facts with rows **and** columns. A plain sequence of things is a list, and tables shouldn't be used to arrange a page. Layout is what grid and flexbox are for.

@sort Table or list?
== buckets
Table
List
== items
1 Fares for adults and children, one way and return | Each price belongs to a row and a column.
2 Things you may not bring aboard | One thing after another, with nothing to compare.
1 Departures for each day of the week | Days across, boats down.
2 How to reach the pier, step by step | Steps in order are a numbered list.
== why
If you can name both the columns and the rows, it's a table.
@end

### The snack bar

@web html Price the snack bar
Under the heading, build a table:

1. The caption **Snack bar**.
2. Column headings **Item** and **Price**.
3. Three rows: Coffee €2.50, Soup €4.80, Cheese roll €3.20. The item names head their rows.
4. Give the price cells and the Price heading the class `num`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>On board</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>On board</h1>

  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px 20px; color: #14303a; background-color: #f2f7f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
table { border-collapse: collapse; width: 100%; max-width: 32rem; background-color: white; }
caption { font-weight: 700; text-align: left; padding-bottom: 8px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #cddde1; }
.num { text-align: right; }
tbody tr:nth-child(even) { background-color: #e6f1f3; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>On board</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>On board</h1>
    <table>
      <caption>Snack bar</caption>
      <thead>
        <tr><th scope="col">Item</th><th scope="col" class="num">Price</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Coffee</th><td class="num">€2.50</td></tr>
        <tr><th scope="row">Soup</th><td class="num">€4.80</td></tr>
        <tr><th scope="row">Cheese roll</th><td class="num">€3.20</td></tr>
      </tbody>
    </table>
  </body>
</html>
== wrong index.html | a list, which gives the prices no column
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>On board</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>On board</h1>
    <ul>
      <li>Coffee €2.50</li>
      <li>Soup €4.80</li>
      <li>Cheese roll €3.20</li>
    </ul>
  </body>
</html>
== wrong index.html | a table of td cells with no headings or caption
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>On board</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>On board</h1>
    <table>
      <tr><td>Item</td><td>Price</td></tr>
      <tr><td>Coffee</td><td>€2.50</td></tr>
      <tr><td>Soup</td><td>€4.80</td></tr>
      <tr><td>Cheese roll</td><td>€3.20</td></tr>
    </table>
  </body>
</html>
== tests
const text = (x) => x.textContent.trim();
test('a table called Snack bar', () => {
  expect(screen.getByRole('table', { name: /snack bar/i })).toBeTruthy();
});
test('Item and Price are column headings', () => {
  const heads = $$('th[scope="col"]').map(text);
  expect(heads).toEqual(['Item', 'Price']);
});
test('each item heads its row, with its price beside it', () => {
  const rows = $$('th[scope="row"]').map((h) => text(h) + ' ' + text(h.nextElementSibling));
  expect(rows).toEqual(['Coffee €2.50', 'Soup €4.80', 'Cheese roll €3.20']);
});
test('the prices line up on the right', () => {
  for (const x of $$('th[scope="row"] + td')) expect(css(x, 'textAlign')).toBe('right');
});
== goal
== hint
The order inside `<table>` is `caption`, `thead`, `tbody`.
== hint
A body row is `<tr><th scope="row">Coffee</th><td class="num">€2.50</td></tr>`.
== why
Someone queuing on the boat can find the price of soup at a glance.
@end

@ask
? Can one cell stretch over two columns?
Yes, with `colspan="2"` on the cell. `rowspan="2"` stretches it down two rows. Use them sparingly, because they make a table harder to follow by ear.
? Why not build the page layout with a table? It has columns.
Old sites did. A screen reader then announces rows and columns that mean nothing, and the layout can't rearrange for a phone.
@end

@card What are <code>tr</code>, <code>th</code> and <code>td</code>? :: A row, a heading cell and a fact cell.
@card What does <code>scope</code> on a <code>th</code> say? :: Whether it heads the column below it (<code>col</code>) or the row beside it (<code>row</code>).
@card A wide table makes the whole page slide sideways. What do you do? :: Put it in a <code>div</code> with <code>overflow: auto</code>.
