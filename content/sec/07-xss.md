---
title: Three ways a script gets in
goal: Trace an injected script from where it enters to where it runs, and close that path.
min: 20
v: 2
needs: sec/injection, sec/origins, dom/addresses, react/state
---
In Toolshed, members write a short review after borrowing a tool. The tool's page shows the reviews like this.

```js
list.innerHTML += '<li>' + review.text + '</li>';
```

@quiz Ben's review is `Good drill <img src="x" onerror="alert('hello')">`. Asha opens the drill's page. What happens?
- The page shows that text, angle brackets and all | It would with `textContent`. `innerHTML` reads the string as HTML, so the tag becomes a real element.
- Nothing runs, since it isn't inside a `script` tag | An `onerror` attribute holds code too. It runs when the picture fails to load, and `x` isn't a picture.
+ The code runs in Asha's browser, as Toolshed's own code | Right. Ben wrote it, and Asha's browser runs it with everything Toolshed's scripts are allowed to do.
@end

This is **cross-site scripting**, or **XSS**: somebody else's text runs as script on your page. It's injection again, and the interpreter is the browser reading HTML.

@word XSS :: Cross-site scripting: somebody else's text runs as script on your page.

### Why it's serious

@pic Inside your origin
<svg viewBox="0 0 460 220">
  <rect class="dash" x="10" y="10" width="440" height="200" rx="12"/>
  <text class="soft" x="230" y="36">Toolshed's origin, in Asha's browser</text>
  <rect class="bad" x="160" y="90" width="140" height="56" rx="10"/>
  <text x="230" y="123">Ben's script</text>
  <rect class="box" x="24" y="52" width="110" height="46" rx="8"/>
  <text x="79" y="80">the page</text>
  <rect class="box" x="24" y="150" width="110" height="46" rx="8"/>
  <text x="79" y="178">storage</text>
  <rect class="box" x="326" y="52" width="110" height="46" rx="8"/>
  <text x="381" y="80">requests</text>
  <rect class="box" x="326" y="150" width="110" height="46" rx="8"/>
  <text x="381" y="178">cookie</text>
  <path d="M160 100l-26-18M160 136l-26 32M300 100l26-18"/>
  <path class="dash" d="M381 100v48"/>
</svg>
== alt
Ben's script sits inside Toolshed's origin. It reaches the page, the storage and can send requests, which carry the cookie.
@end

The script can read the page and your origin's storage, change what Asha sees, and send requests that carry her session cookie. `HttpOnly` stops it reading the cookie. It doesn't stop it using it.

## Three ways in

### Stored: saved, then served

@flow Stored XSS
== between Ben | Toolshed | Asha
== steps
1 > 2 a review with markup
2 . saves it
3 > 2 opens the drill's page
2 > 3 the page, with Ben's review in it
3 . her browser runs the code
@end

Ben writes it once, and everyone who opens the page gets it.

### Reflected: in the request, then in the reply

@flow Reflected XSS
== between Stranger | Asha | Toolshed
== steps
1 > 2 a link with markup in the address
2 > 3 she follows it
3 > 2 "No results for …", with the markup pasted in
2 . her browser runs the code
@end

Nothing is stored. Somebody has to get Asha to follow the link.

### DOM based: your own script carries it

@flow DOM based XSS
== between Stranger | Asha's browser | Toolshed
== steps
1 > 2 a link with markup after `#`
2 > 3 asks for the page
3 > 2 the normal page and script
2 . your script writes the part after `#` with `innerHTML`
@end

The part after `#` is never sent to the server, so its logs may show nothing.

