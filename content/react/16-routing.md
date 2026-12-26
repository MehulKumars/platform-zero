---
title: Routing
goal: Give each screen its own address, with links, parameters and pages that behave like pages.
min: 20
v: 2
needs: react/lists, react/refs, react/boundaries
---
A bike rental site built as one component has one address. Nobody can bookmark the cargo bikes, the Back button leaves the site, and a shared link opens the front page.

@pic One address against one per screen
<svg viewBox="0 0 460 170">
  <text x="115" y="20">one address</text>
  <rect class="bad" x="20" y="32" width="190" height="40" rx="8"/>
  <text class="code" x="115" y="58">/</text>
  <rect class="box" x="20" y="90" width="190" height="66" rx="8"/>
  <text x="115" y="128">every screen</text>
  <text x="345" y="20">one per screen</text>
  <rect class="good" x="250" y="32" width="190" height="34" rx="8"/>
  <text class="code" x="345" y="55">/</text>
  <rect class="good" x="250" y="76" width="190" height="34" rx="8"/>
  <text class="code" x="345" y="99">/bikes</text>
  <rect class="good" x="250" y="120" width="190" height="34" rx="8"/>
  <text class="code" x="345" y="143">/bikes/2</text>
</svg>
== alt
On the left, every screen hides behind the single address slash. On the right, the front page, the bikes and bike 2 each have their own address.
@end

A **router** shows different components for different addresses, and changes the address without loading a new page. Here we use **React Router**, from the `react-router` package.

@word router, routers :: The part of an app that reads the address and decides which screen to show.

@quiz A visitor has two bikes in a basket kept in React state, and follows `<a href="/bikes">`. What happens to the basket?
- It stays, because it's the same site | A normal link asks the server for a new page, and the JavaScript starts again.
+ It's emptied, because the whole app loads again | Right. `<Link>` changes the address without reloading, so state survives.
- It stays, as long as `/bikes` uses the same component | The old page is thrown away whatever the new one renders.

@end

## Paths and elements

A **route** pairs a path with an element. `<Routes>` looks at the current address and renders the route that matches. `<BrowserRouter>` wraps the app and keeps track of the address.

@word ~route, routes :: One pair of a path and what to show at it, such as `/bikes` and the list of bikes.

@anatomy jsx A route table
<Routes>
  <Route path="/bikes" element={<Bikes />} />
  <Route path="*" element={<NotFound />} />
</Routes>
<Link to="/bikes">Bikes</Link>
== part path="/bikes" :: Path | The address this route answers.
== part element={<Bikes />} :: Element | What to draw there.
== part path="*" :: Catch-all | Whatever no other route fits.
== part <Link to="/bikes">Bikes</Link> :: Link | Changes the address without reloading.
@end

@web react Three pages and a basket
Make `/` show `Home`, `/bikes` show `Bikes`, and any other address show `NotFound`. The basket must survive moving between them. The router is already wrapped around `App` in `main.jsx`.
== file src/App.jsx
import { useState } from 'react';
import { Bikes, Home, NotFound } from './pages.jsx';

export default function App() {
  const [basket, setBasket] = useState(0);
  return (
    <>
      <nav>
        <a href="/">Home</a> <a href="/bikes">Bikes</a>
      </nav>
      <button onClick={() => setBasket(basket + 1)}>Basket: {basket}</button>
      <main>
        <Home />
      </main>
    </>
  );
}
== lock src/pages.jsx
export function Home() {
  return <h1>Spoke &amp; Saddle</h1>;
}

export function Bikes() {
  return <h1>Our bikes</h1>;
}

export function NotFound() {
  return <h1>Page not found</h1>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Bikes, Home, NotFound } from './pages.jsx';

export default function App() {
  const [basket, setBasket] = useState(0);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/bikes">Bikes</Link>
      </nav>
      <button onClick={() => setBasket(basket + 1)}>Basket: {basket}</button>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bikes" element={<Bikes />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
== wrong src/App.jsx | forgetting that an address nobody planned for still needs a page
import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Bikes, Home, NotFound } from './pages.jsx';

