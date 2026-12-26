---
title: Routes
goal: Work out which files draw any address, and build pages, layouts and catch-all routes.
min: 20
v: 2
needs: react/components, next/where-pages-are-made
---
A bike shop needs a front page, a page about opening hours and a page for every bike. In Next.js you don't keep a list of those addresses. The folders inside `app` are the list.

@pic Folders on the left, addresses on the right
<svg viewBox="0 0 460 220">
  <rect class="box" x="10" y="12" width="250" height="40" rx="8"/>
  <text class="code start" x="24" y="37">app/page.jsx</text>
  <rect class="box" x="10" y="64" width="250" height="40" rx="8"/>
  <text class="code start" x="24" y="89">app/hours/page.jsx</text>
  <rect class="box" x="10" y="116" width="250" height="40" rx="8"/>
  <text class="code start" x="24" y="141">app/bikes/[id]/page.jsx</text>
  <path d="M270 32h40"/>
  <path d="M270 84h40"/>
  <path d="M270 136h40"/>
  <rect class="main" x="320" y="12" width="130" height="40" rx="8"/>
  <text class="code" x="385" y="37">/</text>
  <rect class="main" x="320" y="64" width="130" height="40" rx="8"/>
  <text class="code" x="385" y="89">/hours</text>
  <rect class="main" x="320" y="116" width="130" height="40" rx="8"/>
  <text class="code" x="385" y="141">/bikes/2</text>
  <text class="soft" x="230" y="196">No list to keep up to date</text>
</svg>
== alt
app/page.jsx answers the address slash, app/hours/page.jsx answers /hours, and app/bikes/[id]/page.jsx answers /bikes/2.
@end

Each part of an address between slashes is a **segment**, and each segment is a folder. The link between an address and the files that answer it is a **route**. Only a file called `page.jsx` makes a page.

@word ~segment, segments :: One part of an address between slashes, such as `bikes` in `/bikes/2`.
@word ~route, routes :: The link between an address and the files that answer it.

@quiz Which file answers the address `/hours`?
- `app/hours.jsx` | Only files with special names become pages. This one is never routed.
+ `app/hours/page.jsx` | Right. The folder gives the address, `page.jsx` gives the content.
- `app/page/hours.jsx` | The folder would be `/page`, and `hours.jsx` isn't a special name.

@end

## A page inside a layout

A file called `layout.jsx` wraps every page in its folder and below. It receives the page as `children`.

@nest What the shop's root layout wraps
<body>
  <nav></nav>
  <main>the page for this address</main>
</body>
@end

A layout stays on screen while you move between the pages inside it. Its state survives, and it doesn't run again.

The front page, the hours page and every bike page share the one in `app`.

@web next Add the hours page
Make the `/hours` page show a heading **Opening hours**, and add a link to it in the layout, named **Hours**. Use `Link` from `next/link`. The sound switch in the layout should stay on as you move between pages.
== file app/layout.jsx
import Link from 'next/link';
import BellSwitch from './bell';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
        </nav>
        <BellSwitch />
        {children}
      </body>
    </html>
  );
}
== file app/hours/page.jsx
export default function HoursPage() {
  return null;
}
== lock app/page.jsx
export default function HomePage() {
  return <h1>Spoke and Chain rentals</h1>;
}
== lock app/bell.jsx
'use client';
import { useState } from 'react';

