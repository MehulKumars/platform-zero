---
title: Delivery and idempotency
goal: Make a repeated request or message harmless.
min: 30
needs: sys/queues, sys/transactions
---
Your shop's server asks a payment company to charge a card 40 euros. It waits five seconds. No reply.

@quiz What do you know about the charge?
- It failed, so try again | A missing reply doesn't show that. The company may have charged the card, and the answer got lost on the way back.
- It worked, so ship the order | It may never have arrived at all.
+ Nothing: it may or may not have happened | Right. A lost request and a lost reply look the same from your side.
@end

@viz Three failures that look the same from your side
Watch what the shop can see in each case, compared with what happened.
== draw
g = lambda **kw: graph([("shop", "bank")], at={"shop": (0, 0), "bank": (3, 0)}, directed=True, **kw)
show(g(bad="bank"), table({"shop sees": "no reply", "card charged?": "no"}, name="case 1"), note="**The request is lost.** The bank never heard of it.")
show(g(bad="bank"), table({"shop sees": "no reply", "card charged?": "no, or half done"}, name="case 2"), note="**The bank crashes while working.** Whether the money moved depends on how far it got.")
show(g(ok="bank"), table({"shop sees": "no reply", "card charged?": "yes"}, name="case 3"), note="**The reply is lost.** Everything worked, and the shop can't tell. No clever protocol removes this, because any 'did you get it?' message can be lost too.")
@end

So the shop has two choices when it hears nothing: send again, or don't.

@rule The three delivery promises
| Promise | What the sender does | What can go wrong |
|---|---|---|
| **At most once** | sends, never repeats | the work may not happen |
| **At least once** | repeats until it gets an acknowledgement | the work may happen twice or more |
| **Exactly once** | would need to know what happened to a lost message | can't be promised by delivery alone |

What you can build is **exactly-once effect**: at-least-once delivery, plus a receiver that makes repeats change nothing.
@end

An operation with that property is **idempotent**: doing it twice leaves the same result as doing it once. Some operations have it by nature. "Set the address to 4 Pine Road" does. "Add 40 to the balance" doesn't.

@sort Which can be repeated safely as they stand?
== buckets
Idempotent
Not idempotent
== items
1 Set the order's status to shipped | The second time, it's already shipped, and stays so.
2 Add one to the number of likes | Each run adds another.
1 Delete the file with id 93 | After the first run it's gone. The second finds nothing to do.
2 Send the reminder email | The person gets two emails.
1 Add user 5 to the set of subscribers | A set holds each member once.
2 Append "user 5 paid" to a list | A list happily holds it twice.
2 Charge the card 40 euros | Two charges.
== why
**Set** and **delete** describe the end state, so repeating them arrives at the same place. **Add**, **send** and **charge** describe a change, so each repeat changes something again.
@end

HTTP has the same split built into its methods. The standard defines `PUT`, `DELETE`, `GET`, `HEAD`, `OPTIONS` and `TRACE` as idempotent: sending one twice is meant to have the same effect on the server as sending it once. `POST` and `PATCH` carry no such promise. That's a promise about what your handler **should** do, so a `DELETE` that removes "the newest comment" breaks it.

## The idempotency key

To make "charge 40 euros" safe to repeat, the receiver has to recognise a repeat. Comparing the contents doesn't work, because two real purchases can look identical. So the sender attaches a random name to each thing it **means** to do, the **idempotency key**.

@rule Idempotency keys
1. The client makes the key **once per intention**, before the first attempt. Every retry of that intention sends the same key.
2. The server stores the key under a **unique constraint**, in the same transaction as the effect.
3. It stores the result with it. A repeat gets the stored result back, and nothing is done again.
4. The same key with **different** parameters is an error: the client has a bug.
5. A repeat that arrives while the first is still running is told to try again later. It must not start the work a second time.
6. Keys are deleted after a stated time. Retries must happen within it.
@end

@quiz A "Pay" button sends a new random key on every click. The network is bad, and Femi clicks it three times. What happens?
- One charge, because the three requests have the same amount | The server compares keys, not amounts, and three keys mean three intentions.
+ Three charges | Right. Make the key when the checkout page is prepared, and send that same key with every click and every automatic retry.
- Two errors and one charge | Nothing marks these as related, so none is refused.
@end

## Check first, or insert first?

