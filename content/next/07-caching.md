---
title: Caching
goal: Cache what many people share, know how long each copy lasts, and refresh it after a change.
min: 30
needs: next/server-functions
---
A tour company's front page lists 30 tours that change twice a week. Asking the database again for every visitor repeats the same work thousands of times. Keeping a result so it can be handed out again is called **caching**.

In Next.js you ask for it by writing `'use cache'` at the top of an async function.

```js
import { cacheLife, cacheTag } from 'next/cache';

export async function getTours(area) {
  'use cache';
  cacheLife('hours'); // how long the result lasts
  cacheTag('tours');  // a name to throw it away by
  const rows = db.prepare('select * from tours where area = ?').all(area);
  return rows.map((row) => ({ ...row })); // only plain values can be stored
}
```

The first call runs the body and stores what it returned. A later call that matches gets the stored value, and the body doesn't run. A match is called a **hit** and the other case a **miss**. In a real project this needs `cacheComponents: true` in `next.config.ts`, which new apps already have.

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

@rule When two calls share a result
Each stored result, called an **entry**, is filed under a **key** made from:

1. which function it is, and its code (edit the code and the old entries no longer match)
2. the arguments
3. any variables from a surrounding function that the body uses

All of these must match for a hit. Arguments and results have to be values Next.js can write down: strings, numbers, plain objects, arrays, dates, maps and sets. A class instance or a database connection is refused.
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
The time stays the same because the function didn't run again. The preview keeps its cache until you reload it, which is like restarting a server.
@end

## Where the copy is, and how old it may get

`cacheLife` takes a profile name, and each profile is three times.

| Profile | `stale` | `revalidate` | `expire` |
|---|---|---|---|
| `seconds` | 30 seconds | 1 second | 1 minute |
| `minutes` | 5 minutes | 1 minute | 1 hour |
| `hours` | 5 minutes | 1 hour | 1 day |
| `days` | 5 minutes | 1 day | 1 week |
| `weeks` | 5 minutes | 1 week | 30 days |
| `max` | 5 minutes | 30 days | 1 year |
| `default` (no `cacheLife` call) | 5 minutes | 15 minutes | never |

You can also pass your own, such as `cacheLife({ stale: 300, revalidate: 600, expire: 86400 })`, in seconds. Two of the three are about the server's copy, and one is about a second copy in the visitor's browser.

@rule What the three times mean
- **`revalidate`**: on the server, an entry younger than this is **fresh** and is handed out as it is. Once it's older, the next request still gets it at once, and a new one is made in the background for later.
- **`expire`**: once it's older than this, the server won't hand it out. The next request waits while a new one is made.
- **`stale`**: how long the browser may reuse what it already has when the visitor moves around the app, without asking the server at all. It's at least 30 seconds.
@end

Serving the old copy while making a new one is known as **stale-while-revalidate**. Here it is with `minutes`: revalidate after 60 seconds, expire after 3600.

@viz Four visits to one server
The database changes 30 seconds after the first visit. Watch what each visitor is given.
== draw
REVALIDATE, EXPIRE = 60, 3600
database = "45 euros"
entry = None
def server(t):
    global entry
    if entry is None:
        entry = (database, t)
        return entry[0], "miss", True
    value, made = entry
    age = t - made
    if age >= EXPIRE:
        entry = (database, t)
        return entry[0], "expired", True
    if age >= REVALIDATE:
        entry = (database, t)
        return value, "stale", False
    return value, "fresh", False
def state(t, given=None, waited=None):
    parts = [vars(seconds=t), table({"price": database}, name="database")]
    parts.append(table({"getPrice()": f"{entry[0]}, made at {entry[1]} s"} if entry else {}, name="server memory"))
    if given: parts.append(table({"gets": given, "waits for the database": "yes" if waited else "no"}, name="this visitor"))
    return parts
