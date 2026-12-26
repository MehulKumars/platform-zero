---
title: Files, object storage and CDNs
goal: Serve large files cheaply and safely.
min: 20
v: 2
needs: sys/caching
---
Your app is getting photos and videos. One photo is thousands of times bigger than a row of text, it's read far more often than it's written, and at about $0.10 a GB sending them can cost more than all your servers.

@pic A row, and the file it points to
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="20" width="200" height="150" rx="10"/>
  <text x="110" y="50">database row</text>
  <text class="code" x="110" y="86">owner: 7</text>
  <text class="code" x="110" y="112">size: 4 MB</text>
  <text class="code" x="110" y="138">key: 8f2c</text>
  <path d="M210 134h42"/>
  <path class="solid" d="M252 126l12 8-12 8z"/>
  <rect class="main" x="270" y="60" width="180" height="110" rx="10"/>
  <text x="360" y="100">the photo</text>
  <text class="code" x="360" y="136">8f2c</text>
  <text class="soft" x="110" y="194">small, searchable</text>
  <text class="soft" x="360" y="194">big, fetched by key</text>
</svg>
== alt
On the left a database row with owner, size and a key. The key points to the photo itself, stored somewhere else.
@end

@quiz Where should the bytes of an uploaded 4 MB photo go?
- In a column of your main database | It works for a while. Then backups and copies to replicas grow with every photo, and the database spends its memory and network moving files.
- On the disk of the app server that received it | The next request may reach another server, which doesn't have it. And if this server dies, so does the photo.
+ In a file storage service, with a row in the database that says where it is | Right. The database keeps what you search and join: owner, size, type, date and the file's key.
- In the shared cache | A cache may evict or lose anything. It holds copies, never the only one.

@end

## Where files live

### Three kinds of storage

@rule Block, file and object storage
| Kind | What you get | Change part of it? | Typical use |
|---|---|---|---|
| block | a raw disk, in fixed-size blocks, attached to a machine | yes | under a database or an operating system |
| file | folders and files that several machines share | yes | programs that expect ordinary files |
| object | whole objects, stored and fetched by key over HTTP | no, you replace it | uploads, images, video, backups |
@end

**Object storage** (also called blob storage) suits large files. It grows without you managing disks, any server can reach it, and it keeps several copies for you. The price is latency: a read takes tens of milliseconds, where a local disk takes a fraction of one.

@word ~object storage, blob storage :: A service that keeps whole files under keys and hands them over HTTP.

### Safe is not the same as reachable

@pic Two different promises
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="10" width="215" height="120" rx="10"/>
  <text class="big" x="117" y="46">durability</text>
  <text x="117" y="82">your bytes aren't</text>
  <text x="117" y="106">lost</text>
  <rect class="main" x="235" y="10" width="215" height="120" rx="10"/>
  <text class="big" x="342" y="46">availability</text>
  <text x="342" y="82">you can fetch them</text>
  <text x="342" y="106">right now</text>
</svg>
== alt
Durability means the bytes are not lost. Availability means you can fetch them right now.
@end

During an outage a file can be perfectly safe and still out of reach. Interviewers like this difference.

@word ~durability :: The chance that stored data isn't lost.

@sort Where does each one live, or come from?
== buckets
Database
Object storage
== items
1 Who uploaded a video, its length and when | Small facts you search and sort by.
2 The original 3 GB video file | A large whole object, kept by key.
2 The small preview picture made from each video | Bytes again, fetched by key.
1 Which users may see a private document | A rule you check and change, and often join with other tables.
2 Last night's backup file | Large, rarely read, and it must not be lost. 
== why
The database holds what you ask questions about. Object storage holds the bytes.
@end

## Straight to storage

### Keep big files off your servers

If a 2 GB video passes through your app server, it holds a connection for minutes and the bytes travel twice. Instead, your server gives the browser permission to send the file **straight to storage**.

The permission is a **signed URL**: an address that says what is allowed and until when, plus a signature made with a secret key.

