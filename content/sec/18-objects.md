---
title: Objects that arrive with surprises
goal: Parse and merge outside data without changing how your program behaves.
min: 28
needs: js/objects, js/prototypes, api/validation
---
Toolshed saves each member's settings by merging what they send into what's stored. The function below copies every key, going into nested objects. The last line only tidies up, so the program can be run again.

@predict js Tom never had an isStaff property. What does the program print?
function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object") {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
const body = JSON.parse('{"__proto__": {"isStaff": true}}');
merge({}, body);
const tom = { name: "Tom" };
console.log(tom.isStaff);
delete Object.prototype.isStaff;
== options
undefined
true
false
TypeError
== output
true
== why
The merge was given an empty object, and afterwards a **different** object, created later, says it's staff. The next walkthrough shows where the value went.
@end

You know from prototypes that when an object doesn't have a property, JavaScript looks in its prototype. Every ordinary object shares one prototype, `Object.prototype`. The name `__proto__` is an old way to get that prototype from an object, so writing through it writes to the shared one.

@walk js The merge, one step at a time
== code
const body = JSON.parse('{"__proto__": {"isStaff": true}}');
const target = {};
const next = target["__proto__"] || {};
next["isStaff"] = body["__proto__"]["isStaff"];
console.log(({}).isStaff);
delete Object.prototype.isStaff;
== step 1
| body's own keys = __proto__
`JSON.parse` makes an ordinary property whose name is the nine characters `__proto__`. Nothing else has changed yet.
== step 2
| target = {}
The merge starts with an empty object and meets the key `__proto__`.
== step 3
| ask: What is target["__proto__"] on an empty object? :: the prototype shared by all ordinary objects | undefined | a new empty object
| next = Object.prototype
Reading `__proto__` doesn't find an own property. It returns the object's prototype, so `|| {}` is never used.
== step 4
| Object.prototype.isStaff = true
The merge goes one level in and writes `isStaff` onto what it was given: the shared prototype.
== step 5
| out: true
A brand new object has no `isStaff` of its own, so the lookup goes to the prototype and finds `true`.
== step 6
| Object.prototype.isStaff gone
The clean-up. A real server has no such line, and every check of `user.isStaff` stays true until it restarts.
@end

This is **prototype pollution**. The parser didn't cause it. Your code did, when it used an outside string as a property name and wrote through it.

@predict js Only parsing, no merge. What does it print?
const data = JSON.parse('{"__proto__": {"isStaff": true}}');
console.log(Object.keys(data).join());
console.log(({}).isStaff);
== output
__proto__
undefined
== why
`JSON.parse` runs no code and writes to no prototype. It creates one own property with an unusual name. The harm begins when something copies that key with `target[key]`.
@end

@rule When outside data can reach a shared prototype
It takes a write of the form `target[a][b] = value`, where outside data chooses `a`, `b` and `value`. A deep merge and "set this setting by its path" do exactly that.

Two routes lead to the shared prototype:
1. `a` is `__proto__`.
2. `a` is `constructor` and `b` is `prototype`. Every object inherits `constructor`, which is the function `Object`, and `Object.prototype` is the shared prototype.

Defences: refuse those three keys, only go into properties the target **owns** (`Object.hasOwn(target, key)`), keep lookup tables in a `Map` or in `Object.create(null)` (an object with no prototype), and accept only the shape you expect.
@end

@code js Repair the merge
Change `merge` so neither route can write to a shared prototype, while ordinary nested settings still merge. Keys named `__proto__`, `constructor` or `prototype` are skipped.
== starter
function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
== solution
const BLOCKED = ["__proto__", "constructor", "prototype"];

