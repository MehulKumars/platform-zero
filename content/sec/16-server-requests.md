---
title: Your server can reach things they can't
goal: Let users give your server addresses without opening your network to them.
min: 27
needs: api/express
---
@quiz Toolshed lets a member paste a link to a tool's manual, and the server downloads it. Which addresses might the **server** reach that the member can't reach from home? Choose all that apply.
+ `http://localhost:9000/admin`, an admin page on the same machine | Right. `localhost` means "this machine", and on the server that's the server itself. A page that only listens there is closed to the outside, but not to your own code.
+ `http://10.0.0.8/`, a database dashboard on the office network | Right. Addresses that start with `10.` only work inside a private network, and your server is inside it.
+ `http://169.254.169.254/`, a service the cloud provider runs for each virtual machine | Right. It's called the metadata service, and it can hand out the temporary keys of the machine that asks.
- `https://manuals.example.com/drill.pdf`, a public website | The member can open this one from home, so the server gains them nothing here.
@end

Each of the first three trusts whoever can reach it, because only your own machines were supposed to be able to. When your server fetches an address that a stranger chose, the stranger borrows the server's position. This is called **server-side request forgery**, or **SSRF**. The 2025 OWASP Top 10, a widely used list of the most serious web risks, counts it as broken access control.

Everything here is for your own code. Test only what you own or have written permission to test.

## The best fix is to take no address

Often the user doesn't need to choose an address at all. They need to choose a **thing**, and your server already knows where it lives.

@rule Defences, strongest first
1. **Take no address.** Take an id or a name, look it up in your own table, and build the address yourself.
2. If users must give an address on a few known sites, **allow by list**: the scheme (`https`), the host and the port must each equal one you wrote. Then build the request from your own values.
3. If any public site must be allowed, check **the number you connect to**, not only the name. The rest of this lesson is about that case.
@end

@web api Import a manual without taking a link
Manuals come from two suppliers. Change the route so it accepts `{ supplier, model }` in place of `url`. `supplier` must be one of the names in the table. `model` looks like `CS-40`: two capital letters, a dash and 1 to 4 digits. Fetch `<base>/manuals/<model>.txt`. Anything else gets `400`, and nothing is fetched.
== file server.js
import express from 'express';
import { fetchFile } from './net.js';

const app = express();
app.use(express.json());

const SUPPLIERS = {
  northsaw: 'https://docs.northsaw.example',
  brightdrill: 'https://files.brightdrill.example',
};

app.post('/manuals', async (req, res) => {
  const file = await fetchFile(req.body.url);
  res.status(201).json({ manual: file.body });
});

app.listen(3000);
== lock net.js
// A pretend network. visited records every address the server asks for.
export const visited = [];

export async function fetchFile(address) {
  const href = new URL(address).href;
  visited.push(href);
  return { status: 200, body: 'Manual from ' + href };
}
== solve server.js
import express from 'express';
import { fetchFile } from './net.js';

const app = express();
app.use(express.json());

const SUPPLIERS = new Map([
  ['northsaw', 'https://docs.northsaw.example'],
  ['brightdrill', 'https://files.brightdrill.example'],
]);

app.post('/manuals', async (req, res) => {
  const { supplier, model } = req.body ?? {};
  const base = SUPPLIERS.get(supplier);
  if (!base || typeof model !== 'string' || !/^[A-Z]{2}-\d{1,4}$/.test(model)) {
    return res.status(400).json({ error: 'Unknown supplier or model' });
  }
  const file = await fetchFile(`${base}/manuals/${model}.txt`);
  res.status(201).json({ manual: file.body });
});

app.listen(3000);
== wrong server.js | fixing the host but pasting any model text into the path
import express from 'express';
import { fetchFile } from './net.js';

const app = express();
app.use(express.json());
const SUPPLIERS = new Map([['northsaw', 'https://docs.northsaw.example'], ['brightdrill', 'https://files.brightdrill.example']]);

app.post('/manuals', async (req, res) => {
  const { supplier, model } = req.body ?? {};
  const base = SUPPLIERS.get(supplier);
  if (!base || !model) return res.status(400).json({ error: 'No' });
  const file = await fetchFile(`${base}/manuals/${model}.txt`);
  res.status(201).json({ manual: file.body });
});

