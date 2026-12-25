---
title: Svelte components together
goal: Pass data and markup between components, share state across files, and read old Svelte.
min: 30
needs: frame/svelte-runes, react/reducers-context
checkpoint: yes
---
You've built single components with runes. An app is many of them, and the questions are the ones you met in React: how data goes down, how news comes up, and where shared state lives.

A component reads its props with the `$props()` rune. To report back, the parent passes a function, as in React.

@rule Reading props
1. `let { name, price } = $props();` takes props by name.
2. `qty = 1` gives a fallback. It's used when the parent passes nothing, or `undefined`.
3. `class: kind` renames a prop. You need this when the name is a reserved word in JavaScript.
4. `...rest` collects every prop you didn't name, ready to spread onto an element: `<button {...rest}>`.
5. When the parent's value changes, the child sees the new one.
@end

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
  expect($$('li')[0]).toHaveTextContent(/Rye loaf.*€4/);
  expect($$('li')[1]).toHaveTextContent(/Cardamom bun.*€3/);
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

## Who may change a prop

The data belongs to whoever created it, usually the parent. A child can assign to a prop, and the new value lasts only until the parent's value changes. **Mutating** it, which means changing something inside an object, is different and worse.

@quiz The parent holds `let guest = $state({ name: 'Ada' })` and passes `{guest}`. The child runs `guest.name = 'Bo'`. What happens?
- Nothing, props are read-only | Svelte doesn't block it. The object is the parent's own state proxy, so the write goes through.
+ Both show Bo, and Svelte warns in the console | Right. It works by accident, and the warning, `ownership_invalid_mutation`, tells you a child is changing data it doesn't own.
- Only the child shows Bo, because it got a copy | Props aren't copied. Child and parent hold the same object.
@end

Had the parent passed a plain object, one made without `$state`, the screen wouldn't change at all. Either way, send news up with a callback.

Some components behave like form fields, and a callback for every keystroke is tiresome. A child can mark a prop `$bindable()`, and then the parent is **allowed** to tie it with `bind:`. The parent still chooses.

@demo svelte A seat picker
`Stepper` writes to `value`. The first use is bound, the second isn't. Press both and compare the line below.
== file src/App.svelte
<script>
  import Stepper from './Stepper.svelte';

  let adults = $state(1);
  let children = $state(0);
</script>

<Stepper label="Adults" bind:value={adults} />
<Stepper label="Children" value={children} />
<p>Parent sees {adults} and {children}</p>
== file src/Stepper.svelte
<script>
  let { label, value = $bindable(0) } = $props();
</script>

