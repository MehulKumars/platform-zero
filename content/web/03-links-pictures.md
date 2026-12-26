---
title: Links and pictures
goal: Connect several pages with addresses that work, and add images everyone can use.
min: 26
needs: web/how-the-web, web/first-page, web/meaning
---
A link is an `a` element whose `href` says where to go. The address can be **absolute**, with everything spelled out, such as `https://example.org/shop`. Or it can be **relative**, worked out from the page you're on.

Guess first. The code below asks the browser to work out three addresses, using the same rules it follows for every link and image. `..` means the folder above.

@predict js You're on the family tickets page. Which three paths come out?
const page = 'https://citymuseum.org/visit/tickets/family.html';

console.log(new URL('prices.html', page).pathname);
console.log(new URL('../hours.html', page).pathname);
console.log(new URL('/shop', page).pathname);
== options
/visit/tickets/prices.html\n/visit/hours.html\n/shop
/prices.html\n/hours.html\n/shop
/visit/tickets/family.html/prices.html\n/visit/tickets/hours.html\n/visit/tickets/shop
== output
/visit/tickets/prices.html
/visit/hours.html
/shop
== why
A plain file name is looked for in the same folder as the current page. `../` goes up one folder first. A leading `/` starts from the top of the site, wherever you are.
@end

## How an address is worked out

The browser never requests a relative address as it stands. It first combines it with the address of the current page, called the **base**, to make a full one. This is called **resolving**, and it follows a fixed order.

@rule Resolving an address against the current page
Take the first line that fits what you wrote.

| You wrote | What is kept from the current address |
|---|---|
| `https://other.example/x` (has a scheme) | nothing, it's used as is |
| `//other.example/x` | the scheme |
| `/x` | scheme and host |
| `?x` | scheme, host and path |
| `#x` | scheme, host, path and query |
| anything else, such as `x` or `../x` | scheme, host and the path up to and including its **last** `/` |

In the last case, what you wrote replaces everything after that slash. Then `.` (this folder) is dropped, and each `..` removes the folder before it. You can't go above the top of the site.
@end

The last line has a consequence that catches people. A slash at the end of the current address changes the result.

@walk text The same link on two addresses
Two addresses that look like the same page. The first ends without a slash.
== code
https://citymuseum.org/city/visit
https://citymuseum.org/city/visit/
== step 1
| link = hours.html
| kept = /city/
It's "anything else". The last slash of `/city/visit` is the one before `visit`, so only `/city/` is kept.
== step 1
| result = /city/hours.html
`hours.html` goes where `visit` was. To the browser, `visit` without a slash is a file name.
== step 2
| ask: And on /city/visit/ with the slash? :: /city/visit/hours.html | /city/hours.html | /hours.html
| kept = /city/visit/
| result = /city/visit/hours.html
Here the last slash is at the end, so the whole path is kept. `visit` is a folder.
== step 1
| link = ../hours.html
| kept = /city/
| result = /hours.html
Now with `..` on the first address. Keep `/city/`, then `..` removes `city`.
== step 2
| kept = /city/visit/
| result = /city/hours.html
On the second, `..` removes `visit`. One slash in the base, and the link lands somewhere else.
@end

@code js Work out six addresses
You can ask the browser to resolve an address: `new URL(link, base).href` gives the full result as text. Before you let it, predict. Type the six **paths** between the empty quotes in `answers`, one per line, in order, for a reader who is on `https://shop.example/tea/green/sencha.html?size=2`. A path here means everything after `shop.example`, including any query or fragment.

1. `matcha.html`
2. `../black.html`
3. `/basket`
4. `?size=5`
5. `#reviews`
6. `./../../about.html`
== starter
const answers = [
  '',
  '',
  '',
  '',
  '',
  '',
];
== solution
const answers = [
  '/tea/green/matcha.html',
  '/tea/black.html',
  '/basket',
  '/tea/green/sencha.html?size=5',
  '/tea/green/sencha.html?size=2#reviews',
  '/about.html',
];
== tests
const base = 'https://shop.example/tea/green/sencha.html?size=2';
const right = (link) => new URL(link, base).href.slice('https://shop.example'.length);
check('1: matcha.html', answers[0], right('matcha.html'));
check('2: ../black.html', answers[1], right('../black.html'));
check('3: /basket', answers[2], right('/basket'));
check('4: ?size=5', answers[3], right('?size=5'));
check('5: #reviews', answers[4], right('#reviews'));
check('6: ./../../about.html', answers[5], right('./../../about.html'));
== wrong
const answers = [
  '/matcha.html',
  '/black.html',
  '/basket',
  '?size=5',
  '#reviews',
  '/about.html',
];
== hint
The current folder is `/tea/green/`: everything up to the last slash of the path. The file name `sencha.html` is not a folder.
== hint
`?size=5` keeps the path, file name included, and replaces the query. `#reviews` keeps the path and the query.
== why
Each line is one row of the table. The last one drops the `.`, then goes up twice, from `/tea/green/` to `/`.
@end

