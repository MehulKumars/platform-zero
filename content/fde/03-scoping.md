---
title: Cutting the first slice
goal: Turn a big wish into something useful that's running within two weeks.
min: 11
needs: fde/discovery
---
The customer wants everything. You have two weeks before their patience runs out. So cut a **thin slice**: narrow, but complete from end to end, for real people with real data.

@quiz Which is a good first slice for the delivery tracking?
- The complete database model for all future functions | Nobody can use a database model.
- All the screens, with invented data | Looks great, and proves nothing.
+ One driver, one route, three hospitals: he taps "delivered", they see it | Right. Tiny, but real. In a week you'll know whether drivers tap, and that was the biggest risk.

@end

Which slice first? The one that tests the **riskiest assumption**. For most projects, that isn't the technology. It's whether people will change what they do.

@code py Rank the work
Each idea has `value` (1 to 10), `risk` (how much it teaches you, 1 to 10) and `days`. Score it as `(value + risk) / days`. Fill `budget` days with the best scores first, skipping what no longer fits. On a tie, the shorter one goes first. Return the names in the order chosen.
== starter
def plan(ideas, budget):
    return [i["name"] for i in ideas]
== solution
def plan(ideas, budget):
    ranked = sorted(ideas, key=lambda i: (-(i["value"] + i["risk"]) / i["days"], i["days"]))
    chosen = []
    for i in ranked:
        if i["days"] <= budget:
            chosen.append(i["name"])
            budget -= i["days"]
    return chosen
== tests
I = [{"name": "one driver taps", "value": 6, "risk": 10, "days": 2}, {"name": "nice map", "value": 5, "risk": 1, "days": 6}, {"name": "text message to hospital", "value": 7, "risk": 5, "days": 2}, {"name": "all routes", "value": 10, "risk": 6, "days": 10}]
check("ten days", plan(I, 10), ["one driver taps", "text message to hospital", "nice map"])
check("two days", plan(I, 2), ["one driver taps"])
check("no time", plan(I, 0), [])
check("a tie goes to the shorter", plan([{"name": "a", "value": 4, "risk": 4, "days": 4}, {"name": "b", "value": 1, "risk": 1, "days": 1}], 5), ["b", "a"])
== hint
Sort by score, from high to low. Then go through them, and take whatever still fits.
== why
The numbers are guesses, and that's fine. Their real use is the conversation about them: "Why is that only a 3 for you?"
@end

@quiz In week two the customer says: "While you're at it, could it also plan the routes?" What do you say?
- "Of course!" | Now you have two half-finished things.
- "That's not in the contract." | Correct, and it sounds like you don't care.
+ "I can see why you'd want that. If we start now, tracking slips by two weeks. Shall I put it on the list, and we'll decide when tracking is running?" | Right. Take the wish seriously, name the price, and leave the decision to them.

@end

@open Write the definition of done for the first slice of the delivery tracking, so that you and Ravi can both check it on the last day.
== model
"Done means: from Monday 12 to Friday 16, driver Suresh confirms every stop on route 4 with one tap. City Hospital, St Mary's and the Lakeside clinic see it within a minute, on a link that needs no login. If there's no signal, the tap is sent later. We count the "where is it?" calls from those three. Before: 9 a day, on average. Not included: other routes, a map, arrival times."
== rubric
- Names specific people, places and dates
- Can be checked with yes or no
- Contains a number from before, to compare with
- Says what's **not** included
@end

@ask
? What if two weeks aren't enough for anything useful?
Then do part of it by hand. You type in the driver's messages yourself for a week. It looks silly, and it tests the idea before you automate it.
? How do I avoid promising too much?
Give a range and say what it depends on: "one to two weeks, if we get access to the order system by Wednesday". Then report early when something changes.
@end

@card What do you build first? :: A thin slice, complete from end to end, that tests the riskiest assumption with real people.
@card How do you answer "could it also…"? :: Take it seriously, name what it would cost, and let the customer decide.
