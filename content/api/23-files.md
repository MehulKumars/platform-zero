---
title: Files
goal: Accept uploads, store them and hand them back without trusting anything the sender chose.
min: 20
v: 2
needs: api/validation, api/permissions
---
Tenants of a housing association report repairs on your site, and can attach a photo of the damp patch or the broken lock. A first version saves each photo in an `uploads` folder, under the name the browser sent with it.

A name may contain `..`, which in a path means "go up one folder". The `join` function below does what Node's `path.join` does with those dots.

@predict js Where do the three files end up?
function join(folder, name) {
  const parts = [];
  for (const part of (folder + '/' + name).split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '' && part !== '.') parts.push(part);
  }
  return parts.join('/');
}

console.log(join('uploads', 'damp.jpg'));
console.log(join('uploads', '../server.js'));
console.log(join('uploads', 'a/../../.env'));
== options
uploads/damp.jpg\nuploads/server.js\nuploads/.env
uploads/damp.jpg\nserver.js\n.env
uploads/damp.jpg\nuploads/../server.js\nuploads/a/../../.env
== output
uploads/damp.jpg
server.js
.env
== why
Each `..` removes the folder before it, including `uploads` itself. So a sender who picks the name picks where your server writes, and here they can replace your code or your secrets. This attack is called **path traversal**.
@end

The name is one of three things the sender chooses.

@pic Three things the sender decides
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="135" height="90" rx="10"/>
  <text x="77" y="52">the name</text>
  <text class="code" x="77" y="84">../server.js</text>
  <rect class="box" x="162" y="20" width="136" height="90" rx="10"/>
  <text x="230" y="52">claimed type</text>
  <text class="code" x="230" y="84">image/jpeg</text>
  <rect class="box" x="315" y="20" width="135" height="90" rx="10"/>
  <text x="382" y="52">the content</text>
  <text x="382" y="84">any bytes</text>
  <text class="soft" x="230" y="138">all three can lie, each on its own</text>
</svg>
== alt
The file name, the claimed type and the actual content are all chosen by whoever sends the file.
@end

## How a file travels

A form with a file is usually sent as `multipart/form-data`: one body cut into parts, one part per field. A file is raw bytes, which JSON can't hold. You could turn them into text first (base64), but that makes them about a third bigger.

@walk http One upload, as the server reads it
Ines sends a note and one photo.
== code
POST /repairs HTTP/1.1
Content-Type: multipart/form-data; boundary=q7Lm2

--q7Lm2
Content-Disposition: form-data; name="note"

Damp under the window
--q7Lm2
Content-Disposition: form-data; name="photo"; filename="wall.jpg"
Content-Type: image/jpeg

(the bytes of the photo)
--q7Lm2--
== step 2
| boundary = q7Lm2
The header names a **boundary**, a marker the sender made up that doesn't appear in the data. The server will cut the body wherever it finds it.
== step 4
| part = 1
`--` plus the boundary starts a part.
== step 5 6 7
| field = note
Each part has headers of its own, then an empty line, then the content. This part is an ordinary text field.
== step 9 10
| field = photo
| filename = wall.jpg
| claimed type = image/jpeg
| ask: Who wrote "image/jpeg" here? :: the sender's program | the server, after looking at the bytes | the network on the way
The browser guesses a type, usually from the file's extension. A script can write any words it likes. Nothing has checked them against the content.
== step 12
| content = raw bytes
The bytes themselves, unchanged.
== step 13
The boundary with `--` on **both** ends means there are no more parts.
@end

### In Hono you don't cut it yourself

`await c.req.formData()` returns a `FormData` object, the same kind the browser uses. A file field comes out as a `File`.

@anatomy js A File, as your handler gets it
const file = form.get('photo');
file.name; file.type; file.size; await file.arrayBuffer();
== part name :: A claim | The sender's file name.
== part type :: A claim | The type the sender wrote.
== part size :: Counted | How many bytes there are.
== part arrayBuffer() :: The content | The bytes themselves.
@end

