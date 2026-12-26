---
title: What a cookie promises
goal: Set a session cookie so only the right requests carry it.
min: 20
v: 2
needs: sec/origins, api/express
---
You sign in to Toolshed once, and for the rest of the day every page knows it's you. You never type the password again, and no code of yours sends it.

@flow Signing in, then coming back
== between Your browser | Toolshed
== steps
1 > 2 name and password
2 > 1 `Set-Cookie: sid=9f2c...`
1 . keeps the cookie
1 > 2 `GET /loans` with `Cookie: sid=9f2c...`
2 > 1 your loans
@end

A **cookie** is a small named value that a server asks the browser to keep. The browser sends it back by itself on later requests that match.

@word cookie, cookies :: A small named value a server asks the browser to keep, which the browser sends back on later requests.
@word session id, session ids :: A long random value that tells the server which sign-in a request belongs to.

The value here is your **session id**, an **id** that stands for your sign-in. Whoever can get your browser to send it, or can copy it, acts as you.

@quiz Toolshed's cookie has no settings beyond its name and value. Which of these can get at it?
+ A script running on the Toolshed page | Without `HttpOnly`, `document.cookie` hands it to any script there.
+ The network, if the browser ever requests the site over plain `http` | Without `Secure`, the cookie goes along unprotected.
+ The member themselves, who can read and edit it | A cookie lives on their computer. No attribute changes that.
- A script on an unrelated site, by reading `document.cookie` | `document.cookie` shows only cookies belonging to the page it runs on.
@end

The member can edit their own cookies, so the server trusts none of the values until it has looked them up. The other holes are closed with **attributes**, settings written after the value.

## Attributes close the holes

@anatomy http A session cookie header
Set-Cookie: sid=9f2c; Secure; HttpOnly; Max-Age=28800
== part sid=9f2c :: Name and value | What the browser sends back.
== part Secure :: **HTTPS** only | HTTPS is encrypted. The cookie never goes without it. Chrome and Firefox let `localhost` through.
== part HttpOnly :: Hidden from scripts | `document.cookie` doesn't show it.
== part Max-Age=28800 :: Lifetime | Seconds. Here 8 hours.
@end

Without `Max-Age` or `Expires` it's a **session cookie**, kept until the browser closes. A browser that restores tabs may restore it too.

### HttpOnly hides it from scripts, only

`HttpOnly` stops scripts reading the cookie. The browser still attaches it to requests, including requests a script makes.

@quiz A script gets injected into a Toolshed page. The session cookie is `HttpOnly`. What can the script do?
- Nothing, because it can't see the cookie | It doesn't need to see it.
+ Send requests to Toolshed that carry the cookie, and so act as the member while the page is open | The browser attaches it. `HttpOnly` stops the script copying the id to use elsewhere, which is worth having.
- Copy the session id with `document.cookie` | That's the one thing `HttpOnly` does prevent.
@end

## Which addresses get it

A cookie with no `Domain` goes back to **exactly the host that set it**. With `Domain=toolshed.example`, it also goes to **every subdomain**, including an old blog that someone else looks after.

@pic One attribute, three receivers
<svg viewBox="0 0 460 230">
  <text x="115" y="24">no Domain</text>
  <text class="code" x="345" y="24">Domain set</text>
  <rect class="good" x="10" y="40" width="210" height="50" rx="8"/>
  <text x="115" y="71">toolshed.example</text>
  <rect class="dash" x="10" y="102" width="210" height="50" rx="8"/>
  <text class="soft" x="115" y="133">blog: nothing</text>
  <rect class="dash" x="10" y="164" width="210" height="50" rx="8"/>
  <text class="soft" x="115" y="195">api: nothing</text>
  <rect class="good" x="240" y="40" width="210" height="50" rx="8"/>
  <text x="345" y="71">toolshed.example</text>
  <rect class="bad" x="240" y="102" width="210" height="50" rx="8"/>
  <text x="345" y="133">blog: gets it</text>
  <rect class="bad" x="240" y="164" width="210" height="50" rx="8"/>
  <text x="345" y="195">api: gets it</text>
</svg>
== alt
Without Domain only toolshed.example receives the cookie. With Domain set, the blog and api subdomains receive it too.
@end

