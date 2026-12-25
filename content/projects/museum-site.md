---
kind: capstone
title: Lifeboat museum website
pitch: A small museum's three page site that works on a phone, in the dark, on paper and from a keyboard.
line: web
kit: html
level: 2
hours: 6
skills: semantic HTML, responsive layout, tables, dark theme, print styles, accessibility
needs: web/responsive, web/tokens, web/access
stretch: Add a button that lets a visitor override the light or dark setting and remembers it; Add a fourth page for volunteering with a form that has real labels; Swap the drawings for photographs with srcset and measure how much data a phone saves
---
Dot Penrose looks after the Tidewater Lifeboat Museum, a boathouse in Porthmellin with one very large boat in it. The website was made by a volunteer's nephew, who has since moved to Canada. It is a pile of `div`s with no layout, and every week someone turns up on a day the museum is shut.

Dot's email, more or less: "Three pages. Home, what's on display, and how to visit. People read it on their phones in the car park. Trevor on the front desk prints the visit page for people who ask. We're closed Mondays, though we do open on bank holiday Mondays. The photo of the knots room is still to come."

Done means a visitor can find today's hours in a few seconds, on any screen, with any way of using a computer. All three pages share `style.css`. There is no JavaScript, and the site doesn't need any.

The preview shows `index.html`. The checks read your other two pages too, and lay them out with your stylesheet. The **Goal** tab shows where the home page ends up.

@start

== goal

== file index.html
<!doctype html>
<html>
<link rel="stylesheet" href="style.css">
<div>Tidewater Lifeboat Museum</div>
<div>Home | Exhibitions | Visit</div>
<div>Tidewater Lifeboat Museum</div>
<div>One boathouse, one lifeboat and 140 years of the people who crewed it. Run by volunteers.</div>
<img src="boat.svg">
<div>Opening times</div>
<div>10:00 to 17:00, Tuesday to Sunday, April to October</div>
<div>11:00 to 15:00, Friday to Sunday, November to March</div>
<div>Closed Mondays, except bank holidays.</div>
<div>This season</div>
<div>See what's on display or plan your visit.</div>
<div>Old Lifeboat Station, Slipway Road, Porthmellin</div>
</html>
== file exhibitions.html
<!doctype html>
<html>
<link rel="stylesheet" href="style.css">
<div>Tidewater Lifeboat Museum</div>
<div>Home | Exhibitions | Visit</div>
<div>Exhibitions</div>
<div>The Mary Ellen</div>
<div>The 1938 lifeboat herself, with her engine hatch open.</div>
<img src="boat.svg">
<div>Lamps and signals</div>
<div>Storm lamps, flares and the station's brass foghorn.</div>
<img src="lamp.svg">
<div>Medals</div>
<div>Awards for the rescue of the schooner Harriet, 1907.</div>
<img src="medals.svg">
<div>Knots, splices and the other things a crew member had to tie in the dark</div>
<div>Try them yourself. The photograph for this room is still to come.</div>
<div>Old Lifeboat Station, Slipway Road, Porthmellin</div>
</html>
== file visit.html
<!doctype html>
<html>
<link rel="stylesheet" href="style.css">
<div>Tidewater Lifeboat Museum</div>
<div>Home | Exhibitions | Visit</div>
<div>Plan your visit</div>
<div>Opening hours</div>
<div>Summer is April to October: Tuesday to Sunday, 10:00 to 17:00. Winter is November to March: Friday to Sunday, 11:00 to 15:00. Closed Mondays, except bank holidays.</div>
<div>Getting here</div>
<div>Five minutes on foot from Porthmellin harbour. The car park on Slipway Road has two blue badge spaces.</div>
<div>Old Lifeboat Station, Slipway Road, Porthmellin</div>
</html>
== file style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }
== lock boat.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400"><rect width="640" height="400" fill="#a9d3df"/><circle cx="516" cy="92" r="38" fill="#f4fbfc"/><path d="M0 224q70-58 150-46 40 6 74 46z" fill="#5f8f9f"/><path d="M58 178v-52h18v52z" fill="#f4fbfc"/><path d="M55 126l12-16 12 16z" fill="#c74a10"/><rect y="222" width="640" height="178" fill="#2e7c97"/><path d="M330 92v96" stroke="#0b3445" stroke-width="7"/><path d="M334 94h52l-14 14 14 14h-52z" fill="#ff6a1f"/><path d="M228 250v-58q0-10 10-10h112l34 68z" fill="#ff6a1f"/><g fill="#f4fbfc"><rect x="246" y="198" width="30" height="24" rx="4"/><rect x="286" y="198" width="30" height="24" rx="4"/><path d="M326 198h24l12 24h-36z"/></g><path d="M118 224h60v30M150 224v30M410 232h130v26M450 232v26M495 232v26" fill="none" stroke="#f4fbfc" stroke-width="5"/><path d="M82 246q200 24 496-4-14 66-84 90H160q-52-24-78-86z" fill="#0b3445"/><path d="M82 246q200 24 496-4l-6 22q-270 28-478 4z" fill="#ff6a1f"/><path d="M104 281q220 22 452-4" fill="none" stroke="#f4fbfc" stroke-width="6"/><path d="M0 322q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0v78H0z" fill="#1c6480"/><path d="M96 318q32-30 70-8-34-2-70 8zM470 318q50-38 112-16-58-6-112 16z" fill="#f4fbfc"/><path d="M0 362q40-20 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0v38H0z" fill="#0f4a63"/></svg>
== lock lamp.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400"><rect width="640" height="400" fill="#0b3445"/><circle cx="320" cy="218" r="150" fill="#14465b"/><circle cx="320" cy="218" r="104" fill="#1d5a72"/><path d="M278 112q42-86 84 0" fill="none" stroke="#e8b54a" stroke-width="10"/><rect x="268" y="108" width="104" height="28" rx="8" fill="#e8b54a"/><path d="M276 136h88l20 138H256z" fill="#ffd98a"/><path d="M320 180q34 40 0 66-34-26 0-66z" fill="#ff6a1f"/><path d="M292 136l-8 138M348 136l8 138" stroke="#b9862a" stroke-width="7"/><rect x="246" y="274" width="148" height="46" rx="10" fill="#e8b54a"/><rect x="226" y="320" width="188" height="20" rx="6" fill="#b9862a"/></svg>
== lock medals.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400"><rect width="640" height="400" fill="#d5e3e8"/><g transform="translate(228 0)"><path d="M-44 0h88l-18 184h-52z" fill="#0b3445"/><path d="M-12 0h24l-5 184H-7z" fill="#ff6a1f"/><circle cy="248" r="74" fill="#8fa3ad"/><circle cy="248" r="56" fill="#c4d0d6"/><path d="M0 208l11 27 29 2-22 19 7 29-25-16-25 16 7-29-22-19 29-2z" fill="#6c828d"/></g><g transform="translate(412 0)"><path d="M-44 0h88l-18 184h-52z" fill="#0b3445"/><path d="M-12 0h24l-5 184H-7z" fill="#f4fbfc"/><circle cy="248" r="74" fill="#b98d35"/><circle cy="248" r="56" fill="#e8c56e"/><path d="M-30 246h60l-12 22h-36zM-4 214h8v32h-8zM8 218l20 24H8z" fill="#8a671f"/></g></svg>
@end

