---
title: Forms that answer back
goal: Check a form as people fill it in, and tell them what to fix at the right moment.
min: 30
v: 2
needs: dom/events, web/form-fields
checkpoint: yes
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

A form that does it right stays quiet while someone types, speaks clearly once something is wrong, and can't be sent twice by accident.

## The browser already checks a lot

Attributes such as `required`, `type="email"` and `minlength` set rules. Every field then has a `validity` object that says which rules it breaks.

@anatomy js Asking a field what's wrong
const field = document.querySelector("#email");
console.log(field.validity.valid, field.validationMessage);
== part validity :: Report | One true or false flag for each kind of problem.
== part valid :: All clear | `true` when no flag is set.
== part validationMessage :: In words | The browser's own sentence about the problem.
@end

@rule The flags you'll meet
| Flag | True when | Rule comes from |
|---|---|---|
| `valueMissing` | a required field is empty | `required` |
| `typeMismatch` | it isn't the right kind of text | `type="email"` |
| `patternMismatch` | it doesn't match the pattern | `pattern` |
| `tooShort`, `tooLong` | too little or too much was typed | `minlength`, `maxlength` |
| `rangeUnderflow`, `rangeOverflow` | the number is out of range | `min`, `max` |
| `customError` | your code said it's wrong | `setCustomValidity` |
@end

The length flags only judge what a **person** typed. Try it: type `ab` yourself, then let the button put the same two letters there.

@demo html Ask a field what's wrong
Type `ab` in the box yourself and watch the console. Then press the button, which puts the same two letters there.
== file index.html
<label>Nickname <input id="nick" minlength="5" required></label>
<button id="fill">Fill in "ab" by script</button>
<script src="app.js"></script>
== file app.js
const nick = document.querySelector('#nick');
const report = () => console.log('tooShort', nick.validity.tooShort, '| valueMissing', nick.validity.valueMissing);

nick.addEventListener('input', report);
document.querySelector('#fill').addEventListener('click', () => {
  nick.value = 'ab';
  report();
});
== tests
test('a short value set by script is not flagged', async () => {
  await user.click(screen.getByRole('button'));
  expect($('#nick').value).toBe('ab');
  expect(logs()).toContain('tooShort false | valueMissing false');
});
== why
The same two letters are too short when you type them, and pass when a script sets them. If your code fills fields from saved data, check lengths yourself.
@end

### Show your own words

`checkValidity()` returns `true` or `false` for a field or a whole form. `reportValidity()` also shows the browser's pop-up bubble.

Bubbles show one problem at a time and are hard to style. Add `novalidate` to the form and they stop appearing on submit. The rules and `validity` keep working.

## When to speak

Being told you're wrong before you've finished is annoying. Watch one field while someone types an address.

@walk text One email field, from first key to fixed
The message appears late and leaves early.
== step
| typed = s
| message = none
`s` isn't an email address yet, but they've only started. Stay quiet.
== step
| typed = sam@
| message = none
Still typing. An `input` listener that shows errors would have been shouting since the first key.
== step
| typed = sam@
| message = Enter an email like sam@example.com.
They moved to the next field. A `change` event says they've committed this value, so now check it.
== step
| ask: They come back and type more. When should the message go? :: As soon as the value is valid | When they leave the box again | When they press Book
| typed = sam@example.com
| message = none
Once a field shows an error, recheck it on every `input`, so the message leaves the moment the problem does.
@end

@pic Late to appear, quick to leave
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="130" height="60" rx="10"/>
  <text x="75" y="55">typing</text>
  <rect class="bad" x="165" y="20" width="130" height="60" rx="10"/>
  <text x="230" y="55">left the box</text>
  <rect class="good" x="320" y="20" width="130" height="60" rx="10"/>
  <text x="385" y="55">fixing it</text>
  <path d="M140 50h17M295 50h17"/>
  <path class="solid" d="M153 42l12 8-12 8z"/>
  <path class="solid" d="M308 42l12 8-12 8z"/>
  <text class="soft" x="75" y="110">say nothing</text>
  <text class="soft" x="230" y="110">check now</text>
  <text class="soft" x="385" y="110">check every key</text>
  <text class="code" x="230" y="150">change</text>
  <text class="code" x="385" y="150">input</text>
