---
title: Design for everyone
goal: Check a screen by keyboard, screen reader and zoom, fix what fails, and refuse designs that trick people.
min: 30
needs: ux/forms, ux/words
---
The World Health Organization estimates that 1.3 billion people, 16% of the world, live with a significant disability. The same design choices also decide what happens to someone with a broken wrist or a phone in bright sun.

| Sense or ability | Permanent | Temporary | Situational |
|---|---|---|---|
| Seeing | blind, low vision | eye surgery | glare on the screen |
| Hearing | deaf | ear infection | a loud train |
| Using hands | one arm, tremor | broken wrist | holding a child |
| Thinking and memory | dyslexia, memory loss | concussion | tired and interrupted |

One page serves all of them because browsers can present it in different ways. The same HTML is drawn for eyes, spoken or sent to a braille display by a **screen reader**, and operated by fingers on a keyboard, a switch or voice control. That works only if the HTML says what each thing is.

## The standard people test against

**WCAG**, the Web Content Accessibility Guidelines, is the W3C's list of testable requirements. Each one is called a **success criterion** and has a number, so a team can say exactly what fails.

@rule How WCAG 2.2 is organised
| Principle | The question | Examples (number and level) |
|---|---|---|
| **Perceivable** | Can people get the information? | text alternative for images (1.1.1, A), text contrast of at least 4.5 to 1, or 3 to 1 for large text (1.4.3, AA), reflow at 320 px (1.4.10, AA) |
| **Operable** | Can people work it? | everything by keyboard (2.1.1, A), focus never trapped (2.1.2, A), focus visible (2.4.7, AA), targets at least 24 by 24 px or well spaced (2.5.8, AA) |
| **Understandable** | Can people follow it? | labels or instructions on fields (3.3.2, A), errors named in text (3.3.1, A) |
| **`Robust`** | Can other software read it? | every control has a name, a role and its state (4.1.2, A) |

**Level A** is the minimum, **AA** is what contracts and laws usually ask for, and **AAA** is stricter still. W3C advises against requiring AAA for whole sites, because some content can't meet all of it. Meeting AA means meeting every A and AA criterion.
@end

## Keyboard, name, role, state

Some people never use a mouse. They press **Tab** to move to the next control, **Shift and Tab** to go back, **Enter** or **Space** to press, and arrow keys inside groups such as radio buttons.

A screen reader needs three facts about each control. Its **name** is what it's called ("Menu"). Its **role** is what kind of thing it is (button, link, checkbox). Its **state** is its current condition (expanded, checked, disabled). A native HTML element gives the role and keyboard behaviour for free.

@web html Fix a menu only a mouse can open
The pharmacy's menu "button" is a `div` with a symbol in it. Make it a real `<button>` with the name **Menu**, give it `aria-expanded="false"` and keep that up to date (`toggle.setAttribute('aria-expanded', 'true')` when open), and let **Escape** close the menu and put focus back with `toggle.focus()`.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <b>Tidewater Pharmacy</b>
    <div id="toggle">&#8801;</div>
  </header>
  <nav id="menu" hidden>
    <a href="/prescriptions">Prescriptions</a>
    <a href="/hours">Opening hours</a>
  </nav>
  <main><h1>Order a repeat prescription</h1></main>
  <script src="app.js"></script>
</body>
</html>
== file app.js
const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');

toggle.addEventListener('click', () => {
  menu.hidden = !menu.hidden;
});
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
header { display: flex; justify-content: space-between; align-items: center; }
#toggle { font: inherit; min-width: 44px; min-height: 44px; display: grid; place-items: center; border: 1px solid #7b8794; border-radius: 8px; background: white; cursor: pointer; }
nav:not([hidden]) { display: grid; gap: 12px; padding: 12px 0; }
a { color: #1f5fbf; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <b>Tidewater Pharmacy</b>
    <button id="toggle" aria-expanded="false" aria-controls="menu">Menu</button>
  </header>
  <nav id="menu" hidden>
    <a href="/prescriptions">Prescriptions</a>
    <a href="/hours">Opening hours</a>
  </nav>
  <main><h1>Order a repeat prescription</h1></main>
  <script src="app.js"></script>
</body>
</html>
== solve app.js
const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');

function setOpen(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setOpen(menu.hidden));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setOpen(false);
    toggle.focus();
  }
});
== wrong app.js | opening works, but nothing tells a screen reader whether it is open
const toggle = document.getElementById('toggle');
const menu = document.getElementById('menu');

