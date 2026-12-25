---
title: Routes
goal: Work out which files draw any address, and build pages, layouts and catch-all routes.
min: 30
needs: react/components, next/where-pages-are-made
---
A bike shop needs a front page, a page about opening hours and a page for every bike. In Next.js you don't keep a list of routes. The folders inside `app` are the list.

```
app/
  layout.jsx           wraps every page
  page.jsx             /
  hours/page.jsx       /hours
  bikes/[id]/page.jsx  /bikes/1, /bikes/2, ...
```

Each part of an address between slashes is a **segment**, and each segment is a folder. Only a file called `page.jsx` makes an address visitable. A file called `layout.jsx` wraps every page in its folder and below, and receives the page as `children`.

@quiz Which file answers the address `/hours`?
- `app/hours.jsx` | Only files with special names become pages. This one is never routed.
+ `app/hours/page.jsx` | Right. The folder gives the address, `page.jsx` gives the content.
- `app/page/hours.jsx` | The folder would be `/page`, and `hours.jsx` isn't a special name.

@end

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

## Folders that aren't literal

Four kinds of folder name mean something special.

@rule How an address finds its page
1. The server cuts the address at each `/` and walks down `app`, one segment at a time.
2. For each segment it prefers a folder with **exactly that name**. Failing that, `[id]`, which takes any one segment. Failing that, `[...rest]`, a **catch-all**, which takes this segment and all that follow.
3. `[[...rest]]`, with double brackets, is an **optional** catch-all. It also answers when there's nothing left, so `shop/[[...rest]]` answers `/shop` too.
4. A folder in round brackets, such as `(store)`, is a **route group**. It uses up no segment and doesn't show in the address.
5. A folder starting with `_` is **private**. The router ignores it and all inside it.
6. The folder where the walk ends needs a `page.jsx`. If no walk succeeds, the answer is "not found".
@end

@sort What address does each file answer?
== buckets
/about
/bikes/2
Nothing
== items
1 app/about/page.jsx | The plain case.
1 app/(info)/about/page.jsx | Brackets are left out of the address.
2 app/bikes/[id]/page.jsx | `2` fills the `[id]` place.
3 app/about/About.jsx | Only `page` files are routed. Other files can sit beside them safely.
3 app/bikes/layout.jsx | A layout wraps pages. Without a `page.jsx` there's nothing to visit.
3 app/_drafts/about/page.jsx | A folder starting with `_` is private: the router skips it and everything inside.
== why
Because only special file names are routed, you can keep components next to the pages that use them.
@end

The value a bracket folder took arrives in the page as `params`. A catch-all gives an array, one string per segment, and an optional one gives `undefined` when it took nothing.

Here's one request through a tree that uses most of the rules.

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
The server tries the most exact route first and falls back step by step. A catch-all near the top of a tree quietly answers many addresses you might have expected to be "not found".
@end

## Params are promises of strings

`params` is a **promise**, so you `await` it. What's inside came from the address bar, so every value is a string, or an array of strings.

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

Anyone can type any address, so `/bikes/999` and `/bikes/banana` both reach your `[id]` page. Check what you got. Also, a space travels in an address as `%20`. The preview hands you decoded text, but the official docs don't say what your version does, so try an id with a space before you rely on it.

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
`notFound()` throws, so nothing after it runs, and Next.js shows the closest `not-found.jsx`. The `loading.jsx` next to the page is there because a Next.js 16 project asks for a fallback around anything that waits for the request, `params` included.
@end

## What surrounds a page

A folder can hold more special files than `page` and `layout`. For one folder, Next.js nests them in a fixed order:

```jsx
<Layout>
  <Template>
    <ErrorBoundary fallback={<Error />}>
      <Suspense fallback={<Loading />}>
        <NotFoundBoundary fallback={<NotFound />}>
          <Page />   {/* or the next folder's layout, with its own set */}
        </NotFoundBoundary>
      </Suspense>
    </ErrorBoundary>
  </Template>
</Layout>
```

You write only the files, never this code. The order tells you what each one covers: `loading.jsx` can stand in for the page, but not for the layout outside it. Lesson 5 puts `loading` and `error` to work.

A **layout** stays mounted while you move between the pages inside it, so its state survives and it doesn't run again. A `template.jsx` looks the same but gets a new `key` when the next segment down changes, so React throws the old one away and starts fresh. The preview doesn't support templates, so try one on your own machine.

@quiz `app/shop/` has a comment box in its wrapper file, and you've typed half a sentence. You follow a link from `/shop/boats` to `/shop/oars`. Choose all that are true.
+ If the wrapper is `layout.jsx`, your text is still there | The layout stays mounted, so the box keeps its state.
+ If the wrapper is `template.jsx`, the box is empty | The segment below `shop` changed, so the template is a new one.
- With `template.jsx`, changing `?colour=red` to `?colour=blue` empties the box | Only a change of segment remounts a template. The part after `?` doesn't count.
- A layout runs again on the server for `/shop/oars` | It's already on screen, so it isn't rendered again.
@end

## Show where you are

A layout that doesn't run again can't be told the current address, because what it was told would go stale. So a layout gets `params` for its own folders, but has no way to read the full path on the server. A client component can ask, with the `usePathname()` hook.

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

A help section can be any depth: `/docs`, `/docs/tides`, `/docs/tides/reading`. An optional catch-all answers all of them with one page.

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
