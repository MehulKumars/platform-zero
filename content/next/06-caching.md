---
title: Caching
goal: Cache what many people share, refresh it when it changes, and keep personal data out.
min: 16
needs: next/server-functions
---
A tour company's front page lists 30 tours that change twice a week. Querying the database for every visitor repeats the same work thousands of times. Add `'use cache'` to an async function and Next.js keeps its result.

```js
import { cacheLife, cacheTag } from 'next/cache';

export async function getTours(area) {
  'use cache';
  cacheLife('hours');
  cacheTag('tours');
  const rows = db.prepare('select * from tours where area = ?').all(area);
  return rows.map((row) => ({ ...row })); // cached values must be plain objects
}
```

`cacheLife` says how long the result counts as fresh. `cacheTag` gives it a name so you can throw it away later. In a real project this also needs `cacheComponents: true` in `next.config.ts`, which new projects have.

@predict js The arguments are part of the key. How many reads happen?
const cache = new Map();
let reads = 0;
function getTours(area) {
  if (!cache.has(area)) {
    reads += 1;
    cache.set(area, 'tours in ' + area);
  }
  return cache.get(area);
}
getTours('north');
getTours('south');
getTours('north');
console.log(reads);
== options
1
2
3
== output
2
== why
`north` and `south` are different keys, so each is read once. The second `north` comes from the cache. `'use cache'` builds its key from the function and its arguments in the same way.
@end

@demo next Watch hits and misses
Go to **About** and back a few times. The console logs a cache miss once, then hits.
== file app/page.jsx
import Link from 'next/link';
import { getStamp } from '../lib/stamp';

export default async function Page() {
  return (
    <main>
      <p>Result made at {await getStamp()}</p>
      <Link href="/about">About</Link>
    </main>
  );
}
== file lib/stamp.js
import { cacheLife } from 'next/cache';

export async function getStamp() {
  'use cache';
  cacheLife('hours');
  return new Date().toLocaleTimeString('en-GB');
}
== file app/about/page.jsx
import Link from 'next/link';

export default function About() {
  return <Link href="/">Home</Link>;
}
== file app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== tests
test('the second visit is served from the cache', async () => {
  await screen.findByText(/Result made at/);
  await user.click(screen.getByRole('link', { name: 'About' }));
  await user.click(await screen.findByRole('link', { name: 'Home' }));
  await screen.findByText(/Result made at/);
  await waitFor(() => expect(logs().join('\n')).toContain('cache hit'));
});
== why
The time stays the same because the function didn't run again. The preview keeps its cache only until you reload it. Real servers keep it in memory or in a shared store, for as long as the lifetime allows.
@end

## After a change, say what's stale

The cache doesn't watch your database. You tell it, in the server function that made the change.

| Call | What happens | Use it when |
|---|---|---|
| `updateTag('tours')` | The entry is gone now. The same response shows fresh data. Server functions only. | The person must see their own change. |
| `revalidateTag('tours', 'max')` | The entry is marked stale. The next visitor still gets the old copy while a new one is made. | A short delay is fine, such as an edit to a help article. |
| `revalidatePath('/tours')` | Refreshes what that address shows. | You don't know which tags it uses. |

A webhook can't call `updateTag`. If its change must show on the very next visit, use `revalidateTag('tours', { expire: 0 })`.

The console shows the difference: `cache: dropped` for the first, `cache: marked stale` for the second.

@web next Cache the prices, and keep them true
Every visit reads the database. Cache `getTours` with the tag `tours`, and make a new price show at once to the person who saves it.
== file lib/tours.js
import { readTours } from './db';

export async function getTours() {
  return readTours();
}
== file app/actions.js
'use server';
import { setPrice } from '../lib/db';

export async function savePrice(formData) {
  setPrice(Number(formData.get('price')));
}
== lock app/page.jsx
import Link from 'next/link';
import { getTours } from '../lib/tours';
import { savePrice } from './actions';

export default async function Page() {
  const tours = await getTours();

  return (
    <main>
      <ul>{tours.map((t) => <li key={t.id}>{t.name}: €{t.price}</li>)}</ul>
      <form action={savePrice}>
        <label>New price <input name="price" type="number" required /></label>
        <button>Save</button>
      </form>
      <Link href="/about">About</Link>
    </main>
  );
}
== lock app/about/page.jsx
import Link from 'next/link';

