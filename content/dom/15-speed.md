---
title: Keeping the page quick
goal: Find what makes a page feel slow, and stop doing it.
min: 20
v: 2
needs: dom/loading, js/event-loop
---
A hotel's booking page slides a panel in from the side. On the developer's laptop it glides. On a three-year-old phone it stutters. The panel is moved by changing its `left` property.

@pic The same slide on two machines
<svg viewBox="0 0 460 134">
  <text class="start" x="10" y="39">laptop</text>
  <path d="M100 34h350"/>
  <circle class="solid" cx="120" cy="34" r="7"/>
  <circle class="solid" cx="185" cy="34" r="7"/>
  <circle class="solid" cx="250" cy="34" r="7"/>
  <circle class="solid" cx="315" cy="34" r="7"/>
  <circle class="solid" cx="380" cy="34" r="7"/>
  <circle class="solid" cx="440" cy="34" r="7"/>
  <text class="start" x="10" y="95">phone</text>
  <path d="M100 90h350"/>
  <circle class="solid" cx="120" cy="90" r="7"/>
  <circle class="solid" cx="185" cy="90" r="7"/>
  <circle class="solid" cx="380" cy="90" r="7"/>
  <circle class="solid" cx="440" cy="90" r="7"/>
  <text class="soft" x="282" y="122">pictures that never came</text>
</svg>
== alt
Each dot is a picture of the panel on screen. The laptop draws them at even steps. The phone misses some in the middle, so the panel jumps.
@end

@quiz Which change is most likely to make the slide smooth?
- Animate `margin-left` instead | It has the same cost. Changing it moves other boxes too.
+ Animate `transform: translateX(...)` instead | Right. The panel is already painted, so the browser can move that picture without working out the layout again.
- Use a shorter duration | It stutters for less time.
@end

## One thread does almost everything

Each tab has one **main thread**: one worker doing one job at a time. It runs your JavaScript, applies styles, does layout and paints.

A screen that refreshes 60 times a second wants a new picture every **16.7 ms**. Anything that keeps the main thread longer than that makes a picture late.

@word ~main thread :: The one worker in a tab that runs your JavaScript and also does the layout and painting.

### What a change costs

After the first load, a change goes through the same steps as before. How many depends on what you changed.

@pic How far back each change goes
<svg viewBox="0 0 460 208">
  <rect class="box" x="10" y="12" width="96" height="40" rx="8"/>
  <text x="58" y="37">style</text>
  <rect class="box" x="124" y="12" width="96" height="40" rx="8"/>
  <text x="172" y="37">layout</text>
  <rect class="box" x="238" y="12" width="96" height="40" rx="8"/>
  <text x="286" y="37">paint</text>
  <rect class="box" x="352" y="12" width="98" height="40" rx="8"/>
  <text x="401" y="37">composite</text>
  <rect class="bad" x="10" y="70" width="440" height="34" rx="8"/>
  <text x="230" y="92">width, top, margin</text>
  <rect class="mark" x="238" y="114" width="212" height="34" rx="8"/>
  <text x="344" y="136">color, background</text>
  <rect class="good" x="352" y="158" width="98" height="34" rx="8"/>
  <text x="401" y="180">transform</text>
  <text class="soft start" x="10" y="136">skips layout</text>
  <text class="soft start" x="10" y="180">can often be composite only</text>
</svg>
== alt
Changing width, top or margin goes through style, layout, paint and composite. Changing color or background skips layout. Changing transform can often be handled by compositing alone.
@end

`opacity` is as cheap as `transform`. A CSS animation of those two can keep moving even while your JavaScript is busy.

@quiz A menu fades in over 200 ms. Which property should the animation change?
+ `opacity` | Right. The menu is painted once, and the layers are only blended differently.
- `height` | Every step runs layout, and everything below the menu moves with it.
- `background-color` | Each step repaints, and it doesn't fade the text.
@end

## Read first, then write

Normally the browser saves up your changes and does layout once, before the next picture. But if you change a style and then **ask** for a size, it has to do layout right then to answer truthfully.

Alternate the two in a loop and you force a layout on every turn. This is **layout thrashing**.

@pic Three cards, two ways
<svg viewBox="0 0 460 150">
  <text class="soft start" x="10" y="20">alternating: 3 layouts</text>
  <rect class="box" x="10" y="30" width="70" height="34" rx="6"/>
  <text x="45" y="52">read</text>
  <rect class="mark" x="84" y="30" width="70" height="34" rx="6"/>
  <text x="119" y="52">write</text>
  <rect class="box" x="158" y="30" width="70" height="34" rx="6"/>
  <text x="193" y="52">read</text>
  <rect class="mark" x="232" y="30" width="70" height="34" rx="6"/>
  <text x="267" y="52">write</text>
  <rect class="box" x="306" y="30" width="70" height="34" rx="6"/>
  <text x="341" y="52">read</text>
  <rect class="mark" x="380" y="30" width="70" height="34" rx="6"/>
  <text x="415" y="52">write</text>
  <text class="soft start" x="10" y="94">grouped: 1 layout</text>
  <rect class="box" x="10" y="104" width="218" height="34" rx="6"/>
  <text x="119" y="126">read, read, read</text>
  <rect class="mark" x="232" y="104" width="218" height="34" rx="6"/>
  <text x="341" y="126">write, write, write</text>
