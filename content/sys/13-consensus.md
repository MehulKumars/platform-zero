---
title: Agreeing when machines fail
goal: Explain how a majority elects a leader and keeps one log.
min: 20
v: 2
needs: sys/consistency
---
A leader goes quiet. One monitor promotes follower A. Another, which can't reach A, promotes follower B. Now two machines take writes and the data goes two ways. This is **split brain**.

@pic Two leaders, two histories
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="20" width="120" height="50" rx="10"/>
  <text x="70" y="51">app 1</text>
  <rect class="box" x="10" y="130" width="120" height="50" rx="10"/>
  <text x="70" y="161">app 2</text>
  <path d="M130 45h170M130 155h170"/>
  <rect class="bad" x="300" y="20" width="150" height="50" rx="10"/>
  <text x="375" y="51">A: "I lead"</text>
  <rect class="bad" x="300" y="130" width="150" height="50" rx="10"/>
  <text x="375" y="161">B: "I lead"</text>
  <text class="soft" x="215" y="34">seat 4 to Mia</text>
  <text class="soft" x="215" y="176">seat 4 to Leo</text>
</svg>
== alt
Two apps write to two different machines that each believe they are the leader, and both sell the same seat.
@end

**Consensus** is how several machines agree on a value, and then on a whole ordered list of values, while some of them are crashed or out of reach. The idea underneath is the **majority**: more than half.

@word consensus :: Several machines agreeing on values, in order, even when some of them fail.
@word majority :: More than half of the machines.

@quiz A cluster has 4 machines, and a decision needs a majority. How many may fail while it can still decide?
+ 1 | A majority of 4 is 3, so only one may be missing.
- 2 | The 2 left are exactly half. If half were enough, two separated halves could decide different things.
- 3 | One machine isn't a majority of four.
== why
With 3 machines a majority is 2, so 1 may fail. With 4 it's 3, and still only 1 may fail. The fourth machine adds cost and no tolerance, which is why clusters usually have 3 or 5.
@end

## Elect one leader

**Raft** is a consensus algorithm used in etcd and many databases. Each machine, called a node, is a follower, a **candidate** or the leader.

Time is cut into numbered **terms**, with at most one leader each. The leader sends regular **heartbeats**, small "still here" messages. A follower that hears none for its **election timeout** starts an election.

@word ~term, terms :: In Raft, a numbered stretch of time with at most one leader.
@word heartbeat, heartbeats :: A small message the leader sends regularly to show that it's still there.

@flow One election
== between S3 | S2 | S4
== steps
1 . no heartbeat: term 2, I vote for me
1 > 2 term 2, vote for me?
1 > 3 term 2, vote for me?
2 > 1 yes
3 > 1 yes
1 > 2 heartbeat: I lead term 2
1 > 3 heartbeat: I lead term 2
@end

@walk text An election among five nodes
All are followers in term 1, and the leader, S1, has just crashed.
== step
| row Silent for: S2 | S3 | S4 | S5
Heartbeats stop. Each node waits its own timeout, picked at random, for example between 150 and 300 ms.
== step
| S3 = candidate, term 2
S3's timeout is the shortest. It moves to term 2, votes for itself and asks the others for their votes.
== step
| S2 = voted for S3 in term 2
| S4 = voted for S3 in term 2
Each node gives at most **one vote per term**, and writes it to disk before answering.
== step
| ask: S3 has its own vote and two more. Is that enough? :: yes, 3 of 5 is a majority | no, it needs all 4 living nodes | no, it needs 4 of 5
| S3 = leader, term 2
Three of five. S3 is leader and starts sending heartbeats, which stop the others from timing out.
@end

If two nodes time out together, they can split the votes so that neither gets a majority. They try again in a new term, and random timeouts make a repeat unlikely.

## Who may get a vote

A node that missed some entries mustn't become leader, or those entries would be lost. So voters check the candidate's log before saying yes.

@rule A node says yes only if
1. The candidate's term is at least its own. (A higher term is adopted first, and the node forgets its old vote.)
2. It hasn't voted for someone else in this term.
3. The candidate's log is **at least as up to date**: the higher term on the last entry wins. If equal, the longer log wins.
@end

@predict js How many votes could each get?
// each number is the term in which that log entry was written
const logs = {
  S1: [1, 1, 1, 1], S2: [1, 1, 2], S3: [1, 1], S4: [1, 1, 2], S5: [1],
};
const atLeast = (a, b) =>
  a.at(-1) > b.at(-1) || (a.at(-1) === b.at(-1) && a.length >= b.length);

