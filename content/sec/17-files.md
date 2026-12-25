---
title: Uploads and paths
goal: Accept and serve files without letting their names or contents run anything.
min: 27
needs: api/express
---
Toolshed has a folder of tool manuals, `/srv/toolshed/manuals`. A route reads whichever one you ask for by joining the folder and your text: `path.join(MANUALS, name)`.

@quiz What happens when `name` is `../keys.txt`?
- The read fails, because no manual has that name | The join doesn't look for a manual. It only combines text by the rules of paths.
+ The server reads `/srv/toolshed/keys.txt`, outside the manuals folder | Right. `..` means "the folder above", and `join` obeys it.
- The read fails, because `..` isn't allowed in a file name | `..` can't be the **name** of a file, but in a **path** it's an instruction to go up.
@end

This is **path traversal**: text that was meant to name a file climbs out of its folder. The server's own code, settings and keys usually sit a few folders up.

@walk js How join reads the path
== code
const MANUALS = "/srv/toolshed/manuals";
const name = "../../app/server.js";
path.join(MANUALS, name);
== step 3
| row Path stack: srv | toolshed | manuals
`join` reads a path one part at a time and keeps a list of the folders it's in. After your folder, the list has three.
== step 3
| next part = ..
| row Path stack: srv | toolshed
The first part of `name` is `..`. It doesn't go into a folder. It removes the last one from the list.
== step 3
| ask: What's left after the second ".."? :: srv | srv and toolshed | nothing, the second ".." is ignored
| row Path stack: srv
A second `..` removes another. Nothing stops this at the folder you started from, because `join` has no idea which part was yours and which came from the visitor.
== step 3
| row Path stack: srv | app | server.js
| result = /srv/app/server.js
The remaining parts are added, and the result is a file nowhere near the manuals.
@end

`path.resolve` also builds a path, with one difference that matters here.

@demo api join and resolve side by side
Send `GET /try`. Then edit the pieces and send it again.
== file server.js
import express from 'express';
import path from 'node:path';

const app = express();
const BASE = '/srv/toolshed/manuals';

app.get('/try', (req, res) => {
  const names = ['drill.txt', '../keys.txt', '/srv/keys.txt', '..notes.txt'];
  res.json(names.map((name) => ({
    name,
    join: path.join(BASE, name),
    resolve: path.resolve(BASE, name),
  })));
});

app.listen(3000);
== tests
test('join glues an absolute path on and resolve starts again from it', async () => {
  const rows = (await api.get('/try')).data;
  expect(rows[2].join).toBe('/srv/toolshed/manuals/srv/keys.txt');
  expect(rows[2].resolve).toBe('/srv/keys.txt');
  expect(rows[1].resolve).toBe('/srv/toolshed/keys.txt');
  expect(rows[3].resolve).toBe('/srv/toolshed/manuals/..notes.txt');
});
== why
`resolve` treats a part that starts with `/` as a whole new beginning, and `join` doesn't. Both obey `..`. Neither one keeps you inside `BASE`, so that check is yours. The last row shows a harmless name that merely starts with two dots.
@end

@rule Using a name from outside as a file path
1. Best: don't. Make your own random file name, and keep the visitor's name only as a label in the database.
2. If you must use theirs, build the full path first: `const full = path.resolve(BASE, name)`.
3. Then require the result to be inside: `full.startsWith(BASE + path.sep)`. `path.sep` is the separator, `/` here.
4. Check the text **after** it's been decoded. In a URL, `%2F` is a way to write `/`, and Express has turned it back into `/` by the time you read it.
@end

The separator in step 3 isn't decoration. A folder called `manuals-private` begins with the same letters as `manuals`.

@web api Keep downloads in their folder
`GET /manuals?name=drill.txt` sends a manual. Right now it sends much more than that. Allow only files inside `/srv/toolshed/manuals`. Everything else gets `404`.
== file server.js
import express from 'express';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import './seed.js';

const app = express();
const MANUALS = '/srv/toolshed/manuals';

app.get('/manuals', (req, res) => {
  const full = path.join(MANUALS, String(req.query.name ?? ''));
  if (!existsSync(full)) return res.status(404).send('No such manual');
  res.type('text/plain').send(readFileSync(full, 'utf8'));
});

app.listen(3000);
== lock seed.js
import { writeFileSync } from 'node:fs';

writeFileSync('/srv/toolshed/manuals/drill.txt', 'Drill: charge before use.');
writeFileSync('/srv/toolshed/manuals/garden/mower.txt', 'Mower: check the oil.');
writeFileSync('/srv/toolshed/manuals-private/alarm.txt', 'SECRET alarm code 4471');
writeFileSync('/srv/toolshed/keys.txt', 'SECRET deposit service key');
== solve server.js
import express from 'express';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import './seed.js';

