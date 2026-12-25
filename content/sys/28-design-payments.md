---
title: Design: payments
goal: Design charging so that money is never lost or taken twice.
min: 40
needs: sys/delivery, sys/transactions, sys/reliability
---
Fernway rents out cabins. So far guests have paid hosts by bank transfer, and the founder says: **"Let guests pay on the site."**

This is a whole design interview. At each stage you decide first, and then you read the reasoning. Start where the method starts, with what the system has to promise.

@sort Sort what you've heard in the first meeting.
== buckets
Must always hold, even if we have to refuse or wait
May be late or approximate
Not something our system should do at all
== items
1 A guest is never charged twice for one booking | This is money taken from a person. No amount of speed makes up for it.
1 No booking is confirmed unless the money was taken | Otherwise a host gives away a week for nothing.
1 Every cent can be traced to the booking it came from | When a host asks where their money is, "we're not sure" isn't an answer.
2 The receipt email arrives within a minute | Ten minutes is annoying and harms nobody.
2 The founder's revenue chart is up to date | An hour old is fine for a chart.
3 Keeping guests' card numbers in our database | A payment provider exists to hold them. Holding them yourself brings strict security rules and a large risk.
== why
The first bucket decides the design. Where those three are at stake, you'll choose to wait or to refuse rather than guess.
@end

## The scope and the numbers

You agree this scope aloud. A guest pays for a booking by card, through a **payment provider** (a company such as Stripe or Adyen that talks to the banks for you). Refunds are possible. Currency exchange and the payouts to hosts are **non-goals**: things you say you won't design today.

Assume 40,000 bookings a day. A day has about 86,400 seconds, so that's about 0.5 payments a second. Assume a busy evening is 20 times the average, which gives about 10 a second.

One relational database can write that many rows with plenty to spare. So the hard part of this design isn't size. It's staying correct when a call fails halfway, and every decision below is about that.

@why Refuse rather than guess
Many systems in this course keep answering during a failure and tidy up later. A payment system gives some of that up. A guest who sees "we're checking your payment" for a minute is mildly unhappy. A guest charged twice phones their bank.

The price is real: some requests end without a yes or a no, and you have to build the machinery that finds out later.
@end

## How money is stored

@predict py The first prototype keeps prices as decimal numbers. What does this print?
print(0.10 + 0.20 == 0.30)
print(int(4.35 * 100))
== options
True\n435
False\n435
False\n434
== output
False
434
== why
A `float` stores a number in binary, and most decimal fractions have no exact binary form. The stored value of `4.35` is a tiny bit under 4.35, so a hundred times it is a tiny bit under 435, and `int` cuts off everything after the point. One cent is gone without any error.
@end

@rule How to store an amount
1. Store a **whole number of minor units**: the smallest unit of the currency. 4.35 US dollars is `435`.
2. Store the **currency code** beside every amount, such as `USD`.
3. Don't assume there are 100 minor units. The Japanese yen has none, so 500 yen is `500`, and the Kuwaiti dinar has 1,000.
4. When a split doesn't divide evenly, such as a 12% fee, round **once**, and give the other side whatever is left, so the parts add up to the whole.
@end

The card itself never reaches you. The page shows input fields that belong to the provider, the card number goes from the browser straight to them, and your server receives a **token**: a stand-in string such as `pm_8Kd2` that means "that card" and is useless to a thief.

## The API and the record

The page calls one endpoint:

```
POST /bookings/b_52/payment
{ "method": "pm_8Kd2" }
```

The amount isn't in the request. Your server looks it up from the booking, because anything sent by a browser can be edited by the person using it.

Before your server calls the provider, it inserts a `payments` row in the state `pending` and commits. If the process dies during the call, that row is your only evidence that money may have moved.

@quiz You call the provider. After 10 seconds there's still no answer and your timeout fires. What do you write in the row?
- `failed` | The request may have arrived and the charge may have gone through, with only the reply lost. If you write `failed`, the guest tries again and can pay twice.
- `succeeded` | You have no evidence of that either. The host would be promised money that may not exist.
+ `unknown` | Right. A timeout tells you that you didn't hear back, and nothing else. The state has to be able to say so.
- Delete the row and let the guest start over | Then nothing remains to compare with the provider's records, and a real charge has no booking.

