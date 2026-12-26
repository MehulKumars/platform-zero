---
title: Stories and acceptance criteria
goal: Write requirements small enough to build and clear enough to test.
min: 20
v: 2
needs: ship/discovery
---
A bike rental shop asks for one thing: *"Customers should be able to cancel easily."* Two developers build it.

@flow One sentence, two products
== between Customer | Developer A's shop | Developer B's shop
== steps
1 > 2 cancels on the day of the ride
2 > 1 all your money back
1 > 3 cancels on the day of the ride
3 > 1 too late, refused
@end

@quiz Which sentence would have stopped them disagreeing?
- "Cancelling should be quick and user friendly." | Both developers would say theirs is.
- "The system shall support cancellation functionality." | Longer words, same gap.
+ "A customer who cancels 24 hours or more before pickup gets all their money back." | Right. You can set up that situation, try it, and get a yes or no.
@end

A **requirement** is something the product must do or be. Teams often write one as a **user story**, which names who, what and why:

> As a customer, I want to cancel my booking, so that I don't pay for a ride I can't take.

It's a reminder to have a conversation, and it leaves the detail out on purpose. The detail goes into **acceptance criteria**: the checks that decide whether the story is finished.

@anatomy text A criterion in the given, when, then shape
Given pickup is in 3 hours,
when the customer cancels,
then half of the money is refunded.
== part pickup is in 3 hours :: The situation | What's already true. It names exact values.
== part the customer cancels :: The action | The one thing that happens.
== part half of the money is refunded :: The result | What you can look for afterwards.
@end

@why Why write it as a test
"Cancel easily" reads as finished, and it isn't. Writing "given pickup is in 3 hours" forces a question the sentence hid: what happens at 3 hours? Then someone asks about 30 hours, and about after pickup.

Every gap shows up as a blank you can't fill. Filling it now costs a question to the owner. Found later, it costs a refund row with a customer.
@end

## When two things decide, use a table

When the result depends on more than one thing, sentences start to overlap. A **decision table** has a column for each thing that matters, a column for the result and a row per case. You read from the top until a row fits.

| Already cancelled? | Time left before pickup | Result |
|---|---|---|
| yes | any | refused |
| no | none, or pickup has passed | refused |
| no | 24 hours or more | full refund |
| no | less than 24 hours | half, rounded down |

The table is finished when every possible situation lands on a row. Mistakes hide at the **boundaries**, the exact values where one row hands over to the next.

@walk text Testing the table at its boundaries
A booking cost 901 rupees. Pickup is on Wednesday at 09:00.
== step
| now = Tuesday 09:00
| time left = 24 hours exactly
| result = full refund, 901
"24 hours or more" includes 24. If the owner had said "more than 24 hours", this customer would get half.
== step
| now = Tuesday 09:01
| time left = 23 hours 59 minutes
| result = half, 450
One minute later the booking is on the other side. Half of 901 is 450.5, and the table says to round down.
== step
| ask: And at Wednesday 09:00 exactly? :: refused | half, 450 | full refund
| now = Wednesday 09:00
| time left = none
| result = refused
The second row says "none, or pickup has passed", so the moment of pickup is already too late. Somebody had to decide that, and now it's written down.
== step
| booking = already cancelled
| result = refused
The first row wins whatever the clock says. Without it, pressing the button twice could pay twice.
@end

These are **edge cases**. To hunt for them, ask about each input: zero, one, many, the exact limit, twice, too late, somebody else's, and the network dropping halfway.

@sort The shop now delivers bikes. What's the charge in rupees?
The first row that fits wins.

