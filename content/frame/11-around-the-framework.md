---
title: Around the framework
goal: Say what a meta-framework adds, build a client router, and choose where each page is rendered.
min: 30
needs: frame/vue-basics, frame/svelte-runes, frame/angular-components, next/where-pages-are-made
---
@quiz A ferry company's app is a set of Svelte components and nothing else. Which of these does it still need to get from somewhere? Choose all.
+ Showing the right screen for an address such as `/sailings/7` | Components don't read the address. A router does.
+ Fetching data on a server before the page is sent | The components run wherever something runs them. On its own, this app runs only in the browser.
- Updating the sailing list when the data changes | That's the framework's own job, the one you've studied in this course.
+ Turning the `.svelte` files into scripts a browser can download | That's a build tool's job.
@end

A component library turns data into screen. A real product also needs addresses, data loading, a server and a build. A **meta-framework** is the package around a component framework that provides them: **Next.js** or **React Router** (in its framework mode) for React, **Nuxt** for Vue, **SvelteKit** for Svelte. Angular ships its own router and server rendering.

## The same jobs under different names

A **route** is the pairing of an address with the screen it shows. A **loader** is code that fetches what a page needs before it's drawn. An **endpoint** is an address that answers with data for a program, not a page for a person. Here's where each job lives, for a page at `/tours/7`:

| | Next.js | Nuxt | SvelteKit 3 | Angular |
|---|---|---|---|---|
| Route | `app/tours/[id]/page.js` | `app/pages/tours/[id].vue` | `src/routes/tours/[id]/+page.svelte` | `{ path: 'tours/:id' }` in `app.routes.ts` |
| Data on the server | the page component is `async` and reads it | `useFetch` calls your endpoint | `load` in `+page.server.js` | the component fetches, and server rendering runs that too |
| Changing data | a `'use server'` function | `$fetch` with `POST` to your endpoint | `actions` in `+page.server.js` | `HttpClient` request to your endpoint |
| Endpoint | `route.js` | a file in `server/api/` | `+server.js` | an Express route in `server.ts` |

`[id]` and `:id` both mean "any text in this position, and call it `id`". In the first three, the folder or file name **is** the route. Angular keeps a list in code, and uses the first entry that matches, so put specific paths before general ones.

## What a client router does

After the first page arrives, these tools can change screens in the browser without asking for a new document. The part that does this is the **client router**.

@rule A client router, on each navigation
1. **Intercept.** A click on a link to this site is caught, and `event.preventDefault()` stops the browser from loading a page.
2. **Record.** `history.pushState` puts the new address in the bar and in the history list. It loads nothing.
3. **Match.** The path is compared with the list of routes, and parameters are read out of it.
4. **Render.** The screen for that route is drawn, with those parameters.

Back and Forward change the address without any click. The browser then fires a `popstate` event, and the router does steps 3 and 4 again. `pushState` itself fires no event.
@end

@walk js A router in a few lines
`home`, `films` and `notFound` are functions that return HTML.
== code
const routes = { '/': home, '/films': films };
const main = document.querySelector('main');

function render() {
  const view = routes[location.pathname] ?? notFound;
  main.innerHTML = view();
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
});

addEventListener('popstate', render);
render();
== step 18
| address = /
| screen = home
The last line draws the first screen. The visitor may have arrived at any address, so `render` reads it instead of assuming `/`.
== step 9 10 11
The visitor clicks a link to `/films`. One listener on the whole document hears every click. It finds the link that was clicked and leaves other sites' links alone.
== step 12
Without this line the browser would load `/films` as a new document, and every variable in the app would start again.
== step 13
| address = /films
| row History: / | /films
The address bar and the history list change. The screen still shows `home`.
== step 14
| screen = films
| ask: The visitor now presses Back. What runs? :: the popstate listener, which calls render | the click listener again | nothing, the old screen returns by itself
`pushState` told nobody, so the code calls `render` itself.
== step 17
| address = /
| screen = home
Back moves to the earlier entry and fires `popstate`. `render` reads the address, which is `/` again, and draws `home`.
@end

The click check here is too short for real use: it would also catch a Ctrl click meant to open a new tab. You'll handle that at the end of the lesson. First, step 3 needs to cope with parameters, because `routes['/films/7']` finds nothing.

