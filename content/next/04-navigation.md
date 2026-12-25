---
title: The address is state
goal: Build search, filters and pages that live in the URL and survive reload, sharing and Back.
min: 30
needs: next/routes, next/two-worlds
---
You filter a shop down to the three things you might buy, send the link to a friend, and they see the whole shop. The filter lived in a `useState`, inside your tab, and nothing about it was in the link.

The part of an address after `?` is the **query string**, and each `name=value` pair in it is a **search param**. `/books?q=sea&page=3` carries two. Anything you put there can be bookmarked, shared and reloaded, and the server can read it to draw the right page from the start.

@predict js URLSearchParams is the browser's reader for query strings. What prints?
const p = new URLSearchParams('?tag=tea&tag=oat&page=2');
console.log(p.get('tag'));
console.log(p.getAll('tag').join(' + '));
console.log(p.get('sort'));
console.log(p.get('page') + 1);
== options
tea\ntea + oat\nnull\n21
oat\ntea + oat\nnull\n3
tea\ntea + oat\nundefined\n3
oat\ntea + oat\nnull\n21
== output
tea
tea + oat
null
21
== why
A name can appear twice. `get` returns the first one, `getAll` returns every one. A missing name gives `null`. And every value is text, so `'2' + 1` joins into `'21'`.
@end

## Reading it on the server

A page receives the query as a prop, `searchParams`. It looks a little different from the reader above.

@rule What searchParams holds
1. Only a **page** gets it. A layout doesn't, because a layout isn't run again when you navigate and would keep showing an old query.
2. It's a **promise**, so `await` it.
3. The result is a plain object. Each value is a **string**, or an **array of strings** if the name is repeated, or **missing**.
4. Nothing is checked for you. Anyone can type `?page=-2` or `?page=banana`.
@end

So every value needs a default and limits before you use it.

@code js Turn whatever arrives into a page number
`value` is what `searchParams` gave you for `page`, and `last` is the number of the last page. Return a whole number from 1 to `last`. If the name is repeated, use the first. Anything that isn't a whole number of at least 1 gives page 1, and a number past the end gives `last`.
== starter
function parsePage(value, last) {
  return value;
}
== solution
function parsePage(value, last) {
  const text = Array.isArray(value) ? value[0] : value;
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, last);
}
== tests
check("a normal page", parsePage("3", 8), 3);
check("missing", parsePage(undefined, 8), 1);
check("negative", parsePage("-2", 8), 1);
check("not a number", parsePage("banana", 8), 1);
check("half a page", parsePage("2.5", 8), 1);
check("repeated", parsePage(["4", "9"], 8), 4);
check("past the end", parsePage("99", 8), 8);
== wrong
function parsePage(value, last) {
  return Math.min(Number(value) || 1, last);
}
== hint
First get one string: `Array.isArray(value) ? value[0] : value`.
== hint
`Number.isInteger(n)` is false for `NaN` and for `2.5`. Check `n < 1` too, then cap with `Math.min`.
== why
`Number(value) || 1` catches `banana` and the missing case, and lets `-2` and `2.5` straight through. Do this once, at the top of the page, and the rest of the code can trust the number.
@end

## One click, from address to results

Here's the page for `/books`. `findBooks` stands for your database query.

@walk jsx Clicking a link to /books?q=sea&page=3
== code
export default async function Page({ searchParams }) {
  const { q = '', page = '1' } = await searchParams;
  const number = Math.max(1, Math.trunc(Number(page)) || 1);
  const books = await findBooks(q, number);
  return <BookList books={books} />;
}
== step
| row Browser: click
`<Link href="/books?q=sea&page=3">` catches the click, so the browser doesn't load a new document.
== step
| row Browser: click | address changed | asks for the payload
The new address goes into the browser's history, and Next.js asks the server for the payload of that route.
== step 1
| row Server: matched /books
The query doesn't affect which folder matches. It's handed to the page.
== step 2
| q = 'sea'
| page = '3'
| ask: What type is page here? :: a string | a number | an array
Both values are strings, taken apart from the address. The defaults apply only when a name is missing.
== step 3
| number = 3
Now it's a whole number of at least 1.
== step 4
| row Server: matched /books | ran the query
The query runs on the server, with values you've checked.
== step 5
| row Browser: click | address changed | asks for the payload | updated the list
The server sends the payload. React changes the list. The layout, and anything it remembers, stays.
== step
| row Browser: pressed Back
Back returns to the earlier address, and the page is drawn for that query. You wrote no code for it.
@end

