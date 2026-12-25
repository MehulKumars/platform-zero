---
title: Queues and streams
goal: Move slow work off the request, and choose between a queue and a log.
min: 30
needs: sys/databases
---
Someone signs up on your site. The server saves the account (20 ms), sends a welcome email through another company's service (600 ms), shrinks their profile photo (900 ms) and tells the analytics system (80 ms). Then it answers.

@quiz The email company is down for ten minutes. All four jobs run inside the sign-up request, one after another. What do new visitors see?
+ Sign-up fails or hangs, although the account could have been saved | Right. The request can only succeed if every step succeeds, so the email company's bad day becomes yours.
- Sign-up works, and the email arrives later | Nothing in this design keeps the email for later. When the call fails, the request has an error and nowhere to put the job.
- Only the welcome email is missing | That needs code that catches the error and remembers the email somewhere. So far there's no such place.
@end

That place is a **queue**: a list of jobs kept by a separate program. Your request writes a short note, "send the welcome email to user 812", and answers. Another process reads the note and does the work when it can.

@viz The same sign-up, with and without a queue
Each bar is one step, in milliseconds from the start of the request. Watch where "answer sent" falls.
== draw
show(spans([(0, 20, "save account"), (20, 620, "send email"), (620, 1520, "resize photo"), (1520, 1600, "analytics")]), vars(answer_sent_after="1600 ms"), note="Everything inside the request. The visitor waits for the **sum**: 20 + 600 + 900 + 80 = 1600 ms.")
show(spans([(0, 20, "save account"), (20, 25, "put 3 jobs in queue")]), vars(answer_sent_after="25 ms"), note="With a queue, the request saves the account, writes three notes and answers after 25 ms.")
show(spans([(0, 20, "save account"), (20, 25, "queue"), (25, 625, "worker 1: email"), (25, 925, "worker 2: photo"), (925, 1005, "worker 2: analytics")], ok=[0, 1]), vars(answer_sent_after="25 ms", all_work_done_after="1005 ms"), note="The work still takes as long as it did. It happens **after** the answer, and two workers can do parts of it at the same time.")
@end

Three words name the parts. The **producer** writes messages (your web request). The **broker** is the program that stores them. The **consumer**, often called a worker, reads them and does the work.

Because the answer comes before the work, you need a way to report the result. The usual one: answer `202 Accepted`, which in HTTP means "I've taken your request and haven't finished it", with a **job id**. The client can later ask `GET /jobs/812` and hear `waiting`, `done` or `failed`.

## A queue hands each message to one worker

@rule How a work queue treats a message
1. A message stays in the queue until a worker **acknowledges** it, which means "I've finished, delete it".
2. When a worker takes a message, the broker hides it from other workers for a set time, the **visibility timeout**.
3. Acknowledged in time: the message is deleted.
4. Not acknowledged in time: the message becomes visible again, and another worker may take it.
@end

Rule 4 is how work survives a crash. It also means one message can be handled twice. Watch it happen with a visibility timeout of 30 seconds.

@walk text A worker dies halfway
== step
| time = 0 s
| row Visible: resize-7
| row Hidden:
The message is waiting.
== step
| time = 1 s
| row Visible:
| row Hidden: resize-7 (worker A, until 31 s)
Worker A takes it. It's hidden, not deleted (rule 2).
== step
| time = 12 s
Worker A's machine loses power. Nobody tells the broker. From outside, a dead worker and a slow one look the same.
== step
| time = 31 s
| ask: What does the broker do at 31 s? :: makes the message visible again | deletes the message | waits for worker A to come back
| row Visible: resize-7
| row Hidden:
No acknowledgement arrived in time, so rule 4 applies.
== step
| time = 33 s
| row Visible:
| row Hidden: resize-7 (worker B, until 63 s)
Worker B takes it.
== step
| time = 35 s
| row Hidden:
| out: resize-7 done and acknowledged
B finishes and acknowledges. Only now is the message gone.
@end

The next lesson is about making a second run harmless. First, build the rule yourself.

