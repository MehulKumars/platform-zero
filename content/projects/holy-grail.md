---
kind: challenge
title: Holy grail layout
pitch: Header, footer and three columns that fold into one on a phone. The old interview favourite.
line: web
kit: html
level: 1
hours: 0.5
skills: grid, responsive layout, semantic HTML
needs: web/grid, web/responsive
stretch: Keep the header in view while the page scrolls, without it covering headings you jump to; On a phone, show the main text before the links, and explain what that does to keyboard order
---
Noor looks after the website of a village library. "Menu on the left, news in the middle, opening hours on the right, and the address line at the bottom of the window even on a quiet week. Most people read it on their phones, where three columns would be hopeless."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Alder Lane Library</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>Alder Lane Library</header>
  <nav aria-label="Main">
    <ul>
      <li><a href="#news">News</a></li>
      <li><a href="#events">Events</a></li>
      <li><a href="#join">Join</a></li>
    </ul>
  </nav>
  <main>
    <h1 id="news">News</h1>
    <p>The reading room is open again after painting.</p>
    <p>Renew online with this address:</p>
    <pre>https://catalogue.alderlane.example/account/loans/renew?card=YOUR-CARD-NUMBER&amp;all=true</pre>
  </main>
  <aside aria-label="Opening hours">
    <h2>Open</h2>
    <p>Tuesday to Saturday, 10 to 5.</p>
  </aside>
  <footer>4 Alder Lane. Ring the side bell for step-free entry.</footer>