## Changing the address

There are three ways. A `<Link>` is for something the visitor clicks. `<Form action="/books">` from `next/form` is for a search box: on submit it puts each named input into the query and navigates, without a full reload. `useRouter()` in a client component gives you `router.push(url)` and `router.replace(url)` for when your code decides.

`push` adds an entry to the history, so Back returns to the old address. `replace` overwrites the current entry. `Link` and `Form` push, unless you give them `replace`.

@sort Should this add a history entry or overwrite one?
== buckets
push
replace
== items
1 Going from page 2 to page 3 of results | People expect Back to return to page 2.
2 Updating the query as someone types a search | One entry per pause would make Back step through half-words.
1 Choosing a category from a menu of categories | It's a deliberate move that's worth going back from.
2 Removing a broken `?page=-2` by redirecting to page 1 | Going back to the broken address would only send them forward again.
== why
Ask what the visitor would expect from Back. A step they chose gets an entry. Small adjustments don't.
@end

@web next A search that can be shared
Make the plant search live in the address. Show only the plants `findPlants(q)` returns, using `q` from the query. Add a `<Form action="/plants">` with an input named `q`, labelled **Search**, and a **Search** button. Someone opening a shared link must see their words in the box.
== url /plants?q=mint
== file app/plants/page.jsx
import Form from 'next/form';
import { findPlants } from '../../lib/plants';

export default async function Page({ searchParams }) {
  return (
    <main>
      <h1>Plants</h1>
      <ul>
        {findPlants('').map((name) => <li key={name}>{name}</li>)}
      </ul>
    </main>
  );
}
== lock app/plants/loading.jsx
export default function Loading() {
  return <p>Looking...</p>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Nursery</h1>;
}
== lock lib/plants.js
const plants = ['Apple mint', 'Basil', 'Chocolate mint', 'Lavender', 'Lemon thyme', 'Thyme'];
export const findPlants = (q) => plants.filter((p) => p.toLowerCase().includes(q.toLowerCase()));
== solve app/plants/page.jsx
import Form from 'next/form';
import { findPlants } from '../../lib/plants';

export default async function Page({ searchParams }) {
  const { q = '' } = await searchParams;

  return (
    <main>
      <h1>Plants</h1>
      <Form action="/plants">
        <label>Search <input name="q" defaultValue={q} /></label>
        <button>Search</button>
      </Form>
      <ul>
        {findPlants(q).map((name) => <li key={name}>{name}</li>)}
      </ul>
    </main>
  );
}
== wrong app/plants/page.jsx | leaving the box empty on a shared link
import Form from 'next/form';
import { findPlants } from '../../lib/plants';

export default async function Page({ searchParams }) {
  const { q = '' } = await searchParams;
  return (
    <main>
      <h1>Plants</h1>
      <Form action="/plants">
        <label>Search <input name="q" /></label>
        <button>Search</button>
      </Form>
      <ul>{findPlants(q).map((name) => <li key={name}>{name}</li>)}</ul>
    </main>
  );
}
== tests
test('a shared link shows its results and its words', async () => {
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Apple mint', 'Chocolate mint']));
  expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('mint');
});
test('searching puts the words in the address', async () => {
  const box = await screen.findByRole('textbox', { name: 'Search' });
  await user.clear(box);
  await user.type(box, 'thyme');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Lemon thyme', 'Thyme']));
  expect(new URLSearchParams(location.search).get('q')).toBe('thyme');
});
== hint
`const { q = '' } = await searchParams;` then `findPlants(q)`.
== hint
`defaultValue={q}` fills the box once, and leaves typing to the browser.
== why
No state and no effect. The form writes the address, the page reads it. `value={q}` without a change handler would have frozen the box.
@end

## Keep the rest of the query

A link with `href="?page=2"` replaces the **whole** query, search words included. Build the new query from the values you want to keep. `URLSearchParams` also encodes them, so a `&` or a space inside a value can't break the address.

@web next Pages that remember the search
The recipe search shows two results a page. Its page links lose the search. Fix them so they keep `q`, show **Previous** only after page 1, and **Next** only before the last page.
== url /recipes?q=%26
== file app/recipes/page.jsx
import Link from 'next/link';
import { findRecipes } from '../../lib/recipes';