export default function BellSwitch() {
  const [on, setOn] = useState(false);
  return <button aria-pressed={on} onClick={() => setOn(!on)}>Shop bell {on ? 'on' : 'off'}</button>;
}
== solve app/layout.jsx
import Link from 'next/link';
import BellSwitch from './bell';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link> <Link href="/hours">Hours</Link>
        </nav>
        <BellSwitch />
        {children}
      </body>
    </html>
  );
}
== solve app/hours/page.jsx
export default function HoursPage() {
  return (
    <main>
      <h1>Opening hours</h1>
      <p>Every day, 8 to 6.</p>
    </main>
  );
}
== wrong app/layout.jsx | a plain anchor, which reloads the whole page and forgets the switch
import Link from 'next/link';
import BellSwitch from './bell';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link> <a href="/hours">Hours</a>
        </nav>
        <BellSwitch />
        {children}
      </body>
    </html>
  );
}
== tests
test('the Hours link shows the opening hours', async () => {
  await user.click(screen.getByRole('link', { name: 'Hours' }));
  await screen.findByRole('heading', { name: 'Opening hours' });
  expect(location.pathname).toBe('/hours');
});
test('the shop bell stays on across pages', async () => {
  await user.click(screen.getByRole('button', { name: /shop bell/i }));
  await user.click(screen.getByRole('link', { name: 'Hours' }));
  await screen.findByRole('heading', { name: 'Opening hours' });
  expect(screen.getByRole('button', { name: /shop bell/i })).toHaveAttribute('aria-pressed', 'true');
});
== hint
The page file is already there. It returns nothing yet.
== hint
Copy the shape of the Home link: `<Link href="/hours">Hours</Link>`.
== why
`Link` renders a real `<a>`, but swaps only the part of the page that changed. The layout is never rebuilt, so its state survives. A plain `<a>` asks the server for a whole new page and starts everything again.
@end

## Which file wins

Some folder names aren't literal. When two folders could answer an address, the more exact one wins.

@anatomy text Three kinds of folder name
app/(store)/bikes/[id]/page.jsx
== part (store) :: Route group | Round brackets. It uses up no segment and doesn't show in the address.
== part bikes :: Exact name | Matches the segment `bikes` and nothing else.
== part [id] :: Any one segment | The brackets take whatever is there.
@end

@rule How an address finds its page
1. The server cuts the address at each `/` and walks down `app`, one segment at a time.
2. For each segment it prefers a folder with **exactly that name**. Failing that, `[id]`, which takes any one segment. Failing that, `[...rest]`, a **catch-all**, which takes this segment and all that follow.
3. `[[...rest]]`, with double brackets, is an **optional** catch-all. It also answers when there's nothing left, so `shop/[[...rest]]` answers `/shop` too.
4. A folder in round brackets, such as `(store)`, is a **route group**. It uses up no segment and doesn't show in the address.
5. A folder starting with `_` is **private**. It and all inside it are ignored.
6. The folder where the walk ends needs a `page.jsx`. If no walk succeeds, the answer is "not found".
@end

### Follow one address

@walk text GET /shop/bikes/7
== code
app/layout.jsx
app/(store)/shop/layout.jsx
app/(store)/shop/page.jsx
app/(store)/shop/bikes/new/page.jsx
app/(store)/shop/bikes/[id]/page.jsx
app/(store)/shop/[...rest]/page.jsx
== step
| row Segments left: shop | bikes | 7
The browser asks for `/shop/bikes/7`. The server cuts it into three segments.
== step 2
| row Segments left: bikes | 7
| row Folders used: app | (store) | shop
`(store)` is a group, so it's passed through without using a segment. The folder `shop` matches `shop` exactly.
== step 4 5
| row Segments left: 7
| row Folders used: app | (store) | shop | bikes
| ask: Which folder takes the segment 7? :: [id] | new | [...rest]
`bikes` matches exactly. For `7` there's no folder of that name (`new` is a different word), so `[id]` takes it. The catch-all would have accepted it too, but it ranks last.
== step 5
| row Segments left:
| row Folders used: app | (store) | shop | bikes | [id]
| params = { id: '7' }
Nothing is left and `[id]` has a `page.jsx`, so this is the route.
== step 1 2 5
| row Server renders: RootLayout | ShopLayout | BikePage
**On the server**, the page is drawn inside every layout on the way down, outermost first.
== step
| row Browser receives: HTML | payload | JavaScript
**What's sent and done** is what you saw in the last lesson: HTML with the payload, then JavaScript for the client components, then hydration.
== step 4
| row Browser receives: payload for NewBikePage
Now you click a `<Link>` to `/shop/bikes/new`. The exact folder `new` wins over `[id]`. Both layouts are already on screen, so only the new page's part is sent, and the layouts keep their state.
@end

