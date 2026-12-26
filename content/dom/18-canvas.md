---
title: Drawing with canvas
goal: Draw, click and animate on a canvas, and know when another tool is better.
min: 35
needs: dom/speed, dom/events
---
A climbing gym wants a picture of its wall with a few thousand holds, each one clickable. A `div` for every hold would give the browser thousands of boxes to style and lay out. A `<canvas>` is one element: a rectangle of pixels that your script colours in.

First, a surprise that catches almost everyone.

@quiz The HTML is `<canvas></canvas>` and the CSS says `canvas { width: 600px; height: 300px; }`. A script draws a thin circle. How does it look?
- Sharp, because the canvas is 600 by 300 | CSS set how big it looks. It didn't change how many pixels there are to draw into.
+ Blurry and stretched, because a small picture is being scaled up | Right. With no attributes the canvas holds 300 by 150 pixels, and CSS stretches that picture to 600 by 300.
- Cut off at 300 by 150, with the rest empty | The whole picture is scaled to fill the CSS box. Nothing is cropped.
@end

## Two sizes

A canvas has two sizes, and people often mix them up.

@rule The two sizes of a canvas
1. The **attributes** `width` and `height` set how many pixels the picture has. This stored grid of pixels is called the **bitmap**. Without them it's 300 by 150.
2. The **CSS** `width` and `height` set how big the element looks. The bitmap is stretched or shrunk to fit.
3. Assigning `canvas.width` or `canvas.height`, even to the same value, **erases the bitmap** and resets every drawing setting, such as colour and line width.
@end

Many screens have more than one physical pixel for each CSS pixel. `window.devicePixelRatio` says how many across, often 2 on phones. For a sharp picture, make the bitmap that much bigger, keep the CSS size, and scale the drawing so your numbers still mean CSS pixels:

```js
const ratio = window.devicePixelRatio;
canvas.style.width = '300px';
canvas.style.height = '150px';
canvas.width = 300 * ratio;
canvas.height = 150 * ratio;
ctx.scale(ratio, ratio);
```

## The drawing commands

You draw through a **context**, an object with the drawing methods: `const ctx = canvas.getContext('2d')`. The point `(0, 0)` is the top left corner, `x` grows to the right and `y` grows **downwards**.

Rectangles have shortcuts: `fillRect(x, y, width, height)` and `clearRect`, which makes an area see-through again. Every other shape is a **path**: a list of lines and curves that you build first and then paint. `beginPath()` empties the list, `moveTo`, `lineTo` and `arc` add to it, and `fill()` or `stroke()` paint what's in it.

@demo html Shapes, text and a turned square
Change the numbers and watch.
== file index.html
<canvas id="c" width="320" height="140" role="img" aria-label="A wall with a hold, a route and a tilted label"></canvas>
<script src="app.js"></script>
== file app.js
const ctx = document.querySelector('#c').getContext('2d');

ctx.fillStyle = '#eceae4';
ctx.fillRect(0, 0, 320, 140);

ctx.beginPath();                 // a circle
ctx.arc(60, 70, 30, 0, Math.PI * 2);
ctx.fillStyle = '#95600a';
ctx.fill();

ctx.beginPath();                 // two connected lines
ctx.moveTo(110, 110);
ctx.lineTo(160, 40);
ctx.lineTo(200, 90);
ctx.lineWidth = 4;
ctx.strokeStyle = '#2f6f5e';
ctx.stroke();

ctx.save();                      // remember the settings
ctx.translate(260, 70);          // move (0, 0) here
ctx.rotate(Math.PI / 8);         // then turn the axes
ctx.fillStyle = '#b42318';
ctx.fillRect(-35, -20, 70, 40);
ctx.fillStyle = 'white';
ctx.font = '16px system-ui';
ctx.fillText('6a+', -13, 6);
ctx.restore();                   // back to how it was
== tests
test('the shapes are painted', () => {
  const ctx = $('#c').getContext('2d');
  expect(ctx.getImageData(60, 70, 1, 1).data[0]).toBe(149);
  expect(ctx.getImageData(235, 65, 1, 1).data[0]).toBe(180);
});
== why
`arc` takes the centre, the radius and two angles in radians, where `Math.PI * 2` is a full turn. `translate` and `rotate` move the paper under the pen, not shapes already drawn. `save` and `restore` stop that move leaking into the next thing you draw. Images go on with `ctx.drawImage(image, x, y)` after the image has loaded.
@end