const app = express();
const MANUALS = '/srv/toolshed/manuals';

app.get('/manuals', (req, res) => {
  const full = path.resolve(MANUALS, String(req.query.name ?? ''));
  if (!full.startsWith(MANUALS + path.sep) || !existsSync(full)) {
    return res.status(404).send('No such manual');
  }
  res.type('text/plain').send(readFileSync(full, 'utf8'));
});

app.listen(3000);
== wrong server.js | leaving out the separator, so a sibling folder with the same beginning passes
import express from 'express';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import './seed.js';

const app = express();
const MANUALS = '/srv/toolshed/manuals';

app.get('/manuals', (req, res) => {
  const full = path.resolve(MANUALS, String(req.query.name ?? ''));
  if (!full.startsWith(MANUALS) || !existsSync(full)) return res.status(404).send('No');
  res.type('text/plain').send(readFileSync(full, 'utf8'));
});

app.listen(3000);
== wrong server.js | removing "../" from the text once
import express from 'express';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import './seed.js';

const app = express();
const MANUALS = '/srv/toolshed/manuals';

app.get('/manuals', (req, res) => {
  const name = String(req.query.name ?? '').replace('../', '');
  const full = path.join(MANUALS, name);
  if (!existsSync(full)) return res.status(404).send('No');
  res.type('text/plain').send(readFileSync(full, 'utf8'));
});

app.listen(3000);
== tests
const get = (name) => api.get('/manuals?name=' + encodeURIComponent(name));

test('manuals are served, also from a folder inside', async () => {
  expect((await get('drill.txt')).text).toContain('Drill');
  expect((await get('garden/mower.txt')).text).toContain('Mower');
});
test('climbing out of the folder gets 404', async () => {
  for (const name of ['../keys.txt', '....//keys.txt', 'garden/../../keys.txt']) {
    const r = await get(name);
    expect(r.text).not.toContain('SECRET');
    expect(r.status, name).toBe(404);
  }
});
test('a neighbouring folder with a similar name is outside', async () => {
  const r = await get('../manuals-private/alarm.txt');
  expect(r.text).not.toContain('SECRET');
  expect(r.status).toBe(404);
});
test('an absolute path gets 404', async () => {
  const r = await get('/srv/toolshed/keys.txt');
  expect(r.text).not.toContain('SECRET');
  expect(r.status).toBe(404);
});
== hint
Swap `join` for `resolve`, which gives you the final path, with every `..` already applied.
== hint
Compare that final path with `MANUALS + path.sep`.
== why
You judge the path the file system will really use, so it no longer matters how the climb was spelled. Removing pieces from the text judges the spelling, and there's always another spelling.
@end

@spot js A colleague fixed traversal in the photo route like this. Which line doesn't do what they think?
== code
const name = String(req.query.name);  ~~ Making sure it's text is right.
const safe = name.replace('../', ''); //!!
const full = path.join(PHOTOS, safe);  ~~ The join is fine if what goes into it has been checked.
res.send(readFileSync(full));  ~~ It reads what it's given. The problem is earlier.
== why
`replace` with a string changes only the **first** match, so a second `../` stays. Even `replaceAll` isn't enough: removing `../` from `....//` leaves `../` behind. Check the resolved path.
@end

## Uploads

An upload brings three things from a stranger: a name, a claimed type and the bytes. Any of them can lie.

The name `holiday.png` says nothing about what's inside. The `Content-Type` header is whatever the sender typed. The bytes are the best evidence, because many formats begin with a fixed signature, often called **magic bytes**. A PNG starts with `89 50 4E 47 0D 0A 1A 0A`, and a JPEG with `FF D8 FF` (numbers in base 16).

@code js Read the signature
Write `sniff(bytes)`. It returns `"image/png"`, `"image/jpeg"` or `null`. `bytes` is a `Uint8Array`, a list of numbers from 0 to 255, and it may be empty or very short.
== starter
function sniff(bytes) {
  return null;
}
== solution
function sniff(bytes) {
  const starts = (signature) => signature.every((n, i) => bytes[i] === n);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  return null;
}
== tests
check("a PNG", sniff(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 1])), "image/png");
check("a JPEG", sniff(new Uint8Array([255, 216, 255, 224, 0])), "image/jpeg");
check("a web page", sniff(new TextEncoder().encode("<html><script>")), null);
check("nothing at all", sniff(new Uint8Array([])), null);
check("a PNG signature cut short", sniff(new Uint8Array([137, 80, 78])), null);
check("the letters PNG are not enough", sniff(new TextEncoder().encode("PNG picture")), null);
== wrong
function sniff(bytes) {
  const starts = (signature) => bytes.slice(0, signature.length).every((n, i) => n === signature[i]);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  return null;
}
== hint
`signature.every((n, i) => bytes[i] === n)` asks whether every byte of the signature is in its place.
== hint
Walk over the signature, not over the file. An empty file has no bytes, and `every` on an empty list says `true`.
== why
An easy slip is to slice the file first and check only the bytes you got. For an empty file the slice is empty, `every` has nothing to disagree with, and nothing counts as a PNG.
@end

