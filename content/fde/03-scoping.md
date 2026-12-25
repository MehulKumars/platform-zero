---
title: Cutting the first slice
goal: Write a scope with a small slice, success numbers and exclusions.
min: 30
needs: fde/discovery
---
Ravi has a map of his problem and a baseline. Now he wants all of it solved: every lorry, every hospital, arrival times, a map on a screen. If you start on all of it, the first thing anyone can use arrives months from now.

@quiz Which is the best first piece of work?
- The database design for every future feature | Nobody can use a database design, and it's built on guesses you haven't tested.
- All the screens, filled with invented data | It looks finished and proves nothing about real deliveries.
+ One driver, one route, three hospitals: he taps "delivered" and they see it | Right. It's tiny and real. In a week you'll know whether a driver taps.
@end

## A thin slice

That third option is a **thin vertical slice**. "Thin" means narrow: one route, one kind of user. "Vertical" means it goes through every layer, from a real person's action to a real person's screen. A slice has a real user, real data, and works end to end.

Which slice comes first? The one that tests your **riskiest assumption**, the thing that would sink the project if it turned out false. Four kinds come up again and again:

| Risk | The question |
|---|---|
| Access | will we get the data and systems, and when? |
| Data quality | is what's in them right and complete enough? |
| Accuracy | can the software do the task well enough? |
| Adoption | will people change what they do? |

@walk text From "track all deliveries" to one route
== step
| wish = track all deliveries
Too big to finish, and too vague to know when it's finished.
== step
| assumption 1 = drivers will tap at each stop (adoption)
| assumption 2 = hospitals will look at a link instead of phoning (adoption)
| assumption 3 = the order system can export today's stops (access)
Write down what must be true. These came straight from the "assumed" notes of discovery.
== step
| slice A = map of all lorries from phone GPS: 4 weeks, tests little about people
| slice B = one driver taps, three hospitals see it: 1 week, tests 1 and 2
| slice C = clean the whole order database: 3 weeks, nobody can use it
Three candidates, each with its cost and what it would teach.
== step
| ask: Which slice would you start with? :: B, because it tests the two riskiest assumptions in a week | A, because the sponsor will love a map | C, because everything depends on clean data
| chosen = B
If drivers won't tap, a beautiful map has nothing to show. B finds that out for the price of one week.
== step
| day 1 = ask for the export of route 4's stops, with a named owner and a date
Assumption 3 is tested by asking. If the export takes three weeks, you type the 12 stops in by hand for the first week.
@end

When several ideas compete, scoring them makes the disagreement visible.

@code py Rank the slices
Each idea has `value` (1 to 10), `teaches` (how much risk it removes, 1 to 10) and `days`. Score it as `(value + teaches) / days`. Go from the best score down and take each idea that still fits in the `budget` of days. On a tie, the shorter one goes first. Return the names in the order taken.
== starter
def plan(ideas, budget):
    return [i["name"] for i in ideas]
== solution
def plan(ideas, budget):
    ranked = sorted(ideas, key=lambda i: (-(i["value"] + i["teaches"]) / i["days"], i["days"]))
    chosen = []
    for i in ranked:
        if i["days"] <= budget:
            chosen.append(i["name"])
            budget -= i["days"]
    return chosen
== tests
I = [{"name": "one driver taps", "value": 6, "teaches": 10, "days": 2}, {"name": "nice map", "value": 5, "teaches": 1, "days": 6}, {"name": "text to hospital", "value": 7, "teaches": 5, "days": 2}, {"name": "all routes", "value": 10, "teaches": 6, "days": 10}]
check("ten days", plan(I, 10), ["one driver taps", "text to hospital", "nice map"])
check("two days", plan(I, 2), ["one driver taps"])
check("no time", plan(I, 0), [])
check("a tie goes to the shorter", plan([{"name": "a", "value": 4, "teaches": 4, "days": 4}, {"name": "b", "value": 1, "teaches": 1, "days": 1}], 5), ["b", "a"])
== wrong
def plan(ideas, budget):
    ranked = sorted(ideas, key=lambda i: (-(i["value"] + i["teaches"]) / i["days"], i["days"]))
    chosen = []
    for i in ranked:
        if i["days"] > budget:
            break
        chosen.append(i["name"])
        budget -= i["days"]
    return chosen
== hint
Sort by score from high to low, with days as the second key.
== hint
An idea that doesn't fit is skipped, and a later, smaller one may still fit. Don't stop the loop at the first one that's too big.
== why
The scores are guesses. Their use is the conversation: "why is that only a 3 for you?" often brings out a fact nobody had mentioned.
@end

## Success you can check

