---
title: Route handlers and proxy
goal: Answer outside callers with route handlers, verify a webhook, and redirect early with proxy.js.
min: 18
needs: next/server-functions, js/async
---
Your own pages can read the database directly and change it with server functions. Other programs can't use either. A partner's website, a phone app or a payment company needs an address that speaks HTTP. That's a **route handler**: a `route.js` file that exports functions named after methods.

```js
export async function GET(request) {
  return Response.json({ ok: true });
}
```

A folder can have a `route.js` or a `page.jsx`, never both.

@sort What would you write?
== buckets
Server component
Server function
Route handler
== items
1 Show your own list of bookings on a page | Call the database while drawing.
2 The Cancel button on that page | A change made by your own interface.
3 A payment company telling you a payment cleared | An outside system needs a URL.
3 A calendar feed that other apps subscribe to | They request a file over HTTP.
2 Saving a profile form | A form's `action`.
== why
If both ends are your Next.js app, you rarely need an API. Add one when someone else is calling.
@end

@web next An endpoint for a partner
A hotel's website lists your tours. Make `GET /api/tours?area=north` return `{ tours: [...] }` for that area, and answer `400` with `{ error: '...' }` when `area` is missing. No screen uses it yet, so the checks call it directly.
== file app/api/tours/route.js
export async function GET(request) {
  return Response.json({});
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
  return <a href="/api/tours?area=north">North tours feed</a>;
}
== lock lib/tours.js
const tours = [
  { id: 1, name: 'Sea caves', area: 'north' },
  { id: 2, name: 'Estuary dawn', area: 'south' },
  { id: 3, name: 'Puffin rocks', area: 'north' },
];
export const toursIn = (area) => tours.filter((t) => t.area === area);
== solve app/api/tours/route.js
import { toursIn } from '../../../lib/tours';

export async function GET(request) {
  const area = request.nextUrl.searchParams.get('area');
  if (!area) {
    return Response.json({ error: 'Add ?area=' }, { status: 400 });
  }
  return Response.json({ tours: toursIn(area) });
}
== wrong app/api/tours/route.js | answering 200 with an error inside, which callers will treat as success
import { toursIn } from '../../../lib/tours';

export async function GET(request) {
  const area = request.nextUrl.searchParams.get('area');
  if (!area) return Response.json({ error: 'Add ?area=' });
  return Response.json({ tours: toursIn(area) });
}
== tests
test('returns the tours in the area asked for', async () => {
  const res = await api.get('/api/tours?area=north');
  expect(res.status).toBe(200);
  expect(res.data.tours.map((t) => t.name)).toEqual(['Sea caves', 'Puffin rocks']);
});
test('a missing area is a 400 with an error', async () => {
  const res = await api.get('/api/tours');
  expect(res.status).toBe(400);
  expect(res.data.error).toBeTruthy();
});
== hint
`request.nextUrl.searchParams.get('area')` reads the query.
== hint
The second argument of `Response.json` sets the status: `{ status: 400 }`.
== why
The status code is what a calling program checks first.
@end

## Webhooks

A **webhook** is a request another service sends you when something happens. Its address is public, so anyone can send "booking 1 is paid". The sender signs the body with a secret you both hold, and you check the signature before believing a word.

@predict js Same event, different text. What prints?
const sent = '{"booking": 1,  "paid": true}';
const rewritten = JSON.stringify(JSON.parse(sent));
console.log(sent === rewritten);
console.log(rewritten);
== options
true\n{"booking": 1,  "paid": true}
false\n{"booking":1,"paid":true}
true\n{"booking":1,"paid":true}
== output
false
{"booking":1,"paid":true}
== why
Parsing and writing again changes spaces, so the signature of the new text won't match. Verify the exact text that arrived, then parse it.
@end

@web next Check the signature
The header `x-signature` should be the HMAC-SHA256 of the **raw body**, written as hex, using `WEBHOOK_SECRET`. Answer `401` when it isn't, and change nothing. When it is, mark that booking paid.
== file app/api/webhooks/payment/route.js
import { markPaid } from '../../../../lib/bookings';

export async function POST(request) {
  const event = await request.json();
  if (event.status === 'paid') markPaid(event.booking);
  return Response.json({ received: true });
}
== lock .env
WEBHOOK_SECRET=whsec_test_kayak
== lock lib/bookings.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bookings (id integer primary key, paid integer not null default 0);
  insert into bookings (id) values (1), (2);