@code js Match a path, read its parameters
`matchRoute(routes, path)` takes a list such as `[{ path: '/tours/:id', name: 'tour' }]`. A part that starts with `:` matches any one part and records it. Return `{ name, params }` for the **first** route that matches, or `null`. A slash at the start or end doesn't count as a part.
== starter
function matchRoute(routes, path) {
  const route = routes.find((r) => r.path === path);
  return route ? { name: route.name, params: {} } : null;
}
== solution
function matchRoute(routes, path) {
  const parts = (text) => text.split('/').filter((p) => p !== '');
  const wanted = parts(path);
  for (const route of routes) {
    const pattern = parts(route.path);
    if (pattern.length !== wanted.length) continue;
    const params = {};
    const fits = pattern.every((piece, i) => {
      if (piece.startsWith(':')) {
        params[piece.slice(1)] = decodeURIComponent(wanted[i]);
        return true;
      }
      return piece === wanted[i];
    });
    if (fits) return { name: route.name, params };
  }
  return null;
}
== tests
const routes = [
  { path: '/', name: 'home' },
  { path: '/tours', name: 'list' },
  { path: '/tours/new', name: 'form' },
  { path: '/tours/:id', name: 'tour' },
  { path: '/tours/:id/dates/:day', name: 'day' },
];
check("the front page", matchRoute(routes, "/"), { name: "home", params: {} });
check("one parameter", matchRoute(routes, "/tours/7"), { name: "tour", params: { id: "7" } });
check("an earlier route wins", matchRoute(routes, "/tours/new"), { name: "form", params: {} });
check("two parameters", matchRoute(routes, "/tours/7/dates/friday"), { name: "day", params: { id: "7", day: "friday" } });
check("a slash at the end", matchRoute(routes, "/tours/"), { name: "list", params: {} });
check("encoded characters are read back", matchRoute(routes, "/tours/caf%C3%A9").params, { id: "café" });
check("too long matches nothing", matchRoute(routes, "/tours/7/photos"), null);
check("unknown address", matchRoute(routes, "/boats"), null);
== wrong
function matchRoute(routes, path) {
  const parts = (text) => text.split('/').filter((p) => p !== '');
  const wanted = parts(path);
  for (const route of routes) {
    const params = {};
    const fits = parts(route.path).every((piece, i) => {
      if (piece.startsWith(':')) {
        params[piece.slice(1)] = decodeURIComponent(wanted[i]);
        return true;
      }
      return piece === wanted[i];
    });
    if (fits) return { name: route.name, params };
  }
  return null;
}
== hint
Split both the route's path and the real path on `/`, and drop the empty pieces.
== hint
A route can only match when both lists have the same length. Then compare them position by position.
== hint
For a piece that starts with `:`, store `decodeURIComponent(wanted[i])` under `piece.slice(1)` and count it as a match.
== why
Without the length check, `/` has no pieces, so every test passes on nothing and `/` matches every address. A parameter is always a string: `id` is `"7"`, and you convert it if you need a number.
@end

## Where the HTML is made

A client router only helps once the scripts are running. The first view can be built in three places, and you choose **for each route**, not once for the whole site.

@sort Where should each page's HTML be made?
== buckets
Once, when building
On the server, per request
In the browser
== items
1 A help article edited a few times a year | The same for everyone, so make it once and serve the file.
2 A signed-in customer's order list, visible in the first response | Different for each person and needed up to date.
3 A drawing canvas behind sign-in, which search engines never see | It's all interaction, and a server has little to draw.
1 The menu of a café, rebuilt when the owner saves it | A change triggers a new build.
2 Live seat availability on a public event page | It must be current when it arrives.
== why
Ask who the page is different for, and how fresh it has to be. A page that only matters after many interactions gains little from being drawn twice.
@end

These have names: **static generation** (also called prerendering), **server rendering** (SSR) and **client rendering**. An app that renders everything in the browser is often called a **single-page app** (SPA). Angular writes the choice down per route, in a file for the server. Run this on your own machine:

```ts
export const serverRoutes: ServerRoute[] = [
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'account', renderMode: RenderMode.Server },
  { path: 'editor', renderMode: RenderMode.Client },
];
```

Server rendering builds a string of HTML from data. Some of that data was typed by users, so it has to be **escaped**: its `<` and `&` are rewritten so that the browser shows them as text and never reads them as tags.

