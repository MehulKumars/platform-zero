---
title: Terminus: the design review
goal: Present a complete design, defend its trade-offs, and find its weak spot before others do.
min: 30
capstone: yes
needs: sys/reliability, sys/realtime-search
---
The task: **a service for online food orders.** People browse menus, order and pay, and then see where their order is. 2 million orders a day, almost all between 12:00 and 14:00 and between 19:00 and 21:00.

@quiz Before you draw anything: which part of this must **never** be wrong?
- The menu | A menu that's a minute old does no harm.
- The courier's position on the map | A point that jumps now and then is annoying, nothing more.
+ Payment and the order itself | Right. So those need transactions and idempotency. Everything else can be cached, delayed or approximate. Separating the two is half of the design.

@end

@code py Peak load
2 million orders a day, 80% of them within 4 peak hours. Each order comes with 30 menu views and 20 position updates. Return the average per second **during the peak** for orders, views and updates, rounded.
== starter
def peak(orders, share, hours, views, updates):
    return 0, 0, 0
== solution
def peak(orders, share, hours, views, updates):
    per_s = orders * share / (hours * 3600)
    return round(per_s), round(per_s * views), round(per_s * updates)
== tests
check("the example", peak(2_000_000, 0.8, 4, 30, 20), (111, 3333, 2222))
check("another", peak(36000, 1, 1, 2, 3), (10, 20, 30))
== hint
Orders in the peak: orders × share. Divide by the seconds in 4 hours.
== why
111 orders a second is no problem for one good database. The 3,333 menu views belong in a cache, and the 2,222 position updates shouldn't go into the order database at all.
@end

@open Write the design in ten sentences or so: main parts, the path of an order, where each kind of data lives, and what's allowed to be late.
== model
The app talks to a load balancer in front of stateless servers in two zones. **Menus** live in PostgreSQL, are cached for a minute, and photos come from a CDN. **An order:** the app sends it with an idempotency key; we save it as "pending" in PostgreSQL in one transaction, together with a row in an outbox table, and answer at once. A worker reads the outbox, charges the payment provider with the same key, and sets the order to "paid" or "failed". Then the restaurant is told through a queue, with retries. **Courier positions** go to Redis, only the latest per courier, with an expiry of a minute, and to the customer by server-sent events. Orders are sharded by customer later, if one database is no longer enough. Late is fine for: menus (a minute), the map (a few seconds), email (minutes). Not for: whether you've paid.
== rubric
- Payment is idempotent, and separate from the request
- Menus are cached and photos come from a CDN
- Positions don't go into the main database
- Says explicitly which data may be out of date, and for how long
- Works if one zone or one worker fails
@end

@chat Defend it
The review. Neha has run systems like this for ten years, and she's friendly but thorough.
== goal
5
== script
[a] Neha: Nice and clear. What happens if the payment provider needs 30 seconds to answer?
> That won't happen, they guarantee 99.99%. -> trust (-2) Their promise pays you some money back. Your customers still see a spinner.
> The customer isn't waiting for it. The order is "pending", a worker does the charging, and there's a timeout with retries using the same key. -> pay (2) You've separated the slow part, and you say how repeats stay harmless.
> I'd add more servers. -> trust (-1) They'd all be waiting as well.
[pay] Neha: And if the worker crashes after charging, before it saves "paid"?
> The job is delivered again, we charge with the same key, and the provider returns the first result instead of charging twice. -> crash (2) That's exactly what the key is for.
> That's extremely rare. -> trust (-1) At 2 million orders a day, "one in a million" happens twice a day.
[trust] Neha: Suppose it happens on a Friday at 19:30. What does the customer see?
> I don't know. I'd need to work that out: they should see "payment pending", and it shouldn't block the order. -> crash (1) Admitting it and thinking aloud is better than bluffing.
> An error message. They can try again. -> twice (-2) And if the first payment did go through?
[twice] Neha: Then they've paid twice. This is the part I'd want to see again next week.
END Not approved yet. The rest was good. In a payment system, "try again" is the most dangerous sentence there is.
[crash] Neha: Good. Last question: what's the weakest point of your design?
> Honestly, the single order database. If it fails, no new orders for the minute it takes to switch to the standby. I'd practise that switch every month. -> done (3) You know your weak spot, its cost, and what you do about it.
> I don't see one. -> none (-2) Every design has one. Not seeing it is the weak point.
> There are many. Everything can fail. -> none (-1) True, and it helps nobody. Which one would you fix first?
[none] Neha: There always is one. Let's look for it together before we build this.
END Approved with conditions. You'll be asked this in every review, so prepare the answer.
[done] Neha: That's what I would have said. Approved. Write down the monthly practice, or it won't happen.
END Approved. She liked that you named the weak spot yourself.
== debrief
Good reviews aren't about winning. Say what happens when each part is slow, crashes, or does something twice. And always bring your own answer to "what's the weakest point?"
@end

@open An interviewer says: "Now it has to work in five countries." What changes, and what doesn't?
== model
Most people order in their own country, so I'd run one independent copy per region: the data stays close, and often has to by law. Accounts, menus and orders live in the customer's region. What becomes hard is anything that crosses regions: one login everywhere, and reports over all countries, which I'd build from copies that may be hours old. Payment providers, currencies, taxes and languages differ and need to be configurable. The path of an order stays exactly the same, and that's a good sign for the design.
== rubric
- Keeps data in its region, with a reason (speed or law)
- Names what crosses regions and how it's handled
- Mentions currency, tax or payment differences
- Says what stays the same
@end

@ask
? How do I practise this alone?
Take an app you use every day. Estimate, draw, then ask of each arrow: "What if this is slow? What if it happens twice?" Then read how the company really did it. Many publish it on their engineering blogs.
? How much detail do interviewers want?
Start broad, then go deep in **one** part, ideally one you suggest yourself. Depth in one place shows more than a list of names.
? What is an outbox table?
You write the order and "please send this event" in the same transaction. A worker sends the events afterwards. So you never have one without the other.
@end

@card Three questions for every arrow in a design? :: What if it's slow? What if it fails? What if it happens twice?
@card Why say your design's weakest point yourself? :: It shows you understand it, and that you've already thought about what to do.
