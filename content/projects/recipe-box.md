---
kind: capstone
title: Recipe box
pitch: Scale a family's recipes to any number of people, then turn the week's plan into one shopping list.
line: frame
kit: svelte
level: 2
hours: 5
skills: Svelte runes, derived values, data cleaning, search, persistence
needs: frame/signals
stretch: Show halves and quarters as fractions; Add your own recipes with a form; Group the shopping list by the aisle it's found in
---
Farhan cooks lunch for an office of a dozen people, and on weekends for his own family. His recipes come from his grandmother's notebook, typed up by a cousin.

> Every recipe serves a different number. I do the sums on my phone in the market and get them wrong. Then I write a list, and it says onion in one place and onions in another, rice in grams and rice in kilos, and I buy twice.

Build him a recipe box. Pick how many people, and the amounts follow. Add recipes to a shopping list that adds things up properly.

The recipes are in `src/recipes.js`, typed as the cousin typed them. Read them before you start: capitals wander, the same thing is measured two ways, and some ingredients have no amount because they're "to taste".

The look, and a drawing of each dish, is done for you in `src/app.css`. Classes ready to use: `top`, `search`, `tags`, `recipes`, `dish` (with `data-dish={recipe.id}`), `serves`, `kitchen`, `card`, `recipe`, `stepper`, `add`, `week`, `shelf`, `shop`, `tick`, `done`.

@start
== file src/App.svelte
<script>
  import { recipes } from './recipes.js';
</script>

<main>
  <h1>Farhan's recipes</h1>
  <p>{recipes.length} recipes to show.</p>
