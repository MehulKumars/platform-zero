---
title: Forms people finish
goal: Build short, labelled, one column forms that accept how people type and explain errors.
min: 30
needs: ux/states
---
A form is where someone has to do work for you: book, pay, apply, sign up. Each field costs some typing, and some of them cost doubt too. "Why do they want my date of birth?" is the kind of question that makes people stop.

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
Every field needs someone who uses the answer. If you can't name them, or nothing breaks without it, cut the field.
@end

@walk text A dentist's booking form, from 12 fields to 5
The practice's old form asks: title, first name, last name, date of birth, home address, email, email again, phone, preferred day, reason for visit, insurer, and how they heard of the practice.
== step
| fields = 12
Start by writing, beside each field, who uses the answer and when. Do this with the person at the desk, who knows.
== step
| fields = 9
| cut = title, email again, heard of us
Nobody uses the title. Typing an email twice mostly gets the same typo pasted twice. "Heard of us" serves marketing, so it moves to after the booking.
== step
| fields = 7
| later = address, insurer
| ask: Where should the address and insurer go? :: to the first visit, or after booking | to the top of the form | into optional fields that stay
They're needed for treatment and billing, not for holding a time. An optional field still has to be read and decided about.
== step
| fields = 6
| merged = first name + last name -> full name
One "Full name" box fits people with one name or with four.
== step
| fields = 5
| kept = full name, date of birth, phone, preferred day, reason
Email goes, because this practice confirms by text. Date of birth **stays**: the desk uses it to find the right patient record. The test is who uses it, not how personal it feels, so say why next to the field.
@end

## One column, visible labels

Put fields in **one column**, so there's only one way through. In usability testing by Baymard, a research firm, forms with several columns led to skipped and misread fields. Two or three short parts of one thing, such as a card's expiry date and security code, can share a line.

Every field needs a **label** that stays visible, above the box. **Placeholder** text, the grey words inside a box, disappears on the first keystroke, and then nobody can check what they were asked. A short hint goes under the label, where it's read before typing. Let the width of a box suggest the length of the answer: narrow for a postcode, wide for an email address.

Mostly ask for things you require, and write "(optional)" on the rest. If you mark required fields with an asterisk, say what the asterisk means.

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

@rule Does this field stay?
Keep a field only if all three are true:

1. You use the answer to do what the person came for, or a law makes you ask.
2. You can't find the answer yourself, from their account, the postcode or an earlier step.
3. You need it now, not after they've booked.

A field that fails one of these goes. If it's useful to some people and needed by none, it can stay as "(optional)".
@end

@why Why the label stays outside the box
Placeholder text looks like it saves a line. It costs three things. The words are gone as soon as someone types, so a person who was interrupted can't see what the box was for. Pale grey text is hard to read, and dark text looks like an answer that's already filled in. And a label can be clicked to put the cursor in its box, which gives people with unsteady hands a bigger target. HTML has a separate `label` element for all of that. `placeholder` was only meant for a short example of the format.
@end

## Tell the browser what a field is

Three attributes do a lot of work. `type` says what sort of value it is and adds built-in checks. `inputmode` chooses the on-screen keyboard without changing the value. `autocomplete` names what's asked, such as `name`, `email` or `postal-code`, so the browser can fill it in.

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
`autocomplete` saves typing, and WCAG, the web accessibility standard, asks for it on fields about the user. A number field can add arrow controls, and code that reads it as a number turns `004219` into 4219.
@end

## Accept how people write

People type the same phone number as `07700 900123`, `07700-900-123` or `+44 (7700) 900123`. A form that rejects spaces is making the person do the computer's work. An old rule of network software, known as Postel's law, fits here: be liberal in what you accept and strict in what you send on. Accept the spaces, then **normalise**, meaning turn every version into one form before storing it.

@code js Clean up a phone number
Finish `normalisePhone(text)`. Remove spaces, dashes, dots and brackets. What's left must be 7 to 15 digits, optionally with one `+` in front. Return the cleaned string, or `null` if it isn't a phone number.
== starter
function normalisePhone(text) {
  return text;
}
== solution
function normalisePhone(text) {
  const cleaned = text.replace(/[\s\-.()]/g, "");
  return /^\+?\d{7,15}$/.test(cleaned) ? cleaned : null;
}
== tests
check("spaces", normalisePhone("07700 900123"), "07700900123");
check("dashes and dots", normalisePhone("555-010.4477"), "5550104477");
check("a country code keeps its plus", normalisePhone("+44 (7700) 900123"), "+447700900123");
check("letters are not dropped in silence", normalisePhone("0770O 900123"), null);
check("too short", normalisePhone("12345"), null);
check("a plus in the middle", normalisePhone("077+00900123"), null);
== hint
First remove only the characters people use for spacing. Then test what's left.
== hint
`/[\s\-.()]/g` matches the spacing characters. `/^\+?\d{7,15}$/` describes a good result.
== wrong
function normalisePhone(text) {
  const cleaned = text.replace(/\D/g, "");
  return cleaned.length >= 7 && cleaned.length <= 15 ? cleaned : null;
}
== why
Deleting everything that isn't a digit loses the `+`, and turns a mistyped letter O into a different number that looks fine. Forgive formatting, and report mistakes.
@end

