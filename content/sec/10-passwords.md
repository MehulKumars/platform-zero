---
title: Passwords people can live with
goal: Set password rules and storage that still protect people after a table is stolen.
min: 30
needs: sec/risk, api/passwords-tokens
---
Toolshed's sign-up form demands eight characters with a capital, a digit and a symbol, and makes members change the password every 90 days.

@quiz Which password gets through that form and is also a likely early guess?
+ `Toolshed1!` | It has all four ingredients, and it's the site's name with the usual additions.
- `copper kettle under the stairs` | The form refuses it, for lack of a capital and a digit, although it's long and hard to guess.
- `vmqzhtrwkpld` | The form refuses this one too. Twelve random letters are a strong password.
@end

People meet rules like these in predictable ways: a capital at the front, `1!` at the end, and `2` in place of `1` when the 90 days are up. Attackers try those patterns first.

The United States standards body NIST publishes widely followed guidance on sign-in, SP 800-63B-4. It drops the old rules.

@rule Password rules, from NIST SP 800-63B-4
1. At least **15** characters if the password is the only way you check who someone is. At least **8** if a second factor is also required.
2. Allow at least **64** characters. Accept spaces and any Unicode, the standard that covers nearly all writing systems and emoji.
3. Check the whole password. Never cut it off.
4. No composition rules, such as "one symbol".
5. No scheduled changes. Require a new one only when there's evidence it has leaked.
6. Refuse new passwords found on a **blocklist** of common, expected and leaked ones. Compare the whole password, not pieces of it, and say why it was refused.
7. Allow password managers, autofill and paste.
8. No hints and no security questions.
9. Limit failed attempts.
@end

One technical detail sits behind rule 2. The same visible letter, such as é, can be stored as one code or as two that combine. **Normalising** rewrites text into one standard form, so the password matches on every device. In JavaScript that's `password.normalize('NFC')`. Count length in **code points**, the numbers Unicode gives to characters: `[...text].length` counts them, while `text.length` counts some emoji twice.

@why Why length and a blocklist
A rule about symbols shrinks nothing an attacker does: they add the symbol where people add it. What makes a password hard to guess is that nobody else chose it and no program can predict it.

Length helps with that, and a blocklist removes the choices thousands of people share. Forced changes push people towards small edits of the old password, which whoever knows the old one can follow. Security questions have answers that friends or a search can find.
@end

@code js Check a new password
Toolshed uses passwords as the only factor. Write `checkPassword(password, blocklist)`. Return `'too short'`, `'too long'`, `'too common'` or `null` when it's fine.

Normalise to NFC, count code points, require 15 and allow up to 200. The blocklist holds lower case entries, so compare the whole password in lower case. Apply no other rule, and don't trim or change anything else.
== starter
function checkPassword(password, blocklist) {
  if (password.length < 8) return 'too short';
  if (!/[A-Z]/.test(password) || !/\d/.test(password)) return 'too common';
  return null;
}
== solution
function checkPassword(password, blocklist) {
  const normal = password.normalize('NFC');
  const length = [...normal].length;
  if (length < 15) return 'too short';
  if (length > 200) return 'too long';
  if (blocklist.has(normal.toLowerCase())) return 'too common';
  return null;
}
== tests
const list = new Set(["passwordpassword", "toolshedtoolshed", "correct horse battery staple"]);
check("14 characters", checkPassword("a".repeat(14), list), "too short");
check("a long phrase with spaces", checkPassword("copper kettle under the stairs", list), null);
check("no capitals or digits needed", checkPassword("vmqzhtrwkpldbns", list), null);
check("on the blocklist, whatever the capitals", checkPassword("PasswordPassword", list), "too common");
check("containing a listed word is fine", checkPassword("my passwordpassword is blue", list), null);
check("201 characters", checkPassword("x".repeat(201), list), "too long");
check("64 characters are fine", checkPassword("y".repeat(64), list), null);
check("8 emoji are 8 characters", checkPassword("🔧".repeat(8), list), "too short");
check("combining accents are normalised first", checkPassword("e\u0301".repeat(8), list), "too short");
== wrong
function checkPassword(password, blocklist) {
  if (password.length < 15) return 'too short';
  if (password.length > 200) return 'too long';
  if (blocklist.has(password.toLowerCase())) return 'too common';
  return null;
}
== wrong
function checkPassword(password, blocklist) {
  const normal = password.normalize('NFC');
  const length = [...normal].length;
  if (length < 15) return 'too short';
  if (length > 200) return 'too long';
  if ([...blocklist].some((w) => normal.toLowerCase().includes(w))) return 'too common';
  return null;
}
== hint
Normalise once, at the top, and use that value for every check.
== hint
`[...normal].length` counts code points.
== why
The function is short because the guidance is short. A real blocklist has a very large number of entries, from breach collections, and adds words people would expect on your site, such as its name.
@end

