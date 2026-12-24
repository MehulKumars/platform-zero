---
kind: challenge
title: Orders table
pitch: Sort, filter and page through orders, with the sort order said out loud and not only shown with an arrow.
line: react
kit: react
level: 2
hours: 1
skills: derived state, tables, accessibility
needs: react/lists, react/state
stretch: Keep the sort, filter and page in the address; Explain what changes when there are 50,000 orders and the server has to do the sorting
---
Kofi runs the office at a flower wholesaler. "I need yesterday's orders where I can find a shop by name and see the biggest ones first. My colleague uses a screen reader, so she has to know how the list is sorted too."

@start
== file src/App.jsx
import { orders } from './orders.js';

export default function App() {
  return (
    <main>
      <h1>Yesterday</h1>
      <table>
        <caption>Orders</caption>
        <thead>
          <tr>
            <th scope="col">Shop</th>
            <th scope="col">Town</th>
            <th scope="col" className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.shop}</td>
              <td>{o.town}</td>
              <td className="num">£{o.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 36rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
label { display: block; font-weight: 600; }
input { box-sizing: border-box; width: 100%; max-width: 20rem; padding: 0.55rem 0.7rem; margin-bottom: 1rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; font: inherit; }
table { width: 100%; border-collapse: collapse; }
caption { text-align: left; font-weight: 600; padding-bottom: 0.5rem; }
th, td { padding: 0.55rem 0.5rem; border-bottom: 1px solid #d9d5ce; text-align: left; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
th button { font: inherit; font-weight: 600; background: none; border: 0; padding: 0.25rem 0; color: inherit; cursor: pointer; }
th[aria-sort="ascending"] button::after { content: " ↑"; }
th[aria-sort="descending"] button::after { content: " ↓"; }
.pager { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 1rem; }
.pager button { padding: 0.45rem 0.9rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
.pager button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, input:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 1px; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
== lock src/orders.js
export const orders = [
  { id: 1, shop: 'Bramble & Co', town: 'Leeds', total: 240 },
  { id: 2, shop: 'Petal Post', town: 'York', total: 85 },
  { id: 3, shop: 'The Green Room', town: 'Hull', total: 1310 },
  { id: 4, shop: 'Marigold', town: 'Leeds', total: 9 },
  { id: 5, shop: 'Fern Alley', town: 'Selby', total: 462 },
  { id: 6, shop: 'Corner Blooms', town: 'York', total: 700 },
  { id: 7, shop: 'Wild Thyme', town: 'Ripon', total: 128 },
  { id: 8, shop: 'Ivy Lane', town: 'Hull', total: 56 },
  { id: 9, shop: 'Daisy Days', town: 'Leeds', total: 980 },
  { id: 10, shop: 'Stem & Stone', town: 'York', total: 315 },
  { id: 11, shop: 'Foxglove', town: 'Selby', total: 74 },
  { id: 12, shop: 'Hazel Hut', town: 'Ripon', total: 2050 },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Sort, filter and page
- **Shop**, **Town** and **Total** each get a button in their header. The first press sorts ascending, the next one reverses. Totals sort as numbers.
- The sorted column's `th` has `aria-sort` set to `ascending` or `descending`. Other headers don't have it.
- An element with `role="status"` says **Sorted by Total, ascending** (or the column and `descending`) once something is sorted.
- A box labelled **Filter by shop or town** narrows the rows, ignoring capitals. If nothing matches, show **No orders match**.
- Five rows a page, with buttons **Previous** and **Next**, disabled at the ends, and the text **Page 1 of 3**. With no matches it reads **Page 1 of 1**.
- Changing the filter or the sort goes back to page 1.
== tests
const header = (name) => screen.getByRole('columnheader', { name: new RegExp(`^${name}`) });
const sortBy = (name) => user.click(within(header(name)).getByRole('button'));
const rows = () => within(screen.getByRole('table', { name: 'Orders' })).getAllByRole('row').slice(1)
  .map((r) => [...r.querySelectorAll('th, td')].map((c) => c.textContent.trim()))
  .filter((c) => c.length === 3);
const shops = () => rows().map((r) => r[0]);
const filter = () => screen.getByLabelText('Filter by shop or town');
const said = () => screen.getAllByRole('status').map((s) => s.textContent).join(' ').replace(/\s+/g, ' ');
const button = (name) => screen.getByRole('button', { name });
const page = (a, b) => expect(document.body.textContent.replace(/\s+/g, ' ')).toContain(`Page ${a} of ${b}`);
test('five orders a page, starting on page 1 of 3', () => {
  expect(rows()).toHaveLength(5);
  page(1, 3);
  expect(button('Previous')).toBeDisabled();
  expect(button('Next')).toBeEnabled();
});
test('Next and Previous move through the pages', async () => {
  await user.click(button('Next'));
  expect(shops()[0]).toBe('Corner Blooms');
  await user.click(button('Next'));
  expect(shops()).toEqual(['Foxglove', 'Hazel Hut']);
  expect(button('Next')).toBeDisabled();
  page(3, 3);
  await user.click(button('Previous'));
  page(2, 3);
});
test('totals sort as numbers, both ways', async () => {
  await sortBy('Total');
  expect(shops()).toEqual(['Marigold', 'Ivy Lane', 'Foxglove', 'Petal Post', 'Wild Thyme']);
  await sortBy('Total');
  expect(shops()).toEqual(['Hazel Hut', 'The Green Room', 'Daisy Days', 'Corner Blooms', 'Fern Alley']);
});
test('shops sort by name', async () => {
  await sortBy('Shop');
  expect(shops()).toEqual(['Bramble & Co', 'Corner Blooms', 'Daisy Days', 'Fern Alley', 'Foxglove']);
});
test('the sort order is announced', async () => {
  await sortBy('Total');
  expect(header('Total')).toHaveAttribute('aria-sort', 'ascending');
  expect(said()).toMatch(/sorted by total, ascending/i);
  await sortBy('Total');
  expect(header('Total')).toHaveAttribute('aria-sort', 'descending');
  expect(said()).toMatch(/sorted by total, descending/i);
  await sortBy('Town');
  expect(header('Town')).toHaveAttribute('aria-sort', 'ascending');
  expect(header('Total')).not.toHaveAttribute('aria-sort');
});
test('the filter looks at shop and town, over every page', async () => {
  await user.type(filter(), 'hAz');
  expect(shops()).toEqual(['Hazel Hut']);
  await user.clear(filter());
  await user.type(filter(), 'york');
  expect(shops()).toEqual(['Petal Post', 'Corner Blooms', 'Stem & Stone']);
  page(1, 1);
});
test('filtering or sorting goes back to page 1', async () => {
  await user.click(button('Next'));
  await user.click(button('Next'));
  await user.type(filter(), 'leeds');
  page(1, 1);
  expect(shops()).toEqual(['Bramble & Co', 'Marigold', 'Daisy Days']);
  await user.clear(filter());
  await user.click(button('Next'));
  await sortBy('Total');
  page(1, 3);
});
test('nothing found says so', async () => {
  await user.type(filter(), 'paris');
  expect(screen.getByText(/No orders match/)).toBeVisible();
  expect(rows()).toEqual([]);
  page(1, 1);
  expect(button('Next')).toBeDisabled();
});
== hint
Keep only what the person chose: the filter words, the sort column and direction, and the page number. The rows on screen can be worked out from those every time.
== hint
The order is filter, then sort, then slice. Copy before sorting: `[...matches].sort(...)`.
== hint
`a.total - b.total` compares numbers, `a.shop.localeCompare(b.shop)` compares words. Call `setPage(1)` in the same handlers that change the filter or the sort.
== solve src/App.jsx
import { useState } from 'react';
import { orders } from './orders.js';

const columns = [
  { key: 'shop', label: 'Shop' },
  { key: 'town', label: 'Town' },
  { key: 'total', label: 'Total', num: true },
];
const SIZE = 5;

export default function App() {
  const [words, setWords] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  const needle = words.trim().toLowerCase();
  const matches = orders.filter((o) => `${o.shop}\n${o.town}`.toLowerCase().includes(needle));
  if (sort) {
    const { key, up } = sort;
    matches.sort((a, b) => (key === 'total' ? a.total - b.total : a[key].localeCompare(b[key])) * (up ? 1 : -1));
  }
  const pages = Math.max(1, Math.ceil(matches.length / SIZE));
  const rows = matches.slice((page - 1) * SIZE, page * SIZE);
  const direction = sort?.up ? 'ascending' : 'descending';

  function sortBy(key) {
    setSort({ key, up: sort?.key === key ? !sort.up : true });
    setPage(1);
  }

  return (
    <main>
      <h1>Yesterday</h1>
      <label htmlFor="filter">Filter by shop or town</label>
      <input id="filter" value={words} onChange={(e) => { setWords(e.target.value); setPage(1); }} />
      <p className="visually-hidden" role="status">
        {sort ? `Sorted by ${columns.find((c) => c.key === sort.key).label}, ${direction}` : ''}
      </p>
      <table>
        <caption>Orders</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.num ? 'num' : undefined} aria-sort={sort?.key === c.key ? direction : undefined}>
                <button type="button" onClick={() => sortBy(c.key)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td>{o.shop}</td>
              <td>{o.town}</td>
              <td className="num">£{o.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {matches.length === 0 && <p>No orders match "{words}".</p>}
      <div className="pager">
        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </main>
  );
}
== wrong src/App.jsx | sorting and filtering only the five rows on screen, not all the orders
import { useState } from 'react';
import { orders } from './orders.js';

export default function App() {
  const [words, setWords] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const needle = words.trim().toLowerCase();
  const rows = orders.slice((page - 1) * 5, page * 5).filter((o) => `${o.shop} ${o.town}`.toLowerCase().includes(needle));
  if (sort) rows.sort((a, b) => (sort.key === 'total' ? a.total - b.total : a[sort.key].localeCompare(b[sort.key])) * (sort.up ? 1 : -1));
  const dir = sort?.up ? 'ascending' : 'descending';
  return (
    <main>
      <label htmlFor="f">Filter by shop or town</label>
      <input id="f" value={words} onChange={(e) => { setWords(e.target.value); setPage(1); }} />
      <p role="status">{sort ? `Sorted by ${sort.key}, ${dir}` : ''}</p>
      <table>
        <caption>Orders</caption>
        <thead><tr>{['Shop', 'Town', 'Total'].map((l) => <th key={l} aria-sort={sort?.key === l.toLowerCase() ? dir : undefined}><button onClick={() => { const key = l.toLowerCase(); setSort({ key, up: sort?.key === key ? !sort.up : true }); setPage(1); }}>{l}</button></th>)}</tr></thead>
        <tbody>{rows.map((o) => <tr key={o.id}><td>{o.shop}</td><td>{o.town}</td><td>£{o.total}</td></tr>)}</tbody>
      </table>
      {rows.length === 0 && <p>No orders match</p>}
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of 3</span>
      <button disabled={page === 3} onClick={() => setPage(page + 1)}>Next</button>
    </main>
  );
}
== wrong src/App.jsx | comparing every column as text, so £1310 sorts before £56
import { useState } from 'react';
import { orders } from './orders.js';

export default function App() {
  const [words, setWords] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const needle = words.trim().toLowerCase();
  const all = orders.filter((o) => `${o.shop} ${o.town}`.toLowerCase().includes(needle));
  if (sort) all.sort((a, b) => String(a[sort.key]).localeCompare(String(b[sort.key])) * (sort.up ? 1 : -1));
  const pages = Math.max(1, Math.ceil(all.length / 5));
  const dir = sort?.up ? 'ascending' : 'descending';
  return (
    <main>
      <label htmlFor="f">Filter by shop or town</label>
      <input id="f" value={words} onChange={(e) => { setWords(e.target.value); setPage(1); }} />
      <p role="status">{sort ? `Sorted by ${sort.key}, ${dir}` : ''}</p>
      <table>
        <caption>Orders</caption>
        <thead><tr>{['Shop', 'Town', 'Total'].map((l) => <th key={l} aria-sort={sort?.key === l.toLowerCase() ? dir : undefined}><button onClick={() => { const key = l.toLowerCase(); setSort({ key, up: sort?.key === key ? !sort.up : true }); setPage(1); }}>{l}</button></th>)}</tr></thead>
        <tbody>{all.slice((page - 1) * 5, page * 5).map((o) => <tr key={o.id}><td>{o.shop}</td><td>{o.town}</td><td>£{o.total}</td></tr>)}</tbody>
      </table>
      {all.length === 0 && <p>No orders match</p>}
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
    </main>
  );
}
== why
This is a test of what you keep in state. Candidates who store a second, sorted copy of the orders spend the rest of the interview keeping it up to date. Filter words, sort and page are enough, and everything else is worked out while rendering. The order of the steps matters: filter, sort, then cut the page. On the accessibility side, `aria-sort` describes the column when someone reads the table, and the status line tells them something changed when they press the button.
@end
