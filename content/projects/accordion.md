---
kind: challenge
title: Accordion
pitch: Questions that open and close, for a mouse, a keyboard and a screen reader alike.
line: dom
kit: html
level: 1
hours: 0.5
skills: events, ARIA, keyboard
needs: dom/events
stretch: Move between the questions with the up and down arrow keys; Open the right answer when someone follows a link such as #parking, so support staff can send it to a guest
---
Rosa runs the front desk at a small guesthouse and answers the same three questions all day. "Put them on the website, closed, so people can open the one they need. Some like to compare two at once, so let them choose that."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Before you arrive</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Before you arrive</h1>

    <label class="option"><input type="checkbox" id="many"> Allow several open</label>

    <div class="faq">
      <section>
        <h2>When can I check in?</h2>
        <p id="a-checkin">From 3 in the afternoon. We can hold your bags from 9.</p>
      </section>
      <section>
        <h2>Is there parking?</h2>
        <p id="a-parking">Four spaces behind the house. Ask us to keep one for you.</p>
      </section>
      <section>
        <h2>Can I bring my dog?</h2>
        <p id="a-dog">Yes, in the two ground floor rooms. Read the <a href="#house-rules">house rules</a> first.</p>
      </section>
    </div>

    <p id="house-rules">House rules: dogs stay off the beds.</p>
  </main>
  <script src="accordion.js"></script>
</body>
</html>
== file accordion.js
// Make the three questions open and close.
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; margin: 0; }
main { max-width: 34rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.6rem; }
.option { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 1rem; }
.faq section { border-bottom: 1px solid #d9d5ce; }
.faq h2 { font-size: 1rem; margin: 0; }
.faq p { margin: 0; padding: 0 0 1rem; color: #52606d; }
.faq button {
  display: flex; justify-content: space-between; gap: 1rem; width: 100%;
  padding: 0.9rem 0.25rem; border: 0; background: none; cursor: pointer;
  font: inherit; color: inherit; text-align: left;
}
.faq button::after { content: "+"; }
.faq button[aria-expanded="true"]::after { content: "−"; }
.faq button:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
@end

@milestone Make the questions open and close
Each question becomes a button inside its `h2`, named with the question's text. All answers start closed.

- A button says whether its answer is open with `aria-expanded`, and points at the answer with `aria-controls`.
- A closed answer is hidden with the `hidden` attribute or `display: none`, so nobody can tab into it.
- While **Allow several open** is unticked, opening one answer closes the others. While it's ticked, they stay open.
- Unticking the box closes every open answer except the first open one.
== tests
const q = (name) => screen.getByRole('button', { name });
const answer = (start) => screen.getByText(new RegExp(start));
test('three question buttons, inside headings, all closed', () => {
  for (const name of ['When can I check in?', 'Is there parking?', 'Can I bring my dog?']) {
    expect(q(name)).toHaveAttribute('aria-expanded', 'false');
    expect(q(name).closest('h2'), 'Keep each button inside its h2, so the page still has headings').toBeTruthy();
  }
  expect(answer('From 3 in')).not.toBeVisible();
  expect(answer('Four spaces')).not.toBeVisible();
});
test('clicking a question opens it, clicking again closes it', async () => {
  await user.click(q('Is there parking?'));
  expect(q('Is there parking?')).toHaveAttribute('aria-expanded', 'true');
  expect(answer('Four spaces')).toBeVisible();
  await user.click(q('Is there parking?'));
  expect(q('Is there parking?')).toHaveAttribute('aria-expanded', 'false');
  expect(answer('Four spaces')).not.toBeVisible();
});
test('each button points at its own answer', () => {
  for (const [name, start] of [['When can I check in?', 'From 3 in'], ['Is there parking?', 'Four spaces'], ['Can I bring my dog?', 'ground floor']]) {
    const panel = document.getElementById(q(name).getAttribute('aria-controls'));
    expect(panel, name + ' needs aria-controls with the id of its answer').toBeTruthy();
    expect(panel.textContent).toContain(start);
  }
});
test('the keyboard opens and closes with Enter and Space', async () => {
  q('When can I check in?').focus();
  await user.keyboard('{Enter}');
  expect(answer('From 3 in')).toBeVisible();
  await user.keyboard(' ');
  expect(answer('From 3 in')).not.toBeVisible();
});
test('one at a time: opening a question closes the others', async () => {
  await user.click(q('When can I check in?'));
  await user.click(q('Is there parking?'));
  expect(answer('Four spaces')).toBeVisible();
  expect(answer('From 3 in')).not.toBeVisible();
  expect(q('When can I check in?')).toHaveAttribute('aria-expanded', 'false');
});
test('with the box ticked, several stay open', async () => {
  await user.click(screen.getByRole('checkbox', { name: 'Allow several open' }));
  await user.click(q('When can I check in?'));
  await user.click(q('Is there parking?'));
  expect(answer('From 3 in')).toBeVisible();
  expect(answer('Four spaces')).toBeVisible();
});
test('unticking the box leaves only the first open answer', async () => {
  const box = screen.getByRole('checkbox', { name: 'Allow several open' });
  await user.click(box);
  await user.click(q('Can I bring my dog?'));
  await user.click(q('Is there parking?'));
  await user.click(box);
  expect(answer('Four spaces')).toBeVisible();
  expect(answer('ground floor')).not.toBeVisible();
  expect(q('Can I bring my dog?')).toHaveAttribute('aria-expanded', 'false');
});
== hint
A `button` already answers to Enter and Space. You only need a `click` listener.
== hint
Write one function, `set(button, open)`, that changes `aria-expanded` and the answer's `hidden` together. Everything else calls it.
== hint
On click: read `button.getAttribute('aria-expanded') === 'true'`. If you're about to open and the box is unticked, first close all the others.
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Before you arrive</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Before you arrive</h1>

    <label class="option"><input type="checkbox" id="many"> Allow several open</label>

    <div class="faq">
      <section>
        <h2><button type="button" aria-expanded="false" aria-controls="a-checkin">When can I check in?</button></h2>
        <p id="a-checkin" hidden>From 3 in the afternoon. We can hold your bags from 9.</p>
      </section>
      <section>
        <h2><button type="button" aria-expanded="false" aria-controls="a-parking">Is there parking?</button></h2>
        <p id="a-parking" hidden>Four spaces behind the house. Ask us to keep one for you.</p>
      </section>
      <section>
        <h2><button type="button" aria-expanded="false" aria-controls="a-dog">Can I bring my dog?</button></h2>
        <p id="a-dog" hidden>Yes, in the two ground floor rooms. Read the <a href="#house-rules">house rules</a> first.</p>
      </section>
    </div>

    <p id="house-rules">House rules: dogs stay off the beds.</p>
  </main>
  <script src="accordion.js"></script>
</body>
</html>
== solve accordion.js
const buttons = [...document.querySelectorAll('.faq button')];
const many = document.querySelector('#many');
const isOpen = (button) => button.getAttribute('aria-expanded') === 'true';

function set(button, open) {
  button.setAttribute('aria-expanded', open);
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const open = !isOpen(button);
    if (open && !many.checked) buttons.forEach((other) => set(other, false));
    set(button, open);
  });
}