@milestone Give all three pages a skeleton
Turn each pile of `div`s into a real page. All three need:

- `lang="en"`, a viewport meta, and a `<title>` of their own.
- A link with the text **Skip to content** as the first thing you reach with Tab, pointing at `main`.
- A `header` with the museum's name (in a `p`), and a `nav` labelled **Main** holding a list of links: **Home** (`index.html`), **Exhibitions** (`exhibitions.html`) and **Visit** (`visit.html`). Put `aria-current="page"` on the link for the page you're on.
- One `main` with one `h1` (**Tidewater Lifeboat Museum**, **Exhibitions**, **Plan your visit**), and a `footer` with the address.
- A description on every picture.

Classes ready to use on the home page: `masthead` around the heading and introduction, `hero` around the picture and the opening times, and `times` on the opening times.

The skip link should be out of sight until it has focus.
== tests
function go(file) {
  const doc = new DOMParser().parseFromString(source(file), 'text/html');
  document.documentElement.lang = doc.documentElement.lang;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  $$('img').forEach((i) => i.setAttribute('src', i.getAttribute('src') || ''));
}
var PAGES = ['index.html', 'exhibitions.html', 'visit.html'];
async function narrow(w) { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w), { timeout: 4000 }); await frame(); }
test('every page has a language, a viewport setting and its own title', () => {
  const titles = PAGES.map((p) => {
    const d = new DOMParser().parseFromString(source(p), 'text/html');
    expect(d.documentElement.lang, `${p} needs a lang on <html>`).toBe('en');
    expect(d.querySelector('meta[name="viewport"]'), `${p} needs a viewport meta`).toBeTruthy();
    expect(d.title.length, `${p} needs a title`).toBeGreaterThan(3);
    return d.title;
  });
  expect(new Set(titles).size).toBe(3);
});
test('each page has one h1, a header, a main area and a footer', () => {
  const headings = { 'index.html': /lifeboat museum/i, 'exhibitions.html': /exhibitions/i, 'visit.html': /plan your visit/i };
  for (const p of PAGES) {
    go(p);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(headings[p]);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Slipway Road');
  }
});
test('the navigation links all three pages and marks the current one', () => {
  for (const p of PAGES) {
    go(p);
    const nav = within(screen.getByRole('navigation', { name: /main/i }));
    const links = { 'index.html': 'Home', 'exhibitions.html': 'Exhibitions', 'visit.html': 'Visit' };
    for (const [href, name] of Object.entries(links)) expect(nav.getByRole('link', { name })).toHaveAttribute('href', href);
    const current = nav.getAllByRole('link').filter((a) => a.getAttribute('aria-current') === 'page');
    expect(current.map((a) => a.getAttribute('href')), `On ${p}, mark exactly that page`).toEqual([p]);
  }
});
test('the first Tab stop on every page skips to the content', async () => {
  for (const p of PAGES) {
    go(p);
    document.activeElement.blur();
    await user.tab();
    const link = document.activeElement;
    expect(link.textContent.trim()).toMatch(/skip to (the )?(main )?content/i);
    const target = document.getElementById((link.getAttribute('href') || '').slice(1));
    expect(target && target.closest('main') !== null, `The skip link on ${p} should point at main`).toBe(true);
  }
});
test('pictures are described', () => {
  for (const p of PAGES) {
    go(p);
    for (const i of $$('img')) expect((i.getAttribute('alt') || '').length, `A picture on ${p} has no description`).toBeGreaterThan(8);
  }
});
== hint
Do `index.html` completely, then copy it and change what differs: the title, the `aria-current` and everything inside `main`.
== hint
`<nav aria-label="Main"><ul><li><a href="index.html" aria-current="page">Home</a></li> ... </ul></nav>` and, first inside `body`, `<a class="skip" href="#main">Skip to content</a>` with `<main id="main">`.
== hint
To hide the link until it's focused without removing it from the Tab order: `.skip:not(:focus) { position: absolute; left: -999px; }`. `display: none` would take it out of the Tab order.
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html" aria-current="page">Home</a></li>
      <li><a href="exhibitions.html">Exhibitions</a></li>
      <li><a href="visit.html">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <div class="masthead">
      <h1>Tidewater Lifeboat Museum</h1>
      <p>One boathouse, one lifeboat and 140 years of the people who crewed it. Run by volunteers.</p>
    </div>
    <div class="hero">
      <img src="boat.svg" alt="The blue and orange lifeboat Mary Ellen at sea off the harbour" width="640" height="400">
      <section class="times" aria-labelledby="times">
        <h2 id="times">Opening times</h2>
        <p><b>10:00 to 17:00</b> Tuesday to Sunday, April to October</p>
        <p><b>11:00 to 15:00</b> Friday to Sunday, November to March</p>
        <p>Closed Mondays, except bank holidays. <a href="visit.html">Getting here</a></p>
      </section>
    </div>
    <h2>This season</h2>
    <p><a href="exhibitions.html">See what's on display</a> or <a href="visit.html">plan your visit</a>.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== solve exhibitions.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Exhibitions | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="exhibitions.html" aria-current="page">Exhibitions</a></li>
      <li><a href="visit.html">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Exhibitions</h1>
    <h2>The Mary Ellen</h2>
    <p>The 1938 lifeboat herself, with her engine hatch open.</p>
    <img src="boat.svg" alt="The lifeboat Mary Ellen seen from the side" width="640" height="400">
    <h2>Lamps and signals</h2>
    <p>Storm lamps, flares and the station's brass foghorn.</p>
    <img src="lamp.svg" alt="A brass storm lamp" width="640" height="400">
    <h2>Medals</h2>
    <p>Awards for the rescue of the schooner Harriet, 1907.</p>
    <img src="medals.svg" alt="Two silver medals on blue ribbons" width="640" height="400">
    <h2>Knots, splices and the other things a crew member had to tie in the dark</h2>
    <p>Try them yourself. The photograph for this room is still to come.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== solve visit.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plan your visit | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="exhibitions.html">Exhibitions</a></li>
      <li><a href="visit.html" aria-current="page">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Plan your visit</h1>
    <h2>Opening hours</h2>
    <p>Summer is April to October: Tuesday to Sunday, 10:00 to 17:00. Winter is November to March: Friday to Sunday, 11:00 to 15:00. Closed Mondays, except bank holidays.</p>
    <h2>Getting here</h2>
    <p>Five minutes on foot from Porthmellin harbour. The car park on Slipway Road has two blue badge spaces.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== solve style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