</svg>
== alt
While typing, say nothing. When the person leaves the box, check it on change. While they fix an error, check on every input.
@end

For a text box, `input` fires on every change. `change` fires once the person has committed the value, for example by leaving the field.

`aria-invalid="true"` tells a screen reader that a field is wrong. `aria-describedby` points at the message, so both are read together. A paragraph with `role="status"` is read out when its words change.

@web html Say what's wrong, at the right time
Put messages in each field's `<small>` and set `aria-invalid="true"` or `"false"` on the field. Stay quiet during a first try. Check a field on `change`, and recheck a field that's marked invalid on every `input`. Pressing **Book** checks everything and focuses the **first** bad field. If all is well, write **Booked** in `#done`.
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

for (const input of fields) {
  input.addEventListener('change', () => check(input));
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') check(input);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const bad = fields.filter((input) => !check(input));
  document.querySelector('#done').textContent = bad.length ? '' : 'Booked';
  bad[0]?.focus();
});
== wrong app.js | checking on every key, so the error shows while they're still typing
const form = document.querySelector('#booking');
const fields = [...form.querySelectorAll('input')];
const words = { name: 'Enter your name.', email: 'Enter an email like sam@example.com.' };
function check(input) {
  const ok = input.validity.valid;
  input.setAttribute('aria-invalid', String(!ok));
  document.querySelector(`#${input.name}-error`).textContent = ok ? '' : words[input.name];
  return ok;
}
for (const input of fields) input.addEventListener('input', () => check(input));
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
function check(input) {
  const ok = input.validity.valid;
  input.setAttribute('aria-invalid', String(!ok));
  document.querySelector(`#${input.name}-error`).textContent = ok ? '' : words[input.name];
  return ok;
}
for (const input of fields) {
  input.addEventListener('change', () => check(input));
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') check(input);
  });
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const bad = fields.find((input) => !check(input));
  document.querySelector('#done').textContent = bad ? '' : 'Booked';
  bad?.focus();
});
== tests
const email = () => $('[name=email]');
test('no error while a first answer is being typed', async () => {
  await user.type(email(), 'sam@');
  expect($('#email-error').textContent).toBe('');
});
test('leaving the field checks it, and fixing it clears the message at once', async () => {
  await user.type(email(), 'sam@');
  await user.click($('[name=name]'));
  expect($('#email-error').textContent.trim()).not.toBe('');
  expect(email()).toHaveAttribute('aria-invalid', 'true');
  await user.type(email(), 'example.com');
  expect($('#email-error').textContent).toBe('');
});
test('Book names every problem and goes to the first', async () => {
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect($('#name-error').textContent.trim()).not.toBe('');
  expect($('#email-error').textContent.trim()).not.toBe('');
  expect($('[name=name]')).toHaveFocus();
});
test('a good form is booked', async () => {
  await user.type($('[name=name]'), 'Sam');
  await user.type(email(), 'sam@example.com');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect($('#done')).toHaveTextContent('Booked');
});
== hint
Write one function, `check(input)`, that sets the attribute and the message, and returns whether the field is fine.
== hint
Give each field two listeners. `change` calls `check`. `input` calls it only if the field's `aria-invalid` is already `'true'`.
== hint
On submit, `fields.filter((input) => !check(input))` checks every field and keeps the bad ones. Then `bad[0]?.focus()`.
== why
`aria-invalid` tells a screen reader the field is wrong, and `aria-describedby` ties the message to it, so the message is read when the cursor lands there.
@end

## Rules of your own

The browser can't know that your clinic is closed on Sundays. `setCustomValidity` marks a field as wrong for your reason.

@anatomy js Adding a rule and taking it back
date.setCustomValidity("We are closed on Sundays.");
date.setCustomValidity("");
== part "We are closed on Sundays." :: Wrong | The field is now invalid, with this message.
== part "" :: Fine again | An empty string is the only way to clear it.
@end

A custom message stays until you change it. So set it every time you check, either to the words or to `''`.

The exercise reads a date with `new Date(date.value).getUTCDay()`, which gives 0 for a Sunday.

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

## Reading and sending the whole form

`new FormData(form)` collects what the form would send: each field that has a `name`, and checkboxes and radios only when ticked. It's a list of name and value pairs, so a name can appear twice.

