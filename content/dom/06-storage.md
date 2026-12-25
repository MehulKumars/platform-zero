---
title: What the browser remembers
goal: Keep the right things in the browser, survive bad data, and leave secrets out.
min: 28
needs: dom/events, dom/network
---
Someone fills in a packing list on their phone, takes a call, and comes back to an empty page. The list lived in a variable, and variables end when the page does. The smallest place a browser offers for keeping things is `localStorage`: named strings, kept for your site until something deletes them.

@predict js localStorage turns every value into a string, as String() does. What prints?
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
`"false"` is a string with letters in it, so it counts as true. An object becomes `[object Object]`, and what was inside it is gone for good.
@end

## Text in, text out

`localStorage` has four calls you'll use. It belongs to an **origin**: the scheme, host and port of your address, such as `https://pack.example`. A page from another origin gets its own, separate storage.

@rule localStorage
| Call | What it does |
|---|---|
| `setItem(key, value)` | turns `value` into a string and keeps it under `key` |
| `getItem(key)` | gives that string, or `null` if nothing is there |
| `removeItem(key)` | forgets one key |
| `clear()` | forgets every key of this origin |

It holds about **5 MiB** per origin. `setItem` throws a `QuotaExceededError` when there's no room.
@end

To keep a list or an object, write it as JSON and read it back with `JSON.parse`. JSON has fewer kinds of value than JavaScript, so some things don't survive the trip.

@predict js What comes back after a round trip through JSON?
const trip = { when: new Date(Date.UTC(2027, 0, 5)), tags: new Map([['a', 1]]), note: undefined, pay() {} };
const back = JSON.parse(JSON.stringify(trip));

console.log(typeof back.when);
console.log(JSON.stringify(back.tags));
console.log('note' in back, 'pay' in back);
== output
string
{}
false false
== why
A `Date` is written as a string and stays one: wrap it in `new Date(...)` yourself. A `Map` or `Set` is written as `{}`, so convert it to an array first. Properties holding `undefined` or a function are left out.
@end

## What you read back can't be trusted

The string under your key was written earlier, perhaps by last month's version of your code. Someone may have edited it in the developer tools. `JSON.parse` throws on damaged text, and one throw while the page starts can leave it blank.

The other problem is shape. Say your first release saved a packing list as an array of names, and the next one needs a quantity too. Every returning visitor still has the old array. So save a **version number** with the data, and when you read an older version, convert it. This conversion is called a **migration**.

@walk js An old list meets new code
The stored text comes from the first release. The new code wants `{ version: 2, items: [{ name, qty }] }`.
== code
const stored = '["Socks","Charger"]';
let data = JSON.parse(stored);
if (Array.isArray(data)) {
  data = { version: 2, items: data.map((name) => ({ name, qty: 1 })) };
}
console.log(data.version, data.items[1].name, data.items[1].qty);
== step 1
| stored = '["Socks","Charger"]'
This is what `getItem` hands you: one string.
== step 2
| data = ["Socks","Charger"]
`JSON.parse` turns it into an array. Nothing in it says which version wrote it.
== step 3
| ask: How does the code know this is the old shape? :: it is a bare array | it has version 1 | getItem says so
The first release saved a bare array, so "is an array" means version 1.
== step 4
| data = { version: 2, items: [...] }
Each name becomes an object with a quantity of 1, the only sensible guess for data that never had one.
== step 6
| out: 2 Charger 1
From here on the rest of the program only ever sees version 2.
@end

@code js Load a list, whatever is in storage
Write `load(raw)`, where `raw` is what `getItem` returned. It returns `{ version: 2, items: [{ name, qty }] }`.

1. `null` (first visit) or damaged text gives an empty list.
2. A bare array of names is version 1: give each name `qty: 1`.
3. Version 2 data is kept, but drop any item whose `name` isn't a string or whose `qty` isn't a number.
4. A `version` above 2 was written by newer code than yours. Return `null`, so the caller knows not to save over it.
5. Anything else that parses, such as `42` or `"hello"`, gives an empty list.
== starter
function load(raw) {
  return JSON.parse(raw);
}
== solution
function load(raw) {
  const empty = { version: 2, items: [] };
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return empty;
  }
  if (Array.isArray(data)) {
    const names = data.filter((name) => typeof name === 'string');
    return { version: 2, items: names.map((name) => ({ name, qty: 1 })) };
  }
  if (data?.version > 2) return null;
  if (data?.version !== 2 || !Array.isArray(data.items)) return empty;
  const good = data.items.filter((i) => typeof i?.name === 'string' && typeof i?.qty === 'number');
  return { version: 2, items: good };
}
== tests
check("a first visit", load(null), { version: 2, items: [] });
check("text that was cut off", load('{"version":2,"ite'), { version: 2, items: [] });
check("the old shape", load('["Socks","Charger"]'), { version: 2, items: [{ name: "Socks", qty: 1 }, { name: "Charger", qty: 1 }] });
check("the current shape", load('{"version":2,"items":[{"name":"Hat","qty":3}]}'), { version: 2, items: [{ name: "Hat", qty: 3 }] });
check("bad items are dropped", load('{"version":2,"items":[null,{"name":"Hat","qty":"3"},{"name":"Map","qty":1}]}'), { version: 2, items: [{ name: "Map", qty: 1 }] });
check("newer data is left alone", load('{"version":3,"bags":[]}'), null);
check("a number", load("42"), { version: 2, items: [] });
check("items missing", load('{"version":2}'), { version: 2, items: [] });
== wrong
function load(raw) {
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return { version: 2, items: data.map((name) => ({ name, qty: 1 })) };
    return data ?? { version: 2, items: [] };
  } catch {
    return { version: 2, items: [] };
  }
}
== hint
`JSON.parse(null)` doesn't throw: it gives `null`. So after the `try`, `data` may be `null`, a number, a string, an array or an object.
== hint
`data?.version` is safe even when `data` is `null`. Check for an array first, then for a version above 2, then for exactly 2 with an array of `items`.
== why
Parsing without an error only proves the text was JSON. The shape still has to be checked. Returning `null` for newer data matters when someone has an old copy of your page open next to a new one: the old code mustn't wipe what the new code saved.
@end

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
Save after every change. There's no reliable "the page is closing" moment to save at, least of all on a phone, where a page in the background can be thrown away without warning.
@end