@sort Stored, reflected or DOM based?
== buckets
Stored
Reflected
DOM based
== items
1 A member's "about me" holds markup and appears on the staff's member list | It's saved, and later served to someone else.
2 The server's error page prints the unknown tool name from the address into its HTML | The request's own text comes straight back in the reply.
3 Page script puts `location.hash` into a heading with `innerHTML` | The browser moves it from source to sink. The server never sees it.
1 A tool's description, imported from a supplier's file, runs a script for every visitor | The route in was a file, and it's still stored.
3 Page script sets a "back" link's `href` from `?back=` in the address | Browser code carries the address into a sink.
2 A sign-in form redisplays with the typed email pasted into the server's HTML | Echoed by the server from this one request.
== why
Ask two questions: was the text saved, and who put it into the page, your server or your browser code?
@end

## From source to sink

A **source** is where outside text comes from. A **sink** is a place that can turn text into markup or code.

@pic Trace the value from left to right
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="30" width="130" height="80" rx="10"/>
  <text x="75" y="64">source</text>
  <text class="code" x="75" y="90">location</text>
  <path d="M146 70h26"/>
  <path class="solid" d="M170 63l10 7-10 7z"/>
  <rect class="box" x="186" y="30" width="80" height="80" rx="10"/>
  <text x="226" y="76">value</text>
  <path d="M272 70h26"/>
  <path class="solid" d="M296 63l10 7-10 7z"/>
  <rect class="bad" x="312" y="30" width="138" height="80" rx="10"/>
  <text x="381" y="64">sink</text>
  <text class="code" x="381" y="90">innerHTML</text>
  <text class="soft" x="230" y="142">fix it here, at the sink</text>
</svg>
== alt
A value leaves a source such as location, passes through your code and arrives at a sink such as innerHTML. The sink is the place to fix.
@end

@word ~source, sources :: A place outside text comes from, such as the address or a form field.
@word ~sink, sinks :: A place that can turn text into markup or code, such as `innerHTML`.

@rule Following text from source to sink
| Sources | Dangerous sinks | Safe ways to show it |
|---|---|---|
| `location` (`search`, `hash`), form fields | `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` | `textContent`, `append` |
| anything from your database or another API | `eval`, `setTimeout` or `setInterval` given a string | `createElement` with a tag name you wrote |
| request parameters, on the server | `href` or `src` that can be a `javascript:` address | `setAttribute` with a harmless name you wrote |

1. Start at each source and follow the value, through every variable and function.
2. If it reaches a sink, change the sink to a safe way of showing it.
3. For a link, check the address is one you allow before you set it.
@end

@spot js This page shows which branch you're collecting from. The address is `/pickup?branch=Eastside`. Which line lets a crafted link run code?
== code
const params = new URLSearchParams(location.search);  ~~ Reading the address is fine. It's a source, and nothing has happened yet.
const branch = params.get('branch') ?? 'Central';  ~~ Still a plain string.
const message = `Collect from ${branch}`;  ~~ Building a string is harmless until something reads it as HTML.
document.title = message;  ~~ The title is always plain text.
document.querySelector('#pickup').innerHTML = message;  //!!
== why
The value passes through two variables before it reaches the sink, which is why you trace it instead of looking for `location` next to `innerHTML`. `textContent = message` shows the same words with no parsing.
@end

## Cleaning the text doesn't work

The first idea many people have is to delete what looks dangerous.

@pic A list of bad things never ends
<svg viewBox="0 0 460 150">
  <rect class="mark" x="10" y="40" width="120" height="56" rx="10"/>
  <text x="70" y="74">review</text>
  <path d="M134 68H156"/>
  <path class="solid" d="M154 61l12 7-12 7z"/>
  <rect class="box" x="170" y="40" width="130" height="56" rx="10"/>
  <text x="235" y="74">delete list</text>
  <path d="M304 68H326"/>
  <path class="solid" d="M324 61l12 7-12 7z"/>
  <rect class="bad" x="340" y="40" width="110" height="56" rx="10"/>
  <text x="395" y="74">page</text>
  <text class="soft" x="235" y="128">what isn’t on the list gets through</text>
</svg>
== alt
The review passes through a filter with a list of bad things, and anything missing from the list reaches the page.
@end

