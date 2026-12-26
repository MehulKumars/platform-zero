---
title: What the browser remembers
goal: Keep the right things in the browser, survive bad data, and leave secrets out.
min: 20
v: 2
needs: dom/events, dom/network
---
A packing app has a dark mode switch. Somebody turns it off, reloads, and the screen is dark. The setting was saved, and it was saved as `false`. See if you can spot why.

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

@pic What went in and what came out
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="30" width="110" height="56" rx="10"/>
  <text class="code" x="65" y="63">false</text>
  <rect class="main" x="175" y="30" width="110" height="56" rx="10"/>
  <text class="code" x="230" y="63">"false"</text>
  <rect class="bad" x="340" y="30" width="110" height="56" rx="10"/>
  <text x="395" y="63">truthy</text>
  <path d="M120 58h47M285 58h47"/>
  <path class="solid" d="M163 50l12 8-12 8z"/>
  <path class="solid" d="M328 50l12 8-12 8z"/>
  <text class="soft" x="65" y="108">you saved</text>
  <text class="soft" x="230" y="108">storage keeps</text>
  <text class="soft" x="395" y="108">if reads it as</text>
</svg>
== alt
The boolean false is saved as the string "false", and a non-empty string counts as true in a condition.
@end

You know `setItem` and `getItem`. This lesson is about what goes wrong with them, and about the other places a browser can keep things.

## What survives the trip

To keep a list or an object, you write it as JSON and read it back with `JSON.parse`. JSON has fewer kinds of value than JavaScript, so some things don't come back as they went in. The code below makes a date with `Date.UTC()`, so it's the same date wherever it runs.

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

@rule localStorage in one place
| Call | What it does |
|---|---|
| `setItem(key, value)` | turns `value` into a string and keeps it |
| `getItem(key)` | gives that string, or `null` |
| `removeItem(key)` | forgets one key |
| `clear()` | forgets every key of this origin |
@end

It holds about **5 MiB** for each origin, a few million characters. `setItem` throws a `QuotaExceededError` when there's no room.

## Don't trust what you read back

The string under your key was written earlier, perhaps by last month's version of your code. Someone may have edited it in the developer tools. `JSON.parse` throws on damaged text, and one throw while the page starts can leave it blank.

### Old data, new code

The other problem is shape. Your first release saved a packing list as an array of names, and the next one needs a quantity too. Every returning visitor still has the old array.

So save a **version number** with the data. When you read an older version, convert it. This is called a **migration**.

@pic A version tells you which shape you hold
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="30" width="180" height="70" rx="10"/>
  <text class="code" x="100" y="70">["Socks"]</text>
  <rect class="main" x="270" y="30" width="180" height="70" rx="10"/>
  <text class="code" x="360" y="60">version: 2</text>
  <text class="code" x="360" y="84">items: [...]</text>
  <path d="M190 65h70"/>
  <path class="solid" d="M258 57l12 8-12 8z"/>
  <text class="soft" x="100" y="130">version 1</text>
  <text class="soft" x="360" y="130">version 2</text>
</svg>
== alt
The old shape, a bare array of names, is converted into an object with version 2 and a list of items.
@end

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

@word ~migration, migrations :: Code that turns data saved in an old shape into the new one.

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

## Two tabs, one storage

Open the same site in two tabs and both share one `localStorage`. The screens don't update by themselves.

@flow One tab saves, the other hears
== between Tab A | Storage | Tab B
== steps
1 > 2 setItem("packing", ...)
2 > 3 storage event
3 . reads it again, redraws
@end

The `storage` event fires on `window` in **every other** tab of the same origin, not in the one that made the change. It carries `key`, `oldValue` and `newValue`. After `clear()`, `key` is `null`.

In the exercise, a list kept in a variable is a copy. A copy goes out of date when another tab writes.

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

**HTTP**, the rules a browser and a server talk by, has no memory: each request stands alone. A **cookie** is a small named value the server asks the browser to keep. The browser then sends it back by itself, which is how a server recognises you after you sign in. That stretch of being recognised is called a **session**.

@flow Signing in, then coming back
== between Browser | Server
== steps
1 > 2 POST /sign-in
2 > 1 Set-Cookie: session=8f2c
1 > 2 GET /orders, Cookie: session=8f2c
2 . knows who is asking
@end