A slice needs a finish line that gives a yes or a no. "Hospitals are happier" doesn't. "'Where is it?' calls from these three hospitals fall from 9 a day to 3 or fewer" does, because it has a **baseline** (9) and a **target** (3 or fewer).

That number moves slowly. It's a **lagging** measure: the result you want, seen after the fact. You also want a **leading** measure that moves sooner and predicts it, such as the share of stops the driver taps within five minutes. If he taps 2 of 12, you know on day one that the calls won't fall.

@quiz On Wednesday the driver has tapped 34 of 36 stops, but calls from the three hospitals haven't fallen. What has the leading measure told you?
- The project has failed | Too early, and the tapping half is working.
+ The drivers' part works, so look at the hospitals' part: do they know about the link, open it and trust it? | Right. Because you measured both, you know which half to look at.
- The baseline was wrong, so it should be raised | Changing the starting point to suit the result makes the measure worthless.
@end

## The one-page scope

Unwritten scope grows. Each "while you're at it" sounds small, and nobody can point to the line that said no. So write it on one page.

@rule What a scope says
1. **Problem**, in the customer's words.
2. **Users**, by name or role.
3. **Outcome measure**, with baseline and target.
4. **Acceptance checks**: things anyone can try that must pass.
5. **In** and **out**. The out list matters most.
6. **Dependencies**: what you need from others, each with an owner and a date.
7. **Risks**, and what you'll do about each.
8. **Review date**, when you look at the numbers together.
9. **Stop condition**: the result that means you change course or stop.
@end

@why Why a stop condition, before you start
After three weeks of work, everyone wants the project to have succeeded, you included. A bad number then gets explained away: a holiday, a slow week, one difficult driver. Writing "if fewer than half of stops are tapped in week two, we stop and rethink" while nobody has anything to defend makes the later conversation a short one.

It also reassures the sponsor. They're risking two weeks, not a year.
@end