Names, addresses and dates vary more than any one country's habits. Some people have one name. Some addresses have no street number or postcode. `03/04` is March in one place and April in another, so show the order you expect, or use a date picker or separate labelled boxes.

@spot js A user called Siân O'Connor can't get past this. Which line?
== code
const name = form.elements.fullName.value.trim();  ~~ Removing spaces at the two ends is safe.
if (!name) showError("Enter your name");  ~~ A required field that's empty needs a message.
else if (!/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(name)) showError("Invalid name"); //!!
else save(name);  ~~ Stores what was typed.
== why
The pattern demands exactly two words of the letters a to z. It rejects `â`, the apostrophe, one-word names and three-word names. There's no pattern that fits every name, so check only that something was typed.
@end

## Errors that help

Don't tell someone they're wrong while they're still typing. **Validation**, checking the answers, can happen when they leave a field or when they press the button. Guidance differs: Baymard recommends checking on leaving a field, and the UK government's design system waits for the button. Both avoid marking a half-typed answer as wrong.

Here is one message, improved twice:

| Version | What's wrong with it |
|---|---|
| "Invalid input" | which field, and why? |
| "Date must match DD/MM/YYYY" | names the rule in a code, and doesn't say what was typed wrongly |
| "Add the year, for example 14/03/2027" | says what to do, about what's missing |

Put the message beside its field. Once it's showing, clear it as soon as the answer is good, and keep everything they typed. In HTML, `aria-invalid="true"` marks the field as wrong, and `aria-describedby` points at the message, so that a screen reader reads it with the field.

@web html Stop shouting at people
This form calls an email address invalid after one letter. In `app.js`, move the first check to a better moment, and on **submit** check every field and move to the first problem. A message that's showing should still clear as soon as the answer is good. In `index.html`, rewrite the messages in the `data-missing` and `data-wrong` attributes.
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
A good message sits beside its field, says how to fix the problem and doesn't blame anyone.
@end

On a long form, an error can be far off screen. An **error summary** is a box at the top that lists every problem as a link to its field. When you press submit, focus moves to the box, so a screen reader reads it and a keyboard user is already there.

@web html Add an error summary
The fields below already show their own messages. Make `app.js` also fill `#summary` when something is wrong: one link for each problem, with the same words as the message, pointing at the field. Unhide the box, focus it, and make each link focus its field. Hide it when the form is good.
== file app.js
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];
const summary = document.getElementById('summary');
const list = summary.querySelector('ul');

function check(field) {
  const message = field.value.trim() === '' ? field.dataset.missing : '';
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  return message;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  fields.forEach(check);
});
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <div id="summary" tabindex="-1" hidden>
    <h2>There is a problem</h2>
    <ul></ul>
  </div>
  <h1>Apply for an allotment</h1>
  <form novalidate>
    <label for="name">Full name</label>
    <p class="error" id="name-error"></p>
    <input id="name" aria-describedby="name-error" data-missing="Enter your full name">

    <label for="street">Street address</label>
    <p class="error" id="street-error"></p>
    <input id="street" aria-describedby="street-error" data-missing="Enter your street address">

    <label for="phone">Phone number</label>
    <p class="error" id="phone-error"></p>
    <input id="phone" type="tel" aria-describedby="phone-error" data-missing="Enter a phone number">

    <button>Send application</button>
  </form>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; max-width: 24rem; }
