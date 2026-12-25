---
title: Data and streaming
goal: Read data in server components, load independent parts in parallel, and show each as soon as it's ready.
min: 30
needs: next/two-worlds, js/async
---
In a React app you fetch in an effect, keep the result in state and draw something for the gap. A server component can be `async`, so it asks for the data and draws it, with no effect and no state. `await fetch(url)` to another service works, and so does reading your own database.

The exercises use a database that keeps rows in tables and is asked questions in a language called SQL. You need one sentence of it:

```sql
select id, name from bikes where available = ? order by name
```

It means: give me the columns `id` and `name`, from the table `bikes`, only for rows whose `available` column equals the value I'll pass, sorted by name. The `?` is a placeholder. The value is handed over separately, as in `.all(1)`, so text typed by a visitor can never be read as part of the command.

```jsx
const bikes = db.prepare('select id, name from bikes where available = ?').all(1);
return <ul>{bikes.map((b) => <li key={b.id}>{b.name}</li>)}</ul>;
```

That database, `node:sqlite`, is built into Node, and its queries return at once, without a promise. A real build would therefore run them once and freeze the result into the page. `await connection()`, from `next/server`, means "wait for a real request first".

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
`db.prepare('select ...').all(1)` returns an array of rows. Filter with `where available = ?` and sort with `order by name`.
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

Two `await`s in a row make the second wait for the first. When the second didn't need the first, that's a **waterfall**, and the time is wasted. `Promise.all` starts both and waits for the slower one.

```js
const bikes = await getBikes();   // 300 ms
const weather = await getWeather(); // then 300 more

const [b, w] = await Promise.all([getBikes(), getWeather()]); // 300 in all
```

Sometimes one call really does need another's result. You can't ask for a user's orders before you know the user. Then start everything independent first, and await it later.

@predict js How many milliseconds does this take, to the nearest 200?
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const start = Date.now();
const weather = wait(800);  // needs nothing, started now
await wait(400);            // the user
await wait(600);            // their orders, which need the user
await weather;
console.log(Math.round((Date.now() - start) / 200) * 200);
== options
1000
1800
800
1400
== output
1000
== why
The weather starts at 0 and finishes at 800. Meanwhile the user takes until 400 and the orders until 1000. By the last `await` the weather is long done. The total is the longest chain, 400 + 600. Writing `await wait(800)` on the third line would have made it 1800.
@end

A promise you start and await later has nobody listening for a while. If it can fail in that time, Node reports an unhandled rejection, so give it a `.catch` or put it in the `Promise.all`.

## Show the fast part first

Even in parallel, `Promise.all` shows nothing until the slowest call ends. **Suspense** removes that rule. A component that is still waiting **suspends**: React can't draw it yet, so it shows the `fallback` of the nearest `<Suspense>` above, and carries on with everything else. A `loading.jsx` file is such a boundary around a whole page.

@viz Three queries, three ways to wait
Totals take 100 ms, a chart 300 ms and reviews 900 ms. Each bar is one query, on a line of time in milliseconds.
== draw
queries = [("totals", 100), ("chart", 300), ("reviews", 900)]

def one_after_another():
    clock, bars = 0, []
    for name, ms in queries:
        bars.append((clock, clock + ms, name))
        clock += ms
    return bars, clock

def together():
    return [(0, ms, name) for name, ms in queries], max(ms for _, ms in queries)

slow, slow_end = one_after_another()
show(spans(slow, name="await, await, await"), vars(first_content=slow_end),
     note="**A waterfall.** Each query starts when the one before ends, so nothing can be shown until 100 + 300 + 900 ms.")
fast, fast_end = together()
saved = (fast_end, slow_end, "saved")
show(spans(fast + [saved], dim=3, name="Promise.all"), vars(first_content=fast_end),
     note="**In parallel.** All start at once. The page still waits for the slowest, so the totals sit ready for 800 ms with nobody seeing them.")
