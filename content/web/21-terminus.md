---
title: "Terminus: a site for a real place"
goal: Build a small site that's clear, responsive and usable by everyone.
min: 45
needs: web/cascade, web/flow, web/positioning, web/responsive, web/tokens, web/motion, web/modern-css, web/access
capstone: yes
---
This is the last lesson, and nothing in it is new. The job is to make choices in the right order, which no single lesson asked of you.

@walk text From a poster to an outline
A different job first, to show the method: a poster for a village blood donation day. It has a big red drop, "GIVE BLOOD" in huge letters, a sponsor's logo, a date, a church hall, "ages 18 and over" and "book online".
== step
| row Questions: Is it for me? | When and where? | What do I do?
Start with the reader, not the poster. Write what a visitor needs to find out, in the order they'd ask.
== step
| row Page: h1 Give blood | date and place | who can give | Book a slot
Each question gets its answer, high to low. The huge slogan becomes the `h1`, and the date and place sit right under it as text a phone can read aloud and copy into a map.
== step
| row Page: h1 Give blood | date and place | who can give | Book a slot | sponsor
| ask: Where does the sponsor's logo go? :: after what visitors came for | at the very top, as on the poster | nowhere, sponsors can't be on a website
The sponsor matters to the organisers, so it stays. It answers none of the visitor's questions, so it goes last.
== step
| row Page: h1 Give blood | date and place | who can give | Book a slot | sponsor
The red drop is decoration and gets `alt=""`. Only now is it time to choose elements, and only after that to write CSS.
@end

@why Why content comes before looks
A phone shows one narrow column, so the order of your HTML **is** the design that most visitors get, and it's also what speech reads and Tab follows. Settle it first and the rest is adjustment. Style first and you end up moving boxes around with CSS, where reading order and screen order drift apart.
@end

## The job

The Fern Street Repair Café fixes broken things on the second Saturday of the month. Their whole website is a photo of a poster. People ring the volunteers to ask when to come.

@sort A visitor is on their phone, holding a broken lamp. What do they need first?
== buckets
Top of the page
Further down
Leave it out
== items
1 When and where it happens | The question behind most of those phone calls.
1 That repairs are free and done with volunteers | It tells them whether this is for them.
2 What can and can't be repaired | Needed before they set out, after they know what this is.
2 A way to book a slot | The action, once they've decided.
3 A welcome message from the chair filling the first screen | It pushes what people came for out of sight.
3 A video that plays by itself | It costs data and attention, and answers nothing.
== why
Order the content before you style it. On a phone, order is most of the design.
@end

You'll build their site in three steps: structure, then looks, then booking. Each step starts from a finished version of the one before, so you can try them on different days. Before you start a step, decide what you'd check by hand when it's done.

@web html Step 1: give it a structure
The committee sent their text as a heap of `div`s. Turn it into a page. Set the language and a title. Add a header with the name and a `nav` of three links, a `main` with one `h1`, an `h2` for each of "When we're open", "What we fix" and "Find us", a table with column headings for the dates and a footer with the address. Describe the picture. Make the very first Tab stop a "Skip to content" link.
== file index.html
<!doctype html>
<html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="style.css">
<div>Fern Street Repair Café</div>
<div>When we're open · What we fix · Find us</div>
<div>Don't bin it. Bring it.</div>
<div>Volunteers help you repair what's broken, for free.</div>
<img src="tools.svg">
<div>When we're open</div>
<div>9 January 2027, 10:00 to 13:00<br>13 February 2027, 10:00 to 13:00<br>13 March 2027, 10:00 to 13:00</div>
<div>What we fix</div>
<div>Lamps and kettles</div>
<div>Clothes and bags</div>
<div>Bikes</div>
<div>Find us</div>
<div>Community hall, 14 Fern Street</div>
</html>
== file style.css
body { font: 1rem/1.6 system-ui; }
== lock tools.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#dfe8e2"/><circle cx="190" cy="150" r="70" fill="none" stroke="#2f6b4f" stroke-width="22"/><rect x="250" y="138" width="180" height="24" rx="12" fill="#2f6b4f"/><rect x="420" y="90" width="90" height="120" rx="14" fill="#8a5a2b"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <img src="tools.svg" alt="A spanner beside a wooden toolbox" width="640" height="300">
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
</html>
== solve style.css
body { font: 1rem/1.6 system-ui; }
img { max-width: 100%; height: auto; }
== wrong index.html | headings picked for their size, so a level is skipped
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <img src="tools.svg" alt="A spanner beside a wooden toolbox" width="640" height="300">
  <section id="dates">
    <h3>When we're open</h3>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
