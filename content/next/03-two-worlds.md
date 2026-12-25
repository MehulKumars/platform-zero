---
title: Server and client components
goal: Draw the line between server and browser code, and predict what crosses it.
min: 30
needs: next/where-pages-are-made, react/state
---
A café's product page reads a price from a database and has a heart button for favourites. The database needs a secret password, so that code must never reach a visitor's phone. The button needs to react to a tap, so its code must.

In the `app` folder every component is a **server component** unless something says otherwise. It can be `async`, read databases and use secrets, and its code is never sent. It can't use `useState`, `useEffect` or `onClick`, because it's finished before anyone can tap anything.

A file whose first line is `'use client'` holds **client components**, which can do all of that.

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

## The line is drawn between imports

`'use client'` is written at the top of one file, but it affects more than that file. To see how far it reaches, look at which file imports which. That map is called the **module graph**, and a "module" here means one file.

@rule Which code goes to the browser
1. Start on the server. Layouts and pages are server code, and so is every file they import.
2. A file with `'use client'` is a doorway. It, **everything it imports**, and everything those import, belong to the client side and are sent to the browser.
3. Files below a doorway don't need the line themselves.
4. A file imported from both sides exists on both sides.
5. An element handed to a client component as `children`, or as any other prop, isn't an import. It's rendered on the server and arrives finished.
@end

@walk text Six files, one request
The arrows are `import` lines. Watch which side each file lands on as the server answers `GET /order`.
== code
app/layout.jsx          imports nothing
app/order/page.jsx      imports menu.js, price.js, basket.jsx
lib/menu.js             imports nothing
app/order/basket.jsx    'use client', imports stepper.jsx, price.js
app/order/stepper.jsx   imports nothing
lib/price.js            imports nothing
== step 1 2
| row Server side: layout.jsx | page.jsx
| row Client side:
The server matches `/order` and starts with the layout and the page. Neither has the directive, so both are server code.
== step 3
| row Server side: layout.jsx | page.jsx | menu.js | price.js
`page.jsx` imports `menu.js`, which reads the database, and `price.js`, which formats money. Imported from server code, they're server code.
== step 4
| row Client side: basket.jsx
`basket.jsx` starts with `'use client'`. The server code stops here: the payload gets a reference to this file and the props the page passed.
== step 5 6
| row Client side: basket.jsx | stepper.jsx | price.js
| ask: stepper.jsx has no directive. Where does it run? :: As client code, because a client file imports it | On the server only, because nothing marks it | Nowhere until you add 'use client'
Everything below the doorway is client code. `price.js` is now on **both** sides: the page uses it on the server and the basket uses it in the browser.
== step
| row Browser receives: HTML | payload | basket.jsx | stepper.jsx | price.js
**Sent**: the HTML, the payload, and the JavaScript for the three client files. `layout.jsx`, `page.jsx` and `menu.js` stay behind.
== step 4
| row Browser receives: HTML | payload | basket.jsx | stepper.jsx | price.js | hydrated
**In the browser**, React hydrates the basket. On a later `<Link>` visit to `/order`, the server runs the page again and sends only a payload.
@end

@sort Which of these files have their code sent to the browser? `page.jsx` imports `orders.js`, `order-list.jsx` and `filter.jsx`. `filter.jsx` starts with `'use client'` and imports `chip.jsx` and `format.js`. `order-list.jsx` imports `format.js`.
== buckets
Stays on the server
Sent to the browser
== items
1 page.jsx | A page with no directive is a server component.
1 orders.js | Only server code imports it.
1 order-list.jsx | No directive, and no client file imports it.
2 filter.jsx | It has the directive.
2 chip.jsx | No directive needed: a client file imports it.
2 format.js | The server list uses it too, but the import from `filter.jsx` is enough to send it.
== why
Follow the imports downward from each `'use client'`. Whatever you reach is in the download. So put the directive on the smallest file that needs the browser, and keep big libraries above it.
@end

## It doesn't mean "browser only"

Client components are also run on the server, to make the HTML of a first visit. The directive means "this code **also** goes to the browser".

