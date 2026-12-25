---
title: Designing for thumbs
goal: Make a phone screen that can be tapped, typed into and used on the move.
min: 26
needs: ux/layout-grids, ux/forms, ux/finding-the-way
---
Before any rules, measure yourself. Some targets are big and some small, some near and some far. Which do you think will cost you the most time?

@demo html Time your own taps
Press the round dot, then the blue bar as fast as you can. Do at least eight, so each of the four kinds comes up twice. On a computer you're using a mouse, so try it with a finger on a phone too if you can.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <div class="stage">
    <button id="start" aria-label="Start"></button>
    <button id="target" aria-label="Target" hidden></button>
  </div>
  <table>
    <thead><tr><th>Distance</th><th>Width</th><th>Difficulty (bits)</th><th>Your average</th></tr></thead>
    <tbody id="rows"></tbody>
  </table>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 14px/1.4 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 10px; }
.stage { position: relative; width: 300px; height: 90px; background: #f1f4f8; border-radius: 8px; }
.stage button { position: absolute; border: 0; padding: 0; cursor: pointer; }
#start { left: 9px; top: 30px; width: 30px; height: 30px; border-radius: 50%; background: #1d2733; }
#target { top: 15px; height: 60px; background: #1f5fbf; }
table { border-collapse: collapse; margin-top: 10px; }
th, td { border-bottom: 1px solid #ccd4dd; padding: 3px 8px; text-align: right; }
== file app.js
const kinds = [[80, 48], [240, 16], [240, 48], [80, 16]];
const start = document.querySelector('#start');
const target = document.querySelector('#target');
const results = kinds.map(() => []);
let turn = 0;
let began = 0;

start.addEventListener('click', () => {
  const [distance, width] = kinds[turn % kinds.length];
  target.style.width = width + 'px';
  target.style.left = 24 + distance - width / 2 + 'px';
  target.hidden = false;
  began = performance.now();
});

target.addEventListener('click', () => {
  results[turn % kinds.length].push(performance.now() - began);
  target.hidden = true;
  turn = turn + 1;
  draw();
});

function draw() {
  document.querySelector('#rows').innerHTML = kinds.map(([distance, width], i) => {
    const times = results[i];
    if (!times.length) return '';
    const bits = Math.log2((2 * distance) / width).toFixed(1);
    const average = Math.round(times.reduce((sum, t) => sum + t, 0) / times.length);
    return `<tr><td>${distance}</td><td>${width}</td><td>${bits}</td><td>${average} ms</td></tr>`;
  }).join('');
}
== tests
test('each tap adds a timed row', async () => {
  for (let i = 0; i < 4; i++) {
    await user.click($('#start'));
    await user.click($('#target'));
  }
  expect($$('#rows tr')).toHaveLength(4);
  expect($$('#rows tr td:nth-child(3)').map((td) => td.textContent)).toEqual(['1.7', '4.9', '3.3', '3.3']);
});
== why
The near, wide target is usually your quickest and the far, narrow one your slowest. Two of the four have the same difficulty number: far and wide, near and narrow. Your times for those two tend to be close. With only a few tries, one slip can upset the order.
@end

## Fitts's law

In 1954 the psychologist Paul Fitts described what you just felt. Moving to a target takes longer the farther it is and the smaller it is.

@rule The law, in the form Nielsen Norman Group gives
```math
T = a + b \cdot \log_2\left(\frac{2D}{w}\right)
```

1. \( T \) is the time to reach and hit the target.
2. \( D \) is the distance to it, and \( w \) is its width along the direction you're moving. For a box, the smaller side is a safe stand-in.
3. \( \log_2\left(\frac{2D}{w}\right) \) is the **index of difficulty**, in bits. \( \log_2 8 \) is 3, because 1 doubled three times is 8.
4. \( a \) and \( b \) are measured for each way of pointing. A finger and a mouse have different ones.
@end

The logarithm means each **doubling** of the distance adds the same amount of time, and each halving of the width adds that amount too.

@walk text Two buttons, compared
Say measurement gave a = 100 ms and b = 150 ms. These are made-up numbers to work with.
== step
| row Button A: distance 192 | width 48
| row Button B: distance 384 | width 24
B is twice as far and half as wide.
== step
| A: 2D / w = 384 / 48 = 8
| A: difficulty = 3 bits
2 × 192 is 384. Divided by 48 that's 8, and 8 is three doublings of 1.
== step
| ask: B is twice as far and half as wide. What's its difficulty? :: 5 bits | 6 bits | 12 bits
| B: 2D / w = 768 / 24 = 32
| B: difficulty = 5 bits
32 is five doublings. Twice as far added one bit, and half as wide added another.
== step
| A: time = 100 + 150 × 3 = 550 ms
| B: time = 100 + 150 × 5 = 850 ms
B costs 300 ms more on every use. You can fix it by moving it closer, making it bigger, or both.
@end

@code js Which layout is quicker to use?
Finish `difficulty` for a box (use its smaller side as the width), then `averageTime`, which gives the average time per tap for a list of targets. Each target has `distance`, `width`, `height` and `uses`, the number of times a day it's tapped.
== starter
function difficulty(distance, width, height) {
  return 0;
}

function averageTime(a, b, targets) {
  return 0;
}
== solution
function difficulty(distance, width, height) {
  return Math.log2((2 * distance) / Math.min(width, height));
}

function averageTime(a, b, targets) {
  let total = 0;
  let taps = 0;
  for (const t of targets) {
    total += (a + b * difficulty(t.distance, t.width, t.height)) * t.uses;
    taps += t.uses;
  }
  return total / taps;
}
== tests
check("a square button", difficulty(192, 48, 48), 3);
check("a wide, flat button counts its height", difficulty(192, 300, 48), 3);
const pay = { distance: 192, width: 48, height: 48, uses: 9 };
const help = { distance: 384, width: 24, height: 24, uses: 1 };
check("the busy button is the near one", averageTime(100, 150, [pay, help]), 580);
check("the busy button is the far one", averageTime(100, 150, [{ ...pay, uses: 1 }, { ...help, uses: 9 }]), 820);
== wrong
function difficulty(distance, width, height) {
  return Math.log2((2 * distance) / width);
}
function averageTime(a, b, targets) {
  let total = 0;
  let taps = 0;
  for (const t of targets) {
    total += (a + b * difficulty(t.distance, t.width, t.height)) * t.uses;
    taps += t.uses;
  }
  return total / taps;
}
== wrong
function difficulty(distance, width, height) {
  return Math.log2((2 * distance) / Math.min(width, height));
}
function averageTime(a, b, targets) {
  let total = 0;
  for (const t of targets) total += a + b * difficulty(t.distance, t.width, t.height);
  return total / targets.length;
}
== hint
`Math.log2(x)` gives the number of doublings, and `Math.min(width, height)` the smaller side.
== hint
A button tapped 9 times counts 9 times. Add up `time * uses`, and add up `uses`, then divide one by the other.
== why
Take the two buttons above. If one gets nine taps for every one on the other, the average is 580 ms or 820 ms, depending on which button gets the nine. That's the design use of the law: give the good spots and sizes to the things used most.
@end

With a mouse, the edges of the screen are special: the pointer stops there, so you can't overshoot, and a menu bar at the very top is very quick to hit. A finger doesn't stop at the edge of a phone. Don't count on edges for touch.

## A fingertip is wide and hides its target

A mouse pointer marks one exact pixel. A fingertip covers a patch, hides what's under it and lands a little off. So touch targets have minimum sizes, and you'll meet three different ones.

@rule Target sizes, and who asks for them
| Source | Size | Unit | Kind of rule |
|---|---|---|---|
| WCAG 2.5.8 (level AA) | at least 24 × 24, **or** enough space around | CSS px | the accessibility minimum for the web |
| Apple | 44 × 44 by default, never under 28 × 28 on iOS | points (pt) | guidance for Apple's platforms |
| Android | at least 48 × 48, about 8 apart | dp | guidance for Android |

The units are defined by different systems. In a phone browser with the viewport tag, 1 CSS px comes out about the same as 1 pt on an iPhone or 1 dp on Android, so on the web you can compare the numbers. Aim for 44 to 48. Treat 24 as the floor.
@end

WCAG's "enough space" is exact. Draw a circle 24 px across on the centre of each target that's smaller than 24 × 24. It passes if that circle touches no other target and no other small target's circle. Two 16 px icons therefore need a gap of at least 8 px, which puts their centres 24 apart.

@quiz A web page has one 20 × 20 px "?" help button, with nothing else within 30 px of it. What can you say?
- It fails WCAG AA, because it's under 24 px | The size alone isn't enough to fail it. The spacing exception applies.
+ It passes WCAG AA by spacing, and it's still smaller than Apple and Android advise | Right. Passing the minimum and being comfortable are different questions.
- It passes everything, since nothing is near it | Space stops wrong taps on neighbours. It doesn't make a 20 px target easier to hit.
- It needs to be 48 px by law | 48 dp is Android's guidance for Android. It isn't the web's accessibility rule.
== why
Keep the three rules apart: WCAG's 24 is what an audit checks, and 44 or 48 is what you design to.
@end

A target and its picture don't have to be the same size. A 16 px icon can sit in the middle of a 48 px button: the extra is **padding**, which grows the area that responds without growing the drawing.

@web html Fix a row of tiny icons
These four icon buttons are 16 px targets, 2 px apart. In `style.css`, make each target at least 44 × 44 with at least 8 px between them. Keep the icons 16 px, and keep the row on a 320 px phone.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
.tools { display: flex; gap: 2px; }
button { border: 0; padding: 0; background: #eef2f7; border-radius: 8px; color: inherit; cursor: pointer; }
svg { display: block; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; }
== lock index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <div class="tools">
    <button aria-label="Reply"><svg viewBox="0 0 16 16"><path d="M6 3 2 7l4 4M2 7h7a5 5 0 0 1 5 5"/></svg></button>
    <button aria-label="Add star"><svg viewBox="0 0 16 16"><path d="M8 2l2 4 4 .5-3 3 1 4.5-4-2-4 2 1-4.5-3-3 4-.5z"/></svg></button>
    <button aria-label="Move"><svg viewBox="0 0 16 16"><path d="M2 4h4l2 2h6v7H2z"/></svg></button>
    <button aria-label="Delete"><svg viewBox="0 0 16 16"><path d="M3 4h10M6 4V2h4v2M4 4l1 10h6l1-10"/></svg></button>
  </div>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
.tools { display: flex; gap: 8px; }
button { border: 0; padding: 0; background: #eef2f7; border-radius: 8px; color: inherit; cursor: pointer; display: grid; place-items: center; min-width: 48px; min-height: 48px; }
svg { display: block; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; }
== wrong style.css | growing the drawing instead of the area around it
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
.tools { display: flex; gap: 8px; }
button { border: 0; padding: 0; background: #eef2f7; border-radius: 8px; color: inherit; cursor: pointer; }
svg { display: block; width: 48px; height: 48px; fill: none; stroke: currentColor; stroke-width: 2; }
== wrong style.css | adding space outside the buttons, which doesn't respond to taps
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
.tools { display: flex; gap: 2px; }
button { border: 0; padding: 0; margin: 14px; background: #eef2f7; border-radius: 8px; color: inherit; cursor: pointer; }
svg { display: block; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; }
== tests
test('every target is at least 44 by 44', () => {
  for (const b of $$('button')) {
    expect(rect(b).width).toBeGreaterThanOrEqual(44);
    expect(rect(b).height).toBeGreaterThanOrEqual(44);
  }
});
test('the icons are still 16 px', () => {
  for (const icon of $$('svg')) expect(rect(icon).width).toBeCloseTo(16, 0);
});
test('targets are at least 8 px apart and fit a 320 px screen', async () => {
  await viewport(320);
  const all = $$('button').map((b) => rect(b));
  for (let i = 1; i < all.length; i++) expect(all[i].left - all[i - 1].right).toBeGreaterThanOrEqual(8);
  expect(all[all.length - 1].right).toBeLessThanOrEqual(320);
});
== hint
`min-width` and `min-height` on the button set the target. The icon's own size stays as it is.
== hint
To centre the icon inside the bigger button, use `display: grid; place-items: center;`. Then change the row's `gap`.
== why
Padding and minimum sizes are part of the button, so they respond to a tap. Margin is empty space outside it.
@end

## No hover, and gestures nobody can see

A touch screen has nothing that rests over an element without pressing it. A tooltip or menu that only appears on hover may never appear, so put what's needed on the screen.

Gestures such as swipe and pinch have the signifier problem from the last lesson: nothing shows they're there. Some people also can't perform them. Offer a visible control that does the same. WCAG asks for this: 2.5.1 (level A) covers swipes, pinches and other gestures that follow a path or need two fingers, and 2.5.7 (level AA) covers dragging.

@web html Give the swipe a button
In this inbox you archive a message by swiping it left, and nothing tells you so. Add an Archive button to each message, with a name that says **which** message, and keep the swipe working.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Inbox</h1>
  <ul>
    <li><span>Dentist: your check-up</span></li>
    <li><span>Priya: photos from Sunday</span></li>
    <li><span>Library: book due</span></li>
  </ul>
  <script src="app.js"></script>
</body>
</html>
== file app.js
function archive(row) {
  row.remove();
}

for (const row of document.querySelectorAll('li')) {
  let startX = 0;
  row.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
  });
  row.addEventListener('pointerup', (event) => {
    if (startX - event.clientX > 60) archive(row);
  });
}
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
ul { list-style: none; padding: 0; max-width: 24rem; }
li { display: flex; gap: 8px; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ccd4dd; touch-action: pan-y; user-select: none; }
button { font: inherit; min-height: 44px; padding: 8px 12px; }
== solve index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Inbox</h1>
  <ul>
    <li><span>Dentist: your check-up</span> <button aria-label="Archive Dentist message">Archive</button></li>
    <li><span>Priya: photos from Sunday</span> <button aria-label="Archive Priya message">Archive</button></li>
    <li><span>Library: book due</span> <button aria-label="Archive Library message">Archive</button></li>
  </ul>
  <script src="app.js"></script>
</body>
</html>
== solve app.js
function archive(row) {
  row.remove();
}

for (const row of document.querySelectorAll('li')) {
  let startX = 0;
  row.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
  });
  row.addEventListener('pointerup', (event) => {
    if (startX - event.clientX > 60) archive(row);
  });
  row.querySelector('button').addEventListener('click', () => archive(row));
}
== wrong index.html | three buttons that all have the same name
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Inbox</h1>
  <ul>
    <li><span>Dentist: your check-up</span> <button>Archive</button></li>
    <li><span>Priya: photos from Sunday</span> <button>Archive</button></li>
    <li><span>Library: book due</span> <button>Archive</button></li>
  </ul>
  <script src="app.js"></script>
</body>
</html>
== wrong app.js | replacing the swipe with the button
function archive(row) {
  row.remove();
}

for (const row of document.querySelectorAll('li')) {
  row.querySelector('button').addEventListener('click', () => archive(row));
}
== tests
const senders = ['Dentist', 'Priya', 'Library'];
test('each message has its own Archive button, named for it', () => {
  for (const who of senders) {
    expect(screen.queryByRole('button', { name: new RegExp(`(archive.*${who}|${who}.*archive)`, 'i') }), `No Archive button that names ${who}`).toBeTruthy();
  }
});
test('the button archives that message only', async () => {
  await user.click(screen.getByRole('button', { name: /priya/i }));
  expect($$('li')).toHaveLength(2);
  expect($('ul').textContent).not.toMatch(/photos from Sunday/);
});
test('swiping left still works', () => {
  const row = $$('li')[2];
  fireEvent.pointerDown(row, { clientX: 220 });
  fireEvent.pointerUp(row, { clientX: 90 });
  expect($$('li')).toHaveLength(2);
  expect($('ul').textContent).not.toMatch(/book due/);
});
== hint
Put a `<button>` inside each `li`. `aria-label="Archive Priya message"` gives it a name that stands on its own.
== hint
Inside the loop, add `row.querySelector('button').addEventListener('click', () => archive(row));`.
== why
The swipe is now a shortcut for people who know it. Everyone else can see what's possible.
@end

## Where the thumb is, and where the phone is

In 2013 Steven Hoober reported watching 780 people touch their phones in public: 49% used one hand, 36% held the phone in one hand and tapped with the other, and 15% used two thumbs. People also changed grip, sometimes every few seconds. So treat "thumb zone" drawings as a rough hint. It's still sensible to put the main action of a screen low and wide, and to keep **destructive actions well away from it**.

A phone is also used in worse conditions than your desk:

- The on-screen keyboard covers a large part of the screen. Check that the field being typed in and its error are still visible, and pick the right keyboard with `type` and `inputmode`.
- Rounded corners and the home indicator eat into the edges. The part that's clear is the **safe area**. A web page that draws edge to edge (`viewport-fit=cover`) adds `env(safe-area-inset-bottom)` to the padding of a bottom bar.
- A call arrives, the train enters a tunnel. Keep what was typed, and say what was and wasn't sent.
- In sunlight, pale grey text disappears. Contrast matters more outdoors.

For getting around, a **tab bar** along the bottom suits a handful of places people switch between all day. Follow each platform's habits for going back and for sheets (panels that slide up from the bottom), because people bring those habits to your app. Android has a system back action. An iPhone app normally puts a back control at the top left of the screen.

@inspect A mail screen made at a desk
Click the parts that will cause trouble on a phone.
== html
<main>
  <div class="bar"><span class="i">↩</span><span class="i">☆</span><span class="i del">🗑</span><span class="i send">➤</span></div>
  <h3>Lease renewal</h3>
  <p>Can you confirm by Friday?</p>
  <p class="tip">Hover over an icon to see what it does.</p>
  <p class="gest">Pinch with three fingers to reply to all.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 14px; max-width: 20rem; }
.bar { display: flex; gap: 2px; justify-content: flex-end; }
.i { font-size: 13px; width: 16px; text-align: center; }
h3 { margin: 16px 0 6px; font-size: 19px; }
p { margin: 0 0 10px; }
.tip, .gest { color: #556070; font-size: 13px; }
== issues
.bar :: Four tiny targets packed together | Each is about 16 px with 2 px between. Give each at least 44 px and space, and move rare ones into a menu.
.del :: Delete sits next to Send | One small slip destroys the message you meant to send. Put them far apart and offer Undo.
.tip :: Help that needs a mouse | A finger can't hover. Label the actions, at least the less familiar ones.
.gest :: A hidden, hard gesture as the only way | Few will discover it and some can't do it. Add a visible "Reply all".
== why
It all works with a mouse on a large screen, which is why nobody noticed. Test on a real phone, held in one hand.
@end

@studio Repair a phone checkout
This checkout was thrown together. Make it work for one hand: a way back, visible labels, the right keyboard for email and phone, one main button **at the bottom** that says the amount, and nothing destructive beside it.
== start
main width=form padding=4 gap=2
  heading "Checkout" level=1
  text "2 items, €18.40"
  box gap=1
    button "Pay now"
    button "Empty basket" look=danger
  field "Email" type=text labelled=no
  field "Phone" type=text labelled=no
== solution
header
  link "Back to basket" to=/basket
main width=form padding=4 gap=4
  heading "Checkout" level=1
  text "2 items, €18.40"
  field "Email" type=email hint="Your receipt goes here"
  field "Phone" type=tel hint="The courier rings if they can't find you"
  button "Pay €18.40"
== tests
test('there is a way back', () => {
  expect($$('a').some((a) => /back|basket/i.test(a.textContent))).toBe(true);
});
test('both fields have visible labels and the right keyboard', () => {
  expect($$('input')).toHaveLength(2);
  for (const input of $$('input')) expect(input.labels.length, 'A field has no visible label').toBeGreaterThan(0);
  expect($$('input[type=email]')).toHaveLength(1);
  expect($$('input[type=tel]')).toHaveLength(1);
});
test('one main button, last, naming the amount', () => {
  expect($$('button.main')).toHaveLength(1);
  const controls = $$('main button, main input, main a');
  expect(controls[controls.length - 1]).toHaveClass('main');
  expect($('button.main')).toHaveTextContent(/18\.40/);
});
test('nothing destructive sits beside the pay button', () => {
  const pay = $('button.main');
  for (const d of $$('button.danger')) expect(d.parentElement === pay.parentElement, 'A danger button shares a group with Pay').toBe(false);
});
== hint
Add a **Link** above Main for going back. Then select each field and set its **Kind** and **Label**.
== hint
Drag the pay button to the end of Main. Delete "Empty basket": it can live on the basket screen.
== why
The order now follows the task: check the total, type two things, pay, with the button where a thumb can reach it once the keyboard is closed.
@end

@ask
? Should my website have a different design for touch and mouse?
Usually one design with targets large enough for a finger works for both. CSS can ask `@media (pointer: coarse)` for a touch-first device, but many laptops have both.
? Is a hamburger menu fine on a phone?
It saves space and hides the places, so people use them less than visible ones. For a few main destinations, a tab bar shows them.
? Should an Android app look the same as the iPhone one?
Keep your brand, words and structure the same. Follow each platform's own habits for back, sheets, switches and permissions.
@end

@card What makes a target slower to hit, according to Fitts's law? :: Being farther away or smaller. Difficulty is log2(2D / w).
@card The three target sizes? :: WCAG AA: 24 × 24 CSS px or enough spacing. Apple: 44 × 44 pt by default. Android: 48 × 48 dp.
@card How do you enlarge a target without enlarging the icon? :: Padding, or a minimum width and height, on the button.
@card What must every swipe or drag have? :: A visible control that does the same thing with a single tap or click.