@anatomy text A signed URL
https://files.example/8f2c?size=3000000&expires=1798000000&sig=9b1e
== part 8f2c :: Key | Which file.
== part size=3000000 :: Limit | How big it may be.
== part expires=1798000000 :: Deadline | After this it's refused. In seconds since 1970.
== part sig=9b1e :: Signature | Made from the parts above with the secret. Change one and it stops matching.
@end

@word signed URL, signed URLs :: An address that carries a permission and a deadline, with a signature so nobody can change them.

@walk http Uploading a photo
== step
| row Parties: «browser» | app server | storage
The browser asks your server for permission. Your server knows who is signed in, so this is where you decide whether this person may upload, and how much.
== step
| row Parties: browser | «app server» | storage
| request = POST /uploads {size: 3000000}
The server picks the key itself (never a name the user chose, which could overwrite another file) and writes a row marked `pending`.
== step
| reply = /files/8f2c?size=3000000&expires=...&sig=...
The signed URL goes back. It allows one thing, for a few minutes.
== step
| row Parties: browser | app server | «storage»
| request = PUT /files/8f2c?...  (the photo)
The browser sends the bytes to storage. Your server never touches them.
== step
| ask: The browser said it would send a JPEG. When should you believe that? :: after checking the stored file itself | as soon as the upload succeeds | when the file name ends in .jpg
| row Parties: browser | «app server» | storage
| row = ready
The server is told the upload finished. It checks the real size, and the first bytes of the file to see what it is, and only then marks the row `ready`. Names and labels sent by a client are claims.
@end

Very large files are uploaded in **parts**. If the connection drops at part 37 of 50, only that part is sent again, so the upload is **resumable**.

@web api Sign an upload
This one server plays your app and the storage. `sign.js` (read only) has `sign(key, size, expires)`, which uses a secret that only the server has.

`POST /uploads` with `{"size": n}`: if `n` isn't a whole number from 1 to 1000, reply `400`. (The limit is tiny so the tests stay small.) Otherwise choose a random key and reply `201` with `{"url": "/files/<key>?size=<n>&expires=<time>&sig=<signature>"}`, where `expires` is 300 seconds from now, counted in seconds since 1970.

`PUT` to that address stores the body and replies `200`. Reply `403` if the signature doesn't match or the time has passed, and `413` if the body is bigger than the signed size.

Helpers: `randomUUID()` makes a random key, and `path.startsWith('/files/')` tests how a path begins. `timingSafeEqual()` compares two buffers without showing, by how long it takes, where they differ.
== file server.js
import { createServer } from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { sign } from './sign.js';

const files = new Map();

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let body = '';
  for await (const chunk of req) body += chunk;

  if (req.method === 'POST' && url.pathname === '/uploads') {
    const key = randomUUID();
    return send(res, 201, { url: `/files/${key}` });
  }

  if (req.method === 'PUT' && url.pathname.startsWith('/files/')) {
    const key = url.pathname.slice('/files/'.length);
    files.set(key, body);
    return send(res, 200, { stored: key });
  }

  send(res, 404, { error: 'Not found' });
}).listen(3000);
== lock sign.js
import { createHmac } from 'node:crypto';

const SECRET = 'a-secret-only-the-server-knows';

export const sign = (key, size, expires) =>
  createHmac('sha256', SECRET).update(`${key}\n${size}\n${expires}`).digest('hex');
== solve server.js
import { createServer } from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { sign } from './sign.js';

const files = new Map();

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

