---
title: Where pages are made
goal: Say where and when a page's HTML is made, and fix a hydration mismatch.
min: 13
needs: react/state, react/effects
---
A café's menu page opens on a phone with a weak signal. In the React apps you've built so far, the server sends an almost empty HTML file, and the phone has to download and run JavaScript before any menu appears.

```html
<body>
  <div id="root"></div>
  <script src="/bundle.js"></script>
</body>
```

That's **client rendering**: the browser makes the page. You can also make the HTML earlier, on a server, so there's something to read as soon as it arrives.

- **Server rendering**: made when someone asks, so it can use who they are and what's true right now.
- **Static**: made once, ahead of time (at build time), and the same file goes to everyone.
- **Streaming**: the server sends the parts that are ready, then the slower parts, in one response.

@predict js The same data, two moments. What gets printed?
let price = 10;
const builtEarlier = `Price: ${price}`;
const madeOnRequest = () => `Price: ${price}`;
price = 12;
console.log(builtEarlier);
console.log(madeOnRequest());
== options
Price: 10\nPrice: 12
Price: 12\nPrice: 12
Price: 10\nPrice: 10
== output
Price: 10
Price: 12
== why
A static page is a snapshot from the build. It's very fast to serve, and it's stale until something builds it again.
@end

@sort Pick the best moment to make each page.
== buckets
Static, at build time
On the server, per request
In the browser
== items
1 A company's "About us" page | Same for everyone and rarely changes, so build it once.
2 Your own bank balance | Different for each person and must be current.
3 The preview that redraws while you drag a photo to crop it | It reacts to your hand many times a second. Only the browser can.
1 A help article that changes twice a year | A rebuild or a cache refresh is enough.
2 Search results for whatever was typed in the address | Each request is different.
3 A chess piece following your finger as you drag it | It has to move the instant your finger does, on your screen.
== why
One app usually mixes all three, often on one page.
@end

## Then the browser takes over

HTML alone can be read, but a `button` in it does nothing yet. React has to load in the browser and attach your event handlers to the HTML that's already there. That step is **hydration**.

@demo react Readable first, clickable later
Press **Add** before loading the JavaScript, then after.
== file src/main.jsx
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

const root = document.getElementById('root');
// The "server" turns the component into plain HTML.
root.innerHTML = renderToString(<App />);

// The "browser" hydrates only when the JavaScript arrives.
const load = document.createElement('button');
load.textContent = 'Load the JavaScript';
load.onclick = () => {
  hydrateRoot(root, <App />);
  load.remove();
};
document.body.append(load);
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [cups, setCups] = useState(0);
  return (
    <main>
      <h1>Flat white</h1>
      <button onClick={() => setCups(cups + 1)}>Add ({cups})</button>
    </main>
  );
}
== tests
test('dead before hydration, alive after', async () => {
  await user.click(screen.getByRole('button', { name: 'Add (0)' }));
  expect(screen.getByRole('button', { name: 'Add (0)' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Load the JavaScript' }));
  await wait(50);
  await user.click(screen.getByRole('button', { name: 'Add (0)' }));
  await screen.findByRole('button', { name: 'Add (1)' });
});
== why
`renderToString` comes from React's `react-dom/server` package. It runs your component once and returns a string. `hydrateRoot` doesn't build the page again: it adopts what's there.
@end

Hydration only works if the browser's first render matches the server's HTML. When it doesn't, React reports a **hydration mismatch**.

@web react Fix the mismatch
This header greets a returning customer. The server has no `localStorage`, so `main.jsx` renders the server HTML first and only then saves the name, which acts out the difference. The console shows the mismatch. Make the first render match, and still show the name.
== file src/App.jsx
export default function App() {
  const name = localStorage.getItem('name');

  return (
    <header>
      <p>Hello, {name ?? 'guest'}</p>
    </header>
  );
}
== lock src/main.jsx
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

const root = document.getElementById('root');
localStorage.removeItem('name');
root.innerHTML = renderToString(<App />); // on the server: nothing saved
localStorage.setItem('name', 'Ravi'); // in Ravi's browser: a saved name

hydrateRoot(root, <App />, {
  onRecoverableError: (error) => console.log('Mismatch:', error.message),
});
== solve src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [name, setName] = useState(null);

  useEffect(() => {
    setName(localStorage.getItem('name'));
  }, []);

  return (
    <header>
      <p>Hello, {name ?? 'guest'}</p>
    </header>
  );
}
== wrong src/App.jsx | hiding the warning, which also keeps the server's text on screen
export default function App() {
  const name = localStorage.getItem('name');

  return (
    <header>
      <p suppressHydrationWarning>Hello, {name ?? 'guest'}</p>
    </header>
  );
}
== wrong src/App.jsx | checking for window, which is true during hydration, so the renders still differ
export default function App() {
  const name = typeof window !== 'undefined' ? localStorage.getItem('name') : null;

  return (
    <header>
      <p>Hello, {name ?? 'guest'}</p>
    </header>
  );
}
== tests
test('hydration reports no mismatch', async () => {
  await wait(300);
  expect(logs().join('\n')).not.toContain('Mismatch');
});
test('the saved name still appears', async () => {
  await screen.findByText('Hello, Ravi');
});
== hint
The first render has to give what the server gave: `guest`. The name can arrive one render later.
== hint
Keep the name in state that starts as `null`, and read `localStorage` inside `useEffect`. Effects don't run on the server.
== why
Both first renders now say "guest". The effect runs after hydration, sets the name, and React updates the page the normal way. The usual causes of a mismatch are the same kind of thing: `Date.now()`, `Math.random()`, dates formatted for the visitor's locale, `window` checks and invalid HTML nesting.
@end

## Why a framework

React draws components. It doesn't decide which address shows which component, where HTML gets made, how code is split into small downloads or how data reaches the page. **Next.js** makes those decisions for you, and it's what this line teaches.

@quiz Which of these does Next.js add on top of React? Choose all.
+ Pages chosen by folders and files | Yes. The `app` folder is the router.
+ HTML made on a server or at build time | Yes. React has the tools, Next.js wires them into a working app.
+ Splitting your JavaScript so each page downloads less | Yes. The build does it.
- State that makes a component redraw | That's `useState`, which is React.

@end

The preview here is **our own small model** of Next.js: React's real server components run in your browser, but there's no server, no build and no HTML made ahead of time. A real `next build` also bundles and minifies your code, prerenders what it can into HTML, and optimises images and fonts. The files you write are the same.

@ask
? Is server rendering always better than client rendering?
No. A page behind a login that's mostly buttons and dragging gains little from it. It helps most when people need to read something quickly, or when search engines and link previews need the content.
? Does hydration download the HTML again?
No. The HTML stays. The browser downloads JavaScript, then React walks the existing elements and attaches handlers to them.
? How do I start a real project?
Run `npx create-next-app@latest` with Node 20.9 or newer. Accept the recommended defaults. They set up the App Router, which every lesson here uses, and TypeScript, which these lessons leave out.
@end

@card What is hydration? :: React attaching event handlers to HTML that was already made, so the page becomes interactive.
@card What causes a hydration mismatch? :: The browser's first render differing from the server's HTML, for example from `Date.now()`, `Math.random()` or `localStorage`.
@card Static or per request: which can show who's asking? :: Per request. A static page is made once and is the same for everyone.