@quiz A client component has `const wide = window.innerWidth > 800;` in its body. What happens on a first visit?
- It works, because client components run in the browser | They run on the server first, to make the HTML, and there's no `window` there.
+ Rendering it on the server fails, because `window` isn't defined | Right. Read browser things in an effect or an event handler, which only run in the browser.
- Next.js skips the component on the server | It doesn't skip it. It runs it like any other.

@end

## Passing through, without importing

Rule 5 is how server content gets inside a client box.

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
The page runs on the server, so it renders `Reviews` there and hands the result to `Panel` as `children`. The panel file imports nothing from the server. It receives finished output and decides where, and whether, to show it.
@end

## What can cross

A prop going from a server component to a client component is written into the payload and sent over the network. React has to **serialise** it: turn it into data that can be rebuilt on the other side.

@rule What a server component may pass to a client component
| Crosses | Doesn't cross |
|---|---|
| strings, numbers, booleans, `null`, `undefined`, big integers | ordinary functions |
| plain objects and arrays of things that cross | instances of your own classes |
| `Date`, `Map`, `Set` | objects with no prototype |
| promises (the client reads them with `use`) | most other built-ins, such as a `URL` |
| elements such as `<Reviews />` | |
| server functions, marked `'use server'` | |
@end

A **plain object** is one written as `{ ... }`. An object with no prototype looks the same when you log it, but some database libraries return rows like that. Copying it with `{ ...row }` makes it plain.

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

@quiz A server component passes these props to a client component. Which ones arrive? Choose all.
+ `soldOn={new Date()}` | Dates are serialised and arrive as dates.
+ `stock={new Map([['oat', 3]])}` | Maps cross, and arrive as maps.
- `basket={new Basket()}`, where `Basket` is your class | Its methods are code. Send the data it holds as a plain object.
+ `reviews={getReviews()}`, a promise, not awaited | The promise crosses. The client component reads it with `use` inside a `<Suspense>`.
- `onSave={(id) => save(id)}` | A function written here can't be sent. It has to be a server function, or be defined in the client file.

@end

## Context and libraries

Server components can't create or read React context. The provider has to be a client component, and it takes `children`. That way the layout stays on the server, and so does whatever pages put inside.

A library from npm that uses hooks but has no `'use client'` of its own breaks when a server component imports it. Give it a doorway of your own, one small file:

```jsx
// app/carousel.jsx
'use client';
export { Carousel } from 'acme-carousel';
```

@web next A theme for everyone, a list that stays on the server
The page shows a theme button and a stock list. The button reads `ThemeContext` and expects `{ theme, toggle }`. Finish `app/theme.jsx`: a provider that starts as `'light'`, switches on `toggle`, and wraps what it's given in a `div` with `data-theme`. Then put it in the layout. The stock list must stay a server component.
== file app/theme.jsx
import { createContext } from 'react';

export const ThemeContext = createContext(null);

export default function ThemeProvider() {
  return null;
}
== file app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/page.jsx
import ThemeButton from './theme-button';
import Stock from './stock';

export default function Page() {
  return (
    <main>
      <h1>Bean counter</h1>
      <ThemeButton />
      <Stock />
    </main>
  );
}
== lock app/theme-button.jsx
'use client';
import { useContext } from 'react';
import { ThemeContext } from './theme';

export default function ThemeButton() {
  const { theme, toggle } = useContext(ThemeContext);
  return <button onClick={toggle}>Theme: {theme}</button>;
}
== lock app/stock.jsx
import { readStock } from '../lib/stock';

export default async function Stock() {
  const sacks = await readStock();
  return (
    <ul>
      {sacks.map((s) => <li key={s}>{s}</li>)}
    </ul>
  );
}
== lock lib/stock.js
import 'server-only';

export async function readStock() {
  return ['Huila, 3 sacks', 'Sidamo, 1 sack'];
}
== solve app/theme.jsx
'use client';
import { createContext, useState } from 'react';

export const ThemeContext = createContext(null);

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(theme === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext value={{ theme, toggle }}>
      <div data-theme={theme}>{children}</div>
    </ThemeContext>
  );
}
== solve app/layout.jsx
import ThemeProvider from './theme';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
== wrong app/theme.jsx | leaving out 'use client', so context and state are used in server code
import { createContext, useState } from 'react';