Besides pages, `href` can hold other kinds of address. `mailto:hello@museum.example` opens an email and `tel:+441134960000` starts a call on a phone. The `download` attribute asks the browser to save the file instead of showing it. A `#prices` link jumps to the element with `id="prices"`, and capital letters count.

Write link text that makes sense on its own. Screen reader users can list all the links on a page, and five that say "click here" tell them nothing. "Ticket prices" does.

@why Why relative addresses exist
A site is a folder of files that link to each other. If every link spelled out the host, moving the site to a new name, or trying it on your own computer, would mean editing all of them. A relative address describes where the target is **from here**, so the whole folder can move and the links still work.
@end

@web html Repair the night tour's links
This page lives in the `tours` folder, and all four of its links are broken. Make them reach the home page, the visit page, the day tour next door, and the Prices heading on this page.
== url /tours/night.html
== file tours/night.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Night tour, City Museum</title>
    <link rel="stylesheet" href="/style.css">
  </head>
  <body>
    <nav>
      <a href="index.html">Home</a>
      <a href="visit.html">Visit</a>
      <a href="/day.html">Day tour</a>
    </nav>
    <main>
      <h1>Night tour</h1>
      <p><a href="#Prices">Jump to prices</a></p>
      <p>Torches, empty galleries and the stories behind the armour. Ninety minutes, Fridays at eight.</p>
      <p>Meet by the whale skeleton. The route has no stairs.</p>
      <h2 id="prices">Prices</h2>
      <p>Adults 18, under 16s 9.</p>
    </main>
  </body>
</html>
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>City Museum</title><link rel="stylesheet" href="/style.css"></head>
  <body><main><h1>City Museum</h1><p><a href="tours/night.html">Night tour</a></p></main></body>
</html>
== file visit.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Visit</title><link rel="stylesheet" href="/style.css"></head>
  <body><main><h1>Plan your visit</h1><p><a href="index.html">Home</a></p></main></body>
</html>
== file tours/day.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Day tour</title><link rel="stylesheet" href="/style.css"></head>
  <body><main><h1>Day tour</h1><p><a href="night.html">Night tour</a></p></main></body>