@spot js This should draw one grey line and then one red line. Both come out red. Which line is missing something before it?
== code
ctx.beginPath();  ~~ Starts an empty path for the first line.
ctx.moveTo(10, 20);
ctx.lineTo(100, 20);
ctx.strokeStyle = 'grey';
ctx.stroke();  ~~ Paints the first line grey, which is right at this moment.
ctx.moveTo(10, 40); //!!
ctx.lineTo(100, 40);
ctx.strokeStyle = 'red';  ~~ Sets the colour for what gets painted next.
ctx.stroke();  ~~ Paints everything in the current path, which is the trouble.
== why
There's no second `beginPath()`, so the first line is still in the list. The last `stroke` paints **both** lines in red, on top of the grey one. Painting doesn't empty a path. Only `beginPath` does.
@end

## Nothing is remembered

Once `fill` has run, there's no circle. There are coloured pixels. You can't ask the canvas what you drew, move one shape, or listen for a click on it.

@rule Working with a canvas
1. Keep your own data: an array of the things, with their positions.
2. To change the picture, change the data, `clearRect` the whole canvas and draw everything again.
3. To find what was clicked, compare the click's position with your data. This is called **hit testing**.
@end

@why Why a canvas forgets
This style is called **immediate mode**: a command paints and is gone. The DOM and SVG are **retained mode**: the browser keeps an object for every shape.

Keeping objects buys you events, styles and screen reader access, and it costs memory and work for each one. A bitmap costs the same whether you painted ten things onto it or ten million. You get speed with huge numbers of shapes, and you do the bookkeeping yourself.
@end

A click event gives `clientX` and `clientY`, measured from the corner of the window in CSS pixels. Your data is in canvas pixels, measured from the canvas's corner. `getBoundingClientRect()` tells you where the element is on screen and how big it looks.

@walk js From a click to a canvas position
The bitmap is 600 wide, shown 300 wide, and its left edge is 50 pixels into the window. The click is at `clientX` 250.
== code
const box = canvas.getBoundingClientRect();
const fromEdge = event.clientX - box.left;
const scale = canvas.width / box.width;
const x = fromEdge * scale;
== step 1
| box.left = 50
| box.width = 300
The box describes the element as it appears: CSS pixels, window coordinates.
== step 2
| fromEdge = 200
250 minus 50. Now it's measured from the canvas, but still in CSS pixels.
== step 3
| ask: What is scale here? :: 2 | 0.5 | 300
| scale = 2
600 bitmap pixels are squeezed into 300 CSS pixels, so each CSS pixel covers 2.
== step 4
| x = 400
200 times 2. `y` works the same way with `top` and `height`.
@end

If you scaled the context by `devicePixelRatio` as above, your shapes are stored in CSS pixels, so subtracting the corner is all you need.

@web html Which hold was clicked?
The canvas is 600 by 400 and shown at half that size. Clicking a hold must select it: paint it `#b42318`, the others `#2f6f5e`, and write its name in `#status`. Where two holds overlap, the one drawn on top wins. A click on empty wall selects nothing.
== file app.js
const canvas = document.querySelector('#wall');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const holds = [
  { name: 'Jug', x: 120, y: 100, r: 40 },
  { name: 'Crimp', x: 360, y: 220, r: 50 },
  { name: 'Pinch', x: 410, y: 250, r: 40 },
  { name: 'Sloper', x: 500, y: 90, r: 45 },
];
let selected = null;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const hold of holds) {
    ctx.beginPath();
    ctx.arc(hold.x, hold.y, hold.r, 0, Math.PI * 2);
    ctx.fillStyle = hold === selected ? '#b42318' : '#2f6f5e';
    ctx.fill();
  }
}

canvas.addEventListener('click', (event) => {
  // find the hold under the click
});

draw();
== file index.html
<canvas id="wall" width="600" height="400" role="img" aria-label="Climbing wall with four holds" style="width: 300px; height: 200px; margin: 12px 30px; background: #eceae4"></canvas>
<p id="status" role="status"></p>
<script src="app.js"></script>
== solve app.js
const canvas = document.querySelector('#wall');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const holds = [
  { name: 'Jug', x: 120, y: 100, r: 40 },
  { name: 'Crimp', x: 360, y: 220, r: 50 },
  { name: 'Pinch', x: 410, y: 250, r: 40 },
  { name: 'Sloper', x: 500, y: 90, r: 45 },
];
let selected = null;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const hold of holds) {
    ctx.beginPath();
    ctx.arc(hold.x, hold.y, hold.r, 0, Math.PI * 2);
    ctx.fillStyle = hold === selected ? '#b42318' : '#2f6f5e';
    ctx.fill();
  }
}