@predict js What is left of this review?
const review = '<script>a()</script><img src="x" onerror="b()">';
const cleaned = review.replaceAll('<script>', '').replaceAll('</script>', '');
console.log(cleaned);
== options
a()<img src="x" onerror="b()">
a()
<img src="x">
== output
a()<img src="x" onerror="b()">
== why
The two `script` tags are gone and the `onerror` is untouched. There are many elements and attributes that can run code, and the parser accepts many spellings of them, so a list of bad things is never finished. A further point: a `<script>` tag added through `innerHTML` doesn't run anyway, so the filter removed the part that wasn't the problem there.
@end

### Fix it where it's shown

HTML mixes markup and text in one string. **Escaping** swaps the characters that mark it up for codes that only display them.

| Character | Written in HTML as |
|---|---|
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |

The same review may go to a page, a JSON reply and an email, and each needs different treatment. So store what the person wrote, after validating it, and escape as you put it into a page. Old rows are then covered too.

In the browser, use `textContent`. For links, compare `new URL(address).origin` with your own.

@web html Fix the search page
Toolshed's search page takes what it shows from the part of the address after `#`: `q` is the search, and `back` is where the "Back" link goes. Show `q` exactly as written. Use `back` only if it leads to a page on Toolshed itself, and otherwise leave the link pointing at `/tools`.
== file app.js
function render() {
  const params = new URLSearchParams(location.hash.slice(1));
  const q = params.get('q') ?? '';
  const back = params.get('back') ?? '/tools';

  document.querySelector('#heading').innerHTML = `Results for ${q}`;
  document.querySelector('#back').href = back;
}

addEventListener('hashchange', render);
render();
== file index.html
<h1 id="heading">Results</h1>
<a id="back" href="/tools">Back</a>
<script src="app.js"></script>
== solve app.js
function render() {
  const params = new URLSearchParams(location.hash.slice(1));
  const q = params.get('q') ?? '';
  const back = params.get('back') ?? '/tools';

  document.querySelector('#heading').textContent = `Results for ${q}`;

  const url = new URL(back, location.origin);
  document.querySelector('#back').href = url.origin === location.origin ? url.href : '/tools';
}

addEventListener('hashchange', render);
render();
== wrong app.js | checking the whole address, then using only its path, which can name another site
function render() {
  const params = new URLSearchParams(location.hash.slice(1));
  const q = params.get('q') ?? '';
  const back = params.get('back') ?? '/tools';

  document.querySelector('#heading').textContent = `Results for ${q}`;

  const url = new URL(back, location.origin);
  document.querySelector('#back').href = url.origin === location.origin ? url.pathname + url.search : '/tools';
}

addEventListener('hashchange', render);
render();
== wrong app.js | fixing the heading and leaving the link as a second sink
function render() {
  const params = new URLSearchParams(location.hash.slice(1));
  document.querySelector('#heading').textContent = `Results for ${params.get('q') ?? ''}`;
  document.querySelector('#back').href = params.get('back') ?? '/tools';
}
addEventListener('hashchange', render);
render();
== wrong app.js | refusing only addresses that start with "javascript:"
function render() {
  const params = new URLSearchParams(location.hash.slice(1));
  const back = params.get('back') ?? '/tools';
  document.querySelector('#heading').textContent = `Results for ${params.get('q') ?? ''}`;
  document.querySelector('#back').href = back.startsWith('javascript:') ? '/tools' : back;
}
addEventListener('hashchange', render);
render();
== tests
const open = async (values) => {
  location.hash = new URLSearchParams(values).toString();
  await wait(100);
};
const target = () => new URL($('#back').getAttribute('href'), 'http://localhost:3000/');

