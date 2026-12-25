---
title: Prototypes with real data
goal: Build the smallest thing that answers whether the idea works, and measure it.
min: 30
needs: fde/scoping, ai/evals
---
Kabir works with a company that maintains office buildings. Tenants send in tickets ("lift stuck", "tap dripping"), and the urgent ones must reach an engineer within the hour. He types five tickets he made up into a model, all five come back right, and the sponsor asks when it goes live.

Those five tickets were short, clear and spelled correctly, because Kabir wrote them. Real ones say "its doing the thing again, 3rd floor".

A **prototype** is something you build to answer a question, before you build the thing people will depend on.

@quiz Which question is a good one for Kabir's prototype?
- "Can AI help with facilities tickets?" | Any result counts as a yes, so it can't change what you do next.
- "What should the ticket screen look like?" | A fair question for a sketch, and it isn't the thing most likely to sink the project.
+ "On last month's real tickets, can we catch at least 9 in 10 urgent ones without flagging more than 1 in 10 of the others?" | Right. It names the data and the pass mark, and the answer can be no.
@end

## Question and pass mark first

@rule Before you build a prototype
1. Write the question as one sentence that can be answered yes or no. Usually it's your riskiest assumption from the scope.
2. Write the pass mark, in numbers.
3. Write what you'll do if it passes, and what you'll do if it fails.
4. Decide how long you'll spend. A few days is normal.
@end

The pass mark goes first for the same reason as a stop condition. After you've seen 78%, it's tempting to decide that 75% was always enough.

## Real data, with the ugly parts

Use a sample of the customer's own data. Ask permission, say where it will be stored and who sees it, and delete it when you've said you will. **Mask** what the question doesn't need: replace names and phone numbers before the data reaches your machine, if you can.

Don't take the first 30 rows. Choose a sample that includes the awkward ones: the shortest, the longest, other languages, spelling mistakes, two problems in one message. A random sample shows the everyday mix, and hand-picked hard cases show where it breaks. Keep the two scores apart, because only the random one tells you how often things go wrong.

Invented data has one use. Before access arrives, you can use it to show what a screen might look like. It can't tell you whether the idea works.

## Start by hand

A prototype can be built in three stages, and you move on only when the one before has answered something.

| Stage | What it is | What it answers |
|---|---|---|
| By hand | you play the system: read tickets and send the "urgent" ones to the engineer yourself | would anyone act on this output? |
| Script | a program you run on a file | can it be done on their data? |
| Service | runs by itself, on new data | will it keep up, and what breaks? |

A stage done by hand costs an afternoon. If the engineer ignores your messages because he prefers phone calls, no model would have helped.

## The simplest thing that might work

Before you try a model, try a rule or a lookup. That's your **simple baseline** (a second meaning of the word: a basic method to beat, next to the "how things are today" number). If a list of words does nearly as well as a model, the list wins: it costs nothing to run, answers at once and can be explained to anyone.

@code py The rule to beat
Return `"urgent"` if the ticket contains any of the words in `WORDS` as a **whole word**, in any capitals, and `"normal"` otherwise.
== starter
WORDS = ["leak", "gas", "smoke", "stuck", "sparks"]

def rule(ticket):
    for word in WORDS:
        if word in ticket:
            return "urgent"
    return "normal"
== solution
import re

WORDS = ["leak", "gas", "smoke", "stuck", "sparks"]

def rule(ticket):
    words = re.findall(r"[a-z]+", ticket.lower())
    for word in words:
        if word in WORDS:
            return "urgent"
    return "normal"
== tests
check("a plain case", rule("there is a leak in room 4"), "urgent")
check("capitals don't matter", rule("SMOKE in the kitchen"), "urgent")
check("punctuation doesn't hide a word", rule("I smell gas!"), "urgent")
check("a gasket isn't gas", rule("please order a new gasket"), "normal")
check("nothing urgent", rule("tap dripping slowly"), "normal")
check("empty", rule(""), "normal")
== wrong
WORDS = ["leak", "gas", "smoke", "stuck", "sparks"]

def rule(ticket):
    for word in ticket.lower().split():
        if word in WORDS:
            return "urgent"
    return "normal"
