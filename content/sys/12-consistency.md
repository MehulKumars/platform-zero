---
title: What a read may return
goal: State what a system promises to readers, and what it gives up when the network splits.
min: 20
v: 2
needs: sys/replication
---
A hotel has 2 free rooms, and Ana books one. Two people look while the booking is being saved. One is told "1". The other looks **later** and is told "2".

@pic Two readers, two copies
<svg viewBox="0 0 460 210">
  <rect class="main" x="160" y="10" width="140" height="52" rx="10"/>
  <text x="230" y="42">Ana books</text>
  <path d="M190 62L115 112M270 62l75 50"/>
  <text class="soft" x="95" y="82">arrived</text>
  <text class="soft" x="370" y="82">on the way</text>
  <rect class="good" x="30" y="112" width="160" height="46" rx="8"/>
  <text x="110" y="141">copy 1: 1 room</text>
  <rect class="mark" x="270" y="112" width="160" height="46" rx="8"/>
  <text x="350" y="141">copy 2: 2 rooms</text>
  <text class="soft" x="110" y="192">Ben asks here</text>
  <text class="soft" x="350" y="192">then Cy asks here</text>
</svg>
== alt
Ana's booking has reached copy 1 and not copy 2. Ben reads copy 1 and is told 1 room. Cy reads copy 2 afterwards and is told 2 rooms.
@end

Is that a bug? It depends on what the system promised. A **consistency model** is that promise: which values a read may return when data has copies and many clients.

@word consistency model, consistency models :: A system's promise about which values a read may return.

@viz Is this history possible with one copy?
A counter of free rooms starts at 2. Each bar is one operation, from call to return, in milliseconds.
== draw
ops = [(0, 50, "Ana: write 1"), (10, 20, "Ben: read gets 1"), (30, 40, "Cy: read gets 2")]
show(spans([ops[0]], hi=0), note="Ana's write takes from 0 to 50 ms. With one copy, the value changes from 2 to 1 at one instant somewhere inside that bar. We don't know which.")
show(spans([ops[0], ops[1]], hi=1), note="Ben's read runs from 10 to 20 and gets **1**. So the instant of the change came before 20 ms. Reading the new value while the write is still running is allowed.")
show(spans(ops, bad=2, ok=1), note="Cy's read starts at 30, after Ben's has returned, and gets **2**. The value would have to go from 1 back to 2, and nobody wrote 2. **Not linearizable.**", ask=("Can one copy produce this history?", ["no, the change happened before 20, so a read starting at 30 must see 1", "yes, because the write hadn't returned yet", "yes, because Ben and Cy are different clients"]))
show(spans([ops[0], (10, 20, "Ben: read gets 2"), (30, 40, "Cy: read gets 1")], ok=[0, 1, 2]), note="This one is fine. Put the instant of the change between 20 and 30: Ben reads before it and Cy after it.")
@end

## One copy, in real time

The strongest promise for reads and writes of a single item is **linearizability**. The system behaves as if there were one copy. Each operation takes effect at one instant between the moment it was called and the moment it returned.

@word linearizable, linearizability :: Behaving like one copy: every operation takes effect at one instant between its call and its return.

@rule Judging a history
Try to give every operation one instant such that:

1. It lies between the operation's call and its return.
2. Every read returns the value of the last write before its instant.

If no choice of instants works, the history isn't linearizable.
@end

So once a write has returned, everything that starts later sees it or something newer. Operations that overlap may go either way.

@quiz A value starts at `old`. A writes `new` from 0 to 100 ms. B reads from 20 to 30 and gets `old`. C reads from 110 to 120 and gets `old`. Is that linearizable?
+ No: C started after the write had returned, so it had to see `new` | B is fine, since the change can happen after B's instant. C isn't, since the write finished at 100.
- Yes: B saw `old`, so the write hadn't happened yet, and C may agree with B | The write had returned by 100, so it happened before then. C started at 110.
- No: B's read overlaps the write, so B had to see `new` | An overlapping read may see either.
@end

### What it costs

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

## Weaker promises

Waiting on every write is often too much. So systems promise less, and it helps to know exactly how much less.

@pic From strongest to weakest
<svg viewBox="0 0 460 236">
  <rect class="main" x="10" y="10" width="440" height="40" rx="8"/>
  <text x="230" y="36">linearizable</text>
  <rect class="box" x="10" y="58" width="440" height="40" rx="8"/>
  <text x="230" y="84">sequential</text>
  <rect class="box" x="10" y="106" width="440" height="40" rx="8"/>
  <text x="230" y="132">causal</text>
  <rect class="box" x="10" y="154" width="215" height="40" rx="8"/>
  <text x="117" y="180">read your writes</text>
  <rect class="box" x="235" y="154" width="215" height="40" rx="8"/>
  <text x="342" y="180">monotonic reads</text>
  <rect class="dash" x="10" y="200" width="440" height="30" rx="8"/>
  <text x="230" y="221">eventual</text>
