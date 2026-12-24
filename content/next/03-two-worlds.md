---
title: Server and client components
goal: Decide which components run on the server or in the browser, and pass data between them.
min: 16
needs: next/routes, react/state
---
A café's product page reads a price from a database and has a heart button for favourites. The price needs a secret connection. The button needs a click. No single place can do both.

In the `app` folder, every component is a **server component** unless you say otherwise. It runs on the server, can be `async`, can read databases and secrets, and its code never reaches the browser. It can't use `useState`, `useEffect` or `onClick`.

A file that starts with `'use client'` makes **client components**. They can do all the browser things.

@sort Which kind does each job need?
== buckets
Server component is fine
Needs a client component
== items
1 Show a list of orders read from the database | Reading and drawing. No clicks, no state.
2 Open and close a filter panel | It remembers something and reacts to a click.
1 Format a date for each blog post | It can happen while the page is made.
2 Show the visitor's saved theme from `localStorage` | Only the browser has `localStorage`.
1 Call a payments API with a secret key | A key in browser code is a key everyone can read.
2 Count down to the end of a sale, second by second | It needs a timer running in the browser.
== why
Start on the server. Move a piece to the client when it needs state, an effect, an event or a browser feature.
@end

@web next Give the button its own file
This page won't run: it's a server component, and it uses `useState`. Move the heart button into `app/favourite.jsx` as a client component. `lib/menu.js` holds things that must stay on the server, so the page has to stay there too.
== file app/page.jsx
import { useState } from 'react';
import { getDrink } from '../lib/menu';

export default async function DrinkPage() {
  const drink = await getDrink();
  const [liked, setLiked] = useState(false);

  return (
    <main>
      <h1>{drink.name}</h1>
      <p>€{drink.price}</p>
      <button aria-pressed={liked} onClick={() => setLiked(!liked)}>
        Favourite
      </button>
    </main>
  );
}
== file app/favourite.jsx
export default function Favourite() {
  return null;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock lib/menu.js
import 'server-only';

const drink = { name: 'Flat white', price: 4, supplierCost: 1.1 };

export async function getDrink() {
  return drink;
}
== solve app/page.jsx
import { getDrink } from '../lib/menu';
import Favourite from './favourite';

export default async function DrinkPage() {
  const drink = await getDrink();

  return (
    <main>
      <h1>{drink.name}</h1>
      <p>€{drink.price}</p>
      <Favourite />
    </main>
  );
}
== solve app/favourite.jsx
'use client';
import { useState } from 'react';

export default function Favourite() {
  const [liked, setLiked] = useState(false);

  return (
    <button aria-pressed={liked} onClick={() => setLiked(!liked)}>
      Favourite
    </button>
  );
}
== wrong app/page.jsx | marking the whole page as a client component, which pulls server-only code into the browser
'use client';
import { useState } from 'react';
import { getDrink } from '../lib/menu';

export default function DrinkPage() {
  const [liked, setLiked] = useState(false);
  return (
    <main>
      <h1>Flat white</h1>
      <button aria-pressed={liked} onClick={() => setLiked(!liked)}>Favourite</button>
    </main>
  );
}
== tests
test('the drink and its price are shown', async () => {
  await screen.findByRole('heading', { name: 'Flat white' });
  expect(screen.getByText(/€\s*4/)).toBeInTheDocument();
});
test('the heart button toggles', async () => {
  const button = await screen.findByRole('button', { name: /favourite/i });
  expect(button).toHaveAttribute('aria-pressed', 'false');
  await user.click(button);
  expect(screen.getByRole('button', { name: /favourite/i })).toHaveAttribute('aria-pressed', 'true');
});
== hint
The `useState` and the button move to `favourite.jsx`, with `'use client'` as its very first line.
== hint
The page keeps `await getDrink()` and renders `<Favourite />` where the button was.
== why
The line `'use client'` is where server code ends. Everything that file imports goes to the browser with it, so you put it as low in the tree as you can. `import 'server-only'` turns an accidental import into an error instead of a leak.
@end

## Where the line goes

`'use client'` doesn't mean "browser only". Next.js still renders client components on the server to make the first HTML, then hydrates them. So `window` during rendering fails there too.

@web next Server content inside a client box
`Panel` opens and closes, so it's a client component. It imports `Reviews`, which reads from the server, and that fails. Make `Reviews` stay a server component and still appear inside the panel.
== file app/page.jsx
import Panel from './panel';

export default function Page() {
  return (
    <main>
      <h1>Harbour Kayaks</h1>
      <Panel />
    </main>
  );
}
== file app/panel.jsx
'use client';
import { useState } from 'react';
import Reviews from './reviews';

export default function Panel() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Reviews</button>
      {open && <Reviews />}
    </section>
  );
}
== lock app/reviews.jsx
import 'server-only';

