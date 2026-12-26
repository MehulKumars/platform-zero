---
title: "Terminus: a site for a real place"
goal: Build a three page site that's clear, good looking and usable by everyone.
min: 45
v: 2
capstone: yes
---
The Larkhill Observatory is a shed with a dome on a hill, run by volunteers. On clear Fridays they let anyone look through the telescope. Their whole website is a photo of a poster, and people keep ringing to ask when to come.

The committee wants three pages. This is the last lesson, and nothing in it is new. You'll build the site one step at a time.

@pic Three pages that link to each other
<svg viewBox="0 0 460 190">
  <rect class="main" x="170" y="14" width="120" height="66" rx="10"/>
  <text x="230" y="44">Home</text>
  <text class="code" x="230" y="66">index.html</text>
  <path d="M200 80L90 120M260 80L370 120M160 150h140"/>
  <rect class="box" x="10" y="120" width="150" height="60" rx="10"/>
  <text x="85" y="146">Open nights</text>
  <text class="code" x="85" y="168">nights.html</text>
  <rect class="box" x="300" y="120" width="150" height="60" rx="10"/>
  <text x="375" y="146">Book</text>
  <text class="code" x="375" y="168">book.html</text>
</svg>
== alt
The home page links to the open nights page and the booking page, and those two link to each other.
@end

### Who's it for?

Picture someone on a phone who heard about the place from a friend. They want to know what it is, when to come and how to book. That order is the order of your page.

@sort A visitor opens the home page on their phone. Where does each thing go?
== buckets
Top of the page
Further down
Leave it out
== items
1 What you can do there and when | The reason they came.
1 A button to book | The one thing you'd like them to do.
2 What happens on a night | Read once they're interested.
2 How to get there | Needed after they decide to come.
3 A welcome speech from the chair that fills the screen | It pushes the answers out of sight.
3 A video that starts by itself | It costs data and attention, and answers nothing.
== why
Settle what people need, and in what order, before you touch any style.
@end

## Give the home page its shape

Start with meaning. A good page is readable before it has any style, because a phone, a screen reader and a search engine read the HTML.

@pic The home page and its class names
<svg viewBox="0 0 460 330">
  <rect class="box" x="10" y="10" width="440" height="310" rx="12"/>
  <rect class="dash" x="26" y="26" width="408" height="40" rx="6"/>
  <text class="code start" x="40" y="51">header.top  a.brand  nav</text>
  <rect class="main" x="26" y="78" width="408" height="102" rx="8"/>
  <text class="code start" x="40" y="104">section.hero</text>
  <text class="code start" x="56" y="132">p.kicker h1 p.lead</text>
  <text class="code start" x="56" y="160">a.button  img</text>
  <rect class="box" x="26" y="192" width="408" height="80" rx="8"/>
  <text class="code start" x="40" y="218">div.cards</text>
  <text class="code start" x="56" y="250">article.card  x 3</text>
  <rect class="dash" x="26" y="282" width="408" height="28" rx="6"/>
  <text class="code start" x="40" y="301">footer</text>
</svg>
== alt
The page from top to bottom: header with brand and nav, the hero section with its text, button and picture, three cards, and a footer.
@end

@web html Step 1: give the home page its shape
`index.html` holds the committee's words as a pile of `div`s. Turn it into a real page:

1. Set the language, and give it a `title`.
2. A skip link first, then a `header` with the name and a `nav` of three links: `index.html`, `nights.html`, `book.html`.
3. A `main` with one `h1`, an `h2` for "A night with us" and "Find us", and three `article`s with `h3` titles.
4. A `footer`, an `alt` for the picture, and "Book a place" as a link.

The classes matter for the next step. Use `skip`, `top`, `brand`, `hero`, `kicker`, `lead`, `button`, `cards` and `card`, as the picture above shows them.
== file index.html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div>Larkhill Observatory</div>
    <div>Home · Open nights · Book</div>
    <div>Open on clear Friday nights</div>
    <div>See Saturn with your own eyes</div>
    <div>Our telescope is older than most of our visitors. Come and look through it.</div>
    <div>Book a place</div>
    <img src="sky.svg" width="640" height="480">
    <div>A night with us</div>
    <div>Look up</div>
    <div>Take turns at the telescope. A volunteer finds each target for you.</div>
    <div>Ask anything</div>
    <div>Why is Mars red? How far is that? No question is too small.</div>
    <div>Warm up</div>
    <div>There's cocoa in the hut, and a talk if clouds roll in.</div>
    <div>Find us</div>
    <div>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</div>
    <div>Run by volunteers on Larkhill Lane since 1987.</div>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.6; padding: 16px; }
