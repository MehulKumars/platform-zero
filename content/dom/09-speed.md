---
title: Keeping the page quick
goal: Find what makes a page feel slow, and stop doing it.
min: 30
needs: dom/loading, js/event-loop
---
A hotel's booking page slides a panel in from the side. On the developer's laptop it glides. On a three-year-old phone it stutters. The panel is moved by changing its `left` property.

@quiz Which change is most likely to make the slide smooth?
- Animate `margin-left` instead | It has the same cost. Changing it moves other boxes too.
+ Animate `transform: translateX(...)` instead | Right. The panel is already painted, so the browser can move that picture without working out the layout again.
- Use a shorter duration | It stutters for less time.
@end

## One thread does almost everything

Each tab has one **main thread**: one worker doing one job at a time. It runs your JavaScript, applies styles, does layout and paints. A screen that refreshes 60 times a second wants a new picture every **16.7 ms**, so anything that keeps the main thread longer than that makes a picture late.

After the first load, a change goes through the same steps as before. How many of them depends on what you changed.

@rule What a change costs
1. **Style**: work out which CSS applies now.
2. **Layout**: recompute sizes and positions.
3. **Paint**: fill in the changed pixels again.
4. **Composite**: stack the layers.

Changing a geometry property such as `width`, `top` or `margin` runs all four. Changing `color` or `background` skips layout. Changing `transform` or `opacity` can often be done by compositing alone, and a CSS animation of those two can keep moving while your JavaScript is busy.
@end

## Don't ask and change by turns

Normally the browser saves up your changes and does layout once, before the next picture. But if you change a style and then **ask** for a size, it has to do layout right then to answer truthfully. Alternate the two in a loop and you force a layout on every turn. This is called **layout thrashing**.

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
Three cards won't be felt. Three hundred rows will. Asking for `offsetWidth`, `scrollTop` or `getBoundingClientRect()` is what forces the answer.
@end

## Do less, less often

Scrolling, dragging and typing can fire events faster than your code can draw. There are two ways to run less, and they aren't the same. A **throttle** runs at a steady pace while events keep coming. A **debounce** waits until they stop.

For anything you draw, the natural pace is the screen's. `requestAnimationFrame(fn)` runs `fn` once, just before the next picture.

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
That was a throttle tied to the screen. A search box wants the other one, since only the finished word is worth sending to the server.
@end

@code js Write a debounce
Write `debounce(fn, ms, setTimer, clearTimer)`. It returns a function. Each call cancels the timer from the call before and starts a new one, so `fn` runs only after `ms` milliseconds of quiet, with the **latest** arguments. Use the two timer functions passed in, so the checks can control time.
== starter
function debounce(fn, ms, setTimer = setTimeout, clearTimer = clearTimeout) {
  return (...args) => {
    fn(...args);
  };
}
== solution
function debounce(fn, ms, setTimer = setTimeout, clearTimer = clearTimeout) {
  let timer;
  return (...args) => {
    clearTimer(timer);
    timer = setTimer(() => fn(...args), ms);
  };
}
== tests
const waiting = new Map();
let next = 0, asked;
const set = (f, ms) => { asked = ms; waiting.set(++next, f); return next; };
const clear = (id) => waiting.delete(id);
const quiet = () => { for (const [id, f] of [...waiting]) { waiting.delete(id); f(); } };
const sent = [];
const search = debounce((text) => sent.push(text), 300, set, clear);
search("c"); search("ca"); search("cat");
check("nothing is sent while typing", [...sent], []);
check("it waits as long as asked", asked, 300);
quiet();
check("one call, with the latest text", [...sent], ["cat"]);
search("dog");
quiet();
check("it works again after a pause", [...sent], ["cat", "dog"]);
== wrong
function debounce(fn, ms, setTimer = setTimeout, clearTimer = clearTimeout) {
  let timer;
  return (...args) => {
    if (timer) return;
    timer = setTimer(() => {
      timer = undefined;
      fn(...args);
    }, ms);
  };
}
== hint
Keep a `timer` variable outside the returned function, so every call can see the one before.
== hint
Cancel first, then start: `clearTimer(timer)`, then `timer = setTimer(...)`.
== why
The tempting version ignores calls while a timer is running. That's a throttle, and it would search for "c".
@end