app.listen(3000);
== wrong server.js | looking the supplier up in a plain object, which also has inherited names such as constructor
import express from 'express';
import { fetchFile } from './net.js';

const app = express();
app.use(express.json());
const SUPPLIERS = { northsaw: 'https://docs.northsaw.example', brightdrill: 'https://files.brightdrill.example' };

app.post('/manuals', async (req, res) => {
  const { supplier, model } = req.body ?? {};
  const base = SUPPLIERS[supplier];
  if (!base || !/^[A-Z]{2}-\d{1,4}$/.test(model)) return res.status(400).json({ error: 'No' });
  const file = await fetchFile(`${base}/manuals/${model}.txt`);
  res.status(201).json({ manual: file.body });
});

app.listen(3000);
== tests
const send = (body) => api.post('/manuals', body);

test('a known supplier and model are fetched', async () => {
  const r = await send({ supplier: 'northsaw', model: 'CS-40' });
  expect(r.status).toBe(201);
  expect(load('net.js').visited).toEqual(['https://docs.northsaw.example/manuals/CS-40.txt']);
});
test('an address from the user is never fetched', async () => {
  const r = await send({ url: 'http://localhost:9000/admin' });
  expect(r.status).toBe(400);
  expect(load('net.js').visited).toEqual([]);
});
test('a model cannot steer the path', async () => {
  const r = await send({ supplier: 'northsaw', model: '../staff?x=' });
  expect(r.status).toBe(400);
  expect(load('net.js').visited).toEqual([]);
});
test('only suppliers from your table count', async () => {
  for (const supplier of ['evil', 'constructor']) {
    expect((await send({ supplier, model: 'CS-40' })).status).toBe(400);
  }
  expect(load('net.js').visited).toEqual([]);
});
== hint
A `Map` only has the names you put in it. `SUPPLIERS.get('constructor')` is `undefined`.
== hint
`/^[A-Z]{2}-\d{1,4}$/.test(model)` checks the whole model text, from `^` (start) to `$` (end).
== why
The user now picks from your list, so there's no address to check. The model still goes into the path, so it needs its own narrow rule. Without one, `../` in the model walks to other pages on the supplier's site.
@end

## Addresses are written in many ways

A **webhook** is an address a partner gives you, which your server calls when something happens, for example when a tool is returned. Here the partner really does choose the address, so you have to judge it. Looking at the text is the trap.

@predict js The WHATWG URL class reads addresses the way fetch does. What does it see?
console.log(new URL("http://2130706433/").hostname);
console.log(new URL("http://[::ffff:127.0.0.1]/").hostname);
console.log(new URL("https://toolshed.example@10.0.0.5/").hostname);
== options
2130706433\n[::ffff:127.0.0.1]\ntoolshed.example
127.0.0.1\n[::ffff:7f00:1]\n10.0.0.5
127.0.0.1\n[::ffff:127.0.0.1]\ntoolshed.example
== output
127.0.0.1
[::ffff:7f00:1]
10.0.0.5
== why
All three lead inside. An IPv4 address is one 32-bit number, so it can be written as a single big number. The second is that same machine written in **IPv6**, the newer and longer address format, which has a slot for old IPv4 addresses. In the third, the part before `@` is a user name, and the host comes after it.
@end

So a list of forbidden strings such as `localhost` and `127.0.0.1` can't work. There are too many spellings, and any public name can be pointed at a private number by whoever owns it. Your check has to be on the **IP address**, the number the connection goes to. A lookup in **DNS**, the internet's directory of names, gives you that number.

@rule Addresses your server must not be sent to
| Range | What it is |
|---|---|
| `127.x.x.x`, `::1` | loopback: this machine |
| `10.x`, `172.16.x` to `172.31.x`, `192.168.x` | private networks |
| `100.64.x` to `100.127.x` | shared space inside providers' networks |
| `169.254.x.x`, IPv6 `fe80:` | link-local: only the neighbouring network, including cloud metadata |
| IPv6 `fc00:` and `fd00:` | private networks in IPv6 |
| `0.x.x.x`, `::`, and `224.x.x.x` upwards | unspecified, group and reserved addresses |

