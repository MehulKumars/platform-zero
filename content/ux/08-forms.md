---
title: Forms people finish
goal: Build short, labelled, one column forms with the right keyboards and errors that help.
min: 16
needs: ux/states
---
A form is where someone has to do work for you: book, pay, apply, sign up. Each extra field is more work, and one more place to get stuck or give up.

@sort A café takes table bookings for tonight. What should the form ask?
== buckets
Ask now
Ask later, or never
== items
1 How many people | The café can't pick a table without it.
1 What time | The core of a booking.
1 A name and a phone number | Someone to greet, and a way to say the kitchen is closing early.
2 Home address | Nothing is being delivered.
2 Date of birth | A birthday offer isn't why they came.
2 "How did you hear about us?" | Useful to the café, work for the guest. Ask after the booking is made, and make it optional.
== why
For every field, ask who uses the answer and what breaks without it. If nothing breaks, cut it. If a few are optional, mark them "(optional)" in the label.
@end

## One column, visible labels

Put fields in **one column**, so there's only one way through. Baymard's usability testing found that people skip and misread fields more often in multi-column forms. Two very short parts of one thing, such as an expiry date and a security code, can share a line.

Every field needs a **label** that stays visible. Grey placeholder text inside the box disappears on the first keystroke, and then nobody can check what they were asked.

@studio Rebuild a booking form
This restaurant's form has two columns, no labels, the wrong kinds of field and two questions it doesn't need. Fix it.
== start
main
  heading "Book a table" level=1
  form layout=grid columns=2
    field "Title" labelled=no
    field "Name" labelled=no
    field "Home address" labelled=no
    field "Phone" labelled=no
    field "Date" labelled=no
    field "Time" labelled=no
    field "Number of guests" labelled=no
    button "Submit"
== solution
main width=form
  heading "Book a table" level=1
  form
    field "Name"
    field "Phone" type=tel hint="In case we need to change your booking"
    field "Date" type=date
    field "Time" hint="We serve from 17:00 to 21:30"
    field "Number of guests" type=number
    button "Book table"
== tests
const inputs = () => $$('form input');
test('only what the booking needs is asked', () => {
  expect(inputs().length).toBeLessThanOrEqual(5);
  expect(screen.queryByLabelText(/address|title/i)).toBeNull();
});
test('every field has a visible label', () => {
  expect(inputs().length).toBeGreaterThanOrEqual(3);
  for (const i of inputs()) expect(i.labels.length, `"${i.placeholder || i.name}" has no label`).toBeGreaterThan(0);
});
test('the fields run down one column', () => {
  const boxes = inputs().map((i) => i.getBoundingClientRect());
  boxes.slice(1).forEach((b, n) => expect(b.top).toBeGreaterThanOrEqual(boxes[n].bottom));
});
test('phone, date and guests use matching kinds of field', () => {
  expect(screen.getByLabelText(/phone|mobile/i)).toHaveAttribute('type', 'tel');
  expect(screen.getByLabelText(/date|day/i)).toHaveAttribute('type', 'date');
  expect(screen.getByLabelText(/guests|people|party/i)).toHaveAttribute('type', 'number');
});
test('the button says what will happen', () => {
  const b = screen.getByRole('button');
  expect(b.textContent).toMatch(/book|reserve/i);
});
== hint
Change the form's **Direction** to Down. Delete the two fields a restaurant doesn't need.
== hint
Click each remaining field: set **Label** to Visible and pick its **Kind**. Then rename the button.
== why
Seven questions in a grid became five in one column. On a phone, the Kind setting also decides which keyboard appears.
@end

@web html Bring up the right keyboard
A gym's sign-in form treats everything as plain text. Edit `index.html` so phones show a fitting keyboard and can fill in the name, email and phone number for the member. The member number is six digits and may start with 0.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <form>
    <label for="name">Name</label>
    <input id="name" name="name" type="text">

    <label for="email">Email</label>
    <input id="email" name="email" type="text">

    <label for="phone">Mobile number</label>
    <input id="phone" name="phone" type="text">

    <label for="member">Member number</label>
    <input id="member" name="member" type="text">

    <button>Sign in to class</button>
  </form>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
