---
title: Tailwind
goal: Style with Tailwind's utility classes, set up your own theme and judge when utilities fit.
min: 15
needs: web/tokens, web/responsive
---
This card has no stylesheet of its own. Every style is a class in the HTML. Before reading on, guess what `p-4` and `text-slate-600` do, then change them and see.

@demo html A card made of classes
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<article class="m-4 max-w-xs rounded-lg border border-slate-300 p-4">
  <h2 class="text-lg font-semibold">Seed library</h2>
  <p class="text-slate-600">Borrow in spring, return in autumn.</p>
</article>
== file style.css
@import "tailwindcss";
== tests
test('p-4 gives 16px of padding', async () => {
  await waitFor(() => expect(css('article', 'paddingTop')).toBe('16px'));
});
== why
A **utility class** does one small job. `p-4` is padding of 4 steps (one step is 0.25rem), and `text-slate-600` is a mid grey from Tailwind's palette. Tailwind reads your files, finds the class names and writes CSS for only those.
@end

In Tailwind 4 one line, `@import "tailwindcss";`, brings it in. Most names follow a pattern: `p-` padding, `m-` margin, `gap-`, `text-`, `bg-`, `rounded-`, `flex`, `grid`.

The numbers come from a scale, which is the space scale idea from your own tokens: `gap-2`, `gap-4` and `gap-6` are 8, 16 and 24px. Colours come with shades from 50, very light, to 950, very dark. Tailwind also resets the browser's default styles, so a heading looks like body text until you give it a size.

A **variant** is a prefix that says when a class applies. `md:grid-cols-3` applies from the `md` breakpoint (48rem) up, so it's phone first, like your media queries. `focus-visible:`, `dark:` and `motion-reduce:` work the same way.

@web html Make the plans respond
Stack the three plans on a phone and put them side by side from `md` up, with a gap. Give the buttons a focus ring people can see. Change only class names.
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <h1 class="text-2xl font-bold">Allotment plans</h1>
  <ul>
    <li class="rounded-lg border p-4">Half plot <button class="rounded-md border px-3 py-2 outline-none">Choose half</button></li>
    <li class="rounded-lg border p-4">Full plot <button class="rounded-md border px-3 py-2 outline-none">Choose full</button></li>
    <li class="rounded-lg border p-4">Raised bed <button class="rounded-md border px-3 py-2 outline-none">Choose bed</button></li>
  </ul>
</main>
== file style.css
@import "tailwindcss";
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <h1 class="text-2xl font-bold">Allotment plans</h1>
  <ul class="mt-4 grid gap-4 md:grid-cols-3">
    <li class="rounded-lg border p-4">Half plot <button class="rounded-md border px-3 py-2 focus-visible:outline-3 focus-visible:outline-blue-700">Choose half</button></li>
    <li class="rounded-lg border p-4">Full plot <button class="rounded-md border px-3 py-2 focus-visible:outline-3 focus-visible:outline-blue-700">Choose full</button></li>
    <li class="rounded-lg border p-4">Raised bed <button class="rounded-md border px-3 py-2 focus-visible:outline-3 focus-visible:outline-blue-700">Choose bed</button></li>
  </ul>
</main>
== wrong index.html | three columns everywhere, with the breakpoint prefix left off
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <h1 class="text-2xl font-bold">Allotment plans</h1>
  <ul class="mt-4 grid gap-4 grid-cols-3">
    <li class="rounded-lg border p-4">Half plot <button class="rounded-md border px-3 py-2 focus-visible:outline-3">Choose half</button></li>
    <li class="rounded-lg border p-4">Full plot <button class="rounded-md border px-3 py-2 focus-visible:outline-3">Choose full</button></li>
    <li class="rounded-lg border p-4">Raised bed <button class="rounded-md border px-3 py-2 focus-visible:outline-3">Choose bed</button></li>
  </ul>
</main>
== tests
const items = () => $$('li').map((li) => li.getBoundingClientRect());
const ready = () => waitFor(() => expect(css('li', 'paddingTop')).toBe('16px'));
test('one column on a phone', async () => {
  await viewport(390); await ready();
  await waitFor(() => expect(items()[1].top).toBeGreaterThan(items()[0].bottom));
});
test('three across from md up, with space between', async () => {
  await viewport(900); await ready();
  await waitFor(() => {
    const [a, b, c] = items();
    expect(Math.abs(a.top - c.top)).toBeLessThan(2);
    expect(b.left - a.right).toBeGreaterThanOrEqual(8);
  });
});
test('keyboard focus can be seen', async () => {
  await ready();
  await user.tab();
  await waitFor(() => {
    const el = document.activeElement;
    const style = css(el, 'outlineStyle'); // "auto" is the browser's own ring
    const outline = style === 'auto' || (style !== 'none' && parseFloat(css(el, 'outlineWidth')) >= 2);
    expect(outline || css(el, 'boxShadow') !== 'none', 'Nothing shows which button has focus').toBe(true);
  });
});
== hint
On the `ul`: `grid gap-4 md:grid-cols-3`. With no columns set, a grid has one.
== hint
Replace `outline-none` with `focus-visible:outline-3 focus-visible:outline-blue-700`.
== why
In Tailwind 4, `outline-none` really removes the outline. If you only want to restyle it, say what it should look like on `focus-visible`.
@end

