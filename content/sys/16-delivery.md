---
title: Delivery and idempotency
goal: Make a repeated request or message harmless.
min: 20
v: 2
needs: sys/queues, sys/transactions
---
Your shop's server asks a payment company to charge a card 40 euros. It waits five seconds. No reply.

@viz Three failures, one view
Watch what the shop can see in each case, next to what really happened.
== draw
g = lambda **kw: graph([("shop", "bank")], at={"shop": (0, 0), "bank": (3, 0)}, directed=True, **kw)
show(g(bad="bank"), table({"shop sees": "no reply", "card charged?": "no"}, name="case 1"), note="**The request is lost.** The bank never heard of it.")
show(g(bad="bank"), table({"shop sees": "no reply", "card charged?": "no, or half done"}, name="case 2"), note="**The bank crashes while working.** Whether the money moved depends on how far it got.")
show(g(ok="bank"), table({"shop sees": "no reply", "card charged?": "yes"}, name="case 3"), note="**The reply is lost.** Everything worked, and the shop can't tell. No protocol removes this, because a \"did you get it?\" message can be lost too.")
@end

@quiz What do you know about the charge?
- It failed, so try again | A missing reply doesn't show that. The card may have been charged and the answer lost on the way back.
- It worked, so ship the order | The request may never have arrived at all.
+ Nothing: it may or may not have happened | Right. A lost request and a lost reply look the same from your side.
@end

## Send again, or don't

When it hears nothing, the shop has two choices. Each makes a different promise.

@rule The delivery promises
| Promise | The sender | What can go wrong |
|---|---|---|
| **At most once** | sends, never repeats | the work may not happen |
| **At least once** | repeats until it gets an acknowledgement | the work may happen twice |
| **Exactly once** | would need to know what a lost message did | delivery alone can't promise it |
@end

What you can build is **exactly-once effect**: deliver at least once, and make the receiver change nothing on a repeat.

@pic Two ingredients, one result
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="20" width="130" height="76" rx="10"/>
  <text x="75" y="54">at least once</text>
  <text class="soft" x="75" y="80">it arrives</text>
  <text class="big" x="162" y="64">+</text>
  <rect class="box" x="184" y="20" width="110" height="76" rx="10"/>
  <text x="239" y="54">idempotent</text>
  <text class="soft" x="239" y="80">repeats ok</text>
  <text class="big" x="316" y="64">=</text>
  <rect class="main" x="338" y="20" width="112" height="76" rx="10"/>
  <text x="394" y="54">one effect</text>
  <text class="soft" x="394" y="80">as if once</text>
</svg>
== alt
At least once delivery plus an idempotent receiver gives one effect, as if the message had arrived exactly once.
@end

### Idempotent

An operation is **idempotent** when doing it twice leaves the same result as doing it once. "Set the address to 4 Pine Road" is. "Add 40 to the balance" isn't.

@word idempotent :: Safe to repeat: doing it twice leaves the same result as doing it once.

@sort Which can be repeated safely as they stand?
== buckets
Idempotent
Not idempotent
== items
1 Set the order's status to shipped | The second time it's already shipped, and stays so.
2 Add one to the number of likes | Each run adds another.
1 Delete the file with id 93 | After the first run it's gone. The second finds nothing to do.
2 Send the reminder email | The person gets two emails.
1 Add user 5 to the set of subscribers | A set holds each member once.
2 Append "user 5 paid" to a list | The list holds it twice.
2 Charge the card 40 euros | Two charges.
== why
**Set** and **delete** describe the end state, so repeating them arrives at the same place. **Add**, **send** and **charge** describe a change, so each repeat changes something again.
@end

HTTP's standard makes the same split. `GET`, `HEAD`, `OPTIONS`, `TRACE`, `PUT` and `DELETE` are meant to be idempotent. `POST` and `PATCH` carry no such promise. It's a promise about what your handler **should** do, so a `DELETE` that removes "the newest comment" breaks it.

## Name what you mean to do

To make "charge 40 euros" safe to repeat, the receiver has to recognise a repeat. Comparing contents doesn't work, because two real purchases can look identical. So the sender attaches a random name to each thing it **means** to do, the **idempotency key**.

@word idempotency key, idempotency keys :: A random name a client gives one intended action, and sends again with every retry.

