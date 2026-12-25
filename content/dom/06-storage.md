---
title: What the browser remembers
goal: Keep the right things in the browser, survive bad data, and leave secrets out.
min: 14
needs: dom/events
---
Someone fills their pantry list on a phone, takes a call, and comes back to an empty page. Browsers offer several places to keep data. The smallest is `localStorage`: named strings, kept for your site until something deletes them.

@predict js What does this print?
// localStorage turns every value into text, like String() does.
const dark = String(false);
console.log(dark ? 'dark mode on' : 'dark mode off');
console.log(String({ size: 2 }));
== options
dark mode off\n{ size: 2 }
dark mode on\n[object Object]
dark mode off\n[object Object]
== output
dark mode on
[object Object]
== why
`"false"` is a string with letters in it, so it counts as true. An object becomes the useless text `[object Object]`. Store with `JSON.stringify` and read with `JSON.parse`.
@end

```js
localStorage.setItem('pantry', JSON.stringify(items));
const items = JSON.parse(localStorage.getItem('pantry') ?? '[]');
```

What you read back may be old, edited by hand or half written by an earlier version of your app. `JSON.parse` throws on bad text, and one throw at startup gives a blank page.

@web html A pantry that survives a reload
Show the saved items, save each new one, and remember the **Large text** choice. The items live under the key `pantry`, as a list. The choice lives under `prefs`, as `{ large: true }` or `{ large: false }`. One saved value is damaged. Fall back to a default when that happens.
== file app.js
const list = document.querySelector('#items');
const form = document.querySelector('#add');
const large = document.querySelector('#large');
let items = [];

function read(key, fallback) {
  return fallback;
}

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  form.reset();
  draw();
});
draw();
== file index.html
<label><input id="large" type="checkbox"> Large text</label>
<form id="add"><label>Item <input name="item" required></label> <button>Add</button></form>
<ul id="items"></ul>
<script src="seed.js"></script>
<script src="app.js"></script>
== lock seed.js
// Pretends you were here before. The "prefs" value was cut off half way.
if (localStorage.getItem('pantry') === null) {
  localStorage.setItem('pantry', JSON.stringify(['Rice', 'Olive oil']));
  localStorage.setItem('prefs', '{"large":tr');
}
== solve app.js
const list = document.querySelector('#items');
const form = document.querySelector('#add');
const large = document.querySelector('#large');

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let items = read('pantry', []);
large.checked = read('prefs', { large: false }).large;

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  localStorage.setItem('pantry', JSON.stringify(items));
  form.reset();
  draw();
});
large.addEventListener('change', () => {
  localStorage.setItem('prefs', JSON.stringify({ large: large.checked }));
});
draw();
== wrong app.js | trusting the saved text, so one damaged value stops the whole page
const list = document.querySelector('#items');
const form = document.querySelector('#add');
const large = document.querySelector('#large');

function read(key, fallback) {
  return JSON.parse(localStorage.getItem(key)) ?? fallback;
}

large.checked = read('prefs', { large: false }).large;
let items = read('pantry', []);

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  localStorage.setItem('pantry', JSON.stringify(items));
  form.reset();
  draw();
});
large.addEventListener('change', () => localStorage.setItem('prefs', JSON.stringify({ large: large.checked })));
draw();
== tests
test('saved items appear, even with a damaged setting', () => {
  expect($$('#items li').map((li) => li.textContent)).toEqual(['Rice', 'Olive oil']);
  expect(errors()).toEqual([]);
});
test('a new item is saved with the others', async () => {
  await user.type(screen.getByLabelText('Item'), 'Lentils{Enter}');
  expect(JSON.parse(localStorage.getItem('pantry'))).toEqual(['Rice', 'Olive oil', 'Lentils']);
});
test('the large text choice is saved', async () => {
  await user.click(screen.getByLabelText('Large text'));
  expect(JSON.parse(localStorage.getItem('prefs')).large).toBe(true);
});
== hint
`getItem` gives `null` when there's nothing, and `JSON.parse(null)` is `null`, so `??` covers a first visit.
== hint
Damaged text throws. Put the parse in `try` and return the fallback from `catch`.
== why
Saving after every change is what makes it survive. There's no reliable "the page is closing" moment to save at, least of all on a phone.
@end

@web html Keep a half-written message
A renter is typing to the bike shop when the phone rings. Keep the draft under the key `draft` as they type, put it back when the page opens, and forget it once the message is sent.
== file app.js
const form = document.querySelector('#contact');
const box = document.querySelector('#message');
const sent = document.querySelector('#sent');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sent.textContent = 'Message sent.';
  form.reset();
});
== file index.html
<form id="contact">
  <label>Message <textarea id="message" rows="4"></textarea></label>
  <button>Send</button>
</form>
<p id="sent" role="status"></p>
<script src="seed.js"></script>
<script src="app.js"></script>
== lock seed.js
// Pretends you started typing earlier.
if (localStorage.getItem('draft') === null) localStorage.setItem('draft', 'Hi, the brake on bike 14');
== solve app.js
const form = document.querySelector('#contact');
const box = document.querySelector('#message');
const sent = document.querySelector('#sent');

