---
title: Ask first, then estimate
goal: Turn "design Instagram" into numbers that rule designs in or out.
min: 12
---
System design has no single right answer, which is what makes it uncomfortable. It does have a right **process**: find out what matters, estimate how big it is, draw the simplest thing that could work, then find where it breaks.

@quiz "Design a photo sharing app." What's your first sentence?
- "I'd use Kafka and Cassandra" | You've picked tools for a problem nobody has described.
+ "Who uses it, and which two or three things must it do well?" | Right. Uploading and viewing a feed? Or search, messages and stories too? The scope decides everything.
- "How many servers do we have?" | That comes out of the design. It doesn't go into it.

@end

Then come numbers. You need only a few to work with:

- A day has about **100,000 seconds** (86,400).
- So 1 million requests a day is about **12 per second**. That's less than most people expect.
- Peaks are often **2 to 5 times** the average.
- One character is about 1 byte, a phone photo 2 to 3 MB, and a minute of video tens of MB.

@code py Back of the envelope
10 million people use the app each day. Each views 50 photos and uploads 0.2. A photo is stored at 2 MB. Peak is 3 times the average. Work out peak views per second, peak uploads per second, and new storage per year in **TB** (1 TB = 1,000,000 MB, 365 days). Use 86,400 seconds, and round to whole numbers.
== starter
def estimate(users, views, uploads, mb, peak):
    views_per_s = 0
    uploads_per_s = 0
    tb_per_year = 0
    return views_per_s, uploads_per_s, tb_per_year

print(estimate(10_000_000, 50, 0.2, 2, 3))
== solution
def estimate(users, views, uploads, mb, peak):
    day = 86_400
    views_per_s = round(users * views / day * peak)
    uploads_per_s = round(users * uploads / day * peak)
    tb_per_year = round(users * uploads * mb * 365 / 1_000_000)
    return views_per_s, uploads_per_s, tb_per_year

print(estimate(10_000_000, 50, 0.2, 2, 3))
== tests
check("the example", estimate(10_000_000, 50, 0.2, 2, 3), (17361, 69, 1460))
check("smaller", estimate(86_400, 10, 1, 1, 1), (10, 1, 32))
== hint
Per day first: users × views. Then divide by the seconds in a day, then multiply by the peak factor.
== hint
Storage grows with the average, not the peak.
== why
Look at what the numbers say: 250 times more views than uploads, and 1.5 petabytes a year. So reading must be cheap (caches, a CDN), and photos don't belong in the database.
@end

@quiz What do you conclude from "17,000 views and 70 uploads per second"?
+ Optimise for reading: cache a lot, and do extra work at upload time | Right. For example, make small versions of each photo once, when it's uploaded.
- We need a very fast database for writing | 70 writes a second is easy for a single machine.
- We need thousands of servers | A server often handles hundreds or thousands of simple requests a second.

@end

@open Someone asks you to design a "typing…" indicator for a chat app. Which questions would you ask, and which one changes the design most?
== model
Is it for one-to-one chats, or also for groups, and how large? How quickly must it appear, and is it a problem if one is lost? How many people are online at the same time? The most important one is whether losing one matters. It doesn't: a missed "typing" is forgotten in three seconds. So I'd store nothing, send it straight through the open connection, limit it to one every few seconds, and have it expire by itself. Group size comes second, because with 1,000 members each key press would fan out to 1,000 people.
== rubric
- Asks about scale or group size
- Asks whether losing or delaying one is acceptable
- Notices that it needn't be stored
- Links at least one answer to a design decision
@end

@ask
? How accurate do estimates need to be?
Within a factor of 3 is plenty. You want to know whether it's 10 or 10,000 per second. Say your assumptions out loud, and round hard.
? What are non-functional requirements?
How well it must work, rather than what it does: speed, availability, consistency, cost, privacy. They usually decide the design.
@end

@card One million requests a day is about how many per second? :: About 12. A day has 86,400 seconds, so roughly 100,000.
@card First step of any system design? :: Agree on scope and what matters most, before naming any technology.
