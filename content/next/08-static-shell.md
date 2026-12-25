---
title: Ready before anyone asks
goal: Split a page into parts made at build time, parts cached for everyone and parts made for each request.
min: 28
needs: next/caching, next/data-streaming
checkpoint: yes
---
A product page has a heading, a price list that changes now and then, and "Hello Mira, 2 items in your basket". Only the last one depends on who's asking. Making the visitor wait for all three, every time, wastes the first two.

With `cacheComponents` on (new apps have it), `next build` runs your pages ahead of time and saves whatever it can finish without a visitor. That saved part is the **static shell**. It can be sent the moment someone asks, and the rest streams into its gaps.

@predict js A tiny model of a build and two visits. What prints?
const log = [];
function heading() { log.push('heading'); return 'Kayaks'; }
function greeting(name) { log.push('greeting ' + name); return 'Hello ' + name; }

const shell = heading();          // the build
const visit = (name) => shell + ', ' + greeting(name);

visit('Mira');
visit('Jon');
console.log(log.join(' | '));
== options
heading | greeting Mira | greeting Jon
heading | greeting Mira | heading | greeting Jon
greeting Mira | greeting Jon
== output
heading | greeting Mira | greeting Jon
== why
The heading ran once, at build time, and both visits reused its result. The greeting needs a name, which only exists when somebody visits, so it runs each time.
@end

## What the build can finish

@rule Where each part of a page ends up
| What the component does | When it runs | In the shell? |
|---|---|---|
| Pure work: fixed markup, arithmetic, imported data | at build | yes |
| Synchronous reads, such as a file with `readFileSync` or a `node:sqlite` query | at build | yes |
| Awaits a `'use cache'` function that needs no request data | at build, then as `cacheLife` says | yes |
| Awaits uncached data, or `cookies()`, `headers()`, `params`, `searchParams` | at each request | no, it must be inside `<Suspense>`, and the **fallback** is in the shell |

If something in the last row is awaited outside every `<Suspense>`, the build has nothing it can show there. Next.js reports a **blocking route** error.
@end

Two consequences surprise people. A database query with a synchronous driver runs **once, at build**, so the page shows the rows as they were then. And `<Suspense>` doesn't make anything run per request. It only says what to show if its contents aren't ready.

@walk text Sorting a product page into three piles
The page `/tours` has four parts.
== step
| row Parts: heading | price list | basket count | footer
Take one part at a time and ask what it needs before it can be drawn.
== step
| row Built once: heading | footer
The heading and footer are fixed markup. Nothing to wait for, so they're in the shell.
== step
| row Cached for everyone: price list
The price list awaits `getPrices()`, which starts with `'use cache'`. Everyone gets the same list, so the build can call it and put the result in the shell.
== step
| ask: The basket count reads a cookie. What does the shell hold in its place? :: the Suspense fallback | an empty basket with 0 items | the last visitor's count
| row Per request: basket count
The build has no visitor and no cookie. It saves the fallback, and the real count is streamed in when somebody asks.
== step
| row Sent at once: heading | price list | footer | fallback
| row Streamed after: basket count
One response, two moments. The visitor reads prices while their own part is still being worked out.
@end

@sort In the shell, or streamed for each request?
== buckets
Part of the shell
Streamed per request
== items
1 A "How booking works" paragraph | Fixed markup.
2 The signed-in visitor's name | It comes from a cookie.
1 A tour list from a `'use cache'` function | Shared, so the build can make it.
2 Seats left, fetched fresh with no cache | Uncached data waits for a request.
2 Results for `?q=caves` | `searchParams` only exists once somebody asks.
1 The fallback "Loading your basket..." | The fallback is exactly what the build saves.
== why
Ask: could this be drawn with nobody visiting? If yes, or if it's cached for everyone, it belongs in the shell.
@end

## Push the await down

Only the component that waits, and everything it would have drawn, drops out of the shell. So `await` as low in the tree as you can. You don't need to await a promise just to pass it on:

```jsx
export default function Page({ searchParams }) {   // not async
  return (
    <>
      <h1>Search tours</h1>
      <Suspense fallback={<p>Searching...</p>}>
        <Results searchParams={searchParams} />     {/* awaits inside */}
      </Suspense>
    </>
  );
}
```

`params` follows the same rule, because the build doesn't know which addresses people will ask for.

@web next A layout that holds everything up
`/tours/2` can't be prepared ahead, because the layout awaits `params` at the top. Keep the tour number on the page, and let the rest of the layout be ready early.
== url /tours/2
== file app/tours/[id]/layout.jsx
export default async function TourLayout({ children, params }) {
  const { id } = await params;

  return (
    <section>
      <h1>Harbour Kayaks</h1>
      <h2>Tour number {id}</h2>
      {children}
    </section>
  );
}
== lock app/tours/[id]/page.jsx
import { getSafetyNote } from '../../../lib/notes';