@walk js Two ticked boxes with the same name
The data is built by hand here, as two ticked boxes named `extra` would build it. `Object.fromEntries` turns pairs into an object.
== code
const data = new FormData();
data.append('extra', 'olives');
data.append('extra', 'basil');
const plain = Object.fromEntries(data);
console.log(plain.extra);
console.log(data.getAll('extra').join(', '));
== step 2 3
| row pairs: extra=olives | extra=basil
Both pairs are kept, in order.
== step 4
| plain = extra: basil
| ask: Why is only basil left? :: each pair writes the same property | the object sorts its keys | FormData drops olives
Making the object writes `extra = 'olives'`, then `extra = 'basil'` over it.
== step 5
| out: basil
The first topping is gone from the object.
== step 6
| out: olives, basil
`getAll` returns every value for the name, as an array. `get` would give only the first.
@end

@web html Keep every topping
The order summary loses toppings. Make `#out` show `JSON.stringify` of an object with `size` (a string) and `extras` (always an array, even with none or one).
== file app.js
document.querySelector('#pizza').addEventListener('submit', (event) => {
  event.preventDefault();
  const order = Object.fromEntries(new FormData(event.target));
  document.querySelector('#out').textContent = JSON.stringify(order);
});
== file index.html
<form id="pizza">
  <label><input type="radio" name="size" value="small" checked> Small</label>
  <label><input type="radio" name="size" value="large"> Large</label>
  <label><input type="checkbox" name="extra" value="olives"> Olives</label>
  <label><input type="checkbox" name="extra" value="basil"> Basil</label>
  <button>Order</button>
</form>
<p id="out"></p>
<script src="app.js"></script>
== solve app.js
document.querySelector('#pizza').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const order = { size: data.get('size'), extras: data.getAll('extra') };
  document.querySelector('#out').textContent = JSON.stringify(order);
});
== wrong app.js | using get, which gives one value
document.querySelector('#pizza').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const order = { size: data.get('size'), extras: [data.get('extra')] };
  document.querySelector('#out').textContent = JSON.stringify(order);
});
== tests
const out = () => JSON.parse($('#out').textContent);
const order = () => user.click(screen.getByRole('button'));
test('two toppings are both there', async () => {
  await user.click(screen.getByLabelText('Olives'));
  await user.click(screen.getByLabelText('Basil'));
  await order();
  expect(out()).toEqual({ size: 'small', extras: ['olives', 'basil'] });
});
test('no toppings gives an empty array', async () => {
  await user.click(screen.getByLabelText('Large'));
  await order();
  expect(out()).toEqual({ size: 'large', extras: [] });
});
== hint
`data.get(name)` for the one size, `data.getAll(name)` for the toppings.
== hint
`{ size: data.get('size'), extras: data.getAll('extra') }`
== why
`getAll` gives an array for zero, one or many, so the code that reads the order never has to ask which it got.
@end

### Sending from code

A person presses the button, the browser checks, and a `submit` event fires. From code there are two methods, and they behave very differently.

| | Checks first | Fires `submit` |
|---|---|---|
| `form.requestSubmit()` | yes, unless `novalidate` | yes |
| `form.submit()` | no | no |

@quiz A script calls `form.submit()` on a form whose `submit` listener calls `preventDefault()` and sends with `fetch`. What happens?
+ The browser sends the form itself and loads a new page | Right. No `submit` event fires, so your listener never gets the chance to stop it.
- The listener runs and sends with `fetch` | That's what `requestSubmit()` does.
- Nothing, because the form is invalid | `submit()` doesn't check validity at all.
@end

## The bakery order

This one puts it all together. While the request is on its way the form is **pending**: disable the button and change its words, so a nervous second click doesn't send twice.

@flow One press of the button
== between Person | Page | Server
== steps
1 > 2 presses Send order
2 . checks every field
2 > 3 POST, button disabled
3 > 2 order number
2 > 1 "Order 1 received"
@end

On a long form, add an **error summary**: a list at the top that names every problem, with a link to each field.

### Tools for the job

`tabindex="-1"` lets a `div` take focus from code. `form.elements` lists a form's fields, and `form.elements.address` is the one named `address`. `field.willValidate` is `false` for things that are never checked, such as a button with `type="button"`.

