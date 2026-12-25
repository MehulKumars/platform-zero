---
title: Titles, images and speed
goal: Give pages real titles, then fix a slow or jumping page by the measure it fails.
min: 30
needs: next/routes, next/two-worlds
---
A kayak shop's site works, and on a phone it still feels broken. The browser tab says nothing useful, the text jumps as photos load, and the first tap does nothing for a second.

The last two are complaints you can measure. Google's **Core Web Vitals** are three numbers taken in visitors' browsers, one for each way a page tends to annoy.

@rule The three measures and their good scores
| Measure | The complaint | What it times or adds up | Good |
|---|---|---|---|
| **LCP**, Largest Contentful Paint | "Nothing shows up" | From the start of loading until the largest picture or block of text is drawn | 2.5 seconds or less |
| **INP**, Interaction to Next Paint | "I tapped and nothing happened" | From a tap, click or key press until the screen next changes, taking about the worst one in the visit | 200 milliseconds or less |
| **CLS**, Cumulative Layout Shift | "It jumped as I was about to press" | A score for how much visible things move without the visitor asking | 0.1 or less |

A page passes a measure when the **75th percentile** of real visits is within the limit, with phones and desktops counted separately.
@end

@sort Which measure catches it? LCP is loading, INP is response to input, CLS is layout shift.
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
Good scores are LCP within 2.5 seconds, INP within 200 milliseconds and CLS of 0.1 or less, for three visits out of four.
@end

The 75th percentile is the value that three visits in four are at or under. Line the visits up from best to worst and walk three quarters of the way along.

@predict js Eight visits to one page, in seconds until the largest thing appeared. What prints?
const lcp = [1.2, 1.4, 1.5, 1.9, 2.0, 2.2, 3.9, 6.0]; // already sorted
const p75 = lcp[Math.ceil(lcp.length * 0.75) - 1];
console.log(p75, p75 <= 2.5 ? 'good' : 'not good');
== options
2.2 good
2.5125 not good
6 not good
== output
2.2 good
== why
Three quarters of 8 is 6, so take the sixth value, 2.2. The average is a little over 2.5 because two very slow visits pull it up. A percentile says what most visitors get, and it can't be rescued by a few very fast ones either.
@end

@why Why three numbers, taken from real visits
One "speed score" would hide which complaint you have, and each complaint has a different fix. Making the big top picture smaller does nothing for a sluggish filter. The numbers are read at the 75th percentile so that a page can't pass on the strength of its luckiest visitors. The price is patience: field data (numbers from real visitors) takes days of traffic to tell you whether a fix worked, so while you work you use a lab tool on your own machine as a stand-in.
@end

@quiz Someone's page scores well on your laptop and badly in real use. What should you trust?
- The laptop, since it's measured directly | Your laptop is faster than most phones, and close to your server.
+ Field data from real visitors, with a slow device in mind for testing | Right. Scores are judged on real visits. Lab tools help you find the cause.
- Neither, speed can't be measured | It can, and Next.js has `useReportWebVitals` to collect it.

@end

## A title for every page

Search results and browser tabs read the `<head>` of the page. You don't write those tags by hand. A layout or page exports an object called `metadata`, and when the values depend on data it exports a function, `generateMetadata`.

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

Titles have one extra tool. `title: { default, template }` in a layout says two things. Pages **below** it that set a `title` get it poured into the template where `%s` stands. Anything that sets none shows `default`.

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

A `generateMetadata` function and its page usually need the same row. Wrap the lookup in React's `cache`, and one request reads the database once:

```js
import { cache } from 'react';

export const findTour = cache(async (slug) => db.prepare('select * from tours where slug = ?').get(slug));
```

## Images and fonts that don't jump

A browser lays out the page before pictures arrive. If it doesn't know a picture's shape, it gives it no height, then shoves everything down when the file lands. That shove is layout shift.

`Image` from `next/image` asks for `width` and `height` so the space is kept. A real build also resizes the file and serves modern formats. It loads pictures **lazily**, meaning only as they come near the screen.

For the big picture at the top, lazy is the wrong choice. It's usually the LCP element, and waiting to ask for it delays the number you're trying to lower. Give it `loading="eager"` and `fetchPriority="high"`, which the Next.js documentation suggests for most cases, or `preload`, which also tells the browser about it from the `<head>`.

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

Sometimes you don't know the pixel size, because the picture fills a box. Use `fill`, give the parent element `position: relative` and a size, and describe how wide the picture will be with `sizes`:

```jsx
<div style={{ position: 'relative', aspectRatio: '3 / 2' }}>
  <Image src="/cave.jpg" alt="A sea cave at low tide" fill sizes="(max-width: 700px) 100vw, 33vw" />
</div>
```

`sizes` here says: on screens up to 700 pixels the picture spans the whole width, otherwise a third of it. The browser chooses which file to download from that. Without it, it assumes the full width and a small card downloads a huge file.

Fonts cause the same jump. Text is first drawn in a fallback font, and when the real one arrives, words change width and lines move. `next/font` downloads the font at build time, serves it from your own site, and adjusts the fallback to take up nearly the same room. It's shown here as code to try in a real project:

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

The browser does one thing at a time on its main thread: running your code, or drawing. While it parses, hydrates or re-renders, a tap has to wait. So INP usually improves when you send less code and do less work per interaction.

Start by finding the largest thing you send. `npx next analyze` draws what's in each bundle. A large library that only formats text belongs in a server component.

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
      <button onClick={() => setQty(qty + 1)}>Add ({qty})</button>
    </>
  );
}
== why
`'use client'` at the top sends the page and everything it imports. Move the button into its own client file and the library stays on the server. `npx next analyze` shows what's in each bundle.
@end

Some code really does belong in the browser and is rarely used, such as a route editor that opens from a button. Load it when it's asked for, with `next/dynamic`:

```jsx
'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';

const RouteEditor = dynamic(() => import('./route-editor'));

export default function EditButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Edit route</button>
      {open && <RouteEditor />}
    </>
  );
}
```

The `dynamic` call sits in a client file on purpose. Calling it from a server component doesn't currently split a client component's code. Third-party scripts have their own tool, `Script` from `next/script`, where `strategy="lazyOnload"` waits until the browser is idle.

For typing that lags, the cause is often work rather than download: every key redraws a long list. Draw fewer rows, or mark the list update as less urgent with React's `useDeferredValue`.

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
? Where does the favicon go?
Put `icon.png` or `favicon.ico` in the `app` folder. An `opengraph-image.jpg` there becomes the link preview picture.
? The image comes from another website. What changes?
List that host under `images.remotePatterns` in `next.config.ts`, so strangers can't use your site to resize any file they like.
@end

@card What do LCP, INP and CLS measure, and what's good? :: Main content appearing (2.5 s), response to input (200 ms), unexpected movement (0.1).
@card Why should the top image not be lazy loaded? :: It's usually the largest thing on screen, and lazy loading delays its request, which delays LCP.
@card How are nested objects in metadata combined between layout and page? :: They aren't. The nearer object replaces the whole one.
@card Why give images a width and height? :: So the browser keeps the space and nothing jumps when they arrive.
