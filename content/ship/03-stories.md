---
title: Stories and acceptance criteria
goal: Write requirements small enough to build and clear enough to test.
min: 15
needs: ship/discovery
---
A bike rental shop asks for one thing: *"Customers should be able to cancel easily."* Two developers build it. One refunds everything, any time. The other refuses cancellations on the day.

@quiz Which sentence would have stopped them disagreeing?
- "Cancelling should be quick and user friendly." | Both developers would say theirs is.
- "The system shall support cancellation functionality." | Longer words, same gap.
+ "A customer who cancels 24 hours or more before pickup gets all their money back." | Right. You can set up that situation, try it, and get a yes or no.
@end

A **requirement** is something the product must do or be. Teams often write them as **user stories**:

> As a customer, I want to cancel my booking, so that I don't pay for a ride I can't take.

It names who, what and why. It's a reminder to have a conversation, not a full specification. The detail goes into **acceptance criteria**: the checks that decide whether the story is finished. A common shape is **given** a situation, **when** something happens, **then** this result.

```
Given a paid booking with pickup in 3 hours
When the customer cancels
Then half of the money is refunded
```

The shop owner agrees to four rules. Turn them into code, and watch which cases you'd have guessed differently.

@code js Make the criteria pass
`cancel(booking, now)` returns `{ ok, refund }`.

1. 24 hours or more before pickup: the whole amount.
2. Less than 24 hours before pickup: half, rounded down.
3. At or after pickup time: not allowed, so `ok` is `false` and the refund is 0.
4. An already cancelled booking: not allowed.

`booking` looks like `{ pickup: "2027-03-10T09:00:00Z", paid: 900, status: "paid" }`. `now` is text in the same form.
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
check("at pickup time: not allowed", cancel(b, "2027-03-10T09:00:00Z"), { ok: false, refund: 0 });
check("after pickup: not allowed", cancel(b, "2027-03-11T09:00:00Z"), { ok: false, refund: 0 });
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
The bugs live on the edges: exactly 24 hours, exactly pickup time, the second click. Those are **edge cases**, and it's far cheaper to ask about them now than after a customer finds one.
@end

A way to hunt edge cases: for each input ask about zero, one, many, the exact limit, twice, too late, someone else's, and the network dropping halfway.

## What it does, and how well

**Functional** requirements say what the product does. **Non-functional** ones say how well: speed, security, accessibility, what happens under load. Nobody asks for them until they're missing, so write them down, with numbers where you can.

@sort Sort the shop's wishes.
== buckets
Functional
Non-functional
Can't be tested yet
== items
1 Send a receipt by email after payment | A thing the product does.
2 The booking page's main content appears within 2.5 seconds on a mid-range phone | Speed, with a limit you can measure.
3 The app should feel modern | Two people would judge it differently. Ask for an example.
2 Every booking step works with a keyboard alone | Accessibility: a quality of all the features.
1 Staff can mark a bike as being repaired | A feature.
3 The system must be secure | True and useless. Which data, safe from whom? Say: "A customer can only see their own bookings."
== why
A requirement is testable when you can say what you'd do and what you'd see. If you can't, it's still a conversation.
@end

@quiz Which story is ready to be built this week?
- "As a user, I want a better dashboard, so that I have insights." | Which user, which decision, and what counts as better?
- "Add the payments system." | Far too big to finish or check in a few days, and it has no criteria.
+ "As a mechanic, I want to mark a bike as out of service, so that nobody can book it. Criteria: it vanishes from search, and existing bookings are listed for staff." | Right. Small, has a reason, and has checks. You know when you're done.
@end

Some teams call this list of checks a **definition of ready**: a story isn't started until it has a reason, criteria, answers to its open questions and a size that fits. It's a team habit rather than part of the official Scrum rules. Use it to prompt questions, not to send work back with a stamp on it.

@open The shop wants: "As a customer, I want to keep the bike for longer." Write three or four acceptance criteria, including one edge case and one non-functional one.
== model
1. Given a rental that ends at 17:00 and a bike nobody has booked after, when I extend to 19:00, then I see the extra price before I pay, and the new end time after.
2. Given someone else has the bike from 18:00, when I ask for 19:00, then I'm told it's only free until 18:00.
3. Given my rental has already ended, when I try to extend, then I'm asked to call the shop.
4. The extension screen works one-handed on a phone 360 pixels wide, without sideways scrolling.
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
? Should the story say which library or database to use?
Usually not. Say what must be true for the user, and leave the how to the people building it, unless it's a real constraint.
@end

@card When is a requirement testable? :: When you can say what you'd do and what you'd expect to see.
@card Functional or non-functional? :: Functional is what the product does. Non-functional is how well, such as speed, security and accessibility.
@card Where do most requirement bugs hide? :: On the edges: exact limits, zero, doing it twice, doing it too late.