@web html The bakery order
Put the unit together. On **Send order**:
1. An address is required only when **Delivery** is chosen.
2. If anything is wrong, fill `#summary` with one link per bad field (its `href` is `#` plus the field's id), using the words in `words`. Show and focus the summary. Clicking a link focuses its field. Set `aria-invalid` on each field.
3. If all is well, hide the summary, `POST` to `/api/orders`, and write `Order N received` in `#done`, where `N` is the `number` in the reply.
4. One order must never be sent twice by clicking again.
== file app.js
const form = document.querySelector('#order');
const summary = document.querySelector('#summary');
const done = document.querySelector('#done');
const button = form.querySelector('button');
const words = {
  name: 'Enter your name.',
  loaves: 'Order between 1 and 12 loaves.',
  address: 'Enter the delivery address.',
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
});
== file index.html
<div id="summary" tabindex="-1" hidden></div>
<form id="order" novalidate>
  <label>Name <input id="name" name="name" required></label>
  <label>Loaves <input id="loaves" name="loaves" type="number" min="1" max="12" required></label>
  <label>How <select name="how">
    <option value="collect">Collect</option>
    <option value="delivery">Delivery</option>
  </select></label>
  <label>Address <input id="address" name="address"></label>
  <button>Send order</button>
</form>
<p id="done" role="status"></p>
<script src="app.js"></script>
== lock server.js
import { createServer } from 'node:http';

let count = 0;
createServer((req, res) => {
  req.resume();
  const number = ++count;
  setTimeout(() => res.writeHead(201, { 'content-type': 'application/json' }).end(JSON.stringify({ number })), 400);
}).listen(3000);
== solve app.js
const form = document.querySelector('#order');
const summary = document.querySelector('#summary');
const done = document.querySelector('#done');
const button = form.querySelector('button');
const words = {
  name: 'Enter your name.',
  loaves: 'Order between 1 and 12 loaves.',
  address: 'Enter the delivery address.',
};

function problems() {
  const { how, address } = form.elements;
  const missing = how.value === 'delivery' && !address.value.trim();
  address.setCustomValidity(missing ? words.address : '');

  const fields = [...form.elements].filter((field) => field.willValidate);
  for (const field of fields) field.setAttribute('aria-invalid', String(!field.validity.valid));
  return fields.filter((field) => !field.validity.valid);
}