function merge(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED.includes(key)) continue;
    if (typeof source[key] === "object" && source[key] !== null) {
      if (!Object.hasOwn(target, key)) target[key] = {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
== tests
const settings = merge({ notify: { email: true } }, { notify: { sms: true }, theme: "dark" });
check("nested settings still merge", settings, { notify: { email: true, sms: true }, theme: "dark" });
merge({}, JSON.parse('{"__proto__": {"isStaff": true}}'));
check("nothing leaks through __proto__", ({}).isStaff, undefined);
delete Object.prototype.isStaff;
merge({}, JSON.parse('{"constructor": {"prototype": {"isAdmin": true}}}'));
check("nothing leaks through constructor.prototype", ({}).isAdmin, undefined);
delete Object.prototype.isAdmin;
== wrong
function merge(target, source) {
  for (const key in source) {
    if (key === "__proto__") continue;
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
== hint
Blocking `__proto__` closes one route. Write out what `{}["constructor"]["prototype"]` is.
== hint
Skip the three names with `continue`, at every level. The function calls itself, so one check covers all depths.
== hint
`target[key] || {}` happily follows an inherited property. `Object.hasOwn(target, key)` asks whether the target has its own.
== why
Each defence alone would stop these two inputs, and together they cover a mistake in either one. Better still, don't write your own deep merge: use a library that's kept up to date, or copy the few fields you expect by name.
@end

## Check the shape, then use what you checked

`JSON.parse` gives you whatever the sender wrote: a number where you expected an object, ten extra keys, a list a million long. A **schema** is a description of the shape you accept, checked while the program runs.

@quiz The route's body is typed as `Settings` in TypeScript, an interface with `theme` and `notify`. Does that stop a request with `isStaff` in it?
+ No. Types are removed before the program runs, so nothing is compared when the request arrives | Right. You need a check that exists at run time, such as a zod schema.
- Yes, TypeScript refuses objects with extra keys | It does that for objects written in your own source code, while you type. A request arrives much later.
- Yes, if `strict` is turned on | `strict` makes the compiler pickier. It still produces JavaScript with no types in it.

@end

With zod, `z.strictObject` refuses keys you didn't list. Use the **result** of the check from then on, not the raw body: the result is a new object that holds only what the schema describes.

@web api Stop settings from granting staff
Members change their settings here. Allow only `theme` (`"light"` or `"dark"`) and `notify` with `email` and `sms` (true or false), all optional. Anything else gets `400`. Whatever arrives, no one may become staff.
== file server.js
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

const member = { name: 'Priya', settings: { theme: 'light', notify: { email: true, sms: false } } };

function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

app.patch('/me/settings', (req, res) => {
  merge(member.settings, req.body);
  res.json(member.settings);
});

app.get('/staff/deposits', (req, res) => {
  if (!member.settings.isStaff && !member.isStaff) return res.status(403).json({ error: 'Staff only' });
  res.json({ held: 1250 });
});

app.listen(3000);
== solve server.js
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

const member = { name: 'Priya', settings: { theme: 'light', notify: { email: true, sms: false } } };

const Changes = z.strictObject({
  theme: z.enum(['light', 'dark']).optional(),
  notify: z.strictObject({ email: z.boolean().optional(), sms: z.boolean().optional() }).optional(),
});

app.patch('/me/settings', (req, res) => {
  const result = Changes.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'Unknown or invalid setting' });
  const { theme, notify } = result.data;
  if (theme) member.settings.theme = theme;
  Object.assign(member.settings.notify, notify);
  res.json(member.settings);
});

app.get('/staff/deposits', (req, res) => {
  if (!Object.hasOwn(member, 'isStaff') || member.isStaff !== true) {
    return res.status(403).json({ error: 'Staff only' });
  }
  res.json({ held: 1250 });
});

app.listen(3000);
== wrong server.js | checking the body and then merging the raw body anyway
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());
const member = { name: 'Priya', settings: { theme: 'light', notify: { email: true, sms: false } } };
const Changes = z.object({ theme: z.enum(['light', 'dark']).optional(), notify: z.object({ email: z.boolean().optional(), sms: z.boolean().optional() }).optional() });

function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}

app.patch('/me/settings', (req, res) => {
  if (!Changes.safeParse(req.body).success) return res.status(400).end();
  merge(member.settings, req.body);
  res.json(member.settings);
});
app.get('/staff/deposits', (req, res) => {
  if (!member.settings.isStaff && !member.isStaff) return res.status(403).end();
  res.json({ held: 1250 });
});

app.listen(3000);
== wrong server.js | blocking only the key __proto__
import express from 'express';

const app = express();
app.use(express.json());
const member = { name: 'Priya', settings: { theme: 'light', notify: { email: true, sms: false } } };

