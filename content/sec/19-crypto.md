---
title: Cryptography you use and never write
goal: Choose between encoding, hashing, MAC, encryption and signature, and use each safely.
min: 29
needs: api/passwords-tokens
---
A Toolshed volunteer says the door code on each branch's key card is "protected", because the card stores `cGluOjQ4MjE=`.

@predict js What does this print?
console.log(atob("cGluOjQ4MjE="));
== options
pin:4821
an error, since no key was given
a different scramble each time
== output
pin:4821
== why
This is **base64**, a way of writing any bytes with 64 safe characters, so they survive being put in text. `atob` reads it back. There's no key and no secret, so it hides nothing.
@end

Base64 is an **encoding**. Cryptography has a few other tools that also turn data into unreadable-looking text, and they answer different questions. Picking the wrong one leaves code that looks protected. Test only what you own or have written permission to test.

@rule Five tools and what each one gives you
| Tool | Needs | Hides the data? | What it proves |
|---|---|---|---|
| Encoding (base64) | nothing | no | nothing |
| Hash (SHA-256) | nothing | it's one-way | two inputs are the same |
| MAC (HMAC) | one shared key | no | a key holder made it, and it hasn't changed |
| Encryption (AES-256-GCM) | one shared key | yes | with GCM, also that it hasn't changed |
| Signature (Ed25519, ECDSA) | a private and a public key | no | the private key holder made it |
@end

A **hash** is a fixed-size fingerprint of some data: the same input always gives the same one, and you can't work backwards from it. A **MAC**, short for message authentication code, is a fingerprint that needs a secret key to make. **HMAC** is the usual way to build one.

A **signature** uses a pair of keys. The **private key** signs and stays with you, and the **public key** only checks, so you can give it to anyone. With a MAC, whoever can check can also create.

@sort Which tool does each job need?
== buckets
Hash
HMAC
Encryption
Signature
== items
1 Noticing that a downloaded manual matches the checksum on the supplier's page | Both sides fingerprint the same bytes. No secret is involved.
2 A link in an email that your own server will later check it really issued | One party makes it and the same party checks it, so one secret key is enough.
3 Storing members' emergency medical notes so a stolen database doesn't reveal them | They must be hidden, and read back later.
4 A software update that thousands of devices check, without any of them being able to make one | Devices get only the public key.
2 Checking that a payment provider really sent this webhook, with a key you both hold | A shared secret, and the message stays readable.
== why
Ask two things: does the data need to be hidden, and who has to be able to check it. Passwords are a special case: they get a slow password hash such as scrypt, and are never encrypted, since encryption can be reversed.
@end

@quiz Toolshed's old system stores member passwords encrypted with AES-GCM, with the key in the server's settings. The developer says that's safer than hashing, because support can recover a forgotten password. What's wrong?
+ Anyone who gets the key and the table reads every password, and a reset link solves forgetting without reading anything | Right. Nobody needs to read a password back. Checking one only needs a slow, salted hash.
- Nothing, as long as the key is long | The server uses the key all the time, so someone who breaks into the server has it too.
- GCM is the wrong mode, and another cipher would fix it | Any encryption can be reversed by whoever has the key. That's the problem.

@end

## Randomness

Session ids, reset tokens and keys must be impossible to guess. `Math.random` is built for games and samples, and its next values can be worked out from earlier ones. Use a secure generator: `randomBytes` or `randomUUID` from `node:crypto`, or `crypto.getRandomValues` in the browser.

@quiz A password reset link ends in a token. Which of these is safe to use?
+ `randomBytes(32).toString('hex')` | Right. 32 bytes from the operating system's secure generator.
- `Math.random().toString(36).slice(2)` | It looks random and is predictable. Never for anything secret.
- `createHash('sha256').update(email + Date.now()).digest('hex')` | A hash adds no secrecy. Someone who knows the email and roughly the time can try the few possible inputs.

@end

## Hidden isn't the same as unchanged

Toolshed stores a refund amount in a place the member can edit, and encrypts it so they can't read it. Many encryption methods combine each byte of data with one byte of a secret stream, using XOR (`^` in JavaScript). Watch what that allows.

@walk js Changing what you can't read
== code
const stream = [91, 14, 202, 77, 33, 180];
const bytes = [...new TextEncoder().encode("GBP 10")];
const sealed = bytes.map((b, i) => b ^ stream[i]);
sealed[4] = sealed[4] ^ 49 ^ 57;
const opened = sealed.map((b, i) => b ^ stream[i]);
console.log(new TextDecoder().decode(new Uint8Array(opened)));
== step 1 2
| plain = GBP 10
| stream = secret
The message and a secret stream, which only the server has.
== step 3
| sealed = unreadable bytes
XOR with the stream hides every byte. The member can see these bytes but not read them.
== step 4
| sealed[4] = flipped a few bits
49 is the character `1` and 57 is `9`. Someone who knows the message's layout changes byte 4 by the difference, without knowing the stream.
== step 5
| ask: What does the server read after decrypting? :: GBP 90 | an error | GBP 10 | random noise
| opened = GBP 90
The same XOR undoes the hiding, and the change comes through exactly.
== step 6
| out: GBP 90
Nothing failed. The server has no way to tell that someone edited the bytes.
@end