.skip:not(:focus) { position: absolute; left: -999px; }
== wrong style.css | hiding the skip link with display none, which also removes it from the keyboard
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

.skip { display: none; }
== wrong visit.html | copying the home page navigation and leaving its current-page mark behind
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plan your visit | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html" aria-current="page">Home</a></li>
      <li><a href="exhibitions.html">Exhibitions</a></li>
      <li><a href="visit.html">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Plan your visit</h1>
    <h2>Opening hours</h2>
    <p>Summer is April to October: Tuesday to Sunday, 10:00 to 17:00. Winter is November to March: Friday to Sunday, 11:00 to 15:00. Closed Mondays, except bank holidays.</p>
    <h2>Getting here</h2>
    <p>Five minutes on foot from Porthmellin harbour. The car park on Slipway Road has two blue badge spaces.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== why
Nothing on screen changed much, and a screen reader user can now jump between the header, the navigation and the content, and knows which page they're on. Get this right before any styling: every later step relies on it.
@end

@milestone The opening hours table
The hours are the reason people visit this site, and a paragraph makes them hunt. On `visit.html`, make a table with the caption **Opening hours**, the columns **Day**, **Summer (April to October)** and **Winter (November to March)**, and one row for each day, Monday first. Day names are row headers. Say on the page that the museum also opens on bank holiday Mondays, 10:00 to 16:00.