function signatureMatches(given, expected) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let body = '';
  for await (const chunk of req) body += chunk;
  const now = Math.floor(Date.now() / 1000);

  if (req.method === 'POST' && url.pathname === '/uploads') {
    const { size } = JSON.parse(body);
    if (!Number.isInteger(size) || size < 1 || size > 1000) return send(res, 400, { error: 'Bad size' });
    const key = randomUUID();
    const expires = now + 300;
    const sig = sign(key, size, expires);
    return send(res, 201, { url: `/files/${key}?size=${size}&expires=${expires}&sig=${sig}` });
  }

  if (req.method === 'PUT' && url.pathname.startsWith('/files/')) {
    const key = url.pathname.slice('/files/'.length);
    const size = url.searchParams.get('size');
    const expires = url.searchParams.get('expires');
    const sig = url.searchParams.get('sig') ?? '';
    if (!signatureMatches(sig, sign(key, size, expires))) return send(res, 403, { error: 'Bad signature' });
    if (Number(expires) < now) return send(res, 403, { error: 'Expired' });
    if (Buffer.byteLength(body) > Number(size)) return send(res, 413, { error: 'Too big' });
    files.set(key, body);
    return send(res, 200, { stored: key });
  }

  send(res, 404, { error: 'Not found' });
}).listen(3000);
== wrong server.js | checking the signature but never the time, so a URL works forever
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { sign } from './sign.js';

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let body = '';
  for await (const chunk of req) body += chunk;
  if (req.method === 'POST' && url.pathname === '/uploads') {
    const { size } = JSON.parse(body);
    if (!Number.isInteger(size) || size < 1 || size > 1000) return send(res, 400, {});
    const key = randomUUID();
    const expires = Math.floor(Date.now() / 1000) + 300;
    return send(res, 201, { url: `/files/${key}?size=${size}&expires=${expires}&sig=${sign(key, size, expires)}` });
  }
  if (req.method === 'PUT' && url.pathname.startsWith('/files/')) {
    const key = url.pathname.slice('/files/'.length);
    const q = url.searchParams;
    if (q.get('sig') !== sign(key, q.get('size'), q.get('expires'))) return send(res, 403, {});
    if (body.length > Number(q.get('size'))) return send(res, 413, {});
    return send(res, 200, {});
  }
  send(res, 404, {});
}).listen(3000);
== tests
test('asking to upload gives a signed address', async () => {
  const r = await api.post('/uploads', { size: 5 });
  expect(r.status).toBe(201);
  expect(r.data.url).toMatch(/^\/files\/[^?]+\?.*sig=[0-9a-f]{64}/);
});
test('the signed address accepts the file', async () => {
  const r = await api.post('/uploads', { size: 5 });
  expect((await api.put(r.data.url, 'hello')).status).toBe(200);
});
test('a size over the limit is not signed', async () => {
  expect((await api.post('/uploads', { size: 5000 })).status).toBe(400);
});
test('an unsigned upload is refused', async () => {
  expect((await api.put('/files/abc', 'hello')).status).toBe(403);
});
test('changing the key, size or time breaks the address', async () => {
  const { url } = (await api.post('/uploads', { size: 5 })).data;
  expect((await api.put(url.replace('/files/', '/files/x'), 'hello')).status).toBe(403);
  expect((await api.put(url.replace('size=5', 'size=500'), 'hello')).status).toBe(403);
  expect((await api.put(url.replace(/expires=\d+/, 'expires=9999999999'), 'hello')).status).toBe(403);
});
test('an expired address is refused', async () => {
  const { sign } = load('sign.js');
  const past = Math.floor(Date.now() / 1000) - 10;
  const r = await api.put(`/files/old?size=5&expires=${past}&sig=${sign('old', 5, past)}`, 'hello');
  expect(r.status).toBe(403);
});
test('more bytes than were signed are refused', async () => {
  const r = await api.post('/uploads', { size: 5 });
  expect((await api.put(r.data.url, 'hello, world')).status).toBe(413);
});
== hint
Compute `expires` and the signature when you issue, and put all three values in the query string.
== hint
On `PUT`, read them back with `url.searchParams.get(...)` and sign the same three things again. Equal signatures mean nothing was changed.
== hint
A correct signature says the values are yours. You still have to compare `expires` with the clock and the body's length with `size`.
== why
The storage side needs no list of permissions and no call to your app: the address carries the permission and the signature proves it. Anyone who has the URL can use it until it expires, which is why the time is short.
@end

## A copy near the reader

### Edges and the origin

A **CDN** (content delivery network) is a fleet of cache servers, called **edges**, in many cities. Your storage is the **origin**.