</svg>
== alt
Alternating reads and writes forces a new layout before each read. Doing all reads first and then all writes needs one layout.
@end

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
.card { margin: 12px 0; }
.bar { height: 4px; width: 0; background-color: #95600a; }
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

## Once per frame is enough

Scrolling, dragging and typing can fire events faster than the screen can draw. Two ways to run less: a **throttle** runs at a steady pace while events keep coming, and a **debounce** waits until they stop.

A search box wants a debounce, since only the finished word is worth sending. For anything you draw, the natural pace is the screen's. `requestAnimationFrame(fn)` runs `fn` once, just before the next picture.

@pic Many events, one draw for each picture
<svg viewBox="0 0 460 134">
  <text class="start" x="10" y="31">input</text>
  <circle class="solid" cx="120" cy="26" r="6"/>
  <circle class="solid" cx="145" cy="26" r="6"/>
  <circle class="solid" cx="170" cy="26" r="6"/>
  <circle class="solid" cx="250" cy="26" r="6"/>
  <circle class="solid" cx="275" cy="26" r="6"/>
  <circle class="solid" cx="370" cy="26" r="6"/>
  <text class="start" x="10" y="87">draw</text>
  <rect class="good" x="204" y="68" width="24" height="28" rx="5"/>
  <rect class="good" x="316" y="68" width="24" height="28" rx="5"/>
  <rect class="good" x="426" y="68" width="24" height="28" rx="5"/>
  <path class="dash" d="M216 14v100M328 14v100M438 14v100"/>
  <text class="soft" x="272" y="126">each dashed line is a picture</text>
</svg>
== alt
Several input events arrive between two pictures. The drawing runs once just before each picture.
@end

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

## Long tasks block everything

While one task runs, a tap has to wait. A task over **50 ms** counts as a **long task**.

@pic A tap behind a long task
<svg viewBox="0 0 460 144">
  <text class="soft start" x="10" y="20">one 500 ms job</text>
  <rect class="bad" x="10" y="30" width="350" height="34" rx="6"/>
  <text x="185" y="52">pricing rooms</text>
  <rect class="mark" x="366" y="30" width="60" height="34" rx="6"/>
  <text x="396" y="52">tap</text>
  <text class="soft start" x="10" y="92">the same job in pieces</text>
  <rect class="box" x="10" y="102" width="80" height="34" rx="6"/>
  <text x="50" y="124">piece</text>
  <rect class="mark" x="96" y="102" width="60" height="34" rx="6"/>
  <text x="126" y="124">tap</text>
  <rect class="box" x="162" y="102" width="80" height="34" rx="6"/>
  <text x="202" y="124">piece</text>
  <rect class="box" x="248" y="102" width="80" height="34" rx="6"/>
  <text x="288" y="124">piece</text>
</svg>
== alt
With one long job the tap waits until the job is over. Cut into pieces, the tap is handled after the first piece.
@end

Cutting a job into pieces and handing the thread back between them is called **yielding**. You can also move a job to a second thread, a **Web Worker**, which has its own lesson soon. First, what counts as handing it back?

@word ~yield, yielding, yields :: To stop for a moment and let the browser handle what's waiting, then carry on.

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

To yield you need a new task, such as `await new Promise((r) => setTimeout(r))`. Some browsers also have `await scheduler.yield()`, made for this.

## Measure what people feel

Three **Core Web Vitals** describe what a visitor notices: seeing, responding and staying still.

| Score | Measures | Good |
|---|---|---|
| **LCP**, Largest Contentful Paint | when the biggest picture or block of text in view appears | 2.5 s or less |
| **INP**, Interaction to Next Paint | from a tap or key press to the next picture, about the slowest of the visit | 200 ms or less |
| **CLS**, Cumulative Layout Shift | how much jumps unexpectedly, and how far | 0.1 or less |

A page passes when 75 out of 100 real visits meet each limit, judged for phones and computers separately. Numbers from real visitors are **field** data. A tool that loads your page once gives **lab** data, good for finding faults, but it can't tell you what visitors get.

### The three parts of a slow tap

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

### Where faults come from

A late **LCP** is usually a slow server, a stylesheet or script that blocks rendering, a main picture found late, or `loading="lazy"` on it.

**CLS** comes from pictures without `width` and `height`, banners slipped in above content, and web fonts sized unlike the standby font. Reserve the room first, for example with `min-height`. A shift within half a second of a click or key press doesn't count. Scrolling gives no such grace.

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
.offer { height: 40px; margin: 0; background-color: #f3e2b8; }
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
.offer { height: 40px; margin: 0; background-color: #f3e2b8; }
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
? An interviewer says a page is slow. Where do you start?
Ask which kind of slow: seeing, responding or jumping. Look at field data for LCP, INP and CLS, reproduce the worst one in the lab, fix it and measure again.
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
