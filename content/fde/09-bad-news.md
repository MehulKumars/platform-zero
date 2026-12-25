---
title: Telling them bad news
goal: Report a slip, a failure or a wrong assumption early enough and clearly enough to act on.
min: 28
needs: fde/scoping
---
@quiz Monday. Your scope says the dispatch screen goes live on Friday. It needs data from a system whose owner promised access last week, and you still don't have it. Without access by Wednesday, Friday won't happen. When do you tell your sponsor?
- On Friday, when you know for sure | She learns it at the moment when nothing can be done, and finds out you knew since Monday.
- On Wednesday, if the access still hasn't arrived | Two days of her options are gone. She might have been able to make one phone call today.
+ Today | Right. The risk is real now, and she may be the one person who can remove it.
@end

You're not certain Friday will slip, and that's the reason to speak. Once it's certain, the message can only report a loss. While it's a risk, the person who owns the outcome can still do something: chase the access, move a training session, warn their own boss.

@rule When to tell them
Tell the owner of a date, number or promise as soon as **all** of these hold:

1. Something specific has happened or is missing.
2. If nothing changes, it will damage that date, number or promise.
3. They could decide or do something differently if they knew.

If data has been lost, shown to the wrong person, or acted on while wrong, tell them at once, before you know why.
@end

The scope you wrote earlier is what makes this possible. It names the dates, the numbers and the owners, so you can say which one is in danger and who needs to hear it.

## What goes in the message

People read bad news on a phone, between other things. The first sentence has to carry it.

@rule The order of an update
1. The headline: what's wrong, in one sentence.
2. Who and what it affects.
3. What you know, and what you don't yet know.
4. What you've done.
5. Options, with the one you recommend and any decision you need from them.
6. When the next update comes.

Then send that next update at that time, even if all it says is "no change".
@end

@walk text Rewriting a vague update
The first version is what many people send. Watch it change one rule at a time.
== step
| row Message: "Hi! Quick update, we've hit a few integration challenges but the team is working hard on it."
Nothing here can be acted on. Which integration, what challenge, does Friday still hold?
== step
| row Message: "The dispatch screen will probably not go live this Friday."
Rule 1, the headline. It's uncomfortable to write, and the reader now knows what this is about.
== step
| row Message: "... The 14 dispatchers booked for Friday training would have nothing to train on."
Rule 2. "Who it affects" turns a technical delay into something she can weigh.
== step
| row Message: "... We still have no access to the ambulance location system. I don't know why."
Rule 3. Saying what you don't know stops people from assuming you do.
== step
| ask: What belongs next? :: What you've already done about it | An apology | How the integration works
Rule 4: "I asked Tom, who owns it, last Tuesday and again this morning."
== step
| row Message: "... Options: you ask Tom's manager today, or we move training to the 21st. I'd do the first and decide about the second on Wednesday."
Rule 5. She can answer with one line.
== step
| row Message: "... I'll write again Wednesday at 12, whatever has happened."
Rule 6. Now she doesn't have to chase you.
@end

Notice what's missing. There's no story of your week, no "unfortunately" three times, and no sentence about Tom being slow. One plain "sorry" fits when the fault is yours. A paragraph of them makes the reader comfort you instead of deciding.