Encryption alone answers "can they read it?". To answer "did they change it?", you need a tag made with a key. An HMAC over the data does that. **Authenticated encryption** does both in one step: it produces the hidden bytes and a tag, and decrypting **fails** if either was altered. AES-GCM is the usual first choice.

GCM also needs a **nonce**, a "number used once", 12 bytes long. It isn't secret and is stored next to the result, but it must never repeat with the same key. Two messages under one key and nonce leak how they differ, and can let someone forge tags.

@code js Seal a medical note
Write `seal(key, text)` and `unseal(key, sealed)` with the browser's `crypto.subtle`. `seal` returns `{ iv, data }`: a fresh 12 byte nonce (the API calls it `iv`) and the encrypted bytes. `unseal` returns the text, or `null` if anything was altered. The calls are `await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes)` and `decrypt` with the same shape.
== starter
async function seal(key, text) {
  const iv = new Uint8Array(12);
  const data = new TextEncoder().encode(text);
  return { iv, data };
}

async function unseal(key, sealed) {
  return new TextDecoder().decode(sealed.data);
}
== solution
async function seal(key, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = new TextEncoder().encode(text);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  return { iv, data };
}

async function unseal(key, sealed) {
  try {
    const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.iv }, key, sealed.data);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}
== tests
const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const one = await seal(key, "Allergic to bee stings");
const two = await seal(key, "Allergic to bee stings");
check("the note comes back", await unseal(key, one), "Allergic to bee stings");
check("the stored bytes are not the note", new TextDecoder().decode(one.data).includes("bee"), false);
check("the nonce is 12 bytes", one.iv.length, 12);
check("each seal uses a new nonce", one.iv.join() === two.iv.join(), false);
one.data[0] = one.data[0] ^ 1;
check("an altered note is rejected", await unseal(key, one), null);
== wrong
async function seal(key, text) {
  const iv = new Uint8Array(12);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
  return { iv, data };
}
async function unseal(key, sealed) {
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.iv }, key, sealed.data));
  } catch {
    return null;
  }
}
== hint
`new Uint8Array(12)` is twelve zeros. Fill it with `crypto.getRandomValues(...)`.
== hint
`encrypt` gives back an `ArrayBuffer`. Wrap it: `new Uint8Array(result)`.
== hint
`decrypt` throws when the tag doesn't match. Catch that and return `null`.
== why
The tag is inside `data`, so one flipped bit makes `decrypt` throw. A random 12 byte nonce is the common way to avoid repeats. One key shouldn't be used for billions of messages this way, which is one reason keys get replaced.
@end

@spot js Both notes decrypt fine in testing. Which line is the flaw?
== code
const NONCE = randomBytes(12); //!!
function sealNote(text) {
  const cipher = createCipheriv('aes-256-gcm', KEY, NONCE);  ~~ GCM is a good choice, and the key comes from elsewhere.
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);  ~~ Standard use of the cipher.
  return { nonce: NONCE, data, tag: cipher.getAuthTag() };  ~~ Storing the nonce and tag beside the data is right.
}
== why
The nonce is random, but it's made **once**, when the server starts, so every note shares it. It belongs inside the function. No test of "encrypt then decrypt" can notice this. (`createCipheriv` is Node's own function, for your machine: the preview doesn't have it.)
@end

## A MAC at work: links that expire

A member wants to send their deposit receipt to a partner who has no account. The server can hand out a link that carries its own permission: which loan, until when, and an HMAC over both. Nothing needs storing, and editing any part breaks the tag.

@web api Sign an expiring receipt link
Make `GET /receipts` safe. The link must carry `loan`, `expires` (milliseconds) and `sig`, an HMAC-SHA256 in hex over the loan and the expiry, with `process.env.RECEIPT_KEY`. Links last 15 minutes. Missing, altered or expired links get `403`. Compare signatures with `timingSafeEqual`, which needs two Buffers of equal length.
== file server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { loans } from './data.js';
import { clock } from './clock.js';

const app = express();

app.get('/loans/:id/link', (req, res) => {
  const loan = loans.get(req.params.id);
  if (!loan || loan.member !== req.get('x-member')) return res.status(404).end();
  const expires = clock.now() + 15 * 60 * 1000;
  res.json({ link: `/receipts?loan=${req.params.id}&expires=${expires}` });
});