export default function App() {
  const [basket, setBasket] = useState(0);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/bikes">Bikes</Link>
      </nav>
      <button onClick={() => setBasket(basket + 1)}>Basket: {basket}</button>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bikes" element={<Bikes />} />
        </Routes>
      </main>
    </>
  );
}
== tests
const go = async (path) => {
  history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  await wait(30);
};
test('the Bikes link shows the bikes', async () => {
  await user.click(screen.getByRole('link', { name: 'Bikes' }));
  expect(await screen.findByRole('heading', { name: 'Our bikes' })).toBeVisible();
  expect(location.pathname).toBe('/bikes');
});
test('the basket survives moving around', async () => {
  await user.click(screen.getByRole('button', { name: 'Basket: 0' }));
  await user.click(screen.getByRole('link', { name: 'Bikes' }));
  await screen.findByRole('heading', { name: 'Our bikes' });
  expect(screen.getByRole('button', { name: 'Basket: 1' })).toBeVisible();
});
test('an unknown address says so', async () => {
  await go('/unicycles');
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
});
== hint
`<Routes>` holds a `<Route path="..." element={<Component />} />` for each page.
== hint
Swap each `<a href>` for `<Link to>`. The route `path="*"` catches everything else.
== why
`BrowserRouter` watches the address. `Routes` picks the best match and renders it.
@end

## Addresses with parts in them

A path is made of **segments**, the pieces between slashes. In `path="bikes/:id"`, the one starting with a colon is a **dynamic segment**. It matches any text there, and `useParams()` hands it to you: at `/bikes/2` you get `{ id: '2' }`.

@word dynamic segment, dynamic segments :: A part of a path, written with a colon like `:id`, that matches any text and hands it to you.

### Routes inside routes

Routes can **nest**. The outer route draws what its pages share, and puts the matching inner route where it renders `<Outlet />`. An **index route**, `<Route index element={...} />`, fills the outlet at the parent's own address.

@pic A layout with an outlet
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="14" width="440" height="140" rx="12"/>
  <text class="soft start" x="26" y="40">Layout: stays on screen</text>
  <rect class="main" x="26" y="56" width="190" height="80" rx="8"/>
  <text x="121" y="101">list of bikes</text>
  <rect class="mark" x="244" y="56" width="190" height="80" rx="8"/>
  <text class="code" x="339" y="90">&lt;Outlet /&gt;</text>
  <text class="soft" x="339" y="116">changes with :id</text>
</svg>
== alt
The layout holds the list, which stays, and an outlet, which shows whatever the current child route draws.
@end

@walk jsx What happens at /bikes/2
== code
<Route path="/" element={<Layout />}>
  <Route index element={<PickOne />} />
  <Route path="bikes/:id" element={<BikeDetail />} />
</Route>
== step 1
| address = /bikes/2
The child paths are added to the parent's. This table offers two full paths: `/` and `/bikes/:id`.
== step 3
| row Matched: Layout | BikeDetail
| params = { id: '2' }
`/bikes/:id` fits: `bikes` is the same text and `:id` takes `2`. A match is a chain, the parent first and then the child.
== step 1
| row Rendered: Layout
`Layout` renders first, with its heading and list.
== step 3
| row Rendered: Layout | BikeDetail, inside Outlet
Where `Layout` says `<Outlet />`, React Router puts `BikeDetail`. It calls `useParams()` and finds bike 2.
== step 2
| ask: The visitor goes to "/". What fills the outlet? :: PickOne | BikeDetail with no id | Nothing at all
| address = /
| row Matched: Layout | PickOne
| row Rendered: Layout | PickOne, inside Outlet
The index route matches the parent's address exactly. `Layout` stays mounted, so whatever state it holds survives. Only the outlet's content changed.
@end

@web react A page for each bike
Make each name in the list a link. Keep the list on screen and show the chosen bike below it, at `/bikes/1` and so on, with its name as a heading. At `/`, show **Pick a bike** under the list. For an unknown number, show **No such bike**.
== file src/App.jsx
import { Link, Route, Routes } from 'react-router';
import { BIKES } from './bikes.js';