for (const name of ["S1", "S3"]) {
  const votes = Object.values(logs).filter((other) => atLeast(logs[name], other));
  console.log(name, votes.length);
}
== options
S1 3\nS3 2
S1 5\nS3 2
S1 1\nS3 3
== output
S1 3
S3 2
== why
S2 and S4 end in term 2, which beats S1's longer log ending in term 1. S1 can still get 3 votes, from itself, S3 and S5, so it could win. S3 gets only itself and S5.
@end

@code js Should I vote?
`node` is `{ term, votedFor, log }`, where `log` is an array of entry terms. Write `vote(node, term, candidate, lastTerm, length)`: update the node and return `true` or `false`.
== starter
function vote(node, term, candidate, lastTerm, length) {
  node.votedFor = candidate;
  return true;
}
== solution
function vote(node, term, candidate, lastTerm, length) {
  if (term < node.term) return false;
  if (term > node.term) {
    node.term = term;
    node.votedFor = null;
  }
  if (node.votedFor !== null && node.votedFor !== candidate) return false;
  const myTerm = node.log.at(-1) ?? 0;
  if (lastTerm < myTerm) return false;
  if (lastTerm === myTerm && length < node.log.length) return false;
  node.votedFor = candidate;
  return true;
}
== tests
const n = { term: 2, votedFor: null, log: [1, 2] };
check("an old term is refused", vote(n, 1, "S9", 1, 9), false);
check("a good candidate", vote(n, 3, "S2", 2, 2), true);
check("asking twice is fine", vote(n, 3, "S2", 2, 2), true);
check("one vote per term", vote(n, 3, "S4", 2, 5), false);
check("a longer log with an older last term loses", vote(n, 4, "S1", 1, 7), false);
check("but the term was still adopted", [n.term, n.votedFor], [4, null]);
check("shorter log, same last term", vote(n, 4, "S3", 2, 1), false);
check("newer last term wins", vote(n, 4, "S5", 3, 1), true);
== wrong
function vote(node, term, candidate, lastTerm, length) {
  if (term < node.term) return false;
  if (term > node.term) { node.term = term; node.votedFor = null; }
  if ((node.votedFor !== null && node.votedFor !== candidate) || length < node.log.length) return false;
  node.votedFor = candidate;
  return true;
}
== wrong
function vote(node, term, candidate, lastTerm, length) {
  const myTerm = node.log.at(-1) ?? 0;
  if (term < node.term || lastTerm < myTerm || (lastTerm === myTerm && length < node.log.length)) return false;
  if (node.votedFor !== null && node.votedFor !== candidate) return false;
  node.term = term;
  node.votedFor = candidate;
  return true;
}
== hint
Handle the term first. A newer term clears the old vote even if you then refuse.
== hint
Compare the last terms. Only when they're equal does the length matter.
== why
The vote belongs to a term. Once a higher term appears, the old vote no longer counts, and the node has moved on even when it turns this candidate down.
@end

## One log, kept by a majority

Clients send writes to the leader. It adds each one to its log and sends it to the followers. An entry is **committed**, so it will never be lost or changed, once a majority has stored it.

Only then does the leader apply it and answer the client. Watch what that means when the network splits.

@viz A leader is cut off with one follower
Five nodes. Under each: its term, and how many log entries it holds.
== draw
import math
names = ["S1", "S2", "S3", "S4", "S5"]
at = {"S1": (1, 0), "S2": (0, 1), "S3": (3, 0), "S4": (4, 1), "S5": (3, 2)}
term = {n: 1 for n in names}
log = {n: ["a"] for n in names}
def g(edges, ok=None, bad=None): return graph(edges, nodes=names, at=at, directed=True, sub={n: f"t{term[n]}: {' '.join(log[n])}" for n in names}, ok=ok, bad=bad)
to = lambda lead, others: [(lead, o) for o in others]
show(g(to("S1", names[1:]), ok="S1"), note="Term 1. S1 leads, and entry `a` is on all five.")
show(g([("S1", "S2"), ("S3", "S4"), ("S3", "S5")], ok="S1"), note="The network splits. S1 and S2 can reach each other. S3, S4 and S5 can reach each other.")
log["S1"].append("b"); log["S2"].append("b")
show(g([("S1", "S2")], ok="S1"), vars(copies_of_b=2), note="A client on the left writes `b`. S1 gets it onto S2. That's 2 of 5.", ask=("Is b committed?", ["no, 2 of 5 is not a majority", "yes, every reachable node has it", "yes, the leader has it"]))
for n in ["S3", "S4", "S5"]: term[n] = 2
show(g([("S1", "S2"), *to("S3", ["S4", "S5"])], ok="S3"), note="On the right, heartbeats have stopped. S3 starts term 2 and gets 3 votes. There are now two nodes that believe they lead, in **different terms**.")
for n in ["S3", "S4", "S5"]: log[n].append("c")
show(g([("S1", "S2"), *to("S3", ["S4", "S5"])], ok=["S3", "S4", "S5"], bad=["S1", "S2"]), vars(copies_of_c=3), note="A client on the right writes `c`. It reaches 3 of 5 and **is committed**. S1 still can't commit anything.")
for n in ["S1", "S2"]: term[n] = 2
show(g(to("S3", names[:2] + names[3:]), ok="S3", bad=["S1", "S2"]), note="The network heals. S1 hears from term 2, which is higher than its own, and becomes a follower.")
for n in ["S1", "S2"]: log[n] = list(log["S3"])
show(g(to("S3", ["S1", "S2", "S4", "S5"]), ok=names), note="S3 makes their logs match its own. `b` is removed. Its client was never told it succeeded, so no promise is broken.")
@end