export default async function Page({ searchParams }) {
  const { q = '', page = '1' } = await searchParams;
  const all = findRecipes(q);
  const number = Math.max(1, Math.trunc(Number(page)) || 1);
  const shown = all.slice((number - 1) * 2, number * 2);

  return (
    <main>
      <h1>Recipes</h1>
      <ul>{shown.map((name) => <li key={name}>{name}</li>)}</ul>
      <Link href={`/recipes?page=${number - 1}`}>Previous</Link>{' '}
      <Link href={`/recipes?page=${number + 1}`}>Next</Link>
    </main>
  );
}
== lock app/recipes/loading.jsx
export default function Loading() {
  return <p>Looking...</p>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Kitchen</h1>;
}
== lock lib/recipes.js
const recipes = ['Bubble & squeak', 'Lentil soup', 'Mac & cheese', 'Plum cake', 'Surf & turf'];
export const findRecipes = (q) => recipes.filter((r) => r.toLowerCase().includes(q.toLowerCase()));
== solve app/recipes/page.jsx
import Link from 'next/link';
import { findRecipes } from '../../lib/recipes';

export default async function Page({ searchParams }) {
  const { q = '', page = '1' } = await searchParams;
  const all = findRecipes(q);
  const last = Math.max(1, Math.ceil(all.length / 2));
  const number = Math.min(last, Math.max(1, Math.trunc(Number(page)) || 1));
  const shown = all.slice((number - 1) * 2, number * 2);
  const to = (n) => `/recipes?${new URLSearchParams({ q, page: n })}`;

  return (
    <main>
      <h1>Recipes</h1>
      <ul>{shown.map((name) => <li key={name}>{name}</li>)}</ul>
      {number > 1 && <Link href={to(number - 1)}>Previous</Link>}{' '}
      {number < last && <Link href={to(number + 1)}>Next</Link>}
    </main>
  );
}
== wrong app/recipes/page.jsx | gluing the value into the address by hand, so the & in it starts a new param
import Link from 'next/link';
import { findRecipes } from '../../lib/recipes';