function BikeList() {
  return (
    <>
      <h1>Our bikes</h1>
      <ul>
        {BIKES.map((b) => (
          <li key={b.id}>{b.name}</li>
        ))}
      </ul>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<BikeList />} />
    </Routes>
  );
}
== lock src/bikes.js
export const BIKES = [
  { id: 1, name: 'Town Hopper', type: 'city', price: 12 },
  { id: 2, name: 'Long John', type: 'cargo', price: 28 },
  { id: 3, name: 'Hill Goat', type: 'city', price: 15 },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import { BIKES } from './bikes.js';

function Layout() {
  return (
    <>
      <h1>Our bikes</h1>
      <ul>
        {BIKES.map((b) => (
          <li key={b.id}><Link to={`/bikes/${b.id}`}>{b.name}</Link></li>
        ))}
      </ul>
      <Outlet />
    </>
  );
}

function BikeDetail() {
  const { id } = useParams();
  const bike = BIKES.find((b) => b.id === Number(id));
  if (!bike) return <p>No such bike.</p>;
  return (
    <section>
      <h2>{bike.name}</h2>
      <p>{bike.price} a day</p>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<p>Pick a bike.</p>} />
        <Route path="bikes/:id" element={<BikeDetail />} />
      </Route>
    </Routes>
  );
}
== wrong src/App.jsx | comparing a number with the text from the address
import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import { BIKES } from './bikes.js';

function Layout() {
  return (
    <>
      <h1>Our bikes</h1>
      <ul>
        {BIKES.map((b) => (
          <li key={b.id}><Link to={`/bikes/${b.id}`}>{b.name}</Link></li>
        ))}
      </ul>
      <Outlet />
    </>
  );
}

