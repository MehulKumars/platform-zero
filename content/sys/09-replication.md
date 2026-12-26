---
title: Copies of the data
goal: Choose how copies are written, and say what a reader may see.
min: 20
v: 2
needs: sys/databases
---
Ravi renames his profile to "Ravi K", reloads, and sees the new name. He refreshes once more and the old one is back. Nothing has crashed.

His app keeps **replicas**: several machines that each hold a copy of the same database. One is the **leader** and takes every write. It records each change in a numbered **log**, and the **followers** copy that log and apply it in order.

@word replica, replicas :: A machine holding a copy of the same database as others.
@word leader :: The replica that takes all the writes and passes them on.
@word follower, followers :: A replica that copies the leader's changes and can answer reads.

@viz One write, and two reads that disagree
Times are in milliseconds after Ravi presses Save. He is renaming his profile from "Ravi" to "Ravi K".
== draw
at = {"app": (0, 1), "leader": (1.6, 1), "follower1": (3, 0), "follower2": (3, 2)}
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

You keep replicas so that a dead machine doesn't lose the data, and so that more machines can answer reads. The hard part is that a change can't reach every copy at the same instant.

## Stale reads

### Time seems to go backwards

The delay between a write on the leader and its arrival on a follower is **replication lag**. It's often milliseconds, and nothing limits it.

@word replication lag :: How far a follower is behind the leader, in time or in changes.

@quiz Ravi saw the new name, then the old one. Which fix is aimed at exactly that?
+ Send all of one user's reads to the same follower | Right. One follower only moves forwards, so his view can't go backwards. This is called **monotonic reads**.
- Add more followers | More followers means more copies that can be at different points.
- Send each read to a random follower | That's what produced it.
- Retry the write | The write succeeded. The read was served by a copy that hadn't caught up.
@end

### He can't see his own change

The other surprise is saving something and not finding it. The guarantee against it is **read your writes**. One way is to send a user's reads to the leader for a while after they write.

A sharper way is to remember the log position of their last write.

@flow Ask for a copy that's new enough
== between App | Leader | Follower
== steps
1 > 2 save "Ravi K"
2 > 1 saved, at position 1,007
1 > 3 are you at 1,007 yet?
3 > 1 I'm at 1,004
1 > 2 then I'll read from you
2 > 1 "Ravi K"
@end

Both fixes cover one user's view of their own actions. Other people can still see old data.

@code js Pick a copy that's new enough
Each follower is `{ name, position }`. Return the name of the **first** follower that has applied at least `lastWrite`. If none has, return `"leader"`.
== starter
function pickReplica(followers, lastWrite) {
  return followers[0].name;
}
== solution
function pickReplica(followers, lastWrite) {
  const fresh = followers.find((f) => f.position >= lastWrite);
  return fresh ? fresh.name : "leader";
}
== tests
const list = [{ name: "f1", position: 1004 }, { name: "f2", position: 1009 }, { name: "f3", position: 1007 }];
check("skips a copy that is behind", pickReplica(list, 1007), "f2");
check("an older write is on the first one", pickReplica(list, 1000), "f1");
check("exactly caught up is enough", pickReplica([{ name: "f1", position: 5 }], 5), "f1");
check("nobody is new enough", pickReplica(list, 1010), "leader");
== wrong
function pickReplica(followers, lastWrite) {
  const fresh = followers.find((f) => f.position > lastWrite);
  return fresh ? fresh.name : "leader";
}
== wrong
function pickReplica(followers, lastWrite) {
  return followers.find((f) => f.position >= lastWrite)?.name;
}
== hint
`find` returns the first item that passes, or `undefined`.
== why
A follower at exactly the position of the write already has it. The leader is the fallback, and every read that falls back is load you hoped to move away from it.
@end

## When the leader dies

### Wait, or answer at once

The leader can tell Ravi "saved" before or after a follower has the change.

@flow Synchronous: one more round trip
== between App | Leader | Follower
== steps
1 > 2 save
2 > 3 here is change 1,008
3 > 2 I have it
2 > 1 saved
@end

That is **synchronous** replication. In **asynchronous** replication the leader answers first and sends the change afterwards, as in the picture at the start.

Waiting costs about 0.5 ms to the next zone and 100 ms or more across a continent. And if that follower stops, writes stop, unless another can take its place.


### Failover takes time

Making a follower the new leader is called **failover**. Watch what it costs when the copies are asynchronous.

@word failover :: Moving the leader's job to another replica after the leader fails.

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

