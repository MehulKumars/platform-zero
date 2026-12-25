---
title: Integrations that don't break
goal: Sync with a system you don't control without losing or doubling anything.
min: 30
needs: work/http, sys/reliability
---
Your product has to send payments to the customer's finance system and read orders from it. It's old, its documentation is a PDF, and on Sundays it's sometimes away. You can't change it.

@quiz What do you ask **before** writing any code?
- "Is it REST or SOAP?" | You'll see that soon enough.
+ "Who can give me access, is there a test system, how many requests can it take, and who do I call when it's down?" | Right. Access can take weeks in large companies. Ask on day one.
- "Can you replace the system?" | They'd love to, too.
@end

Also ask when it's taken down for maintenance. Then find out how you can reach the data: an **API** (you ask over HTTP), a **webhook** (it calls you when something happens), files dropped in a folder, or a read-only copy of its database. A program that clicks through its screens comes last, because it breaks when a screen changes.

## A timeout tells you nothing

You send a payment and no answer arrives. Always set a **timeout**, a limit on how long you wait. But when it runs out, you don't know whether the payment happened.

@walk text Paying an invoice, then retrying
The same lost reply, without and with a key.
== step
| row your app: send pay 500
| row their ledger:
You send the request. They record the payment.
== step
| row their ledger: 500
The reply is lost on the way back. You see only a timeout.
| ask: You send the same request again. What's in their ledger? :: two payments of 500 | one payment of 500 | nothing
== step
| row their ledger: 500 | 500
To them it's a new request. The customer paid twice.
== step
| row their ledger:
| row saved replies:
Start again. This time you make up a unique **idempotency key** for this payment, say `inv-81`, and send it with the request.
== step
| row their ledger: 500
| row saved replies: inv-81
They record the payment and save their reply under the key. The reply gets lost again.
== step
| row their ledger: 500
You retry with the **same** key. They find it, send back the saved reply and don't pay again.
@end

@rule What you may send again
1. An operation is **idempotent** if doing it twice leaves the same result as once. Reading (`GET`) is meant to be. So are "set the status to paid" (`PUT`) and `DELETE`, if the system follows HTTP's rules.
2. "Create a payment" or "add 500" (`POST`) is not. Retry it only with an idempotency key that the server supports.
3. Retry timeouts, lost connections, `429 Too Many Requests` and temporary server errors such as `503`. A request that's wrong (`400`, `401`, `404`) stays wrong.
4. Wait longer each time: 1, 2, 4 seconds. This is **exponential backoff**. Add a random bit, called **jitter**, so that many clients don't return at the same instant.
5. If the reply has a `Retry-After` header, wait at least that long.
6. Stop after a few tries and record what failed.
@end

@why Why the client makes the key
Only the sender knows whether two identical requests are one payment sent twice or two payments of the same amount. So the sender names the intention, once, and reuses the name on every retry. The server has to store keys, and can't store them for ever. Stripe, for example, may remove a key once it's at least 24 hours old, and returns an error if a key comes back with different parameters.
@end

@code py Handle a payment once
`pay(store, ledger, key, amount)` adds `amount` to the list `ledger` and returns `{"id": n, "amount": amount}`, where `n` is the ledger's new length. `store` is a dictionary you keep. A repeated key returns the first reply and adds nothing. A repeated key with a **different** amount raises `ValueError`.
== starter
def pay(store, ledger, key, amount):
    ledger.append(amount)
    return {"id": len(ledger), "amount": amount}
== solution
def pay(store, ledger, key, amount):
    if key in store:
        if store[key]["amount"] != amount:
            raise ValueError("key reused for a different payment")
        return store[key]
    ledger.append(amount)
    store[key] = {"id": len(ledger), "amount": amount}
    return store[key]
== tests
s, l = {}, []
check("first call pays", pay(s, l, "k1", 500), {"id": 1, "amount": 500})
check("a retry gets the same reply", pay(s, l, "k1", 500), {"id": 1, "amount": 500})
check("and pays nothing more", l, [500])
check("a new key pays again", pay(s, l, "k2", 500), {"id": 2, "amount": 500})
check("a reused key with another amount is refused", raises(ValueError, pay, s, l, "k1", 900), True)
check("nothing was added by that", l, [500, 500])
== wrong
def pay(store, ledger, key, amount):
    if amount in ledger:
        return {"id": ledger.index(amount) + 1, "amount": amount}
    ledger.append(amount)
    return {"id": len(ledger), "amount": amount}
== hint
Look in `store` before touching the ledger.
== hint
Save the whole reply under the key, so you can compare the amount and return it unchanged.
== why
Matching on the amount would swallow real second payments. A real server also has to make "check the key and save it" one step, for example with a unique column in the database, or two requests arriving together both pay.
@end

