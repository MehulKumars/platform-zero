---
kind: challenge
title: Sign-up form
pitch: Validation that waits until it's useful, a password checklist that ticks itself and focus that lands on the problem.
line: dom
kit: html
level: 2
hours: 1
skills: forms, validation timing, focus, accessibility
needs: dom/live-forms
stretch: The server says the email is already taken. Show that without clearing the form; Add a show password button that keeps the cursor where it was
---
"People give up on our allotment waiting list at the sign-up form," says Dara, who runs it. "It shouts in red after the first letter, or says nothing until the very end. Tell them what's wrong when they can do something about it, and not before."

@start
== file app.js
const form = document.querySelector('#signup');
const email = document.querySelector('#email');
const password = document.querySelector('#password');

form.addEventListener('submit', (event) => {
  event.preventDefault();
});
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Join the waiting list</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Join the waiting list</h1>
    <form id="signup" novalidate>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email">
      <p id="email-error" class="error"></p>

      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="new-password" aria-describedby="rules">
      <ul id="rules">
        <li data-rule="length" data-met="false">At least 8 characters</li>
        <li data-rule="number" data-met="false">A number</li>
        <li data-rule="capital" data-met="false">A capital letter</li>
      </ul>
      <p id="password-error" class="error"></p>

      <button>Create account</button>
    </form>
    <p id="done" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 24rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
