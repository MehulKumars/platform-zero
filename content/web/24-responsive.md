---
title: Every screen size
goal: Build a page that's one column on a phone and three on a laptop.
min: 15
v: 2
---
The Lantern Night Market has three food stalls, and most people look them up on a phone, standing in the street. Some check from a laptop at home. It has to read well on both, and it's one page with one style sheet.

The page below already does that. Above the preview are three buttons for the screen size. Press **Phone**, then **Tablet**, and watch the stalls.

@pic The same page on two screens
<svg viewBox="0 0 460 270">
  <rect class="box" x="20" y="20" width="120" height="210" rx="14"/>
  <rect class="main" x="34" y="40" width="92" height="50" rx="6"/>
  <rect class="main" x="34" y="100" width="92" height="50" rx="6"/>
  <rect class="main" x="34" y="160" width="92" height="50" rx="6"/>
  <text x="80" y="256">Phone</text>
  <rect class="box" x="180" y="60" width="260" height="140" rx="10"/>
  <rect class="main" x="194" y="90" width="70" height="80" rx="6"/>
  <rect class="main" x="275" y="90" width="70" height="80" rx="6"/>
  <rect class="main" x="356" y="90" width="70" height="80" rx="6"/>
  <text x="310" y="256">Laptop</text>
</svg>
== alt
On a phone, three boxes stacked in one column. On a laptop, the same three boxes side by side.
@end

@demo html One page, two shapes
Switch between Phone and Tablet. The last few lines of `style.css` are what you'll learn to write here.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lantern Night Market</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Lantern Night Market</h1>
    <p>Fridays from six, behind the old station.</p>
    <div class="stalls">
      <section class="stall"><h2>Momo House</h2><p>Steamed dumplings, six to a box.</p></section>
      <section class="stall"><h2>Arepa Corner</h2><p>Corn cakes with beans and cheese.</p></section>
      <section class="stall"><h2>Lassi Cart</h2><p>Mango, rose or salted.</p></section>
    </div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