## Your own theme

Tailwind's colours aren't your brand's. Add tokens inside `@theme` and each one creates classes: `--color-moss` gives you `bg-moss`, `text-moss` and `border-moss`. They're ordinary custom properties too.

@web html Add the garden's green
Add a theme colour called `moss` and use it as the button's background, with white text. Change nothing else about the button's size.
== file style.css
@import "tailwindcss";
== file index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <button class="rounded-md border px-4 py-2 font-semibold">Join the waiting list</button>
</main>
== solve style.css
@import "tailwindcss";

@theme {
  --color-moss: oklch(0.45 0.09 140);
}
== solve index.html
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <button class="rounded-md bg-moss px-4 py-2 font-semibold text-white">Join the waiting list</button>
</main>
== wrong index.html | a one-off value in brackets, which no other part of the site can reuse
<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<main class="p-4">
  <button class="rounded-md bg-[#2f6b3a] px-4 py-2 font-semibold text-white">Join the waiting list</button>
</main>
== also style.css
@import "tailwindcss";
== tests
const ready = () => waitFor(() => expect(css('main', 'paddingTop')).toBe('16px'));
test('the theme has a colour called moss', async () => {
  await ready();
  await waitFor(() => expect(css('html', '--color-moss')).not.toBe(''));
});
test('the button follows the theme colour', async () => {
  await ready();
  document.documentElement.style.setProperty('--color-moss', 'rgb(10, 80, 40)');
  await waitFor(() => expect(css('button', 'backgroundColor')).toBe('rgb(10, 80, 40)'));
});
test('the words on it are white', async () => {
  await ready();
  await waitFor(() => {
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.fillStyle = css('button', 'color'); c.fillRect(0, 0, 1, 1);
    expect([...c.getImageData(0, 0, 1, 1).data].slice(0, 3).every((v) => v > 250), 'The text is not white').toBe(true);
  });
});
== hint
In `style.css`, under the import: `@theme { --color-moss: oklch(0.45 0.09 140); }`.
== hint
On the button, add `bg-moss text-white`.
== why
A value in square brackets such as `bg-[#2f6b3a]` is fine for a true one-off. Anything you'd use twice belongs in the theme.
@end

@spot js This works while you experiment, and the colour is missing after a real build. Which line?
== code
function badge(tone, label) {  ~~ The inputs are fine.
  const colour = `bg-${tone}-600`; //!!
  const base = 'rounded-full px-2 text-white';  ~~ Complete class names, so Tailwind can find them.
  return `<span class="${base} ${colour}">${label}</span>`;  ~~ Joining finished class names is fine.
}
== why
Tailwind looks for whole class names in your source text. It never runs your code, so it can't know what `bg-${tone}-600` will become. List the full names: `const colours = { ok: 'bg-green-700', bad: 'bg-red-700' }`.
@end

## When utilities help

The other common ways are plain CSS files and **CSS modules**, where a build tool makes the class names in one file private to the component that imports it:

```js
import styles from './Card.module.css';
// <article class={styles.card}>
```

@sort What suits each job?
== buckets
Utility classes
Plain CSS or a CSS module
== items
1 A React or Vue app where each component is written once and reused | Styles sit with the markup, and the component is the unit you reuse.
2 Blog posts written by others, arriving as plain HTML | You can't add classes to their markup. Element selectors such as `article p` handle it.
2 A long, many-step keyframe animation | It reads far better as CSS. You can write it beside Tailwind.
1 A team that keeps inventing slightly different spacing | A fixed scale of classes makes the consistent choice the short one.
2 A small three-page site with no build step | A single stylesheet is less to set up. Tailwind wants a build for production.
== why
Neither is the grown-up choice. Utilities trade longer HTML for never naming things and never hunting for where a style lives. You still need to know CSS, because every utility is one.
@end

This preview runs Tailwind in the browser, which is for trying things. In a real project you install it with a build plugin such as `@tailwindcss/vite`, so visitors download finished CSS.

@ask
? The class lists get very long. Is that normal?
It is. When a group repeats, make a component or a template for it. `@apply` can bundle utilities into one CSS class, but used everywhere it brings back the naming problem.
? Do I still need to learn CSS?
Yes. `md:grid-cols-3` only makes sense if you know grid and media queries, and debugging happens in the browser's CSS panel.
? I found a tutorial with `@tailwind base;`. Why doesn't it work?
It's written for Tailwind 3. Version 4 uses `@import "tailwindcss";`, sets the theme in CSS and renamed some classes, such as the shadow sizes.
@end

@card What does the `md:` prefix mean in Tailwind? :: The class applies from the `md` breakpoint (48rem) upwards. Without a prefix it applies at every width.
@card How do you add a brand colour in Tailwind 4? :: In CSS: `@theme { --color-name: ...; }`, which creates `bg-name`, `text-name` and so on.
@card Why must Tailwind class names be written whole? :: Tailwind scans your source as text. A name glued together at run time is never found.
