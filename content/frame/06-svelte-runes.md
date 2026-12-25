---
title: Svelte and runes
goal: Use runes, and say exactly which change reruns what.
min: 28
needs: frame/signals, react/lists, react/forms
---
Vue and React ship a library that works out screen updates while your app runs. Svelte is mostly a **compiler**, a program that reads your `.svelte` file before it runs and writes the JavaScript that updates the page. A file holds a `<script>`, then markup, then an optional `<style>`.

You mark what can change with **runes**. A rune is a word starting with `$` that the compiler understands, and you don't import it. Press the button and then look for the setter.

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

There's no setter to call. You change the variable, or the array inside it, the way you would in plain JavaScript. The script runs once for each component on the page, and afterwards only the places that read a changed value are updated.

@rule What $state watches
1. `let x = $state(value)` makes `x` reactive. Read it and assign it as an ordinary variable, with no `.value`.
2. A **plain object or array** inside it is wrapped in a proxy, an object that notices reads and writes. This goes all the way down, so `items.push(...)` and `tickets[0].done = true` are both seen.
3. Other objects, such as class instances, `Set` and `Map`, aren't wrapped.
4. `$state.raw(value)` switches the wrapping off. Changes are seen only when you assign a **new** value to the variable.
@end

## Values made from other values

A value you can work out from state goes in `$derived`:

```js
let count = $derived(items.length);
let summary = $derived.by(() => {
  if (items.length === 0) return 'Nothing yet';
  return `${items.length} in the basket`;
});
```

Use `$derived(expression)` for one expression and `$derived.by(function)` when you need several lines.