A matching signature proves only how the file **starts**. Someone can put other content after a correct beginning. So the signature is one check, and what you send back later matters as much.

@why Why a picture can turn into a page
A file is only bytes. What it **is** gets decided by whoever opens it, from the name, from the type the server sends, or by looking at the content and guessing. Browsers learned to guess because many servers sent wrong types, and pages had to work anyway. So an upload called a photo, sent back with a vague type, might be read as a web page running on your site. You close this by deciding the type yourself and telling the browser not to guess.
@end

@rule Handling an upload
1. Limit the size and the number of files. If you unpack archives, limit the size **after** unpacking, since a small zip can expand enormously.
2. Allow only the types you need, judged by name and by content. Never by the `Content-Type` header alone.
3. Give it a random name, and store it outside the folder your web server publishes, or in object storage (a file service such as Amazon S3).
4. Re-encode images (open them and save a fresh copy) with a maintained library. This also drops hidden data, such as where a photo was taken.
5. When serving: a `Content-Type` that **you** decided, `X-Content-Type-Options: nosniff`, and `Content-Disposition: attachment` for anything you didn't make.
6. Check permission on every download, as on every other route.
@end

`nosniff` tells the browser to believe your type and not guess one from the content. `attachment` tells it to save the file when someone opens its address, and not to display it as a page on your site. A picture in an `<img>` tag still shows.

@web api Accept tool photos
Members photograph a tool when they return it. Fix both routes. `express.raw` gives you the body as bytes. Accept at most `50kb`, only PNG or JPEG judged by `sniff` (else `415`), under an id from `randomUUID()`. A photo is visible only to the member who sent it (else `404`). Serve it with the sniffed type, `nosniff` and `attachment`. The `x-member` header stands in for the signed-in session.
== file server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { sniff } from './sniff.js';

const app = express();
const photos = new Map();

app.post('/photos', express.raw({ type: '*/*' }), (req, res) => {
  const id = req.query.name;
  photos.set(id, { bytes: req.body, type: req.get('content-type') });
  res.status(201).json({ id });
});

app.get('/photos/:id', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo) return res.status(404).end();
  res.set('Content-Type', photo.type);
  res.send(photo.bytes);
});

app.listen(3000);
== lock sniff.js
export function sniff(bytes) {
  const starts = (signature) => signature.every((n, i) => bytes[i] === n);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (starts([0xff, 0xd8, 0xff])) return 'image/jpeg';
  return null;
}
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { sniff } from './sniff.js';

const app = express();
const photos = new Map();

app.post('/photos', express.raw({ type: '*/*', limit: '50kb' }), (req, res) => {
  const type = Buffer.isBuffer(req.body) ? sniff(req.body) : null;
  if (!type) return res.status(415).json({ error: 'Only PNG or JPEG photos' });
  const id = randomUUID();
  photos.set(id, { bytes: req.body, type, owner: req.get('x-member') });
  res.status(201).json({ id });
});

app.get('/photos/:id', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo || photo.owner !== req.get('x-member')) return res.status(404).end();
  res.set({
    'Content-Type': photo.type,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': 'attachment',
  });
  res.send(photo.bytes);
});

app.listen(3000);
== wrong server.js | believing the Content-Type header
import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
const photos = new Map();

app.post('/photos', express.raw({ type: '*/*', limit: '50kb' }), (req, res) => {
  const type = req.get('content-type');
  if (type !== 'image/png' && type !== 'image/jpeg') return res.status(415).end();
  const id = randomUUID();
  photos.set(id, { bytes: req.body, type, owner: req.get('x-member') });
  res.status(201).json({ id });
});

app.get('/photos/:id', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo || photo.owner !== req.get('x-member')) return res.status(404).end();
  res.set({ 'Content-Type': photo.type, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'attachment' });
  res.send(photo.bytes);
});

app.listen(3000);
== wrong server.js | trusting the random id to keep strangers out
import express from 'express';
import { randomUUID } from 'node:crypto';
import { sniff } from './sniff.js';

const app = express();
const photos = new Map();