export default function About() {
  return <Link href="/">Back</Link>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(`
  create table tours (id integer primary key, name text, price integer);
  insert into tours (name, price) values ('Sea cave tour', 45);
`);

export function readTours() {
  console.log('database read');
  return db.prepare('select * from tours').all().map((row) => ({ ...row }));
}

export function setPrice(price) {
  db.prepare('update tours set price = ? where id = 1').run(price);
}
== solve lib/tours.js
import { cacheLife, cacheTag } from 'next/cache';
import { readTours } from './db';

export async function getTours() {
  'use cache';
  cacheLife('hours');
  cacheTag('tours');
  return readTours();
}
== solve app/actions.js
'use server';
import { updateTag } from 'next/cache';
import { setPrice } from '../lib/db';

export async function savePrice(formData) {
  const price = Number(formData.get('price'));
  if (!Number.isInteger(price) || price < 1) return;
  setPrice(price);
  updateTag('tours');
}
== wrong app/actions.js | changing the database and forgetting the cache
'use server';
import { setPrice } from '../lib/db';

export async function savePrice(formData) {
  setPrice(Number(formData.get('price')));
}
== wrong lib/tours.js | naming no tag, so updateTag has nothing to remove
import { cacheLife } from 'next/cache';
import { readTours } from './db';

export async function getTours() {
  'use cache';
  cacheLife('hours');
  return readTours();
}
== tests
test('moving between pages reads the database once', async () => {
  await screen.findByText('Sea cave tour: €45');
  await user.click(screen.getByRole('link', { name: 'About' }));
  await user.click(await screen.findByRole('link', { name: 'Back' }));
  await screen.findByText('Sea cave tour: €45');
  expect(logs().filter((line) => line === 'database read')).toHaveLength(1);
});
test('a saved price shows at once', async () => {
  await user.type(screen.getByLabelText('New price'), '52');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Sea cave tour: €52');
});
== hint
`'use cache';` goes first inside `getTours`, followed by `cacheTag('tours')`.
== hint
In `savePrice`, call `updateTag('tours')` after the price is saved.
== why
The tag connects the two files: one labels the result, the other throws away whatever carries the label. This form has no sign-in to keep the lesson short. A real one must check who's asking, which is lesson 9.
@end

## Nothing personal inside

A cached result is shared, so a cached function may not read `cookies()` or `headers()`. Read them outside and pass in only what changes the answer.

@web next Prices in the visitor's currency
This page breaks because a cached function reads a cookie. Fix it so that each currency is still read from the database only once.
== file app/page.jsx
import { getPrices } from '../lib/prices';
import { choose } from './actions';

export default async function Page() {
  const prices = await getPrices();

  return (
    <main>
      <ul>{prices.map((p) => <li key={p}>{p}</li>)}</ul>
      <form action={choose}>
        <button name="currency" value="EUR">Euros</button>
        <button name="currency" value="GBP">Pounds</button>
      </form>
    </main>
  );
}
== file lib/prices.js
import { cookies } from 'next/headers';
import { readPrices } from './db';

export async function getPrices() {
  'use cache';
  const currency = (await cookies()).get('currency')?.value ?? 'EUR';
  return readPrices(currency);
}
== lock app/actions.js
'use server';
import { cookies } from 'next/headers';

export async function choose(formData) {
  const currency = formData.get('currency') === 'GBP' ? 'GBP' : 'EUR';
  (await cookies()).set('currency', currency);
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== lock lib/db.js
export function readPrices(currency) {
  console.log('database read ' + currency);
  return currency === 'GBP' ? ['Day trip £39'] : ['Day trip €45'];
}
== solve app/page.jsx
import { cookies } from 'next/headers';
import { getPrices } from '../lib/prices';
import { choose } from './actions';

export default async function Page() {
  const currency = (await cookies()).get('currency')?.value === 'GBP' ? 'GBP' : 'EUR';
  const prices = await getPrices(currency);

  return (
    <main>
      <ul>{prices.map((p) => <li key={p}>{p}</li>)}</ul>
      <form action={choose}>
        <button name="currency" value="EUR">Euros</button>
        <button name="currency" value="GBP">Pounds</button>
      </form>
    </main>
  );
}
== solve lib/prices.js
import { readPrices } from './db';

export async function getPrices(currency) {
  'use cache';
  return readPrices(currency);
}
== wrong lib/prices.js | dropping the cache to make the error go away
import { cookies } from 'next/headers';
import { readPrices } from './db';

export async function getPrices() {
  const currency = (await cookies()).get('currency')?.value ?? 'EUR';
  return readPrices(currency);
}
== wrong lib/prices.js | fixing the key to one currency, so everyone gets the same list
import { readPrices } from './db';

export async function getPrices() {
  'use cache';
  return readPrices('EUR');
}
== tests
test('euros first, pounds after choosing them', async () => {
  await screen.findByText('Day trip €45');
  await user.click(screen.getByRole('button', { name: 'Pounds' }));
  await screen.findByText('Day trip £39');
});
test('each currency is read once', async () => {
  await screen.findByText('Day trip €45');
  for (const [button, price] of [['Pounds', 'Day trip £39'], ['Euros', 'Day trip €45'], ['Pounds', 'Day trip £39']]) {
    await user.click(screen.getByRole('button', { name: button }));
    await screen.findByText(price);
  }
  expect(logs().filter((line) => line.startsWith('database read'))).toHaveLength(2);
});
== hint
Give `getPrices` a `currency` parameter and remove `cookies` from that file.
== hint
In the page: read the cookie, then `await getPrices(currency)`.
== why
Two currencies, two entries, shared by everyone who picked the same one. The page reads the cookie, so it waits for the request, and `loading.jsx` covers that.
@end

@sort Should it be cached and shared?
== buckets
Cache it
Read it fresh
== items
1 The list of tour types on the front page | Same for everyone, changes rarely.
2 How many seats are left while someone is booking | A stale number sells a seat twice.
1 A published help article | Cache it for a long time and drop it by tag when it's edited.
2 One customer's past bookings | Personal. If you cache it, a missing argument could show it to a stranger.
1 Opening hours | Shared, and a few minutes old is fine.
== why
Cache what's shared, read often and allowed to be a little old. When unsure, don't: add caching after you've seen that something is slow.
@end

@ask
? Is this the same as React's `cache`?
No. `cache` from `react` only lasts for one request. `'use cache'` keeps results across requests.
? I've seen `export const revalidate = 60`. What's that?
The older model, still found in many projects. With `cacheComponents` on, you use `'use cache'` and `cacheLife` instead.
? Why did my cached data disappear on my host?
By default entries live in one server's memory. Serverless servers come and go. For a shared, lasting cache there's `'use cache: remote'`.
@end

@card What makes two calls to a `'use cache'` function share a result? :: The same function and the same arguments.
@card `updateTag` or `revalidateTag(tag, 'max')`, when someone must see their own edit? :: `updateTag`. The other may serve the old copy once more.
@card Can a cached function read cookies? :: No. Read them outside and pass the needed value as an argument.