@flow The same key, twice
== between Shop | Payment service
== steps
1 . makes key `k7` for this order
1 > 2 charge 40, key `k7`
2 . charges, stores `k7` with the result
2 > 1 the reply is lost
1 > 2 again: charge 40, key `k7`
2 . has seen `k7`, does nothing
2 > 1 the stored result
@end

@rule Idempotency keys
1. The client makes the key **once per intention**, before the first try. Every retry sends the same one.
2. The server stores it under a **unique constraint**, in the same transaction as the effect.
3. It stores the result too. A repeat gets that back, and nothing runs again.
4. The same key with **different** parameters is an error.
5. A repeat that arrives while the first still runs is told to try later.
6. Old keys are deleted after a stated time.
@end

@quiz A "Pay" button makes a new key on every click. The network is bad, and Femi clicks three times. What happens?
- One charge, because the three requests have the same amount | The server compares keys, not amounts. Three keys mean three intentions.
+ Three charges | Right. Make the key when the checkout page is prepared, and send that one with every click and every automatic retry.
- Two errors and one charge | Nothing marks these as related, so none is refused.
@end

## Claim the key in one step

### Looking first doesn't work

The obvious server code asks "have I seen this key?" and, if not, does the work. Two copies of one request can arrive a millisecond apart.

@walk text Two copies race past a check
== step
| row Keys:
| charges = 0
A request and its retry, both with key `k7`, reach two app servers.
== step
| time = 1 ms
Server A looks for `k7`. Not there.
== step
| time = 2 ms
| ask: A hasn't written anything yet. What does server B find? :: nothing | the key `k7` | a lock
Server B looks for `k7`. Not there either.
== step
| time = 50 ms
| charges = 1
A charges the card.
== step
| time = 51 ms
| charges = 2
B charges the card. Both checks were true when they were made and false by the time they were used.
@end

So make the check and the claim **one** step. Inserting the key into a column with a unique constraint either succeeds or fails, and the database lets only one of two racing inserts succeed. Insert first, and work only if your insert won.

### When the work is somewhere else

If the effect is a row in your database, one transaction holds the key and the row. A card charge happens at another company, which your transaction can't include.

@walk js A crash between charging and recording
`charge` is the payment company. Like real providers, it remembers keys it has seen. `crash` makes your server die at the worst moment.
== code
const charged = new Map();
const done = new Set();
function charge(key, amount) {
  charged.set(key, amount);
}
function handle(key, amount, crash) {
  if (done.has(key)) return "already done";
  charge(key, amount);
  if (crash) return "crashed";
  done.add(key);
  return "done";
}
console.log(handle("k7", 40, true));
console.log(handle("k7", 40, false));
console.log(charged.size);
== step 13
| key = "k7"
The first delivery arrives. This run will die after charging.
== step 8
| charged = k7 is charged 40
The money has moved.
== step 9
| out: crashed
The server dies before writing anything down. Your own records say nothing happened.
== step 14 7
| ask: The message is delivered again. Is k7 in done? :: no | yes
The retry arrives, and `done` is still empty.
== step 8
It charges again, **with the same key**. The provider recognises `k7` and keeps one charge.
== step 10 11
| done = k7
| out: done
Now the record is written.
== step 15
| out: 1
One charge, although your code called `charge` twice.
@end

Two habits follow. Record that something is finished **after** it's finished. And pass your key on to the outside service, so its memory covers the gap yours can't.

In the next piece of code, `db.seen` asks whether an event is finished, `db.markDone` writes that it is, and `mailer.sendTicket` sends the email.

@spot js A crash here means the customer never gets their ticket email. Which line is the mistake?
== code
async function onPaid(event, db, mailer) {
  if (await db.seen(event.id)) return;  ~~ skipping finished events is right
  await db.markDone(event.id);  //!!
  await mailer.sendTicket(event.email, { key: event.id });  ~~ passing the key on is good practice
}
== why
The event is marked finished before the work. If the process dies between the two lines, the redelivery sees "done" and skips it. Swap them: a crash then causes a second call, and the key lets the mail service drop it.
@end