show(spans(fast + [saved], ok=[0, 1, 2], dim=3, name="a Suspense boundary each"), vars(shell=0, totals=100, chart=300, reviews=900),
     note="**Streaming.** The heading and three fallbacks can go out at once, and each part follows when its own query ends. The last part is no sooner than before.")
@end

So Suspense makes nothing faster. It changes what people can see while they wait. Here's one request with a boundary in it.

@walk jsx One response, sent in two parts
== code
export default function Page() {
  return (
    <main>
      <h1>Sea cave tour</h1>
      <Suspense fallback={<p>Loading reviews...</p>}>
        <Reviews />
      </Suspense>
    </main>
  );
}
== step 1
| row Browser has:
The request arrives and the server starts rendering `Page`.
== step 6
| row Server: started Reviews
`Reviews` begins its query, which will take a while. It suspends.
== step 5
| row Server: started Reviews | used the fallback
The nearest boundary above gives its fallback in place of the reviews.
== step 3 4 5
| row Browser has: status 200 | heading | fallback
**Sent now**: the status code, then HTML with the heading and the fallback. The response stays open. The browser paints what it has.
== step 6
| row Browser has: status 200 | heading | fallback | JavaScript
The browser loads JavaScript and can begin hydrating, so buttons elsewhere on the page work already.
== step 6
| row Server: started Reviews | used the fallback | query done
| ask: The query now finds that this tour doesn't exist, and Reviews calls notFound(). What status code does the response have? :: 200, because it has already been sent | 404, set when notFound() runs | 500
The status code is the first thing in a response. Once it has gone, it can't be changed, so the "not found" content arrives inside a 200.
== step 5 6
| row Browser has: status 200 | heading | reviews | JavaScript
Normally the reviews are found. **In the same response** the server sends their HTML and payload, with a tiny script that swaps them in where the fallback was.
@end

Next.js adds a tag that tells search engines not to list such a page. If you need a true 404 status, the check has to happen before the response starts, for example in the proxy file of lesson 9.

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

## Sharing one request, and one promise

Two components that need the current user can each ask for it. Wrap the function in `cache` from `react`, and calls with the same arguments during **one request** share one result. The next request starts empty.

```js
import { cache } from 'react';
export const getUser = cache(async (id) => readUser(id));
```

A promise can also cross to a client component. Don't await it in the server component. Pass it as a prop, and let the client component read it with `use`, inside a boundary. The page doesn't wait, and the value streams when it's ready.

```jsx
// page.jsx
<Suspense fallback={<p>Loading sales...</p>}>
  <Chart sales={getSales()} />
</Suspense>

// chart.jsx, which starts with 'use client'
const rows = use(sales);
```

## Slow is one thing, broken is another

@rule Where an error goes
1. A problem you **expect**, such as a sold-out tour or a service that's often down, isn't thrown. Return a value and draw a message, or call `notFound()`.
2. An error that is **thrown** while rendering goes to the nearest `error.jsx` above it.
3. An `error.jsx` covers the pages and folders below, and not the `layout.jsx` in its **own** folder, which sits outside it.
4. It doesn't catch errors in event handlers. Use `try` there and keep the message in state.
5. `app/global-error.jsx` catches what the root layout throws. It replaces that layout, so it has its own `<html>` and `<body>`.
@end

An `error.jsx` is a client component, and gets the `error` and a `retry` function that asks the server for that part again.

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

For an error thrown on the server, a production build sends the browser a generic message and a `digest`, a code you can look up in your server logs. That way an internal address or a query doesn't leak.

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
Your own words are the safe thing to show. The preview passes the real message through, and a production build replaces it, so code that depends on `error.message` behaves differently once deployed.
@end

@quiz `app/shop/error.jsx` exists. Which error does it miss?
- One thrown while drawing `app/shop/page.jsx` | That's exactly what it catches.
+ One thrown by `app/shop/layout.jsx` | Right. The boundary sits inside its own folder's layout. Put an `error.jsx` one folder up to catch it.
- One thrown by a page in `app/shop/sale/` | Folders below are covered too.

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

