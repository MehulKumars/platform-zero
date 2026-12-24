---
kind: challenge
title: Picture carousel
pitch: Previous, next and dots, with nothing that moves unless you asked it to.
line: dom
kit: html
level: 2
hours: 1
skills: DOM state, accessibility, keyboard
needs: dom/events
stretch: Add swiping with pointer events without breaking vertical scrolling; Slide between pictures, and switch the movement off for people who ask for reduced motion
---
Femi lets out a cabin by a lake and has four pictures to show off. "I want to flick through them at my own pace. No slideshow that runs off while I'm still looking, I hate those."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The lake cabin</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>The lake cabin</h1>
    <section class="carousel" aria-roledescription="carousel" aria-label="Cabin pictures">
      <ul class="slides">
        <li><img src="lake.svg" alt="The lake at midday"></li>
        <li><img src="porch.svg" alt="The porch with two chairs"></li>
        <li><img src="stove.svg" alt="The wood stove, lit"></li>
        <li><img src="night.svg" alt="Stars over the roof"></li>
      </ul>
      <!-- your controls go here -->
    </section>
  </main>
  <script src="carousel.js"></script>
</body>
</html>
== file carousel.js
const carousel = document.querySelector('.carousel');
const slides = [...document.querySelectorAll('.slides li')];
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 34rem; margin: 0 auto; padding: 1.5rem 1rem; }
h1 { font-size: 1.5rem; }
.slides { list-style: none; margin: 0; padding: 0; }
.slides img { display: block; width: 100%; aspect-ratio: 8 / 5; border-radius: 0.75rem; }
.controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 0.75rem; }
.dots { display: flex; }
.dots button { width: 2rem; height: 2rem; padding: 0; border: 0; background: none; cursor: pointer; }
.dots button::before { content: ""; display: block; width: 0.7rem; height: 0.7rem; margin: auto; border-radius: 50%; border: 2px solid #52606d; }
.dots button[aria-current="true"]::before { background: #1f5f99; border-color: #1f5f99; transform: scale(1.25); }
.step { padding: 0.55rem 0.9rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
.count { color: #52606d; text-align: center; }
== file lake.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#bfdcee"/><path d="M0 120L90 60l60 45 60-55 110 80v70H0z" fill="#5f8a6d"/><rect y="125" width="320" height="75" fill="#4b86a8"/></svg>
== file porch.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#ead9bd"/><rect y="140" width="320" height="60" fill="#8a6441"/><path d="M80 90h40v35h30v10h-60v25h-10zM240 90h-40v35h-30v10h60v25h10z" fill="#3f4f5c"/></svg>
== file stove.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#d8cfc4"/><rect x="110" y="70" width="100" height="100" rx="8" fill="#343a40"/><rect x="150" y="0" width="20" height="70" fill="#343a40"/><path d="M160 100c30 30 15 55 0 55s-30-25 0-55z" fill="#e8913a"/></svg>
== file night.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#1d2a4a"/><path d="M70 130l90-60 90 60z" fill="#0f1626"/><rect x="90" y="130" width="140" height="70" fill="#141d33"/><rect x="145" y="145" width="30" height="30" fill="#f2c85b"/><g fill="#fff"><circle cx="40" cy="30" r="2"/><circle cx="110" cy="50" r="2"/><circle cx="230" cy="25" r="2"/><circle cx="280" cy="65" r="2"/></g></svg>
@end

@milestone Add the controls
- Show one picture at a time. The others are hidden from screen readers too (`hidden`, `display: none` or similar), not only moved off screen.
- Buttons **Previous picture** and **Next picture** wrap round at the ends.
- One dot button per picture, named **Go to picture 1** to **Go to picture 4**. The current dot has `aria-current="true"`.
- An element with `role="status"` reads **Picture 1 of 4** and so on.
- With focus on any control, the left and right arrow keys change picture too.
- Nothing ever changes on its own.
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const on = (n, alt) => {
  const pictures = screen.getAllByRole('img');
  expect(pictures, 'Exactly one picture should be showing').toHaveLength(1);
  expect(pictures[0]).toHaveAttribute('alt', alt);
  expect(screen.getByRole('status')).toHaveTextContent(`Picture ${n} of 4`);
  for (let i = 1; i <= 4; i++) {
    const dot = screen.getByRole('button', { name: `Go to picture ${i}` });
    expect(dot.getAttribute('aria-current') === 'true', `aria-current on dot ${i}`).toBe(i === n);
  }
};
test('it starts on the first picture only', () => {
  on(1, 'The lake at midday');
});
test('Next and Previous step through the pictures', async () => {
  await press('Next picture');
  on(2, 'The porch with two chairs');
  await press('Next picture');
  on(3, 'The wood stove, lit');
  await press('Previous picture');
  on(2, 'The porch with two chairs');
});
test('both ends wrap round', async () => {
  await press('Previous picture');
  on(4, 'Stars over the roof');
  await press('Next picture');
  on(1, 'The lake at midday');
});
test('a dot jumps straight to its picture', async () => {
  await press('Go to picture 3');
  on(3, 'The wood stove, lit');
  await press('Next picture');
  on(4, 'Stars over the roof');
});
test('the arrow keys work from any control', async () => {
  screen.getByRole('button', { name: 'Next picture' }).focus();
  await user.keyboard('{ArrowRight}');
  on(2, 'The porch with two chairs');
  screen.getByRole('button', { name: 'Go to picture 2' }).focus();
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  on(4, 'Stars over the roof');
});
test('focus stays on the button you pressed', async () => {
  const next = screen.getByRole('button', { name: 'Next picture' });
  await user.click(next);
  await user.click(next);
  expect(next).toHaveFocus();
  const dot = screen.getByRole('button', { name: 'Go to picture 1' });
  await user.click(dot);
  expect(dot, 'The dot you pressed should still be there, with focus').toHaveFocus();
});
test('nothing moves unless you ask', async () => {
  await wait(5500);
  on(1, 'The lake at midday');
});
== hint
Keep one number, `current`, and one function, `go(n)`, that updates the slides, the dots and the status line from it.
== hint
`(n + slides.length) % slides.length` wraps in both directions. Make the dot buttons once, at the start, and only change their attributes afterwards. Rebuilding them throws away focus.
== hint
Put one `keydown` listener on the carousel itself. Key events from any button inside it arrive there.
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The lake cabin</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>The lake cabin</h1>
    <section class="carousel" aria-roledescription="carousel" aria-label="Cabin pictures">
      <ul class="slides">
        <li><img src="lake.svg" alt="The lake at midday"></li>
        <li><img src="porch.svg" alt="The porch with two chairs"></li>
        <li><img src="stove.svg" alt="The wood stove, lit"></li>
        <li><img src="night.svg" alt="Stars over the roof"></li>
      </ul>
      <div class="controls">
        <button type="button" class="step" id="prev">Previous picture</button>
        <div class="dots"></div>
        <button type="button" class="step" id="next">Next picture</button>
      </div>
      <p class="count" role="status"></p>
    </section>
  </main>
  <script src="carousel.js"></script>
</body>
</html>
== solve carousel.js
const carousel = document.querySelector('.carousel');
const slides = [...document.querySelectorAll('.slides li')];
const count = carousel.querySelector('[role="status"]');
let current = 0;

const dots = slides.map((slide, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Go to picture ${i + 1}`);
  dot.addEventListener('click', () => go(i));
  carousel.querySelector('.dots').append(dot);
  return dot;
});

function go(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== current; });
  dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current));
  count.textContent = `Picture ${current + 1} of ${slides.length}`;
}

carousel.querySelector('#prev').addEventListener('click', () => go(current - 1));
carousel.querySelector('#next').addEventListener('click', () => go(current + 1));
carousel.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') go(current - 1);
  if (event.key === 'ArrowRight') go(current + 1);
});

go(0);
== wrong carousel.js | adding a timer because carousels "usually" play, against what was asked
const carousel = document.querySelector('.carousel');
const slides = [...document.querySelectorAll('.slides li')];
let current = 0;
const controls = document.createElement('div');
controls.className = 'controls';
controls.innerHTML = '<button type="button" class="step">Previous picture</button><div class="dots"></div><button type="button" class="step">Next picture</button>';
const count = document.createElement('p');
count.setAttribute('role', 'status');
carousel.querySelector('.controls')?.remove();
carousel.querySelector('[role="status"]')?.remove();
carousel.append(controls, count);
const [prev, next] = controls.querySelectorAll('.step');
const dots = slides.map((slide, i) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Go to picture ${i + 1}`);
  dot.addEventListener('click', () => go(i));
  controls.querySelector('.dots').append(dot);
  return dot;
});
function go(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => { s.hidden = i !== current; });
  dots.forEach((d, i) => d.setAttribute('aria-current', i === current));
  count.textContent = `Picture ${current + 1} of ${slides.length}`;
}
prev.addEventListener('click', () => go(current - 1));
next.addEventListener('click', () => go(current + 1));
carousel.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(current - 1);
  if (e.key === 'ArrowRight') go(current + 1);
});
go(0);
setInterval(() => go(current + 1), 4000);
== wrong carousel.js | rebuilding the dots on every change, which throws away the dot that had focus
const carousel = document.querySelector('.carousel');
const slides = [...document.querySelectorAll('.slides li')];
const count = carousel.querySelector('[role="status"]');
const box = carousel.querySelector('.dots');
let current = 0;
function go(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== current; });
  box.replaceChildren(...slides.map((s, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to picture ${i + 1}`);
    dot.setAttribute('aria-current', i === current);
    dot.addEventListener('click', () => go(i));
    return dot;
  }));
  count.textContent = `Picture ${current + 1} of ${slides.length}`;
}
carousel.querySelector('#prev').addEventListener('click', () => go(current - 1));
carousel.querySelector('#next').addEventListener('click', () => go(current + 1));
carousel.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') go(current - 1);
  if (event.key === 'ArrowRight') go(current + 1);
});
go(0);
== why
The interviewer is looking for one source of truth: a single index, and one function that draws everything from it. Dots, counter and picture then can't disagree. They also notice what you leave out. Moving content that people didn't start is hard to read, and anything that moves by itself for more than a few seconds needs a way to pause it. Pictures that are only pushed off screen are still read out, so hide them properly.
@end