@inspect A scope somebody sent
Click everything that will cause an argument on the last day.
== html
<div class="doc">
<p><b>Delivery tracking, phase 1</b></p>
<p class="goal">Goal: improve visibility and make hospitals happier.</p>
<p class="users">Users: everyone.</p>
<p class="in">In: tracking, notifications, and other features as needed.</p>
<p class="dep">Depends on: access to the order system.</p>
<p class="when">Delivery: two weeks.</p>
<p class="rev">Review: Friday 16, with Ravi.</p>
</div>
== css
:host { font: 15px/1.5 system-ui; color: #1f2933; }
.doc { padding: 16px; }
p { margin: 0 0 10px; }
== issues
.goal :: Nothing to measure | No baseline and no target, so both "it worked" and "it didn't" can be argued for ever.
.users :: No named users | "Everyone" can't test it and can't adopt it. Name the driver and the three hospitals.
.in :: An open door, and no out list | "As needed" lets anything in. List what's included, then what's not.
.dep :: A dependency with no owner or date | Who grants the access, and by when? Without that, it will arrive in week three.
.when :: A date with no conditions | Two weeks if what? Give a range and say what it depends on.
== why
Every vague line is a disagreement you've agreed to have later, when it costs more.
@end

## Estimates and changes

Give an **estimate as a range with its conditions**: "one to two weeks, if we have the route export by Wednesday". A single date hides how unsure you are. When a condition fails, the estimate changes openly, and you say so that day.

Data access deserves its own warning. In large organisations it's often the slowest part of the whole job, because someone has to approve it. Nabeel Qureshi describes a Palantir pilot of 8 to 12 weeks in which nearly all the time went on getting access. Ask on day one.

Then there are **change requests**. When someone asks for more, don't answer yes or no straight away:

1. Restate the need: "you want hospitals to plan their staff".
2. State the price: "that's a week, and tracking slips by a week".
3. Let the owner of the budget choose.
4. Write down the decision.

@chat Three features in one meeting
It's week one. Dr. Bello, the sponsor, is excited. Keep the slice on course without shutting her out.
== goal
6
== script
[a] Bello: Love it. While you're at it: arrival times, route planning, and can drivers photograph each delivery?
> Yes to all three. -> yes (-3) The slice has tripled and the date hasn't moved.
> No. That's out of scope. -> no (-1) True, and she learns nothing about why or when.
> Let me check I follow. What would arrival times let the hospitals do? -> need (2) You look for the need behind the feature.
[no] Bello: (coolly) I see. I thought we were partners.
> We are. What would arrival times let the hospitals do? -> need (1) Recovered.
> It's in the document you agreed to. -> bad (-2) Correct, and it ends the goodwill.
[need] Bello: The ward could have someone at the door. Missed handovers are a real problem.
> That's worth solving. Estimating arrival is about two weeks and needs GPS data we don't have. It would push tracking back. Do you want it now, or after the review on the 16th? -> price (3) The need, the price, and her decision.
> I'll see if I can squeeze it in. -> yes (-2) An unpriced yes. She'll count on it.
[price] Bello: After the 16th. The photos, though, I need: we had a dispute last month.
> If it's for disputes, one optional photo per stop is about a day. I'd swap it for the hospital name search, which can wait. OK? -> good (3) A trade, not an addition.
> Sure, photos are small. -> yes (-1) Small things with no trade are how two weeks become five.
[good] Bello: Deal. Write that down, would you?
END You send four lines the same afternoon: what's in, what moved out, what's parked, and who decided.
[yes] Bello: Wonderful. I'll tell the board it's all coming on the 16th.
END On the 16th you have four half-features and a sponsor who has promised them to her board.
[bad] Bello: Then let's review whether we need phase two.
END You were right about the document and lost the customer.
== debrief
Restate the need, give the price, let them choose, write it down. A "no" without a reason sounds like you don't care. A "yes" without a price is a debt.
@end

@open Write the acceptance checks and the stop condition for the one-route slice. Both you and Ravi must be able to judge each line yes or no.
== model
**Acceptance checks** (Monday 12 to Friday 16, route 4): 1. Suresh marks a stop delivered with one tap. 2. City Hospital, St Mary's and Lakeside see it within a minute, on a link that needs no login. 3. A tap made without signal arrives once signal returns, with the time of the tap. 4. Ravi can see all of route 4's stops and their state on one screen. **Stop condition:** if on Wednesday fewer than half the stops have been tapped within five minutes of delivery, we stop building, ride along again and find out why.
== rubric
- Names specific people, places and dates
- Each check can be tried and answered yes or no
- Covers the failure you already know about (no signal)
- The stop condition has a number, a day and an action
@end

The last exercise is the one you'll do at every new customer. Read the brief twice.

@open A new customer. Write the one-page scope. The brief: "I'm Sana, I manage a chain of four dental clinics. No-shows are killing us. Reception (Grace, at our Park Street clinic, is the best) phones patients the day before when there's time, which is maybe half of them. Last month Park Street had 62 no-shows from 480 appointments. I want AI that predicts who won't come, sends reminders, handles rescheduling by chat and fills gaps from a waiting list. All four clinics. Our booking system is run by an outside company."
== model
**Problem:** patients miss appointments, and reception only has time to remind about half. **Users:** Grace and the reception team at Park Street. **Measure:** no-show rate at Park Street, baseline 62 of 480 last month (about 13%), target under 8% over four weeks. Leading measure: share of tomorrow's patients who receive a reminder and reply. **Slice:** each afternoon a list of tomorrow's appointments, a text reminder to each with "reply 1 to confirm, 2 to cancel", and replies shown to Grace, who rebooks by hand. **Acceptance:** every patient with a mobile number and consent gets one message; a reply appears on Grace's screen within five minutes; a cancelled slot is highlighted. **In:** one clinic, reminders, confirm and cancel. **Out:** prediction, chat rescheduling, automatic waiting list, other clinics. **Dependencies:** booking export from the outside company (Sana asks them by Monday); patient consent wording (Sana, Monday); a text message account (me, Tuesday). **Risks:** the export is slow (Grace types tomorrow's list, about 24 rows); patients don't reply (check in week one). **Review:** four weeks after start. **Stop:** if under 40% reply in week one, we rethink the message before building more. **Estimate:** one to two weeks, if the export arrives by Wednesday.
== rubric
- The slice is one clinic and leaves out prediction for now, with a reason you could give
- Baseline and target are numbers, taken from the brief
- There's an out list
- The booking company appears as a dependency with an owner and a date
- Consent to message patients is raised
- There's a stop condition and a fallback if access is slow
@end

@ask
? What if two weeks isn't enough for anything useful?
Do part of it by hand. You send the driver's updates to the hospitals yourself for a week. It looks silly, and it tests the idea before you automate it.
? Should the sponsor sign the scope?
A written "yes, agreed" in an email is often enough. What matters is that they read the out list and the stop condition.
? Doesn't a written scope make change impossible?
It makes change visible. You can change it any day, by saying what goes in, what moves out and who decided.
@end

@card What is a thin vertical slice? :: A narrow piece that works end to end, with a real user and real data.
@card How do you answer a request for one more feature? :: Restate the need, state the price, let the owner choose, write down the decision.
@card Why write a stop condition before starting? :: Once work is done, people explain bad numbers away. Agreed beforehand, the number decides.