test('the search words are shown as written', async () => {
  await open({ q: 'saws <b>&</b> drills' });
  expect($('#heading')).toHaveTextContent('Results for saws <b>&</b> drills');
});
test('markup in the search becomes no element and runs nothing', async () => {
  await open({ q: '<img src=x onerror="document.title=\'taken\'">' });
  expect($$('#heading *')).toHaveLength(0);
  expect(document.title).not.toBe('taken');
});
test('back to a Toolshed page works', async () => {
  await open({ q: 'saw', back: '/branches?open=1' });
  expect(target().href).toBe('http://localhost:3000/branches?open=1');
});
test('back never leaves Toolshed or runs code', async () => {
  for (const back of ['javascript:void 0', 'JavaScript:void 0', 'https://toolshed.evil.test/', '//evil.test/', 'http://localhost:3000//evil.test/']) {
    await open({ q: 'saw', back });
    expect(target().origin, back).toBe('http://localhost:3000');
  }
});
== hint
`textContent` shows a string without reading it as HTML.
== hint
`new URL(back, location.origin)` turns any address into a full one. Its `origin` tells you where it really goes, whatever the spelling.
== why
Comparing the origin is an allowlist: one thing is accepted. Looking for `javascript:` is a blocklist, and it misses capital letters and every address that leaves your site. Then use the address you checked, `url.href`, and not a piece of it. For `https://toolshed.example//evil.example` the origin is fine, but its path on its own, `//evil.example`, names another host.
@end

## Pages built on the server

On the server, use a **template** tool that escapes every value unless you say otherwise. `html.js` in the next exercise is a small one: values put into `` html`...` `` are escaped.

@pic What the template does to a value
<svg viewBox="0 0 460 180">
  <text class="soft" x="110" y="26">stored</text>
  <rect class="box" x="10" y="38" width="200" height="50" rx="8"/>
  <text class="code" x="110" y="69">&lt;img src=x&gt;</text>
  <path d="M216 63h28"/>
  <path class="solid" d="M242 56l10 7-10 7z"/>
  <text class="soft" x="350" y="26">sent in the page</text>
  <rect class="main" x="256" y="38" width="194" height="50" rx="8"/>
  <text class="code" x="353" y="69">&amp;lt;img src=x&amp;gt;</text>
  <path d="M353 94v24"/>
  <path class="solid" d="M346 116l7 10 7-10z"/>
  <text class="soft" x="353" y="160">shown as text</text>
</svg>
== alt
The stored text is a tag. The template sends it with its angle brackets written as codes, and the browser shows it as text.
@end

@web api Close the reflected and the stored hole
`GET /search?q=` and `GET /tools/1` both build pages by gluing strings. Make both show people's text as text. Reviews must be stored exactly as written, and one bad review is already in the database.
== file server.js
import express from 'express';
import { db } from './db.js';
import { html } from './html.js';

const app = express();
app.use(express.json());

app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '');
  res.send(`<h1>No results for ${q}</h1>`);
});

app.get('/tools/1', (req, res) => {
  const reviews = db.prepare('select text from reviews order by id').all();
  const items = reviews.map((r) => `<li>${r.text}</li>`).join('');
  res.send(`<h1>Hammer drill</h1><ul>${items}</ul>`);
});