| Collects from shop? | Order total | Outside town? | Charge |
|---|---|---|---|
| yes | any | any | 0 |
| no | 999 or more | no | 0 |
| no | 999 or more | yes | 80 |
| no | under 999 | no | 60 |
| no | under 999 | yes | 140 |
== buckets
0
60
80
140
== items
1 Collects, order of 100, lives outside town | The first row. Collecting is free, however small the order.
1 Delivery in town, order of exactly 999 | "999 or more" includes 999.
3 Delivery outside town, order of exactly 999 | The same boundary, on the outside town row.
2 Delivery in town, order of 998 | One rupee short of the free row.
4 Delivery outside town, order of 998 | Under 999 and outside town.
3 Delivery outside town, order of 5,000 | A big order still pays for the distance.
== why
These six make a good set of test cases: every row once, and both sides of the boundary. When the owner changes a price, she changes one cell, and you know which case changes with it.
@end

## Say how well, with numbers

**Functional** requirements say what the product does. **Non-functional** ones say how well: speed, security, behaviour under heavy use, and **accessibility** (whether people with disabilities can use it). Nobody asks for them until they're missing.

"Fast" isn't a requirement. Say how fast, for what, and for how many. An average hides the slow ones, so speed is usually written as a **percentile**: "95 percent of searches answer within 800 milliseconds".

@viz Does this pass "95 percent within 800 ms"?
Twenty searches, timed, then sorted from fastest to slowest. The dashed line is the limit.
== draw
times = [120, 90, 100, 110, 95, 130, 105, 115, 98, 102, 125, 108, 99, 101, 93, 97, 104, 111, 2400, 3100]
ordered = sorted(times)
average = round(sum(times) / len(times))
pos = (95 * len(ordered) + 99) // 100
def chart(values):
    return plot(bars=[(i + 1, v) for i, v in enumerate(values)], lines=[([(0, 800), (21, 800)], "800 ms")], x="search", y="ms", box=(0, 21, 0, 3200))
show(chart(times), vars(searches=len(times)), note="Each bar is one search, in the order they happened. Two took seconds.")
show(chart(times), vars(average_ms=average), note=f"The average is **{average} ms**, comfortably under 800. It looks like a pass.")
show(chart(ordered), note="Now sorted, fastest first. To find the 95th percentile, walk 95 percent of the way along.", ask=("95 percent of 20 searches is how many?", ["19", "18", "20"]))
show(chart(ordered), vars(position=pos, value_ms=ordered[pos - 1]), note=f"The 19th search in order took **{ordered[pos - 1]} ms**. That's the 95th percentile, and it fails. One search in ten took over two seconds, and only the percentile says so.")
@end

Accessibility can be written the same way: "a customer can search, book and cancel using only a keyboard". Test it by putting the mouse away.

@sort Sort the shop's wishes.
== buckets
Functional
Non-functional
Can't be tested yet
== items
1 Send a receipt by email after payment | A thing the product does.
2 The booking page's main content appears within 2.5 seconds on a mid-range phone | Speed, with a limit you can measure.
3 The app should feel modern | Two people would judge it differently. Ask for an example.
2 Every booking step works with a keyboard alone | Accessibility, a quality of all the features.
1 Staff can mark a bike as being repaired | A feature.
3 The system must be secure | True and no help. Say: "A customer can only see their own bookings."
== why
A requirement is testable when you can say what you'd do and what you'd expect to see. If you can't, it's still a conversation.
@end

## Is the story ready?

Bill Wake's **INVEST** list gives six things to look for in a story. Four do most of the work:

- **Independent**: it can be built without waiting for another story.
- **Valuable**: someone outside the team gets something from it.
- **Small**: it fits in a few days.
- **Testable**: you can write its checks now.

The other two are *negotiable* (details are still open) and *estimable* (you know enough to guess its size).

@quiz Which story is ready to be built this week?
- "As a user, I want a better dashboard, so that I have insights." | Which user, which decision, and what counts as better?
- "Add the payments system." | Far too big to finish or check in a few days, and it has no criteria.
- "As a developer, I want a bookings table, so that bookings can be stored." | No one outside the team gets anything from a table on its own.
+ "As a mechanic, I want to mark a bike as out of service, so that nobody can book it. Criteria: it vanishes from search, and its existing bookings are listed for staff." | Right. Small, has a reason, and has checks. You know when you're done.
@end

