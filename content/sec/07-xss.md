---
title: Three ways a script gets in
goal: Trace an injected script from where it enters to where it runs, and close that path.
min: 30
needs: sec/injection, sec/origins
---
In Toolshed, members write a short review after borrowing a tool. The tool's page shows the reviews like this:

```js
list.innerHTML += '<li>' + review.text + '</li>';
```

@quiz Ben's review is `Good drill <img src="x" onerror="alert('hello')">`. Asha opens the drill's page. What happens?
- The page shows that text, angle brackets and all | It would with `textContent`. `innerHTML` reads the string as HTML, so the tag becomes a real element.
- Nothing runs, since it isn't inside a `script` tag | An `onerror` attribute holds code too. It runs when the picture fails to load, and `x` isn't a picture.
+ The code runs in Asha's browser, as Toolshed's own code | Right. Ben wrote it, and Asha's browser runs it with everything Toolshed's scripts are allowed to do.
@end

This is **cross-site scripting**, shortened to **XSS**: somebody else's text runs as script on your page. It's injection again, and the interpreter is the browser reading HTML.

What makes it serious is *where* the script runs. It runs in your **origin**, so it can read what's on the page, read your origin's storage, change what Asha sees and send requests that carry her session cookie. Marking that cookie `HttpOnly` stops a script reading it. It doesn't stop the script using it from her own browser.

## Three routes to the same result

@walk text One review box, three kinds of hole
== step
| row Stored: Ben's browser | server saves the review | database | Asha's browser
**Stored XSS.** The text is saved, then served to other people. Ben posts once, and everyone who opens the drill's page gets his review. Nobody has to be tricked into anything.
== step
| row Reflected: a crafted link | Asha's browser | server copies it into HTML | Asha's browser
**Reflected XSS.** Toolshed's search page says "No results for ..." and repeats your words. If the server pastes them into its HTML, a link with markup in the address makes the reply carry that markup. Nothing is stored. Somebody has to get Asha to follow the link.
== step
| ask: A script in the page reads the text after # in the address and writes it with innerHTML. Does the server's HTML contain the attacker's text? :: No, the browser builds it | Yes, always | Only if the database is involved
| row DOM based: a crafted link | Asha's browser | your own script moves it into the page
**DOM based XSS.** The whole journey happens in the browser. The part of an address after `#` is never sent to the server, so your server logs may show nothing at all.
== step
| row Fix all three: untrusted text | point where it enters HTML | shown as text
The routes differ, and the broken moment is the same: text met a place where it was read as markup or code. That is where you fix it.
@end

To find such places, people talk about **sources** and **sinks**. A source is where outside text comes from. A sink is a place that can turn text into markup or code.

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

## Why removing script tags fails

The first idea many people have is to delete what looks dangerous.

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

@why Why you fix the output, and leave the input alone
HTML mixes markup and text in one string, so the browser can only tell them apart by characters such as `<`. **Escaping** swaps those characters for codes that display them: `<` becomes `&lt;`.

The same review might go to an HTML page, a JSON reply, a plain text email and a spreadsheet. Each needs different treatment, and at saving time you don't know all of them. So store what the person wrote, after validating it, and escape at the moment you put it into a page. Rows already in the database are then covered too.
@end

For pages built in the browser, use the safe methods in the table. For pages built on a server, use a template tool that escapes every value unless you say otherwise.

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

Now the two server-side routes. `html.js` below is a small auto-escaping template: values you put into `` html`...` `` are escaped. You'll write one like it in the next lesson.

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

## Frameworks, and text that must keep some formatting

React, Vue and similar frameworks escape the text you put into a page. They also have an **escape hatch** that doesn't: `dangerouslySetInnerHTML` in React, `v-html` in Vue. And a framework doesn't always check link addresses that come from data.

Sometimes people should be able to format their text, say with bold and links. Escaping everything would show the tags. The usual answer is a **sanitiser**, a library that parses the HTML and keeps only what's on its allowlist. At work, use a maintained one such as DOMPurify, keep it updated, and don't edit its output afterwards. The exercise below builds a tiny one so that you know what it's doing.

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

@quiz A colleague says, "We use React and our session cookie is `HttpOnly`, so XSS isn't our problem." What's the best answer?
- Agreed, a script would have nothing to steal | It could still read pages and act as the visitor, because the browser attaches the cookie for it.
+ Both help, but raw HTML, link addresses and our own DOM code can still let script in | Right. Look for escape hatches, `href` values from data and direct use of `innerHTML`.
- React is only safe if we also escape text before giving it to React | React escapes it already. Escaping twice shows `&lt;` on screen.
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