app.get('/receipts', (req, res) => {
  const loan = loans.get(req.query.loan);
  if (!loan) return res.status(404).end();
  res.json({ tool: loan.tool, deposit: loan.deposit });
});

app.listen(3000);
== file .env
RECEIPT_KEY=local-demo-key-only
== lock data.js
export const loans = new Map([
  ['7', { member: '5', tool: 'Ladder', deposit: 20 }],
  ['8', { member: '6', tool: 'Tile cutter', deposit: 45 }],
]);
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { loans } from './data.js';
import { clock } from './clock.js';

const app = express();

const sign = (loan, expires) =>
  createHmac('sha256', process.env.RECEIPT_KEY).update(`receipt:${loan}:${expires}`).digest();

app.get('/loans/:id/link', (req, res) => {
  const loan = loans.get(req.params.id);
  if (!loan || loan.member !== req.get('x-member')) return res.status(404).end();
  const expires = clock.now() + 15 * 60 * 1000;
  const sig = sign(req.params.id, expires).toString('hex');
  res.json({ link: `/receipts?loan=${req.params.id}&expires=${expires}&sig=${sig}` });
});

app.get('/receipts', (req, res) => {
  const { loan: id, expires, sig } = req.query;
  const given = Buffer.from(String(sig ?? ''), 'hex');
  const right = sign(id, expires);
  if (given.length !== right.length || !timingSafeEqual(given, right) || !(clock.now() < Number(expires))) {
    return res.status(403).json({ error: 'This link is not valid' });
  }
  const loan = loans.get(id);
  if (!loan) return res.status(404).end();
  res.json({ tool: loan.tool, deposit: loan.deposit });
});

app.listen(3000);
== wrong server.js | signing the loan but not the expiry, so anyone can extend the link
import express from 'express';
import { createHmac } from 'node:crypto';
import { loans } from './data.js';
import { clock } from './clock.js';

const app = express();
const sign = (loan) => createHmac('sha256', process.env.RECEIPT_KEY).update(String(loan)).digest('hex');

app.get('/loans/:id/link', (req, res) => {
  const loan = loans.get(req.params.id);
  if (!loan || loan.member !== req.get('x-member')) return res.status(404).end();
  const expires = clock.now() + 15 * 60 * 1000;
  res.json({ link: `/receipts?loan=${req.params.id}&expires=${expires}&sig=${sign(req.params.id)}` });
});

app.get('/receipts', (req, res) => {
  const { loan, expires, sig } = req.query;
  if (sig !== sign(loan) || !(clock.now() < Number(expires))) return res.status(403).end();
  res.json({ tool: loans.get(loan).tool, deposit: loans.get(loan).deposit });
});

app.listen(3000);
== wrong server.js | checking the signature only when one is sent
import express from 'express';
import { createHmac } from 'node:crypto';
import { loans } from './data.js';
import { clock } from './clock.js';

const app = express();
const sign = (loan, expires) => createHmac('sha256', process.env.RECEIPT_KEY).update(`${loan}:${expires}`).digest('hex');

app.get('/loans/:id/link', (req, res) => {
  const loan = loans.get(req.params.id);
  if (!loan || loan.member !== req.get('x-member')) return res.status(404).end();
  const expires = clock.now() + 15 * 60 * 1000;
  res.json({ link: `/receipts?loan=${req.params.id}&expires=${expires}&sig=${sign(req.params.id, expires)}` });
});

app.get('/receipts', (req, res) => {
  const { loan, expires, sig } = req.query;
  if (sig && sig !== sign(loan, expires)) return res.status(403).end();
  if (expires && clock.now() >= Number(expires)) return res.status(403).end();
  if (!loans.get(loan)) return res.status(404).end();
  res.json({ tool: loans.get(loan).tool, deposit: loans.get(loan).deposit });
});

app.listen(3000);
== tests
const link = async () => new URL((await api.get('/loans/7/link', undefined, { 'x-member': '5' })).data.link, 'http://localhost');
const open = (url) => api.get(url.pathname + url.search);
const changed = async (name, value) => {
  const url = await link();
  if (value === null) url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  return open(url);
};