many.addEventListener('change', () => {
  if (!many.checked) buttons.filter(isOpen).slice(1).forEach((b) => set(b, false));
});
== wrong accordion.js | closing everything first and then toggling, so an open question can never be closed
const buttons = [...document.querySelectorAll('.faq button')];
const many = document.querySelector('#many');
const isOpen = (button) => button.getAttribute('aria-expanded') === 'true';
function set(button, open) {
  button.setAttribute('aria-expanded', open);
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    if (!many.checked) buttons.forEach((other) => set(other, false));
    set(button, !isOpen(button));
  });
}
many.addEventListener('change', () => {
  if (!many.checked) buttons.filter(isOpen).slice(1).forEach((b) => set(b, false));
});
== wrong accordion.js | showing and hiding the answer but never updating aria-expanded, so a screen reader always says "collapsed"
const buttons = [...document.querySelectorAll('.faq button')];
const many = document.querySelector('#many');
const panel = (b) => document.getElementById(b.getAttribute('aria-controls'));
for (const button of buttons) {
  button.addEventListener('click', () => {
    const open = panel(button).hidden;
    if (open && !many.checked) buttons.forEach((other) => { panel(other).hidden = true; });
    panel(button).hidden = !open;
  });
}
many.addEventListener('change', () => {
  if (!many.checked) buttons.filter((b) => !panel(b).hidden).slice(1).forEach((b) => { panel(b).hidden = true; });
});
== why
An interviewer watches what you reach for first. A real `button` inside the heading gives you focus, Enter and Space for nothing, and keeps the page outline. A clickable `div` or heading means rebuilding all of that. They also check that what's seen and what's announced can't drift apart, which is why one function changes `aria-expanded` and `hidden` together. `<details name="faq">` does much of this in plain HTML. Mention it, and say what you'd still have to add for the tick box.
@end