## Two different guessing games

**Online guessing** means trying passwords at your sign-in form. Your server sees every try, so you can slow and limit them. A common form is **credential stuffing**: trying email and password pairs that leaked from another site, which works because people reuse them.

**Offline guessing** happens after someone has copied your table of stored passwords. They try guesses on their own machines, and your limits don't exist there. The only thing you still control is how much work each guess costs.

A **hash** is a one-way scramble of text: easy to compute, with no way back. You store the hash, and at sign-in you hash the attempt and compare. An attacker must guess, hash and compare too.

@walk text What the hash's speed changes
Take every password of 8 lower case letters. The two rates are round numbers chosen for the sum, not measurements.
== step
| expr~: 26 × 26 × 26 × 26 × 26 × 26 × 26 × 26
There are about 209 billion such passwords.
== step
| rate = 10,000,000,000 guesses a second (a fast hash)
| time = about 21 seconds
A fast hash such as SHA-256 is designed to process lots of data quickly, which helps the guesser as much as you.
== step
| ask: The hash is made a million times slower. How long now? :: about 242 days | about 21 minutes | about 3 days
| rate = 10,000 guesses a second (a slow hash)
| time = about 242 days
One sign-in costs you a fraction of a second more. The guesser pays that cost on every one of billions of tries.
== step
| note = a common password still falls
If the password is in the first thousand guesses, a slow hash saves it for a moment at most. That's why the blocklist is there as well.
@end

@predict js Fifteen lower case letters instead of 8, against the slow hash. Roughly how many years to try them all?
const combinations = 26 ** 15;
const perYear = 10_000 * 60 * 60 * 24 * 365;
const years = combinations / perYear;
console.log(years > 1_000_000 ? 'millions of years or more' : 'under a million years');
== options
millions of years or more
under a million years
== output
millions of years or more
== why
Each extra letter multiplies the work by 26, so seven more multiply it by about 8 billion. This holds for **random** letters. A 15 character phrase from a song is in no way that hard, because a guesser doesn't try letters one at a time.
@end

## How to store them

Each user also gets a **salt**, random bytes stored next to the hash and mixed into it. It makes equal passwords look different, and forces the guesser to attack each row separately. A salt isn't secret. It only has to be different for everyone.

The OWASP password storage guidance recommends these:

| Scheme | Use | Parameters |
|---|---|---|
| Argon2id | first choice | 19 MiB of memory, 2 passes over it, parallelism 1 |
| scrypt | if Argon2id isn't available | `N = 2^17, r = 8, p = 1` (128 MiB) |
| bcrypt | old systems only | cost 10 or more, and it reads at most 72 bytes |
| PBKDF2-SHA256 | where FIPS, a United States government standard, is required | 600,000 iterations |

In scrypt, `N` sets how much work and memory one hash takes, `r` the size of the blocks it works on, and `p` how many times the work is repeated, possibly side by side. A MiB is about a million bytes.

Store the scheme and its cost with each hash. Hardware gets faster, so you'll raise the cost later. You can't recompute a hash without the password, and the one moment you have the password is when someone signs in. Check it with the old settings, then hash it again with the new ones.

A **pepper** is an optional extra: a secret key used in the hashing and kept outside the database, for example in a secrets store. Someone with only the table then can't test guesses at all. Losing or leaking it forces password resets, so decide with care.

Encrypting passwords is the wrong tool. Encryption can be undone by whoever has the key, and you never need the password back.

@web api Upgrade old hashes at sign-in
Toolshed stores `scrypt$N$r$p$salt$hash`. Old rows use `N = 1024`, and the current setting is `N = 2048`. These numbers are far too low for real use: they keep the preview quick.

