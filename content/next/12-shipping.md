---
title: Build, check and deploy
goal: Release an app, and know which features your host has to support.
min: 30
needs: next/static-shell, next/sign-in
---
A booking app works on your laptop. You started it with `next dev`, which is made for writing code: it compiles each page when you first open it, shows errors on screen and updates as you save.

Visitors get something else. `next build` prepares the whole app for production, and `next start` serves what the build made. A **production** app is the one real people use. To **deploy** is to put a new build there.

| Command | What it does | When |
|---|---|---|
| `next dev` | Compiles on demand, detailed errors, no prerendering for real visitors | While writing |
| `next build` | Compiles everything, checks TypeScript, prerenders what it can, prints a route table | Before every release |
| `next start` | Serves the output of the last build | In production |

The build also checks every route at once. It tries to prerender each page, and with caching turned on (`cacheComponents`), one that reads a cookie outside `<Suspense>` stops the build. `next dev` shows that error too, but only for pages you happen to open.

## Read the route table

At the end, the build lists your routes with a symbol beside each. Here is a sample, written by us in the format the Next.js documentation shows, for an app with caching turned on (`cacheComponents`):

```
Route (app)              Revalidate  Expire
┌ ○ /
├ ○ /classes                    15m      1y
├ ◐ /classes/[id]
├ ◐ /my
└ ƒ /api/payments

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand
```

`○` means the whole page was made at build time. `◐` means a static shell was made, and the rest streams in for each request. `ƒ` means nothing was prepared and the work happens when a request arrives. `Revalidate` is how often the cached data on a route is refreshed, and `Expire` is how old it may get before a visitor has to wait for a fresh copy.

@quiz In the sample, suppose `/` is meant to greet each signed-in member by name, yet it shows `○`. What has happened?
- The symbol is wrong until `next start` runs | The table reports what the build really produced.
+ The page was built once, without the greeting that depends on the visitor | Right. A `○` page is the same HTML for everyone, so the per-person part isn't being read per request. Look at where the greeting gets its name.
- `○` means the greeting streams in later | That's `◐`, a static shell with parts that stream.
- Static pages still run your server code for each visitor | A fully static page was rendered ahead of time.
@end

Read this table after each build. It's the quickest way to notice that a page you meant to be fast became `ƒ`, or that a personal page became `○`.

## Settings that change between places

The same code runs on your laptop, on a test copy (often called **staging**) and in production, with a different database and different keys in each. Those values are **environment variables**: named settings given to a program from outside, read as `process.env.NAME`.

Locally you put them in `.env.local`, which stays out of version control. On a host you set them in its dashboard or configuration, and a value set there beats one in a file.

@rule When an environment variable is read
| Variable | Read | To change it |
|---|---|---|
| `NEXT_PUBLIC_...` | At **build** time. The text of the value is written into the JavaScript | Build again |
| Any other, in code that runs per request | At **run** time, on the server | Restart with the new value |
| Any other, in code that was prerendered | At build time, because that's when the code ran | Build again |

Only `NEXT_PUBLIC_` values are written into the browser's JavaScript, so never put a secret behind that prefix.
@end

@predict js A model of one build that is tested, then started unchanged on the live server. What prints?
const env = { NEXT_PUBLIC_PAY_URL: 'https://test.pay.example', DB_PASSWORD: 'test-pw' };

// next build
const written = env.NEXT_PUBLIC_PAY_URL;
const browserCode = () => written;
const serverCode = () => env.DB_PASSWORD;

// next start on the live server
env.NEXT_PUBLIC_PAY_URL = 'https://live.pay.example';
env.DB_PASSWORD = 'live-pw';
console.log(browserCode());
console.log(serverCode());
== options
https://live.pay.example\nlive-pw
https://test.pay.example\nlive-pw
https://test.pay.example\ntest-pw
== output
https://test.pay.example
live-pw
== why
The public value was copied into the browser's code during the build, so live customers would be sent to the test payment service. The password is looked up each time the server code runs. If you promote one build from staging to production, every `NEXT_PUBLIC_` value has to be right for both, or you build once for each.
@end