## Two tabs, one storage

Open the same site in two tabs and both share one `localStorage`. The screens don't update by themselves. When one tab changes a value, the browser fires a `storage` event on `window` in **every other** tab of that origin, and not in the tab that made the change. The event carries `key`, `oldValue` and `newValue`. After `clear()`, `key` is `null`.

@web html Keep a second tab in step
A shared packing list is open in two tabs. This tab already saves and draws its own changes. Make it redraw when **another** tab changes the key `packing`. The checks play the other tab by writing to storage and sending the event.
== file app.js
const list = document.querySelector('#list');
const form = document.querySelector('#add');
const count = document.querySelector('#count');

const read = () => JSON.parse(localStorage.getItem('packing') ?? '[]');
let items = read();

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
  count.textContent = `${items.length} to pack`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  localStorage.setItem('packing', JSON.stringify(items));
  form.reset();
  draw();
});

draw();
== file index.html
<p id="count"></p>
<ul id="list"></ul>
<form id="add"><label>Item <input name="item" required></label> <button>Add</button></form>
<script src="app.js"></script>
== solve app.js
const list = document.querySelector('#list');
const form = document.querySelector('#add');
const count = document.querySelector('#count');

const read = () => JSON.parse(localStorage.getItem('packing') ?? '[]');
let items = read();

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
  count.textContent = `${items.length} to pack`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  localStorage.setItem('packing', JSON.stringify(items));
  form.reset();
  draw();
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'packing' && event.key !== null) return;
  items = read();
  draw();
});

draw();
== wrong app.js | redrawing from the list in memory, which the other tab never touched
const list = document.querySelector('#list');
const form = document.querySelector('#add');
const count = document.querySelector('#count');

const read = () => JSON.parse(localStorage.getItem('packing') ?? '[]');
let items = read();

function draw() {
  list.replaceChildren(...items.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
  count.textContent = `${items.length} to pack`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  items.push(form.item.value);
  localStorage.setItem('packing', JSON.stringify(items));
  form.reset();
  draw();
});

window.addEventListener('storage', draw);

draw();
== tests
const otherTab = (key, value) => {
  localStorage.setItem(key, value);
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: value }));
};
test('an item added in the other tab appears here', () => {
  otherTab('packing', JSON.stringify(['Passport', 'Charger']));
  expect($$('#list li').map((li) => li.textContent)).toEqual(['Passport', 'Charger']);
  expect($('#count')).toHaveTextContent('2 to pack');
});
test('a change to some other key leaves the list alone', async () => {
  await user.type(screen.getByLabelText('Item'), 'Hat{Enter}');
  otherTab('theme', JSON.stringify('dark'));
  expect($$('#list li').map((li) => li.textContent)).toEqual(['Hat']);
});
test('adding after the other tab keeps both items', async () => {
  otherTab('packing', JSON.stringify(['Passport']));
  await user.type(screen.getByLabelText('Item'), 'Towel{Enter}');
  expect(JSON.parse(localStorage.getItem('packing'))).toEqual(['Passport', 'Towel']);
});
== hint
The `items` array in this tab is a copy made earlier. What has to happen to it before `draw()`?
== hint
Listen for `storage` on `window`. If the key is `packing`, set `items = read()` and draw.
== why
Without the listener this tab holds a stale copy, and its next save writes that copy over the other tab's work. Updating the array matters more than updating the screen.
@end

## Cookies travel with requests

HTTP has no memory: each request stands alone. A **cookie** is a small named value that the server asks the browser to keep, with a `Set-Cookie` header on a response. The browser then sends it back by itself in a `Cookie` header on later requests that match, which is how a server recognises you after you sign in.