</html>
== file style.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 34rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid #dde3ea; }
a { color: #1f5fbf; }
== solve tours/night.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Night tour, City Museum</title>
    <link rel="stylesheet" href="/style.css">
  </head>
  <body>
    <nav>
      <a href="../index.html">Home</a>
      <a href="../visit.html">Visit</a>
      <a href="day.html">Day tour</a>
    </nav>
    <main>
      <h1>Night tour</h1>
      <p><a href="#prices">Jump to prices</a></p>
      <p>Torches, empty galleries and the stories behind the armour. Ninety minutes, Fridays at eight.</p>
      <p>Meet by the whale skeleton. The route has no stairs.</p>
      <h2 id="prices">Prices</h2>
      <p>Adults 18, under 16s 9.</p>
    </main>
  </body>
</html>
== wrong tours/night.html | thinking a plain name is looked for at the top of the site
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Night tour, City Museum</title><link rel="stylesheet" href="/style.css"></head>
  <body>
    <nav>
      <a href="index.html">Home</a>
      <a href="visit.html">Visit</a>
      <a href="tours/day.html">Day tour</a>
    </nav>
    <main>
      <h1>Night tour</h1>
      <p><a href="#prices">Jump to prices</a></p>
      <h2 id="prices">Prices</h2>
    </main>
  </body>
</html>
== tests
const night = () => new DOMParser().parseFromString(files['tours/night.html'], 'text/html');
const goes = (name) => {
  const link = [...night().querySelectorAll('a')].find((a) => a.textContent.trim() === name);
  expect(link, 'Keep the link called ' + name).toBeTruthy();
  return new URL(link.getAttribute('href'), 'http://localhost:3000/tours/night.html');
};
test('Home reaches the front page', () => {
  expect(['/', '/index.html']).toContain(goes('Home').pathname);
});
test('Visit reaches visit.html', () => {
  expect(goes('Visit').pathname).toBe('/visit.html');
});
test('Day tour reaches the file next door', () => {
  expect(goes('Day tour').pathname).toBe('/tours/day.html');
});
test('the jump link finds the Prices heading', () => {
  const to = goes('Jump to prices');
  expect(to.pathname).toBe('/tours/night.html');
  const target = night().getElementById(to.hash.slice(1));
  expect(target, 'No element has the id that the link asks for').toBeTruthy();
  expect(target).toHaveTextContent('Prices');
});
== hint
You're inside `tours`. To reach a file at the top, go up one level with `../`, or start the address with `/`.
== hint
The day tour is in the same folder as this page, so its file name is enough.
== why
Relative links keep working when the site moves to another domain. That's why links inside your own site are written without one.
@end

The same applies to every address in a page, `src` of pictures and `href` of stylesheets included.

## Pictures need words and a size

`img` is a void element, and `src` is the picture's address. `alt` is text that stands in for the picture: a screen reader speaks it, and it's shown if the file fails to load.

`width` and `height` are the image's own size in pixels. The browser reads them before the file has arrived and keeps a space of that shape free. Without them the text jumps down when the picture lands, while someone is reading.

Decide `alt` by asking what someone misses if the picture is gone.

@sort What should `alt` be for each picture?
== buckets
Describe what it shows
Say where the link goes
Leave it empty: alt=""
== items
1 A photo of the wheelchair entrance, on the access page | It answers a visitor's question, so describe what matters: a ramp and a wide door.
2 A museum logo in the corner that links to the front page | The link needs a name, such as "City Museum home".
3 A wavy line between two sections | Decoration. An empty `alt` makes screen readers skip it.
3 A small map pin beside the words "12 Mill Road" | The text already says it. Describing the pin adds noise.
1 A chart of visitor numbers in a report | Say the point of the chart, and give the figures in the text or a table.
== why
Leaving out `alt` is not the same as `alt=""`. An empty one says "nothing here to tell you". With no attribute at all, a screen reader can't know that, and may read the file name aloud.
@end

A `figure` element groups a picture with its caption, and the caption goes in a `figcaption` inside it.

A 400 pixel picture is also wider than some phones. The fix is two CSS declarations in the braces after `figure img` in `style.css`: `max-width: 100%;` stops it being wider than its space, and `height: auto;` lets the height follow. CSS gets its own lessons soon.

@web html Show the kayak
A boat hire page needs its photo, `images/kayak.svg`, which is 400 by 300. Give it `alt` words that say what's in it, and put it in a `figure` with the caption "Two-seater on Lake Arden". Add the wave line, `images/wave.svg`, below as decoration. The photo must shrink on a narrow phone without stretching.
== goal
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kayak hire</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Kayak hire</h1>

      <p>From 12 an hour, paddles and vests included.</p>
    </main>
  </body>
</html>
== file style.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 32rem; margin: 0 auto; padding: 1rem; }
figure { margin: 0; }
figure img { border-radius: 12px; display: block; }
figcaption { color: #556070; font-size: 0.875rem; padding-top: 0.5rem; }
== lock images/kayak.svg
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#cfe3ee"/><rect y="170" width="400" height="130" fill="#6fa3bd"/><path d="M0 170 L110 90 L190 170 Z" fill="#8fb39a"/><path d="M90 200 Q200 250 310 200 Z" fill="#d9704a"/><circle cx="170" cy="182" r="14" fill="#33424f"/><circle cx="235" cy="182" r="14" fill="#33424f"/></svg>
== lock images/wave.svg
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="20" viewBox="0 0 200 20"><path d="M0 10 Q25 0 50 10 T100 10 T150 10 T200 10" fill="none" stroke="#6fa3bd" stroke-width="3"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kayak hire</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Kayak hire</h1>
      <figure>
        <img src="images/kayak.svg" alt="An orange two-seat kayak on a calm lake below a green hill" width="400" height="300">
        <figcaption>Two-seater on Lake Arden</figcaption>
      </figure>
      <img src="images/wave.svg" alt="" width="200" height="20">
      <p>From 12 an hour, paddles and vests included.</p>
    </main>
  </body>
</html>
== solve style.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 32rem; margin: 0 auto; padding: 1rem; }
figure { margin: 0; }
figure img { border-radius: 12px; display: block; max-width: 100%; height: auto; }
figcaption { color: #556070; font-size: 0.875rem; padding-top: 0.5rem; }
== wrong style.css | limiting the width and forgetting height: auto, which squashes the picture
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 32rem; margin: 0 auto; padding: 1rem; }
figure { margin: 0; }
figure img { border-radius: 12px; display: block; max-width: 100%; }
figcaption { color: #556070; font-size: 0.875rem; padding-top: 0.5rem; }
== tests
const photo = () => $('figure img');
test('the photo loads and has words that describe it', async () => {
  expect(photo()).toBeTruthy();
  await waitFor(() => expect(photo().naturalWidth).toBe(400));
  expect(photo().alt.trim().split(/\s+/).length, 'Say what the picture shows, in a few words').toBeGreaterThanOrEqual(2);
  expect(photo().alt).not.toMatch(/\.svg|\.jpg/i);
});
test('the figure has its caption', () => {
  expect($('figure figcaption')).toHaveTextContent('Two-seater on Lake Arden');
});
test('the browser knows the size in advance', () => {
  expect(photo()).toHaveAttribute('width', '400');
  expect(photo()).toHaveAttribute('height', '300');
});
test('the wave is marked as decoration', () => {
  const wave = $$('img').find((i) => !i.closest('figure'));
  expect(wave, 'Add the wave as a second image').toBeTruthy();
  expect(wave).toHaveAttribute('alt', '');
});
test('on a narrow phone the photo fits and keeps its shape', async () => {
  await viewport(320);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(320));
  await waitFor(() => expect(rect(photo()).width).toBeLessThanOrEqual(290));
  expect(rect(photo()).height / rect(photo()).width).toBeCloseTo(0.75, 1);
});
== hint
The shape is `<figure>`, then the `img`, then `<figcaption>`, then `</figure>`.
== hint
In the CSS, give the figure's image `max-width: 100%`.
== hint
The `height` attribute still counts. Add `height: auto` so the height follows the width.
== why
The attributes give the shape, and the two CSS lines let it scale. You want both on almost every image.
@end