</svg>
== alt
A ladder of promises: linearizable at the top, then sequential, causal, then read your writes and monotonic reads side by side, and eventual at the bottom.
@end

@rule What each one promises
| Model | Promise |
|---|---|
| sequential | everyone sees one same order, with each client's own steps in order, though it may lag behind real time |
| causal | if one write could have caused another, all see the cause first |
| read your writes | you see your own earlier writes |
| monotonic reads | your reads never go back in time |
| eventual | if writes stop, the copies end up equal |
@end

Eventual has no time limit in it. "The copies will agree" can mean in 5 ms or, during a network fault, in an hour.

@sort Which is the weakest promise in the list that rules each surprise out?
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

## Test a promise

A promise you can state is one you can check. Tools such as Jepsen record what real databases returned and look for histories the promise forbids. Here's a small one.

@predict js A follower that is two writes behind
const log = [];
const read = (lag) => log[log.length - 1 - lag];

log.push("draft", "v1", "v2");
const first = read(0);
const second = read(2);
log.push("v3");

console.log(first, second, read(2));
== options
v2 draft v1
v2 draft draft
v3 v1 v1
== output
v2 draft v1
== why
A reader that asks an up to date copy and then one that lags sees `v2` and then `draft`, which breaks monotonic reads. The last read shows the lagging copy moving forward. It always matches some past moment.
@end

@flow Ana misses her own change
== between Ana | Leader | Follower
== steps
1 > 2 set bio, version 2
2 > 1 saved
1 > 3 read bio
3 > 1 version 1
@end

@code js Catch a broken read-your-writes
`log` lists `[client, op, key, version]` in the order things happened, with `op` either `"w"` or `"r"`. Versions of a key only go up. Return the positions of reads that got a version older than one **the same client** had written to that key before.
== starter
function violations(log) {
  const latest = new Map();
  const bad = [];
  log.forEach(([client, op, key, version], i) => {
    if (op === "w") latest.set(key, version);
    else if (version < (latest.get(key) ?? 0)) bad.push(i);
  });
  return bad;
}
== solution
function violations(log) {
  const latest = new Map();
  const bad = [];
  log.forEach(([client, op, key, version], i) => {
    const own = client + " " + key;
    const written = latest.get(own) ?? 0;
    if (op === "w") latest.set(own, Math.max(version, written));
    else if (version < written) bad.push(i);
  });
  return bad;
}
== tests
check("own write missing", violations([["ana", "w", "bio", 2], ["ana", "r", "bio", 1]]), [1]);
check("seeing it is fine", violations([["ana", "w", "bio", 2], ["ana", "r", "bio", 2], ["ana", "r", "bio", 3]]), []);
check("someone else may be stale", violations([["ana", "w", "bio", 2], ["ben", "r", "bio", 1]]), []);
check("reading creates no promise here", violations([["ana", "r", "bio", 5], ["ana", "r", "bio", 3]]), []);
check("keys are separate", violations([["ana", "w", "bio", 5], ["ana", "r", "name", 1]]), []);
check("several", violations([["a", "w", "k", 3], ["b", "w", "k", 4], ["a", "r", "k", 3], ["b", "r", "k", 3], ["a", "r", "k", 2]]), [3, 4]);
== wrong
function violations(log) {
  const latest = new Map(), bad = [];
  log.forEach(([client, op, key, version], i) => {
    const own = client + " " + key;
    if (op === "r" && version < (latest.get(own) ?? 0)) bad.push(i);
    latest.set(own, Math.max(version, latest.get(own) ?? 0));
  });
  return bad;
}
== hint
The starter remembers the latest write by anyone. Whose writes does the promise cover?
== hint
Make the key of the `Map` from both the client and the key, and update it only on writes.
== why
The promise is personal: Ben reading Ana's old bio breaks nothing here. Updating on reads too would check monotonic reads, a different promise.
@end

## When the network splits

A **partition** is a network fault where some machines can't reach others: messages are lost or delayed without limit. You don't choose whether it happens.

@word ~partition, partitions, partitioned :: A network fault that cuts machines off from each other, so their messages don't arrive.

