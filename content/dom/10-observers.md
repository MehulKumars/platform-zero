---
title: Watching without asking
goal: React when something comes into view, changes size or changes content, using observers.
min: 30
needs: dom/speed
---
A news page wants to load more stories as you near the bottom. One way is to listen for `scroll` and ask, on every event, how far down the page you are. That question forces layout, the event fires many times a second, and nearly every answer is "not yet".

The browser already works out where everything is in order to draw it. An **observer** asks it to call you when an answer changes. You write a function, hand it to the observer, and tell the observer which elements to watch.

## Is it in view?

`IntersectionObserver` reports how much of an element overlaps the **root**: a scrolling box you choose, or the visible window if you choose none.

```js
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    console.log(entry.target.id, entry.isIntersecting, entry.intersectionRatio);
  }
}, { root: null, rootMargin: '0px', threshold: 0 });

observer.observe(document.querySelector('#card'));
```

@rule When the callback runs
1. Once soon after `observe(element)`, **whether or not** the element is in view.
2. Then each time the visible share of the element crosses one of the `threshold` values, or it starts or stops overlapping at all. `0.5` means half of the element.
3. One call can carry several **entries**, one for each watched element that changed. Loop over them all.
4. `entry.isIntersecting` says whether it overlaps now. `entry.intersectionRatio` says how much, from 0 to 1.
5. `rootMargin` grows the root before comparing (`'200px'` notices things 200 pixels early). Negative values shrink it. It takes `px` or `%`. With no `root`, it's ignored inside a frame from another origin.
6. `unobserve(element)` stops watching one element. `disconnect()` stops watching all of them.
@end

@viz One card scrolling past, threshold [0, 0.5, 1]
The window is 300 tall and the card 200 tall. Watch which positions cause a call.
== draw
thresholds = [0, 0.5, 1]
def state(top):
    seen = max(0, min(300, top + 200) - max(0, top))
    ratio = seen / 200
    band = sum(1 for t in thresholds if ratio >= t) if seen else 0
    return ratio, band
last = None
calls = 0
for top in range(360, -241, -40):
    ratio, band = state(top)
    if band == last:
        continue
    calls += 1
    if last is None:
        why = "The first call comes from `observe` itself, with the card out of view."
    elif band == 0:
        why = "No overlap at all any more, so one last call."
    elif band > last:
        why = f"The visible share rose to {ratio:.0%}, past a threshold."
    else:
        why = f"The visible share fell to {ratio:.0%}, past a threshold on the way out."
    show(spans([(0, 300, "window"), (top, top + 200, "card")], ok=[0], hi=[1]), vars(isIntersecting=ratio > 0, intersectionRatio=ratio, calls=calls), note=why)
    last = band
@end

@quiz A card is fully in view when you call `observe` with the default threshold. The visitor scrolls until it's gone, then scrolls back. How many times has the callback run?
- 2, once for leaving and once for returning | You've missed the call that `observe` makes by itself.
+ 3 | Yes: the first report, then leaving, then coming back.
- Once for every scroll event | It only speaks when a threshold is crossed. That's the point of it.
- 1 | The first call is only the starting state. Changes are reported too.
@end

To load more content, put an empty element after the list, called a **sentinel**, and watch that. When it comes near the view, you're near the end.

@web html Load more as the end comes near
The box shows 10 orders out of 30. Load the next 10 when `#end` comes within 100 pixels of the box. After all 30, stop watching and put **That's all** in `#note`.
== file app.js
const feed = document.querySelector('#feed');
const list = document.querySelector('#list');
const end = document.querySelector('#end');
const note = document.querySelector('#note');
let shown = 0;

function addPage() {
  for (let i = 0; i < 10 && shown < 30; i++) {
    shown++;
    list.append(Object.assign(document.createElement('li'), { textContent: `Order ${shown}` }));
  }
}

addPage();
== file index.html
<link rel="stylesheet" href="style.css">
<div id="feed">
  <ul id="list"></ul>
  <div id="end"></div>
</div>
<p id="note" role="status"></p>
<script src="app.js"></script>
== file style.css
#feed { height: 200px; overflow: auto; border: 1px solid #999; }
ul { margin: 0; padding: 0; list-style: none; }
li { height: 40px; }
#end { height: 1px; }
== solve app.js
const feed = document.querySelector('#feed');
const list = document.querySelector('#list');
const end = document.querySelector('#end');
const note = document.querySelector('#note');
let shown = 0;