</html>
== wrong index.html | no way to skip the menu
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <img src="tools.svg" alt="A spanner beside a wooden toolbox" width="640" height="300">
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
</html>
== tests
test('the page says its language and has a title', () => {
  expect(document.documentElement.lang).toBeTruthy();
  expect(document.title.trim().length).toBeGreaterThan(5);
});
test('header, navigation, main and footer are real elements', () => {
  for (const tag of ['header', 'nav', 'main', 'footer']) expect($$(tag), `The page needs one <${tag}>`).toHaveLength(1);
});
test('every link in the navigation goes somewhere on the page', () => {
  const links = $$('nav a');
  expect(links.length).toBeGreaterThanOrEqual(3);
  for (const a of links) expect(document.querySelector(a.getAttribute('href')), `Nothing has the address ${a.getAttribute('href')}`).toBeTruthy();
});
test('one level 1 heading, and no level is skipped', () => {
  expect($$('h1')).toHaveLength(1);
  const levels = $$('h1, h2, h3, h4').map((h) => Number(h.tagName[1]));
  expect(levels.filter((l) => l === 2).length).toBeGreaterThanOrEqual(3);
  levels.forEach((l, i) => expect(l - (levels[i - 1] || 0)).toBeLessThanOrEqual(1));
});
test('the dates are a table with column headings', () => {
  const rows = $$('table tr');
  expect(rows.length).toBeGreaterThanOrEqual(4);
  expect(rows[0].querySelectorAll('th').length, 'The first row names the columns').toBeGreaterThanOrEqual(2);
  expect($$('table th, table td').length).toBeGreaterThanOrEqual(8);
});
test('the picture is described', () => {
  const alt = $('img').getAttribute('alt') || '';
  expect(alt.trim().split(/\s+/).length, 'Say what the picture shows, in a few words').toBeGreaterThanOrEqual(2);
});
test('the first Tab offers a way past the menu', async () => {
  await user.tab();
  const href = document.activeElement.getAttribute('href') || '';
  expect(href.startsWith('#'), 'The first stop should be a link to the main content').toBe(true);
  const to = document.querySelector(href);
  expect(to === $('main') || !!to?.contains($('h1')), 'The skip link should land on the main content').toBe(true);
});
== hint
Start with `<html lang="en">` and a `<title>`. Then wrap the parts: `header`, `nav`, `main id="main"`, `footer`.
== hint
Each link needs a matching `id`: `<a href="#dates">` goes to `<section id="dates">`.
== hint
The skip link is `<a href="#main">Skip to content</a>`, before the header.
== why
Nothing looks much different, and everything works better: search engines get an outline, screen reader users can jump around, and your CSS has something to hold on to.
@end

