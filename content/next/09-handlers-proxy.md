---
title: Route handlers and proxy
goal: Answer outside callers with route handlers, verify a webhook, and redirect early with proxy.js.
min: 20
v: 2
needs: next/server-functions, js/async
---
The kayak shop now has callers that aren't its own pages. A hotel wants the list of tours on its website. A payment company wants to say that a booking has been paid.

@pic Who can use what
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="20" width="160" height="44" rx="8"/>
  <text x="90" y="47">your own pages</text>
  <rect class="box" x="10" y="82" width="160" height="44" rx="8"/>
  <text x="90" y="109">hotel website</text>
  <rect class="box" x="10" y="144" width="160" height="44" rx="8"/>
  <text x="90" y="171">payment company</text>
  <rect class="good" x="290" y="20" width="160" height="44" rx="8"/>
  <text x="370" y="47">server functions</text>
  <rect class="mark" x="290" y="113" width="160" height="44" rx="8"/>
  <text x="370" y="140">fixed addresses</text>
  <path d="M170 42h120"/>
  <path d="M170 104L290 128M170 166L290 144"/>
</svg>
== alt
Your own pages use server functions. The hotel website and the payment company need fixed addresses.
@end

Your pages read the database directly and change it with server functions. Other programs can't use either. They need an address that stays put and speaks **HTTP**, the language browsers and servers already use.

@quiz Why can't the hotel's programmer use your server function?
+ Next.js makes up its address, and it can change with each build | Right. Your own pages are rebuilt along with it. The hotel's code was written months ago and can't follow.
- Server functions only run in the browser | They run on the server.
- The hotel would need to install React | Calling an address doesn't need React. There's no stable address to call.
@end

## A file that answers requests

A program talks to your server with a **request**, and gets a **response** back. Here is what a request is made of.

@anatomy http A request from the hotel's website
GET /api/tours?area=north HTTP/1.1
Accept: application/json
== part GET :: Method | What kind of thing is asked. `GET` reads, `POST` sends something.
== part /api/tours :: Path | Where.
== part area=north :: Query | Extra detail, after the `?`.
== part Accept: application/json :: Header | A named note about the request. A request can also carry a **body**, the data sent with it.
@end

The response carries headers, a body and a **status** number. The number is what a calling program checks first.

| Status | Meaning |
|---|---|
| 200, 201 | it worked, or it worked and something was created |
| 400 | the request is wrong |
| 401 | I don't know who you are |
| 404 | nothing at this address |
| 405 | this address doesn't take that method |

### Write the handler

In the App Router, a file named `route.js` answers requests for its folder's address. It's called a **route handler**.

@word route handler, route handlers :: A `route.js` file whose functions answer requests sent to that address.

@rule Route handlers
1. Export one function per method you accept: `GET`, `POST`, `PUT`, `PATCH` or `DELETE`. A method with no export gets 405.
2. The function receives a `Request` and returns a `Response`, both standard web objects. `await request.text()` or `.json()` reads the body, `request.headers.get(name)` reads a header.
3. In a folder like `[id]`, the second argument holds `params`, a promise: `const { id } = await params;`.
4. One folder can't have both a `route.js` and a `page.jsx`.
@end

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
If both ends are your Next.js app, you rarely need a route. Add one when someone else is calling.
@end

In this exercise `toursIn(area)` returns the matching tours, and `request.nextUrl.searchParams` reads the query.

@web next An endpoint for a partner
A hotel's website lists your tours. Make `GET /api/tours?area=north` return `{ tours: [...] }` for that area, and answer `400` with `{ error: '...' }` when `area` is missing. No screen uses it, so the checks call it directly.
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
`request.nextUrl.searchParams.get('area')` reads the query, the part after `?`.
== hint
The second argument of `Response.json` sets the status: `{ status: 400 }`.
== why
The status is what a calling program checks first.
@end

## Check who sent it

A **webhook** is a request another service sends you when something happens. Its address is public, so anyone can send "booking 1 is paid".

