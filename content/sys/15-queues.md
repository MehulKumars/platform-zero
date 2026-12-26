---
title: Queues and streams
goal: Move slow work off the request, and choose between a queue and a log.
min: 20
v: 2
needs: sys/databases
---
Someone signs up on your site. The server saves the account, sends a welcome email through another company's service, shrinks the profile photo and tells the analytics system. Then it answers.

@viz The visitor waits for all of it
Each bar is one step, in milliseconds from the start of the request.
== draw
steps = [(0, 20, "save account"), (20, 620, "send email"), (620, 1520, "resize photo"), (1520, 1600, "analytics")]
show(spans(steps[:1]), note="Saving the account takes **20 ms**. This is the only part the visitor needs before carrying on.")
show(spans(steps), vars(answer_sent_after="1600 ms"), note="Everything runs inside the request, one after another, so the visitor waits for the **sum**: 20 + 600 + 900 + 80 = 1600 ms.")
show(spans([(0, 20, "save account"), (20, 25, "write 3 notes")]), vars(answer_sent_after="25 ms"), note="Now the request saves the account, writes down three jobs for later and answers after **25 ms**.")
show(spans([(0, 20, "save account"), (20, 25, "notes"), (25, 625, "email"), (25, 925, "photo"), (925, 1005, "analytics")], ok=[0, 1]), vars(answer_sent_after="25 ms", all_done_after="1005 ms"), note="The work still takes as long as it did. It happens **after** the answer, and two programs can do parts of it at the same time.")
@end

@quiz The email company is down for ten minutes, and all the work runs inside the request. What do new visitors see?
+ Sign-up fails or hangs, although the account could have been saved | Right. The request only succeeds if every step does, so the email company's bad day becomes yours.
- Sign-up works, and the email arrives later | Nothing in this design keeps the email for later. When the call fails, there's nowhere to put the job.
- Only the welcome email is missing | That needs code that catches the error and remembers the email somewhere. There's no such place yet.
@end

### A list that another program keeps

That place is a **queue**: a list of jobs kept by a separate program. Your request writes a short note, "send the welcome email to user 812", and answers. Another process reads the note later.

@pic Three parts, three jobs
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="45" width="116" height="66" rx="10"/>
  <text x="68" y="74">producer</text>
  <text class="soft" x="68" y="98">your server</text>
  <path d="M126 78h38"/>
  <path class="solid" d="M164 70l12 8-12 8z"/>
  <rect class="main" x="176" y="30" width="108" height="96" rx="10"/>
  <text x="230" y="58">broker</text>
  <rect class="box" x="192" y="70" width="22" height="34" rx="4"/>
  <rect class="box" x="219" y="70" width="22" height="34" rx="4"/>
  <rect class="box" x="246" y="70" width="22" height="34" rx="4"/>
  <path d="M284 78h38"/>
  <path class="solid" d="M322 70l12 8-12 8z"/>
  <rect class="box" x="334" y="45" width="116" height="66" rx="10"/>
  <text x="392" y="74">consumer</text>
  <text class="soft" x="392" y="98">a worker</text>
  <text class="soft" x="230" y="150">messages wait here</text>
</svg>
== alt
The producer, your web server, puts messages into the broker. The consumer, a worker, takes them out. Messages wait in the broker in between.
@end

@word ~queue, queues :: A list of jobs waiting to be done, kept by a separate program so it survives when your server restarts.
@word ~broker, brokers :: The program that stores queued messages and hands them out.

The **producer** writes messages. The **broker** stores them. The **consumer**, often called a worker, reads them and does the work.

### Telling the client later

The answer now comes before the work, so the client needs a way to hear how it went. The usual way is `202 Accepted`, which in HTTP means "I've taken your request and haven't finished it", plus a job id.

@flow Ask once, then look again
== between Browser | Server
== steps
1 > 2 `POST /signup`
2 . saves the account, queues 3 jobs
2 > 1 `202 Accepted`, job `812`
1 > 2 `GET /jobs/812`
2 > 1 `waiting`, later `done` or `failed`
@end