@pic Readers talk to the edge next door
<svg viewBox="0 0 460 220">
  <rect class="main" x="170" y="10" width="120" height="54" rx="10"/>
  <text x="230" y="43">origin</text>
  <rect class="box" x="40" y="100" width="120" height="44" rx="8"/>
  <text x="100" y="128">edge, Tokyo</text>
  <rect class="box" x="300" y="100" width="120" height="44" rx="8"/>
  <text x="360" y="128">edge, Lima</text>
  <path class="open dash" d="M100 100l100-36M360 100l-100-36"/>
  <path d="M100 176v-30M360 176v-30"/>
  <text x="100" y="202">readers</text>
  <text x="360" y="202">readers</text>
</svg>
== alt
One origin at the top. Two edges in different cities fetch from it. Readers in each city talk to their own edge.
@end

Most CDNs **pull**: an edge fetches a file from the origin the first time someone asks, then keeps it. With **push**, you upload files to the CDN ahead of time, which suits a few large files you know will be wanted.

@word CDN :: A network of servers in many cities that keep copies of files close to the people who want them.
@word ~edge, edges :: One of a CDN's servers near readers.
@word ~origin :: Where the real file lives, which the edges copy from.

@viz The same photo, viewed twice from another continent
The reader is 5 ms from an edge. The edge is 75 ms from your storage, each way.
== draw
first = [(0, 5, "to edge"), (5, 80, "to origin"), (80, 140, "storage read"), (140, 215, "back to edge"), (215, 220, "to reader")]
show(spans(first[:2], name="first view, in ms"), note="The first reader asks the nearby edge. It doesn't have the photo, so it asks the origin, an ocean away.")
show(spans(first, name="first view, in ms"), vars(total_ms=220), note="The origin reads the file, about 60 ms, and it travels back. The edge keeps a copy on the way. **220 ms** before the reader gets the first byte.", ask=("A second reader in the same city asks for the same photo. How long?", ["about 10 ms", "about 110 ms", "220 ms again"]))
show(spans([(0, 5, "to edge"), (5, 10, "to reader")], name="second view, in ms"), vars(total_ms=10), note="The edge has it: **10 ms**, and nothing left your storage, so you pay no egress from the origin. You still pay the CDN for what it sends.")
@end

### What it saves

@code js What will egress cost?
Egress is data sent out, paid by the GB. Given views a day, KB per view, the CDN's hit ratio, and a price per GB for data leaving the CDN and for data leaving your origin, return `[totalGb, originGb, dollars]` for a 30 day month, each rounded. Every view leaves the CDN. Only misses also leave the origin. 1 GB = 1,000,000 KB.
== starter
function monthlyEgress(viewsPerDay, kb, hit, cdnPrice, originPrice) {
  const totalGb = 0;
  const originGb = 0;
  const dollars = 0;
  return [totalGb, originGb, dollars];
}

console.log(monthlyEgress(500_000_000, 200, 0.95, 0.02, 0.1));
== solution
function monthlyEgress(viewsPerDay, kb, hit, cdnPrice, originPrice) {
  const totalGb = (viewsPerDay * kb * 30) / 1_000_000;
  const originGb = totalGb * (1 - hit);
  const dollars = totalGb * cdnPrice + originGb * originPrice;
  return [Math.round(totalGb), Math.round(originGb), Math.round(dollars)];
}

console.log(monthlyEgress(500_000_000, 200, 0.95, 0.02, 0.1));
== tests
check("the photo app", monthlyEgress(500_000_000, 200, 0.95, 0.02, 0.1), [3000000, 150000, 75000]);
check("a worse hit ratio", monthlyEgress(500_000_000, 200, 0.5, 0.02, 0.1), [3000000, 1500000, 210000]);
check("no CDN at all", monthlyEgress(500_000_000, 200, 0, 0, 0.1), [3000000, 3000000, 300000]);
== wrong
function monthlyEgress(viewsPerDay, kb, hit, cdnPrice, originPrice) {
  const total = (viewsPerDay * kb * 30) / 1_000_000;
  const origin = total * (1 - hit);
  return [Math.round(total), Math.round(origin), Math.round((total - origin) * cdnPrice + origin * originPrice)];
}
== hint
Total GB is views × KB × 30, divided by a million.
== hint
The origin sends the share that missed, `1 - hit`. The CDN charges for all of it.
== why
With a CDN price of $0.02 assumed here, the photo app's bill falls from $300,000 to $75,000. Real prices vary a lot, so put your own into the function.
@end

