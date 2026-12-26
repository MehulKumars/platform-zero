---
title: Design for everyone
goal: Check a screen by keyboard, by ear and at zoom, fix what fails, and refuse designs that trick people.
min: 20
v: 2
needs: ux/forms, ux/words
---
Ravi has a broken wrist and can't hold a mouse. Meera's eyes are weak. Tomás is blind and listens to web pages. You're designing the page all three will use tonight.

@pic The same need, three ways it happens
<svg viewBox="0 0 460 230">
  <text x="190" y="22">for good</text>
  <text x="295" y="22">for a while</text>
  <text x="400" y="22">right now</text>
  <text class="start" x="10" y="66">Seeing</text>
  <rect class="box" x="140" y="40" width="100" height="42" rx="8"/>
  <text x="190" y="67">blind</text>
  <rect class="box" x="245" y="40" width="100" height="42" rx="8"/>
  <text x="295" y="67">eye drops</text>
  <rect class="box" x="350" y="40" width="100" height="42" rx="8"/>
  <text x="400" y="67">sun glare</text>
  <text class="start" x="10" y="126">Hearing</text>
  <rect class="box" x="140" y="100" width="100" height="42" rx="8"/>
  <text x="190" y="127">deaf</text>
  <rect class="box" x="245" y="100" width="100" height="42" rx="8"/>
  <text x="295" y="127">earache</text>
  <rect class="box" x="350" y="100" width="100" height="42" rx="8"/>
  <text x="400" y="127">loud train</text>
  <text class="start" x="10" y="186">Hands</text>
  <rect class="box" x="140" y="160" width="100" height="42" rx="8"/>
  <text x="190" y="187">one arm</text>
  <rect class="box" x="245" y="160" width="100" height="42" rx="8"/>
  <text x="295" y="187">cast</text>
  <rect class="box" x="350" y="160" width="100" height="42" rx="8"/>
  <text x="400" y="187">a baby</text>
</svg>
== alt
A grid: seeing, hearing and using hands, each with a lasting case, a passing case and a momentary one.
@end

The World Health Organization estimates that 1.3 billion people, 16% of the world, live with a significant disability. The same choices decide what happens to everyone in the other two columns. Designing for all of them is called **accessibility**.

@word accessibility :: Making a page work for everybody, including people who use only a keyboard, listen to it, or see poorly.

### The standard people test against

**WCAG**, the Web Content Accessibility Guidelines, lists things you can test, each with a number. Its four headings are questions.

@rule How WCAG 2.2 is organised
| Principle | The question | Example |
|---|---|---|
| Perceivable | Can people get the information? | text contrast of 4.5 to 1 (1.4.3) |
| Operable | Can people work it? | everything by keyboard (2.1.1) |
| Understandable | Can people follow it? | errors said in text (3.3.1) |
| `Robust` | Can other software read it? | each control has a name and role (4.1.2) |

**Level A** is the minimum, **AA** is what contracts and laws usually ask for, **AAA** is stricter still.
@end

@quiz A contract says "WCAG 2.2 AA". What does that include?
+ Every A requirement and every AA requirement | Right. Each level builds on the one below.
- Only the requirements marked AA | Then the most basic ones, at A, would be skipped.
- All three levels | AAA is asked for rarely, and W3C advises against requiring it for whole sites.

@end

## Keyboard, name and role

Some people never use a mouse. **Tab** moves to the next control, **Shift and Tab** goes back, **Enter** or **Space** presses. The one the keyboard is on has the **focus**, and it must be visible.

A **screen reader** reads the page aloud. For each control it needs three things.

@pic What gets read out
<svg viewBox="0 0 460 170">
  <rect class="main" x="170" y="10" width="120" height="44" rx="8"/>
  <text x="230" y="38">Menu ▾</text>
  <rect class="box" x="10" y="90" width="140" height="66" rx="8"/>
  <text x="80" y="118">name</text>
  <text class="soft" x="80" y="142">"Menu"</text>
  <rect class="box" x="160" y="90" width="140" height="66" rx="8"/>
  <text x="230" y="118">role</text>
  <text class="soft" x="230" y="142">"button"</text>
  <rect class="box" x="310" y="90" width="140" height="66" rx="8"/>
  <text x="380" y="118">state</text>
  <text class="soft" x="380" y="142">"closed"</text>
  <path d="M230 54v36M230 72H80v18M230 72h150v18"/>
