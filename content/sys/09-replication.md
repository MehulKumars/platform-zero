---
title: Copies of the data
goal: Choose how copies are written, and say what a reader may see.
min: 30
needs: sys/databases
---
A **replica** is another machine holding a copy of the same database. You keep replicas so that losing a machine doesn't lose the data, and so that more machines can answer reads. The hard part is that data changes, and a change can't reach every copy at the same instant.

The most common arrangement is **single leader**. One replica, the leader, takes every write. It records each change in a numbered **log**, and the others, the followers, copy the log and apply it in the same order.

@viz One write, and two reads that disagree
Times are in milliseconds after Ravi presses Save. He is renaming his profile from "Ravi" to "Ravi K".
== draw
at = {"app": (0, 1), "leader": (2, 1), "follower1": (4, 0), "follower2": (4, 2)}
edges = [("app", "leader"), ("leader", "follower1"), ("leader", "follower2"), ("app", "follower1"), ("app", "follower2")]
val = {"leader": "Ravi", "follower1": "Ravi", "follower2": "Ravi"}
def g(path=None, hi=None, bad=None, ok=None): return graph(edges, at=at, directed=True, sub=dict(val), path=path, hi=hi, ok=ok, bad=bad)
show(g(), note="0 ms. All three copies hold the old name.")
val["leader"] = "Ravi K"
show(g(path=[("app", "leader")], hi="leader"), note="2 ms. The write reaches the leader, which adds it to its log and applies it.")
show(g(path=[("leader", "follower1"), ("leader", "follower2")], hi="leader"), note="3 ms. The leader answers **saved** and sends the change to the followers without waiting for them.")
val["follower1"] = "Ravi K"
show(g(path=[("leader", "follower1")], hi="follower1"), note="5 ms. Follower 1 has applied it. Follower 2 is busy with a large report query and falls behind.")
show(g(path=[("app", "follower1")], ok="follower1"), note="40 ms. Ravi's page reloads. This read happens to go to follower 1 and shows **Ravi K**.")
show(g(path=[("app", "follower2")], bad="follower2"), note="90 ms. He refreshes, and this read goes to follower 2: **Ravi**. His change seems to have vanished.", ask=("Is anything lost?", ["no, follower 2 just hasn't applied it yet", "yes, follower 2 overwrote the leader", "yes, the write failed on follower 2"]))
val["follower2"] = "Ravi K"
show(g(path=[("leader", "follower2")], ok=["follower1", "follower2"]), note="800 ms. Follower 2 catches up. The delay between a write on the leader and its arrival on a follower is **replication lag**.")
@end

@quiz What happened to Ravi at 90 ms is one of two common surprises. Which fix is aimed at it: seeing new data and then older data?
+ Send all of one user's reads to the same follower | Right. One follower only moves forwards, so his view can't go backwards. This is called **monotonic reads**.
- Add more followers | More followers means more copies that can be at different points.
- Send reads to a random follower each time | That's what produced it.
- Retry the write | The write succeeded. The read was served by a copy that hadn't caught up.

@end

The other surprise is not seeing your own write at all. The guarantee against it is **read your writes**, and it has two usual forms.

@rule Two fixes for your own stale reads
1. After a user writes, send that user's reads to the leader for a while, longer than the usual lag.
2. Or remember the log position of the user's last write, for example 1,007, and read only from a follower that has applied at least 1,007. Otherwise wait, or ask the leader.

Neither makes other people's reads fresh. They fix what one user sees about their own actions.
@end

## When the leader waits, and when it doesn't

The leader in the picture answered before any follower had the change. That is **asynchronous** replication. It's fast, and a dead follower holds nothing up.

With **synchronous** replication the leader answers only after a follower says it has the change. Every write now costs a round trip to that follower, about 0.5 ms in the next zone and 100 ms or more across a continent. If that follower stops, writes stop too, unless another can take its place.

The difference shows on the day the leader dies. Promoting a follower to leader is called **failover**.

