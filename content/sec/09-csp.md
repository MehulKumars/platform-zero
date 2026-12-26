---
title: A second wall
goal: Write a content policy that stops injected script, and roll it out without breaking the site.
min: 20
v: 2
needs: sec/output-contexts, api/express
---
Toolshed's pages escape everything. Then someone adds a branch notice in a hurry and pastes it into the page unescaped. One forgotten line is enough for XSS, unless something else is standing behind it.

That something is a **Content Security Policy**, or **CSP**. It's a response header in which your server tells the browser what this page may load and run.

@flow The server sets the rules, the browser keeps them
== between Your server | Visitor's browser
== steps
1 > 2 the page, plus a policy header
2 . reads the policy first
2 . meets an injected handler
2 . refuses to run it
@end

@quiz The policy says scripts may only come from Toolshed's own files. An unescaped notice adds `<img src="x" onerror="hi()">`. What happens?
- The browser removes the whole notice from the page | A policy limits loading and running. It doesn't edit your HTML.
+ The image element is still added, but `hi()` doesn't run | Right. Code written inside the HTML, including in attributes, is blocked unless the policy allows it.
- `hi()` runs, because the notice came from Toolshed's own server | The handler is inline code, not one of your script files. The browser can't tell who typed it.
@end

@word CSP :: Content Security Policy: a response header that says what a page may load and run.

## Reading a policy

A policy is a list of **directives** separated by `;`. Each one names a kind of thing, then the places it may come from.

@anatomy http Two directives
Content-Security-Policy: default-src 'self'; img-src https://photos.toolshed.example
== part default-src :: Fallback | For every kind of thing that has no directive of its own.
== part 'self' :: Your origin | Only files from your own site.
== part img-src :: Pictures | Replaces the fallback for pictures.
== part https://photos.toolshed.example :: A source | The one place pictures may come from.
@end

A script written inside the HTML, between `<script>` tags or in an `on...` attribute, is called **inline**. A `script-src` or `default-src` blocks inline script unless it says otherwise.

@word directive, directives :: One rule in a policy, such as `img-src 'self'` for pictures.
@word ~inline :: Written inside the HTML itself, such as code in an `onclick` attribute.

@rule How a policy is read
1. `script-src` covers scripts, `img-src` pictures, `object-src` old plugin content, and so on.
2. A kind with no directive of its own uses `default-src`.
3. `base-uri`, `form-action` and `frame-ancestors` don't fall back. Leave one out and it allows anything.
4. `base-uri` limits the `<base>` element, which changes where relative addresses point.
5. With no `default-src` and no directive of its own, a kind is allowed.
@end

@quiz Under `default-src 'self'; img-src https://photos.toolshed.example`, may the page show `/logo.png` from your own site?
- Yes, `default-src 'self'` allows your own site | `default-src` is only a fallback. Pictures have their own directive, so the fallback isn't asked.
+ No, `img-src` replaces the fallback for pictures, and it doesn't list your site | Right. A specific directive replaces `default-src`. It doesn't add to it.
- Yes, your own site is always allowed | Nothing is allowed by itself once a directive covers it. You have to write `'self'`.
@end

## A nonce marks your own scripts

An injected script and yours look alike in the HTML. A **nonce** tells them apart. It's a random value your server makes for one response, puts in the header, and writes on each script tag it meant to be there.

@pic The header and your tag carry the same value
<svg viewBox="0 0 460 214">
  <rect class="main" x="100" y="14" width="260" height="46" rx="8"/>
  <text x="230" y="42">header: nonce R4nd</text>
  <path d="M170 66L110 118M290 66l60 52"/>
  <rect class="good" x="10" y="124" width="200" height="46" rx="8"/>
  <text x="110" y="152">your tag: R4nd</text>
  <rect class="bad" x="250" y="124" width="200" height="46" rx="8"/>
  <text x="350" y="152">injected: none</text>
  <text x="110" y="200">runs</text>
  <text x="350" y="200">blocked</text>