@pic A partition, and a choice
<svg viewBox="0 0 460 190">
  <rect class="box" x="20" y="40" width="160" height="60" rx="10"/>
  <text x="100" y="76">Mumbai</text>
  <rect class="box" x="280" y="40" width="160" height="60" rx="10"/>
  <text x="360" y="76">Frankfurt</text>
  <path d="M180 70h34M246 70h34"/>
  <text class="big" x="230" y="77">x</text>
  <text class="soft" x="230" y="24">the link is cut</text>
  <rect class="mark" x="20" y="126" width="200" height="50" rx="8"/>
  <text x="120" y="157">refuse requests</text>
  <rect class="mark" x="240" y="126" width="200" height="50" rx="8"/>
  <text x="340" y="157">answer, maybe stale</text>
</svg>
== alt
Two sites with the link between them cut. A cut-off site can either refuse requests or answer from what it has, which may be stale.
@end

The **CAP theorem** says it precisely. **C** is linearizability. **A** means every request to a machine that hasn't crashed gets a proper answer. **P** is a partition. While a partition lasts, you can't have both C and A.

So "pick two of three" is a bad summary. A database spread over several machines can't choose to have no partitions. And this C isn't the C in ACID, which is about your data obeying its rules.

@word CAP theorem, CAP :: While a network partition lasts, a system can't stay both linearizable and answering on every machine.

### On every ordinary day

Most of the time nothing is partitioned. **PACELC** adds that half: if **P**artitioned, choose **A** or **C**, **E**lse choose **L**atency or **C**onsistency.

With copies in two regions 150 ms apart, a linearizable write costs at least that round trip, every time.

@quiz Nothing is broken today. A write to a linearizable store with copies in Mumbai and Frankfurt still takes 150 ms or more. Which part of PACELC is that?
+ Else: latency was traded for consistency | Right. No partition, so it's the "else" half, and the store chose consistency.
- Partitioned: consistency was chosen | There's no partition today. That's the other half.
- Neither, it's only a slow network | The distance is real, but waiting for the other copy before answering is a choice the store makes.
@end

## Choose for each request

"Our database is CP" says nothing about what one button does. Ask two things of each operation: may its answer be stale, and may it be refused?

@pic One app, three promises
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="10" width="200" height="44" rx="8"/>
  <text x="110" y="38">buy a ticket</text>
  <rect class="box" x="10" y="68" width="200" height="44" rx="8"/>
  <text x="110" y="96">show the seat map</text>
  <rect class="box" x="10" y="126" width="200" height="44" rx="8"/>
  <text x="110" y="154">count page views</text>
  <path d="M210 32h40M210 90h40M210 148h40"/>
  <rect class="main" x="250" y="10" width="200" height="44" rx="8"/>
  <text x="350" y="38">never stale</text>
  <rect class="box" x="250" y="68" width="200" height="44" rx="8"/>
  <text x="350" y="96">a little stale</text>
  <rect class="box" x="250" y="126" width="200" height="44" rx="8"/>
  <text x="350" y="154">very stale is fine</text>
</svg>
== alt
Three operations of a ticket app and how stale each may be: buying never, the seat map a little, page view counts a lot.
@end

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

@why Why strong promises cost time and uptime
To behave as one copy, the machines have to agree on an order before answering, and agreeing means messages. That costs a round trip on every operation that needs it, and it can't happen at all with a machine you can't reach. So you pay for it only where a stale answer does harm.
@end

@deep Linearizable is not serializable
Linearizability is about single items and real time. **Serializability** is about transactions that touch many items: the result must equal running them one at a time in **some** order, which needn't match the clock. A system that gives both is **strictly serializable**.

In the paper that introduced PACELC, Daniel Abadi classes the default settings of Dynamo and Cassandra as PA/EL, and Bigtable and HBase as PC/EC. Settings change the answer.
@end

@ask
? Is a single database server linearizable?
For single operations on one server, yes in effect: there's one copy. The promise is lost when replicas or caches answer reads on their own.
? Is causal consistency available during a partition?
It can be: a client that stays with the same replica can keep reading and writing causally. It's a strong promise to look at when you can't refuse requests.
? An interviewer asks "CP or AP?"
Answer for one operation at a time. "During a split, buying is refused on the small side. The seat map is still served, a little old." Then give the everyday latency cost.
@end

@card What does linearizable mean? :: It behaves like one copy: each operation takes effect at one instant between its call and its return.
@card What must a system give up during a partition? :: Either linearizability or an answer from every live node. It can't keep both.
@card What does PACELC add to CAP? :: Else, with no partition, you still trade latency against consistency.