Make `/login` verify with the settings **stored in the row**. After a successful sign-in with old settings, store a new hash with the current ones and a new salt.
== file server.js
import express from 'express';
import { db } from './db.js';
import { verify, hash } from './passwords.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const user = db.prepare('select * from users where name = ?').get(String(name));
  if (!user || !verify(String(password), user.stored)) {
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  res.json({ name: user.name });
});

app.listen(3000);
== file passwords.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const CURRENT = { N: 2048, r: 8, p: 1 };

export function hash(password) {
  const { N, r, p } = CURRENT;
  const salt = randomBytes(16).toString('hex');
  const key = scryptSync(password, salt, 32, { N, r, p }).toString('hex');
  return `scrypt$${N}$${r}$${p}$${salt}$${key}`;
}

export function verify(password, stored) {
  const [, , , , salt, key] = stored.split('$');
  const attempt = scryptSync(password, salt, 32, CURRENT);
  return timingSafeEqual(attempt, Buffer.from(key, 'hex'));
}
== lock db.js
import { DatabaseSync } from 'node:sqlite';
import { scryptSync } from 'node:crypto';

export const db = new DatabaseSync(':memory:');
db.exec('create table users (name text primary key, stored text not null)');
const key = scryptSync('copper kettle under the stairs', 'aabbccdd', 32, { N: 1024, r: 8, p: 1 }).toString('hex');
db.prepare('insert into users values (?, ?)').run('asha', `scrypt$1024$8$1$aabbccdd$${key}`);
== solve passwords.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const CURRENT = { N: 2048, r: 8, p: 1 };

export function hash(password) {
  const { N, r, p } = CURRENT;
  const salt = randomBytes(16).toString('hex');
  const key = scryptSync(password, salt, 32, { N, r, p }).toString('hex');
  return `scrypt$${N}$${r}$${p}$${salt}$${key}`;
}

export function verify(password, stored) {
  const [, N, r, p, salt, key] = stored.split('$');
  const attempt = scryptSync(password, salt, 32, { N: Number(N), r: Number(r), p: Number(p) });
  return timingSafeEqual(attempt, Buffer.from(key, 'hex'));
}

export function outdated(stored) {
  const [, N, r, p] = stored.split('$');
  return Number(N) !== CURRENT.N || Number(r) !== CURRENT.r || Number(p) !== CURRENT.p;
}
== solve server.js
import express from 'express';
import { db } from './db.js';
import { verify, hash, outdated } from './passwords.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const user = db.prepare('select * from users where name = ?').get(String(name));
  if (!user || !verify(String(password), user.stored)) {
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  if (outdated(user.stored)) {
    db.prepare('update users set stored = ? where name = ?').run(hash(String(password)), user.name);
  }
  res.json({ name: user.name });
});

app.listen(3000);
== wrong server.js | storing a new hash before checking the password
import express from 'express';
import { db } from './db.js';
import { verify, hash } from './passwords.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const user = db.prepare('select * from users where name = ?').get(String(name));
  if (user?.stored.startsWith('scrypt$1024$')) {
    user.stored = hash(String(password));
    db.prepare('update users set stored = ? where name = ?').run(user.stored, user.name);
  }
  if (!user || !verify(String(password), user.stored)) return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ name: user.name });
});

app.listen(3000);
== also passwords.js
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const CURRENT = { N: 2048, r: 8, p: 1 };

