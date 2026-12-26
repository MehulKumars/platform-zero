---
title: Tailwind
goal: Read and write Tailwind's utility classes, and judge when they fit.
min: 18
v: 2
---
Paws Along is a dog walking service. Its new developer opens the page and finds no rules for the cards anywhere. Instead, every element carries a long list of classes. Many teams write CSS this way, and many job adverts ask for it.

@see html A card with no rules of its own
<div class="flex gap-4 p-6 rounded-xl bg-amber-100">
  <span class="text-3xl">🐕</span>
  <p class="text-lg">Biscuit, walk at 12:30</p>
</div>
== style
@import "tailwindcss";
body { padding: 8px; }
== note
The only style sheet is one line that brings in Tailwind.
@end

**Tailwind** is a large set of ready-made classes. Each one does one small job, and you build a look by listing the jobs in the HTML.

@quiz Which class do you think made the card's corners round?
+ `rounded-xl` | Right. Rounded, extra large.
- `p-6` | That one sets the space inside the card.
- `flex` | That puts the picture and the words in a row.

@end

## Read a class list

A class that does one job is called a **utility class**. Most read like short forms of CSS you already know.

@anatomy html Four jobs, four classes
<div class="flex gap-4 p-6 rounded-xl">
== part flex :: Layout | `display: flex;`
== part gap-4 :: Space between | `gap: 1rem;`
== part p-6 :: Space inside | `padding: 1.5rem;`
== part rounded-xl :: Corners | `border-radius: 0.75rem;`
@end

@word utility class, utility classes :: A ready-made class that does one job, such as `p-6` for padding.

### What the numbers mean

The number after `p`, `m` or `gap` counts steps of `0.25rem`, which is 4 pixels at the usual text size.

@pic Steps of four pixels
<svg viewBox="0 0 440 180">
  <text class="code start" x="20" y="40">p-1</text>
  <rect class="main" x="90" y="24" width="20" height="24"/>
  <text class="soft start" x="124" y="42">4px</text>
  <text class="code start" x="20" y="96">p-4</text>
  <rect class="main" x="90" y="80" width="80" height="24"/>
  <text class="soft start" x="184" y="98">16px</text>
  <text class="code start" x="20" y="152">p-8</text>
  <rect class="main" x="90" y="136" width="160" height="24"/>
  <text class="soft start" x="264" y="154">32px</text>
</svg>
== alt
p-1 is 4 pixels, p-4 is 16 pixels and p-8 is 32 pixels.
@end

| Class | What it sets |
|---|---|
| `p-4`, `px-4`, `py-4` | padding on all sides, left and right, top and bottom |
| `m-4`, `mt-4` | margin on all sides, or only on top |
| `text-lg`, `text-slate-600` | a bigger text size, or a grey text colour |
| `bg-teal-700` | a background colour |
| `font-bold` | heavy text |

In a colour, the number is the shade: `50` is nearly white and `950` nearly black.

@sort What does each class change?
== buckets
Space
Colour
Text
== items
1 px-4 | Padding on the left and right.
2 bg-amber-100 | A very pale amber background.
3 text-3xl | Three steps past extra large. It's a size.
2 text-slate-600 | `text-` with a colour name sets the colour.
1 mt-2 | Margin on top.
3 font-bold | How heavy the letters are.
== why
The first part of the name says which property. `text-` covers both size and colour, and what follows tells you which.
@end

### Headings look plain

Tailwind first clears the browser's own styles. An `h1` arrives looking like ordinary text. You say how big it is, with `text-2xl font-bold`.

@web html Dress the walker's card
Give the card these classes: space inside of 24 pixels, round corners `rounded-xl`, and a background of `bg-teal-50`. Make the `h2` big with `text-xl` and `font-bold`.
== lock style.css
@import "tailwindcss";
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Paws Along</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body class="p-4">
    <article>
      <h2>Amara</h2>
      <p>Walks on weekday mornings.</p>
    </article>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Paws Along</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body class="p-4">
    <article class="p-6 rounded-xl bg-teal-50">
      <h2 class="text-xl font-bold">Amara</h2>
      <p>Walks on weekday mornings.</p>
    </article>
  </body>
