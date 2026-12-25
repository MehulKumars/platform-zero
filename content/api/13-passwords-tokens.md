---
title: Passwords and tokens
goal: Store passwords so that a stolen table doesn't give them away, and choose tokens for the right jobs.
min: 16
needs: api/sessions
---
Assume that one day someone gets a copy of your `users` table: a lost backup, or a hole in one query. What do they learn? A **hash** is a one-way scramble of some text. It helps, but which hash matters a great deal.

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

A salt isn't enough alone. SHA-256 is built to be fast, so an attacker can try billions of guesses. A password hash such as **scrypt** is built to be slow and to need a lot of memory.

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

`N: 1024` is far too weak for real use. OWASP's scrypt minimum is `N: 2 ** 17, r: 8, p: 1`, which takes 128 MiB per hash. Node refuses that unless you raise `maxmem`, for example to `256 * 1024 * 1024`. On a server, use the async `scrypt`, because `scryptSync` stops every other request while it works. OWASP's first choice is Argon2id, which Node 24.7 and later include.

## Signed tokens

A **JWT** is a small piece of JSON with a signature. The server can check it without looking anything up.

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

## Signing in without a password of yours

**OAuth** lets a user allow your app to use something at another service. **OpenID Connect** builds sign-in on top of it: "Sign in with Google" gives you a signed statement of who the person is. A **passkey** is a key pair made for your site on the user's side. The private half stays there, on the device or in a password manager that syncs it, and signs a fresh challenge at each login.

@quiz For a passkey, what does your server keep?
- The user's fingerprint or face data | That stays on the device. It only unlocks the key there.
- The private key, encrypted | The private key never reaches you.
+ The public key | Right. A leaked public key can't sign anything. A passkey is also tied to your domain, so a look-alike site gets nothing useful.

@end

@ask
? Should I build login myself?
Know how it works, then use a maintained library such as Better Auth or your framework's recommended one, or an identity provider. The risk is in the details you didn't think of.
? What rules should passwords follow?
NIST's 2025 guidance: at least 15 characters when the password is the only factor, allow at least 64, refuse ones that are common or known from leaks, no "one capital and one symbol" rules, and no forced changes unless there's evidence of a break-in. Also limit how many guesses anyone gets.
? Why is plain SHA-256 fine for reset tokens?
The token is 32 random bytes. Nobody can guess it, so there's nothing for a slow hash to protect. People's passwords can be guessed.
@end

@card How should a password be stored? :: With a slow, salted password hash such as Argon2id or scrypt, never plain or with a fast hash.
@card What does a JWT's signature protect? :: It stops changes. It doesn't hide the contents.
@card What makes a reset link safe? :: A long random token, stored hashed, short-lived and usable once.