@rule Accepting a file
1. **Who is it?** Refuse strangers before reading the body.
2. **How big?** Set a limit. Refuse with `413`.
3. **What is it?** Decide from the content, against a short list of types you allow. Refuse with `415`.
4. **What's it called?** You make the name, for example a random UUID. Keep the sender's name only as data.
5. **Where does it go?** Somewhere your server never runs code from, and never serves as a plain public folder.
6. **Record it.** One database row: your name for it, the owner, the type you found, the size.
@end

## Look inside

Many formats begin with fixed bytes, called the **signature** or "magic bytes". A program can check those whatever the file is called. Bytes are usually written in hexadecimal, base 16, where `0xff` is 255.

@word magic bytes :: The fixed first bytes that many file formats start with, which show what a file really is.

@pic The first bytes say what it is
<svg viewBox="0 0 460 190">
  <text class="start" x="10" y="38">JPEG</text>
  <rect class="main" x="80" y="14" width="150" height="36" rx="6"/>
  <text class="code" x="155" y="37">ff d8 ff</text>
  <rect class="box" x="238" y="14" width="212" height="36" rx="6"/>
  <text class="soft" x="344" y="37">the picture</text>
  <text class="start" x="10" y="98">PNG</text>
  <rect class="main" x="80" y="74" width="250" height="36" rx="6"/>
  <text class="code" x="205" y="97">89 50 4e 47 0d 0a 1a 0a</text>
  <rect class="box" x="338" y="74" width="112" height="36" rx="6"/>
  <text class="soft" x="394" y="97">…</text>
  <text class="start" x="10" y="158">PDF</text>
  <rect class="main" x="80" y="134" width="180" height="36" rx="6"/>
  <text class="code" x="170" y="157">25 50 44 46 2d</text>
  <rect class="box" x="268" y="134" width="182" height="36" rx="6"/>
  <text class="soft" x="359" y="157">spells %PDF-</text>
</svg>
== alt
A JPEG starts with ff d8 ff, a PNG with 89 50 4e 47 0d 0a 1a 0a, and a PDF with 25 50 44 46 2d, the text %PDF-.
@end

@code js Name the type from the bytes
Write `sniff(bytes)`. `bytes` is a `Uint8Array`, a list of numbers from 0 to 255. Return `'image/jpeg'`, `'image/png'` or `'application/pdf'` when the content **starts with** that signature from the table, and `null` otherwise.
== starter
function sniff(bytes) {
  if (bytes[0] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89) return 'image/png';
  return null;
}
== solution
const SIGNATURES = [
  ['image/jpeg', [0xff, 0xd8, 0xff]],
  ['image/png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  ['application/pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]],
];

function sniff(bytes) {
  for (const [type, signature] of SIGNATURES) {
    if (signature.every((byte, i) => bytes[i] === byte)) return type;
  }
  return null;
}
== tests
const file = (...b) => Uint8Array.from(b);
const text = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
check("a JPEG", sniff(file(0xff, 0xd8, 0xff, 0xe0, 0x00)), "image/jpeg");
check("a PNG", sniff(file(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00)), "image/png");
check("a PDF", sniff(text("%PDF-1.7 and the rest")), "application/pdf");
check("a web page named cat.jpg", sniff(text("<script>steal()</script>")), null);
check("one matching byte is not enough", sniff(file(0xff, 0x00, 0x00)), null);
check("a PNG cut short", sniff(file(0x89, 0x50, 0x4e, 0x47)), null);
check("the signature must be at the start", sniff(text("hello %PDF-")), null);
check("an empty file", sniff(file()), null);
== wrong
function sniff(bytes) {
  if (bytes[0] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89) return 'image/png';
  if (bytes[0] === 0x25) return 'application/pdf';
  return null;
}
== wrong
function sniff(bytes) {
  const all = Array.from(bytes).join(',');
  if (all.includes('255,216,255')) return 'image/jpeg';
  if (all.includes('137,80,78,71,13,10,26,10')) return 'image/png';
  if (all.includes('37,80,68,70,45')) return 'application/pdf';
  return null;
}
== hint
Write each signature as an array of numbers, and compare it position by position from index 0.
== hint
`signature.every((byte, i) => bytes[i] === byte)` is true only if each one matches. A file that's too short gives `undefined`, which matches nothing.
== why
The list says what's allowed, and everything else is `null`. A list of forbidden types would have to foresee every dangerous format, including ones invented next year.
@end