@code py The visibility timeout
Write a queue. `send(msg)` adds a message. `receive()` returns the oldest visible message and hides it for `timeout` seconds, or returns `None`. `ack(msg)` deletes it. `now()` gives the time in seconds. Messages are different strings.
== starter
class Queue:
    def __init__(self, timeout, now):
        self.timeout = timeout
        self.now = now
        self.messages = []

    def send(self, msg):
        self.messages.append(msg)

    def receive(self):
        if self.messages:
            return self.messages.pop(0)
        return None

    def ack(self, msg):
        pass
== solution
class Queue:
    def __init__(self, timeout, now):
        self.timeout = timeout
        self.now = now
        self.visible_at = {}   # message -> time it may be taken, in order of sending

    def send(self, msg):
        self.visible_at[msg] = self.now()

    def receive(self):
        for msg, at in self.visible_at.items():
            if at <= self.now():
                self.visible_at[msg] = self.now() + self.timeout
                return msg
        return None

    def ack(self, msg):
        self.visible_at.pop(msg, None)
== tests
t = [0]
q = Queue(30, lambda: t[0])
q.send("a"); q.send("b")
check("oldest first", q.receive(), "a")
check("a is hidden, so b comes next", q.receive(), "b")
check("nothing else is visible", q.receive(), None)
t[0] = 29
check("still hidden at 29 s", q.receive(), None)
q.ack("b")
t[0] = 30
check("a comes back at 30 s", q.receive(), "a")
t[0] = 40
q.ack("a")
t[0] = 500
check("acknowledged messages never come back", q.receive(), None)
== hint
`pop` throws the message away at the moment it's handed out. What should happen to it instead?
== hint
Keep every message until `ack`. For each one, remember the time from which it may be taken.
== hint
`receive` looks for the first message whose time is `<= now()`, then moves that time to `now() + timeout`.
== wrong
class Queue:
    def __init__(self, timeout, now):
        self.messages = []
    def send(self, msg): self.messages.append(msg)
    def receive(self): return self.messages.pop(0) if self.messages else None
    def ack(self, msg): pass
== why
Deleting on delivery is **at most once**: a crash loses the job. Deleting on acknowledgement is **at least once**: a crash repeats it. Real brokers let you choose the timeout. Too short, and a slow but healthy worker's job is handed out twice. Too long, and a dead worker's job waits.
@end

## A queue hides a spike, it doesn't add capacity

Say your workers can finish 2,000 jobs a second. For one minute, 5,000 a second arrive. Afterwards traffic falls back to 500 a second.

@walk text Backlog and drain time
== step
| arriving = 5000 /s
| done = 2000 /s
| backlog = 0
Each second of the spike, 5,000 jobs come in and 2,000 go out.
== step
| growth = 3000 /s
| backlog = 180000
The difference piles up: 3,000 a second for 60 seconds is 180,000 jobs waiting.
== step
| ask: A job that arrives in the last second of the spike waits about how long? :: 90 s | 36 s | 1 s
| wait = 90 s
It joins behind 180,000 jobs, and they're cleared at 2,000 a second: 180,000 / 2,000 = 90 seconds.
== step
| arriving = 500 /s
| growth = -1500 /s
The spike ends, but new jobs still arrive. Only the **spare** capacity shrinks the backlog: 2,000 - 500 = 1,500 a second.
== step
| drain_time = 120 s
| backlog = 0
180,000 / 1,500 = 120 seconds after the spike ends, the queue is empty again.
@end

@rule Backlog arithmetic
1. Backlog grows at (produce rate - consume rate) while that is above zero.
2. It drains at (consume rate - produce rate) while that is above zero.
3. Time to drain = backlog / (consume rate - produce rate).
4. If the produce rate stays at or above the consume rate, the backlog never drains.
@end

@code py Follow the backlog
`backlog(arrivals, capacity)` gets the number of jobs arriving in each second, and how many the workers can finish in a second. Return the number still waiting after each second.
== starter
def backlog(arrivals, capacity):
    result = []
    for jobs in arrivals:
        result.append(jobs - capacity)
    return result
== solution
def backlog(arrivals, capacity):
    result = []
    waiting = 0
    for jobs in arrivals:
        waiting = max(0, waiting + jobs - capacity)
        result.append(waiting)
    return result