@sort It's 02:00 and your sync got no good answer. What should the code do?
== buckets
Wait, then send it again
Stop and tell someone
Look first, then decide
== items
1 Reading page 3 of the invoices timed out | Reading changes nothing, so asking twice is safe.
1 "429 Too Many Requests" with "Retry-After: 30" | The server says it's fine to come back, and when. Wait at least 30 seconds.
1 A payment with an idempotency key got a 503 | The key lets the server recognise the second try, so it can't pay twice.
2 "401 Unauthorized" on every call since midnight | Your password or access key has expired or been replaced. Sending it a thousand times changes nothing and may lock the account.
2 "400: field currency is missing" | Your request is wrong. It'll be just as wrong in four seconds.
3 "Create a payment", sent without a key, timed out | It may have worked. Ask the payment system whether the payment exists before you send another.
== why
Two questions sort all of these. Could a second try succeed, or is the request itself wrong? And if the first one did work after all, does a second one do harm?
@end

## Reading long lists

Systems hand out long lists in pages. With **offset** paging you ask for "rows 100 to 199". If a row you've already read is deleted, the later rows shift up and you skip one. With **cursor** paging each page gives you a marker for "continue from here", which copes better with changes.

@code py Fetch every page
`fetch(cursor)` returns `{"items": [...], "next": cursor or None}`, starting with `None`. It may raise `Busy`. Then wait with `sleep(1)`, `sleep(2)`, `sleep(4)` and try the **same** page again, at most 4 tries per page. Then let the error through. Pages can overlap: return each item only once (by `id`), in order.
== starter
class Busy(Exception):
    pass

def fetch_all(fetch, sleep):
    page = fetch(None)
    return page["items"]
== solution
class Busy(Exception):
    pass

def fetch_all(fetch, sleep):
    items, seen, cursor = [], set(), None
    while True:
        for attempt in range(4):
            try:
                page = fetch(cursor)
                break
            except Busy:
                if attempt == 3:
                    raise
                sleep(2 ** attempt)
        for item in page["items"]:
            if item["id"] not in seen:
                seen.add(item["id"])
                items.append(item)
        cursor = page["next"]
        if cursor is None:
            return items
== tests
P = {None: ([1, 2], "b"), "b": ([2, 3], "c"), "c": ([4], None)}
def server(fail_at=(), times=0):
    left = {k: times for k in fail_at}
    def fetch(c):
        if left.get(c, 0) > 0: left[c] -= 1; raise Busy()
        ids, n = P[c]; return {"items": [{"id": i} for i in ids], "next": n}
    return fetch
naps = []
ids = lambda f: [x["id"] for x in fetch_all(f, naps.append)]
check("all pages, no repeats", ids(server()), [1, 2, 3, 4])
check("no waiting when all is well", naps, [])
check("survives a wobble", ids(server(["b"], 2)), [1, 2, 3, 4])
check("with growing pauses", naps, [1, 2])
check("gives up in the end", raises(Busy, fetch_all, server(["c"], 9), naps.append), True)
check("pauses start again for each page", (naps.clear(), ids(server([None, "c"], 1)), naps)[2], [1, 1])
== hint
A loop over pages, and inside it a loop over attempts. Leave the inner one with `break` on success.
== why
Overlap happens when new entries arrive while you're reading, so you check for repeats. The jitter is left out here so the test can predict the pauses.
@end

## Messages that repeat and arrive late

A webhook sender retries when it isn't sure you got the message. So expect repeats, and expect an old message after a newer one. Check the message's **signature**, a code that proves who sent it, save the message to a queue, answer quickly, and do the work afterwards. A message that keeps failing goes to a **dead-letter list**, where a person can look at it, so it doesn't block the rest.

@code py Sync only what changed
Bring `ours` (a dictionary id → record) up to date with `changes`, a list of records with `id`, `version`, and sometimes `deleted: True`. They may arrive late, twice or out of order. A record applies only if its version is **higher** than the last one seen for that id, and that includes deletions. Remember versions in `seen`. Return how many were applied.
== starter
def sync(ours, seen, changes):
    for c in changes:
        ours[c["id"]] = c
    return len(changes)
== solution
def sync(ours, seen, changes):
    applied = 0
    for c in changes:
        if c["version"] <= seen.get(c["id"], 0):
            continue
        seen[c["id"]] = c["version"]
        if c.get("deleted"):
            ours.pop(c["id"], None)
        else:
            ours[c["id"]] = c
        applied += 1
    return applied