app.post('/photos', express.raw({ type: '*/*', limit: '50kb' }), (req, res) => {
  const type = Buffer.isBuffer(req.body) ? sniff(req.body) : null;
  if (!type) return res.status(415).end();
  const id = randomUUID();
  photos.set(id, { bytes: req.body, type });
  res.status(201).json({ id });
});

app.get('/photos/:id', (req, res) => {
  const photo = photos.get(req.params.id);
  if (!photo) return res.status(404).end();
  res.set({ 'Content-Type': photo.type, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'attachment' });
  res.send(photo.bytes);
});

app.listen(3000);
== tests
const PNG = [137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3];
const HTML = Array.from(new TextEncoder().encode('<h1>not a photo</h1>'));
const upload = (bytes, { name = 'drill.png', type = 'image/png', member = '5' } = {}) =>
  fetch('/photos?name=' + name, { method: 'POST', headers: { 'content-type': type, 'x-member': member }, body: new Uint8Array(bytes) });
const idOf = async (r) => (await r.json()).id;
const view = (id, member = '5') => fetch('/photos/' + id, { headers: { 'x-member': member } });

test('a member can send a photo and get the same bytes back', async () => {
  const r = await upload(PNG);
  expect(r.status).toBe(201);
  const back = await view(await idOf(r));
  expect(Array.from(new Uint8Array(await back.arrayBuffer()))).toEqual(PNG);
});
test('a web page that claims to be a PNG is refused', async () => {
  expect((await upload(HTML)).status).toBe(415);
});
test('a huge file is refused', async () => {
  expect((await upload([...PNG, ...new Array(60000).fill(0)])).status).toBe(413);
});
test('two photos with the same name do not overwrite each other', async () => {
  const first = await idOf(await upload(PNG));
  const second = await idOf(await upload([...PNG, 9]));
  expect(first === second).toBe(false);
});
test('the type comes from the bytes, with safe headers', async () => {
  const id = await idOf(await upload(PNG, { type: 'text/html', name: 'x.html' }));
  const back = await view(id);
  expect(back.headers.get('content-type')).toContain('image/png');
  expect(back.headers.get('x-content-type-options')).toBe('nosniff');
  expect(back.headers.get('content-disposition')).toContain('attachment');
});
test("another member cannot open your photo", async () => {
  const id = await idOf(await upload(PNG));
  expect((await view(id, '8')).status).toBe(404);
});
== hint
`express.raw` takes a `limit` option and answers `413` by itself. `sniff(req.body)` gives the type to store.
== hint
Store `owner: req.get('x-member')` with the photo, and compare it in the download route.
== why
The sender now controls only the bytes, within a size limit. You chose the name, the type and who may read it. A real app would also re-encode the image and keep files in object storage, which this preview can't do.
@end

@quiz Toolshed wants to allow SVG logos for partner branches. An SVG is a picture written as text, in tags like HTML. What's the risk?
+ It can contain script, which runs on your site if someone opens the file's address directly | Right. Sanitise it with a maintained library, or convert it to PNG, and serve uploads from a separate domain, so any script has none of your site's data to read.
- None, since a picture can't run code | A photo format can't, but SVG is a document that may carry `<script>`.
- Only that it might be too large | Size matters for every format. SVG has a bigger problem.

@end

@quiz Damage reports with photos of members' homes sit in a storage bucket where anyone with the link can read them. The links contain long random ids. Is that access control?
+ No. A link gets copied into mail, chat and logs, and whoever has it gets in, for as long as the file exists | Right. Keep the bucket private, and have your server check the member, then send the file or hand out a signed link that expires within minutes.
- Yes, because nobody can guess the id | Guessing isn't the only way to get a link. People forward them.
- Yes, if the site uses HTTPS | HTTPS protects the link on the way. It doesn't decide who may use it.

@end

@ask
? Do I need antivirus scanning?
If members download each other's files, scanning is a useful extra layer. It catches known harmful files and misses new ones.
? Why a separate domain for user files?
The browser keeps sites apart by origin. A file served from another domain can't read your pages or use your cookies, even if it runs script.
? Is it safe to keep the original file name at all?
As a label, yes: store it in the database and escape it when you show it. Don't let it decide where the file goes.
@end

@card How do you check that a path stays inside a folder? :: <code>path.resolve(base, name)</code>, then require it to start with <code>base + path.sep</code>.
@card Why isn't the <code>Content-Type</code> of an upload evidence? :: The sender writes it. Look at the content, and set the type yourself when serving.
@card Which two headers keep an uploaded file from acting as a page? :: <code>X-Content-Type-Options: nosniff</code> and <code>Content-Disposition: attachment</code>.