So leaving `Domain` out is the tighter choice. `Path` looks like a limit too, but pages on one origin can read each other, whatever their paths.

### A site is looser than an origin

A **site** is the scheme plus the **registrable domain**, the part of a host name that someone can register. Subdomains and ports don't count.

@pic Same site, different origins
<svg viewBox="0 0 460 190">
  <rect class="dash" x="10" y="10" width="440" height="170" rx="12"/>
  <text x="230" y="36">one site: https + toolshed.example</text>
  <rect class="box" x="24" y="54" width="198" height="110" rx="8"/>
  <text x="123" y="96">app.toolshed</text>
  <text x="123" y="118">.example</text>
  <text class="soft" x="123" y="146">an origin</text>
  <rect class="box" x="238" y="54" width="198" height="110" rx="8"/>
  <text x="337" y="96">api.toolshed</text>
  <text x="337" y="118">.example</text>
  <text class="soft" x="337" y="146">another origin</text>
</svg>
== alt
app.toolshed.example and api.toolshed.example are two origins inside one site.
@end

Where the registrable part starts comes from a published list, the Public Suffix List. It has entries such as `co.uk` and `github.io`, under which different people register names.

@word ~site, sites :: The scheme plus the registrable domain, so `app.toolshed.example` and `api.toolshed.example` are one site.

@predict js The registrable domain is given with each address. What does this print?
const origin = (a) => new URL(a.url).origin;
const site = (a) => new URL(a.url).protocol + '//' + a.domain;
const desk = { url: 'https://app.toolshed.example/desk', domain: 'toolshed.example' };
const others = [
  { url: 'https://api.toolshed.example/loans', domain: 'toolshed.example' },
  { url: 'http://app.toolshed.example/', domain: 'toolshed.example' },
  { url: 'https://app.toolshed.example:8443/', domain: 'toolshed.example' },
];
for (const other of others) {
  console.log(origin(desk) === origin(other), site(desk) === site(other));
}
== output
false true
false false
false true
== why
The API has another host, so it's a different origin on the same site. Plain `http` changes the scheme, which changes both. A different port makes a new origin and leaves the site alone.
@end

## SameSite and other sites

A request is **cross-site** when the page that caused it is on another site from the address it goes to. `SameSite` says what happens then.

| Value | On cross-site requests, the cookie is sent |
|---|---|
| `Strict` | never |
| `Lax` | only when the whole tab moves there with a safe method, such as following a link (`GET`) |
| `None` | always, unless the browser blocks third-party cookies. It must also be `Secure` |

Same-site requests carry it in all three cases. Browsers disagree on a missing `SameSite`, so always write it.

@quiz Toolshed's cookie is `SameSite=Lax`. A page on `newsletter.example` is involved in each case. Which requests carry the cookie? Choose all that apply.
+ You click a link there to `https://toolshed.example/loans` | A top-level navigation with `GET`. This is why a link from an email finds you signed in.
- A form there submits a `POST` to Toolshed | Cross-site, and `POST` isn't a safe method. This is the case `Lax` was made to stop.
- Its script fetches `https://toolshed.example/loans` with `credentials: 'include'` | That isn't the tab navigating. No cookie.
- An image there points at Toolshed | Also a background request, so no cookie.
+ Then, on the Toolshed page you reached by the link, you submit a form | Now the page causing the request is Toolshed itself, so it's same-site.
@end

With `Strict`, a link from a reminder email would arrive looking signed out. That's why `Lax` is the usual choice for a session.

## Set the session cookie well

A server can't see which attributes a cookie was set with, only its name and value. A name starting `__Host-` carries proof with it.

| A browser accepts `__Host-` only with | |
|---|---|
| `Secure` | sent over HTTPS |
| `Path=/` | every path |
| no `Domain` | this host alone, so a subdomain can't plant one |

@anatomy http The shape to aim for
Set-Cookie: __Host-sid=9f2c; Path=/; Secure; SameSite=Lax
== part __Host- :: Prefix | Makes the browser enforce the three rules above.
== part Path=/ :: Every path | Required by the prefix.
== part Secure :: HTTPS only | Also required.
== part SameSite=Lax :: Other sites | On cross-site requests, links send it and `POST` forms don't.
@end