function addPage() {
  for (let i = 0; i < 10 && shown < 30; i++) {
    shown++;
    list.append(Object.assign(document.createElement('li'), { textContent: `Order ${shown}` }));
  }
}

addPage();

const watcher = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  addPage();
  if (shown === 30) {
    watcher.disconnect();
    note.textContent = "That's all";
  }
}, { root: feed, rootMargin: '100px' });

watcher.observe(end);
== wrong app.js | treating the first call as if the end were already in view
const feed = document.querySelector('#feed');
const list = document.querySelector('#list');
const end = document.querySelector('#end');
const note = document.querySelector('#note');
let shown = 0;

function addPage() {
  for (let i = 0; i < 10 && shown < 30; i++) {
    shown++;
    list.append(Object.assign(document.createElement('li'), { textContent: `Order ${shown}` }));
  }
}

addPage();

const watcher = new IntersectionObserver(() => {
  addPage();
  if (shown === 30) {
    watcher.disconnect();
    note.textContent = "That's all";
  }
}, { root: feed, rootMargin: '100px' });

watcher.observe(end);
== wrong app.js | disconnecting after the first extra page
const feed = document.querySelector('#feed');
const list = document.querySelector('#list');
const end = document.querySelector('#end');
const note = document.querySelector('#note');
let shown = 0;

function addPage() {
  for (let i = 0; i < 10 && shown < 30; i++) {
    shown++;
    list.append(Object.assign(document.createElement('li'), { textContent: `Order ${shown}` }));
  }
}

addPage();

const watcher = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) return;
  addPage();
  watcher.disconnect();
}, { root: feed, rootMargin: '100px' });

watcher.observe(end);
== tests
const seen = async () => { for (let i = 0; i < 6; i++) { await frame(); await wait(50); } };
const bottom = async () => {
  await seen();
  $('#feed').scrollTop = $('#feed').scrollHeight;
  await seen();
};
test('it starts with ten orders', async () => {
  await seen();
  expect($$('#list li')).toHaveLength(10);
});
test('reaching the end loads ten more each time', async () => {
  await bottom();
  expect($$('#list li')).toHaveLength(20);
  await bottom();
  expect($$('#list li')).toHaveLength(30);
});
test('after the last order it says so', async () => {
  await bottom();
  await bottom();
  await bottom();
  expect($$('#list li')).toHaveLength(30);
  expect($('#note')).toHaveTextContent("That's all");
});
== hint
The observer's options need `root: feed` and a `rootMargin`. What should happen on the first call, when `#end` is far below?
== hint
Return early unless an entry `isIntersecting`. When `shown` reaches 30, call `disconnect()`.
== why
Each new page pushes the sentinel far away again, so the next call comes when you catch up with it. If a page were too short to push it out of range, no threshold would be crossed and no new call would come, so make pages taller than the margin.
@end

@web html Mark what has been read
A section counts as read once **60%** of it has been visible in the box. Give it the class `read`, stop watching it, and keep `#count` showing how many of the 4 are read.
== file app.js
const box = document.querySelector('#box');
const count = document.querySelector('#count');
const sections = document.querySelectorAll('section');
== file index.html
<link rel="stylesheet" href="style.css">
<p id="count" role="status">0 of 4 read</p>
<div id="box">
  <section id="s1">Check in</section>
  <section id="s2">Breakfast</section>
  <section id="s3">Bicycles</section>
  <section id="s4">Check out</section>
</div>
<script src="app.js"></script>
== file style.css
#box { height: 200px; overflow: auto; }
section { height: 150px; border-top: 2px solid #999; box-sizing: border-box; }
.read { background: #e3efe0; }
== solve app.js
const box = document.querySelector('#box');
const count = document.querySelector('#count');
const sections = document.querySelectorAll('section');

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.intersectionRatio < 0.6) continue;
    entry.target.classList.add('read');
    watcher.unobserve(entry.target);
  }
  count.textContent = `${document.querySelectorAll('.read').length} of 4 read`;
}, { root: box, threshold: 0.6 });