It has to fit a 320px phone without the whole page scrolling sideways.
== tests
function go(file) {
  const doc = new DOMParser().parseFromString(source(file), 'text/html');
  document.documentElement.lang = doc.documentElement.lang;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  $$('img').forEach((i) => i.setAttribute('src', i.getAttribute('src') || ''));
}
var PAGES = ['index.html', 'exhibitions.html', 'visit.html'];
async function narrow(w) { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w), { timeout: 4000 }); await frame(); }
test('the hours are a table with a caption', () => {
  go('visit.html');
  expect(screen.getByRole('table', { name: /opening hours/i })).toBeInTheDocument();
});
test('columns and days are real headers', () => {
  go('visit.html');
  const table = within(screen.getByRole('table'));
  expect(table.getByRole('columnheader', { name: /summer/i })).toBeInTheDocument();
  expect(table.getByRole('columnheader', { name: /winter/i })).toBeInTheDocument();
  for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']) expect(table.getByRole('rowheader', { name: new RegExp(day) })).toBeInTheDocument();
});
test('each day says when it is open in each season', () => {
  go('visit.html');
  const row = (day) => [...screen.getByRole('rowheader', { name: new RegExp(day) }).parentElement.cells].slice(1).map((c) => c.textContent.trim());
  expect(row('Monday').join()).toMatch(/closed.*closed/i);
  expect(row('Wednesday')[0]).toMatch(/10.*17/);
  expect(row('Wednesday')[1]).toMatch(/closed/i);
  expect(row('Saturday')[1]).toMatch(/11.*15/);
});
test('bank holiday Mondays are mentioned', () => {
  go('visit.html');
  expect(screen.getByRole('main')).toHaveTextContent(/bank holiday/i);
});
test('the page does not scroll sideways on a small phone', async () => {
  go('visit.html');
  await narrow(320);
  expect(screen.getByRole('table')).toBeVisible();
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
== hint
`caption`, then `thead` with `<th scope="col">`, then `tbody` with rows that each start with `<th scope="row">Monday</th>`.
== hint
If the table is too wide for a phone, wrap it in a `div` with `overflow-x: auto`, and keep the cell padding small. Long column headings can wrap onto two lines.
== hint
The summer hours are 10:00 to 17:00 from Tuesday to Sunday. Winter is 11:00 to 15:00 on Friday, Saturday and Sunday. Everything else says Closed.
== solve visit.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plan your visit | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="exhibitions.html">Exhibitions</a></li>
      <li><a href="visit.html" aria-current="page">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Plan your visit</h1>
    <div class="table-wrap">
      <table>
        <caption>Opening hours</caption>
        <thead>
          <tr><th scope="col">Day</th><th scope="col">Summer (April to October)</th><th scope="col">Winter (November to March)</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Monday</th><td>Closed</td><td>Closed</td></tr>
          <tr><th scope="row">Tuesday</th><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><th scope="row">Wednesday</th><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><th scope="row">Thursday</th><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><th scope="row">Friday</th><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
          <tr><th scope="row">Saturday</th><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
          <tr><th scope="row">Sunday</th><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
        </tbody>
      </table>
    </div>
    <p>We also open on bank holiday Mondays, 10:00 to 16:00, all year.</p>
    <h2>Getting here</h2>
    <p>Five minutes on foot from Porthmellin harbour. The car park on Slipway Road has two blue badge spaces.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== solve style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

.skip:not(:focus) { position: absolute; left: -999px; }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
caption { text-align: left; font-weight: 800; font-size: 1.5rem; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.5rem; border-bottom: 1px solid #b7c9d0; }
td { font-variant-numeric: tabular-nums; }
== wrong visit.html | using bold cells for the day names, so a screen reader never says which day a time belongs to
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plan your visit | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="exhibitions.html">Exhibitions</a></li>
      <li><a href="visit.html" aria-current="page">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Plan your visit</h1>
    <div class="table-wrap">
      <table>
        <caption>Opening hours</caption>
        <thead>
          <tr><th scope="col">Day</th><th scope="col">Summer (April to October)</th><th scope="col">Winter (November to March)</th></tr>
        </thead>
        <tbody>
          <tr><td><b>Monday</b></td><td>Closed</td><td>Closed</td></tr>
          <tr><td><b>Tuesday</b></td><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><td><b>Wednesday</b></td><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><td><b>Thursday</b></td><td>10:00 to 17:00</td><td>Closed</td></tr>
          <tr><td><b>Friday</b></td><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
          <tr><td><b>Saturday</b></td><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
          <tr><td><b>Sunday</b></td><td>10:00 to 17:00</td><td>11:00 to 15:00</td></tr>
        </tbody>
      </table>
    </div>
    <p>We also open on bank holiday Mondays, 10:00 to 16:00, all year.</p>
    <h2>Getting here</h2>
    <p>Five minutes on foot from Porthmellin harbour. The car park on Slipway Road has two blue badge spaces.</p>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== why
The trade-off here is table or seven little cards. Cards are easier to fit on a narrow screen. A table lets you compare seasons at a glance, and a screen reader can read "Saturday, winter, 11:00 to 15:00" from any cell. These are rows and columns of related facts, so a table is right, and the cost is that you have to look after its width.

The bank holiday rule sits outside the table on purpose. Squeezing an exception into a cell would make every visitor read it.
@end

@milestone Layout for phone and desktop
Now make it look like a place someone would want to go.

- On `exhibitions.html`, make the four rooms a list, one `li` each, with an `h2` inside. Side by side when there's room, one column on a phone.
- The knots room has no picture yet and a very long name. Neither may break the layout.
- No page scrolls sideways at 320px.
- Navigation links are at least 44px tall on a phone.
- All text has a contrast of at least 4.5 to 1 with what's behind it.

Choose your own colours. Put them in custom properties on `:root`, because the next two steps change them.
== tests
function go(file) {
  const doc = new DOMParser().parseFromString(source(file), 'text/html');
  document.documentElement.lang = doc.documentElement.lang;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  $$('img').forEach((i) => i.setAttribute('src', i.getAttribute('src') || ''));
}
var PAGES = ['index.html', 'exhibitions.html', 'visit.html'];
async function narrow(w) { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w), { timeout: 4000 }); await frame(); }
function rgba(c) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }
function behind(el) { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 200) return c; } return document.documentElement.style.colorScheme === 'dark' ? [18, 18, 18] : [255, 255, 255]; }
function lum(c) { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(el) { const a = lum(rgba(getComputedStyle(el).color)), b = lum(behind(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function readable(selector) { for (const el of $$(selector)) expect(contrast(el), `The text "${el.textContent.trim().slice(0, 30)}" is too faint against its background`).toBeGreaterThan(4.49); }
test('exhibitions are a list, one item for each room', () => {
  go('exhibitions.html');
  const main = within(screen.getByRole('main'));
  const items = main.getAllByRole('listitem');
  expect(items).toHaveLength(4);
  for (const li of items) expect(within(li).getByRole('heading', { level: 2 })).toBeInTheDocument();
});
test('rooms sit side by side on a desktop and stack on a phone', async () => {
  go('exhibitions.html');
  const tops = () => within(screen.getByRole('main')).getAllByRole('listitem').map((li) => Math.round(li.getBoundingClientRect().top));
  expect(new Set(tops()).size, 'At 1024px at least two should share a row').toBeLessThan(4);
  await narrow(360);
  expect(new Set(tops()).size, 'At 360px each should have its own row').toBe(4);
});
test('no page scrolls sideways at 320px', async () => {
  await narrow(320);
  for (const p of PAGES) {
    go(p);
    expect(document.documentElement.scrollWidth, `${p} is too wide`).toBeLessThanOrEqual(320);
  }
});
test('navigation links are big enough to tap', async () => {
  await narrow(360);
  for (const a of within(screen.getByRole('navigation')).getAllByRole('link')) expect(a.getBoundingClientRect().height, 'Give each link at least 44px of height').toBeGreaterThanOrEqual(43.5);
});
test('text is easy to read against its background', () => {
  for (const p of PAGES) {
    go(p);
    readable('header p, nav a, main h1, main h2, main p, main th, main td, footer');
  }
});
== hint
`grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr))` gives as many columns as fit, and never one that's wider than the screen.
== hint
Pictures need `max-width: 100%; height: auto`. Make links `display: block` with padding, so the whole box can be tapped.
== hint
Centre a wide page with `padding: 1rem max(1rem, (100% - 62rem) / 2)` on `header`, `main` and `footer`. Then the header's colour still reaches both edges.
== solve exhibitions.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Exhibitions | Tidewater Lifeboat Museum</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="name">Tidewater Lifeboat Museum</p>
    <nav aria-label="Main">
      <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="exhibitions.html" aria-current="page">Exhibitions</a></li>
      <li><a href="visit.html">Visit</a></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Exhibitions</h1>
    <ul class="grid">
      <li class="card">
        <img src="boat.svg" alt="The lifeboat Mary Ellen seen from the side" width="640" height="400">
        <h2>The Mary Ellen</h2>
        <p>The 1938 lifeboat herself, with her engine hatch open.</p>
      </li>
      <li class="card">
        <img src="lamp.svg" alt="A brass storm lamp" width="640" height="400">
        <h2>Lamps and signals</h2>
        <p>Storm lamps, flares and the station's brass foghorn.</p>
      </li>
      <li class="card">
        <img src="medals.svg" alt="Two silver medals on blue ribbons" width="640" height="400">
        <h2>Medals</h2>
        <p>Awards for the rescue of the schooner Harriet, 1907.</p>
      </li>
      <li class="card">
        <h2>Knots, splices and the other things a crew member had to tie in the dark</h2>
        <p>Try them yourself. The photograph for this room is still to come.</p>
      </li>
    </ul>
  </main>
  <footer>
    <address>Old Lifeboat Station, Slipway Road, Porthmellin</address>
  </footer>
</body>
</html>
== solve style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }
== wrong style.css | giving the grid a fixed number of columns, which crushes them on a phone
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }
== wrong style.css | leaving the links as small inline text that is fiddly to tap
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { padding: 0 0.3rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }
== why
One grid rule replaces several breakpoints: the columns come from how wide a card needs to be, not from a list of devices. The menu stays as three visible links that wrap. A hamburger button would hide them behind a tap and need JavaScript, to save one line of screen.
@end

@milestone A dark theme
Dot reads email at night with her laptop in dark mode, and says the site "goes off like a flare". Follow the computer's setting: when it asks for dark, every page, card and table turns dark and stays readable. Also give keyboard focus a clear outline of your own with `:focus-visible`.

The preview follows your own computer's setting. The checks switch the setting for you.
== tests
function go(file) {
  const doc = new DOMParser().parseFromString(source(file), 'text/html');
  document.documentElement.lang = doc.documentElement.lang;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  $$('img').forEach((i) => i.setAttribute('src', i.getAttribute('src') || ''));
}
var PAGES = ['index.html', 'exhibitions.html', 'visit.html'];
async function narrow(w) { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w), { timeout: 4000 }); await frame(); }
function rgba(c) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }
function behind(el) { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 200) return c; } return document.documentElement.style.colorScheme === 'dark' ? [18, 18, 18] : [255, 255, 255]; }
function lum(c) { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(el) { const a = lum(rgba(getComputedStyle(el).color)), b = lum(behind(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function readable(selector) { for (const el of $$(selector)) expect(contrast(el), `The text "${el.textContent.trim().slice(0, 30)}" is too faint against its background`).toBeGreaterThan(4.49); }
function mediaRules(list, f) { for (const r of list) { if (r.media && r.cssRules) f(r); if (r.cssRules) mediaRules(r.cssRules, f); } }
function everyRule(f) { for (const s of document.styleSheets) { if (s.media.length) f(s); mediaRules(s.cssRules, f); } }
function goDark() {
  let found = false;
  everyRule((r) => { if (/prefers-color-scheme:\s*dark/.test(r.media.mediaText)) { found = true; r.media.mediaText = 'all'; } });
  if (!found) expect(getComputedStyle(document.documentElement).colorScheme, 'Nothing changes when the computer is set to dark').toContain('dark');
  document.documentElement.style.colorScheme = 'dark';
}
test('a computer set to dark gets dark pages', () => {
  goDark();
  for (const p of PAGES) {
    go(p);
    expect(lum(behind(screen.getByRole('heading', { level: 1 }))), `${p} is still light`).toBeLessThan(0.1);
  }
});
test('cards and table cells turn dark too', () => {
  goDark();
  go('exhibitions.html');
  for (const li of within(screen.getByRole('main')).getAllByRole('listitem')) expect(lum(behind(li)), 'A card is still light').toBeLessThan(0.1);
  go('visit.html');
  for (const c of $$('th, td')) expect(lum(behind(c)), 'A table cell is still light').toBeLessThan(0.1);
});
test('everything stays readable in the dark', () => {
  goDark();
  for (const p of PAGES) {
    go(p);
    readable('header p, nav a, main h1, main h2, main p, main a, main th, main td, footer');
  }
});
test('keyboard focus is clearly visible', async () => {
  document.activeElement.blur();
  for (let i = 0; i < 3; i++) await user.tab();
  expect(css(document.activeElement, 'outlineStyle')).not.toBe('none');
  expect(css(document.activeElement, 'outlineStyle'), 'Set your own outline with :focus-visible').not.toBe('auto');
});
== hint
If all your colours are custom properties, the whole theme is one block that gives them new values: `@media (prefers-color-scheme: dark) { :root { ... } }`.
== hint
Add `color-scheme: dark` in that block, so scroll bars and form controls follow. `light-dark()` with `color-scheme: light dark` also works.
== hint
A card or cell that stays white has its colour written directly instead of through a property. Search your file for `#fff`.
== solve style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #061a23; --surface: #0d2935; --ink: #e6f1f4; --muted: #a3bfc9; --line: #2b4a57;
    --link: #7fd3ee; --focus: #ff9c66; --band: #0f3a4c; --on-band: #ffffff;
  }
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }
== wrong style.css | darkening the body and forgetting the surfaces that sit on it
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }

@media (prefers-color-scheme: dark) {
  body { background: #061a23; color: #e6f1f4; }
  :root { color-scheme: dark; --focus: #ff9c66; --link: #7fd3ee; --muted: #a3bfc9; }
}
== why
A dark theme is a second set of values for the same jobs: background, surface, text, muted text, link. It is not an inversion. Links that read well on a pale page are too dim on navy, so they get a lighter shade. Naming colours by their job is what made this a ten line change.
@end

@milestone Print the visit page
Trevor prints `visit.html` for visitors. Browsers leave out background colours when printing unless you ask, so white text on a dark header can come out as a blank space.

Add print styles: no navigation and no skip link, dark text everywhere on white, the museum's name, the hours and the address kept, and no table row split across two sheets. The screen must look as before.

To try it for real, open your finished site and use your browser's print preview.
== tests
function go(file) {
  const doc = new DOMParser().parseFromString(source(file), 'text/html');
  document.documentElement.lang = doc.documentElement.lang;
  document.body.className = doc.body.className;
  document.body.innerHTML = doc.body.innerHTML;
  $$('img').forEach((i) => i.setAttribute('src', i.getAttribute('src') || ''));
}
var PAGES = ['index.html', 'exhibitions.html', 'visit.html'];
async function narrow(w) { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w), { timeout: 4000 }); await frame(); }
function rgba(c) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }
function behind(el) { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 200) return c; } return document.documentElement.style.colorScheme === 'dark' ? [18, 18, 18] : [255, 255, 255]; }
function lum(c) { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(el) { const a = lum(rgba(getComputedStyle(el).color)), b = lum(behind(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function readable(selector) { for (const el of $$(selector)) expect(contrast(el), `The text "${el.textContent.trim().slice(0, 30)}" is too faint against its background`).toBeGreaterThan(4.49); }
function mediaRules(list, f) { for (const r of list) { if (r.media && r.cssRules) f(r); if (r.cssRules) mediaRules(r.cssRules, f); } }
function everyRule(f) { for (const s of document.styleSheets) { if (s.media.length) f(s); mediaRules(s.cssRules, f); } }
function goPrint() {
  everyRule((r) => {
    const m = r.media.mediaText;
    if (/\bprint\b/.test(m)) r.media.mediaText = 'all';
    else if (/\bscreen\b/.test(m)) r.media.mediaText = 'not all';
  });
}
test('paper has no navigation or skip link', () => {
  goPrint();
  go('visit.html');
  expect($('nav')).not.toBeVisible();
  const skip = $('a[href^="#"]');
  expect(css(skip, 'display') === 'none' || css(skip, 'visibility') === 'hidden', 'The skip link means nothing on paper').toBe(true);
});
test('the hours and the address are still printed', () => {
  goPrint();
  go('visit.html');
  expect(screen.getByRole('table')).toBeVisible();
  expect(screen.getByRole('contentinfo')).toBeVisible();
  expect($('header p'), 'The museum name should be on the sheet').toBeVisible();
});
test('printed text is dark, even the parts that sit on a colour on screen', () => {
  goPrint();
  go('visit.html');
  for (const el of $$('header p, main h1, main h2, main p, caption, th, td, footer')) expect(lum(rgba(getComputedStyle(el).color)), `"${el.textContent.trim().slice(0, 30)}" would be faint or missing on paper`).toBeLessThan(0.2);
});
test('a table row is never cut in half between two pages', () => {
  goPrint();
  go('visit.html');
  for (const tr of $$('tbody tr')) expect(css(tr, 'breakInside') === 'avoid' || css(tr.closest('table'), 'breakInside') === 'avoid').toBe(true);
});
test('the screen design is unchanged', () => {
  go('visit.html');
  expect(screen.getByRole('navigation')).toBeVisible();
});
== hint
Everything goes inside `@media print { ... }` at the end of the file, so it wins over the rules above.
== hint
Change the properties again: ink black, band white, text on the band black. Then `nav, .skip { display: none; }`.
== hint
`tr { break-inside: avoid; }` keeps a row together.
== solve style.css
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #061a23; --surface: #0d2935; --ink: #e6f1f4; --muted: #a3bfc9; --line: #2b4a57;
    --link: #7fd3ee; --focus: #ff9c66; --band: #0f3a4c; --on-band: #ffffff;
  }
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }

@media print {
  :root { --bg: #fff; --surface: #fff; --ink: #000; --muted: #222; --line: #999; --link: #000; --band: #fff; --on-band: #000; }
  .skip, nav { display: none; }
  header, main, footer { padding: 0 0 0.5rem; }
  h1 { font-size: 2rem; }
  tr, .card { break-inside: avoid; }
}
== wrong style.css | hiding the menu and forgetting that the header text is still white
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #061a23; --surface: #0d2935; --ink: #e6f1f4; --muted: #a3bfc9; --line: #2b4a57;
    --link: #7fd3ee; --focus: #ff9c66; --band: #0f3a4c; --on-band: #ffffff;
  }
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }

@media print {
  .skip, nav { display: none; }
  tr { break-inside: avoid; }
}
== wrong style.css | hiding the whole header, which takes the museum name off the sheet
/* The museum's type, and three blocks for the home page: masthead, hero and times.
   They're ready made. The layout and colours of the rest of the site come in the steps. */
body { font: 1.0625rem/1.6 system-ui, sans-serif; color: #102a36; background: #f2f6f7; }
h1 { margin: 0.35em 0; font-size: clamp(2.5rem, 1rem + 6vw, 4.75rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; text-wrap: balance; }
h2 { font-size: 1.35rem; line-height: 1.25; letter-spacing: -0.01em; }
a { text-underline-offset: 0.2em; transition: background-color 0.18s ease-out, text-decoration-thickness 0.18s ease-out; }
a:hover { text-decoration-thickness: 3px; }

.masthead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem 3rem; margin-bottom: 1.75rem; }
.masthead h1 { flex: 1 1 26rem; max-width: 10em; margin: 0; }
.masthead p { flex: 0 1 18rem; margin: 0; font-size: 1.15rem; line-height: 1.5; }
.hero { display: flex; flex-wrap: wrap; }
.hero img { flex: 999 1 30rem; min-width: 0; max-width: 100%; height: auto; object-fit: cover; }
.times { flex: 1 1 19rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.75rem; background: #ff6a1f; color: #071e29; }
.times h2, .times p { margin: 0; }
.times b { display: block; font-size: 2rem; line-height: 1.2; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.times a { color: inherit; font-weight: 700; }
.times :focus-visible { outline-color: #071e29; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }

:root {
  --bg: #f2f6f7; --surface: #ffffff; --ink: #102a36; --muted: #46606b; --line: #c3d4da;
  --link: #075f80; --focus: #b23f00; --band: #0b3445; --on-band: #ffffff; --signal: #ff6a1f;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #061a23; --surface: #0d2935; --ink: #e6f1f4; --muted: #a3bfc9; --line: #2b4a57;
    --link: #7fd3ee; --focus: #ff9c66; --band: #0f3a4c; --on-band: #ffffff;
  }
}
* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--bg); overflow-wrap: break-word; }
a { color: var(--link); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.skip { position: absolute; left: 1rem; top: 1rem; z-index: 1; padding: 0.5rem 1rem; background: var(--surface); }
.skip:not(:focus) { left: -999px; }

header, main, footer { padding: 1rem max(1rem, (100% - 68rem) / 2); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 2rem; background: var(--band); color: var(--on-band); border-bottom: 0.5rem solid var(--signal); }
.name { margin: 0; font-weight: 800; font-size: 1.2rem; letter-spacing: -0.01em; }
nav ul { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
nav a { display: block; padding: 0.6rem 1rem; color: var(--on-band); font-weight: 600; text-decoration: none; }
nav a:hover { background: rgb(255 255 255 / 0.14); }
nav a[aria-current="page"] { background: var(--signal); color: #071e29; }
header :focus-visible { outline-color: var(--on-band); }

main { padding-block: 2rem 2.5rem; }
main > h2 { margin: 2.5rem 0 0.5rem; }
p { max-width: 65ch; }
img { display: block; max-width: 100%; height: auto; }
footer { border-top: 3px solid var(--ink); color: var(--muted); }
address { font-style: normal; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 2.5rem 1.5rem; padding: 0; list-style: none; }
.card { padding-top: 0.75rem; border-top: 0.375rem solid var(--ink); }
.card img { width: 100%; height: 16rem; object-fit: cover; }
.card h2 { margin: 0.9rem 0 0.25rem; }
.card p { margin: 0; color: var(--muted); }
.card:not(:has(img)) { display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem; border-top-color: var(--signal); background: var(--band); color: var(--on-band); }
.card:not(:has(img)) h2 { margin-top: 0; font-size: 2rem; line-height: 1.1; }
.card:not(:has(img)) p { color: var(--on-band); }
@media (min-width: 60rem) { .card:first-child, .card:last-child { grid-column: span 2; } }

.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--surface); }
caption { text-align: left; font-weight: 800; font-size: 2rem; letter-spacing: -0.02em; margin-bottom: 0.75rem; }
th, td { text-align: left; vertical-align: top; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--line); }
thead th { background: var(--band); color: var(--on-band); border-bottom: 0.375rem solid var(--signal); }
td { font-variant-numeric: tabular-nums; }

@media print {
  :root { --bg: #fff; --ink: #000; --muted: #222; --surface: #fff; }
  .skip, header { display: none; }
  tr { break-inside: avoid; }
}
== why
Paper is one more screen size with its own rules. You can't scroll it or tap it, so navigation is wasted ink, and the things people take it away for must be on it. You could also force the colours to print with `print-color-adjust: exact`. That keeps the look and costs a band of navy ink on every sheet, which a volunteer-run museum pays for.
@end
