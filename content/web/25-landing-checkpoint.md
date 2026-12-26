---
title: A landing page
goal: Build a friend's landing page from a picture, phone first.
min: 15
v: 2
checkpoint: yes
---
Your friend Nadia is starting something. Every Friday she'll deliver boxes of vegetables from her aunt's farm. On Saturday she's handing out leaflets, and the address on them needs a page behind it.

A page that introduces one thing and asks you to do one thing is called a **landing page**. Nadia has drawn hers, written the words and picked the colours. You build the layout.

@pic Nadia's sketch, for a phone
<svg viewBox="0 0 460 330">
  <rect class="box" x="130" y="10" width="200" height="310" rx="16"/>
  <rect class="box" x="146" y="24" width="168" height="34" rx="6"/>
  <text x="230" y="46">name, links</text>
  <rect class="main" x="146" y="68" width="168" height="90" rx="6"/>
  <text x="230" y="108">headline</text>
  <text x="230" y="136">button, picture</text>
  <rect class="box" x="146" y="168" width="168" height="56" rx="6"/>
  <text x="230" y="201">3 reasons</text>
  <rect class="box" x="146" y="234" width="168" height="72" rx="6"/>
  <text x="230" y="275">3 prices</text>
</svg>
== alt
A phone screen with four blocks from top to bottom: name and links, the opening with headline, button and picture, three reasons, three prices.
@end

@word landing page, landing pages :: A page that introduces one thing and asks the visitor to do one thing, such as choose a box.

### What's already written

@nest The page, box by box
<body>
  <header class="top">name and two links</header>
  <main>
    <section class="hero">headline, button, picture</section>
    <section id="why">three reasons</section>
    <section id="boxes">three prices</section>
  </main>
</body>
@end

The links and the button jump down the page. `href="#boxes"` means "go to the element with `id="boxes"`" on this same page.

You have two style sheets. `base.css` holds Nadia's fonts and colours, and you only read it. You write `layout.css`.

@sort Phone first. Where does each rule go in `layout.css`?
== buckets
Ordinary rules, for every screen
Inside the media query
== items
1 The button's padding and colour | A button looks the same everywhere.
1 The picture shrinks to fit | A picture must never stick out, on any screen.
2 The prices stand in three columns | There's only room for that on a wide screen.
2 The words and the picture side by side | On a phone each of them needs the whole width.
== why
What every screen gets is written plainly. The media query holds only what needs room.
@end

@quiz Most people will scan Nadia's leaflet on the street. Which layout do you build first?
- The laptop one, because it has the most on it | Then you'd spend your media query undoing columns for the people who matter most here.
+ The phone one | Right. One column first, and columns added where there's room.
- Both at once, in two style sheets | Then every change has to be made twice. One style sheet and a media query do it.

@end

## The top of the page

The HTML is ready. Right now the links sit under the name, the button looks like any link, and on a phone the picture sticks out.

@pic Where the pieces go
<svg viewBox="0 0 460 250">
  <rect class="dash" x="20" y="10" width="420" height="50" rx="8"/>
  <text class="start" x="36" y="41">Field &amp; Crate</text>
  <text class="end" x="424" y="41">Why us · Prices</text>
  <rect class="box" x="20" y="72" width="420" height="168" rx="8"/>
  <text class="big" x="230" y="104">Picked on Thursday</text>
  <rect class="solid" x="160" y="120" width="140" height="34" rx="17"/>
  <rect class="main" x="90" y="168" width="280" height="56" rx="10"/>
  <text x="230" y="201">picture, never wider</text>
</svg>
== alt
The name sits at the left edge of the header and the links at the right. Below are the headline, a rounded button and the picture.
@end

Each step has a **Goal** tab with the finished picture of that step.

@web html Header, button and picture
1. In `.top`, put the name on the left and the links on the right, centred on one line. Put the two links side by side in `nav`.
2. Make `.button` a solid pill: `#1f3d2b` behind white words, room around them, rounded corners.
3. Make the picture in `.hero` shrink to fit.
== file layout.css
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field &amp; Crate</title>
    <link rel="stylesheet" href="base.css">
    <link rel="stylesheet" href="layout.css">
  </head>
  <body>
    <header class="top" id="top">
      <p class="brand">Field &amp; Crate</p>
      <nav>
        <a href="#why">Why us</a>
        <a href="#boxes">Prices</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Vegetables from Hill Farm</p>
          <h1>Picked on Thursday, at your door on Friday</h1>
          <p class="lead">A box of whatever's best this week, grown twelve miles from you.</p>
          <a class="button" href="#boxes">Choose a box</a>
        </div>
        <img src="crate.svg" alt="A wooden crate full of carrots, tomatoes and greens" width="640" height="480">
      </section>

      <section id="why">
        <h2>Why people stay</h2>
        <div class="reasons">
          <article class="card">
            <h3>One day old</h3>
            <p>It comes out of the ground on Thursday and reaches you on Friday.</p>
          </article>
          <article class="card">
            <h3>No plastic</h3>
            <p>Leave last week's crate on the step and we take it back.</p>
          </article>
          <article class="card">
            <h3>Skip any week</h3>
            <p>Going away? Send one message and pay nothing.</p>
          </article>
        </div>
      </section>

      <section id="boxes">
        <h2>Pick your box</h2>
        <div class="plans">
          <article class="card">
            <h3>Small</h3>
            <p class="price">€14</p>
            <p>Six kinds of vegetable. Good for one or two.</p>
          </article>
          <article class="card best">
            <p class="badge">Most popular</p>
            <h3>Family</h3>
            <p class="price">€22</p>
            <p>Nine kinds, and fruit when there is some.</p>
          </article>
          <article class="card">
            <h3>Big table</h3>
            <p class="price">€30</p>
            <p>Twelve kinds, for people who cook every night.</p>
          </article>
        </div>
      </section>
    </main>
  </body>
