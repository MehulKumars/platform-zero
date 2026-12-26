---
title: Where pages are made
goal: Trace one visit from request to clickable page, and fix a hydration mismatch.
min: 20
v: 2
needs: react/state, react/effects
---
You're opening a café's menu on a phone with a weak signal. In the React apps you've built so far, what comes over that signal first is a page with nothing in it.

```html
<body>
  <div id="root"></div>
  <script src="/bundle.js"></script>
</body>
```

The menu appears only after the phone has downloaded `bundle.js`, run it, and usually asked for the menu data as well.

@flow The menu, built in the browser
== between Phone | Server
== steps
1 > 2 Can I have `/menu`?
2 > 1 an empty page
1 > 2 Can I have `bundle.js`?
2 > 1 your app's code
1 > 2 Can I have the menu data?
2 > 1 the drinks and prices
1 . only now draws the menu
@end

That way of working is called **client rendering**. To **render** means to run your components and find out what's on the screen, and the **client** is the side that asks, here the browser.

@word server, servers :: A computer that waits for questions and answers them, such as the one that has the café's menu.
@word ~request, requests :: One question sent to a server. `GET /menu` means "give me what's at `/menu`".
@word ~response, responses :: The server's answer to one request.
@word ~client, clients :: The side that sends the request. In this course it's the visitor's browser.
@word ~render, rendering, renders :: To run components and work out what should be on the screen.

@quiz In the picture above, what can the visitor read after the first response arrives?
+ Nothing yet | Right. The page is empty until the code has arrived, run and fetched the data.
- The names of the drinks | The drinks come in the last response, after the code has run.
- The whole menu without prices | The first response has only an empty `div` and a `script` tag.
@end

## Three moments to make a page

The HTML can be made earlier and somewhere else. There are three moments to choose from.

@pic The same page, made at three moments
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="20" width="135" height="80" rx="10"/>
  <text class="big" x="77" y="56">Build</text>
  <text class="soft" x="77" y="82">once</text>
  <rect class="box" x="162" y="20" width="136" height="80" rx="10"/>
  <text class="big" x="230" y="56">Server</text>
  <text class="soft" x="230" y="82">every visit</text>
  <rect class="box" x="315" y="20" width="135" height="80" rx="10"/>
  <text class="big" x="382" y="56">Browser</text>
  <text class="soft" x="382" y="82">on the phone</text>
  <path d="M10 130h430"/>
  <path class="solid" d="M440 122l12 8-12 8z"/>
  <text class="soft" x="77" y="162">before anyone</text>
  <text class="soft" x="230" y="162">someone asks</text>
  <text class="soft" x="382" y="162">after it arrives</text>
</svg>
== alt
A line of time with three moments. At build time the page is made once, before anyone asks. On the server it's made for every request. In the browser it's made on the phone after the files arrive.
@end

A **build** is a step you run once, before anyone visits. It turns your source files into the files the server will use.

A page made then is called **static**: everyone gets the same file. A page made when a request arrives is **server rendered**, so it can use who's asking and what's true right now.

@word ~build, builds :: A step you run once before anyone visits, which turns your source files into the files the server will use.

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
1 A help article that changes twice a year | A rebuild is enough.
2 Search results for whatever was typed in the address | Each request is different.
3 A chess piece following your finger as you drag it | It has to move the instant your finger does, on your screen.
== why
One app usually mixes all three, often on one page.
@end

## One visit, start to finish

**Next.js** is a framework around React, which means it runs your components for you and decides where and when. It decides which components answer which address, and what gets sent.

Our page at `/menu` has one button. `page.jsx` draws the page. `add-button.jsx` starts with the line `'use client'`, which makes it a **client component**: its code goes to the browser. Every other component is a **server component** and runs only on the server.

@word ~framework, frameworks :: Code that runs your code: you fill in the parts, and it decides when to call them.
@word client component, client components :: A component whose code is also sent to the browser, so it can respond to taps.
@word server component, server components :: A component that runs only on the server. Its code is never sent.

### Follow the request

Watch the row that shows what the browser holds.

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

### The payload

Step 3 wrote something down. Written by hand and simplified, it says this.

```text
<main>
  <h1>Flat white</h1>
  [put the client component from add-button.js here, with item: "Flat white"]
</main>
```

It's the **RSC payload**, short for React Server Component payload. The real one is a compact text format that React writes and reads. You never write it yourself.

@word payload :: The server's written description of the finished tree, with places left for client components.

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

## The next page is different

Next.js has a `<Link>` component for links between your own pages. Say the menu links to `/about`, and you tap it.

@flow First visit, then a Link
== between Browser | Server
== steps
1 > 2 type the address `/menu`
2 > 1 HTML and payload
1 . downloads JavaScript, hydrates
1 > 2 tap `<Link href="/about">`
2 > 1 payload only
1 . React updates the page
== note
A refresh or a plain `<a>` starts again from the top, like a first visit.
@end

React updates the page that's already there. So whatever it was remembering elsewhere on the screen, such as an open menu or a half-typed search, is still there.

A client component that's new to the screen is rendered by the browser alone. Server components never run in the browser, on any visit.