canvas.addEventListener('click', (event) => {
  const box = canvas.getBoundingClientRect();
  const x = (event.clientX - box.left) * (canvas.width / box.width);
  const y = (event.clientY - box.top) * (canvas.height / box.height);
  selected = holds.findLast((h) => Math.hypot(x - h.x, y - h.y) <= h.r) ?? null;
  status.textContent = selected ? selected.name : '';
  draw();
});

draw();
== wrong app.js | using the click position without scaling it to bitmap pixels
const canvas = document.querySelector('#wall');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const holds = [
  { name: 'Jug', x: 120, y: 100, r: 40 },
  { name: 'Crimp', x: 360, y: 220, r: 50 },
  { name: 'Pinch', x: 410, y: 250, r: 40 },
  { name: 'Sloper', x: 500, y: 90, r: 45 },
];
let selected = null;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const hold of holds) {
    ctx.beginPath();
    ctx.arc(hold.x, hold.y, hold.r, 0, Math.PI * 2);
    ctx.fillStyle = hold === selected ? '#b42318' : '#2f6f5e';
    ctx.fill();
  }
}

canvas.addEventListener('click', (event) => {
  const box = canvas.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  selected = holds.findLast((h) => Math.hypot(x - h.x, y - h.y) <= h.r) ?? null;
  status.textContent = selected ? selected.name : '';
  draw();
});

draw();
== wrong app.js | taking the first match, which is the hold underneath
const canvas = document.querySelector('#wall');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const holds = [
  { name: 'Jug', x: 120, y: 100, r: 40 },
  { name: 'Crimp', x: 360, y: 220, r: 50 },
  { name: 'Pinch', x: 410, y: 250, r: 40 },
  { name: 'Sloper', x: 500, y: 90, r: 45 },
];
let selected = null;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const hold of holds) {
    ctx.beginPath();
    ctx.arc(hold.x, hold.y, hold.r, 0, Math.PI * 2);
    ctx.fillStyle = hold === selected ? '#b42318' : '#2f6f5e';
    ctx.fill();
  }
}

canvas.addEventListener('click', (event) => {
  const box = canvas.getBoundingClientRect();
  const x = (event.clientX - box.left) * (canvas.width / box.width);
  const y = (event.clientY - box.top) * (canvas.height / box.height);
  selected = holds.find((h) => Math.hypot(x - h.x, y - h.y) <= h.r) ?? null;
  status.textContent = selected ? selected.name : '';
  draw();
});

draw();
== tests
const press = (x, y) => {
  const c = $('#wall'), box = c.getBoundingClientRect();
  const at = { clientX: box.left + (x * box.width) / 600, clientY: box.top + (y * box.height) / 400 };
  fireEvent.pointerDown(c, at);
  fireEvent.pointerUp(c, at);
  fireEvent.click(c, at);
};
const red = (x, y) => $('#wall').getContext('2d').getImageData(x, y, 1, 1).data[0];

test('clicking a hold selects and repaints it', () => {
  press(500, 90);
  expect($('#status')).toHaveTextContent('Sloper');
  expect(red(500, 90)).toBe(180);
  press(120, 130);
  expect($('#status')).toHaveTextContent('Jug');
  expect(red(500, 90)).toBe(47);
});
test('where two overlap, the top one wins', () => {
  press(390, 240);
  expect($('#status')).toHaveTextContent('Pinch');
});
test('empty wall selects nothing', () => {
  press(120, 100);
  press(40, 350);
  expect($('#status').textContent.trim()).toBe('');
  expect(red(120, 100)).toBe(47);
});
== hint
Turn the click into bitmap coordinates first, as in the walkthrough.
== hint
A point is inside a circle when its distance from the centre is at most the radius: `Math.hypot(x - h.x, y - h.y) <= h.r`.
== hint
Later holds are painted over earlier ones, so search from the end: `holds.findLast(...)`.
== why
The browser can't help with any of this, because to it there are no holds. The order of your array is the stacking order, so hit testing walks it backwards.
@end

## Moving things