export default async function Page() {
  return <p>{await getSafetyNote()}</p>;
}
== lock lib/notes.js
export async function getSafetyNote() {
  'use cache';
  return 'Life jackets are provided.';
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== solve app/tours/[id]/layout.jsx
import { Suspense } from 'react';

async function TourNumber({ params }) {
  const { id } = await params;
  return <h2>Tour number {id}</h2>;
}

export default function TourLayout({ children, params }) {
  return (
    <section>
      <h1>Harbour Kayaks</h1>
      <Suspense fallback={<h2>Tour</h2>}>
        <TourNumber params={params} />
      </Suspense>
      {children}
    </section>
  );
}
== wrong app/tours/[id]/layout.jsx | adding Suspense around the children while the layout itself still waits
import { Suspense } from 'react';

export default async function TourLayout({ children, params }) {
  const { id } = await params;

  return (
    <section>
      <h1>Harbour Kayaks</h1>
      <h2>Tour number {id}</h2>
      <Suspense fallback={<p>Loading</p>}>{children}</Suspense>
    </section>
  );
}
== tests
test('the tour number and the note show', async () => {
  await screen.findByRole('heading', { name: 'Tour number 2' });
  await screen.findByText('Life jackets are provided.');
});
test('the build can prepare the page ahead of time', async () => {
  expect(await prerenders('/tours/2')).toBeNull();
});
== hint
Move the `await params` into a small component of its own.
== hint
Pass `params` to it without awaiting, and wrap it in `<Suspense>`. The layout no longer needs `async`.
== why
A `<Suspense>` covers only what's inside it. The await has to move below the boundary.
@end

If you know the addresses, say so. Export `generateStaticParams` from the page or layout, returning a list such as `[{ id: '1' }, { id: '2' }]`, and the build prerenders each of those. An address that isn't listed gets a general shell first, and Next.js can then cache the finished page for later visitors. With `partialPrefetching` on, a `<Link>` fetches the shared shell before the click, so the next screen appears at once.

## Values that differ each time

`Math.random()`, `Date.now()` and `crypto.randomUUID()` give a new answer on each call. At build time there's one call, so a "current time" baked into the shell never moves. Next.js makes you choose:

@rule Time and randomness in a component
1. Should everyone share one value for a while? Compute it inside a `'use cache'` function.
2. Should it be new each time? First `await` something that says "only now", inside `<Suspense>`. Newer versions have `await io()` for this.
3. Must it wait for a real visitor's request, not merely happen outside the build? `await connection()`, from `next/server`, also inside `<Suspense>`.
@end

This preview has `connection()` and not `io()`, so use `connection()` here.

@web next Two buyers, one order number
Every visit to `/checkout` shows the same order number, because it was cached. Give each visit its own, and keep the heading in the shell.
== url /checkout
== file app/checkout/page.jsx
import Link from 'next/link';

async function getOrderId() {
  'use cache';
  return 'ORD-' + Math.floor(Math.random() * 1e9);
}

export default async function Page() {
  return (
    <main>
      <h1>Checkout</h1>
      <p data-testid="order">{await getOrderId()}</p>
      <Link href="/about">About</Link>
    </main>
  );
}
== lock app/about/page.jsx
import Link from 'next/link';
import { shopName } from '../../lib/shop';

export default async function About() {
  return (
    <main>
      <p>{await shopName()}</p>
      <Link href="/checkout">Back</Link>
    </main>
  );
}
== lock lib/shop.js
export async function shopName() {
  'use cache';
  return 'Harbour Kayaks';
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== solve app/checkout/page.jsx
import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';

async function OrderId() {
  await connection();
  return <p data-testid="order">{'ORD-' + Math.floor(Math.random() * 1e9)}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Checkout</h1>
      <Suspense fallback={<p>Making your order...</p>}>
        <OrderId />
      </Suspense>
      <Link href="/about">About</Link>
    </main>
  );
}
== wrong app/checkout/page.jsx | removing the cache and nothing else, so a build could still freeze one number
import Link from 'next/link';

export default function Page() {
  return (
    <main>
      <h1>Checkout</h1>
      <p data-testid="order">{'ORD-' + Math.floor(Math.random() * 1e9)}</p>
      <Link href="/about">About</Link>
    </main>
  );
}
== wrong app/checkout/page.jsx | waiting in the page itself, so nothing can be prepared
import Link from 'next/link';
import { connection } from 'next/server';

export default async function Page() {
  await connection();
  return (
    <main>
      <h1>Checkout</h1>
      <p data-testid="order">{'ORD-' + Math.floor(Math.random() * 1e9)}</p>
      <Link href="/about">About</Link>
    </main>
  );
}
== tests
test('each visit gets a new order number', async () => {
  const first = (await screen.findByTestId('order')).textContent;
  await user.click(screen.getByRole('link', { name: 'About' }));
  await user.click(await screen.findByRole('link', { name: 'Back' }));
  await waitFor(() => expect(screen.getByTestId('order').textContent).not.toBe(first));
});
test('the number is made only for a real visitor', async () => {
  expect(source('app/checkout/page.jsx')).toMatch(/await\s+connection\(\)/);
});
test('the heading can be prepared ahead of time', async () => {
  expect(await prerenders('/checkout')).toBeNull();
});
== hint
Remove the cached function. Make an async component that draws the number.
== hint
In it, `await connection()` first. Wrap the component in `<Suspense>`.
== why
The number is now made after the request arrives, in the one part of the page that has to wait for it.
@end

@why Why a shell at all
A finished piece of HTML can be kept on servers close to visitors, called a CDN, and sent with no work. Older setups made you pick for the whole page: fast and the same for everyone, or personal and slow to start. Splitting at `<Suspense>` boundaries lets one response be both. The price is that you have to say, part by part, what may be prepared and what must wait.
@end

## Mix all three

@web next A shop page with three kinds of part
`/shop` should have a fixed heading, a product list read from the database **once** for everyone, and a greeting from the `name` cookie. The build must be able to prepare the page.
== url /shop
== file app/shop/page.jsx
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getProducts } from '../../lib/products';