img { max-width: 100%; height: auto; }
== lock sky.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" rx="24" fill="#141b3c"/><g fill="#fff"><circle cx="70" cy="80" r="3"/><circle cx="150" cy="44" r="2"/><circle cx="232" cy="118" r="2"/><circle cx="318" cy="52" r="3"/><circle cx="560" cy="200" r="2"/><circle cx="96" cy="196" r="2"/><circle cx="590" cy="60" r="3"/><circle cx="394" cy="150" r="2"/></g><circle cx="480" cy="104" r="34" fill="#e8b45a"/><ellipse cx="480" cy="104" rx="66" ry="16" fill="none" stroke="#f3d9a4" stroke-width="7" transform="rotate(-18 480 104)"/><path d="M0 400C120 330 230 350 330 372s210 10 310-38v122a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#0b1026"/><path d="M190 372v-60a86 86 0 0 1 172 0v60z" fill="#c9cfe8"/><path d="M262 228h28v92h-28z" fill="#141b3c"/><path d="M278 262l92-62 16 24-92 62z" fill="#8f98c4"/><rect x="178" y="366" width="196" height="30" rx="6" fill="#aab2d6"/></svg>
== lock nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <p>Coming Fridays:</p>
      <p>8 January, 19:00, The Moon and Jupiter</p>
      <p>12 February, 19:00, The Orion Nebula</p>
      <p>12 March, 20:00, Mars and twin stars</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <p>Tell us your name, your email, which night and how many of you.</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong index.html | headings and parts are right, but the link to book is still plain text
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <p class="button">Book a place</p>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong index.html | the picture has no words for people who can't see it
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== tests
test('the page says its language and has a title', () => {
  expect(document.documentElement.lang).toMatch(/^en/);
  expect(document.title).toMatch(/larkhill/i);
});
test('there is one header, main and footer, and three links in nav', () => {
  expect($$('header')).toHaveLength(1);
  expect($$('main')).toHaveLength(1);
  expect($$('footer')).toHaveLength(1);
  expect($$('nav a').map((a) => a.getAttribute('href'))).toEqual(['index.html', 'nights.html', 'book.html']);
});
test('the headings make an outline', () => {
  expect($$('h1')).toHaveLength(1);
  expect($$('h2')).toHaveLength(2);
  expect($$('article h3')).toHaveLength(3);
});
test('the first press of Tab finds a skip link to main', async () => {
  await user.tab();
  expect(document.activeElement.getAttribute('href')).toBe('#' + $('main').id);
});
test('the picture is described and Book a place is a link to the booking page', () => {
  expect($('img').getAttribute('alt')?.length ?? 0).toBeGreaterThan(10);
  expect(screen.getByRole('link', { name: 'Book a place' }).getAttribute('href')).toBe('book.html');
});
== hint
Work from the top. The first `div` is the brand link, the second is the `nav`.
== hint
Each card is `<article class="card">` with an `h3` and a `p`. The three sit in `<div class="cards">`.
== why
It still looks plain, and that's right. A screen reader, a search engine and the style sheet you're about to write can all tell what each part is.
@end

## Give it a look

A look that seems designed comes from few decisions, made once. Pick two typefaces, a handful of colours and one rhythm of space, then use them everywhere.

@pic The palette and what each colour does
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="100" height="60" rx="10"/>
  <text class="code" x="60" y="55">--paper</text>
  <text class="soft" x="60" y="110">page</text>
  <rect class="box" x="122" y="20" width="100" height="60" rx="10"/>
  <text class="code" x="172" y="55">--ink</text>
  <text class="soft" x="172" y="110">words</text>
  <rect class="main" x="234" y="20" width="100" height="60" rx="10"/>
  <text class="code" x="284" y="55">--brand</text>
  <text class="soft" x="284" y="110">links</text>
  <rect class="mark" x="346" y="20" width="104" height="60" rx="10"/>
  <text class="code" x="398" y="55">--accent</text>
  <text class="soft" x="398" y="110">one button</text>
</svg>
== alt
Four colour names with their jobs: paper for the page, ink for words, brand for links and accent for the one button.
@end

@web html Step 2: give it a look
Write `style.css`. The **Goal** tab shows where to get to.

1. On `:root`: `--paper: #fbf8f2`, `--surface: #ffffff`, `--ink: #1b2236`, `--brand: #2b3a8f`, `--accent: #f0b354`, `--line: #e2dccd`.
2. Headings and `.brand` in `Georgia, serif`, the rest in `system-ui, sans-serif` with a `line-height` of 1.6. The `h1` grows with the screen, using `clamp()`.
3. The `.top` header is a row: name on the left, links on the right.
4. `.button` is a pill in the accent colour with dark words.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== file style.css
/* 1. Name your colours and space in :root */

/* 2. Text: body, headings, links */