export function hash(password) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$2048$8$1$${salt}$${scryptSync(password, salt, 32, CURRENT).toString('hex')}`;
}

export function verify(password, stored) {
  const [, N, r, p, salt, key] = stored.split('$');
  return timingSafeEqual(scryptSync(password, salt, 32, { N: Number(N), r: Number(r), p: Number(p) }), Buffer.from(key, 'hex'));
}
== tests
const password = 'copper kettle under the stairs';
const login = (p = password) => api.post('/login', { name: 'asha', password: p });
const stored = () => db('select stored from users')[0].stored;

test('a member with an old hash can sign in', async () => {
  expect((await login()).status).toBe(200);
});
test('signing in upgrades the stored hash, with a new salt', async () => {
  await login();
  const [scheme, N, r, p, salt] = stored().split('$');
  expect([scheme, N, r, p]).toEqual(['scrypt', '2048', '8', '1']);
  expect(salt).not.toBe('aabbccdd');
});
test('a wrong password changes nothing', async () => {
  const before = stored();
  expect((await login('a wrong guess, long enough')).status).toBe(401);
  expect(stored()).toBe(before);
});
test('the upgraded hash works, and is not rewritten every time', async () => {
  await login();
  const after = stored();
  expect((await login()).status).toBe(200);
  expect(stored()).toBe(after);
});
== hint
`verify` ignores the numbers in the row. Read them with `split('$')` and convert with `Number`.
== hint
Only after `verify` succeeds, compare the row's numbers with `CURRENT`. If they differ, `hash` the password again and update the row.
== why
The stored settings mean old and new hashes can live side by side. Members who never return keep a weak hash, so some teams expire those after a while and ask for a reset.
@end

## Limiting online guesses

A limit on failures per account stops a guesser, and hands them another weapon: fail five times with your name and you're locked out. A limit per network address doesn't have that problem, and a guesser with many addresses slips past it. So combine limits.

@web api Limits that don't lock out the owner
Within 15 minutes:

- after 5 failures for one **account from one address**, refuse that pair with `429`
- after 20 failures from one **address**, across any names, refuse that address

A refused attempt isn't checked at all. A successful sign-in clears the pair's count and leaves the address count. Read the time from `clock.now()` and the address from `addressOf(req)`.

Only test sign-in limits on systems you own or have written permission to test.
== file server.js
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock, addressOf } from './context.js';

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  if (!checkLogin(name, password)) return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ name });
});

app.listen(3000);
== lock accounts.js
const passwords = { asha: 'copper kettle under the stairs', ben: 'seven quiet lanterns outside' };
export const checkLogin = (name, password) => Object.hasOwn(passwords, name) && passwords[name] === password;
== lock context.js
export const clock = { now: () => Date.now() };

// In a real app this is req.ip, with Express told which proxy to trust.
// A header the visitor can set is no address at all. It is used here so tests can play several people.
export const addressOf = (req) => req.get('x-test-address') ?? '10.0.0.1';
== solve server.js
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock, addressOf } from './context.js';

const WINDOW = 15 * 60 * 1000;
const pairs = new Map();
const addresses = new Map();

function current(map, key) {
  const now = clock.now();
  let record = map.get(key);
  if (!record || now - record.since >= WINDOW) {
    record = { count: 0, since: now };
    map.set(key, record);
  }
  return record;
}

const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const address = addressOf(req);
  const key = JSON.stringify([address, name]);
  const pair = current(pairs, key);
  const source = current(addresses, address);

  if (pair.count >= 5 || source.count >= 20) {
    return res.status(429).json({ error: 'Too many attempts. Try later.' });
  }
  if (!checkLogin(name, password)) {
    pair.count += 1;
    source.count += 1;
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  pairs.delete(key);
  res.json({ name });
});

app.listen(3000);
== wrong server.js | counting per account only, so a stranger can lock the owner out
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock } from './context.js';

const accounts = new Map();
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  let r = accounts.get(name);
  if (!r || clock.now() - r.since >= 900000) accounts.set(name, (r = { count: 0, since: clock.now() }));
  if (r.count >= 5) return res.status(429).json({ error: 'No' });
  if (!checkLogin(name, password)) { r.count += 1; return res.status(401).json({ error: 'No' }); }
  res.json({ name });
});

app.listen(3000);
== wrong server.js | clearing the address count on success, so your own account resets it
import express from 'express';
import { checkLogin } from './accounts.js';
import { clock, addressOf } from './context.js';

const pairs = new Map();
const addresses = new Map();
const current = (map, key) => {
  let r = map.get(key);
  if (!r || clock.now() - r.since >= 900000) map.set(key, (r = { count: 0, since: clock.now() }));
  return r;
};
const app = express();
app.use(express.json());

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const address = addressOf(req);
  const key = JSON.stringify([address, name]);
  const pair = current(pairs, key), source = current(addresses, address);
  if (pair.count >= 5 || source.count >= 20) return res.status(429).json({ error: 'No' });
  if (!checkLogin(name, password)) { pair.count += 1; source.count += 1; return res.status(401).json({ error: 'No' }); }
  pairs.delete(key);
  addresses.delete(address);
  res.json({ name });
});

app.listen(3000);
== tests
const asha = 'copper kettle under the stairs';
const ben = 'seven quiet lanterns outside';
const login = (name, password, address) => api.post('/login', { name, password }, { 'x-test-address': address });
const fail = async (n, name, address) => { for (let i = 0; i < n; i++) await login(name, 'wrong', address); };

test('the sixth try for one account from one address is refused', async () => {
  await fail(5, 'asha', 'A');
  expect((await login('asha', 'wrong', 'A')).status).toBe(429);
  expect((await login('asha', asha, 'A')).status).toBe(429);
});
test('the owner can still sign in from her own address', async () => {
  await fail(12, 'asha', 'A');
  expect((await login('asha', asha, 'HOME')).status).toBe(200);
});
test('trying many names from one address is stopped too', async () => {
  for (let i = 0; i < 20; i++) await login('member' + i, 'wrong', 'B');
  expect((await login('ben', ben, 'B')).status).toBe(429);
  expect((await login('ben', ben, 'C')).status).toBe(200);
});
test('a success clears the pair but not the address', async () => {
  await fail(4, 'ben', 'D');
  expect((await login('ben', ben, 'D')).status).toBe(200);
  await fail(4, 'ben', 'D');
  expect((await login('ben', ben, 'D')).status).toBe(200);
  for (let i = 0; i < 12; i++) await login('other' + i, 'wrong', 'D');
  expect((await login('ben', ben, 'D')).status).toBe(429);
});
test('the limits end after 15 minutes', async () => {
  const { clock } = load('context.js');
  clock.now = () => 1000000;
  await fail(6, 'asha', 'E');
  clock.now = () => 1000000 + 15 * 60 * 1000 + 1;
  expect((await login('asha', asha, 'E')).status).toBe(200);
});
== hint
Keep two maps. The key of one is the address and name together, such as `JSON.stringify([address, name])`. The key of the other is the address.
== hint
Check both limits before calling `checkLogin`. Add to both counts on a failure.
== hint
On success, delete only the pair's record.
== why
The guesser at one address is stopped, and the owner elsewhere isn't. Someone with thousands of addresses still gets a few tries from each, so NIST also caps consecutive failures on one account at 100 before the password is disabled, and real systems add alerts, leaked-password checks and a second factor.
@end

@sort Which defence works against which guessing?
== buckets
Online guessing
Offline guessing
== items
1 Refusing further tries after repeated failures | Your server has to be in the path for this to work.
2 A slow, memory hungry hash | It's the cost the thief pays for every guess.
1 Asking for a second factor at sign-in | A right password alone no longer gets in.
2 A different random salt for every member | Each row has to be attacked on its own.
2 A pepper kept outside the database | A copy of the table alone isn't enough to test a guess.
1 Watching for one address trying many names | Only your sign-in route can see this.
== why
A blocklist helps with both, because it removes the guesses that are tried first.
@end

@quiz Which of these statements is right?
- Passwords should be encrypted, so support staff can recover them | Nobody should be able to recover one. Offer a reset.
- A salt must be kept secret or it's useless | It's stored beside the hash. Its job is to be different for each member.
+ A slow hash with a salt still leaves common passwords easy to guess | Right. The guesser tries those first, so block them at sign-up.
- A strict limit on the sign-in form protects a stolen table | A thief with the table never touches your form.
@end

@ask
? Should I build this myself?
Know how it works, then use a maintained sign-in library or an identity provider. You still choose the settings, so you still need the rules.
? How do I get a list of leaked passwords?
Public breach collections exist, and some services let you check a password without sending it whole. Read how a service does that before you use one.
? My scrypt call with N = 2^17 fails in Node. Why?
Node limits scrypt's memory to 32 MiB by default, and that setting needs 128 MiB. Pass a larger `maxmem`, and use the asynchronous `scrypt` on a server.
@end

@card What does NIST require for length when a password is the only factor? :: At least 15 characters, with 64 or more allowed, and no composition rules.
@card Online and offline guessing: what slows each? :: Online, your rate limits and a second factor. Offline, only the cost of the hash, plus a pepper the thief doesn't have.
@card Why store the hash settings with each password? :: So you can raise the cost later and rehash at the next sign-in.
@card Why hash passwords instead of encrypting them? :: A hash can't be turned back, and a site never needs the password back.
