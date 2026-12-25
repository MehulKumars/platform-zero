---
title: Passwords and tokens
goal: Store passwords so a stolen table doesn't give them away, and check signed tokens properly.
min: 30
needs: api/sessions
---
Assume that one day someone gets a copy of your `users` table: a lost backup, or a hole in one query. What they learn from it depends on how you wrote the passwords down.

Three things can be done to a piece of text, and they're often confused.

@rule Encode, encrypt, hash
| Operation | Can it be undone? | By whom | Used for |
|---|---|---|---|
| Encode (base64, hex) | yes | anybody | carrying bytes as text. It hides nothing |
| Encrypt | yes | whoever has the key | data you need to read again |
| Hash | no | nobody | checking that something matches |
@end

`sunshine` in base64 is `c3Vuc2hpbmU=`, and anyone can turn it back. You never need to read a password again, only to check an attempt, so you hash it: hash the attempt the same way and compare. But which hash, and how?

@demo api Two people, one password
Ada and Grace both chose `sunshine`. Send `GET /compare` and compare the two columns.
== file server.js
import express from 'express';
import { createHash, randomBytes, scryptSync } from 'node:crypto';

const app = express();

app.get('/compare', (req, res) => {
  const rows = ['ada', 'grace'].map((name) => {
    const salt = randomBytes(16).toString('hex');
    return {
      name,
      sha256: createHash('sha256').update('sunshine').digest('hex'),
      scrypt: salt + ':' + scryptSync('sunshine', salt, 64, { N: 1024 }).toString('hex'),
    };
  });
  res.json(rows);
});

app.listen(3000);
== tests
test('sha256 repeats and salted scrypt does not', async () => {
  const [ada, grace] = (await api.get('/compare')).data;
  expect(ada.sha256).toBe(grace.sha256);
  expect(ada.scrypt).not.toBe(grace.scrypt);
});
== why
Equal hashes say "these two have the same password", and one correct guess opens both. A **salt**, random text stored next to each hash, makes every row a separate puzzle.
@end

## Salt, then make guessing slow

A hash can't be run backwards, so an attacker guesses: hash a likely password, look for it in the table, repeat. A salt forces them to redo that work for every row. It's stored in the clear beside the hash, and it doesn't need to be secret.

A salt isn't enough alone. SHA-256 is built to be fast, so graphics hardware tries billions of guesses a second. A **password hash** is built to be slow and to use a lot of memory, which makes each guess expensive.

@rule The least OWASP accepts for stored passwords
| Choose | Settings | What they control |
|---|---|---|
| 1. Argon2id | `m=19456` KiB, `t=2`, `p=1` | memory, passes over it, parallel lanes |
| 2. scrypt, if there's no Argon2id | `N=2^17`, `r=8`, `p=1` | cost, block size, parallel runs |
| 3. bcrypt, for old systems | cost 10 or more | each step up doubles the work |

bcrypt only reads the first **72 bytes** of a password, so refuse longer ones if you use it.
@end

scrypt's memory is 128 × N × r bytes, which for those settings is 128 MiB per guess. A login can afford that once. An attacker pays it billions of times.

@why Why slow, when we want everything else to be fast?
Your server hashes one password per login. A guesser hashes as many as they can afford. A delay of a fraction of a second is hardly felt by the first and multiplies the second's bill enormously. The cost to you is real memory and processor time on every login, which is also why login needs a limit on attempts. Store the settings beside each hash, so you can raise them later and re-hash each password at its owner's next login.
@end

@web api Store and check passwords
In `auth.js`, `hashPassword` returns `salt:hash`, both in hex, with a fresh 16 byte salt and a 64 byte scrypt hash. `verifyPassword` hashes the attempt with the stored salt and compares with `timingSafeEqual`. A stored value that isn't in that form gives `false`, not a crash. Then make `/login` give one answer, `401`, for an unknown name and for a wrong password. Keep `N` at 1024 so the preview stays quick.
== file auth.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  return password;
}

export function verifyPassword(password, stored) {
  return password === stored;
}
== file server.js
import express from 'express';
import { db } from './db.js';
import { hashPassword, verifyPassword } from './auth.js';

const app = express();
app.use(express.json());