`);
export const markPaid = (id) => db.prepare('update bookings set paid = 1 where id = ?').run(id);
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
  return <p>Payment webhooks arrive at /api/webhooks/payment</p>;
}
== solve app/api/webhooks/payment/route.js
import { createHmac, timingSafeEqual } from 'node:crypto';
import { markPaid } from '../../../../lib/bookings';

export async function POST(request) {
  const body = await request.text();
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET).update(body).digest('hex');
  const given = request.headers.get('x-signature') ?? '';

  const same =
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!same) return Response.json({ error: 'bad signature' }, { status: 401 });

  const event = JSON.parse(body);
  if (event.status === 'paid') markPaid(event.booking);
  return Response.json({ received: true });
}
== wrong app/api/webhooks/payment/route.js | signing a re-written copy of the body instead of the bytes that arrived
import { createHmac } from 'node:crypto';
import { markPaid } from '../../../../lib/bookings';

export async function POST(request) {
  const event = await request.json();
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET).update(JSON.stringify(event)).digest('hex');
  if (request.headers.get('x-signature') !== expected) return Response.json({ error: 'bad' }, { status: 401 });
  markPaid(event.booking);
  return Response.json({ received: true });
}
== wrong app/api/webhooks/payment/route.js | only checking that a signature header exists
import { markPaid } from '../../../../lib/bookings';

export async function POST(request) {
  if (!request.headers.get('x-signature')) return Response.json({ error: 'bad' }, { status: 401 });
  const event = await request.json();
  markPaid(event.booking);
  return Response.json({ received: true });
}
== tests
test('a correctly signed event marks the booking paid', async () => {
  const res = await api.post('/api/webhooks/payment', '{"booking": 1, "status": "paid"}', {
    'x-signature': '1732032f97d30ae51d63d8b700e275a385a4df82270f9c41c61e5157d4552fb5',
  });
  expect(res.status).toBe(200);
  expect(db('select paid from bookings where id = 1')).toEqual([{ paid: 1 }]);
});
test('a forged event is refused and changes nothing', async () => {
  const res = await api.post('/api/webhooks/payment', '{"booking": 2, "status": "paid"}', {
    'x-signature': '0000000000000000000000000000000000000000000000000000000000000000',
  });
  expect(res.status).toBe(401);
  expect(db('select paid from bookings where id = 2')).toEqual([{ paid: 0 }]);
});
== hint
Read `await request.text()` first. Sign that exact string, then `JSON.parse` it.
== hint
`createHmac('sha256', secret).update(body).digest('hex')` from `node:crypto`. Compare with `timingSafeEqual` after checking the lengths match.
== why
`timingSafeEqual` takes the same time whether the first or last character differs, so a guesser learns nothing. Real providers ship a helper that also checks a timestamp, so use it. They can also send one event twice, so make handling it twice harmless.
@end

## Proxy, before the page

`proxy.js`, at the top of the project, runs before a request reaches any page. Until Next.js 16 it was called middleware. Use it for quick decisions such as redirects, using only what's in the request. `matcher` limits which addresses it runs for.

@web next Send strangers to sign in
Visitors without a `session` cookie who open `/account` should land on `/login`. Signed-in visitors should see the account.
== file proxy.js
import { NextResponse } from 'next/server';

export function proxy(request) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*'],
};
== lock app/layout.jsx
import Link from 'next/link';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/">Home</Link> <Link href="/account">My account</Link></nav>
        {children}
      </body>
    </html>
  );
}
== lock app/page.jsx
export default function Page() {
  return <h1>Harbour Kayaks</h1>;
}
== lock app/login/page.jsx
import { signIn } from '../actions';

export default function LoginPage() {
  return (
    <form action={signIn}>
      <h1>Sign in</h1>
      <button>Sign in as demo guest</button>
    </form>
  );
}
== lock app/actions.js
'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function signIn() {
  (await cookies()).set('session', 'demo', { httpOnly: true });
  redirect('/account');
}
== lock app/account/page.jsx
export default function AccountPage() {
  return <h1>Your bookings</h1>;
}
== solve proxy.js
import { NextResponse } from 'next/server';

export function proxy(request) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*'],
};
== wrong proxy.js | redirecting everyone, including people who have signed in
import { NextResponse } from 'next/server';

export function proxy(request) {
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/account/:path*'],
};
== tests
test('a stranger is sent to sign in', async () => {
  await user.click(screen.getByRole('link', { name: 'My account' }));
  await screen.findByRole('heading', { name: 'Sign in' });
  expect(location.pathname).toBe('/login');
});
test('after signing in, the account opens', async () => {
  await user.click(screen.getByRole('link', { name: 'My account' }));
  await user.click(await screen.findByRole('button', { name: /sign in/i }));
  await screen.findByRole('heading', { name: 'Your bookings' });
  expect(location.pathname).toBe('/account');
});
== hint
`request.cookies.has('session')` tells you whether the cookie is there.
== hint
`NextResponse.redirect(new URL('/login', request.url))`. The address has to be absolute.
== why
This checks only that a cookie exists, not that it's real. Anyone can make a cookie called `session`. It's a shortcut for visitors, and the real check stays next to the data.
@end

@quiz A team protects `/admin` only with `proxy.js`. What's the best reason to change that?
- Proxy can't read cookies | It can, through `request.cookies`.
+ Server functions and data need their own checks, since a changed matcher or a moved function can slip past the proxy | Right. Treat the proxy as a convenience and put the real check where the data is read or written.
- Proxy only runs in development | It runs in production.

@end

@ask
? Is `middleware.js` gone?
It's deprecated in Next.js 16. Rename it to `proxy.js` and the function to `proxy`. Old projects still have it.
? Can I query the database in proxy?
You can, but it runs before every matched request, including prefetches of links. Keep it to what's in the request.
? Does a route handler's `GET` run every time?
If it reads the request, yes. With Cache Components on, a `GET` that only does synchronous work, such as a `node:sqlite` query, can be run once at build time, like a page. `await connection()` stops that.
@end

@card When do you need a route handler? :: When something outside your app calls you, such as a webhook or a partner's site.
@card How do you verify a webhook? :: Sign the raw body with the shared secret and compare it with the signature header, before trusting anything in it.
@card What was `proxy.js` called before Next.js 16? :: `middleware.js`.