The obvious server code asks "have I seen this key?", and if not, does the work. Two copies of one request can arrive a millisecond apart.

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
| ask: A hasn't written anything yet. What does server B find when it looks for k7? :: nothing | the key | a lock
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

The fix is to turn the check and the claim into **one** step. `insert into keys ...` on a column with a unique constraint either succeeds or fails, and the database lets only one of two racing inserts succeed. So you insert first, and do the work only if your insert won.

## When the effect is outside your database

If the effect is a row in your own database, put the key and the row in one transaction and you're done. A card charge is at another company. Your transaction can't include it.

@walk py A crash between charging and recording
`charge` is the payment company. It remembers keys it has seen, as real providers do. `crash` pretends the server dies at the worst moment.
== code
charged = {}
done = set()
def charge(key, amount):
    charged[key] = amount
def handle(key, amount, crash=False):
    if key in done:
        return "already done"
    charge(key, amount)
    if crash:
        return "crashed"
    done.add(key)
    return "done"
print(handle("k7", 40, crash=True))
print(handle("k7", 40))
print(len(charged))
== step 12
| key = "k7"
The first delivery arrives. This run will die after charging.
== step 8
| charged = {"k7": 40}
The money has moved.
== step 9 10
| out: crashed
The server dies before writing anything down. Your database says nothing happened.
== step 13
| ask: The message is delivered again. Is k7 in done? :: no | yes
The retry arrives.
== step 8
It charges again, **with the same key**. The provider recognises `k7` and keeps one charge.
== step 11 12
| done = {"k7"}
| out: done
Now the record is written.
== step 14
| out: 1
One charge, although your code called `charge` twice.
@end

Two habits follow. Record that something is finished **after** it's finished, never before. And pass your key on to the outside service, so that its memory covers the gap yours can't.

@spot py A crash here means the customer gets their ticket email never. Which line is the mistake?
== code
def on_paid(event, db, mailer):
    if db.seen(event["id"]):  ~~ skipping finished events is right
        return
    db.mark_done(event["id"])  #!!
    mailer.send_ticket(event["email"], key=event["id"])  ~~ passing the key on is good practice
== why
The event is marked finished before the work. If the process dies between the two lines, the redelivery sees "done" and skips it. Swap them: a crash then causes a second call, and the key lets the mail service drop it.
@end

@code py Charge each event once
`handle(event)` gets payment events, sometimes more than once. Each has an `id`, a `user` and an `amount`. Call `charge(user, amount, key)` so that no event is lost if charging fails, and finished events aren't charged again. `done` stands for a table that survives restarts.
== starter
class Payments:
    def __init__(self, charge, done):
        self.charge = charge
        self.done = done

    def handle(self, event):
        self.charge(event["user"], event["amount"], None)
== solution
class Payments:
    def __init__(self, charge, done):
        self.charge = charge
        self.done = done

    def handle(self, event):
        if event["id"] in self.done:
            return
        self.charge(event["user"], event["amount"], event["id"])
        self.done.add(event["id"])
== tests
log = []
done = set()
pay = lambda user, amount, key: log.append((user, amount, key))
e = {"id": "e1", "user": "asha", "amount": 50}
Payments(pay, done).handle(e)
Payments(pay, done).handle(dict(e))
check("a repeat is ignored, even after a restart", log, [("asha", 50, "e1")])
Payments(pay, done).handle({"id": "e2", "user": "asha", "amount": 50})
check("a second, equal purchase counts", len(log), 2)
state = {"broken": True}
keys = []
def shaky(user, amount, key):
    keys.append(key)
    if state["broken"]:
        raise ConnectionError("down")
q = Payments(shaky, set())
try:
    q.handle(e)
except ConnectionError:
    pass
state["broken"] = False
q.handle(e)
check("a failed charge is tried again with the same key", keys, ["e1", "e1"])
== wrong
class Payments:
    def __init__(self, charge, done): self.charge, self.done = charge, done
    def handle(self, event):
        if event["id"] in self.done: return
        self.done.add(event["id"])
        self.charge(event["user"], event["amount"], event["id"])
== wrong
class Payments:
    def __init__(self, charge, done): self.charge, self.done = charge, set()
    def handle(self, event):
        if event["id"] in self.done: return
        self.charge(event["user"], event["amount"], event["id"])
        self.done.add(event["id"])
== hint
Remember the ids you've finished, in `self.done`.
== hint
If charging raises an error, the line after it doesn't run. Use that.
== why
The second wrong answer keeps the ids in the program's own memory. A restart forgets them, and a second server never had them.
@end