show(*state(0), note="Nothing is stored yet. The database says 45 euros.")
given, kind, waited = server(0)
show(*state(0, given, waited), note="**Miss.** The function runs, the visitor waits for it, and the result is stored with the time.")
given, kind, waited = server(2)
show(*state(2, given, waited), note="Age 2 seconds, under 60: **fresh**. The database isn't touched.")
database = "52 euros"
show(*state(30), note="Someone changes the price in the database. The entry doesn't move: nothing is watching the database.")
old_age = 70 - entry[1]
given, kind, waited = server(70)
show(*state(70, given, waited), note=f"Age {old_age} seconds, over 60 and under 3600. This visitor **still gets the old price** at once. Meanwhile the function runs in the background and replaces the entry.", ask=("The entry is 70 seconds old. What does this visitor get?", ["45 euros, without waiting", "52 euros, after waiting", "52 euros, without waiting"]))
age = 4000 - entry[1]
database = "49 euros"
show(*state(3999), note="The price changes again, and then nobody visits for a long while.")
given, kind, waited = server(4000)
show(*state(4000, given, waited), note=f"The entry was last made at 70 seconds, so it's {age} seconds old, past 3600. It's **expired**: this visitor waits and gets the current price.")
@end

So a short `revalidate` doesn't promise that nobody sees old data. The first visitor after a quiet spell can get something up to `expire` old. The preview in this course is simpler than a real server here: once `revalidate` has passed, it makes the visitor wait for the new value.

@predict js The same rule as code. What does each visit get?
const REVALIDATE = 60;
const EXPIRE = 3600;
let database = 'v1';
let entry;

function visit(t) {
  if (!entry || t - entry.at >= EXPIRE) {
    entry = { value: database, at: t };
    return entry.value + ' after waiting';
  }
  const given = entry.value;
  if (t - entry.at >= REVALIDATE) entry = { value: database, at: t };
  return given;
}

console.log(visit(0));
database = 'v2';
console.log(visit(30));
console.log(visit(90));
console.log(visit(100));
database = 'v3';
console.log(visit(5000));
== output
v1 after waiting
v1
v1
v2
v3 after waiting
== why
At 90 the entry is 90 seconds old, so it's handed out once more and replaced behind the visitor's back. The visit at 100 sees the replacement. At 5000 the entry made at 90 is 4910 seconds old, past `expire`.
== step 16
| entry = v1 made at 0
| out: v1 after waiting
Nothing stored, so this visitor waits.
== step 17 18
| database = v2
| out: v1
30 seconds old: fresh. The new price in the database isn't looked at.
== step 19
| entry = v2 made at 90
| out: v1
Too old to be fresh, not too old to use. The visitor gets `v1`, and `v2` is stored for later.
== step 20
| out: v2
10 seconds old: fresh.
== step 21 22
| entry = v3 made at 5000
| out: v3 after waiting
Past `expire`, so this one waits.
@end

The copies live in up to three places.

@walk text Where one result is stored
`getTours()` with `cacheLife('hours')`, on a server you run yourself.
== step
| row Build output: the tours
| row Server memory:
| row Browser:
When the app is built, Next.js runs what it can ahead of time, and the result becomes part of the ready-made page. That output is saved with the release.
== step
| row Server memory: the tours
While the server runs, entries it makes are kept in that process's **memory**. A restart or a new release empties it, and when it fills up, the entries used longest ago are dropped.
== step
| row Browser: the tours
The visitor's browser gets the page and keeps its copy. For the `stale` time, 5 minutes, clicking back to this page shows it with no request. A reload throws it away.
== step
| ask: You run three copies of the server. How many memory caches are there? :: Three, filled separately | One, shared by all three | None, memory can't be used then
| row Server memory: copy A | copy B | copy C
Each copy has its own, so they can disagree for a while. On hosts that start a new server for each burst of traffic, memory entries often don't survive to the next request at all.
@end

When that isn't enough, `'use cache: remote'` stores entries in a shared cache service that the host provides. Every copy sees them, at the price of a network trip on each lookup.

## Changing it on purpose

Time is one way out of the cache. The other is you: the cache doesn't watch your database, so the code that changes data has to say what's now wrong. `cacheTag('tours')` puts a label on an entry for that.

@rule What makes a stored result go away
| Cause | What happens | Where you can call it |
|---|---|---|
| `updateTag('tours')` | Entries with the tag are gone. The next read waits for new data, including the redraw in the same response. | Server functions only |
| `revalidateTag('tours', 'max')` | Entries are marked old. The next read still gets them, and starts a refresh. No redraw is sent. | Server functions, route handlers |
| `revalidateTag('tours', { expire: 0 })` | Gone at once, as with `updateTag`. | Server functions, route handlers |
| `revalidatePath('/tours')` | What that one address uses is thrown away. | Server functions, route handlers |
| Age past `expire` | The next request waits. | |
| New release, restart, full memory | Memory entries are lost. | |