## Long tasks block everything

While one task runs, a tap has to wait. A task over **50 ms** counts as a **long task**. You can cut a long job into pieces and give the thread back between them, which is called **yielding**, or move the job to a **Web Worker**, a second thread that you'll meet in the next lesson but one. First, what counts as giving it back?

@predict js A tap is waiting as a timer. When is it handled?
setTimeout(() => console.log('tap handled'), 0);

async function work() {
  for (const part of [1, 2, 3]) {
    console.log('part ' + part);
    await Promise.resolve();
  }
}

await work();
await new Promise((resolve) => setTimeout(resolve, 10));
== options
part 1\ntap handled\npart 2\npart 3
part 1\npart 2\npart 3\ntap handled
tap handled\npart 1\npart 2\npart 3
== output
part 1
part 2
part 3
tap handled
== why
`await` on a resolved promise continues in a **microtask**, and every microtask runs before the event loop moves on to the next task or draws anything. To yield you need a new task, such as `await new Promise((r) => setTimeout(r))`. Some browsers also have `await scheduler.yield()`, made for this.
@end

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
The total work is the same. The difference is that a tap now waits for one small piece instead of the whole job.
@end

## Measure what people feel

Three **Core Web Vitals** describe what a visitor notices: seeing, responding and staying still.

| Score | Measures | Good |
|---|---|---|
| **LCP**, Largest Contentful Paint | when the biggest picture or block of text in view appears | 2.5 s or less |
| **INP**, Interaction to Next Paint | from a tap, click or key press to the next picture, taking about the slowest one of the visit | 200 ms or less |
| **CLS**, Cumulative Layout Shift | how much of the screen jumps unexpectedly, and how far, as a score | 0.1 or less |

A page passes when 75 out of 100 real visits meet each limit, judged for phones and computers separately. Numbers from real visitors are called **field** data. A tool that loads your page once on one machine gives **lab** data, which is useful for finding faults and can't tell you what your visitors get.

LCP is usually late for one of four reasons: the server answers slowly, a stylesheet or script blocks rendering, the browser finds the main picture late, or that picture has `loading="lazy"`. CLS usually comes from pictures without `width` and `height`, banners inserted above content, and web fonts whose size differs from the standby font. A shift within half a second of a click, tap or key press doesn't count, because the person expected something to happen. Scrolling gives no such grace.

For INP, one interaction has three parts, and each has its own cure.

@walk text A tap that took 300 ms
Someone taps **Filter** while the page is still busy. The clock starts at the tap.
== step
| row timeline: tap at 0 ms
| row busy with: an analytics script
The main thread is in the middle of another task, so your handler can't start.
== step
| input delay = 80 ms
At 80 ms that task ends and the handler begins. This wait is the **input delay**. The cure is to break up or remove other long tasks.
== step
| processing = 180 ms
The handler filters and rebuilds 5,000 rows. This is the **processing time**. The cure is to do less, or to show a quick "Filtering…", yield, and then do the rest.
== step
| ask: The handler has finished. Has the person seen anything yet? :: no, the browser still has to draw | yes, as soon as the DOM changed | only if a promise resolved
| presentation delay = 40 ms
Style, layout and paint still have to run for all those rows. This is the **presentation delay**. The cure is fewer elements and no forced layouts.
== step
| total = 80 + 180 + 40 = 300 ms
Over the 200 ms limit. Yielding after the "Filtering…" message would show a picture at about 80 + a few ms of handler + drawing one line.
@end

