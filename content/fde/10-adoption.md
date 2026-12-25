---
title: From demo to daily habit
goal: Get people using what you built, and show honestly what it changed.
min: 30
needs: fde/scoping
---
@quiz You're showing the new delivery tracking to the customer's managers. You have 20 minutes. How do you begin?
- With the architecture diagram | They came to find out what changes for their people. Nobody asked how it's built.
- With the login page | It's the screen with the least to say.
+ With a moment from their day: "It's 7:40 and City Hospital is on the phone. Watch what happens now." | Right. Show the **after** first, with their data. Explain later, if someone asks.
@end

A demo has one job: to let people picture their own day going better. That needs their moment (a situation they recognise), their data (real routes and names they're allowed to see) and the result before the explanation.

Live systems fail in front of audiences. So prepare a fallback: a screenshot or a short recording of the same steps, made that morning.

@quiz In the middle of the demo, an error appears. What do you do?
- Click on quickly and hope | Everyone saw it, and now they've also seen that you hide errors.
+ "That shouldn't happen, I'll note it. Here's the same step from this morning." Then carry on | Right. Calm, honest and prepared. How you handle a failure is part of what they're judging.
- Explain for five minutes what caused it | The demo is now about the error.
@end

## Why people don't use good software

A successful demo means managers liked it. Use is decided later, by someone with their hands full. Four barriers come up again and again.

| Barrier | What it sounds like | What helps |
|---|---|---|
| It's more work | "I still have to fill in the old sheet too" | Remove a step, or make the new one replace an old one |
| Looking foolish | "Show the others first" | Practise privately, in their own words, with a way to undo |
| Fear of being replaced | "So what do they need me for?" | Say truthfully what changes. Don't promise what you don't control |
| One wrong answer too many | "It told me the wrong ward. I check everything now" | Show where each answer comes from, and make corrections visible and fast |

Training helps with the second. It doesn't help with the first: a form with nine fields still has nine fields after the course. Fix the workflow before you schedule training.

Start with a **pilot group**, a few real users who try it in their daily work. Include a doubter, because they find what's broken. A respected user who likes it becomes your **champion**: colleagues believe them sooner than they believe you. Widen the group once the pilot's complaints are fixed.

@chat The one who won't tap
Tracking has been live for a week. Suresh, an experienced driver, doesn't tap "delivered". Without him the hospital sees gaps.
== goal
5
== script
[a] Suresh: I've been driving this route for 19 years. I don't need an app.
> The boss decided that everyone has to use it. -> force (-2) He'll tap all the stops at once, after his shift.
> Nineteen years, so you know it best. What gets in the way of tapping at a stop? -> ask (2) You assume there's a good reason. There usually is.
> It's really quick to learn. Look. -> teach (-1) You're telling him the problem is him.
[force] Suresh: Then the boss can drive.
> Fair enough. What annoys you most about it? -> ask (1) Late, and still the right question.
> I'll have to report that. -> end_bad (-2) Now you're an inspector.
[teach] Suresh: I know how a phone works.
> Sorry, that came out wrong. What's it like at a stop? -> ask (1) A short apology, then back to his work.
> Then I don't see the problem. -> end_bad (-2) He does.
[ask] Suresh: I've a box in each arm and the phone's in my pocket. In the basement there's no signal, so it spins and spins.
> Then the app is wrong. What if it were one tap for the whole stop, back at the van, and it worked without signal? -> fix (3) You change the tool.
> Could you put the boxes down for a moment? -> end_bad (-1) Sixty stops a day. No.
[fix] Suresh: At the van would be fine. Could the hospital stop ringing me while I drive?
> That's what it's for. If you tap, they can see it themselves. I'll count your calls this week and next. -> end_good (3) Now it gives **him** something.
> I'll pass it on. -> end_ok (1) He's heard that before.
[end_bad] Suresh: Whatever you say.
END He taps now and then. The data is patchy, the hospitals don't trust it, and they ring again.
[end_ok] Suresh: We'll see.
END He'll try it. You missed the chance to give him a reason of his own.
[end_good] Suresh: If that works, I'll tell the others myself.
END Calls on his route drop. The other drivers hear it from Suresh, not from you.
== debrief
Someone who doesn't want to use it usually knows something you don't.
@end

## Measuring use

A login count says that people opened it. Someone can log in every morning because they were told to and do all their work elsewhere.

@rule Five numbers about use
| Number | What it counts |
|---|---|
| Activated | People who have done the real task at least once, out of those meant to |
| Weekly active | People who did it in a given week |
| Retained | Of last week's active people, how many are active this week |
| Task coverage | Of all the work that could go through the tool, the share that did |
| Override rate | Of the tool's suggestions people acted on, the share they changed or rejected |

Count the task, such as a confirmed delivery, never a page view.
@end

@code py Who came back?
`events` is a list of `(user, week)`. For the given `week`, return `(active, lost)`: how many people were active, and how many of those active the week before weren't.
== starter
def usage(events, week):
    return 0, 0
== solution
def usage(events, week):
    now = {u for u, w in events if w == week}
    before = {u for u, w in events if w == week - 1}
    return len(now), len(before - now)
== tests
E = [("a", 1), ("a", 1), ("b", 1), ("c", 2), ("a", 2)]
check("week 2", usage(E, 2), (2, 1))
check("the first week has nobody to lose", usage(E, 1), (2, 0))
check("everyone gone", usage(E, 3), (0, 2))
== wrong
def usage(events, week):
    now = [u for u, w in events if w == week]
    before = [u for u, w in events if w == week - 1]
    return len(now), len([u for u in before if u not in now])
== hint
Two sets: active this week and active last week.
== hint
A set holds each name once. `before - now` is who's gone.
== why
"Two active this week" hides that one of last week's people left. With names of the lost ones, you can go and ask them why.
@end

@predict py Coverage and overrides for one week
deliveries = 200
confirmed_in_app = 130
suggested_times = 130
changed_by_dispatcher = 39
print(f"coverage {confirmed_in_app / deliveries:.0%}")
print(f"override {changed_by_dispatcher / suggested_times:.0%}")
== output
coverage 65%
override 30%
== why
130 of 200 deliveries went through the app, so 70 were handled some other way, and the hospitals can't see those. Of the 130 suggested arrival times, dispatchers corrected 39. A falling override rate can mean the suggestions got better, or that people stopped checking, so look at a sample.
@end

## Did it help?

Use is a means. The customer paid for a result, and your scope named it: fewer "where is it?" calls, from a **baseline** of 9 a day.

Suppose it's now 2 a day. Before you claim 7, ask what else changed. The measuring week held a public holiday, with fewer deliveries. A **comparison group**, people doing the same work who don't have the tool yet, shows what would have happened anyway.

@walk py Taking the holiday out
Depot A got the app, depot B hasn't yet. Calls per day, the same two weeks.
== given
a_before, a_after, b_before, b_after = 9, 2, 9, 7
change_a, change_b = -7, -2
== code
a_before, a_after = 9, 2
b_before, b_after = 9, 7
change_a = a_after - a_before
change_b = b_after - b_before
print(change_a - change_b)
== step 1
| a_before = 9
| a_after = 2
Depot A fell from 9 calls to 2.
== step 2
| b_before = 9
| b_after = 7
| ask: Depot B has no app. What does its fall tell you? :: Something besides the app reduced calls | The app works at B too | The measurement is broken
B fell too, so part of A's fall would have happened without the app. Here that's the holiday.
== step 3
| expr: a_after - a_before
| change_a = -7
The change at A, app and holiday together.
== step 4
| expr: b_after - b_before
| change_b = -2
The change at B, holiday alone.
== step 5
| expr: change_a - change_b
| out: -5
The best estimate of what the app did is 5 calls a day fewer, not 7. It assumes the holiday hit both depots alike.
@end

@rule Measuring the value
1. Take the baseline before launch.
2. Measure afterwards with the same definition: the same kind of call, counted the same way.
3. Use a comparison group where you can, or roll out to one site at a time and compare.
4. List what else changed.
5. Count the costs: licences, running the model, people's time to check and correct.
6. State counts and ranges, not one glossy percentage.
@end

@why Why time saved isn't money saved
"10 minutes a day times 30 staff is 5 hours a day" is arithmetic about minutes. Ten spare minutes, scattered through a shift, may turn into nothing anyone can name. The time has value when it's used: more deliveries handled, less overtime, a queue that gets answered. Say which of these happened, or say that you don't know yet.
@end

@code py Compare two sites
`rows` is a list of `(site, period, day, calls)`, where `period` is `"before"` or `"after"`. Return the change in average calls per day at `treated` minus the change at `control`, rounded to one decimal. Sites have different numbers of days. If any of the four groups has no rows, return `None`.
== starter
def effect(rows, treated, control):
    return 0
== solution
def effect(rows, treated, control):
    def mean(site, period):
        values = [c for s, p, _, c in rows if s == site and p == period]
        return sum(values) / len(values) if values else None

    means = [mean(treated, "after"), mean(treated, "before"), mean(control, "after"), mean(control, "before")]
    if None in means:
        return None
    ta, tb, ca, cb = means
    return round((ta - tb) - (ca - cb), 1)
== tests
R = [("A", "before", 1, 8), ("A", "before", 2, 10), ("A", "after", 8, 2), ("A", "after", 9, 2), ("A", "after", 10, 2), ("B", "before", 1, 9), ("B", "after", 8, 7)]
check("the holiday is taken out", effect(R, "A", "B"), -5.0)
check("no comparison data", effect(R, "A", "C"), None)
S = [("X", "before", 1, 20), ("X", "after", 2, 14), ("Y", "before", 1, 6), ("Y", "after", 2, 6), ("Y", "after", 3, 9)]
check("uneven days use averages", effect(S, "X", "Y"), -7.5)
== wrong
def effect(rows, treated, control):
    def total(site, period):
        return sum(c for s, p, _, c in rows if s == site and p == period)
    return round((total(treated, "after") - total(treated, "before")) - (total(control, "after") - total(control, "before")), 1)
== wrong
def effect(rows, treated, control):
    def mean(period):
        values = [c for s, p, _, c in rows if s == treated and p == period]
        return sum(values) / len(values)
    return round(mean("after") - mean("before"), 1)
== hint
Write a small function that gives the average for one site and one period, and call it four times.
== hint
Totals mislead when the groups have different numbers of days. Divide by the count.
== why
The method is often called difference in differences. It's as good as the comparison: a control depot with other customers or another season tells you little. Say why you think the two are alike.
@end

@open Write the value summary for the delivery tracking after four weeks. Facts: calls at depot A fell from 9 to 2 a day, at depot B (no app) from 9 to 7. The period held a holiday. 65% of deliveries are confirmed in the app. Dispatchers spend about 20 minutes a day fixing wrong stops.
== model
"**Calls:** at depot A, down from 9 to 2 a day. Depot B, without the app, went from 9 to 7 over the same weeks, probably the holiday, so we credit the app with about 5 fewer calls a day. **Limits:** two depots and four weeks; we'd want another month. **Use:** 65% of deliveries are confirmed in the app; the other 35% are still invisible to hospitals. **Costs:** licence, and about 20 minutes of dispatcher time a day fixing wrong stops. **Time freed:** about 5 fewer calls a day. We haven't timed a call or checked what the time is used for, so we claim no hours saved. **Next:** find out why 35% of deliveries aren't confirmed."
== rubric
- Gives before and after with the comparison, and credits only the difference
- Names the limits
- Reports coverage, including what's missing
- Counts a cost
- Doesn't turn minutes into money without evidence
@end

@ask
? There's no other site to compare with. What then?
Compare with the same weeks last year if you have them, or switch the tool on for half the routes first. If neither works, report before and after, and list what else changed.
? How long should I measure?
Long enough to cover the normal swings, such as a whole month if month-end is different. A first week is often better or worse than what follows, because people are paying attention.
@end

@card Name four reasons people avoid a new tool :: More work, looking foolish, fear of being replaced, and distrust after wrong answers.
@card Why is task coverage better than logins? :: It's the share of the real work that goes through the tool. A login only shows that someone opened it.
@card Calls fell 7 at your site and 2 at a comparison site. What do you credit to the tool? :: About 5, assuming everything else affected both sites alike.