@sort Using the tree in that walkthrough, which file answers each address?
== buckets
shop/page.jsx
bikes/new/page.jsx
bikes/[id]/page.jsx
shop/[...rest]/page.jsx
== items
3 /shop/bikes/banana | `[id]` takes any one segment. Whether such a bike exists is your code's job.
2 /shop/bikes/new | The exact name beats `[id]`.
4 /shop/bikes | The `bikes` folder has no `page.jsx` of its own, so that walk fails, and the catch-all gets `['bikes']`.
1 /shop | The folder's own page. A catch-all with single brackets needs at least one segment anyway.
4 /shop/bikes/7/photos | `[id]` has no `photos` folder, so this falls back to the catch-all, with `['bikes', '7', 'photos']`.
4 /shop/helmets | No folder is called `helmets`, and `[id]` sits under `bikes` only.
== why
The server tries the most exact route first and falls back step by step. A catch-all near the top of a tree answers many addresses you might have expected to be "not found".
@end

## Params are promises of strings

The value a bracket folder took arrives in the page as `params`. It's a **promise**, so you `await` it. A catch-all gives an array, one string per segment.

@anatomy jsx The page for app/bikes/[id]
export default async function BikePage({ params }) {
  const { id } = await params;
}
== part params :: From the address | What the bracket folders took.
== part await :: Wait for it | `params` is a promise.
== part id :: The folder's name | `[id]` becomes `id`, always a string.
@end

In the next program, `Promise.resolve({ id: '7' })` makes a promise that already holds that object, like the `params` a page is given.

@predict js What does this print?
const params = Promise.resolve({ id: '7' });
console.log(params.id);
const { id } = await params;
console.log(id + 1);
console.log(Number(id) + 1);
== options
undefined\n71\n8
7\n8\n8
undefined\n8\n8
7\n71\n8
== output
undefined
71
8
== why
A promise has no `id` of its own, so the value only exists after `await`. Then `id` is the string `'7'`, and `+` joins it with 1. Convert before doing arithmetic or comparing with a number. Older code reads `params.id` directly, which Next.js 16 no longer allows.
@end

### Check what you got

The shop's `findBike(id)` looks a bike up. Anyone can type any address, so `/bikes/999` and `/bikes/banana` both reach your `[id]` page. A space travels in an address as `%20`. The preview hands you decoded text, but try an id with a space on a real app before you rely on that.

@web next A page for every bike
Show the bike whose `id` is in the address, with its name as the heading. For an id that doesn't exist, call `notFound()`, and give the not-found page a link named **All bikes** that goes to `/`.
== file app/bikes/[id]/page.jsx
import { findBike } from '../../../lib/bikes';

export default async function BikePage({ params }) {
  return <h1>Which bike?</h1>;
}
== file app/bikes/[id]/not-found.jsx
export default function NotFound() {
  return <h1>No such bike</h1>;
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
import { bikes } from '../lib/bikes';

export default function HomePage() {
  return (
    <ul>
      {bikes.map((bike) => (
        <li key={bike.id}>
          <Link href={`/bikes/${bike.id}`}>{bike.name}</Link>
        </li>
      ))}
      <li><Link href="/bikes/99">An old bookmark</Link></li>
    </ul>
  );
}
== lock app/bikes/[id]/loading.jsx
export default function Loading() {
  return <p>Finding the bike...</p>;
}
== lock lib/bikes.js
export const bikes = [
  { id: 1, name: 'City bike', perDay: 12 },
  { id: 2, name: 'Cargo bike', perDay: 28 },
];
export const findBike = (id) => bikes.find((bike) => bike.id === Number(id));
== solve app/bikes/[id]/page.jsx
import { notFound } from 'next/navigation';
import { findBike } from '../../../lib/bikes';

export default async function BikePage({ params }) {
  const { id } = await params;
  const bike = findBike(id);
  if (!bike) notFound();

  return (
    <main>
      <h1>{bike.name}</h1>
      <p>€{bike.perDay} a day</p>
    </main>
  );
}
== solve app/bikes/[id]/not-found.jsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>No such bike</h1>
      <Link href="/">All bikes</Link>
    </main>
  );
}
== wrong app/bikes/[id]/page.jsx | reading params without waiting for it
import { notFound } from 'next/navigation';
import { findBike } from '../../../lib/bikes';

export default async function BikePage({ params }) {
  const bike = findBike(params.id);
  if (!bike) notFound();
  return <h1>{bike.name}</h1>;
}
== wrong app/bikes/[id]/page.jsx | showing a message without calling notFound, so the not-found page is never used
import { findBike } from '../../../lib/bikes';

