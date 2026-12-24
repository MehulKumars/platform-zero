---
title: Svelte and runes
goal: Build Svelte 5 components with state, derived values, bindings, blocks and events.
min: 15
needs: frame/signals, react/lists, react/forms
---
Svelte files look close to HTML: a `<script>`, then markup, then `<style>`. Reactivity comes from **runes**, words starting with `$` that the compiler understands. You don't import them.

@demo svelte A hardware shop basket
Press the button, then read the script. There's no setter.
== file src/App.svelte
<script>
  let items = $state(['Screws']);
  let count = $derived(items.length);
</script>

<button onclick={() => items.push('Glue')}>Add glue</button>
<p>{count} in the basket</p>
<ul>
  {#each items as item}
    <li>{item}</li>
  {/each}
</ul>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== tests
test('pushing updates the count and the list', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(screen.getByText('2 in the basket')).toBeVisible());
  expect($$('li')).toHaveLength(2);
});
== why
`$state` makes a reactive value, and an array or plain object inside it is watched **deeply**, so `push` counts. `$derived` is a value worked out from others. You read and write them as ordinary variables, with no `.value`.
@end

Events are ordinary attributes, such as `onclick`. A form field is tied to state with `bind:value`, and blocks begin with `{#` and end with `{/`: `{#if}`, `{:else}`, `{#each}`. Old tutorials use `on:click` and `$:`. That's the earlier syntax.

@web svelte Price a bike hire
A day costs €14 and a helmet adds €3 once. Show **Total: €X** from the number of days and the helmet tick box. Below 1 day, show **Choose at least one day** and no total.
== file src/App.svelte
<script>
  let days = 1;
</script>

<label>Days <input type="number" min="1"></label>
<label><input type="checkbox"> Helmet</label>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/App.svelte
<script>
  let days = $state(1);
  let helmet = $state(false);
  let total = $derived(days * 14 + (helmet ? 3 : 0));
</script>

<label>Days <input type="number" min="1" bind:value={days}></label>
<label><input type="checkbox" bind:checked={helmet}> Helmet</label>

