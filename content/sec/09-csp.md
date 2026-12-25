---
title: A second wall
goal: Write a content policy that stops injected script, and roll it out without breaking the site.
min: 30
needs: sec/output-contexts, api/express
---
Toolshed's templates escape everything. Then someone adds a "branch notice" box in a hurry and pastes the notice into the page unescaped. One forgotten line is enough for XSS, unless something else is standing behind it.

That something is a **Content Security Policy**, or **CSP**: a response header in which your server tells the browser what this page is allowed to load and run.

@quiz The policy says scripts may only come from Toolshed's own files. An unescaped notice adds `<img src="x" onerror="hi()">`. What happens?
- The browser removes the whole notice from the page | A policy limits loading and running. It doesn't edit your HTML.
+ The image element is still added, but `hi()` doesn't run | Right. Code written inside the HTML, including in attributes, is blocked unless the policy allows it.
- `hi()` runs, because the notice came from Toolshed's own server | The handler is inline code, not one of your script files. The browser can't tell who typed it.
@end

## Reading a policy

A policy is a list of **directives** separated by `;`. Each names a kind of thing and then the places it may come from.

```http
Content-Security-Policy: default-src 'self'; img-src 'self' https://photos.toolshed.example
```

`'self'` means your own origin. A script that is written inside the HTML, between `<script>` tags or in an `on...` attribute, is called **inline**. Any `script-src` or `default-src` blocks inline script unless it says otherwise.

@rule How a policy is read
1. `script-src` covers scripts, `img-src` pictures, `object-src` old plugin content, and so on.
2. A kind with no directive of its own uses `default-src`.
3. `base-uri`, `form-action` and `frame-ancestors` don't fall back to `default-src`. If you leave one out, it allows anything.
4. `base-uri` limits the `<base>` element, which changes where relative addresses point.
5. Without `default-src` or a specific directive, that kind of thing is allowed.
@end

## Telling your scripts from injected ones

An injected script and yours look alike in the HTML. A **nonce** separates them. It is a random value your server makes for one response, puts in the header, and writes on each script tag it meant to be there.

```http
Content-Security-Policy: script-src 'nonce-mF3kq9Zp0yWc2r1TqJx8Lg==' 'strict-dynamic'; object-src 'none'; base-uri 'none'
```

```html
<script nonce="mF3kq9Zp0yWc2r1TqJx8Lg==" src="/app.js"></script>
```

This shape is usually called a **strict** policy. `'strict-dynamic'` means that a script you trusted may load further scripts, and they're trusted too. The nonce must be new for every response and impossible to guess, for example 16 bytes from `randomBytes`.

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

@why Why a nonce and not a list of trusted sites
The first policies listed hosts: scripts from here and there are fine. In practice the lists grew long, and a large host often serves some file that can be steered into running other code, so research from Google found most such lists could be bypassed. A list also says nothing about *which tag* asked for a file.

A nonce is about the tag itself. The price is that the server must build each page, and no cache may hand the same nonce to everybody.
@end

## Three ways people undo it

`'unsafe-inline'` allows all inline script, which is the thing you're trying to stop. It's often added "to make it work". Modern browsers ignore it when a nonce or hash is also listed, so you'll see it kept only as a fallback for very old ones.

A **fixed** nonce is the second. The third is adding nonces by rewriting the finished page.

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

@fill js Finish the strict header, then check what was built
== code
const nonce = 'k2n8Qm';
const policy = [
  `[[script-src]] 'nonce-${nonce}' '[[strict-dynamic]]'`,
  `object-src [['none']]`,
  `[[base-uri]] 'none'`,
].join('; ');
console.log(policy);
== output
script-src 'nonce-k2n8Qm' 'strict-dynamic'; object-src 'none'; base-uri 'none'
== why
`script-src` holds the nonce. `object-src 'none'` shuts out plugin content, and `base-uri 'none'` stops an injected `<base>` from sending your relative script addresses elsewhere. `base-uri` has to be written out, because it doesn't fall back.
@end

## Rolling it out

Switching a strict policy on for an old site usually breaks something. So first send it as `Content-Security-Policy-Report-Only`. The browser runs everything as before and reports what it **would** have blocked. You see the reports in the console, or have them sent to your server with the `report-to` or older `report-uri` directive. Fix those places, then switch to the enforcing header.