/* 3. The header, the button and the spacing */
img { max-width: 100%; height: auto; }
== lock sky.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" rx="24" fill="#141b3c"/><g fill="#fff"><circle cx="70" cy="80" r="3"/><circle cx="150" cy="44" r="2"/><circle cx="232" cy="118" r="2"/><circle cx="318" cy="52" r="3"/><circle cx="560" cy="200" r="2"/><circle cx="96" cy="196" r="2"/><circle cx="590" cy="60" r="3"/><circle cx="394" cy="150" r="2"/></g><circle cx="480" cy="104" r="34" fill="#e8b45a"/><ellipse cx="480" cy="104" rx="66" ry="16" fill="none" stroke="#f3d9a4" stroke-width="7" transform="rotate(-18 480 104)"/><path d="M0 400C120 330 230 350 330 372s210 10 310-38v122a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#0b1026"/><path d="M190 372v-60a86 86 0 0 1 172 0v60z" fill="#c9cfe8"/><path d="M262 228h28v92h-28z" fill="#141b3c"/><path d="M278 262l92-62 16 24-92 62z" fill="#8f98c4"/><rect x="178" y="366" width="196" height="30" rx="6" fill="#aab2d6"/></svg>
== lock nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <p>Coming Fridays:</p>
      <p>8 January, 19:00, The Moon and Jupiter</p>
      <p>12 February, 19:00, The Orion Nebula</p>
      <p>12 March, 20:00, Mars and twin stars</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <p>Tell us your name, your email, which night and how many of you.</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== solve style.css
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
== wrong style.css | colours are typed in place and never named
body { font-family: system-ui; line-height: 1.6; color: #1b2236; background-color: #fbf8f2; }
h1 { font-family: Georgia, serif; font-size: clamp(2.25rem, 7vw, 3.75rem); }
.top { display: flex; justify-content: space-between; }
.button { display: inline-block; background-color: #f0b354; padding: 12px 24px; border-radius: 999px; }
== wrong style.css | the header is left as three stacked lines
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
== tests
test('the colours are named and used', () => {
  expect(css('html', '--brand')).not.toBe('');
  expect(css('html', '--ink')).not.toBe('');
  const green = 'rgb(20, 110, 60)';
  document.documentElement.style.setProperty('--brand', green);
  expect(css('nav a', 'color')).toBe(green);
});
test('headings are serif and body text is comfortable', () => {
  expect(css('h1', 'fontFamily')).toMatch(/georgia/i);
  expect(parseFloat(css('.lead', 'lineHeight')) / parseFloat(css('.lead', 'fontSize'))).toBeGreaterThanOrEqual(1.4);
});
test('the main heading is bigger on a wide screen than on a phone', async () => {
  await viewport(390);
  await waitFor(() => expect(window.innerWidth).toBe(390));
  const small = parseFloat(css('h1', 'fontSize'));
  await viewport(1000);
  await waitFor(() => expect(window.innerWidth).toBe(1000));
  expect(parseFloat(css('h1', 'fontSize'))).toBeGreaterThan(small);
});
test('the name sits left and the links right', async () => {
  await viewport(1000);
  await waitFor(() => expect(window.innerWidth).toBe(1000));
  expect(rect('nav').left).toBeGreaterThan(rect('.brand').right + 100);
});
test('Book a place looks like a button', () => {
  expect(css('.button', 'backgroundColor')).not.toBe('rgba(0, 0, 0, 0)');
  expect(parseFloat(css('.button', 'paddingLeft'))).toBeGreaterThanOrEqual(12);
  expect(parseFloat(css('.button', 'borderTopLeftRadius'))).toBeGreaterThan(4);
});
== goal
== hint
Start with `body`: `margin: 0`, the font, `color: var(--ink)` and `background-color: var(--paper)`.
== hint
For the header: `.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; }`
== hint
Give `.top`, `main` and `footer` the same `max-width` and `margin: 0 auto`, so their edges line up.
== why
Three decisions do most of the work: two typefaces, a small set of named colours, and generous space. One accent colour, used only for the thing you want pressed.
@end

## Fit every screen

The home page works on a phone already, because a phone wants one column and blocks stack on their own. A wide screen has room to spare, so you add to it.

@pic The same content on two screens
<svg viewBox="0 0 460 230">
  <rect class="box" x="20" y="14" width="120" height="180" rx="14"/>
  <rect class="main" x="34" y="30" width="92" height="40" rx="6"/>
  <rect class="mark" x="34" y="78" width="92" height="40" rx="6"/>
  <rect class="box" x="34" y="126" width="92" height="24" rx="6"/>
  <rect class="box" x="34" y="156" width="92" height="24" rx="6"/>
  <text x="80" y="220">Phone</text>
  <rect class="box" x="180" y="34" width="270" height="140" rx="10"/>
  <rect class="main" x="194" y="48" width="116" height="60" rx="6"/>
  <rect class="mark" x="320" y="48" width="116" height="60" rx="6"/>
  <rect class="box" x="194" y="122" width="74" height="40" rx="6"/>
  <rect class="box" x="278" y="122" width="74" height="40" rx="6"/>
  <rect class="box" x="362" y="122" width="74" height="40" rx="6"/>
  <text x="315" y="220">Laptop</text>
</svg>
== alt
On a phone the words, picture and cards are stacked. On a laptop the words and picture sit side by side, with three cards in a row beneath.
@end

@web html Step 3: every screen, light and dark
Add to the end of `style.css`:

1. The three `.card`s sit in a grid that fits as many columns as there's room for, each at least `14rem`. Give each card a surface colour, a thin border and round corners.
2. From `48rem`, the `.hero` has two columns: words, then picture.
3. A dark theme: new values for the colour names under `prefers-color-scheme: dark`.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== file style.css
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
== lock sky.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" rx="24" fill="#141b3c"/><g fill="#fff"><circle cx="70" cy="80" r="3"/><circle cx="150" cy="44" r="2"/><circle cx="232" cy="118" r="2"/><circle cx="318" cy="52" r="3"/><circle cx="560" cy="200" r="2"/><circle cx="96" cy="196" r="2"/><circle cx="590" cy="60" r="3"/><circle cx="394" cy="150" r="2"/></g><circle cx="480" cy="104" r="34" fill="#e8b45a"/><ellipse cx="480" cy="104" rx="66" ry="16" fill="none" stroke="#f3d9a4" stroke-width="7" transform="rotate(-18 480 104)"/><path d="M0 400C120 330 230 350 330 372s210 10 310-38v122a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#0b1026"/><path d="M190 372v-60a86 86 0 0 1 172 0v60z" fill="#c9cfe8"/><path d="M262 228h28v92h-28z" fill="#141b3c"/><path d="M278 262l92-62 16 24-92 62z" fill="#8f98c4"/><rect x="178" y="366" width="196" height="30" rx="6" fill="#aab2d6"/></svg>
== lock nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <p>Coming Fridays:</p>
      <p>8 January, 19:00, The Moon and Jupiter</p>
      <p>12 February, 19:00, The Orion Nebula</p>
      <p>12 March, 20:00, Mars and twin stars</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <p>Tell us your name, your email, which night and how many of you.</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== solve style.css
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space);
}
.card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 1rem;
  padding: 1.25rem;
}
@media (min-width: 48rem) {
  .hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .hero img { margin-top: 0; }
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --paper: #0f1424;
    --surface: #182036;
    --ink: #eceaf4;
    --brand: #b4c0ff;
    --line: #2d3756;
  }
}
== wrong style.css | two hero columns at every width, which squeezes a phone
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space);
}
.card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 1rem;
  padding: 1.25rem;
}
@media (min-width: 48rem) {
  .hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .hero img { margin-top: 0; }
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --paper: #0f1424;
    --surface: #182036;
    --ink: #eceaf4;
    --brand: #b4c0ff;
    --line: #2d3756;
  }
}
.hero { display: grid; grid-template-columns: 1fr 1fr; }
== wrong style.css | no dark theme
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space);
}
.card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 1rem;
  padding: 1.25rem;
}
@media (min-width: 48rem) {
  .hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .hero img { margin-top: 0; }
}

== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const setting = (dark) => {
  for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
    if (rule.media && rule.media.mediaText.includes('prefers-color-scheme')) rule.media.mediaText = rule.media.mediaText.includes('dark') === dark ? 'all' : 'not all';
  }
};
test('on a phone everything is one column and nothing sticks out', async () => {
  await size(360);
  expect(rect('.hero img').top).toBeGreaterThanOrEqual(rect('.hero .button').bottom);
  const [a, b] = $$('.card').map((c) => rect(c));
  expect(b.top).toBeGreaterThanOrEqual(a.bottom);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
});
test('on a laptop the words sit beside the picture and the cards make a row', async () => {
  await size(1000);
  expect(rect('.hero img').left).toBeGreaterThan(rect('.hero h1').left + 200);
  const [a, b, c] = $$('.card').map((x) => rect(x));
  expect(Math.abs(a.top - c.top)).toBeLessThan(2);
  expect(b.left).toBeGreaterThan(a.right);
});
test('the cards stand out from the page', () => {
  expect(css('.card', 'borderTopStyle')).toBe('solid');
  expect(parseFloat(css('.card', 'paddingLeft'))).toBeGreaterThanOrEqual(12);
});
test('with the dark setting the page is dark and the words light', () => {
  setting(true);
  const sum = (c) => c.match(/\d+/g).slice(0, 3).reduce((x, y) => x + Number(y), 0);
  expect(sum(css('body', 'backgroundColor'))).toBeLessThan(150);
  expect(sum(css('body', 'color'))).toBeGreaterThan(550);
});
== goal
== hint
`grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));` on `.cards`.
== hint
The hero's two columns go inside `@media (min-width: 48rem)`.
== hint
In the dark, redeclare `--paper`, `--surface`, `--ink`, `--brand` and `--line` on `:root`. `color-scheme: dark;` there too.
== why
One style sheet now serves a phone, a laptop and both settings. The dark theme took a few lines because every colour has a name.
@end

## A page of dates

Dates, times and subjects belong in a table, because each value has a row and a column.