For a boundary around one component and not a whole folder, Next.js has `catchError` from `next/error`. It takes a function that draws the fallback and gives back a wrapper component. The preview doesn't have it, so this one is for your own machine:

```jsx
'use client';
import { catchError } from 'next/error';

function Fallback(props, { retry }) {
  return <button onClick={() => retry()}>Reload {props.title}</button>;
}
export default catchError(Fallback);
```

@web next A dashboard that doesn't wait for itself
Build `/dashboard`: a heading **Dashboard**, **Hello,** and the user's name, their orders, the weather, and the offers. The heading shows at once, and each part as soon as its data allows. Ask for the user only once. The offers service is down: show a message with `role="alert"` in its place and keep the rest.
== file app/dashboard/page.jsx
import { getUser, getOrders, getWeather, getOffers } from '../../lib/data';

export default async function Dashboard() {
  const user = await getUser();
  const orders = await getOrders(user.id);
  const weather = await getWeather();
  const offers = await getOffers();

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Hello, {user.name}</p>
      <ul>{orders.map((o) => <li key={o}>{o}</li>)}</ul>
      <p>{weather}</p>
      <ul>{offers.map((o) => <li key={o}>{o}</li>)}</ul>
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
  return <Link href="/dashboard">My dashboard</Link>;
}
== lock lib/data.js
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export async function getUser() {
  console.log('asked for the user');
  await wait(900);
  return { id: 7, name: 'Noor' };
}
export async function getOrders(userId) {
  if (userId !== 7) throw new Error('getOrders needs the id of a user');
  await wait(900);
  return ['Rye loaf', 'Six rolls'];
}
export async function getWeather() {
  await wait(300);
  return 'Rain until noon';
}
export async function getOffers() {
  await wait(300);
  throw new Error('offers service timed out');
}
== solve app/dashboard/page.jsx
import { Suspense, cache } from 'react';
import { getUser, getOrders, getWeather, getOffers } from '../../lib/data';

const currentUser = cache(getUser);

async function Greeting() {
  const user = await currentUser();
  return <p>Hello, {user.name}</p>;
}

async function Orders() {
  const user = await currentUser();
  const orders = await getOrders(user.id);
  return <ul>{orders.map((o) => <li key={o}>{o}</li>)}</ul>;
}

async function Weather() {
  return <p>{await getWeather()}</p>;
}

async function Offers() {
  let offers;
  try {
    offers = await getOffers();
  } catch {
    return <p role="alert">Offers are unavailable right now.</p>;
  }
  return <ul>{offers.map((o) => <li key={o}>{o}</li>)}</ul>;
}

export default function Dashboard() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading your name...</p>}>
        <Greeting />
      </Suspense>
      <Suspense fallback={<p>Loading orders...</p>}>
        <Orders />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}>
        <Weather />
      </Suspense>
      <Suspense fallback={<p>Loading offers...</p>}>
        <Offers />
      </Suspense>
    </main>
  );
}
== wrong app/dashboard/page.jsx | one boundary for the greeting and the orders, so the name waits for the orders
import { Suspense, cache } from 'react';
import { getUser, getOrders, getWeather, getOffers } from '../../lib/data';

const currentUser = cache(getUser);

async function Greeting() {
  const user = await currentUser();
  return <p>Hello, {user.name}</p>;
}
async function Orders() {
  const user = await currentUser();
  const orders = await getOrders(user.id);
  return <ul>{orders.map((o) => <li key={o}>{o}</li>)}</ul>;
}
async function Weather() {
  return <p>{await getWeather()}</p>;
}
async function Offers() {
  try {
    await getOffers();
  } catch {
    return <p role="alert">Offers are unavailable right now.</p>;
  }
  return null;
}

export default function Dashboard() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading your things...</p>}>
        <Greeting />
        <Orders />
      </Suspense>
      <Suspense fallback={<p>Loading weather...</p>}><Weather /></Suspense>
      <Suspense fallback={<p>Loading offers...</p>}><Offers /></Suspense>
    </main>
  );
}
== wrong app/dashboard/page.jsx | asking for the user in two places without cache
import { Suspense } from 'react';
import { getUser, getOrders, getWeather, getOffers } from '../../lib/data';