<button onclick={() => value++}>{label}: {value}</button>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== tests
test('only the bound value reaches the parent', async () => {
  await user.click(screen.getByRole('button', { name: /Adults/ }));
  await user.click(screen.getByRole('button', { name: /Children/ }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Children: 1' })).toBeVisible());
  expect(screen.getByText('Parent sees 2 and 0')).toBeVisible();
});
== why
`bind:value` makes the child's writes land in `adults`. Without it, the child only overrides its own copy of the prop.
@end

## Markup as a value

Where React passes JSX as `children` or as a render prop, Svelte 5 uses **snippets**. A snippet is a named piece of markup, declared with `{#snippet name()}` and shown with `{@render name()}`. Markup placed between a component's tags arrives as the `children` snippet.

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

A snippet can take **parameters**, like a function. That lets a child decide what to repeat while the parent decides how each one looks:

```svelte
<List items={songs}>
  {#snippet entry(song)}
    <li>{song.title}</li>
  {/snippet}
</List>
```

A snippet written directly inside a component's tags is passed as a prop with the same name, here `entry`. The child calls `{@render entry(item)}` with whichever item it likes.

@web svelte One table, two lists
Write `DataTable.svelte`. It gets `headings` (strings), `rows` (objects with an `id`) and a `row` snippet, which takes the object and its position counting from 1. Put the headings in `<th>` cells and render one snippet per object. If `rows` is empty, show a single cell that says **Nothing to show**, spanning every column.
== file src/DataTable.svelte
<script>
  let { headings, rows } = $props();
</script>

<table>
</table>
== lock src/App.svelte
<script>
  import DataTable from './DataTable.svelte';

  let plants = $state([
    { id: 'a', name: 'Fern', water: 'Monday' },
    { id: 'b', name: 'Cactus', water: 'never' },
  ]);
  let members = [];
</script>

<DataTable headings={['No.', 'Plant', 'Water']} rows={plants}>
  {#snippet row(plant, n)}
    <tr>
      <td>{n}</td>
      <td>{plant.name} <button onclick={() => plants.splice(n - 1, 1)}>Remove {plant.name}</button></td>
      <td>{plant.water}</td>
    </tr>
  {/snippet}
</DataTable>

<DataTable headings={['Name', 'Since']} rows={members}>
  {#snippet row(member)}
    <tr><td>{member.name}</td><td>{member.since}</td></tr>
  {/snippet}
</DataTable>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/DataTable.svelte
<script>
  let { headings, rows, row } = $props();
</script>

<table>
  <thead>
    <tr>
      {#each headings as heading}
        <th>{heading}</th>
      {/each}
    </tr>
  </thead>
  <tbody>
    {#each rows as item, i (item.id)}
      {@render row(item, i + 1)}
    {:else}
      <tr><td colspan={headings.length}>Nothing to show</td></tr>
    {/each}
  </tbody>
</table>
== wrong src/DataTable.svelte | passing the position from 0 to the snippet
<script>
  let { headings, rows, row } = $props();
</script>

<table>
  <thead><tr>{#each headings as heading}<th>{heading}</th>{/each}</tr></thead>
  <tbody>
    {#each rows as item, i (item.id)}
      {@render row(item, i)}
    {:else}
      <tr><td colspan={headings.length}>Nothing to show</td></tr>
    {/each}
  </tbody>
</table>
== wrong src/DataTable.svelte | forgetting the empty case
<script>
  let { headings, rows, row } = $props();
</script>

<table>
  <thead><tr>{#each headings as heading}<th>{heading}</th>{/each}</tr></thead>
  <tbody>
    {#each rows as item, i (item.id)}
      {@render row(item, i + 1)}
    {/each}
  </tbody>
</table>
== tests
test('headings and numbered plant rows', () => {
  const table = $$('table')[0];
  expect([...table.querySelectorAll('th')].map((c) => c.textContent.trim())).toEqual(['No.', 'Plant', 'Water']);
  const rows = table.querySelectorAll('tbody tr');
  expect(rows).toHaveLength(2);
  expect(rows[0].querySelector('td')).toHaveTextContent('1');
  expect(rows[1]).toHaveTextContent('Cactus');
});
test('an empty list says so, across both columns', () => {
  const cells = $$('table')[1].querySelectorAll('tbody td');
  expect(cells).toHaveLength(1);
  expect(cells[0]).toHaveTextContent('Nothing to show');
  expect(cells[0]).toHaveAttribute('colspan', '2');
});
test('removing a plant renumbers the rest', async () => {
  await user.click(screen.getByRole('button', { name: 'Remove Fern' }));
  await waitFor(() => expect($$('table')[0].querySelectorAll('tbody tr')).toHaveLength(1));
  expect($$('table')[0].querySelector('tbody td')).toHaveTextContent('1');
});
== hint
Take `row` out of `$props()` too. A snippet is an ordinary prop.
== hint
`{#each rows as item, i (item.id)}` gives you the position, and `{:else}` inside it covers the empty list.
== hint
`{@render row(item, i + 1)}` and `<td colspan={headings.length}>`.
== why
`DataTable` knows about headings, keys and the empty case, and nothing about plants or members. The snippet carries that knowledge in from the parent.
@end

## State shared across files

Runes also work in files ending `.svelte.js`, so shared state needs no library. There's one restriction on what you can export.

@spot js Svelte refuses to compile this shared module. Which line is the problem?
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
The compiler works one file at a time, so another file can't see that a plain exported name is state. Importing `count` would hand it the number from that moment. So Svelte refuses to export state that's reassigned. Export an object and change its properties, or export a getter function.
@end

It follows from the compiler working **one file at a time**. Inside the module it can rewrite every `count` into a tracked read. A file that imports `count` is compiled separately and can't know it needs the same treatment. Reading a **property**, as in `cart.items`, goes through the proxy wherever you do it.

A class works well too, since `$state` and `$derived` are allowed on its fields:

```js
class Cart {
  items = $state([]);
  total = $derived(this.items.reduce((sum, i) => sum + i.price, 0));
  add = (item) => this.items.push(item);
}
export const cart = new Cart();
```

`add` is an arrow function so that `this` still means the cart when you pass it as `onclick={cart.add}`.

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
The export is a `const` that's never replaced, and its insides are watched. `Header` reads `cart.items.length` through the object every time, so it stays connected.
@end

## When one copy is too many

A module is loaded once, so there's one `cart` for everything that imports it. In a browser tab that's one visitor. **Context** gives a part of the component tree its own value instead:

```js
import { setContext, getContext } from 'svelte';

setContext('room', room);          // in a parent's <script>
const room = getContext('room');   // in any component below it
```

Call both while the component is being set up, at the top level of its script. A component gets the value from the **nearest** ancestor that set that key, so two sections of a page can each have their own. To keep it live, pass a `$state` object or one with getters, and don't replace the variable afterwards. Recent versions also offer `createContext`, which needs no key.

@quiz A SvelteKit site, which renders pages on a server, keeps the signed-in user in `export const session = $state({ name: '' })`. What can go wrong?
- Nothing, every request gets a new copy of the module | A server loads a module once and reuses it for all requests.
+ One visitor's name can appear in another visitor's page | Right. All requests share the one object. Keep per-visitor data in context, or return it from the page's `load` function.
- The state is lost after each request, so names are blank | It's the opposite problem. The object stays in memory between requests.
@end



## Put it together

@web svelte A market with two stalls
Each `Section` is a stall with a `name`. An `AddButton` inside it adds its `item` to one shared basket, **recording which stall it's in**, without being told through a prop. Each section's heading reads like **Bakery (2)**, counting its own lines.

Finish `basket.svelte.js`, `Section.svelte` and `AddButton.svelte`. The summary is done and shows what it expects.
== file src/basket.svelte.js
export const basket = { lines: [] };

export function add(stall, item) {}
== file src/Section.svelte
<script>
  let { name, children } = $props();
</script>

<section>
  <h2>{name} (0)</h2>
  {@render children()}
</section>
== file src/AddButton.svelte
<script>
  let { item } = $props();
</script>

<button>Add {item}</button>
== lock src/Summary.svelte
<script>
  import { basket } from './basket.svelte.js';
</script>

<p>In the basket: {basket.lines.length}</p>
<ul>
  {#each basket.lines as line}
    <li>{line.item} from {line.stall}</li>
  {/each}
</ul>
== lock src/App.svelte
<script>
  import Section from './Section.svelte';
  import AddButton from './AddButton.svelte';
  import Summary from './Summary.svelte';
</script>

<Summary />
<Section name="Bakery">
  <AddButton item="Rye loaf" />
  <AddButton item="Cheese roll" />
</Section>
<Section name="Dairy">
  <AddButton item="Butter" />
</Section>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/basket.svelte.js
export const basket = $state({ lines: [] });

export function add(stall, item) {
  basket.lines.push({ stall, item });
}
== solve src/Section.svelte
<script>
  import { setContext } from 'svelte';
  import { basket } from './basket.svelte.js';

  let { name, children } = $props();

  setContext('stall', {
    get name() { return name; },
  });

  let count = $derived(basket.lines.filter((l) => l.stall === name).length);
</script>

<section>
  <h2>{name} ({count})</h2>
  {@render children()}
</section>
== solve src/AddButton.svelte
<script>
  import { getContext } from 'svelte';
  import { add } from './basket.svelte.js';

  let { item } = $props();
  const stall = getContext('stall');
</script>

<button onclick={() => add(stall.name, item)}>Add {item}</button>
== wrong src/Section.svelte | keeping the current stall in the shared module, so the last section wins
<script>
  import { setContext } from 'svelte';
  import { basket } from './basket.svelte.js';

  let { name, children } = $props();

  basket.current = name;
  setContext('stall', {
    get name() { return basket.current; },
  });

  let count = $derived(basket.lines.filter((l) => l.stall === name).length);
</script>

<section>
  <h2>{name} ({count})</h2>
  {@render children()}
</section>
== wrong src/basket.svelte.js | a plain object, so nothing on screen hears about new lines
export const basket = { lines: [] };

export function add(stall, item) {
  basket.lines.push({ stall, item });
}
== tests
test('everything starts at zero', () => {
  expect(screen.getByText('In the basket: 0')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Bakery (0)' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Dairy (0)' })).toBeVisible();
});
test('each line records its own stall', async () => {
  await user.click(screen.getByRole('button', { name: 'Add Rye loaf' }));
  await user.click(screen.getByRole('button', { name: 'Add Butter' }));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  expect($$('li')[0]).toHaveTextContent('Rye loaf from Bakery');
  expect($$('li')[1]).toHaveTextContent('Butter from Dairy');
});
test('each heading counts its own stall', async () => {
  await user.click(screen.getByRole('button', { name: 'Add Rye loaf' }));
  await user.click(screen.getByRole('button', { name: 'Add Cheese roll' }));
  await user.click(screen.getByRole('button', { name: 'Add Butter' }));
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Bakery (2)' })).toBeVisible());
  expect(screen.getByRole('heading', { name: 'Dairy (1)' })).toBeVisible();
  expect(screen.getByText('In the basket: 3')).toBeVisible();
});
== hint
One basket for the page belongs in the module. Which stall a button is in differs from place to place, so it belongs in context.
== hint
In `Section`, `setContext('stall', { get name() { return name; } })`. In `AddButton`, `getContext('stall')`.
== hint
The count is a `$derived` that filters `basket.lines` by `name`.
== why
The module holds what the whole page shares. Context holds what depends on **where** a component sits. `AddButton` works in any section without a prop passed down to it.
@end

## Reading older Svelte

Code written before Svelte 5 uses another syntax. It still runs, and old and new components can be used together. Within one component you have to pick: a file that uses runes can't also use `export let`.

@walk svelte A Svelte 4 component, line by line
Each step gives the line you'd write today.
== code
<script>
  import { createEventDispatcher } from 'svelte';
  export let price;
  export let qty = 1;
  const dispatch = createEventDispatcher();
  $: total = price * qty;
  $: console.log('total is', total);
</script>
<button on:click={() => dispatch('buy', total)}>Buy</button>
<slot />
== step 3 4
| today = let { price, qty = 1, onbuy, children } = $props();
`export let` declared a prop, and its value was the fallback. All props now come from one `$props()` call.
== step 2 5
| today = (no import, no dispatcher)
Events to the parent were sent through a dispatcher. Now the parent passes a function, `onbuy`.
== step 6
| today = let total = $derived(price * qty);
| ask: What should the other $: line, the one that logs, become? :: an $effect | a second $derived | a plain statement in the script
`$:` did two jobs. When it defines a value, it becomes `$derived`.
== step 7
| today = $effect(() => console.log('total is', total));
The other job was to do something when a value changed. A plain statement would run only once.
== step 9
| today = <button onclick={() => onbuy(total)}>Buy</button>
The colon goes: `on:click` is now the attribute `onclick`. The parent's `on:buy={...}` becomes `onbuy={...}`, and receives the total itself instead of an event with `detail`.
== step 10
| today = {@render children?.()}
`<slot />` becomes a render of the `children` snippet. The `?.` skips it when nothing was passed.
@end

You'll also meet `on:click|preventDefault`, which is now a call to `event.preventDefault()` in your handler, and **stores**. A store is an object you can subscribe to, made with `writable(0)` from `svelte/store`. In a component, `$count` reads it and stays subscribed. Stores still suit values that arrive over time, and much existing code uses them for shared state.

@sort What does each piece of old code become?
== buckets
$props()
$derived
$effect
{@render}
== items
1 `export let title;` | A value coming from the parent.
2 `$: area = width * height;` | A value worked out from others.
3 `$: document.title = name;` | It acts on something outside the component.
4 `<slot name="footer" />` | Named slots became snippet props.
1 `export let size = 'm';` | A prop with a fallback.
2 `$: visible = songs.filter((s) => !s.hidden);` | Another derived value.
3 `$: localStorage.setItem('theme', theme);` | Saving is work for an effect.
== why
The `$:` label covered both calculating and doing. Runes make you say which you mean.
@end

One last thing Svelte ships: **transitions**. After `import { fade } from 'svelte/transition'`, writing `<p transition:fade>` animates the element as an `{#if}` adds or removes it.

@quiz A message with `transition:fade` sits inside `{#if show}`. What happens when `show` becomes false?
- It's removed at once, and the fade is skipped | Svelte knows about the transition and holds the element back.
+ It stays on the page until the fade out ends, then it's removed | Right. In React you'd need a library or extra state to delay the removal.
- It stays hidden on the page for good | Once the animation is over, the element is gone.

@end

@ask
? What about SvelteKit?
It's the framework around Svelte: folders become routes, and it can load data and render pages on a server. It needs a real server, so try it on your own machine.
? Should some people get no animation?
Respect the reduced-motion setting. `prefersReducedMotion` from `svelte/motion` tells you, so you can set the duration to 0.
? Module state or context, which first?
Module state for things there's truly one of in a browser app, such as the theme. Context when different parts of the page need different values, or when pages are rendered on a server.
@end

@card How does a Svelte 5 child report to its parent? :: It calls a function passed in as a prop, such as <code>onadd</code>.
@card How do you export shared state from a <code>.svelte.js</code> file? :: Export a <code>$state</code> object and change its properties, or export functions. Don't export a reassigned variable.
@card What does <code>$bindable</code> do? :: It lets the parent tie a prop with <code>bind:</code>, so the child's writes reach the parent.
@card Why is module state risky with server rendering? :: The server loads the module once, so all visitors share the same object. Use context.
