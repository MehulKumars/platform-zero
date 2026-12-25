---
title: Queues and doing it later
goal: Take slow work out of the request, and handle messages that arrive twice.
min: 13
needs: sys/databases
---
Someone signs up. You save the account, send an email, resize their photo and tell the analytics system. Must they wait for all that? No: save the account, put the rest in a **queue**, and answer.

@quiz What does a queue between two services give you?
- It makes the work itself faster | The same work still has to be done.
+ The producer doesn't wait, spikes turn into a backlog, and if the consumer is down, nothing is lost | Right. The price: results come later, and there's one more thing to run.
- Guaranteed order and exactly one delivery | Neither, usually. Read on.

@end

Most queues promise **at least once**. A worker may finish a job and crash just before saying so, and then the job is delivered again. So the same message will arrive twice one day. That's not a bug to fix, it's a fact to design for.

@code py Charge only once
`handle(event)` receives payment events, sometimes more than once. Each has an `id`. Charge each event exactly once. If charging fails with an error, the event must be handled again next time.
== starter
class Payments:
    def __init__(self, charge):
        self.charge = charge

    def handle(self, event):
        self.charge(event["user"], event["amount"])
== solution
class Payments:
    def __init__(self, charge):
        self.charge = charge
        self.done = set()

    def handle(self, event):
        if event["id"] in self.done:
            return
        self.charge(event["user"], event["amount"])
        self.done.add(event["id"])
== tests
log = []
p = Payments(lambda u, a: log.append((u, a)))
e = {"id": "e1", "user": "asha", "amount": 50}
p.handle(e); p.handle(dict(e))
check("charged once", log, [("asha", 50)])
p.handle({"id": "e2", "user": "asha", "amount": 50})
check("a second, equal purchase counts", len(log), 2)
state = {"broken": True}; done = []
def shaky(u, a):
    if state["broken"]: raise ConnectionError("down")
    done.append(u)
q = Payments(shaky)
try: q.handle(e)
except ConnectionError: pass
state["broken"] = False; q.handle(e)
check("a failed charge is tried again", done, ["asha"])
== wrong
class Payments:
    def __init__(self, charge): self.charge = charge; self.done = set()
    def handle(self, event):
        if event["id"] in self.done: return
        self.done.add(event["id"])
        self.charge(event["user"], event["amount"])
== hint
Remember the ids you've finished. When exactly should you add an id: before or after charging?
== hint
Adding before means a failed charge is never tried again.
== why
There's still a gap: crash *between* charging and remembering, and it's charged twice. To close it, send the event's id to the payment provider as an **idempotency key**, so that they recognise a repeat too.
@end

@quiz One broken message crashes the worker. It goes back into the queue, and crashes the next worker. What do you need?
- More workers | They'll crash too.
+ After a few attempts, put it in a **dead letter queue** and raise an alert | Right. One poisoned message mustn't block the others, and someone should take a look.
- Delete messages that fail | Then an order disappears without anyone noticing.

@end

@design ticket-rush Ticket rush
Sales start at 10:00. In one minute, traffic grows twentyfold, everyone wants to write, and bots are knocking too. Keep errors near zero without paying for that peak all year.
== why
You sized the workers for how quickly the backlog should empty, not for the peak. The queue absorbed the spike. The rate limiter was the cheapest part by far, because it removed work instead of handling it.
@end

@ask
? What does the user see if the work happens later?
Be honest: "We've received your order. You'll get a confirmation in a moment." For tickets, show a place in line.
? Queue or log (such as Kafka)?
In a queue, a message disappears once it's handled. A log keeps everything, and each reader remembers its own position. So several systems can read the same events, and read them again later.
? How do I notice that workers can't keep up?
Watch the **age of the oldest message**. It tells you more than the number of messages.
@end

@card What does "at least once" mean for your code? :: The same message can arrive twice, so handling must be idempotent. Remember the ids you've finished.
@card What is a dead letter queue? :: Where messages go after failing several times, so they don't block the rest and someone can look at them.
