---
title: Design for everyone
goal: Make a design work by keyboard, screen reader, zoom, slow network and right-to-left, and refuse designs that trick people.
min: 16
needs: ux/forms, ux/words
---
The World Health Organization estimates that about 1.3 billion people, 16% of the world, live with a significant disability. Many more have a broken wrist, a toddler on one arm, a cracked screen or one bar of signal.

Some people never use a mouse. A **screen reader** reads the page aloud or sends it to a braille display, using the names and roles in your HTML.

@web html Fix a menu only a mouse can open
The pharmacy's menu "button" is a `div` with a symbol in it. Make it a real button with the name **Menu**, give it `aria-expanded` (which tells a screen reader whether the menu is open) and keep that up to date, and let **Escape** close it and put focus back on the button.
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

## Zoom, small phones and other directions

People with low vision zoom in. WCAG asks that pages reflow at a width of 320 CSS pixels without sideways scrolling. Arabic and Hebrew read **right to left**, so the layout mirrors. CSS **logical properties** such as `padding-inline-start` mean "the side where reading begins".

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

## Tired, distracted, slow

@quiz A bank logs people out after 2 minutes without warning, and signing in means copying a six digit code from a text by hand, with paste blocked. Who does this hurt, and what's the best fix?
+ Many people, including anyone with memory or motor difficulties. Warn before the timeout, let them extend it, and allow paste and autofill | Right. WCAG 2.2 asks that signing in doesn't depend on memory or transcription alone, and pasting is one accepted way out.
- Only people with a diagnosed cognitive disability. Add a separate simple version | It affects anyone interrupted, and separate versions fall behind.
- Nobody much. Security matters more | Blocking paste adds no real security, and people may give up or choose weaker habits.
- Only screen reader users. Read the code aloud | The trouble is time and copying, whatever you use to read.
== why
Give people time, don't make them remember things between screens, and keep what they've typed.
@end

On a slow connection, send less: small images, no video that starts by itself, text that appears before decoration.

## Refusing tricks

A **dark pattern** is a design that pushes people into something they didn't mean to do. Some are illegal. In the EU, consumer law, privacy law and the Digital Services Act each cover part of them, and India's consumer authority listed 13 in its 2023 guidelines.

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

@ask
? Is meeting WCAG enough?
It's a floor you can check, mostly at level AA. People can still struggle with a page that passes, so test with disabled users too.
? Can an accessibility overlay or widget fix my site?
No. A script added on top can't know what your controls mean, and some get in the way of people's own tools. Fix the page.
? What about animation?
Some people feel ill from large movement. Respect the `prefers-reduced-motion` setting, and never make anything flash more than three times a second.
@end

@card What should a page do at 320 CSS pixels wide? :: Reflow into it without scrolling sideways.
@card What do logical properties such as `margin-inline-start` do? :: Follow the reading direction, so layouts mirror for right-to-left languages.
@card What is confirm shaming? :: Wording the refusal so that saying no makes people feel bad.