== tests
check("a spike builds up and drains", backlog([50, 50, 5, 5, 5, 5], 20), [30, 60, 45, 30, 15, 0])
check("quiet traffic leaves nothing", backlog([5, 8], 20), [0, 0])
check("spare capacity can't be saved for later", backlog([0, 0, 30], 20), [0, 0, 10])
check("never enough workers", backlog([25, 25, 25], 20), [5, 10, 15])
== hint
The queue remembers. What was waiting a second ago is still there.
== hint
Keep one number, `waiting`, and add the new jobs to it, then take away what the workers finish. It can't go below zero.
== wrong
def backlog(arrivals, capacity):
    result, waiting = [], 0
    for jobs in arrivals:
        waiting = waiting + jobs - capacity
        result.append(max(0, waiting))
    return result
== why
The wrong version lets `waiting` go negative, as if an idle second could be banked and spent on a later spike. Idle workers can't do jobs that haven't arrived.
@end

The number to watch in production is the **age of the oldest message**. "40,000 waiting" may be fine or a disaster, depending on how fast they're handled. "The oldest has waited 4 minutes" says what your users are living through.

A queue with no limit looks safe and isn't. If the spike never ends, it grows until the broker's disk or memory is full, and the jobs at the front are so old that nobody wants them. So decide what happens when it's full. This is **back pressure**: the slow end pushes back on the fast end. You can refuse new work (with `429` or `503`), drop the least important work, or make the producer wait.

## A log keeps messages, and readers keep their place

Now three teams want to know about each order: email, warehouse and analytics. With one work queue, each message goes to **one** worker, so they'd take each other's messages.

A **log** (also called a stream; Apache Kafka is the best known) works differently. Messages are added to the end and stay there for a set time, read or not. Each reader remembers the number of the next message it wants, its **offset**.

@rule How a partitioned log works
1. A log is split into **partitions**. Each is its own append-only list.
2. A message with a key goes to the partition picked by the key, so equal keys share a partition.
3. Order is promised **within one partition**, not across partitions.
4. A **consumer group** is a set of workers sharing one job. Each partition is read by exactly one member of the group.
5. So a group can't usefully have more working members than there are partitions. Extra members sit idle.
6. Each group keeps its own offsets. Moving an offset back replays the messages.
@end

@why Why keep what has been read?
A queue that deletes on acknowledgement has to know, at the time of sending, who will read. A log doesn't care. Next year's fraud team can start a new group at offset 0 and read every retained order, and no producer changes. You can also rewind after a bug and process an hour again. The price is disk space, and rule 5: parallelism is fixed by the number of partitions, so you choose it with room to grow.
@end

@predict py Two groups read one partition
log = ["order 1", "order 2", "order 3"]
offsets = {"email": 0, "warehouse": 0}

def poll(group, n):
    start = offsets[group]
    batch = log[start:start + n]
    offsets[group] = start + len(batch)
    return batch

poll("email", 2)
print(poll("warehouse", 1))
print(poll("email", 2))
== output
['order 1']
['order 3']
== why
Reading removes nothing. Each group only moves its own number: `email` is at 2 after its first poll, and `warehouse` still starts at 0.
@end

@code py A small partitioned log
Finish `Log`. `append(key, value)` puts `(key, value)` in partition `key % n` (keys are whole numbers) and returns that partition number. `poll(group, partition)` returns the next unread pair for that group and moves its offset, or returns `None`. `seek(group, partition, offset)` moves a group's offset.
== starter
class Log:
    def __init__(self, n):
        self.partitions = [[] for _ in range(n)]
        self.offsets = {}   # (group, partition) -> next offset to read

    def append(self, key, value):
        pass

    def poll(self, group, partition):
        pass

    def seek(self, group, partition, offset):
        pass
== solution
class Log:
    def __init__(self, n):
        self.partitions = [[] for _ in range(n)]
        self.offsets = {}

    def append(self, key, value):
        p = key % len(self.partitions)
        self.partitions[p].append((key, value))
        return p

    def poll(self, group, partition):
        at = self.offsets.get((group, partition), 0)
        messages = self.partitions[partition]
        if at >= len(messages):
            return None
        self.offsets[(group, partition)] = at + 1
        return messages[at]

    def seek(self, group, partition, offset):
        self.offsets[(group, partition)] = offset