@pic One night, one row
<svg viewBox="0 0 460 150">
  <rect class="mark" x="10" y="14" width="440" height="38"/>
  <text x="80" y="38">Date</text>
  <text x="200" y="38">Doors</text>
  <text x="350" y="38">What to look for</text>
  <rect class="box" x="10" y="52" width="440" height="38"/>
  <text x="80" y="76">8 January</text>
  <text x="200" y="76">19:00</text>
  <text x="350" y="76">Moon, Jupiter</text>
  <rect class="box" x="10" y="90" width="440" height="38"/>
  <text x="80" y="114">12 February</text>
  <text x="200" y="114">19:00</text>
  <text x="350" y="114">Orion Nebula</text>
</svg>
== alt
A table with the columns Date, Doors and What to look for, and one row for each night.
@end

@web html Step 4: put the dates in a table
The dates on `nights.html` are loose paragraphs. Replace them with a table: a `caption`, column headings "Date", "Doors" and "What to look for", and a row for each night. The date is the heading of its row. Wrap the table in `<div class="scroll">`, so a narrow phone can scroll it sideways.
== url /nights.html
== file nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <p>Coming Fridays:</p>
      <p>8 January, 19:00, The Moon and Jupiter</p>
      <p>12 February, 19:00, The Orion Nebula</p>
      <p>12 March, 20:00, Mars and twin stars</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock style.css
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space);
}
.card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 1rem;
  padding: 1.25rem;
}
@media (min-width: 48rem) {
  .hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .hero img { margin-top: 0; }
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --paper: #0f1424;
    --surface: #182036;
    --ink: #eceaf4;
    --brand: #b4c0ff;
    --line: #2d3756;
  }
}
table { width: 100%; border-collapse: collapse; }
caption { text-align: left; padding-bottom: 0.5rem; }
th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid var(--line); }
tbody tr:nth-child(odd) { background-color: var(--surface); }
.scroll { overflow: auto; }
== lock sky.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" rx="24" fill="#141b3c"/><g fill="#fff"><circle cx="70" cy="80" r="3"/><circle cx="150" cy="44" r="2"/><circle cx="232" cy="118" r="2"/><circle cx="318" cy="52" r="3"/><circle cx="560" cy="200" r="2"/><circle cx="96" cy="196" r="2"/><circle cx="590" cy="60" r="3"/><circle cx="394" cy="150" r="2"/></g><circle cx="480" cy="104" r="34" fill="#e8b45a"/><ellipse cx="480" cy="104" rx="66" ry="16" fill="none" stroke="#f3d9a4" stroke-width="7" transform="rotate(-18 480 104)"/><path d="M0 400C120 330 230 350 330 372s210 10 310-38v122a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#0b1026"/><path d="M190 372v-60a86 86 0 0 1 172 0v60z" fill="#c9cfe8"/><path d="M262 228h28v92h-28z" fill="#141b3c"/><path d="M278 262l92-62 16 24-92 62z" fill="#8f98c4"/><rect x="178" y="366" width="196" height="30" rx="6" fill="#aab2d6"/></svg>
== lock book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <p>Tell us your name, your email, which night and how many of you.</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== solve nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <div class="scroll">
        <table>
          <caption>Coming Fridays</caption>
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Doors</th><th scope="col">What to look for</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">8 January</th><td>19:00</td><td>The Moon and Jupiter</td></tr>
            <tr><th scope="row">12 February</th><td>19:00</td><td>The Orion Nebula</td></tr>
            <tr><th scope="row">12 March</th><td>20:00</td><td>Mars and twin stars</td></tr>
          </tbody>
        </table>
      </div>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong nights.html | the top row is made of ordinary cells
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <div class="scroll">
        <table>
          <caption>Coming Fridays</caption>
          <thead>
            <tr><td>Date</td><td>Doors</td><td>What to look for</td></tr>
          </thead>
          <tbody>
            <tr><th scope="row">8 January</th><td>19:00</td><td>The Moon and Jupiter</td></tr>
            <tr><th scope="row">12 February</th><td>19:00</td><td>The Orion Nebula</td></tr>
            <tr><th scope="row">12 March</th><td>20:00</td><td>Mars and twin stars</td></tr>
          </tbody>
        </table>
      </div>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong nights.html | no caption, so the table doesn't say what it lists
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <div class="scroll">
        <table>
          
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Doors</th><th scope="col">What to look for</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">8 January</th><td>19:00</td><td>The Moon and Jupiter</td></tr>
            <tr><th scope="row">12 February</th><td>19:00</td><td>The Orion Nebula</td></tr>
            <tr><th scope="row">12 March</th><td>20:00</td><td>Mars and twin stars</td></tr>
          </tbody>
        </table>
      </div>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== tests