app.post('/register', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!name || typeof password !== 'string' || password.length < 15) {
    return res.status(400).json({ error: 'A name, and a password of 15 characters or more' });
  }
  db.prepare('insert into users (name, password_hash) values (?, ?)').run(name, hashPassword(password));
  res.status(201).json({ name });
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const user = db.prepare('select * from users where name = ?').get(name ?? null);
  if (!user) return res.status(404).json({ error: 'No such user' });
  if (!verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Wrong password' });
  }
  res.json({ name: user.name });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table users (id integer primary key, name text unique not null, password_hash text not null)');
== solve auth.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const COST = { N: 1024, r: 8, p: 1 };

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64, COST).toString('hex')}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash ?? '', 'hex');
  if (expected.length !== 64) return false;
  return timingSafeEqual(scryptSync(password, salt, 64, COST), expected);
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { hashPassword, verifyPassword } from './auth.js';

const app = express();
app.use(express.json());

app.post('/register', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!name || typeof password !== 'string' || password.length < 15) {
    return res.status(400).json({ error: 'A name, and a password of 15 characters or more' });
  }
  db.prepare('insert into users (name, password_hash) values (?, ?)').run(name, hashPassword(password));
  res.status(201).json({ name });
});

const dummy = hashPassword('no user has this password');

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const user = db.prepare('select * from users where name = ?').get(name ?? null);
  const ok = verifyPassword(String(password), user?.password_hash ?? dummy);
  if (!user || !ok) return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ name: user.name });
});

app.listen(3000);
== wrong auth.js | a fast, unsalted hash
import { createHash, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  return createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password, stored) {
  const a = Buffer.from(hashPassword(password));
  const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}
== wrong auth.js | the same salt for everyone
import { scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  return 'pepper:' + scryptSync(password, 'pepper', 64, { N: 1024 }).toString('hex');
}

export function verifyPassword(password, stored) {
  const expected = Buffer.from(stored.split(':')[1] ?? '', 'hex');
  if (expected.length !== 64) return false;
  return timingSafeEqual(scryptSync(password, 'pepper', 64, { N: 1024 }), expected);
}
== tests
const password = 'violet-tractor-moon-42';
const register = (name) => api.post('/register', { name, password });
const stored = () => db('select password_hash from users order by id').map((row) => row.password_hash);

test('the table never holds the password', async () => {
  expect((await register('ada')).status).toBe(201);
  expect(stored()[0]).not.toContain(password);
  expect(stored()[0]).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/);
});
test('the same password is stored differently for two people', async () => {
  await register('ada');
  await register('grace');
  const [ada, grace] = stored();
  expect(ada.split(':')[0]).not.toBe(grace.split(':')[0]);
  expect(ada.split(':')[1]).not.toBe(grace.split(':')[1]);
});
test('the right password logs in and a wrong one does not', async () => {
  await register('ada');
  expect((await api.post('/login', { name: 'ada', password })).status).toBe(200);
  expect((await api.post('/login', { name: 'ada', password: password + '!' })).status).toBe(401);
});
test('an unknown name and a wrong password get the same reply', async () => {
  await register('ada');
  const wrong = await api.post('/login', { name: 'ada', password: 'nope' });
  const unknown = await api.post('/login', { name: 'nobody', password: 'nope' });
  expect(unknown.status).toBe(wrong.status);
  expect(unknown.data).toEqual(wrong.data);
});
test('a damaged stored value is refused without crashing', () => {
  const { verifyPassword } = load('auth.js');
  expect(verifyPassword(password, 'garbage')).toBe(false);
  expect(verifyPassword(password, 'abcd:12')).toBe(false);
});
test('hashes are compared with timingSafeEqual', () => {
  expect(source('auth.js')).toMatch(/timingSafeEqual\(\s*[^)\s]/);
});
== hint
`scryptSync(password, salt, 64, { N: 1024 })` returns a Buffer. `.toString('hex')` makes it storable.
== hint
To verify, split at `:`, hash the attempt with that salt, and turn the stored hex back into bytes with `Buffer.from(hex, 'hex')`.
== hint
`timingSafeEqual` throws if the lengths differ, so check the stored one is 64 bytes first.
== why
`===` stops at the first difference, so its speed can hint at how much matched. `timingSafeEqual` takes the same time either way. The dummy hash does a similar job for names: without it, an unknown name answers noticeably faster.
@end