test('the link opens the receipt without signing in', async () => {
  expect((await open(await link())).data).toEqual({ tool: 'Ladder', deposit: 20 });
});
test('changing the loan number is refused', async () => {
  expect((await changed('loan', '8')).status).toBe(403);
});
test('giving the link more time is refused', async () => {
  expect((await changed('expires', '9999999999999')).status).toBe(403);
});
test('a missing or short signature gets 403, not a crash', async () => {
  expect((await changed('sig', null)).status).toBe(403);
  expect((await changed('sig', 'ab')).status).toBe(403);
});
test('the link stops working after 15 minutes', async () => {
  const { clock } = load('clock.js');
  clock.now = () => 5000000;
  const url = await link();
  clock.now = () => 5000000 + 16 * 60 * 1000;
  expect((await open(url)).status).toBe(403);
});
== hint
Write one `sign(loan, expires)` function and use it in both routes, so they can't disagree.
== hint
`Buffer.from(sig, 'hex')` turns the text back into bytes. Check the lengths are equal before `timingSafeEqual`.
== hint
Check the signature and `clock.now() < Number(expires)`, and refuse unless both pass.
== why
Everything that grants something is inside the signed text, with `:` between the parts so that two different pairs can't join into the same string. The word `receipt` keeps this tag from being accepted by any other feature that uses the same key. `timingSafeEqual` takes the same time wherever the first wrong byte is, so response times don't help a guesser.
@end

## In transit and at rest

Data **in transit** is moving across a network. Protect it with **TLS**, the encryption behind `https`, everywhere. The `Strict-Transport-Security` header (HSTS) tells browsers to use only HTTPS for your site from then on. TLS also checks a **certificate**, which proves you've reached the server you meant.

@spot js A call to the deposit service failed with a certificate error, and someone "fixed" it. Which line?
== code
const agent = new https.Agent({
  keepAlive: true,  ~~ Reusing connections is fine.
  rejectUnauthorized: false, //!!
});
const res = await post('https://deposits.internal.example/refunds', body, { agent });  ~~ The address is https, which is what we want.
== why
This turns certificate checking off. The traffic is still encrypted, but to **whoever answers**, including someone sitting between you and the service. Fix the certificate.
@end

Data **at rest** sits in a database, a file or a backup. Disk encryption protects a stolen disk, but your running app reads the data as normal, so an SQL injection does too. For sensitive fields, the app encrypts them itself, and the key lives somewhere else: a **key manager** or vault, a service that holds keys and controls who may use them. A key stored beside the data is stolen with it.

@why Why you use the library and never write the method
A broken program usually shows it: a wrong total, a crash. Broken cryptography produces output that looks exactly as random as the correct kind, and decrypts fine. The flaw in the walkthrough and the reused nonce both pass every ordinary test. So use a well-known library, its highest-level function and a standard method, and don't design your own format if one exists.
@end

@deep Envelopes, key ids and quantum computers
Large systems use **envelope encryption**: each record or file is encrypted with its own data key, and the data key is encrypted with a master key that never leaves the key manager. Store a **key id** beside each result, so that you can bring in a new key and still know which old one opens old data.

A large enough quantum computer would break today's RSA and elliptic-curve methods. NIST published replacement standards in August 2024, among them ML-KEM for agreeing on keys. TLS libraries are taking them up, so for most apps the job is to keep those libraries up to date. AES-256 isn't expected to need replacing.
@end

@open Choose for Toolshed, and say where any key lives. (1) Member passwords. (2) Photos of ID documents kept for high-value loans. (3) A nightly export sent to the accountant, who must be sure it came from you. (4) The "unsubscribe" link in reminder emails.
== model
1. A slow password hash (scrypt or Argon2) with a salt per password, from a library. No key is needed to check it, and nothing can be reversed.
2. First ask whether to keep them at all. If so, authenticated encryption (AES-256-GCM) with a fresh nonce, the key in a key manager, a key id stored with each file, and access limited and logged.
3. A signature: you keep the private key in a key manager or vault, and the accountant gets the public key. Send it over TLS. Encrypt it too if the channel is only email.
4. An HMAC over the member id and the word "unsubscribe", with a server secret. Nothing to hide, only to stop someone editing the id.
== rubric
- Passwords are hashed with a password hash, not encrypted
- ID photos: questions keeping them, then authenticated encryption with the key apart from the data
- The export uses a signature (or says why a shared-key MAC would let the accountant forge it)
- The link uses an HMAC, not base64 or a bare id
@end

@ask
? Is SHA-256 broken for passwords?
It isn't broken. It's fast, which is bad for passwords, because guesses become cheap. Use a password hash.
? Can the browser encrypt data so my server never sees it?
It can, and some apps do. But your server sends the code that does the encrypting, so users still have to trust it. It's also hard to recover a lost key.
? What's a JWT in these terms?
Usually base64 text plus a signature or a MAC. Anyone holding it can read it. Don't put secrets inside.
@end

@card Does base64 protect anything? :: No. It's an encoding with no key, and anyone can reverse it.
@card What does authenticated encryption add? :: Decryption fails if the data was changed.
@card What must never happen with a GCM nonce? :: The same nonce used twice with the same key.
@card HMAC or signature: which lets the checker forge? :: HMAC, because checking and creating use the same key.