A matching signature proves less than it seems. Someone can put a real JPEG signature in front of other content. It's a cheap filter that catches lies and mistakes, and the other rules are there for what gets through.

In the next exercise you build the app with `new Hono()`, and `sniff` is written for you.

@web api Guard the upload
`POST /photos` takes a form field called `photo`. The user is already checked. Answer `400` if there's no file, `413` over 100,000 bytes, and `415` unless `sniff` finds a JPEG or PNG. Otherwise store the bytes with `store.put(id, bytes)` under an id **you** make, add the row and answer `201` with `{ id }`.
== file server.js
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { sniff } from './sniff.js';
import { requireUser } from './auth.js';

const app = new Hono();
const save = db.prepare('insert into files (id, owner, name, type, size) values (?, ?, ?, ?, ?)');

app.post('/photos', requireUser, async (c) => {
  const form = await c.req.formData();
  const file = form.get('photo');

  const bytes = new Uint8Array(await file.arrayBuffer());
  const id = file.name;
  store.put(id, bytes);
  save.run(id, c.get('user'), file.name, file.type, file.size);
  return c.json({ id }, 201);
});

export default app;
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table files (id text primary key, owner text not null, name text not null, type text not null, size integer not null)');
== lock store.js
// Stands in for a disk folder or a storage service: bytes kept under a key.
const objects = new Map();
export const store = {
  put: (key, bytes) => objects.set(key, bytes),
  get: (key) => objects.get(key),
  keys: () => [...objects.keys()],
};
== lock sniff.js
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const starts = (bytes, sig) => sig.every((b, i) => bytes[i] === b);

