---
title: Titles, images and speed
goal: Give pages real titles, then fix a slow or jumping page by the measure it fails.
min: 20
v: 2
needs: next/routes, next/two-worlds
---
The kayak shop's site works, and on a phone it still feels broken. The photo takes ages, a button jumps away as you reach for it, and the first tap does nothing for a second.

@pic Three complaints, three measures
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="12" width="140" height="120" rx="10"/>
  <rect class="dash" x="26" y="30" width="108" height="70" rx="4"/>
  <text class="soft" x="80" y="70">no photo</text>
  <rect class="box" x="160" y="12" width="140" height="120" rx="10"/>
  <rect class="main" x="182" y="54" width="96" height="34" rx="6"/>
  <text x="230" y="77">tap</text>
  <text class="soft" x="230" y="116">nothing yet</text>
  <rect class="box" x="310" y="12" width="140" height="120" rx="10"/>
  <rect class="dash" x="332" y="36" width="96" height="30" rx="6"/>
  <rect class="mark" x="332" y="80" width="96" height="30" rx="6"/>
  <text x="380" y="101">Book</text>
  <text class="big" x="80" y="158">LCP</text>
  <text class="big" x="230" y="158">INP</text>
  <text class="big" x="380" y="158">CLS</text>
  <text class="soft" x="80" y="180">shows up late</text>
  <text class="soft" x="230" y="180">answers late</text>
  <text class="soft" x="380" y="180">jumps</text>
</svg>
== alt
A missing photo is measured by LCP, a tap with no reply by INP, and a button that moves by CLS.
@end

Google's **Core Web Vitals** are these three numbers, taken in visitors' browsers.

@word Core Web Vitals :: Three numbers, LCP, INP and CLS, that measure in real browsers how a page feels to load and use.

@rule The three measures and their good scores
| Measure | What it times or adds up | Good |
|---|---|---|
| **LCP**, Largest Contentful Paint | From the start of loading until the largest picture or block of text is drawn | 2.5 seconds or less |
| **INP**, Interaction to Next Paint | From a tap, click or key press until the screen next changes, taking about the worst one in the visit | 200 milliseconds or less |
| **CLS**, Cumulative Layout Shift | A score for how much visible things move without the visitor asking | 0.1 or less |
@end

@sort Which measure catches it?
== buckets
LCP
INP
CLS
== items
1 The big photo at the top takes five seconds to appear | Largest Contentful Paint times the largest thing on screen.
2 A tap on a filter does nothing for half a second | Interaction to Next Paint times the gap between input and the screen changing.
3 A banner loads late and pushes the button you were about to press | Cumulative Layout Shift adds up unexpected movement.
3 Text moves down when an image without a size arrives | The browser didn't know how much room to keep.
1 The main heading waits for a slow query before anything is drawn | The largest content can't paint until it exists.
2 Typing lags because every key redraws a thousand rows | Each key press is an input waiting for a response.
== why
Good scores are LCP within 2.5 seconds, INP within 200 milliseconds and CLS of 0.1 or less.
@end

### Passing means most visits pass

A page passes a measure when the **75th percentile** of real visits is within the limit, phones and desktops counted separately. That's the value three visits in four are at or under.

@pic Eight visits, lined up by LCP
<svg viewBox="0 0 460 130">
  <rect class="good" x="10" y="30" width="46" height="44" rx="6"/>
  <rect class="good" x="66" y="30" width="46" height="44" rx="6"/>
  <rect class="good" x="122" y="30" width="46" height="44" rx="6"/>
  <rect class="good" x="178" y="30" width="46" height="44" rx="6"/>
  <rect class="good" x="234" y="30" width="46" height="44" rx="6"/>
  <rect class="mark" x="290" y="30" width="46" height="44" rx="6"/>
  <rect class="bad" x="346" y="30" width="46" height="44" rx="6"/>
  <rect class="bad" x="402" y="30" width="46" height="44" rx="6"/>
  <text x="33" y="57">1.2</text>
  <text x="89" y="57">1.4</text>
  <text x="145" y="57">1.5</text>
  <text x="201" y="57">1.9</text>
  <text x="257" y="57">2.0</text>
  <text x="313" y="57">2.2</text>
  <text x="369" y="57">3.9</text>
  <text x="425" y="57">6.0</text>
  <text class="soft" x="313" y="106">75th: 2.2 s, good</text>