@word webhook, webhooks :: A request another service sends to your server when something happens on its side, such as a payment.

The sender computes an **HMAC**, a fingerprint made from the body and a secret you both hold, and puts it in a header. You compute it again and compare before believing a word.

@word HMAC :: A fingerprint of a message that can only be made by someone who holds the secret key.

@pic Both sides do the same sum
<svg viewBox="0 0 460 190">
  <text class="soft" x="110" y="20">the sender</text>
  <text class="soft" x="350" y="20">your server</text>
  <rect class="box" x="20" y="34" width="180" height="46" rx="8"/>
  <text x="110" y="62">secret + body</text>
  <rect class="box" x="260" y="34" width="180" height="46" rx="8"/>
  <text x="350" y="62">secret + body</text>
  <path d="M110 80v28M350 80v28"/>
  <rect class="main" x="20" y="108" width="180" height="42" rx="8"/>
  <text class="code" x="110" y="134">1732032f…</text>
  <rect class="main" x="260" y="108" width="180" height="42" rx="8"/>
  <text class="code" x="350" y="134">1732032f…</text>
  <path d="M200 129h60"/>
  <text x="230" y="122">=?</text>
  <text class="soft" x="230" y="178">no secret, no matching value</text>
</svg>
== alt
The sender and your server each compute a value from the secret and the body. Your server accepts the message only if they match.
@end

### Sign the exact text

The fingerprint is of the **raw** body, the exact characters that arrived. Even a change of spacing gives a different result.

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
Parsing and writing again changes the spaces. A fingerprint of the new text won't match one made from the old, so check the exact text that arrived and parse it afterwards.
@end

Node's `node:crypto` module has the two tools you need. `createHmac` makes the fingerprint. `timingSafeEqual` compares two buffers (`Buffer.from(text)`) of equal length.

@anatomy js Making the fingerprint
createHmac('sha256', secret).update(body).digest('hex');
== part 'sha256' :: Method | The kind of fingerprint.
== part secret :: Key | The secret you and the sender share.
== part update(body) :: Input | The raw text to fingerprint.
== part digest('hex') :: Output | The result, written as hexadecimal characters.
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
== wrong app/api/webhooks/payment/route.js | signing a re-written copy of the body instead of the text that arrived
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
`timingSafeEqual` takes the same time whether the first or last character differs, so a guesser learns nothing from how long you took.
@end

## The same event, twice

A genuine signature can still be unwelcome. Someone who captured a request can send it again. Senders also retry when your answer gets lost.

So two more checks go in: how old the request is, and whether you've handled this event before. The sender signs the time together with the body.

@walk text One payment, delivered twice
== step
| row Events seen:
| row Receipts:
Event `ev_7` arrives. Read the raw text of the body first.
== step
The timestamp header is from a few seconds ago, inside the 5 minutes we allow. An old captured request would stop here.
== step
The HMAC of `timestamp.body` matches the signature header, compared in constant time. Now the JSON can be parsed.
== step
| row Events seen: ev_7
| row Receipts: booking 1
`ev_7` isn't in the table of seen events. Record it, send the receipt and answer 200.
== step
| ask: The sender missed that answer and sends ev_7 again. What should happen? :: Answer 200 and do nothing else | Answer 401 | Send a second receipt
| row Events seen: ev_7
| row Receipts: booking 1
The ID is already there. A 2xx answer tells the sender to stop retrying, and nothing is done twice.
@end

In the exercise, `verify(text, signature)` does the comparison you just wrote, and `addReceipt(booking)` adds one receipt.

@web next A repeat changes nothing
The signature check is done. Each paid event must add **one** receipt however often it arrives, and a request whose `x-timestamp` (in seconds) is more than 300 seconds old must get `401`.
== file app/api/webhooks/payment/route.js
import { verify } from '../../../../lib/sign';
import { addReceipt } from '../../../../lib/store';