@rule How $derived behaves
1. It depends on whatever it read the last time it was worked out.
2. A change marks it out of date. It's worked out again only when something **reads** it.
3. If the new result is identical to the old one (`===` for practical purposes), whatever depends on it isn't updated.
4. It must not change state. Svelte throws an error if the expression tries to.
5. You may assign to it (unless it's declared `const`), and your value stays until one of its dependencies changes. That's useful for showing a guess while a save is still on its way.
@end

Rule 3 matters more than it looks. With `let big = $derived(count > 10)`, counting from 1 to 2 changes nothing downstream, because `false` is still `false`.

## The markup

Events are ordinary attributes, such as `onclick={add}`. A form field is tied to state in both directions with `bind:`, and logic in the markup uses blocks that open with `{#` and close with `{/`.

| You write | What it does |
|---|---|
| `bind:value={name}` | a text box and `name` stay equal |
| `bind:value={days}` on `type="number"` | `days` is a number, or `null` while the box is empty |
| `bind:checked={helmet}` | a tick box, `true` or `false` |
| `bind:group={size}` on radios | `size` is the chosen button's `value` |
| `bind:group={extras}` on tick boxes | `extras` is an array of the ticked values |
| `{#if a}` `{:else if b}` `{:else}` `{/if}` | shows one branch |
| `{#each list as item (item.id)}` `{:else}` `{/each}` | one copy for each item, `{:else}` when empty |
| `{#await promise}` `{:then data}` `{:catch error}` `{/await}` | waiting, result, failure |

The `(item.id)` in brackets is the **key**, the same job as React's `key`: it says which row is which when the list is reordered or something is removed.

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
`total` is a `$derived`, so it follows both fields. With `bind:value` on a number input, Svelte gives you a number, or `null` when it's empty. `null >= 1` is false, so the message shows.
@end

Deep state has a limit that catches people. The tracking happens when you **read through** the object. Take a property out into a plain variable and you hold the value from that moment. This is ordinary JavaScript:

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
Destructuring reads the value once. Svelte's state proxy behaves the same: `let { done } = ticket` won't follow later changes, while `ticket.done` will. One exception is built in: names destructured in a `$derived` declaration, as in `let { done } = $derived(ticket)`, each stay live.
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

## Effects reach outside

`$effect` takes a function and runs it for you. It's for work outside the component: saving to storage, starting a timer, drawing on a `<canvas>`.

@rule When an $effect runs and what wakes it
1. It first runs **after** the component is on the page.
2. It runs again after something it read changes. Several changes made together cause **one** run, and the page is already updated when it happens.
3. It depends on what it read **during its last run, synchronously**: directly, or inside functions it called.
4. Reads after an `await`, or inside `setTimeout` or `setInterval` callbacks, happen later and aren't recorded.
5. A function you return is the **teardown**. It runs just before the next run, and when the component is removed.
@end

"Synchronously" means while the function is still running, from its first line to its last. A callback you hand to a timer runs some time after that, when Svelte is no longer watching.

@walk js Which changes rerun this effect?
The effect sits in a component with three pieces of state.
== code
let online = $state(false);
let name = $state('Ines');
let room = $state('lobby');

$effect(() => {
  if (online) {
    document.title = `${name} in ${room}`;
  }
});
== step 5 6
| online = false
| row Depends on: online
The first run reads `online`, finds `false` and skips the body. `name` and `room` were never read, so they aren't dependencies.
== step 2
| name = 'Theo'
| ask: Does the effect run again now? :: No, its last run never read name | Yes, name appears in its code | Yes, any state change in the component runs it
Appearing in the code isn't enough. What counts is what the last run read.
== step 1
| online = true
The effect read `online`, so this wakes it.
== step 6 7
| row Depends on: online | name | room
This run goes into the `if` and reads all three. The title says Theo, because it reads the current `name`.
== step 3
| room = 'kitchen'
Now `room` wakes it, and the title follows.
== step 1
| online = false
| row Depends on: online
It runs once more, skips the body, and is back to one dependency. The title keeps its old text, since nothing told it to change.
@end

You built this rule yourself in the signals lesson. Here's a small model of it to run in your head. The real one waits and groups changes, and this one reacts at once.

@predict js What does this print?
let current = null;
function state(value) {
  const readers = new Set();
  return {
    get() {
      if (current) { readers.add(current); current.lists.push(readers); }
      return value;
    },
    set(next) { value = next; for (const e of [...readers]) e.run(); },
  };
}
function effect(fn) {
  const e = { lists: [], run() {
    for (const list of e.lists) list.delete(e);
    e.lists = [];
    current = e; fn(); current = null;
  } };
  e.run();
}

const muted = state(true);
const volume = state(3);
effect(() => {
  if (muted.get()) console.log('muted');
  else console.log(`volume ${volume.get()}`);
});
volume.set(5);
muted.set(false);
volume.set(7);
muted.set(true);
volume.set(9);
== output
muted
volume 5
volume 7
muted
== why
The effect prints only when something it read **last time** changes. It starts muted, so `volume.set(5)` wakes nothing, although the 5 is stored and shows up later. After muting again, `volume` drops out once more and the 9 goes unnoticed.
== step 23 24 25
The first run reads only `muted` and prints `muted`.
== step 27
`volume` has no readers yet. The value becomes 5 and nothing runs.
== step 28
The effect runs, reads `muted`, then `volume`, and prints `volume 5`.
== step 29
Now `volume` is a dependency, so this prints `volume 7`.
== step 30
It runs, prints `muted` and reads only `muted`.
== step 31
Nothing is subscribed to `volume`, so nothing prints.
@end

@quiz An effect contains `setTimeout(() => console.log(query), 500);` and reads nothing else. `query` is state. What happens when `query` changes?
- The effect runs again and logs the new value | The read happens 500 ms later, outside the effect's run, so it was never recorded.
+ Nothing, the effect doesn't depend on it | Right. Read it first, as in `const q = query;`, and use `q` in the callback.
- Svelte reports an error about reading state late | Reading state anywhere is allowed. It only goes untracked.
@end

@why Why Svelte made you write runes
Before Svelte 5, any `let` at the top of a component was reactive, and a line starting `$:` reran when its inputs changed. The compiler found those inputs by reading the code, so moving a line into a function could silently break the link, and it only worked inside `.svelte` files.

Runes mark reactive values out loud, and dependencies are found while the code runs. That works in helper functions and in `.svelte.js` files too. The price is more to type, and a second style you'll still meet in older code.
@end

The most common misuse of `$effect` is working out one value from another.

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
`total` is a value made from others. Write `let total = $derived(price * qty)`. The effect version keeps a second copy, which is 0 until the effect has run and is out of date after every change until the effect runs again. An effect that writes state it also reads can loop until Svelte stops it with an error.
@end

## Clean up what you start

A timer keeps going until someone stops it. Returning a teardown means the same few lines handle pausing, restarting and the component going away.

```js
$effect(() => {
  const socket = new WebSocket(address);
  return () => socket.close();
});
```

When `address` changes, the old socket is closed and then a new one is opened.

@web svelte A workshop meter
Finish `Meter.svelte`. **Start** begins a clock that ticks every 100 ms, so you don't have to wait long, and the same button then says **Pause**. Each tick costs `rate` euros: show **Cost: €X** and call `ontick()` so the page can count. No clock may keep running after a pause, or after the meter is removed.
== file src/Meter.svelte
<script>
  let { rate, ontick } = $props();
</script>

<button>Start</button>
<p>Cost: €0</p>
== lock src/App.svelte
<script>
  import Meter from './Meter.svelte';

  let heard = $state(0);
  let open = $state(true);
</script>

<p>Ticks heard: <output>{heard}</output></p>
<button onclick={() => (open = false)}>Remove meter</button>
{#if open}
  <Meter rate={2} ontick={() => heard++} />
{/if}
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
== solve src/Meter.svelte
<script>
  let { rate, ontick } = $props();

  let running = $state(false);
  let ticks = $state(0);
  let cost = $derived(ticks * rate);

  $effect(() => {
    if (!running) return;
    const id = setInterval(() => {
      ticks += 1;
      ontick();
    }, 100);
    return () => clearInterval(id);
  });
</script>

<button onclick={() => (running = !running)}>{running ? 'Pause' : 'Start'}</button>
<p>Cost: €{cost}</p>
== wrong src/Meter.svelte | starting a timer in an effect with no teardown, so it never stops
<script>
  let { rate, ontick } = $props();

  let running = $state(false);
  let ticks = $state(0);
  let cost = $derived(ticks * rate);

  $effect(() => {
    if (!running) return;
    setInterval(() => {
      ticks += 1;
      ontick();
    }, 100);
  });
</script>

<button onclick={() => (running = !running)}>{running ? 'Pause' : 'Start'}</button>
<p>Cost: €{cost}</p>
== wrong src/Meter.svelte | stopping the timer only in the click handler, so removing the meter leaves it running
<script>
  let { rate, ontick } = $props();

  let running = $state(false);
  let ticks = $state(0);
  let cost = $derived(ticks * rate);
  let id;

  function toggle() {
    running = !running;
    if (running) {
      id = setInterval(() => {
        ticks += 1;
        ontick();
      }, 100);
    } else {
      clearInterval(id);
    }
  }
</script>

<button onclick={toggle}>{running ? 'Pause' : 'Start'}</button>
<p>Cost: €{cost}</p>
== tests
const heard = () => Number($('output').textContent);
test('Start counts ticks and shows the cost', async () => {
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await wait(450);
  await user.click(screen.getByRole('button', { name: 'Pause' }));
  const n = heard();
  expect(n).toBeGreaterThanOrEqual(2);
  await waitFor(() => expect(document.body).toHaveTextContent(`Cost: €${n * 2}`));
});
test('Pause stops the clock', async () => {
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await wait(250);
  await user.click(screen.getByRole('button', { name: 'Pause' }));
  const n = heard();
  await wait(350);
  expect(heard()).toBe(n);
});
test('after a restart there is still only one clock', async () => {
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await user.click(screen.getByRole('button', { name: 'Pause' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  const n = heard();
  await wait(520);
  expect(heard() - n).toBeLessThanOrEqual(7);
  expect(heard() - n).toBeGreaterThanOrEqual(2);
});
test('removing a running meter stops its clock', async () => {
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await wait(250);
  await user.click(screen.getByRole('button', { name: 'Remove meter' }));
  const n = heard();
  await wait(350);
  expect(heard()).toBe(n);
});
== hint
You need three things: `running` and `ticks` as state, and `cost` derived from `ticks`.
== hint
The button only flips `running`. An effect reads `running` and starts the timer when it's true.
== hint
`const id = setInterval(...); return () => clearInterval(id);` inside the effect.
== why
The effect reads `running`, so pressing Pause runs the teardown, then the effect, which returns early. Removing the meter runs the teardown too. `ticks` is only changed inside the interval callback, which isn't tracked, so ticking doesn't restart the timer.
@end

@deep Two rarer tools
`$effect.pre` works like `$effect` but runs **before** the page is updated. A chat window uses it to check whether you're scrolled to the bottom before new messages move things.

A teardown sees the values from the run that created it. If `address` changes from A to B, the teardown still reads A, which is the one it has to close.
@end

@ask
? Why no dependency array on `$effect`?
It records what it reads while running, as the effect you built did. That's also why a read after `await` is missed: by then the recording is over.
? Is a plain `let` enough anywhere?
For values that never change on screen, such as a timer's id. A `let` without `$state` that you reassign won't update the markup.
? Do runes work outside components?
Yes, in files ending `.svelte.js` or `.svelte.ts`. The next lesson uses that to share state.
@end

@card Which rune makes a value from other values? :: <code>$derived</code>. Use <code>$effect</code> only to act on the outside world.
@card What does an <code>$effect</code> depend on? :: What it read synchronously during its last run.
@card When does an effect's teardown run? :: Just before the effect runs again, and when the component is removed.
@card Why can destructuring <code>$state</code> lose updates? :: It copies the value at that moment. Read it through the object to stay connected.