Which file format you use decides how big the download is:

| Format | Use it for |
|---|---|
| SVG | logos, icons, diagrams. It's made of shapes, so it stays sharp at any size |
| JPEG | photos, and it works everywhere |
| PNG | screenshots and flat art that needs exact pixels or see-through areas |
| WebP, AVIF | photos and art, usually much smaller than JPEG or PNG |

One picture doesn't suit every screen. The `picture` element and the `srcset` attribute let you offer several files, and you'll use them in the lesson on responsive pages.

## Waiting, and sound and video

`loading="lazy"` on an image tells the browser not to request it until the reader scrolls near it. That saves data for pictures far down a page. It's the wrong choice for a picture that's on screen at the start, because it delays the thing people came to see.

Sound and video have their own elements:

```html
<video controls width="640" height="360">
  <source src="tour.webm" type="video/webm">
  <source src="tour.mp4" type="video/mp4">
  <track kind="captions" src="tour.en.vtt" srclang="en" label="English">
</video>
```

`controls` shows the play button and the rest. The browser uses the first `source` whose type it can play. `track` adds captions, for people who can't hear the sound. `audio` works the same way, without a picture.

@spot html This home page feels slow to show its big photo. Which line is to blame?
== code
<img src="hero.jpg" alt="The museum at dusk" width="1200" height="600" loading="lazy"> <!--!! -->
<h1>City Museum</h1>
<img src="shop.jpg" alt="The museum shop" width="600" height="400" loading="lazy">  ~~ Far down the page. Waiting until someone scrolls near it saves data.
<video src="tour.mp4" controls preload="metadata" width="640" height="360">  ~~ Asks the browser to fetch only the length and other first details until someone presses play.
  <track kind="captions" src="tour.en.vtt" srclang="en" label="English">  ~~ Captions for people who can't hear the sound. A good line.
</video>  ~~ The closing tag.
== why
`loading="lazy"` delays an image until it's near the screen. The first big picture is on screen at once, so delaying it only makes people wait. Lazy load what's below. For video, give `controls` and captions, and don't autoplay sound.
@end

@deep Making the slash go away
When an address names a folder and the slash is missing, many servers answer with a **redirect**: a response that says "ask for the address with the slash instead". The browser does, and relative links then resolve from inside the folder. Not every server does this, so when you write a link to a folder, write the slash yourself.
@end

@ask
? Should my folders and file names follow a rule?
Lowercase, with hyphens for spaces: `night-tour.html`. Many servers treat `Photo.jpg` and `photo.jpg` as different files, even if your laptop doesn't.
? Should links open in a new tab?
Usually not. People expect the same tab and can open a new one themselves. If you must use `target="_blank"`, say so in the link text.
? Why can't my video start by itself?
Browsers generally block video with sound from starting on its own. Let people press play.
@end

@card On <code>/shop/cups/blue.html</code>, where does <code>href="../sale.html"</code> go? :: <code>/shop/sale.html</code>. <code>..</code> goes up one folder from the current page's folder.
@card Why does a trailing slash on the current address matter? :: A relative link keeps the path up to the last slash, so without it the last name is replaced.
@card When is <code>alt=""</code> right? :: When the picture is decoration or repeats the text beside it.
@card Why put <code>width</code> and <code>height</code> on an image? :: The browser can keep the space free before the file arrives, so the page doesn't jump.
@card Which image should not be lazy loaded? :: The big one that's on screen when the page opens.
