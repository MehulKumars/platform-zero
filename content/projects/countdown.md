---
kind: challenge
title: Countdown timer
pitch: Start, pause and reset a timer that still tells the truth after the laptop lid was shut.
line: dom
kit: html
level: 1
hours: 0.5
skills: timers, state, the clock
needs: dom/events, js/event-loop
stretch: Keep counting correctly across a page reload; Play a sound at zero, given that browsers block sound until the person has interacted with the page
---
Meera teaches a pottery class and times the glaze dips on an old tablet. "The last timer I used fell behind whenever the screen dimmed, and I ruined a whole shelf of bowls. It has to be right even if the tablet naps."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Glaze timer</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Glaze timer</h1>
    <label>Seconds <input id="seconds" type="number" min="1" value="90"></label>
    <div id="time" role="timer">1:30</div>
    <div class="controls">
      <button type="button" id="start" class="primary">Start</button>
      <button type="button" id="pause">Pause</button>
      <button type="button" id="reset">Reset</button>
    </div>
    <p id="status" role="status"></p>
  </main>
  <script src="timer.js"></script>
</body>
</html>
== file timer.js
const input = document.querySelector('#seconds');
const time = document.querySelector('#time');
const status = document.querySelector('#status');
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 22rem; margin: 0 auto; padding: 2rem 1rem; text-align: center; }
h1 { font-size: 1.4rem; }
input { width: 6rem; padding: 0.4rem; border: 1px solid #9aa5b1; border-radius: 0.4rem; font: inherit; }
#time { font-size: 5rem; font-weight: 600; font-variant-numeric: tabular-nums; margin: 1rem 0; }
.controls { display: flex; justify-content: center; gap: 0.5rem; }
button { min-width: 5.5rem; padding: 0.7rem 1rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
button.primary { background: #1f5f99; border-color: #1f5f99; color: #fff; }
button:focus-visible, input:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
#status { min-height: 1.5em; font-weight: 600; }
@end

@milestone Make the timer keep time
- **Start** counts down from the number in the **Seconds** box, or carries on from where it was paused.
- **Pause** holds the time. **Reset** stops and shows the number in the box again.
- The display shows minutes and seconds, such as `1:30` or `0:07`. A part second counts as a whole one, so `0:00` appears only when time is up.
- At zero it stops, and the status line says **Time's up**. Reset clears it.
- Pressing Start twice changes nothing.
- A sleeping tablet runs no timers. Work out the time left from the clock (`Date.now()` or `performance.now()`), not by counting ticks.
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const shows = (text) => waitFor(() => expect(screen.getByRole('timer').textContent.trim()).toBe(text));
const set = async (n) => {
  const box = screen.getByRole('spinbutton', { name: 'Seconds' });
  await user.clear(box);
  await user.type(box, String(n));
};
/* The check holds the clock still and moves it by hand, so a slow computer changes nothing. */
const RealDate = Date;
let clock = RealDate.now();
let precise = Math.round(performance.now());
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(clock); }
  static now() { return clock; }
};
performance.now = () => precise;
const sleep = (seconds) => {
  clock += seconds * 1000;
  precise += seconds * 1000;
};
test('Reset shows the number in the box as minutes and seconds', async () => {
  await set(75);
  await press('Reset');
  await shows('1:15');
  await set(7);
  await press('Reset');
  await shows('0:07');
});
test('Start counts down', async () => {
  await set(10);
  await press('Start');
  sleep(1);
  await shows('0:09');
});
test('time still passes while the tablet is asleep', async () => {
  await set(100);
  await press('Start');
  sleep(60);
  await shows('0:40');
});
test('Pause holds the time, Start carries on from there', async () => {
  await set(100);
  await press('Start');
  sleep(20);
  await shows('1:20');
  await press('Pause');
  sleep(30);
  await wait(400);
  await shows('1:20');
  await press('Start');
  sleep(10);
  await shows('1:10');
});
test('pressing Start twice does not leave a second timer running', async () => {
  await set(100);
  await press('Start');
  await press('Start');
  await press('Pause');
  sleep(30);
  await wait(400);
  await shows('1:40');
});
test('it stops at zero and says so', async () => {
  await set(5);
  await press('Start');
  sleep(4.5);
  await shows('0:01');
  expect(screen.getByRole('status'), 'A part second is left, so time is not up').not.toHaveTextContent(/Time.s up/);
  sleep(60);
  await shows('0:00');
  expect(screen.getByRole('status')).toHaveTextContent(/Time.s up/);
});
test('Reset stops a running timer and clears the message', async () => {
  await set(5);
  await press('Start');
  sleep(60);
  await shows('0:00');
  await press('Reset');
  await shows('0:05');
  expect(screen.getByRole('status')).not.toHaveTextContent(/Time.s up/);
  await press('Start');
  await press('Reset');
  sleep(3);
  await wait(400);
  await shows('0:05');
});
== hint
When Start is pressed, store the moment it should end: `endsAt = Date.now() + left`. Each tick shows `endsAt - Date.now()`.
== hint
Keep `left` in milliseconds. Pausing saves `left = endsAt - Date.now()` and clears the interval. Tick about five times a second and show `Math.ceil(left / 1000)`.
== hint
An interval id that isn't `null` means it's running, so Start can return early. `String(s % 60).padStart(2, '0')` gives the two digits after the colon.
== solve timer.js
const input = document.querySelector('#seconds');
const time = document.querySelector('#time');
const status = document.querySelector('#status');

let left = null; // milliseconds still to go, or null when nothing has started
let endsAt = 0;
let ticking = null;

function show(ms) {
  const s = Math.ceil(ms / 1000);
  time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function stop() {
  clearInterval(ticking);
  ticking = null;
}

function tick() {
  left = Math.max(0, endsAt - Date.now());
  show(left);
  if (left === 0) {
    stop();
    status.textContent = "Time's up";
  }
}

document.querySelector('#start').addEventListener('click', () => {
  if (ticking !== null || left === 0) return;
  endsAt = Date.now() + (left ?? input.valueAsNumber * 1000);
  ticking = setInterval(tick, 200);
  tick();
});

document.querySelector('#pause').addEventListener('click', () => {
  if (ticking === null) return;
  tick();
  stop();
});

document.querySelector('#reset').addEventListener('click', () => {
  stop();
  left = null;
  status.textContent = '';
  show((input.valueAsNumber || 0) * 1000);
});
== wrong timer.js | taking one second off per tick, so every tick the tablet skips is lost
const input = document.querySelector('#seconds');
const time = document.querySelector('#time');
const status = document.querySelector('#status');
let left = null;
let ticking = null;
const show = (s) => { time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const stop = () => { clearInterval(ticking); ticking = null; };
document.querySelector('#start').addEventListener('click', () => {
  if (ticking !== null || left === 0) return;
  left ??= input.valueAsNumber;
  show(left);
  ticking = setInterval(() => {
    left -= 1;
    show(left);
    if (left <= 0) { stop(); status.textContent = "Time's up"; }
  }, 1000);
});
document.querySelector('#pause').addEventListener('click', stop);
document.querySelector('#reset').addEventListener('click', () => {
  stop();
  left = null;
  status.textContent = '';
  show(input.valueAsNumber || 0);
});
== wrong timer.js | starting a new interval on every press, so Pause can only stop the last one
const input = document.querySelector('#seconds');
const time = document.querySelector('#time');
const status = document.querySelector('#status');
let left = null;
let endsAt = 0;
let ticking = null;
function show(ms) {
  const s = Math.ceil(ms / 1000);
  time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function tick() {
  left = Math.max(0, endsAt - Date.now());
  show(left);
  if (left === 0) { clearInterval(ticking); status.textContent = "Time's up"; }
}
document.querySelector('#start').addEventListener('click', () => {
  if (left === 0) return;
  endsAt = Date.now() + (left ?? input.valueAsNumber * 1000);
  ticking = setInterval(tick, 200);
  tick();
});
document.querySelector('#pause').addEventListener('click', () => { tick(); clearInterval(ticking); });
document.querySelector('#reset').addEventListener('click', () => {
  clearInterval(ticking);
  left = null;
  status.textContent = '';
  show((input.valueAsNumber || 0) * 1000);
});
== why
`setInterval` promises "not sooner than", never "exactly". Browsers slow it down in hidden tabs and stop it while a device sleeps. An interviewer wants to hear that the interval only decides when to redraw, and the clock decides what's true. They'll also press Start twice to see if you've thought about it. The `role="timer"` display isn't read out every second, which is why the end is announced through the status line.
@end