For a static page there's no server to make a nonce. You list a **hash** of each inline script instead, such as `'sha256-...'`. The browser hashes the script and compares. Change one space in the script and the hash no longer matches.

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

Now model the browser's decision yourself, for inline scripts.

@code js Would this inline script run?
Write `allows(policy, script)`. `policy` is a header value. `script` is `{ nonce, hash }`: the nonce on the tag (or `undefined`) and the hash of its contents, such as `'sha256-abc='`.

- Use the `script-src` directive, or `default-src` if there is none. With neither, the script runs.
- `'nonce-X'` allows a tag whose nonce is `X`. `'sha256-...'` allows a matching hash.
- `'unsafe-inline'` allows anything, **unless** the list also holds a nonce, a hash or `'strict-dynamic'`.
== starter
function allows(policy, script) {
  return policy.includes("'unsafe-inline'") || policy.includes(`'nonce-${script.nonce}'`);
}
== solution
function allows(policy, script) {
  const directives = {};
  for (const part of policy.split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name && !(name in directives)) directives[name] = values;
  }
  const list = directives['script-src'] ?? directives['default-src'];
  if (!list) return true;
  if (script.nonce !== undefined && list.includes(`'nonce-${script.nonce}'`)) return true;
  if (list.includes(`'${script.hash}'`)) return true;
  const specific = list.some((v) => /^'(nonce-|sha256-|sha384-|sha512-|strict-dynamic')/.test(v));
  return list.includes("'unsafe-inline'") && !specific;
}
== tests
const s = { nonce: undefined, hash: "sha256-abc=" };
const n = { nonce: "R4nd", hash: "sha256-zzz=" };
check("matching nonce", allows("script-src 'nonce-R4nd'", n), true);
check("wrong nonce", allows("script-src 'nonce-Other'", n), false);
check("matching hash", allows("script-src 'sha256-abc='", s), true);
check("no script rules at all", allows("img-src 'self'", s), true);
check("default-src is the fallback", allows("default-src 'self'", s), false);
check("script-src replaces default-src", allows("default-src 'unsafe-inline'; script-src 'self'", s), false);
check("unsafe-inline alone", allows("script-src 'self' 'unsafe-inline'", s), true);
check("a nonce switches unsafe-inline off", allows("script-src 'unsafe-inline' 'nonce-R4nd'", s), false);
check("strict-dynamic switches it off", allows("script-src 'unsafe-inline' 'strict-dynamic'", s), false);
check("a nonce under style-src is not for scripts", allows("style-src 'nonce-R4nd'; script-src 'self'", n), false);
check("no nonce is not the text undefined", allows("script-src 'nonce-undefined'", s), false);
== wrong
function allows(policy, script) {
  const list = policy.split(';').find((p) => p.trim().startsWith('script-src')) ?? policy;
  return list.includes("'unsafe-inline'") || list.includes(`'nonce-${script.nonce}'`) || list.includes(`'${script.hash}'`);
}
== hint
First split the header at `;`, then each part at spaces. The first word is the directive's name.
== hint
Pick one list: `script-src ?? default-src`. Every later question is asked of that list only.
== why
The two surprises are both rules of real browsers: a directive replaces `default-src` and doesn't add to it, and listing a nonce or hash makes `'unsafe-inline'` count for nothing.
@end

## Making the dangerous sinks refuse strings

A nonce can't stop your own script from passing attacker text to `innerHTML`. **Trusted Types** can help there. With `require-trusted-types-for 'script'` in the policy, sinks such as `innerHTML` throw a `TypeError` when given a plain string. They accept only objects made by a **policy** you registered, which is where your sanitiser goes:

```js
const clean = trustedTypes.createPolicy('notes', {
  createHTML: (text) => DOMPurify.sanitize(text),
});
box.innerHTML = clean.createHTML(note);
```

It works across the major browsers' current versions since February 2026. Older ones ignore it, so treat it as one more layer and keep using `textContent` where text is all you need.

A CSP is a backstop. It limits what an injected script can do, and it doesn't remove the markup, stop every way of leaking data or replace escaping.

Time to put this unit together.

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
? Should my own policy have `default-src` too?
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