@fill js Complete the strongest reasonable session cookie for Toolshed
Members follow links from reminder emails and should arrive signed in.
== code
const parts = [
  '[[__Host-]]sid=abc123',
  '[[Secure]]',
  '[[HttpOnly]]',
  'Path=[[/]]',
  'SameSite=[[Lax]]',
];
console.log(parts.join('; '));
== output
__Host-sid=abc123; Secure; HttpOnly; Path=/; SameSite=Lax
== why
The prefix requires `Secure` and `Path=/`, and forbids `Domain`. `HttpOnly` isn't required by the prefix, and you want it anyway. `Strict` would break the email links.
@end

### Fix a real one

The server makes each id with `randomBytes()`. To sign out, `res.clearCookie()` tells the browser to drop the cookie.

@web api Fix a cookie set three wrong ways
Sign-in works, but the cookie is shared with every subdomain, readable by scripts and marked to go with cross-site requests. Name it `__Host-sid` and give it `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/` and a lifetime of 8 hours. `POST /logout` must remove it from the browser too. The preview doesn't enforce these attributes, so the checks read your headers.
== file server.js
import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();
const sessions = new Map();

app.post('/login', (req, res) => {
  const id = randomBytes(32).toString('hex');
  sessions.set(id, 'ada'); // pretend the password was checked
  res.cookie('sid', id, { domain: 'toolshed.example', sameSite: 'none' });
  res.json({ name: 'ada' });
});

app.post('/logout', (req, res) => {
  res.json({ ok: true });
});

app.listen(3000);
== solve server.js
import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();
const sessions = new Map();
const COOKIE = { secure: true, httpOnly: true, sameSite: 'lax', path: '/' };

app.post('/login', (req, res) => {
  const id = randomBytes(32).toString('hex');
  sessions.set(id, 'ada'); // pretend the password was checked
  res.cookie('__Host-sid', id, { ...COOKIE, maxAge: 8 * 60 * 60 * 1000 });
  res.json({ name: 'ada' });
});

app.post('/logout', (req, res) => {
  res.clearCookie('__Host-sid', COOKIE);
  res.json({ ok: true });
});

app.listen(3000);
== wrong server.js | removing the cookie without Secure, which the browser rejects for a __Host- name
import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();

app.post('/login', (req, res) => {
  const id = randomBytes(32).toString('hex');
  res.cookie('__Host-sid', id, { secure: true, httpOnly: true, sameSite: 'lax', maxAge: 28800000 });
  res.json({ name: 'ada' });
});

app.post('/logout', (req, res) => {
  res.clearCookie('__Host-sid');
  res.json({ ok: true });
});

app.listen(3000);
== wrong server.js | keeping Domain, which the __Host- prefix forbids
import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();
const COOKIE = { domain: 'toolshed.example', secure: true, httpOnly: true, sameSite: 'lax' };

app.post('/login', (req, res) => {
  const id = randomBytes(32).toString('hex');
  res.cookie('__Host-sid', id, { ...COOKIE, maxAge: 28800000 });
  res.json({ name: 'ada' });
});

app.post('/logout', (req, res) => {
  res.clearCookie('__Host-sid', COOKIE);
  res.json({ ok: true });
});

app.listen(3000);
== tests
const line = (r) => r.cookies.find((c) => c.startsWith('__Host-sid=')) ?? '';
const has = (c, attribute) => new RegExp(';\\s*' + attribute + '\\s*(;|$)', 'i').test(c);
const login = () => api.post('/login', {});

