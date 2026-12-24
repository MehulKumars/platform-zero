---
kind: challenge
title: Photo wall
pitch: One gallery that fits a wide column, a narrow sidebar and a phone, without knowing which it's in.
line: web
kit: html
level: 2
hours: 1
skills: grid, container queries, images, captions
needs: web/grid, web/responsive
stretch: Open a photo large in a dialog, and put focus back afterwards; How would you serve a smaller image file to a phone?
---
"We put the same gallery in the main column and in the sidebar," says Beatriz, who looks after the allotment society's website. "The sidebar one is a row of postage stamps. Make it fit wherever we drop it, captions and all."

@start
== file gallery.css
.wall {
  margin: 0;
  padding: 0;
  list-style: none;
}
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Summer at the allotments</title>
  <link rel="stylesheet" href="base.css">
  <link rel="stylesheet" href="gallery.css">
</head>
<body>
  <div class="page">
    <main>
      <h1>Summer at the allotments</h1>
      <div class="gallery">
        <ul class="wall">
          <li class="featured">
            <figure>
              <img src="beds.svg" alt="Two new beds by the gate" width="400" height="300">
              <figcaption><strong>Raised beds</strong> <span class="meta">12 June</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="beans.svg" alt="Bean canes taller than a person" width="400" height="300">
              <figcaption><strong>Runner beans</strong> <span class="meta">28 June</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="shed.svg" alt="The tool shed with its new door" width="400" height="300">
              <figcaption><strong>The shed</strong> <span class="meta">3 July</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="pumpkins.svg" alt="Two orange pumpkins on the soil" width="400" height="300">
              <figcaption><strong>Pumpkins</strong> <span class="meta">19 September</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="tank.svg" alt="The blue rainwater tank" width="400" height="300">
              <figcaption><strong>Water tank</strong> <span class="meta">8 July</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="sunflowers.svg" alt="Three sunflowers against the sky" width="400" height="300">
              <figcaption><strong>Sunflowers</strong> <span class="meta">1 August</span></figcaption>
            </figure>
          </li>
        </ul>
      </div>
    </main>
    <aside>
      <h2>Latest</h2>
      <div class="gallery">
        <ul class="wall">
          <li class="featured">
            <figure>
              <img src="sunflowers.svg" alt="Three sunflowers against the sky" width="400" height="300">
              <figcaption><strong>Sunflowers</strong> <span class="meta">1 August</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="pumpkins.svg" alt="Two orange pumpkins on the soil" width="400" height="300">
              <figcaption><strong>Pumpkins</strong> <span class="meta">19 September</span></figcaption>
            </figure>
          </li>
          <li>
            <figure>
              <img src="tank.svg" alt="The blue rainwater tank" width="400" height="300">
              <figcaption><strong>Water tank</strong> <span class="meta">8 July</span></figcaption>
            </figure>
          </li>
        </ul>
      </div>
    </aside>
  </div>