export const ThemeContext = createContext(null);

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(theme === 'light' ? 'dark' : 'light');
  return (
    <ThemeContext value={{ theme, toggle }}>
      <div data-theme={theme}>{children}</div>
    </ThemeContext>
  );
}
== wrong app/theme.jsx | importing the stock list into the provider, which pulls server-only code into the browser
'use client';
import { createContext, useState } from 'react';
import Stock from './stock';

export const ThemeContext = createContext(null);

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(theme === 'light' ? 'dark' : 'light');
  return (
    <ThemeContext value={{ theme, toggle }}>
      <div data-theme={theme}>{children}<Stock /></div>
    </ThemeContext>
  );
}
== tests
test('the button switches the theme', async () => {
  await user.click(await screen.findByRole('button', { name: 'Theme: light' }));
  await screen.findByRole('button', { name: 'Theme: dark' });
  expect($('[data-theme]').getAttribute('data-theme')).toBe('dark');
});
test('the stock list is shown, inside the theme', async () => {
  await waitFor(() => expect($$('[data-theme] li')).toHaveLength(2));
});
== hint
The provider is a client component: it holds state and creates context. It needs the directive, and it needs `children`.
== hint
`<ThemeContext value={{ theme, toggle }}>` around `<div data-theme={theme}>{children}</div>`. In the layout, wrap `{children}` in `<ThemeProvider>`.
== why
The provider is a client file, and everything passing through it as `children`, the stock list included, was rendered on the server. Importing `Stock` from the provider would have turned it into client code, and `server-only` refuses that.
@end

## Secrets in the wrong place

A secret usually sits in an **environment variable**, a named value given to the program from outside the code, read as `process.env.STRIPE_KEY`. In client code Next.js replaces it with an empty string, unless the name starts with `NEXT_PUBLIC_`.

A `NEXT_PUBLIC_` value is pasted into the JavaScript during the build. Anyone can read it there, and changing it later does nothing until you build again.

@quiz A client component reads `process.env.STRIPE_KEY`. What happens in a real Next.js build?
- The key is sent to the browser | Next.js holds back variables that aren't marked public.
+ It's empty in the browser. Only variables starting with `NEXT_PUBLIC_` are included | Right. Keep secrets in server components and functions, and never add that prefix to a secret.
- The build stops with an error | No error. The value is replaced with an empty string, which makes this a quiet bug.

@end

A file that must never reach the browser can say so, with `import 'server-only';` as a line. If any client file imports it, the build stops.

| The error says | What happened |
|---|---|
| It names a hook such as `useState` and asks for `"use client"` | A server component used a client feature. |
| `Event handlers cannot be passed to Client Component props` | A server component has `onClick`. |
| `Functions cannot be passed directly to Client Components` | A plain function was passed across. |
| `'server-only' cannot be imported from a Client Component module` | Server code was pulled into the download. |

@why Why server is the default
Every file sent to the browser has to be downloaded and run, often on a phone. With the server as the default, a large library or a secret stays behind unless you ask for it to travel. The cost is that you have to think about the line, and only data can cross it, because a network carries data and can't carry a running function with everything it remembers.
@end

The preview checks these rules as React does, with some messages worded differently. It has no build, so it doesn't replace environment variables.

@ask
? Do I need `'use client'` on every client component?
No. Only on the files that server code imports. Everything they import is client code already.
? Why not mark everything and stop thinking about it?
Every visitor would download all of it, and no component could read your data directly.
? Can a client component fetch data?
Yes, through a route on your server or a server function. For data the page needs as it opens, reading it in a server component is shorter and faster.
@end

@card What does <code>'use client'</code> mark? :: A doorway in the module graph. That file and all it imports are sent to the browser.
@card Does a client component run on the server? :: Yes, on a first visit, to make the HTML.
@card How does a client component show a server component? :: It receives it as <code>children</code> or another prop. It doesn't import it.
@card Why can't an ordinary function be passed from server to client? :: Props are sent as data over the network, and a function is code.