@code js A tiny server renderer
`renderMenu(dishes)` returns a list, one item per dish, like `<ul><li>Soup</li></ul>`. Escape `&`, `<` and `>` in every name.
== starter
function renderMenu(dishes) {
  return `<ul>${dishes.map((d) => `<li>${d}</li>`)}</ul>`;
}
== solution
function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderMenu(dishes) {
  return `<ul>${dishes.map((d) => `<li>${escape(d)}</li>`).join('')}</ul>`;
}
== tests
check("plain names", renderMenu(["Soup", "Bread"]), "<ul><li>Soup</li><li>Bread</li></ul>");
check("markup is shown, not run", renderMenu(["<img src=x onerror=alert(1)>"]), "<ul><li>&lt;img src=x onerror=alert(1)&gt;</li></ul>");
check("an ampersand", renderMenu(["Fish & chips"]), "<ul><li>Fish &amp; chips</li></ul>");
check("no dishes", renderMenu([]), "<ul></ul>");
== wrong
function escape(text) {
  return text.replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('&', '&amp;');
}
function renderMenu(dishes) {
  return `<ul>${dishes.map((d) => `<li>${escape(d)}</li>`).join('')}</ul>`;
}
== hint
`map` gives an array, and putting an array in a string adds commas. Join it.
== hint
Replace `&` first. Otherwise you escape the `&` of your own `&lt;`.
== why
The order matters because each replacement works on the result of the one before. Escaping `&` last would turn your own `&lt;` into `&amp;lt;`, and the visitor would read the letters `&lt;` on the screen.
@end

Template syntax such as `{{ }}` in Vue and Angular, or `{ }` in Svelte and React, escapes for you. Each tool also has a way to say "treat this as HTML", and escaping stops there.

@spot vue A review page shows what customers wrote. Which line lets one customer run script in another's browser?
== code
<template>
  <article>
    <h2>{{ review.title }}</h2>  ~~ Double braces escape, so tags in a title show as text.
    <div v-html="review.body"></div> <!--!!-->
    <a :href="`/customers/${review.authorId}`">More</a>  ~~ The address is built by us, around an id from our own data.
    <p :title="review.author">By {{ review.author }}</p>  ~~ Vue escapes attribute values that you bind, too.
  </article>
</template>
== why
`v-html` sets the element's HTML to the string as it is. A body of `<img src=x onerror="...">` then runs. React spells the same hole `dangerouslySetInnerHTML` and Svelte `{@html}`. Angular's `[innerHTML]` removes dangerous parts first, until someone switches that off with `bypassSecurityTrustHtml`. Use these only for HTML you made or have cleaned with a library built for it.
@end

## Waking the page up

@rule From server HTML to a working page
1. The server renders the components to HTML and sends it. The visitor can read it.
2. The browser downloads the scripts.
3. The framework runs the components again in the browser and attaches event listeners to the elements that are already there. This is **hydration**.

With **islands**, the page is plain HTML except for marked components. Only those download a script and hydrate, each when its own condition is met: at once, or when it scrolls into view.
@end

Astro, a meta-framework for content sites, works this way by default, and its islands can be React, Vue or Svelte components. `<Newsletter client:visible />` marks one that wakes when it's seen.

@web html Wake only what's needed
This page came from a server. Each box marked `data-island` needs its script from `islands.js`. Wake boxes marked `load` at once. Wake boxes marked `visible` only when they scroll into view.
== file main.js
import { counter } from './islands.js';

for (const box of document.querySelectorAll('[data-island]')) {
  counter(box);
}
== file index.html
<!doctype html>
<html lang="en">
  <head><title>Harbour cinema</title><style>body { font-family: system-ui; margin: 24px; } .story { height: 1600px; }</style></head>
  <body>
    <h1>Harbour cinema</h1>
    <div id="top" data-island="counter" data-when="load"><button>Seats: 1</button></div>
    <p class="story">Tonight's film, and a very long description of it.</p>
    <div id="bottom" data-island="counter" data-when="visible"><button>Snacks: 1</button></div>
    <script type="module" src="main.js"></script>
  </body>
</html>
== lock islands.js
export function counter(box) {
  const button = box.querySelector('button');
  const label = button.textContent.split(':')[0];
  let n = 1;
  button.addEventListener('click', () => { button.textContent = `${label}: ${++n}`; });
  box.dataset.ready = 'yes';
  console.log('woke', box.id);
}
== solve main.js
import { counter } from './islands.js';

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    watcher.unobserve(entry.target);
    counter(entry.target);
  }
});

for (const box of document.querySelectorAll('[data-island]')) {
  if (box.dataset.when === 'visible') watcher.observe(box);
  else counter(box);
}
== wrong main.js | not checking isIntersecting, though the observer also reports boxes that are off screen
import { counter } from './islands.js';

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    watcher.unobserve(entry.target);
    counter(entry.target);
  }
});