## Choose a host by what the app needs

Some of what you've used needs a server that runs while visitors browse.

| Option | What it is | Next.js features |
|---|---|---|
| Node.js server | A machine or service running `next start` | All |
| Docker container | The app and everything it needs, packed to run the same anywhere | All |
| Static export | `output: 'export'` writes plain files that any web host can serve | Limited |
| Adapters | A platform's own way of running Next.js | Varies, so check its list |

A static export has no server at request time. That rules out server functions, cookies, `proxy.js`, anything that reads the request, and refreshing pages after the build. It also can't currently be combined with `cacheComponents`.

@sort Can a static export do this job?
== buckets
A static export is enough
It needs a running server
== items
1 A portfolio whose pages change when you release a new version | Every page can be made at build time.
2 A booking form that saves through a server function | Someone has to run the function.
2 A dashboard that shows the signed-in member's bookings | It reads a cookie and private data for each request.
1 Product documentation with a search box that filters a list already in the page | The filtering happens in the visitor's browser.
2 A webhook that a payment company calls | It has to receive and check a request.
2 A redirect to sign-in done in `proxy.js` | The proxy runs on each request.
== why
Ask whether anything must happen **because a particular request arrived**. If nothing must, files are enough, and they're cheap and hard to break.
@end

## Two copies don't share a memory

Busy or important apps run as several **instances**: copies of the server, with a load balancer handing each request to one of them. A variable in one copy doesn't exist in the others.

@spot js This limits each address to 5 sign-in attempts. It passes on one server and lets people try 10 times on two. Which line?
== code
'use server';
const attempts = new Map(); //!!

export async function login(formData) {
  const email = String(formData.get('email'));  ~~ Reading the form is the same on any copy.
  const count = (attempts.get(email) ?? 0) + 1;  ~~ The arithmetic is fine. The trouble is where the number lives.
  attempts.set(email, count);
  if (count > 5) return { error: 'Too many attempts. Try later.' };  ~~ The limit is right, for the count this copy has seen.
  return signIn(formData);
}
== why
Each instance has its own `Map`, and it empties on every restart too. Counts, sessions and anything else that must be agreed on belong in a store that all copies read, such as the database or Redis (a database that keeps data in memory, often used for this).
@end

Next.js keeps some things per instance as well, so tell it to share them.

- **The cache.** By default it lives in each server's memory, so one copy can show the new price while another shows the old. Use `'use cache: remote'` with a cache handler that stores entries, and the record of which tags were cleared, somewhere shared.
- **The server function key.** Next.js encrypts values that a server function captures, with a key made at build time. Run the **same build** everywhere, or set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` when building, so that separate builds agree on it.

## The database changes first

A **migration** is a script that changes the database's tables, for example adding a column. During a release, old and new code run side by side for a while, and you may need to go back.

So run migrations that only add things **before** the new code. The old code can ignore a new column, as long as the column is optional or has a default, while new code that asks for a missing column fails. Remove or rename things in a later release, once nothing running uses them.

## Check before you release

- **Unit tests** call one function and check the answer. Your price rules and your data layer are good targets. Vitest is a common runner.
- **End-to-end tests** drive a real browser through a journey, such as signing in and booking. Playwright is a common tool. Run them against a build, not the dev server.

The Next.js documentation recommends end-to-end tests for `async` server components, because some unit test tools don't handle them fully. So move the thinking out of the component into a plain function, which is easy to test from any tool:

```js
import { test, expect } from 'vitest';
import { priceFor } from '../lib/price';