Use a queue for work the user doesn't need in order to carry on. "Is this password right?" has to be answered in the request. A queue there would add a part that can fail and make the answer arrive later.

## Taken, hidden, then deleted

Workers crash. A queue must not lose the job when one does, so taking a message doesn't delete it.

@rule How a work queue treats a message
1. A message stays until a worker **acknowledges** it, which means "I've finished, delete it".
2. When a worker takes a message, the broker hides it from the others for a set time, the **visibility timeout**.
3. Acknowledged in time: deleted.
4. Not acknowledged in time: visible again, and another worker may take it.
@end

@word visibility timeout :: How long a queue hides a message that a worker has taken, before offering it to somebody else.

@walk text A worker dies halfway, with a 30 second timeout
== step
| row Visible: resize-7
| row Hidden:
A job to resize a photo is waiting.
== step
| time = 1 s
| row Visible:
| row Hidden: resize-7, worker A
Worker A takes it. It's hidden until 31 s, not deleted.
== step
| time = 12 s
Worker A's machine loses power. Nobody tells the broker. From outside, a dead worker and a slow one look the same.
== step
| time = 31 s
| ask: What does the broker do now? :: makes the message visible again | deletes the message | waits for worker A to come back
| row Visible: resize-7
| row Hidden:
No acknowledgement arrived in time.
== step
| time = 33 s
| row Visible:
| row Hidden: resize-7, worker B
Worker B takes it.
== step
| time = 35 s
| row Hidden:
| out: resize-7 acknowledged
B finishes and acknowledges. Only now is the message gone.
@end

So a job survives a crash, and the price is that one job can be run **twice**. The next lesson makes a second run harmless. First, build the rule.

@code js The visibility timeout
`send(msg)` adds a message. `receive()` returns the oldest visible message and hides it for `timeout` seconds, or returns `null`. `ack(msg)` deletes it. `now()` gives the time in seconds. Every message is a different string.

A `Map` keeps its keys in the order you added them.
== starter
class Queue {
  constructor(timeout, now) {
    this.timeout = timeout;
    this.now = now;
    this.messages = [];
  }
  send(msg) {
    this.messages.push(msg);
  }
  receive() {
    return this.messages.shift() ?? null;
  }
  ack(msg) {}
}
== solution
class Queue {
  constructor(timeout, now) {
    this.timeout = timeout;
    this.now = now;
    this.visibleAt = new Map(); // message -> when it may be taken
  }
  send(msg) {
    this.visibleAt.set(msg, this.now());
  }
  receive() {
    for (const [msg, at] of this.visibleAt) {
      if (at <= this.now()) {
        this.visibleAt.set(msg, this.now() + this.timeout);
        return msg;
      }
    }
    return null;
  }
  ack(msg) {
    this.visibleAt.delete(msg);
  }
}
== tests
let t = 0;
const q = new Queue(30, () => t);
q.send("a");
q.send("b");
check("the oldest comes first", q.receive(), "a");
check("a is hidden, so b comes next", q.receive(), "b");
check("nothing else is visible", q.receive(), null);
t = 29;
check("still hidden at 29 s", q.receive(), null);
q.ack("b");
t = 30;
check("a comes back at 30 s", q.receive(), "a");
t = 40;
q.ack("a");
t = 500;
check("acknowledged messages never come back", q.receive(), null);
== hint
`shift` throws the message away the moment it's handed out. What should happen to it instead?
== hint
Keep every message until `ack`. For each one, remember the time from which it may be taken.
== hint
`receive` looks for the first message whose time is `<= this.now()`, then moves that time to `this.now() + this.timeout`.
== wrong
class Queue {
  constructor(timeout, now) { this.messages = []; }
  send(msg) { this.messages.push(msg); }
  receive() { return this.messages.shift() ?? null; }
  ack(msg) {}
}
== why
Deleting on delivery means **at most once**: a crash loses the job. Deleting on acknowledgement means **at least once**: a crash repeats it. Set the timeout too short and a slow, healthy worker's job is handed out twice. Too long and a dead worker's job waits.
@end