{#if days >= 1}
  <p>Total: €{total}</p>
{:else}
  <p>Choose at least one day</p>
{/if}
== wrong src/App.svelte | worked the total out once as a plain variable
<script>
  let days = $state(1);
  let helmet = $state(false);
  let total = days * 14 + (helmet ? 3 : 0);
</script>

<label>Days <input type="number" min="1" bind:value={days}></label>
<label><input type="checkbox" bind:checked={helmet}> Helmet</label>

{#if days >= 1}
  <p>Total: €{total}</p>
{:else}
  <p>Choose at least one day</p>
{/if}
== tests
test('one day costs €14', () => {
  expect(document.body).toHaveTextContent('Total: €14');
});
test('days and helmet change the total', async () => {
  const days = screen.getByLabelText('Days');
  await user.clear(days);
  await user.type(days, '3');
  await user.click(screen.getByLabelText('Helmet'));
  await waitFor(() => expect(document.body).toHaveTextContent('Total: €45'));
});
test('no days, no total', async () => {
  await user.clear(screen.getByLabelText('Days'));
  await waitFor(() => expect(screen.getByText('Choose at least one day')).toBeVisible());
  expect(document.body.textContent).not.toContain('Total:');
});
== hint
Declare `days` and `helmet` with `$state`, and `total` with `$derived`.
== hint
`bind:value={days}` on the number field, `bind:checked={helmet}` on the box.
== hint
`{#if days >= 1} ... {:else} ... {/if}`
== why
With `bind:value` on a number input, Svelte gives you a number, or `undefined` when it's empty. `undefined >= 1` is false, so the message shows.
@end

Deep reactivity has a limit that catches people: the tracking happens when you **read through** the object. Take a property out into a plain variable and you have a copy.

@predict js What does this print?
let stock = 4;
const shelf = {
  get count() { return stock; },
};
const { count } = shelf;
stock = 3;
console.log(count, shelf.count);
== options
4 3
3 3
4 4
== output
4 3
== why
Destructuring reads the value once. Svelte's state proxy behaves the same: `let { done } = ticket` won't follow later changes, while `ticket.done` will.
@end

@web svelte A support queue
Each ticket has a checkbox. Show **N open** above the list, and give finished tickets the class `done`. The form adds a new open ticket.
== file src/App.svelte
<script>
  let draft = '';
  let tickets = [
    { id: 1, title: 'Cannot log in', done: false },
    { id: 2, title: 'Refund missing', done: false },
  ];
</script>

<form>
  <label>New ticket <input></label>
  <button>Add</button>
</form>
<ul></ul>

<style>
  .done { text-decoration: line-through; }
</style>
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/App.svelte
<script>
  let nextId = 3;
  let draft = $state('');
  let tickets = $state([
    { id: 1, title: 'Cannot log in', done: false },
    { id: 2, title: 'Refund missing', done: false },
  ]);
  let open = $derived(tickets.filter((t) => !t.done).length);

  function add(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    tickets.push({ id: nextId++, title: draft.trim(), done: false });
    draft = '';
  }
</script>

<form onsubmit={add}>
  <label>New ticket <input bind:value={draft}></label>
  <button>Add</button>
</form>
<p>{open} open</p>
<ul>
  {#each tickets as ticket (ticket.id)}
    <li class={{ done: ticket.done }}>
      <label><input type="checkbox" bind:checked={ticket.done}> {ticket.title}</label>
    </li>
  {/each}
</ul>

<style>
  .done { text-decoration: line-through; }
</style>
== wrong src/App.svelte | using $state.raw, so changes inside the list are never seen
<script>
  let nextId = 3;
  let draft = $state('');
  let tickets = $state.raw([
    { id: 1, title: 'Cannot log in', done: false },
    { id: 2, title: 'Refund missing', done: false },
  ]);
  let open = $derived(tickets.filter((t) => !t.done).length);

  function add(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    tickets.push({ id: nextId++, title: draft.trim(), done: false });
    draft = '';
  }
</script>

<form onsubmit={add}>
  <label>New ticket <input bind:value={draft}></label>
  <button>Add</button>
</form>
<p>{open} open</p>
<ul>
  {#each tickets as ticket (ticket.id)}
    <li class={{ done: ticket.done }}>
      <label><input type="checkbox" bind:checked={ticket.done}> {ticket.title}</label>
    </li>
  {/each}
</ul>

<style>
  .done { text-decoration: line-through; }
</style>
== tests
test('two tickets start open', () => {
  expect(screen.getByText('2 open')).toBeVisible();
  expect($$('li')).toHaveLength(2);
});
test('ticking a ticket crosses it out and lowers the count', async () => {
  await user.click(screen.getByRole('checkbox', { name: 'Refund missing' }));
  await waitFor(() => expect(screen.getByText('1 open')).toBeVisible());
  expect($$('li.done')).toHaveLength(1);
});
test('the form adds an open ticket and empties the box', async () => {
  const box = screen.getByLabelText('New ticket');
  await user.type(box, 'Wrong invoice{Enter}');
  await waitFor(() => expect($$('li')).toHaveLength(3));
  expect(screen.getByText('3 open')).toBeVisible();
  expect(box).toHaveValue('');
});
== hint
Wrap the array and `draft` in `$state`. `open` is a `$derived` of a `filter`.
== hint
`{#each tickets as ticket (ticket.id)}` gives each row a key. Bind the box with `bind:checked={ticket.done}`.
== hint
In the submit handler, call `event.preventDefault()`, then `tickets.push(...)`.
== why
The key goes in brackets after the item. With deep state, ticking a box changes one property and only what read it updates. `$state.raw` switches that off, and then you have to replace the whole array, as in React.
@end

`$effect` runs code after the screen updates, and again when what it read changes. It's for the outside world: storage, timers, a chart library.

@spot svelte This works, and a reviewer still asks for a change on one line. Which?
== code
<script>
  let price = $state(20);
  let qty = $state(2);
  let total = $state(0);

  $effect(() => {
    total = price * qty; //!!
  });

  $effect(() => {
    localStorage.setItem('qty', qty);  ~~ Saving to storage is work outside the component, which is what effects are for.
  });
</script>
== why
`total` is a value made from others. Write `let total = $derived(price * qty)`. The effect version keeps a second copy, updates it a step late and is easier to break.
@end

@ask
? Do runes work outside components?
Yes, in files ending `.svelte.js` or `.svelte.ts`. The next lesson uses that to share state.
? Why no dependency array on `$effect`?
It records what it read while running, like the effect you built earlier. A value read after an `await` or inside a `setTimeout` isn't recorded.
? Is `let` enough anywhere?
For values that never change on screen. A plain `let` that you reassign won't update the markup.
@end

@card Which rune makes a value from other values? :: `$derived`. Use `$effect` only to act on the outside world.
@card Why can destructuring `$state` lose updates? :: It copies the value at that moment. Read it through the object to stay connected.