@walk text The leader dies, with asynchronous replication
Positions are log numbers. Writes arrive at 100 a second.
== step
| Leader = position 1,007
| Follower A = position 1,004
| Follower B = position 990
At 12:00:00.000 the leader has confirmed everything up to 1,007 to users.
== step
| Leader = dead
The leader's power fails. Nobody is told. To the others it has only gone quiet, which could also mean a slow network or a long pause.
== step
| ask: Health checks give up after 30 seconds of silence. How many writes get an error or hang meanwhile? :: about 3,000 | none, a follower takes over at once | 3
The system waits out the **timeout**. At 100 writes a second, about 3,000 writes fail. A shorter timeout fails fewer, but promotes a new leader every time the old one is merely slow.
== step
| Follower A = leader, position 1,004
The most advanced follower is promoted. The app and Follower B are pointed at it.
== step
| Lost = writes 1,005 to 1,007
Three writes that users were told were saved are gone. Synchronous replication to A would have kept them.
== step
| Old leader = back, still thinks it leads
If the old leader returns and accepts writes, there are two leaders and two different histories. This is **split brain**. The old one must be shut out before it can write, and the lesson on consensus shows how.
@end

So failover is never instant: you pay detection time plus promotion, and with asynchronous copies you may pay data.

## More than one leader

A single leader is a single place for writes. **Multi-leader** replication has one leader per region, so users in Mumbai and Frankfurt both write nearby. The price is that both can change the same row before hearing from each other, and something has to merge those **conflicting** writes.

**Leaderless** stores, following Amazon's Dynamo design, go further. There's no leader. The client, or a node acting for it, sends each write to several copies itself.

@rule Quorums
- **N** copies hold each key.
- A write succeeds when **W** of them have acknowledged it.
- A read asks and waits for **R** of them, and keeps the newest answer.
- If **R + W > N**, every set of R copies shares at least one with every set of W copies. So a read asks at least one copy that has the last successful write.

A common choice is N = 3, W = 2, R = 2. It keeps working with one copy down.
@end

@predict py Which settings overlap?
from itertools import combinations

def overlaps(n, w, r):
    nodes = range(n)
    return all(set(a) & set(b)
               for a in combinations(nodes, w)
               for b in combinations(nodes, r))

for n, w, r in [(3, 2, 2), (3, 1, 1), (3, 3, 1), (5, 3, 2)]:
    print(n, w, r, overlaps(n, w, r))
== output
3 2 2 True
3 1 1 False
3 3 1 True
5 3 2 False
== why
The program tries every possible set of writers against every possible set of readers. The answer is `True` exactly when R + W is greater than N: 4 > 3 and 4 > 3, but 2 is not greater than 3, and 5 is not greater than 5. `(3, 3, 1)` overlaps with very cheap reads, and can't write at all when one copy is down.
@end

@viz N = 3, W = 2, R = 2, with one copy down
`v1` and `v2` are versions of one shopping cart.
== draw
at = {"client": (0, 1), "A": (3, 0), "B": (3, 1), "C": (3, 2)}
edges = [("client", "A"), ("client", "B"), ("client", "C")]
val = {"A": "v1", "B": "v1", "C": "v1"}
def g(to=(), ok=None, bad=None): return graph(edges, at=at, directed=True, sub=dict(val), path=[("client", x) for x in to], ok=ok, bad=bad)
show(g(), note="All three copies hold `v1`.")
show(g(bad="C"), note="Copy C goes down.")
val["A"] = val["B"] = "v2"
show(g(to="AB", ok=["A", "B"], bad="C"), note="The client writes `v2`. A and B acknowledge. That's 2, so W is met and the write succeeds.")
show(g(to="AB", bad="C"), note="C comes back, still holding `v1`. It missed the write.")
show(g(to="BC", ok="B", bad="C"), note="A read asks B and C. B says `v2`, C says `v1`. The newer version wins, so the reader gets `v2`.", ask=("Why was at least one of the two sure to have v2?", ["two writers and two readers out of three must share a copy", "the reader always asks A or B", "C copies from B before answering"]))
val["C"] = "v2"
show(g(to="C", ok=["A", "B", "C"]), note="The reader sends `v2` back to C, which was behind. This is **read repair**.")
@end

While copies are unreachable, Dynamo can also let a spare node accept the write and hand it over later. That's a **sloppy quorum** with **hinted handoff**. Writes keep succeeding, but the W nodes that took one may not be among the N that a read asks, so the overlap is no longer promised.

@quiz N = 3, W = 2, R = 2. A write of `v2` has reached only copy A so far. Ann reads from A and B. A moment later, Ben reads from B and C. What can happen?
- Both see v2, because R + W > N | The overlap promise covers writes that have **succeeded**, meaning 2 acknowledgements. This one is still in progress.
+ Ann sees v2, and Ben, reading after her, sees v1 | Ann's set includes A and Ben's doesn't. Time went forwards and the data went backwards, although R + W > N.
- Both see v1 until the write succeeds | Nothing hides `v2` on copy A from Ann.
== why
A quorum overlap is weaker than behaving like a single copy. The lesson on consistency gives that stronger promise a name.
@end