To animate, redraw on every frame with `requestAnimationFrame`. Screens don't all run at the same rate: some show 60 frames a second, some 120 or more. If a ball moves 2 pixels per frame, it goes twice as fast on the faster screen.

So move by **time**. The browser passes your callback a timestamp in milliseconds. Subtract the previous one to get the seconds that passed, and multiply by a speed in pixels per second.

@web html A ball that keeps the same pace
After **Start**, move the ball right at **120 pixels per second**, however often frames come. It bounces off both walls and stays fully inside. `clock.js` lets the checks drive the frames; use `requestAnimationFrame` as usual.
== file app.js
const canvas = document.querySelector('#lane');
const ctx = canvas.getContext('2d');
const R = 10;
let x = R;

function draw() {
  ctx.beginPath();
  ctx.arc(x, 30, R, 0, Math.PI * 2);
  ctx.fillStyle = '#95600a';
  ctx.fill();
}

function frame(time) {
  x += 2;
  draw();
  requestAnimationFrame(frame);
}

document.querySelector('#start').addEventListener('click', () => {
  requestAnimationFrame(frame);
}, { once: true });

draw();
== file index.html
<canvas id="lane" width="300" height="60" role="img" aria-label="A ball rolling from side to side" style="background: #eceae4"></canvas>
<p><button id="start">Start</button></p>
<script src="clock.js"></script>
<script src="app.js"></script>
== lock clock.js
// Passes frames through normally. The checks can take over and send their own times.
const realFrame = window.requestAnimationFrame.bind(window);
let queue = [];
let manual = false;
const flush = (time) => {
  const now = queue;
  queue = [];
  now.forEach((fn) => fn(time));
};
window.requestAnimationFrame = (fn) => {
  queue.push(fn);
  if (!manual && queue.length === 1) realFrame((time) => { if (!manual) flush(time); });
  return queue.length;
};
window.clock = { take() { manual = true; }, frame: flush };
== solve app.js
const canvas = document.querySelector('#lane');
const ctx = canvas.getContext('2d');
const R = 10;
let x = R;
let speed = 120;
let last;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.arc(x, 30, R, 0, Math.PI * 2);
  ctx.fillStyle = '#95600a';
  ctx.fill();
}

function frame(time) {
  const seconds = last === undefined ? 0 : (time - last) / 1000;
  last = time;
  x += speed * seconds;
  const right = canvas.width - R;
  if (x > right) {
    x = right - (x - right);
    speed = -speed;
  } else if (x < R) {
    x = R + (R - x);
    speed = -speed;
  }
  draw();
  requestAnimationFrame(frame);
}

document.querySelector('#start').addEventListener('click', () => {
  requestAnimationFrame(frame);
}, { once: true });

draw();
== wrong app.js | moving a fixed step each frame, so the speed follows the screen
const canvas = document.querySelector('#lane');
const ctx = canvas.getContext('2d');
const R = 10;
let x = R;
let step = 3;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.arc(x, 30, R, 0, Math.PI * 2);
  ctx.fillStyle = '#95600a';
  ctx.fill();
}

function frame() {
  x += step;
  if (x > canvas.width - R || x < R) step = -step;
  draw();
  requestAnimationFrame(frame);
}

document.querySelector('#start').addEventListener('click', () => requestAnimationFrame(frame), { once: true });
draw();
== wrong app.js | never clearing, which leaves a trail
const canvas = document.querySelector('#lane');
const ctx = canvas.getContext('2d');
const R = 10;
let x = R;
let speed = 120;
let last;

function draw() {
  ctx.beginPath();
  ctx.arc(x, 30, R, 0, Math.PI * 2);
  ctx.fillStyle = '#95600a';
  ctx.fill();
}

function frame(time) {
  const seconds = last === undefined ? 0 : (time - last) / 1000;
  last = time;
  x += speed * seconds;
  if (x > canvas.width - R || x < R) speed = -speed;
  draw();
  requestAnimationFrame(frame);
}

document.querySelector('#start').addEventListener('click', () => requestAnimationFrame(frame), { once: true });
draw();
== tests
const centre = () => {
  const row = $('#lane').getContext('2d').getImageData(0, 30, 300, 1).data;
  const solid = [];
  for (let i = 0; i < 300; i++) if (row[i * 4 + 3] > 127) solid.push(i);
  return { mid: (solid[0] + solid[solid.length - 1] + 1) / 2, width: solid.length };
};
const run = async (seconds, step) => {
  clock.take();
  await user.click(screen.getByRole('button'));
  const t0 = performance.now();
  for (let t = 0; t <= seconds * 1000 + 0.5; t += step) clock.frame(t0 + t);
};