test('the table has a caption', () => {
  expect($('table caption')?.textContent.trim().length ?? 0).toBeGreaterThan(3);
});
test('the three columns have headings', () => {
  expect($$('thead th[scope="col"]').map((t) => t.textContent.trim().toLowerCase())).toEqual(['date', 'doors', 'what to look for']);
});
test('each night is a row, headed by its date', () => {
  const rows = $$('tbody tr');
  expect(rows).toHaveLength(3);
  for (const r of rows) expect(r.querySelector('th[scope="row"]')).toBeTruthy();
  expect(rows[1]).toHaveTextContent('Orion');
});
== hint
`thead` holds the row of headings, `tbody` the three nights.
== hint
A row looks like `<tr><th scope="row">8 January</th><td>19:00</td><td>The Moon and Jupiter</td></tr>`
== why
A screen reader can now say "12 February, Doors, 19:00". In the loose paragraphs, that link between a time and its date was only visible.
@end

## Take bookings

The last page asks for something, so ask for as little as you can. Four things are enough to hold a place.

@flow What happens to a booking
== between Visitor | Browser | Server
== steps
1 > 2 fills in the form and presses the button
2 . checks the required fields and the email
2 > 3 sends name, email, night and people
3 . checks them again and saves the booking
== note
This site has no server yet, so the browser only puts the answers in the address.
@end

@web html Step 5: take bookings
On `book.html`, build the form. It asks for:

1. A name, and an email address. Both are required.
2. The night, chosen from a list of the three dates.
3. How many people, a number with `min="1"` and `max="6"`.

Every field has a `label` and a `name`, and a button sends it. Give the form `action="book.html"`, the page the answers go to. In the `head`, add the description, the icon and the four `og:` lines. The pictures' address is `https://larkhill.example/card.jpg`, and the page's is `https://larkhill.example/book.html`.
== url /book.html
== file book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <p>Tell us your name, your email, which night and how many of you.</p>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <section class="hero">
        <div>
          <p class="kicker">Open on clear Friday nights</p>
          <h1>See Saturn with your own eyes</h1>
          <p class="lead">Our telescope is older than most of our visitors. Come and look through it.</p>
          <a class="button" href="book.html">Book a place</a>
        </div>
        <img src="sky.svg" alt="The observatory dome on a hill, with Saturn in a starry sky" width="640" height="480">
      </section>
      <section>
        <h2>A night with us</h2>
        <div class="cards">
          <article class="card">
            <h3>Look up</h3>
            <p>Take turns at the telescope. A volunteer finds each target for you.</p>
          </article>
          <article class="card">
            <h3>Ask anything</h3>
            <p>Why is Mars red? How far is that? No question is too small.</p>
          </article>
          <article class="card">
            <h3>Warm up</h3>
            <p>There's cocoa in the hut, and a talk if clouds roll in.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>Find us</h2>
        <p>Larkhill Lane, ten minutes on foot from the number 8 bus. Bring a warm coat.</p>
      </section>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== lock style.css