async function Greeting() {
  const user = await getUser();
  return <p>Hello, {user.name}</p>;
}
async function Orders() {
  const user = await getUser();
  const orders = await getOrders(user.id);
  return <ul>{orders.map((o) => <li key={o}>{o}</li>)}</ul>;
}
async function Weather() {
  return <p>{await getWeather()}</p>;
}
async function Offers() {
  try {
    await getOffers();
  } catch {
    return <p role="alert">Offers are unavailable right now.</p>;
  }
  return null;
}

export default function Dashboard() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading your name...</p>}><Greeting /></Suspense>
      <Suspense fallback={<p>Loading orders...</p>}><Orders /></Suspense>
      <Suspense fallback={<p>Loading weather...</p>}><Weather /></Suspense>
      <Suspense fallback={<p>Loading offers...</p>}><Offers /></Suspense>
    </main>
  );
}
== tests
const open = async () => {
  await user.click(screen.getByRole('link', { name: 'My dashboard' }));
  await screen.findByRole('heading', { name: 'Dashboard' }, { timeout: 600 });
};
test('the heading is there before any data', async () => {
  await open();
  expect(screen.queryByText(/Noor|Rain until noon/)).toBeNull();
});
test('the weather does not wait for the user', async () => {
  await open();
  await screen.findByText('Rain until noon', {}, { timeout: 700 });
  expect(screen.queryByText(/Noor/)).toBeNull();
});
test('the name does not wait for the orders', async () => {
  await open();
  await screen.findByText(/Noor/, {}, { timeout: 2000 });
  expect(screen.queryByText('Rye loaf')).toBeNull();
  await screen.findByText('Rye loaf', {}, { timeout: 3000 });
});
test('only the offers show a failure', async () => {
  await open();
  await screen.findByRole('alert', {}, { timeout: 2000 });
  await screen.findByText('Rye loaf', {}, { timeout: 4000 });
  expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
});
test('the user is asked for once', async () => {
  await open();
  await screen.findByText('Rye loaf', {}, { timeout: 4000 });
  expect(logs().filter((l) => l.includes('asked for the user'))).toHaveLength(1);
});
== hint
The page itself should await nothing. Give each part its own `async` component and its own `<Suspense>`.
== hint
`const currentUser = cache(getUser);` outside the components. Both the greeting and the orders call `currentUser()`.
== hint
In the offers component, `try` only the call to `getOffers`, and return the alert from the `catch`.
== why
The only real dependency is user before orders, and it lives inside `Orders`. Everything else runs side by side. The offers failure is expected, so it's handled where it happens. Thrown, it would have reached an `error.jsx` and replaced the whole page.
@end

@why Why stream instead of waiting
Without streaming, one slow query decides when anything appears, and the person looks at the old screen or a blank one. Sending the page in parts lets fast content arrive fast and tells people what's still coming. The cost is that the status code and the first HTML are committed before all the facts are in, so checks that could change them have to come first.
@end

@ask
? `loading.jsx` or `<Suspense>`?
`loading.jsx` when a whole page is on its way. `<Suspense>` when parts of one page arrive at different times. You can use both.
? Should a server component fetch from my own route handler?
No. You're already on the server, so call the function. A request to yourself adds a trip, and at build time there's no server running to answer it.
? Does `cache` keep results for the next visitor?
No. It lasts for one request. Keeping results longer is what the caching lesson is about.
@end

@card Where must the <code>await</code> be for <code>&lt;Suspense&gt;</code> to help? :: In a component inside the boundary.
@card Why can't a streamed page change its status code? :: The status is the first thing sent, and it has already gone.
@card Which errors does <code>error.jsx</code> miss? :: Those from the layout in its own folder, and those in event handlers.
@card What does React's <code>cache</code> share, and for how long? :: One result for the same arguments, during a single request.