toggle.addEventListener('click', () => {
  menu.hidden = !menu.hidden;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    menu.hidden = true;
    toggle.focus();
  }
});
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
A `<button>` can already be focused and pressed with Enter and Space. Give it `aria-expanded="false"`.
== hint
Write one function that sets both `menu.hidden` and the attribute, then call it from the click and from a `keydown` listener for `Escape`.
== why
Using the right element gave you the keyboard for free. Then try it for real: VoiceOver comes with Apple devices, and NVDA is a free screen reader for Windows.
@end

**ARIA** is a set of attributes, such as `aria-expanded`, that adds facts HTML can't express on its own. It changes what a screen reader is told and nothing else. `<div role="button">` is announced as a button, yet Tab skips it and Enter does nothing until you write that code yourself. So use the native element first, and ARIA to fill gaps.

@quiz A developer writes `<div role="button">Pay</div>` with a click handler. What still doesn't work?
- Nothing, the role makes it a button | The role changes what's announced. It adds no behaviour.
+ Tab doesn't reach it, and Enter and Space don't press it | Right. You'd have to add `tabindex="0"` and key handlers, to rebuild what `<button>` already does.
- Screen readers don't announce it | They do announce it as a button. That's the trouble: they promise something the keyboard can't deliver.
- Mouse clicks | The click handler works for a mouse, which is why nobody on the team noticed.
== why
"No ARIA is better than bad ARIA" is the usual warning among accessibility specialists: a wrong attribute tells people something false.
@end

## Audit one card three ways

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

Sound and video need words too. **Captions** are timed text on a video, including who speaks and sounds that matter. A **transcript** is the whole thing as text on the page. And if something has a time limit, people need a way to turn it off, adjust it or extend it (2.2.1), apart from a few cases such as a live auction.

## Zoom, small phones and other directions

People with low vision zoom in, which makes the page behave as if the screen were narrow. Arabic and Hebrew read **right to left**, so the layout mirrors. CSS **logical properties** such as `padding-inline-start` mean "the side where reading begins".