## A spike builds a backlog

### The queue doesn't work faster

Your workers finish 2,000 jobs a second. For one minute, 5,000 a second arrive. Then traffic falls back to 500 a second.

@viz One minute of too much work
The line is the number of jobs waiting, second by second.
== draw
points, waiting = [(0, 0)], 0
for s in range(1, 181):
    arriving = 5000 if s <= 60 else 500
    waiting = max(0, waiting + arriving - 2000)
    points.append((s, waiting / 1000))
def look(upto, note, **kw):
    show(plot(lines=[(points[: upto + 1], "waiting", "hi")], x="seconds", y="thousand jobs", box=(0, 180, 0, 200)), vars(**kw), note=note)
look(20, "Each second, 5,000 come in and 2,000 go out. The pile grows by **3,000 a second**.", waiting="60,000")
look(60, "After a minute there are 3,000 × 60 = **180,000** jobs waiting.", waiting="180,000")
look(120, "The spike is over, but jobs still arrive. Only the **spare** capacity empties the queue: 2,000 - 500 = 1,500 a second.", waiting="90,000")
look(180, "180,000 / 1,500 = 120 seconds after the spike, the queue is empty. Three minutes of waiting for a one minute spike.", waiting="0")
@end

@rule Backlog arithmetic
1. The backlog grows at (arrival rate - finish rate).
2. It drains at (finish rate - arrival rate), the spare capacity.
3. Time to drain = backlog / spare capacity.
4. If arrivals stay at or above what you can finish, it never drains.
@end

@code js Follow the backlog
`backlog(arrivals, capacity)` gets the number of jobs arriving in each second, and how many the workers can finish in a second. Return the number still waiting after each second.
== starter
function backlog(arrivals, capacity) {
  return arrivals.map((jobs) => jobs - capacity);
}
== solution
function backlog(arrivals, capacity) {
  let waiting = 0;
  return arrivals.map((jobs) => {
    waiting = Math.max(0, waiting + jobs - capacity);
    return waiting;
  });
}
== tests
check("a spike builds up and drains", backlog([50, 50, 5, 5, 5, 5], 20), [30, 60, 45, 30, 15, 0]);
check("quiet traffic leaves nothing", backlog([5, 8], 20), [0, 0]);
check("spare capacity can't be saved up", backlog([0, 0, 30], 20), [0, 0, 10]);
check("never enough workers", backlog([25, 25, 25], 20), [5, 10, 15]);
== hint
The queue remembers. What was waiting a second ago is still there.
== hint
Keep one number, `waiting`. Add the new jobs, take away what the workers finish, and don't let it go below zero.
== wrong
function backlog(arrivals, capacity) {
  let waiting = 0;
  return arrivals.map((jobs) => {
    waiting = waiting + jobs - capacity;
    return Math.max(0, waiting);
  });
}
== why
If `waiting` could go negative, an idle second would be banked and spent on a later spike. Workers can't do jobs that haven't arrived.
@end

### When it gets too long

In production, watch the **age of the oldest message**. "40,000 waiting" may be fine or a disaster. "The oldest has waited 4 minutes" says what your users are living through.

A queue with no limit fills the broker's disk or memory if the spike never ends, and by then the jobs at the front are too old to matter. So decide what happens when it's full. That's **back pressure**, the slow end pushing back on the fast end: refuse new work (`429` or `503`), drop the least important, or make the producer wait.

@word back pressure :: A slow part telling the faster part that feeds it to stop or slow down.

## A log keeps what was read

Now three teams want to know about each order: email, warehouse and analytics. In one work queue each message goes to **one** worker, so they'd take each other's messages.