@code js Charge each event once
`handle(event)` gets payment events, sometimes more than once. Each has an `id`, a `user` and an `amount`. Call `charge(user, amount, key)` so that no event is lost if charging throws, and finished events aren't charged again. `done` is a set that stands for a table that survives restarts.
== starter
class Payments {
  constructor(charge, done) {
    this.charge = charge;
    this.done = done;
  }
  handle(event) {
    this.charge(event.user, event.amount, null);
  }
}
== solution
class Payments {
  constructor(charge, done) {
    this.charge = charge;
    this.done = done;
  }
  handle(event) {
    if (this.done.has(event.id)) return;
    this.charge(event.user, event.amount, event.id);
    this.done.add(event.id);
  }
}
== tests
const log = [];
const done = new Set();
const pay = (user, amount, key) => { log.push([user, amount, key]); };
const e = { id: "e1", user: "asha", amount: 50 };
new Payments(pay, done).handle(e);
new Payments(pay, done).handle({ ...e });
check("a repeat is ignored, even after a restart", log, [["asha", 50, "e1"]]);
new Payments(pay, done).handle({ id: "e2", user: "asha", amount: 50 });
check("a second, equal purchase counts", log.length, 2);
let broken = true;
const keys = [];
const shaky = (user, amount, key) => {
  keys.push(key);
  if (broken) throw new Error("down");
};
const q = new Payments(shaky, new Set());
try { q.handle(e); } catch {}
broken = false;
q.handle(e);
check("a failed charge is tried again with the same key", keys, ["e1", "e1"]);
== wrong
class Payments {
  constructor(charge, done) { this.charge = charge; this.done = done; }
  handle(event) {
    if (this.done.has(event.id)) return;
    this.done.add(event.id);
    this.charge(event.user, event.amount, event.id);
  }
}
== wrong
class Payments {
  constructor(charge, done) { this.charge = charge; this.done = new Set(); }
  handle(event) {
    if (this.done.has(event.id)) return;
    this.charge(event.user, event.amount, event.id);
    this.done.add(event.id);
  }
}
== hint
Remember the ids you've finished, in `this.done`.
== hint
If `charge` throws, the line after it doesn't run. Use that.
== why
Don't keep the ids in the program's own memory. A restart forgets them, and a second server never had them.
@end

## An endpoint that can be retried

Now the whole rule on your own server, where the effect **is** in your database. So the key, the money and the transfer can commit together.

@flow Inside one request
== between Client | Server | Database
== steps
1 > 2 `POST /transfers` with a key
2 > 3 is the key there?
2 . if so, send the stored reply
2 > 3 `begin`
2 > 3 move money, record transfer, store key
2 > 3 `commit`
2 > 1 `201` and the reply
@end

@web api An endpoint that can be retried
`POST /transfers` with header `Idempotency-Key` and body `{"to": "...", "cents": 500}` moves money from your wallet. Make it follow the rules: no key is `400`; a new key does the transfer and answers `201` with `{"id": 1, "to": "mira", "cents": 500}`; the same key and body returns that same reply with `201` and moves nothing; the same key with another body is `422`. Not enough money is `409`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/transfers', (req, res) => {
  const { to, cents } = req.body;
  const paid = db.prepare('update wallet set cents = cents - ? where cents >= ?').run(cents, cents);
  if (paid.changes === 0) return res.status(409).json({ error: 'not enough money' });
  const made = db.prepare('insert into transfers (recipient, cents) values (?, ?)').run(to, cents);
  res.status(201).json({ id: Number(made.lastInsertRowid), to, cents });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table wallet (cents integer not null);
  insert into wallet values (2000);
  create table transfers (id integer primary key, recipient text not null, cents integer not null);
  create table keys (key text primary key, body text not null, reply text);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/transfers', (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Idempotency-Key is required' });
  const { to, cents } = req.body;
  const body = JSON.stringify([to, cents]);

  const seen = db.prepare('select body, reply from keys where key = ?').get(key);
  if (seen) {
    if (seen.body !== body) return res.status(422).json({ error: 'this key was used for something else' });
    return res.status(201).json(JSON.parse(seen.reply));
  }

  db.exec('begin');
  const paid = db.prepare('update wallet set cents = cents - ? where cents >= ?').run(cents, cents);
  if (paid.changes === 0) {
    db.exec('rollback');
    return res.status(409).json({ error: 'not enough money' });
  }
  const made = db.prepare('insert into transfers (recipient, cents) values (?, ?)').run(to, cents);
  const reply = { id: Number(made.lastInsertRowid), to, cents };
  db.prepare('insert into keys (key, body, reply) values (?, ?, ?)').run(key, body, JSON.stringify(reply));
  db.exec('commit');
  res.status(201).json(reply);
});