@quiz Which of these are true? Choose all.
- A client component never runs on the server | On a first visit it usually runs there too, to make the HTML. That's why `window` in the body of one fails.
- Hydration draws the page a second time | It attaches handlers to the elements already there. Redrawing is what happens after a mismatch.
- A server-rendered page is always faster than a client-rendered one | The first view usually arrives sooner. But the server has to do the work before it can answer, and the JavaScript still has to load before anything responds. A slow data request can make it worse.
+ After a `<Link>` click, a newly shown client component gets no server HTML | Right. Only the payload is sent, and the browser renders the component.
+ The code of a server component is never downloaded | Right. Only what it produced is.
@end

@why Why it's made this way
With client rendering, nothing shows until the code has arrived, and every visitor downloads the code that fetches and shapes the data. Sending HTML fixes the first view, and hydration adds the event handlers that HTML lacks. Sending only a payload for later pages lets React change what differs and keep the state of the rest.

The price is a server to run, and two places where your code can execute.
@end

## Readable first, clickable later

Step 8 has a name. **Hydration** is React attaching your event handlers to HTML that's already on the screen. Until then a button can be seen and does nothing.

@pic The gap between seeing and using
<svg viewBox="0 0 460 150">
  <path d="M10 76h440"/>
  <circle class="solid" cx="30" cy="76" r="7"/>
  <circle class="solid" cx="170" cy="76" r="7"/>
  <circle class="solid" cx="370" cy="76" r="7"/>
  <text x="40" y="112">request</text>
  <text x="170" y="112">HTML shown</text>
  <text x="370" y="112">hydrated</text>
  <rect class="mark" x="190" y="20" width="160" height="36" rx="8"/>
  <text x="270" y="43">read, can't tap</text>
</svg>
== alt
A line of time: the request, then the HTML is shown, then the page is hydrated. Between the last two the page can be read but buttons don't work.
@end

@word ~hydration, hydrate, hydrates :: React attaching event handlers to HTML that's already on the screen.

You can act this out in plain React. `renderToString` turns a component into a string of HTML, and `hydrateRoot` adopts that HTML. In a Next.js app you never write either.

@demo react Readable first, clickable later
Press **Add a cup** before loading the JavaScript, then after.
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
      <button onClick={() => setCups(cups + 1)}>Add a cup: {cups}</button>
    </main>
  );
}
== tests
test('dead before hydration, alive after', async () => {
  await user.click(screen.getByRole('button', { name: 'Add a cup: 0' }));
  expect(screen.getByRole('button', { name: 'Add a cup: 0' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Load the JavaScript' }));
  await wait(50);
  await user.click(screen.getByRole('button', { name: 'Add a cup: 0' }));
  await screen.findByRole('button', { name: 'Add a cup: 1' });
});
== why
`renderToString` runs your component once and returns a string. `hydrateRoot` doesn't build the page again: it adopts what's there.
@end

The preview in this course is our own small model of Next.js. React's real server components run in your browser, but there's no separate server, no build and no HTML made in advance. Real projects are started with `npx create-next-app@latest` on your own machine.

## When the two renders differ

Hydration has one condition. The browser's first render of a client component has to give the same elements and text as the server's did.

@pic Same component, two answers
<svg viewBox="0 0 460 180">
  <text class="soft" x="112" y="22">on the server</text>
  <rect class="box" x="10" y="36" width="205" height="62" rx="10"/>
  <text x="112" y="73">Hello, guest</text>
  <text class="soft" x="348" y="22">in Ravi's browser</text>
  <rect class="box" x="245" y="36" width="205" height="62" rx="10"/>
  <text x="348" y="73">Hello, Ravi</text>
  <rect class="bad" x="90" y="124" width="280" height="44" rx="10"/>
  <text x="230" y="151">hydration mismatch</text>
  <path d="M112 98v26"/>
  <path d="M348 98v26"/>
</svg>
== alt
The server renders Hello, guest. Ravi's browser renders Hello, Ravi. The difference is a hydration mismatch.
@end

When they differ, React reports a **hydration mismatch**, throws away the server's HTML for that part and renders it again in the browser. You lose the early view you paid for.

### Make the first render match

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

### Where two answers come from

| Cause | Why the two sides disagree |
|---|---|
| `Date.now()` | Hydration happens later than the server's render. |
| `localStorage`, `window` | The server has neither. |
| A date with no language or time zone given | Each side uses its own. |
| A `<div>` inside a `<p>` | The browser repairs the HTML into another shape. |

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

@ask
? Is server rendering always worth it?
No. A tool behind a sign-in that's mostly dragging and typing gains little. It helps most when people need to read something soon, or when search engines and link previews need the content.
? How should I answer "what is hydration" in an interview?
React attaches event handlers to HTML the server made, without drawing it again. Then add the condition: the first render in the browser must match the server's.
? Does the payload mean the data is sent twice on the first visit?
In part, yes. The heading's text is in the HTML and again in the payload. React needs the payload to know the tree, and compressing the response removes much of the repetition.
@end

@card What is in the RSC payload? :: The rendered result of the server components, plus places marked for client components with references to their files and their props.
@card What is hydration? :: React attaching event handlers to HTML that's already on the screen, so it starts to respond.
@card What does the server send when you move with <code>Link</code>? :: The RSC payload, without HTML.
@card What causes a hydration mismatch? :: The browser's first render differing from the server's, for example through the current time, the visitor's locale or HTML the browser has to repair.
