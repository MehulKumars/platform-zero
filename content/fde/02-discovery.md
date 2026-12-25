---
title: Finding the real problem
goal: Run first conversations that produce a problem, a number and a list of people.
min: 28
needs: fde/the-job
---
"We need an AI chatbot." Customers often open with a sentence like this, and it describes a **solution**. Somewhere behind it is something that goes wrong on an ordinary working day. Finding that thing, how often it happens and whom it touches is called **discovery**.

@quiz You can ask one question. Which answer can you trust most?
- "Would you use a tool that did this?" | Nearly everyone says yes, to be kind. The answer costs them nothing.
- "How much time does this usually cost you?" | You'll get a guess, shaped by the worst day they remember.
+ "When did this last happen, and what did you do?" | Right. A real event has details: what time, which screen, who was called, how long it took.
@end

## Ask about the last time

A question about the future or about "usually" asks someone to invent. A question about **the last time** asks them to remember. So start there, and then walk through it.

@rule Questions that get facts
1. "Tell me about the last time that happened."
2. "What did you do first? And then?" Continue until the story ends.
3. "How often?" and "How long did it take?"
4. "How do you get round it today?" A **workaround** (a homemade fix, such as a private spreadsheet) shows the problem is real enough that someone acts on it.
5. "What happens if nothing changes?" If the answer is "nothing much", it may not be worth building.
6. "Has anyone tried to fix this? Why did it stop?" The reason it failed will probably apply to you too.
@end

@chat First meeting at a hospital supplier
Ravi runs the warehouse at a company that delivers supplies to hospitals. His boss bought your product. Find out what's really costing him.
== goal
6
== script
[a] Ravi: So, you're the AI people. My boss says we need a chatbot for the warehouse.
> Great, we have an excellent chatbot. Let me show you. -> demo (-2) You've stopped learning before you began.
> What happened that made your boss think of that? -> why (2) You look for the event behind the request.
> A chatbot won't help a warehouse. -> cold (-1) Possibly true. But you don't know that yet, and he feels foolish.
[demo] Ravi: Looks nice. (looks at his watch) I have a lorry at ten.
> Before you go: what cost you the most time this week? -> why (1) Saved, only just.
> I'll send you the slides. -> lost (-1) He won't read them.
[cold] Ravi: Fine. What do you suggest, then?
> I don't know yet. What went wrong last week? -> why (1) Honest, and back to the subject.
> A forecasting model. -> lost (-1) Another solution without a problem.
[why] Ravi: Hospitals call all day: "Where's my delivery?" We can't get anything done.
> How many calls a day? -> count (1) A number is a start.
> Could you tell me about the last call like that? What did you do, step by step? -> last (3) Now you'll get the real story.
[count] Ravi: Fifty? A hundred? It feels like a hundred.
> Take the last one. What did you do, step by step? -> last (2) From a feeling to an event.
> So a chatbot would answer 100 calls. -> lost (-2) With which information? You've skipped the most important part.
[last] Ravi: This morning. City Hospital. The system said "shipped", which is no help, so I rang the driver. No answer. I checked yesterday's delivery slip, and rang the hospital back after 20 minutes.
> So you didn't know where the delivery was either. If the hospital could see that, would they have called at all? -> root (3) It isn't about answering calls. Nobody knows where the deliveries are.
> Twenty minutes is a lot. We can speed that up. -> partial (1) True, but you're speeding up a step that needn't exist.
[root] Ravi: ...No. If they could see it, they wouldn't ring. The drivers do have phones.
> May I ride with a driver tomorrow, and sit by your phone on Thursday? -> end1 (2) You check it with your own eyes before building anything.
> Perfect, we'll build live tracking. -> end2 (0) Perhaps the right idea. But have you asked the drivers?
[partial] Ravi: Sure. Faster is always good.
END You'll build something that finds answers faster. The calls keep coming.
[lost] Ravi: Send me an email. I have to go.
END You leave with "wants a chatbot", which is what you came with.
[end1] Ravi: You want to ride in the lorry? Nobody's ever asked that. Six o'clock, gate 3.
END In the lorry you learn that drivers have no free hands, and no signal in hospital basements. You would not have heard that in a meeting room.
[end2] Ravi: Sounds good. The drivers will have to press something at every stop, I suppose?
END Perhaps they will, perhaps they won't. You've found the problem. Now go and meet the people the answer depends on.
== debrief
From "we need a chatbot" to "nobody knows where the deliveries are". What got you there: asking for the event, then the last time, then each step. Then you go and look.
@end

## The people you need to meet

Ravi is one person. A project touches several kinds, and each knows something the others don't.

