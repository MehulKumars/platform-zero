---
title: Svelte components together
goal: Pass data and markup between Svelte components, share state in modules, and animate changes.
min: 16
needs: frame/svelte-runes, react/reducers-context
---
A Svelte component reads its props with `$props()`. To report back, the parent passes a function, exactly as you did in React. Older Svelte used event dispatchers for that.

```js
let { name, price, onadd } = $props();
```

@web svelte A bakery menu
Finish `Item.svelte`: show the name and price, and make the **Add** button call `onadd` with the item's name. The page around it is done.
== file src/Item.svelte
<script>
</script>

<li>
  <button>Add</button>
</li>
== lock src/App.svelte
<script>
  import Item from './Item.svelte';

  let ordered = $state([]);
</script>

<ul>
  <Item name="Rye loaf" price={4} onadd={(n) => ordered.push(n)} />
  <Item name="Cardamom bun" price={3} onadd={(n) => ordered.push(n)} />
</ul>
<p>Order: {ordered.join(', ') || 'nothing yet'}</p>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/Item.svelte
<script>
  let { name, price, onadd } = $props();
</script>

<li>
  {name}, €{price}
  <button onclick={() => onadd(name)}>Add</button>
</li>
== wrong src/Item.svelte | calling the function while drawing instead of on click
<script>
  let { name, price, onadd } = $props();
</script>

<li>
  {name}, €{price}
  <button onclick={onadd(name)}>Add</button>
</li>
== tests
test('each item shows its name and price', () => {
  expect($$('li')[0]).toHaveTextContent('Rye loaf, €4');
  expect($$('li')[1]).toHaveTextContent('Cardamom bun, €3');
});
test('nothing is ordered until you press Add', () => {
  expect(screen.getByText('Order: nothing yet')).toBeVisible();
});
test('Add reports the right item', async () => {
  await user.click(within($$('li')[1]).getByRole('button', { name: 'Add' }));
  await waitFor(() => expect(screen.getByText('Order: Cardamom bun')).toBeVisible());
});
== hint
`let { name, price, onadd } = $props();` goes in the script.
== hint
`onclick` wants a function: `onclick={() => onadd(name)}`.
== why
A callback prop is an ordinary value. Its name is your choice, and `onsomething` is the habit.
@end

## Markup as a value

Where React passes JSX as `children` or as a render prop, Svelte 5 uses **snippets**: a named piece of markup, shown with `{@render}`. Anything placed between a component's tags arrives as the `children` snippet.

@demo svelte A card with a footer
The card decides where things go. The parent decides what they are.
== file src/App.svelte
<script>
  import Card from './Card.svelte';
</script>

<Card>
  <p>Table for four, 19:30</p>
  {#snippet footer()}
    <button>Confirm</button>
  {/snippet}
</Card>
== file src/Card.svelte
<script>
  let { children, footer } = $props();
</script>

<article>
  <h2>Booking</h2>
  {@render children?.()}
  <footer>{@render footer?.()}</footer>
</article>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== tests
test('both pieces land in the card', () => {
  expect($('article p')).toHaveTextContent('Table for four');
  expect($('footer button')).toHaveTextContent('Confirm');
});
== why
The `?.` means "render it if it was passed".
@end

## State shared by modules

Runes also work in `.svelte.js` files, so shared state needs no library. There's one rule, and it follows from how the compiler works.

@spot js This module won't compile when the second component needs `count` to change. Which line is the problem?
== code
// cart.svelte.js
export let count = $state(0); //!!

export function add() {
  count += 1;  ~~ Changing state inside its own module is fine.
}

export function reset() {
  count = 0;  ~~ Also fine here.
}
== why
The compiler works one file at a time, so another file can't see that a plain exported name is state. You may not export state that gets reassigned. Export an object and change its properties, or export a getter function.
@end

@web svelte Share the basket
The header and the menu are separate components. Make `cart.svelte.js` hold the items so both see them.
== file src/cart.svelte.js
export const cart = { items: [] };

export function add(name) {
  cart.items.push(name);
}
== lock src/App.svelte
<script>
  import Header from './Header.svelte';
  import Menu from './Menu.svelte';
</script>

<Header />
<Menu />
== lock src/Header.svelte
<script>
  import { cart } from './cart.svelte.js';
</script>

<header>Basket: {cart.items.length}</header>
== lock src/Menu.svelte
<script>
  import { add } from './cart.svelte.js';
</script>

<button onclick={() => add('Soup')}>Add soup</button>
<button onclick={() => add('Bread')}>Add bread</button>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/cart.svelte.js
export const cart = $state({ items: [] });

export function add(name) {
  cart.items.push(name);
}
== wrong src/cart.svelte.js | making the list reactive but copying its length, which never changes
let items = $state([]);

export const cart = { items: { length: items.length } };

export function add(name) {
  items.push(name);
}
== tests
test('the basket starts empty', () => {
  expect($('header')).toHaveTextContent('Basket: 0');
});
test('adding in the menu shows in the header', async () => {
  await user.click(screen.getByRole('button', { name: 'Add soup' }));
  await user.click(screen.getByRole('button', { name: 'Add bread' }));
  await waitFor(() => expect($('header')).toHaveTextContent('Basket: 2'));
});
== hint
The object isn't reactive yet. Which rune makes it so?
== hint
`export const cart = $state({ items: [] });`
== why
The export is a `const` that's never replaced, and its insides are watched. **Stores** (`writable`, read with `$name`) are the older way to do this. You'll still meet them, and they suit streams of values arriving over time.
@end

Svelte also ships **transitions**. `<p transition:fade>` animates an element as an `{#if}` adds or removes it, after importing `fade` from `svelte/transition`.

@quiz A message with `transition:fade` sits inside `{#if show}`. What happens when `show` becomes false?
- It's removed at once, and the fade is skipped | Svelte knows about the transition and holds the element back.
+ It stays on the page until the fade out ends, then it's removed | Right. In React you'd need a library or extra state to delay the removal.
- It stays hidden on the page for good | Once the animation is over, the element is gone.

@end

**SvelteKit** is the framework around Svelte. A folder is a route. `+page.svelte` is the screen, `+page.server.js` loads its data and handles its forms on the server, and `+server.js` answers as an API. It needs a real server, so try it on your own machine.

@ask
? Should I turn off animations for some people?
Respect the reduced-motion setting. `prefersReducedMotion` from `svelte/motion` tells you, so you can set the duration to 0.
? Is shared module state safe on a server?
No. One server serves many people, and a module-level object is shared between their requests. In SvelteKit, keep per-user data in context or in what `load` returns.
? What is `$bindable`?
It marks a prop the parent may tie to with `bind:`, for components that behave like form fields.
@end

@card How does a Svelte 5 child report to its parent? :: It calls a function passed in as a prop, such as `onadd`.
@card How do you export shared state from a `.svelte.js` file? :: Export a `$state` object and change its properties, or export functions. Don't export a reassigned variable.
