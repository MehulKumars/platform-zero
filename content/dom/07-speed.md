---
title: Keeping the page quick
goal: Find what makes a page feel slow, and stop doing it on the main thread.
min: 16
needs: dom/events, js/event-loop
---
A hotel's booking page slides a panel in from the side. On the developer's laptop it glides. On a three-year-old phone it stutters. The panel is moved by changing its `left` property.

@quiz Which change is most likely to make the slide smooth?
- Animate `margin-left` instead | It has the same cost. Changing it moves other boxes too.
+ Animate `transform: translateX(...)` instead | Right. The panel is already drawn, so the browser can move that picture without working out the layout again.
- Use a shorter duration | It stutters for less time.

@end

To show a change, the browser goes through up to four steps.

1. **Style**: which CSS applies to each element.
2. **Layout**: how big everything is and where it goes.
3. **Paint**: colouring in the pixels.
4. **Composite**: stacking the painted layers on screen.

Changing `width` or `top` can redo all four. Changing `color` skips layout. `transform` and `opacity` can often be handled by compositing alone, and can keep moving while your JavaScript is busy when CSS runs the animation.

## Don't ask and change by turns

Normally the browser waits and does layout once. But if you change a style and then ask for a size, it has to do layout **right then** to answer truthfully. Do that in a loop and it's called **layout thrashing**.

@web html Read everything, then write
**Underline** makes each bar as wide as its heading. It reads a width, writes a width, reads again, and so on. Keep the result, but do all the reading before the first write.
== file app.js
document.querySelector('#go').addEventListener('click', () => {
  for (const card of document.querySelectorAll('.card')) {
    const title = card.querySelector('span');
    const bar = card.querySelector('.bar');
    bar.style.width = title.offsetWidth + 'px';
  }
});
== file index.html
<link rel="stylesheet" href="style.css">
<button id="go">Underline</button>
<div class="card"><span>Garden room</span><div class="bar"></div></div>
<div class="card"><span>Loft</span><div class="bar"></div></div>
<div class="card"><span>Family suite with a balcony</span><div class="bar"></div></div>
<script src="app.js"></script>
== file style.css
.card { margin-block: 12px; }
.bar { height: 4px; width: 0; background: #95600a; }
== solve app.js
document.querySelector('#go').addEventListener('click', () => {
  const cards = [...document.querySelectorAll('.card')];
  const widths = cards.map((card) => card.querySelector('span').offsetWidth);
  cards.forEach((card, i) => {
    card.querySelector('.bar').style.width = widths[i] + 'px';
  });
});
== wrong app.js | giving every bar the same width to avoid reading in the loop
document.querySelector('#go').addEventListener('click', () => {
  const width = document.querySelector('.card span').offsetWidth;
  for (const bar of document.querySelectorAll('.bar')) bar.style.width = width + 'px';
});
== tests
test('each bar matches its own heading', async () => {
  await user.click(screen.getByRole('button'));
  await frame();
  for (const card of $$('.card')) {
    expect(Math.abs(rect(card.querySelector('.bar')).width - card.querySelector('span').offsetWidth)).toBeLessThan(2);
  }
});
test('all reading happens before the first change', async () => {
  const seen = new Set();
  const note = () => seen.add($$('.bar').map((b) => b.style.width).join());
  const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { note(); return own.get.call(this); } });
  const box = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () { note(); return box.call(this); };
  await user.click(screen.getByRole('button'));
  await frame();
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', own);
  Element.prototype.getBoundingClientRect = box;
  expect(seen.size, 'A size was read after a style had already changed').toBeLessThanOrEqual(1);
});
== hint
First build an array of all the widths with `map`. Then loop again to set them.
== why
Three cards won't be felt. Three hundred rows will. Properties such as `offsetWidth`, `scrollTop` and `getBoundingClientRect()` are the ones that force the question.
@end

## Once per frame is enough

A screen shows a new picture perhaps 60 times a second. A dragged slider or a scroll can fire events faster than your drawing can keep up with. `requestAnimationFrame(fn)` runs `fn` just before the next picture.

@web html Draw once per frame
`draw()` is expensive. Call it at most **once per frame**, however many `input` events arrive, and make sure it shows the latest value.
== file app.js
const slider = document.querySelector('#price');
const out = document.querySelector('#out');
const count = document.querySelector('#count');
let draws = 0;

function draw() {
  out.textContent = `Up to €${slider.value}`;
  count.textContent = ++draws;
}

slider.addEventListener('input', draw);
== file index.html
<label>Highest price <input id="price" type="range" min="40" max="200" value="100"></label>
<p id="out">Up to €100</p>
<p>Times drawn: <span id="count">0</span></p>
<script src="app.js"></script>
== solve app.js
const slider = document.querySelector('#price');
const out = document.querySelector('#out');
const count = document.querySelector('#count');
let draws = 0;
let waiting = false;

function draw() {
  waiting = false;
  out.textContent = `Up to €${slider.value}`;
  count.textContent = ++draws;
}

slider.addEventListener('input', () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(draw);
});
== wrong app.js | asking for a frame on every event, which queues just as many draws
const slider = document.querySelector('#price');
const out = document.querySelector('#out');
const count = document.querySelector('#count');
let draws = 0;

function draw() {
  out.textContent = `Up to €${slider.value}`;
  count.textContent = ++draws;
}

slider.addEventListener('input', () => requestAnimationFrame(draw));
== tests
// A steady stand-in for the screen's frame clock, so the checks don't depend on the screen.
window.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 30);
window.cancelAnimationFrame = (id) => clearTimeout(id);

