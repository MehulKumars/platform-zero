---
title: Where pages are made
goal: Trace one visit from request to clickable page, and fix a hydration mismatch.
min: 25
needs: react/state, react/effects
---
You're opening a café's menu on a phone with a weak signal. In the React apps you've built so far, what comes over that signal first is a page with nothing in it.

```html
<body>
  <div id="root"></div>
  <script src="/bundle.js"></script>
</body>
```

The menu appears only after the phone has downloaded `bundle.js`, run it, and usually asked for the menu data as well. That's **client rendering**: the browser builds the page. ("Rendering" means running your components to find out what's on the screen.)

The HTML can be made earlier, somewhere else. Four words come up all through this course:

- A **server** is a program on another computer that waits for questions and answers them.
- A **request** is one question. `GET /menu` means "give me what's at `/menu`".
- A **response** is the answer to one request.
- A **build** is a step you run once, before anyone visits, that turns your source files into the files the server will use.

So a page can be made at build time (**static**: the same file for everyone), or on the server when a request arrives (**server rendering**: it can use who's asking and what's true right now).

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
The first line was made when `price` was 10 and never changes again. The function makes its text each time you call it, so it sees 12. A page made ahead of time behaves like `builtEarlier`: fast to hand out, and out of date until something makes it again.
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

## One visit, start to finish

**Next.js** is a framework around React. It decides which components answer which address, where they run and what gets sent. Here's a menu page with one button. The file `page.jsx` draws the page at `/menu`, and `add-button.jsx` starts with the line `'use client'`, which marks it as a **client component**: its code goes to the browser. Every other component is a **server component**: it runs only on the server.

Follow the row that shows what the browser holds.

@walk jsx Asking for /menu
== code
// app/menu/page.jsx, a server component
import AddButton from './add-button';

export default async function MenuPage() {
  const drink = await findDrink();
  return (
    <main>
      <h1>{drink.name}</h1>
      <AddButton item={drink.name} />
    </main>
  );
}
== step
| row Browser holds: the address /menu
**1. The browser sends a request**, `GET /menu`. That's all it has: an address. It has none of your code.
== step 4
| row Browser holds: the address /menu
| row Server: matched app/menu/page.jsx
**2. The server matches a route.** A route is the link between an address and the files that answer it. Here the folder `menu` answers `/menu`.
== step 5 8 9
| row Server: matched app/menu/page.jsx | ran MenuPage | made the payload
**3. The server runs the server components.** `findDrink()` runs here and returns a flat white. The result is written down as the **React Server Component payload**, or RSC payload: a description of the finished tree. It holds the heading with its text, and at the place of the button it leaves a hole that says "the component in `add-button.jsx` goes here, with `item` set to Flat white".
== step 9
| row Server: matched app/menu/page.jsx | ran MenuPage | made the payload | made the HTML
| ask: Next the server makes HTML. What happens to AddButton, a client component? :: It runs on the server too, so the button's markup is in the HTML | It's left out until the browser has loaded it | The server sends its source code inside the HTML
**4. The server makes HTML** from the payload. To fill the holes it runs the client components as well, so `AddButton` runs once on the server, with its state at the starting value. A "client component" is one that **also** runs in the browser.
== step
| row Browser holds: HTML | payload
| row Screen: Flat white | Add button (does nothing yet)
**5. The browser shows the HTML.** The response carries the HTML, with the payload tucked inside it. The menu can be read now. No event handler is attached, so tapping the button does nothing.
== step
| row Browser holds: HTML | payload | React | add-button.js
**6. The browser downloads JavaScript:** React, and the files the payload named. The code of `MenuPage` and `findDrink` is not among them.
== step
| row Browser holds: HTML | payload | React | add-button.js | React's tree of the page
**7. React reads the payload** and builds its own picture of the tree: these parts came from the server, and this hole gets `AddButton` with these props. It compares that with the HTML on screen.
== step
| row Screen: Flat white | Add button (works)
**8. Hydration.** React attaches the event handlers to the elements that are already there. It doesn't draw them again. From now on the button works.
@end

The payload is the unfamiliar part. Written by hand and simplified, the one for this page says:

```
<main>
  <h1>Flat white</h1>
  [put the client component from add-button.js here, with item: "Flat white"]
</main>
```

The real one is a compact text format that React writes and reads. You never write it yourself.

## The second page is different

Next.js has a `<Link>` component for links between your own pages. Say the menu links to `/about`, and you click.

@rule What the server sends
1. **First visit** (you typed the address, refreshed, or followed a plain `<a>`): HTML plus payload. Then JavaScript, then hydration.
2. **Moving with `<Link>`** inside an app that's already running: the payload only. React in the browser updates the page from it.
3. In case 2, a client component that's new to the screen is rendered by the browser alone. The server makes no HTML for it.
4. Server components never run in the browser, in either case.
@end

Because React updates the existing page instead of loading a new one, whatever it was remembering elsewhere on the screen, such as an open menu or a half-typed search, is still there.

@order js This program acts out the first visit to /menu. Put its lines in order
== lines
const request = 'GET /menu';                    // the browser asks
const file = request.replace('GET ', 'app');    // the server matches a route
const payload = { from: file, hole: 'add-button.js' };  // server components run
const html = 'Menu and button from ' + payload.from;    // HTML is made
const screen = [html];                          // the browser shows it
const script = screen.length && payload.hole;   // JavaScript is loaded
const tree = [script, payload.from];            // React matches it to the payload
const button = tree[0] + ' is clickable';       // hydration
console.log(button);
== extra
const html = request + ' is turned into HTML by the browser';
const script = payload.from;                    // the server components are downloaded
== output
add-button.js is clickable
== why
The server needs the route before it can run anything, and the payload before it can make HTML. The browser can show HTML before any JavaScript has arrived, and that's the whole gain. Of your own two files, only the client component's is downloaded: `page.jsx` stays on the server. A real browser can start downloading scripts while it's still painting, so steps 5 and 6 overlap.
@end

