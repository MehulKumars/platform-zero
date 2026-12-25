---
title: Links and pictures
goal: Connect several pages with addresses that work, and add images everyone can use.
min: 15
needs: web/first-page, web/meaning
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

One more kind stays on the page. `href="#prices"` jumps to the element with `id="prices"`. Capital letters count, in ids and in file names on most servers.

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

## Pictures need words and a size

`img` has no closing tag. `src` is the address. `alt` is what the picture says, for people who can't see it and for when it fails to load. `width` and `height` are the image's own size in pixels, so the browser can keep a space of the right shape before the file arrives. Without them the text jumps down while someone is reading.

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
Leaving out `alt` is not the same as `alt=""`. With no attribute at all, a screen reader may read the file name aloud.
@end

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

## Different files for different screens

A wide banner can be unreadable on a phone. `picture` offers other files, each with a condition, and the `img` inside is the fallback. To send the same picture in several sizes, use `srcset` on the `img` and let the browser pick.

@demo html One picture element, two shapes
The preview is narrower than 2000 pixels. Change `500px` to `2000px` and watch which shape you get.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Picture</title>
    <style>body { margin: 1rem; } img { max-width: 100%; height: auto; }</style>
  </head>
  <body>
    <picture>
      <source media="(max-width: 500px)"
        srcset="data:image/svg+xml,<svg%20xmlns='http://www.w3.org/2000/svg'%20width='200'%20height='200'><rect%20width='200'%20height='200'%20fill='teal'/></svg>">
      <img alt="A coloured block" width="480" height="160"
        src="data:image/svg+xml,<svg%20xmlns='http://www.w3.org/2000/svg'%20width='480'%20height='160'><rect%20width='480'%20height='160'%20fill='coral'/></svg>">
    </picture>
  </body>
</html>
== tests
test('wide screens get the wide file, narrow screens the square one', async () => {
  await waitFor(() => expect($('img').currentSrc).toContain('coral'));
  await viewport(390);
  await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(390));
  const img = $('img');
  img.setAttribute('src', img.getAttribute('src'));
  await waitFor(() => expect(img.currentSrc).toContain('teal'));
});
== why
These tiny pictures are written into the address so the demo needs no files. In a real site, `srcset` holds names such as `banner-square.jpg`.
@end

@spot html This home page feels slow to show its big photo. Which line is to blame?
== code
<img src="hero.jpg" alt="The museum at dusk" width="1200" height="600" loading="lazy"> <!--!! -->
<h1>City Museum</h1>
<img src="shop.jpg" alt="The museum shop" width="600" height="400" loading="lazy">  ~~ Far down the page. Waiting until someone scrolls near it saves data.
<video src="tour.mp4" controls preload="metadata" width="640" height="360">  ~~ Only the length and first details are fetched until someone presses play.
  <track kind="captions" src="tour.en.vtt" srclang="en" label="English">  ~~ Captions for people who can't hear the sound. A good line.
</video>  ~~ The closing tag.
== why
`loading="lazy"` delays an image until it's near the screen. The first big picture is on screen at once, so delaying it only makes people wait. Lazy load what's below. For video, give `controls` and captions, and don't autoplay sound.
@end

@ask
? Should my folders and file names follow a rule?
Lowercase, with hyphens for spaces: `night-tour.html`. Many servers treat `Photo.jpg` and `photo.jpg` as different files, even if your laptop doesn't.
? Should links open in a new tab?
Usually not. People expect the same tab and can open a new one themselves. If you must use `target="_blank"`, say so in the link text.
? Which image format do I use?
SVG for logos and icons. For photos, AVIF or WebP are much smaller than JPEG, and `picture` can offer one with a JPEG fallback.
@end

@card On `/shop/cups/blue.html`, where does `href="../sale.html"` go? :: `/shop/sale.html`. `../` goes up one folder from the current page's folder.
@card When is `alt=""` right? :: When the picture is decoration or repeats the text beside it.
@card Why put `width` and `height` on an image? :: The browser can keep the space free before the file arrives, so the page doesn't jump.
@card Which image should not be lazy loaded? :: The big one that's on screen when the page opens.