box.value = localStorage.getItem('draft') ?? '';
box.addEventListener('input', () => localStorage.setItem('draft', box.value));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sent.textContent = 'Message sent.';
  form.reset();
  localStorage.removeItem('draft');
});
== wrong app.js | keeping the draft after sending, so it comes back next time
const form = document.querySelector('#contact');
const box = document.querySelector('#message');
const sent = document.querySelector('#sent');

box.value = localStorage.getItem('draft') ?? '';
box.addEventListener('input', () => localStorage.setItem('draft', box.value));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sent.textContent = 'Message sent.';
  form.reset();
});
== tests
test('the earlier draft is back in the box', () => {
  expect(screen.getByLabelText('Message')).toHaveValue('Hi, the brake on bike 14');
});
test('every change is saved', async () => {
  await user.type(screen.getByLabelText('Message'), ' squeaks');
  expect(localStorage.getItem('draft')).toBe('Hi, the brake on bike 14 squeaks');
});
test('sending forgets the draft', async () => {
  await user.click(screen.getByRole('button', { name: 'Send' }));
  expect($('#sent')).toHaveTextContent('Message sent');
  expect(localStorage.getItem('draft') || '').toBe('');
});
== hint
Read `localStorage.getItem('draft')` once at the start, and save in an `input` listener.
== hint
After sending, `localStorage.removeItem('draft')`.
== why
A draft is plain text, so it needs no JSON. On a shared computer, think twice before keeping anything personal.
@end

Saving can fail too. Storage holds about **5 MiB** per site, `setItem` throws when it's full, and some privacy settings block it. It also blocks the page while it works, so it suits small things.

## Pick the right place

- **`sessionStorage`** is the same thing, for one tab, gone when the tab closes.
- **IndexedDB** is a database in the browser. It takes objects and files, holds far more, and is asynchronous. Most people use it through a small library.
- **Cookies** are small values that travel to the server with each request. A server can mark one `HttpOnly`, and then no script can read it.

@demo html Who can read a cookie
Press the button. The server sets two cookies. Look at what the page's script can see, then at the request headers in the network panel after a second press.
== file index.html
<button id="in">Sign in</button>
<script src="app.js"></script>
== file app.js
document.querySelector('#in').addEventListener('click', async () => {
  await fetch('/api/sign-in', { method: 'POST' });
  console.log('script sees:', document.cookie);
});
== file server.js
import { createServer } from 'node:http';

createServer((req, res) => {
  res.setHeader('set-cookie', [
    'theme=dark; Path=/; SameSite=Lax',
    'session=8f2c9a; Path=/; HttpOnly; Secure; SameSite=Lax',
  ]);
  res.end('ok');
}).listen(3000);
== tests
test('the script cannot see the HttpOnly cookie', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect(logs()).toContain('script sees: theme=dark'));
});
== why
The browser sends both cookies back by itself, but only hands `theme` to scripts. If an attacker's script ever runs on your page, it can't copy the session away.
@end

@sort Where should each one live?
== buckets
localStorage or IndexedDB
sessionStorage
HttpOnly cookie
Not in the browser
== items
1 A chosen theme | It should still be there next week, and it's harmless if read.
2 Which step of a checkout this tab is on | Two tabs shouldn't overwrite each other.
3 The session that keeps someone signed in | The browser sends it, and scripts can't read it.
4 The secret key for a payment service | Anything sent to a browser can be read by its user.
1 200 offline recipes with photos | Too big for localStorage. This one is IndexedDB.
4 A full card number "to save typing" | Leave it with the payment provider, who is built to hold it.
== why
Ask two questions: who's allowed to read this, and how long should it last?
@end

@quiz A team keeps sign-in tokens in `localStorage`. What's the risk?
- The token is deleted when the tab closes | That's `sessionStorage`.
+ Any script running on the page can read it and send it elsewhere | Right. That includes injected scripts and third-party ones. An `HttpOnly` cookie can't be read this way, though an injected script can still make requests while the page is open.
- Other websites can read it | Storage is separated by origin. The danger is scripts on your own page.

@end

@ask
? Is browser storage permanent?
No. People clear it, and a browser may delete it when the disk is short. Safari also removes script-written data for sites not used for seven days of browsing. Keep anything that matters on a server.
? How do apps work offline?
A **service worker**, a script that sits between your page and the network, serves saved files and data when there's no connection. Changes wait in IndexedDB and are sent later. The hard part is deciding what happens when two devices changed the same thing.
? Do I need a cookie banner for localStorage?
Privacy law in many places cares about what you store and why, not which box it's in. Storage the site needs to work is usually treated differently from tracking. Ask someone who knows your law.
@end

@card What type are values in `localStorage`? :: Strings. Use `JSON.stringify` and `JSON.parse`, and expect the parse to fail sometimes.
@card What can't a script do with an `HttpOnly` cookie? :: Read it. The browser still sends it with requests.
@card Why keep secrets out of browser code and storage? :: Whoever runs the browser can read everything it receives.
