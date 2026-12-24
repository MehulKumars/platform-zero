---
title: Around the framework
goal: Choose where a page is rendered, and tell what carries over between meta-frameworks.
min: 15
needs: frame/vue-basics, frame/svelte-runes, next/where-pages-are-made
---
A component library draws screens. A real product also needs addresses, data loading, a server and a build. A **meta-framework** is the package around a component framework that provides them: **Next.js** and **React Router** (in its framework mode) for React, **Nuxt** for Vue, **SvelteKit** for Svelte. Angular builds its router and server rendering into its own tools. **Astro** is made for content sites and can use components from several of these.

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
These have names: static generation, server rendering and client rendering. Most meta-frameworks let you choose per page.
@end

Server rendering builds a string of HTML from data. Data from users goes into that string, so it has to be **escaped**: turned into text that the browser can't run.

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
Every framework on this page escapes text in templates for you. The holes appear where you turn that off, with `dangerouslySetInnerHTML`, `v-html` or `{@html}`, or build HTML by hand.
@end

## Islands

Server HTML shows up fast but can't respond until scripts attach to it. That step is called **hydration**. An **islands** setup sends plain HTML and hydrates only the parts that do something. Astro makes this its default:

```astro
<Newsletter client:visible />
```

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

@ask
? Do I always need a meta-framework?
No. A dashboard behind sign-in can be a plain client app plus an API, built with Vite. Add the framework when you need server rendering or want its conventions.
? Is server rendering always faster?
The first view often appears sooner. It can also be slower if the server waits on slow data before sending anything. Streaming and static pages help.
? Can I mix React and Vue on one site?
Astro allows it between islands. Each framework you add is more code to download and more to maintain.
@end

@card What is hydration? :: Attaching scripts to HTML that the server already sent, so that it responds.
@card Why escape user data in server-made HTML? :: Otherwise text such as a script tag becomes real markup and runs in other people's browsers.