function linkTo(field) {
  const link = document.createElement('a');
  link.href = `#${field.id}`;
  link.textContent = words[field.name];
  link.addEventListener('click', (event) => {
    event.preventDefault();
    field.focus();
  });
  const line = document.createElement('p');
  line.append(link);
  return line;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const bad = problems();
  summary.replaceChildren(...bad.map(linkTo));
  summary.hidden = bad.length === 0;
  if (bad.length) return summary.focus();

  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const response = await fetch('/api/orders', { method: 'POST', body: new FormData(form) });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    done.textContent = `Order ${(await response.json()).number} received`;
  } catch {
    done.textContent = 'Your order was not sent. Please try again.';
  } finally {
    button.disabled = false;
    button.textContent = 'Send order';
  }
});
== wrong app.js | setting the address rule but never clearing it, so Collect stays blocked
const form = document.querySelector('#order');
const summary = document.querySelector('#summary');
const done = document.querySelector('#done');
const button = form.querySelector('button');
const words = { name: 'Enter your name.', loaves: 'Order between 1 and 12 loaves.', address: 'Enter the delivery address.' };
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { how, address } = form.elements;
  if (how.value === 'delivery' && !address.value.trim()) address.setCustomValidity(words.address);
  const bad = [...form.elements].filter((f) => f.willValidate && !f.validity.valid);
  summary.replaceChildren(...bad.map((f) => {
    const a = Object.assign(document.createElement('a'), { href: `#${f.id}`, textContent: words[f.name] });
    a.onclick = (e) => { e.preventDefault(); f.focus(); };
    f.setAttribute('aria-invalid', 'true');
    return a;
  }));
  summary.hidden = !bad.length;
  if (bad.length) return summary.focus();
  button.disabled = true;
  const response = await fetch('/api/orders', { method: 'POST', body: new FormData(form) });
  done.textContent = `Order ${(await response.json()).number} received`;
  button.disabled = false;
});
== wrong app.js | leaving the button live while the order is on its way
const form = document.querySelector('#order');
const summary = document.querySelector('#summary');
const done = document.querySelector('#done');
const words = { name: 'Enter your name.', loaves: 'Order between 1 and 12 loaves.', address: 'Enter the delivery address.' };
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { how, address } = form.elements;
  address.setCustomValidity(how.value === 'delivery' && !address.value.trim() ? words.address : '');
  const bad = [...form.elements].filter((f) => f.willValidate && !f.validity.valid);
  summary.replaceChildren(...bad.map((f) => {
    const a = Object.assign(document.createElement('a'), { href: `#${f.id}`, textContent: words[f.name] });
    a.onclick = (e) => { e.preventDefault(); f.focus(); };
    f.setAttribute('aria-invalid', 'true');
    return a;
  }));
  summary.hidden = !bad.length;
  if (bad.length) return summary.focus();
  const response = await fetch('/api/orders', { method: 'POST', body: new FormData(form) });
  done.textContent = `Order ${(await response.json()).number} received`;
});
== tests
const send = () => user.click($('button'));
const links = () => $$('#summary a').map((a) => a.getAttribute('href'));
test('the summary lists the bad fields and takes the focus', async () => {
  await user.type($('#loaves'), '20');
  await send();
  expect(links()).toEqual(['#name', '#loaves']);
  expect($('#summary')).toHaveFocus();
  expect($('#name')).toHaveAttribute('aria-invalid', 'true');
});
test('a link takes you to its field', async () => {
  await send();
  await user.click($$('#summary a')[1]);
  expect($('#loaves')).toHaveFocus();
});
test('delivery needs an address, and choosing Collect again lifts the rule', async () => {
  await user.type($('#name'), 'Ana');
  await user.type($('#loaves'), '2');
  await user.selectOptions($('[name=how]'), 'delivery');
  await send();
  expect(links()).toEqual(['#address']);
  await user.selectOptions($('[name=how]'), 'collect');
  await send();
  await waitFor(() => expect($('#done')).toHaveTextContent('Order 1 received'));
  expect($('#summary')).not.toBeVisible();
});
test('clicking twice sends one order', async () => {
  await user.type($('#name'), 'Ana');
  await user.type($('#loaves'), '2');
  await send();
  await send();
  await wait(1200);
  expect($('#done')).toHaveTextContent('Order 1 received');
});
== hint
Work in this order: set the custom rule for the address, collect the bad fields, draw the summary, and only then send.
== hint
Set the custom message on every send, either to the words or to `''`. The bad fields are `[...form.elements].filter((f) => f.willValidate && !f.validity.valid)`.
== hint
Set `button.disabled = true` before the `await`, and set it back in `finally`.
== why
The rule that involves two fields is yours, and `setCustomValidity` lets it sit beside the built-in ones, so one loop finds every problem. The server still has to check all of it again.
@end

@why Why submit() skips everything
`submit()` has been in browsers far longer than built-in checking. Scripts on old pages call it expecting the form to go. Making it check or fire events now would change what those pages do, so `requestSubmit()` was added for the newer behaviour.
@end

@ask
? If the browser checks the form, does the server need to?
Yes, every time. Anyone can edit the page or send a request without it. The browser's checks help people, and the server's protect data.
? Should I check an email with a long pattern?
No. `type="email"` catches typing slips. Only sending a message proves the address is real and theirs.
? What about `:invalid` in CSS?
It matches an empty required field before anyone has touched it. `:user-invalid` waits until the person has had a go, so style with that one.
? Which button was pressed, when a form has two?
In the `submit` listener, `event.submitter` is that button.
@end

@card When should a form field first show an error? :: After the person leaves it or tries to send, not while they're typing the first time.
@card How do you clear a custom validity message? :: `setCustomValidity('')`.
@card How do `submit()` and `requestSubmit()` differ? :: `requestSubmit()` checks and fires `submit`. `submit()` does neither.
@card How do you read every value of a repeated field name? :: `formData.getAll(name)`. `Object.fromEntries` keeps only the last.