app.listen(3000);
== wrong server.js | ignoring that the same key can arrive with a different body
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/transfers', (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'key' });
  const { to, cents } = req.body;
  const seen = db.prepare('select reply from keys where key = ?').get(key);
  if (seen) return res.status(201).json(JSON.parse(seen.reply));
  const paid = db.prepare('update wallet set cents = cents - ? where cents >= ?').run(cents, cents);
  if (paid.changes === 0) return res.status(409).json({ error: 'not enough money' });
  const made = db.prepare('insert into transfers (recipient, cents) values (?, ?)').run(to, cents);
  const reply = { id: Number(made.lastInsertRowid), to, cents };
  db.prepare('insert into keys values (?, ?, ?)').run(key, '', JSON.stringify(reply));
  res.status(201).json(reply);
});

app.listen(3000);
== wrong server.js | remembering the key but not the reply, so a retry gets a different answer
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/transfers', (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'key' });
  const { to, cents } = req.body;
  const body = JSON.stringify([to, cents]);
  const seen = db.prepare('select body from keys where key = ?').get(key);
  if (seen) return res.status(seen.body === body ? 200 : 422).json({ note: 'seen before' });
  const paid = db.prepare('update wallet set cents = cents - ? where cents >= ?').run(cents, cents);
  if (paid.changes === 0) return res.status(409).json({ error: 'not enough money' });
  const made = db.prepare('insert into transfers (recipient, cents) values (?, ?)').run(to, cents);
  db.prepare('insert into keys (key, body) values (?, ?)').run(key, body);
  res.status(201).json({ id: Number(made.lastInsertRowid), to, cents });
});

app.listen(3000);
== tests
const send = (key, body) => api.post('/transfers', body, key ? { 'idempotency-key': key } : {});
const money = () => db('select cents from wallet')[0].cents;

test('a request without a key is refused', async () => {
  expect((await send(null, { to: 'mira', cents: 500 })).status).toBe(400);
  expect(money()).toBe(2000);
});
test('a retry gets the first reply again and moves nothing', async () => {
  const a = await send('k1', { to: 'mira', cents: 500 });
  const b = await send('k1', { to: 'mira', cents: 500 });
  expect(a.status).toBe(201);
  expect(b.status).toBe(201);
  expect(b.data).toEqual(a.data);
  expect(a.data).toEqual({ id: 1, to: 'mira', cents: 500 });
  expect(money()).toBe(1500);
});
test('two equal transfers with different keys both happen', async () => {
  await send('k1', { to: 'mira', cents: 500 });
  await send('k2', { to: 'mira', cents: 500 });
  expect(money()).toBe(1000);
});
test('a key used again for something else is refused', async () => {
  await send('k1', { to: 'mira', cents: 500 });
  expect((await send('k1', { to: 'mira', cents: 900 })).status).toBe(422);
  expect(money()).toBe(1500);
});
test('too little money gives 409 and records no transfer', async () => {
  expect((await send('k9', { to: 'mira', cents: 5000 })).status).toBe(409);
  expect(db('select * from transfers')).toHaveLength(0);
  expect(money()).toBe(2000);
});
== hint
Look the key up first. If it's there, compare the body you stored with this one, and send the stored reply.
== hint
Store the body and the reply as text with `JSON.stringify`.
== hint
Wrap the money, the transfer and the key in `db.exec('begin')` and `db.exec('commit')`, with `rollback` when there isn't enough.
== why
Here one Node process runs each request from start to finish without pausing, so two copies can't interleave. With several servers they can. Then the unique primary key on `keys.key` saves you: the second insert fails, your code rolls that transaction back, and no money moves twice.
@end

## Old news arrives late

Repeats have a cousin, **disorder**. A retried "address is Oak Street" can arrive after the newer "address is Elm Street". Setting an address is idempotent, and applying the old one would still put the wrong value back.

@pic The older message lands last
<svg viewBox="0 0 460 160">
  <text class="start soft" x="10" y="30">sent</text>
  <rect class="box" x="80" y="10" width="150" height="34" rx="6"/>
  <text x="155" y="33">v1: Oak</text>
  <rect class="main" x="250" y="10" width="150" height="34" rx="6"/>
  <text x="325" y="33">v2: Elm</text>
  <text class="start soft" x="10" y="140">arrives</text>
  <rect class="main" x="80" y="118" width="150" height="34" rx="6"/>
  <text x="155" y="141">v2: Elm</text>
  <rect class="bad" x="250" y="118" width="150" height="34" rx="6"/>
  <text x="325" y="141">v1: Oak</text>
  <path class="open" d="M155 44l170 74M325 44l-170 74"/>