@end

@rule The states of a payment
| From | May move to | When |
|---|---|---|
| `created` | `pending` | we're about to call the provider |
| `pending` | `succeeded`, `failed` | the provider gives a clear answer |
| `pending` | `unknown` | timeout, dropped connection, or a server error from the provider |
| `unknown` | `succeeded`, `failed` | we find out later |

`succeeded` and `failed` are final. A refund is new money moving the other way, so it gets its own record and doesn't change this one.
@end

News about a payment can arrive late, twice or in the wrong order. Your code decides what each piece of news is allowed to do.

@code py Apply news to a payment
`move(state, news)` returns a pair: the state afterwards, and a word for what happened.
`"moved"`: the table allows it. `"repeat"`: the news equals the state. `"conflict"`: the state is final and the news is the **other** final answer. `"stale"`: anything else. Only `"moved"` changes the state.
== starter
ALLOWED = {
    "created": {"pending"},
    "pending": {"succeeded", "failed", "unknown"},
    "unknown": {"succeeded", "failed"},
    "succeeded": set(),
    "failed": set(),
}

def move(state, news):
    return news, "moved"
== solution
ALLOWED = {
    "created": {"pending"},
    "pending": {"succeeded", "failed", "unknown"},
    "unknown": {"succeeded", "failed"},
    "succeeded": set(),
    "failed": set(),
}
FINAL = {"succeeded", "failed"}

def move(state, news):
    if news == state:
        return state, "repeat"
    if news in ALLOWED[state]:
        return news, "moved"
    if state in FINAL and news in FINAL:
        return state, "conflict"
    return state, "stale"
== tests
check("an answer arrives", move("pending", "succeeded"), ("succeeded", "moved"))
check("a timeout", move("pending", "unknown"), ("unknown", "moved"))
check("found out later", move("unknown", "failed"), ("failed", "moved"))
check("the same news twice", move("succeeded", "succeeded"), ("succeeded", "repeat"))
check("a slow timeout handler runs after the answer", move("succeeded", "unknown"), ("succeeded", "stale"))
check("an old 'pending' arrives late", move("failed", "pending"), ("failed", "stale"))
check("two final answers disagree", move("succeeded", "failed"), ("succeeded", "conflict"))
check("and the other way round", move("failed", "succeeded"), ("failed", "conflict"))
check("a step can't be skipped", move("created", "succeeded"), ("created", "stale"))
== wrong
ALLOWED = {"created": {"pending"}, "pending": {"succeeded", "failed", "unknown"}, "unknown": {"succeeded", "failed"}, "succeeded": set(), "failed": set()}

def move(state, news):
    if news == state:
        return state, "repeat"
    if news in ALLOWED[state]:
        return news, "moved"
    return state, "stale"
== hint
Check the cases in an order: same as now, then allowed, then the two ways of refusing.
== hint
A conflict needs both `state` and `news` to be one of `succeeded` and `failed`, and to differ. You've already returned if they're equal.
== why
A conflict means your records and the provider's disagree, so a person should look at it. A stale message is ordinary and can be ignored. Keeping the two apart stops real problems hiding among harmless ones.
@end

## Asking the provider safely

A network call can be lost on the way out or on the way back, so you'll sometimes send the same charge again. Providers accept an **idempotency key** with a request: a string that names one intention. A second request with the same key gets the first result back and charges nothing.

@quiz What do you send as the key for this charge?
- A new random id each time the code calls the provider | Then a retry looks like a new charge, which is exactly what the key is there to prevent.
+ The id of our `payments` row, saved before the call | Right. Every retry of this intention can read the same id from the database, even after a crash.
- A hash of the guest, the card token and the amount | A guest who books the same cabin at the same price next month would get last month's answer and no charge.
- The time of the request | A retry happens at a different time, so it gets a different key.

@end

The browser needs protection too. A double click or a page reload must not create two rows, so allow only one payment that isn't `failed` for each booking. A unique index over the rows that aren't failed does it.

Keys don't last for ever. Stripe, for one, may remove a key once it's at least 24 hours old, and a request that reuses it then counts as new. So retry with the same key soon, and for an old `unknown` payment **ask** the provider what happened instead of sending the charge again.