form { display: grid; gap: 4px; }
input { font: inherit; padding: 10px; margin-bottom: 14px; border: 1px solid #7b8794; border-radius: 6px; }
input[aria-invalid="true"] { border: 2px solid #ac312c; }
.error { color: #ac312c; margin: 0; }
#summary { border: 3px solid #ac312c; padding: 0 16px; margin-bottom: 20px; }
button { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #233147; color: white; }
== solve app.js
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];
const summary = document.getElementById('summary');
const list = summary.querySelector('ul');

function check(field) {
  const message = field.value.trim() === '' ? field.dataset.missing : '';
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  return message;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  list.replaceChildren();
  for (const field of fields) {
    const message = check(field);
    if (!message) continue;
    const link = document.createElement('a');
    link.href = '#' + field.id;
    link.textContent = message;
    link.addEventListener('click', (click) => {
      click.preventDefault();
      field.focus();
    });
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  summary.hidden = list.children.length === 0;
  if (!summary.hidden) summary.focus();
});
== wrong app.js | adding to the list on every submit without emptying it first
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input')];
const summary = document.getElementById('summary');
const list = summary.querySelector('ul');

function check(field) {
  const message = field.value.trim() === '' ? field.dataset.missing : '';
  document.getElementById(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  return message;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const field of fields) {
    const message = check(field);
    if (!message) continue;
    const link = document.createElement('a');
    link.href = '#' + field.id;
    link.textContent = message;
    link.addEventListener('click', (click) => {
      click.preventDefault();
      field.focus();
    });
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  summary.hidden = list.children.length === 0;
  if (!summary.hidden) summary.focus();
});
== tests
const send = () => user.click(screen.getByRole('button', { name: 'Send application' }));
const links = () => $$('#summary a');
test('a failed send shows a summary and moves focus to it', async () => {
  await send();
  expect($('#summary').hidden).toBe(false);
  expect($('#summary')).toHaveFocus();
  expect(links()).toHaveLength(3);
});
test('each line matches its field message and leads to the field', async () => {
  await user.type(screen.getByLabelText('Full name'), 'Ada Obi');
  await send();
  expect(links().map((a) => a.textContent)).toEqual(['Enter your street address', 'Enter a phone number']);
  await user.click(links()[1]);
  expect(screen.getByLabelText('Phone number')).toHaveFocus();
});
test('a second try lists only what is still wrong', async () => {
  await send();
  await user.type(screen.getByLabelText('Full name'), 'Ada Obi');
  await send();
  expect(links()).toHaveLength(2);
});
test('a good form has no summary', async () => {
  await send();
  await user.type(screen.getByLabelText('Full name'), 'Ada Obi');
  await user.type(screen.getByLabelText('Street address'), '4 Mill Lane');
  await user.type(screen.getByLabelText('Phone number'), '07700 900123');
  await send();
  expect($('#summary').hidden).toBe(true);
});
== hint
`check` returns the message. Build an `a` for each one that isn't empty, inside an `li`.
== hint
Start the submit handler with `list.replaceChildren()`. At the end set `summary.hidden` and call `summary.focus()` when it's showing.
== hint
For the link: `link.href = '#' + field.id`, and in its click listener call `preventDefault()` and `field.focus()`.
== why
The summary tells people how many problems there are and takes them to each one. Using the same words in both places lets them recognise where they've landed.
@end

Checks in the browser are there to help the person. Anyone can get around them, so the server has to check everything again.

@inspect A sign-up page that fights back
Click the four things that stop or slow people.
== html
<form>
  <h3>Create an account</h3>
  <label class="req">Email * <input value="ana@example.com"></label>
  <label>Password * <input type="password"></label>
  <p class="paste">For security, pasting is turned off.</p>
  <input class="ph" placeholder="Town">
  <button type="button" class="off" disabled>Create account</button>
</form>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; display: block; padding: 16px; }
form { display: grid; gap: 8px; max-width: 18rem; }
h3 { margin: 0; }
label { display: grid; gap: 2px; }
input { font: inherit; padding: 8px; border: 1px solid #7b8794; border-radius: 6px; }
.paste { margin: 0; font-size: 13px; color: #556070; }
button { font: inherit; padding: 10px; border: 0; border-radius: 8px; background: #e2e6ec; color: #8a93a0; }
== issues
.req :: An asterisk that nothing explains | Write what it means once, or drop it and mark the optional fields in words.
.paste :: Pasting is blocked | It stops password managers and pushes people to short passwords. WCAG's rules on signing in expect pasting and filling in to work.
.ph :: A placeholder instead of a label | As soon as someone types, the question is gone. Put "Town" above the box.
.off :: A submit button that's greyed out | Nobody can tell what's missing. Let them press it, then say what to fix.
== why
Each of these was added to prevent bad input. Each one also prevents good input.
@end

## Long forms

Split a long form into steps by topic. Show which step this is, save each one, let people go back, and end with a page where they can review and change their answers.

@quiz Step 1 of a holiday booking asked for the lead traveller's name and email. Step 3 needs contact details for the invoice. Under WCAG's rule on repeated entry, what should step 3 do?
+ Fill in the name and email already given, or offer them to select | Right. Information given once in a process shouldn't have to be typed again.
- Ask again, so the person can confirm their email is right | Confirming is for the review page. Retyping adds work and new typos.
- Leave the fields empty, because the browser's autocomplete will handle it | Not everyone has autocomplete set up. The form itself has to supply or offer the values.
== why
This is success criterion 3.3.7. There are exceptions, such as typing a new password twice for security, or when the earlier answer is no longer valid.
@end

@ask
? Is it enough to add `required` and `type="email"`?
The browser's built-in checks are a start. Its messages differ between browsers and you can't place them, so many teams write their own. The server checks again in any case.
? Should every form ask one thing per page?
The UK government's services often do, and it suits people who are unsure or on a phone. For a form that experts fill in all day, one dense page can be quicker. Test with the people who'll use it.
@end

@card Why not use placeholder text as the label? :: It vanishes when typing starts, so people can't check what the field was for.
@card Which input suits a six digit code? :: `type="text"` with `inputmode="numeric"`, so leading zeros survive.
@card When should a form show its first error for a field? :: After the person has finished: on leaving the field or on submit, never mid-word.
@card What should a form do with spaces and dashes in a phone number? :: Accept them and remove them itself.