An IPv6 address of the form `::ffff:a.b.c.d` is an IPv4 address in disguise. Judge the IPv4 address inside it.
@end

@code js Is this address off limits?
Write `isPrivate(ip)`. It returns `true` for every address in the table and `false` for an ordinary public one. `expandV6` is written for you: it turns any IPv6 text into 8 numbers, each from 0 to 65535. For IPv6, don't list the bad ranges. Public addresses today all start with a first group from `0x2000` to `0x3fff`, so allow only those, after you've handled the disguised IPv4 form (five groups of `0`, then `0xffff`, then two groups that hold the four IPv4 parts).
== starter
function expandV6(ip) {
  let text = ip.toLowerCase();
  const dotted = text.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (dotted) {
    const [a, b, c, d] = dotted.slice(1).map(Number);
    text = text.slice(0, dotted.index) + (a * 256 + b).toString(16) + ":" + (c * 256 + d).toString(16);
  }
  const [head, tail] = text.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array(8 - left.length - right.length).fill("0");
  return [...left, ...zeros, ...right].map((group) => parseInt(group, 16));
}

function isPrivate(ip) {
  return ip === "127.0.0.1";
}
== solution
function expandV6(ip) {
  let text = ip.toLowerCase();
  const dotted = text.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (dotted) {
    const [a, b, c, d] = dotted.slice(1).map(Number);
    text = text.slice(0, dotted.index) + (a * 256 + b).toString(16) + ":" + (c * 256 + d).toString(16);
  }
  const [head, tail] = text.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array(8 - left.length - right.length).fill("0");
  return [...left, ...zeros, ...right].map((group) => parseInt(group, 16));
}

function isPrivateV4(ip) {
  const [a, b] = ip.split(".").map(Number);
  if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return a === 192 && b === 168;
}