</svg>
== alt
Eight load times in order. The sixth, 2.2 seconds, is the 75th percentile, so the page passes although two visits were slow.
@end

A lab test on your laptop is a stand-in. Scores are judged on **field data**, numbers from real visitors, and most phones are slower than your laptop.

## A title for every page

Search results and browser tabs read the `<head>` of a page. You don't write those tags by hand. A layout or page exports an object called `metadata`. When the values depend on data, it exports a function, `generateMetadata`.

Next.js goes from the root layout down to the page and combines what it finds. A key set nearer the page wins. The combining is **shallow**: an object inside is replaced whole.

@predict js The same kind of merge, in plain JavaScript. What prints?
const layout = {
  description: 'Guided sea kayak tours.',
  openGraph: { siteName: 'Harbour Kayaks', type: 'website' },
};
const page = { openGraph: { title: 'Sea caves' } };
const result = { ...layout, ...page };
console.log(result.description);
console.log(result.openGraph.siteName);
== options
Guided sea kayak tours.\nHarbour Kayaks
Guided sea kayak tours.\nundefined
undefined\nundefined
== output
Guided sea kayak tours.
undefined
== why
`description` wasn't mentioned by the page, so it survives. `openGraph` (the tags that shape link previews) was, so the page's object replaces the layout's whole one, and `siteName` is gone. To keep shared fields, put them in a constant and spread it into both objects.
@end

### One place for the site's name

@anatomy js A title with a template
export const metadata = {
  title: { default: 'Harbour Kayaks', template: '%s | Harbour Kayaks' },
};
== part default :: When none is set | What a page shows if it sets no title of its own.
== part template :: For pages below | A page's title is poured in here.
== part %s :: The gap | Where the page's title goes.
@end

In the exercise, `findTour(slug)` looks a tour up.

@web next Name the tabs
Tour pages should be titled like **Sea caves | Harbour Kayaks**. The front page keeps **Harbour Kayaks**.
== file app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== file app/tours/[slug]/page.jsx
import { findTour } from '../../../lib/tours';

export default async function TourPage({ params }) {
  const { slug } = await params;
  return <h1>{findTour(slug).name}</h1>;
}
== lock app/page.jsx
import Link from 'next/link';

export default function Page() {
  return (
    <main>
      <h1>Harbour Kayaks</h1>
      <Link href="/tours/caves">Sea caves</Link>
    </main>
  );
}
== lock app/tours/[slug]/loading.jsx
export default function Loading() {
  return <p>Loading tour...</p>;
}
== lock lib/tours.js
const tours = { caves: { name: 'Sea caves' }, dawn: { name: 'Estuary dawn' } };
export const findTour = (slug) => tours[slug];
== solve app/layout.jsx
export const metadata = {
  title: { default: 'Harbour Kayaks', template: '%s | Harbour Kayaks' },
  description: 'Guided sea kayak tours.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== solve app/tours/[slug]/page.jsx
import { findTour } from '../../../lib/tours';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: findTour(slug).name };
}

export default async function TourPage({ params }) {
  const { slug } = await params;
  return <h1>{findTour(slug).name}</h1>;
}
== wrong app/tours/[slug]/page.jsx | writing the whole title on each page, without the data
export const metadata = { title: 'Tour | Harbour Kayaks' };

export default async function TourPage() {
  return <h1>Sea caves</h1>;
}
== tests
test('the front page is titled Harbour Kayaks', async () => {
  await waitFor(() => expect(document.title).toBe('Harbour Kayaks'));
});
test('a tour page names the tour and the shop', async () => {
  await user.click(screen.getByRole('link', { name: 'Sea caves' }));
  await waitFor(() => expect(document.title).toBe('Sea caves | Harbour Kayaks'));
});
== hint
In the layout: `title: { default: '...', template: '%s | Harbour Kayaks' }`.
== hint
In the tour page, `export async function generateMetadata({ params })` returns `{ title }`.
== why
The `%s` is filled with the page's own title, so the site name lives in one place. The `description` shows in search results and link previews.
@end