export default async function BikePage({ params }) {
  const { id } = await params;
  const bike = findBike(id);
  return <h1>{bike ? bike.name : 'Missing'}</h1>;
}
== tests
test('a bike page shows that bike', async () => {
  await user.click(screen.getByRole('link', { name: 'Cargo bike' }));
  await screen.findByRole('heading', { name: 'Cargo bike' });
});
test('an unknown id shows the not-found page', async () => {
  await user.click(screen.getByRole('link', { name: 'An old bookmark' }));
  await screen.findByRole('link', { name: 'All bikes' });
});
== hint
`const { id } = await params;` then look the bike up with `findBike(id)`.
== hint
`notFound` comes from `next/navigation`. Call it when there's no bike. It stops the page there.
== why
`notFound()` throws, so nothing after it runs, and Next.js shows the closest `not-found.jsx`. The `loading.jsx` next to the page is there because a new Next.js 16 project asks for a fallback around anything that waits for the request, `params` included.
@end

## What surrounds a page

A folder can hold more special files than `page` and `layout`. For one folder, Next.js nests them in a fixed order. You write only the files.

@pic One folder, from the outside in
<svg viewBox="0 0 460 320">
  <rect class="box" x="10" y="10" width="440" height="300" rx="10"/>
  <text class="code start" x="24" y="34">layout.jsx</text>
  <rect class="box" x="28" y="44" width="404" height="258" rx="10"/>
  <text class="code start" x="42" y="68">template.jsx</text>
  <rect class="box" x="46" y="78" width="368" height="216" rx="10"/>
  <text class="code start" x="60" y="102">error.jsx</text>
  <rect class="box" x="64" y="112" width="332" height="174" rx="10"/>
  <text class="code start" x="78" y="136">loading.jsx</text>
  <rect class="box" x="82" y="146" width="296" height="132" rx="10"/>
  <text class="code start" x="96" y="170">not-found.jsx</text>
  <rect class="main" x="100" y="182" width="260" height="78" rx="10"/>
  <text class="code" x="230" y="214">page.jsx</text>
  <text class="soft" x="230" y="242">or the next folder</text>
</svg>
== alt
From the outside in: layout.jsx, template.jsx, error.jsx, loading.jsx, not-found.jsx, and page.jsx in the middle.
@end

So `loading.jsx` can stand in for the page, but not for the layout outside it. A `template.jsx` is like a layout that's made new when the segment below it changes, so its state is lost. The preview doesn't support templates.

### Show where you are

A layout doesn't run again, so it can't be told the current address. A client component can ask, with the `usePathname()` hook.

@web next Mark the current page
Make the link for the current page carry `aria-current="page"`, and no other link.
== file app/menu.jsx
'use client';
import Link from 'next/link';