export default async function Page({ searchParams }) {
  const { q = '', page = '1' } = await searchParams;
  const all = findRecipes(q);
  const last = Math.max(1, Math.ceil(all.length / 2));
  const number = Math.min(last, Math.max(1, Math.trunc(Number(page)) || 1));
  const shown = all.slice((number - 1) * 2, number * 2);
  return (
    <main>
      <h1>Recipes</h1>
      <ul>{shown.map((name) => <li key={name}>{name}</li>)}</ul>
      {number > 1 && <Link href={`/recipes?q=${q}&page=${number - 1}`}>Previous</Link>}{' '}
      {number < last && <Link href={`/recipes?q=${q}&page=${number + 1}`}>Next</Link>}
    </main>
  );
}
== tests
test('page 1 has Next and no Previous', async () => {
  await screen.findByRole('link', { name: 'Next' });
  expect(screen.queryByRole('link', { name: 'Previous' })).toBeNull();
});
test('the search survives going to page 2 and back', async () => {
  await user.click(await screen.findByRole('link', { name: 'Next' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Surf & turf']));
  expect(new URLSearchParams(location.search).get('q')).toBe('&');
  expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
  await user.click(screen.getByRole('link', { name: 'Previous' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Bubble & squeak', 'Mac & cheese']));
});
== hint
`new URLSearchParams({ q, page: n })` turns into an encoded query string when you put it in a template string.
== hint
The last page is `Math.ceil(all.length / 2)`. Render each link only when there's somewhere to go.
== why
The search here is a single `&`, which by hand gives `?q=&&page=2`: an empty `q`. When the search words change, do the opposite of this and leave `page` out, or someone lands on page 7 of a result with one page.
@end

## Reading it in the browser

A client component reads the query with `useSearchParams()`, which gives a read-only `URLSearchParams`. Put a `<Suspense>` around such a component. A page prepared at build time has no query yet, so Next.js leaves that part for the browser and shows the fallback meanwhile. A real build fails without the boundary.

Don't copy what you read into state. The address already holds it.

@spot jsx The label shows the right sort at first, then never changes when the address does. Which line?
== code
'use client';
export default function SortLabel() {
  const params = useSearchParams();  ~~ This gives the current query on every render.
  const [sort] = useState(params.get('sort') ?? 'name'); //!!
  return <p>Sorted by {sort}</p>;  ~~ It prints what it's given.
}
== why
`useState` uses its argument on the first render only. Write `const sort = params.get('sort') ?? 'name';` and it follows the address.
@end

Typing is the one case that needs care. Changing the address on every key asks the server for each half-word. **Debouncing** means waiting until the typing pauses: start a timer on each key, and cancel the previous one.

@web next Search as you type
Make the station box update `q` in the address 300 ms after typing stops. Keep the other params, drop `page`, and don't add history entries.
== url /stations?line=north&page=2
== file app/stations/search-box.jsx
'use client';

export default function SearchBox() {
  return <input aria-label="Station" />;
}
== lock app/stations/layout.jsx
import { Suspense } from 'react';
import SearchBox from './search-box';

export default function Layout({ children }) {
  return (
    <main>
      <h1>Stations</h1>
      <Suspense fallback={<input aria-label="Station" disabled />}>
        <SearchBox />
      </Suspense>
      {children}
    </main>
  );
}
== lock app/stations/page.jsx
import { findStations } from '../../lib/stations';

export default async function Page({ searchParams }) {
  const { q = '' } = await searchParams;
  return <ul>{findStations(q).map((s) => <li key={s}>{s}</li>)}</ul>;
}
== lock app/stations/loading.jsx
export default function Loading() {
  return <p>Looking...</p>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Trains</h1>;
}
== lock lib/stations.js
const stations = ['Ashby', 'Harbour East', 'Harbour West', 'Hillfoot', 'Marsh Lane'];
export function findStations(q) {
  console.log(`search for "${q}"`);
  return stations.filter((s) => s.toLowerCase().includes(q.toLowerCase()));
}
== solve app/stations/search-box.jsx
'use client';
import { useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const timer = useRef(null);

  function change(event) {
    const text = event.target.value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (text) next.set('q', text);
      else next.delete('q');
      next.delete('page');
      router.replace(`${pathname}?${next}`);
    }, 300);
  }

  return <input aria-label="Station" defaultValue={params.get('q') ?? ''} onChange={change} />;
}
== wrong app/stations/search-box.jsx | navigating on every key
'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  function change(event) {
    const next = new URLSearchParams(params);
    next.set('q', event.target.value);
    next.delete('page');
    router.replace(`${pathname}?${next}`);
  }
  return <input aria-label="Station" defaultValue={params.get('q') ?? ''} onChange={change} />;
}
== wrong app/stations/search-box.jsx | starting from an empty query and pushing, which loses the line and fills the history
'use client';
import { useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const timer = useRef(null);
  function change(event) {
    const text = event.target.value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => router.push(`${pathname}?${new URLSearchParams({ q: text })}`), 300);
  }
  return <input aria-label="Station" onChange={change} />;
}
== tests
test('typing narrows the list once the typing stops', async () => {
  await user.type(await screen.findByRole('textbox', { name: 'Station' }), 'harb');
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Harbour East', 'Harbour West']), { timeout: 3000 });
  expect(logs().filter((l) => l.includes('search for "h')).length).toBe(1);
});
test('the line stays, the page number goes, the history does not grow', async () => {
  const before = history.length;
  await user.type(await screen.findByRole('textbox', { name: 'Station' }), 'ash');
  await waitFor(() => expect(new URLSearchParams(location.search).get('q')).toBe('ash'), { timeout: 3000 });
  const query = new URLSearchParams(location.search);
  expect(query.get('line')).toBe('north');
  expect(query.has('page')).toBe(false);
  expect(history.length).toBe(before);
});
== hint
Keep the timer's id in a `useRef`. In `onChange`, `clearTimeout` it, then start a new one.
== hint
Inside the timer: copy with `new URLSearchParams(params)`, `set` or `delete` `q`, `delete('page')`, then `router.replace`.
== why
The box is in the layout, so it stays mounted and keeps your cursor while the page below is redrawn.
@end

## Before the click

In a production build, `<Link>` **prefetches**: when a link scrolls into view, Next.js fetches some of that route ahead of the click. A **static** route, built in advance, can be fetched whole. For a **dynamic** one, drawn per request, it fetches only the part that doesn't depend on the request, such as the layouts and the `loading` fallback.

@quiz A table shows 500 rows, each with a `<Link>` to an order. Most are never clicked. What would you change?
+ Add `prefetch={false}` to those links | Right. Nothing is fetched until a click, so that click waits a little longer.
- Use `<a>` instead of `<Link>` | That stops prefetching, and also reloads the whole page on each click.
- Nothing, since prefetching costs nothing | Each one is a request to your server and data to the visitor's phone.

@end

On a slow network a click can land before the prefetch has arrived. The `useLinkStatus` hook, used in a component **inside** a `Link`, says whether that navigation is still under way. The preview doesn't have it, so try it on your own machine:

```jsx
'use client';
import { useLinkStatus } from 'next/link';

export function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span> loading</span> : null;
}
```

## Back, and a box that won't update

The last exercise puts it together. One thing will catch you. `defaultValue` is read when an input is first made. When Back changes the query, the same input stays on screen with its old text. Giving the input `key={q}` makes React build a new one when `q` changes.

@web next A shop that lives in its address
Finish the camera shop. Two cameras a page. `q` searches, `kind` is `film` or `digital` (anything else means all), and a bad `page` means page 1. The links **All**, **Film** and **Digital** keep the search and go back to page 1. Searching keeps the kind. After Back, the box must match the address.
== url /shop?page=-2
== file app/shop/page.jsx
import Link from 'next/link';
import Form from 'next/form';
import { findCameras } from '../../lib/cameras';

export default async function Page({ searchParams }) {
  const all = findCameras('', '');

  return (
    <main>
      <h1>Cameras</h1>
      <nav aria-label="Kind">
        <Link href="/shop">All</Link> <Link href="/shop?kind=film">Film</Link>{' '}
        <Link href="/shop?kind=digital">Digital</Link>
      </nav>
      <Form action="/shop">
        <input name="q" aria-label="Search" />
        <button>Search</button>
      </Form>
      <ul>{all.map((name) => <li key={name}>{name}</li>)}</ul>
      <Link href="/shop?page=2">Next</Link>
    </main>
  );
}
== lock app/shop/loading.jsx
export default function Loading() {
  return <p>Looking...</p>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Shutter</h1>;
}
== lock lib/cameras.js
const cameras = [
  ['Canon AE-1', 'film'], ['Fuji X100', 'digital'], ['Nikon FM2', 'film'], ['Olympus OM-1', 'film'],
  ['Pentax K1000', 'film'], ['Ricoh GR', 'digital'], ['Sony RX1', 'digital'],
];
// kind '' means every kind
export const findCameras = (q, kind) =>
  cameras
    .filter(([name, k]) => name.toLowerCase().includes(q.toLowerCase()) && (!kind || k === kind))
    .map(([name]) => name);
== solve app/shop/page.jsx
import Link from 'next/link';
import Form from 'next/form';
import { findCameras } from '../../lib/cameras';

const one = (value) => (Array.isArray(value) ? value[0] : value) ?? '';

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const q = one(query.q);
  const kind = ['film', 'digital'].includes(one(query.kind)) ? one(query.kind) : '';
  const all = findCameras(q, kind);
  const last = Math.max(1, Math.ceil(all.length / 2));
  const wanted = Number(one(query.page));
  const page = Number.isInteger(wanted) && wanted > 0 ? Math.min(wanted, last) : 1;

  const to = (changes) => {
    const next = new URLSearchParams();
    for (const [name, value] of Object.entries({ q, kind, ...changes })) {
      if (value) next.set(name, value);
    }
    return `/shop?${next}`;
  };

  return (
    <main>
      <h1>Cameras</h1>
      <nav aria-label="Kind">
        <Link href={to({ kind: '' })}>All</Link> <Link href={to({ kind: 'film' })}>Film</Link>{' '}
        <Link href={to({ kind: 'digital' })}>Digital</Link>
      </nav>
      <Form action="/shop">
        <input key={q} name="q" defaultValue={q} aria-label="Search" />
        {kind && <input type="hidden" name="kind" value={kind} />}
        <button>Search</button>
      </Form>
      <ul>{all.slice((page - 1) * 2, page * 2).map((name) => <li key={name}>{name}</li>)}</ul>
      {page > 1 && <Link href={to({ page: page - 1 })}>Previous</Link>}{' '}
      {page < last && <Link href={to({ page: page + 1 })}>Next</Link>}
    </main>
  );
}
== wrong app/shop/page.jsx | trusting Number(page), so -2 slices from the end of the list
import Link from 'next/link';
import Form from 'next/form';
import { findCameras } from '../../lib/cameras';