| Who | What they are | What they can tell you |
|---|---|---|
| Sponsor | pays, or defends the budget | what result would make this worth it |
| Users | will use what you build | what the work is really like |
| Affected people | their work changes, though they never open your software | what breaks downstream |
| Data owners | control the data you need | what exists, what's wrong with it, how to get it |
| IT and security | run and protect the systems | what's allowed, and how long approval takes |
| Possible blockers | stand to lose something, or were burned before | the objection you'll meet later anyway |

Meeting only the sponsor is the classic mistake. A sponsor describes the work as it's supposed to happen. The users describe the work as it happens.

@why Why you have to go and watch
Much of how work gets done is written nowhere. A list of requirements (the things the software must do) records what people thought to say. It leaves out the things they do without thinking, such as ringing one particular driver first because he answers.

Nabeel Qureshi, writing about his years at Palantir, describes forward deployed engineers working at the customer's offices three to four days a week to learn exactly this. Watching costs days and feels slow. Building the wrong thing costs weeks.
@end

## Turn talk into a map

A **workflow map** is the story of one piece of work, written so that someone else can check it. It has these parts:

| Part | Question |
|---|---|
| Trigger | what starts it? |
| Steps | what's done, in what order, by whom? |
| Systems | which programs, papers and phones? |
| Handoffs | where does it pass from one person to another? |
| Waits | where does it sit, and for how long? |
| Exceptions | what happens when it doesn't go the normal way? |

It ends with a **baseline**: a number for how things are today, measured before you change anything.

@walk text From "we need a chatbot" to a map with a baseline
Thursday, by Ravi's phone. Each line of the map comes from something seen.
== step
| trigger = a hospital phones: "where is it?"
The work starts with a call. A chatbot request has already turned into a concrete trigger.
== step
| step 1 = warehouse looks up the order: says "shipped"
| step 2 = warehouse rings the driver
| step 3 = warehouse rings the hospital back
These are the three steps in the normal case, with the person who does each.
== step
| systems = order system, phone, paper delivery slips
Note the paper. The one record of what was delivered is on a slip in the lorry.
== step
| wait = until the driver answers
| exception = no answer: check yesterday's slip, try again later
The wait is where the 20 minutes went. Ravi was working for only part of it.
== step
| ask: Ravi's boss says "each call costs us 20 minutes". What should you count instead? :: minutes of work and minutes of waiting, separately | only the 20 minutes, since that's what the hospital feels | the number of words in each call
| observed = 46 calls on Thursday, 38 of them "where is it?"
| baseline work = about 6 minutes per "where is it?" call
| baseline wait = about 20 minutes until the hospital has an answer
Six minutes of work is staff time you could free. Twenty minutes of waiting is what the customer's customer feels. They're two different numbers, and a change can move one without the other.
== step
| root = nobody can see where a delivery is until the driver is reached
Ask "why?" until you reach a cause you can act on. Why do they call? They can't see the delivery. Why not? The only record is in the lorry.
@end

## Seen, told or assumed

Your notes mix three kinds of statement, and they deserve different amounts of trust. **Observed**: you saw it yourself or read it in a system's own records. **Told**: someone said it. **Assumed**: you filled a gap. Mark which is which, or in two weeks you'll repeat a guess as a fact.

@sort Ravi's case, from your notebook. How do you know each thing?
== buckets
Observed
Told
Assumed
== items
1 I counted 38 "where is it?" calls between 7:00 and 17:00 on Thursday | You counted it.
2 Ravi says Mondays are twice as busy as Thursdays | Possibly right, and you haven't seen a Monday.
3 Hospitals would rather open a link than phone | No hospital has said so yet. It sounds reasonable, which is the danger.
1 Driver Suresh's phone had no signal in St Mary's basement | You were standing next to him.
2 A driver says the slips are filled in at the end of the day | A report from someone close to the work. Worth checking.
3 Drivers will tap a button after each delivery | The whole idea rests on this, and nobody has tried it.
== why
The assumed items are your list of things to test next. A claim moves to "observed" when you've seen it, however senior the person who told you.
@end