</html>
== wrong index.html | writing the number of pixels after p, as if p-24 meant 24px
<body><article class="p-24 rounded-xl bg-teal-50"><h2 class="text-xl font-bold">Amara</h2><p>Walks.</p></article></body>
== tests
test('the card has 24 pixels of space inside', () => {
  expect(css('article', 'paddingTop')).toBe('24px');
  expect(css('article', 'paddingLeft')).toBe('24px');
});
test('the card has round corners and a background', () => {
  expect(css('article', 'borderTopLeftRadius')).toBe('12px');
  expect(css('article', 'backgroundColor')).not.toBe('rgba(0, 0, 0, 0)');
});
test('the name is big and bold', () => {
  expect(parseFloat(css('h2', 'fontSize'))).toBeGreaterThan(18);
  expect(Number(css('h2', 'fontWeight'))).toBeGreaterThanOrEqual(600);
});
== hint
24 pixels is 6 steps of 4.
== hint
On the `article`: `class="p-6 rounded-xl bg-teal-50"`
== why
You styled the card without leaving the HTML and without inventing a single class name.
@end

## Only sometimes

A prefix with a colon makes a class apply only in some situation.

@anatomy html Three prefixes
<button class="bg-teal-700 hover:bg-teal-800 sm:px-8 dark:bg-teal-500">
== part bg-teal-700 :: Always | No prefix, so it applies everywhere.
== part hover:bg-teal-800 :: Under the pointer | Darker while the mouse is over it.
== part sm:px-8 :: Wider screens | From `40rem` wide and up.
== part dark:bg-teal-500 :: Dark setting | When the reader has chosen dark.
@end

`sm:` is the same idea as `@media (min-width: 40rem)`. So the classes with no prefix are for the phone, and prefixes add to them.

@pic The same list on two widths
<svg viewBox="0 0 460 170">
  <rect class="box" x="40" y="14" width="100" height="120" rx="12"/>
  <rect class="main" x="54" y="30" width="72" height="40" rx="6"/>
  <rect class="main" x="54" y="80" width="72" height="40" rx="6"/>
  <text class="code" x="90" y="160">flex-col</text>
  <rect class="box" x="230" y="34" width="200" height="80" rx="10"/>
  <rect class="main" x="244" y="50" width="80" height="48" rx="6"/>
  <rect class="main" x="336" y="50" width="80" height="48" rx="6"/>
  <text class="code" x="330" y="160">sm:flex-row</text>
</svg>
== alt
On a narrow screen, flex-col stacks two boxes. From 40rem, sm:flex-row puts them side by side.
@end

@spot html The buttons should stack on a phone and sit in a row on a laptop. It's the other way round. Which line is to blame?
== code
<div class="flex sm:flex-col gap-2">  <!--!!-->
  <button class="px-4 py-2 bg-teal-700 text-white">Book a walk</button>  ~~ Space and colours, all without a prefix, so they apply everywhere.
  <button class="px-4 py-2">Ask a question</button>  ~~ Padding on both axes. Nothing to do with the layout of the pair.
</div>
== why
`sm:flex-col` only starts on wide screens, which is backwards. The phone needs the unprefixed `flex-col`, and then `sm:flex-row` changes it from `40rem` up.
@end

@web html Stack, then line up
1. The two cards sit in a column on a phone, with `gap-4`.
2. From the `sm` width they sit in a row.
3. The button gets a `bg-` colour and a `hover:` colour.
== lock style.css
@import "tailwindcss";
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Paws Along</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body class="p-4">
    <div class="walkers">
      <article class="p-4 rounded-xl bg-teal-50">Amara, mornings</article>
      <article class="p-4 rounded-xl bg-teal-50">Jonas, evenings</article>
    </div>
    <button class="mt-4 px-4 py-2 rounded-lg text-white">Book a walk</button>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Paws Along</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body class="p-4">
    <div class="walkers flex flex-col gap-4 sm:flex-row">
      <article class="p-4 rounded-xl bg-teal-50">Amara, mornings</article>
      <article class="p-4 rounded-xl bg-teal-50">Jonas, evenings</article>
    </div>
    <button class="mt-4 px-4 py-2 rounded-lg text-white bg-teal-700 hover:bg-teal-800">Book a walk</button>
  </body>