export async function POST(request) {
  const body = await request.text();
  const time = request.headers.get('x-timestamp') ?? '';
  const signature = request.headers.get('x-signature') ?? '';
  if (!verify(`${time}.${body}`, signature)) return Response.json({ error: 'bad signature' }, { status: 401 });

  const event = JSON.parse(body);
  addReceipt(event.booking);
  return Response.json({ received: true });
}
== lock lib/sign.js
import { createHmac, timingSafeEqual } from 'node:crypto';

export const sign = (text) => createHmac('sha256', 'whsec_test_kayak').update(text).digest('hex');
export function verify(text, given) {
  const expected = sign(text);
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
== lock lib/store.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table events (id text primary key);
  create table receipts (booking integer);
`);
export const addReceipt = (booking) => db.prepare('insert into receipts values (?)').run(booking);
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
import { verify } from '../../../../lib/sign';
import { addReceipt, db } from '../../../../lib/store';

export async function POST(request) {
  const body = await request.text();
  const time = request.headers.get('x-timestamp') ?? '';
  const signature = request.headers.get('x-signature') ?? '';
  const age = Date.now() / 1000 - Number(time);
  if (!time || !(age < 300)) return Response.json({ error: 'too old' }, { status: 401 });
  if (!verify(`${time}.${body}`, signature)) return Response.json({ error: 'bad signature' }, { status: 401 });

  const event = JSON.parse(body);
  const added = db.prepare('insert or ignore into events (id) values (?)').run(event.id);
  if (added.changes > 0) addReceipt(event.booking);
  return Response.json({ received: true });
}
== wrong app/api/webhooks/payment/route.js | checking the age but not remembering which events were handled
import { verify } from '../../../../lib/sign';
import { addReceipt } from '../../../../lib/store';

export async function POST(request) {
  const body = await request.text();
  const time = request.headers.get('x-timestamp') ?? '';
  const age = Date.now() / 1000 - Number(time);
  if (!(age < 300)) return Response.json({ error: 'too old' }, { status: 401 });
  if (!verify(`${time}.${body}`, request.headers.get('x-signature') ?? '')) return Response.json({ error: 'bad' }, { status: 401 });
  addReceipt(JSON.parse(body).booking);
  return Response.json({ received: true });
}
== wrong app/api/webhooks/payment/route.js | remembering events but accepting a request of any age
import { verify } from '../../../../lib/sign';
import { addReceipt, db } from '../../../../lib/store';

export async function POST(request) {
  const body = await request.text();
  const time = request.headers.get('x-timestamp') ?? '';
  if (!verify(`${time}.${body}`, request.headers.get('x-signature') ?? '')) return Response.json({ error: 'bad' }, { status: 401 });
  const event = JSON.parse(body);
  if (db.prepare('insert or ignore into events (id) values (?)').run(event.id).changes > 0) addReceipt(event.booking);
  return Response.json({ received: true });
}
== tests
const send = async (id, secondsAgo) => {
  const { sign } = await load('lib/sign.js');
  const time = String(Math.floor(Date.now() / 1000) - secondsAgo);
  const body = JSON.stringify({ id, booking: 1 });
  return api.post('/api/webhooks/payment', body, { 'x-timestamp': time, 'x-signature': sign(`${time}.${body}`) });
};
test('a new event adds one receipt', async () => {
  expect((await send('ev_1', 5)).status).toBe(200);
  expect(db('select count(*) as n from receipts')).toEqual([{ n: 1 }]);
});
test('the same event again is accepted and adds nothing', async () => {
  await send('ev_2', 5);
  expect((await send('ev_2', 2)).status).toBe(200);
  expect(db('select count(*) as n from receipts')).toEqual([{ n: 1 }]);
});
test('a ten minute old request is refused', async () => {
  expect((await send('ev_3', 600)).status).toBe(401);
  expect(db('select count(*) as n from receipts')).toEqual([{ n: 0 }]);
});
== hint
`Date.now() / 1000` is the time now in seconds. Subtract the header's number to get the age.
== hint
`insert or ignore into events (id) values (?)` adds nothing for an ID that's there. The result's `changes` tells you which happened.
== why
The `primary key` makes the database do the check and the record in one step, so two copies arriving together can't both pass. In a real app, put that insert and the work in one **transaction**, a group of writes that all happen or none do, so a failure halfway lets the retry try again. A provider's own library usually checks signature and time for you.
@end

## Proxy, before the page

`proxy.js`, at the top of the project, runs before a request reaches any route. It's the place for a quick redirect. Until Next.js 16 the file was called `middleware.js`.

@word ~proxy :: A file, `proxy.js`, whose function runs before matching requests reach a page or a route.

@flow A stranger opens /account
== between Browser | proxy.js | Page
== steps
1 > 2 `GET /account`
2 . no `session` cookie
2 > 1 go to `/login`
1 > 2 `GET /login`
2 > 3 let it through
3 > 1 the sign-in form
@end

@rule What proxy can do
1. There's one file. It exports a function named `proxy` and may export `config.matcher`, the paths it runs for. With no matcher it runs for everything.
2. `NextResponse.redirect(url)` sends the browser elsewhere. The address bar **changes**.
3. `NextResponse.rewrite(url)` answers with another route's content. The address bar **stays**.
4. `NextResponse.next()` lets the request continue, and can add headers on the way.
5. In a matcher, `:name` stands for one path segment, and `:name*` for any number of them, including none.
@end

So `/account/:path*` catches `/account` and `/account/bookings/7`, and not `/accounts`.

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
== wrong proxy.js | rewriting, which shows the sign-in form while the address still says /account
import { NextResponse } from 'next/server';

export function proxy(request) {
  if (!request.cookies.has('session')) {
    return NextResponse.rewrite(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*'],
};
== tests
test('a stranger is sent to sign in', async () => {
  await user.click(screen.getByRole('link', { name: 'My account' }));
  await screen.findByRole('heading', { name: 'Sign in' });
  await waitFor(() => expect(location.pathname).toBe('/login'));
});
test('after signing in, the account opens', async () => {
  await user.click(screen.getByRole('link', { name: 'My account' }));
  await user.click(await screen.findByRole('button', { name: /sign in/i }));
  await screen.findByRole('heading', { name: 'Your bookings' });
  await waitFor(() => expect(location.pathname).toBe('/account'));
});
== hint
`request.cookies.has('session')` tells you whether the cookie is there.
== hint
`NextResponse.redirect(new URL('/login', request.url))`. The address has to be absolute.
== why
This checks only that a cookie exists, not that it's real. Anyone can make a cookie called `session`. It's a shortcut for visitors, and the real check stays next to the data.
@end

### Keep it light

Proxy sits in front of every matched request, including the ones `<Link>` makes ahead of a click. Keep it to what's in the request: no slow lookups, and no `'use cache'` there.

It also isn't a lock. A changed matcher or a moved function can slip past it, so the real permission check stays next to the data.

@ask
? A team protects `/admin` only with `proxy.js`. What's wrong with that?
Proxy is a convenience for visitors. Server functions and data need their own checks, since a changed matcher or a moved function can get round the proxy.
? Is `middleware.js` gone?
It's deprecated in Next.js 16. Rename it to `proxy.js` and the function to `proxy`. Old projects still have it.
? Does a route handler's `GET` run every time?
If it reads the request, yes. With Cache Components on, a `GET` that only does synchronous work, such as a `node:sqlite` query, can be run once at build time, like a page. `await connection()` stops that.
@end

@card When do you need a route handler? :: When something outside your app calls you, such as a webhook or a partner's site.
@card What is checked before a webhook is acted on? :: Its age, its signature over the raw text, and that its ID hasn't been handled.
@card Redirect or rewrite: which changes the address bar? :: Redirect. A rewrite shows other content at the same address.