@code py Read with a quorum
`replicas` is a list where each entry is `(version, value)`, or `None` for a copy that's down. Return the newest value among the **first R copies that answer**. Raise `RuntimeError` if fewer than R can answer.
== starter
def quorum_read(replicas, r):
    return replicas[0][1]
== solution
def quorum_read(replicas, r):
    answers = [x for x in replicas if x is not None][:r]
    if len(answers) < r:
        raise RuntimeError("not enough copies")
    return max(answers, key=lambda x: x[0])[1]
== tests
check("newest of two", quorum_read([(1, "old"), (2, "new"), (1, "old")], 2), "new")
check("skips a dead copy", quorum_read([None, (1, "old"), (3, "newer")], 2), "newer")
check("only asks r copies", quorum_read([(1, "a"), (1, "a"), (2, "b")], 2), "a")
def tries():
    try:
        quorum_read([None, None, (2, "new")], 2)
        return "answered"
    except RuntimeError:
        return "refused"
check("refuses without a quorum", tries(), "refused")
== wrong
def quorum_read(replicas, r):
    answers = [x for x in replicas if x is not None]
    return max(answers)[1]
== hint
Throw out the `None` entries, then keep the first `r`.
== hint
Count what you have before you pick. `max(..., key=lambda x: x[0])` compares versions.
== why
Refusing is the point. A reader that answers from one copy when it promised two has quietly given up the overlap.
@end

## Newer, older, or neither

"Keep the newest" needs a way to tell which is newest. Clocks on different machines disagree, so a timestamp can call the wrong write newer. **Last write wins** does exactly that comparison, and it silently drops one of two writes made at about the same time.

A **version vector** keeps one counter per replica that has changed the value, such as `{"A": 2, "B": 1}`. The replica taking a write adds 1 to its own counter.

@rule Comparing two version vectors
A missing counter counts as 0.

1. All counters equal: the same version.
2. Every counter of x is at most y's, and they differ: x is **before** y. y was made knowing about x, so x can be thrown away.
3. The other way round: x is **after** y.
4. Each has some counter larger than the other's: they are **concurrent**. Neither writer saw the other's change, so both must be kept and merged.
@end

@code py Before, after or concurrent
Return `"equal"`, `"before"`, `"after"` or `"concurrent"`, describing `x` compared with `y`.
== starter
def compare(x, y):
    return "before" if sum(x.values()) < sum(y.values()) else "after"
== solution
def compare(x, y):
    keys = set(x) | set(y)
    x_ahead = any(x.get(k, 0) > y.get(k, 0) for k in keys)
    y_ahead = any(y.get(k, 0) > x.get(k, 0) for k in keys)
    if x_ahead and y_ahead:
        return "concurrent"
    if x_ahead:
        return "after"
    if y_ahead:
        return "before"
    return "equal"
== tests
check("equal", compare({"A": 1}, {"A": 1}), "equal")
check("a later write", compare({"A": 1}, {"A": 2}), "before")
check("and the reverse", compare({"A": 2, "B": 1}, {"A": 2}), "after")
check("each changed something", compare({"A": 2}, {"A": 1, "B": 1}), "concurrent")
check("a bigger total can still be concurrent", compare({"A": 5}, {"B": 1}), "concurrent")
check("a missing counter is zero", compare({}, {"B": 1}), "before")
== wrong
def compare(x, y):
    if x == y: return "equal"
    if all(x[k] <= y.get(k, 0) for k in x): return "before"
    if all(y[k] <= x[k] for k in x if k in y): return "after"
    return "concurrent"
== hint
Ask two separate questions: is x ahead anywhere, and is y ahead anywhere?
== hint
Look at the keys of both, `set(x) | set(y)`, and read with `.get(k, 0)`.
== why
Adding the counters up throws away who changed what. `{"A": 5}` has the bigger total than `{"B": 1}`, yet neither has seen the other.
@end

@code py Merge two carts
`versions` is a list of `(vector, items)` pairs, where `items` is a set. Drop every version that is **before** another one. Return the union of the items of the rest, and a vector with the largest value of each counter.
== starter
def merge(versions):
    vector, items = versions[-1]
    return vector, items