`refresh()` isn't in the table because it removes nothing on the server. It redraws the current page for this visitor, and cached functions on it still answer from their entries.
@end

Pick a tag when the same data appears on several pages, since `revalidatePath` only refreshes the address you name. For a folder such as `app/tours/[id]`, you pass the pattern and say what it is: `revalidatePath('/tours/[id]', 'page')`.

@quiz An editor fixes a typo in a help article and presses Save. She must see the fix straight away. Which call?
- `revalidateTag('help', 'max')` | The next read gets the old text once more, so she thinks the save failed.
+ `updateTag('help')` | Right. The entry is gone, and the response to her save is drawn with the new text.
- `refresh()` | It redraws her page from the same stored entry, typo included.
@end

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
The tag connects the two files: one labels the result, the other throws away whatever carries the label. This form has no sign-in to keep the lesson short. A real one must check who's asking, which the sign-in lesson covers.
@end

## Nothing personal inside

An entry is handed to whoever's call makes the same key. So a cached function isn't allowed to call `cookies()` or `headers()`, which differ from visitor to visitor. Read them outside, and pass in only the part that changes the answer. It then becomes part of the key.

This page reads a cookie above any cached function. A `loading.js` file covers the wait, and the next lesson explains why something has to.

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

Next.js stops you calling `cookies()` inside. It can't stop you reaching a personal value some other way.

@spot js Visitors sometimes see prices in another person's currency. Which line causes it?
== code
import { visitor } from './visitor'; // filled in for each request  ~~ Importing it is allowed. Reading it inside the cache is the trouble.
export async function getPrice(tourId) {
  'use cache';  ~~ Sharing a price between visitors is reasonable.
  const tour = readTour(tourId);  ~~ Depends only on the argument, which is in the key.
  return { name: tour.name, price: convert(tour.euros, visitor.currency) }; //!!
}
== why
The key holds the function and `tourId`. The currency isn't an argument, so whoever asks first decides it for everyone who follows. Make it a parameter: `getPrice(tourId, currency)`.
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

## What old code looks like

Before `'use cache'`, you set caching on the request or the whole page, and you'll meet this in existing projects:

```js
export const revalidate = 60;                        // the whole page
await fetch(url, { next: { revalidate: 60 } });      // one request
const getTours = unstable_cache(readTours, ['tours']); // one database function
```

With `cacheComponents` on, `'use cache'` and `cacheLife` take their place, and the `revalidate` export is an error.

@why Why you have to say it
Next.js can't tell whether your tour list is out of date. The database may be on another machine, and anyone might change it. So freshness is something you declare ("an hour old is fine") and break on purpose ("I just changed it"). Earlier versions of the App Router cached some things without being asked, such as `GET` route handlers, and version 15 turned that default off. Writing `'use cache'` makes each cached thing visible in the code.
@end

@deep A private cache
`'use cache: private'` may read cookies itself. The server doesn't keep the result from one request to the next in production; it lives in that visitor's browser for the `stale` time. It's for code where passing the value in as an argument isn't practical. Both it and the remote kind are things to run on a real project: this preview only has plain `'use cache'`.
@end

@ask
? Is this the same as React's `cache`?
No. `cache` from `react` shares a result within one request and then forgets it. `'use cache'` keeps results across requests.
? Should I add it everywhere?
No. Add it to things that are shared, read often and allowed to be a little old. Each entry is one more place where old data can hide.
? How do I see whether I'm getting hits?
Run the production build with the environment variable `NEXT_PRIVATE_DEBUG_CACHE=1`, and the server logs what the cache does. The preview here prints hits and misses in its console.
@end

@card What makes two calls to a <code>'use cache'</code> function share a result? :: Same function and code, same arguments, same captured variables.
@card What happens to a request after <code>revalidate</code> but before <code>expire</code>? :: It gets the old value at once, and a new one is made in the background.
@card <code>updateTag</code> or <code>revalidateTag(tag, 'max')</code>, when someone must see their own edit? :: <code>updateTag</code>. The other may serve the old copy once more.
@card A cached result depends on the visitor's currency. What must be true? :: The currency is an argument, so it's part of the key.