A **log**, also called a stream (Apache Kafka is the best known), works differently. Messages are added at the end and stay for a set time, read or not. Each reader remembers the number of the next one it wants, its **offset**.

@pic One log, two readers, two places
<svg viewBox="0 0 460 190">
  <rect class="box" x="30" y="70" width="80" height="50" rx="6"/>
  <rect class="box" x="112" y="70" width="80" height="50" rx="6"/>
  <rect class="box" x="194" y="70" width="80" height="50" rx="6"/>
  <rect class="box" x="276" y="70" width="80" height="50" rx="6"/>
  <rect class="dash" x="358" y="70" width="80" height="50" rx="6"/>
  <text x="70" y="101">0</text>
  <text x="152" y="101">1</text>
  <text x="234" y="101">2</text>
  <text x="316" y="101">3</text>
  <text class="soft" x="398" y="101">new</text>
  <text x="316" y="24">email is here</text>
  <path d="M316 34v22"/>
  <path class="solid" d="M308 56l8 12 8-12z"/>
  <text x="152" y="180">warehouse is here</text>
  <path d="M152 158v-24"/>
  <path class="solid" d="M144 134l8-12 8 12z"/>
</svg>
== alt
A row of messages numbered 0 to 3, with room for new ones at the end. The email readers are at message 3 and the warehouse readers at message 1.
@end

@word ~offset, offsets :: The number of the next message a reader of a log wants.
@word ~partition, partitions :: One of the separate lists a log is split into.

### Split into partitions

@rule How a partitioned log works
1. A log is split into **partitions**, each its own list.
2. A message with a key goes to the partition picked by the key, so equal keys share one.
3. Order is promised **within** a partition, not across them.
4. A **consumer group** is a set of workers sharing one job. Each partition is read by exactly one member of the group.
5. So members beyond the number of partitions sit idle.
6. Each group keeps its own offsets. Move one back to replay.
@end

@why Why keep what has been read?
A queue that deletes on acknowledgement has to know, when a message is sent, who will read it. A log doesn't care. Next year's fraud team can start a new group at offset 0 and read every order still kept, and no producer changes. The price is disk space, and parallel work fixed by the number of partitions.
@end

@code js A small partitioned log
`append(key, value)` puts `[key, value]` in partition `key % n` (keys are whole numbers) and returns that partition number. `poll(group, partition)` returns the next unread pair for that group and moves its offset, or returns `null`. `seek(group, partition, offset)` moves a group's offset.
== starter
class Log {
  constructor(n) {
    this.partitions = Array.from({ length: n }, () => []);
    this.offsets = {}; // "group:partition" -> next offset to read
  }
  append(key, value) {}
  poll(group, partition) {}
  seek(group, partition, offset) {}
}
== solution
class Log {
  constructor(n) {
    this.partitions = Array.from({ length: n }, () => []);
    this.offsets = {};
  }
  append(key, value) {
    const p = key % this.partitions.length;
    this.partitions[p].push([key, value]);
    return p;
  }
  poll(group, partition) {
    const id = `${group}:${partition}`;
    const at = this.offsets[id] ?? 0;
    if (at >= this.partitions[partition].length) return null;
    this.offsets[id] = at + 1;
    return this.partitions[partition][at];
  }
  seek(group, partition, offset) {
    this.offsets[`${group}:${partition}`] = offset;
  }
}
== tests
const log = new Log(3);
check("the key picks the partition", [log.append(7, "paid"), log.append(8, "paid"), log.append(7, "shipped")], [1, 2, 1]);
check("one order's events stay in order", [log.poll("mail", 1), log.poll("mail", 1)], [[7, "paid"], [7, "shipped"]]);
check("nothing more to read", log.poll("mail", 1), null);
check("another group starts at the beginning", log.poll("stock", 1), [7, "paid"]);
log.seek("mail", 1, 0);
check("seek replays", log.poll("mail", 1), [7, "paid"]);
check("an empty read gives null", log.poll("mail", 0), null);
log.append(9, "paid");
check("and doesn't skip what arrives later", log.poll("mail", 0), [9, "paid"]);
== hint
There's one offset for each pair of group and partition. A missing one means 0.
== hint
In `poll`, move the offset only when there was something to return.
== wrong
class Log {
  constructor(n) { this.partitions = Array.from({ length: n }, () => []); }
  append(key, value) { const p = key % this.partitions.length; this.partitions[p].push([key, value]); return p; }
  poll(group, partition) { return this.partitions[partition].shift() ?? null; }
  seek(group, partition, offset) {}
}
== why
With the order number as the key, "paid" and "shipped" for one order share a partition and are read in that order. With a random partition, "shipped" could be handled first.
@end