sections.forEach((section) => watcher.observe(section));
== wrong app.js | checking only isIntersecting, which is true for a sliver of a section
const box = document.querySelector('#box');
const count = document.querySelector('#count');
const sections = document.querySelectorAll('section');

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('read');
    watcher.unobserve(entry.target);
  }
  count.textContent = `${document.querySelectorAll('.read').length} of 4 read`;
}, { root: box, threshold: 0.6 });

sections.forEach((section) => watcher.observe(section));
== wrong app.js | looking at the first entry only, when one call can report several
const box = document.querySelector('#box');
const count = document.querySelector('#count');
const sections = document.querySelectorAll('section');

const watcher = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= 0.6) {
    entry.target.classList.add('read');
    watcher.unobserve(entry.target);
  }
  count.textContent = `${document.querySelectorAll('.read').length} of 4 read`;
}, { root: box, threshold: 0.6 });

sections.forEach((section) => watcher.observe(section));
== tests
const seen = async () => { for (let i = 0; i < 6; i++) { await frame(); await wait(50); } };
const read = () => $$('section.read').map((s) => s.id);
test('at first only the section you can see counts', async () => {
  await seen();
  expect(read()).toEqual(['s1']);
  expect($('#count')).toHaveTextContent('1 of 4 read');
});
test('a jump to the bottom marks the last one, not the sliver above it', async () => {
  await seen();
  $('#box').scrollTop = 400;
  await seen();
  expect(read()).toEqual(['s1', 's4']);
  expect($('#count')).toHaveTextContent('2 of 4 read');
});
== hint
Use `threshold: 0.6` and `root: box`, and observe each section.
== hint
A call can arrive for a section that is only partly in view. Test `intersectionRatio`, and loop over every entry.
== why
`threshold` decides when you're called. It doesn't promise that every entry you get is past it: leaving, the first report and a sliver appearing all arrive too.
@end

## Changes of size and of content

`ResizeObserver` calls you when a watched element's **size** changes, whatever caused it: the window, a sidebar opening, longer text, a picture loading. It also reports once when you start watching. It runs after layout and before paint, so what you change in response appears in the same picture.

One trap: if your callback changes the size of the element it watches, that's another change to report. The browser breaks the circle and raises an error, "ResizeObserver loop completed with undelivered notifications". Watch the container and change what's inside it, without letting that resize the container.

@web html Redraw when the space changes
Each bar's width is worked out in pixels from the width of `#chart`. **Show menu** narrows the chart without resizing the window, and the bars stick out. Redraw whenever the chart's width changes.
== file app.js
const chart = document.querySelector('#chart');
const nights = [12, 30, 18];

function draw() {
  const widest = Math.max(...nights);
  chart.replaceChildren(...nights.map((n) => {
    const bar = Object.assign(document.createElement('div'), { className: 'bar', textContent: n });
    bar.style.width = (n / widest) * chart.clientWidth + 'px';
    return bar;
  }));
}

document.querySelector('#menu').addEventListener('click', () => {
  document.querySelector('aside').toggleAttribute('hidden');
});

draw();
== file index.html
<link rel="stylesheet" href="style.css">
<button id="menu">Show menu</button>
<div class="row">
  <aside hidden>Rooms, guests, bills</aside>
  <div id="chart"></div>