</body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; }
header, footer { padding: 1rem 1.25rem; background: #27445c; color: #fff; }
header { font-size: 1.25rem; font-weight: 600; }
nav, main, aside { padding: 1rem 1.25rem; }
nav { background: #eef1ee; }
nav ul { list-style: none; margin: 0; padding: 0; }
nav a { display: inline-block; padding: 0.35rem 0; color: #1f5f99; }
aside { background: #f3eee3; }
h1, h2 { margin: 0 0 0.5rem; line-height: 1.25; }
pre { overflow-x: auto; background: #fff; border: 1px solid #d9d5ce; border-radius: 0.4rem; padding: 0.75rem; }
@end

@milestone Lay out the page
You can do all of it in `style.css`. The Goal tab shows what Noor has in mind.

- On a wide screen the header and footer span the page. Between them, `nav`, `main` and `aside` sit side by side, in that order.
- The two side columns are between 10rem and 16rem wide. `main` takes the rest.
- On a short page the footer sits at the bottom of the window. On a long page it comes after the content.
- Below 40rem everything is one column, in the order header, nav, main, aside, footer.
- The page never scrolls sideways. A long line in the `pre` scrolls inside its own box.
== goal
== tests
const box = (s) => rect(s);
const noSideScroll = (w) => expect(document.documentElement.scrollWidth, 'The page scrolls sideways').toBeLessThanOrEqual(w);
test('header and footer span the whole width', () => {
  expect(box('header').width).toBeGreaterThanOrEqual(1000);
  expect(box('footer').width).toBeGreaterThanOrEqual(1000);
});
test('nav, main and aside stand side by side between them', () => {
  const [h, n, m, a, f] = ['header', 'nav', 'main', 'aside', 'footer'].map(box);
  expect(Math.abs(n.top - m.top)).toBeLessThan(2);
  expect(Math.abs(a.top - m.top)).toBeLessThan(2);
  expect(n.right).toBeLessThanOrEqual(m.left + 1);
  expect(m.right).toBeLessThanOrEqual(a.left + 1);
  expect(n.top).toBeGreaterThanOrEqual(h.bottom - 1);
  expect(f.top).toBeGreaterThanOrEqual(m.bottom - 1);
});
test('side columns are 10rem to 16rem, and main gets the rest', () => {
  for (const s of ['nav', 'aside']) {
    expect(box(s).width).toBeGreaterThanOrEqual(159);
    expect(box(s).width).toBeLessThanOrEqual(257);
  }
  expect(box('main').width).toBeGreaterThan(450);
});
test('the long address does not push the page wider', () => {
  noSideScroll(1024);
  expect(box('aside').right).toBeLessThanOrEqual(1025);
});
test('on a short page the footer sits at the bottom of the window', async () => {
  await viewport(1024, 900);
  expect(box('footer').bottom).toBeGreaterThanOrEqual(875);
  expect(box('footer').bottom).toBeLessThanOrEqual(901);
});
test('on a long page the footer comes after the content', () => {
  $('main').insertAdjacentHTML('beforeend', '<p>Another notice.</p>'.repeat(60));
  expect(box('footer').top).toBeGreaterThanOrEqual(box('main').bottom - 1);
  expect(box('footer').top).toBeGreaterThan(768);
  expect(box('main').bottom).toBeGreaterThanOrEqual($('main p:last-child').getBoundingClientRect().bottom - 1);
});
test('on a phone everything is one column, in order', async () => {
  await viewport(390);
  const all = ['header', 'nav', 'main', 'aside', 'footer'].map(box);
  for (const b of all) expect(b.width).toBeGreaterThanOrEqual(340);
  for (let i = 1; i < all.length; i++) expect(all[i].top).toBeGreaterThanOrEqual(all[i - 1].bottom - 1);
  noSideScroll(390);
});
== hint
Make `body` a grid at least as tall as the window: `min-height: 100vh`, with no body margin.
== hint
`grid-template-areas` lets you draw the layout in words, then redraw it inside one media query. Give the middle row `1fr` so it soaks up spare height.
== hint
If the long address widens the page, the middle column is refusing to shrink below its content. Write `minmax(0, 1fr)` where you wrote `1fr`.
== solve style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; }
header, footer { padding: 1rem 1.25rem; background: #27445c; color: #fff; }
header { font-size: 1.25rem; font-weight: 600; }
nav, main, aside { padding: 1rem 1.25rem; }
nav { background: #eef1ee; }
nav ul { list-style: none; margin: 0; padding: 0; }
nav a { display: inline-block; padding: 0.35rem 0; color: #1f5f99; }
aside { background: #f3eee3; }
h1, h2 { margin: 0 0 0.5rem; line-height: 1.25; }
pre { overflow-x: auto; background: #fff; border: 1px solid #d9d5ce; border-radius: 0.4rem; padding: 0.75rem; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  grid-template-columns: 12rem minmax(0, 1fr) 14rem;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header header"
    "nav    main   aside"
    "footer footer footer";
}
header { grid-area: header; }
nav { grid-area: nav; }
main { grid-area: main; }
aside { grid-area: aside; }
footer { grid-area: footer; }

@media (max-width: 40rem) {
  body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto 1fr auto auto;
    grid-template-areas: "header" "nav" "main" "aside" "footer";
  }
}
== wrong style.css | writing 1fr for the middle column, which will not shrink below the longest line inside it
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; margin: 0; min-height: 100vh; display: grid; grid-template-columns: 12rem 1fr 14rem; grid-template-rows: auto 1fr auto; }
header, footer { grid-column: 1 / -1; padding: 1rem 1.25rem; background: #27445c; color: #fff; }
nav, main, aside { padding: 1rem 1.25rem; }
pre { overflow-x: auto; }
@media (max-width: 40rem) {
  body { grid-template-columns: 1fr; grid-template-rows: auto auto 1fr auto auto; }
}
== wrong style.css | fixing the footer to the window, so it covers the end of a long page
body { font-family: system-ui, sans-serif; margin: 0; display: grid; grid-template-columns: 12rem minmax(0, 1fr) 14rem; }
header, footer { grid-column: 1 / -1; padding: 1rem 1.25rem; background: #27445c; color: #fff; }
footer { position: fixed; bottom: 0; left: 0; right: 0; }
nav, main, aside { padding: 1rem 1.25rem; }
pre { overflow-x: auto; }
@media (max-width: 40rem) {
  body { grid-template-columns: minmax(0, 1fr); }
  footer { position: static; }
}
== why
It's old, and it still sorts candidates, because each rule tests something different. The sticky footer asks whether you know `min-height` and a `1fr` row. The long address asks whether you know that a `1fr` track has an automatic minimum as wide as its content, which is the bug behind most phone pages that wobble sideways. Keeping the source order the same as the visual order is worth saying out loud: the keyboard follows the HTML, not the grid.
@end
