---
kind: challenge
title: Budget bars
pitch: Sliders that share one pot of money, stop when it runs out and draw themselves as bars.
line: frame
kit: svelte
level: 1
hours: 0.5
skills: runes, derived values, range inputs
needs: frame/three-ways-to-update
stretch: Let people type an exact amount; Lock one category so the others can't take from it
---
"I help students plan their month," says Mrs Okafor, a welfare adviser. "They promise the same euro to three things. Give me sliders that won't let them."

@start
== file src/App.svelte
<script>
  const total = 1000;
  const categories = ['Rent', 'Food', 'Travel', 'Fun'];
  let amounts = { Rent: 400, Food: 200, Travel: 0, Fun: 0 };
</script>

<main>
  <h1>This month: €{total}</h1>
  {#each categories as name}
    <div class="row">
      <label for={name}>{name}</label>
      <input id={name} type="range" />
    </div>
  {/each}
</main>
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 1.5rem 1rem; }
h1 { font-size: 1.4rem; }
.row { margin-bottom: 1rem; }
label { font-weight: 600; }
input[type="range"] { display: block; width: 100%; accent-color: #2f6f62; }
.track { height: 10px; background: #e1e5e2; border-radius: 99px; overflow: hidden; }
.bar { height: 100%; background: #2f6f62; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
== lock src/main.js
import { mount } from 'svelte';
import './style.css';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
@end

@milestone One pot, four sliders
- Four sliders whose labels start with `Rent`, `Food`, `Travel` and `Fun`, each from 0 to 1000 in steps of 10, starting at the amounts given. All keep the same scale.
- The amounts never add up to more than 1000. A slider pushed further stops at what's left, and the handle shows that.
- An element with `data-testid="left"` says `€400 left`.
- Under each slider is a track holding a bar with `data-testid="bar-rent"` (lower case). The bar's width is that amount's share of the whole budget.
- Each slider tells a screen reader its value in euros, with `aria-valuetext` such as `€400`.
- Everything updates while the slider is moving.
== tests
const slider = (name) => screen.getByRole('slider', { name: new RegExp('^' + name) });
const set = async (name, value) => {
  fireEvent.input(slider(name), { target: { value: String(value) } });
  await frame();
};
const left = () => screen.getByTestId('left');
const share = (name) => {
  const bar = screen.getByTestId('bar-' + name);
  return rect(bar).width / rect(bar.parentElement).width;
};
test('the sliders start at the planned amounts, on one scale', () => {
  ['Rent', 'Food', 'Travel', 'Fun'].forEach((n) => {
    expect(slider(n)).toHaveAttribute('min', '0');
    expect(slider(n)).toHaveAttribute('max', '1000');
    expect(slider(n)).toHaveAttribute('step', '10');
  });
  expect(slider('Rent')).toHaveValue('400');
  expect(slider('Food')).toHaveValue('200');
  expect(left()).toHaveTextContent('€400 left');
});
test('moving a slider updates what is left and its value', async () => {
  await set('Travel', 150);
  expect(left()).toHaveTextContent('€250 left');
  expect(slider('Travel')).toHaveAttribute('aria-valuetext', '€150');
});
test('a slider stops at what is left, and stays stopped', async () => {
  await set('Travel', 800);
  expect(slider('Travel')).toHaveValue('400');
  await set('Travel', 900);
  expect(slider('Travel')).toHaveValue('400');
  expect(left()).toHaveTextContent('€0 left');
  await set('Fun', 50);
  expect(slider('Fun')).toHaveValue('0');
});
test('lowering one frees money for another', async () => {
  await set('Travel', 400);
  await set('Rent', 100);
  await set('Fun', 500);
  expect(slider('Fun')).toHaveValue('300');
  expect(left()).toHaveTextContent('€0 left');
});
test('the bars show each share of the budget', async () => {
  await waitFor(() => expect(share('rent')).toBeCloseTo(0.4, 1));
  await set('Rent', 700);
  await waitFor(() => expect(share('rent')).toBeCloseTo(0.7, 1));
  expect(share('travel')).toBeCloseTo(0, 1);
});
== hint
Make `amounts` a `$state` object, and what's left a `$derived` value: the total minus the sum of the amounts.
== hint
The most one slider can take is what's left plus what it already has. Use `Math.min` in an `oninput` handler.
== hint
When the amount is already at the limit, your state doesn't change, so Svelte has nothing to redraw. Write the limited number back to the input too: `input.value = next`.
== solve src/App.svelte
<script>
  const total = 1000;
  const categories = ['Rent', 'Food', 'Travel', 'Fun'];
  let amounts = $state({ Rent: 400, Food: 200, Travel: 0, Fun: 0 });
  let left = $derived(total - categories.reduce((sum, name) => sum + amounts[name], 0));

  function set(name, input) {
    const next = Math.min(Number(input.value), amounts[name] + left);
    amounts[name] = next;
    input.value = next; // the browser has already moved the handle further
  }
</script>

<main>
  <h1>This month: €{total}</h1>
  <p data-testid="left" aria-live="polite">€{left} left</p>
  {#each categories as name}
    <div class="row">
      <label for={name}>{name}</label>
      <span>€{amounts[name]}</span>
      <input
        id={name}
        type="range"
        min="0"
        max={total}
        step="10"
        value={amounts[name]}
        aria-valuetext="€{amounts[name]}"
        oninput={(event) => set(name, event.currentTarget)}
      />
      <div class="track">
        <div class="bar" data-testid="bar-{name.toLowerCase()}" style:width="{(amounts[name] / total) * 100}%"></div>
      </div>
    </div>
  {/each}
</main>
== wrong src/App.svelte | limiting the number but leaving the handle where it was dragged
<script>
  const total = 1000;
  const categories = ['Rent', 'Food', 'Travel', 'Fun'];
  let amounts = $state({ Rent: 400, Food: 200, Travel: 0, Fun: 0 });
  let left = $derived(total - categories.reduce((sum, name) => sum + amounts[name], 0));
</script>

<main>
  <p data-testid="left">€{left} left</p>
  {#each categories as name}
    <label for={name}>{name}</label>
    <input id={name} type="range" min="0" max={total} step="10" value={amounts[name]} aria-valuetext="€{amounts[name]}"
      oninput={(e) => (amounts[name] = Math.min(Number(e.currentTarget.value), amounts[name] + left))} />
    <div class="track"><div class="bar" data-testid="bar-{name.toLowerCase()}" style:width="{amounts[name] / 10}%"></div></div>
  {/each}
</main>
== wrong src/App.svelte | shrinking each slider's max, so the same handle position means different money
<script>
  const total = 1000;
  const categories = ['Rent', 'Food', 'Travel', 'Fun'];
  let amounts = $state({ Rent: 400, Food: 200, Travel: 0, Fun: 0 });
  let left = $derived(total - categories.reduce((sum, name) => sum + amounts[name], 0));
</script>

<main>
  <p data-testid="left">€{left} left</p>
  {#each categories as name}
    <label for={name}>{name}</label>
    <input id={name} type="range" min="0" step="10" max={amounts[name] + left} value={amounts[name]} aria-valuetext="€{amounts[name]}"
      oninput={(e) => (amounts[name] = Number(e.currentTarget.value))} />
    <div class="track"><div class="bar" data-testid="bar-{name.toLowerCase()}" style:width="{amounts[name] / 10}%"></div></div>
  {/each}
</main>
== why
The interviewer drags a slider past the limit and looks at the handle. State and screen can disagree when the state didn't change but the browser already moved something. They also check that "left" is derived from the amounts and not stored beside them.
@end