</div>
<script src="app.js"></script>
== file style.css
.row { display: flex; }
aside { width: 220px; flex: none; }
#chart { flex: 1; min-width: 0; }
.bar { height: 24px; margin-block: 4px; background: #6d93b8; box-sizing: border-box; }
== solve app.js
const chart = document.querySelector('#chart');
const nights = [12, 30, 18];

function draw() {
  const widest = Math.max(...nights);
  chart.replaceChildren(...nights.map((n) => {
    const bar = Object.assign(document.createElement('div'), { className: 'bar', textContent: n });
    bar.style.width = (n / widest) * chart.clientWidth + 'px';
    return bar;
  }));
}

document.querySelector('#menu').addEventListener('click', () => {
  document.querySelector('aside').toggleAttribute('hidden');
});

new ResizeObserver(draw).observe(chart);
== wrong app.js | listening for the window to resize, which opening the menu doesn't do
const chart = document.querySelector('#chart');
const nights = [12, 30, 18];

function draw() {
  const widest = Math.max(...nights);
  chart.replaceChildren(...nights.map((n) => {
    const bar = Object.assign(document.createElement('div'), { className: 'bar', textContent: n });
    bar.style.width = (n / widest) * chart.clientWidth + 'px';
    return bar;
  }));
}

document.querySelector('#menu').addEventListener('click', () => {
  document.querySelector('aside').toggleAttribute('hidden');
});

window.addEventListener('resize', draw);
draw();
== tests
const seen = async () => { for (let i = 0; i < 4; i++) { await frame(); await wait(50); } };
const fits = () => expect(Math.abs(rect($$('.bar')[1]).width - $('#chart').clientWidth)).toBeLessThan(2);
test('the longest bar fills the chart', async () => {
  await seen();
  fits();
});
test('it still fits with the menu open and closed again', async () => {
  await user.click(screen.getByRole('button', { name: 'Show menu' }));
  await seen();
  fits();
  await user.click(screen.getByRole('button', { name: 'Show menu' }));
  await seen();
  fits();
});
== hint
Which element's width does `draw` depend on? Watch that one.
== hint
`new ResizeObserver(draw).observe(chart)`. It also calls once at the start.
== why
The bars' heights add up to the chart's height, which doesn't change between draws, and its width comes from the row. So redrawing can't set off a loop.
@end

`MutationObserver` reports changes to the DOM itself: children added or removed (`childList`), attributes (`attributes`) and text (`characterData`), for one element or, with `subtree: true`, everything inside it. It's for DOM that code you don't control changes, such as a chat widget from another company. Your own code already knows what it changed. Its callback runs as a **microtask**, with a list of everything that changed.

@quiz `#list` is being watched with `{ childList: true }`. What's logged, in order? <br><br><code>Promise.resolve().then(() => log('A')); list.append(one); list.append(two); Promise.resolve().then(() => log('B')); log('C');</code> <br><br>The observer logs <code>seen</code> and the number of records.
- seen 1, seen 1, C, A, B | It doesn't interrupt your code. It waits until the running task is done.
+ C, A, seen 2, B | Right. The first change queues one microtask, between A's and B's, and it delivers both records together.
- C, A, B, seen 2 | Its microtask was queued at the first `append`, before B's was.
- C, seen 2, A, B | A's microtask was queued before anything changed.
@end

## Cleaning up, and when not to observe

An observer keeps working until you stop it. If you make one each time a panel opens and never call `disconnect()`, they pile up, each still calling its function and holding on to whatever that function uses. This is a **leak**.

@spot js The page gets slower each time the panel is opened and closed. Which line is to blame?
== code
function openPanel() {
  const panel = document.createElement('aside');
  document.body.append(panel);
  const watcher = new ResizeObserver(() => fit(panel));  ~~ creating it is fine if something later stops it
  watcher.observe(document.body);  ~~ watching the body is a fair way to hear that the page changed size
  panel.addEventListener('click', () => {
    panel.remove();  //!!
  });
}
== why
The panel goes, but the observer watches `body`, which stays. It keeps calling `fit` on a panel nobody can see, and each opening adds one more. The close handler has to call `watcher.disconnect()` along with `panel.remove()`.
@end

Some jobs need no script. Try the platform first.

@sort What's the right tool?
== buckets
CSS or HTML alone
An observer
== items
1 A table header that stays at the top while you scroll | `position: sticky`.
1 A card that switches to two columns when its own box is wide | A container query.
1 Delaying pictures far down the page | `loading="lazy"` on the image.
2 Recording that an advert was actually seen | You need code to run when it enters view.
2 Redrawing a canvas chart at its new size | The drawing is made by your script.
2 Fetching the next page of results | Loading data takes a script.
== why
If the change is only how something looks, CSS can usually do it, and it keeps working while scripts are busy.
@end

@web html A contents list that follows you
In the box of house rules, the link for the section at the **top** of the box should have `aria-current="true"`, and no other link. The sections differ a lot in height, and one is much taller than the box.
== file app.js
const page = document.querySelector('#page');
const sections = [...document.querySelectorAll('section')];
const links = [...document.querySelectorAll('nav a')];
== file index.html
<link rel="stylesheet" href="style.css">
<nav>
  <a href="#arrive">Arriving</a> <a href="#keys">Keys</a> <a href="#kitchen">Kitchen</a> <a href="#leave">Leaving</a>
</nav>
<div id="page">
  <section id="arrive" style="height: 400px">Arriving</section>
  <section id="keys" style="height: 150px">Keys</section>
  <section id="kitchen" style="height: 900px">Kitchen</section>
  <section id="leave" style="height: 360px">Leaving</section>
</div>
<script src="app.js"></script>
== file style.css
#page { position: relative; height: 300px; overflow: auto; }
section { box-sizing: border-box; border-top: 2px solid #999; }
a[aria-current] { font-weight: bold; }
== solve app.js
const page = document.querySelector('#page');
const sections = [...document.querySelectorAll('section')];
const links = [...document.querySelectorAll('nav a')];
const atTop = new Set();

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) atTop.add(entry.target);
    else atTop.delete(entry.target);
  }
  const current = sections.find((section) => atTop.has(section));
  if (!current) return;
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}, { root: page, rootMargin: '0px 0px -90% 0px' });