In the exercise, `N: 1024` keeps the preview quick and is far too weak for real use. Real scrypt settings need more memory than Node allows by default, so you also pass `maxmem`, for example `256 * 1024 * 1024`. On a server use the async `scrypt`, because `scryptSync` stops every other request while it works.

A **pepper** is one more secret, the same for every user, mixed into each hash and kept outside the database, in a secrets store. A stolen table alone then can't be guessed against. It's an extra layer: it doesn't replace the salt or the slow hash.

## Tokens that carry their own proof

A session id means nothing until the server looks it up. A **signed token** carries the facts themselves, plus a signature that shows who wrote them. The common format is the **JWT** (JSON Web Token): three pieces joined by dots, `header.payload.signature`.

@walk text Building and checking a token by hand
The signing key is `kitchen-door`. HMAC-SHA256 is a hash that takes a secret key as well as the text.
== step
| header = {"alg":"HS256"}
| payload = {"sub":"7","exp":1800000000}
The header names the method, `HS256`, which is short for HMAC-SHA256. The payload holds **claims**: `sub` (subject) says who it's about, and `exp` when it stops being valid, in seconds since 1970.
== step
| part1 = eyJhbGciOiJIUzI1NiJ9
| part2 = eyJzdWIiOiI3IiwiZXhwIjoxODAwMDAwMDAwfQ
Each piece is written as **base64url**, a form of base64 that's safe in an address. It's encoding, so anyone can read it back.
== step
| signature = jMQuV-pKAad5KK-cWc1JWt1s7tPvzEDTsZ78xEkeTWQ
HMAC of the text `part1.part2` with the key. The token is `part1.part2.signature`.
== step
| part2 = eyJzdWIiOiIxIiwiZXhwIjoxODAwMDAwMDAwfQ
Someone changes `sub` from `"7"` to `"1"` and sends the token back with the old signature.
== step
| ask: What does the server find? :: the signature it computes differs from the one sent | the signature still matches, since the key is unchanged | the payload can't be decoded
| computed = sTWfTxBYg_Tfba1qeuyTCvQR0XSsRPI8JAl7DD1exHE
| sent = jMQuV-pKAad5KK-cWc1JWt1s7tPvzEDTsZ78xEkeTWQ
The server signs what arrived and gets a different result, so it refuses. Making a matching signature needs the key.
@end

@predict js Someone pastes a JWT into the console. What prints?
const token = 'eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYWRhIiwicm9sZSI6InN0YWZmIn0.c2ln';
const [, payload] = token.split('.');
console.log(JSON.parse(atob(payload)).role);
== options
staff
An error, because the secret is missing
Unreadable encrypted bytes
== output
staff
== why
The payload is encoded, not encrypted. The signature stops people changing it. It doesn't stop them reading it, so keep secrets out. A server must verify the signature, with an algorithm it chose itself, and check the expiry and who the token was made for before it believes anything inside.
@end

A matching signature is only the first check. A token your own server signed can still be old, or meant for something else.