function isPrivate(ip) {
  if (!ip.includes(":")) return isPrivateV4(ip);
  const g = expandV6(ip);
  const mapped = g.slice(0, 5).every((n) => n === 0) && g[5] === 0xffff;
  if (mapped) {
    return isPrivateV4([Math.floor(g[6] / 256), g[6] % 256, Math.floor(g[7] / 256), g[7] % 256].join("."));
  }
  return g[0] < 0x2000 || g[0] > 0x3fff;
}
== tests
check("loopback", isPrivate("127.8.9.1"), true);
check("ten network", isPrivate("10.200.0.1"), true);
check("just below the 172 block", isPrivate("172.15.0.1"), false);
check("start of the 172 block", isPrivate("172.16.0.1"), true);
check("end of the 172 block", isPrivate("172.31.255.255"), true);
check("just above the 172 block", isPrivate("172.32.0.1"), false);
check("home routers", isPrivate("192.168.1.1"), true);
check("cloud metadata", isPrivate("169.254.169.254"), true);
check("provider shared space", isPrivate("100.64.0.1"), true);
check("just past the shared space", isPrivate("100.128.0.1"), false);
check("unspecified", isPrivate("0.0.0.0"), true);
check("a public IPv4 address", isPrivate("203.0.113.10"), false);
check("IPv6 loopback", isPrivate("::1"), true);
check("IPv6 link-local", isPrivate("fe80::1"), true);
check("IPv6 private", isPrivate("fd00:ec2::254"), true);
check("disguised loopback, as URL writes it", isPrivate("::ffff:7f00:1"), true);
check("disguised public address", isPrivate("::ffff:203.0.113.10"), false);
check("a public IPv6 address", isPrivate("2600:1f18::5"), false);
== wrong
function isPrivate(ip) {
  return ip === "::1" || ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.") || ip.startsWith("169.254.");
}
== wrong
function isPrivate(ip) {
  if (ip.includes(":")) return ip === "::1" || ip.startsWith("fe80") || ip.startsWith("fd") || ip.startsWith("fc");
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
== hint
Write `isPrivateV4(ip)` first. `ip.split(".").map(Number)` gives the four parts, and most rules need only the first two.
== hint
`ip.includes(":")` tells you it's IPv6. Call `expandV6`, then test for the disguised form before anything else.
== hint
The IPv4 parts inside group `g[6]` are `Math.floor(g[6] / 256)` and `g[6] % 256`. Group `g[7]` holds the other two.
== why
The two families are judged in opposite ways. IPv6 has a single block for public addresses, so allowing that block refuses everything else without naming it. In production, use a maintained library for this: there are more reserved ranges than the table shows.
@end

## The name can change its answer

You look up the name, check the number, see that it's public and call `fetch(url)`. But `fetch` takes the name and looks it up **again**. Whoever runs that name's DNS can give a different answer the second time. This is called **DNS rebinding**.

@walk text One name, two answers
== code
addresses = lookup("hooks.rebind.test")
if addresses are public:
    fetch("https://hooks.rebind.test/done")
== step 1
| your check got = 203.0.113.66
The first lookup returns a public address. The name's owner set it to stay valid for only a moment.
== step 2
| verdict = public, allowed
Your check is correct about the number it was given.
== step 3
| ask: Which address does fetch connect to? :: whatever a second lookup returns | 203.0.113.66, the one you checked | none, it remembers the refusal
| fetch got = 127.0.0.1
`fetch` only received the name, so it asks again. This time the owner answers with your server's own loopback address.
== step 3
| connected to = 127.0.0.1
The request goes to your own machine. The check looked at one number and the connection used another.
@end

The fix is to look up **once**, check, and connect to that number. The name is still used for everything else: it goes in the request's `Host` header, so the other side knows which site you want, and HTTPS checks the site's certificate against it.

A redirect is the other way round your check: an allowed server answers "go to this address instead", and a client that follows it never asks you. Either don't follow redirects, or run the whole check again on each new address.

@web api Deliver a webhook safely
`POST /hooks/test` calls a partner's address. Make it safe: `https` on the default port only, look the host up once with `lookup`, refuse with `400` if **any** returned address is private, connect to the checked address with `connect`, and don't follow redirects. Reply `{ delivered: true }` or `false`, and never pass the other side's reply back.
== file server.js
import express from 'express';
import { lookup, connect, fetchByName } from './net.js';
import { isPrivate } from './ip.js';

const app = express();
app.use(express.json());

app.post('/hooks/test', async (req, res) => {
  const reply = await fetchByName(req.body.url, { body: 'ping' });
  res.json({ delivered: true, reply: reply.body });
});

app.listen(3000);
== lock net.js
// A pretend network with a pretend DNS. connections records every connection made.
export const connections = [];
const names = {
  'hooks.partner.example': [['203.0.113.20']],
  'rebind.test': [['203.0.113.66'], ['127.0.0.1']], // changes its answer
  'inside.test': [['10.0.0.8']],
  'mixed.test': [['203.0.113.30', '10.0.0.8']],
  'moved.test': [['203.0.113.40']],
  'six.test': [['::ffff:7f00:1']],
};
const asked = new Map();

// Gives the list of addresses for a host. A number is its own address.
export async function lookup(host) {
  if (/^[\d.]+$/.test(host) || host.includes(':')) return [host];
  const answers = names[host];
  if (!answers) throw new Error('no such host');
  const n = asked.get(host) ?? 0;
  asked.set(host, n + 1);
  return answers[Math.min(n, answers.length - 1)];
}

// Sends a request to exactly this address. It never follows a redirect.
export async function connect(ip, { host, path, body }) {
  connections.push({ ip, host, path });
  if (ip === '127.0.0.1' || ip.startsWith('10.')) return { status: 200, body: 'SECRET internal page' };
  if (host === 'moved.test') return { status: 302, location: 'http://127.0.0.1:9000/admin', body: '' };
  return { status: 200, body: 'thanks' };
}

// Behaves like fetch: does its own lookup, and follows redirects unless told not to.
export async function fetchByName(address, { body, redirect = 'follow' } = {}) {
  const url = new URL(address);
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const [ip] = await lookup(host);
  const reply = await connect(ip, { host, path: url.pathname, body });
  if (reply.location && redirect === 'follow') return fetchByName(reply.location, { body });
  return reply;
}
== lock ip.js
// isPrivate from the last exercise, in short form.
function privateV4(ip) {
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
export function isPrivate(ip) {
  if (!ip.includes(':')) return privateV4(ip);
  const mapped = ip.match(/^::ffff:([0-9a-f]+):([0-9a-f]+)$/);
  if (mapped) {
    const [x, y] = [parseInt(mapped[1], 16), parseInt(mapped[2], 16)];
    return privateV4([x >> 8, x & 255, y >> 8, y & 255].join('.'));
  }
  return !/^[23][0-9a-f]{3}:/.test(ip);
}
== solve server.js
import express from 'express';
import { lookup, connect } from './net.js';
import { isPrivate } from './ip.js';

const app = express();
app.use(express.json());

app.post('/hooks/test', async (req, res) => {
  const refuse = () => res.status(400).json({ error: 'That address is not allowed' });
  const text = req.body?.url;
  if (!URL.canParse(text)) return refuse();
  const url = new URL(text);
  if (url.protocol !== 'https:' || url.port !== '') return refuse();

  const host = url.hostname.replace(/^\[|\]$/g, ''); // URL keeps [ ] around IPv6
  let addresses;
  try {
    addresses = await lookup(host);
  } catch {
    return refuse();
  }
  if (addresses.length === 0 || addresses.some(isPrivate)) return refuse();

  const reply = await connect(addresses[0], { host, path: url.pathname, body: 'ping' });
  res.json({ delivered: reply.status >= 200 && reply.status < 300 });
});

app.listen(3000);
== wrong server.js | checking the name, then letting fetch look it up a second time
import express from 'express';
import { lookup, fetchByName } from './net.js';
import { isPrivate } from './ip.js';

const app = express();
app.use(express.json());

app.post('/hooks/test', async (req, res) => {
  const text = req.body?.url;
  const url = URL.canParse(text) ? new URL(text) : null;
  if (url?.protocol !== 'https:' || url.port !== '') return res.status(400).end();
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = await lookup(host).catch(() => []);
  if (!addresses.length || addresses.some(isPrivate)) return res.status(400).end();
  const reply = await fetchByName(url.href, { body: 'ping', redirect: 'manual' });
  res.json({ delivered: reply.status === 200 });
});

app.listen(3000);
== wrong server.js | checking only the first of the addresses
import express from 'express';
import { lookup, connect } from './net.js';
import { isPrivate } from './ip.js';

const app = express();
app.use(express.json());

app.post('/hooks/test', async (req, res) => {
  const text = req.body?.url;
  const url = URL.canParse(text) ? new URL(text) : null;
  if (url?.protocol !== 'https:' || url.port !== '') return res.status(400).end();
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const [ip] = await lookup(host).catch(() => []);
  if (!ip || isPrivate(ip)) return res.status(400).end();
  const reply = await connect(ip, { host, path: url.pathname, body: 'ping' });
  res.json({ delivered: reply.status === 200 });
});

app.listen(3000);
== tests
const hook = (url) => api.post('/hooks/test', { url });
const reached = () => load('net.js').connections.map((c) => c.ip);
const inside = () => reached().filter((ip) => load('ip.js').isPrivate(ip));

test('a public partner is delivered to, by its checked address', async () => {
  const r = await hook('https://hooks.partner.example/done');
  expect(r.data).toEqual({ delivered: true });
  expect(load('net.js').connections).toEqual([{ ip: '203.0.113.20', host: 'hooks.partner.example', path: '/done' }]);
});
test('private addresses are refused however they are written', async () => {
  for (const url of ['https://127.1/', 'https://inside.test/', 'https://six.test/', 'https://[::1]/']) {
    expect((await hook(url)).status, url + ' should be refused').toBe(400);
  }
  expect(reached()).toEqual([]);
});
test('one private address among several is enough to refuse', async () => {
  expect((await hook('https://mixed.test/')).status).toBe(400);
  expect(reached()).toEqual([]);
});
test('a name that changes its answer never leads inside', async () => {
  const r = await hook('https://rebind.test/done');
  expect(inside()).toEqual([]);
  expect(r.text).not.toContain('SECRET');
});
test('a redirect is not followed', async () => {
  const r = await hook('https://moved.test/done');
  expect(r.data).toEqual({ delivered: false });
  expect(inside()).toEqual([]);
});
test('plain http, odd ports and nonsense get 400', async () => {
  for (const url of ['http://hooks.partner.example/', 'https://hooks.partner.example:8443/', 'not an address', 'https://nowhere.test/']) {
    expect((await hook(url)).status, url + ' should be refused').toBe(400);
  }
});
== hint
Parse with `new URL` after `URL.canParse`. `url.port` is `''` when it's the default one. Strip the `[ ]` from an IPv6 hostname before you look it up.
== hint
`addresses.some(isPrivate)` is true if any one of them is private. Then pass `addresses[0]` to `connect`, not the address text.
== hint
`connect` never follows redirects, so a `302` only has to count as not delivered.
== why
One lookup feeds both the check and the connection, so there's no second answer to disagree with the first. Returning only `true` or `false` matters too: a route that echoes replies turns any mistake in your check into a window onto your network.
@end

In real Node, the built-in `http.request` takes a `lookup` option, a function you supply that hands the connection the address. Put the check inside it. Node skips it when the host is already a number, so check that case before the request. Also set a time limit and a maximum reply size, or a slow or endless answer ties up your server.

@spot js A reviewer calls this route safe. Which line isn't?
== code
const url = new URL(req.body.url);
if (url.protocol !== 'https:') return res.status(400).end();  ~~ Only https passes. That's a good start.
const addresses = await dns.lookup(url.hostname, { all: true });  ~~ Asking for every address is right.
if (addresses.some((a) => isPrivate(a.address))) return res.status(400).end();  ~~ The judgement is on the numbers, and one bad one refuses.
const reply = await fetch(url, { redirect: 'manual' }); //!!
res.json({ delivered: reply.ok });  ~~ Only true or false leaves the server.
== why
`fetch` receives the name and does a lookup of its own, so the checked addresses are thrown away. The connection has to be made to an address you checked.
@end

@why Why checks in code aren't the only layer
Inside addresses often ask for no password, because being able to reach them used to prove you belonged. SSRF breaks that assumption, and a single missed spelling in your code brings it back. So teams also set **egress rules**, firewall rules for traffic leaving a machine, so that the web server can't open connections to the database dashboard at all. Cloud providers can harden the metadata service too; on AWS, turn on version 2 (IMDSv2) and turn version 1 off. Each layer covers mistakes in the others.
@end

@open Toolshed wants "import from link": staff paste the address of another tool library's public catalogue, and the server reads it. Write your design. Say what you accept, what you check, how you connect and what you send back.
== model
First ask whether it has to be any link. If the partner libraries are known, store their addresses and let staff pick one.

If it really must be any public site: only staff may use it; accept `https` on the default port; resolve once, refuse if any address is loopback, private, link-local or reserved, in IPv4 or IPv6; connect to the checked address with the host name in the request; follow no redirects, or check each one the same way; stop after a few seconds and a few megabytes; parse the result as a catalogue and show the parsed tools, never the raw reply or the low-level error. Run the import where egress rules block internal addresses.
== rubric
- Considers not accepting an address at all
- Checks the resolved addresses, IPv4 and IPv6, and connects to what was checked
- Deals with redirects
- Limits time and size
- Returns parsed data or a plain failure, not the raw reply
- Adds a layer outside the code, such as egress rules
@end

@ask
? Why not keep a list of bad names such as localhost?
There are endless other names and spellings for the same place, and anyone can point a name of their own at `127.0.0.1`. Judge the number.
? My server only sends the request and ignores the answer. Is it still SSRF?
Yes. A request can change things, such as calling an internal "restart" address. This is often called blind SSRF.
? Does a check in the browser help?
No. Anyone can send your server a request without your page, so the check has to be on the server.
@end

@card What is SSRF? :: Your server being made to send a request to an address someone else chose, from its own position inside your network.
@card How do you stop DNS rebinding? :: Look the name up once, check every address, and connect to a checked address.
@card What is the strongest defence against SSRF? :: Don't accept an address. Accept an id and build the address yourself.