function BikeDetail() {
  const { id } = useParams();
  const bike = BIKES.find((b) => b.id === id);
  if (!bike) return <p>No such bike.</p>;
  return (
    <section>
      <h2>{bike.name}</h2>
      <p>{bike.price} a day</p>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<p>Pick a bike.</p>} />
        <Route path="bikes/:id" element={<BikeDetail />} />
      </Route>
    </Routes>
  );
}
== tests
const go = async (path) => {
  history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  await wait(30);
};
test('choosing a bike shows it under the list', async () => {
  await user.click(screen.getByRole('link', { name: 'Long John' }));
  expect(await screen.findByRole('heading', { name: 'Long John' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Hill Goat' })).toBeVisible();
  expect(location.pathname).toBe('/bikes/2');
});
test('the front page asks you to pick', async () => {
  expect(await screen.findByText(/pick a bike/i)).toBeVisible();
});
test('a bike has its own address', async () => {
  await go('/bikes/3');
  expect(await screen.findByRole('heading', { name: 'Hill Goat' })).toBeVisible();
});
test('an unknown number is handled', async () => {
  await go('/bikes/99');
  expect(await screen.findByText(/no (such )?bike/i)).toBeVisible();
});
== hint
Make the list a layout route at `/`, with `<Outlet />` where the detail goes, an index child for the message and a child route `bikes/:id`.
== hint
Everything from the address is text. Compare with `Number(id)`.
== why
The list is rendered once and stays. Only the part inside the outlet changes.
@end

### Which route wins

Writing order doesn't decide. React Router scores each full path and picks the highest: fixed text such as `new` beats a dynamic `:id`, an index route beats its parent's bare path, and `*` wins only when nothing else fits.

## The address holds your filters

Anything after `?` is a **search param**: filters, sorting, a page number. If a colleague should be able to send it as a link, keep it in the address instead of in state.

@word search param, search params :: A name and value after the `?` in an address, such as `type=cargo`.

@anatomy text An address, taken apart
/bikes/2?type=cargo&page=2
== part /bikes/2 :: Path | Which thing you're looking at.
== part type=cargo :: Search param | How you're looking at it.
== part page=2 :: Another one | Joined to the first with `&`.
@end

`useSearchParams()` works much like `useState`, with the address as the storage. `URLSearchParams` is the built-in object that reads and writes the text.

### Two traps

Everything in an address is text, so `params.get('page')` gives `'2'`, not 2, and `null` when it's missing. And setting the params replaces the **whole** query string. Pass `{ replace: true }` to avoid a history step on each key press.

@why Why the address holds this state
You could keep `const [page, setPage] = useState('home')`. Then React knows where you are and the browser doesn't: reload forgets it, Back ignores it, and a link can't say it.

The address is state the whole web already understands. The price is that everything in it is text anybody can type.
@end

@web react Filters you can share
Move the search text and type into the address, as `?q=...&type=...`. Changing one must keep the other. Use `replace` so typing doesn't fill the history.
== file src/App.jsx
import { useState } from 'react';
import { BIKES } from './bikes.js';

export default function App() {
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const shown = BIKES.filter(
    (b) => (type === 'all' || b.type === type) && b.name.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <main>
      <label>Search <input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <label>
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All</option>
          <option value="city">City</option>
          <option value="cargo">Cargo</option>
        </select>
      </label>
      <ul>
        {shown.map((b) => <li key={b.id}>{b.name}</li>)}
      </ul>
    </main>
  );
}
== lock src/bikes.js
export const BIKES = [
  { id: 1, name: 'Town Hopper', type: 'city', price: 12 },
  { id: 2, name: 'Long John', type: 'cargo', price: 28 },
  { id: 3, name: 'Hill Goat', type: 'city', price: 15 },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { useSearchParams } from 'react-router';
import { BIKES } from './bikes.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? 'all';
  const shown = BIKES.filter(
    (b) => (type === 'all' || b.type === type) && b.name.toLowerCase().includes(q.toLowerCase())
  );

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      next.set(name, value);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <label>Search <input value={q} onChange={(e) => update('q', e.target.value)} /></label>
      <label>
        Type
        <select value={type} onChange={(e) => update('type', e.target.value)}>
          <option value="all">All</option>
          <option value="city">City</option>
          <option value="cargo">Cargo</option>
        </select>
      </label>
      <ul>
        {shown.map((b) => <li key={b.id}>{b.name}</li>)}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | setting one param and throwing the others away
import { useSearchParams } from 'react-router';
import { BIKES } from './bikes.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? 'all';
  const shown = BIKES.filter(
    (b) => (type === 'all' || b.type === type) && b.name.toLowerCase().includes(q.toLowerCase())
  );

  function update(name, value) {
    setParams({ [name]: value }, { replace: true });
  }

  return (
    <main>
      <label>Search <input value={q} onChange={(e) => update('q', e.target.value)} /></label>
      <label>
        Type
        <select value={type} onChange={(e) => update('type', e.target.value)}>
          <option value="all">All</option>
          <option value="city">City</option>
          <option value="cargo">Cargo</option>
        </select>
      </label>
      <ul>
        {shown.map((b) => <li key={b.id}>{b.name}</li>)}
      </ul>
    </main>
  );
}
== tests
const go = async (path) => {
  history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  await wait(30);
};
test('choosing a type puts it in the address', async () => {
  await user.selectOptions(screen.getByRole('combobox'), 'cargo');
  expect(location.search).toContain('type=cargo');
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
});
test('a shared link opens already filtered', async () => {
  await go('/?type=city&q=hill');
  expect(screen.getByRole('textbox')).toHaveValue('hill');
  expect(screen.getByRole('combobox')).toHaveValue('city');
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
});
test('typing keeps the chosen type', async () => {
  await user.selectOptions(screen.getByRole('combobox'), 'city');
  await user.type(screen.getByRole('textbox'), 'o');
  expect(location.search).toContain('type=city');
  expect(location.search).toContain('q=o');
});
== hint
`const [params, setParams] = useSearchParams();` and read with `params.get('q') ?? ''`. Delete the two `useState` lines.
== hint
Copy first: `const next = new URLSearchParams(old); next.set(name, value);`.
== why
The address is now the only copy of the filters, so reload, Back and sharing all work.
@end

## Moving people from code

People should move by clicking links, which open in a new tab and are announced as links. Sometimes the app moves them itself, such as after a form is saved. `useNavigate()` gives you a function for that.

Call it in an event handler or an effect, never while rendering. To redirect during a render, return `<Navigate to="..." />`. `useLocation()` tells you where you are now.

@flow A guarded page
== between Visitor | App | Sign-in
== steps
1 > 2 opens /admin
2 . not signed in
2 > 3 sends them on, remembering /admin
3 . signs in
3 > 2 goes back to /admin
== note
This only chooses what to show. The server must still check every request.
@end

@web react Staff only
Send visitors who aren't signed in from `/admin` to `/login`, then bring them back after they sign in. Pressing Back afterwards must not land on the sign-in page. `Login` reads `state.from` to know where to return.
== file src/App.jsx
import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Admin, Home, Login } from './pages.jsx';

export default function App() {
  const [staff, setStaff] = useState(false);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/admin">Admin</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onSignIn={() => setStaff(true)} />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </>
  );
}
== lock src/pages.jsx
import { useNavigate, useLocation } from 'react-router';

export function Home() {
  return <h1>Spoke &amp; Saddle</h1>;
}

export function Admin() {
  return <h1>Fleet admin</h1>;
}

export function Login({ onSignIn }) {
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';

  function signIn() {
    onSignIn();
    navigate(from, { replace: true });
  }

  return (
    <>
      <h1>Staff sign in</h1>
      <button onClick={signIn}>Sign in</button>
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Admin, Home, Login } from './pages.jsx';

function RequireStaff({ staff, children }) {
  const location = useLocation();
  if (!staff) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  const [staff, setStaff] = useState(false);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/admin">Admin</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onSignIn={() => setStaff(true)} />} />
        <Route path="/admin" element={<RequireStaff staff={staff}><Admin /></RequireStaff>} />
      </Routes>
    </>
  );
}
== wrong src/App.jsx | adding the redirect to history, so Back returns to it
import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Admin, Home, Login } from './pages.jsx';