</main>
== lock src/recipes.js
// amount: a number, or null for "to taste". unit: 'g', 'kg', 'ml', 'l', 'tbsp' or '' for a count.
export const recipes = [
  { id: 'dal', name: 'Dal tadka', serves: 4, tags: ['dinner', 'vegetarian'], ingredients: [
    { name: 'Toor dal', amount: 200, unit: 'g' },
    { name: 'onions', amount: 2, unit: '' },
    { name: 'Tomatoes', amount: 2, unit: '' },
    { name: 'ghee', amount: 2, unit: 'tbsp' },
    { name: 'salt', amount: null, unit: '' },
  ] },
  { id: 'khichdi', name: 'Khichdi', serves: 2, tags: ['lunch', 'vegetarian'], ingredients: [
    { name: 'rice', amount: 150, unit: 'g' },
    { name: 'toor dal ', amount: 0.1, unit: 'kg' },
    { name: 'Onion', amount: 1, unit: '' },
    { name: 'ghee', amount: 1, unit: 'tbsp' },
    { name: 'Salt', amount: null, unit: '' },
  ] },
  { id: 'kheer', name: 'Rice kheer', serves: 6, tags: ['dessert', 'vegetarian'], ingredients: [
    { name: 'milk', amount: 1, unit: 'l' },
    { name: 'Rice', amount: 75, unit: 'g' },
    { name: 'sugar', amount: 150, unit: 'g' },
    { name: 'cardamom', amount: 4, unit: '' },
  ] },
  { id: 'soup', name: 'Tomato soup', serves: 4, tags: ['lunch', 'dinner'], ingredients: [
    { name: 'tomato', amount: 8, unit: '' },
    { name: 'onion', amount: 1, unit: '' },
    { name: 'milk', amount: 100, unit: 'ml' },
    { name: 'salt', amount: null, unit: '' },
  ] },
];
== lock src/names.js
// Words Farhan's family uses in the plural. Anything not listed is left as it is.
export const singular = { onions: 'onion', tomatoes: 'tomato', eggs: 'egg' };
== file src/app.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#eef3f3, #12181b);
  --card: light-dark(#ffffff, #1b2328);
  --ink: light-dark(#172a33, #e7eef0);
  --muted: light-dark(#4d646d, #a0b4bb);
  --line: light-dark(#d5e0e1, #314048);
  --accent: light-dark(#22488f, #9dbbf5);
  --accent-ink: light-dark(#ffffff, #0f1f40);
  --soft: light-dark(#e5ecf8, #24314a);
  --wood: light-dark(#c49558, #8d6a3f);
  --ease: cubic-bezier(0.2, 0.7, 0.3, 1);
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 68rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
h1 { margin: 0; font: 700 clamp(1.8rem, 4vw, 2.4rem)/1.15 ui-serif, Georgia, serif; }
h2 { margin: 0; font: 700 1.35rem/1.25 ui-serif, Georgia, serif; }
ul { padding-left: 1.2rem; }
input, button { font: inherit; color: inherit; min-height: 2.75rem; border: 1px solid var(--line); border-radius: 0.7rem; background: var(--card); padding: 0.4rem 0.9rem; }
button { cursor: pointer; transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.15s var(--ease), box-shadow 0.18s ease; }
button:hover { border-color: var(--accent); }
button:active { transform: scale(0.95); }
button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

/* .top holds the title and the .search; .tags is the row of tag buttons */
.top { display: flex; flex-wrap: wrap; gap: 0.75rem 2rem; align-items: center; justify-content: space-between; }
.search { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.6rem; color: var(--muted); }
.search input { width: 17rem; max-width: 100%; color: var(--ink); }
.tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.75rem 0 0; }
.tags button { min-height: 2rem; padding: 0.1rem 0.85rem; border-radius: 2rem; font-size: 0.875rem; }

/* .recipes: a card for each recipe. Inside, a .dish with data-dish={recipe.id}, the button, and .serves */
.recipes { list-style: none; margin: 1rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(clamp(9rem, 22%, 16rem), 1fr)); gap: 0.75rem; }
.recipes li { position: relative; display: grid; justify-items: center; align-content: start; padding: 0.9rem 0.5rem 0.7rem; border-radius: 1.1rem; background: var(--tint, var(--card)); text-align: center; transition: transform 0.2s var(--ease), box-shadow 0.2s ease; }
.recipes li:hover { transform: translateY(-3px); box-shadow: 0 10px 20px -12px #0b253580; }
.recipes li:has([aria-pressed='true']) { box-shadow: inset 0 0 0 3px var(--accent); }
.recipes li:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
.recipes .dish { width: 6.25rem; transition: rotate 0.35s var(--ease); }
.recipes li:hover .dish { rotate: 14deg; }
.recipes button, .recipes button[aria-pressed='true'] { min-height: 2rem; margin-top: 0.35rem; padding: 0; border: 0; background: none; color: var(--ink); font: 700 1.1rem/1.3 ui-serif, Georgia, serif; }
.recipes button::after { content: ''; position: absolute; inset: 0; border-radius: 1.1rem; }
.recipes button:active { transform: none; }
.recipes button:focus-visible { outline: 0; }
.serves { color: var(--muted); font-size: 0.875rem; }
.none { color: var(--muted); }

.dish { display: block; aspect-ratio: 1; width: 3.5rem; background: center / contain no-repeat; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cellipse cx='62' cy='65' rx='53' ry='52' fill='%23123' opacity='.12'/%3E%3Ccircle cx='60' cy='60' r='54' fill='%23fff'/%3E%3Ccircle cx='60' cy='60' r='52' fill='none' stroke='%2322488f' stroke-width='5'/%3E%3Ccircle cx='60' cy='60' r='41' fill='%23d9c9a5'/%3E%3C/svg%3E");}
.dish[data-dish='dal'] { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cellipse cx='62' cy='65' rx='53' ry='52' fill='%23123' opacity='.12'/%3E%3Ccircle cx='60' cy='60' r='54' fill='%23fff'/%3E%3Ccircle cx='60' cy='60' r='52' fill='none' stroke='%2322488f' stroke-width='5'/%3E%3Ccircle cx='60' cy='60' r='41' fill='%23eaa91f'/%3E%3Cpath d='M34 66c8 16 34 20 48 4' fill='none' stroke='%23f6c751' stroke-width='7' stroke-linecap='round'/%3E%3Cpath d='M44 40c10-6 24 2 28 14c-12 2-26-3-28-14z' fill='%23b3291c'/%3E%3Cpath d='M44 40l-6-5' stroke='%234d6b2a' stroke-width='3' stroke-linecap='round'/%3E%3Cpath d='M0 0C6-8 15-6 17 0C11 7 4 6 0 0Z' fill='%233f7d34' transform='translate(66 68) rotate(-30)'/%3E%3Cpath d='M0 0C6-8 15-6 17 0C11 7 4 6 0 0Z' fill='%233f7d34' transform='translate(62 72) rotate(60)'/%3E%3Ccircle cx='38' cy='56' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='52' cy='80' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='77' cy='45' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='82' cy='62' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='58' cy='32' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='70' cy='84' r='2' fill='%234a2c0f'/%3E%3Ccircle cx='46' cy='66' r='2' fill='%234a2c0f'/%3E%3C/svg%3E"); }
.dish[data-dish='khichdi'] { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cellipse cx='62' cy='65' rx='53' ry='52' fill='%23123' opacity='.12'/%3E%3Ccircle cx='60' cy='60' r='54' fill='%23fff'/%3E%3Ccircle cx='60' cy='60' r='52' fill='none' stroke='%2322488f' stroke-width='5'/%3E%3Ccircle cx='60' cy='60' r='41' fill='%23efc955'/%3E%3Cellipse cx='40' cy='44' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(20 40 44)'/%3E%3Cellipse cx='52' cy='34' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(-40 52 34)'/%3E%3Cellipse cx='74' cy='38' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(60 74 38)'/%3E%3Cellipse cx='84' cy='56' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(10 84 56)'/%3E%3Cellipse cx='78' cy='76' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(-30 78 76)'/%3E%3Cellipse cx='60' cy='88' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(45 60 88)'/%3E%3Cellipse cx='42' cy='80' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(-10 42 80)'/%3E%3Cellipse cx='34' cy='62' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(70 34 62)'/%3E%3Cellipse cx='52' cy='56' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(30 52 56)'/%3E%3Cellipse cx='68' cy='58' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(-60 68 58)'/%3E%3Cellipse cx='62' cy='74' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(15 62 74)'/%3E%3Cellipse cx='46' cy='68' rx='4' ry='1.8' fill='%23fff6d8' transform='rotate(-45 46 68)'/%3E%3Cellipse cx='63' cy='52' rx='13' ry='10' fill='%23f7a81b'/%3E%3Cellipse cx='59' cy='49' rx='5' ry='3' fill='%23ffd36a'/%3E%3Ccircle cx='46' cy='50' r='2.6' fill='%238a9a2c'/%3E%3Ccircle cx='70' cy='70' r='2.6' fill='%238a9a2c'/%3E%3Ccircle cx='50' cy='76' r='2.6' fill='%238a9a2c'/%3E%3Ccircle cx='76' cy='62' r='2.6' fill='%238a9a2c'/%3E%3Ccircle cx='58' cy='40' r='2.6' fill='%238a9a2c'/%3E%3C/svg%3E"); }
.dish[data-dish='kheer'] { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cellipse cx='62' cy='65' rx='53' ry='52' fill='%23123' opacity='.12'/%3E%3Ccircle cx='60' cy='60' r='54' fill='%23fff'/%3E%3Ccircle cx='60' cy='60' r='52' fill='none' stroke='%2322488f' stroke-width='5'/%3E%3Ccircle cx='60' cy='60' r='41' fill='%23f6e7c6'/%3E%3Cellipse cx='42' cy='46' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(30 42 46)'/%3E%3Cellipse cx='70' cy='40' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(-20 70 40)'/%3E%3Cellipse cx='80' cy='68' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(55 80 68)'/%3E%3Cellipse cx='54' cy='84' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(0 54 84)'/%3E%3Cellipse cx='38' cy='70' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(-55 38 70)'/%3E%3Cellipse cx='60' cy='60' rx='4' ry='1.8' fill='%23fffdf6' transform='rotate(80 60 60)'/%3E%3Cg transform='rotate(-35 60 58)'%3E%3Cellipse cx='60' cy='58' rx='13' ry='7' fill='%2393a859'/%3E%3Cpath d='M49 58h22' stroke='%2366793a' stroke-width='1.5'/%3E%3C/g%3E%3Cpath d='M40 56q8-6 12 2M66 76q8 2 12-6M62 38q6 6 14 4' fill='none' stroke='%23d2571b' stroke-width='2.2' stroke-linecap='round'/%3E%3Ccircle cx='48' cy='36' r='3' fill='%235f8c3e'/%3E%3Ccircle cx='76' cy='54' r='3' fill='%235f8c3e'/%3E%3Ccircle cx='46' cy='78' r='3' fill='%235f8c3e'/%3E%3Ccircle cx='70' cy='88' r='3' fill='%235f8c3e'/%3E%3C/svg%3E"); }
.dish[data-dish='soup'] { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cellipse cx='62' cy='65' rx='53' ry='52' fill='%23123' opacity='.12'/%3E%3Ccircle cx='60' cy='60' r='54' fill='%23fff'/%3E%3Ccircle cx='60' cy='60' r='52' fill='none' stroke='%2322488f' stroke-width='5'/%3E%3Ccircle cx='60' cy='60' r='41' fill='%23cf3f2c'/%3E%3Cpath d='M60 60c6-2 9 6 3 9c-9 4-17-5-13-13c5-11 24-11 28 1c5 16-13 29-28 24' fill='none' stroke='%23fbe3cf' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M0 0C6-8 15-6 17 0C11 7 4 6 0 0Z' fill='%232f6b2d' transform='translate(62 42) rotate(-35)'/%3E%3Cpath d='M0 0C6-8 15-6 17 0C11 7 4 6 0 0Z' fill='%2343883a' transform='translate(62 42) rotate(25)'/%3E%3Ccircle cx='40' cy='48' r='1.8' fill='%237c1d12'/%3E%3Ccircle cx='44' cy='78' r='1.8' fill='%237c1d12'/%3E%3Ccircle cx='82' cy='72' r='1.8' fill='%237c1d12'/%3E%3Ccircle cx='74' cy='36' r='1.8' fill='%237c1d12'/%3E%3C/svg%3E"); }
.recipes li:has([data-dish='dal']) { --tint: light-dark(#fbefcf, #3a3019); }
.recipes li:has([data-dish='khichdi']) { --tint: light-dark(#eef2d5, #2c331d); }
.recipes li:has([data-dish='kheer']) { --tint: light-dark(#f4e8ef, #372a33); }
.recipes li:has([data-dish='soup']) { --tint: light-dark(#fbe3dc, #3d2723); }

/* .kitchen puts the open .recipe beside .week, the plan and the shopping list */
.kitchen { display: grid; gap: 1rem; margin-top: 1rem; align-items: start; }
.card { background: var(--card); border-radius: 1.1rem; padding: 1.25rem; box-shadow: 0 1px 2px #0b25351f; }
/* The .recipe card has the two rules of an index card under its title */
.recipe h2 { font-size: 1.7rem; padding-bottom: 0.6rem; border-bottom: 3px double light-dark(#c8463a, #e58c82); }
/* .stepper: the label, a minus button, the number box and a plus button */
.stepper { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 1rem 0 0.75rem; }
.stepper label { margin-right: auto; color: var(--muted); }
.stepper button { width: 2.75rem; padding: 0; border-radius: 50%; border: 0; background: var(--soft); color: var(--accent); font-size: 1.5rem; line-height: 1; box-shadow: 0 3px 0 light-dark(#bccbe8, #14203a); }
.stepper button:hover { background: var(--accent); color: var(--accent-ink); }
.stepper button:active { transform: translateY(3px); box-shadow: 0 0 0 transparent; }
input[type='number'] { width: 4.5rem; text-align: center; font-size: 1.35rem; font-weight: 700; appearance: textfield; font-variant-numeric: tabular-nums; }
input[type='number']::-webkit-inner-spin-button { appearance: none; }
ul[aria-label='Ingredients'] { list-style: none; margin: 0 0 1rem; padding: 0; columns: 8rem 2; column-gap: 1.5rem; }
ul[aria-label='Ingredients'] li { break-inside: avoid; padding: 0.4rem 0; border-bottom: 1px solid var(--line); font-variant-numeric: tabular-nums; }
.add { width: 100%; background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 600; }

/* .shelf: the planned recipes stand on a board */
.shelf { list-style: none; margin: 0.75rem 0 1.25rem; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr)); row-gap: 1rem; }
.shelf li { display: grid; grid-template-rows: auto 1fr auto; justify-items: center; gap: 0.2rem; padding: 0 0.35rem 0.5rem; border-bottom: 0.6rem solid var(--wood); text-align: center; font-size: 0.875rem; line-height: 1.3; }
.shelf .dish { width: 3.75rem; }
.shelf button { min-height: 1.75rem; padding: 0 0.6rem; border-color: transparent; background: transparent; color: var(--muted); font-size: 0.8125rem; }
.shelf button:hover { background: var(--soft); border-color: transparent; color: var(--ink); }
/* .shop: the shopping list, each line a .tick label around its checkbox */
.shop { list-style: none; margin: 0.25rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr)); column-gap: 1.25rem; }
.shop li { border-bottom: 1px solid var(--line); }
.tick { display: flex; align-items: center; gap: 0.6rem; min-height: 2.25rem; cursor: pointer; transition: color 0.18s ease; }
.tick input { flex: none; min-height: 0; width: 1.25rem; height: 1.25rem; margin: 0; accent-color: var(--accent); }
.done { color: var(--muted); text-decoration: line-through; }

@media (min-width: 56rem) {
  .kitchen { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
== lock src/main.js
import { mount } from 'svelte';
import App from './App.svelte';
import './app.css';

mount(App, { target: document.getElementById('app') });
@end

@milestone Scale a recipe
Show one button per recipe, named after it. Choosing one shows its name as a heading, a number input labelled **Servings** (starting at the recipe's own number) and a list named **Ingredients**.

Each line reads `300 g Toor dal`, `3 onions`, or `salt, to taste`, with the amounts scaled to the servings. Show at most two decimals (`0.67 l`, never `0.6666666666666666 l`). While the servings box is empty or below 1, show the recipe as written.
== tests
{
const open = (name) => user.click(screen.getByRole('button', { name }));
const lines = () => within(screen.getByRole('list', { name: 'Ingredients' })).getAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim());
const serve = async (n) => {
  const box = screen.getByRole('spinbutton', { name: 'Servings' });
  await user.clear(box);
  if (n !== '') await user.type(box, String(n));
};

test('a recipe opens as written', async () => {
  await open('Dal tadka');
  expect(screen.getByRole('heading', { name: 'Dal tadka' })).toBeVisible();
  expect(screen.getByRole('spinbutton', { name: 'Servings' })).toHaveValue(4);
  expect(lines()).toEqual(['200 g Toor dal', '2 onions', '2 Tomatoes', '2 tbsp ghee', 'salt, to taste']);
});
test('amounts follow the number of people', async () => {
  await open('Dal tadka');
  await serve(6);
  expect(lines()).toEqual(['300 g Toor dal', '3 onions', '3 Tomatoes', '3 tbsp ghee', 'salt, to taste']);
});
test('long decimals are rounded for reading', async () => {
  await open('Rice kheer');
  await serve(4);
  expect(lines()[0]).toBe('0.67 l milk');
  expect(lines()[3]).toBe('2.67 cardamom');
});
test('changing the number twice still starts from the recipe', async () => {
  await open('Rice kheer');
  await serve(1);
  await serve(6);
  expect(lines()[0]).toBe('1 l milk');
});
test('each recipe starts at its own servings', async () => {
  await open('Dal tadka');
  await serve(8);
  await open('Khichdi');
  expect(screen.getByRole('spinbutton', { name: 'Servings' })).toHaveValue(2);
});
test('an empty or silly number shows the recipe as written', async () => {
  await open('Dal tadka');
  await serve('');
  expect(lines()[0]).toBe('200 g Toor dal');
  await serve(0);
  expect(lines()[0]).toBe('200 g Toor dal');
});
}
== hint
Keep the chosen recipe and the typed servings as `$state`. The scaled lines are `$derived` from them: never write scaled numbers back into the recipe.
== hint
`bind:value` on a number input gives a number, or `null` when it's empty. Fall back to `recipe.serves` unless the value is at least 1.
== hint
`Math.round(x * 100) / 100` keeps two decimals and drops trailing zeros. Scale with `amount * servings / recipe.serves`.
== solve src/amounts.js
export const round = (n) => Math.round(n * 100) / 100;

export function line({ name, amount, unit }, factor = 1) {
  const clean = name.trim();
  if (amount === null) return `${clean}, to taste`;
  return [round(amount * factor), unit, clean].filter(Boolean).join(' ');
}
== solve src/App.svelte
<script>
  import { recipes } from './recipes.js';
  import { line } from './amounts.js';

  let open = $state(null);
  let servings = $state(null);
  let factor = $derived(open && servings >= 1 ? servings / open.serves : 1);

  function choose(recipe) {
    open = recipe;
    servings = recipe.serves;
  }
</script>

<main>
  <h1>Farhan's recipes</h1>

  <ul class="recipes" aria-label="Recipes">
    {#each recipes as recipe (recipe.id)}
      <li>
        <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
        <button aria-pressed={open?.id === recipe.id} onclick={() => choose(recipe)}>{recipe.name}</button>
        <span class="serves">serves {recipe.serves}</span>
      </li>
    {/each}
  </ul>

  {#if open}
    <section class="card recipe">
      <h2>{open.name}</h2>
      <div class="stepper">
        <label for="servings">Servings</label>
        <button type="button" aria-label="Fewer servings" onclick={() => (servings = Math.max(1, (servings ?? open.serves) - 1))}>−</button>
        <input id="servings" type="number" min="1" inputmode="numeric" bind:value={servings}>
        <button type="button" aria-label="More servings" onclick={() => (servings = (servings ?? open.serves) + 1)}>+</button>
      </div>
      <ul aria-label="Ingredients">
        {#each open.ingredients as item}
          <li>{line(item, factor)}</li>
        {/each}
      </ul>
    </section>
  {/if}
</main>
== wrong src/amounts.js | showing every digit the division produces
export function line({ name, amount, unit }, factor = 1) {
  const clean = name.trim();
  if (amount === null) return `${clean}, to taste`;
  return [amount * factor, unit, clean].filter(Boolean).join(' ');
}
== wrong src/amounts.js | treating "to taste" as zero
export const round = (n) => Math.round(n * 100) / 100;
export function line({ name, amount, unit }, factor = 1) {
  return [round((amount ?? 0) * factor), unit, name.trim()].filter(Boolean).join(' ');
}
== why
Round only on the way to the screen. If the scaled number were saved and scaled again, small errors would pile up, and going from 6 people to 1 and back would not return the recipe. Keeping the original and **deriving** what's shown avoids that. It also means you never have to undo anything.
@end

@milestone One shopping list
Below the open recipe add a button **Add to shopping list**. It plans the recipe for the servings shown. Adding a planned recipe again replaces its servings, it doesn't add it twice. Show a list named **Planned**, each item with a button **Remove** followed by the recipe name.

Show a list named **Shopping list** that merges the planned recipes. Each line reads `name: amount unit`:
- Names are trimmed and lower case, and words in `src/names.js` become singular: `onion: 3`.
- `g` and `kg` add up, and so do `ml` and `l`. From 1000 up, show `kg` or `l`: `milk: 1.5 l`.
- Units that can't be added (`g` and `tbsp`) stay on separate lines.
- "To taste" things appear once, as `salt: to taste`.

Put the plan in `src/book.svelte.js`, which exports `createBook()`. It returns an object with `planned` (recipe id to servings), `plan(id, servings)` and `remove(id)`.
== tests
{
const add = async (name, servings) => {
  await user.click(screen.getByRole('button', { name }));
  if (servings) {
    const box = screen.getByRole('spinbutton', { name: 'Servings' });
    await user.clear(box);
    await user.type(box, String(servings));
  }
  await user.click(screen.getByRole('button', { name: 'Add to shopping list' }));
};
const shopping = () => {
  const list = screen.queryByRole('list', { name: 'Shopping list' });
  return list ? within(list).getAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()) : [];
};

test('one recipe, at the servings chosen', async () => {
  await add('Dal tadka', 6);
  expect(shopping()).toContain('toor dal: 300 g');
  expect(shopping()).toContain('onion: 3');
  expect(shopping()).toContain('salt: to taste');
});
test('the same thing from two recipes is added up', async () => {
  await add('Dal tadka');
  await add('Khichdi');
  expect(shopping()).toContain('toor dal: 300 g');
  expect(shopping()).toContain('onion: 3');
  expect(shopping()).toContain('ghee: 3 tbsp');
  expect(shopping().filter((l) => l.startsWith('salt'))).toEqual(['salt: to taste']);
});
test('millilitres and litres add up, shown in litres from 1000', async () => {
  await add('Tomato soup');
  expect(shopping()).toContain('milk: 100 ml');
  await add('Rice kheer');
  expect(shopping()).toContain('milk: 1.1 l');
});
test('adding a recipe again changes it instead of doubling it', async () => {
  await add('Dal tadka');
  await add('Dal tadka', 8);
  expect(shopping()).toContain('toor dal: 400 g');
  expect(within(screen.getByRole('list', { name: 'Planned' })).getAllByRole('listitem')).toHaveLength(1);
});
test('removing a recipe takes its share off the list', async () => {
  await add('Dal tadka');
  await add('Khichdi');
  await user.click(screen.getByRole('button', { name: 'Remove Dal tadka' }));
  expect(shopping()).toContain('onion: 1');
  expect(shopping()).toContain('toor dal: 100 g');
  expect(shopping().some((l) => l.startsWith('tomato'))).toBe(false);
});
test('the plan lives in createBook', () => {
  const { createBook } = load('src/book.svelte.js');
  const book = createBook();
  book.plan('soup', 4);
  book.plan('soup', 2);
  expect(book.planned.soup).toBe(2);
  book.remove('soup');
  expect('soup' in book.planned).toBe(false);
});
}
== hint
Turn every amount into one base unit first: kg becomes 1000 g, l becomes 1000 ml. Then group by name **and** unit in a `Map`.
== hint
A list that depends on the plan is `$derived`. In `createBook`, expose it with a getter, `get items() { return items; }`, so readers keep seeing fresh values.
== hint
`planned[id] = servings` replaces an earlier entry by itself. Normalise a name with `name.trim().toLowerCase()`, then `singular[that] ?? that`.
== solve src/merge.js
import { singular } from './names.js';
import { round } from './amounts.js';

const BASE = { kg: ['g', 1000], l: ['ml', 1000] };
const BIG = { g: 'kg', ml: 'l' };

export function merge(plan) {
  const totals = new Map();
  for (const { recipe, servings } of plan) {
    for (const item of recipe.ingredients) {
      const lower = item.name.trim().toLowerCase();
      const name = singular[lower] ?? lower;
      const [unit, times] = BASE[item.unit] ?? [item.unit, 1];
      const key = item.amount === null ? `${name}|taste` : `${name}|${unit}`;
      const entry = totals.get(key) ?? { name, unit, amount: item.amount === null ? null : 0 };
      if (item.amount !== null) entry.amount += (item.amount * times * servings) / recipe.serves;
      totals.set(key, entry);
    }
  }
  return [...totals.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function shoppingLine({ name, amount, unit }) {
  if (amount === null) return `${name}: to taste`;
  if (BIG[unit] && amount >= 1000) return `${name}: ${round(amount / 1000)} ${BIG[unit]}`;
  return `${name}: ${round(amount)}${unit ? ` ${unit}` : ''}`;
}
== solve src/book.svelte.js
import { recipes } from './recipes.js';
import { merge, shoppingLine } from './merge.js';

export function createBook() {
  let planned = $state({});
  let lines = $derived(
    merge(recipes.filter((r) => r.id in planned).map((recipe) => ({ recipe, servings: planned[recipe.id] }))).map(shoppingLine),
  );

  return {
    get planned() {
      return planned;
    },
    get lines() {
      return lines;
    },
    plan(id, servings) {
      planned[id] = servings;
    },
    remove(id) {
      delete planned[id];
    },
  };
}
== solve src/App.svelte
<script>
  import { recipes } from './recipes.js';
  import { line } from './amounts.js';
  import { createBook } from './book.svelte.js';

  const book = createBook();
  let open = $state(null);
  let servings = $state(null);
  let people = $derived(open && servings >= 1 ? servings : open?.serves);
  let chosen = $derived(recipes.filter((r) => r.id in book.planned));

  function choose(recipe) {
    open = recipe;
    servings = book.planned[recipe.id] ?? recipe.serves;
  }
</script>

<main>
  <h1>Farhan's recipes</h1>

  <ul class="recipes" aria-label="Recipes">
    {#each recipes as recipe (recipe.id)}
      <li>
        <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
        <button aria-pressed={open?.id === recipe.id} onclick={() => choose(recipe)}>{recipe.name}</button>
        <span class="serves">serves {recipe.serves}</span>
      </li>
    {/each}
  </ul>

  <div class="kitchen">
    {#if open}
      <section class="card recipe">
        <h2>{open.name}</h2>
        <div class="stepper">
          <label for="servings">Servings</label>
          <button type="button" aria-label="Fewer servings" onclick={() => (servings = Math.max(1, (servings ?? open.serves) - 1))}>−</button>
          <input id="servings" type="number" min="1" inputmode="numeric" bind:value={servings}>
          <button type="button" aria-label="More servings" onclick={() => (servings = (servings ?? open.serves) + 1)}>+</button>
        </div>
        <ul aria-label="Ingredients">
          {#each open.ingredients as item}
            <li>{line(item, people / open.serves)}</li>
          {/each}
        </ul>
        <button class="add" onclick={() => book.plan(open.id, people)}>Add to shopping list</button>
      </section>
    {/if}

    {#if chosen.length}
      <section class="card week">
        <h2>This week</h2>
        <ul class="shelf" aria-label="Planned">
          {#each chosen as recipe (recipe.id)}
            <li>
              <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
              <span>{recipe.name}, serves {book.planned[recipe.id]}</span>
              <button aria-label={`Remove ${recipe.name}`} onclick={() => book.remove(recipe.id)}>Remove</button>
            </li>
          {/each}
        </ul>
        <h2>Buy</h2>
        <ul class="shop" aria-label="Shopping list">
          {#each book.lines as entry (entry)}
            <li>{entry}</li>
          {/each}
        </ul>
      </section>
    {/if}
  </div>
</main>
== wrong src/merge.js | adding numbers without converting the units first
import { singular } from './names.js';
import { round } from './amounts.js';
export function merge(plan) {
  const totals = new Map();
  for (const { recipe, servings } of plan) for (const item of recipe.ingredients) {
    const lower = item.name.trim().toLowerCase();
    const name = singular[lower] ?? lower;
    const entry = totals.get(name) ?? { name, unit: item.unit, amount: item.amount === null ? null : 0 };
    if (item.amount !== null) entry.amount += (item.amount * servings) / recipe.serves;
    totals.set(name, entry);
  }
  return [...totals.values()];
}
export function shoppingLine({ name, amount, unit }) {
  if (amount === null) return `${name}: to taste`;
  return `${name}: ${round(amount)}${unit ? ` ${unit}` : ''}`;
}
== wrong src/book.svelte.js | adding to what was already planned
import { recipes } from './recipes.js';
import { merge, shoppingLine } from './merge.js';
export function createBook() {
  let planned = $state({});
  let lines = $derived(merge(recipes.filter((r) => r.id in planned).map((recipe) => ({ recipe, servings: planned[recipe.id] }))).map(shoppingLine));
  return {
    get planned() { return planned; },
    get lines() { return lines; },
    plan(id, servings) { planned[id] = (planned[id] ?? 0) + servings; },
    remove(id) { delete planned[id]; },
  };
}
== why
How clever should the matching be? Cutting off a final "s" would turn "hummus" into "hummu", and matching similar spellings would one day merge two different things, which means Farhan comes home without one of them. A short list of known plurals misses some, but every miss is visible on the list and fixed with one line. When a wrong merge costs more than a missed one, be strict.
@end

@milestone Find the right recipe
Add a search box labelled **Search recipes** that keeps recipes whose name **or any ingredient** contains the text, ignoring capitals. Add one toggle button per tag (`aria-pressed`); with several pressed, a recipe needs all of them. Search and tags work together.

The recipe buttons are items of a list named **Recipes**. When nothing matches, show `No recipes match`. Whatever recipe is open stays open.
== tests
{
const names = () => {
  const list = screen.queryByRole('list', { name: 'Recipes' });
  return list ? within(list).queryAllByRole('button').map((b) => b.textContent.trim()) : [];
};
const search = () => screen.getByLabelText('Search recipes');
const tag = (name) => screen.getByRole('button', { name });

test('search looks in recipe names', async () => {
  await user.type(search(), 'KHE');
  expect(names()).toEqual(['Rice kheer']);
});
test('search looks in ingredients too', async () => {
  await user.type(search(), 'rice');
  expect(names()).toEqual(['Khichdi', 'Rice kheer']);
  await user.clear(search());
  await user.type(search(), 'sugar');
  expect(names()).toEqual(['Rice kheer']);
});
test('pressed tags must all match', async () => {
  await user.click(tag('lunch'));
  expect(tag('lunch')).toHaveAttribute('aria-pressed', 'true');
  expect(names()).toEqual(['Khichdi', 'Tomato soup']);
  await user.click(tag('dinner'));
  expect(names()).toEqual(['Tomato soup']);
  await user.click(tag('lunch'));
  expect(names()).toEqual(['Dal tadka', 'Tomato soup']);
});
test('search and tags work together, and say when nothing is left', async () => {
  await user.click(tag('vegetarian'));
  await user.type(search(), 'tomato');
  expect(names()).toEqual(['Dal tadka']);
  await user.click(tag('dessert'));
  expect(names()).toEqual([]);
  expect(screen.getByText('No recipes match')).toBeVisible();
});
test('the open recipe stays open while searching', async () => {
  await user.click(screen.getByRole('button', { name: 'Dal tadka' }));
  await user.type(search(), 'kheer');
  expect(screen.getByRole('heading', { name: 'Dal tadka' })).toBeVisible();
});
}
== hint
The visible recipes are `$derived` from the search text and the pressed tags. Don't store them.
== hint
`recipe.ingredients.some((i) => i.name.toLowerCase().includes(q))` searches the ingredients. `picked.every((t) => recipe.tags.includes(t))` handles the tags.
== hint
Collect the tags once with `[...new Set(recipes.flatMap((r) => r.tags))]`.
== solve src/App.svelte
<script>
  import { recipes } from './recipes.js';
  import { line } from './amounts.js';
  import { createBook } from './book.svelte.js';

  const book = createBook();
  const tags = [...new Set(recipes.flatMap((r) => r.tags))];

  let open = $state(null);
  let servings = $state(null);
  let query = $state('');
  let picked = $state([]);
  let people = $derived(open && servings >= 1 ? servings : open?.serves);
  let chosen = $derived(recipes.filter((r) => r.id in book.planned));
  let visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        picked.every((t) => r.tags.includes(t)) &&
        (r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.name.toLowerCase().includes(q))),
    );
  });

  function choose(recipe) {
    open = recipe;
    servings = book.planned[recipe.id] ?? recipe.serves;
  }

  function flip(tag) {
    picked = picked.includes(tag) ? picked.filter((t) => t !== tag) : [...picked, tag];
  }
</script>

<main>
  <header class="top">
    <h1>Farhan's recipes</h1>
    <label class="search">Search recipes <input type="search" bind:value={query}></label>
  </header>
  <div class="tags" role="group" aria-label="Tags">
    {#each tags as tag}
      <button aria-pressed={picked.includes(tag)} onclick={() => flip(tag)}>{tag}</button>
    {/each}
  </div>

  <ul class="recipes" aria-label="Recipes">
    {#each visible as recipe (recipe.id)}
      <li>
        <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
        <button aria-pressed={open?.id === recipe.id} onclick={() => choose(recipe)}>{recipe.name}</button>
        <span class="serves">serves {recipe.serves}</span>
      </li>
    {/each}
  </ul>
  {#if !visible.length}<p class="none">No recipes match</p>{/if}

  <div class="kitchen">
    {#if open}
      <section class="card recipe">
        <h2>{open.name}</h2>
        <div class="stepper">
          <label for="servings">Servings</label>
          <button type="button" aria-label="Fewer servings" onclick={() => (servings = Math.max(1, (servings ?? open.serves) - 1))}>−</button>
          <input id="servings" type="number" min="1" inputmode="numeric" bind:value={servings}>
          <button type="button" aria-label="More servings" onclick={() => (servings = (servings ?? open.serves) + 1)}>+</button>
        </div>
        <ul aria-label="Ingredients">
          {#each open.ingredients as item}
            <li>{line(item, people / open.serves)}</li>
          {/each}
        </ul>
        <button class="add" onclick={() => book.plan(open.id, people)}>Add to shopping list</button>
      </section>
    {/if}

    {#if chosen.length}
      <section class="card week">
        <h2>This week</h2>
        <ul class="shelf" aria-label="Planned">
          {#each chosen as recipe (recipe.id)}
            <li>
              <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
              <span>{recipe.name}, serves {book.planned[recipe.id]}</span>
              <button aria-label={`Remove ${recipe.name}`} onclick={() => book.remove(recipe.id)}>Remove</button>
            </li>
          {/each}
        </ul>
        <h2>Buy</h2>
        <ul class="shop" aria-label="Shopping list">
          {#each book.lines as entry (entry)}
            <li>{entry}</li>
          {/each}
        </ul>
      </section>
    {/if}
  </div>
</main>
== wrong src/App.svelte | letting any one of the pressed tags match
<script>
  import { recipes } from './recipes.js';
  import { line } from './amounts.js';
  import { createBook } from './book.svelte.js';
  const book = createBook();
  const tags = [...new Set(recipes.flatMap((r) => r.tags))];
  let open = $state(null);
  let query = $state('');
  let picked = $state([]);
  let visible = $derived(recipes.filter((r) => (!picked.length || picked.some((t) => r.tags.includes(t))) && (r.name + ' ' + r.ingredients.map((i) => i.name).join(' ')).toLowerCase().includes(query.toLowerCase())));
  function flip(tag) { picked = picked.includes(tag) ? picked.filter((t) => t !== tag) : [...picked, tag]; }
</script>
<label>Search recipes <input type="search" bind:value={query}></label>
{#each tags as tag}<button aria-pressed={picked.includes(tag)} onclick={() => flip(tag)}>{tag}</button>{/each}
<ul aria-label="Recipes">
  {#each visible as recipe (recipe.id)}<li><button onclick={() => (open = recipe)}>{recipe.name}</button></li>{/each}
</ul>
{#if !visible.length}<p>No recipes match</p>{/if}
{#if open}<h2>{open.name}</h2>{/if}
== why
"All of them" narrows as you press more, which suits "vegetarian **and** lunch". Shops often use "any of them" for colours, where one item can't be two. Pick the rule people mean, and notice that either one is a single word in the code, `every` or `some`.
@end

@milestone It remembers, and you can tick things off
Each shopping line gets a checkbox labelled with the line itself, such as `onion: 3`. The plan and the ticks are saved in `localStorage`, and every `createBook()` reads them. Add two methods to the book: `isTicked(line)` and `toggle(line)`.

A tick belongs to the whole line. If the amount changes, the line is new and unticked: two onions in the bag aren't enough when the plan now needs three. Damaged storage gives an empty book. It must also fit a 390px phone without sideways scrolling.
== tests
{
const add = async (name) => {
  await user.click(screen.getByRole('button', { name }));
  await user.click(screen.getByRole('button', { name: 'Add to shopping list' }));
};
const box = (name) => screen.getByRole('checkbox', { name });

test('a line can be ticked off', async () => {
  await add('Dal tadka');
  await user.click(box('onion: 2'));
  expect(box('onion: 2')).toBeChecked();
  expect(box('tomato: 2')).not.toBeChecked();
});
test('a new book reads the saved plan and ticks', async () => {
  await add('Dal tadka');
  await user.click(box('onion: 2'));
  await wait(50);
  const book = load('src/book.svelte.js').createBook();
  expect(book.planned.dal).toBe(4);
  expect(book.isTicked('onion: 2')).toBe(true);
  expect(book.isTicked('tomato: 2')).toBe(false);
});
test('removing is saved too', async () => {
  await add('Dal tadka');
  await user.click(screen.getByRole('button', { name: 'Remove Dal tadka' }));
  await wait(50);
  expect('dal' in load('src/book.svelte.js').createBook().planned).toBe(false);
});
test('a bigger amount needs ticking again', async () => {
  await add('Dal tadka');
  await user.click(box('onion: 2'));
  await add('Khichdi');
  expect(box('onion: 3')).not.toBeChecked();
  expect(box('salt: to taste')).not.toBeChecked();
});
test('damaged storage gives an empty book', async () => {
  await add('Dal tadka');
  await wait(50);
  await waitFor(() => expect(localStorage.length).toBeGreaterThan(0));
  for (let i = 0; i < localStorage.length; i++) localStorage.setItem(localStorage.key(i), '[oops');
  expect(Object.keys(load('src/book.svelte.js').createBook().planned)).toEqual([]);
  for (let i = 0; i < localStorage.length; i++) localStorage.setItem(localStorage.key(i), 'null');
  expect(Object.keys(load('src/book.svelte.js').createBook().planned)).toEqual([]);
});
test('it fits a small phone', async () => {
  await add('Dal tadka');
  await add('Rice kheer');
  await viewport(390);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  expect(rect(screen.getByLabelText('Search recipes')).width).toBeGreaterThan(150);
});
}
== hint
Save inside `plan`, `remove` and `toggle`, the only places the data changes. An `$effect` would need a component or `$effect.root` around it.
== hint
Store ticked lines as an array of strings. Because the amount is part of the string, a changed amount no longer matches.
== hint
Read with `try` and `JSON.parse`, then check what you got: `null` parses fine and has no properties. `saved?.planned ?? {}` covers it.
== solve src/book.svelte.js
import { recipes } from './recipes.js';
import { merge, shoppingLine } from './merge.js';

const KEY = 'recipe-book';

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return { planned: { ...saved?.planned }, ticked: Array.isArray(saved?.ticked) ? saved.ticked : [] };
  } catch {
    return { planned: {}, ticked: [] };
  }
}

export function createBook() {
  const start = read();
  let planned = $state(start.planned);
  let ticked = $state(start.ticked);
  let lines = $derived(
    merge(recipes.filter((r) => r.id in planned).map((recipe) => ({ recipe, servings: planned[recipe.id] }))).map(shoppingLine),
  );

  const save = () => localStorage.setItem(KEY, JSON.stringify({ planned, ticked }));

  return {
    get planned() {
      return planned;
    },
    get lines() {
      return lines;
    },
    isTicked: (line) => ticked.includes(line),
    toggle(line) {
      ticked = ticked.includes(line) ? ticked.filter((t) => t !== line) : [...ticked, line];
      save();
    },
    plan(id, servings) {
      planned[id] = servings;
      ticked = ticked.filter((t) => lines.includes(t));
      save();
    },
    remove(id) {
      delete planned[id];
      ticked = ticked.filter((t) => lines.includes(t));
      save();
    },
  };
}
== solve src/App.svelte
<script>
  import { recipes } from './recipes.js';
  import { line } from './amounts.js';
  import { createBook } from './book.svelte.js';

  const book = createBook();
  const tags = [...new Set(recipes.flatMap((r) => r.tags))];

  let open = $state(null);
  let servings = $state(null);
  let query = $state('');
  let picked = $state([]);
  let people = $derived(open && servings >= 1 ? servings : open?.serves);
  let chosen = $derived(recipes.filter((r) => r.id in book.planned));
  let visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        picked.every((t) => r.tags.includes(t)) &&
        (r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.name.toLowerCase().includes(q))),
    );
  });

  function choose(recipe) {
    open = recipe;
    servings = book.planned[recipe.id] ?? recipe.serves;
  }

  function flip(tag) {
    picked = picked.includes(tag) ? picked.filter((t) => t !== tag) : [...picked, tag];
  }
</script>

<main>
  <header class="top">
    <h1>Farhan's recipes</h1>
    <label class="search">Search recipes <input type="search" bind:value={query}></label>
  </header>
  <div class="tags" role="group" aria-label="Tags">
    {#each tags as tag}
      <button aria-pressed={picked.includes(tag)} onclick={() => flip(tag)}>{tag}</button>
    {/each}
  </div>

  <ul class="recipes" aria-label="Recipes">
    {#each visible as recipe (recipe.id)}
      <li>
        <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
        <button aria-pressed={open?.id === recipe.id} onclick={() => choose(recipe)}>{recipe.name}</button>
        <span class="serves">serves {recipe.serves}</span>
      </li>
    {/each}
  </ul>
  {#if !visible.length}<p class="none">No recipes match</p>{/if}

  <div class="kitchen">
    {#if open}
      <section class="card recipe">
        <h2>{open.name}</h2>
        <div class="stepper">
          <label for="servings">Servings</label>
          <button type="button" aria-label="Fewer servings" onclick={() => (servings = Math.max(1, (servings ?? open.serves) - 1))}>−</button>
          <input id="servings" type="number" min="1" inputmode="numeric" bind:value={servings}>
          <button type="button" aria-label="More servings" onclick={() => (servings = (servings ?? open.serves) + 1)}>+</button>
        </div>
        <ul aria-label="Ingredients">
          {#each open.ingredients as item}
            <li>{line(item, people / open.serves)}</li>
          {/each}
        </ul>
        <button class="add" onclick={() => book.plan(open.id, people)}>Add to shopping list</button>
      </section>
    {/if}

    {#if chosen.length}
      <section class="card week">
        <h2>This week</h2>
        <ul class="shelf" aria-label="Planned">
          {#each chosen as recipe (recipe.id)}
            <li>
              <span class="dish" data-dish={recipe.id} aria-hidden="true"></span>
              <span>{recipe.name}, serves {book.planned[recipe.id]}</span>
              <button aria-label={`Remove ${recipe.name}`} onclick={() => book.remove(recipe.id)}>Remove</button>
            </li>
          {/each}
        </ul>
        <h2>Buy</h2>
        <ul class="shop" aria-label="Shopping list">
          {#each book.lines as entry (entry)}
            <li>
              <label class="tick" class:done={book.isTicked(entry)}>
                <input type="checkbox" checked={book.isTicked(entry)} onchange={() => book.toggle(entry)}>
                {entry}
              </label>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  </div>
</main>
== wrong src/book.svelte.js | ticking by name, so a bigger amount stays ticked
import { recipes } from './recipes.js';
import { merge, shoppingLine } from './merge.js';
export function createBook() {
  let start = null;
  try { start = JSON.parse(localStorage.getItem('b')); } catch {}
  let planned = $state({ ...start?.planned });
  let ticked = $state(start?.ticked ?? []);
  let lines = $derived(merge(recipes.filter((r) => r.id in planned).map((recipe) => ({ recipe, servings: planned[recipe.id] }))).map(shoppingLine));
  const save = () => localStorage.setItem('b', JSON.stringify({ planned, ticked }));
  const name = (line) => line.split(':')[0];
  return {
    get planned() { return planned; },
    get lines() { return lines; },
    isTicked: (line) => ticked.includes(name(line)),
    toggle(line) { const n = name(line); ticked = ticked.includes(n) ? ticked.filter((t) => t !== n) : [...ticked, n]; save(); },
    plan(id, servings) { planned[id] = servings; save(); },
    remove(id) { delete planned[id]; save(); },
  };
}
== why
Where a tick is remembered decides what it means. Kept under the name, it says "I have onions". Kept under the whole line, it says "I have **this many** onions", which is the question in the market. The price is that lowering an amount also unticks, a small nuisance next to coming home short.
@end
