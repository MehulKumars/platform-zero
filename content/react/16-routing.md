---
title: Routing
goal: Give each screen its own address, with links, parameters and pages that behave like pages.
min: 16
needs: react/lists, react/refs
---
A bike rental site built as one component has one address. Nobody can bookmark the cargo bikes, the Back button leaves the site, and a shared link opens the front page.

A **router** shows different components for different addresses. The examples here use React Router, and everything comes from the `react-router` package.

@quiz A visitor has two bikes in a basket kept in React state, and follows `<a href="/bikes">`. What happens to the basket?
- It stays, because it's the same site | A normal link asks the server for a new page, and the JavaScript starts again.
+ It's emptied, because the whole app loads again | Right. `<Link>` changes the address without reloading, so state survives.
- It stays, as long as `/bikes` uses the same component | The old page is thrown away whatever the new one renders.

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

`path="bikes/:id"` matches `/bikes/2`, and `useParams()` gives `{ id: '2' }`. Routes can nest: the outer one draws the shared layout and puts the matching inner one where it renders `<Outlet />`.

@web react A page for each bike
Make each name in the list a link. Keep the list on screen and show the chosen bike below it, at `/bikes/1` and so on, with its name as a heading. For an unknown number, show **No such bike**.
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
test('a bike has its own address', async () => {
  await go('/bikes/3');
  expect(await screen.findByRole('heading', { name: 'Hill Goat' })).toBeVisible();
});
test('an unknown number is handled', async () => {
  await go('/bikes/99');
  expect(await screen.findByText(/no (such )?bike/i)).toBeVisible();
});
== hint
Make the list a layout route at `/`, with `<Outlet />` where the detail goes, and a child route `bikes/:id`.
== hint
Everything from the address is text. Compare with `Number(id)`.
== why
The list is rendered once and stays. Only the part inside the outlet changes.
@end

Anything after `?` is a **search param**: filters, sorting, a page number. If a colleague should be able to send it as a link, keep it in the address instead of in state.

@predict js The address ends in `?page=2`. What does this print?
const params = new URLSearchParams('?page=2');

console.log(params.get('page') + 1);
console.log(Number(params.get('page')) + 1);
console.log(params.get('sort'));
== options
3\n3\nundefined
21\n3\nnull
21\n3\nundefined
== output
21
3
null
== why
Everything in an address is text, and a missing param is `null`. Convert and give defaults at the point where you read it, and expect people to type nonsense there.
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

@sort Where should each of these live?
== buckets
In the path
In search params
In component state
== items
1 Which bike you're looking at | It names the thing on screen, so it's part of the address's path.
2 Sorting by price | A way of looking at the same page, worth sharing.
3 Whether a dropdown menu is open | Nobody wants it bookmarked.
2 Page 3 of the results | Reload and Back should keep your place.
3 A half-typed message | It's a draft, and private until sent.
== why
Ask whether someone would want it back after a reload, or in a link.
@end

## Pages with a door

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

A real page load starts at the top and tells a screen reader that something new arrived. Changing the route does neither, so you have to.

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
  await wait(150);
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

@ask
? Why does a refresh on `/bikes/2` give a 404 once deployed?
The server looks for a file at that path. Configure it to answer every page address with `index.html`, and let the router take over.
? Why does `main.jsx` pass `useTransitions={false}`?
By default a navigation is a transition. A text box whose value comes from the address can't wait for one, and typing in the middle of the text would go wrong.
? Do I need this with Next.js?
No. Next.js builds routes from your folders and has its own `Link`. The ideas of params, layouts and search params carry over.
? What else does React Router do?
With `createBrowserRouter` it can load data before showing a page, and restore scroll positions for you with `ScrollRestoration`. This lesson used its smallest mode.
@end

@card Why use `<Link>` instead of `<a>` inside a React app? :: A plain link reloads the whole app and loses its state.
@card Which kind of state belongs in search params? :: Whatever a person should be able to reload, go Back to or share, such as filters and page numbers.
@card Does a protected route protect data? :: No. It hides screens. The server must check every request.