h1 { line-height: 1.15; margin-top: 0; }
h2 { font-size: 1.15rem; margin: 0; }
.stall { background-color: white; border: 1px solid #ecd9bd; border-radius: 12px; padding: 16px; }
.stalls { display: grid; gap: 16px; }

@media (min-width: 40rem) {
  .stalls { grid-template-columns: 1fr 1fr 1fr; }
}
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('one column on a phone, three on a tablet', async () => {
  await size(390);
  let [a, b] = $$('.stall').map((x) => rect(x));
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  await size(768);
  let [c, d, e] = $$('.stall').map((x) => rect(x));
  expect(Math.abs(c.top - e.top)).toBeLessThan(2);
  expect(d.left).toBeGreaterThan(c.right);
});
== why
The HTML is the same at every size. The CSS has one rule that only counts when there's enough room. A page that fits itself to the screen like this is called **responsive**.
@end

@word responsive :: Said of a page that changes its layout to fit the room it has, such as three columns on a laptop and one on a phone.
@word viewport :: The part of the browser window that shows the page. On a phone it's about as wide as the screen.

## The line phones need

You typed this line when you learned the skeleton of a page. It's what makes everything else in this lesson work on a real phone.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

`width=device-width` says: make the viewport as wide as the device. `initial-scale=1` says: start without zooming.

### What a phone does without it

Without the line, a phone assumes the page was built for a desktop. It lays it out about 980 pixels wide and then shrinks the whole thing to fit, so the words are tiny. The preview here can't show that, but every real phone does it.

@pic The same words on the same phone
<svg viewBox="0 0 440 280">
  <rect class="box" x="50" y="20" width="130" height="220" rx="14"/>
  <path d="M66 50h50M66 62h96M66 72h90M66 82h94M66 92h60"/>
  <text x="115" y="268">Without the line</text>
  <rect class="box" x="260" y="20" width="130" height="220" rx="14"/>
  <text class="big" x="325" y="62">Lantern</text>
  <text class="big" x="325" y="90">Night</text>
  <text class="big" x="325" y="118">Market</text>
  <text x="325" y="156">Fridays</text>
  <text x="325" y="178">from six</text>
  <text x="325" y="268">With it</text>
</svg>
== alt
Without the line the page is shrunk until the words are thin little strokes. With it the words are full size.
@end

@spot html On a stall holder's phone the whole page is tiny. Which line is to blame?
== code
<meta charset="utf-8">  ~~ Says how the letters in the file are stored. It's right.
<meta name="viewport" content="width=980">  <!--!!-->
<title>Lantern Night Market</title>  ~~ The name on the browser tab. It doesn't change the size of anything.
<link rel="stylesheet" href="style.css">  ~~ Connects the style sheet, correctly.
== why
`width=980` asks for a viewport 980 pixels wide on every device, so the phone has to shrink it. It should say `width=device-width, initial-scale=1`.
@end

## Add a media query

### Phone first

Write the phone layout first, as ordinary CSS. A phone wants one column, and blocks already stack on their own, so there's little to do.

### Then the wider screens

Add what a wider screen should get inside a **media query**, which starts with `@media`. The rules inside it only count while its condition is true.

@anatomy css A rule for wide screens only
@media (min-width: 40rem) {
  .stalls { grid-template-columns: 1fr 1fr 1fr; }
}
== part @media :: Media query | Starts a group of rules with a condition.
== part (min-width: 40rem) :: Condition | True when the viewport is at least 40rem wide. With the usual text size that's 640 pixels.
== part .stalls { grid-template-columns: 1fr 1fr 1fr; } :: An ordinary rule | It goes inside the outer braces. There can be several.
@end

@pic When the condition is true
<svg viewBox="0 0 460 150">
  <rect class="box" x="20" y="40" width="220" height="44"/>
  <rect class="main" x="240" y="40" width="200" height="44"/>
  <text x="130" y="67">one column</text>
  <text x="340" y="67">three columns</text>
  <path d="M240 28v68"/>
  <text class="code" x="240" y="120">40rem</text>
  <text class="soft start" x="20" y="24">narrow</text>
  <text class="soft end" x="440" y="24">wide</text>
</svg>
== alt
A line of screen widths. Below 40rem the page has one column. From 40rem up it has three.
@end

@word media query, media queries :: CSS that only applies when a condition is true, such as "the viewport is at least 40rem wide".

@web html Three films side by side
The stalls have a film screen next door. Keep the three films stacked on a phone. From `40rem` wide, put them in three equal columns. The **Goal** tab shows the result: look at it with both size buttons.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Screen next door</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>On the screen next door</h1>
    <div class="films">
      <section class="film"><h2>Night Train</h2><p>Starts at 7.</p></section>
      <section class="film"><h2>The Kite</h2><p>Starts at 9.</p></section>
      <section class="film"><h2>Salt Road</h2><p>Starts at 11.</p></section>
    </div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
h1 { line-height: 1.15; margin-top: 0; }
h2 { font-size: 1.15rem; margin: 0; }
.film { background-color: white; border: 1px solid #ecd9bd; border-radius: 12px; padding: 16px; }
.films { display: grid; gap: 16px; }

== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
h1 { line-height: 1.15; margin-top: 0; }
h2 { font-size: 1.15rem; margin: 0; }
.film { background-color: white; border: 1px solid #ecd9bd; border-radius: 12px; padding: 16px; }
.films { display: grid; gap: 16px; }

@media (min-width: 40rem) {
  .films { grid-template-columns: 1fr 1fr 1fr; }
}
== wrong style.css | three columns with no media query, so a phone gets three thin strips
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; }
.films { display: grid; gap: 16px; grid-template-columns: 1fr 1fr 1fr; }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const films = () => $$('.film').map((x) => rect(x));
test('on a phone the films are stacked', async () => {
  await size(390);
  const [a, b, c] = films();
  expect(b.top, 'The second film should sit below the first').toBeGreaterThanOrEqual(a.bottom);
  expect(c.top).toBeGreaterThanOrEqual(b.bottom);
});
test('on a wide screen they sit in three columns', async () => {
  await size(800);
  const [a, b, c] = films();
  expect(Math.abs(a.top - c.top), 'All three should start at the same height').toBeLessThan(2);
  expect(b.left).toBeGreaterThanOrEqual(a.right);
  expect(c.left).toBeGreaterThanOrEqual(b.right);
});
== goal
== hint
Below the last line, write `@media (min-width: 40rem) {` and a closing `}`. The rule for `.films` goes between them.
== hint
The rule inside is `.films { grid-template-columns: 1fr 1fr 1fr; }`
== why
The phone layout needed no condition. The wide layout is three lines added on top of it, and nothing about the phone had to be undone.
@end

## Put it after

A media query adds no strength to a rule. It only switches the rule on and off. So the cascade works as usual: when two rules with the same selector disagree, the later one wins.

That means the media query has to come **after** the rule it changes.

@pic Read from top to bottom, on a wide screen
<svg viewBox="0 0 460 190">
  <text class="start" x="20" y="24">Wrong order</text>
  <rect class="box" x="20" y="36" width="190" height="48" rx="8"/>
  <text class="code" x="115" y="65">@media: two</text>
  <rect class="bad" x="20" y="96" width="190" height="48" rx="8"/>
  <text class="code" x="115" y="125">one column</text>
  <text class="soft" x="115" y="176">one column wins</text>
  <text class="start" x="250" y="24">Right order</text>
  <rect class="box" x="250" y="36" width="190" height="48" rx="8"/>
  <text class="code" x="345" y="65">one column</text>
  <rect class="good" x="250" y="96" width="190" height="48" rx="8"/>
  <text class="code" x="345" y="125">@media: two</text>
  <text class="soft" x="345" y="176">two columns win</text>
</svg>
== alt
With the media query first, the plain rule below it wins and there is one column. With the media query last, it wins and there are two.
@end

@web html The columns that never appear
This page has a media query, and it stays one column on every screen. Find out why and fix it.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Market jobs</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Help run the market</h1>
    <div class="jobs">
      <section class="job"><h2>Set up</h2><p>Friday, 4 to 6.</p></section>
      <section class="job"><h2>Clear up</h2><p>Friday, 11 to midnight.</p></section>
    </div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
.job { background-color: white; border: 1px solid #ecd9bd; border-radius: 12px; padding: 16px; }

@media (min-width: 40rem) {
  .jobs { grid-template-columns: 1fr 1fr; }
}

.jobs { display: grid; gap: 16px; grid-template-columns: 1fr; }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
.job { background-color: white; border: 1px solid #ecd9bd; border-radius: 12px; padding: 16px; }

.jobs { display: grid; gap: 16px; grid-template-columns: 1fr; }

@media (min-width: 40rem) {
  .jobs { grid-template-columns: 1fr 1fr; }
}
== wrong style.css | removing the one column rule together with the grid
body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; }
@media (min-width: 40rem) {
  .jobs { grid-template-columns: 1fr 1fr; }
}
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const jobs = () => $$('.job').map((x) => rect(x));
test('one column on a phone', async () => {
  await size(390);
  const [a, b] = jobs();
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
});
test('two columns on a wide screen', async () => {
  await size(800);
  const [a, b] = jobs();
  expect(Math.abs(a.top - b.top), 'Still one column on a wide screen').toBeLessThan(2);
  expect(b.left).toBeGreaterThanOrEqual(a.right);
});
== hint
Both rules use the selector `.jobs` and both set `grid-template-columns`. Which one is read last?
== hint
Move the whole `@media` block, braces and all, below the last line.
== why
On a wide screen both rules were true, and the last one said one column. In the right order, the wide rule comes last and wins.
@end

### Where to put the breakpoint

The width where a layout changes is called the **breakpoint**. You choose it by looking at your own page.

@quiz Where should a page change from one column to more?
- At the exact width of the newest popular phone | There are thousands of screen sizes, and next year's are different again.
+ Where the content starts to look wrong, such as lines that get very long | Right. Widen the page and watch. That width is your **breakpoint**.
- Always at 640 pixels, because that's where laptops start | 40rem is a number that suited these pages. It isn't a rule, and laptops are much wider.

@end

@word breakpoint, breakpoints :: The width where a layout changes, such as `40rem` in `(min-width: 40rem)`.

## Pictures and thumbs

### A picture that fits

A picture is drawn at its own size. A wide one sticks out of a phone, and then the whole page slides sideways. You know the cure, `max-width: 100%`. Add `height: auto`, which means "work the height out from the width". Without it, the `height` attribute on the `img` stays and the picture gets squashed.

### A link a thumb can hit

A finger is much blunter than a mouse. A link or button that's easy to tap is at least about 48 pixels tall, so give it `padding`. On a link, padding only takes real room after `display: inline-block`. You can also remove its underline with `text-decoration: none` when it looks like a button.

@pic The same link, thin and roomy
<svg viewBox="0 0 440 170">
  <rect class="dash" x="50" y="55" width="140" height="28" rx="6"/>
  <text x="120" y="74">Help out</text>
  <text class="soft" x="120" y="150">Easy to miss</text>
  <rect class="main" x="250" y="35" width="140" height="68" rx="10"/>
  <text x="320" y="74">Help out</text>
  <path d="M410 35h12M416 35v68M410 103h12"/>
  <text class="soft" x="320" y="150">At least 48 px tall</text>
</svg>
== alt
A thin link with a small area to tap, and the same link with padding around it, at least 48 pixels tall.
@end

@web html Fit the map, feed the thumbs
On a phone, the map sticks out and the two links are thin. Make the picture shrink to fit, and make each link at least 44 pixels tall.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Find the market</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Find the market</h1>
    <img src="map.svg" alt="The market is behind the station, across from the park" width="640" height="320">
    <p>
      <a href="stalls.html">See the stalls</a>
      <a href="jobs.html">Help out</a>
    </p>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
h1 { line-height: 1.15; margin-top: 0; }
a { color: #8a3b12; font-weight: 600; border: 2px solid #8a3b12; border-radius: 8px; }
img { border-radius: 12px; }

== lock map.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"><rect width="640" height="320" fill="#efe3cd"/><path d="M0 200h640M250 0v320" stroke="#fff" stroke-width="28"/><rect x="290" y="40" width="300" height="120" rx="16" fill="#9cc58b"/><rect x="40" y="60" width="170" height="90" rx="12" fill="#c9b79a"/><rect x="290" y="232" width="200" height="60" rx="12" fill="#e8883a"/><g font-family="sans-serif" font-size="22" fill="#2b2118" text-anchor="middle"><text x="440" y="108">Park</text><text x="125" y="113">Station</text><text x="390" y="270">Market</text></g></svg>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px; color: #2b2118; background-color: #fff8ee; }
h1 { line-height: 1.15; margin-top: 0; }
a { color: #8a3b12; font-weight: 600; border: 2px solid #8a3b12; border-radius: 8px; }
img { border-radius: 12px; }

img { max-width: 100%; height: auto; }
a { display: inline-block; padding: 12px 20px; text-decoration: none; }
== wrong style.css | shrinking the width without height auto, so the map is squashed
a { display: inline-block; padding: 12px 20px; }
img { max-width: 100%; }
== wrong style.css | padding on a link that is still inline, which adds no height to the line
a { padding: 4px 20px; }
img { max-width: 100%; height: auto; }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('the map fits a phone', async () => {
  await size(390);
  const img = $('img');
  await waitFor(() => expect(img.naturalWidth).toBeGreaterThan(0));
  expect(rect(img).width, 'The map is wider than the space').toBeLessThanOrEqual(351);
});
test('the map keeps its shape', async () => {
  await size(390);
  const img = $('img');
  await waitFor(() => expect(img.naturalWidth).toBeGreaterThan(0));
  expect(rect(img).width / rect(img).height, 'The map looks squashed').toBeCloseTo(2, 1);
});
test('both links are comfortable to tap', () => {
  for (const a of $$('a')) {
    expect(rect(a).height, 'A link is still too thin').toBeGreaterThanOrEqual(44);
    expect(css(a, 'display'), 'Padding only takes room once the link is inline-block').not.toBe('inline');
  }
});
== hint
You need one rule for `img` and one for `a`.
== hint
For the picture: `max-width: 100%;` and `height: auto;`. For the links: `display: inline-block;` and `padding: 12px 20px;`.
== why
Two rules, and the page works for a thumb. Put the picture rule in every style sheet you start.
@end

## On your own

The animal shelter Second Home wants its three dogs to be seen. The colours are chosen. The layout is yours.

@pic What the shelter wants
<svg viewBox="0 0 460 260">
  <rect class="box" x="30" y="20" width="100" height="200" rx="12"/>
  <rect class="main" x="42" y="36" width="76" height="50" rx="6"/>
  <rect class="main" x="42" y="96" width="76" height="50" rx="6"/>
  <rect class="main" x="42" y="156" width="76" height="50" rx="6"/>
  <text x="80" y="248">Phone</text>
  <rect class="box" x="180" y="60" width="260" height="130" rx="10"/>
  <rect class="main" x="194" y="80" width="70" height="90" rx="6"/>
  <rect class="main" x="275" y="80" width="70" height="90" rx="6"/>
  <rect class="main" x="356" y="80" width="70" height="90" rx="6"/>
  <text x="310" y="248">From 45rem</text>
</svg>
== alt
On a phone the three dog cards are stacked. From 45rem they stand side by side.
@end

@web html Three dogs looking for a home
1. On a phone: the dogs in one column, with space between them.
2. On a wide screen, from about `45rem`: three columns.
3. No picture may stick out, and nothing may scroll sideways.

The **Goal** tab shows one good answer.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Second Home</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Waiting for you</h1>
    <p>Come and meet them any Sunday.</p>
    <div class="dogs">
      <article class="dog">
        <img src="biscuit.svg" alt="Biscuit, a tan dog with floppy ears" width="600" height="400">
        <h2>Biscuit</h2>
        <p>Four years old. Loves long walks.</p>
      </article>
      <article class="dog">
        <img src="juno.svg" alt="Juno, a grey dog with pointed ears" width="600" height="400">
        <h2>Juno</h2>
        <p>Two years old. Quick and clever.</p>
      </article>
      <article class="dog">
        <img src="pepper.svg" alt="Pepper, a black dog with a white nose" width="600" height="400">
        <h2>Pepper</h2>
        <p>Nine years old. Sleeps a lot.</p>
      </article>
    </div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0 auto; padding: 20px; max-width: 64rem; color: #22302b; background-color: #f4f7f2; }
h1 { line-height: 1.15; margin-top: 0; }
h2 { font-size: 1.25rem; margin: 8px 0 0; }
.dog { background-color: white; border: 1px solid #d5e0d3; border-radius: 16px; padding: 12px; }
.dog p { margin: 0; }

== lock biscuit.svg
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 120 80"><rect width="120" height="80" fill="#f6d9a8"/><ellipse cx="38" cy="38" rx="10" ry="22" fill="#9a6232" transform="rotate(20 38 38)"/><ellipse cx="82" cy="38" rx="10" ry="22" fill="#9a6232" transform="rotate(-20 82 38)"/><circle cx="60" cy="46" r="27" fill="#c98d4f"/><ellipse cx="60" cy="57" rx="15" ry="11" fill="#f0d2a6"/><circle cx="50" cy="40" r="3.5" fill="#241a12"/><circle cx="70" cy="40" r="3.5" fill="#241a12"/><ellipse cx="60" cy="52" rx="5" ry="3.5" fill="#241a12"/><path d="M53 60q7 6 14 0" fill="none" stroke="#241a12" stroke-width="1.6" stroke-linecap="round"/></svg>
== lock juno.svg
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 120 80"><rect width="120" height="80" fill="#bcd8d3"/><path d="M34 40 36 8l22 18zM86 40 84 8 62 26z" fill="#6f7b85"/><circle cx="60" cy="46" r="27" fill="#8d99a3"/><ellipse cx="60" cy="58" rx="14" ry="12" fill="#e9edf0"/><circle cx="50" cy="41" r="3.5" fill="#1c232b"/><circle cx="70" cy="41" r="3.5" fill="#1c232b"/><ellipse cx="60" cy="53" rx="5" ry="3.5" fill="#1c232b"/><path d="M53 61q7 6 14 0" fill="none" stroke="#1c232b" stroke-width="1.6" stroke-linecap="round"/></svg>
== lock pepper.svg
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 120 80"><rect width="120" height="80" fill="#f2c6bd"/><ellipse cx="34" cy="42" rx="9" ry="19" fill="#1f1d22" transform="rotate(30 34 42)"/><ellipse cx="86" cy="42" rx="9" ry="19" fill="#1f1d22" transform="rotate(-30 86 42)"/><circle cx="60" cy="46" r="27" fill="#37343c"/><ellipse cx="60" cy="57" rx="15" ry="12" fill="#f4f1ee"/><path d="M45 39q5-4 10 0M65 39q5-4 10 0" fill="none" stroke="#f4f1ee" stroke-width="2" stroke-linecap="round"/><ellipse cx="60" cy="52" rx="5" ry="3.5" fill="#1f1d22"/><path d="M54 61q6 4 12 0" fill="none" stroke="#1f1d22" stroke-width="1.6" stroke-linecap="round"/></svg>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0 auto; padding: 20px; max-width: 64rem; color: #22302b; background-color: #f4f7f2; }
h1 { line-height: 1.15; margin-top: 0; }
h2 { font-size: 1.25rem; margin: 8px 0 0; }
.dog { background-color: white; border: 1px solid #d5e0d3; border-radius: 16px; padding: 12px; }
.dog p { margin: 0; }

img { display: block; max-width: 100%; height: auto; border-radius: 8px; }
.dogs { display: grid; gap: 16px; }

@media (min-width: 45rem) {
  .dogs { grid-template-columns: repeat(3, 1fr); }
}
== wrong style.css | a good layout that forgets the pictures
.dogs { display: grid; gap: 16px; }
@media (min-width: 45rem) { .dogs { grid-template-columns: repeat(3, 1fr); } }
== wrong style.css | three columns at every width
img { display: block; max-width: 100%; height: auto; }
.dogs { display: grid; gap: 16px; grid-template-columns: repeat(3, 1fr); }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const dogs = () => $$('.dog').map((x) => rect(x));
const fits = () => expect(document.documentElement.scrollWidth, 'Something is wider than the screen').toBeLessThanOrEqual(window.innerWidth);
test('on a phone the dogs are in one column, with space between', async () => {
  await size(390);
  const [a, b, c] = dogs();
  expect(b.top, 'Leave some space between one dog and the next').toBeGreaterThan(a.bottom + 4);
  expect(c.top).toBeGreaterThan(b.bottom + 4);
});
test('on a laptop they sit in three columns', async () => {
  await size(1000);
  const [a, b, c] = dogs();
  expect(Math.abs(a.top - c.top)).toBeLessThan(2);
  expect(b.left).toBeGreaterThanOrEqual(a.right);
  expect(c.left).toBeGreaterThanOrEqual(b.right);
});
test('nothing scrolls sideways, narrow or wide', async () => {
  for (const img of $$('img')) await waitFor(() => expect(img.naturalWidth).toBeGreaterThan(0));
  for (const w of [320, 390, 768, 1000]) { await size(w); fits(); }
});
== goal
== hint
Three things to write: a rule for `img`, a rule that makes `.dogs` a grid, and a media query.
== hint
The phone layout is `.dogs { display: grid; gap: 16px; }`. With no columns set, a grid has one.
== hint
Inside `@media (min-width: 45rem) { }`, give `.dogs` three columns: `grid-template-columns: repeat(3, 1fr);`
== why
That's the whole recipe of a responsive page: the line in the `head`, a phone layout, pictures that shrink, and a media query where there's room for more.
@end

@ask
? Should I start with the phone or the laptop?
With the phone. A single column takes the least CSS, and each media query then adds to it. Starting wide, you spend your media queries taking things away.
? Do I need a media query for every phone?
No. Sizes such as `%`, `fr` and `max-width` already stretch and shrink between phones. A media query is for when the layout itself should change.
? Is checking with the size buttons enough?
It's a good first check. Before a page goes to real people, open it on a real phone too. Your thumb finds problems that a mouse doesn't.
@end

@card Which line in the head makes a phone use its own width? :: <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>
@card A media query is written correctly and changes nothing. What do you check? :: Whether it comes after the rule it should change. With the same selector, the later rule wins.
@card How do you pick a breakpoint? :: Widen the page and choose the width where the content starts to look wrong.