test('one second is 120 pixels at 40 frames a second', async () => {
  await run(1, 25);
  expect(Math.abs(centre().mid - 130), 'distance after one second').toBeLessThan(5);
});
test('and also at 10 frames a second', async () => {
  await run(1, 100);
  expect(Math.abs(centre().mid - 130), 'distance after one second').toBeLessThan(5);
});
test('it bounces and stays one whole ball', async () => {
  await run(3, 20);
  expect(Math.abs(centre().mid - 210), 'position after three seconds').toBeLessThan(10);
  expect(centre().width).toBeLessThan(23);
});
== hint
Keep the previous timestamp. On the first frame there isn't one, so no time has passed.
== hint
`x += speed * (time - last) / 1000`, and turn `speed` negative when the ball's edge passes a wall.
== hint
Start `draw` with `ctx.clearRect(0, 0, canvas.width, canvas.height)`.
== why
Time-based movement gives the same picture on every screen. A browser also pauses frames in a hidden tab, so the first gap after returning can be huge. Real games cap it, for example with `Math.min(seconds, 0.1)`.
@end

## Who can't see it

A screen reader finds nothing inside a canvas. Give it a name with `role="img"` and `aria-label`, and put the information somewhere real, such as a table next to the chart. Controls drawn on a canvas can't be reached with the keyboard unless you build that too.

@web html A chart with its numbers
Draw one bar per day. Each day gets a slot 60 pixels wide. Its bar starts 10 pixels into the slot, is 40 wide, is as many pixels tall as the bookings, and stands on the bottom edge, filled `#95600a`. Also give the canvas `role="img"` and a name, and fill the table with one row per day.
== file app.js
const bookings = [
  { day: 'Mon', count: 40 },
  { day: 'Tue', count: 65 },
  { day: 'Wed', count: 30 },
  { day: 'Thu', count: 90 },
  { day: 'Fri', count: 120 },
];
const canvas = document.querySelector('#chart');
const ctx = canvas.getContext('2d');
const rows = document.querySelector('#rows');
== file index.html
<canvas id="chart" width="300" height="140"></canvas>
<table>
  <thead><tr><th>Day</th><th>Bookings</th></tr></thead>
  <tbody id="rows"></tbody>
</table>
<script src="app.js"></script>
== solve app.js
const bookings = [
  { day: 'Mon', count: 40 },
  { day: 'Tue', count: 65 },
  { day: 'Wed', count: 30 },
  { day: 'Thu', count: 90 },
  { day: 'Fri', count: 120 },
];
const canvas = document.querySelector('#chart');
const ctx = canvas.getContext('2d');
const rows = document.querySelector('#rows');

canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Bar chart of bookings per day. The table below has the numbers.');
ctx.fillStyle = '#95600a';
bookings.forEach(({ day, count }, i) => {
  ctx.fillRect(i * 60 + 10, canvas.height - count, 40, count);
  const row = rows.insertRow();
  row.insertCell().textContent = day;
  row.insertCell().textContent = count;
});
== wrong app.js | measuring from the top, so the bars hang from the ceiling
const bookings = [
  { day: 'Mon', count: 40 },
  { day: 'Tue', count: 65 },
  { day: 'Wed', count: 30 },
  { day: 'Thu', count: 90 },
  { day: 'Fri', count: 120 },
];
const canvas = document.querySelector('#chart');
const ctx = canvas.getContext('2d');
const rows = document.querySelector('#rows');

canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Bookings per day');
ctx.fillStyle = '#95600a';
bookings.forEach(({ day, count }, i) => {
  ctx.fillRect(i * 60 + 10, 0, 40, count);
  const row = rows.insertRow();
  row.insertCell().textContent = day;
  row.insertCell().textContent = count;
});
== wrong app.js | drawing the bars and leaving nothing for people who can't see them
const bookings = [
  { day: 'Mon', count: 40 },
  { day: 'Tue', count: 65 },
  { day: 'Wed', count: 30 },
  { day: 'Thu', count: 90 },
  { day: 'Fri', count: 120 },
];
const canvas = document.querySelector('#chart');
const ctx = canvas.getContext('2d');