One detail: a new leader commits by counting copies only for entries of **its own term**. Earlier entries become committed along with the first of those.

@code js How far is it committed?
`matches` lists, for every node including the leader, the highest log position it's known to hold. `log` is the leader's array of entry terms, position 1 first. Return the highest position that's on a majority **and** was written in `term`. If there's none, return `commit`, the old value.
== starter
function commitIndex(matches, log, term, commit) {
  return Math.max(...matches);
}
== solution
function commitIndex(matches, log, term, commit) {
  const need = Math.floor(matches.length / 2) + 1;
  for (let pos = log.length; pos > commit; pos -= 1) {
    const holders = matches.filter((m) => m >= pos).length;
    if (holders >= need && log[pos - 1] === term) return pos;
  }
  return commit;
}
== tests
check("three of five hold position 3", commitIndex([4, 3, 3, 2, 1], [1, 1, 1, 1], 1, 0), 3);
check("the leader alone commits nothing", commitIndex([5, 1, 1], [1, 1, 1, 1, 1], 1, 1), 1);
check("an old-term entry isn't counted by itself", commitIndex([2, 2, 2, 0, 0], [1, 1], 2, 0), 0);
check("a new entry carries the old ones with it", commitIndex([3, 3, 3, 0, 0], [1, 1, 2], 2, 0), 3);
check("four nodes need three", commitIndex([2, 2, 1, 1], [1, 1], 1, 0), 1);
== wrong
function commitIndex(matches, log, term, commit) {
  const sorted = [...matches].sort((a, b) => b - a);
  return Math.max(commit, sorted[Math.floor(matches.length / 2)]);
}
== hint
Try positions from the end of the log downwards, and return the first that passes both tests.
== hint
A node holds position `pos` when its number in `matches` is at least `pos`.
== why
An entry from an old term can sit on a majority and still be overwritten by a later leader. Once an entry of the current term is on a majority, no node lacking it can win an election, and everything before it is safe too.
@end

## Locks that expire

Services use a consensus store to hand out locks, pick one worker as leader and hold settings. A lock usually expires, so a dead holder doesn't keep it forever. That makes a trap.

@viz A lock that expired while its owner slept
Times in seconds. The lock lasts 10.
== draw
a, b = (0, 10, "lock: A, token 33"), (10, 20, "lock: B, token 34")
show(spans([a], hi=0), note="A takes the lock at 0. It comes with **token 33**.")
show(spans([a, (2, 10, "A is paused")], bad=1), note="At 2 s A's process freezes, for example to clean up memory. It can't know time is passing.")
show(spans([a, (2, 16, "A is paused"), b], hi=2), note="At 10 s the lock expires. B takes it, with **token 34**, and writes the file at 12 s.")
show(spans([a, (2, 16, "A is paused"), b], bad=1), note="At 16 s A wakes, still believing it holds the lock, and sends its write.", ask=("What can stop A's write?", ["storage that rejects a token older than one it has seen", "A checking the clock before writing", "a longer expiry"]))
show(spans([a, (16, 16.6, "A writes with 33"), b], bad=1, ok=2), note="The storage has seen 34, so it refuses 33. This number is a **fencing token**.")
@end

Checking the time first doesn't help, because the pause can come between the check and the write. The thing being protected has to check.

@word fencing token, fencing tokens :: A number that grows with each lock grant, so the protected store can refuse an older holder.

