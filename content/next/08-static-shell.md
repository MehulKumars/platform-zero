---
title: Ready before anyone asks
goal: Split a page into parts made at build time, parts cached for everyone and parts made for each request.
min: 28
v: 2
needs: next/caching, next/data-streaming
checkpoint: yes
---
A kayak shop's product page has a heading, a price list that changes now and then, and "Hello Mira, 2 items in your basket". Only the last one depends on who's asking.

@pic One page, three kinds of part
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="12" width="270" height="186" rx="10"/>
  <rect class="good" x="26" y="28" width="238" height="42" rx="6"/>
  <text x="145" y="54">Sea kayaks</text>
  <rect class="main" x="26" y="80" width="238" height="56" rx="6"/>
  <text x="145" y="113">price list</text>
  <rect class="mark" x="26" y="146" width="238" height="40" rx="6"/>
  <text x="145" y="171">Hello Mira, 2 items</text>
  <text class="start soft" x="296" y="54">same for all</text>
  <text class="start soft" x="296" y="113">now and then</text>
  <text class="start soft" x="296" y="171">only Mira's</text>
</svg>
== alt
A page with a heading that's the same for everyone, a price list that changes now and then, and a greeting that depends on the visitor.
@end

If Mira waits for all three to be made on every visit, the server redoes work whose answer it already had.

@quiz Which part can't be made before Mira arrives?
+ The greeting | Right. It names her and counts her basket, so it needs to know who's asking.
- The heading | It says the same to everyone, so it can be made any time.
- The price list | It changes now and then, but it's the same for every visitor.
@end

## What if the build did the early work?

With `cacheComponents` on (new apps have it), `next build` runs your pages ahead of time. It saves whatever it can finish without a visitor. That saved part is the **static shell**. It's sent the moment someone asks, and the rest streams into its gaps.

@word ~static shell, shell, static shells :: The part of a page that was finished at build time and can be sent at once, with gaps where the rest streams in.

@flow The build, then a visit
== between Build | Server | Mira
== steps
1 . runs your pages
1 > 2 saves the shell
3 > 2 asks for the page
2 > 3 sends the shell at once
2 . makes her greeting
2 > 3 streams it into the gap
@end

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

## What goes into the shell

For every component, the build asks one thing: can I finish this with nobody visiting?

@rule Where each part of a page ends up
| What the component does | When it runs | In the shell? |
|---|---|---|
| Pure work: fixed markup, arithmetic, imported data | at build | yes |
| Synchronous reads, such as `readFileSync` or a `node:sqlite` query | at build | yes |
| Awaits a `'use cache'` function that needs no request data | at build, then as `cacheLife` says | yes |
| Awaits uncached data, or `cookies()`, `headers()`, `params`, `searchParams` | at each request | no. It must be inside `<Suspense>`, and the **fallback** is in the shell |
@end

If something in the last row is awaited outside every `<Suspense>`, the build has nothing to show in that place. Next.js reports a **blocking route** error.

### Three piles for one page

@walk text Sorting the `/tours` page
The page has four parts.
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

### Two things that surprise people

A query with a synchronous driver, such as `node:sqlite`, runs **once, at build**. The page shows the rows as they were then.

And `<Suspense>` doesn't make anything run per request. It only says what to show while its contents aren't ready.

@why Why a shell at all
A finished piece of HTML can be kept on servers close to visitors, called a CDN, and sent with no work. Older setups made you choose for a whole page: fast and shared, or personal and slow. Splitting at `<Suspense>` boundaries lets one response be both. The price is that you say, part by part, what may be prepared and what must wait.
@end

## Push the await down

Only the component that waits, and everything it would have drawn, drops out of the shell. So where you write `await` decides how much is left.

@pic The same layout, with the await in two places
<svg viewBox="0 0 460 190">
  <text class="soft" x="115" y="20">await at the top</text>
  <text class="soft" x="345" y="20">await lower down</text>
  <rect class="bad" x="20" y="34" width="190" height="144" rx="10"/>
  <text x="115" y="62">layout waits</text>
  <rect class="box" x="40" y="78" width="150" height="36" rx="6"/>
  <text x="115" y="101">shop name</text>
  <rect class="box" x="40" y="124" width="150" height="36" rx="6"/>
  <text x="115" y="147">tour number</text>
  <rect class="box" x="250" y="34" width="190" height="144" rx="10"/>
  <text x="345" y="62">layout</text>
  <rect class="good" x="270" y="78" width="150" height="36" rx="6"/>
  <text x="345" y="101">shop name</text>
  <rect class="mark" x="270" y="124" width="150" height="36" rx="6"/>
  <text x="345" y="147">number waits</text>
</svg>
== alt
When the whole layout waits, nothing inside it can be prepared. When only the small part that needs the number waits, the rest is ready.
@end

You don't need to await a promise only to pass it on. Hand it down, and let the component that needs the value wait for it:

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

### When you know the addresses

Export `generateStaticParams` from the page or layout, returning a list such as `[{ id: '1' }, { id: '2' }]`. The build then prerenders each of those, which means it makes them ahead of time.

An address that isn't listed gets a general shell first. Next.js can then cache the finished page for later visitors.

With `partialPrefetching` on, a `<Link>` fetches the shared shell before the click, so the next screen appears at once.

## Values that differ each time

`Math.random()`, `Date.now()` and `crypto.randomUUID()` give a new answer on each call. At build time there's one call, so a "current time" baked into the shell never moves.

@pic One call at build, the same answer for everyone
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="45" width="130" height="60" rx="10"/>
  <text x="75" y="70">build, 09:00</text>
  <text class="code" x="75" y="92">Date.now()</text>
  <path d="M140 75h40"/>
  <rect class="main" x="180" y="45" width="100" height="60" rx="10"/>
  <text x="230" y="80">"09:00"</text>
  <path d="M280 75L330 30M280 75h50M280 75l50 45"/>
  <rect class="box" x="330" y="10" width="120" height="36" rx="8"/>
  <text x="390" y="33">at 11:00</text>
  <rect class="box" x="330" y="57" width="120" height="36" rx="8"/>
  <text x="390" y="80">at 15:00</text>
  <rect class="box" x="330" y="104" width="120" height="36" rx="8"/>
  <text x="390" y="127">next week</text>
</svg>
== alt
The time is read once at build and saved. Visitors at 11:00, 15:00 and a week later all see 09:00.
@end

Next.js makes you say which you meant.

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

## Mix all three

Now the shop page from the start, in small. It has one part of each kind, and the build has to accept it.

@pic What `/shop` has to show
<svg viewBox="0 0 460 190">
  <rect class="good" x="10" y="12" width="270" height="42" rx="8"/>
  <text x="145" y="38">heading</text>
  <rect class="mark" x="10" y="64" width="270" height="42" rx="8"/>
  <text x="145" y="90">greeting from a cookie</text>
  <rect class="main" x="10" y="116" width="270" height="62" rx="8"/>
  <text x="145" y="152">product list</text>
  <text class="start soft" x="296" y="38">fixed</text>
  <text class="start soft" x="296" y="90">each request</text>
  <text class="start soft" x="296" y="152">read once, shared</text>
</svg>
== alt
A fixed heading, a greeting made for each request, and a product list read once and shared by everyone.
@end

In the files, `readProducts()` in `lib/db.js` reads the database and logs a line each time, so you can tell how often it ran.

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