## The ledger

A `balance` column that you add to and subtract from tells you a total and nothing about how it got there. Accounting solved this long ago with **double entry**: each movement of money is written as two or more lines that add up to zero.

Say a guest pays 300.00 dollars and Fernway keeps 12%:

| Transaction | Account | Change in cents |
|---|---|---|
| t1 | held at the provider | +30000 |
| t1 | owed to host Ines | -26400 |
| t1 | Fernway's fee | -3600 |

Read a plus as "money arrived here" and a minus as "this is where it's owed or earned". The three lines sum to zero, so no cent appeared from nowhere and none vanished.

@why Why lines are only ever added
If a line could be edited, a wrong balance would leave no trace of when it went wrong. With an append-only ledger, a mistake is fixed by writing a new transaction that reverses it, and both stay visible. Anyone can recompute every balance from the start and explain it. That history is your **audit trail**: the record of what happened, when, and why.

The cost is that a balance is a sum over many rows. Large systems keep a running total as a cache, and can rebuild it from the lines.
@end

@code py A ledger that refuses to lose money
`post(ledger, tx_id, lines)` appends one transaction. `lines` is a list of `(account, cents)`. Raise `ValueError` and change **nothing** if there are fewer than two lines, if an amount isn't an `int`, if the amounts don't sum to zero, or if `tx_id` is already in the ledger. `balance(ledger, account)` sums that account.
== starter
def post(ledger, tx_id, lines):
    for account, cents in lines:
        ledger.append((tx_id, account, cents))

def balance(ledger, account):
    return 0
== solution
def post(ledger, tx_id, lines):
    if len(lines) < 2:
        raise ValueError("a transaction needs two lines or more")
    if any(type(cents) is not int for _, cents in lines):
        raise ValueError("amounts are whole numbers of cents")
    if sum(cents for _, cents in lines) != 0:
        raise ValueError("the lines must sum to zero")
    if any(row[0] == tx_id for row in ledger):
        raise ValueError("already posted")
    for account, cents in lines:
        ledger.append((tx_id, account, cents))

def balance(ledger, account):
    return sum(cents for _, a, cents in ledger if a == account)
== tests
def refused(ledger, tx_id, lines):
    before = list(ledger)
    try:
        post(ledger, tx_id, lines)
    except ValueError:
        return ledger == before
    return False

book = []
post(book, "t1", [("provider", 30000), ("ines", -26400), ("fees", -3600)])
check("three lines are written", len(book), 3)
check("the host's balance", balance(book, "ines"), -26400)
post(book, "t2", [("provider", -30000), ("ines", 26400), ("fees", 3600)])
check("a refund is new lines, and the balance returns to zero", (balance(book, "ines"), len(book)), (0, 6))
check("lines that don't sum to zero", refused(book, "t3", [("provider", 100), ("ines", -99)]), True)
check("a float amount", refused(book, "t4", [("provider", 1.5), ("ines", -1.5)]), True)
check("a single line", refused(book, "t5", [("provider", 0)]), True)
check("the same transaction again", refused(book, "t1", [("provider", 1), ("ines", -1)]), True)
== wrong
def post(ledger, tx_id, lines):
    total = 0
    for account, cents in lines:
        ledger.append((tx_id, account, cents))
        total += cents
    if total != 0 or len(lines) < 2 or any(type(c) is not int for _, c in lines):
        raise ValueError("bad")

def balance(ledger, account):
    return sum(cents for _, a, cents in ledger if a == account)
== hint
Do all the checking first, and only then start appending.
== hint
`type(cents) is not int` catches floats. A transaction was already posted if any row's first item is `tx_id`.
== why
Checking everything before writing anything is what a database transaction and its constraints do for you. In a real system the rows go in one transaction, and a unique constraint stops a second posting even when two requests arrive together.
@end

## Hearing back

For an `unknown` payment, somebody has to tell you the outcome. Providers send a **webhook**: an HTTP request from their server to an address on yours. Anyone can find that address, so each message carries a signature made with a secret the two of you share (an HMAC, a fingerprint that needs the secret to compute). Expect the same news more than once and in any order: Stripe, for example, retries for up to three days and promises no order. Keep the handler quick, since providers want a fast `200`, and send slow work such as email to a queue.