</body>
</html>
== lock base.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #24312a; background: #f5f4ef; }
.page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem; max-width: 70rem; margin: 0 auto; padding: 1rem; }
@media (min-width: 800px) { .page { grid-template-columns: minmax(0, 1fr) 260px; } }
h1 { font-size: 1.5rem; }
h2 { font-size: 1.1rem; }
img { display: block; max-width: 100%; height: auto; border-radius: 10px; }
figure { margin: 0; }
figcaption { padding: 0.4rem 0.1rem 0; }
.meta { display: block; color: #56655c; font-size: 0.875rem; }
== lock beds.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#cfe3ea"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#6f8f62"/><g fill="#8a5a3b"><rect x="70" y="165" width="110" height="34" rx="4"/><rect x="220" y="175" width="120" height="38" rx="4"/></g></svg>
== lock beans.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e6ecd8"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#5e7d55"/><g stroke="#3f5c3a" stroke-width="8"><path d="M120 250V80M200 250V60M280 250V90"/></g></svg>
== lock shed.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#d8e1ee"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#7b9270"/><path d="M140 250V140l60-45 60 45v110Z" fill="#9c6b4f"/><rect x="182" y="185" width="36" height="65" fill="#5b3d2e"/></svg>
== lock pumpkins.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1e3cf"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#8a7b55"/><g fill="#d17a32"><circle cx="140" cy="230" r="38"/><circle cx="240" cy="238" r="30"/></g></svg>
== lock tank.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#dbe9f0"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#789466"/><rect x="150" y="120" width="100" height="130" rx="10" fill="#4f7d95"/></svg>
== lock sunflowers.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#d5e8f3"/><path d="M0 200 Q120 150 230 195 T400 185 V300 H0Z" fill="#6c8a4f"/><g fill="#e5b53b"><circle cx="110" cy="130" r="34"/><circle cx="210" cy="100" r="40"/><circle cx="305" cy="140" r="30"/></g></svg>
@end

@milestone Fit any space
Only `gallery.css` changes. A `.gallery` can be anywhere, so it answers to **its own** width.

- The photos sit in a grid with as many columns as fit, each at least 180px wide. A space too small for that gets one column, and the page never scrolls sideways.
- Every photo is 4:3 and fills its box without being stretched.
- When a gallery is **600px or wider**, the `.featured` item spans two columns and its photo is 8:3, so it stays level with its neighbours.
- When a gallery is **narrower than 360px**, the dates (`.meta`) are hidden.
== goal
== tests
const wall = (where) => $(where + ' .wall');
const items = (where) => $$(where + ' .wall li');
const columns = (where) => new Set(items(where).map((li) => Math.round(rect(li).left))).size;
const ratio = (img) => rect(img).width / rect(img).height;
const dates = (where) => $$(where + ' .meta').filter((m) => m.checkVisibility()).length;
test('the wide gallery has at least three columns', () => {
  expect(columns('main')).toBeGreaterThanOrEqual(3);
  items('main').forEach((li) => expect(rect(li).width).toBeGreaterThanOrEqual(179));
});
test('the sidebar gallery has one column and no dates', () => {
  expect(columns('aside')).toBe(1);
  expect(dates('aside')).toBe(0);
  expect(dates('main')).toBe(6);
});
test('photos are cropped, never stretched', () => {
  [...$$('main li:not(.featured) img'), ...$$('aside img')].forEach((img) => {
    expect(ratio(img)).toBeCloseTo(4 / 3, 1);
    expect(css(img, 'objectFit')).toBe('cover');
  });
});
test('the featured photo is twice as wide where there is room', () => {
  const [big, normal] = items('main');
  expect(rect(big).width).toBeGreaterThan(rect(normal).width * 1.8);
  expect(ratio(big.querySelector('img'))).toBeCloseTo(8 / 3, 1);
  const [small, next] = items('aside');
  expect(rect(small).width).toBeCloseTo(rect(next).width, 0);
});
test('a sidebar gallery given more room uses it', async () => {
  $('.page').style.display = 'block';
  await frame();
  expect(columns('aside')).toBeGreaterThanOrEqual(3);
  expect(dates('aside')).toBe(3);
  const [featured, normal] = [$('aside .featured'), $('aside li:not(.featured)')];
  expect(rect(featured).width).toBeGreaterThan(rect(normal).width * 1.8);
});
test('on a phone everything is one column, with nothing off the side', async () => {
  await viewport(360);
  expect(columns('main')).toBe(1);
  expect(dates('main')).toBe(0);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
});
== hint
`repeat(auto-fill, minmax(min(100%, 180px), 1fr))` makes the columns without any breakpoint. The `min()` stops a column being wider than its space.
== hint
A media query asks about the window. Put `container-type: inline-size` on `.gallery` and use `@container (width >= 600px)` to ask about the gallery.
== hint
For the photos: `width: 100%`, `aspect-ratio: 4 / 3` and `object-fit: cover`.
== solve gallery.css
.wall {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
}

.gallery { container-type: inline-size; }

img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

@container (width >= 600px) {
  .featured { grid-column: span 2; }
  .featured img { aspect-ratio: 8 / 3; }
}

@container (width < 360px) {
  .meta { display: none; }
}
== wrong gallery.css | asking about the window with media queries, so the sidebar gallery thinks it has a desktop's worth of room
.wall {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
}

img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

@media (width >= 800px) {
  .featured { grid-column: span 2; }
  .featured img { aspect-ratio: 8 / 3; }
}

@media (width < 500px) {
  .meta { display: none; }
}
== wrong gallery.css | fixing the number of columns at three
.wall { margin: 0; padding: 0; list-style: none; display: grid; gap: 1rem; grid-template-columns: repeat(3, 1fr); }
.gallery { container-type: inline-size; }
img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
@container (width >= 600px) { .featured { grid-column: span 2; } .featured img { aspect-ratio: 8 / 3; } }
@container (width < 360px) { .meta { display: none; } .wall { grid-template-columns: 1fr; } }
== why
An interviewer drags the same component into a narrow place and watches. Container queries answer to the space a component is given, which is what makes it reusable. The `figure` and `figcaption` in the HTML tie each caption to its photo, and `width` and `height` on the images let the browser keep room for them before they arrive.
@end