function RequireStaff({ staff, children }) {
  const location = useLocation();
  if (!staff) {
    return <Navigate to="/login" state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  const [staff, setStaff] = useState(false);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/admin">Admin</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onSignIn={() => setStaff(true)} />} />
        <Route path="/admin" element={<RequireStaff staff={staff}><Admin /></RequireStaff>} />
      </Routes>
    </>
  );
}
== wrong src/App.jsx | not saying where the visitor was heading
import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Admin, Home, Login } from './pages.jsx';

function RequireStaff({ staff, children }) {
  const location = useLocation();
  if (!staff) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const [staff, setStaff] = useState(false);
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/admin">Admin</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onSignIn={() => setStaff(true)} />} />
        <Route path="/admin" element={<RequireStaff staff={staff}><Admin /></RequireStaff>} />
      </Routes>
    </>
  );
}
== tests
test('a visitor is sent to sign in', async () => {
  await user.click(screen.getByRole('link', { name: 'Admin' }));
  expect(await screen.findByRole('heading', { name: 'Staff sign in' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Fleet admin' })).toBeNull();
});
test('signing in returns to the page asked for', async () => {
  await user.click(screen.getByRole('link', { name: 'Admin' }));
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('heading', { name: 'Fleet admin' })).toBeVisible();
});
test('Back does not show the sign-in page again', async () => {
  await user.click(screen.getByRole('link', { name: 'Admin' }));
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  await screen.findByRole('heading', { name: 'Fleet admin' });
  history.back();
  await wait(100);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Spoke & Saddle' })).toBeVisible());
});
== hint
Write a component that renders `<Navigate to="/login" />` when not signed in, and its children otherwise.
== hint
Give `Navigate` two more props: `replace`, and `state={{ from: location.pathname }}` using `useLocation()`.
== why
This only chooses what to show. Anyone can edit the JavaScript in their own browser, so the server must check every request for staff data.
@end

## Arriving on a new page

A real page load starts at the top and tells a screen reader something new arrived. Changing the route does neither, so you do it: scroll to the top with `.scrollTo()` and focus the heading.

@web react Arrive at the top
After moving to another page, scroll to the top and focus its heading. Do nothing on the first load, so you don't take focus from the visitor.
== file src/App.jsx
import { Link, Route, Routes } from 'react-router';
import { Home, Prices } from './pages.jsx';

export default function App() {
  return (
    <>
      <nav style={{ position: 'sticky', top: 0 }}>
        <Link to="/">Home</Link> <Link to="/prices">Prices</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prices" element={<Prices />} />
        </Routes>
      </main>
    </>
  );
}
== lock src/pages.jsx
function Page({ title }) {
  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <div style={{ height: 1500 }}>A long page.</div>
    </>
  );
}

export const Home = () => <Page title="Home" />;
export const Prices = () => <Page title="Prices" />;
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { Home, Prices } from './pages.jsx';

function useNewPage() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.scrollTo(0, 0);
    document.querySelector('main h1')?.focus({ preventScroll: true });
  }, [pathname]);
}

export default function App() {
  useNewPage();
  return (
    <>
      <nav style={{ position: 'sticky', top: 0 }}>
        <Link to="/">Home</Link> <Link to="/prices">Prices</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prices" element={<Prices />} />
        </Routes>
      </main>
    </>
  );
}
== wrong src/App.jsx | moving focus on the first load too
import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { Home, Prices } from './pages.jsx';

function useNewPage() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector('main h1')?.focus();
  }, [pathname]);
}

