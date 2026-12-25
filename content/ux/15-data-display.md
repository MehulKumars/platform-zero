---
title: Tables, charts and dashboards
goal: Show numbers so that the reader's question is answered by looking.
min: 28
needs: ux/colour, ux/how-people-see
---
A bakery sold five kinds of loaf last week. The owner asks which sold best, and which came second. Answer from the pie before you press the button.

@demo html Five loaves, two pictures
Rank all five from the pie, then switch.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <button id="swap">Show as sorted bars</button>
  <div id="pie">
    <div class="disc" role="img" aria-label="Pie chart of five loaves"></div>
    <p><i style="background:#1f5fbf"></i>Rye <i style="background:#c2571a"></i>Seed <i style="background:#2e7d4f"></i>White <i style="background:#8a4fbf"></i>Spelt <i style="background:#b3261e"></i>Oat</p>
  </div>
  <ul id="bars" hidden>
    <li><span>Seed</span><b style="width:230px"></b>23</li>
    <li><span>Spelt</span><b style="width:210px"></b>21</li>
    <li><span>Oat</span><b style="width:200px"></b>20</li>
    <li><span>Rye</span><b style="width:190px"></b>19</li>
    <li><span>White</span><b style="width:170px"></b>17</li>
  </ul>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
button { font: inherit; min-height: 40px; padding: 6px 14px; }
.disc { width: 150px; height: 150px; border-radius: 50%; margin-top: 10px;
  background: conic-gradient(#1f5fbf 0 19%, #c2571a 19% 42%, #2e7d4f 42% 59%, #8a4fbf 59% 80%, #b3261e 80% 100%); }
i { display: inline-block; width: 10px; height: 10px; margin: 0 4px 0 8px; }
ul { list-style: none; padding: 0; }
li { display: flex; align-items: center; gap: 8px; margin: 4px 0; }
span { width: 40px; }
b { display: block; height: 16px; background: #1f5fbf; }
== file app.js
const pie = document.querySelector('#pie');
const bars = document.querySelector('#bars');
const swap = document.querySelector('#swap');
swap.addEventListener('click', () => {
  bars.hidden = !bars.hidden;
  pie.hidden = !bars.hidden;
  swap.textContent = bars.hidden ? 'Show as sorted bars' : 'Show as a pie';
});
== tests
test('the button shows the bars, longest first', async () => {
  await user.click(screen.getByRole('button'));
  const widths = $$('#bars b').map((b) => rect(b).width);
  expect(widths).toEqual([...widths].sort((a, b) => b - a));
  expect(widths).toHaveLength(5);
  expect(rect('#pie').height).toBe(0);
});
== why
The five values are 23, 21, 20, 19 and 17. In the pie you compare angles, and jump between colours and a key. In the bars you compare the ends of lines that start in the same place, and the order does the ranking for you.
@end

## Why length beats angle

In the lesson on how people see, some differences jumped out without searching. For showing **amounts** those differences aren't equally good.

Nielsen Norman Group sums up the research this way. People judge **length** and **position** along a shared scale accurately. They can tell that one **angle** or **area** differs from another, and are poor at saying by how much. **Colour** hue has no natural order: nobody knows whether purple is more than green.

So charts that use length and position do most of the work: bars, lines and dots. Pies, doughnuts, dial gauges and bubbles make the reader estimate angles or areas, and 3D effects distort the shapes you're trying to compare.

## Start with the question

"Show the sales data" can't be designed. "Which loaf should I bake more of?" can.

@rule Pick the form from the question
| The reader asks | Show |
|---|---|
| What is it now? (one number) | the number, large, with its unit, date and something to compare with |
| Which is bigger? (compare) | bars, sorted by value, starting at zero |
| How is it changing? (trend) | a line, with time running left to right |
| Do these two things move together? (relationship) | a scatter plot: one dot per item |
| What exactly is row 17? (look up) | a table |
@end

@sort Which form answers each question?
== buckets
One number
Bars
Line
Table
== items
2 Which of our eight branches took the most this month? | A comparison across separate things.
3 Are deliveries getting slower over the year? | The shape over time is the answer.
4 What did customer 4417 order, and was it paid? | Exact values for one row.
1 How much is in the till right now? | A single figure. A chart of one value adds nothing.
3 When in the day does the website get busy? | The hours are in order, and the rise and fall matter.
4 I need the sizes, prices and stock codes to copy into an order | They'll read and copy exact text.
2 Do people pay more by card, cash or phone? | Three amounts to compare.
== why
Ask the person what they'll do after looking. That usually tells you which question they mean.
@end

## Zero, and honest scales

A bar says its value with its **length**. Cut the bottom off and the lengths stop matching the values.

@predict js Bars on an axis that starts at 98
// Sales went from 100 to 102.
function barHeight(value, axisStart) {
  return value - axisStart;
}
console.log(barHeight(102, 0) / barHeight(100, 0));
console.log(barHeight(102, 98) / barHeight(100, 98));
== options
1.02\n2
1.02\n1.02
2\n2
1.02\n1.04
== output
1.02
2
== why
With the axis at zero, the second bar is 2% taller, which is the truth. With the axis at 98, it's twice as tall. The labels may be correct, but people compare the bars before they read the axis.
== step 5
| out: 1.02
The bars are 102 and 100 units tall. One is 1.02 times the other.
== step 6
| out: 2
Now 98 units are hidden under the axis. The bars are 4 and 2 units tall.
@end

A **line** chart is read by slope and position, so it needn't start at zero. A temperature line starting at 0 would flatten the changes you care about. Label the axis clearly, and pick a range you could defend to someone who disagrees with your point.

Once the form is right, remove the work:

- Write each name and value **beside its mark**, so no key is needed.
- Sort bars by value, unless the categories have their own order, such as weekdays.
- Draw everything grey except the thing you're talking about.
- Avoid two vertical axes on one chart. Whoever picks the two scales decides where the lines cross, and readers treat a crossing as meaning something.

@inspect A chart that misleads
A manager made this for a meeting, to show that the new shop is doing far better. Click what gives a false picture or slows the reader.
== html
<main>
  <h3 class="t">Performance</h3>
  <div class="plot">
    <span class="axis">£9,800</span>
    <div class="bar a"></div><div class="bar b"></div>
  </div>
  <p class="names"><span>High Street</span><span>Station</span></p>
  <p class="key">■ Series 1 ■ Series 2</p>
</main>
== css
:host { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 16px; max-width: 18rem; }
h3 { margin: 0 0 8px; }
.plot { position: relative; display: flex; align-items: flex-end; gap: 30px; height: 130px; padding-left: 60px; border-bottom: 1px solid #556070; }
.axis { position: absolute; left: 0; bottom: -2px; color: #9aa4b0; font-size: 11px; }
.bar { width: 60px; }
.a { height: 30px; background: #9aa4b0; }
.b { height: 120px; background: #b3261e; }
.names { display: flex; gap: 30px; padding-left: 60px; margin: 4px 0; }
.names span { width: 60px; font-size: 12px; }
.key { color: #556070; font-size: 12px; }
== issues
.axis :: The axis starts at £9,800 | £9,900 against £10,200 is 3% more, drawn as four times as tall. Start bars at zero.
.t :: A title that says nothing | Say what's measured and when: "Takings, week to 14 March".
.key :: A key that explains nothing | "Series 1" is the software's name for it, and the bars are already named. Remove it.
.plot :: No values on the bars | The reader can't find either amount. Write the number above each bar.
== why
Each choice can be a tool's default, so a misleading chart needs no bad intention. Check what a stranger would conclude in three seconds, then check the numbers agree.
@end

A number alone says little. "£4,210" is good or bad only beside something, so give it a **unit**, a **date** and a **comparison**: "£4,210 this week, 8% up on the same week last year". Averages hide spread too. "Delivery takes 2 days on average" can be true while one order in ten takes a week.

@code js Widths and words for a chart
`barWidths` turns values into pixel widths, where the largest gets `full` and zero gets 0. `money` formats pounds, and `change` gives the change from `before` to `now` as a signed percentage. Use `Intl.NumberFormat`, which knows where the commas and signs go: the options are `style: 'currency'`, `currency: 'GBP'`, `style: 'percent'` and `signDisplay: 'exceptZero'`.
== starter
function barWidths(values, full) {
  return values;
}

function money(pounds) {
  return "£" + pounds;
}

function change(now, before) {
  return (now - before) / before + "%";
}
== solution
function barWidths(values, full) {
  const max = Math.max(...values);
  return values.map((v) => (max === 0 ? 0 : (v / max) * full));
}

function money(pounds) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pounds);
}

function change(now, before) {
  return new Intl.NumberFormat("en-GB", { style: "percent", signDisplay: "exceptZero" }).format((now - before) / before);
}
== tests
check("widths are measured from zero", barWidths([50, 100, 25], 200), [100, 200, 50]);
check("close values give close widths", barWidths([98, 100], 100), [98, 100]);
check("a week with no sales", barWidths([0, 0], 200), [0, 0]);
check("money", money(4210.5), "£4,210.50");
check("a rise", change(108, 100), "+8%");
check("a fall", change(90, 120), "-25%");
check("no change has no sign", change(5, 5), "0%");
== wrong
function barWidths(values, full) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  return values.map((v) => (max === min ? 0 : ((v - min) / (max - min)) * full));
}
function money(pounds) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pounds);
}
function change(now, before) {
  return new Intl.NumberFormat("en-GB", { style: "percent", signDisplay: "exceptZero" }).format((now - before) / before);
}
== hint
A width is the value divided by the largest value, times `full`. What happens when the largest is 0?
== hint
`new Intl.NumberFormat("en-GB", { ... }).format(number)`. For a percentage, pass the fraction, so 0.08 becomes 8%.
== why
Stretching from the smallest value to the largest is the cut-off axis again, written as code. The smallest bar vanishes even when it's 98% of the biggest.
@end

@web html Draw the bar chart
The café owner asks: "Is tea still behind?" In `app.js`, draw one horizontal bar per drink into the SVG: biggest first, widths proportional from zero (the longest about 180 wide), each with its name and number, everything one grey except **Tea**. Give the SVG an `aria-label` that states the answer in a sentence with a number in it.
== file app.js
const sales = [
  { name: 'Juice', cups: 40 },
  { name: 'Coffee', cups: 120 },
  { name: 'Cocoa', cups: 30 },
  { name: 'Tea', cups: 90 },
];
const svg = document.querySelector('svg');

// Make SVG elements with this: add('rect', { x: 60, y: 0, width: 100, height: 20 })
function add(tag, attributes, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  svg.append(element);
  return element;
}
== lock index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Cups sold, Monday</h1>
  <svg viewBox="0 0 280 140" width="280" height="140" role="img"></svg>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; padding: 12px; }
h1 { font-size: 18px; }
rect { fill: #8a93a0; }
rect.focus { fill: #1f5fbf; }
text { fill: #1f2933; }
== solve app.js
const sales = [
  { name: 'Juice', cups: 40 },
  { name: 'Coffee', cups: 120 },
  { name: 'Cocoa', cups: 30 },
  { name: 'Tea', cups: 90 },
];
const svg = document.querySelector('svg');

function add(tag, attributes, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  svg.append(element);
  return element;
}

const sorted = [...sales].sort((a, b) => b.cups - a.cups);
const max = sorted[0].cups;
sorted.forEach((drink, i) => {
  const y = i * 32 + 6;
  const width = (drink.cups / max) * 180;
  add('text', { x: 0, y: y + 15 }, drink.name);
  add('rect', { x: 60, y, width, height: 20, class: drink.name === 'Tea' ? 'focus' : '' });
  add('text', { x: 66 + width, y: y + 15 }, drink.cups);
});
svg.setAttribute('aria-label', 'Tea sold 90 cups, 30 fewer than coffee.');
== wrong app.js | keeping the order the data arrived in
const sales = [
  { name: 'Juice', cups: 40 },
  { name: 'Coffee', cups: 120 },
  { name: 'Cocoa', cups: 30 },
  { name: 'Tea', cups: 90 },
];
const svg = document.querySelector('svg');
function add(tag, attributes, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  svg.append(element);
  return element;
}
sales.forEach((drink, i) => {
  const y = i * 32 + 6;
  const width = (drink.cups / 120) * 180;
  add('text', { x: 0, y: y + 15 }, drink.name);
  add('rect', { x: 60, y, width, height: 20, class: drink.name === 'Tea' ? 'focus' : '' });
  add('text', { x: 66 + width, y: y + 15 }, drink.cups);
});
svg.setAttribute('aria-label', 'Tea sold 90 cups, 30 fewer than coffee.');
== wrong app.js | measuring widths from the smallest value, not from zero
const sales = [
  { name: 'Juice', cups: 40 },
  { name: 'Coffee', cups: 120 },
  { name: 'Cocoa', cups: 30 },
  { name: 'Tea', cups: 90 },
];
const svg = document.querySelector('svg');
function add(tag, attributes, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  svg.append(element);
  return element;
}
[...sales].sort((a, b) => b.cups - a.cups).forEach((drink, i) => {
  const y = i * 32 + 6;
  const width = ((drink.cups - 20) / 100) * 180;
  add('text', { x: 0, y: y + 15 }, drink.name);
  add('rect', { x: 60, y, width, height: 20, class: drink.name === 'Tea' ? 'focus' : '' });
  add('text', { x: 66 + width, y: y + 15 }, drink.cups);
});
svg.setAttribute('aria-label', 'Tea sold 90 cups, 30 fewer than coffee.');
== tests
const cups = { Coffee: 120, Tea: 90, Juice: 40, Cocoa: 30 };
const middle = (el) => rect(el).top + rect(el).height / 2;
const barFor = (name) => {
  const label = $$('svg text').find((t) => t.textContent.includes(name));
  expect(label, `${name} has no label`).toBeTruthy();
  return $$('svg rect').sort((a, b) => Math.abs(middle(a) - middle(label)) - Math.abs(middle(b) - middle(label)))[0];
};
test('four bars, biggest at the top', () => {
  expect($$('svg rect')).toHaveLength(4);
  const tops = Object.keys(cups).map((n) => rect(barFor(n)).top);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});
test('widths are proportional to cups, from zero', () => {
  const perCup = Object.entries(cups).map(([n, c]) => rect(barFor(n)).width / c);
  expect(perCup[0]).toBeGreaterThan(0.5);
  for (const p of perCup) expect(p).toBeCloseTo(perCup[0], 1);
});
test('each bar shows its number', () => {
  const said = $('svg').textContent;
  for (const c of Object.values(cups)) expect(said).toContain(String(c));
});
test('only Tea stands out', () => {
  const fill = (n) => css(barFor(n), 'fill');
  expect(fill('Coffee')).toBe(fill('Juice'));
  expect(fill('Coffee')).toBe(fill('Cocoa'));
  expect(fill('Tea')).not.toBe(fill('Coffee'));
});
test('the chart has a text summary', () => {
  expect($('svg').getAttribute('aria-label') ?? '').toMatch(/tea.*\d|\d.*tea/i);
});
== hint
Sort a copy first: `[...sales].sort((a, b) => b.cups - a.cups)`. Then give row `i` a `y` of `i * 32`.
== hint
The width is `drink.cups / 120 * 180`. Put the name at `x: 0`, the bar at `x: 60` and the number just after the bar.
== why
Someone who can't see the chart gets the answer from the label. When they need every value, give a table next to the chart as well.
@end

## Tables are for doing things

NN/g names four things people do with a table: **find** a row, **compare** rows, **view or edit** one row, and **act** on several. Design for those.

@rule A table that can be used
1. First column: a name a person recognises, not a database id.
2. Real markup: `<th scope="col">` for column headings, `<th scope="row">` for the row's name. A screen reader can then say which row and column a cell is in.
3. Numbers aligned right, with `font-variant-numeric: tabular-nums` so every digit is the same width and the places line up.
4. Long table: keep the header in view (`position: sticky`).
5. A sortable heading holds a `<button>`, and its `th` has `aria-sort="ascending"` or `"descending"`. Only the sorted column has it.
6. If a filter hides rows, show that it's on. To act on many rows, give checkboxes and one action for all of them.
@end

@web html Make the stock table sortable
This table is all `td`. Give it real headings, line the numbers up on the right, and make **In stock** and **Sold** sort: smallest first on the first press, largest first on the next, with `aria-sort` on the sorted heading only.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <table>
    <thead><tr><td>Item</td><td>In stock</td><td>Sold</td></tr></thead>
    <tbody>
      <tr><td>Candles</td><td>30</td><td>12</td></tr>
      <tr><td>Mugs</td><td>4</td><td>105</td></tr>
      <tr><td>Notebooks</td><td>120</td><td>8</td></tr>
      <tr><td>Tea towels</td><td>9</td><td>41</td></tr>
    </tbody>
  </table>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; margin: 0; }
table { border-collapse: collapse; }
th, td { padding: 8px 12px; border-bottom: 1px solid #ccd4dd; text-align: left; }
thead button { font: inherit; font-weight: 700; border: 0; background: none; color: inherit; padding: 8px 0; cursor: pointer; }
== file app.js
const table = document.querySelector('table');
== solve index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <table>
    <thead><tr><th scope="col">Item</th><th scope="col"><button>In stock</button></th><th scope="col"><button>Sold</button></th></tr></thead>
    <tbody>
      <tr><th scope="row">Candles</th><td>30</td><td>12</td></tr>
      <tr><th scope="row">Mugs</th><td>4</td><td>105</td></tr>
      <tr><th scope="row">Notebooks</th><td>120</td><td>8</td></tr>
      <tr><th scope="row">Tea towels</th><td>9</td><td>41</td></tr>
    </tbody>
  </table>
  <script src="app.js"></script>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; margin: 0; }
table { border-collapse: collapse; }
th, td { padding: 8px 12px; border-bottom: 1px solid #ccd4dd; text-align: left; }
thead button { font: inherit; font-weight: 700; border: 0; background: none; color: inherit; padding: 8px 0; cursor: pointer; }
td, thead th:not(:first-child) { text-align: right; font-variant-numeric: tabular-nums; }
== solve app.js
const table = document.querySelector('table');
const heads = [...table.tHead.rows[0].cells];
const body = table.tBodies[0];

heads.forEach((th, column) => {
  const button = th.querySelector('button');
  if (!button) return;
  button.addEventListener('click', () => {
    const up = th.getAttribute('aria-sort') !== 'ascending';
    const rows = [...body.rows].sort((a, b) => {
      const difference = Number(a.cells[column].textContent) - Number(b.cells[column].textContent);
      return up ? difference : -difference;
    });
    body.append(...rows);
    for (const other of heads) other.removeAttribute('aria-sort');
    th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
  });
});
== wrong app.js | sorting the numbers as text, so 120 comes before 30
const table = document.querySelector('table');
const heads = [...table.tHead.rows[0].cells];
const body = table.tBodies[0];
heads.forEach((th, column) => {
  const button = th.querySelector('button');
  if (!button) return;
  button.addEventListener('click', () => {
    const up = th.getAttribute('aria-sort') !== 'ascending';
    const rows = [...body.rows].sort((a, b) => a.cells[column].textContent.localeCompare(b.cells[column].textContent));
    if (!up) rows.reverse();
    body.append(...rows);
    for (const other of heads) other.removeAttribute('aria-sort');
    th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
  });
});
== wrong app.js | leaving the old arrow on the other column
const table = document.querySelector('table');
const heads = [...table.tHead.rows[0].cells];
const body = table.tBodies[0];
heads.forEach((th, column) => {
  const button = th.querySelector('button');
  if (!button) return;
  button.addEventListener('click', () => {
    const up = th.getAttribute('aria-sort') !== 'ascending';
    const rows = [...body.rows].sort((a, b) => Number(a.cells[column].textContent) - Number(b.cells[column].textContent));
    if (!up) rows.reverse();
    body.append(...rows);
    th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
  });
});
== tests
const first = () => $$('tbody tr').map((tr) => tr.cells[0].textContent.trim());
const head = (name) => screen.getByRole('button', { name: new RegExp(name, 'i') });
test('columns and rows have real headings', () => {
  expect($$('thead th[scope=col]')).toHaveLength(3);
  expect($$('tbody th[scope=row]')).toHaveLength(4);
});
test('numbers line up on the right', () => {
  for (const td of $$('tbody td')) expect(css(td, 'textAlign')).toMatch(/right|end/);
});
test('In stock sorts by number, both ways', async () => {
  await user.click(head('stock'));
  expect(first()).toEqual(['Mugs', 'Tea towels', 'Candles', 'Notebooks']);
  expect(head('stock').closest('th')).toHaveAttribute('aria-sort', 'ascending');
  await user.click(head('stock'));
  expect(first()).toEqual(['Notebooks', 'Candles', 'Tea towels', 'Mugs']);
  expect(head('stock').closest('th')).toHaveAttribute('aria-sort', 'descending');
});
test('only the sorted column is marked', async () => {
  await user.click(head('stock'));
  await user.click(head('sold'));
  expect(first()).toEqual(['Notebooks', 'Candles', 'Tea towels', 'Mugs']);
  expect($$('[aria-sort]')).toHaveLength(1);
  expect($('[aria-sort]').textContent).toMatch(/sold/i);
});
== hint
Start in the HTML: `th scope="col"` across the top, `th scope="row"` for each item name, and a `button` inside the two sortable headings.
== hint
To sort, copy the rows into an array (`[...tbody.rows]`), sort with `Number(a.cells[i].textContent) - Number(b.cells[i].textContent)`, then `tbody.append(...rows)` moves them into the new order.
== hint
Before setting `aria-sort`, remove it from every heading.
== why
The button brings keyboard use for free, and `aria-sort` tells a screen reader what a little arrow tells the eye.
@end

A **dashboard** is a screen someone glances at to decide whether to act. Every extra tile makes the important one harder to find, so each one has to answer a question its reader has.

The last task uses this whole unit: states, finding the way, feedback, phones and data.

@open A gift shop owner checks one screen on her phone at closing time to decide what to reorder tonight. The system records sales, stock, takings, visitor counts, staff hours, returns and social media followers. Design the screen: what's on it from top to bottom, in what form, what you left out and why, and what it shows when something goes wrong.
== model
"Top: 'Takings today £642, up 12% on last Wednesday', as one large number. Next, the question she came with: 'Reorder tonight', a short table of items that will run out within a week (name, in stock, sold this week), lowest first, each with a 44px 'Add to order' button; pressing it changes to 'Added' with Undo. Then sorted bars of the five best sellers. A link to all stock. Left out: followers, visitors and staff hours, which don't change tonight's order, and returns unless one is faulty stock. States: loading shows the layout in grey; no sales yet says so; nothing running low says 'Nothing to reorder'; offline shows the last figures with the time they're from."
== rubric
- Puts the reorder decision at or near the top
- Chooses a form for each item because of the question it answers
- Names things left out, with the reason
- Gives numbers a unit, a time and a comparison
- Covers empty, offline or out-of-date data, and feedback after an action
- Works with a thumb on a narrow screen
@end

@ask
? Are pie charts ever right?
For "is this about half?" with two or three slices, a pie is readable. For ranking, or for slices of similar size, use bars.
? Which chart library should I use?
Decide the chart first, on paper. Most libraries draw bars and lines well, and their defaults often need changing: colours, keys and where the axis starts.
? My client wants everything on one screen.
Ask what they'd do differently after seeing each figure. Figures with no answer can go to a second page, where they can still be found.
@end

@card Which visual cues show amounts best? :: Length and position on a shared scale. Angle, area and colour are judged poorly.
@card Which charts must start at zero? :: Bar charts, because the length is the value. A line chart needn't.
@card What does a single number on a dashboard need? :: A unit, a date and something to compare it with.
@card How does a screen reader learn a table's sort order? :: From <code>aria-sort</code> on the sorted column's <code>th</code>.