@rule What the words after a cookie mean
| Attribute | Effect |
|---|---|
| no `Max-Age` or `Expires` | a **session cookie**, dropped when the browser session ends (browsers that restore tabs may keep it) |
| `Max-Age=3600` or `Expires=...` | kept until then |
| no `Domain` | sent to this exact host only |
| `Domain=shop.example` | sent to `shop.example` **and its subdomains**, so it reaches more places |
| `Path=/admin` | sent only for addresses under `/admin`. It isn't a security boundary |
| `Secure` | sent only over HTTPS (browsers make an exception for localhost, though not all of them) |
| `HttpOnly` | scripts can't read it |
| `SameSite=Strict` | never sent with a request that starts on another site |
| `SameSite=Lax` | also sent when a visitor follows a link from another site to yours |
| `SameSite=None` | sent from other sites too, and must also be `Secure` |

Leave `SameSite` out and some browsers treat it as `Lax`, so write it. A name starting `__Host-` is only accepted with `Secure`, `Path=/` and no `Domain`, so a subdomain can't plant or overwrite it.
@end

One surprise: cookies ignore the **port**. A cookie set by `localhost:3000` is also sent to `localhost:4000`, although `localStorage` keeps those two apart.

@demo html Who can read a cookie
Press the button. The server sets two cookies. Look at what the page's script can see, then press again and read the request headers in the network panel.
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
The browser sends both cookies back, but only hands `theme` to scripts. If an attacker's script ever runs on your page, it can't copy the session away.
@end

@quiz A server at `app.shop.example` sends `Set-Cookie: id=7; Secure; SameSite=Lax`. Which statements are true?
+ `api.shop.example` never receives it | Right. With no `Domain`, it goes back to the host that set it and nowhere else.
- Any page script is blocked from reading it | That takes `HttpOnly`. `Secure` is about HTTPS only.
+ It's dropped when the browser session ends | Yes. There's no `Max-Age` or `Expires`, though a browser that restores your tabs may bring it back.
- A link to the site in an email arrives without it | `Lax` sends cookies when someone follows a link. `Strict` would leave it out.
@end

## Picking the place

`sessionStorage` has the same four calls, but each tab has its own, and it ends with the tab. **IndexedDB** is a real database in the browser. It keeps records in **object stores**, finds them by a **key**, and groups changes into **transactions** that happen completely or not at all. It stores objects, dates and files without turning them into text, and holds far more than 5 MiB. It's asynchronous, so big reads don't freeze the page, while every `localStorage` call makes the page wait. Its database has a version number, and a higher one is your chance to change the stores, the same idea as your migration.

None of these is permanent. People clear them, a browser short of disk space may delete a whole origin's data, and Safari by default deletes script-written data for a site nobody has clicked or tapped in during the last seven days of using the browser. Cookies set by the server are spared from that last rule.

@sort Where should each one live?
== buckets
localStorage or IndexedDB
sessionStorage
HttpOnly cookie
Not in the browser
== items
1 A chosen theme | It should still be there next week, and it's harmless if read.
2 Which step of a checkout this tab is on | Two tabs shouldn't overwrite each other.
3 The token that keeps someone signed in | The browser sends it, and scripts can't read it. In `localStorage`, any script on your page could copy it.
4 The secret key for a payment service | Anything sent to a browser can be read by its user.
1 200 offline recipes with photos | Too big for localStorage. This one is IndexedDB.
4 The only copy of someone's year of accounts | The browser may delete it. Keep it on a server and treat the browser copy as spare.
== why
Ask who is allowed to read it, how long it must last, and what happens if it vanishes.
@end

@why Why there are so many places
Cookies came first, so that a server could recognise a returning visitor. Every matching request carries them, which makes them good for identity and wasteful for anything large. `localStorage` and IndexedDB came later, for data the page keeps for its own use and the server needn't see on every request.

`localStorage` chose strings and a call that answers at once. That makes it a few lines to use, and costs you the JSON step and a paused page. IndexedDB chose the opposite trade.
@end

@ask
? Do I need a library for IndexedDB?
Its built-in interface uses events and takes a lot of code, so most people use a small wrapper that gives promises. Learn the four ideas (stores, keys, transactions, versions) and any wrapper will make sense.
? Can I ask the browser not to delete my data?
`navigator.storage.persist()` asks. Some browsers prompt the user and others decide from how much the site is used. A yes protects against automatic clean-up, never against the person clearing it.
? Do I need a cookie banner for localStorage?
Privacy law in many places cares about what you store and why, not which box it's in. Storage the site needs to work is usually treated differently from tracking. Ask someone who knows your law.
@end

@card What does <code>getItem</code> give for a missing key, and what type is everything else? :: <code>null</code> when missing, otherwise a string.
@card Which tabs get the <code>storage</code> event? :: Every other tab of the same origin, never the one that made the change.
@card What can't a script do with an <code>HttpOnly</code> cookie? :: Read it. The browser still sends it with matching requests.
@card Why save a version number with stored data? :: Old data stays on people's devices, and newer code has to recognise it and convert it.