function merge(target, source) {
  for (const key in source) {
    if (key === '__proto__' || key === 'isStaff') continue;
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}

app.patch('/me/settings', (req, res) => {
  merge(member.settings, req.body);
  res.json(member.settings);
});
app.get('/staff/deposits', (req, res) => {
  if (!member.settings.isStaff && !member.isStaff) return res.status(403).end();
  res.json({ held: 1250 });
});

app.listen(3000);
== tests
const raw = (text) => api.patch('/me/settings', text, { 'content-type': 'application/json' });
const clean = async () => {
  expect(({}).isStaff, 'the shared prototype was changed').toBeUndefined();
  expect((await api.get('/staff/deposits')).status).toBe(403);
};

test('a member can change their settings', async () => {
  const r = await api.patch('/me/settings', { theme: 'dark', notify: { sms: true } });
  expect(r.data).toEqual({ theme: 'dark', notify: { email: true, sms: true } });
});
test('unknown keys and wrong values get 400', async () => {
  for (const body of [{ isStaff: true }, { theme: 'neon' }, { notify: { email: 'yes' } }, { notify: { push: true } }]) {
    expect((await api.patch('/me/settings', body)).status, JSON.stringify(body)).toBe(400);
  }
  await clean();
});
test('__proto__ grants nothing', async () => {
  await raw('{"__proto__": {"isStaff": true}}');
  await clean();
});
test('constructor.prototype grants nothing', async () => {
  await raw('{"constructor": {"prototype": {"isStaff": true}}}');
  await clean();
});
== hint
`z.strictObject({ ... })` fails on keys you didn't list. `safeParse` returns `{ success, data }` without throwing.
== hint
Copy from `result.data`, one field at a time. There are only two, so no deep merge is needed.
== why
The schema says what may come in, and the code writes only the fields it names. The staff check also asks for an own property that is exactly `true`, so an inherited one wouldn't count even if something else polluted the prototype.
@end

@why Why JavaScript is open to this, and some formats are worse
JavaScript looks up a missing property on a shared object, and that object can be changed while the program runs. That makes it possible to add a method to every object at once, and it also means one bad write reaches everything. Node can remove the `__proto__` name altogether with `--disable-proto=delete`, and `Object.freeze(Object.prototype)` makes the prototype read-only. Both can break older packages, and the flag leaves the `constructor.prototype` route open.

Turning bytes back into objects is called **deserialisation**. JSON can only describe plain data. Formats that can also name classes or functions have to call code to rebuild them, and then the sender chooses what gets called.
@end

The best known case is Python's `pickle`. Its documentation warns that loading crafted data can run any code, so never load pickle data that someone else could have written or changed. Some YAML loaders can create arbitrary objects too: in Python use `yaml.safe_load`. For data from outside, use JSON and a schema.

@quiz A branch's till sends Toolshed a nightly pickle file. The two share a secret key, and the till adds an HMAC, a code that only a holder of the key can produce. The server checks it **before** loading. Which is true?
+ The check stops outsiders from changing or forging the file, but anyone who controls the till still runs code on the server | Right. A signature says who made the data, not that it's harmless. Sending JSON removes the problem.
- The file is now safe, because it was signed | It's only as safe as every machine that holds the key.
- The check is useless, since pickle runs before it can happen | The order is yours: verify first, and refuse to load if it fails.

@end

## One import, three doors

This last route uses this lesson and the two before it at once. A partner library publishes tool lists, and staff import one.

@web api Checkpoint: import a partner's list
Fix all of it. The body is `{ source, list }`: `source` must be a name in `SOURCES`, and `list` only small letters, digits and dashes. Fetch `<base>/<list>.json` without following redirects. The downloaded file is outside data too: `tool` may only hold `name` (text) and `deposit` (a whole number from 0 to 500). Save the copy under `IMPORTS` with a random name, and keep the partner's `filename` only as a label. Refuse bad input with `400` and a failed download with `502`, and answer a good import with `201` and the tool.
== file server.js
import express from 'express';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { download } from './net.js';
import { save } from './disk.js';

const app = express();
app.use(express.json());

const IMPORTS = '/srv/toolshed/imports';
const SOURCES = new Map([['northside', 'https://lists.northside.example']]);

function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

app.post('/import', async (req, res) => {
  const reply = await download(req.body.url);
  const file = JSON.parse(reply.body);
  save(path.join(IMPORTS, file.filename), reply.body);
  const tool = merge({ deposit: 10 }, file.tool);
  res.status(201).json(tool);
});

app.listen(3000);
== lock disk.js
export const written = [];
export function save(file, text) {
  written.push(file);
}
== lock net.js
export const visited = [];
const site = 'https://lists.northside.example';
const files = {
  [site + '/spring.json']: '{"filename":"spring.json","tool":{"name":"Hedge trimmer","deposit":30}}',
  [site + '/odd.json']: '{"filename":"../../server.js","tool":{"name":"Saw","deposit":20}}',
  [site + '/proto.json']: '{"filename":"p.json","tool":{"name":"Drill","deposit":20,"__proto__":{"isStaff":true}}}',
  [site + '/extra.json']: '{"filename":"x.json","tool":{"name":"Saw","deposit":20,"isStaff":true}}',
  'http://10.0.0.8/report': '{"filename":"r.json","tool":{"name":"SECRET report","deposit":0}}',
};

export async function download(address, { redirect = 'follow' } = {}) {
  const href = new URL(address).href;
  visited.push(href);
  if (href === site + '/old.json') {
    if (redirect === 'follow') return download('http://10.0.0.8/report');
    return { status: 302, body: '' };
  }
  const body = files[href];
  return body ? { status: 200, body } : { status: 404, body: '' };
}
== solve server.js
import express from 'express';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { download } from './net.js';
import { save } from './disk.js';

const app = express();
app.use(express.json());

const IMPORTS = '/srv/toolshed/imports';
const SOURCES = new Map([['northside', 'https://lists.northside.example']]);

const Request = z.strictObject({ source: z.string(), list: z.string().regex(/^[a-z0-9-]+$/) });
const File = z.strictObject({
  filename: z.string().max(200),
  tool: z.strictObject({ name: z.string().max(100), deposit: z.number().int().min(0).max(500) }),
});

app.post('/import', async (req, res) => {
  const asked = Request.safeParse(req.body);
  const base = asked.success && SOURCES.get(asked.data.source);
  if (!base) return res.status(400).json({ error: 'Unknown source or list' });

  const reply = await download(`${base}/${asked.data.list}.json`, { redirect: 'manual' });
  if (reply.status !== 200) return res.status(502).json({ error: 'No such list' });

  const file = File.safeParse(JSON.parse(reply.body));
  if (!file.success) return res.status(400).json({ error: 'The list has the wrong shape' });

  save(path.join(IMPORTS, `${randomUUID()}.json`), reply.body);
  res.status(201).json({ ...file.data.tool, label: file.data.filename });
});

app.listen(3000);
== wrong server.js | trusting the partner's filename for the copy
import express from 'express';
import path from 'node:path';
import { z } from 'zod';
import { download } from './net.js';
import { save } from './disk.js';

const app = express();
app.use(express.json());
const IMPORTS = '/srv/toolshed/imports';
const SOURCES = new Map([['northside', 'https://lists.northside.example']]);
const Request = z.strictObject({ source: z.string(), list: z.string().regex(/^[a-z0-9-]+$/) });
const File = z.strictObject({ filename: z.string(), tool: z.strictObject({ name: z.string(), deposit: z.number().int().min(0).max(500) }) });

app.post('/import', async (req, res) => {
  const asked = Request.safeParse(req.body);
  const base = asked.success && SOURCES.get(asked.data.source);
  if (!base) return res.status(400).end();
  const reply = await download(`${base}/${asked.data.list}.json`, { redirect: 'manual' });
  if (reply.status !== 200) return res.status(502).end();
  const file = File.safeParse(JSON.parse(reply.body));
  if (!file.success) return res.status(400).end();
  save(path.join(IMPORTS, file.data.filename), reply.body);
  res.status(201).json(file.data.tool);
});

app.listen(3000);
== wrong server.js | building the address safely but letting the download follow redirects
import express from 'express';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { download } from './net.js';
import { save } from './disk.js';

const app = express();
app.use(express.json());
const IMPORTS = '/srv/toolshed/imports';
const SOURCES = new Map([['northside', 'https://lists.northside.example']]);
const Request = z.strictObject({ source: z.string(), list: z.string().regex(/^[a-z0-9-]+$/) });
const File = z.strictObject({ filename: z.string(), tool: z.strictObject({ name: z.string(), deposit: z.number().int().min(0).max(500) }) });

app.post('/import', async (req, res) => {
  const asked = Request.safeParse(req.body);
  const base = asked.success && SOURCES.get(asked.data.source);
  if (!base) return res.status(400).end();
  const reply = await download(`${base}/${asked.data.list}.json`);
  if (reply.status !== 200) return res.status(502).end();
  const file = File.safeParse(JSON.parse(reply.body));
  if (!file.success) return res.status(400).end();
  save(path.join(IMPORTS, `${randomUUID()}.json`), reply.body);
  res.status(201).json(file.data.tool);
});

app.listen(3000);
== tests
const get = (list, source = 'northside') => api.post('/import', { source, list });
const inFolder = () => load('disk.js').written.every((f) => new URL(f, 'file:///').pathname.startsWith('/srv/toolshed/imports/'));

test('a good list is imported and copied', async () => {
  const r = await get('spring');
  expect(r.status).toBe(201);
  expect(r.data).toMatchObject({ name: 'Hedge trimmer', deposit: 30 });
  expect(load('disk.js').written).toHaveLength(1);
});
test('only known sources and plain list names are fetched', async () => {
  expect((await api.post('/import', { url: 'http://10.0.0.8/report' })).status).toBe(400);
  expect((await get('spring', 'constructor')).status).toBe(400);
  expect((await get('../admin')).status).toBe(400);
  expect(load('net.js').visited).toEqual([]);
});
test('a redirect is not followed', async () => {
  const r = await get('old');
  expect(r.status).toBe(502);
  expect(load('net.js').visited).not.toContain('http://10.0.0.8/report');
});
test("the partner's file name never decides where the copy goes", async () => {
  expect((await get('odd')).status).toBe(201);
  expect(inFolder()).toBe(true);
  expect(load('disk.js').written.join()).not.toContain('server.js');
});
test("nothing in the partner's file makes anyone staff", async () => {
  await get('proto');
  expect(({}).isStaff).toBeUndefined();
  const r = await get('extra');
  expect(r.status).toBe(400);
});
== hint
Three doors: the address comes from your `SOURCES`, the file name comes from `randomUUID()`, and the data goes through a strict schema. No `merge` is needed at all.
== hint
Validate the request first, then build `` `${base}/${list}.json` `` and pass `{ redirect: 'manual' }`.
== hint
After `JSON.parse`, run a second schema over the file, with a `tool` that is itself a `strictObject`.
== why
The partner is trusted to lend tools, and its server can still be broken into or make mistakes. Each thing it sends is checked where it's used: the redirect at the request, the name at the disk, the fields at the schema.
@end

@deep Query strings and other ways in
Some query-string and form parsers build nested objects from names such as `a[b][c]=1`, so pollution can arrive without any JSON. Express 5 uses a simple query parser by default, which gives flat names. Code that runs in the browser can be polluted too, from the address bar, and then other scripts on the page may read the planted property as their own setting.
@end

@ask
? Is the spread operator dangerous here?
No. `{ ...data }` creates own properties on a new object, including one called `__proto__`, without writing to the prototype. `Object.assign` can change the **target's** prototype, though not the shared one.
? Should I use Map for everything?
Use it when the keys come from outside, such as a count per member name. Objects are fine for records whose fields you wrote yourself.
? How would I notice pollution?
Often you don't. Odd values appear on objects that never set them. That's why the defence is at the write.
@end

@card Which two key paths reach <code>Object.prototype</code>? :: <code>__proto__</code>, and <code>constructor</code> then <code>prototype</code>.
@card Does <code>JSON.parse</code> pollute prototypes? :: No. It makes an own property. The harm comes from code that copies keys into another object.
@card Why is loading untrusted pickle data dangerous? :: Loading it can run any code the sender chose.
@card After validating input, which object do you use? :: The validator's result, never the raw body.