for (const box of document.querySelectorAll('[data-island]')) {
  if (box.dataset.when === 'visible') watcher.observe(box);
  else counter(box);
}
== tests
test('the top box works straight away', async () => {
  await user.click(screen.getByRole('button', { name: 'Seats: 1' }));
  expect(screen.getByRole('button', { name: 'Seats: 2' })).toBeVisible();
});
test('the box far down is still asleep', async () => {
  await wait(150);
  expect($('#bottom').dataset.ready).toBeUndefined();
});
test('scrolling to it wakes it', async () => {
  await wait(150);
  $('#bottom').scrollIntoView();
  await waitFor(() => expect($('#bottom').dataset.ready).toBe('yes'));
  await user.click(screen.getByRole('button', { name: 'Snacks: 1' }));
  expect(screen.getByRole('button', { name: 'Snacks: 2' })).toBeVisible();
});
== hint
`new IntersectionObserver(callback)` calls you when an element you `observe` enters or leaves the screen.
== hint
In the callback, check `entry.isIntersecting`, then `unobserve` so the box is woken only once.
== why
Script that hasn't run costs the visitor nothing yet. In a real build each island's code is also downloaded only when it's needed.
@end

@quiz A server-rendered page shows its **Book** button, but presses in the first two seconds do nothing. What's most likely?
- The server is still building the page | The button is already on screen, so its HTML arrived.
+ The script hasn't attached to the button yet | Right. The page is visible before hydration finishes. Send less script, or make the button work as a plain form.
- The button was escaped | Escaping would show the tag as text, and there'd be no button.

@end

## What moves with you

@sort Moving from one meta-framework to another, what comes with you?
== buckets
Carries over
Learn it again
== items
1 How requests, status codes and cookies work | They're the web's rules, not a framework's.
2 Which file name makes a route | Each has its own convention.
1 Semantic HTML, CSS and accessibility | The browser is the same underneath them all.
2 How cached data is declared and refreshed | This differs a lot, and changes between versions.
1 Validating input and checking permissions on the server | The same job everywhere.
2 Where server-only code goes and how the client calls it | Server functions, loaders and endpoints are spelled differently.
== why
Put your effort into the first group. Read the second in the docs for the version you're on.
@end

Now put the whole client side together.

@web html A ferry timetable with addresses
Make the links change screens without a page load. `/sailings` lists the sailings, and `/sailings/2` shows that sailing. An unknown path or sailing shows **Not found**. Back must work, and Ctrl, Cmd or Shift clicks, links with a `target`, and links to other sites must be left to the browser. `match.js` is your matcher from above.
== file app.js
import { matchRoute } from './match.js';
import { routes, screen } from './screens.js';

const main = document.querySelector('main');

main.innerHTML = screen(null);
== file index.html
<!doctype html>
<html lang="en">
  <head><title>Island ferries</title><style>body { font-family: system-ui; margin: 24px; } a { margin-right: 12px; }</style></head>
  <body>
    <nav>
      <a href="/">Home</a> <a href="/sailings">Sailings</a>
      <a href="https://tides.example/today">Tide tables</a> <a href="/sailings" target="_blank">Sailings in a new tab</a>
    </nav>
    <main></main>
    <script type="module" src="app.js"></script>
  </body>
</html>
== lock match.js
export function matchRoute(routes, path) {
  const parts = (text) => text.split('/').filter((p) => p !== '');
  const wanted = parts(path);
  for (const route of routes) {
    const pattern = parts(route.path);
    if (pattern.length !== wanted.length) continue;
    const params = {};
    const fits = pattern.every((piece, i) => {
      if (piece.startsWith(':')) {
        params[piece.slice(1)] = decodeURIComponent(wanted[i]);
        return true;
      }
      return piece === wanted[i];
    });
    if (fits) return { name: route.name, params };
  }
  return null;
}
== lock screens.js
export const routes = [
  { path: '/', name: 'home' },
  { path: '/sailings', name: 'list' },
  { path: '/sailings/:id', name: 'one' },
];

const sailings = { 1: '07:30 to Gull Point', 2: '12:15 to Skerry' };

export function screen(match) {
  if (match?.name === 'home') return '<h1>Island ferries</h1>';
  if (match?.name === 'list') {
    const links = Object.entries(sailings).map(([id, text]) => `<li><a href="/sailings/${id}"><span>${text}</span></a></li>`);
    return `<h1>Sailings</h1><ul>${links.join('')}</ul>`;
  }
  if (match?.name === 'one' && sailings[match.params.id]) return `<h1>${sailings[match.params.id]}</h1>`;
  return '<h1>Not found</h1>';
}
== solve app.js
import { matchRoute } from './match.js';
import { routes, screen } from './screens.js';