== hint
`"gas" in "gasket"` is `True`, because `in` on a string looks for the letters anywhere.
== hint
Cut the ticket into words first. `split()` leaves punctuation attached, so `"gas!"` wouldn't match.
== hint
`re.findall(r"[a-z]+", ticket.lower())` gives a list of the runs of letters.
== why
This rule still has holes. "Water coming through the ceiling" has none of the words, and "no gas smell now" is flagged. Note them, and see whether a model does better on **those**.
@end

## Count the kinds of error

A wrong answer can be wrong in two ways here. A **miss** calls an urgent ticket normal. A **false alarm** calls a normal ticket urgent. They don't cost the same, so one accuracy figure can point you the wrong way.

@walk text Forty real tickets, a rule and a model
Ten of the 40 are truly urgent. The facilities manager labelled every one.
== step
| tickets = 40 (10 urgent, 30 normal)
The **labels** are the right answers, given by the person who knows the work.
== step
| rule = misses 1, false alarms 11
| rule right = 28 of 40 = 70%
9 urgent tickets caught, and 19 of the 30 normal ones left alone.
== step
| model = misses 4, false alarms 2
| model right = 34 of 40 = 85%
The model is right 6 more times than the rule.
== step
| miss costs = ₹5,000 (damage while nobody comes)
| false alarm costs = ₹100 (an engineer checks for five minutes)
The manager's estimates. Ask for them, because you can't guess them.
== step
| ask: Which would cost the company less on these 40? :: the rule | the model, since it's right more often | they cost the same
| rule cost = 1 × 5000 + 11 × 100 = ₹6,100
| model cost = 4 × 5000 + 2 × 100 = ₹20,200
The model is more often right and more than three times as expensive, because its mistakes are the costly kind.
== step
| next = read the 4 misses with the manager
| idea = flag if the rule OR the model says urgent
The idea would cut misses and add false alarms. It's a guess until you've scored it, and then check it on tickets you didn't use to think of it.
@end

A model can also **refuse**, or answer with something that's neither label. Count that separately. A refused ticket that goes to a person is a different failure from a wrong one that nobody checks.

@code py Score the predictions
`truth` and `predicted` are lists of the same length. Truth is `"urgent"` or `"normal"`. A prediction may be anything, and anything other than those two counts as `refused`. Return a dictionary with `right`, `missed`, `false_alarm` and `refused`.
== starter
def score(truth, predicted):
    result = {"right": 0, "missed": 0, "false_alarm": 0, "refused": 0}
    for t, p in zip(truth, predicted):
        if t == p:
            result["right"] += 1
        else:
            result["missed"] += 1
    return result
== solution
def score(truth, predicted):
    result = {"right": 0, "missed": 0, "false_alarm": 0, "refused": 0}
    for t, p in zip(truth, predicted):
        if p not in ("urgent", "normal"):
            result["refused"] += 1
        elif t == p:
            result["right"] += 1
        elif t == "urgent":
            result["missed"] += 1
        else:
            result["false_alarm"] += 1
    return result
== tests
T = ["urgent", "urgent", "normal", "normal", "urgent"]
P = ["urgent", "normal", "urgent", "normal", "I can't tell"]
check("one of each", score(T, P), {"right": 2, "missed": 1, "false_alarm": 1, "refused": 1})
check("no answer is a refusal", score(["normal"], [None]), {"right": 0, "missed": 0, "false_alarm": 0, "refused": 1})
check("all right", score(["urgent", "normal"], ["urgent", "normal"]), {"right": 2, "missed": 0, "false_alarm": 0, "refused": 0})
check("nothing", score([], []), {"right": 0, "missed": 0, "false_alarm": 0, "refused": 0})
== wrong
def score(truth, predicted):
    result = {"right": 0, "missed": 0, "false_alarm": 0, "refused": 0}
    for t, p in zip(truth, predicted):
        if t == p:
            result["right"] += 1
        elif t == "urgent":
            result["missed"] += 1
        elif p == "urgent":
            result["false_alarm"] += 1
        else:
            result["refused"] += 1
    return result
== hint
Check for a refusal first. Otherwise a refusal on an urgent ticket looks like a miss.
== hint
After refusals and right answers, the truth alone tells you which kind of wrong it is.
== why
The order of the `if`s is the definition of each count. Write it down, so that the number means the same thing next week.
@end