@quiz A click handler takes 5 ms. It adds 20,000 rows to a table, and the screen updates half a second later. Which part of INP is large?
- Input delay | That's the wait **before** the handler starts.
- Processing time | The handler was done in 5 ms.
+ Presentation delay | Right. The browser still has to style, lay out and paint 20,000 rows. Show fewer of them.
@end

To collect these numbers from a page, the browser offers `PerformanceObserver`, which calls you with timing records as they happen. The small `web-vitals` library builds the three scores from them.

```js
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) console.log(entry.name, entry.startTime);
}).observe({ type: 'largest-contentful-paint', buffered: true });
```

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
Measure first, and fix what the numbers point to. Guessing tends to speed up things nobody was waiting for.
@end

@web html Three faults, three scores
This room page has one fault for each score. The banner pushes the heading down (CLS). The main picture is lazy loaded (LCP). **Rank rooms** freezes the page before showing anything (INP): it should say **Ranking…** at once, keep each stretch of work short, and end with **Ranked**. The banner must still appear, and the small pictures should stay lazy.
== file index.html
<link rel="stylesheet" href="style.css">
<div id="banner"></div>
<h1>Rooms by the river</h1>
<img id="hero" src="room.svg" alt="The garden room" width="320" height="180" loading="lazy">
<p><button id="rank">Rank rooms</button></p>
<p id="status" role="status"></p>
<div class="gap"></div>
<img class="thumb" src="room.svg" alt="The loft" width="80" height="45" loading="lazy">
<img class="thumb" src="room.svg" alt="The attic" width="80" height="45" loading="lazy">
<script src="banner.js"></script>
<script src="app.js"></script>
== file style.css
body { margin: 0; font-family: sans-serif; }
.offer { height: 40px; margin: 0; background: #f3e2b8; }
.gap { height: 1500px; }
== file app.js
const message = document.querySelector('#status');

function scoreRoom() {
  const end = performance.now() + 4;
  while (performance.now() < end) {} // stands for real work
}

document.querySelector('#rank').addEventListener('click', () => {
  message.textContent = 'Ranking…';
  for (let i = 0; i < 100; i++) scoreRoom();
  message.textContent = 'Ranked';
});
== lock banner.js
// An offer that arrives a moment after the page.
window.showBanner = () => {
  const offer = Object.assign(document.createElement('p'), { className: 'offer', textContent: 'Stay 3 nights, pay for 2' });
  document.querySelector('#banner').replaceChildren(offer);
};
setTimeout(window.showBanner, 800);
== lock room.svg
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#8aa5b8"/></svg>
== solve index.html
<link rel="stylesheet" href="style.css">
<div id="banner"></div>
<h1>Rooms by the river</h1>
<img id="hero" src="room.svg" alt="The garden room" width="320" height="180" fetchpriority="high">
<p><button id="rank">Rank rooms</button></p>
<p id="status" role="status"></p>
<div class="gap"></div>
<img class="thumb" src="room.svg" alt="The loft" width="80" height="45" loading="lazy">
<img class="thumb" src="room.svg" alt="The attic" width="80" height="45" loading="lazy">
<script src="banner.js"></script>
<script src="app.js"></script>
== solve style.css
body { margin: 0; font-family: sans-serif; }
#banner { min-height: 40px; }
.offer { height: 40px; margin: 0; background: #f3e2b8; }
.gap { height: 1500px; }
== solve app.js
const message = document.querySelector('#status');

function scoreRoom() {
  const end = performance.now() + 4;
  while (performance.now() < end) {} // stands for real work
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

document.querySelector('#rank').addEventListener('click', async () => {
  message.textContent = 'Ranking…';
  await pause();
  for (let i = 0; i < 100; i++) {
    scoreRoom();
    if (i % 10 === 9) await pause();
  }
  message.textContent = 'Ranked';
});
== wrong style.css | hiding the offer, which stops the jump by removing something the hotel needs
body { margin: 0; font-family: sans-serif; }
.offer { display: none; }
.gap { height: 1500px; }
== wrong index.html | removing lazy loading everywhere, though the small pictures are far below the screen
<link rel="stylesheet" href="style.css">
<div id="banner"></div>
<h1>Rooms by the river</h1>
<img id="hero" src="room.svg" alt="The garden room" width="320" height="180">
<p><button id="rank">Rank rooms</button></p>
<p id="status" role="status"></p>
<div class="gap"></div>
<img class="thumb" src="room.svg" alt="The loft" width="80" height="45">
<img class="thumb" src="room.svg" alt="The attic" width="80" height="45">
<script src="banner.js"></script>
<script src="app.js"></script>
== wrong app.js | yielding once, so the message shows but the work is still one long task
const message = document.querySelector('#status');

function scoreRoom() {
  const end = performance.now() + 4;
  while (performance.now() < end) {}
}

document.querySelector('#rank').addEventListener('click', async () => {
  message.textContent = 'Ranking…';
  await new Promise((resolve) => setTimeout(resolve));
  for (let i = 0; i < 100; i++) scoreRoom();
  message.textContent = 'Ranked';
});
== tests
window.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 16);

test('the heading stays put when the offer arrives', async () => {
  $('#banner').replaceChildren();
  const before = rect('h1').top;
  window.showBanner();
  expect(Math.abs(rect('h1').top - before)).toBeLessThan(2);
  expect(screen.getByText('Stay 3 nights, pay for 2')).toBeVisible();
});
test('the main picture loads at once, the small ones when needed', () => {
  expect($('#hero').getAttribute('loading')).not.toBe('lazy');
  for (const thumb of $$('.thumb')) expect(thumb.getAttribute('loading')).toBe('lazy');
});
test('ranking answers at once and never blocks for long', async () => {
  let last = performance.now(), worst = 0, watching = true;
  const later = (fn) => (window.scheduler?.postTask ? scheduler.postTask(fn, { delay: 10, priority: 'user-blocking' }) : setTimeout(fn, 10));
  const tick = () => { if (!watching) return; const now = performance.now(); worst = Math.max(worst, now - last); last = now; later(tick); };
  later(tick);
  await wait(30);
  fireEvent.click(screen.getByRole('button', { name: 'Rank rooms' }));
  expect($('#status')).toHaveTextContent('Ranking');
  await waitFor(() => expect($('#status')).toHaveTextContent('Ranked'), { timeout: 6000 });
  await wait(30);
  watching = false;
  expect(worst, 'The page was blocked for too long at a stretch').toBeLessThan(250);
});
== hint
For the jump, the offer is 40 pixels high. Can the space be there before it arrives?
== hint
For the picture, one attribute on `#hero` is doing harm. For the button, one pause shows the message, and the loop needs pauses too.
== why
Each fault has a number you can check again after the fix. That's the difference between tuning and guessing.
@end

@why Why these three scores
"The page is slow" can mean you waited to see it, you tapped and nothing happened, or it moved as you reached for it. One load-time number misses the last two. The scores are taken from real visitors because a developer's fast machine and fast connection flatter every page.
@end

@ask
? How do I see where the time goes?
Record in the Performance panel of your browser's developer tools, with the processor slowed down there. It shows long tasks, forced layouts and what caused them.
? Should I lazy load every image?
Only those below the first screen. The browser holds a lazy image back until it knows the image is near the view, which is too late for the main one.
? Is it worth making every handler yield?
No. A handler that takes a few milliseconds has nothing to gain. Measure, and split the ones that show up as long tasks.
@end

@card What causes layout thrashing? :: Changing a style, then reading a size, over and over. Read everything first, then write.
@card Debounce or throttle? :: Debounce waits for a pause. Throttle runs at a steady pace while events keep coming.
@card What are the three parts of an interaction's time? :: Input delay, processing time and presentation delay.
@card What are the good limits for LCP, INP and CLS? :: 2.5 s, 200 ms and 0.1, at the 75th percentile of real visits.