export default function Menu() {
  return (
    <nav>
      <Link href="/">Bikes</Link> <Link href="/hours">Hours</Link>
    </nav>
  );
}
== lock app/layout.jsx
import Menu from './menu';
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Menu />
        {children}
      </body>
    </html>
  );
}
== lock app/globals.css
body { font: 16px/1.5 system-ui; }
nav a { margin-right: 12px; }
nav a[aria-current='page'] { font-weight: 700; text-decoration-thickness: 3px; }
== lock app/page.jsx
export default function Page() {
  return <h1>Our bikes</h1>;
}
== lock app/hours/page.jsx
export default function Page() {
  return <h1>Opening hours</h1>;
}
== solve app/menu.jsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Menu() {
  const pathname = usePathname();
  const links = [['/', 'Bikes'], ['/hours', 'Hours']];

  return (
    <nav>
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
== wrong app/menu.jsx | marking by which link was clicked, which is wrong on first load
'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Menu() {
  const [current, setCurrent] = useState('');
  return (
    <nav>
      <Link href="/" onClick={() => setCurrent('/')} aria-current={current === '/' ? 'page' : undefined}>Bikes</Link>{' '}
      <Link href="/hours" onClick={() => setCurrent('/hours')} aria-current={current === '/hours' ? 'page' : undefined}>Hours</Link>
    </nav>
  );
}
== tests
test('on the front page, only Bikes is marked', () => {
  expect(screen.getByRole('link', { name: 'Bikes' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Hours' })).not.toHaveAttribute('aria-current');
});
test('the mark moves with you', async () => {
  await user.click(screen.getByRole('link', { name: 'Hours' }));
  await waitFor(() => expect(screen.getByRole('link', { name: 'Hours' })).toHaveAttribute('aria-current', 'page'));
  expect(screen.getByRole('link', { name: 'Bikes' })).not.toHaveAttribute('aria-current');
});
== hint
`usePathname` comes from `next/navigation` and returns text such as `/hours`.
== hint
`aria-current={pathname === href ? 'page' : undefined}`. With `undefined` the attribute is left off.
== why
The address is the single source of truth, so the mark is right after a click, a refresh or the back button. `aria-current` tells screen readers too, and your CSS can style it without an extra class.
@end

## One file for a whole section

A help section can be any depth: `/docs`, `/docs/tides`, `/docs/tides/reading`. One folder named `[[...slug]]`, an **optional catch-all**, answers all of them.

@flow Which folder answers
== between Address | app/docs/[[...slug]] | app/docs/install
== steps
1 > 2 `/docs`
1 > 2 `/docs/tides/reading`
1 > 3 `/docs/install`
== note
The exact folder `install` outranks the catch-all.
@end

This last build uses `notFound()` and a layout together.

@web next A docs section with breadcrumbs
Finish the catch-all page. For every address under `/docs`, show the title from `findDoc` as a heading, or call `notFound()`. Above it, in the `nav` named **Breadcrumb**, show one step for `docs` and one for each segment: every step is a link to that level, except the last, which is plain text with `aria-current="page"`. Then give `/docs/install` its own page, with the heading **Install the app**.
== url /docs
== file app/docs/[[...slug]]/page.jsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findDoc } from '../../../lib/docs';

export default async function DocsPage({ params }) {
  return (
    <main>
      <nav aria-label="Breadcrumb"></nav>
      <h1>A guide</h1>
    </main>
  );
}
== file app/docs/install/page.jsx
export default function InstallPage() {
  return <h1>Coming soon</h1>;
}
== lock app/docs/layout.jsx
import Link from 'next/link';

export default function DocsLayout({ children }) {
  return (
    <>
      <nav aria-label="Guides">
        <Link href="/docs/tides">Tides</Link> <Link href="/docs/tides/reading">Reading a tide table</Link>{' '}
        <Link href="/docs/boats/kayaks">Kayaks</Link> <Link href="/docs/install">Install the app</Link>
      </nav>
      {children}
    </>
  );
}
== lock app/docs/loading.jsx
export default function Loading() {
  return <p>Opening the guide...</p>;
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
  return <Link href="/docs">Guides</Link>;
}
== lock lib/docs.js
const docs = {
  '': 'All guides',
  tides: 'About tides',
  'tides/reading': 'How to read a tide table',
  boats: 'Our boats',
  'boats/kayaks': 'Sea kayaks',
};

export const findDoc = (path) => docs[path];
== solve app/docs/[[...slug]]/page.jsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findDoc } from '../../../lib/docs';

export default async function DocsPage({ params }) {
  const { slug = [] } = await params;
  const title = findDoc(slug.join('/'));
  if (!title) notFound();
  const steps = ['docs', ...slug];

  return (
    <main>
      <nav aria-label="Breadcrumb">
        {steps.map((step, i) => {
          const href = '/' + steps.slice(0, i + 1).join('/');
          return i === steps.length - 1 ? (
            <span key={href} aria-current="page"> {step}</span>
          ) : (
            <span key={href}> <Link href={href}>{step}</Link> /</span>
          );
        })}
      </nav>
      <h1>{title}</h1>
    </main>
  );
}
== solve app/docs/install/page.jsx
export default function InstallPage() {
  return (
    <main>
      <h1>Install the app</h1>
      <p>Open your phone's shop and search for Harbour.</p>
    </main>
  );
}
== wrong app/docs/[[...slug]]/page.jsx | assuming slug is always an array, which breaks /docs itself
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findDoc } from '../../../lib/docs';

export default async function DocsPage({ params }) {
  const { slug } = await params;
  const title = findDoc(slug.join('/'));
  if (!title) notFound();
  const steps = ['docs', ...slug];
  return (
    <main>
      <nav aria-label="Breadcrumb">
        {steps.map((step, i) => {
          const href = '/' + steps.slice(0, i + 1).join('/');
          return i === steps.length - 1 ? <span key={href} aria-current="page">{step}</span> : <Link key={href} href={href}>{step}</Link>;
        })}
      </nav>
      <h1>{title}</h1>
    </main>
  );
}
== wrong app/docs/[[...slug]]/page.jsx | handling install inside the catch-all, which never sees that address because the named folder wins
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findDoc } from '../../../lib/docs';