@web html Make a note card travel
This card assumes a wide screen and left to right text. Fix `style.css` so it fits a 320px phone and mirrors when the page has `dir="rtl"`.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
* { box-sizing: border-box; }
.note { position: relative; width: 420px; padding: 12px 12px 12px 68px; border: 1px solid #ccd4dd; border-radius: 10px; text-align: left; }
.avatar { position: absolute; left: 12px; top: 12px; width: 44px; height: 44px; border-radius: 50%; background: #9db1c7; }
p { margin: 0; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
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
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
* { box-sizing: border-box; }
.note { position: relative; max-width: 420px; padding-block: 12px; padding-inline: 68px 12px; border: 1px solid #ccd4dd; border-radius: 10px; text-align: start; }
.avatar { position: absolute; inset-inline-start: 12px; top: 12px; width: 44px; height: 44px; border-radius: 50%; background: #9db1c7; }
p { margin: 0; }
== wrong style.css | narrowing the card and leaving every side as left
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
* { box-sizing: border-box; }
.note { position: relative; max-width: 420px; padding: 12px 12px 12px 68px; border: 1px solid #ccd4dd; border-radius: 10px; text-align: left; }
.avatar { position: absolute; left: 12px; top: 12px; width: 44px; height: 44px; border-radius: 50%; background: #9db1c7; }
p { margin: 0; }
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
Use `max-width` in place of `width`. For the sides, look at `padding-inline`, `inset-inline-start` and `text-align: start`.
== hint
`padding-inline: 68px 12px` means 68px where the line starts and 12px where it ends.
== why
Written this way, one stylesheet serves both directions. Some things don't mirror, such as phone numbers and the play button on a video, so look at the result with someone who reads the language.
@end

@why Why tools can't finish the job
An automated checker reads the code and can prove some things: a missing `alt`, a low contrast pair, a field with no label. It can't know whether `alt="image"` describes the picture, whether the focus order makes sense, or whether an error message helps. W3C's own guidance says tools can't determine accessibility, only assist. A clean report means the tool found nothing it knows how to find.
@end

@sort Can a scanner settle this, or does it take a person?
== buckets
A tool can detect it
A person has to judge it
== items
1 An input has no label | The code shows there's none.
2 The label says "Field 2" | It exists. Whether it means anything takes reading.
1 Text is #999999 on white | The ratio is arithmetic.
2 The photo's alt text is "photo" | The attribute is there, so many tools pass it.
2 Tab jumps from the header to the footer and back | Each element is valid. The order is what's wrong.
2 A dialog opens and focus stays behind it | You find this by pressing Tab.
1 The page has no language set on `html` | One missing attribute.
== why
Run a tool first to clear the mechanical faults. Then use the page with the keyboard only, with a screen reader (VoiceOver comes with Apple devices, NVDA is free for Windows), and at 200% zoom.
@end

## Tired, distracted, slow

@quiz A bank logs people out after 2 minutes without warning, and signing in means copying a six digit code from a text by hand, with paste blocked. Who does this hurt, and what's the best fix?
+ Many people, including anyone with memory or motor difficulties. Warn before the timeout, let them extend it, and allow paste and autofill | Right. WCAG 2.2 asks that signing in doesn't depend on memory or transcription alone, and pasting is one accepted way out.
- Only people with a diagnosed cognitive disability. Add a separate simple version | It affects anyone interrupted, and separate versions fall behind.
- Nobody much. Security matters more | Blocking paste adds no real security, and people may give up or choose weaker habits.
- Only screen reader users. Read the code aloud | The trouble is time and copying, whatever you use to read.
== why
Give people time, don't make them remember things between screens, and keep what they've typed.
@end

On a slow connection, send less: small images, no video that starts by itself, and text that appears before decoration.

## Refusing tricks

A **dark pattern**, also called a deceptive pattern, is a design that pushes people into something they didn't mean to do. Many are against the law. The EU's Digital Services Act bars online platforms from interfaces that deceive or manipulate, alongside consumer and privacy law. Its privacy law, the GDPR, says withdrawing consent must be as easy as giving it, and France's regulator requires refusing cookies to be as easy as accepting them. India's consumer authority listed 13 patterns in 2023.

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

@chat Your manager wants a countdown
Sales are down. Maya asks you to add a timer to the checkout that restarts whenever it reaches zero.
== goal
5
== script
[a] Maya: A ten minute countdown. It restarts, nobody will know. Can you have it in by Friday?
> I won't build that. It's unethical. -> wall (0) You're right, but she hears a verdict and no help with her problem.
> What are you hoping the timer will change? -> aim (2) You look for the goal behind the request.
> Sure, I'll add it. -> done (-3) You've put your name to a lie.
[wall] Maya: Everyone does it. Do you want us to miss the quarter?
> No. I want sales too. The timer tells customers something false, which risks refunds, complaints and legal trouble. Where are people dropping off? -> aim (2) The same goal, a concrete risk and a next step.
> Fine, if everyone does it. -> done (-3) Common isn't the same as harmless.
[aim] Maya: More people buying. They reach the price page and drift away.
> Then let's find out why. Could I watch five people at that page this week, and try a real offer with a real end date? -> yes (3) An honest version of urgency, and evidence.
> Make the price page prettier? -> vague (0) It might help, but you don't yet know why they leave.
[vague] Maya: We did that in spring. I'll ask someone else about the timer.
END The timer ships without you, and the question of why people leave stays open.
[yes] Maya: A real deadline, for the term's intake? We have one. Go and watch your five people.
END The page now shows the true closing date, and the test finds that nobody could tell what the monthly price covered.
[done] Maya: Great.
END Customers notice the restarting timer and post it online.
== debrief
Ask what the trick is meant to achieve, name the risk plainly and offer an honest way to the same goal. If she insists, say no, and put your concern in writing to someone who owns the risk.
@end

@web html Fix a sign-up page that fails six ways
This page pulls the unit together. It has six faults: fields with no label, no visible focus, pale text, a tiny "Show" button (make it at least 24 by 24 px), sideways scrolling at 320 px, and errors shown only as a red border. Fix all six. For errors, write a sentence in the `-error` paragraph, link it with `aria-describedby`, and set `aria-invalid`. An email needs an `@`, a password at least 8 characters.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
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
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { width: 480px; }
form { display: grid; gap: 8px; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; }
input:focus, button:focus { outline: none; }
input.bad { border: 2px solid #ac312c; }
.error { margin: 0; color: #ac312c; }
.note { color: #a9b2bd; }
#show { font-size: 10px; padding: 0 2px; border: 0; background: none; color: #1f5fbf; justify-self: start; }
#join { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #7fb0ee; color: white; }
== file app.js
const form = document.querySelector('form');
const email = document.getElementById('email');
const password = document.getElementById('password');

document.getElementById('show').addEventListener('click', () => {
  password.type = password.type === 'password' ? 'text' : 'password';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  email.classList.toggle('bad', !email.value.includes('@'));
  password.classList.toggle('bad', password.value.length < 8);
});
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Join Fernhill Library</h1>
    <form novalidate>
      <label for="email">Email</label>
      <input id="email" type="email" autocomplete="email" aria-describedby="email-error">
      <p class="error" id="email-error"></p>
      <label for="password">Password, at least 8 characters</label>
      <input id="password" type="password" autocomplete="new-password" aria-describedby="password-error">
      <button type="button" id="show">Show</button>
      <p class="error" id="password-error"></p>
      <button id="join">Join</button>
    </form>
    <p class="note">We email you one card number. No newsletters.</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { max-width: 480px; }
form { display: grid; gap: 8px; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; min-width: 0; }
input:focus-visible, button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
input.bad { border: 2px solid #ac312c; }
.error { margin: 0; color: #ac312c; }
.note { color: #556070; }
#show { font: inherit; min-height: 32px; padding: 4px 8px; border: 0; background: none; color: #1f5fbf; justify-self: start; }
#join { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== solve app.js
const form = document.querySelector('form');
const email = document.getElementById('email');
const password = document.getElementById('password');

document.getElementById('show').addEventListener('click', () => {
  password.type = password.type === 'password' ? 'text' : 'password';
});

function check(input, message) {
  input.classList.toggle('bad', message !== '');
  input.setAttribute('aria-invalid', String(message !== ''));
  document.getElementById(input.id + '-error').textContent = message;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  check(email, email.value.includes('@') ? '' : 'Enter an email address with an @ in it');
  check(password, password.value.length >= 8 ? '' : 'Use 8 or more characters for your password');
});
== wrong app.js | keeping the red border as the only sign of an error
const form = document.querySelector('form');
const email = document.getElementById('email');
const password = document.getElementById('password');

document.getElementById('show').addEventListener('click', () => {
  password.type = password.type === 'password' ? 'text' : 'password';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  email.classList.toggle('bad', !email.value.includes('@'));
  password.classList.toggle('bad', password.value.length < 8);
});
== wrong style.css | narrowing the page and leaving the focus outline switched off
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { max-width: 480px; }
form { display: grid; gap: 8px; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; min-width: 0; }
input:focus, button:focus { outline: none; }
input.bad { border: 2px solid #ac312c; }
.error { margin: 0; color: #ac312c; }
.note { color: #556070; }
#show { font: inherit; min-height: 32px; padding: 4px 8px; border: 0; background: none; color: #1f5fbf; justify-self: start; }
#join { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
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
CSS first: change `width` to `max-width`, delete the `outline: none` rule and add a `:focus-visible` outline, darken `.note` and `#join`, and give `#show` `font: inherit` with some padding.
== hint
In the HTML add `<label for="email">` and `aria-describedby="email-error"`. In the script, set the paragraph's `textContent` and the input's `aria-invalid`.
== why
None of the six needs special technology to fix. They're ordinary CSS and HTML, which is why checking early is cheap. Now press Tab through your version and zoom it: the checks can't tell whether your sentences are any good.
@end

@deep The thirteen patterns in India's list
False urgency, basket sneaking (adding items or charges you didn't choose), confirm shaming, forced action (making you sign up for something unrelated), subscription trap, interface interference (design that hides what matters and highlights what suits the seller), bait and switch, drip pricing (revealing costs late), disguised advertisement, nagging, trick question, SaaS billing (recurring charges without proper notice) and rogue malware (false virus warnings).
@end

@ask
? Is meeting WCAG enough?
It's a floor you can check. People can still struggle with a page that passes, so test with disabled users too.
? Can an accessibility overlay or widget fix my site?
No. A script added on top can't know what your controls mean, and it can get in the way of people's own tools. Fix the page.
? What about animation?
Some people feel ill from large movement. Respect the `prefers-reduced-motion` setting, and never make anything flash more than three times a second.
@end

@card What three things must a screen reader get about every control? :: Its name, its role and its state.
@card What does ARIA change, and what doesn't it add? :: It changes what assistive technology is told. It adds no keyboard behaviour.
@card Why isn't a clean automated scan proof of accessibility? :: A tool can't judge meaning, order or whether a message helps. A person has to try the page.
@card What is confirm shaming? :: Wording the refusal so that saying no makes people feel bad.