@why Why it's made this way
With client rendering, nothing shows until the code has arrived, and every visitor downloads the code that fetches and shapes the data. Sending HTML fixes the first view. HTML alone runs none of your event handlers, so hydration adds them. Sending a payload for later pages, and not fresh HTML, lets React change only what differs and keep the state of everything that stays.

The price is that there's now a server to run, and two places where your code can execute. Much of this course is about knowing which is which.
@end

## Readable first, clickable later

You can act out steps 4 to 8 in plain React. In a Next.js app you never write this part yourself.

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

Hydration has one condition. The browser's first render of a client component has to produce the same elements and text as the server's did. When it doesn't, React reports a **hydration mismatch**, throws away the server's HTML for that part and renders it again in the browser. You lose the early view you paid for, and the screen can flicker.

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
Both first renders now say "guest". The effect runs after hydration, sets the name, and React updates the page the normal way. `suppressHydrationWarning` only silences the warning: React leaves the server's text there, so a returning customer stays a guest. Checking `typeof window` doesn't help either: the browser passes that check during hydration, so the two first renders still differ.
@end

Mismatches come from code that can give two answers. Here are three you'll meet. Each component below is a client component, so it runs once on the server and once in the browser.

@spot jsx The server and the browser show different numbers. Which line causes it?
== code
export default function SaleTimer({ endsAt }) {
  const left = Math.ceil((endsAt - Date.now()) / 1000); //!!
  return <p>{left} seconds left</p>;  ~~ This shows the difference, but it only prints what it was given.
}
== why
`Date.now()` is the time right now, and hydration happens later than server rendering, so the two numbers differ. Keep `left` in state that starts as `null`, show nothing or a dash for `null`, and set the real number in an effect.
@end

@spot jsx In London this is fine. A visitor in Tokyo gets a mismatch. Which line?
== code
export default function Departure({ iso }) {
  const when = new Date(iso);  ~~ The same text gives the same moment everywhere.
  const day = when.toLocaleDateString(); //!!
  return <p>Leaves {day}</p>;  ~~ Plain output.
}
== why
With no arguments, `toLocaleDateString` uses the language and time zone of whoever runs it. The server and the phone in Tokyo can disagree about the order of the numbers, and even about the day. Say both yourself: `when.toLocaleDateString('en-GB', { timeZone: 'Europe/London' })`, which is right for a ferry that leaves from London.
@end

@spot jsx Nothing here is random, and it still mismatches. Which line?
== code
export default function Dish({ dish }) {
  return (
    <p className="dish">
      <strong>{dish.name}</strong>  ~~ strong is allowed inside a paragraph.
      <div>{dish.price}</div> //!!
    </p>
  );
}
== why
HTML doesn't allow a `<div>` inside a `<p>`. A browser reading the server's HTML closes the paragraph when it meets the `<div>`, so the page it builds has a different shape from the one React expects. Use a `<span>`, or make the outer element a `<div>`.
@end

@quiz A clock has to show the time in the visitor's own time zone. Which fix is right?
- Format it on the server and send the text | The server doesn't know the visitor's time zone, so it would show its own.
- Use `typeof window === 'undefined'` to pick which text to render | The browser takes the other branch during hydration, so the renders still differ.
+ Render a placeholder first, then set the real time in an effect | Both first renders give the placeholder. The effect runs only in the browser, after hydration.
- Put `suppressHydrationWarning` on it and keep `toLocaleTimeString()` in the render | The warning goes away and the server's time stays on screen.
@end

@quiz Which of these are true? Choose all.
- A client component never runs on the server | On a first visit it usually runs there too, to make the HTML. That's why `window` in the body of one fails.
- Hydration draws the page a second time | It attaches handlers to the elements already there. Redrawing is what happens after a mismatch.
- A server-rendered page is always faster than a client-rendered one | The first view usually arrives sooner. But the server has to do the work before it can answer, and the JavaScript still has to load before anything responds. A slow query can make it worse.
+ After a `<Link>` click, a newly shown client component gets no server HTML | Right. Only the payload is sent, and the browser renders the component.
+ The code of a server component is never downloaded | Right. Only what it produced is.
@end

The preview in this course is **our own small model** of Next.js. React's real server components run in your browser, but there's no separate server, no build and no HTML made in advance. It does produce a payload, and you can read it in the preview's network panel. Real projects are started with `npx create-next-app@latest` on your own machine.

@ask
? Is server rendering always worth it?
No. A tool behind a sign-in that's mostly dragging and typing gains little. It helps most when people need to read something soon, or when search engines and link previews need the content.
? Does the payload mean the data is sent twice on the first visit?
In part, yes. The text of the heading is in the HTML and again in the payload. React needs the payload to know the tree, and compressing the response removes much of the repetition.
? Can the HTML arrive in pieces?
Yes. The server can send what's ready and add the slow parts later in the same response. That's called streaming, and lesson 5 is about it.
@end

@card What is in the RSC payload? :: The rendered result of the server components, plus places marked for client components with references to their files and their props.
@card What is hydration? :: React attaching event handlers to HTML that's already on the screen, so it starts to respond.
@card What does the server send when you move with <code>Link</code>? :: The RSC payload, without HTML.
@card What causes a hydration mismatch? :: The browser's first render differing from the server's, for example through the current time, the visitor's locale or HTML the browser has to repair.