</html>
== wrong index.html | a row at every width, so the phone gets two thin cards
<body><div class="walkers flex gap-4"><article>Amara</article><article>Jonas</article></div><button class="bg-teal-700 hover:bg-teal-800">Book a walk</button></body>
== wrong index.html | no hover colour
<body><div class="walkers flex flex-col gap-4 sm:flex-row"><article>Amara</article><article>Jonas</article></div><button class="bg-teal-700">Book a walk</button></body>
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const cards = () => $$('article').map((a) => rect(a));
test('on a phone the cards are stacked, 16 pixels apart', async () => {
  await size(390);
  const [a, b] = cards();
  expect(b.top - a.bottom).toBeCloseTo(16, 0);
});
test('on a wider screen they sit side by side', async () => {
  await size(900);
  const [a, b] = cards();
  expect(b.left).toBeGreaterThan(a.right);
});
test('the button has a colour, and another one under the pointer', () => {
  expect($('button').className).toMatch(/(^|\s)bg-\w/);
  expect($('button').className).toMatch(/(^|\s)hover:bg-\w/);
});
== hint
The box around the cards needs `flex`, a direction, a gap and one class with `sm:`.
== hint
`flex flex-col gap-4 sm:flex-row` on the box, and `bg-teal-700 hover:bg-teal-800` on the button.
== why
One class list describes both screens. Read it from left to right: a column, unless the screen is wide.
@end

## Why teams choose it

The long lists look odd at first. People put up with them for reasons.

@pic Two ways to change one card
<svg viewBox="0 0 460 190">
  <text x="115" y="26">With class names</text>
  <rect class="box" x="30" y="44" width="170" height="44" rx="8"/>
  <text x="115" y="71">HTML</text>
  <rect class="box" x="30" y="124" width="170" height="44" rx="8"/>
  <text x="115" y="151">CSS rules</text>
  <path d="M115 88v36"/>
  <text x="345" y="26">With utilities</text>
  <rect class="main" x="260" y="44" width="170" height="124" rx="8"/>
  <text x="345" y="100">HTML and</text>
  <text x="345" y="126">its classes</text>
</svg>
== alt
On the left, the HTML and the CSS rules are two places. On the right, the structure and the look sit together.
@end

- **Good:** you change one card without fear of breaking another page. No names to invent. Everyone picks from the same sizes and colours, so the page looks consistent.
- **Cost:** the HTML gets long, you have a new set of names to learn, and your project needs a build tool that makes the CSS.

Teams avoid repeating a long list by writing that part of the page once and reusing it, which takes some programming. On a small site of plain HTML, ordinary CSS is often simpler.

@quiz A friend has a three page site in plain HTML for her bakery. Twelve cards look the same. What would you suggest?
+ Ordinary CSS with a `.card` class | Right. One rule styles all twelve, and there's nothing to install.
- Tailwind, because it's what companies use | She'd copy the same long list twelve times and need a build tool.
- A separate style sheet for each card | Twelve copies of the same rules. A class does this job.

@end

@deep Setting your own colour
In your style sheet, `@theme` adds names to Tailwind. A line such as `--color-brand: #0f766e;` creates the classes `bg-brand` and `text-brand`.

```css
@import "tailwindcss";
@theme {
  --color-brand: #0f766e;
}
```

These are custom properties, so your own rules can read them with `var(--color-brand)` too.
@end

@ask
? Do I still need to know CSS?
Yes. Each utility is one CSS declaration with a shorter name. When a layout is wrong, you need to know what `flex` or `min-width` does to find out why.
? Do I have to remember all the class names?
No. Look them up on the Tailwind site. After a week the common ones stay with you.
@end

@card What is a utility class? :: A ready-made class that does one job, such as <code>p-4</code> for 1rem of padding.
@card How much padding is <code>p-6</code>? :: 6 steps of 0.25rem, so 1.5rem, usually 24 pixels.
@card What does <code>sm:flex-row</code> mean? :: From 40rem wide and up, lay the items in a row.