</svg>
== alt
The header names a nonce. Your script tag carries the same nonce and runs. The injected tag has none and is blocked.
@end

```http
Content-Security-Policy: script-src 'nonce-R4nd' 'strict-dynamic'; object-src 'none'; base-uri 'none'
```

This shape is usually called a **strict** policy. `'strict-dynamic'` means a script you trusted may load further scripts, and they're trusted too. A real nonce is new for every response and impossible to guess, such as 16 bytes from `randomBytes`.

@word nonce, nonces :: A random value made for one response, which marks the script tags your server meant to send.

@walk html One page, four things that got in
The header is `script-src 'nonce-R4nd' 'strict-dynamic'; object-src 'none'; base-uri 'none'`.
== code
<script nonce="R4nd" src="/app.js"></script>
<script>one()</script>
<img src="x" onerror="two()">
<a href="javascript:three()">Guide</a>
<a href="https://evil.test/">Claim your refund</a>
== step 1
| app.js = runs
This is your tag. Its nonce matches the header.
== step 2
| one() = blocked
| ask: Why can't the attacker add the right nonce to this tag? :: They can't know the value this response will have | Browsers hide the header from HTML | Nonces only work on files
The injected tag has no nonce. The attacker wrote their text before this response existed, and the value is random.
== step 3
| two() = blocked
Attributes can't carry a nonce, so every inline handler is blocked. That includes your own: move them into a script file with `addEventListener`.
== step 4
| three() = blocked
A `javascript:` address is inline code too.
== step 5
| the fake link = still on the page
No script is involved, so the policy has nothing to stop. Injected HTML can still mislead people, which is why you still fix the bug.
@end

@sort Under `script-src 'nonce-R4nd' 'strict-dynamic'`, does it run?
== buckets
Runs
Blocked
== items
1 Your `<script nonce="R4nd">` block | The nonce matches.
1 A script element that your trusted script creates with `createElement` and appends | `'strict-dynamic'` passes the trust on.
2 `<button onclick="save()">` that you wrote | Inline handlers are blocked, yours too.
2 A comment holding `<script src="/uploads/a.js">` | The file is on your own site, but the tag has no nonce.
2 `eval()` called by your own script | `eval` turns a string into code, and needs `'unsafe-eval'`.
2 A comment holding `<script nonce="guess">` | A wrong nonce is no better than none.
== why
The browser asks one thing of each script tag in your HTML: did the server vouch for it in this response?
@end

## Three ways people undo it

### Allowing everything inline

`'unsafe-inline'` allows all inline script, which is the thing you're trying to stop. It's often added "to make it work". Modern browsers ignore it when a nonce or hash is also listed, so you'll see it kept only as a fallback for very old ones.

### Reusing or handing out the nonce

The second way is a nonce made once at startup. It's the same in every response, so anyone can read it and copy it.

The third is adding nonces by rewriting the finished page.

@spot js The policy is strict, and injected scripts still run. Which line causes it?
== code
app.get('/notice', (req, res) => {
  const nonce = randomBytes(16).toString('base64');  ~~ Random and new for each response, which is right.
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}'; object-src 'none'; base-uri 'none'`);  ~~ A reasonable policy.
  const page = `<p>${branch.notice}</p><script src="/app.js"></script>`;  ~~ Unescaped, so a real bug. The policy is there to catch it.
  res.send(page.replaceAll('<script', `<script nonce="${nonce}"`));  //!!
});
== why
The replace can't know which tags you wrote. It hands the nonce to an injected tag as well, so the policy vouches for it. Put `nonce="${nonce}"` into the tags in your template, one by one.
@end

@web api A fresh nonce for every response
`GET /` shows a branch notice. It isn't escaped, on purpose: leave that line alone and let the policy catch it. Send a strict policy with a new random nonce each time, and put the nonce on your own script tag only.

The preview doesn't enforce CSP from a server header, so the checks read what you send.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { branch } from './db.js';

const app = express();

app.get('/', (req, res) => {
  res.send(`<h1>Eastside</h1>
<div>${branch.notice}</div>
<script src="/app.js"></script>`);
});