Now put the pieces together. A candidate is worth its place only if it beats the simple one by enough to pay for itself.

@code py Which system do we keep?
Each system has `name`, `missed`, `false_alarm` and `monthly_cost` (rupees to run). The counts come from a test of `sample` tickets. The company gets `per_month` tickets. A miss costs `miss_cost` and a false alarm `alarm_cost`.

`systems[0]` is the simple rule. Scale the errors up to a month, then add the running cost. Return the name of the cheapest system, but keep the rule unless another one saves **more than** `margin` rupees a month over it.
== starter
def choose(systems, sample, per_month, miss_cost, alarm_cost, margin):
    best = min(systems, key=lambda s: s["missed"] + s["false_alarm"])
    return best["name"]
== solution
def choose(systems, sample, per_month, miss_cost, alarm_cost, margin):
    def monthly(s):
        errors = s["missed"] * miss_cost + s["false_alarm"] * alarm_cost
        return errors * per_month / sample + s["monthly_cost"]
    simple = systems[0]
    best = min(systems, key=monthly)
    if monthly(simple) - monthly(best) > margin:
        return best["name"]
    return simple["name"]
== tests
def S(n, m, f, c): return {"name": n, "missed": m, "false_alarm": f, "monthly_cost": c}
A = [S("rule", 1, 11, 0), S("model", 4, 2, 3000), S("both", 0, 12, 3000)]
check("the cheapest overall", choose(A, 40, 400, 5000, 100, 1000), "both")
check("when false alarms are what hurts", choose(A, 40, 400, 100, 5000, 1000), "model")
check("not enough of a saving", choose(A, 40, 400, 5000, 100, 100000), "rule")
check("errors are scaled to a month", choose(A, 40, 400, 5000, 100, 5000), "both")
check("running cost counts", choose([S("rule", 1, 0, 0), S("model", 0, 0, 90000)], 40, 400, 5000, 100, 0), "rule")
check("saving exactly the margin isn't more than it", choose([S("rule", 1, 0, 0), S("model", 0, 0, 0)], 10, 10, 500, 1, 500), "rule")
== wrong
def choose(systems, sample, per_month, miss_cost, alarm_cost, margin):
    def cost(s):
        return s["missed"] * miss_cost + s["false_alarm"] * alarm_cost + s["monthly_cost"]
    best = min(systems, key=cost)
    return best["name"] if cost(systems[0]) - cost(best) > margin else systems[0]["name"]
== hint
Write a function that gives one system's cost per month, and use it for everything.
== hint
The error counts are for `sample` tickets. Multiply their cost by `per_month / sample`. The running cost is already monthly.
== hint
`min(systems, key=monthly)` finds the cheapest. Then compare its saving over `systems[0]` with the margin.
== why
Mixing a cost per 40 tickets with a cost per month is an easy slip, and it changes the winner. With only 10 urgent tickets, one miss more or less moves the result a lot, so report the counts too and test on more before you commit.
@end

## Testing something with a model in it

The evals lesson applies, with the customer in the room.

- The **test set** is real examples, with the right answers given by the customer's expert. If you label them, you're measuring whether the model agrees with you.
- Note **cost** and **waiting time** per case along with the errors.
- Anything with consequences (sending an engineer, refunding money, deleting) gets a **person's approval** in the prototype. You haven't earned the right to remove them yet.

## What a prototype isn't

A prototype skips things on purpose. Label it as throwaway, in the code and when you show it, and keep a list of what real use needs: logins, error handling, logs, tests, backups, someone to call.

@sort Kabir's shortcuts. Which can he take?
== buckets
Fine in a prototype
Fine now, must be fixed before real use
Never, not even now
== items
1 The path to the input file is typed into the script | Nobody else runs it, and it answers the question just as well.
1 The results page is an unstyled table | The question is about accuracy.
2 No login, and it runs only on his own laptop | Acceptable while one person uses it on one machine. A shared service needs logins.
2 If the model call fails, the script stops | You rerun it. In real use a ticket would be lost.
3 The customer's model API key is committed to the repository | Git keeps history, so the key stays there even after you delete the line.
3 A copy of all tenants' names and phone numbers on a personal laptop, without asking | It isn't yours to copy, and the question doesn't need the names.
3 The prototype messages engineers on its own, on live tickets | A wrong, untested system now acts in the real world.
== why
Cut anything that doesn't affect the answer to your question. Don't cut the things that protect people or that can't be taken back.
@end