</html>
== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 0; color: #2a3326; background-color: #faf6ec; }
h1, h2, h3 { font-family: Georgia, "Times New Roman", serif; line-height: 1.15; color: #1f3d2b; margin: 0; }
h1 { font-size: clamp(2.25rem, 1.5rem + 3vw, 3.25rem); }
h2 { font-size: 1.75rem; margin-bottom: 24px; }
h3 { font-size: 1.25rem; }
p { margin: 8px 0; }
a { color: #1f3d2b; font-weight: 600; }
.brand { font-family: Georgia, "Times New Roman", serif; font-size: 1.35rem; font-weight: 700; color: #1f3d2b; margin: 0; }
.eyebrow { color: #a4471c; font-weight: 700; margin-top: 0; }
.lead { font-size: 1.2rem; color: #4d5a47; max-width: 34ch; margin-top: 16px; margin-bottom: 24px; }
.price { font-family: Georgia, "Times New Roman", serif; font-size: 2.5rem; font-weight: 700; line-height: 1.2; color: #a4471c; }
== lock crate.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 320 240"><rect width="320" height="240" fill="#dfe8cf"/><circle cx="262" cy="46" r="24" fill="#f4c65b"/><ellipse cx="160" cy="214" rx="120" ry="10" fill="#c3cfae"/><g fill="#4f8a4a"><ellipse cx="96" cy="92" rx="17" ry="38" transform="rotate(-24 96 92)"/><ellipse cx="120" cy="84" rx="15" ry="40"/><ellipse cx="142" cy="96" rx="14" ry="32" transform="rotate(24 142 96)"/></g><g fill="#e2792f"><path d="M178 132 160 68q8-12 22-6z"/><path d="M196 132 190 62q11-9 22 0z"/><path d="M214 132 222 68q14-5 21 8z"/></g><path d="M170 66q-12-22-22-24m24 22q0-22 8-30m21 26q-4-24-14-30m16 30q8-22 18-28m10 36q4-22 0-32m3 34q14-16 24-18" fill="none" stroke="#3f7a3d" stroke-width="5" stroke-linecap="round"/><g fill="#c8412f"><circle cx="112" cy="126" r="22"/><circle cx="152" cy="132" r="20"/></g><path d="M104 107l8 5 8-5m26 8 6 5 7-5" fill="none" stroke="#3f7a3d" stroke-width="4" stroke-linecap="round"/><circle cx="237" cy="124" r="21" fill="#7d4a7d"/><rect x="62" y="130" width="196" height="84" rx="8" fill="#b57a45"/><path d="M62 156h196M62 184h196" stroke="#8d5a2e" stroke-width="5"/><path d="M84 130v84M236 130v84" stroke="#8d5a2e" stroke-width="8"/><rect x="120" y="160" width="80" height="20" rx="4" fill="#faf6ec"/><text x="160" y="174" font-family="Georgia, serif" font-size="12" text-anchor="middle" fill="#1f3d2b">Hill Farm</text></svg>
== solve layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }
== wrong layout.css | a picture that keeps its own width and pushes the page sideways
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }

== wrong layout.css | a button that is still inline, so its colour spills over the lines around it
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const fits = () => expect(document.documentElement.scrollWidth, 'Something is wider than the screen').toBeLessThanOrEqual(window.innerWidth);
test('the name is on the left and the links on the right', async () => {
  await size(768);
  const name = rect('.brand'), nav = rect('nav'), top = rect('.top');
  expect(nav.right, 'The links should reach the right side').toBeGreaterThan(top.right - 40);
  expect(name.left).toBeLessThan(top.left + 40);
  expect(Math.abs((name.top + name.bottom) / 2 - (nav.top + nav.bottom) / 2), 'Centre them on the same line').toBeLessThan(6);
  const [a, b] = $$('nav a').map((x) => rect(x));
  expect(b.left).toBeGreaterThan(a.right + 8);
});
test('the button looks like a button', () => {
  expect(css('.button', 'backgroundColor')).toBe('rgb(31, 61, 43)');
  expect(css('.button', 'color')).toBe('rgb(255, 255, 255)');
  expect(css('.button', 'display'), 'An inline link doesn\'t make room for its padding').not.toBe('inline');
  expect(rect('.button').height).toBeGreaterThanOrEqual(44);
  expect(parseFloat(css('.button', 'borderTopLeftRadius')), 'Round the corners').toBeGreaterThanOrEqual(8);
});
test('nothing sticks out on a phone', async () => {
  await size(390);
  await waitFor(() => expect($('img').naturalWidth).toBeGreaterThan(0));
  fits();
  expect(rect('img').width / rect('img').height, 'The picture looks squashed').toBeCloseTo(4 / 3, 1);
});
== goal
== hint
`.top` needs `display: flex`, `justify-content: space-between` and `align-items: center`. `nav` needs `display: flex` and a `gap`.
== hint
The button needs `display: inline-block`, `padding`, `border-radius`, `color`, `background-color` and `text-decoration: none`.
== hint
The picture rule is `.hero img { max-width: 100%; height: auto; }`
== why
That's the part Nadia's visitors see before they touch anything: who this is, what it is, and one button.
@end

## Reasons and prices

Below the opening come two groups of three. Each thing is an `article` with the class `card`, so one rule dresses all six.

One card has a label, "Most popular", that should sit on its top edge. A negative value such as `top: -16px` moves a positioned box up, past the edge of the box it's placed from.

@pic The badge is placed from its own card
<svg viewBox="0 0 440 180">
  <rect class="main" x="100" y="40" width="240" height="120" rx="14"/>
  <text class="big" x="220" y="96">Family</text>
  <text x="220" y="126">relative</text>
  <rect class="mark" x="220" y="26" width="104" height="30" rx="15"/>
  <text x="272" y="46">absolute</text>
  <path d="M356 26h16M364 26v14M356 40h16"/>
  <text class="code start" x="374" y="22">-16px</text>
</svg>
== alt
A card with a small badge near its right side. The badge sticks out above the card's top edge by 16 pixels.
@end

@web html Six cards and a badge
1. Make `.reasons` and `.plans` stack their cards with space between them.
2. Give `.card` a white background, a thin border, rounded corners and space inside.
3. Put `.badge` over the top edge of its own card, near the right side.
== file layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field &amp; Crate</title>
    <link rel="stylesheet" href="base.css">
    <link rel="stylesheet" href="layout.css">
  </head>
  <body>
    <header class="top" id="top">
      <p class="brand">Field &amp; Crate</p>
      <nav>
        <a href="#why">Why us</a>
        <a href="#boxes">Prices</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Vegetables from Hill Farm</p>
          <h1>Picked on Thursday, at your door on Friday</h1>
          <p class="lead">A box of whatever's best this week, grown twelve miles from you.</p>
          <a class="button" href="#boxes">Choose a box</a>
        </div>
        <img src="crate.svg" alt="A wooden crate full of carrots, tomatoes and greens" width="640" height="480">
      </section>

      <section id="why">
        <h2>Why people stay</h2>
        <div class="reasons">
          <article class="card">
            <h3>One day old</h3>
            <p>It comes out of the ground on Thursday and reaches you on Friday.</p>
          </article>
          <article class="card">
            <h3>No plastic</h3>
            <p>Leave last week's crate on the step and we take it back.</p>
          </article>
          <article class="card">
            <h3>Skip any week</h3>
            <p>Going away? Send one message and pay nothing.</p>
          </article>
        </div>
      </section>

      <section id="boxes">
        <h2>Pick your box</h2>
        <div class="plans">
          <article class="card">
            <h3>Small</h3>
            <p class="price">€14</p>
            <p>Six kinds of vegetable. Good for one or two.</p>
          </article>
          <article class="card best">
            <p class="badge">Most popular</p>
            <h3>Family</h3>
            <p class="price">€22</p>
            <p>Nine kinds, and fruit when there is some.</p>
          </article>
          <article class="card">
            <h3>Big table</h3>
            <p class="price">€30</p>
            <p>Twelve kinds, for people who cook every night.</p>
          </article>
        </div>
      </section>
    </main>
  </body>
</html>
== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 0; color: #2a3326; background-color: #faf6ec; }
h1, h2, h3 { font-family: Georgia, "Times New Roman", serif; line-height: 1.15; color: #1f3d2b; margin: 0; }
h1 { font-size: clamp(2.25rem, 1.5rem + 3vw, 3.25rem); }
h2 { font-size: 1.75rem; margin-bottom: 24px; }
h3 { font-size: 1.25rem; }
p { margin: 8px 0; }
a { color: #1f3d2b; font-weight: 600; }
.brand { font-family: Georgia, "Times New Roman", serif; font-size: 1.35rem; font-weight: 700; color: #1f3d2b; margin: 0; }
.eyebrow { color: #a4471c; font-weight: 700; margin-top: 0; }
.lead { font-size: 1.2rem; color: #4d5a47; max-width: 34ch; margin-top: 16px; margin-bottom: 24px; }
.price { font-family: Georgia, "Times New Roman", serif; font-size: 2.5rem; font-weight: 700; line-height: 1.2; color: #a4471c; }
== lock crate.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 320 240"><rect width="320" height="240" fill="#dfe8cf"/><circle cx="262" cy="46" r="24" fill="#f4c65b"/><ellipse cx="160" cy="214" rx="120" ry="10" fill="#c3cfae"/><g fill="#4f8a4a"><ellipse cx="96" cy="92" rx="17" ry="38" transform="rotate(-24 96 92)"/><ellipse cx="120" cy="84" rx="15" ry="40"/><ellipse cx="142" cy="96" rx="14" ry="32" transform="rotate(24 142 96)"/></g><g fill="#e2792f"><path d="M178 132 160 68q8-12 22-6z"/><path d="M196 132 190 62q11-9 22 0z"/><path d="M214 132 222 68q14-5 21 8z"/></g><path d="M170 66q-12-22-22-24m24 22q0-22 8-30m21 26q-4-24-14-30m16 30q8-22 18-28m10 36q4-22 0-32m3 34q14-16 24-18" fill="none" stroke="#3f7a3d" stroke-width="5" stroke-linecap="round"/><g fill="#c8412f"><circle cx="112" cy="126" r="22"/><circle cx="152" cy="132" r="20"/></g><path d="M104 107l8 5 8-5m26 8 6 5 7-5" fill="none" stroke="#3f7a3d" stroke-width="4" stroke-linecap="round"/><circle cx="237" cy="124" r="21" fill="#7d4a7d"/><rect x="62" y="130" width="196" height="84" rx="8" fill="#b57a45"/><path d="M62 156h196M62 184h196" stroke="#8d5a2e" stroke-width="5"/><path d="M84 130v84M236 130v84" stroke="#8d5a2e" stroke-width="8"/><rect x="120" y="160" width="80" height="20" rx="4" fill="#faf6ec"/><text x="160" y="174" font-family="Georgia, serif" font-size="12" text-anchor="middle" fill="#1f3d2b">Hill Farm</text></svg>
== solve layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }
== wrong layout.css | the card has no position, so the badge goes to the corner of the whole page
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }
== wrong layout.css | cards with no space between them
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }
== tests
test('the cards are white boxes with room inside', () => {
  for (const card of $$('.card')) {
    expect(css(card, 'backgroundColor')).toBe('rgb(255, 255, 255)');
    expect(parseFloat(css(card, 'paddingLeft'))).toBeGreaterThanOrEqual(12);
    expect(parseFloat(css(card, 'borderTopWidth'))).toBeGreaterThanOrEqual(1);
    expect(parseFloat(css(card, 'borderTopLeftRadius'))).toBeGreaterThanOrEqual(4);
  }
});
test('there is space between one card and the next', () => {
  for (const group of ['.reasons', '.plans']) {
    const [a, b] = $$(group + ' .card').map((x) => rect(x));
    expect(Math.max(b.top - a.bottom, b.left - a.right)).toBeGreaterThanOrEqual(12);
  }
});
test('the badge sits on the top edge of its card', () => {
  const card = rect('.best'), badge = rect('.badge');
  expect(badge.top, 'The badge should stick out above its card').toBeLessThan(card.top);
  expect(badge.bottom, 'The badge should overlap the top edge of its own card').toBeGreaterThan(card.top);
  expect(badge.right).toBeLessThanOrEqual(card.right);
  expect(card.right - badge.right, 'Keep it near the right side').toBeLessThan(48);
});
== goal
== hint
For the groups, `display: grid` and a `gap` are enough.
== hint
The badge needs `position: absolute`, `top` and `right`. Its card, `.best`, needs `position: relative`.
== hint
`.badge { position: absolute; top: -16px; right: 16px; margin: 0; }` and then a colour, a background and some padding.
== why
`.card` is written once and used six times. When Nadia wants rounder corners, you change one line.
@end

## Room on a laptop

On a wide screen this is one very long column. From `45rem`, there's room to put things side by side.

@pic What changes from 45rem
<svg viewBox="0 0 460 250">
  <rect class="box" x="20" y="10" width="420" height="230" rx="12"/>
  <rect class="main" x="40" y="30" width="180" height="90" rx="8"/>
  <text x="130" y="80">words</text>
  <rect class="main" x="240" y="30" width="180" height="90" rx="8"/>
  <text x="340" y="80">picture</text>
  <rect class="box" x="40" y="136" width="116" height="38" rx="6"/>
  <rect class="box" x="172" y="136" width="116" height="38" rx="6"/>
  <rect class="box" x="304" y="136" width="116" height="38" rx="6"/>
  <text x="230" y="160">reasons</text>
  <rect class="box" x="40" y="186" width="116" height="38" rx="6"/>
  <rect class="box" x="172" y="186" width="116" height="38" rx="6"/>
  <rect class="box" x="304" y="186" width="116" height="38" rx="6"/>
  <text x="230" y="210">prices</text>
</svg>
== alt
On a wide screen the words and the picture sit side by side, then three reasons in a row, then three prices in a row.
@end

@web html Spread it out
Add one media query for `45rem` and up:

1. In `.hero`, the words and the picture in two columns, centred against each other.
2. The reasons in three columns, and the prices too.
== file layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field &amp; Crate</title>
    <link rel="stylesheet" href="base.css">
    <link rel="stylesheet" href="layout.css">
  </head>
  <body>
    <header class="top" id="top">
      <p class="brand">Field &amp; Crate</p>
      <nav>
        <a href="#why">Why us</a>
        <a href="#boxes">Prices</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Vegetables from Hill Farm</p>
          <h1>Picked on Thursday, at your door on Friday</h1>
          <p class="lead">A box of whatever's best this week, grown twelve miles from you.</p>
          <a class="button" href="#boxes">Choose a box</a>
        </div>
        <img src="crate.svg" alt="A wooden crate full of carrots, tomatoes and greens" width="640" height="480">
      </section>

      <section id="why">
        <h2>Why people stay</h2>
        <div class="reasons">
          <article class="card">
            <h3>One day old</h3>
            <p>It comes out of the ground on Thursday and reaches you on Friday.</p>
          </article>
          <article class="card">
            <h3>No plastic</h3>
            <p>Leave last week's crate on the step and we take it back.</p>
          </article>
          <article class="card">
            <h3>Skip any week</h3>
            <p>Going away? Send one message and pay nothing.</p>
          </article>
        </div>
      </section>

      <section id="boxes">
        <h2>Pick your box</h2>
        <div class="plans">
          <article class="card">
            <h3>Small</h3>
            <p class="price">€14</p>
            <p>Six kinds of vegetable. Good for one or two.</p>
          </article>
          <article class="card best">
            <p class="badge">Most popular</p>
            <h3>Family</h3>
            <p class="price">€22</p>
            <p>Nine kinds, and fruit when there is some.</p>
          </article>
          <article class="card">
            <h3>Big table</h3>
            <p class="price">€30</p>
            <p>Twelve kinds, for people who cook every night.</p>
          </article>
        </div>
      </section>
    </main>
  </body>
</html>
== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 0; color: #2a3326; background-color: #faf6ec; }
h1, h2, h3 { font-family: Georgia, "Times New Roman", serif; line-height: 1.15; color: #1f3d2b; margin: 0; }
h1 { font-size: clamp(2.25rem, 1.5rem + 3vw, 3.25rem); }
h2 { font-size: 1.75rem; margin-bottom: 24px; }
h3 { font-size: 1.25rem; }
p { margin: 8px 0; }
a { color: #1f3d2b; font-weight: 600; }
.brand { font-family: Georgia, "Times New Roman", serif; font-size: 1.35rem; font-weight: 700; color: #1f3d2b; margin: 0; }
.eyebrow { color: #a4471c; font-weight: 700; margin-top: 0; }
.lead { font-size: 1.2rem; color: #4d5a47; max-width: 34ch; margin-top: 16px; margin-bottom: 24px; }
.price { font-family: Georgia, "Times New Roman", serif; font-size: 2.5rem; font-weight: 700; line-height: 1.2; color: #a4471c; }
== lock crate.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 320 240"><rect width="320" height="240" fill="#dfe8cf"/><circle cx="262" cy="46" r="24" fill="#f4c65b"/><ellipse cx="160" cy="214" rx="120" ry="10" fill="#c3cfae"/><g fill="#4f8a4a"><ellipse cx="96" cy="92" rx="17" ry="38" transform="rotate(-24 96 92)"/><ellipse cx="120" cy="84" rx="15" ry="40"/><ellipse cx="142" cy="96" rx="14" ry="32" transform="rotate(24 142 96)"/></g><g fill="#e2792f"><path d="M178 132 160 68q8-12 22-6z"/><path d="M196 132 190 62q11-9 22 0z"/><path d="M214 132 222 68q14-5 21 8z"/></g><path d="M170 66q-12-22-22-24m24 22q0-22 8-30m21 26q-4-24-14-30m16 30q8-22 18-28m10 36q4-22 0-32m3 34q14-16 24-18" fill="none" stroke="#3f7a3d" stroke-width="5" stroke-linecap="round"/><g fill="#c8412f"><circle cx="112" cy="126" r="22"/><circle cx="152" cy="132" r="20"/></g><path d="M104 107l8 5 8-5m26 8 6 5 7-5" fill="none" stroke="#3f7a3d" stroke-width="4" stroke-linecap="round"/><circle cx="237" cy="124" r="21" fill="#7d4a7d"/><rect x="62" y="130" width="196" height="84" rx="8" fill="#b57a45"/><path d="M62 156h196M62 184h196" stroke="#8d5a2e" stroke-width="5"/><path d="M84 130v84M236 130v84" stroke="#8d5a2e" stroke-width="8"/><rect x="120" y="160" width="80" height="20" rx="4" fill="#faf6ec"/><text x="160" y="174" font-family="Georgia, serif" font-size="12" text-anchor="middle" fill="#1f3d2b">Hill Farm</text></svg>
== solve layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

/* room on a laptop */
@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding: 48px 0; }
  .hero img { margin-top: 0; }
  .reasons, .plans { grid-template-columns: repeat(3, 1fr); }
}
== wrong layout.css | columns with no media query, so a phone gets them too
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

.hero { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.reasons, .plans { grid-template-columns: repeat(3, 1fr); }
== wrong layout.css | the opening gets its columns and the cards are forgotten
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
}
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const fits = () => expect(document.documentElement.scrollWidth, 'Something is wider than the screen').toBeLessThanOrEqual(window.innerWidth);
const boxes = (q) => $$(q).map((x) => rect(x));
test('on a phone it is still one column', async () => {
  await size(390);
  for (const group of ['.hero > *', '.reasons > *', '.plans > *']) {
    const [a, b] = boxes(group);
    expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  }
  await waitFor(() => expect($('img').naturalWidth).toBeGreaterThan(0));
  fits();
});
test('on a wide screen the picture is beside the words', async () => {
  await size(1000);
  const [words, picture] = boxes('.hero > *');
  expect(picture.left).toBeGreaterThanOrEqual(words.right);
});
test('on a wide screen the cards stand in threes', async () => {
  await size(1000);
  for (const group of ['.reasons > *', '.plans > *']) {
    const [a, b, c] = boxes(group);
    expect(Math.abs(a.top - c.top)).toBeLessThan(2);
    expect(b.left).toBeGreaterThanOrEqual(a.right);
    expect(c.left).toBeGreaterThanOrEqual(b.right);
  }
  fits();
});
== goal
== hint
Everything goes inside `@media (min-width: 45rem) { }`, at the end of the file.
== hint
`.hero` becomes a grid with `grid-template-columns: 1fr 1fr` and `align-items: center`.
== hint
One rule does both card groups: `.reasons, .plans { grid-template-columns: repeat(3, 1fr); }`
== why
You didn't touch a single phone rule. The media query only adds columns where they fit.
@end

## The last two things

Nadia has read it on her phone. She wants the header to stay in view while people scroll, so the prices are always one tap away. And the page needs an ending, with her address.

@pic The page scrolls, the header stays
<svg viewBox="0 0 440 270">
  <rect class="box" x="130" y="10" width="180" height="250" rx="16"/>
  <rect class="mark" x="142" y="24" width="156" height="36" rx="6"/>
  <text x="220" y="47">header</text>
  <rect class="box" x="142" y="72" width="156" height="120" rx="6"/>
  <text x="220" y="137">cards</text>
  <rect class="main" x="142" y="204" width="156" height="44" rx="6"/>
  <text x="220" y="231">footer</text>
  <path d="M350 180V100"/>
  <path class="solid" d="M342 100l8-12 8 12z"/>
  <text x="386" y="145">scroll</text>
</svg>
== alt
A phone with the header fixed at the top. The cards and the footer move up underneath it as you scroll.
@end

@web html A header that stays, and a footer
1. In `index.html`, after `</main>`, add a `footer` with a paragraph, "Field & Crate, 7 Mill Lane. Deliveries on Fridays.", and a link "Back to top" to `#top`.
2. Make `.top` stick to the top of the window. Give it the page's colour, `#faf6ec`, and keep it above everything that scrolls under it.
3. Give the footer a dark green background, `#1f3d2b`, with light words.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field &amp; Crate</title>
    <link rel="stylesheet" href="base.css">
    <link rel="stylesheet" href="layout.css">
  </head>
  <body>
    <header class="top" id="top">
      <p class="brand">Field &amp; Crate</p>
      <nav>
        <a href="#why">Why us</a>
        <a href="#boxes">Prices</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Vegetables from Hill Farm</p>
          <h1>Picked on Thursday, at your door on Friday</h1>
          <p class="lead">A box of whatever's best this week, grown twelve miles from you.</p>
          <a class="button" href="#boxes">Choose a box</a>
        </div>
        <img src="crate.svg" alt="A wooden crate full of carrots, tomatoes and greens" width="640" height="480">
      </section>

      <section id="why">
        <h2>Why people stay</h2>
        <div class="reasons">
          <article class="card">
            <h3>One day old</h3>
            <p>It comes out of the ground on Thursday and reaches you on Friday.</p>
          </article>
          <article class="card">
            <h3>No plastic</h3>
            <p>Leave last week's crate on the step and we take it back.</p>
          </article>
          <article class="card">
            <h3>Skip any week</h3>
            <p>Going away? Send one message and pay nothing.</p>
          </article>
        </div>
      </section>

      <section id="boxes">
        <h2>Pick your box</h2>
        <div class="plans">
          <article class="card">
            <h3>Small</h3>
            <p class="price">€14</p>
            <p>Six kinds of vegetable. Good for one or two.</p>
          </article>
          <article class="card best">
            <p class="badge">Most popular</p>
            <h3>Family</h3>
            <p class="price">€22</p>
            <p>Nine kinds, and fruit when there is some.</p>
          </article>
          <article class="card">
            <h3>Big table</h3>
            <p class="price">€30</p>
            <p>Twelve kinds, for people who cook every night.</p>
          </article>
        </div>
      </section>
    </main>
  </body>
</html>
== file layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

/* room on a laptop */
@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding: 48px 0; }
  .hero img { margin-top: 0; }
  .reasons, .plans { grid-template-columns: repeat(3, 1fr); }
}

== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.6; margin: 0; color: #2a3326; background-color: #faf6ec; }
h1, h2, h3 { font-family: Georgia, "Times New Roman", serif; line-height: 1.15; color: #1f3d2b; margin: 0; }
h1 { font-size: clamp(2.25rem, 1.5rem + 3vw, 3.25rem); }
h2 { font-size: 1.75rem; margin-bottom: 24px; }
h3 { font-size: 1.25rem; }
p { margin: 8px 0; }
a { color: #1f3d2b; font-weight: 600; }
.brand { font-family: Georgia, "Times New Roman", serif; font-size: 1.35rem; font-weight: 700; color: #1f3d2b; margin: 0; }
.eyebrow { color: #a4471c; font-weight: 700; margin-top: 0; }
.lead { font-size: 1.2rem; color: #4d5a47; max-width: 34ch; margin-top: 16px; margin-bottom: 24px; }
.price { font-family: Georgia, "Times New Roman", serif; font-size: 2.5rem; font-weight: 700; line-height: 1.2; color: #a4471c; }
== lock crate.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 320 240"><rect width="320" height="240" fill="#dfe8cf"/><circle cx="262" cy="46" r="24" fill="#f4c65b"/><ellipse cx="160" cy="214" rx="120" ry="10" fill="#c3cfae"/><g fill="#4f8a4a"><ellipse cx="96" cy="92" rx="17" ry="38" transform="rotate(-24 96 92)"/><ellipse cx="120" cy="84" rx="15" ry="40"/><ellipse cx="142" cy="96" rx="14" ry="32" transform="rotate(24 142 96)"/></g><g fill="#e2792f"><path d="M178 132 160 68q8-12 22-6z"/><path d="M196 132 190 62q11-9 22 0z"/><path d="M214 132 222 68q14-5 21 8z"/></g><path d="M170 66q-12-22-22-24m24 22q0-22 8-30m21 26q-4-24-14-30m16 30q8-22 18-28m10 36q4-22 0-32m3 34q14-16 24-18" fill="none" stroke="#3f7a3d" stroke-width="5" stroke-linecap="round"/><g fill="#c8412f"><circle cx="112" cy="126" r="22"/><circle cx="152" cy="132" r="20"/></g><path d="M104 107l8 5 8-5m26 8 6 5 7-5" fill="none" stroke="#3f7a3d" stroke-width="4" stroke-linecap="round"/><circle cx="237" cy="124" r="21" fill="#7d4a7d"/><rect x="62" y="130" width="196" height="84" rx="8" fill="#b57a45"/><path d="M62 156h196M62 184h196" stroke="#8d5a2e" stroke-width="5"/><path d="M84 130v84M236 130v84" stroke="#8d5a2e" stroke-width="8"/><rect x="120" y="160" width="80" height="20" rx="4" fill="#faf6ec"/><text x="160" y="174" font-family="Georgia, serif" font-size="12" text-anchor="middle" fill="#1f3d2b">Hill Farm</text></svg>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field &amp; Crate</title>
    <link rel="stylesheet" href="base.css">
    <link rel="stylesheet" href="layout.css">
  </head>
  <body>
    <header class="top" id="top">
      <p class="brand">Field &amp; Crate</p>
      <nav>
        <a href="#why">Why us</a>
        <a href="#boxes">Prices</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Vegetables from Hill Farm</p>
          <h1>Picked on Thursday, at your door on Friday</h1>
          <p class="lead">A box of whatever's best this week, grown twelve miles from you.</p>
          <a class="button" href="#boxes">Choose a box</a>
        </div>
        <img src="crate.svg" alt="A wooden crate full of carrots, tomatoes and greens" width="640" height="480">
      </section>

      <section id="why">
        <h2>Why people stay</h2>
        <div class="reasons">
          <article class="card">
            <h3>One day old</h3>
            <p>It comes out of the ground on Thursday and reaches you on Friday.</p>
          </article>
          <article class="card">
            <h3>No plastic</h3>
            <p>Leave last week's crate on the step and we take it back.</p>
          </article>
          <article class="card">
            <h3>Skip any week</h3>
            <p>Going away? Send one message and pay nothing.</p>
          </article>
        </div>
      </section>

      <section id="boxes">
        <h2>Pick your box</h2>
        <div class="plans">
          <article class="card">
            <h3>Small</h3>
            <p class="price">€14</p>
            <p>Six kinds of vegetable. Good for one or two.</p>
          </article>
          <article class="card best">
            <p class="badge">Most popular</p>
            <h3>Family</h3>
            <p class="price">€22</p>
            <p>Nine kinds, and fruit when there is some.</p>
          </article>
          <article class="card">
            <h3>Big table</h3>
            <p class="price">€30</p>
            <p>Twelve kinds, for people who cook every night.</p>
          </article>
        </div>
      </section>
    </main>

    <footer>
      <p>Field &amp; Crate, 7 Mill Lane. Deliveries on Fridays.</p>
      <a href="#top">Back to top</a>
    </footer>
  </body>
</html>
== solve layout.css
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

/* room on a laptop */
@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding: 48px 0; }
  .hero img { margin-top: 0; }
  .reasons, .plans { grid-template-columns: repeat(3, 1fr); }
}

/* the header stays, and the footer */
.top { position: sticky; top: 0; z-index: 1; background-color: #faf6ec; }
footer { margin-top: 32px; padding: 32px 20px; text-align: center; color: #faf6ec; background-color: #1f3d2b; }
footer a { display: inline-block; padding: 12px; color: #faf6ec; }
== wrong layout.css | no z-index, so the badge slides over the header
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

/* room on a laptop */
@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding: 48px 0; }
  .hero img { margin-top: 0; }
  .reasons, .plans { grid-template-columns: repeat(3, 1fr); }
}

/* the header stays, and the footer */
.top { position: sticky; top: 0; background-color: #faf6ec; }
footer { margin-top: 32px; padding: 32px 20px; text-align: center; color: #faf6ec; background-color: #1f3d2b; }
footer a { display: inline-block; padding: 12px; color: #faf6ec; }
== wrong layout.css | the footer link keeps its dark green on dark green
/* the top of the page */
.top, main { max-width: 64rem; margin: 0 auto; padding: 0 20px; }
.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 20px; }
nav { display: flex; gap: 24px; }
nav a { display: inline-block; padding: 12px 0; text-decoration: none; }

.hero { padding: 32px 0; }
.button { display: inline-block; padding: 14px 28px; border-radius: 40px; color: white; background-color: #1f3d2b; text-decoration: none; }
.hero img { display: block; max-width: 100%; height: auto; margin-top: 32px; border-radius: 24px; }

/* reasons and prices */
section { padding: 32px 0; }
.reasons, .plans { display: grid; gap: 20px; }
.card { background-color: white; border: 1px solid #e8dfc8; border-radius: 16px; padding: 24px; }
.best { position: relative; border: 2px solid #a4471c; }
.badge { position: absolute; top: -16px; right: 16px; margin: 0; padding: 2px 14px; border-radius: 40px; font-size: 0.85rem; font-weight: 700; color: white; background-color: #a4471c; }

/* room on a laptop */
@media (min-width: 45rem) {
  .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px; padding: 48px 0; }
  .hero img { margin-top: 0; }
  .reasons, .plans { grid-template-columns: repeat(3, 1fr); }
}

/* the header stays, and the footer */
.top { position: sticky; top: 0; z-index: 1; background-color: #faf6ec; }
footer { margin-top: 32px; padding: 32px 20px; text-align: center; color: #faf6ec; background-color: #1f3d2b; }

== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const fits = () => expect(document.documentElement.scrollWidth, 'Something is wider than the screen').toBeLessThanOrEqual(window.innerWidth);
test('the footer has the address and a way back up', () => {
  const footer = $('footer');
  expect(footer, 'Add a footer after </main>').toBeTruthy();
  expect(footer).toHaveTextContent('7 Mill Lane');
  expect(within(footer).getByRole('link', { name: /back to top/i })).toHaveAttribute('href', '#top');
});
test('the footer is light on dark green', () => {
  expect(css('footer', 'backgroundColor')).toBe('rgb(31, 61, 43)');
  for (const q of ['footer p', 'footer a']) {
    const [r, g, b] = css(q, 'color').match(/\d+/g).map(Number);
    expect(r + g + b, 'The words in the footer need a light colour, the link too').toBeGreaterThan(500);
  }
});
test('the header stays at the top while you scroll', async () => {
  await size(390);
  window.scrollTo(0, 600);
  await waitFor(() => expect(window.scrollY).toBeGreaterThan(300));
  expect(Math.abs(rect('.top').top), 'The header scrolled away').toBeLessThan(2);
});
test('cards and badge pass under the header', async () => {
  await viewport(390, 400);
  await waitFor(() => expect(window.innerHeight).toBe(400));
  const badge = $('.badge');
  window.scrollTo(0, window.scrollY + badge.getBoundingClientRect().top - 20);
  await frame();
  const r = badge.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  expect(hit.closest('.top'), 'The badge is drawn over the header').toBeTruthy();
  expect(css('.top', 'backgroundColor')).toBe('rgb(250, 246, 236)');
});
== goal
== hint
The header needs `position: sticky`, `top: 0` and a `background-color`, or you'd read the page through it.
== hint
The badge is positioned too, and it comes later in the page, so it's drawn on top. Give `.top` a `z-index: 1`.
== hint
`footer a` needs its own `color`, because the rule for `a` in `base.css` makes links dark green.
== why
That's a whole page: it introduces Nadia's boxes, shows the prices and works on a leaflet reader's phone. Send her the picture.
@end

@ask
? Why did Nadia's button only need to be a link?
It takes people to another place, here further down the same page. That's what a link does. A `button` element is for doing something, such as sending a form.
? Would a real landing page need more than this?
Often a little more: a way to order, and a way to reach the person. Your next lessons are about forms, which is how an order gets to Nadia.
? Should the colours and the layout go in one style sheet?
They can. Two style sheets made sense here because one person chose the look and another built the layout. On your own site, do what helps you find things.
@end

@card What does a landing page do? :: It introduces one thing and asks the visitor to do one thing.
@card A badge slides over your sticky header. Why, and what fixes it? :: Both are positioned and the badge comes later in the page. Give the header <code>z-index: 1</code>.