## Copies without one leader

### Several leaders, or none

**Multi-leader** replication has one leader per region, so users in Mumbai and Frankfurt both write nearby. Both can change the same row before hearing from each other, and something has to merge those **conflicting** writes.

**Leaderless** stores follow Amazon's Dynamo design. The client, or a machine acting for it, sends each write to several copies itself.

@pic Three copies, two answers needed
<svg viewBox="0 0 460 240">
  <rect class="main" x="10" y="92" width="100" height="56" rx="10"/>
  <text x="60" y="126">client</text>
  <rect class="good" x="340" y="14" width="110" height="56" rx="10"/>
  <text x="395" y="48">copy A</text>
  <rect class="good" x="340" y="92" width="110" height="56" rx="10"/>
  <text x="395" y="126">copy B</text>
  <rect class="dash" x="340" y="170" width="110" height="56" rx="10"/>
  <text x="395" y="204">copy C</text>
  <path d="M110 104L340 42M110 120h230M110 136l230 62"/>
  <text class="soft" x="200" y="56">ok</text>
  <text class="soft" x="265" y="112">ok</text>
  <text class="soft" x="190" y="200">no answer</text>
</svg>
== alt
A client writes to three copies. A and B answer ok and C gives no answer. With two answers needed, the write succeeds.
@end

@rule Quorums
- **N** copies hold each key.
- A write succeeds when **W** of them have acknowledged it.
- A read waits for **R** of them, and keeps the newest answer.
- If **R + W > N**, a read asks at least one copy that has the last successful write.
@end

@word quorum, quorums :: The number of copies that must answer before a read or write counts.

@predict js Which settings always overlap?
// the unluckiest case: write the first w copies, read the last r
function overlaps(n, w, r) {
  const copies = ["A", "B", "C", "D", "E"].slice(0, n);
  const written = copies.slice(0, w);
  return copies.slice(-r).some((c) => written.includes(c));
}

console.log(overlaps(3, 2, 2), overlaps(3, 1, 1));
console.log(overlaps(3, 3, 1), overlaps(5, 3, 2));
== options
true false\ntrue false
true false\nfalse true
true true\ntrue true
== output
true false
true false
== why
It's `true` exactly when R + W is greater than N: 4 > 3 and 4 > 3, but 2 is not greater than 3, and 5 is not greater than 5. `(3, 3, 1)` reads very cheaply and can't write at all when one copy is down.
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

@quiz N = 3, W = 2, R = 2. A write of `v2` has reached only copy A so far. Ann reads from A and B. A moment later, Ben reads from B and C. What can happen?
- Both see v2, because R + W > N | The promise covers writes that have **succeeded**, with 2 acknowledgements. This one is still in progress.
+ Ann sees v2, and Ben, reading after her, sees v1 | Ann's set includes A and Ben's doesn't. Time went forwards and the data went backwards.
- Both see v1 until the write succeeds | Nothing hides `v2` on copy A from Ann.
== why
So a quorum is weaker than behaving like a single copy. The lesson on consistency gives that stronger promise a name.
@end

## Two writes at once

### Which one is newer?

"Keep the newest" needs a way to tell. Clocks on different machines disagree, so comparing timestamps can pick the wrong one. **Last write wins** does that, and drops one of two writes made at about the same time.

A **version vector** counts instead. It has one counter per replica that has changed the value, and a replica taking a write adds 1 to its own.

@word version vector, version vectors :: One counter per replica, showing which changes a version of a value has seen.

@pic One cart, changed on two sides
<svg viewBox="0 0 460 250">
  <rect class="box" x="150" y="10" width="160" height="60" rx="10"/>
  <text x="230" y="36">tea</text>
  <text class="code soft" x="230" y="58">A:1</text>
  <path d="M190 70L110 130M270 70l80 60"/>
  <rect class="main" x="20" y="130" width="180" height="60" rx="10"/>
  <text x="110" y="156">tea, milk</text>
  <text class="code soft" x="110" y="178">A:2</text>
  <rect class="main" x="260" y="130" width="180" height="60" rx="10"/>
  <text x="350" y="156">tea, bread</text>
  <text class="code soft" x="350" y="178">A:1 B:1</text>
  <text x="230" y="226">neither has seen the other</text>
</svg>
== alt
A cart holding tea is changed twice from the same start. Through replica A it gains milk, and through replica B it gains bread. Neither version includes the other's change.
@end

@rule Comparing two version vectors
A missing counter counts as 0.

