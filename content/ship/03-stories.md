---
title: Stories and acceptance criteria
goal: Write requirements small enough to build and clear enough to test.
min: 28
needs: ship/discovery
---
A bike rental shop asks for one thing: *"Customers should be able to cancel easily."* Two developers build it. One refunds everything, any time. The other refuses cancellations on the day.

@quiz Which sentence would have stopped them disagreeing?
- "Cancelling should be quick and user friendly." | Both developers would say theirs is.
- "The system shall support cancellation functionality." | Longer words, same gap.
+ "A customer who cancels 24 hours or more before pickup gets all their money back." | Right. You can set up that situation, try it, and get a yes or no.
@end

A **requirement** is something the product must do or be. Teams often write one as a **user story**:

> As a customer, I want to cancel my booking, so that I don't pay for a ride I can't take.

It names who, what and why. It's a reminder to have a conversation, and it leaves the detail out on purpose. The detail goes into **acceptance criteria**: the checks that decide whether the story is finished. A common shape is **given** a situation, **when** something happens, **then** this result.

```
Given a paid booking with pickup in 3 hours
When the customer cancels
Then half of the money is refunded
```

@why Why write it as a test
"Cancel easily" reads as finished, and it isn't. Writing "given pickup is in 3 hours" forces a question the sentence hid: what happens at 3 hours? Then someone asks about 30 hours, and about after pickup.

A test case has to name a situation and a result, so every gap shows up as a blank you can't fill. Filling it costs a question to the owner now. Found later, it costs a refund argument with a customer.
@end

## Several conditions need a table

When the result depends on more than one thing, sentences start to overlap. A **decision table** has one column per condition, one column for the result, and one row per case. The shop owner agrees to this one. A dash means "doesn't matter", and you read from the top until a row fits.

| Already cancelled? | Time left before pickup | Result |
|---|---|---|
| yes | any | refused |
| no | none, or pickup has passed | refused |
| no | 24 hours or more | full refund |
| no | less than 24 hours | half, rounded down |

The table is finished when every possible situation lands on a row. The mistakes hide at the **boundaries**, the exact values where one row hands over to the next.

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

@code js Make the criteria pass
`cancel(booking, now)` returns `{ ok, refund }`, following the table above. A refusal is `{ ok: false, refund: 0 }`.

`booking` looks like `{ pickup: "2027-03-10T09:00:00Z", paid: 900, status: "paid" }`, and `status` is `"cancelled"` once it has been cancelled. `now` is text in the same form as `pickup`.
== starter
function cancel(booking, now) {
  return { ok: true, refund: booking.paid };
}
== solution
function cancel(booking, now) {
  const hoursLeft = (Date.parse(booking.pickup) - Date.parse(now)) / 3600000;
  if (booking.status === "cancelled" || hoursLeft <= 0) {
    return { ok: false, refund: 0 };
  }
  const refund = hoursLeft >= 24 ? booking.paid : Math.floor(booking.paid / 2);
  return { ok: true, refund };
}
== tests
const b = { pickup: "2027-03-10T09:00:00Z", paid: 901, status: "paid" };
check("two days before: everything back", cancel(b, "2027-03-08T09:00:00Z"), { ok: true, refund: 901 });
check("exactly 24 hours before: still everything", cancel(b, "2027-03-09T09:00:00Z"), { ok: true, refund: 901 });
check("a minute later: half, rounded down", cancel(b, "2027-03-09T09:01:00Z"), { ok: true, refund: 450 });
check("at pickup time: refused", cancel(b, "2027-03-10T09:00:00Z"), { ok: false, refund: 0 });
check("after pickup: refused", cancel(b, "2027-03-11T09:00:00Z"), { ok: false, refund: 0 });
check("twice: no second refund", cancel({ ...b, status: "cancelled" }, "2027-03-08T09:00:00Z"), { ok: false, refund: 0 });
== wrong
function cancel(booking, now) {
  const hoursLeft = (Date.parse(booking.pickup) - Date.parse(now)) / 3600000;
  if (booking.status === "cancelled" || hoursLeft < 0) return { ok: false, refund: 0 };
  return { ok: true, refund: hoursLeft > 24 ? booking.paid : Math.floor(booking.paid / 2) };
}
== hint
Work out the hours left first. `Date.parse` turns the text into milliseconds.
== hint
Deal with the refusals before the refunds, and look hard at `>` against `>=`.
== why
The bugs live on the edges: exactly 24 hours, exactly pickup time, the second click. These are **edge cases**. Leaving them to whoever writes the code means the developer invents the shop's refund policy at midnight.
@end

To hunt for edge cases, ask about each input: zero, one, many, the exact limit, twice, too late, someone else's, and the network dropping halfway.

@code js Turn another table into code
The shop now delivers bikes. Charges are in rupees, and the first row that fits wins.

| Collects from shop? | Order total | Outside town? | Delivery charge |
|---|---|---|---|
| yes | any | any | 0 |
| no | 999 or more | no | 0 |
| no | 999 or more | yes | 80 |
| no | under 999 | no | 60 |
| no | under 999 | yes | 140 |