ctx.fillStyle = '#95600a';
bookings.forEach(({ count }, i) => ctx.fillRect(i * 60 + 10, canvas.height - count, 40, count));
== tests
const pixel = (x, y) => [...$('#chart').getContext('2d').getImageData(x, y, 1, 1).data];

test('each bar stands on the bottom with the right height', () => {
  [40, 65, 30, 90, 120].forEach((n, i) => {
    const x = i * 60 + 30;
    expect(pixel(x, 139)[0]).toBe(149);
    expect(pixel(x, 140 - n + 1)[3]).toBe(255);
    expect(pixel(x, 140 - n - 2)[3]).toBe(0);
    expect(pixel(i * 60 + 4, 139)[3]).toBe(0);
  });
});
test('the canvas is a named picture', () => {
  expect(screen.getByRole('img')).toHaveAccessibleName(/\w/);
});
test('the table has the numbers', () => {
  const cells = $$('#rows tr').map((r) => [...r.cells].map((c) => c.textContent.trim()).join(' '));
  expect(cells).toEqual(['Mon 40', 'Tue 65', 'Wed 30', 'Thu 90', 'Fri 120']);
});
== hint
`y` is the **top** of the rectangle. For a bar that ends at the bottom, the top is `canvas.height - count`.
== hint
Make each row with `createElement`, or with `rows.insertRow()` and `insertCell()`.
== why
One array feeds both the picture and the table, so they can't disagree.
@end

## Put it together

@web html A sketch pad with undo
Dragging on the canvas draws a line, using pointer events (they cover mouse, finger and pen). Moving without pressing draws nothing, and separate strokes don't join up. **Undo** removes the last stroke, one per press.
== file app.js
const canvas = document.querySelector('#pad');
const ctx = canvas.getContext('2d');
const undo = document.querySelector('#undo');
ctx.lineWidth = 6;
ctx.lineCap = 'round';
== file index.html
<canvas id="pad" width="300" height="200" role="img" aria-label="Sketch pad" style="background: #fff; border: 1px solid #999; touch-action: none"></canvas>
<p><button id="undo">Undo</button></p>
<script src="app.js"></script>
== solve app.js
const canvas = document.querySelector('#pad');
const ctx = canvas.getContext('2d');
const undo = document.querySelector('#undo');
ctx.lineWidth = 6;
ctx.lineCap = 'round';

const strokes = [];
let current = null;

function point(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left - canvas.clientLeft) * (canvas.width / canvas.clientWidth),
    y: (event.clientY - box.top - canvas.clientTop) * (canvas.height / canvas.clientHeight),
  };
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const stroke of strokes) {
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    for (const p of stroke) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture(event.pointerId);
  current = [point(event)];
  strokes.push(current);
  draw();
});
canvas.addEventListener('pointermove', (event) => {
  if (!current) return;
  current.push(point(event));
  draw();
});
canvas.addEventListener('pointerup', () => { current = null; });
canvas.addEventListener('pointercancel', () => { current = null; });
undo.addEventListener('click', () => {
  strokes.pop();
  draw();
});
== wrong app.js | painting straight onto the canvas and keeping nothing, so undo can only erase everything
const canvas = document.querySelector('#pad');
const ctx = canvas.getContext('2d');
ctx.lineWidth = 6;
ctx.lineCap = 'round';
let last = null;
const point = (e) => ({ x: e.clientX - canvas.getBoundingClientRect().left - 1, y: e.clientY - canvas.getBoundingClientRect().top - 1 });

canvas.addEventListener('pointerdown', (e) => { last = point(e); });
canvas.addEventListener('pointermove', (e) => {
  if (!last) return;
  const p = point(e);
  ctx.beginPath();
  ctx.moveTo(last.x, last.y);
  ctx.lineTo(p.x, p.y);
  ctx.stroke();
  last = p;
});
canvas.addEventListener('pointerup', () => { last = null; });
document.querySelector('#undo').addEventListener('click', () => ctx.clearRect(0, 0, 300, 200));
== wrong app.js | keeping one long path, so a new stroke is joined to the last one
const canvas = document.querySelector('#pad');
const ctx = canvas.getContext('2d');
ctx.lineWidth = 6;
ctx.lineCap = 'round';
const points = [];
const ends = [];
let down = false;
const point = (e) => ({ x: e.clientX - canvas.getBoundingClientRect().left - 1, y: e.clientY - canvas.getBoundingClientRect().top - 1 });