app.listen(3000);
== lock db.js
export const branch = { notice: 'Closed Monday<script>hi()</script>' };
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { branch } from './db.js';

const app = express();

app.get('/', (req, res) => {
  const nonce = randomBytes(16).toString('base64');
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<h1>Eastside</h1>
<div>${branch.notice}</div>
<script nonce="${nonce}" src="/app.js"></script>`);
});

app.listen(3000);
== wrong server.js | making the nonce once, when the server starts
import express from 'express';
import { randomBytes } from 'node:crypto';
import { branch } from './db.js';

const app = express();
const nonce = randomBytes(16).toString('base64');

app.get('/', (req, res) => {
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<h1>Eastside</h1><div>${branch.notice}</div><script nonce="${nonce}" src="/app.js"></script>`);
});

app.listen(3000);
== wrong server.js | adding the nonce to every script tag in the finished page
import express from 'express';
import { randomBytes } from 'node:crypto';
import { branch } from './db.js';

const app = express();

app.get('/', (req, res) => {
  const nonce = randomBytes(16).toString('base64');
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<h1>Eastside</h1><div>${branch.notice}</div><script src="/app.js"></script>`.replaceAll('<script', `<script nonce="${nonce}"`));
});

app.listen(3000);
== tests
const get = async () => {
  const r = await api.get('/');
  const policy = r.headers['content-security-policy'] ?? '';
  const nonce = /'nonce-([^']+)'/.exec(policy)?.[1];
  const doc = new DOMParser().parseFromString(r.text, 'text/html');
  return { policy, nonce, scripts: [...doc.querySelectorAll('script')] };
};

test('the policy is strict', async () => {
  const { policy, nonce } = await get();
  expect(nonce, 'a nonce in the header').toBeTruthy();
  expect(policy).toContain("'strict-dynamic'");
  expect(policy).toContain("object-src 'none'");
  expect(policy).toContain("base-uri 'none'");
  expect(policy).not.toContain('unsafe');
});
test('your script carries the nonce from the header', async () => {
  const { nonce, scripts } = await get();
  const own = scripts.find((s) => s.getAttribute('src') === '/app.js');
  expect(own.getAttribute('nonce')).toBe(nonce);
});
test('the injected script gets no nonce', async () => {
  const { scripts } = await get();
  const injected = scripts.find((s) => s.textContent === 'hi()');
  expect(injected.getAttribute('nonce')).toBeNull();
});
test('each response has a new long nonce', async () => {
  const a = (await get()).nonce;
  const b = (await get()).nonce;
  expect(a.length).toBeGreaterThanOrEqual(20);
  expect(a).not.toBe(b);
});
== hint
Make the nonce inside the route: `randomBytes(16).toString('base64')`.
== hint
Set the header with `res.set` before you send, and write `nonce="${nonce}"` into your one script tag.
== why
The injected tag is still in the page. It has no nonce, so a browser refuses to run it. The unescaped line is still a bug to fix: the policy does nothing about injected links or forms.
@end

@why Why a nonce and not a list of trusted sites
The first policies listed hosts. The lists grew long, and a large host often serves some file that can be steered into running other code. Research from Google found most such lists could be bypassed. A nonce is about the tag itself. The price is that the server must build each page, and no cache may hand everybody the same nonce.
@end

## Rolling it out

Switching a strict policy on for an old site usually breaks something. So first send it as `Content-Security-Policy-Report-Only`.

@flow Report first, enforce later
== between Visitor's browser | Your server
== steps
2 > 1 page with a report-only policy
1 . runs everything as before
1 > 2 reports what it would have blocked
2 . you fix those pages
2 > 1 page with the enforced policy
@end

Reports show in the browser's console, and the `report-to` or older `report-uri` directive can send them to your server.

@order text Put a safe rollout in order
== lines
Send the policy as Report-Only
Read what the browser says it would block
Move inline handlers into script files and tag your scripts
Switch to the enforcing header
== why
Report-only breaks nothing, so it shows you the damage in advance. Enforce only when the reports about your own code have stopped.
@end

For a static page there's no server to make a nonce. You list a **hash** of each inline script instead, such as `'sha256-...'`. The browser hashes the script and compares. Change one space and it no longer matches.

@deep Trusted Types: sinks that refuse strings
A nonce can't stop your own script from passing attacker text to `innerHTML`. With `require-trusted-types-for 'script'` in the policy, sinks such as `innerHTML` throw a `TypeError` when given a plain string. They accept only objects made by a policy object you registered, which is where your sanitiser goes:

```js
const clean = trustedTypes.createPolicy('notes', {
  createHTML: (text) => DOMPurify.sanitize(text),
});
box.innerHTML = clean.createHTML(note);
```

It works across the major browsers' current versions since February 2026. Older ones ignore it, so treat it as one more layer.
@end

## Fix the page, then add the wall

A CSP is a backstop. It limits what an injected script can do. It doesn't remove the injected markup, stop every way of leaking data or replace escaping. So you do both, in this order.

@pic Two layers, and what each one does
<svg viewBox="0 0 460 190">
  <rect class="dash" x="10" y="10" width="440" height="170" rx="12"/>
  <text x="230" y="38">policy: injected script doesn't run</text>
  <rect class="box" x="50" y="56" width="360" height="104" rx="10"/>
  <text x="230" y="86">escaping: nothing gets injected</text>
  <rect class="main" x="140" y="102" width="180" height="42" rx="8"/>
  <text x="230" y="128">your page</text>
</svg>
== alt
Escaping is the inner layer around the page, and the policy is the outer one.
@end

This page has one new habit to remove. The policy will block its `onclick`, so put the name in `data-name`.

@web api Fix the branch page, then add the wall
`GET /branch?q=...` has several XSS holes: a reflected search, stored notes, and values in the wrong context. Fix them all, keeping the database as it is. Then send a strict policy with a fresh nonce, and give your own script that nonce. Replace the `onclick` with `data-name`, since the policy would block it.

A note may hold any characters. The owner's website may only be linked if it's `http:` or `https:`.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { notes, owner } from './db.js';

const app = express();

app.get('/branch', (req, res) => {
  const q = String(req.query.q ?? '');
  res.send(`<p id="q">You searched for ${q}</p>
<ul>${notes.map((n) => `<li>${n}</li>`).join('')}</ul>
<a id="site" href="${owner.website}">Website</a>
<button onclick="greet('${owner.name}')">Greet</button>
<script src="/app.js"></script>`);
});

app.listen(3000);
== lock db.js
export const notes = ['Bring a bag & gloves', '<img src=x onerror=hi()>'];
export const owner = { name: "D'Arcy", website: 'javascript:hi()' };
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';
import { notes, owner } from './db.js';

const app = express();

const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => CODES[c]);
const webAddress = (s) => URL.canParse(s) && ['http:', 'https:'].includes(new URL(s).protocol);

app.get('/branch', (req, res) => {
  const q = String(req.query.q ?? '');
  const nonce = randomBytes(16).toString('base64');
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<p id="q">You searched for ${escapeHtml(q)}</p>
<ul>${notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
${webAddress(owner.website) ? `<a id="site" href="${escapeHtml(owner.website)}">Website</a>` : ''}
<button data-name="${escapeHtml(owner.name)}">Greet</button>
<script nonce="${nonce}" src="/app.js"></script>`);
});