test('a week gets the discount', () => {
  expect(priceFor({ nights: 7, people: 1, member: false })).toBe(63);
});
```

@web next Pull the rule out and fix it
A campsite's price is worked out inside the page, and it has two bugs. Move it into `priceFor` in `lib/price.js` and use that from the page. The rules: €10 per person per night. Stays of 7 nights **or more** get 10% off. Members then get €5 off the total. A total is never below zero.
== file lib/price.js
// nights and people are numbers, member is true or false
export function priceFor({ nights, people, member }) {
  return 0;
}
== file app/page.jsx
export default async function Page({ searchParams }) {
  const { nights = '2', people = '2', member } = await searchParams;

  let total = nights * people * 10;
  if (nights > 7) total = total * 0.9;
  if (member) total = total - 5;

  return (
    <main>
      <h1>Pitch price</h1>
      <p>{nights} nights, {people} people</p>
      <p>Total: €{total}</p>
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
  return <p>Loading...</p>;
}
== url /?nights=7&people=2
== solve lib/price.js
export function priceFor({ nights, people, member }) {
  let total = nights * people * 10;
  if (nights >= 7) total = total * 0.9;
  if (member) total = total - 5;
  return Math.max(0, total);
}
== solve app/page.jsx
import { priceFor } from '../lib/price';

export default async function Page({ searchParams }) {
  const { nights = '2', people = '2', member } = await searchParams;
  const total = priceFor({ nights: Number(nights), people: Number(people), member: Boolean(member) });

  return (
    <main>
      <h1>Pitch price</h1>
      <p>{nights} nights, {people} people</p>
      <p>Total: €{total}</p>
    </main>
  );
}
== wrong lib/price.js | moving the code across with both bugs still in it
export function priceFor({ nights, people, member }) {
  let total = nights * people * 10;
  if (nights > 7) total = total * 0.9;
  if (member) total = total - 5;
  return total;
}
== wrong lib/price.js | taking the member's €5 off before the percentage
export function priceFor({ nights, people, member }) {
  let total = nights * people * 10;
  if (member) total = total - 5;
  if (nights >= 7) total = total * 0.9;
  return Math.max(0, total);
}
== tests
const price = async (nights, people, member = false) => (await load('lib/price.js')).priceFor({ nights, people, member });
test('a short stay is nights times people times 10', async () => {
  expect(await price(2, 2)).toBe(40);
  expect(await price(6, 2)).toBe(120);
});
test('seven nights already get the discount', async () => {
  expect(await price(7, 2)).toBeCloseTo(126);
});
test('a member gets 5 off after the discount', async () => {
  expect(await price(7, 2, true)).toBeCloseTo(121);
});
test('a total is never below zero', async () => {
  expect(await price(0, 2, true)).toBe(0);
});
test('the page shows the right price for a week', async () => {
  await screen.findByText(/€126/);
});
== hint
Test the edges of each rule in your head: exactly 7 nights, and a member with a total smaller than 5.
== hint
`>=` includes 7. `Math.max(0, total)` stops the total going below zero. In the page, turn the address values into numbers before calling the function.
== why
The function takes plain values and returns a number, so a test can try the edge cases in milliseconds without a browser. The page is left with reading the address and drawing, which one end-to-end test can cover.
@end

## A release, step by step

@walk text From commit to live
One release, in which a step fails and does its job.
== step
| row Steps: commit | checks | build | migrate | release | watch
| row Live: version 41
You push a commit. Version 41 keeps serving visitors while everything else happens.
== step
| row Passed: unit tests
| row Live: version 41
An automatic service runs the checks on every push. This is called continuous integration.
== step
| row Failed: next build
| ask: What do visitors see now? :: version 41, unchanged | an error page | half of version 42
A new page reads `cookies()` outside `<Suspense>`, and the build stops. Nothing has been released, so visitors are unaffected.
== step
| row Passed: unit tests | next build | end-to-end tests
You add the boundary and push again. This time the build finishes and a browser test signs in and books on a staging copy.
== step
| row Done: migration adds a column
| row Live: version 41
The database changes first. Version 41 ignores the new column and carries on.
== step
| row Live: version 42 | version 41 kept, ready to return
The same build that passed the tests is started. Keep the previous one, so that going back takes a minute rather than another build.
== step
| row Watch: errors | slow pages | bookings per hour
Look at real traffic for a while. If something is wrong, **roll back** (run version 41 again) first and investigate after. The added column can stay.
@end

Releases also happen when you haven't changed anything. The Next.js blog announced security fixes again and again from July to December 2026. Keep the version current, and have this whole path working before the day you need it in a hurry.

@chat A Friday deploy goes wrong
Ravi has just released the booking app, on two servers for the first time. Help him.
== goal
7
== script
[a] Ravi: Deployed at five. Some people get an error when they press Book. I'm about to start editing files on the live server.
> Put the previous build back first. Then find the cause without customers waiting. -> back (3) The damage stops now, and you can reproduce the fault on a test copy.
> Add some logging on the live server and restart until the cause shows up. -> dig (-2) Every restart interrupts people, and the live code no longer matches anything in version control.
[dig] Ravi: Third restart. Still failing, and now customers are phoning.
> Stop, and put the previous build back. -> back (1) Late, and right.
[back] Ravi: Bookings work again. The logs from the bad hour say "Failed to find Server Action", for some requests only. I ran the build separately on each server.
> Two builds can disagree about server function IDs and keys. Build once and run that build on both, with one encryption key. -> one (3) A request made by a page from one server now means the same on the other.
> Tell customers to refresh the page when it happens. -> refresh (-1) The next request can land on the other server again.
[refresh] Ravi: People say refreshing doesn't help for long.
> Compare the two servers. Build once and run the same build on both. -> one (2) That's the difference that matters.
[one] Ravi: That works in staging. One more thing: I changed NEXT_PUBLIC_PAY_URL on the live server, and the payment page still goes to the test service.
> That value is written into the JavaScript during the build. Build with the live value. -> done (3) The browser's code holds the old text until it's built again.
> Restart the servers once more so they pick it up. -> restart (-1) A restart doesn't rewrite the built files.
[restart] Ravi: Restarted both. Same test address.
> It's a build-time value, so it needs a new build. -> done (2) Yes.
[done] Ravi: Built, checked on staging, released. I'm writing down what we learned.
END The second release is uneventful, which is what you want from a release. Each fault came from something that's fixed at build time.
@end

@open Write a release checklist for this app: it has sign-in, a cached class list with a tag, a payment webhook, runs as two instances behind a load balancer, and this release adds a `phone` column to members.
== model
Before: tests pass, `next build` succeeds and the route table shows no surprises. Build **once** with the production `NEXT_PUBLIC_` values and the server function key, and run that one build on both instances. Server-only secrets (database, webhook secret) are set on the host, never committed. Both instances use a shared cache handler, so clearing the tag reaches both, and sessions live in the database. Run the migration that adds `phone` before the new code, and make the old code able to live with it. Run an end-to-end test on staging: sign in, book, pay with the test service. Release, then watch errors, webhook failures and bookings. If it goes wrong, put the previous build back and leave the column in place. Keep Next.js patched.
== rubric
- Builds once and runs the same build on both instances
- Separates build-time public values from run-time secrets
- Shares the cache and sessions between instances
- Adds the column before the code that uses it
- Has a way back and something to watch
@end

@ask
? Do I need Docker?
No. It's one way to make sure the server runs the same versions everywhere, and many teams want that. A host that runs Node.js directly, or a platform with its own adapter, works too.
? How many end-to-end tests should there be?
A few, for the journeys that would hurt most if they broke: sign in, book, pay. They're slower and more fragile than unit tests, so cover the detailed rules with those.
? What about files that visitors upload?
Don't keep them on the server's own disk when there are several servers, or when the host throws the disk away on each release. Use a file storage service and keep its address in the database.
@end

@card When is a <code>NEXT_PUBLIC_</code> value read? :: At build time. It's written into the JavaScript, so changing it needs a new build.
@card Which hosting option can't run server functions? :: A static export. It's plain files with no server at request time.
@card Why can't two instances count sign-in attempts in a variable? :: Each has its own memory. The count has to live in a shared store.
@card Which goes first, a migration that adds a column or the code that uses it? :: The migration. Old code ignores the column, but new code can't work without it.