export default function App() {
  useNewPage();
  return (
    <>
      <nav style={{ position: 'sticky', top: 0 }}>
        <Link to="/">Home</Link> <Link to="/prices">Prices</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prices" element={<Prices />} />
        </Routes>
      </main>
    </>
  );
}
== tests
test('the first load leaves focus alone', async () => {
  await screen.findByRole('heading', { name: 'Home' });
  await wait(400);
  expect(document.activeElement).toBe(document.body);
});
test('a new page starts at the top with focus on its heading', async () => {
  window.scrollTo(0, 600);
  await user.click(screen.getByRole('link', { name: 'Prices' }));
  const heading = await screen.findByRole('heading', { name: 'Prices' });
  await waitFor(() => expect(heading).toHaveFocus());
  expect(window.scrollY).toBeLessThan(50);
});
== hint
`useLocation().pathname` changes on navigation. Run an effect when it does.
== hint
Remember the previous pathname in a ref, and return early when it hasn't changed.
== why
The heading has `tabIndex={-1}`, so code can focus it without adding it to the Tab order. Watching `pathname`, not the whole address, leaves focus in a filter box while its search params change. Give each page its own title too. React 19 lets you render `<title>` inside the page component.
@end

### Send each page when it's needed

Every page you import at the top of a file is in the first download. `lazy` with a dynamic `import()` moves a page into its own file, fetched the first time it's drawn. It suspends while fetching, so give it a Suspense boundary around the part that changes.

@web react Reports on demand
Most visitors never open Reports, but everyone downloads it. Load it only when the route is first shown. While it loads, keep the menu on screen and show a `role="status"` message in the page area.
== file src/App.jsx
import { Link, Route, Routes } from 'react-router';
import Reports from './Reports.jsx';

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/reports">Reports</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<h1>Home</h1>} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </>
  );
}
== lock src/Reports.jsx
console.log('reports code loaded');

export default function Reports() {
  return <h1>Rental reports</h1>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter useTransitions={false}>
    <App />
  </BrowserRouter>
);
== solve src/App.jsx
import { Suspense, lazy } from 'react';
import { Link, Route, Routes } from 'react-router';

const Reports = lazy(() => import('./Reports.jsx'));

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/reports">Reports</Link>
      </nav>
      <main>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<h1>Home</h1>} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
== wrong src/App.jsx | using lazy with no Suspense boundary to catch the wait
import { lazy } from 'react';
import { Link, Route, Routes } from 'react-router';

const Reports = lazy(() => import('./Reports.jsx'));

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Home</Link> <Link to="/reports">Reports</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<h1>Home</h1>} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </>
  );
}
== tests
test('the reports code is not loaded at the start', async () => {
  await screen.findByRole('heading', { name: 'Home' });
  expect(logs()).not.toContain('reports code loaded');
});
test('opening Reports loads and shows it, with the menu still there', async () => {
  await user.click(screen.getByRole('link', { name: 'Reports' }));
  expect(screen.getByRole('link', { name: 'Home' })).toBeVisible();
  expect(screen.getByRole('status')).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Rental reports' })).toBeVisible();
  expect(logs()).toContain('reports code loaded');
});
== hint
Replace the `import` line with `const Reports = lazy(() => import('./Reports.jsx'));`, outside the component.
== hint
Put a `<Suspense>` inside `<main>`, around `<Routes>`.
== why
`import()` with brackets asks for a file while the program runs, and build tools put it in a separate download. The boundary sits below the menu, so only the page area shows the fallback. If that download fails, an error boundary around the same area catches it.
@end

@ask
? Why does a refresh on `/bikes/2` give a 404 once deployed?
The server looks for a file at that path. Configure it to answer every page address with `index.html`, and let the router take over.
? Why does `main.jsx` pass `useTransitions={false}`?
By default a navigation is a transition. A text box whose value comes from the address can't wait for one, and typing in the middle of the text would go wrong.
? Do I need this with Next.js?
No. Next.js builds routes from your folders and has its own `Link`. Params, layouts and search params carry over.
? What else does React Router do?
With `createBrowserRouter` it can load data and code for a route before showing it, and restore scroll positions. This lesson used its smallest mode.
@end

@card Why use <code>&lt;Link&gt;</code> instead of <code>&lt;a&gt;</code> inside a React app? :: A plain link reloads the whole app and loses its state.
@card Which kind of state belongs in search params? :: Whatever a person should be able to reload, go Back to or share, such as filters and page numbers.
@card Two routes match one address. Which wins? :: The more specific one: fixed text beats a dynamic segment, and <code>*</code> comes last. Writing order doesn't decide.
@card Does a protected route protect data? :: No. It hides screens. The server must check every request.
