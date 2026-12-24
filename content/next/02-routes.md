---
title: Routes
goal: Add pages, shared layouts and dynamic routes by creating folders and files.
min: 15
needs: react/components
---
A bike rental shop needs a front page, a page about opening hours and a page for every bike. In Next.js you don't write a list of routes. The folders inside `app` are the routes, and a file called `page.jsx` makes a folder visitable. A file called `layout.jsx` wraps every page below it.

```
app/
  layout.jsx          every page
  page.jsx            /
  hours/page.jsx      /hours
  bikes/[id]/page.jsx /bikes/1, /bikes/2, ...
```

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

## One folder for many pages

A folder in square brackets, like `[id]`, matches any value in that place. The page receives it in `params`, which is a **promise**, so you `await` it.

@predict js What does this print?
const params = Promise.resolve({ id: '7' });
console.log(params.id);
const { id } = await params;
console.log(id);
== options
undefined\n7
7\n7
7\nundefined
== output
undefined
7
== why
A promise has no `id` property of its own. You get the value after `await`. Older tutorials read `params.id` directly, and Next.js 16 no longer allows it.
@end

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

A folder in round brackets, such as `(shop)`, is a **route group**. It groups files or gives them their own layout, and adds nothing to the address.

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
== why
Because only special file names are routed, you can keep components next to the pages that use them.
@end

## Show where you are

A layout doesn't re-render when you move, so how does a menu know the current page? A client component can ask with `usePathname()`. That's also why this small menu is its own file, marked `'use client'`.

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

@ask
? Do I need `useRouter` to change pages?
Only when code decides, for example after a timer or a key press: `router.push('/hours')`. When a person clicks, use `Link`, so they can open it in a new tab.
? Can two layouts nest?
Yes. A `bikes/layout.jsx` sits inside the root layout and wraps only the pages under `/bikes`. Only the root layout has `<html>` and `<body>`.
? My menu uses `usePathname` and the build complains on a `[id]` page. Why?
The address of a dynamic page isn't known at build time. Wrap the menu in `<Suspense>` in the layout, with a plain menu as the fallback.
@end

@card What makes a folder in `app` a visitable address? :: A `page.jsx` file inside it.
@card What happens to a layout's state when you move between its pages with `Link`? :: It stays. The layout isn't rebuilt.
@card How do you get the value of a `[id]` folder in a page? :: `const { id } = await params;`