@web api Handle the provider's news once
`POST /webhooks/provider` gets `{"id", "type", "payment"}`, where `type` is `payment.succeeded` or `payment.failed`. The header `x-signature` looks like `t=1700000000,v1=ab12…`: `v1` is the HMAC-SHA256, in hex, of `t`, a dot and the **raw** body. Reply `400` if the signature is wrong or `t` is more than 300 seconds from now, and `200` otherwise. A payment may move only from `pending` or `unknown`. When it becomes `succeeded`, write the ledger lines from `linesFor`, exactly once, however many messages say so.
== file server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { linesFor } from './money.js';

const app = express();
app.use(express.json());

app.post('/webhooks/provider', (req, res) => {
  const event = req.body;
  const state = event.type === 'payment.succeeded' ? 'succeeded' : 'failed';
  db.prepare('update payments set state = ? where id = ?').run(state, event.payment);
  res.json({ received: true });
});

app.listen(3000);
== lock .env
PROVIDER_SECRET=whsec_practice_only
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table payments (id text primary key, state text not null, cents integer not null);
  create table events (id text primary key);
  create table ledger (id integer primary key, payment text not null, account text not null, cents integer not null);
  insert into payments values ('pay_1', 'unknown', 30000), ('pay_2', 'pending', 12000);