@web html Step 2: make it look right everywhere
Now write the styles, phone first. The committee wants: an `--accent` token for links, light and dark themes with `light-dark()` that follow the reader's system, a headline that scales, readable line lengths, and the three `.fixes` cards stacked on a phone and side by side on a laptop. Phones should get the square drawing, `tools-square.svg`, and screens from 36rem up the wide `tools.svg`. On paper, hide the menu and skip link and print dark on white.
== file style.css
body { font: 1rem/1.6 system-ui; }
== file index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <img src="tools.svg" alt="A spanner beside a wooden toolbox" width="640" height="300">
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<script src="preview.js"></script>
</html>
== lock preview.js
// The practice window can't load a picture named in srcset. This does it for you.
// A real website doesn't need this file.
const wide = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#dfe8e2"/><circle cx="190" cy="150" r="70" fill="none" stroke="#2f6b4f" stroke-width="22"/><rect x="250" y="138" width="180" height="24" rx="12" fill="#2f6b4f"/><rect x="420" y="90" width="90" height="120" rx="14" fill="#8a5a2b"/></svg>';
for (const source of document.querySelectorAll('source')) {
  if (source.getAttribute('srcset') === 'tools.svg') source.srcset = 'data:image/svg+xml,' + encodeURIComponent(wide);
}
== lock tools.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#dfe8e2"/><circle cx="190" cy="150" r="70" fill="none" stroke="#2f6b4f" stroke-width="22"/><rect x="250" y="138" width="180" height="24" rx="12" fill="#2f6b4f"/><rect x="420" y="90" width="90" height="120" rx="14" fill="#8a5a2b"/></svg>
== lock tools-square.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect width="300" height="300" fill="#dfe8e2"/><circle cx="105" cy="120" r="55" fill="none" stroke="#2f6b4f" stroke-width="20"/><rect x="150" y="110" width="110" height="22" rx="11" fill="#2f6b4f"/><rect x="100" y="185" width="100" height="80" rx="14" fill="#8a5a2b"/></svg>
== solve style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}
== solve index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <picture>
    <source media="(width >= 36rem)" srcset="tools.svg" width="640" height="300">
    <img src="tools-square.svg" alt="A spanner beside a wooden toolbox" width="300" height="300">
  </picture>
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<script src="preview.js"></script>
</html>
== wrong style.css | a fixed width, so phones scroll sideways
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}
== wrong style.css | only the background changes in the dark theme
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: #1f2a24;
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}
== wrong style.css | print only hides the menu, so a dark theme prints pale text or dark cards
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  body { background: white; color: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}
== wrong index.html | the two pictures are the wrong way round
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <picture>
    <source media="(width < 36rem)" srcset="tools.svg" width="640" height="300">
    <img src="tools-square.svg" alt="A spanner beside a wooden toolbox" width="300" height="300">
  </picture>
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<script src="preview.js"></script>
</html>
== goal
== tests
const rgb = (colour) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = colour; c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data];
};
const lum = (colour) => {
  const [r, g, b] = rgb(colour).slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const behind = (el) => {
  for (let x = el; x; x = x.parentElement) if (rgb(css(x, 'backgroundColor'))[3] > 0) return css(x, 'backgroundColor');
  return 'white';
};
const ratio = (el) => { const [hi, lo] = [lum(css(el, 'color')), lum(behind(el))].sort((a, b) => b - a); return (hi + 0.05) / (lo + 0.05); };
// Turns the reader's system setting to light or dark, for this check.
const theme = (name, rules = [...document.styleSheets].flatMap((s) => [...s.cssRules])) => {
  for (const r of rules) {
    if (r.style && r.style.colorScheme === 'light dark') r.style.colorScheme = name;
    if (r.media && r.media.mediaText.includes('prefers-color-scheme')) r.media.mediaText = r.media.mediaText.includes(name) ? 'all' : 'not all';
    if (r.cssRules) theme(name, [...r.cssRules]);
  }
};
// Shows the page as it would be printed.
const print = () => {
  for (const s of document.styleSheets) for (const r of s.cssRules) if (r.media && r.media.mediaText.includes('print')) r.media.mediaText = 'all';
};
// Waits until the resize has really happened.
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
test('nothing scrolls sideways from 320px to 1280px', async () => {
  for (const w of [320, 390, 768, 1280]) {
    await size(w);
    expect(document.documentElement.scrollWidth, `Too wide at ${w}px`).toBeLessThanOrEqual(window.innerWidth);
  }
});
test('lines stay readable on a wide screen', async () => {
  await size(1280);
  expect(rect('main p').width).toBeLessThanOrEqual(800);
});
test('the three things we fix stack on a phone and sit together when wide', async () => {
  const tops = () => $$('.fixes li').map((li) => Math.round(li.getBoundingClientRect().top));
  await size(360);
  expect(new Set(tops()).size).toBe(3);
  await size(1024);
  expect(new Set(tops()).size).toBe(1);
});
test('the headline is bigger on a wide screen', async () => {
  await size(360);
  const small = parseFloat(css('h1', 'fontSize'));
  await size(1280);
  expect(parseFloat(css('h1', 'fontSize'))).toBeGreaterThan(small);
});
test('one --accent token colours the links', () => {
  expect(css('html', '--accent')).not.toBe('');
  document.documentElement.style.setProperty('--accent', 'rgb(150, 20, 90)');
  expect(css('nav a', 'color')).toBe('rgb(150, 20, 90)');
});
test('light theme: light page, readable text and links', () => {
  theme('light');
  expect(lum(behind($('main p')))).toBeGreaterThan(0.6);
  expect(ratio($('main p'))).toBeGreaterThanOrEqual(4.5);
  expect(ratio($('nav a'))).toBeGreaterThanOrEqual(4.5);
});
test('dark theme: dark page, readable text and links', () => {
  theme('dark');
  expect(lum(behind($('main p')))).toBeLessThan(0.1);
  expect(ratio($('main p'))).toBeGreaterThanOrEqual(4.5);
  expect(ratio($('nav a'))).toBeGreaterThanOrEqual(4.5);
});
test('phones get the square drawing and wide screens the wide one', async () => {
  await size(360);
  await waitFor(() => expect($('img').naturalWidth).toBe(300));
  await size(1024);
  await waitFor(() => expect($('img').naturalWidth).toBe(640));
});
test('on paper there is no menu and no skip link', () => {
  print();
  expect(css('nav', 'display')).toBe('none');
  expect(css('.skip', 'display')).toBe('none');
});
test('it prints dark on white, even from the dark theme', () => {
  theme('dark');
  print();
  for (const el of [$('main p'), $('h1'), $('.fixes li')]) {
    expect(lum(behind(el))).toBeGreaterThan(0.85);
    expect(ratio(el)).toBeGreaterThanOrEqual(7);
  }
});
== hint
Start with tokens on `:root`: `color-scheme: light dark;` and pairs such as `--bg: light-dark(#fbfaf7, #17201b);`.
== hint
`header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }` handles the line length. `img { max-width: 100%; height: auto; }` handles the picture.
== hint
For the cards, a grid with no columns, then three inside `@media (min-width: 36rem)`.
== hint
In `picture`, the `img` is the phone version and a `source` with `media="(width >= 36rem)"` comes before it. Printing goes in `@media print`.
== hint
Your colours are tokens, so inside `@media print` you only need to give the tokens new values.
== why
Your colours, sizes and breakpoint are all in one short file. A rebrand is now a change to a few tokens, and a redesign doesn't need the HTML touched.
@end

@web html Step 3: take bookings
Fill in the form with three required fields labelled "Your name", "Email" and "What's broken?", and a "Book a slot" button. Browsers should be able to fill in the name and email, and the email field should check its shape. `app.js` already shows the dialog. Add a "What can't you fix?" button that opens a popover. Make the controls comfortable to hit (44px high) with a visible focus ring, and give the main button a small, gentle movement, made with a transition that's switched off for people who ask for less motion.
== file index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <picture>
    <source media="(width >= 36rem)" srcset="tools.svg" width="640" height="300">
    <img src="tools-square.svg" alt="A spanner beside a wooden toolbox" width="300" height="300">
  </picture>
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
  <section id="book">
    <h2>Book a slot</h2>
    <form id="booking">
      <!-- your fields and button -->
    </form>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<dialog id="thanks" aria-labelledby="thanks-title">
  <h2 id="thanks-title">You're booked in</h2>
  <p>Bring the item and any spare parts you have.</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
<script src="app.js"></script>
<script src="preview.js"></script>
</html>
== file style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}
== lock app.js
const form = document.querySelector('#booking');
const thanks = document.querySelector('#thanks');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  thanks.showModal();
});
== lock preview.js
// The practice window can't load a picture named in srcset. This does it for you.
// A real website doesn't need this file.
const wide = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#dfe8e2"/><circle cx="190" cy="150" r="70" fill="none" stroke="#2f6b4f" stroke-width="22"/><rect x="250" y="138" width="180" height="24" rx="12" fill="#2f6b4f"/><rect x="420" y="90" width="90" height="120" rx="14" fill="#8a5a2b"/></svg>';
for (const source of document.querySelectorAll('source')) {
  if (source.getAttribute('srcset') === 'tools.svg') source.srcset = 'data:image/svg+xml,' + encodeURIComponent(wide);
}
== lock tools-square.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect width="300" height="300" fill="#dfe8e2"/><circle cx="105" cy="120" r="55" fill="none" stroke="#2f6b4f" stroke-width="20"/><rect x="150" y="110" width="110" height="22" rx="11" fill="#2f6b4f"/><rect x="100" y="185" width="100" height="80" rx="14" fill="#8a5a2b"/></svg>
== lock tools.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#dfe8e2"/><circle cx="190" cy="150" r="70" fill="none" stroke="#2f6b4f" stroke-width="22"/><rect x="250" y="138" width="180" height="24" rx="12" fill="#2f6b4f"/><rect x="420" y="90" width="90" height="120" rx="14" fill="#8a5a2b"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <picture>
    <source media="(width >= 36rem)" srcset="tools.svg" width="640" height="300">
    <img src="tools-square.svg" alt="A spanner beside a wooden toolbox" width="300" height="300">
  </picture>
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
  <section id="book">
    <h2>Book a slot</h2>
    <form id="booking">
      <label>Your name <input name="name" autocomplete="name" required></label>
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>What's broken? <textarea name="item" rows="3" required></textarea></label>
      <button class="primary">Book a slot</button>
    </form>
    <button type="button" popovertarget="cant">What can't you fix?</button>
    <div id="cant" popover>Gas appliances, microwaves and anything with a swollen battery.</div>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<dialog id="thanks" aria-labelledby="thanks-title">
  <h2 id="thanks-title">You're booked in</h2>
  <p>Bring the item and any spare parts you have.</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