export function sniff(bytes) {
  if (starts(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (starts(bytes, PNG)) return 'image/png';
  return null;
}
== lock auth.js
// Stands in for your session check: the X-User header says who is asking.
export async function requireUser(c, next) {
  const user = c.req.header('x-user');
  if (!user) return c.json({ error: 'Log in first' }, 401);
  c.set('user', user);
  await next();
}
== solve server.js
import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import { store } from './store.js';
import { sniff } from './sniff.js';
import { requireUser } from './auth.js';

const app = new Hono();
const MAX = 100_000;
const save = db.prepare('insert into files (id, owner, name, type, size) values (?, ?, ?, ?, ?)');

app.post('/photos', requireUser, async (c) => {
  const form = await c.req.formData();
  const file = form.get('photo');
  if (!(file instanceof File)) return c.json({ error: 'Attach a photo' }, 400);
  if (file.size > MAX) return c.json({ error: 'At most 100 kB' }, 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return c.json({ error: 'JPEG or PNG only' }, 415);

  const id = randomUUID();
  store.put(id, bytes);
  save.run(id, c.get('user'), file.name, type, bytes.length);
  return c.json({ id }, 201);
});

export default app;
== wrong server.js | believing the type the sender wrote
import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import { store } from './store.js';
import { requireUser } from './auth.js';

const app = new Hono();
const MAX = 100_000;
const save = db.prepare('insert into files (id, owner, name, type, size) values (?, ?, ?, ?, ?)');

app.post('/photos', requireUser, async (c) => {
  const form = await c.req.formData();
  const file = form.get('photo');
  if (!(file instanceof File)) return c.json({ error: 'Attach a photo' }, 400);
  if (file.size > MAX) return c.json({ error: 'At most 100 kB' }, 413);
  if (!['image/jpeg', 'image/png'].includes(file.type)) return c.json({ error: 'JPEG or PNG only' }, 415);

  const id = randomUUID();
  store.put(id, new Uint8Array(await file.arrayBuffer()));
  save.run(id, c.get('user'), file.name, file.type, file.size);
  return c.json({ id }, 201);
});

export default app;
== wrong server.js | keeping the sender's file name as the key
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { sniff } from './sniff.js';
import { requireUser } from './auth.js';

const app = new Hono();
const MAX = 100_000;
const save = db.prepare('insert or replace into files (id, owner, name, type, size) values (?, ?, ?, ?, ?)');

app.post('/photos', requireUser, async (c) => {
  const form = await c.req.formData();
  const file = form.get('photo');
  if (!(file instanceof File)) return c.json({ error: 'Attach a photo' }, 400);
  if (file.size > MAX) return c.json({ error: 'At most 100 kB' }, 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return c.json({ error: 'JPEG or PNG only' }, 415);

  store.put(file.name, bytes);
  save.run(file.name, c.get('user'), file.name, type, bytes.length);
  return c.json({ id: file.name }, 201);
});

export default app;
== tests
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const png = (extra = 10) => new Uint8Array([...PNG, ...new Array(extra).fill(7)]);
async function upload(bytes, name = 'wall.png', type = 'image/png', user = 'ines') {
  const form = new FormData();
  form.set('photo', new File([bytes], name, { type }));
  const r = await fetch('/photos', { method: 'POST', body: form, headers: { 'x-user': user } });
  return { status: r.status, data: await r.json().catch(() => null) };
}
const rows = () => db('select * from files');

test('a real photo is stored with its owner', async () => {
  const r = await upload(png());
  expect(r.status).toBe(201);
  expect(rows()).toEqual([{ id: r.data.id, owner: 'ines', name: 'wall.png', type: 'image/png', size: 18 }]);
  expect(load('store.js').store.get(r.data.id).length).toBe(18);
});
test('no file gets 400', async () => {
  const form = new FormData();
  form.set('photo', 'just words');
  const r = await fetch('/photos', { method: 'POST', body: form, headers: { 'x-user': 'ines' } });
  expect(r.status).toBe(400);
});
test('a file over 100,000 bytes gets 413', async () => {
  expect((await upload(png(200_000))).status).toBe(413);
  expect(rows()).toHaveLength(0);
});
test('a web page that claims to be a PNG gets 415', async () => {
  expect((await upload('<script>alert(1)</script>', 'cat.png', 'image/png')).status).toBe(415);
  expect(load('store.js').store.keys()).toHaveLength(0);
});
test('the recorded type comes from the content', async () => {
  await upload(png(), 'wall.jpg', 'image/jpeg');
  expect(rows()[0].type).toBe('image/png');
});
test('the sender\'s name never becomes the key, so nothing is overwritten', async () => {
  const a = await upload(png(1), '../server.js');
  const b = await upload(png(2), '../server.js', 'image/png', 'sam');
  expect(a.data.id).not.toBe(b.data.id);
  expect(load('store.js').store.keys()).toHaveLength(2);
  expect(load('store.js').store.keys().join(' ')).not.toContain('server');
});
== hint
`form.get('photo')` can give a string, `null` or a `File`. `file instanceof File` tells them apart.
== hint
Check `file.size` first, then read the bytes and pass them to `sniff`. Save the type `sniff` returned.
== hint
`randomUUID()` from `node:crypto` makes a name that nobody can steer or guess.
== why
Every value that decides something now comes from your server: the key, the type and the size. The sender's name is kept as plain data, bound as a SQL parameter.
@end

### Huge files

`formData()` reads the whole body into memory before you see it, so your size check runs after the cost is paid. A real server also limits the size **while** it arrives, in the proxy in front or with middleware. Hono has `bodyLimit`:

```js
import { bodyLimit } from 'hono/body-limit';

app.post('/photos', bodyLimit({ maxSize: 6 * 1024 * 1024 }), handler);
```

For files too large to hold, you **stream**: write each piece as it arrives. Libraries such as `busboy` do this in Node.

## Store it, then hand it back

On your laptop, "store it" can mean a folder. In production, with two servers, a photo saved by one is missing from the other, and many hosts wipe the disk on each deploy. So files go to **object storage** (Amazon S3, Cloudflare R2, Google Cloud Storage), a separate service that keeps bytes under a key.

@word object storage :: A separate service that keeps files as bytes under a key, outside your servers.

@pic The bytes and the facts live apart
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="48" width="110" height="54" rx="10"/>
  <text x="65" y="80">your API</text>
  <rect class="main" x="220" y="10" width="230" height="54" rx="10"/>
  <text x="335" y="34">database</text>
  <text class="soft" x="335" y="54">owner, type, size, key</text>
  <rect class="mark" x="220" y="86" width="230" height="54" rx="10"/>
  <text x="335" y="110">object storage</text>
  <text class="soft" x="335" y="130">key and bytes</text>
  <path d="M120 66L220 40M120 84l100 28"/>
</svg>
== alt
The database holds a row about each file. Object storage holds the bytes under the same key.
@end

The `node:fs` in these exercises is pretend: it lives in the page's memory.

@why Why the database doesn't hold the file
A database can store bytes, and for small files some systems do. But backups and copies of the database grow with every photo, and each download ties up a database connection while the bytes pass through. Object storage is built for large blobs and costs less per gigabyte. The price is that you now have two places that can disagree.
@end

### The download

A download needs a permission check like any request. It also needs headers that stop the browser treating a file as a page. If an upload is shown as HTML on your address, its scripts run as your site.

| Header | What it tells the browser |
|---|---|
| `Content-Type: image/png` | what the content is: use the type **you** found |
| `X-Content-Type-Options: nosniff` | believe that type, don't guess |
| `Content-Disposition: attachment` | save it as a file, don't display it |

`attachment` can suggest a file name. The sender chose it, and it may hold quotes or letters that headers can't carry, so encode it: `filename*=UTF-8''` then `encodeURIComponent(name)`.

@web api Only the tenant and the manager
`GET /files/:id` returns the stored bytes to the file's owner or to the manager, `mo`. Everyone else gets `404`, the same as for a file that doesn't exist. In Hono, `c.req.param('id')` gives you the `:id` from the address. Send the stored type, `nosniff` and `attachment`. Some names are not plain English letters.
== file server.js
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { requireUser } from './auth.js';

const app = new Hono();

app.get('/files/:id', requireUser, (c) => {
  const id = c.req.param('id');
  return c.body(store.get(id));
});

export default app;
== lock db.js
import { DatabaseSync } from 'node:sqlite';
import { store } from './store.js';

export const db = new DatabaseSync(':memory:');
db.exec('create table files (id text primary key, owner text not null, name text not null, type text not null)');
const add = db.prepare('insert into files values (?, ?, ?, ?)');
add.run('f1', 'ines', 'wall.png', 'image/png');
add.run('f2', 'sam', 'lock "back door" ☂.jpg', 'image/jpeg');
store.put('f1', new TextEncoder().encode('bytes of the wall photo'));
store.put('f2', new TextEncoder().encode('bytes of the lock photo'));
== lock store.js
const objects = new Map();
export const store = { put: (k, v) => objects.set(k, v), get: (k) => objects.get(k) };
== lock auth.js
export async function requireUser(c, next) {
  const user = c.req.header('x-user');
  if (!user) return c.json({ error: 'Log in first' }, 401);
  c.set('user', user);
  await next();
}
== solve server.js
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { requireUser } from './auth.js';

const app = new Hono();

app.get('/files/:id', requireUser, (c) => {
  const file = db.prepare('select * from files where id = ?').get(c.req.param('id'));
  const user = c.get('user');
  if (!file || (file.owner !== user && user !== 'mo')) return c.json({ error: 'Not found' }, 404);

  return c.body(store.get(file.id), 200, {
    'Content-Type': file.type,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
  });
});

export default app;
== wrong server.js | letting anyone who is signed in read any file
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { requireUser } from './auth.js';

const app = new Hono();

app.get('/files/:id', requireUser, (c) => {
  const file = db.prepare('select * from files where id = ?').get(c.req.param('id'));
  if (!file) return c.json({ error: 'Not found' }, 404);
  return c.body(store.get(file.id), 200, {
    'Content-Type': file.type,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
  });
});

export default app;
== wrong server.js | putting the sender's name into the header as it is
import { Hono } from 'hono';
import { db } from './db.js';
import { store } from './store.js';
import { requireUser } from './auth.js';

const app = new Hono();

app.get('/files/:id', requireUser, (c) => {
  const file = db.prepare('select * from files where id = ?').get(c.req.param('id'));
  const user = c.get('user');
  if (!file || (file.owner !== user && user !== 'mo')) return c.json({ error: 'Not found' }, 404);
  return c.body(store.get(file.id), 200, {
    'Content-Type': file.type,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename="${file.name}"`,
  });
});

export default app;
== tests
const get = (id, user) => api.get('/files/' + id, undefined, user ? { 'x-user': user } : {});

test('the owner gets the bytes with the stored type', async () => {
  const r = await get('f1', 'ines');
  expect(r.status).toBe(200);
  expect(r.text).toBe('bytes of the wall photo');
  expect(r.headers['content-type']).toBe('image/png');
});
test('the browser is told to save it and not to guess', async () => {
  const r = await get('f1', 'ines');
  expect(r.headers['x-content-type-options']).toBe('nosniff');
  expect(r.headers['content-disposition']).toMatch(/^attachment/);
});
test('the manager can open it', async () => {
  expect((await get('f1', 'mo')).status).toBe(200);
});
test('another tenant gets 404, and a stranger 401', async () => {
  expect((await get('f1', 'sam')).status).toBe(404);
  expect((await get('nope', 'sam')).status).toBe(404);
  expect((await get('f1')).status).toBe(401);
});
test('a name with quotes and symbols still downloads', async () => {
  const r = await get('f2', 'sam');
  expect(r.status).toBe(200);
  expect(r.headers['content-disposition']).toMatch(/^attachment/);
});
== hint
Look the row up first. Decide with the row's `owner` and the user, before touching the store.
== hint
`c.body(bytes, 200, { 'Content-Type': ... })` sends the bytes with your headers.
== hint
For the name: `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`.
== why
A header can't carry a character such as `☂`, so putting the raw name there makes the server fail on that file. Encoding turns it into plain ASCII that the browser turns back into the name.
@end

## Links that expire

Sometimes the reader can't send your session cookie: a contractor needs the photo, or the browser should talk to object storage directly. The answer is a **signed URL**. It carries an expiry time and an HMAC, the keyed hash from the tokens lesson, over what the link allows.

@word signed URL, signed URLs :: A link carrying an expiry time and a keyed hash, so it works for a short while without anyone signing in.

@walk text A photo that skips your server on the way in
Object storage can check signed URLs too, for uploads as well as downloads.
== code
browser -> your API      may I upload a photo?
your API -> browser      a signed PUT URL, good for 5 minutes
browser -> storage       PUT the bytes to that URL
browser -> your API      done, here is the key
your API -> storage      read the size and first bytes
your API -> database     save the row
== step 1
| row = none
Your server checks who is asking and picks the key. Nothing has been stored yet.
== step 2
The URL is signed with a secret that your server and the storage share. It allows one method on one key until one moment.
== step 3
| object = stored
The bytes go straight to storage, which checks the signature and the time. Your server doesn't carry them.
== step 4 5
| ask: Why can't your server trust "done" and save the row? :: it never saw the bytes, so size and type are unchecked | the signed URL already checked the type | storage can't be read by a server
The browser could have sent anything, or nothing. Your server looks at what really arrived.
== step 6
| row = saved
Only now does the photo exist for the rest of your app.
@end

@web api A link for the contractor
`POST /files/:id/link` lets the owner get `{ url }`, such as `/shared/f1?expires=...&sig=...`, valid for 5 minutes by `clock.now()`. `GET /shared/:id` needs no login: it returns the bytes if the signature is right and the time hasn't passed, else `403`. Other users asking for a link get `404`.
== file server.js
import { Hono } from 'hono';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { files } from './files.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = new Hono();
const SECRET = 'link-secret';

app.post('/files/:id/link', requireUser, (c) => {
  const id = c.req.param('id');
  return c.json({ url: `/shared/${id}` }, 201);
});

app.get('/shared/:id', (c) => {
  const file = files.get(c.req.param('id'));
  return c.body(file.bytes);
});

export default app;
== lock files.js
const all = new Map([
  ['f1', { owner: 'ines', bytes: 'bytes of the wall photo' }],
  ['f2', { owner: 'sam', bytes: 'bytes of the lock photo' }],
]);
export const files = { get: (id) => all.get(id) };
== lock auth.js
export async function requireUser(c, next) {
  const user = c.req.header('x-user');
  if (!user) return c.json({ error: 'Log in first' }, 401);
  c.set('user', user);
  await next();
}
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import { Hono } from 'hono';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { files } from './files.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = new Hono();
const SECRET = 'link-secret';
const sign = (id, expires) => createHmac('sha256', SECRET).update(`${id}.${expires}`).digest('hex');

app.post('/files/:id/link', requireUser, (c) => {
  const id = c.req.param('id');
  if (files.get(id)?.owner !== c.get('user')) return c.json({ error: 'Not found' }, 404);
  const expires = clock.now() + 5 * 60 * 1000;
  return c.json({ url: `/shared/${id}?expires=${expires}&sig=${sign(id, expires)}` }, 201);
});

app.get('/shared/:id', (c) => {
  const id = c.req.param('id');
  const expires = c.req.query('expires') ?? '';
  const given = Buffer.from(c.req.query('sig') ?? '');
  const right = Buffer.from(sign(id, expires));
  const signed = given.length === right.length && timingSafeEqual(given, right);
  if (!signed || clock.now() > Number(expires)) return c.json({ error: 'Link not valid' }, 403);
  return c.body(files.get(id).bytes);
});

export default app;
== wrong server.js | signing the id but not the expiry, so anyone can extend the link
import { Hono } from 'hono';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { files } from './files.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = new Hono();
const SECRET = 'link-secret';
const sign = (id) => createHmac('sha256', SECRET).update(id).digest('hex');

app.post('/files/:id/link', requireUser, (c) => {
  const id = c.req.param('id');
  if (files.get(id)?.owner !== c.get('user')) return c.json({ error: 'Not found' }, 404);
  const expires = clock.now() + 5 * 60 * 1000;
  return c.json({ url: `/shared/${id}?expires=${expires}&sig=${sign(id)}` }, 201);
});

app.get('/shared/:id', (c) => {
  const id = c.req.param('id');
  const expires = c.req.query('expires') ?? '';
  const signed = c.req.query('sig') === sign(id);
  if (!signed || clock.now() > Number(expires)) return c.json({ error: 'Link not valid' }, 403);
  return c.body(files.get(id).bytes);
});

export default app;
== wrong server.js | checking the signature and forgetting the clock
import { Hono } from 'hono';
import { createHmac } from 'node:crypto';
import { files } from './files.js';
import { requireUser } from './auth.js';
import { clock } from './clock.js';

const app = new Hono();
const SECRET = 'link-secret';
const sign = (id, expires) => createHmac('sha256', SECRET).update(`${id}.${expires}`).digest('hex');

app.post('/files/:id/link', requireUser, (c) => {
  const id = c.req.param('id');
  if (files.get(id)?.owner !== c.get('user')) return c.json({ error: 'Not found' }, 404);
  const expires = clock.now() + 5 * 60 * 1000;
  return c.json({ url: `/shared/${id}?expires=${expires}&sig=${sign(id, expires)}` }, 201);
});

app.get('/shared/:id', (c) => {
  const id = c.req.param('id');
  const expires = c.req.query('expires') ?? '';
  if (c.req.query('sig') !== sign(id, expires)) return c.json({ error: 'Link not valid' }, 403);
  return c.body(files.get(id).bytes);
});

export default app;
== tests
let time = 1_000_000;
function freeze() { time = 1_000_000; load('clock.js').clock.now = () => time; }
const link = async (id = 'f1', user = 'ines') => api.post(`/files/${id}/link`, undefined, { 'x-user': user });

test('the owner\'s link works without logging in', async () => {
  freeze();
  const made = await link();
  expect(made.status).toBe(201);
  const r = await api.get(made.data.url);
  expect(r.status).toBe(200);
  expect(r.text).toBe('bytes of the wall photo');
});
test('nobody else can make a link for that file', async () => {
  freeze();
  expect((await link('f1', 'sam')).status).toBe(404);
});
test('the link stops working after 5 minutes', async () => {
  freeze();
  const { url } = (await link()).data;
  time += 4 * 60 * 1000;
  expect((await api.get(url)).status).toBe(200);
  time += 2 * 60 * 1000;
  expect((await api.get(url)).status).toBe(403);
});
test('a later expiry typed into the address is refused', async () => {
  freeze();
  const u = new URL((await link()).data.url, 'http://localhost:3000');
  u.searchParams.set('expires', String(time + 999_999_999));
  expect((await api.get(u.pathname + u.search)).status).toBe(403);
});
test('the signature can\'t be moved to another file', async () => {
  freeze();
  const { url } = (await link()).data;
  expect((await api.get(url.replace('/shared/f1', '/shared/f2'))).status).toBe(403);
});
test('a missing or short signature gets 403, not a crash', async () => {
  freeze();
  expect((await api.get('/shared/f1')).status).toBe(403);
  expect((await api.get(`/shared/f1?expires=${time + 1000}&sig=abc`)).status).toBe(403);
});
== hint
Write one `sign(id, expires)` function and use it both when making the link and when checking it.
== hint
Sign both values together, for example `${id}.${expires}`. Whatever isn't signed, the holder can change.
== hint
`timingSafeEqual` throws if the two buffers differ in length, so compare the lengths first.
== why
Your server stores nothing about the link. It recomputes the signature and compares. The cost: you can't cancel one link early without changing the secret, which cancels them all, so keep lifetimes short.
@end

### Cleaning up

A service that lets strangers download each other's files should **scan** them for malware. Images can be decoded and saved again, which drops hidden extras such as the GPS position a phone writes into a photo. Both take time, so they belong in the job queue.

The two stores can also drift apart. An object that no row points to is called an **orphan**.

@quiz You save the bytes, then insert the row. The server dies between the two. What do you have, and what do you do?
+ An object with no row. A scheduled job deletes objects that are old enough and have no row | Right. Nobody can reach it, so it only wastes space. The age limit protects uploads still in progress.
- A row with no object. Delete the row when someone next asks for it | The row was never inserted. You'd get this case with the other order, and users would see broken files.
- Nothing, because a database transaction covers both steps | A transaction only covers the database. Object storage can't be rolled back by it.

@end

@ask
? Should I block dangerous extensions such as `.exe`?
A list of allowed types is safer than a list of banned ones. Since you make the stored name yourself, the sender's extension never reaches the disk.
? Do I need a separate domain for user files?
It's a strong extra layer for sites that show uploads in the page. A file served from another domain can't act as your site, even if the browser runs it.
? Can I accept zip files?
Avoid it if you can. An archive can hide any file type, hold paths with `..` inside, and unpack to something thousands of times larger than the upload.
@end

@card Which three things about an upload does the sender control? :: Its name, its claimed type and its content.
@card How do you decide a file's type on the server? :: From its first bytes, against a list of allowed types. Never from the name or the Content-Type.
@card What must a signed URL's signature cover? :: Everything the holder mustn't change: which file, which action and the expiry time.
@card Which headers make a browser save an upload and not run it? :: <code>Content-Disposition: attachment</code> and <code>X-Content-Type-Options: nosniff</code>, with a type you chose.