app.post('/tools/1/reviews', (req, res) => {
  const text = String(req.body?.text ?? '').slice(0, 500);
  db.prepare('insert into reviews (text) values (?)').run(text);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== lock html.js
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (v) => String(v).replace(/[&<>"']/g, (c) => CODES[c]);

class Safe {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}
const part = (v) => (Array.isArray(v) ? v.map(part).join('') : v instanceof Safe ? v.text : escape(v));

// html`<li>${value}</li>` escapes value. Results of html`...` are not escaped twice.
export function html(strings, ...values) {
  return new Safe(strings.reduce((out, s, i) => out + part(values[i - 1]) + s));
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table reviews (id integer primary key, text text not null)');
db.prepare('insert into reviews (text) values (?)').run('Charged & ready');
db.prepare('insert into reviews (text) values (?)').run('<img src=x onerror="hi()">');
== solve server.js
import express from 'express';
import { db } from './db.js';
import { html } from './html.js';

const app = express();
app.use(express.json());

app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '');
  res.send(String(html`<h1>No results for ${q}</h1>`));
});

app.get('/tools/1', (req, res) => {
  const reviews = db.prepare('select text from reviews order by id').all();
  const items = reviews.map((r) => html`<li>${r.text}</li>`);
  res.send(String(html`<h1>Hammer drill</h1><ul>${items}</ul>`));
});

app.post('/tools/1/reviews', (req, res) => {
  const text = String(req.body?.text ?? '').slice(0, 500);
  db.prepare('insert into reviews (text) values (?)').run(text);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server.js | cleaning new reviews on the way in, which leaves the old row dangerous
import express from 'express';
import { db } from './db.js';
import { html } from './html.js';

const app = express();
app.use(express.json());

app.get('/search', (req, res) => {
  res.send(String(html`<h1>No results for ${String(req.query.q ?? '')}</h1>`));
});

app.get('/tools/1', (req, res) => {
  const items = db.prepare('select text from reviews order by id').all().map((r) => `<li>${r.text}</li>`).join('');
  res.send(`<h1>Hammer drill</h1><ul>${items}</ul>`);
});

app.post('/tools/1/reviews', (req, res) => {
  const text = String(req.body?.text ?? '').replaceAll('<', '&lt;').slice(0, 500);
  db.prepare('insert into reviews (text) values (?)').run(text);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server.js | fixing the stored reviews and forgetting the search page
import express from 'express';
import { db } from './db.js';
import { html } from './html.js';

const app = express();
app.use(express.json());

app.get('/search', (req, res) => {
  res.send(`<h1>No results for ${String(req.query.q ?? '')}</h1>`);
});

app.get('/tools/1', (req, res) => {
  const items = db.prepare('select text from reviews order by id').all().map((r) => html`<li>${r.text}</li>`);
  res.send(String(html`<h1>Hammer drill</h1><ul>${items}</ul>`));
});

app.post('/tools/1/reviews', (req, res) => {
  db.prepare('insert into reviews (text) values (?)').run(String(req.body?.text ?? '').slice(0, 500));
  res.status(201).json({ ok: true });
});

app.listen(3000);
== tests
const page = async (path) => new DOMParser().parseFromString((await api.get(path)).text, 'text/html');

test('search words are shown, not parsed', async () => {
  const doc = await page('/search?q=' + encodeURIComponent('<img src=x> & more'));
  expect(doc.querySelectorAll('img')).toHaveLength(0);
  expect(doc.querySelector('h1').textContent).toBe('No results for <img src=x> & more');
});
test('the old bad review is shown as text', async () => {
  const doc = await page('/tools/1');
  expect(doc.querySelectorAll('img')).toHaveLength(0);
  expect([...doc.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Charged & ready', '<img src=x onerror="hi()">']);
});
test('a new review is stored exactly as written', async () => {
  await api.post('/tools/1/reviews', { text: 'Bit size < 10 mm' });
  expect(db('select text from reviews where id = 3')[0].text).toBe('Bit size < 10 mm');
  const doc = await page('/tools/1');
  expect(doc.querySelectorAll('li')[2].textContent).toBe('Bit size < 10 mm');
});
== hint
Put `html` in front of each template string that builds markup, including the one for each `li`.
== hint
`res.send` needs a string, so wrap the outer result in `String(...)`. Don't `join` the items yourself: the template accepts an array.
== why
Both fixes happen where text meets HTML, so it makes no difference how or when the text arrived. The database keeps the real review, ready for an email or an app that needs it unescaped.
@end

## Frameworks and formatted text

React and Vue escape the text you give them. Each also has an **escape hatch** that doesn't: `dangerouslySetInnerHTML` in React, `v-html` in Vue. Neither always checks link addresses that come from data.

To let people use bold and links, use a **sanitiser**: a library that parses HTML and keeps only an allowlist. At work use a maintained one such as DOMPurify, keep it updated, and don't edit its output.

@word sanitiser, sanitisers :: A library that parses HTML from a user and keeps only the elements and attributes on its list.

The exercise builds a tiny one, so you know what it does.

@pic What a sanitiser keeps
<svg viewBox="0 0 460 200">
  <text class="soft" x="100" y="26">in</text>
  <text class="soft" x="360" y="26">out</text>
  <rect class="box" x="10" y="40" width="180" height="42" rx="10"/>
  <text x="100" y="66">bold text</text>
  <rect class="box" x="10" y="92" width="180" height="42" rx="10"/>
  <text x="100" y="118">a web link</text>
  <rect class="box" x="10" y="144" width="180" height="42" rx="10"/>
  <text x="100" y="170">a picture tag</text>
  <path d="M194 61H256"/>
  <path class="solid" d="M254 54l12 7-12 7z"/>
  <path d="M194 113H256"/>
  <path class="solid" d="M254 106l12 7-12 7z"/>
  <rect class="good" x="270" y="40" width="180" height="42" rx="10"/>
  <text x="360" y="66">bold text</text>
  <rect class="good" x="270" y="92" width="180" height="42" rx="10"/>
  <text x="360" y="118">a web link</text>
  <rect class="dash" x="270" y="144" width="180" height="42" rx="10"/>
  <text class="soft" x="360" y="170">dropped</text>
  <path d="M194 165H256"/>
  <path class="solid" d="M254 158l12 7-12 7z"/>
</svg>
== alt
Bold text and a web link come through. The picture tag is dropped.
@end

@web react Bold and links, nothing else
Staff write notes on a tool as HTML, and `Note` shows it raw. Replace that. Keep `b` elements and `a` elements whose `href` is a full `http:` or `https:` address, with no other attributes. Every other element disappears, but its text stays.

`new DOMParser().parseFromString(text, 'text/html')` gives you a parsed copy that runs nothing. Walk its `body.childNodes` and build React elements from them. A text node has `nodeType === 3`.
== file src/App.jsx
function Note({ text }) {
  return <p data-testid="note" dangerouslySetInnerHTML={{ __html: text }} />;
}

const note =
  'Use the <b>blue</b> charger. <a href="https://toolshed.example/charging" onclick="document.title=\'taken\'">Guide</a> ' +
  '<img src="x" onerror="document.title=\'taken\'"> <a href="javascript:document.title=\'taken\'">Video</a> <i>Thanks</i>';

export default function App() {
  return <Note text={note} />;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
function webAddress(href) {
  try {
    return ['http:', 'https:'].includes(new URL(href).protocol);
  } catch {
    return false;
  }
}

function build(node, key) {
  if (node.nodeType === 3) return node.textContent;
  const inside = [...node.childNodes].map(build);
  if (node.nodeName === 'B') return <b key={key}>{inside}</b>;
  if (node.nodeName === 'A' && webAddress(node.getAttribute('href'))) {
    return <a key={key} href={node.getAttribute('href')}>{inside}</a>;
  }
  return <span key={key}>{inside}</span>;
}

function Note({ text }) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return <p data-testid="note">{[...doc.body.childNodes].map(build)}</p>;
}

const note =
  'Use the <b>blue</b> charger. <a href="https://toolshed.example/charging" onclick="document.title=\'taken\'">Guide</a> ' +
  '<img src="x" onerror="document.title=\'taken\'"> <a href="javascript:document.title=\'taken\'">Video</a> <i>Thanks</i>';

export default function App() {
  return <Note text={note} />;
}
== wrong src/App.jsx | deleting the attributes you know are bad
function Note({ text }) {
  const clean = text.replace(/onerror="[^"]*"/g, '').replace(/<script.*?<\/script>/g, '');
  return <p data-testid="note" dangerouslySetInnerHTML={{ __html: clean }} />;
}
const note =
  'Use the <b>blue</b> charger. <a href="https://toolshed.example/charging" onclick="document.title=\'taken\'">Guide</a> ' +
  '<img src="x" onerror="document.title=\'taken\'"> <a href="javascript:document.title=\'taken\'">Video</a> <i>Thanks</i>';
export default function App() {
  return <Note text={note} />;
}
== wrong src/App.jsx | rebuilding the elements but trusting every address
function build(node, key) {
  if (node.nodeType === 3) return node.textContent;
  const inside = [...node.childNodes].map(build);
  if (node.nodeName === 'B') return <b key={key}>{inside}</b>;
  if (node.nodeName === 'A') return <a key={key} href={node.getAttribute('href')}>{inside}</a>;
  return <span key={key}>{inside}</span>;
}
function Note({ text }) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return <p data-testid="note">{[...doc.body.childNodes].map(build)}</p>;
}
const note =
  'Use the <b>blue</b> charger. <a href="https://toolshed.example/charging">Guide</a> <a href="javascript:document.title=\'taken\'">Video</a> <i>Thanks</i>';
export default function App() {
  return <Note text={note} />;
}
== tests
const note = () => screen.getByTestId('note');

test('all the words are still there', () => {
  expect(note().textContent.replace(/\s+/g, ' ')).toBe('Use the blue charger. Guide Video Thanks');
});
test('bold and the web link are kept', () => {
  expect(within(note()).getByText('blue').closest('b')).not.toBeNull();
  expect(within(note()).getByRole('link', { name: 'Guide' })).toHaveAttribute('href', 'https://toolshed.example/charging');
});
test('only b and web links remain, with no extra attributes', () => {
  expect($$('[data-testid="note"] img, [data-testid="note"] i')).toHaveLength(0);
  expect($$('[data-testid="note"] a')).toHaveLength(1);
  expect($('[data-testid="note"] a').getAttributeNames()).toEqual(['href']);
});
test('nothing from the note runs', async () => {
  await wait(100);
  expect(document.title).not.toBe('taken');
});
== hint
Write `build(node, key)`. For a text node return its `textContent`. For an element, first build its children, then decide what to wrap them in.
== hint
`new URL(href)` throws for text that isn't a full address. Check `.protocol` against your two words.
== hint
For an element you don't allow, return its children inside a plain `span`.
== why
Nothing from the input is copied into the page. You read it, then create new elements from your own short list, so an attribute or element you never thought of can't come along.
@end

@deep More than three
The three names overlap. A script can save a search from the address and show it tomorrow, which is stored and DOM based at once. Some writers also describe **mutation XSS**, where the browser's parser rewrites markup that a filter had approved into something different. That's one reason to use a maintained sanitiser and to avoid editing what it returns.
@end

@ask
? Is `element.append(userText)` safe?
Yes. A string given to `append` becomes a text node. Markup in it is shown, not parsed.
? Should I also validate input to stop XSS?
Validate, because an email field should hold an email. But names, reviews and messages may contain `<` for honest reasons, so validation can't be what protects the page.
? Why is it called "cross-site"?
The early cases involved one site getting script into another. The name stayed, although the script usually arrives through the victim site's own pages.
@end

@card What's the difference between stored, reflected and DOM based XSS? :: Stored is saved and served to others. Reflected comes back in the server's reply to that request. DOM based is moved into the page by browser code.
@card Where do you fix XSS? :: Where text enters a page: show it as text, escape it, or build elements. Keep the stored value as written.
@card Why doesn't <code>HttpOnly</code> fix XSS? :: The script can't read the cookie, but it runs in your origin and its requests still carry it.
@card What do you use when users may write HTML? :: A maintained sanitiser such as DOMPurify, kept updated, with its output left alone.
