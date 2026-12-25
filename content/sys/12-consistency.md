---
title: What a read may return
goal: State exactly what a system promises to readers, and what it gives up when the network splits.
min: 30
needs: sys/replication
---
A **consistency model** is a promise about which values a read may return when data has copies and many clients. The strongest promise for reads and writes of a single item is **linearizability**: the system behaves as if there were one copy, and every operation happens at one instant somewhere between the moment it was called and the moment it returned.

@viz Is this history possible with one copy?
A counter of free rooms starts at 2. Each bar is one operation, from call to return, in milliseconds.
== draw
ops = [(0, 50, "Ana: write 1"), (10, 20, "Ben: read gets 1"), (30, 40, "Cy: read gets 2")]
show(spans([ops[0]], hi=0), note="Ana's write takes from 0 to 50 ms. With one copy, the value changes from 2 to 1 at one instant somewhere inside that bar. We don't know which.")
show(spans([ops[0], ops[1]], hi=1), note="Ben's read runs from 10 to 20 and gets **1**. So the instant of the change came before 20 ms. Reading the new value while the write is still running is allowed.")
show(spans(ops, bad=2, ok=1), note="Cy's read starts at 30, after Ben's has returned, and gets **2**. The value would have to go from 1 back to 2, and nobody wrote 2. **Not linearizable.**", ask=("Can one copy produce this history?", ["no, the change happened before 20, so a read starting at 30 must see 1", "yes, because the write hadn't returned yet", "yes, because Ben and Cy are different clients"]))
show(spans([ops[0], (10, 20, "Ben: read gets 2"), (30, 40, "Cy: read gets 1")], ok=[0, 1, 2]), note="This one is fine. Put the instant of the change between 20 and 30: Ben reads before it and Cy after it.")
@end

@rule Judging a history as linearizable
Try to give every operation one instant such that all of these hold.

1. The instant lies between the operation's call and its return.
2. Reading the instants in order, every read returns the value of the last write before it.
3. So once one operation has finished, everything that starts later sees its effect or something newer.

Operations whose bars overlap may be ordered either way. If no choice of instants works, the history isn't linearizable.
@end

@quiz A value starts at `old`. A writes `new` from 0 to 100 ms. B reads from 20 to 30 and gets `old`. C reads from 110 to 120 and gets `old`. Is the history linearizable?
+ No: C started after the write had returned, so it had to see `new` | B is fine, since the change can happen after B's instant. C isn't, since the write finished at 100.
- Yes: B saw `old`, so the write hadn't happened yet, and C may agree with B | The write had returned by 100, so it happened before then. C started at 110.
- No: B's read overlaps the write, so B had to see `new` | An overlapping read may see either.

@end

@walk text Two replicas, two clients
Writes go to replica 1, which forwards them to replica 2 afterwards.
== step
| Replica 1 = x is 0
| Replica 2 = x is 0
Both copies start at 0.
== step
| Replica 1 = x is 7
| row Messages in flight: x=7 to replica 2
Ana writes 7 to replica 1. It answers **ok** at once. Her write has now returned.
== step
| ask: Ben now reads from replica 2, after Ana got her ok. What does he get? :: 0, and that breaks linearizability | 7, because Ana's write returned | an error
| Ben reads = 0
The message hasn't arrived. Ben's read started after the write returned and still saw the old value.
== step
| Replica 2 = x is 7
| row Messages in flight:
The message arrives. From now on both copies agree.
== step
| Fix = replica 1 waits for replica 2 before answering ok
To be linearizable, the write can't return while a copy that serves reads lacks it. That means a round trip on every write, and if the message can't get through, the write can't succeed. Reads made during the write need care too, or one reader could get 7 from replica 1 and a later one 0 from replica 2.
@end

## Weaker promises, and what each one still forbids

| Model | Promise | Still allowed |
|---|---|---|
| Linearizable | one copy, in real time | nothing stale |
| Sequential | everyone sees one same order, which keeps each client's own order | that order may lag behind real time |
| Causal | if one write could have caused another, all see the cause first | unrelated writes seen in different orders |
| Read your writes | you see your own earlier writes | others' writes arrive late |
| Monotonic reads | your reads never go back in time | every read can be old |
| Eventual | if writes stop, the copies end up equal | almost anything meanwhile |