</svg>
== alt
A Menu button, and the three facts read out about it: its name is Menu, its role is button, its state is closed.
@end

@word screen reader, screen readers :: Software that reads a page aloud, or sends it to a braille display.

The browser gets the role and the keyboard behaviour free from a real `<button>` or `<a>`. **ARIA** is a set of extra labels, such as `aria-expanded`, that only changes what's read out. It adds no behaviour, so `<div role="button">` sounds like a button and Tab still skips it.

@web html Fix a menu only a mouse can open
The pharmacy's menu "button" is a `<div>` with a symbol in it. In `index.html`, turn that one line into a real `<button>`. Give it the words **Menu**, keep `id="toggle"`, and add `aria-expanded="false"`. The list of links starts out `hidden`, and the script already opens, closes and reports the state once the button exists.
== file index.html
<link rel="stylesheet" href="style.css">
<header>
  <h2>Tidewater Pharmacy</h2>
  <div id="toggle">&#8801;</div>
</header>
<nav id="menu" hidden>
  <a href="/prescriptions">Prescriptions</a>
  <a href="/hours">Opening hours</a>
</nav>
<main><h1>Order a repeat prescription</h1></main>
<script src="app.js"></script>
== lock app.js
const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');

function setOpen(open) {
  menu.hidden = !open;
  if (toggle.hasAttribute('aria-expanded')) toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setOpen(menu.hidden));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setOpen(false);
    toggle.focus();
  }
});
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
header { display: flex; justify-content: space-between; align-items: center; }
h2 { margin: 0; font-size: 16px; }
#toggle { font: inherit; min-width: 44px; min-height: 44px; display: grid; place-items: center; border: 1px solid #7b8794; border-radius: 8px; background: white; cursor: pointer; }
nav:not([hidden]) { display: grid; gap: 12px; padding: 12px 0; }
a { color: #1f5fbf; }
== solve index.html
<link rel="stylesheet" href="style.css">
<header>
  <h2>Tidewater Pharmacy</h2>
  <button id="toggle" aria-expanded="false">Menu</button>
</header>
<nav id="menu" hidden>
  <a href="/prescriptions">Prescriptions</a>
  <a href="/hours">Opening hours</a>
</nav>
<main><h1>Order a repeat prescription</h1></main>
<script src="app.js"></script>
== wrong index.html | a button, but nothing says whether the menu is open
<link rel="stylesheet" href="style.css">
<header>
  <h2>Tidewater Pharmacy</h2>
  <button id="toggle">Menu</button>
</header>
<nav id="menu" hidden>
  <a href="/prescriptions">Prescriptions</a>
  <a href="/hours">Opening hours</a>
</nav>
<main><h1>Order a repeat prescription</h1></main>
<script src="app.js"></script>
== wrong index.html | telling screen readers it is a button without making it one
<link rel="stylesheet" href="style.css">
<header>
  <h2>Tidewater Pharmacy</h2>
  <div id="toggle" role="button" aria-expanded="false">Menu</div>
</header>
<nav id="menu" hidden>
  <a href="/prescriptions">Prescriptions</a>
  <a href="/hours">Opening hours</a>
</nav>
<main><h1>Order a repeat prescription</h1></main>
<script src="app.js"></script>
== tests
const button = () => screen.getByRole('button', { name: /menu/i });
test('there is a button called Menu that starts closed', () => {
  expect(button()).toHaveAttribute('aria-expanded', 'false');
  expect($('#menu')).not.toBeVisible();
});
test('the keyboard can open it, and the button says it is open', async () => {
  await user.tab();
  expect(button()).toHaveFocus();
  await user.keyboard('{Enter}');
  expect($('#menu')).toBeVisible();
  expect(button()).toHaveAttribute('aria-expanded', 'true');
});
test('Escape closes it and puts focus back on the button', async () => {
  await user.click(button());
  await user.tab();
  await user.keyboard('{Escape}');
  expect($('#menu')).not.toBeVisible();
  expect(button()).toHaveFocus();
  expect(button()).toHaveAttribute('aria-expanded', 'false');
});
== hint
A real button can be reached with Tab and pressed with Enter and Space, with no extra work.
== hint
`<button id="toggle" aria-expanded="false">Menu</button>`
== why
Using the right element gave you the keyboard for free. Then try it for real: VoiceOver comes with Apple devices, and NVDA is a free screen reader for Windows.
@end

## Check one card three ways

One card can fail a keyboard user, a listener and someone who zooms, all at once. Check it three times, once for each.

@walk text A recipe card, checked by keyboard, screen reader and zoom
The card has a photo, a title, a heart icon to save it, and "Read more".
== step
| row Tab order: Read more
**Keyboard.** Press Tab and watch. Focus reaches "Read more" and nothing else, so the heart can't be used at all. It's a clickable `div`. That fails 2.1.1.
== step
| row Tab order: Save Lentil soup | Read more
The heart becomes a `<button>`. Tab reaches it now. Check that you can **see** where focus is at each stop.
== step
| row Heard: "image, IMG_4471.jpg" | "button" | "link, Read more"
| ask: What's wrong with what's heard for the button? :: It has a role and no name | It has a name and no role | Nothing, "button" is enough
**Screen reader.** The button holds only an icon, so there's nothing to call it. The photo is read as its file name, and "Read more" doesn't say more about what.
== step
| row Heard: "image, a bowl of red lentil soup" | "button, Save Lentil soup, not pressed" | "link, Read the Lentil soup recipe"
Give the photo **alt text** (words that stand in for it), give the button a name and `aria-pressed="false"` for its state, and make the link text stand alone. A purely decorative image gets `alt=""`, and the screen reader skips it.
== step
| row Zoom: 200% text | 320 px wide
**Zoom.** At 200% the title runs out of a card with a fixed height and is cut off. Remove the fixed height. At 320 px wide the card must fit with no sideways scrolling.
@end

Video needs words too: **captions**, timed text on screen, and a **transcript**, the whole thing as text. A time limit needs a way to turn it off or extend it (2.2.1), with few exceptions. Signing in mustn't depend on memory, so allow paste.

A tool can scan a page for some of these faults. It can't judge meaning.

@sort Can a scanner settle this, or does it take a person?
== buckets
A tool can detect it
A person has to judge it
== items
1 An input has no label | The code shows there's none.
2 The label says "Field 2" | It exists. Whether it means anything takes reading.
1 Text is #999999 on white | The ratio is arithmetic.
2 The photo's alt text is "photo" | There is some alt text, so many tools pass it.
2 Tab jumps from the header to the footer and back | Each element is valid. The order is what's wrong.
2 A dialog opens and focus stays behind it | You find this by pressing Tab.
1 The page has no language set on `html` | One missing setting.
== why
Run a tool first to clear the mechanical faults. Then use the page with the keyboard only, with a screen reader (VoiceOver comes with Apple devices, NVDA is free for Windows), and at 200% zoom.
@end

## Zoom and other directions

People with low vision zoom in, which makes the page act like a narrow screen. Arabic and Hebrew read **right to left**, so the layout mirrors.

@see html One card, read both ways
<section><h2>Sam</h2><h1>Bring your inhaler.</h1></section>
<section class="rtl"><h2>سام</h2><h1>أحضر جهاز الاستنشاق.</h1></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { position: relative; border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px; padding-inline-start: 64px; margin-bottom: 10px; max-width: 18rem; }
section::before { content: ""; position: absolute; inset-inline-start: 10px; top: 12px; width: 40px; height: 40px; border-radius: 50%; background: #9db1c7; }
h1, h2 { margin: 0; font-size: 15px; }
h1 { font-weight: 400; }
.rtl { direction: rtl; }
@end

The trick is to stop saying "left". **Logical properties** say "the side where reading starts", and the browser works out which side that is.

@web html Make a note card travel
This card assumes a wide screen and left to right text. In `style.css`, make it fit a 320px phone and mirror for right to left pages. Change the four lines:

- `width` to `max-width`
- `padding` to `padding-block: 12px;` and `padding-inline: 68px 12px;` (68px where a line starts)
- `text-align: left` to `text-align: start`
- the picture's `left` to `inset-inline-start`
== file style.css
.note {
  width: 420px;
  padding: 12px 12px 12px 68px;
  text-align: left;
}
.avatar { left: 12px; }
== lock base.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
* { box-sizing: border-box; }
.note { position: relative; border: 1px solid #ccd4dd; border-radius: 10px; }
.avatar { position: absolute; top: 12px; width: 44px; height: 44px; border-radius: 50%; background: #9db1c7; }
p { margin: 0; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="base.css"><link rel="stylesheet" href="style.css">
</head>
<body>
  <article class="note">
    <span class="avatar"></span>
    <p><b>Nurse Haddad</b></p>
    <p>Bring your inhaler and last week's readings to the appointment.</p>
  </article>
</body>
</html>
== solve style.css
.note {
  max-width: 420px;
  padding-block: 12px;
  padding-inline: 68px 12px;
  text-align: start;
}
.avatar { inset-inline-start: 12px; }
== wrong style.css | narrowing the card and leaving every side as left
.note {
  max-width: 420px;
  padding: 12px 12px 12px 68px;
  text-align: left;
}
.avatar { left: 12px; }
== tests
const beside = () => {
  const a = rect('.avatar');
  for (const p of $$('p')) {
    const b = p.getBoundingClientRect();
    expect(b.right <= a.left || b.left >= a.right, 'The text runs under the picture').toBe(true);
  }
};
test('nothing scrolls sideways at 320px', async () => {
  await viewport(320);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  beside();
});
test('left to right, the picture sits on the left', () => {
  expect(rect('.avatar').left).toBeLessThan(rect('p').left);
});
test('right to left, the picture and the text mirror', () => {
  document.documentElement.setAttribute('dir', 'rtl');
  expect(rect('.avatar').left).toBeGreaterThan(rect('p').left);
  expect(css('.note', 'textAlign')).not.toBe('left');
  beside();
});
== hint
Every "left" in the file becomes "where the line starts".
== hint
`padding-inline: 68px 12px` means 68px where the line starts and 12px where it ends.
== why
Written this way, one style file serves both directions. Some things don't mirror, such as phone numbers and the play button on a video, so look at the result with someone who reads the language.
@end

## Refuse the tricks

A **dark pattern**, or deceptive pattern, pushes people into something they didn't mean to do. Many are against the law.

The EU's Digital Services Act bars online platforms from interfaces that deceive or manipulate. The GDPR, its privacy law, says withdrawing consent must be as easy as giving it. France's regulator requires that refusing a **cookie**, a small note a site keeps in your browser, is as easy as accepting it.

@inspect Tricks on one checkout
Click each thing designed to work against the customer.
== html
<main>
  <h3>Swim pass, €1 today</h3>
  <p class="count">Only 2 left! Offer ends in 04:59</p>
  <p class="price">€1 first week</p>
  <label class="extra"><input type="checkbox" checked> Add injury cover, €6 a month</label>
  <button class="buy">Start my pass</button>
  <p><a class="no">No, I don't care about getting fit</a></p>
  <p class="small">Then €39 a month. Cancel by phone, Tuesdays 10:00 to 11:00.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 22rem; display: grid; gap: 8px; }
h3, p { margin: 0; }
.count { color: #ac312c; font-weight: 700; }
.price { font-size: 30px; font-weight: 700; }
.buy { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #1f6f43; color: white; }
.no { color: #9aa3ae; font-size: 13px; }
.small { color: #a9b2bd; font-size: 11px; }
== issues
.count :: False urgency | A pass can't run out. A timer or stock count that isn't true hurries people past reading.
.extra :: Something added for you | A pre-ticked extra is basket sneaking. Let people choose to add it.
.no :: Shame on the way out | "I don't care about getting fit" is confirm shaming. Write "No thanks".
.small :: The real price is hidden | €39 a month belongs beside €1, in text of the same size and contrast.
.small :: Easy to join, hard to leave | Joining is one button and leaving is a one hour phone window. That's a subscription trap. Offer cancel online.
.price :: The bait is the biggest thing | The page shouts the first week and whispers every week after.
== why
A useful question: would this still work if the customer fully understood it? If not, it's probably a trick.
@end

A useful question: would this still work if the customer fully understood it? If your manager asks for one, ask what it's meant to achieve, name the risk, and offer an honest way to the same goal.

@deep The thirteen patterns in India's list
False urgency, basket sneaking (adding items or charges you didn't choose), confirm shaming, forced action (making you sign up for something unrelated), subscription trap, interface interference (design that hides what matters and highlights what suits the seller), bait and switch, drip pricing (revealing costs late), disguised advertisement, nagging, trick question, SaaS billing (recurring charges without proper notice) and rogue malware (false virus warnings).
@end

## All six at once

This page pulls the lesson together. Everything you need is in the list.

@see html Six faults, and where to look
<ul><li>Boxes: is there a label?</li><li>Mistakes: said in words?</li><li>Keyboard: can you see the ring?</li><li>Pale text: does it reach 4.5?</li><li>Small buttons: at least 24 by 24?</li><li>Phone: any sideways scrolling?</li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
ul { list-style: none; margin: 0; padding: 0; }
li { border-left: 4px solid #1f5fbf; padding: 6px 10px; margin-bottom: 6px; background: #f1f4f8; }
@end

@web html Fix a sign-up page that fails six ways
Fix all six faults. Grey `placeholder` words aren't a label, and `novalidate` on the form turns off the browser's own messages, so keep it. In `index.html`:

1. Each box needs a label: `<label for="email">Email</label>`.
2. A mistake shows only a red border. Give each `<input>` `aria-describedby="email-error"` (or `password-error`) and `data-error="..."` with a sentence that says what to do. The script puts it under the box. An email needs an `@`, a password 8 characters.

In `style.css`:

3. The keyboard ring is off. Replace `outline: none` with `outline: 3px solid #1f5fbf`.
4. Darken the pale `color` of the note and the `background` of Join, such as `#556070` and `#1f5fbf`.
5. "Show" is tiny. Make it at least 24 by 24 px with `font-size` and `padding`.
6. The page scrolls sideways on a phone. Make `width` into `max-width`.
== file index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
<main>
  <h1>Join Fernhill Library</h1>
  <form novalidate>
    <input id="email" type="email" placeholder="Email">
    <p class="error" id="email-error"></p>
    <input id="password" type="password" placeholder="Password">
    <button type="button" id="show">Show</button>
    <p class="error" id="password-error"></p>
    <button id="join">Join</button>
  </form>
  <p class="note">We email you one card number. No newsletters.</p>
</main>
<script src="app.js"></script>
== file style.css
main { width: 480px; }
input:focus, button:focus { outline: none; }
.note { color: #a9b2bd; }
#show { font-size: 10px; padding: 0 2px; }
#join { background: #7fb0ee; }
== lock base.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
form { display: grid; gap: 8px; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; min-width: 0; }
input.bad { border: 2px solid #ac312c; }
.error { margin: 0; color: #ac312c; }
#show { border: 0; background: none; color: #1f5fbf; justify-self: start; }
#join { font: inherit; padding: 12px; border: 0; border-radius: 8px; color: white; }
== lock app.js
const form = document.querySelector('form');
const password = document.getElementById('password');

document.getElementById('show').addEventListener('click', () => {
  password.type = password.type === 'password' ? 'text' : 'password';
});

function check(input, good) {
  input.classList.toggle('bad', !good);
  const box = document.getElementById((input.getAttribute('aria-describedby') || '').split(' ')[0]);
  if (!box) return;
  input.setAttribute('aria-invalid', String(!good));
  box.textContent = good ? '' : input.dataset.error || '';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  check(document.getElementById('email'), document.getElementById('email').value.includes('@'));
  check(password, password.value.length >= 8);
});
== solve index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
<main>
  <h1>Join Fernhill Library</h1>
  <form novalidate>
    <label for="email">Email</label>
    <input id="email" type="email" aria-describedby="email-error" data-error="Enter an email address with an @ in it">
    <p class="error" id="email-error"></p>
    <label for="password">Password, at least 8 characters</label>
    <input id="password" type="password" aria-describedby="password-error" data-error="Use 8 or more characters for your password">
    <button type="button" id="show">Show</button>
    <p class="error" id="password-error"></p>
    <button id="join">Join</button>
  </form>
  <p class="note">We email you one card number. No newsletters.</p>
</main>
<script src="app.js"></script>
== solve style.css
main { max-width: 480px; }
input:focus-visible, button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
.note { color: #556070; }
#show { font-size: 16px; padding: 4px 8px; }
#join { background: #1f5fbf; }
== wrong index.html | labels added, but the red border is still the only sign of a mistake
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
<main>
  <h1>Join Fernhill Library</h1>
  <form novalidate>
    <label for="email">Email</label>
    <input id="email" type="email" placeholder="Email">
    <p class="error" id="email-error"></p>
    <label for="password">Password</label>
    <input id="password" type="password" placeholder="Password">
    <button type="button" id="show">Show</button>
    <p class="error" id="password-error"></p>
    <button id="join">Join</button>
  </form>
  <p class="note">We email you one card number. No newsletters.</p>
</main>
<script src="app.js"></script>
== wrong style.css | narrowing the page and leaving the focus ring switched off
main { max-width: 480px; }
input:focus, button:focus { outline: none; }
.note { color: #556070; }
#show { font-size: 16px; padding: 4px 8px; }
#join { background: #1f5fbf; }
== tests
const lum = (rgb) => {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const behind = (el) => {
  for (let e = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c;
  }
  return 'rgb(255, 255, 255)';
};
const described = (input) => (input.getAttribute('aria-describedby') ?? '').split(/\s+/)
  .map((id) => document.getElementById(id)?.textContent.trim() ?? '').join(' ').trim();
test('both fields have a visible label', () => {
  for (const id of ['email', 'password']) {
    const label = $('#' + id).labels[0];
    expect(label, `${id} has no label`).toBeTruthy();
    expect(label).toBeVisible();
  }
});
test('the keyboard focus can be seen on every control', async () => {
  for (let i = 0; i < 4; i++) {
    await user.tab();
    const el = document.activeElement;
    expect(css(el, 'outlineStyle') !== 'none' || css(el, 'boxShadow') !== 'none', 'A focused control has no ring').toBe(true);
  }
});
test('all text has a contrast of at least 4.5 to 1', () => {
  for (const el of [$('h1'), ...$$('label'), $('.note'), $('#show'), $('#join')]) {
    const a = lum(css(el, 'color'));
    const b = lum(behind(el));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    expect(ratio, `"${el.textContent.trim()}" is too pale`).toBeGreaterThanOrEqual(4.5);
  }
});
test('the Show button is big enough to hit', () => {
  expect(rect('#show').height).toBeGreaterThanOrEqual(24);
  expect(rect('#show').width).toBeGreaterThanOrEqual(24);
});
test('nothing scrolls sideways at 320px', async () => {
  await viewport(320);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
test('a mistake is explained in words that belong to its field', async () => {
  await user.type($('#email'), 'rina.example');
  await user.type($('#password'), 'abc');
  await user.click($('#join'));
  for (const id of ['email', 'password']) {
    expect($('#' + id)).toHaveAttribute('aria-invalid', 'true');
    expect(described($('#' + id)).split(/\s+/).length, `${id} needs a sentence`).toBeGreaterThanOrEqual(3);
  }
});
== hint
Start with `style.css`: each of its five lines is one fault or half of one.
== hint
`<label for="email">Email</label>` goes right before the email box. The `for` matches the box's `id`.
== why
None of the six needs special technology. They're ordinary page and style files, which is why checking early is cheap. Now press Tab through your version and zoom it. The checks can't tell whether your sentences are any good.
@end

@ask
? Is meeting WCAG enough?
It's a floor you can check. People can still struggle with a page that passes, so test with disabled users too.
? Can an accessibility widget added to a site fix it?
No. A script on top can't know what your controls mean, and it can get in the way of people's own tools. Fix the page.
? An interviewer asks how you check accessibility. What do I say?
Run a scanner for the mechanical faults, then use the page with the keyboard only, with a screen reader and at 200% zoom. Name one thing each step finds.
@end

@card What three things must a screen reader get about every control? :: Its name, its role and its state.
@card What does ARIA change, and what doesn't it add? :: It changes what is read out. It adds no keyboard behaviour.
@card Why isn't a clean automated scan proof of accessibility? :: A tool can't judge meaning, order or whether a message helps. A person has to try the page.
@card What is confirm shaming? :: Wording the refusal so that saying no makes people feel bad.
