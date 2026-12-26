---
title: Build, check and deploy
goal: Release an app, and know which features your host has to support.
min: 20
v: 2
needs: next/static-shell, next/sign-in
---
The booking app works on your laptop. You started it with `next dev`, which is made for writing code. It compiles each page when you first open it and updates as you save. Visitors get something else.

@flow From your code to a visitor
== between You | Build | Live server
== steps
1 > 2 `next build`
2 . compiles and prerenders
2 > 3 the finished output
3 . `next start` serves it
@end

A **production** app is the one real people use. To **deploy** is to put a new build there.

@quiz Your app is going on a public server. Which should serve it?
+ `next build`, then `next start` | Right. The work of compiling is done once, before anyone visits.
- `next dev`, since it already works | It's made for writing code: it compiles on demand and shows your errors in detail.
- `next build` on its own | The build only prepares the output. Something still has to serve it.
@end

@word ~production :: The running copy of your app that real people use.
@word deploy, deploys, deployed, deploying :: Put a new build where real people use it.

| Command | What it does | When |
|---|---|---|
| `next dev` | Compiles on demand, shows detailed errors | While writing |
| `next build` | Compiles everything, checks **TypeScript** (JavaScript with types), prerenders what it can, prints a route table | Before every release |
| `next start` | Serves the output of the last build | In production |

The build also tries every route at once. With caching on (`cacheComponents`), a page that reads a cookie outside `<Suspense>` stops the build. `next dev` shows that only for pages you happen to open.

## Read the route table

At the end, the build lists your routes with a symbol beside each. This sample is ours, written in the format the Next.js documentation shows:

```
Route (app)              Revalidate  Expire
┌ ○ /
├ ○ /classes                    15m      1y
├ ◐ /classes/[id]
├ ◐ /my
└ ƒ /api/payments
```

@pic What the three symbols mean
<svg viewBox="0 0 460 190">
  <text class="big" x="30" y="44">○</text>
  <rect class="good" x="60" y="18" width="390" height="40" rx="8"/>
  <text x="255" y="44">the whole page, made at build time</text>
  <text class="big" x="30" y="102">◐</text>
  <rect class="good" x="60" y="76" width="160" height="40" rx="8"/>
  <text x="140" y="102">static shell</text>
  <rect class="mark" x="220" y="76" width="230" height="40" rx="8"/>
  <text x="335" y="102">streamed per request</text>
  <text class="big" x="30" y="160">ƒ</text>
  <rect class="mark" x="60" y="134" width="390" height="40" rx="8"/>
  <text x="255" y="160">all of it on each request</text>
</svg>
== alt
A circle is a page built ahead, a half circle is a built shell with streamed parts, and an f is rendered for each request.
@end

`Revalidate` is how often a route's cached data is refreshed. `Expire` is how old it may get before a visitor waits for a fresh copy.

@quiz In the sample, suppose `/` should greet each signed-in member by name, yet it shows `○`. What has happened?
- The symbol is wrong until `next start` runs | The table reports what the build really produced.
+ The page was built once, without the greeting that depends on the visitor | Right. A `○` page is the same HTML for everyone. Look at where the greeting gets its name.
- `○` means the greeting streams in later | That's `◐`, a static shell with parts that stream.
- Static pages still run your server code for each visitor | A fully static page was rendered ahead of time.
@end

Read this table after each build. It's the quickest way to notice that a fast page became `ƒ`, or a personal page became `○`.

## Settings that change between places

The same code runs on your laptop, on a test copy (often called **staging**) and in production, each with its own database and keys. Those values are **environment variables**: named settings given to a program from outside, read as `process.env.NAME`.

@word environment variable, environment variables :: A named setting given to a program from outside its code, such as a database address.

Locally you put them in `.env.local`, which stays out of version control. On a host you set them in its dashboard, and a value set there beats one in a file.

@pic When each value is read
<svg viewBox="0 0 460 190">
  <text class="soft" x="110" y="20">next build</text>
  <text class="soft" x="350" y="20">each request</text>
  <path class="dash" d="M230 10v170"/>
  <rect class="mark" x="10" y="36" width="200" height="56" rx="8"/>
  <text class="code" x="110" y="60">NEXT_PUBLIC_…</text>
  <text x="110" y="82">written into the JS</text>
  <rect class="main" x="250" y="108" width="200" height="56" rx="8"/>
  <text x="350" y="132">other variables,</text>
  <text x="350" y="154">read on the server</text>
</svg>
== alt
Public variables are copied into the browser's JavaScript during the build. Other variables are read on the server when a request needs them.
@end