Eventual consistency has no time limit in it. "The copies will agree" can mean in 5 ms or, during a network fault, in an hour.

@sort Each of these surprises someone. Which is the weakest promise in the list that rules it out?
== buckets
Read your writes
Monotonic reads
Causal
Linearizable
== items
1 You post a comment, reload, and your comment isn't there | It's your own write that's missing.
2 A score shows 3, you refresh, and it shows 2 | Your own reads went back in time. You wrote nothing.
3 Mia sees "Yes, 6 pm works" before the question it answers | The answer was caused by the question, so the question must be seen first.
4 Raj says on the phone "I've changed it", Lea looks, and sees the old value | The order between them went through a phone call the system knows nothing about. Only a promise about real time covers that.
== why
The last one is what separates linearizability from the rest. The others are about what one client saw or wrote, or about chains the system can track.
@end

@predict py A follower that is two writes behind
log = []

def write(value):
    log.append(value)

def read(lag):
    seen = len(log) - lag
    return log[seen - 1] if seen > 0 else None

write("draft")
write("v1")
write("v2")
first = read(lag=0)
second = read(lag=2)
write("v3")
third = read(lag=2)
print(first, second, third)
== output
v2 draft v1
== why
A reader that asks an up to date copy and then one that lags sees `v2` and then `draft`, so monotonic reads is broken. The third read shows the lagging copy moving forward: it's always consistent with some past moment.
== step 13
| first = "v2"
Lag 0 reads the latest entry.
== step 14
| second = "draft"
Three entries, two missing: this copy holds only the first.
== step 16
| third = "v1"
| out: v2 draft v1
The log grew to four, and two behind is now the second entry.
@end

@code py Catch a broken read-your-writes
`log` is a list of `(client, op, key, version)` in the order things happened, with `op` either `"w"` or `"r"`. Versions of a key only go up. Return the positions of reads that got a version older than one **the same client** had written to that key before.
== starter
def violations(log):
    latest = {}
    bad = []
    for i, (client, op, key, version) in enumerate(log):
        if op == "w":
            latest[key] = version
        elif version < latest.get(key, 0):
            bad.append(i)
    return bad
== solution
def violations(log):
    latest = {}
    bad = []
    for i, (client, op, key, version) in enumerate(log):
        if op == "w":
            latest[client, key] = max(version, latest.get((client, key), 0))
        elif version < latest.get((client, key), 0):
            bad.append(i)
    return bad
== tests
check("own write missing", violations([("ana", "w", "bio", 2), ("ana", "r", "bio", 1)]), [1])
check("seeing it is fine", violations([("ana", "w", "bio", 2), ("ana", "r", "bio", 2), ("ana", "r", "bio", 3)]), [])
check("someone else may be stale", violations([("ana", "w", "bio", 2), ("ben", "r", "bio", 1)]), [])
check("reading creates no promise here", violations([("ana", "r", "bio", 5), ("ana", "r", "bio", 3)]), [])
check("keys are separate", violations([("ana", "w", "bio", 5), ("ana", "r", "name", 1)]), [])
check("several", violations([("a", "w", "k", 3), ("b", "w", "k", 4), ("a", "r", "k", 3), ("b", "r", "k", 3), ("a", "r", "k", 2)]), [3, 4])
== wrong
def violations(log):
    latest, bad = {}, []
    for i, (client, op, key, version) in enumerate(log):
        if version < latest.get((client, key), 0) and op == "r": bad.append(i)
        latest[client, key] = max(version, latest.get((client, key), 0))
    return bad
== hint
The starter remembers the latest write by anyone. Whose writes does the promise cover?
== hint
Use `(client, key)` as the dictionary key, and update it only on writes.
== why
The promise is personal: Ben reading Ana's old bio breaks nothing here. Updating on reads too would check monotonic reads, a different promise.
@end

## CAP, said precisely

The CAP theorem, proved by Gilbert and Lynch, is about three words with narrow meanings.

- **C** is linearizability. It is not the C in ACID, which means a transaction leaves your data obeying your rules.
- **A** means every request to a node that hasn't crashed gets a proper answer, not an error and not silence.
- **P** is a **partition**: messages between nodes are lost or delayed without limit.

@rule What the theorem says
While a partition lasts, a system can't give both C and A. A node that is cut off must either refuse (keeping C, giving up A) or answer from what it has (keeping A, giving up C).