`);
== lock money.js
// The lines to write when a payment of `cents` succeeds. They sum to zero.
export function linesFor(cents) {
  const fee = Math.floor((cents * 12) / 100);
  return [['provider', cents], ['host', -(cents - fee)], ['fees', -fee]];
}
== lock sign.js
import { createHmac } from 'node:crypto';

// What the payment provider does on its side.
export function sign(body, secret, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
}
== solve server.js
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { linesFor } from './money.js';

const app = express();

function genuine(header, body) {
  const [, t, v1] = /^t=(\d+),v1=([0-9a-f]+)$/.exec(header ?? '') ?? [];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const given = Buffer.from(v1, 'hex');
  const expected = createHmac('sha256', process.env.PROVIDER_SECRET).update(`${t}.${body}`).digest();
  return given.length === expected.length && timingSafeEqual(given, expected);
}

app.post('/webhooks/provider', express.raw({ type: 'application/json' }), (req, res) => {
  const body = req.body.toString();
  if (!genuine(req.get('x-signature'), body)) return res.status(400).json({ error: 'Bad signature' });

  const event = JSON.parse(body);
  const state = event.type === 'payment.succeeded' ? 'succeeded' : 'failed';
  db.exec('begin');
  try {
    const fresh = db.prepare('insert or ignore into events (id) values (?)').run(event.id);
    if (fresh.changes) {
      const moved = db
        .prepare("update payments set state = ? where id = ? and state in ('pending', 'unknown')")
        .run(state, event.payment);
      if (moved.changes && state === 'succeeded') {
        const { cents } = db.prepare('select cents from payments where id = ?').get(event.payment);
        const add = db.prepare('insert into ledger (payment, account, cents) values (?, ?, ?)');
        for (const [account, amount] of linesFor(cents)) add.run(event.payment, account, amount);
      }
    }
    db.exec('commit');
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | skipping repeated event ids, but not checking the payment's state
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { linesFor } from './money.js';

const app = express();

function genuine(header, body) {
  const [, t, v1] = /^t=(\d+),v1=([0-9a-f]+)$/.exec(header ?? '') ?? [];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const given = Buffer.from(v1, 'hex');
  const expected = createHmac('sha256', process.env.PROVIDER_SECRET).update(`${t}.${body}`).digest();
  return given.length === expected.length && timingSafeEqual(given, expected);
}

app.post('/webhooks/provider', express.raw({ type: 'application/json' }), (req, res) => {
  const body = req.body.toString();
  if (!genuine(req.get('x-signature'), body)) return res.status(400).end();
  const event = JSON.parse(body);
  const state = event.type === 'payment.succeeded' ? 'succeeded' : 'failed';
  const fresh = db.prepare('insert or ignore into events (id) values (?)').run(event.id);
  if (fresh.changes) {
    db.prepare('update payments set state = ? where id = ?').run(state, event.payment);
    if (state === 'succeeded') {
      const { cents } = db.prepare('select cents from payments where id = ?').get(event.payment);
      const add = db.prepare('insert into ledger (payment, account, cents) values (?, ?, ?)');
      for (const [account, amount] of linesFor(cents)) add.run(event.payment, account, amount);
    }
  }
  res.json({ received: true });
});

app.listen(3000);
== wrong server.js | accepting a correctly signed message of any age
import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { linesFor } from './money.js';

const app = express();

function genuine(header, body) {
  const [, t, v1] = /^t=(\d+),v1=([0-9a-f]+)$/.exec(header ?? '') ?? [];
  if (!t) return false;
  const given = Buffer.from(v1, 'hex');
  const expected = createHmac('sha256', process.env.PROVIDER_SECRET).update(`${t}.${body}`).digest();
  return given.length === expected.length && timingSafeEqual(given, expected);
}

app.post('/webhooks/provider', express.raw({ type: 'application/json' }), (req, res) => {
  const body = req.body.toString();
  if (!genuine(req.get('x-signature'), body)) return res.status(400).end();
  const event = JSON.parse(body);
  const state = event.type === 'payment.succeeded' ? 'succeeded' : 'failed';
  const moved = db
    .prepare("update payments set state = ? where id = ? and state in ('pending', 'unknown')")
    .run(state, event.payment);
  if (moved.changes && state === 'succeeded') {
    const { cents } = db.prepare('select cents from payments where id = ?').get(event.payment);
    const add = db.prepare('insert into ledger (payment, account, cents) values (?, ?, ?)');
    for (const [account, amount] of linesFor(cents)) add.run(event.payment, account, amount);
  }
  res.json({ received: true });
});

app.listen(3000);
== tests
const news = (id, type = 'payment.succeeded', payment = 'pay_1') => `{ "id": "${id}", "type": "${type}", "payment": "${payment}" }`;
const send = (body, t, secret = 'whsec_practice_only') =>
  api.post('/webhooks/provider', body, { 'content-type': 'application/json', 'x-signature': load('sign.js').sign(body, secret, t) });
const state = (id = 'pay_1') => db('select state from payments where id = ?', id)[0].state;
const lines = () => db('select count(*) as n, coalesce(sum(cents), 0) as total from ledger')[0];
test('a signed success settles the payment and writes balanced lines', async () => {
  expect((await send(news('evt_1'))).status).toBe(200);
  expect(state()).toBe('succeeded');
  expect(lines()).toEqual({ n: 3, total: 0 });
});
test('a wrong signature gets 400 and changes nothing', async () => {
  expect((await send(news('evt_1'), undefined, 'guess')).status).toBe(400);
  expect(state()).toBe('unknown');
  expect(lines().n).toBe(0);
});
test('an hour-old message is refused', async () => {
  expect((await send(news('evt_1'), Math.floor(Date.now() / 1000) - 3600)).status).toBe(400);
  expect(state()).toBe('unknown');
});
test('the same message twice writes the lines once', async () => {
  await send(news('evt_1'));
  expect((await send(news('evt_1'))).status).toBe(200);
  expect(lines().n).toBe(3);
});
test('two different messages about one success write the lines once', async () => {
  await send(news('evt_1'));
  await send(news('evt_2'));
  expect(lines().n).toBe(3);
});
test('a late failure does not undo a success', async () => {
  await send(news('evt_1'));
  expect((await send(news('evt_0', 'payment.failed'))).status).toBe(200);
  expect(state()).toBe('succeeded');
});
test('a failed payment writes no lines', async () => {
  await send(news('evt_3', 'payment.failed', 'pay_2'));
  expect(state('pay_2')).toBe('failed');
  expect(lines().n).toBe(0);
});
== hint
You need the bytes as they were sent, so use `express.raw({ type: 'application/json' })` on this route and remove `express.json()`. Turning a parsed object back into text can change spaces.
== hint
Split the header into `t` and `v1`. Compute the HMAC of `` `${t}.${body}` `` yourself and compare with `timingSafeEqual`.
== hint
Two guards work together: record the event id with `insert or ignore`, and put `state in ('pending', 'unknown')` in the `where` of the update. Write ledger lines only if that update changed a row, all inside `begin` and `commit`.
== why
The event id stops one message being handled twice. The state condition stops two messages about one fact from paying a host twice. The transaction means a crash leaves everything done or nothing done, and the provider, getting no `200`, sends the message again.
@end

## Checking against the provider

A webhook can be lost for longer than the provider keeps retrying, and your code can have bugs. So once a day you fetch the provider's report of every charge and compare it with your own records. This is **reconciliation**, and it catches what the rest of the design missed.

@code py Reconcile two lists
`ours` and `theirs` are dicts from payment id to cents, holding successful charges only. Return a dict with three sorted lists of ids: `"only_ours"`, `"only_theirs"` and `"amount"` (in both, with different amounts).
== starter
def reconcile(ours, theirs):
    return {"only_ours": [], "only_theirs": [], "amount": []}
== solution
def reconcile(ours, theirs):
    return {
        "only_ours": sorted(set(ours) - set(theirs)),
        "only_theirs": sorted(set(theirs) - set(ours)),
        "amount": sorted(k for k in set(ours) & set(theirs) if ours[k] != theirs[k]),
    }
== tests
check("all agree", reconcile({"p1": 500}, {"p1": 500}), {"only_ours": [], "only_theirs": [], "amount": []})
check("one of each problem", reconcile({"p1": 500, "p2": 900, "p3": 70}, {"p2": 950, "p3": 70, "p9": 100}), {"only_ours": ["p1"], "only_theirs": ["p9"], "amount": ["p2"]})
check("sorted", reconcile({"b": 1, "a": 1}, {}), {"only_ours": ["a", "b"], "only_theirs": [], "amount": []})
== wrong
def reconcile(ours, theirs):
    return {
        "only_ours": sorted(set(ours) - set(theirs)),
        "only_theirs": [],
        "amount": sorted(k for k in ours if ours.get(k) != theirs.get(k) and k in theirs),
    }
== hint
The keys of a dict can be treated as a set: `set(ours) - set(theirs)` gives the ids that only you have.
== why
Each list means something different. `only_theirs` is money taken with no record, so a guest may have paid for nothing. `only_ours` is a booking you think is paid and isn't. An amount difference is usually a rounding or currency bug.
@end

## One request, all the way through

The whole design is small: stateless app servers, one relational database with `payments`, `events` and `ledger`, the provider, and a daily reconciliation job. Now follow the unlucky case through it.

@walk text A charge times out, then the webhook arrives
== step
| row Request: browser | app server
| booking b_52 = unpaid
Priya presses Pay. The browser sends the booking id and the card token. The server looks up the amount, 30000 cents.
== step
| row Request: browser | app server | database
| payment pay_81 = pending
The server inserts the row and commits. The unique rule on the booking means a second click can't make a second row.
== step
| row Request: browser | app server | database | provider
| ledger lines = 0
It calls the provider with the key `pay_81` and a timeout of 10 seconds.
== step
| row Request: browser | app server
| payment pay_81 = unknown
| ask: The provider did charge, and the reply was lost. What does Priya's browser get? :: "we're checking your payment" | "payment failed, try again" | "booking confirmed"
No answer comes. The server writes `unknown` and replies `202 Accepted`. The page says the payment is being checked, and offers no second Pay button.
== step
| row Request: provider | webhook endpoint
Forty seconds later the provider sends `payment.succeeded` for `pay_81`. The endpoint checks the signature and the age of the message.
== step
| row Request: provider | webhook endpoint | database
| payment pay_81 = succeeded
| booking b_52 = paid
| ledger lines = 3
In **one transaction** it records the event id, moves the payment, marks the booking paid and writes the three ledger lines.
== step
| row Request: page | app server | database
The page asks for the booking again and now shows it as confirmed. The receipt email goes through an outbox and a queue, because it may be late.
== step
| row Request: job | provider report | database
That night, reconciliation finds `pay_81` on both sides with 30000 cents. Had the webhook never come, this job, or a job that asks the provider about old `unknown` rows, would have settled it.
@end

## Surviving a lost zone

A **zone** is one data centre among several in a region. The founder now asks that payments keep working if one goes dark. In the simulator below, the capacities (500 requests a second per app server, 3,000 reads a second per database replica) are teaching assumptions, and its traffic is far above Fernway's.

@design never-down Payments, never down
Losing a data centre must not stop anyone paying. Find the cheapest plan that survives it.
== why
To survive a zone, what's left has to carry the whole load, so you pay for capacity that sits idle on a good day. The simulator only measures uptime. For money you'd also copy each commit to the second zone **before** answering (synchronous replication), so a failover can't forget a payment you confirmed. That makes each write a little slower.
@end

@chat The review: "the payment timed out"
Oren reviews your design. He has cleaned up after a double charge before.
== goal
6
== script
[a] Oren: The provider times out. Walk me through what happens next.
> We retry the charge, with a new request id so it isn't confused with the first. -> double (-3) A new id is a new charge.
> We mark it unknown, retry with the same key, and if we still don't know, we wait for the webhook or ask them. -> b (3) Nothing is guessed, and every path ends in a fact.
> We mark it failed and let the guest try again. -> double (-2) You don't know that it failed.
[double] Oren: Then the guest's bank statement shows two charges. What in your design stops that?
> Nothing yet. A timeout has to mean unknown, and retries must reuse the payment id as the key. -> b (1) A clear correction.
> The provider is very reliable, so it almost never happens. -> no (-2)
[b] Oren: It's now two days later and the payment is still unknown. Do you resend the charge with the same key?
> Yes, the key makes it safe. -> old (-1) Keys can be removed after a while, and then the same key makes a new charge.
> No. The key may have expired, so we ask the provider for the payment's status, and alert a person if that fails too. -> c (3) You know where the protection ends.
[old] Oren: Stripe only promises to keep a key for 24 hours. What then?
> Then for anything old we look it up instead of sending it again. -> c (1) Right.
[c] Oren: Last one. A developer says the ledger is slow and wants a balance column that we update directly.
> Fine, a column is simpler. -> no (-2) And when it's wrong, how would you find out why?
> Keep the ledger as the truth. A cached total is fine if we can rebuild it from the lines and check it. -> yes (2) Speed without giving up the history.
END Approved. Oren asked you to add an alert on payments that stay unknown for more than ten minutes.
[yes] Oren: Good. Add an alert on payments stuck in unknown, and I'll sign it off.
END Approved. You kept the difference between "failed" and "don't know" all the way through.
[no] Oren: I can't approve this one. In payments, "probably" costs real people money.
END Not approved yet. Look again at what a timeout proves and at what a ledger is for.
== debrief
The questions worth asking of any money design: what do you know after a timeout, what stops a repeat, and how would you find a mistake a month later?
@end

@deep Charging is often two steps
Many providers let you **authorise** a card first, which reserves the money, and **capture** it later, which takes it. A rental site might authorise at booking and capture at check-in. Each step needs its own idempotency key and its own states, and an authorisation that is never captured expires.

A real ledger also has to cope with the provider's fees, chargebacks (the bank takes money back after a complaint) and several currencies. Each currency must sum to zero on its own: adding yen to dollars means nothing.
@end

@ask
? Why not wrap the provider call and the database write in one transaction?
A database transaction covers the database only. A rollback can't undo a charge that another company has made. That's why you commit the intention first, call, and then record the answer.
? Should the guest wait while all this happens?
Usually the answer arrives in a second or two and they see it directly. The `unknown` path is for the rare slow case, and it has to work because nobody is watching when it runs.
? Is a queue needed between the app and the provider?
Not at 10 payments a second if the guest is waiting for the answer. A queue helps when charges happen with nobody waiting, such as monthly renewals.
@end

@card What does a timeout from a payment provider tell you? :: Only that you didn't hear back. The charge may have happened, so the state is unknown.
@card How is money stored? :: A whole number of the currency's smallest unit, with the currency code. Never a float.
@card Why keep a ledger instead of a balance column? :: Lines that are only added and sum to zero can be checked and explained. A changed number can't.
@card What is reconciliation for? :: Comparing your records with the provider's finds what lost messages and bugs let through.