form { display: grid; gap: 4px; max-width: 20rem; }
input { font: inherit; padding: 10px; margin-bottom: 12px; border: 1px solid #7b8794; border-radius: 6px; }
button { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #233147; color: white; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <form>
    <label for="name">Name</label>
    <input id="name" name="name" type="text" autocomplete="name">

    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email">

    <label for="phone">Mobile number</label>
    <input id="phone" name="phone" type="tel" autocomplete="tel">

    <label for="member">Member number</label>
    <input id="member" name="member" type="text" inputmode="numeric">

    <button>Sign in to class</button>
  </form>
</body>
</html>
== wrong index.html | using type="number" for a code made of digits
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <form>
    <label for="name">Name</label>
    <input id="name" name="name" type="text" autocomplete="name">

    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email">

    <label for="phone">Mobile number</label>
    <input id="phone" name="phone" type="tel" autocomplete="tel">

    <label for="member">Member number</label>
    <input id="member" name="member" type="number">

    <button>Sign in to class</button>
  </form>
</body>
</html>
== tests
test('email and phone ask for their own keyboards', () => {
  expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  expect(screen.getByLabelText('Mobile number')).toHaveAttribute('type', 'tel');
});
test('the browser knows what it can fill in', () => {
  expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name');
  expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email');
  expect(screen.getByLabelText('Mobile number').getAttribute('autocomplete')).toMatch(/^tel/);
});
test('the member number gets digit keys and keeps its leading zero', async () => {
  const box = screen.getByLabelText('Member number');
  expect(box).toHaveAttribute('inputmode', 'numeric');
  expect(box.type, 'A code is not a quantity. Keep it as text').toBe('text');
  await user.type(box, '004219');
  expect(box).toHaveValue('004219');
});
== hint
`type="email"` and `type="tel"` change the keyboard. `autocomplete` takes `name`, `email` or `tel`.
== hint
`type="number"` is for quantities. For a code, keep `type="text"` and add `inputmode="numeric"`.
== why
`autocomplete` saves typing, and WCAG asks for it on fields about the user, at level AA. A number field can add arrow controls, and code that reads it as a number turns `004219` into 4219.
@end

## Errors that help

Don't tell someone they're wrong while they're still typing. Check when they've finished: when they leave a field, or when they press the button. Once an error is showing, clear it as soon as the answer is good. Keep everything they typed.

Guidance differs on the first part. Baymard recommends checking as people leave a field. The UK government's design system waits for the button. Both avoid checking mid-word.

@web html Stop shouting at people
This form says "Error" after one letter. In `app.js`, move the first check to a better moment, and on **submit** check every field and move to the first problem. A message that's showing should still clear as soon as the answer is good. In `index.html`, rewrite the messages in the `data-missing` and `data-wrong` attributes.
== file app.js
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];

function check(field) {
  let message = '';
  if (field.value.trim() === '') message = field.dataset.missing;
  else if (!field.checkValidity()) message = field.dataset.wrong;
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

fields.forEach((field) => {
  field.addEventListener('input', () => {
    check(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
});
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <form novalidate>
    <label for="name">Name</label>
    <input id="name" aria-describedby="name-error" data-missing="Error" data-wrong="Error">
    <p class="error" id="name-error"></p>

    <label for="email">Email</label>
    <input id="email" type="email" aria-describedby="email-error" data-missing="Error" data-wrong="Invalid input">
    <p class="error" id="email-error"></p>

    <button>Book viewing</button>
  </form>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
form { display: grid; gap: 4px; max-width: 22rem; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; }
input[aria-invalid="true"] { border: 2px solid #ac312c; }
.error { color: #ac312c; margin: 0 0 12px; min-height: 1.5em; }
button { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #233147; color: white; }
== solve app.js
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];

function check(field) {
  let message = '';
  if (field.value.trim() === '') message = field.dataset.missing;
  else if (!field.checkValidity()) message = field.dataset.wrong;
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

fields.forEach((field) => {
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') check(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  fields.forEach(check);
  form.querySelector('[aria-invalid="true"]')?.focus();
});
== solve index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <form novalidate>
    <label for="name">Name</label>
    <input id="name" aria-describedby="name-error" data-missing="Enter your name" data-wrong="Enter your name">
    <p class="error" id="name-error"></p>

    <label for="email">Email</label>
    <input id="email" type="email" aria-describedby="email-error" data-missing="Enter your email address" data-wrong="Include an @, like sam@example.com">
    <p class="error" id="email-error"></p>

    <button>Book viewing</button>
  </form>
  <script src="app.js"></script>
</body>
</html>
== wrong app.js | adding the submit check but still checking on every keystroke
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];

function check(field) {
  let message = '';
  if (field.value.trim() === '') message = field.dataset.missing;
  else if (!field.checkValidity()) message = field.dataset.wrong;
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

fields.forEach((field) => {
  field.addEventListener('input', () => {
    check(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  fields.forEach(check);
  form.querySelector('[aria-invalid="true"]')?.focus();
});
== tests
const said = (id) => $('#' + id + '-error').textContent.trim();
const press = () => user.click(screen.getByRole('button'));
const helpful = (text) => {
  expect(text.split(/\s+/).length, `"${text}" is too short to help`).toBeGreaterThanOrEqual(3);
  expect(text).not.toMatch(/^error|invalid/i);
};
test('nothing complains while the first answer is being typed', async () => {
  await user.type(screen.getByLabelText('Email'), 'sam');
  expect(said('email')).toBe('');
});
test('pressing the button names what is missing and moves there', async () => {
  await press();
  helpful(said('name'));
  helpful(said('email'));
  expect(screen.getByLabelText('Name')).toHaveFocus();
});
test('a half email gets its own message and is not erased', async () => {
  await user.type(screen.getByLabelText('Name'), 'Sam');
  await user.type(screen.getByLabelText('Email'), 'sam');
  await press();
  helpful(said('email'));
  expect(said('email')).not.toBe($('#email').dataset.missing);
  expect(screen.getByLabelText('Email')).toHaveValue('sam');
  expect(said('name')).toBe('');
});
test('the message goes as soon as the answer is good', async () => {
  await press();
  await user.type(screen.getByLabelText('Name'), 'Sam');
  expect(said('name')).toBe('');
});
== hint
In the `input` listener, only call `check` when the field is already marked: `field.getAttribute('aria-invalid') === 'true'`.
== hint
In the submit listener add `fields.forEach(check);` and then `form.querySelector('[aria-invalid="true"]')?.focus();`.
== hint
Say what to do: "Enter your email address", "Include an @, like sam@example.com".
== why
A good message sits beside its field, says how to fix the problem and doesn't blame anyone. `aria-describedby` makes a screen reader read it with the field.
@end

## Long forms

@quiz A tenancy application needs 30 answers in four topics. What helps most?
+ Split it into short steps by topic, show progress, save each step and let people go back | Right. Each screen is a small job, and a mistake or a lost signal costs one step, not thirty answers.
- Show all 30 fields in three columns, so it looks shorter | It looks denser and people miss fields. The work is the same.
- Put each topic in a tab, with the submit button on the last one | Tabs look optional, so people skip them and can't tell what's left.
- Disable the Next button until everything on the step is valid | A greyed button doesn't say what's wrong. Let them press it and explain.
== why
The UK government's services often go further and ask one thing per page. Whatever the step size, never ask for the same answer twice.
@end

@ask
? Should I use a red asterisk for required fields?
It's widely understood if you explain it. A clearer habit is to ask mostly for required things and write "(optional)" on the rest.
? Is it enough to add `required` and `type="email"`?
The browser's built-in checks are a good start. Its messages differ between browsers and you can't place them, so many teams write their own. The server must check everything again in any case.
? Should the form stop people pasting?
No. Pasting and password managers prevent mistakes. Blocking them on a password field gets in the way of long, random passwords, and WCAG's rules on signing in expect pasting to work.
@end

@card Why not use placeholder text as the label? :: It vanishes when typing starts, so people can't check what the field was for.
@card Which input suits a six digit code? :: `type="text"` with `inputmode="numeric"`, so leading zeros survive.
@card When should a form show its first error for a field? :: After they've finished: on leaving the field or on submit, never mid-word.