app.listen(3000);
== wrong server.js | relying on the policy and leaving the markup unescaped
import express from 'express';
import { randomBytes } from 'node:crypto';
import { notes, owner } from './db.js';

const app = express();

app.get('/branch', (req, res) => {
  const nonce = randomBytes(16).toString('base64');
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<p id="q">You searched for ${String(req.query.q ?? '')}</p>
<ul>${notes.map((n) => `<li>${n}</li>`).join('')}</ul>
<a id="site" href="${owner.website}">Website</a>
<button data-name="${owner.name}">Greet</button>
<script nonce="${nonce}" src="/app.js"></script>`);
});

app.listen(3000);
== wrong server.js | escaping everything but keeping the handler and the website link
import express from 'express';
import { randomBytes } from 'node:crypto';
import { notes, owner } from './db.js';

const app = express();
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const e = (s) => String(s).replace(/[&<>"']/g, (c) => CODES[c]);

app.get('/branch', (req, res) => {
  const nonce = randomBytes(16).toString('base64');
  res.set('Content-Security-Policy', `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  res.send(`<p id="q">You searched for ${e(req.query.q ?? '')}</p>
<ul>${notes.map((n) => `<li>${e(n)}</li>`).join('')}</ul>
<a id="site" href="${e(owner.website)}">Website</a>
<button onclick="greet('${e(owner.name)}')">Greet</button>
<script nonce="${nonce}" src="/app.js"></script>`);
});