1. All counters equal: the same version.
2. No counter of x is above y's, and they differ: x is **before** y, so x can be thrown away.
3. The other way round: x is **after** y.
4. Each has a counter above the other's: they are **concurrent**. Both must be kept and merged.
@end

@code js Before, after or concurrent
Return `"equal"`, `"before"`, `"after"` or `"concurrent"`, describing `x` compared with `y`.
== starter
function compare(x, y) {
  const total = (v) => Object.values(v).reduce((a, b) => a + b, 0);
  return total(x) < total(y) ? "before" : "after";
}
== solution
function compare(x, y) {
  const keys = Object.keys({ ...x, ...y });
  const xAhead = keys.some((k) => (x[k] ?? 0) > (y[k] ?? 0));
  const yAhead = keys.some((k) => (y[k] ?? 0) > (x[k] ?? 0));
  if (xAhead && yAhead) return "concurrent";
  if (xAhead) return "after";
  if (yAhead) return "before";
  return "equal";
}
== tests
check("equal", compare({ A: 1 }, { A: 1 }), "equal");
check("a later write", compare({ A: 1 }, { A: 2 }), "before");
check("and the reverse", compare({ A: 2, B: 1 }, { A: 2 }), "after");
check("each changed something", compare({ A: 2 }, { A: 1, B: 1 }), "concurrent");
check("a bigger total can still be concurrent", compare({ A: 5 }, { B: 1 }), "concurrent");
check("a missing counter is zero", compare({}, { B: 1 }), "before");
== wrong
function compare(x, y) {
  const keys = Object.keys(x);
  const xAhead = keys.some((k) => x[k] > (y[k] ?? 0));
  const yAhead = keys.some((k) => (y[k] ?? 0) > x[k]);
  if (xAhead && yAhead) return "concurrent";
  if (xAhead) return "after";
  if (yAhead) return "before";
  return "equal";
}
== hint
Ask two separate questions: is x ahead anywhere, and is y ahead anywhere?
== hint
`Object.keys({ ...x, ...y })` gives the names from both, and `x[k] ?? 0` reads a missing one as 0.
== why
Adding the counters up throws away who changed what. `{ A: 5 }` has the bigger total than `{ B: 1 }`, yet neither has seen the other.
@end

@why Why Dynamo hands the mess to the application
Amazon built Dynamo for services such as the shopping cart, where refusing a write means a customer who can't add to the cart. So it accepts writes even when copies can't reach each other, and sorts out differences at read time. Only the application knows that two carts can be combined, so the store hands it both versions.
@end

## What copies don't protect

Every replica must apply every write. So replicas add capacity for reads and none for writes. And they copy whatever the leader is told to do.

@quiz At 14:00 someone runs `delete from orders` with no `where` on the leader. There are two synchronous followers. What saves the data?
- Failing over to a follower | The followers applied the delete too. Synchronous means they did it before the command returned.
- The quorum | A quorum protects a write that was accepted, and the delete was accepted.
+ A backup from before 14:00, plus the log replayed up to just before the delete | A backup is a copy that doesn't change when the database changes.
== why
Replicas protect against a dead machine, and backups protect against bad changes. You need both, and you need to have tried restoring.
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

@deep Sloppy quorums
While copies are unreachable, Dynamo can let a spare machine accept the write and hand it over later. That's a **sloppy quorum** with **hinted handoff**. Writes keep succeeding, but the W machines that took one may not be among the N that a read asks, so the overlap is no longer promised.

Merging two carts by taking every item from both never loses an added item. But if one side removed tea while the other added bread, tea comes back. The Dynamo paper accepts that for carts.
@end

@ask
? Does R + W > N make a leaderless store strongly consistent?
No. A write in progress can give a new value and then an old one. Sloppy quorums, failed writes that stay on some copies, and last write wins add more cases.
? What happens to a write that reached only one copy and reported failure?
It isn't undone. That copy still has it, and a later read may return it. A failed write means "I don't know", so retrying must be safe.
? An interviewer asks "how do you scale reads?" What do they listen for?
Replicas, and then lag without being asked: which reads may be stale, how a user still sees their own change, and what failover can lose.
@end

@card What does R + W > N guarantee? :: Every read set shares a copy with every write set, so a read asks at least one copy holding the last successful write.
@card What can asynchronous replication lose on failover? :: Writes the old leader had confirmed but not yet sent to the promoted follower.
@card Why aren't replicas backups? :: A bad delete or a bug is replicated to every copy.