So changing a `NEXT_PUBLIC_` value needs a new build, and it's visible to anyone, so never put a secret behind that prefix. A page that was prerendered also reads its variables at build time, because that's when its code ran.

@predict js One build is tested, then started unchanged on the live server. What prints?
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
The public value was copied into the browser's code during the build, so live customers would be sent to the test payment service. The password is looked up each time the server code runs.
@end

## Choose a host, and count its copies

Some of what you've built needs a server that runs while visitors browse.

| Option | What it is | Next.js features |
|---|---|---|
| **Node.js** server | A machine or service running `next start` | All |
| **Docker** container | The app and everything it needs, packed to run the same anywhere | All |
| Static export | `output: 'export'` writes plain files that any web host can serve | Limited |
| Adapters | A platform's own way of running Next.js | Varies, check its list |

A static export has no server at request time. That rules out server functions, cookies, `proxy.js` and refreshing pages after the build. It also can't currently be combined with `cacheComponents`.

@sort Can a static export do this job?
== buckets
A static export is enough
It needs a running server
== items
1 A portfolio whose pages change when you release a new version | Every page can be made at build time.
2 A booking form that saves through a server function | Someone has to run the function.
2 A dashboard that shows the signed-in member's bookings | It reads a cookie and private data for each request.
1 Documentation with a search box that filters a list already in the page | The filtering happens in the visitor's browser.
2 A webhook that a payment company calls | It has to receive and check a request.
2 A redirect to sign-in done in `proxy.js` | The proxy runs on each request.
== why
Ask whether anything must happen **because a particular request arrived**. If nothing must, files are enough, and they're cheap and hard to break.
@end

### Two copies don't share a memory

A busy or important app runs as several **instances**: copies of the server, with a **load balancer** handing each request to one of them. A variable in one copy doesn't exist in the others.

@word ~instance, instances :: One running copy of a server. A busy app runs several.

@pic Two copies, two memories
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="70" width="110" height="50" rx="8"/>
  <text x="65" y="92">load</text>
  <text x="65" y="112">balancer</text>
  <rect class="box" x="170" y="14" width="130" height="60" rx="8"/>
  <text x="235" y="40">copy A</text>
  <text class="code" x="235" y="62">tries: 5</text>
  <rect class="box" x="170" y="116" width="130" height="60" rx="8"/>
  <text x="235" y="142">copy B</text>
  <text class="code" x="235" y="164">tries: 0</text>
  <rect class="main" x="350" y="65" width="100" height="60" rx="8"/>
  <text x="400" y="92">shared</text>
  <text x="400" y="112">store</text>
  <path d="M120 85L170 44M120 105L170 146"/>
  <path class="dash" d="M300 44l50 40M300 146l50-40"/>
</svg>
== alt
A load balancer sends requests to two copies with separate memories. Anything both must agree on goes in a shared store.
@end

In the exercise, `signIn(formData)` does the actual signing in.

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

Next.js keeps some things per instance too.

- **The cache** lives in each server's memory by default. Use `'use cache: remote'` with a cache handler that stores entries, and the record of cleared tags, somewhere shared.
- **The server function key.** Next.js encrypts values a server function carries with it, using a key made at build time. Run the **same build** everywhere, or set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` when building.

## Release without breaking things

A **migration** is a script that changes the database's tables, for example adding a column. During a release, old and new code run side by side for a while, and you may need to go back.

@word migration, migrations :: A script that changes the database's tables, such as adding a column.

So run migrations that only **add** things before the new code. Old code can ignore a new column that is optional or has a default. New code that asks for a missing column fails. Remove or rename things in a later release.

### Check before you release

**Unit tests** call one function and check the answer. Vitest is a common runner. **End-to-end tests** drive a real browser through a journey such as signing in and booking. Playwright is a common tool, run against a build.

The Next.js documentation recommends end-to-end tests for `async` server components, because some unit test tools don't handle them fully. So move the thinking out of the component into a plain function, which any tool can test:

```js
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

### From commit to live

@walk text From commit to live
One release, in which a step fails and does its job.
== step
| row Steps: commit | checks | build | migrate | release | watch
| row Live: version 41
You push a commit. Version 41 keeps serving visitors while everything else happens.
== step
| row Passed: unit tests
| row Live: version 41
An automatic service runs the checks on every push. This is called **continuous integration**.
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

Releases happen even when you've changed nothing. The Next.js blog announced security fixes again and again from July to December 2026. Keep the version current, and have this path working before you need it in a hurry.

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