Now the whole rule, on your own server, where the effect **is** in your database.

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
Here one Node process runs each request from start to finish without pausing, so two copies can't interleave. With several servers they can. Then the unique primary key on `keys.key` saves you: the second insert fails, its transaction rolls back, and no money moves twice.
@end

## Messages that arrive late

Repeats have a cousin: **disorder**. A retried "address is Oak Street" can arrive after the newer "address is Elm Street". Applying it would put the old value back, although setting an address is idempotent. The fix is a version number that grows with each change: apply an event only if its version is higher than the one you hold.

@code py Ignore old news
`apply(store, event)` gets events `{"id": ..., "version": ..., "value": ...}`. `store` maps an id to `(version, value)`. Apply an event only if it's newer. A deletion has `value` `None`, and it must stay remembered, so that an older update can't bring the item back.
== starter
def apply(store, event):
    store[event["id"]] = (event["version"], event["value"])
== solution
def apply(store, event):
    current = store.get(event["id"])
    if current is None or event["version"] > current[0]:
        store[event["id"]] = (event["version"], event["value"])
== tests
s = {}
ev = lambda v, value: {"id": "a", "version": v, "value": value}
apply(s, ev(1, "Oak")); apply(s, ev(3, "Elm"))
apply(s, ev(2, "Ash"))
check("an older event is ignored", s["a"], (3, "Elm"))
apply(s, ev(3, "Elm"))
check("a repeat changes nothing", s["a"], (3, "Elm"))
apply(s, ev(5, None))
apply(s, ev(4, "Yew"))
check("a deleted item stays deleted", s["a"], (5, None))
== hint
Look up what you hold for this id. There may be nothing.
== hint
Keep the deletion as `(5, None)`. If you remove the entry, you lose the version you need to compare with.
== wrong
def apply(store, event):
    current = store.get(event["id"])
    if current is not None and event["version"] <= current[0]:
        return
    if event["value"] is None:
        store.pop(event["id"], None)
    else:
        store[event["id"]] = (event["version"], event["value"])
== why
That remembered deletion is called a **tombstone**. Without it, "version 4" arrives, finds nothing, and looks brand new.
@end

@open Your payment API stores idempotency keys. Decide where they live and how long you keep them, and say what breaks if you choose too short or forget a detail.
== model
They go in the same database as the payments, in a table with a unique constraint on (customer, key), so that the key and the effect commit together and two customers can't collide. Each row holds a fingerprint of the parameters, a state (running or finished), the status code and body of the reply, and a creation time. I keep them well beyond the longest retry anyone will make: at least 24 hours for interactive clients, several days if a queue may redeliver after an outage. A scheduled job deletes old rows. Too short, and a retry after deletion is treated as new and charges again. A "running" row whose server died needs a rule too, such as checking with the provider under the same key before deciding.
== rubric
- Key and effect are committed together, in durable storage rather than memory
- Uniqueness is scoped per customer or client
- Stores the reply, and checks the parameters match
- Gives a retention time tied to how long retries can happen
- Says what happens to a request that was left half done
@end

@deep What Kafka's "exactly once" covers
Kafka has an **idempotent producer**: the broker drops a batch it has already stored, so a producer's retry adds no duplicate to the log. It also has **transactions**, so a program can read from one topic, write results to another and record its offsets all together or not at all. That gives exactly-once effect **inside Kafka**. An email sent or a card charged while processing is outside it, and still needs a key.

Stripe's API is a public example of keys done in full. It saves the status code and body of the first request made with a key, **including a `500`**, and returns them for repeats. It compares the parameters and errors if they differ, and may remove keys once they're at least 24 hours old.
@end

@ask
? Why should the client make the key, and not the server?
The problem is a lost reply. If the server invented the key and the reply carrying it got lost, the client would have nothing to send with its retry.
? Is a random UUID good enough?
Yes. A version 4 UUID has 122 random bits, so two intentions won't get the same one by chance.
? Do I need keys for `PUT`?
Usually not, since repeating it does no harm. A version number or a condition is what you want there, to stop an old write replacing a newer one.
@end

@card When a request times out, what do you know about the work? :: Nothing. It may or may not have happened.
@card How do you get exactly-once effect? :: At-least-once delivery plus idempotent handling.
@card When is an idempotency key created? :: Once per intention, before the first attempt. Every retry sends the same one.