test('many events, one draw, latest value', async () => {
  for (let price = 101; price <= 130; price++) fireEvent.input($('#price'), { target: { value: String(price) } });
  await wait(100);
  await waitFor(() => expect($('#count').textContent).toBe('1'));
  expect($('#out')).toHaveTextContent('130');
});
test('it keeps working on later frames', async () => {
  fireEvent.input($('#price'), { target: { value: '60' } });
  await wait(100);
  fireEvent.input($('#price'), { target: { value: '70' } });
  await wait(100);
  await waitFor(() => expect($('#count').textContent).toBe('2'));
  expect($('#out')).toHaveTextContent('70');
});
== hint
Keep a flag. If a frame is already booked, do nothing.
== hint
Set the flag back inside `draw`, so the next event can book again.
== why
This is a **throttle** tied to the screen. A **debounce**, which waits for a pause, suits a search box, where only the finished word matters.
@end

## Long tasks block everything

While your code runs, the browser can't respond to a tap. Anything over **50 ms** counts as a **long task**. Break it up and hand control back between pieces, or move it to a **Web Worker**, a script that runs on a separate thread.

@web html Let the page breathe
Pricing 150 rooms takes half a second, and the page freezes. Do the work in pieces with a pause between them, show progress in `#status`, and finish with **Done**.
== file app.js
const status = document.querySelector('#status');

function priceRoom() {
  const end = performance.now() + 3;
  while (performance.now() < end) {} // stands for real work
}

document.querySelector('#go').addEventListener('click', () => {
  for (let i = 0; i < 150; i++) priceRoom();
  status.textContent = 'Done';
});
== file index.html
<button id="go">Price all rooms</button>
<p id="status" role="status"></p>
<script src="app.js"></script>
== solve app.js
const status = document.querySelector('#status');

function priceRoom() {
  const end = performance.now() + 3;
  while (performance.now() < end) {} // stands for real work
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

document.querySelector('#go').addEventListener('click', async () => {
  for (let i = 0; i < 150; i++) {
    priceRoom();
    if (i % 10 === 9) {
      status.textContent = `${i + 1} of 150`;
      await pause();
    }
  }
  status.textContent = 'Done';
});
== wrong app.js | pausing with a resolved promise, which never lets the browser take a turn
const status = document.querySelector('#status');

function priceRoom() {
  const end = performance.now() + 3;
  while (performance.now() < end) {} // stands for real work
}

document.querySelector('#go').addEventListener('click', async () => {
  for (let i = 0; i < 150; i++) {
    priceRoom();
    if (i % 10 === 9) await Promise.resolve();
  }
  status.textContent = 'Done';
});
== tests
// Frames may not tick in a hidden check window, so stand in for them.
window.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 16);

test('the work finishes and says Done', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($('#status')).toHaveTextContent('Done'), { timeout: 6000 });
});
test('other things can run while it works', async () => {
  let last = performance.now(), worst = 0;
  // Stands for a tap: urgent work that gets in whenever the page hands control back, by a timer or by scheduler.yield().
  const later = (fn) => (window.scheduler?.postTask ? scheduler.postTask(fn, { delay: 10, priority: 'user-blocking' }) : setTimeout(fn, 10));
  let watching = true;
  const tick = () => { if (!watching) return; const now = performance.now(); worst = Math.max(worst, now - last); last = now; later(tick); };
  later(tick);
  await wait(30);
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect($('#status')).toHaveTextContent('Done'), { timeout: 6000 });
  await wait(30);
  watching = false;
  expect(worst, 'The page was blocked for too long at a stretch').toBeLessThan(250);
});
== hint
`await new Promise((resolve) => setTimeout(resolve))` ends the current task and continues in a new one.
== hint
Make the click listener `async`, and pause after every ten rooms.
== why
A resolved promise continues in a microtask, and all microtasks run before the browser gets a turn. A timer starts a new task. Some browsers also have `await scheduler.yield()`, made for this job. It isn't everywhere yet.
@end

## Measure what people feel

Three **Core Web Vitals** score a page, judged at the 75th percentile of real visits, phones and computers separately. **LCP**, Largest Contentful Paint, is when the biggest thing appears: good is 2.5 s or less. **INP**, Interaction to Next Paint, is how long the page takes to show a response to a tap, click or key press: 200 ms or less. **CLS**, Cumulative Layout Shift, is how much things jump: 0.1 or less.

@sort Which score does each problem hurt most?
== buckets
LCP
INP
CLS
== items
1 A 4 MB photo at the top of the page | It's the biggest thing, and it arrives late.
3 An image with no `width` and `height` | Text jumps down when it loads.
2 A click handler that sorts 50,000 rows | Nothing can paint until it finishes.
3 A banner inserted above the article after a second | Everything below it moves.
1 The main heading waits for a script to fetch it | The largest content can't show until the script has run.
2 A heavy script running on every keystroke | Letters appear late.
== why
Fix what the measurements point to. Guessing tends to speed up things nobody was waiting for.
@end

@ask
? How do I see where the time goes?
Record in the Performance panel of your browser's developer tools, with the processor slowed down there. It shows long tasks, forced layouts and what caused them. Lighthouse gives a lab score, and the `web-vitals` library measures real visitors.
? Should I lazy load every image?
Only those below the first screen, with `loading="lazy"`. Lazy loading the main picture makes LCP worse.
@end

@card Which two CSS properties are cheapest to animate? :: `transform` and `opacity`.
@card What causes layout thrashing? :: Changing a style, then reading a size, over and over. Read everything first, then write.
@card What are the good limits for LCP, INP and CLS? :: 2.5 s, 200 ms and 0.1.
