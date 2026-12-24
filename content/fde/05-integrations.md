---
title: Integrations that don't break
goal: Connect to systems you don't control, and sync without losing or doubling anything.
min: 15
needs: work/http, sys/reliability
---
Your product has to talk to the customer's order system. It's from 2009, its documentation is a PDF, and on Sundays it's sometimes away. You can't change it. You can only be careful.

@quiz What do you ask **before** writing any code?
- "Is it REST or SOAP?" | You'll see that soon enough.
+ "Who can give me access, is there a test system, how many requests can it take, and who do I call when it's down?" | Right. Access takes weeks in large companies. Ask on day one.
- "Can you replace the system?" | They'd love to, too.

@end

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
Overlapping pages happen when new entries arrive while you're reading. That's why you always check for repeats.
@end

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
Deleted records rising from the dead: almost every sync has this bug once. The note "this was deleted at version 3" is called a tombstone.
@end

@quiz The sync has worked for weeks. How do you find out whether data has gone missing anyway?
- The error log is empty, so nothing has | Missing data usually produces no error.
+ Compare counts and totals between the two systems every night, and raise an alert when they differ | Right: **reconciliation**. Banks do it every day, for good reason.
- The customer will tell us | They will. Then it's too late.

@end

@ask
? What if there's no API at all?
Look for exports by email, a folder on a server (SFTP), or read access to a copy of the database. Reading the screen with a robot comes last, because it breaks with every change.
? Where do I keep the customer's passwords?
In a secret manager, never in the repo, in chat or in a ticket. Ask for your own account with only the rights you need.
@end

@card How do you stop a late message from reviving a deleted record? :: Keep the last version seen, also for deleted ones (a tombstone), and ignore anything older.
@card What is reconciliation? :: Regularly comparing counts and totals between two systems, to find what went missing without an error.