@code js Storage that checks tokens
`write(token, key, value)` stores the value and returns `true`, unless a higher token has written **anything** before. Then it returns `false` and changes nothing.
== starter
class Storage {
  data = new Map();

  write(token, key, value) {
    this.data.set(key, value);
    return true;
  }
}
== solution
class Storage {
  data = new Map();
  highest = 0;

  write(token, key, value) {
    if (token < this.highest) return false;
    this.highest = token;
    this.data.set(key, value);
    return true;
  }
}
== tests
const s = new Storage();
check("A writes", s.write(33, "file", "a1"), true);
check("same holder writes again", s.write(33, "file", "a2"), true);
check("B writes", s.write(34, "file", "b1"), true);
check("A is too late", [s.write(33, "file", "a3"), s.data.get("file")], [false, "b1"]);
check("on any key", s.write(33, "other", "x"), false);
== wrong
class Storage {
  data = new Map();
  seen = new Map();
  write(token, key, value) {
    if (token < (this.seen.get(key) ?? 0)) return false;
    this.seen.set(key, token);
    this.data.set(key, value);
    return true;
  }
}
== hint
Remember the highest token you've accepted, one number for the whole store.
== why
Each grant from the lock service gets a larger number. The storage doesn't need to know about locks or clocks, only to refuse going backwards.
@end

## Why two sides can't both decide

A silent machine may be dead or only slow, and no timeout can tell which. So Raft's safety never depends on timing. Votes and commits need majorities, and any two majorities share a machine.

@pic Any two groups of three share a node
<svg viewBox="0 0 460 190">
  <rect class="box" x="20" y="60" width="64" height="56" rx="10"/>
  <text x="52" y="94">S1</text>
  <rect class="box" x="110" y="60" width="64" height="56" rx="10"/>
  <text x="142" y="94">S2</text>
  <rect class="mark" x="200" y="60" width="64" height="56" rx="10"/>
  <text x="232" y="94">S3</text>
  <rect class="box" x="290" y="60" width="64" height="56" rx="10"/>
  <text x="322" y="94">S4</text>
  <rect class="box" x="380" y="60" width="64" height="56" rx="10"/>
  <text x="412" y="94">S5</text>
  <path d="M20 48v-10h244v10M200 128v10h244v-10"/>
  <text x="142" y="24">one majority</text>
  <text x="322" y="170">another majority</text>
</svg>
== alt
Five nodes in a row. A bracket above covers the first three and a bracket below covers the last three. Both include the middle node.
@end

Timeouts only affect **progress**: set badly, you get needless elections, but no lost decisions.

@open A network fault splits five nodes into groups of 2 and 3. Explain why both sides can't elect a leader in the same term, and why the old leader on the small side does no harm.
== model
A leader needs 3 votes of 5. The side with 2 can't collect 3. Even with other splits, two groups of 3 would have to share a node, and that node votes once per term, so only one candidate gets a majority in any term.

The old leader can't get new entries onto 3 nodes, so it can't commit and can't tell a client "done". When it hears a higher term it steps down and its uncommitted entries are replaced. It could answer reads from old data if it didn't check, so a linearizable read has to confirm with a majority that it's still leader.
== rubric
- A majority is 3, and two majorities must share a node
- One vote per node per term
- The minority leader can't commit
- Notices that its reads could be stale
@end

@deep What Raft assumes
Raft assumes machines crash, pause or lose messages, but never lie. A machine that sends false messages, through a bug or an attacker, needs a different family of algorithms (Byzantine fault tolerance). It also assumes that term, vote and log are still on disk after a restart.

Don't write your own. Use a tested store such as etcd or ZooKeeper, or a database that has consensus built in.
@end

@ask
? Does adding nodes make writes faster?
No. Every write goes through one leader and waits for a majority. More nodes survive more failures and make each decision slightly slower. To scale writes you shard, often with one consensus group per shard.
? What happens if three of five are down?
No leader, no new commits. The cluster waits. It gives up availability so that it never decides two different things.
? Is a Redis key with an expiry a safe lock?
It's fine for avoiding duplicate work, where an occasional double run is harmless. If a double run corrupts data, you need fencing tokens checked by the thing being written.
? An interviewer asks "explain Raft"?
Say three things: one vote per node per term elects a leader by majority, the leader commits an entry once a majority has it, and voters refuse a candidate with an older log.
@end

@card How many failures can 5 nodes survive with majority decisions? :: 2. In general 2f + 1 nodes survive f.
@card Why can't two leaders be elected in one Raft term? :: Each node votes once per term, and two majorities share a node.
@card What is a fencing token? :: A number that grows with each lock grant. The protected store refuses older ones.