const main = document.querySelector('main');

function render() {
  main.innerHTML = screen(matchRoute(routes, location.pathname));
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
});
addEventListener('popstate', render);

render();
== wrong app.js | expecting pushState to tell the popstate listener
import { matchRoute } from './match.js';
import { routes, screen } from './screens.js';

const main = document.querySelector('main');

function render() {
  main.innerHTML = screen(matchRoute(routes, location.pathname));
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
});
addEventListener('popstate', render);

render();
== wrong app.js | looking only at what was clicked, which misses clicks on something inside a link
import { matchRoute } from './match.js';
import { routes, screen } from './screens.js';

const main = document.querySelector('main');

function render() {
  main.innerHTML = screen(matchRoute(routes, location.pathname));
}

document.addEventListener('click', (event) => {
  const link = event.target;
  if (link.tagName !== 'A' || event.button !== 0) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.target || link.origin !== location.origin) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
});
addEventListener('popstate', render);

render();
== tests
const taken = (name, extra) => {
  let result;
  const see = (event) => { result = event.defaultPrevented; };
  document.addEventListener('click', see);
  fireEvent.click(screen.getByRole('link', { name }), extra);
  document.removeEventListener('click', see);
  return result;
};
test('the Sailings link shows the list and changes the address', async () => {
  await user.click(screen.getByRole('link', { name: 'Sailings' }));
  expect($('h1')).toHaveTextContent('Sailings');
  expect(location.pathname).toBe('/sailings');
});
test('clicking the words of a sailing opens it', async () => {
  await user.click(screen.getByRole('link', { name: 'Sailings' }));
  await user.click(screen.getByText('12:15 to Skerry'));
  expect(location.pathname).toBe('/sailings/2');
  expect($('h1')).toHaveTextContent('12:15 to Skerry');
});
test('Back returns to the list', async () => {
  await user.click(screen.getByRole('link', { name: 'Sailings' }));
  await user.click(screen.getByText('07:30 to Gull Point'));
  history.back();
  await waitFor(() => expect($('h1')).toHaveTextContent('Sailings'));
});
test('an unknown sailing says Not found', async () => {
  history.pushState(null, '', '/sailings/9');
  dispatchEvent(new PopStateEvent('popstate'));
  await waitFor(() => expect($('h1')).toHaveTextContent('Not found'));
});
test('modified clicks, new tabs and other sites are left to the browser', () => {
  expect(taken('Sailings', { ctrlKey: true }), 'Ctrl click').toBe(false);
  expect(taken('Sailings', { metaKey: true }), 'Cmd click').toBe(false);
  expect(taken('Sailings', { shiftKey: true }), 'Shift click').toBe(false);
  expect(taken('Sailings in a new tab'), 'target link').toBe(false);
  expect(taken('Tide tables'), 'other site').toBe(false);
});
== hint
Write `render()`, which passes `matchRoute(routes, location.pathname)` to `screen`. Call it on start and on `popstate`.
== hint
The click may land on the `span` inside a link. `event.target.closest('a[href]')` walks up to the link.
== hint
Return early when there's no link, `event.button !== 0`, a modifier key is held, the link has a `target`, or `link.origin` differs. Otherwise `preventDefault`, `pushState`, `render`.
== why
Each early `return` keeps something a plain link already did. A production router adds more on top: page titles, keyboard focus, scroll position and loading data for the new route. That list is a good reason to use the router your framework provides.
@end

@ask
? If the router handles `/sailings/2`, why does reloading that address sometimes give a 404?
A reload asks the server for `/sailings/2`, and no client script is running yet. The server has to answer that path too, by rendering the page or by sending the app's HTML for every route.
? Do I always need a meta-framework?
No. A dashboard behind sign-in can be a plain client app plus an API, built with Vite. Add the framework when you need server rendering or want its conventions.
? Is server rendering always faster?
The first view often appears sooner. It can be slower if the server waits on slow data before sending anything. Streaming and static pages help.
? Is escaping enough to make user data safe?
It stops text from becoming tags. It doesn't check where a link goes: a user's `javascript:` address in an `href` is still that address. Check that links users give you start with `https:` or `http:`.
@end

@card What are the four steps of a client router? :: Intercept the link click, record the address with pushState, match the path to a route, render it.
@card When does <code>popstate</code> fire? :: When the person moves through history, as with Back. Calling pushState doesn't fire it.
@card What is hydration? :: Running the components in the browser and attaching listeners to HTML the server already sent.