A `generateMetadata` function and its page often need the same row. Wrap the lookup in React's `cache`, and one request reads the database once:

```js
import { cache } from 'react';

export const findTour = cache(async (slug) => db.prepare('select * from tours where slug = ?').get(slug));
```

## Pictures that don't jump

A browser lays out the page before pictures arrive. If it doesn't know a picture's shape, it gives it no height, then pushes everything down when the file lands.

@pic The same page, without and with a size
<svg viewBox="0 0 460 200">
  <text class="soft" x="110" y="20">no width or height</text>
  <text class="soft" x="350" y="20">room kept</text>
  <rect class="box" x="20" y="34" width="180" height="30" rx="6"/>
  <text x="110" y="54">heading</text>
  <rect class="bad" x="20" y="70" width="180" height="30" rx="6"/>
  <text x="110" y="90">text, then jumps</text>
  <rect class="box" x="260" y="34" width="180" height="30" rx="6"/>
  <text x="350" y="54">heading</text>
  <rect class="dash" x="260" y="70" width="180" height="80" rx="6"/>
  <text class="soft" x="350" y="115">waiting photo</text>
  <rect class="good" x="260" y="156" width="180" height="30" rx="6"/>
  <text x="350" y="176">text stays put</text>
</svg>
== alt
Without a size the text sits where the photo will go and is pushed down. With a size the space is kept and the text doesn't move.
@end

### The `Image` component

`Image` from `next/image` asks for `width` and `height`, so the space is kept. A real build also resizes the file and serves modern formats. It loads pictures **lazily**, meaning only as they come near the screen.

For the big picture at the top, lazy is the wrong choice. It's usually the LCP element, and asking for it late delays the number you want to lower.

@word ~lazy loading, lazily, lazy :: Fetching something only when it's about to be needed, such as a picture near the screen.

Give it `loading="eager"` and `fetchPriority="high"`, which the Next.js documentation suggests for most cases. Or use `preload`, which also tells the browser about it from the `<head>`.