== solution
def before(x, y):
    keys = set(x) | set(y)
    return all(x.get(k, 0) <= y.get(k, 0) for k in keys) and any(x.get(k, 0) < y.get(k, 0) for k in keys)

def merge(versions):
    live = [(v, i) for v, i in versions if not any(before(v, w) for w, _ in versions)]
    vector, items = {}, set()
    for v, i in live:
        items |= i
        for k, n in v.items():
            vector[k] = max(n, vector.get(k, 0))
    return vector, items
== tests
a = ({"A": 2}, {"tea", "milk"})
b = ({"A": 1, "B": 1}, {"tea", "bread"})
check("concurrent carts keep everything", merge([a, b]), ({"A": 2, "B": 1}, {"tea", "milk", "bread"}))
old = ({"A": 1}, {"tea", "jam"})
new = ({"A": 2}, {"tea"})
check("an older cart is dropped, so jam stays removed", merge([old, new]), ({"A": 2}, {"tea"}))
check("order doesn't matter", merge([new, old]), ({"A": 2}, {"tea"}))
check("all three", merge([old, a, b]), ({"A": 2, "B": 1}, {"tea", "milk", "bread"}))
== wrong
def merge(versions):
    vector, items = {}, set()
    for v, i in versions:
        items |= i
        for k, n in v.items(): vector[k] = max(n, vector.get(k, 0))
    return vector, items
== hint
First filter the list, then combine what's left.
== hint
Version v is before w when no counter of v is larger and at least one is smaller.
== why
A union never loses an added item. The cost: if one side removed tea while the other, concurrently, added bread, tea comes back. The Dynamo paper accepts exactly this for carts, where a returning item is better than a lost one.
@end

@why Why Dynamo stays writable and leaves the mess to the application
Amazon built Dynamo for services such as the shopping cart, where refusing a write means a customer who can't add to the cart. So the designers chose to accept writes even when copies can't reach each other, and to sort out differences later, at read time. Only the application knows that two carts can be combined, so the store hands it both versions. The price is that every application has to write that merge and live with its odd cases.
@end

## What replicas don't do

Every replica must apply every write, so replicas add capacity for reads and none for writes.

@quiz At 14:00 someone runs `delete from orders` with no `where` on the leader. There are two synchronous followers. What saves the data?
- Failing over to a follower | The followers applied the delete too. Synchronous means they did it before the command returned.
- The quorum | A quorum protects a write that was accepted, and the delete was accepted.
+ A backup from before 14:00, plus the log replayed up to just before the delete | A backup is a copy that doesn't change when the database changes.
== why
Replicas copy mistakes faithfully. They protect against a dead machine, and backups protect against bad changes. You need both, and you need to have tried restoring.
@end

@open Your app has bank transfers between accounts, and like counts on photos. Would you replicate each synchronously or asynchronously? Say what a user sees if the leader dies.
== model
Transfers: synchronous to at least one follower in another zone. It costs about a millisecond per write, and after a failover no confirmed transfer is missing. Writes should have a second follower to wait for, so that one dead follower doesn't stop all transfers.

Likes: asynchronous. A failover may lose a second or so of likes, which a user would barely notice and could repeat. Waiting on every like would add latency for nothing anyone values. A user should still see their own like, from the leader or from their own screen.
== rubric
- Chooses synchronous for transfers and ties it to not losing confirmed writes
- Chooses asynchronous for likes and says what can be lost
- Notices that a single synchronous follower can stall writes
- Puts a number or rough size on the extra latency
@end

@ask
? Does R + W > N make a leaderless store strongly consistent?
No. You saw a write in progress give a new value and then an old one. Sloppy quorums, failed writes that stay on some copies, and last write wins add more cases.
? What happens to a write that reached only one copy and reported failure?
It isn't undone. That copy still has it, and a later read may return it. A failed write means "I don't know", and retrying must be safe.
? How long is normal replication lag?
Often milliseconds, but nothing bounds it. A long query, a slow disk or a network fault can stretch it to minutes, so measure it and alert on it.
@end

@card What does R + W > N guarantee? :: Every read set shares a copy with every write set, so a read asks at least one copy holding the last successful write.
@card What can asynchronous replication lose on failover? :: Writes the old leader had confirmed but not yet sent to the promoted follower.
@card Why aren't replicas backups? :: A bad delete or a bug is replicated to every copy.