:root {
  --paper: #fbf8f2;
  --surface: #ffffff;
  --ink: #1b2236;
  --brand: #2b3a8f;
  --accent: #f0b354;
  --line: #e2dccd;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--paper);
}
h1, h2, h3, .brand {
  font-family: Georgia, serif;
  line-height: 1.15;
}
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); margin: 0 0 1rem; }
h2 { font-size: 1.75rem; }
h3 { font-size: 1.25rem; margin: 0; }
p { max-width: 60ch; }
a { color: var(--brand); }
a:focus-visible { outline: 3px solid var(--brand); }
img { max-width: 100%; height: auto; }
.top, main, footer {
  max-width: 68rem;
  margin: 0 auto;
  padding: var(--space) 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--space);
  border-bottom: 1px solid var(--line);
}
.brand { font-size: 1.25rem; font-weight: bold; text-decoration: none; }
nav { display: flex; gap: 1.25rem; }
main { padding-top: 2rem; }
section { padding: 2rem 0; }
.kicker { color: var(--brand); font-weight: bold; margin: 0; }
.lead { font-size: 1.2rem; }
.hero img { margin-top: 1.5rem; }
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  text-decoration: none;
}
footer { border-top: 1px solid var(--line); }
.skip { position: absolute; left: -999px; }
.skip:focus-visible { left: 1rem; top: 1rem; background-color: var(--surface); padding: 0.5rem; }
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space);
}
.card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 1rem;
  padding: 1.25rem;
}
@media (min-width: 48rem) {
  .hero {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 3rem;
  }
  .hero img { margin-top: 0; }
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --paper: #0f1424;
    --surface: #182036;
    --ink: #eceaf4;
    --brand: #b4c0ff;
    --line: #2d3756;
  }
}
table { width: 100%; border-collapse: collapse; }
caption { text-align: left; padding-bottom: 0.5rem; }
th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid var(--line); }
tbody tr:nth-child(odd) { background-color: var(--surface); }
.scroll { overflow: auto; }
form { max-width: 24rem; }
label { display: block; font-weight: bold; margin-bottom: 0.25rem; }
input, select, button {
  font-size: 1rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid #7a8199;
  border-radius: 0.5rem;
}
input, select { width: 100%; }
input:user-invalid { border-color: #c0392b; }
button {
  background-color: var(--accent);
  color: #1b2236;
  font-weight: bold;
  border: 0;
  border-radius: 999px;
  padding: 0.75rem 1.5rem;
}
== lock sky.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><rect width="640" height="480" rx="24" fill="#141b3c"/><g fill="#fff"><circle cx="70" cy="80" r="3"/><circle cx="150" cy="44" r="2"/><circle cx="232" cy="118" r="2"/><circle cx="318" cy="52" r="3"/><circle cx="560" cy="200" r="2"/><circle cx="96" cy="196" r="2"/><circle cx="590" cy="60" r="3"/><circle cx="394" cy="150" r="2"/></g><circle cx="480" cy="104" r="34" fill="#e8b45a"/><ellipse cx="480" cy="104" rx="66" ry="16" fill="none" stroke="#f3d9a4" stroke-width="7" transform="rotate(-18 480 104)"/><path d="M0 400C120 330 230 350 330 372s210 10 310-38v122a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#0b1026"/><path d="M190 372v-60a86 86 0 0 1 172 0v60z" fill="#c9cfe8"/><path d="M262 228h28v92h-28z" fill="#141b3c"/><path d="M278 262l92-62 16 24-92 62z" fill="#8f98c4"/><rect x="178" y="366" width="196" height="30" rx="6" fill="#aab2d6"/></svg>
== lock icon.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#141b3c"/><circle cx="16" cy="16" r="7" fill="#e8b45a"/><ellipse cx="16" cy="16" rx="13" ry="3.5" fill="none" stroke="#f3d9a4" stroke-width="2" transform="rotate(-18 16 16)"/></svg>
== lock nights.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open nights, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Open nights</h1>
      <div class="scroll">
        <table>
          <caption>Coming Fridays</caption>
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Doors</th><th scope="col">What to look for</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">8 January</th><td>19:00</td><td>The Moon and Jupiter</td></tr>
            <tr><th scope="row">12 February</th><td>19:00</td><td>The Orion Nebula</td></tr>
            <tr><th scope="row">12 March</th><td>20:00</td><td>Mars and twin stars</td></tr>
          </tbody>
        </table>
      </div>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== solve book.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
    <meta name="description" content="Look through our old telescope on clear Friday nights. Book a free place.">
    <link rel="icon" href="icon.svg">
    <meta property="og:title" content="Book a night at Larkhill Observatory">
    <meta property="og:description" content="Clear Friday nights, a big telescope and cocoa.">
    <meta property="og:image" content="https://larkhill.example/card.jpg">
    <meta property="og:url" content="https://larkhill.example/book.html">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <form action="book.html">
        <p>
          <label for="name">Your name</label>
          <input id="name" name="name" autocomplete="name" required>
        </p>
        <p>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" autocomplete="email" required>
        </p>
        <p>
          <label for="night">Which night</label>
          <select id="night" name="night">
            <option>8 January</option>
            <option>12 February</option>
            <option>12 March</option>
          </select>
        </p>
        <p>
          <label for="people">How many people</label>
          <input id="people" name="people" type="number" min="1" max="6" value="1" required>
        </p>
        <button>Send booking</button>
      </form>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong book.html | labels that aren't connected to their fields
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
    <meta name="description" content="Look through our old telescope on clear Friday nights. Book a free place.">
    <link rel="icon" href="icon.svg">
    <meta property="og:title" content="Book a night at Larkhill Observatory">
    <meta property="og:description" content="Clear Friday nights, a big telescope and cocoa.">
    <meta property="og:image" content="https://larkhill.example/card.jpg">
    <meta property="og:url" content="https://larkhill.example/book.html">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <form action="book.html">
        <p>
          <label>Your name</label>
          <input id="name" name="name" autocomplete="name" required>
        </p>
        <p>
          <label>Email</label>
          <input id="email" name="email" type="email" autocomplete="email" required>
        </p>
        <p>
          <label for="night">Which night</label>
          <select id="night" name="night">
            <option>8 January</option>
            <option>12 February</option>
            <option>12 March</option>
          </select>
        </p>
        <p>
          <label for="people">How many people</label>
          <input id="people" name="people" type="number" min="1" max="6" value="1" required>
        </p>
        <button>Send booking</button>
      </form>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== wrong book.html | no name on the email field, so it would never be sent
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a place, Larkhill Observatory</title>
    <link rel="stylesheet" href="style.css">
    <meta name="description" content="Look through our old telescope on clear Friday nights. Book a free place.">
    <link rel="icon" href="icon.svg">
    <meta property="og:title" content="Book a night at Larkhill Observatory">
    <meta property="og:description" content="Clear Friday nights, a big telescope and cocoa.">
    <meta property="og:image" content="https://larkhill.example/card.jpg">
    <meta property="og:url" content="https://larkhill.example/book.html">
  </head>
  <body>
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <a class="brand" href="index.html">Larkhill Observatory</a>
      <nav>
        <a href="index.html">Home</a>
        <a href="nights.html">Open nights</a>
        <a href="book.html">Book</a>
      </nav>
    </header>
    <main id="content">
      <h1>Book a place</h1>
      <form action="book.html">
        <p>
          <label for="name">Your name</label>
          <input id="name" name="name" autocomplete="name" required>
        </p>
        <p>
          <label for="email">Email</label>
          <input id="email" type="email" autocomplete="email" required>
        </p>
        <p>
          <label for="night">Which night</label>
          <select id="night" name="night">
            <option>8 January</option>
            <option>12 February</option>
            <option>12 March</option>
          </select>
        </p>
        <p>
          <label for="people">How many people</label>
          <input id="people" name="people" type="number" min="1" max="6" value="1" required>
        </p>
        <button>Send booking</button>
      </form>
    </main>
    <footer>
      <p>Run by volunteers on Larkhill Lane since 1987.</p>
    </footer>
  </body>
</html>
== tests
const field = (re) => screen.getByLabelText(re);
test('every field has a label and a name', () => {
  const all = $$('form input, form select');
  expect(all.length).toBeGreaterThanOrEqual(4);
  for (const f of all) {
    expect(f.labels.length, 'A field has no label connected to it').toBeGreaterThan(0);
    expect(f.name, 'A field has no name').toBeTruthy();
  }
});
test('name and email are required, and email is checked', () => {
  expect(field(/name/i).required).toBe(true);
  expect(field(/email/i).required).toBe(true);
  expect(field(/email/i).type).toBe('email');
});
test('the night is a list and the number stops at 6', () => {
  expect($$('select option')).toHaveLength(3);
  const n = $('input[type="number"]');
  expect([n.min, n.max]).toEqual(['1', '6']);
});
test('a filled form is sent by its button', async () => {
  await user.type(field(/name/i), 'Noor');
  await user.type(field(/email/i), 'noor@example.com');
  await user.click(screen.getByRole('button'));
  expect(submits.length).toBe(1);
});
test('a shared link gets a card', () => {
  const doc = new DOMParser().parseFromString(source('book.html'), 'text/html');
  for (const p of ['og:title', 'og:description']) expect(doc.querySelector(`meta[property="${p}"]`)?.content, `${p} is missing`).toBeTruthy();
  expect(doc.querySelector('meta[property="og:image"]')?.content).toBe('https://larkhill.example/card.jpg');
  expect(doc.querySelector('meta[property="og:url"]')?.content).toBe('https://larkhill.example/book.html');
  expect(doc.querySelector('meta[name="description"]')?.content).toBeTruthy();
  expect(doc.querySelector('link[rel="icon"]')).toBeTruthy();
});
== hint
Each field is a `p` with a `label for="..."` and an `input` whose `id` matches.
== hint
`type="email"` for the address, `select` with three `option`s for the night, `type="number" min="1" max="6"` for the people.
== why
The browser checks the fields before it sends anything. A real site would check them again on its server, because anyone can send data without using your form.
@end

## Before you hand it over

Checks by a program won't catch everything. Try the site yourself, with the Tab key, on a narrow preview and in the dark setting.

@inspect A colleague's version of the home page
Click everything you'd ask them to fix.
== html
<div class="top"><span>Larkhill Observatory</span></div>
<h1>Welcome to our website!!!</h1>
<p class="faint">Open nights are on clear Fridays at 19:00.</p>
<p>Click <a href="#">here</a> to book.</p>
<p class="tiny">Bring a warm coat and a torch.</p>
== css
:host { font-family: system-ui, sans-serif; line-height: 1.5; color: #1b2236; }
.faint { color: #b8bcc8; }
.tiny { font-size: 9px; }
== issues
h1 :: A heading that says nothing | It should say what the place offers, such as seeing Saturn.
.faint :: Grey on white | The most needed fact, the day and time, is the hardest to read.
a :: A link called "here" | Out of its sentence it says nothing. "Book a place" does.
.tiny :: Text too small to read | Nine pixels is a strain for anyone. Keep body text about 16 or more.
== why
Each of these takes a minute to fix and costs a visitor much more than a minute.
@end

@open A committee member asks for a slideshow of photos that changes every three seconds at the top of the home page. Answer in a few sentences.
== model
I'd leave it out. People open the page to learn when to come and how to book, and a moving picture pulls the eye away from that. Readers can't finish one slide before the next arrives, and movement is uncomfortable for some. One good photo at the top does the job, and more can go further down where people can look at their own pace.
== rubric
- Says what visitors came for
- Gives a reason against movement that starts by itself
- Offers something else instead
@end

@ask
? Can I put this on the internet now?
Yes. These are ordinary files, so any host for static sites can serve them. Publishing is covered in its own course.
? Why does my site look different from the goal?
Small differences are fine. Compare the spacing and sizes first, since they're what the eye notices.
@end

@card What do you settle before you style a page? :: What visitors need, and in what order.
@card Name four checks to make by hand before a page goes out. :: Tab key only, a phone-wide screen, the dark setting and whether text is easy to read.
@card A browser checks a form's fields. Why check again on the server? :: Anyone can send data without using your form.