@web next Stop the jumping
Use `Image` for both pictures. The banner is 640 by 240 and should be preloaded. The map is 320 by 200. Both need useful `alt` text.
== file app/page.jsx
export default function Page() {
  return (
    <main>
      <img src="/banner.svg" />
      <h1>Sea caves</h1>
      <p>Two hours along the north shore.</p>
      <img src="/map.svg" />
    </main>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock public/banner.svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><rect width="640" height="240" fill="#2b6c8f"/></svg>
== lock public/map.svg
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#c8dcc0"/></svg>
== solve app/page.jsx
import Image from 'next/image';

export default function Page() {
  return (
    <main>
      <Image src="/banner.svg" alt="Kayaks entering a sea cave" width={640} height={240} preload />
      <h1>Sea caves</h1>
      <p>Two hours along the north shore.</p>
      <Image src="/map.svg" alt="Map of the route along the north shore" width={320} height={200} />
    </main>
  );
}
== wrong app/page.jsx | lazy loading the banner, the largest thing on screen
import Image from 'next/image';

export default function Page() {
  return (
    <main>
      <Image src="/banner.svg" alt="Kayaks entering a sea cave" width={640} height={240} />
      <h1>Sea caves</h1>
      <Image src="/map.svg" alt="Route map" width={320} height={200} />
    </main>
  );
}
== wrong app/page.jsx | empty alt text on pictures that carry information
import Image from 'next/image';

export default function Page() {
  return (
    <main>
      <Image src="/banner.svg" alt="" width={640} height={240} preload />
      <h1>Sea caves</h1>
      <Image src="/map.svg" alt="" width={320} height={200} />
    </main>
  );
}
== tests
test('both pictures reserve their space', () => {
  expect($$('img').map((i) => `${i.getAttribute('width')}x${i.getAttribute('height')}`)).toEqual(['640x240', '320x200']);
});
test('both say what they show', () => {
  for (const img of $$('img')) expect((img.getAttribute('alt') ?? '').length).toBeGreaterThan(5);
});
test('only the map waits to load', () => {
  const [banner, map] = $$('img');
  expect(banner.getAttribute('loading')).not.toBe('lazy');
  expect(map.getAttribute('loading')).toBe('lazy');
});
== hint
`import Image from 'next/image';` then pass `width`, `height` and `alt`.
== hint
Add `preload` to the banner only.
== why
Older code uses `priority` for this. Next.js 16 renamed it to `preload`. Local files live in `public/` and are addressed from `/`.
@end

### When you don't know the size

For a picture that fills a box, use `fill`, give the parent `position: relative` and a size, and say how wide the picture will be with `sizes`:

```jsx
<div style={{ position: 'relative', aspectRatio: '3 / 2' }}>
  <Image src="/cave.jpg" alt="A sea cave at low tide" fill sizes="(max-width: 700px) 100vw, 33vw" />
</div>
```

`sizes` here says: up to 700 pixels of screen the picture spans the whole width, otherwise a third. The browser picks which file to download from that. Without it, a small card downloads a huge file.

## Fonts and late arrivals

Fonts cause the same jump. Text is first drawn in a fallback font. When the real one arrives, words change width and lines move.

`next/font` downloads the font at build time, serves it from your own site, and adjusts the fallback to take up nearly the same room. Try this in a real project:

```jsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
```

Anything else that appears late can push the page too, such as a banner added by a script.

@inspect Where will this page jump?
A phone page, with each part labelled by how it's built. Click the three parts that will move things the visitor is already looking at.
== html
<div class="bar" id="promo">Offer bar. A script adds it at the top, 2 seconds after load.</div>
<h2 id="title">Heading in a web font, linked from another site with a plain &lt;link&gt; tag</h2>
<div class="pic" id="photo">&lt;img src="/cave.jpg" alt="Sea cave"&gt;</div>
<div class="pic" id="map">&lt;Image src="/map.png" width={320} height={200} alt="Route" /&gt;</div>
<p id="text">Two hours along the north shore, suitable for beginners.</p>
<div class="bar" id="cookie">Cookie notice. Fixed to the bottom of the screen, on top of the page.</div>
== css
:host { display: block; font: 14px/1.4 system-ui; padding: 8px; color: #222; background: #fff; }
.bar { background: #ffe8a3; padding: 8px; margin: 6px 0; }
.pic { background: #cfe0ea; padding: 18px 8px; margin: 6px 0; font-family: monospace; font-size: 12px; }
h2 { font-size: 18px; margin: 8px 0; }
== issues
#promo :: content pushed in from above | Everything below moves down when it appears. Render it on the server, or keep an empty space of its height from the start.
#photo :: picture with no size | A plain img with no width and height takes no room until the file arrives. Give it both, or an aspect ratio.
#title :: font swap | The fallback and the web font differ in width, so lines can rewrap. next/font serves it from your site with a matched fallback.
== why
The map is safe because its size is known before it loads. The cookie notice is safe for this measure because it lies over the page and moves nothing, though it can still be annoying.
@end

## Less JavaScript, faster taps

The browser does one thing at a time on its main thread: running your code, or drawing. While it loads your JavaScript and hydrates, a tap has to wait.

@pic A tap that arrives at a busy moment
<svg viewBox="0 0 460 130">
  <rect class="bad" x="10" y="40" width="300" height="44" rx="6"/>
  <text x="160" y="67">running your JavaScript</text>
  <rect class="good" x="318" y="40" width="132" height="44" rx="6"/>
  <text x="384" y="67">answer the tap</text>
  <path d="M110 14v26"/>
  <text class="start" x="118" y="24">tap</text>
  <text class="soft" x="210" y="114">the wait is what INP measures</text>
</svg>
== alt
A tap arrives while the browser is running JavaScript, and is answered only after that work ends.
@end

So INP usually improves when you send less code and do less work for each tap. Start with the largest thing you send: `npx next analyze` draws what's in each bundle.

In this one, `toHtml()` turns a tour's story into HTML.

@spot jsx This product page sends far more JavaScript than it needs. Which line causes it?
== code
'use client'; //!!
import { useState } from 'react';  ~~ React is in the browser anyway.
import { toHtml } from 'huge-markdown-library';  ~~ A big library is fine where it never leaves the server.

export default function ProductPage({ product }) {
  const [qty, setQty] = useState(1);  ~~ The counter does need the browser, but only the counter.
  return (
    <>
      <article dangerouslySetInnerHTML={{ __html: toHtml(product.story) }} />
      <button onClick={() => setQty(qty + 1)}>Add to basket: {qty}</button>
    </>
  );
}
== why
`'use client'` at the top sends the page and everything it imports. Move the button into its own client file and the library stays on the server. `npx next analyze` shows what's in each bundle.
@end

### Load rare things later

Code that's rarely used, such as a route editor behind a button, can load when it's asked for, with `next/dynamic`. Put the call in a client file: from a server component it doesn't currently split a client component's code.

```jsx
'use client';
const RouteEditor = dynamic(() => import('./route-editor'));
// ...later: {open && <RouteEditor />}
```

Third-party scripts have `Script` from `next/script`, where `strategy="lazyOnload"` waits until the browser is idle. If typing lags, draw fewer rows, or mark the list update as less urgent with React's `useDeferredValue`.

### One page, three fixes

@walk text One page, three measures
The tour list page fails all three. Each needs its own diagnosis.
== step
| row Failing: LCP 4.8 s | INP 420 ms | CLS 0.31
Start with what the tool names: the element or event behind each number.
== step
| row LCP: largest element is the top photo | it was lazy loaded | 2 MB file
The photo's request starts late, then takes long. Load it eagerly with high priority, and serve a smaller file through `Image` with correct `sizes`.
== step
| row INP: slowest input is typing in the filter | 900 cards redraw per key
| ask: What lowers this one? :: draw fewer cards per key press | compress the top photo | give the photos a width and height
The time goes on rendering, so show 24 cards per page. Network changes wouldn't touch it.
== step
| row CLS: photos in the cards have no size | an offer bar appears late
Give each picture its shape, and keep room for the bar or render it on the server.
== step
| row Check again: measure in the lab | ship | watch field data
A lab run tells you the change did what you meant. Only visitors' data tells you the page passes.
@end

@open A report for a booking page, from real phones at the 75th percentile: LCP 3.9 s, INP 380 ms, CLS 0.04. The largest element is the top photo, an `Image` with default settings, and its download starts 2.1 s after the page. The slowest interaction is opening a date picker, built from a large calendar library that's imported at the top of the client page. Your laptop's lab score is 98. What do you say and do?
== model
The page fails LCP and INP and passes CLS, so leave layout alone. The laptop score doesn't settle anything, because these numbers come from real phones. For LCP: the default `Image` is lazy, so the top photo is requested late. Make it eager with high priority (or preload it) and check its file size and `sizes`. For INP: the calendar is part of the page's JavaScript, so see with `next analyze` how big it is, move the rest of the page to server components, and load the picker only when it's opened, or swap it for a lighter one or a native date input. Then test on a slowed, mid-range phone profile and watch the field numbers.
== rubric
- Says which measures fail and leaves the passing one alone
- Ties the late photo request to lazy loading and fixes it for that one image only
- Reduces or defers the calendar's JavaScript for INP
- Trusts field data over the laptop score, and says how to check the fix
@end

@ask
? Do I have to use `next/image`?
No. A plain `<img>` with `width`, `height` and the right loading settings is fine. `Image` adds resizing and format conversion, and something on your host has to do that work.
? Where does the little icon on the tab go?
Put `icon.png` or `favicon.ico` in the `app` folder. An `opengraph-image.jpg` there becomes the link preview picture.
? The image comes from another website. What changes?
List that host under `images.remotePatterns` in `next.config.ts`, so strangers can't use your site to resize any file they like.
@end

@card What do LCP, INP and CLS measure, and what's good? :: Main content appearing (2.5 s), response to input (200 ms), unexpected movement (0.1).
@card Why should the top image not be lazy loaded? :: It's usually the largest thing on screen, and lazy loading delays its request, which delays LCP.
@card How are nested objects in metadata combined between layout and page? :: They aren't. The nearer object replaces the whole one.
@card Why give images a width and height? :: So the browser keeps the space and nothing jumps when they arrive.