export default async function Page({ searchParams }) {
  const { q = '', kind = '', page = '1' } = await searchParams;
  const all = findCameras(q, kind);
  const n = Number(page) || 1;
  const to = (changes) => {
    const next = new URLSearchParams();
    for (const [name, value] of Object.entries({ q, kind, ...changes })) if (value) next.set(name, value);
    return `/shop?${next}`;
  };
  return (
    <main>
      <h1>Cameras</h1>
      <nav aria-label="Kind">
        <Link href={to({ kind: '' })}>All</Link> <Link href={to({ kind: 'film' })}>Film</Link> <Link href={to({ kind: 'digital' })}>Digital</Link>
      </nav>
      <Form action="/shop">
        <input key={q} name="q" defaultValue={q} aria-label="Search" />
        {kind && <input type="hidden" name="kind" value={kind} />}
        <button>Search</button>
      </Form>
      <ul>{all.slice((n - 1) * 2, n * 2).map((name) => <li key={name}>{name}</li>)}</ul>
      <Link href={to({ page: n + 1 })}>Next</Link>
    </main>
  );
}
== wrong app/shop/page.jsx | no key on the input and no hidden kind, so Back leaves old text and searching forgets the kind
import Link from 'next/link';
import Form from 'next/form';
import { findCameras } from '../../lib/cameras';