## Telling caches what to keep

### One response header

You tell edges and browsers what they may keep with the `Cache-Control` header on the response.

@rule Cache-Control
| Directive | Meaning |
|---|---|
| `max-age=60` | fresh for 60 seconds |
| `s-maxage=600` | for **shared** caches such as a CDN, use this age instead |
| `public` | any cache may store it |
| `private` | only the user's own browser may store it |
| `no-cache` | may be stored, but must be checked with the origin **before each use** |
| `no-store` | don't store it anywhere |
| `stale-while-revalidate=30` | for 30 seconds after expiry, serve the old copy while fetching a new one |
| `immutable` | it will never change while fresh, so don't even re-check on reload |
@end

The check that `no-cache` asks for is cheap. The browser sends back the version label it has (`ETag`), and if nothing changed, the origin replies `304 Not Modified` with no body.

### A new name for a new file

For files you build, such as scripts and images, put a **hash of the content** (a short code worked out from the bytes) in the name.

@flow A new version, with no old copies to chase
== between Browser | CDN and server
== steps
1 > 2 GET /  (the page is `no-cache`)
2 > 1 the page now names app.9d2e.js
1 > 2 GET /app.9d2e.js
2 > 1 the file, keep it for a year
== note
The old app.3f9a.js is never asked for again.
@end

Send `public, max-age=31536000, immutable`, which is a year. A new version gets a new name, and the page that refers to it is served with `no-cache`, so readers find the new name at once.

@why Why a new name beats clearing the old one
You can ask a CDN to **purge** a file, but the request has to reach every edge, which takes time, and it can't touch copies already in people's browsers. A name that's never reused has no old copies to chase. The cost is a build step that renames files.
@end

@quiz A signed-in user's dashboard page may be kept by their browser, but must never be shown out of date or to anyone else. Which header?
- `public, max-age=60` | A CDN may store one person's dashboard and give it to the next.
- `private, max-age=3600` | Only their browser stores it, but it may show an hour-old page without asking.
+ `private, no-cache` | Right. Only their browser may keep it, and it must check with the server before every use.
- `no-cache` alone | This forces the check but doesn't forbid a shared cache from storing the page. Say `private` as well.

@end

@spot http This is the reply to `GET /account`, which shows the signed-in user's address. Which line can show it to a stranger?
== code
HTTP/1.1 200 OK  ~~ the request worked
Content-Type: text/html; charset=utf-8  ~~ says what the body is
Cache-Control: public, s-maxage=600  #!!
ETag: "a81f"  ~~ a version label, used to ask whether a stored copy is still current
== why
`public, s-maxage=600` tells the CDN to store this page for ten minutes and serve it to whoever asks for `/account`. The address is the same for every user, so the next visitor gets the first one's details. It should be `private, no-cache`, or `no-store` for anything that shouldn't be kept at all.
@end

@ask
? Why not make the storage bucket public and link to it?
Then anyone who learns or guesses an address can read it, forever, and you pay for the traffic. Keep it private and hand out signed URLs, or let only your CDN read it.
? How do I serve a private file through a CDN?
CDNs can check a signed URL or signed cookie at the edge. The file is cached once, and each request still has to prove it may have it.
? Should I resize images when they're requested or when they're uploaded?
At upload, if you know the few sizes you need. On first request, cached at the edge, if there are many sizes and most are never used.
@end

@card Where do the bytes and the facts about an upload go? :: Bytes in object storage, facts and the file's key in the database.
@card What does <code>no-cache</code> mean? :: The copy may be stored, but must be checked with the server before each use. <code>no-store</code> means don't keep it.
@card Why put a content hash in an asset's name? :: It can be cached for a year, because a change gets a new name and nothing needs purging.
@card What does a signed URL let you do? :: Allow one upload or download, for a short time, without the bytes passing through your app.