test('sign-in sets __Host-sid with a long id', async () => {
  const c = line(await login());
  expect(c.split(';')[0].length).toBeGreaterThan(40);
});
test('scripts cannot read it, and it goes over https only', async () => {
  const c = line(await login());
  expect(has(c, 'HttpOnly'), 'HttpOnly').toBe(true);
  expect(has(c, 'Secure'), 'Secure').toBe(true);
});
test('it is SameSite=Lax, for every path, with no Domain', async () => {
  const c = line(await login());
  expect(has(c, 'SameSite=Lax'), 'SameSite=Lax').toBe(true);
  expect(has(c, 'Path=/'), 'Path=/').toBe(true);
  expect(c).not.toMatch(/domain=/i);
});
test('it lasts 8 hours', async () => {
  expect(has(line(await login()), 'Max-Age=28800'), 'Max-Age=28800').toBe(true);
});
test('signing out sends a removal the browser will accept', async () => {
  await login();
  const c = line(await api.post('/logout', {}));
  const past = /expires=[^;]*1970/i.test(c) || has(c, 'Max-Age=0');
  expect(past, 'an expiry in the past').toBe(true);
  expect(has(c, 'Secure'), 'Secure').toBe(true);
  expect(has(c, 'Path=/'), 'Path=/').toBe(true);
  expect(c).not.toMatch(/domain=/i);
});
== hint
`res.cookie(name, value, options)` takes `secure`, `httpOnly`, `sameSite`, `path` and `maxAge`. `maxAge` is in milliseconds here, and the header shows seconds.
== hint
`res.clearCookie(name, options)` sends the same cookie with a date in the past. Give it the same options.
== hint
Put the shared options in one object, and use it for both setting and clearing.
== why
Removing a cookie takes another `Set-Cookie`, so it must obey the same prefix rules, or the browser ignores it and the member stays signed in. In a real app, signing out also deletes the session on the server, because a copied id would otherwise still work.
@end

### Put all the rules together

@code js Which cookies go with this request?
Write `cookiesFor(request, jar)`, returning the names the browser would send. `request` has `url`, `method`, `from` (the address of the page causing it, or `null` when the member typed it) and `navigation` (`true` when the whole tab is moving there). Each cookie has `name`, `host`, `domain` (a string, or `null` when none was set), `secure` and `sameSite`. Use the `site` function you're given, and ignore paths.
== starter
// Every host here ends in .example, so the last two labels are the registrable domain.
function site(address) {
  const url = new URL(address);
  return url.protocol + '//' + url.hostname.split('.').slice(-2).join('.');
}

function cookiesFor(request, jar) {
  return jar.map((cookie) => cookie.name);
}
== solution
// Every host here ends in .example, so the last two labels are the registrable domain.
function site(address) {
  const url = new URL(address);
  return url.protocol + '//' + url.hostname.split('.').slice(-2).join('.');
}

function cookiesFor(request, jar) {
  const url = new URL(request.url);
  const crossSite = request.from !== null && site(request.from) !== site(request.url);
  const safe = request.method === 'GET' || request.method === 'HEAD';

  return jar
    .filter((cookie) => {
      const hostOk = cookie.domain
        ? url.hostname === cookie.domain || url.hostname.endsWith('.' + cookie.domain)
        : url.hostname === cookie.host;
      if (!hostOk) return false;
      if (cookie.secure && url.protocol !== 'https:') return false;
      if (!crossSite || cookie.sameSite === 'None') return true;
      return cookie.sameSite === 'Lax' && request.navigation && safe;
    })
    .map((cookie) => cookie.name);
}
== tests
const host = "toolshed.example";
const jar = [
  { name: "sid", host, domain: null, secure: true, sameSite: "Lax" },
  { name: "vault", host, domain: null, secure: true, sameSite: "Strict" },
  { name: "theme", host, domain: "toolshed.example", secure: false, sameSite: "Lax" },
  { name: "widget", host, domain: null, secure: true, sameSite: "None" },
];
const req = (url, from, method = "GET", navigation = false) => ({ url, from, method, navigation });
const own = "https://toolshed.example/desk";
const mail = "https://mail.example/inbox";
check("from your own page", cookiesFor(req("https://toolshed.example/loans", own, "POST"), jar), ["sid", "vault", "theme", "widget"]);
check("typed into the address bar", cookiesFor(req("https://toolshed.example/", null, "GET", true), jar), ["sid", "vault", "theme", "widget"]);
check("a link in another site's page", cookiesFor(req("https://toolshed.example/loans", mail, "GET", true), jar), ["sid", "theme", "widget"]);
check("a form posted by another site", cookiesFor(req("https://toolshed.example/loans", mail, "POST", true), jar), ["widget"]);
check("another site's image", cookiesFor(req("https://toolshed.example/logo.png", mail), jar), ["widget"]);
check("a subdomain gets only the Domain cookie", cookiesFor(req("https://blog.toolshed.example/", own, "GET", true), jar), ["theme"]);
check("a sibling subdomain is same site", cookiesFor(req("https://toolshed.example/loans", "https://blog.toolshed.example/post", "POST"), jar), ["sid", "vault", "theme", "widget"]);
check("plain http drops Secure cookies", cookiesFor(req("http://toolshed.example/", null, "GET", true), jar), ["theme"]);
check("a look-alike host gets nothing", cookiesFor(req("https://nottoolshed.example/", null, "GET", true), jar), []);
== wrong
function site(address) {
  const url = new URL(address);
  return url.protocol + '//' + url.hostname.split('.').slice(-2).join('.');
}