app.listen(3000);
== tests
const get = async (q = 'saw') => {
  const r = await api.get('/branch?q=' + encodeURIComponent(q));
  return { policy: r.headers['content-security-policy'] ?? '', doc: new DOMParser().parseFromString(r.text, 'text/html') };
};

test('the search is shown as text', async () => {
  const { doc } = await get('<img src=x> saws');
  expect(doc.querySelector('#q').textContent).toBe('You searched for <img src=x> saws');
  expect(doc.querySelectorAll('img')).toHaveLength(0);
});
test('notes are shown exactly as stored', async () => {
  const { doc } = await get();
  expect([...doc.querySelectorAll('li')].map((li) => li.textContent)).toEqual(load('db.js').notes);
});
test('no handler attributes or javascript: links remain', async () => {
  const { doc } = await get();
  const all = [...doc.querySelectorAll('*')];
  expect(all.flatMap((el) => el.getAttributeNames()).filter((a) => a.startsWith('on'))).toEqual([]);
  expect(all.filter((el) => /^javascript:/i.test(el.getAttribute('href') ?? ''))).toHaveLength(0);
  expect(doc.querySelector('button').getAttribute('data-name')).toBe("D'Arcy");
});
test('a strict policy with a fresh nonce covers your script', async () => {
  const a = await get();
  const b = await get();
  const nonce = (p) => /'nonce-([^']+)'/.exec(p)?.[1];
  expect(nonce(a.policy)).toBeTruthy();
  expect(nonce(a.policy)).not.toBe(nonce(b.policy));
  expect(a.policy).toContain("object-src 'none'");
  expect(a.policy).toContain("base-uri 'none'");
  expect(a.policy).not.toContain('unsafe');
  expect(a.doc.querySelector('script').getAttribute('nonce')).toBe(nonce(a.policy));
});
== hint
Fix the holes first: one `escapeHtml`, used for the search, each note and the name, and a scheme check for the website.
== hint
The button becomes `<button data-name="...">`. The listener belongs in `app.js`.
== hint
Then make the nonce inside the route, set the header and add `nonce` to your script tag.
== why
Escaping, URL checking and moving code out of attributes remove the bugs. The policy is there for the next one somebody adds.
@end

@ask
? Should my policy have `default-src` too?
It's a good addition once the script rules work, since it limits pictures, fonts and connections. Start with the strict script policy, which does the most against XSS.
? Can I set a policy with a `<meta>` tag?
Yes, for most directives, when you can't set headers. It applies only from where it appears, and it can't carry `frame-ancestors` or report-only mode.
? Do I need this if I use React?
It's still useful. React lowers the chance of a hole, and the policy limits what happens if one appears through raw HTML, a link from data or a third party script.
@end

@card What does a CSP nonce prove to the browser? :: That the server meant this script tag to be in this response.
@card What must a nonce be? :: New for every response, random and unguessable, and written only on tags you chose.
@card How do you introduce a strict policy safely? :: Send it as Report-Only first, fix what it reports, then enforce it.
@card Why still escape when you have a CSP? :: The policy is a backstop. Injected HTML stays on the page and can still mislead.