sections.forEach((section) => watcher.observe(section));
== wrong app.js | asking for half of each section, which a very tall one can never show
const page = document.querySelector('#page');
const sections = [...document.querySelectorAll('section')];
const links = [...document.querySelectorAll('nav a')];

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.intersectionRatio < 0.5) continue;
    for (const link of links) {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
}, { root: page, threshold: 0.5 });

sections.forEach((section) => watcher.observe(section));
== wrong app.js | counting anything visible anywhere in the box, so the section lower down wins
const page = document.querySelector('#page');
const sections = [...document.querySelectorAll('section')];
const links = [...document.querySelectorAll('nav a')];

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of links) {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
}, { root: page });

sections.forEach((section) => watcher.observe(section));
== tests
const current = () => $$('nav a[aria-current="true"]').map((a) => a.textContent);
const seen = async () => { for (let i = 0; i < 6; i++) { await frame(); await wait(50); } };
const to = async (id, extra = 10) => {
  $('#page').scrollTop = $('#' + id).offsetTop + extra;
  await seen();
};
test('the first section is marked at the start', async () => {
  await seen();
  expect(current()).toEqual(['Arriving']);
});
test('the mark follows you down, one link at a time', async () => {
  await seen();
  for (const [id, name] of [['keys', 'Keys'], ['kitchen', 'Kitchen'], ['leave', 'Leaving']]) {
    await to(id);
    expect(current()).toEqual([name]);
  }
});
test('it stays through a tall section and comes back up', async () => {
  await seen();
  await to('kitchen', 400);
  expect(current()).toEqual(['Kitchen']);
  await to('keys');
  expect(current()).toEqual(['Keys']);
  await to('arrive');
  expect(current()).toEqual(['Arriving']);
});
== hint
You care about a thin strip at the top of the box, not the whole box. Which option changes the area that's compared?
== hint
`rootMargin: '0px 0px -90% 0px'` leaves the top tenth. Any section overlapping it is a candidate.
== hint
A call only lists what changed, so keep a `Set` of the sections now in the strip. The current one is the first of them in page order.
== why
Shrinking the root turns "is it visible?" into "is it at the top?", and that works whatever the section's height. A percentage of the section can't.
@end

@why Why observers exist
Before them, a page found out whether something was in view or had changed size by asking again and again, in scroll handlers and timers. Each question could force layout, and several libraries on a page each asked their own. The browser already computes these answers, so it can collect them and report only the changes, at a moment of its choosing.
@end

@ask
? Do I need one observer per element?
No. One observer can watch many elements with the same options, and `entry.target` tells you which one an entry is about.
? Is the callback instant?
No. Intersection reports arrive a little after the change, on the main thread, and a busy page delays them. Don't use one where something must move in step with the scroll.
? Can an observer tell me that something is covered by another element?
The basic form can't. It compares rectangles, so an element under a pop-up still counts as intersecting.
@end

@card When does an <code>IntersectionObserver</code> first call you? :: Soon after <code>observe</code>, whether or not the element is in view. Check the entry.
@card Why does a panel that observes the page need <code>disconnect()</code> on closing? :: The observer goes on calling its function after the panel is gone, and each new one adds to the pile.
@card Which observer hears a sidebar narrowing a chart? :: <code>ResizeObserver</code> on the chart. The window's <code>resize</code> event doesn't fire.