@rule Checking a JWT, in order
1. Decide **in your own code** which algorithm you accept, and refuse a header that names anything else.
2. Verify the signature with that algorithm and the key that belongs to it.
3. Only then believe the payload. Refuse it if `exp` has passed.
4. Refuse it if `iss` (issuer, who signed it) isn't who you expect.
5. Refuse it if `aud` (audience, who it's for) doesn't include you. It may be one string or a list.
@end

The first rule exists because the header arrives from the caller. The format even defines `"alg": "none"`, meaning no signature at all.

@spot js This accepts a token anyone can write. Which line is to blame?
== code
function read(token) {
  const [head, body, sig] = token.split('.');
  const header = JSON.parse(atob(head));  ~~ Reading the header is fine. Obeying it is the risk.
  if (header.alg === 'none') return JSON.parse(atob(body)); //!!
  const expected = hmac(head + '.' + body, SECRET);  ~~ The signature covers both the header and the body.
  if (!sameText(sig, expected)) return null;  ~~ Comparing signatures is the right check.
  return JSON.parse(atob(body));
}
== why
The caller writes `{"alg":"none"}`, any payload they like, and no signature. The server then skips the only check that matters. A sister mistake is letting the header pick between algorithms: some libraries could be tricked into using a public key as an HMAC secret. Name the algorithm yourself.
@end

@web api Verify a token properly
Write `verify(token, expected)` in `verify.js`, where `expected` is `{ secret, issuer, audience, now }` and `now` is in seconds. Return the claims only if all five rules above hold, with `HS256` as the one accepted algorithm. A token is dead from the second named by `exp`, and one without `exp` is refused. Anything else returns `null`, and nothing may throw.
== file verify.js
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verify(token, { secret, issuer, audience, now }) {
  const [head, body, signature] = token.split('.');
  return JSON.parse(Buffer.from(body, 'base64url').toString());
}
== lock sign.js
import { createHmac } from 'node:crypto';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

export function sign(claims, secret, header = { alg: 'HS256' }) {
  const text = `${encode(header)}.${encode(claims)}`;
  return `${text}.${createHmac('sha256', secret).update(text).digest('base64url')}`;
}
== lock server.js
import express from 'express';
import { sign } from './sign.js';
import { verify } from './verify.js';

const app = express();
const expected = () => ({ secret: 'dev-secret', issuer: 'https://id.example.com', audience: 'photos', now: Math.floor(Date.now() / 1000) });

app.get('/token', (req, res) => {
  const claims = { sub: '7', iss: 'https://id.example.com', aud: 'photos', exp: expected().now + 300 };
  res.json({ token: sign(claims, 'dev-secret') });
});
app.get('/check', (req, res) => res.json({ claims: verify(String(req.query.token ?? ''), expected()) }));
app.listen(3000);
== solve verify.js
import { createHmac, timingSafeEqual } from 'node:crypto';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, { secret, issuer, audience, now }) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [head, body, signature] = parts;
  try {
    if (decode(head).alg !== 'HS256') return null;
    const good = Buffer.from(createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url'));
    const sent = Buffer.from(signature);
    if (sent.length !== good.length || !timingSafeEqual(sent, good)) return null;
    const claims = decode(body);
    if (typeof claims.exp !== 'number' || now >= claims.exp) return null;
    if (claims.iss !== issuer) return null;
    if (![claims.aud].flat().includes(audience)) return null;
    return claims;
  } catch {
    return null;
  }
}
== wrong verify.js | checking the signature and believing everything it covers, however old or whoever it was for
import { createHmac } from 'node:crypto';

export function verify(token, { secret }) {
  const [head, body, signature] = String(token).split('.');
  const good = createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url');
  if (signature !== good) return null;
  return JSON.parse(Buffer.from(body, 'base64url').toString());
}
== wrong verify.js | only refusing exp when it is there, so a token without one lasts for ever
import { createHmac, timingSafeEqual } from 'node:crypto';

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