export default async function Reviews() {
  const reviews = ['Calm water and patient guides', 'Booked twice'];
  return (
    <ul>
      {reviews.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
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
== solve app/page.jsx
import Panel from './panel';
import Reviews from './reviews';

export default function Page() {
  return (
    <main>
      <h1>Harbour Kayaks</h1>
      <Panel>
        <Reviews />
      </Panel>
    </main>
  );
}
== solve app/panel.jsx
'use client';
import { useState } from 'react';

export default function Panel({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Reviews</button>
      {open && children}
    </section>
  );
}
== wrong app/panel.jsx | still importing the server component from the client file
'use client';
import { useState } from 'react';
import Reviews from './reviews';

export default function Panel({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Reviews</button>
      {open && (children ?? <Reviews />)}
    </section>
  );
}
== tests
test('the reviews are hidden at first', async () => {
  await screen.findByRole('button', { name: 'Reviews' });
  expect(screen.queryByText('Booked twice')).toBeNull();
});
test('opening the panel shows them', async () => {
  await user.click(await screen.findByRole('button', { name: 'Reviews' }));
  await screen.findByText('Booked twice');
});
== hint
A client component can't import a server one, but it can be handed one as `children`.
== hint
The page imports both, and writes `<Panel><Reviews /></Panel>`. The panel renders `{children}`.
== why
The page runs on the server, so it renders `Reviews` there and hands the result to `Panel` as `children`. The panel never needs the code, only the finished output.
@end

## What can cross the line

Props from a server component to a client component travel over the network, so React must be able to **serialise** them: turn them into data and back. Strings, numbers, arrays, plain objects, dates, maps and sets travel. So do finished elements like `children`, and server functions (lesson 5). Ordinary functions and class instances don't.

@spot jsx One prop can't cross from this server component to the client `Chart`. Which?
== code
export default async function Page() {
  const rows = await getSales();
  return (
    <Chart
      rows={rows.map((r) => ({ day: r.day, total: r.total }))}  ~~ Plain objects in an array travel fine.
      title="This week"  ~~ A string.
      since={new Date('2026-12-01')}  ~~ Dates are on the list of things React can serialise.
      format={(n) => `€${n}`} //!!
    />
  );
}
== why
The function would have to be sent as code, and it can't. The error reads "Functions cannot be passed directly to Client Components". Define `format` inside `Chart`, or pass `currency="EUR"` and format there.
@end

@quiz A client component reads `process.env.STRIPE_KEY`. What happens in a real Next.js build?
- The key is sent to the browser | Next.js holds back variables that aren't marked public.
+ It's empty in the browser. Only variables starting with `NEXT_PUBLIC_` are included | Right. Keep secrets in server components and functions, and never add that prefix to a secret.
- The build stops with an error | No error. The value is replaced with an empty string, which makes this a quiet bug.

@end

## Errors you'll meet

| The message says | What happened |
|---|---|
| It names a hook such as `useState` and asks for `"use client"` | A server component used something only a client component can. |
| `Event handlers cannot be passed to Client Component props` | A server component has `onClick` on an element. |
| `Functions cannot be passed directly to Client Components` | A plain function crossed the line as a prop. |
| `Only plain objects, and a few built-ins, can be passed to Client Components` | A class instance, or a database row object, crossed the line. |
| `is an async Client Component` | A file marked `'use client'` has an `async` component. |
| `'server-only' cannot be imported from a Client Component module` | Server code was pulled into the browser. |

The preview checks the same rules as React and words some errors a little differently from a real build. It doesn't replace environment variables the way a real build does.

@ask
? Do I need `'use client'` on every client component?
No. It goes on the file where the browser part starts. Files imported from there are part of the client already.
? Why not mark everything `'use client'` and be done?
Every client component's code is downloaded by every visitor, and you lose direct access to data. Pages get slower as the project grows.
? Can a client component fetch data?
Yes, through an API or a server function. For data the page needs when it opens, fetching in a server component is shorter and faster.
@end

@card What does `'use client'` mark? :: The boundary where browser code starts. That file and what it imports are sent to the browser.
@card How does a client component show a server component? :: It receives it as `children` or another prop from a server component.
@card Can you pass a function from a server to a client component? :: No, unless it's a server function marked `'use server'`.
