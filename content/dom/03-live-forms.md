---
title: Forms that answer back
goal: Check a form as people fill it in, and tell them what to fix at the right moment.
min: 15
needs: dom/events
---
A physiotherapy clinic lost bookings because of this form. It's covered in red before anyone has typed a letter. Find what else is wrong.

@inspect Four reasons people give up
Click everything that would make a patient close the tab.
== html
<form>
  <b>Book a visit</b>
  <input class="name" placeholder="Full name">
  <label>Email <input value=""><span class="early">Invalid email!</span></label>
  <label>Phone <input class="bad" value="98450 12345"></label>
  <button class="off" disabled>Book</button>
</form>
== css
:host { font: 16px/1.5 system-ui; color: #1f2933; }
form { display: grid; gap: 12px; padding: 16px; max-width: 320px; }
input { display: block; width: 100%; box-sizing: border-box; font: inherit; padding: 8px; border: 1px solid #8793a2; border-radius: 6px; }
.early { color: #b42318; font-size: 14px; }
.bad { border: 2px solid #d92d20; }
.off { padding: 10px; border: 0; border-radius: 6px; background: #e4e7eb; color: #9aa5b1; }
== issues
.name :: A placeholder instead of a label | It vanishes as soon as you type, so you can't check what the box was for. Put a visible label above it.
.early :: An error before any typing | Nobody has done anything wrong yet. Wait until they leave the box or press the button.
.bad :: Only a red border | It doesn't say what's wrong, and some people can't tell red from grey. Add words next to the box.
.off :: A dead button with no reason | Which field is stopping it? Let people press it, then show them.
== why
Good timing: stay quiet while someone types, check when they leave a field or send the form, and clear the message as soon as it's fixed.
@end

The browser already knows a lot. Attributes such as `required`, `type="email"` and `minlength` set rules, and every field reports whether it meets them.

@demo html Ask a field what's wrong
Type in the box and watch the console.
== file index.html
<label>Email <input id="email" type="email" required></label>
<script src="app.js"></script>
== file app.js
const email = document.querySelector('#email');

email.addEventListener('input', () => {
  console.log(email.validity.valid, email.validity.typeMismatch, email.validity.valueMissing);
});
== tests
test('validity names the problem', async () => {
  const box = screen.getByLabelText('Email');
  await user.type(box, 'a');
  expect(logs()).toContain('false true false');
  await user.clear(box);
  expect(logs()).toContain('false false true');
});
== why
`input.validity` says **which** rule failed, `input.validationMessage` is the browser's sentence about it, and `form.checkValidity()` asks every field at once. The CSS selector `:user-invalid` matches only after someone has had a go.
@end

The browser's own pop-up bubbles show one problem at a time and are hard to style. Add `novalidate` to the form to turn them off, keep the rules, and show your own words.

@web html Say what's wrong, next to the field
When **Book** is pressed, put a message in each bad field's `<small>`, mark the field with `aria-invalid="true"`, and move the cursor to the **first** bad one. A good field has an empty message and `aria-invalid="false"`. If all is well, write **Booked** in `#done`.
== file app.js
const form = document.querySelector('#booking');
const fields = [...form.querySelectorAll('input')];
const words = { name: 'Enter your name.', email: 'Enter an email like sam@example.com.' };

form.addEventListener('submit', (event) => {
  event.preventDefault();
});
== file index.html
<link rel="stylesheet" href="style.css">
<form id="booking" novalidate>
  <label>Name <input name="name" required aria-describedby="name-error"></label>
  <small id="name-error"></small>
  <label>Email <input name="email" type="email" required aria-describedby="email-error"></label>
  <small id="email-error"></small>
  <button>Book</button>
</form>
<p id="done" role="status"></p>
<script src="app.js"></script>
== file style.css
label, small { display: block; }
small { color: #a1260d; }
input[aria-invalid="true"] { border: 2px solid #a1260d; }
== solve index.html
<link rel="stylesheet" href="style.css">
<form id="booking" novalidate>
  <label>Name <input name="name" required aria-describedby="name-error"></label>
  <small id="name-error"></small>
  <label>Email <input name="email" type="email" required aria-describedby="email-error"></label>
  <small id="email-error"></small>
  <button>Book</button>
</form>
<p id="done" role="status"></p>
<script src="app.js"></script>
== solve app.js
const form = document.querySelector('#booking');
const fields = [...form.querySelectorAll('input')];
const words = { name: 'Enter your name.', email: 'Enter an email like sam@example.com.' };

function check(input) {
  const ok = input.validity.valid;
  input.setAttribute('aria-invalid', String(!ok));
  document.querySelector(`#${input.name}-error`).textContent = ok ? '' : words[input.name];
  return ok;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const bad = fields.filter((input) => !check(input));
  document.querySelector('#done').textContent = bad.length ? '' : 'Booked';
  bad[0]?.focus();
});
== wrong app.js | stopping at the first bad field, so the others are found one press at a time
const form = document.querySelector('#booking');
const fields = [...form.querySelectorAll('input')];
const words = { name: 'Enter your name.', email: 'Enter an email like sam@example.com.' };

form.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const input of fields) {
    const ok = input.validity.valid;
    input.setAttribute('aria-invalid', String(!ok));
    document.querySelector(`#${input.name}-error`).textContent = ok ? '' : words[input.name];
    if (!ok) return input.focus();
  }
  document.querySelector('#done').textContent = 'Booked';
});
== tests
test('both problems are named at once, and the cursor goes to the first', async () => {
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect($('#name-error').textContent.trim()).not.toBe('');
  expect($('#email-error').textContent.trim()).not.toBe('');
  expect($('[name=name]')).toHaveAttribute('aria-invalid', 'true');
  expect($('[name=name]')).toHaveFocus();
});
test('a fixed field loses its message, and the next one gets the cursor', async () => {
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await user.type($('[name=name]'), 'Sam');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect($('#name-error').textContent).toBe('');
  expect($('[name=name]')).toHaveAttribute('aria-invalid', 'false');
  expect($('[name=email]')).toHaveFocus();
});
test('a good form is booked', async () => {
  await user.type($('[name=name]'), 'Sam');
  await user.type($('[name=email]'), 'sam@example.com');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect($('#done')).toHaveTextContent('Booked');
});
== hint
Write one function, `check(input)`, that sets the attribute and the message, and returns whether the field is fine.
== hint
`fields.filter((input) => !check(input))` checks every field and keeps the bad ones. Then `bad[0]?.focus()`.
== why
`aria-describedby` ties the message to its field, so a screen reader reads it when the cursor lands there.
@end

## Your own rules

`input.setCustomValidity('message')` marks a field as wrong for a reason the browser can't know. An empty string marks it fine again.

@web html No visits on Sunday
The clinic is closed on Sundays. Make a Sunday date invalid with a helpful message, and show the field's `validationMessage` in `#date-error` whenever the date changes.
== file app.js
const date = document.querySelector('#date');
const error = document.querySelector('#date-error');

date.addEventListener('input', () => {
  const isSunday = new Date(date.value).getUTCDay() === 0;
});
== file index.html
<label>Visit date <input id="date" type="date"></label>
<small id="date-error" role="alert"></small>
<script src="app.js"></script>
== solve app.js
const date = document.querySelector('#date');
const error = document.querySelector('#date-error');

date.addEventListener('input', () => {
  const isSunday = new Date(date.value).getUTCDay() === 0;
  date.setCustomValidity(isSunday ? 'We are closed on Sundays. Please pick another day.' : '');
  error.textContent = date.validationMessage;
});
== wrong app.js | never clearing the custom message, so the field stays wrong for ever
const date = document.querySelector('#date');
const error = document.querySelector('#date-error');

date.addEventListener('input', () => {
  if (new Date(date.value).getUTCDay() === 0) date.setCustomValidity('We are closed on Sundays.');
  error.textContent = date.validationMessage;
});
== tests
// A real date picker fires both events, so either one is fine to listen for.
const pick = (value) => {
  fireEvent.input($('#date'), { target: { value } });
  fireEvent.change($('#date'), { target: { value } });
};
test('a Sunday is refused with a message', () => {
  pick('2027-01-10');
  expect($('#date').validity.customError).toBe(true);
  expect($('#date-error').textContent.trim().length).toBeGreaterThan(10);
});
test('a Monday after that is fine again', () => {
  pick('2027-01-10');
  pick('2027-01-11');
  expect($('#date').validity.valid).toBe(true);
  expect($('#date-error').textContent).toBe('');
});
== hint
Call `setCustomValidity` every time, with the message or with `''`.
== why
A custom message stays until you clear it. The form then counts as invalid even though what's on screen looks right.
@end

## Sending it

To read a whole form at once, use `Object.fromEntries(new FormData(form))`. It collects fields that have a `name`. While the request is on its way the button is **pending**: disable it and change its words, so a nervous second click doesn't book twice.

@quiz When should the Book button be disabled?
- Until every field is valid | Then people can't press it to find out what's wrong.
+ While the booking is being sent | Right. There's a clear reason, it lasts a moment, and the words on the button can say "Booking…".
- After any error | They need it to try again.

@end

@ask
? If the browser checks the form, does the server need to?
Yes, every time. Anyone can edit the page or send a request without it. The browser's checks are there to help people, and the server's are there to protect data.
? Should I check an email with a long pattern?
No. `type="email"` catches typing slips. Only sending a message proves the address is real and theirs.
@end

@card When should a form field first show an error? :: After the person leaves it or tries to send, not while they're typing the first time.
@card How do you clear a custom validity message? :: `setCustomValidity('')`.
@card Why validate on the server too? :: The browser is under the visitor's control, so its checks can be skipped.