@inspect Mark what's wrong with this update
A colleague is about to send this to the sponsor. Click the lines that should change.
== html
<p class="subject">Subject: Small update</p>
<p class="open">Hi Dana, hope you had a great weekend! The team has been working really hard.</p>
<p>The import of last month's orders failed last night.</p>
<p class="jargon">The ETL job threw a UnicodeDecodeError in the transform stage due to cp1252 bytes.</p>
<p class="blame">Frankly, your finance team sent the file in the wrong format again.</p>
<p class="sorry">I'm so, so sorry, this is completely unacceptable and I feel terrible.</p>
<p class="vague">We'll keep you posted.</p>
== css
:host { display: block; font: 14px/1.55 system-ui; color: #1c2530; background: #fff; padding: 12px; }
p { margin: 6px 0; padding: 4px 6px; border: 1px solid #dde3ea; border-radius: 4px; }
.subject { font-weight: 600; }
== issues
.subject :: The subject hides the news | "September orders not imported: invoice run at risk" gets opened today.
.open :: The headline is buried | Greetings and effort come before the fact. Put what failed first.
.jargon :: Words the reader can't use | She doesn't need the error's name. "The file used a text format our import couldn't read" is enough.
.blame :: Blame | It starts an argument about fault, with a team whose help you need. Say what was different about the file and how the import will cope.
.sorry :: Too much apology | It moves attention to your feelings. One "sorry" at most, then the plan.
.vague :: No time for the next update | "By 3 pm today" lets her stop wondering. "We'll keep you posted" doesn't.
== why
The one good line was the third. Make it the first, add who is affected, what you're doing, what you need from her and when you'll write again.
@end

## When something is broken right now

An **incident** is a failure that's hurting people now: the system is down, or it's showing wrong numbers that someone acts on. Three habits keep it from getting worse.

- **One lead.** One person decides what happens next, even in a team of two.
- **One channel.** All facts go to one chat or call, with times, so nobody works from an old picture.
- **Restore first.** Roll back, switch off the broken part or go back to the old spreadsheet. Find the cause once people can work again.

The third one is hard for programmers, because the bug is interesting. Dispatchers reading wrong positions can't wait while you understand it.

To say anything useful you need the size of the damage, and you can usually get that long before you know the cause.

@code py Count the damage
A sync copies orders from the customer's system into yours, and some didn't arrive. `source` is a list of `(order_id, clinic, amount)` from their system, `ours` is the set of ids you have. Return `(missing_count, missing_total, clinics)` where `clinics` is the sorted list of affected clinics, each once. Their export sometimes lists the same order twice: count it once.
== starter
def damage(source, ours):
    missing = [row for row in source if row[0] not in ours]
    return (len(missing), 0, [])
== solution
def damage(source, ours):
    missing = {}
    for order_id, clinic, amount in source:
        if order_id not in ours:
            missing[order_id] = (clinic, amount)
    total = sum(amount for _, amount in missing.values())
    clinics = sorted({clinic for clinic, _ in missing.values()})
    return (len(missing), total, clinics)
== tests
S = [(1, "North", 40), (2, "East", 25), (3, "North", 10), (2, "East", 25), (4, "West", 5)]
check("two orders missing", damage(S, {1, 4}), (2, 35, ["East", "North"]))
check("nothing missing", damage(S, {1, 2, 3, 4}), (0, 0, []))
check("everything missing, the repeat counted once", damage(S, set()), (4, 80, ["East", "North", "West"]))
== hint
Collect the missing rows in a dictionary keyed by order id. A repeated id then overwrites itself.
== why
"2 orders worth 35 are missing, at East and North" can be acted on: someone can phone two clinics. "The sync had problems" can't. Run a count like this before the first update if it takes minutes, and send the update without it if it takes hours.
@end

@chat The sponsor has found wrong numbers
Mr Haddad runs operations. Yesterday he quoted a figure from your dashboard to his board, and this morning found out it was too low.
== goal
6
== script
[a] Mr Haddad: I told my board 312 orders. Finance says 381. You made me look like a fool.
> Finance is probably counting differently. -> deflect (-2) You haven't checked, and he now has to defend finance's number.
> You're right that the dashboard was wrong, and I'm sorry. 69 orders from East never arrived in it. -> facts (3) You confirm it, apologise once and give what you know.
> I'm so sorry, I can't believe this happened, I feel awful. -> grovel (-1) He needs information, and you're giving him your feelings.
[deflect] Mr Haddad: So you're saying my finance director is wrong?
> No. I spoke too soon. Let me show you which orders are missing from ours. -> facts (1) A quick correction saves it.
> It's possible. Definitions vary. -> end_bad (-2) He now trusts neither of you, and you least.
[grovel] Mr Haddad: Sorry doesn't fix my board pack. What happened?
> 69 orders from East are missing from the dashboard. I don't know why yet. -> facts (2) Facts, and an honest edge to them.
> Our intern changed something in the sync. -> end_bad (-2) You've blamed a person before finding the cause.
[facts] Mr Haddad: Can I trust the other numbers?
> Yes, the rest is fine. -> over (-2) Have you compared them?
> I've compared the other clinics with their source this morning and they match. East has been wrong since the 3rd. I've put a warning on the dashboard. -> fix (3) He knows what's safe, what isn't and from when.
[over] Mr Haddad: You also thought yesterday's number was fine.
> Fair. I'll compare every clinic with its source and send you the result by 11. -> fix (1) Now you're offering evidence.
> This was a one-off. -> end_bad (-1) You can't know that yet.
[fix] Mr Haddad: And what do I tell the board?
> I'll send you two sentences today: the correct figure and what was wrong. From now on the dashboard shows when its count doesn't match the source. -> end_good (2) You help him repair the damage that hurt him, and close the hole.
> That's up to you. -> end_ok (0) It is, and he's on his own with it.
[end_bad] Mr Haddad: I've heard enough. Switch it off.
END The dashboard goes dark, and it takes a month to get a second hearing.
[end_ok] Mr Haddad: Fine. Send me the figure.
END He corrects the number himself. He'll check yours by hand from now on.
[end_good] Mr Haddad: Send it by two. And next time I want to hear it before finance does.
END The check you added flags a gap three weeks later, and he hears it from you at 8 in the morning.
== debrief
The anger is about his risk in front of others. Confirm what's true, say what's safe to use, and help him put it right.
@end

## Afterwards: the postmortem

Once things work again, write down what happened so that it doesn't happen twice. This document is a **postmortem**. It holds the impact, a timeline, the contributing causes, and actions that each have an owner and a date.

It's **blameless**: it assumes everyone acted reasonably on what they knew at the time, and asks what in the system let a reasonable action cause harm. Google's book on running reliable services lists triggers for writing one, among them any data loss, and user-visible downtime beyond a set limit.

@why Why no names in the cause
Suppose the report says "Priya ran the import with the wrong file". The action that follows is "be more careful", which changes nothing, and next time Priya, or whoever saw what happened to her, hides the mistake or reports it late.

"The import accepted a file from the wrong month without a warning" leads to a check that protects everyone. The price is that it takes more thought than naming someone.
@end

@walk text A sync that dropped rows
From "human error" down to causes you can fix.
== step
| row Impact: 69 East orders missing for 6 days | board given a wrong figure
Impact comes first, in numbers.
== step
| row Timeline: 3rd East adds a discount column | 3rd to 8th rows with a discount are skipped | 9th finance notices
Times show how long it went unseen, which is often the worst part.
== step
| ask: "The engineer should have noticed." Is that a cause? :: No, it's blame with nothing to fix | Yes, it's human error | Yes, the root cause
The engineer had no signal to notice. A cause names something in the system.
== step
| row Causes: rows that failed to parse were skipped silently | nothing compared our totals with theirs | East could change its export without telling us
There's rarely one cause. Removing any of these three would have prevented the harm or shortened it.
== step
| row Actions: keep failed rows and alert (Sam, 12th) | daily total check (Sam, 16th) | agree notice of format changes (Dana, 20th)
Each action answers a cause, and has one owner and a date.
@end

@sort Blame, or a cause you can act on?
== buckets
Blame
Contributing cause
== items
1 Sam forgot to check the logs | it asks a person to remember harder
2 Failed rows were written to a log that nothing and nobody watched | an alert fixes this
1 The clinic's staff keep sending bad files | it ends the thinking at "them"
2 The import accepted a file with a new column without complaint | a format check fixes this
2 The rollback steps existed only in one person's head | writing and practising them fixes this
1 The on-call engineer was careless | a judgement of character, with no action in it
== why
Ask of each sentence: what would we change? If the only answer is that somebody should try harder, it isn't a cause yet.
@end

## Saying no, and disagreeing

Some bad news is your opinion: you think the thing they want is a mistake. Say it before the work starts, in the meeting where it's decided. Give the reason in terms of their goal, offer another way, and then respect that the owner decides.

"I don't think auto-sending replies is safe yet: in our test 4 of 100 drafts had a wrong date. I'd have reception approve them for a month, then we look again." If they still want it, write the decision and the risk down where both of you can see it. If it would harm other people or break the law, don't build it, and take it to your own company.

@open Wednesday, 12:00. The access from the start of this lesson still hasn't arrived. Tom is on leave until Monday, and his manager hasn't replied. Write the update you promised.
== model
"**Friday's go-live has to move.** We still have no access to the ambulance location system: Tom is away until Monday and his manager hasn't answered my message from Monday. **Affects:** the 14 dispatchers booked for training on Friday. **Done:** the screen itself works on last month's data. **Options:** (1) move training to the 21st, assuming access on the 14th; (2) train Friday on old data, and repeat the live part later. I recommend (1): people who practise on old data may distrust the screen. **I need from you** by tomorrow: which option, and a second name who can grant access. **Next update:** Friday 12:00."
== rubric
- The first sentence says the date is moving
- Says who is affected
- Gives options and recommends one
- Asks for a specific decision or action, with a time
- Blames nobody
- Names the time of the next update
@end

@open Write the postmortem for this: on Saturday your reminder service sent every patient at one clinic the same message three times. A server restarted halfway through the batch and began again from the top, twice. Reception spent two hours on the phone.
== model
"**Impact:** 140 patients each got three identical reminders on Saturday; about 30 rang the clinic, two hours of reception time. No data reached the wrong person. **Timeline:** 09:00 batch starts; 09:04 server restarts, batch begins again; 09:09 second restart; 09:40 reception calls us; 09:55 sending stopped. **Causes:** the job didn't record which messages it had sent; a restart reran the whole batch; we had no alert on unusual send volume, so the clinic told us. **What went well:** the stop switch worked. **Actions:** store each send with a key of appointment and date and skip repeats (me, Wednesday); alert when sends exceed appointments (me, Friday); put the stop switch in reception's one-page guide (Lena, Friday)."
== rubric
- Impact in numbers
- A timeline with times, including how you found out
- At least two causes in the system, none of them a person
- Each action has an owner and a date
- Includes a way to notice this yourselves next time
@end

@ask
? What if I raise a risk and it never happens?
Then say so: "Access arrived, Friday holds." One update that came to nothing costs little. People learn that your silence means things are on track.
? Should my own company hear first?
For anything serious, tell your lead, and your company's incident process may require it. Don't let that become the reason the customer hears a day late.
? Is it ever right to soften the message?
Soften the tone, not the facts. "I'm worried Friday will slip" is gentle and clear. "There may be some minor timing considerations" hides the news.
@end

@card When do you report a risk? :: As soon as it's real and the owner could still do something, without waiting until it's certain.
@card What order does a bad-news update follow? :: Headline, who it affects, known and unknown, done so far, options with a recommendation, next update time.
@card In an incident, what comes before finding the cause? :: Getting people working again: roll back, switch off or use the old way.