</svg>
== alt
Version 1 with Oak is sent before version 2 with Elm, but arrives after it.
== note
A version number that grows with each change settles it: apply only what's newer than what you hold.
@end

@code js Ignore old news
`apply(store, event)` gets events `{ id, version, value }`. `store` is a `Map` from id to `{ version, value }`. Apply an event only if it's newer. A deletion has `value` `null`, and it must stay remembered, so that an older update can't bring the item back.
== starter
function apply(store, event) {
  store.set(event.id, { version: event.version, value: event.value });
}
== solution
function apply(store, event) {
  const current = store.get(event.id);
  if (current === undefined || event.version > current.version) {
    store.set(event.id, { version: event.version, value: event.value });
  }
}
== tests
const s = new Map();
const ev = (version, value) => ({ id: "a", version, value });
apply(s, ev(1, "Oak"));
apply(s, ev(3, "Elm"));
apply(s, ev(2, "Ash"));
check("an older event is ignored", s.get("a"), { version: 3, value: "Elm" });
apply(s, ev(3, "Elm"));
check("a repeat changes nothing", s.get("a"), { version: 3, value: "Elm" });
apply(s, ev(5, null));
apply(s, ev(4, "Yew"));
check("a deleted item stays deleted", s.get("a"), { version: 5, value: null });
== hint
Look up what you hold for this id. There may be nothing.
== hint
Keep the deletion as an entry with `value: null`. If you remove the entry, you lose the version to compare with.
== wrong
function apply(store, event) {
  const current = store.get(event.id);
  if (current && event.version <= current.version) return;
  if (event.value === null) store.delete(event.id);
  else store.set(event.id, { version: event.version, value: event.value });
}
== why
That remembered deletion is called a **tombstone**. Without it, version 4 arrives, finds nothing, and looks brand new.
@end

@open Your payment API stores idempotency keys. Decide where they live and how long you keep them, and say what breaks if you choose too short or forget a detail.
== model
They go in the same database as the payments, in a table with a unique constraint on (customer, key), so the key and the effect commit together and two customers can't collide. Each row holds a fingerprint of the parameters, a state (running or finished), the reply's status and body, and a creation time. I keep them well beyond the longest retry anyone will make: at least 24 hours for interactive clients, several days if a queue may redeliver after an outage. A scheduled job deletes old rows. Too short, and a retry after deletion is treated as new and charges again. A "running" row whose server died needs a rule too, such as asking the provider about the same key before deciding.
== rubric
- Key and effect are committed together, in durable storage and not in memory
- Keys are unique per customer or client
- Stores the reply, and checks the parameters match
- Ties the retention time to how long retries can happen
- Says what happens to a request that was left half done
@end

@deep What Kafka's "exactly once" covers
Kafka has an **idempotent producer**: the broker drops a batch it has already stored, so a producer's retry adds no duplicate to the log. It also has **transactions**, so a program can read from one topic, write to another and record its offsets all together or not at all. That gives exactly-once effect **inside Kafka**.

An email sent or a card charged while processing is outside it, and still needs a key.

Stripe's API is a public example of keys done in full. It saves the status code and body of the first request made with a key, **including a `500`**, and returns them for repeats. It errors if the parameters differ, and may remove keys once they're at least 24 hours old.
@end

@ask
? Why should the client make the key, and not the server?
The problem is a lost reply. If the server invented the key and the reply carrying it got lost, the client would have nothing to send with its retry.
? Is a random UUID good enough?
Yes. A version 4 UUID has 122 random bits, so two intentions won't get the same one by chance.
? Do I need keys for `PUT`?
Usually not, since repeating it does no harm. A version number is what you want there, to stop an old write replacing a newer one.
@end

@card When a request times out, what do you know about the work? :: Nothing. It may or may not have happened.
@card How do you get exactly-once effect? :: At-least-once delivery plus idempotent handling.
@card When is an idempotency key created? :: Once per intention, before the first attempt. Every retry sends the same one.