label { display: block; margin-top: 1rem; font-weight: 600; }
input { box-sizing: border-box; width: 100%; padding: 0.6rem 0.75rem; font: inherit; border: 1px solid #7b8794; border-radius: 8px; }
input[aria-invalid="true"] { border: 2px solid #b42318; }
.error { margin: 0.25rem 0 0; color: #b42318; }
#rules { list-style: none; margin: 0.5rem 0 0; padding: 0; color: #52606d; }
#rules li::before { content: "○ "; }
#rules li[data-met="true"] { color: #1d6b4f; }
#rules li[data-met="true"]::before { content: "✓ "; }
button { margin-top: 1.5rem; width: 100%; padding: 0.7rem; font: inherit; font-weight: 600; color: #fff; background: #2f6f62; border: 0; border-radius: 8px; cursor: pointer; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
#done { font-weight: 600; color: #1d6b4f; }
@end

@milestone Validate at the right moment
The HTML is ready. Write `app.js`.

- **Password rules.** While typing, each item in the list has `data-met="true"` or `"false"`.
- **Email errors** go in `#email-error`. Nothing appears while someone types for the first time. It appears when they leave the field with a bad address. Once it shows, it goes away the moment the address is good.
- **The password error** also goes as soon as all three rules are met.
- **Empty fields** stay quiet when someone only tabs past them.
- **Submitting** shows every problem (`#password-error` for a password that misses a rule), and moves focus to the first field with one.
- A field with an error has `aria-invalid="true"`, and its `aria-describedby` includes the id of its error. The password keeps `rules` in there too.
- When all is well, `#done` says `Account created for ` and the email.
== tests
const email = () => screen.getByLabelText('Email');
const password = () => screen.getByLabelText('Password');
const submit = () => screen.getByRole('button', { name: 'Create account' });
const shown = (id) => {
  const el = document.getElementById(id);
  return el && el.checkVisibility() ? el.textContent.trim() : '';
};
const met = () => ['length', 'number', 'capital'].map((r) => $('[data-rule="' + r + '"]').dataset.met);
const describes = (input) => (input.getAttribute('aria-describedby') || '').split(/\s+/);
test('the password rules tick off as you type', async () => {
  expect(met()).toEqual(['false', 'false', 'false']);
  await user.type(password(), 'abc1');
  expect(met()).toEqual(['false', 'true', 'false']);
  await user.type(password(), 'Defgh');
  expect(met()).toEqual(['true', 'true', 'true']);
  await user.clear(password());
  expect(met()).toEqual(['false', 'false', 'false']);
});
test('nothing is flagged while the email is first being typed', async () => {
  await user.type(email(), 'ana@');
  expect(shown('email-error')).toBe('');
  expect(email()).not.toHaveAttribute('aria-invalid', 'true');
});
test('leaving the field with a bad address explains it', async () => {
  await user.type(email(), 'ana@');
  await user.tab();
  expect(shown('email-error').length).toBeGreaterThan(5);
  expect(email()).toHaveAttribute('aria-invalid', 'true');
  expect(describes(email())).toContain('email-error');
});
test('the error goes as soon as the address is good', async () => {
  await user.type(email(), 'ana@');
  await user.tab();
  await user.type(email(), 'example.com');
  expect(shown('email-error')).toBe('');
  expect(email()).not.toHaveAttribute('aria-invalid', 'true');
});
test('tabbing past empty fields says nothing', async () => {
  email().focus();
  await user.tab();
  await user.tab();
  expect(shown('email-error')).toBe('');
  expect(shown('password-error')).toBe('');
});
test('submitting an empty form shows both problems and focuses Email', async () => {
  await user.click(submit());
  expect(shown('email-error').length).toBeGreaterThan(5);
  expect(shown('password-error').length).toBeGreaterThan(5);
  expect(email()).toHaveFocus();
  expect(describes(password())).toContain('password-error');
  expect(describes(password())).toContain('rules');
  expect($('#done').textContent.trim()).toBe('');
});
test('with a good email, focus goes to the weak password', async () => {
  await user.type(email(), 'ana@example.com');
  await user.type(password(), 'abc');
  await user.click(submit());
  expect(password()).toHaveFocus();
  expect(password()).toHaveAttribute('aria-invalid', 'true');
});
test('a complete form creates the account', async () => {
  await user.click(submit());
  await user.type(email(), 'ana@example.com');
  await user.type(password(), 'Runnerbean7');
  expect(shown('password-error')).toBe('');
  await user.click(submit());
  expect($('#done')).toHaveTextContent('Account created for ana@example.com');
  expect(shown('email-error')).toBe('');
});
== hint
Write one function per field that returns a message, or `''` when the value is fine. Write one `show(input, message)` that sets the text and `aria-invalid`.
== hint
Listen for `blur` to show the first error (only if the field isn't empty). On `input`, update the error only when the field already has `aria-invalid="true"`.
== hint
On submit, call `show` for both fields, then `form.querySelector('[aria-invalid="true"]')?.focus()`. An input's `validity.valid` checks the email format for you.
== solve app.js
const form = document.querySelector('#signup');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const done = document.querySelector('#done');

const rules = {
  length: (value) => value.length >= 8,
  number: (value) => /\d/.test(value),
  capital: (value) => /\p{Lu}/u.test(value),
};

const checks = new Map([
  [email, () => {
    if (email.value === '') return 'Enter your email address.';
    return email.validity.valid ? '' : 'Enter an email like name@example.com.';
  }],
  [password, () => (Object.values(rules).every((ok) => ok(password.value))
    ? ''
    : 'Your password needs to meet all three rules.')],
]);

function show(input, message) {
  const error = document.getElementById(input.id + '-error');
  error.textContent = message;
  input.setAttribute('aria-invalid', String(message !== ''));
  const ids = input === password ? ['rules'] : [];
  if (message) ids.push(error.id);
  input.setAttribute('aria-describedby', ids.join(' '));
}

const flagged = (input) => input.getAttribute('aria-invalid') === 'true';

for (const [input, check] of checks) {
  input.addEventListener('input', () => {
    done.textContent = '';
    if (flagged(input)) show(input, check());
  });
}

email.addEventListener('blur', () => {
  if (email.value !== '') show(email, checks.get(email)());
});

password.addEventListener('input', () => {
  for (const item of document.querySelectorAll('[data-rule]')) {
    item.dataset.met = rules[item.dataset.rule](password.value);
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const [input, check] of checks) show(input, check());
  const first = form.querySelector('[aria-invalid="true"]');
  if (first) first.focus();
  else done.textContent = 'Account created for ' + email.value;
});
== wrong app.js | validating on every keystroke, so the form complains before anyone has finished typing
const form = document.querySelector('#signup');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const done = document.querySelector('#done');
const rules = { length: (v) => v.length >= 8, number: (v) => /\d/.test(v), capital: (v) => /[A-Z]/.test(v) };

function show(input, message) {
  document.getElementById(input.id + '-error').textContent = message;
  input.setAttribute('aria-invalid', String(message !== ''));
  input.setAttribute('aria-describedby', (input === password ? 'rules ' : '') + input.id + '-error');
}
const checkEmail = () => show(email, email.value && email.validity.valid ? '' : 'Enter an email like name@example.com.');
const checkPassword = () => show(password, Object.values(rules).every((ok) => ok(password.value)) ? '' : 'Your password needs to meet all three rules.');

email.addEventListener('input', checkEmail);
password.addEventListener('input', () => {
  for (const item of document.querySelectorAll('[data-rule]')) item.dataset.met = rules[item.dataset.rule](password.value);
  checkPassword();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  checkEmail();
  checkPassword();
  const first = form.querySelector('[aria-invalid="true"]');
  if (first) first.focus();
  else done.textContent = 'Account created for ' + email.value;
});
== wrong app.js | showing the errors on submit but leaving focus on the button
const form = document.querySelector('#signup');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const done = document.querySelector('#done');
const rules = { length: (v) => v.length >= 8, number: (v) => /\d/.test(v), capital: (v) => /[A-Z]/.test(v) };
const emailProblem = () => (email.value && email.validity.valid ? '' : 'Enter an email like name@example.com.');
const passwordProblem = () => (Object.values(rules).every((ok) => ok(password.value)) ? '' : 'Your password needs to meet all three rules.');

function show(input, message) {
  document.getElementById(input.id + '-error').textContent = message;
  input.setAttribute('aria-invalid', String(message !== ''));
  input.setAttribute('aria-describedby', (input === password ? 'rules ' : '') + input.id + '-error');
}
email.addEventListener('blur', () => { if (email.value) show(email, emailProblem()); });
email.addEventListener('input', () => { if (email.getAttribute('aria-invalid') === 'true') show(email, emailProblem()); });
password.addEventListener('input', () => {
  for (const item of document.querySelectorAll('[data-rule]')) item.dataset.met = rules[item.dataset.rule](password.value);
  if (password.getAttribute('aria-invalid') === 'true') show(password, passwordProblem());
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  show(email, emailProblem());
  show(password, passwordProblem());
  if (!emailProblem() && !passwordProblem()) done.textContent = 'Account created for ' + email.value;
});
== why
An interviewer watches **when** you speak, more than what your pattern matches. Late enough not to interrupt, soon enough to help, and quiet the moment it's fixed. Then they press submit on an empty form and look for where focus went. `novalidate` turns off the browser's own pop-ups so yours can do the job, and the server still has to check everything again.
@end