== tests
o, s = {}, {}
a1, a2 = {"id": "a", "version": 1, "x": 1}, {"id": "a", "version": 2, "x": 2}
check("applies in any order", (sync(o, s, [a2, a1]), o["a"]["x"]), (1, 2))
check("a repeat changes nothing", sync(o, s, [a2]), 0)
sync(o, s, [{"id": "a", "version": 3, "deleted": True}])
check("deleted", "a" in o, False)
sync(o, s, [a2])
check("a late message doesn't bring it back", "a" in o, False)
check("deleting something unknown", sync(o, s, [{"id": "z", "version": 1, "deleted": True}]), 1)
== wrong
def sync(ours, seen, changes):
    n = 0
    for c in changes:
        if c["id"] in ours and c["version"] <= ours[c["id"]]["version"]: continue
        if c.get("deleted"): ours.pop(c["id"], None)
        else: ours[c["id"]] = c
        n += 1
    return n
== hint
Keep the version even after deleting. That's why `seen` is separate from `ours`.
== why
The note "this was deleted at version 3" is called a **tombstone**. Without it, a late message brings the record back.
@end

@quiz The sync has worked for weeks. How do you find out whether data has gone missing anyway?
- The error log is empty, so nothing has | A message that never arrived produces no error.
+ Compare counts and totals between the two systems on a schedule, and raise an alert when they differ | Right. This is **reconciliation**.
- The customer will tell us | They will. Then it's too late.
@end

Now put it together. Records can be lost, so a sync also needs a way to check itself against the source.

@code py Sync, then reconcile
`run(fetch_changes, snapshot, ours, seen)` does two things. First it calls `fetch_changes()`, which may raise `Down`. Try up to 3 times in total. If all fail, skip to the second step. Apply changes by version as before (each is `{"id", "version", "value"}`, and `ours` maps id → value). Second, compare `ours` with `snapshot`, the source's full dictionary id → value. Return the sorted list of ids that differ or exist on only one side. Don't repair them.
== starter
class Down(Exception):
    pass

def run(fetch_changes, snapshot, ours, seen):
    for c in fetch_changes():
        ours[c["id"]] = c["value"]
    return []
== solution
class Down(Exception):
    pass

def run(fetch_changes, snapshot, ours, seen):
    changes = []
    for attempt in range(3):
        try:
            changes = fetch_changes()
            break
        except Down:
            pass
    for c in changes:
        if c["version"] > seen.get(c["id"], 0):
            seen[c["id"]] = c["version"]
            ours[c["id"]] = c["value"]
    every = set(ours) | set(snapshot)
    return sorted(k for k in every if ours.get(k) != snapshot.get(k))
== tests
def source(changes, fails=0):
    left = [fails]
    def f():
        if left[0] > 0: left[0] -= 1; raise Down()
        return changes
    return f
c = [{"id": "a", "version": 2, "value": 20}, {"id": "a", "version": 1, "value": 10}, {"id": "b", "version": 1, "value": 5}, {"id": "b", "version": 1, "value": 5}]
o = {}
check("all in step", run(source(c), {"a": 20, "b": 5}, o, {}), [])
check("late and repeated changes handled", o, {"a": 20, "b": 5})
check("survives two failures", run(source(c, 2), {"a": 20, "b": 5}, {}, {}), [])
check("source down: reports what's missing", run(source(c, 3), {"a": 20, "b": 5}, {}, {}), ["a", "b"])
check("finds a lost change", run(source(c), {"a": 30, "b": 5, "z": 1}, {}, {}), ["a", "z"])
check("finds a record the source no longer has", run(source([]), {}, {"old": 1}, {}), ["old"])
== hint
Start with an empty list of changes, so a source that stays down leaves you something to loop over.
== hint
To catch records on either side, look at the union of both dictionaries' keys: `set(ours) | set(snapshot)`.
== why
The report names what's wrong whatever the cause: an outage, a lost message or a bug. A person can then decide how to repair it.
@end

@ask
? What if there's no API at all?
Look for exports by email, a folder on a server reached over SFTP, or read access to a copy of the database.
? Where do I keep the customer's passwords?
In a secret manager, never in the repository, a chat or a ticket. Ask for your own account with only the rights you need, and plan for the password to be changed regularly.
@end

@card Why is a timeout dangerous for a payment? :: You don't know whether it happened, so a blind retry may pay twice.
@card What does an idempotency key do? :: The server saves the first reply under it and returns that for repeats.
@card How do you stop a late message from reviving a deleted record? :: Keep the last version seen, also for deleted ones (a tombstone), and ignore anything older.
@card What is reconciliation? :: Regularly comparing two systems to find what went missing without an error.