Write `deliveryCharge(order)`, where `order` is `{ collects, total, outside }`.
== starter
function deliveryCharge(order) {
  if (order.total >= 999) return 0;
  return 60;
}
== solution
function deliveryCharge({ collects, total, outside }) {
  if (collects) return 0;
  if (total >= 999) return outside ? 80 : 0;
  return outside ? 140 : 60;
}
== tests
const o = (collects, total, outside) => ({ collects, total, outside });
check("collecting is free, however small the order", deliveryCharge(o(true, 100, true)), 0);
check("999 exactly, in town", deliveryCharge(o(false, 999, false)), 0);
check("999 exactly, out of town", deliveryCharge(o(false, 999, true)), 80);
check("998, in town", deliveryCharge(o(false, 998, false)), 60);
check("998, out of town", deliveryCharge(o(false, 998, true)), 140);
check("a big order out of town", deliveryCharge(o(false, 5000, true)), 80);
== wrong
function deliveryCharge({ collects, total, outside }) {
  if (total > 999) return outside ? 80 : 0;
  if (collects) return 0;
  return outside ? 140 : 60;
}
== hint
Handle the top row first and return. After that line, nobody collects.
== hint
Split on the total next, then let `outside` choose between two numbers. Check which side 999 itself is on.
== why
Five rows, five kinds of order, and a test for each one plus the boundary. When the owner changes a price, she changes a cell, and you know which line and which test to change with it.
@end

## What it does, and how well

**Functional** requirements say what the product does. **Non-functional** ones say how well: speed, security, **accessibility** (whether people with disabilities can use it), behaviour under load. Nobody asks for them until they're missing, so write them down with numbers.

"Fast" isn't a requirement. Say how fast, for what, and for how many requests. An average hides the slow ones, so speed is usually written as a **percentile**: "95 percent of searches answer within 800 milliseconds". To test it, time many searches, sort the times, and read the value 95 percent of the way along.

@predict js Does this run meet "95 percent within 800 ms"?
const times = [120, 90, 100, 110, 95, 130, 105, 115, 98, 102,
               125, 108, 99, 101, 93, 97, 104, 111, 2400, 3100];
const sorted = [...times].sort((a, b) => a - b);
const average = times.reduce((s, t) => s + t, 0) / times.length;
const p95 = sorted[Math.ceil((95 * sorted.length) / 100) - 1];
console.log(Math.round(average), average <= 800);
console.log(p95, p95 <= 800);
== options
370 true\n2400 false
370 true\n3100 false
370 false\n2400 false
105 true\n130 true
== output
370 true
2400 false
== why
Two of the 20 searches took seconds. The average, 370 ms, still looks fine. 95 percent of 20 is 19, so the 95th percentile is the 19th time in order, which is 2400 ms. One user in ten waited that long, and only the percentile says so.
@end

Accessibility can be written the same way: "a customer can search, book and cancel using only a keyboard". Test it by putting the mouse away and using Tab, Enter and Escape.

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
3 The system must be secure | True and no help. Which data, safe from whom? Say: "A customer can only see their own bookings."
== why
A requirement is testable when you can say what you'd do and what you'd expect to see. If you can't, it's still a conversation.
@end

## Is the story ready?

Bill Wake's **INVEST** list gives six things to look for in a story. Four do most of the work:

- **Independent**: it can be built without waiting for another story.
- **Valuable**: someone outside the team gets something from it.
- **Small**: it fits in a few days.
- **Testable**: you can write its checks now.

The other two are *negotiable* (the details are still open to discussion) and *estimable* (you know enough to guess its size).

A story that's too big can be split in ways that keep each part valuable. Split by **step** (search, then book, then pay), by **rule** (free cancellation first, half refunds next), by **kind of data** (bikes first, then helmets), or do the **happy path** first, the run where nothing goes wrong, and add the failures after.

@quiz Which story is ready to be built this week?
- "As a user, I want a better dashboard, so that I have insights." | Which user, which decision, and what counts as better?
- "Add the payments system." | Far too big to finish or check in a few days, and it has no criteria.
- "As a developer, I want a bookings table, so that bookings can be stored." | No one outside the team gets anything from a table on its own.
+ "As a mechanic, I want to mark a bike as out of service, so that nobody can book it. Criteria: it vanishes from search, and its existing bookings are listed for staff." | Right. Small, has a reason, and has checks. You know when you're done.
@end

@open The owner asks: "As a customer, I want to book bikes online for my group." It's far too big. Split it into at least four stories, in the order you'd build them, and say how you split.
== model
1. **Book one bike for one day and pay at the shop.** The happy path, usable on day one.
2. **See only bikes that are free on that day.** A rule that stops double bookings, and I'd insist it ships together with the first.
3. **Book several bikes in one go**, up to six. The group part.
4. **Pay online.** A step added to a flow that already works.
5. **Children's bikes and helmets.** Other kinds of data.
6. **One bike in the group is taken while you're paying.** A failure, handled after the normal run.

I split by happy path, rule, step and kind of data. Each story ends with something a customer or the shop can use.
== rubric
- Each story gives a person something they can use, with no "build the database" story
- The first one is the smallest run that works
- Says which way of splitting was used
- Failures and unusual cases appear as their own items, not forgotten
@end

@open The shop wants: "As a customer, I want to keep the bike for longer." Write three or four acceptance criteria, including one edge case and one non-functional one.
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
Usually not. Say what must be true for the user and leave the how to the people building it, unless it's a real constraint.
@end

@card When is a requirement testable? :: When you can say what you'd do and what you'd expect to see.
@card Functional or non-functional? :: Functional is what the product does. Non-functional is how well, such as speed, security and accessibility.
@card Where do most requirement bugs hide? :: On the edges: exact limits, zero, doing it twice, doing it too late.
@card Why write speed as a percentile? :: An average can look fine while some users wait for seconds.
