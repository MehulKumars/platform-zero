---
title: Titles, images and speed
goal: Give pages real titles, stop the layout jumping, and send less JavaScript.
min: 15
needs: next/routes, next/two-worlds
---
A kayak shop's site works, and on a phone it still feels broken: the browser tab says nothing, the text jumps as photos load, and the first tap does nothing for a second. Google measures the last two as **Core Web Vitals**.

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
Good scores are LCP within 2.5 seconds, INP within 200 milliseconds and CLS under 0.1, for three visits out of four.
@end

## A title for every page

Export `metadata` from a page or layout, and Next.js writes the `<head>` tags. A `template` in the root layout adds the site's name. When the title depends on data, export `generateMetadata` instead.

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

## Images that keep their place

`Image` from `next/image` asks for a `width` and `height`, so the browser can reserve the space. A real build also resizes the file and serves modern formats. Images load lazily, as they come near the screen. For the big one at the top that's the wrong choice. `preload` asks the browser to fetch it early. You can also write `loading="eager"` with `fetchPriority="high"`, which the Next.js docs suggest for most cases. Either passes here.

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

## Fonts, scripts and weight

The preview can't show these two, so try them in a real project. `next/font` downloads a font at build time and serves it from your own site. `Script` loads third-party code without holding up the page.

```jsx
import { Inter } from 'next/font/google';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        {children}
        <Script src="https://example.com/chat.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
```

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

@quiz Someone's page scores well on your laptop and badly in real use. What should you trust?
- The laptop, since it's measured directly | Your laptop is faster than most phones, and close to your server.
+ Field data from real visitors, with a slow device in mind for testing | Right. Scores are judged on real visits. Lab tools help you find the cause.
- Neither, speed can't be measured | It can, and Next.js has `useReportWebVitals` to collect it.

@end

@ask
? Do I have to use `next/image`?
No. A plain `<img>` with `width`, `height` and `loading` set well is fine. `Image` adds resizing and format conversion, which your host has to run.
? Where does the favicon go?
Put `icon.png` or `favicon.ico` in the `app` folder. An `opengraph-image.jpg` there becomes the link preview picture.
? The image comes from another website. What changes?
List that host under `images.remotePatterns` in `next.config.ts`, so strangers can't use your site to resize any file.
@end

@card What do LCP, INP and CLS measure? :: How fast the main content appears, how fast input gets a response, and how much the layout jumps.
@card Why give images a width and height? :: So the browser keeps the space and nothing jumps when they load.
@card What does `preload` on `Image` do? :: Loads it early instead of lazily. Use it for the largest image at the top.