@inspect A colleague's note after the first visit
Click the lines you'd send back.
== html
<div class="note">
<p><b>Visit: hospital supplier</b></p>
<p class="sol">Problem: they have no chatbot.</p>
<p class="opin">The warehouse process is very inefficient.</p>
<p class="ok">Thu: 38 of 46 calls asked where a delivery was (counted).</p>
<p class="vague">Calls take ages.</p>
<p class="who">Spoke to: the managing director.</p>
<p class="ok2">Drivers record deliveries on paper slips (seen on route 4).</p>
</div>
== css
:host { font: 15px/1.5 system-ui; color: #1f2933; }
.note { padding: 16px; }
p { margin: 0 0 10px; }
== issues
.sol :: A solution written as the problem | "No chatbot" assumes the answer. Write what goes wrong: hospitals can't see where deliveries are, so they phone.
.opin :: An opinion written as a fact | "Inefficient" can't be checked, and the customer may read this note. Say which step takes how long.
.vague :: No number | Ages could be 2 minutes or 40. Record work time and waiting time for calls you saw.
.who :: Only the sponsor | No user, driver or system owner. Everything about daily work here would be second hand.
== why
A good note can be checked line by line by the person it's about. Both "ok" lines say what was seen and how.
@end

## Put a number on the time

A baseline often starts as a tally sheet. You watched on some days, and want to know what the work costs in a week.

Work it out in three moves. Add up the minutes of **work** (not waiting) for that task. Divide by the number of days you watched, including days when it didn't happen. Multiply by the working days in a week.

@code py Hours per week from a tally
`log` has one entry per call: `(day, kind, work_minutes, wait_minutes)`. `days_watched` lists every day you watched, even quiet ones. Return the **hours of work** per week spent on calls of one `kind`, rounded to 1 decimal.
== starter
def weekly_hours(log, days_watched, kind, days_per_week):
    total = sum(work + wait for day, k, work, wait in log)
    return total / 60
== solution
def weekly_hours(log, days_watched, kind, days_per_week):
    minutes = sum(work for day, k, work, wait in log if k == kind)
    per_day = minutes / len(days_watched)
    return round(per_day * days_per_week / 60, 1)
== tests
L = [("Mon", "where", 6, 20), ("Mon", "where", 8, 0), ("Mon", "invoice", 30, 0), ("Tue", "where", 10, 45), ("Tue", "invoice", 12, 3)]
check("work only, per watched day", weekly_hours(L, ["Mon", "Tue"], "where", 5), 1.0)
check("a quiet day still counts", weekly_hours(L, ["Mon", "Tue", "Wed"], "where", 6), 0.8)
check("another kind", weekly_hours(L, ["Mon", "Tue"], "invoice", 5), 1.8)
check("nothing of that kind", weekly_hours(L, ["Mon"], "claims", 5), 0.0)
== wrong
def weekly_hours(log, days_watched, kind, days_per_week):
    rows = [(day, work) for day, k, work, wait in log if k == kind]
    days = {day for day, work in rows}
    if not days:
        return 0.0
    return round(sum(work for day, work in rows) / len(days) * days_per_week / 60, 1)
== hint
Keep only the entries whose kind matches, and add their work minutes. Waiting isn't staff time.
== hint
Divide by `len(days_watched)`, not by the number of days that appear in the log.
== hint
Per day, times days per week, divided by 60, then `round(x, 1)`.
== why
If you divide only by days that had such a call, every quiet day vanishes and the estimate grows. Say how many days you watched whenever you quote the number: two days is a thin sample.
@end

## Do they need AI at all?

Look at the map again. Ravi's problem is missing information. A language model can't know where a lorry is. A button for the driver and a link for the hospital might do it.

Sometimes a form, a rule or a fixed report is the whole answer. A model earns its place where input is messy language or images, or where judgement is needed that you can't write down as rules. Saying "you don't need a model for this" early costs you a little excitement and buys a lot of trust.

## Write it back

End every round by sending a short summary and asking them to correct it. People spot a wrong sentence about their own work far faster than they volunteer the right one.

@open Write the summary you send Ravi after Thursday. He should be able to reply "yes, that's it" or "no, that's wrong here".
== model
"Hi Ravi, thanks for two very useful days. What I saw: 46 calls on Thursday, 38 of them asking where a delivery was. Each took your team about 6 minutes of work, and the hospital waited about 20 minutes for an answer, mostly while you tried to reach a driver. The only record of a delivery is the paper slip in the lorry. **What I've been told and haven't checked:** Mondays are about twice as busy. **What I'm guessing:** drivers would tap once per stop, and hospitals would use a link. **What I'd try first:** one driver, one route. **Not yet known:** what to do without signal. Please tell me what I've got wrong."
== rubric
- States the problem as something that happens, not as a missing product
- Gives at least one number and says where it came from
- Keeps seen, told and guessed apart
- Names what's still unknown
- Asks for correction
@end

@ask
? What if the boss still wants the chatbot?
Show what you saw, with the numbers from his own warehouse, and tie it to what he wants: fewer calls. If he wants the chatbot anyway, ask what question it should answer and where the answer would come from.
? How many people should I talk to?
At least one of each kind in the table, and more than one user. Stop when new conversations stop changing your map.
? Isn't watching people awkward?
A little, at first. Say why you're there, that you're studying the work and not rating the person, and ask them to think out loud.
@end

@card The best first question for understanding a problem? :: "Tell me about the last time that happened", then each step.
@card What three kinds of statement should your notes keep apart? :: Observed, told and assumed.
@card What is a baseline? :: A number for how things are today, measured before you change anything.