export default async function DocsPage({ params }) {
  const { slug = [] } = await params;
  const title = slug[0] === 'install' ? 'Install the app' : findDoc(slug.join('/'));
  if (!title) notFound();
  const steps = ['docs', ...slug];
  return (
    <main>
      <nav aria-label="Breadcrumb">
        {steps.map((step, i) => {
          const href = '/' + steps.slice(0, i + 1).join('/');
          return i === steps.length - 1 ? <span key={href} aria-current="page">{step}</span> : <Link key={href} href={href}>{step}</Link>;
        })}
      </nav>
      <h1>{title}</h1>
    </main>
  );
}
== also app/docs/install/page.jsx
export default function InstallPage() {
  return <h1>Coming soon</h1>;
}
== tests
test('/docs itself shows All guides', async () => {
  await screen.findByRole('heading', { name: 'All guides' });
});
test('a deep address shows its title and a trail back', async () => {
  await user.click(await screen.findByRole('link', { name: 'Reading a tide table' }));
  await screen.findByRole('heading', { name: 'How to read a tide table' });
  const trail = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
  expect(trail.getByRole('link', { name: 'docs' })).toHaveAttribute('href', '/docs');
  expect(trail.getByRole('link', { name: 'tides' })).toHaveAttribute('href', '/docs/tides');
  expect(trail.queryByRole('link', { name: 'reading' })).toBeNull();
  expect(trail.getByText('reading')).toHaveAttribute('aria-current', 'page');
});
test('a step in the trail goes up a level', async () => {
  await user.click(await screen.findByRole('link', { name: 'Kayaks' }));
  await screen.findByRole('heading', { name: 'Sea kayaks' });
  await user.click(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'boats' }));
  await screen.findByRole('heading', { name: 'Our boats' });
});
test('/docs/install shows its own page', async () => {
  await user.click(await screen.findByRole('link', { name: 'Install the app' }));
  await screen.findByRole('heading', { name: 'Install the app' });
});
== hint
For `/docs` there are no segments, and `slug` is `undefined`. `const { slug = [] } = await params;` covers that.
== hint
`findDoc` wants one string: `slug.join('/')`. For the trail, start from `['docs', ...slug]`.
== hint
The link for step number `i` is `'/' + steps.slice(0, i + 1).join('/')`.
== why
One optional catch-all covers every depth, including none. `/docs/install` also matches it, but a folder named exactly `install` ranks higher, so that page wins without a line of code in the catch-all.
@end

@why Why folders, and why a promise
With folders, you can see every address in the file tree, and the build can give each segment its own JavaScript file, so a visitor downloads only the parts they open. Layouts stay mounted so that a menu, a video or a half-filled box survives a click.

`params` is a promise because the value depends on the request. Making you `await` it marks the exact spot where rendering has to wait, so Next.js can prepare everything that doesn't depend on it beforehand.
@end

@ask
? Do I need `useRouter` to change pages?
Only when code decides, for example after a timer: `router.push('/hours')`. When a person clicks, use `Link`, so they can also open it in a new tab.
? Can two folders give the same address?
Yes, by accident, with groups: `(a)/about/page.jsx` and `(b)/about/page.jsx` both answer `/about`. A real build stops with an error.
? Can I keep components next to my pages?
Yes. Only the special file names are routed. A `bikes/price-tag.jsx` can't be visited.
@end

@card What makes a folder in <code>app</code> a visitable address? :: A <code>page.jsx</code> file inside it.
@card Which wins for one segment: a named folder, <code>[id]</code> or <code>[...rest]</code>? :: The named folder, then <code>[id]</code>, then the catch-all.
@card What does a layout keep that a template doesn't? :: Its state. A layout stays mounted across navigation and a template is made new.
@card What type are the values in <code>params</code>? :: Strings, or arrays of strings for a catch-all, inside a promise.