### Splitting a big one

Split so that every piece is still useful to someone.

@pic Four ways to cut a story
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="10" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="41">by step: search, then book, then pay</text>
  <rect class="box" x="10" y="70" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="101">by rule: free cancel first, half refunds next</text>
  <rect class="box" x="10" y="130" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="161">by kind of data: bikes first, then helmets</text>
  <rect class="main" x="10" y="190" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="221">happy path first, then the failures</text>
</svg>
== alt
Four ways to split: by step, by rule, by kind of data, or doing the happy path first and the failures afterwards.
@end

The **happy path** is the run where nothing goes wrong.

@open The owner asks: "As a customer, I want to book bikes online for my group." It's far too big. Split it into at least four stories, in the order you'd build them, and say how you split.
== model
1. **Book one bike for one day and pay at the shop.** The happy path, usable on day one.
2. **See only bikes that are free on that day.** A rule that stops double bookings, and I'd insist it ships together with the first.
3. **Book several bikes in one go**, up to six. The group part.
4. **Pay online.** A step added to a path that already works.
5. **Children's bikes and helmets.** Other kinds of data.
6. **One bike in the group is taken while you're paying.** A failure, handled after the normal run.

I split by happy path, rule, step and kind of data. Each story ends with something a customer or the shop can use.
== rubric
- Each story gives a person something they can use, with no "build the database" story
- The first one is the smallest run that works
- Says which way of splitting was used
- Failures and unusual cases appear as their own items, not forgotten
@end

## Write the criteria yourself

The shop's next wish: *"As a customer, I want to keep the bike for longer."*

@pic Where an extension can collide
<svg viewBox="0 0 460 130">
  <rect class="main" x="10" y="40" width="200" height="44" rx="8"/>
  <text x="110" y="67">your rental</text>
  <rect class="dash" x="210" y="40" width="100" height="44" rx="8"/>
  <text x="260" y="67">more?</text>
  <rect class="mark" x="310" y="40" width="140" height="44" rx="8"/>
  <text x="380" y="67">next booking</text>
  <text class="soft" x="210" y="112">17:00</text>
  <text class="soft" x="310" y="112">18:00</text>
</svg>
== alt
Your rental ends at 17:00. Somebody else has the same bike from 18:00, so there is only one free hour to extend into.
@end

@open Write three or four acceptance criteria for it, including one edge case and one non-functional one.
== model
1. Given a rental that ends at 17:00 and a bike nobody has booked after, when I extend to 19:00, then I see the extra price before I pay, and the new end time after.
2. Given someone else has the bike from 18:00, when I ask for 19:00, then I'm told it's only free until 18:00.
3. Given my rental has already ended, when I try to extend, then I'm asked to call the shop.
4. The extension screen works on a phone 360 pixels wide without sideways scrolling.
== rubric
- Each criterion describes a situation, an action and a visible result
- Includes a clash with another booking, lateness or another edge case
- The non-functional one can be measured or tried
- Says what happens, not how to code it
@end

@ask
? Who writes acceptance criteria?
Whoever knows the need drafts them, and the people who build and test it question them. Writing them together finds the gaps.
? What's the difference from a definition of done?
Acceptance criteria belong to one story. A definition of done applies to every piece of work, for example reviewed, tested and released.
? Should the story say which database to use?
Usually not. A **database** is where the app keeps its data, and choosing one is part of the how. Say what must be true for the user and leave that to the people building it, unless it's a real constraint.
@end

@card When is a requirement testable? :: When you can say what you'd do and what you'd expect to see.
@card Functional or non-functional? :: Functional is what the product does. Non-functional is how well, such as speed, security and accessibility.
@card Where do most requirement bugs hide? :: On the edges: exact limits, zero, doing it twice, doing it too late.
@card Why write speed as a percentile? :: An average can look fine while some users wait for seconds.