export default async function Page() {
  const name = (await cookies()).get('name')?.value ?? 'guest';
  const products = await getProducts();

  return (
    <main>
      <h1>Shop</h1>
      <p>Hello, {name}</p>
      <ul>{products.map((p) => <li key={p}>{p}</li>)}</ul>
      <Link href="/about">About</Link>
    </main>
  );
}
== file lib/products.js
import { readProducts } from './db';

export async function getProducts() {
  return readProducts();
}
== lock lib/db.js
export async function readProducts() {
  console.log('database read');
  await new Promise((done) => setTimeout(done, 100));
  return ['Paddle', 'Dry bag'];
}
== lock app/about/page.jsx
import Link from 'next/link';

export default function About() {
  return <Link href="/shop">Back</Link>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== solve lib/products.js
import { cacheLife } from 'next/cache';
import { readProducts } from './db';

export async function getProducts() {
  'use cache';
  cacheLife('hours');
  return readProducts();
}
== solve app/shop/page.jsx
import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getProducts } from '../../lib/products';

async function Greeting() {
  const name = (await cookies()).get('name')?.value ?? 'guest';
  return <p>Hello, {name}</p>;
}

export default async function Page() {
  const products = await getProducts();

  return (
    <main>
      <h1>Shop</h1>
      <Suspense fallback={<p>Hello</p>}>
        <Greeting />
      </Suspense>
      <ul>{products.map((p) => <li key={p}>{p}</li>)}</ul>
      <Link href="/about">About</Link>
    </main>
  );
}
== wrong lib/products.js | leaving the shared list uncached, so it's read for every visit and blocks the build
import { readProducts } from './db';

export async function getProducts() {
  return readProducts();
}
== wrong app/shop/page.jsx | caching is in place, but the cookie is still read at the top of the page
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getProducts } from '../../lib/products';

export default async function Page() {
  const name = (await cookies()).get('name')?.value ?? 'guest';
  const products = await getProducts();

  return (
    <main>
      <h1>Shop</h1>
      <p>Hello, {name}</p>
      <ul>{products.map((p) => <li key={p}>{p}</li>)}</ul>
      <Link href="/about">About</Link>
    </main>
  );
}
== tests
test('the greeting and both products show', async () => {
  await screen.findByText('Hello, guest');
  await screen.findByText('Dry bag');
});
test('the products are read once for two visits', async () => {
  await screen.findByText('Dry bag');
  await user.click(screen.getByRole('link', { name: 'About' }));
  await user.click(await screen.findByRole('link', { name: 'Back' }));
  await screen.findByText('Dry bag');
  expect(logs().filter((line) => line === 'database read')).toHaveLength(1);
});
test('the build can prepare the page ahead of time', async () => {
  expect(await prerenders('/shop')).toBeNull();
});
== hint
Deal with one part at a time. Which is shared, and which is personal?
== hint
`'use cache'` goes in `getProducts`. The cookie moves into a `Greeting` component inside `<Suspense>`.
== why
Heading in the shell, list cached and in the shell, greeting streamed. Each part waits only for what it needs.
@end

@ask
? Does reading a cookie make the whole page dynamic?
Not with Cache Components. Only the part inside the nearest `<Suspense>` around that read waits for the request.
? How do I see what was prerendered?
Run `next build` on your own machine. Its output marks each route, and a blocking read stops it with an error.
@end

@card What goes into the static shell in place of a part that reads a cookie? :: Its <code>&lt;Suspense&gt;</code> fallback.
@card A page shows a <code>node:sqlite</code> query with no cache and no request data. When does the query run? :: At build time, once.
@card A component needs a fresh random value. What goes before it? :: <code>await io()</code> or <code>await connection()</code>, inside <code>&lt;Suspense&gt;</code>.
