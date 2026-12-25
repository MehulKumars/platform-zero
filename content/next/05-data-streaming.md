---
title: Data and streaming
goal: Read data in server components, load it in parallel, and show each part as soon as it's ready.
min: 16
needs: next/two-worlds, sql/select, js/async
---
In a React app you fetch in an effect, hold the result in state and handle the gap yourself. A server component can be `async`, so it asks for the data and draws it. `await fetch(url)` from another service works the same way.

```jsx
export default async function Page() {
  const bikes = db.prepare('select id, name from bikes').all();
  return <ul>{bikes.map((b) => <li key={b.id}>{b.name}</li>)}</ul>;
}
```

`node:sqlite` is a database built into Node. One catch: its queries are synchronous, so `next build` can run this page once and freeze the result into HTML. `await connection()`, from `next/server`, means "wait for a real visitor first".

@web next Show what's in stock
Replace the typed-in list with the bikes that are available, taken from the database, in name order.
== file app/page.jsx
import { connection } from 'next/server';
import { db } from '../lib/db';

export default async function Page() {
  return (
    <main>
      <h1>Ready to ride</h1>
      <ul>
        <li>Typed by hand</li>
      </ul>
    </main>
  );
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
  return <p>Checking the shed...</p>;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bikes (id integer primary key, name text, available integer);
  insert into bikes (name, available) values
    ('Tandem', 1), ('City bike', 1), ('Cargo bike', 0), ('BMX', 1);
`);
== solve app/page.jsx
import { connection } from 'next/server';
import { db } from '../lib/db';

export default async function Page() {
  await connection();
  const bikes = db.prepare('select id, name from bikes where available = ? order by name').all(1);

  return (
    <main>
      <h1>Ready to ride</h1>
      <ul>
        {bikes.map((bike) => (
          <li key={bike.id}>{bike.name}</li>
        ))}
      </ul>
    </main>
  );
}
== wrong app/page.jsx | listing every bike, including the one that's out
import { connection } from 'next/server';
import { db } from '../lib/db';

export default async function Page() {
  await connection();
  const bikes = db.prepare('select id, name from bikes order by name').all();
  return (
    <main>
      <h1>Ready to ride</h1>
      <ul>{bikes.map((bike) => <li key={bike.id}>{bike.name}</li>)}</ul>
    </main>
  );
}
== tests
test('the available bikes, in name order', async () => {
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['BMX', 'City bike', 'Tandem']));
});
test('the list comes from the database', () => {
  expect(source('app/page.jsx')).not.toContain('Cargo bike');
  expect(source('app/page.jsx')).toContain('prepare(');
});
== hint
`db.prepare('select ...').all()` returns an array of rows. Filter with `where available = 1`.
== hint
Map the rows to `<li key={bike.id}>{bike.name}</li>`.
== why
The query runs on the server and only the finished list is sent. To hand rows to a client component, copy them first with `rows.map((r) => ({ ...r }))`: `node:sqlite` rows have no prototype, so they don't count as plain objects and React refuses to send them.
@end

## Don't queue what could run together

@predict js Both requests run at once. What order do the lines print in?
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(name, ms) {
  console.log('start ' + name);
  await wait(ms);
  console.log('got ' + name);
}
await Promise.all([get('bikes', 30), get('weather', 10)]);
== options
start bikes\nstart weather\ngot weather\ngot bikes
start bikes\ngot bikes\nstart weather\ngot weather
start bikes\nstart weather\ngot bikes\ngot weather
== output
start bikes
start weather
got weather
got bikes
== why
Both start before either finishes, so the total is the slowest one, not the sum. Two `await`s in a row, where the second doesn't need the first, is called a **waterfall**.
@end

In a server component it looks like this. The first line queues, the second runs both together.

```js
const bikes = await getBikes(); const weather = await getWeather();
const [b, w] = await Promise.all([getBikes(), getWeather()]);
```

## Show the fast part first

One slow query shouldn't hold back the whole page. Wrap the slow component in `<Suspense>` with a fallback. The server sends everything else at once, then streams that part when it's done. A `loading.jsx` file does the same for a whole page.

@web next Stop the reviews holding up the tour
Open **Sea cave tour**: nothing changes for two seconds, because of the reviews. Make the heading and price appear at once, with **Loading reviews...** where the reviews will be.
== file app/tour/page.jsx
import { getReviews } from '../../lib/reviews';

export default async function TourPage() {
  const reviews = await getReviews();

  return (
    <main>
      <h1>Sea cave tour</h1>
      <p>€45 a person</p>
      <ul>
        {reviews.map((text) => <li key={text}>{text}</li>)}
      </ul>
    </main>
  );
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
import Link from 'next/link';

export default function Page() {
  return <Link href="/tour">Sea cave tour</Link>;
}
== lock lib/reviews.js
export async function getReviews() {
  await new Promise((r) => setTimeout(r, 2000)); // a slow service
  return ['Saw a seal', 'Bring a jacket'];
}
== solve app/tour/page.jsx
import { Suspense } from 'react';
import { getReviews } from '../../lib/reviews';

async function Reviews() {
  const reviews = await getReviews();
  return (
    <ul>
      {reviews.map((text) => <li key={text}>{text}</li>)}
    </ul>
  );
}

export default function TourPage() {
  return (
    <main>
      <h1>Sea cave tour</h1>
      <p>€45 a person</p>
      <Suspense fallback={<p>Loading reviews...</p>}>
        <Reviews />
      </Suspense>
    </main>
  );
}
== wrong app/tour/page.jsx | adding Suspense but still awaiting in the page, above the boundary
import { Suspense } from 'react';
import { getReviews } from '../../lib/reviews';

export default async function TourPage() {
  const reviews = await getReviews();
  return (
    <main>
      <h1>Sea cave tour</h1>
      <p>€45 a person</p>
      <Suspense fallback={<p>Loading reviews...</p>}>
        <ul>{reviews.map((text) => <li key={text}>{text}</li>)}</ul>
      </Suspense>
    </main>
  );
}
== tests
test('heading and fallback appear straight away', async () => {
  await user.click(screen.getByRole('link', { name: 'Sea cave tour' }));
  await screen.findByRole('heading', { name: 'Sea cave tour' }, { timeout: 900 });
  expect(screen.getByText('Loading reviews...')).toBeInTheDocument();
});
test('the reviews arrive later', async () => {
  await user.click(screen.getByRole('link', { name: 'Sea cave tour' }));
  await screen.findByText('Saw a seal', {}, { timeout: 4000 });
});
== hint
The page itself must not wait. Move the `await` into a new async component, `Reviews`.
== hint
In the page: `<Suspense fallback={<p>Loading reviews...</p>}><Reviews /></Suspense>`.
== why
A boundary can only cover waiting that happens **inside** it. Awaiting in the page and wrapping the result is too late.
@end

@sort What would you reach for?
== buckets
loading.jsx
Suspense
error.jsx
== items
1 A whole page waits for its one query | The file covers the page without touching it.
2 A dashboard where the chart is slow and the totals are fast | Put a boundary around the chart only.
3 A weather service that sometimes refuses the connection | Waiting UI doesn't help when the request fails.
2 A product page whose reviews come from a slow third party | The product shows at once, the reviews stream in.
== why
Loading states are for slow. Error states are for broken. A good page plans for both.
@end

## When it breaks

An `error.jsx` file catches errors thrown while drawing the pages of its folder. It has to be a client component. The layouts above keep working.

```jsx
'use client';

export default function Error({ error, retry }) {
  return (
    <div role="alert">
      <p>The tide table is unavailable.</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}
```

`retry()` fetches and renders the part again. You'll also see a `reset` prop, which renders again without fetching.

@web next Keep the menu when tides fail
The tide service is down. Show your own message with `role="alert"` on that page, and keep the menu usable. A **Try again** button is welcome.
== file app/tides/error.jsx
export default function TidesError() {
  return null;
}
== lock app/layout.jsx
import Link from 'next/link';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/">Home</Link> <Link href="/tides">Tides</Link></nav>
        {children}
      </body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Harbour Kayaks</h1>;
}
== lock app/tides/page.jsx
import { connection } from 'next/server';

export default async function TidesPage() {
  await connection();
  throw new Error('tide service at 10.0.0.7 refused the connection');
}
== lock app/tides/loading.jsx
export default function Loading() {
  return <p>Reading the tides...</p>;
}
== solve app/tides/error.jsx
'use client';

export default function TidesError() {
  return <p role="alert">The tide table is unavailable. Please try again later.</p>;
}
== wrong app/tides/error.jsx | leaving out 'use client'
export default function TidesError() {
  return <p role="alert">The tide table is unavailable.</p>;
}
== wrong app/tides/error.jsx | showing the raw error, which can leak internal details
'use client';

export default function TidesError({ error }) {
  return <p role="alert">{error.message}</p>;
}
== tests
test('a message appears on the tides page', async () => {
  await user.click(screen.getByRole('link', { name: 'Tides' }));
  const alert = await screen.findByRole('alert');
  expect(alert.textContent.length).toBeGreaterThan(5);
  expect(alert.textContent).not.toContain('10.0.0.7');
});
test('the menu still works afterwards', async () => {
  await user.click(screen.getByRole('link', { name: 'Tides' }));
  await screen.findByRole('alert');
  await user.click(screen.getByRole('link', { name: 'Home' }));
  await screen.findByRole('heading', { name: 'Harbour Kayaks' });
});
== hint
The first line of the file has to be `'use client'`.
== hint
Return an element with `role="alert"` and your own words, not the error's.
== why
For errors thrown on the server, a production build sends the browser a generic message and a `digest` code to match with your logs. The preview passes the real message through, so don't trust what you see here to stay hidden, or to show up later.
@end

@quiz `app/shop/error.jsx` exists. Which error does it miss?
- One thrown while drawing `app/shop/page.jsx` | That's exactly what it catches.
+ One thrown by `app/shop/layout.jsx` | Right. The boundary sits inside its own folder's layout. Put an `error.jsx` one folder up to catch it.
- One thrown by a page in `app/shop/sale/` | Folders below are covered too.

@end

@ask
? `loading.jsx` or `<Suspense>`?
`loading.jsx` for "this whole page is on its way". `<Suspense>` when parts of one page arrive at different times. You can use both.
? Should I fetch from my own route handler inside a server component?
No. You're already on the server, so call the database function directly. A request to yourself adds a trip and can fail at build time.
? Two components need the same data. Do I query twice?
Wrap the function in `cache` from `react`. Calls with the same arguments during one request then share one result.
@end

@card Why call `await connection()` before a `node:sqlite` query? :: Synchronous queries would otherwise run at build time and be frozen into the page.
@card Where must the `await` be for `<Suspense>` to help? :: In a component inside the boundary.
@card What does `error.jsx` need at the top? :: `'use client'`.