Partitions aren't something you choose, so "pick two of three" is a bad summary. A database spread over several machines can't be "CA".
@end

Most of the time nothing is partitioned. **PACELC** adds the everyday half: if **P**artitioned, choose **A** or **C**, **E**lse choose **L**atency or **C**onsistency. With copies in two regions 150 ms apart, a linearizable write costs at least that round trip on every ordinary day.

In the paper that introduced PACELC, Daniel Abadi classes the default settings of Dynamo and Cassandra as PA/EL, and Bigtable and HBase as PC/EC. Settings change the answer, so describe each operation: what it returns, and what it does when cut off.

@chat The colleague who says "we're CP"
You're reviewing a design for a ticket system with servers in two regions.
== goal
5
== script
[a] Colleague: The database is CP, so consistency is handled. Can we move on?
> Fine, CP is what we want for tickets. -> label (-2) You've agreed to a label without knowing what any request does.
> Let's take one request. During a split between regions, what does "buy a ticket" do on the smaller side? -> op (3) A concrete operation and a concrete failure.
> CP is wrong, we should be AP and stay up. -> swap (-1) Another label, and this one would sell seats twice.
[label] Colleague: Great. I'll send buyers' reads to the nearest replica to keep it fast.
END Those replicas may lag, so the reads aren't linearizable whatever the database is called. Ask about each operation.
[swap] Colleague: So both regions keep selling during a split?
END Both would sell the same last seat. Staying available has a price, and here you can't pay it.
[op] Colleague: It refuses. Writes need a majority of nodes, and the small side doesn't have one. But the seat map reads come from a local replica.
> Then the seat map can be stale. Is that acceptable if buying checks again on the leader? -> split (3) Different promises for different operations.
> Make the seat map linearizable too, to be safe. -> slow (0) It's safe, and every page view now pays a cross-region round trip and fails in a split.
[split] Colleague: A slightly old seat map is fine, as long as the purchase is rejected when the seat has gone. I'll write both behaviours into the design.
END The design now says what each request returns and what it does when cut off.
[slow] Colleague: That adds about 150 ms to the busiest page, and it goes down whenever the link does.
END You paid for a promise the seat map didn't need. Ask what harm a stale answer does.
== debrief
Don't argue about labels. Go through the operations one by one: may it be stale, and may it be refused?
@end

@why Why strong promises cost time and uptime
To behave as one copy, the machines have to agree on an order before answering, and agreeing means messages. That costs a round trip on every operation that needs it, and it can't happen at all with a machine you can't reach. Weaker models let a node answer from what it already knows. So you pay for the strong one only where a stale answer does harm.
@end

@open Choose a model for each: claiming a username, the like counter on a video, and replies under a comment. Say what a user would see if you chose too weak a one.
== model
Username claim: linearizable, for example a unique constraint on one leader. Too weak, and two people both get the same name. It's acceptable to refuse claims during a partition.

Like counter: eventual, with each user seeing their own like (read your writes). Too strong costs latency for no benefit. Too weak, and your like vanishes on reload.

Replies: causal. Too weak, and an answer appears above an empty space where its question should be.
== rubric
- Username needs linearizability, and two owners is named as the failure
- Likes can be eventual, with a note about the user's own like
- Replies need cause before effect
- Mentions what each choice does during a partition or costs in latency
@end

@deep Linearizable is not serializable
Linearizability is about single objects and real time. **Serializability** is about transactions that touch many objects: the result must equal running them one at a time in **some** order, which needn't match the clock. A system that gives both is **strictly serializable**. The next lessons come back to this.
@end

@ask
? Is a single database server linearizable?
For single operations on one server, yes in effect: there's one copy. The promise is lost when you add replicas or caches that answer reads on their own.
? Do I need to prove histories by hand at work?
Rarely. You need to ask of each read whether it may be stale. Tools such as Jepsen check recorded histories of real databases in this way.
? Is causal consistency available during a partition?
It can be: a client that stays with the same replica can keep reading and writing causally. That makes it the strongest kind of promise worth looking at when you can't refuse requests.
@end

@card What does linearizable mean? :: It behaves like one copy: each operation takes effect at one instant between its call and its return.
@card What must a system give up during a partition? :: Either linearizability or an answer from every live node. It can't keep both.
@card What does PACELC add to CAP? :: Else, with no partition, you still trade latency against consistency.