== tests
log = Log(3)
check("the key picks the partition", [log.append(7, "paid"), log.append(8, "paid"), log.append(7, "shipped")], [1, 2, 1])
check("one order's events stay in order", [log.poll("mail", 1), log.poll("mail", 1)], [(7, "paid"), (7, "shipped")])
check("nothing more to read", log.poll("mail", 1), None)
check("another group starts at the beginning", log.poll("stock", 1), (7, "paid"))
log.seek("mail", 1, 0)
check("seek replays", log.poll("mail", 1), (7, "paid"))
log.append(9, "paid")
check("an empty read doesn't skip later messages", (log.poll("mail", 0), log.poll("mail", 0)), ((9, "paid"), None))
== hint
The offsets dictionary has one entry per pair of group and partition. A missing entry means 0.
== hint
In `poll`, only move the offset when there was something to return.
== wrong
class Log:
    def __init__(self, n):
        self.partitions = [[] for _ in range(n)]
        self.offsets = {}
    def append(self, key, value):
        p = key % len(self.partitions); self.partitions[p].append((key, value)); return p
    def poll(self, group, partition):
        m = self.partitions[partition]
        return m.pop(0) if m else None
    def seek(self, group, partition, offset): pass
== why
Using the order number as the key puts "paid" and "shipped" for one order in one partition, so they're read in that order. If you picked the partition at random, "shipped" could be handled before "paid".
@end

@quiz A topic (a named log) has 6 partitions. The consumer group reading it is falling behind, so you raise it from 6 workers to 10. What happens?
- Each worker now does less, and the lag shrinks | That would be true of a work queue, where any worker can take any message. In a log group, work is divided by partition.
+ Four workers sit idle, and the lag doesn't change | Right, by rules 4 and 5. You need more partitions, or faster work per message.
- Two workers share each busy partition | A partition belongs to one member of the group at a time, which is what keeps its order.
@end

## One bad message

@quiz One message makes the worker crash every time: its photo file is broken. With the visibility timeout, what happens, and what do you want?
- It's delivered once, fails and is gone | It was never acknowledged, so it comes back, for ever.
+ It comes back again and again, so after a few attempts move it aside and alert someone | Right. That other place is a **dead letter queue**. Someone reads it, fixes the cause and puts the messages back.
- Delete any message that fails | Then a paid order can vanish because a server was restarting at the wrong moment.
@end

A dead letter queue needs two things besides itself: an alert when something lands in it, and a way to send those messages through again once the cause is fixed.

The next exercise is a simulator. Its capacities are teaching assumptions: an app server handles 500 requests a second, a shard 1,000 writes a second and a worker 400 jobs a second. It also offers a **rate limiter**, which refuses clients that send too much. You'll build one two lessons from now.

@design ticket-rush Ticket rush
Sales start at 10:00. In one minute, traffic grows twentyfold, everyone wants to write, and bots are knocking too. Keep errors near zero, and let queued work finish within three minutes, without paying for the peak all year.
== why
The workers don't need to match the peak. They need to match how quickly the backlog must empty, and the queue holds the rest. The limiter is the cheapest part because it removes work instead of doing it.
@end

@deep Share groups in Kafka
Since rule 5 ties parallelism to partitions, newer versions of Kafka also offer **share groups**. The members of a share group can read the same partition, and each record is acknowledged one at a time, much as in a work queue. You give up ordered processing of a partition in exchange for more workers than partitions.
@end

@ask
? What does the user see if the work happens later?
Say so plainly: "We've received your order. You'll get a confirmation in a moment." For tickets, show their place in line and update it.
? Should everything go through a queue?
No. If the user needs the answer to carry on, such as "is this password right", do it in the request. A queue adds a part that can fail and makes results arrive later.
? Can my database be the queue?
For modest load, yes: a `jobs` table that workers read from is one less system to run, and a job can be added in the same transaction as your other data. A broker pays off when the rate or the number of readers grows.
@end

@card When is a message deleted from a work queue? :: When a worker acknowledges it. Without an acknowledgement before the visibility timeout, it's delivered again.
@card In a partitioned log, what limits how many workers in one group can help? :: The number of partitions, because each partition is read by one member of the group.
@card How long does a backlog take to drain? :: Backlog divided by (consume rate minus produce rate).