function draw() {
  ctx.clearRect(0, 0, 300, 200);
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
}
canvas.addEventListener('pointerdown', (e) => { down = true; ends.push(points.length); points.push(point(e)); draw(); });
canvas.addEventListener('pointermove', (e) => { if (down) { points.push(point(e)); draw(); } });
canvas.addEventListener('pointerup', () => { down = false; });
document.querySelector('#undo').addEventListener('click', () => { if (ends.length) points.length = ends.pop(); draw(); });
== tests
// Made-up pointers can't be captured, so let the call do nothing here.
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};
const at = (x, y) => {
  const box = $('#pad').getBoundingClientRect();
  return { clientX: box.left + 1 + x, clientY: box.top + 1 + y, pointerId: 1, buttons: 1, isPrimary: true, bubbles: true };
};
const line = (x1, y1, x2, y2) => {
  const c = $('#pad');
  fireEvent.pointerDown(c, at(x1, y1));
  fireEvent.pointerMove(c, at((x1 + x2) / 2, (y1 + y2) / 2));
  fireEvent.pointerMove(c, at(x2, y2));
  fireEvent.pointerUp(c, { ...at(x2, y2), buttons: 0 });
};
const inked = (x, y) => $('#pad').getContext('2d').getImageData(x, y, 1, 1).data[3] > 100;

test('dragging draws a line', () => {
  line(30, 40, 130, 40);
  expect(inked(80, 40)).toBe(true);
  expect(inked(105, 40)).toBe(true);
});
test('moving without pressing draws nothing', () => {
  line(30, 40, 60, 40);
  fireEvent.pointerMove($('#pad'), { ...at(200, 150), buttons: 0 });
  expect(inked(130, 95)).toBe(false);
});
test('strokes stay separate', () => {
  line(30, 40, 130, 40);
  line(30, 160, 130, 160);
  expect(inked(80, 160)).toBe(true);
  expect(inked(80, 100)).toBe(false);
});
test('undo removes one stroke at a time', async () => {
  line(30, 40, 130, 40);
  line(30, 160, 130, 160);
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(inked(80, 40)).toBe(true);
  expect(inked(80, 160)).toBe(false);
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(inked(80, 40)).toBe(false);
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(errors()).toEqual([]);
});
== hint
Store an array of strokes, and make each stroke an array of points. `pointerdown` starts one, `pointermove` adds to it, `pointerup` ends it.
== hint
Write one `draw()` that clears, then for every stroke does `beginPath`, `moveTo` its first point, `lineTo` the rest and `stroke`.
== hint
Undo is `strokes.pop()` followed by `draw()`.
== why
The strokes are the drawing, and the canvas is only a view of them. `setPointerCapture` keeps the events coming to the canvas when a finger slides off its edge, and `touch-action: none` stops the page scrolling instead of drawing.
@end

@sort Canvas, or elements in the page?
== buckets
Canvas
DOM or SVG
== items
1 A scatter plot of 50,000 points | That many elements would make the page crawl.
2 A seating plan of 30 seats that people pick from | Real buttons or SVG shapes give you clicks, focus and labels for free.
1 A game with hundreds of moving sprites | Everything is redrawn each frame anyway.
2 A company logo | SVG stays sharp at any size.
1 A photo filter that changes every pixel | Canvas lets you read and write pixels.
2 A bar chart with seven bars and labels | A few elements, styled with CSS, readable by everyone.
== why
Start with elements. Move to canvas when the number of things, or the need for raw pixels, forces you.
@end

@ask
? Why is my image missing when I call drawImage?
It hadn't loaded yet. Draw it from the image's `load` event, or after `await image.decode()`.
? Is canvas always faster than the DOM?
No. It's faster with very many shapes. For a few, the browser's own drawing is as good, and it redraws only what changed, while you clear and repaint everything.
? What about 3D?
`getContext('webgl2')` or WebGPU, which talk to the graphics card. Most people use a library such as three.js on top.
@end

@card What do a canvas's <code>width</code> attribute and CSS <code>width</code> each set? :: The attribute sets how many pixels the picture has. CSS sets how big it looks.
@card What must you do to find which shape was clicked on a canvas? :: Keep your own list of shapes and compare the click position with it, from the top one down.
@card How do you keep animation speed the same on every screen? :: Multiply the speed by the time since the last frame.