The words after a cookie's value say who gets it and for how long. Press the button, then look at what the page's script can see.

In the server file, `createServer` makes a small server that runs the function for each request, and `listen(3000)` starts it.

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

@rule What the words after a cookie mean
| Attribute | Effect |
|---|---|
| `Max-Age` or `Expires` | kept until then. Without one, it ends with the browser session |
| no `Domain` | sent to this exact host only |
| `Domain=shop.example` | also sent to its subdomains |
| `Path=/admin` | sent only under `/admin`. Not a security wall |
| `Secure` | sent only over HTTPS |
| `HttpOnly` | scripts can't read it |
| `SameSite=Strict` | never sent with a request from another site |
| `SameSite=Lax` | also sent when someone follows a link to you |
| `SameSite=None` | sent from other sites too, needs `Secure` |
@end

Write `SameSite` every time, because browsers differ when you leave it out. And cookies ignore the **port**: one set by `localhost:3000` also goes to `localhost:4000`.

@quiz A server at `app.shop.example` sends `Set-Cookie: id=7; Secure; SameSite=Lax`. Which statements are true?
+ `api.shop.example` never receives it | Right. With no `Domain`, it goes back to the host that set it and nowhere else.
- Any page script is blocked from reading it | That takes `HttpOnly`. `Secure` is about HTTPS only.
+ It's dropped when the browser session ends | Yes. There's no `Max-Age` or `Expires`, though a browser that restores your tabs may bring it back.
- A link to the site in an email arrives without it | `Lax` sends cookies when someone follows a link. `Strict` would leave it out.
@end

@deep Finer points of cookies
A name starting `__Host-` is only accepted with `Secure`, `Path=/` and no `Domain`, so a subdomain can't plant or overwrite it. Browsers that restore tabs may keep a session cookie. Most browsers allow `Secure` cookies on `localhost` without HTTPS, though not all of them.
@end

## Picking the place

`sessionStorage` has the same four calls, but each tab has its own, and it ends with the tab. **IndexedDB** is a **database** in the browser, a store you can search. It stores objects, dates and files as they are, holds far more than 5 MiB, and works without making the page wait.

@pic Four places, and how long they last
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="14" width="210" height="80" rx="12"/>
  <text class="code" x="115" y="48">sessionStorage</text>
  <text class="soft" x="115" y="74">this tab only</text>
  <rect class="main" x="240" y="14" width="210" height="80" rx="12"/>
  <text class="code" x="345" y="48">localStorage</text>
  <text class="soft" x="345" y="74">small, stays</text>
  <rect class="main" x="10" y="114" width="210" height="80" rx="12"/>
  <text class="code" x="115" y="148">IndexedDB</text>
  <text class="soft" x="115" y="174">large, stays</text>
  <rect class="mark" x="240" y="114" width="210" height="80" rx="12"/>
  <text x="345" y="148">cookie</text>
  <text class="soft" x="345" y="174">sent to the server</text>
</svg>
== alt
sessionStorage lasts for one tab. localStorage is small and stays. IndexedDB is large and stays. A cookie is sent to the server with requests.
@end

None of these is permanent. People clear them, and a browser short of space may delete a site's data. Safari by default deletes script-written data for a site you haven't clicked or tapped in during seven days of using the browser. Cookies set by the server are spared from that rule.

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

@word IndexedDB :: A database built into the browser, for larger data and files.

@ask
? Do I need an extra package for IndexedDB?
Its built-in interface takes a lot of code, so most people use a small wrapper that gives promises.
? Can I ask the browser not to delete my data?
`navigator.storage.persist()` asks. A yes protects against automatic clean-up, never against the person clearing it.
? Why not keep the sign-in token in `localStorage`?
Any script running on your page can read it and send it away. An `HttpOnly` cookie can't be read by script.
? Do I need a cookie banner for `localStorage`?
Privacy law in many places cares about what you store and why, not which box it's in. Ask someone who knows your law.
@end

@card What does <code>getItem</code> give for a missing key, and what type is everything else? :: <code>null</code> when missing, otherwise a string.
@card Which tabs get the <code>storage</code> event? :: Every other tab of the same origin, never the one that made the change.
@card What can't a script do with an <code>HttpOnly</code> cookie? :: Read it. The browser still sends it with matching requests.
@card Why save a version number with stored data? :: Old data stays on people's devices, and newer code has to recognise it and convert it.