function cookiesFor(request, jar) {
  const url = new URL(request.url);
  const crossSite = request.from !== null && new URL(request.from).origin !== url.origin;
  return jar
    .filter((cookie) => {
      const hostOk = cookie.domain
        ? url.hostname === cookie.domain || url.hostname.endsWith('.' + cookie.domain)
        : url.hostname === cookie.host;
      if (!hostOk || (cookie.secure && url.protocol !== 'https:')) return false;
      if (!crossSite || cookie.sameSite === 'None') return true;
      return cookie.sameSite === 'Lax' && request.navigation && request.method === 'GET';
    })
    .map((cookie) => cookie.name);
}
== wrong
function site(address) {
  const url = new URL(address);
  return url.protocol + '//' + url.hostname.split('.').slice(-2).join('.');
}

function cookiesFor(request, jar) {
  const url = new URL(request.url);
  const crossSite = request.from !== null && site(request.from) !== site(request.url);
  return jar
    .filter((cookie) => {
      if (!url.hostname.endsWith(cookie.domain ?? cookie.host)) return false;
      if (cookie.secure && url.protocol !== 'https:') return false;
      if (!crossSite || cookie.sameSite === 'None') return true;
      return cookie.sameSite === 'Lax' && request.navigation && request.method === 'GET';
    })
    .map((cookie) => cookie.name);
}
== hint
Three separate questions for each cookie, and it must pass all: may this host have it, is the scheme good enough, and does `SameSite` allow it?
== hint
With `domain`, the host is that domain or ends with `'.' + domain`. Without it, the host must be equal to `cookie.host`.
== hint
Work out `crossSite` once, with `site`, and remember that `from: null` isn't cross-site. `Lax` on a cross-site request needs both `navigation` and a safe method.
== why
Think about a sibling subdomain. A page on `blog.toolshed.example` can send a form to the main site and every cookie goes along, `Strict` included. `SameSite` trusts your whole site, so it can't protect you from a neighbouring subdomain.
@end

@why Why cookies have their own rules
Cookies arrived in Netscape's browser in 1994, before pages could run JavaScript at all, so there was no origin rule for them to follow. Their scope was built around host names, which is looser: ports are ignored, and a parent domain can be shared.

Sites came to depend on that, so it couldn't be tightened for everyone. Instead attributes and prefixes were added, and each server opts in. A cookie with none of them still behaves in the old, open way in many places.
@end

@ask
? Should the session go in `localStorage` instead?
Any script on the page can read `localStorage`, so an injected script can copy the value and use it elsewhere. An `HttpOnly` cookie can't be copied that way. A later lesson comes back to this.
? Does `Secure` encrypt the cookie?
No. It keeps the cookie off unencrypted connections. HTTPS does the encrypting, and the value is still readable on the member's computer.
? I have `app.` and `api.` subdomains. Must I set `Domain`?
Not for a cookie that only the API reads. Let the API set it with no `Domain`. The page's requests to the API are same-site, so `Lax` cookies go along with `credentials: 'include'`.
@end

@card What does HttpOnly prevent, and what doesn't it? :: Scripts can't read the cookie. Injected script can still send requests that carry it.
@card What is the difference between same site and same origin? :: Origin is scheme, host and port. Site is scheme and registrable domain, so subdomains and ports don't count.
@card What does a __Host- cookie require? :: Secure, Path=/ and no Domain.
@card When does a Lax cookie go with a cross-site request? :: Only when the whole tab navigates there with a safe method such as GET.