export function verify(token, { secret, issuer, audience, now }) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [head, body, signature] = parts;
  try {
    if (decode(head).alg !== 'HS256') return null;
    const good = Buffer.from(createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url'));
    const sent = Buffer.from(signature);
    if (sent.length !== good.length || !timingSafeEqual(sent, good)) return null;
    const claims = decode(body);
    if (claims.exp && now > claims.exp) return null;
    if (claims.iss !== issuer) return null;
    if (![claims.aud].flat().includes(audience)) return null;
    return claims;
  } catch {
    return null;
  }
}
== tests
const good = { sub: '7', iss: 'https://id.example.com', aud: 'photos', exp: 2000 };
const want = { secret: 'k', issuer: 'https://id.example.com', audience: 'photos', now: 1000 };
const make = (claims, secret = 'k', header) => load('sign.js').sign(claims, secret, header);
const check = (token) => load('verify.js').verify(token, want);
const enc = (v) => btoa(JSON.stringify(v)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

test('a good token gives its claims', () => {
  expect(check(make(good))).toEqual(good);
  expect(check(make({ ...good, aud: ['billing', 'photos'] }))).toMatchObject({ sub: '7' });
});
test('a changed payload or another key is refused', () => {
  const [h, , s] = make(good).split('.');
  expect(check(`${h}.${enc({ ...good, sub: '1' })}.${s}`)).toBeNull();
  expect(check(make(good, 'other-key'))).toBeNull();
});
test('the header cannot choose the algorithm', () => {
  expect(check(`${enc({ alg: 'none' })}.${enc(good)}.`)).toBeNull();
  expect(check(make(good, 'k', { alg: 'none' }))).toBeNull();
});
test('expired tokens and tokens without exp are refused', () => {
  expect(check(make({ ...good, exp: 1000 }))).toBeNull();
  expect(check(make({ sub: '7', iss: good.iss, aud: 'photos' }))).toBeNull();
});
test('another issuer or another audience is refused', () => {
  expect(check(make({ ...good, iss: 'https://evil.test' }))).toBeNull();
  expect(check(make({ ...good, aud: 'billing' }))).toBeNull();
  expect(check(make({ ...good, aud: ['billing'] }))).toBeNull();
});
test('rubbish gives null and no crash', () => {
  for (const text of ['', 'abc', 'a.b.c', 'a.b.c.d']) expect(check(text)).toBeNull();
});
== hint
Split into three parts first. Sign `head.body` yourself and compare with the third part before you read any claim.
== hint
`timingSafeEqual` wants two buffers of equal length, so compare the lengths first. `[claims.aud].flat()` handles a string and a list alike.
== hint
Decoding and `JSON.parse` can throw on rubbish. One `try` around them that returns `null` covers it.
== why
Every `return null` is a rule from the list, and leaving one out gives a token that works somewhere it shouldn't. Real projects use a maintained library such as `jose`, where you still have to say which algorithm, issuer and audience you expect.
@end

@why A signature proves origin and hides nothing
The point of a signed token is that a server holding the key, or the public half of a key pair, can check it alone. The price is that nobody can take it back: it's believed until `exp`. So access tokens are kept short, often minutes, and a longer-lived **refresh token**, stored on the server where it can be deleted, is traded for new ones. To cancel an access token at once, you have to keep a list and look it up on each request, and that's the cost you were trying to avoid.
@end

@sort A session in your database, or a short-lived signed token?
== buckets
Session row
Signed token
== items
1 A stolen account must be locked out this second | Delete the row. A signed token stays valid until it expires.
2 A separate photo service must check who's calling, and can't reach your database | It can verify the signature by itself.
1 An ordinary web app with one server and one database | Sessions are simpler, and you're already talking to the database.
2 A download link that should work for five minutes | A signature over the file name and expiry time is enough, with nothing to store.
== why
A token you can't withdraw is the price of not looking anything up. Don't reach for JWTs as your login system unless you have the problem they solve.
@end

## Reset links

A password reset link is a token too, and whoever holds it can take the account.

@web api Reset links that work once
`POST /forgot` with `{ email }` always gives the same reply. For a real user, make a random token, store its SHA-256 hash in `resets` for 15 minutes, and email `https://app.example.com/reset?token=...`. `POST /reset` with `{ token, password }` changes the password once. A bad, old or used token gets `400`.
== file server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { hashPassword } from './auth.js';
import { sendEmail } from './mail.js';

const app = express();
app.use(express.json());

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

app.post('/forgot', (req, res) => {
});

app.post('/reset', (req, res) => {
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, email text unique not null, password_hash text not null);
  create table resets (token_hash text primary key, user_id integer not null, expires_at integer not null);
  insert into users (email, password_hash) values ('ada@example.com', 'old');
`);
== lock auth.js
import { randomBytes, scryptSync } from 'node:crypto';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64, { N: 1024 }).toString('hex')}`;
}
== lock mail.js
// A fake mailbox, so you can see what would be sent.
export const outbox = [];

export function sendEmail(to, text) {
  outbox.push({ to, text });
  console.log('email to', to, text);
}
== solve server.js
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { hashPassword } from './auth.js';
import { sendEmail } from './mail.js';

const app = express();
app.use(express.json());

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

app.post('/forgot', (req, res) => {
  const user = db.prepare('select id, email from users where email = ?').get(req.body?.email ?? null);
  if (user) {
    const token = randomBytes(32).toString('hex');
    db.prepare('insert into resets (token_hash, user_id, expires_at) values (?, ?, ?)')
      .run(sha256(token), user.id, Date.now() + 15 * 60 * 1000);
    sendEmail(user.email, `https://app.example.com/reset?token=${token}`);
  }
  res.json({ message: 'If that address has an account, a link is on its way.' });
});

app.post('/reset', (req, res) => {
  const { token, password } = req.body ?? {};
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 15) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const row = db.prepare('select user_id from resets where token_hash = ? and expires_at > ?')
    .get(sha256(token), Date.now());
  if (!row) return res.status(400).json({ error: 'This link is no longer valid' });
  db.prepare('update users set password_hash = ? where id = ?').run(hashPassword(password), row.user_id);
  db.prepare('delete from resets where user_id = ?').run(row.user_id);
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | leaving the token usable after it has been used
import express from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db.js';
import { hashPassword } from './auth.js';
import { sendEmail } from './mail.js';

const app = express();
app.use(express.json());

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

app.post('/forgot', (req, res) => {
  const user = db.prepare('select id, email from users where email = ?').get(req.body?.email ?? null);
  if (user) {
    const token = randomBytes(32).toString('hex');
    db.prepare('insert into resets (token_hash, user_id, expires_at) values (?, ?, ?)')
      .run(sha256(token), user.id, Date.now() + 15 * 60 * 1000);
    sendEmail(user.email, `https://app.example.com/reset?token=${token}`);
  }
  res.json({ message: 'If that address has an account, a link is on its way.' });
});

app.post('/reset', (req, res) => {
  const { token, password } = req.body ?? {};
  const row = db.prepare('select user_id from resets where token_hash = ? and expires_at > ?')
    .get(sha256(String(token)), Date.now());
  if (!row) return res.status(400).json({ error: 'This link is no longer valid' });
  db.prepare('update users set password_hash = ? where id = ?').run(hashPassword(password), row.user_id);
  res.status(204).end();
});

app.listen(3000);
== wrong server.js | storing the token itself, so a leaked table holds working links
import express from 'express';
import { randomBytes } from 'node:crypto';
import { db } from './db.js';
import { hashPassword } from './auth.js';
import { sendEmail } from './mail.js';

const app = express();
app.use(express.json());

app.post('/forgot', (req, res) => {
  const user = db.prepare('select id, email from users where email = ?').get(req.body?.email ?? null);
  if (user) {
    const token = randomBytes(32).toString('hex');
    db.prepare('insert into resets (token_hash, user_id, expires_at) values (?, ?, ?)')
      .run(token, user.id, Date.now() + 15 * 60 * 1000);
    sendEmail(user.email, `https://app.example.com/reset?token=${token}`);
  }
  res.json({ message: 'If that address has an account, a link is on its way.' });
});

app.post('/reset', (req, res) => {
  const { token, password } = req.body ?? {};
  const row = db.prepare('select user_id from resets where token_hash = ? and expires_at > ?')
    .get(String(token), Date.now());
  if (!row) return res.status(400).json({ error: 'This link is no longer valid' });
  db.prepare('update users set password_hash = ? where id = ?').run(hashPassword(password), row.user_id);
  db.prepare('delete from resets where user_id = ?').run(row.user_id);
  res.status(204).end();
});

app.listen(3000);
== tests
const ask = (email = 'ada@example.com') => api.post('/forgot', { email });
const token = () => /token=([\w-]+)/.exec(load('mail.js').outbox.at(-1).text)[1];
const reset = (t) => api.post('/reset', { token: t, password: 'copper-window-giraffe' });
const hash = () => db('select password_hash from users')[0].password_hash;

test('a known and an unknown address get the same reply', async () => {
  const known = await ask();
  const unknown = await ask('nobody@example.com');
  expect(known.status).toBeLessThan(300);
  expect(unknown.status).toBe(known.status);
  expect(unknown.data).toEqual(known.data);
  expect(load('mail.js').outbox).toHaveLength(1);
});
test('each link holds a new long random token', async () => {
  await ask();
  const first = token();
  await ask();
  expect(first.length).toBeGreaterThanOrEqual(32);
  expect(token()).not.toBe(first);
});
test('the table does not hold the token itself', async () => {
  await ask();
  const rows = db('select token_hash from resets');
  expect(rows).toHaveLength(1);
  expect(rows[0].token_hash).not.toBe(token());
});
test('the link changes the password', async () => {
  await ask();
  expect((await reset(token())).status).toBeLessThan(300);
  expect(hash()).not.toBe('old');
  expect(hash()).not.toContain('copper');
});
test('a link works only once', async () => {
  await ask();
  const t = token();
  await reset(t);
  expect((await reset(t)).status).toBe(400);
});
test('an expired or made-up token is refused', async () => {
  await ask();
  db('update resets set expires_at = 0');
  expect((await reset(token())).status).toBe(400);
  expect((await reset('abc')).status).toBe(400);
  expect(hash()).toBe('old');
});
== hint
`/forgot`: look the user up, and only inside `if (user)` make the token and send the mail. Reply after the `if`.
== hint
`/reset`: hash the token you were given and look for that hash with `expires_at > Date.now()`.
== hint
After a successful reset, delete that user's rows from `resets`.
== why
A real app would also delete the user's sessions here. And notice that the link's address is written in your code. Building it from the request's `Host` header would let a caller choose where your users' tokens go.
@end

@quiz The reset exercise hashed its token with plain SHA-256. Why is that fine there, and wrong for passwords?
+ The token is 32 random bytes, so there's nothing anyone could guess | Right. Slow hashing protects secrets that can be guessed. People's passwords can be, random tokens can't.
- Reset tokens expire, so their hashes don't matter | Expiry helps, but a readable or guessable token is a way in during those 15 minutes.
- SHA-256 is slower for long input | Its speed is the same kind of fast for any input this size.
- It isn't fine: tokens need scrypt too | It would cost server time on every reset and protect against a guess nobody can make.

@end

## Passkeys

A **passkey** replaces the password with a key pair made for your site. The private half stays with the user, on a device or in a password manager that syncs it. Both steps are a **challenge**: your server sends fresh random bytes and checks what comes back.

@walk text Registering, then logging in
== step
| row Server: challenge A, "register for shop.com"
The user is signed in some other way and asks to add a passkey. The server makes challenge A and remembers it.
== step
| row Device: new key pair for shop.com | private key stays
| row Server: stores public key
The device checks the person with a fingerprint or PIN, makes the pair, and returns the public key.
== step
| row Server: challenge B
| row Device: signs B and the site it saw
Later, at login, the server sends a new challenge. The browser includes the site's address in what gets signed.
== step
| ask: A look-alike site passes challenge B on to the user. Does it get a usable signature? :: No, the passkey belongs to shop.com | Yes, any signature over B will do | Yes, if the user approves
| row Server: verify with public key | challenge is B | site is shop.com
The browser only offers a passkey to the site it was made for, and the server checks the challenge, the site and the signature.
@end

@quiz For a passkey, what does your server keep?
- The user's fingerprint or face data | That stays on the device. It only unlocks the key there.
- The private key, encrypted | The private key never reaches you.
+ The public key | Right. A leaked public key can't sign anything. A passkey is also tied to your domain, so a look-alike site gets nothing useful.

@end

@ask
? Should I build login myself?
Know how it works, then use a maintained library such as Better Auth or your framework's recommended one, or an identity provider. The risk is in the details you didn't think of.
? What rules should passwords follow?
NIST, the US standards body, says in its 2025 guidance: at least 15 characters when the password is the only factor, allow at least 64, refuse ones that are common or known from leaks, no "one capital and one symbol" rules, and no forced changes unless there's evidence of a break-in.
? Can't I put the user's role in the JWT and skip the database?
You can, and the role stays as it was until the token expires. Someone you demote keeps their old powers for that long.
@end

@card How should a password be stored? :: With a slow, salted password hash such as Argon2id or scrypt, never plain or with a fast hash.
@card What does a JWT's signature do, and not do? :: It shows who wrote it and that nothing changed. It doesn't hide the contents.
@card What must you check before believing a JWT? :: Your own choice of algorithm, the signature, then expiry, issuer and audience.
@card What makes a reset link safe? :: A long random token, stored hashed, short-lived and usable once.