@chat "Ship it on Monday"
It's Friday. Kabir showed the script to Meera, who runs operations. You're advising: pick what he says.
== goal
4
== script
[a] Meera: That was great. Turn it on for all buildings on Monday.
> Will do. -> yes (-3) It has no error handling and nobody has checked its misses.
> It's only a prototype. It's not possible. -> no (-1) She hears "no" and doesn't know what's missing.
> I'm glad it's useful. Today it's a script on my laptop: if it stops, tickets are lost without a warning, and on 40 tickets it missed 4 of the 10 urgent ones. -> risk (3) Two concrete risks in her terms.
[no] Meera: Then what was the demo for?
> To find out if this can work on your tickets. It can, partly. It still misses 4 of the 10 urgent ones in our test. -> risk (2) Now she has something to weigh.
> Demos are never production. -> lost (-2) A lecture.
[risk] Meera: I don't want missed leaks. But I don't want to wait two months either.
> Monday it can run alongside your dispatcher for one building: she decides as usual, and we compare. No engineer is sent by the script. -> shadow (3) Something real on Monday, with no new risk.
> Give me two months and it'll be perfect. -> lost (-1) She's just said no to that, and nothing will be perfect.
[shadow] Meera: And when does it do the job itself?
> When it has missed no more than your dispatcher does over two weeks, and errors and logs are in place. I'll send you that list today. -> good (2) A bar she can check.
> When I feel good about it. -> yes (-1) There's nothing to hold either of you to.
[good] Meera: Fine. One building, from Monday.
END It runs in **shadow mode**: beside the real process, changing nothing. Two weeks of comparison give you far more cases than 40.
[yes] Meera: Great, I'll tell the tenants.
END The first missed leak arrives in week two, and the project is stopped.
[lost] Meera: Let's talk about it next quarter.
END The prototype stays on a laptop.
== debrief
Don't argue about the word "prototype". Say what would go wrong, offer something real and safe now, and give the bar for the next step.
@end

@open Write the evaluation plan for this case: a clinic wants a model to sort patients' messages into "needs a nurse today", "can wait" and "admin". One page or less.
== model
**Question:** on real messages, does it send at least 98 of every 100 "today" messages to a nurse today? **Pass mark:** that, and no more than 2 in 10 of other messages marked "today". If it fails, we try the word rule plus model, and if that fails we stop. **Data:** 200 messages from last month, chosen at random, plus 40 hard ones picked by the senior nurse (long, vague, other languages). Names and numbers masked. Stored only on the clinic's system. **Labels:** two nurses label separately, and discuss where they differ. **Baseline:** a word list. **Count separately:** "today" messages marked lower, false alarms, refusals. Also cost and seconds per message. **Held back:** a third of the cases, unseen while we change prompts. **Safety:** during the test a nurse reads every message as before. The model changes nothing.
== rubric
- A pass mark set in advance, stricter for the dangerous error
- Real data, with hard cases, masked and permitted
- The customer's experts give the right answers
- Error kinds counted separately, with refusals
- A simple baseline to compare with
- The model can't act on patients during the test
@end

@deep How sure can 40 cases make you?
Not very. If the model catches 6 of 10 urgent tickets, the next 10 might give 5 or 8 by luck alone. A difference of one or two cases between two systems tells you almost nothing.

Small tests are still good at finding large problems. If 4 in 10 urgent tickets are missed, you don't need a thousand cases to know it isn't ready. To show that misses are rare, you need many urgent cases, so collect more of those.
@end

@ask
? Can I keep the prototype's code?
Parts, after reading each one again. Rewriting is often faster than adding error handling to code that assumed nothing fails.
? What if the customer can't share data?
Run your script inside their environment and take away only the scores. If even that isn't possible, say the question can't be answered yet.
@end

@card What do you write down before building a prototype? :: A yes or no question, the pass mark, and what you'll do in each case.
@card Why try a rule before a model? :: It may do nearly as well, costs almost nothing and can be explained. The model has to beat it by enough to pay for itself.
@card Why count misses and false alarms separately? :: They cost different amounts, so the more accurate system can be the worse one.