@quiz A log has 6 partitions. The group reading it is falling behind, so you raise it from 6 workers to 10. What happens?
- Each worker does less, and the lag shrinks | That's true of a work queue, where any worker takes any message. In a log group, work is divided by partition.
+ Four workers sit idle, and the lag doesn't change | Right. A partition has one reader per group. You need more partitions, or faster work on each message.
- Two workers share each busy partition | A partition belongs to one member of a group at a time, which is what keeps its order.
@end

## A message that won't go through

One message makes the worker crash every time: its photo file is broken. It's never acknowledged, so it comes back after every timeout, for ever.

@flow Give up after a few tries
== between Queue | Worker | Dead letter queue
== steps
1 > 2 resize-9, try 1
2 . crashes
1 > 2 resize-9, try 2
2 . crashes
1 > 2 resize-9, try 3
2 . crashes
1 > 3 moved aside, and someone is alerted
@end

The place it's moved to is a **dead letter queue**. It needs two things besides itself: an alert when something lands there, and a way to send those messages through again once the cause is fixed.

@word dead letter queue :: Where a message is put after failing several times, so a person can look at it.

@quiz Why not delete any message that fails?
- It would make the queue slower | Deleting is cheap. The trouble is what you delete.
+ A paid order could vanish because a server was restarting at the wrong moment | Right. Most failures pass. Only a message that keeps failing should be moved aside, and even then kept.
- The broker doesn't allow deleting | Acknowledging a message deletes it. You could, and you'd lose work.
@end

### Size it yourself

Now put a queue in a design. The simulator's capacities are teaching assumptions: an app server handles 500 requests a second, a shard 1,000 writes a second and a worker 400 jobs a second. It also offers a **rate limiter**, which refuses clients that send too much. You'll build one two lessons from now.

@design ticket-rush Ticket rush
Sales start at 10:00. In one minute traffic grows twentyfold, everyone wants to write, and bots are knocking too. Keep errors near zero, let queued work finish within three minutes, and don't pay for the peak all year.
== why
The workers don't need to match the peak. They need to empty the backlog quickly enough, and the queue holds the rest. The limiter is the cheapest part because it removes work instead of doing it.
@end

@deep Share groups in Kafka
Newer versions of Kafka also offer **share groups**. Their members can read the same partition, and each record is acknowledged one at a time, much as in a work queue. You give up ordered processing of a partition in exchange for more workers than partitions.
@end

@ask
? An interviewer asks: queue or log?
Ask who reads. One job done once by any free worker: a queue. Several independent readers, replay, or order per key: a log. Then say what you give up.
? Can my database be the queue?
For modest load, yes. A `jobs` table that workers read from is one less system to run, and a job can be added in the same transaction as your other data. A broker pays off when the rate or the number of readers grows.
@end

@card When is a message deleted from a work queue? :: When a worker acknowledges it. Without that before the visibility timeout, it's delivered again.
@card In a partitioned log, what limits how many workers in one group can help? :: The number of partitions, because each is read by one member of the group.
@card How long does a backlog take to drain? :: Backlog divided by the spare capacity (finish rate minus arrival rate).