<script src="app.js"></script>
<script src="preview.js"></script>
</html>
== solve style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}

form#booking { display: grid; gap: 0.75rem; max-width: 24rem; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; }
input, textarea, button { font: inherit; padding: 0.6rem 0.75rem; border-radius: 0.5rem; border: 1px solid light-dark(#5b6b61, #9fb0a5); }
input, textarea { background: var(--bg); color: var(--text); }
button { min-height: 2.75rem; cursor: pointer; }
.primary { background: var(--accent); color: var(--bg); border-color: var(--accent); transition: translate 180ms ease-out; }
.primary:hover, .primary:focus-visible { translate: 0 -2px; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .primary { transition: none; }
}
== wrong index.html | placeholders instead of labels, which vanish as you type
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fern Street Repair Café</title>
<link rel="stylesheet" href="style.css">
<a class="skip" href="#main">Skip to content</a>
<header>
  <p><strong>Fern Street Repair Café</strong></p>
  <nav>
    <a href="#dates">When we're open</a>
    <a href="#fixes">What we fix</a>
    <a href="#find">Find us</a>
  </nav>
</header>
<main id="main">
  <h1>Don't bin it. Bring it.</h1>
  <p>Volunteers help you repair what's broken, for free.</p>
  <picture>
    <source media="(width >= 36rem)" srcset="tools.svg" width="640" height="300">
    <img src="tools-square.svg" alt="A spanner beside a wooden toolbox" width="300" height="300">
  </picture>
  <section id="dates">
    <h2>When we're open</h2>
    <table>
      <tr><th scope="col">Saturday</th><th scope="col">Time</th></tr>
      <tr><td>9 January 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 February 2027</td><td>10:00 to 13:00</td></tr>
      <tr><td>13 March 2027</td><td>10:00 to 13:00</td></tr>
    </table>
  </section>
  <section id="fixes">
    <h2>What we fix</h2>
    <ul class="fixes">
      <li>Lamps and kettles</li>
      <li>Clothes and bags</li>
      <li>Bikes</li>
    </ul>
  </section>
  <section id="book">
    <h2>Book a slot</h2>
    <form id="booking">
      <input name="name" placeholder="Your name" autocomplete="name" required>
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>What's broken? <textarea name="item" rows="3" required></textarea></label>
      <button class="primary">Book a slot</button>
    </form>
    <button type="button" popovertarget="cant">What can't you fix?</button>
    <div id="cant" popover>Gas appliances, microwaves and anything with a swollen battery.</div>
  </section>
</main>
<footer id="find">
  <h2>Find us</h2>
  <address>Community hall, 14 Fern Street</address>
</footer>
<dialog id="thanks" aria-labelledby="thanks-title">
  <h2 id="thanks-title">You're booked in</h2>
  <p>Bring the item and any spare parts you have.</p>
  <form method="dialog"><button>Close</button></form>
</dialog>
<script src="app.js"></script>
<script src="preview.js"></script>
</html>
== wrong style.css | the movement carries on for people who asked for less
:root {
  color-scheme: light dark;
  --bg: light-dark(#fbfaf7, #17201b);
  --card: light-dark(#eef2ee, #222d27);
  --text: light-dark(#1f2a24, #e6ede8);
  --accent: light-dark(#1f6042, #8fd3b0);
}
body { margin: 0; font: 1rem/1.6 system-ui; background: var(--bg); color: var(--text); }
header, main, footer { max-width: 44rem; margin: 0 auto; padding: 1rem; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1rem; }
nav { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; }
a { color: var(--accent); }
h1 { font-size: clamp(2rem, 1rem + 4vw, 3.5rem); line-height: 1.15; }
img { max-width: 100%; height: auto; border-radius: 0.75rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid var(--card); }
.fixes { display: grid; gap: 1rem; padding: 0; list-style: none; }
.fixes li { background: var(--card); padding: 1rem; border-radius: 0.75rem; }
address { font-style: normal; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--bg); padding: 0.5rem; }

@media (min-width: 36rem) {
  .fixes { grid-template-columns: repeat(3, 1fr); }
}

@media print {
  :root { color-scheme: light; --bg: white; --card: white; --text: black; --accent: black; }
  nav, .skip { display: none; }
  tr, .fixes li { break-inside: avoid; }
}

form#booking { display: grid; gap: 0.75rem; max-width: 24rem; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; }
input, textarea, button { font: inherit; padding: 0.6rem 0.75rem; border-radius: 0.5rem; border: 1px solid light-dark(#5b6b61, #9fb0a5); }
input, textarea { background: var(--bg); color: var(--text); }
button { min-height: 2.75rem; cursor: pointer; }
.primary { background: var(--accent); color: var(--bg); border-color: var(--accent); transition: translate 180ms ease-out; }
.primary:hover, .primary:focus-visible { translate: 0 -2px; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .primary { border-radius: 0.5rem; }
}
== goal
== tests
const reduceMotion = () => {
  for (const s of document.styleSheets) for (const r of s.cssRules) if (r.media && r.media.mediaText.includes('prefers-reduced-motion')) r.media.mediaText = r.media.mediaText.includes('no-preference') ? 'not all' : 'all';
};
const send = () => screen.getByRole('button', { name: /book a slot/i });
const fill = async () => {
  await user.type(screen.getByLabelText(/your name/i), 'Noor Haddad');
  await user.type(screen.getByLabelText(/email/i), 'noor@example.com');
  await user.type(screen.getByLabelText(/broken/i), 'A lamp that flickers');
};
test('every field has a visible label and the right settings', () => {
  const name = screen.getByLabelText(/your name/i), email = screen.getByLabelText(/email/i), item = screen.getByLabelText(/broken/i);
  for (const f of [name, email, item]) expect(f.required, 'Each field should be required').toBe(true);
  expect(email).toHaveAttribute('type', 'email');
  expect(name).toHaveAttribute('autocomplete', 'name');
  expect(email).toHaveAttribute('autocomplete', 'email');
});
test('an empty form does not book anything', async () => {
  await user.click(send());
  expect($('dialog').open).toBe(false);
});
test('a filled form opens the thank you dialog', async () => {
  await fill();
  await user.click(send());
  expect($('dialog').matches(':modal')).toBe(true);
});
test('"What can\'t you fix?" opens a popover', async () => {
  await user.click(screen.getByRole('button', { name: /can.t you fix/i }));
  expect($$(':popover-open')).toHaveLength(1);
});
test('the button is big enough to hit and shows focus', async () => {
  expect(rect(send()).height).toBeGreaterThanOrEqual(44);
  screen.getByLabelText(/broken/i).focus();
  await user.tab();
  expect(send()).toHaveFocus();
  const style = css(send(), 'outlineStyle'); // "auto" is the browser's own ring
  const ring = style === 'auto' || (style !== 'none' && parseFloat(css(send(), 'outlineWidth')) >= 2);
  expect(ring || css(send(), 'boxShadow') !== 'none', 'Nothing shows the button has focus').toBe(true);
});
test('the button moves gently, and not at all on request', () => {
  const longest = () => Math.max(...css(send(), 'transitionDuration').split(',').map(parseFloat));
  expect(longest()).toBeGreaterThan(0);
  expect(longest()).toBeLessThanOrEqual(0.4);
  reduceMotion();
  expect(longest()).toBeLessThanOrEqual(0.01);
});
== hint
Wrap each field in its `label`. Set `type="email"`, `required` and `autocomplete`.
== hint
The popover: `<button type="button" popovertarget="cant">` and `<div id="cant" popover>`.
== hint
Put `transition` on the button, move it with `translate` on `:hover` and `:focus-visible`, and set `transition: none` inside `@media (prefers-reduced-motion: reduce)`.
== why
The browser checks the fields, the dialog manages focus and the popover closes itself. This form doesn't send anything yet. A server has to receive it and check every field again, which the Backend line covers.
@end

## Before you hand it over

Your checks pass. A person still has to look, because a page can pass every one and confuse people.

@inspect A colleague's version of the home page
It passed a quick glance. Find what you'd send back.
== html
<p class="logo">Fern Street Repair Café</p>
<h1>Welcome!</h1>
<p class="when">Next session: see our poster</p>
<p class="pale">Bring your broken items. Free of charge.</p>
<p><a href="#a">Click here</a> or <a href="#b">click here</a></p>
<span class="btn">Book</span>
== css
:host { font: 16px/1.5 system-ui; color: #1f2a24; display: block; padding: 8px; }
.logo { font-weight: 700; }
.pale { color: #b5bdb8; }
.btn { font-size: 10px; background: #1f6042; color: white; padding: 1px 5px; border-radius: 3px; }
== issues
.when :: The one fact people need is missing | Write the date, time and place as text on the page.
.pale :: Text too faint to read | It fails contrast. Use a colour with at least 4.5 to 1.
a :: Two links called "click here" | Out of context they can't be told apart. Name the place each one goes.
.btn :: A tiny button that is not a button | Use a `button` or a link, and make it at least 24 by 24, ideally 44.
== why
Read your page as a stranger in a hurry. Then use only the keyboard, zoom to 200%, and turn on a screen reader.
@end

@open A committee member asks why the site doesn't have an image slider on the front page. Answer in a few sentences.
== model
"Most visitors are on a phone and want the next date and the address. A slider would push those down, move while people are reading and make the page slower. One good photo under the headline shows what we do. If we have news to share, we can add a short list with a heading."
== rubric
- Starts from what visitors need, not from taste
- Names at least one concrete cost, such as speed, motion or hidden information
- Offers another way to get what the member wants
- Is polite and free of jargon
@end

@open The committee can't agree whether people should have to book before they come. Say what you'd advise and what it costs.
== model
"I'd offer booking without requiring it. Requiring it lets volunteers know what's coming and bring the right tools, but it turns away the person who only saw the poster this morning, and someone has to manage the slots and the no-shows. A short form for those who want a time, plus 'or just drop in' beside it, keeps both kinds of visitor. After two sessions we can see how long people waited and change it."
== rubric
- Names what is gained and what is lost, not only one side
- Thinks about who would be shut out
- Counts the work it makes for volunteers
- Suggests how to find out whether the choice was right
@end

@ask
? How would I put this online?
These are static files, so any static host will serve them, several for free. You upload the folder or connect a Git repository. The line called From idea to release goes through it.
? Should I have used a framework?
Not for this. A few pages of HTML and CSS load fast, need no updates to keep working and can be edited by the next volunteer.
? Can this go in my portfolio?
Yes, if you change it into a site for a place you know, and write a short note on the choices you made. A copy of an exercise shows less than your own version with reasons.
@end

@card What do you settle before styling a page? :: What the visitor needs, and in what order.
@card Four checks to run by hand before shipping a page? :: Keyboard only, 200% zoom, a narrow screen and a screen reader.
@card Why is a form's validation in the browser not enough? :: Anyone can send data to the server directly, so the server must check it again.