export default async function Page({ searchParams }) {
  const { q = '', kind = '', page = '1' } = await searchParams;
  const all = findCameras(q, kind);
  const n = Math.max(1, Math.trunc(Number(page)) || 1);
  const to = (changes) => {
    const next = new URLSearchParams();
    for (const [name, value] of Object.entries({ q, kind, ...changes })) if (value) next.set(name, value);
    return `/shop?${next}`;
  };
  return (
    <main>
      <h1>Cameras</h1>
      <nav aria-label="Kind">
        <Link href={to({ kind: '' })}>All</Link> <Link href={to({ kind: 'film' })}>Film</Link> <Link href={to({ kind: 'digital' })}>Digital</Link>
      </nav>
      <Form action="/shop">
        <input name="q" defaultValue={q} aria-label="Search" />
        <button>Search</button>
      </Form>
      <ul>{all.slice((n - 1) * 2, n * 2).map((name) => <li key={name}>{name}</li>)}</ul>
      <Link href={to({ page: n + 1 })}>Next</Link>
    </main>
  );
}
== tests
test('page=-2 shows the first page', async () => {
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Canon AE-1', 'Fuji X100']));
  expect(screen.queryByRole('link', { name: 'Previous' })).toBeNull();
});
test('choosing a kind filters and starts at page 1', async () => {
  await user.click(await screen.findByRole('link', { name: 'Next' }));
  await waitFor(() => expect($$('li')[0].textContent).toBe('Nikon FM2'));
  await user.click(screen.getByRole('link', { name: 'Film' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Canon AE-1', 'Nikon FM2']));
  expect(new URLSearchParams(location.search).get('kind')).toBe('film');
});
test('searching keeps the kind, and Back puts everything back', async () => {
  await user.click(await screen.findByRole('link', { name: 'Film' }));
  await waitFor(() => expect($$('li')[1].textContent).toBe('Nikon FM2'));
  await user.type(screen.getByRole('textbox', { name: 'Search' }), 'pentax');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Pentax K1000']));
  expect(new URLSearchParams(location.search).get('kind')).toBe('film');
  history.back();
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Canon AE-1', 'Nikon FM2']));
  expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('');
});
== hint
Start by reading and cleaning all three values at the top of the page. Everything below uses the clean ones.
== hint
Write one helper that builds an address from `q`, `kind` and whatever changes, skipping empty values. Leaving `page` out means page 1.
== hint
A `<Form>` only sends its inputs, so carry the kind in `<input type="hidden" name="kind">`. For Back, add `key={q}` to the search input.
== why
The page holds no state at all. Each thing the visitor can change is in the address, so reload, sharing and Back work because the page is drawn from the address every time.
@end

@why Why put state in the address
State in the address survives a reload, can be sent to someone, and reaches the server, which can draw the filtered page as the first thing you see. State in `useState` does none of that. It's still the right place for things nobody would want to share, such as whether a menu is open.
@end

@ask
? Does changing the query reset my client components?
No. The route is the same, so components that stay on screen keep their state. Only what you draw from the query changes.
? A new search shows the old results until the new ones arrive. Can I show a fallback?
Give the `<Suspense>` around the results a `key` made from the query. React then treats it as a new boundary and shows the fallback again.
@end

@card What can each value in <code>searchParams</code> be? :: A string, an array of strings if repeated, or missing.
@card When do you use <code>router.replace</code> and not <code>push</code>? :: For small adjustments Back shouldn't step through, such as search words as they're typed.
@card Why doesn't a layout get <code>searchParams</code>? :: It isn't run again on navigation, so it would show a stale query.
