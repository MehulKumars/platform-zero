---
title: Lead when it breaks
goal: Run the room when production is down, and close it out properly.
min: 20
v: 2
needs: ship/running
---
07:40, Monday. An app that parents use to pay for school lunches has started charging some of them twice. Lunch orders close at 09:00. In the team channel, six people are talking at once.

@pic The channel at 07:42
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="300" height="34" rx="12"/>
  <text x="160" y="32">is anyone else seeing this??</text>
  <rect class="box" x="150" y="52" width="300" height="34" rx="12"/>
  <text x="300" y="74">I'm restarting the server</text>
  <rect class="box" x="10" y="94" width="300" height="34" rx="12"/>
  <text x="160" y="116">wait, I'm reading its logs</text>
  <rect class="box" x="150" y="136" width="300" height="34" rx="12"/>
  <text x="300" y="158">support: what do I tell them?</text>
  <text class="soft" x="230" y="192">nobody has said who decides</text>
</svg>
== alt
Four chat messages that cross each other: a question, a restart, a complaint about the restart, and support asking what to say.
@end

@quiz You're the most senior developer there. What do you type first?
- "I think it's the payment retry, checking now" | Now you're one more person looking at one theory, and the others still collide.
+ "I'm leading this. Nobody changes anything without telling me. Jonas, look at payments. Report at 07:50." | Right. One person decides, changes stop colliding, and somebody has a named job and a time.
- "Please everyone stay calm" | It gives nobody anything to do.
- "Who deployed last?" | A useful question a few minutes later. Asked first, it sounds like a search for someone to blame.
@end

## Lead, don't fix

In [Keeping it running](#/learn/ship/running) you met the roles of an incident and the rule to stop the harm before looking for the cause. This lesson is about holding the first role, the commander.

The hard part is staying out of the code. Once you're reading a stack trace, nobody is watching the clock, the customers or the other five people.

@pic Everything goes through the lead
<svg viewBox="0 0 460 210">
  <rect class="main" x="165" y="80" width="130" height="50" rx="8"/>
  <text x="230" y="110">you lead</text>
  <rect class="box" x="10" y="10" width="160" height="42" rx="8"/>
  <text x="90" y="36">Jonas: fixes</text>
  <rect class="box" x="290" y="10" width="160" height="42" rx="8"/>
  <text x="370" y="36">Ama: looks</text>
  <rect class="box" x="10" y="158" width="160" height="42" rx="8"/>
  <text x="90" y="184">Noor: tells people</text>
  <rect class="box" x="290" y="158" width="160" height="42" rx="8"/>
  <text x="370" y="184">director: asks</text>
  <path d="M135 52L190 80M325 52L270 80M135 158L190 130M325 158L270 130"/>
</svg>
== alt
The lead sits in the middle, joined to the person fixing, the person investigating, the person telling others and the director.
@end

### Give jobs that have a name and a time

"Can someone check the logs?" gets no answer, or three. "Ama, check whether the double charges share anything. Tell me at 07:50, even if you've found nothing" gets one.

When 07:50 comes, ask. A person deep in a problem loses track of time, and it's your job not to.

@sort As lead, do it yourself or hand it over?
== buckets
Yours
Hand over
== items
1 Decide whether to switch off payments | A decision with a cost to the business. It's the lead's call.
2 Search the logs for what the charged parents have in common | That takes all of someone's attention.
1 Say when the next update is due | You keep the clock.
2 Write the message that support reads to callers | Someone else writes it, from what you tell them.
2 Roll back the release | One named person changes the system.
1 Notice that Jonas has been silent for ten minutes, and ask | Watching the people is part of the job.
== why
You decide, assign and keep time. In a team of two, you'll also have to do one of the other jobs. Say out loud which hat you're wearing.
@end

## Stop the damage

Your first question isn't "why?". It's "what's the quickest safe way to stop more parents being charged?"

@walk text Three ways to stop it, on this morning
The lead goes through them out loud.
== step
| row Options: roll back | switch off | fix forward
There are usually a few choices. Naming them takes half a minute.
== step
| roll back = Friday's release also renamed a column
The old code would look for the old column and fail. Here, going back breaks more than it mends.
== step
| switch off = turn card payments off, keep lunch orders open
| ask: Payments are off, orders still work. What has this bought? :: No new double charges, and children still get lunch | The bug is fixed | Nothing, because parents still can't pay
It costs something: money comes in later. It can be undone in seconds.
== step
| row Options: switch off
| fix forward = a new patch, written under pressure
A fix written in ten minutes can make a second incident. Keep it for when nothing else works.
@end

Rolling back is often the right first move, when the last release can be undone. Ask before you assume. A release that changed stored data may not go back cleanly, which is one more reason to expand and contract.

@quiz Payments are off. Jonas says: "I think I see the bug. Give me two minutes and I'll push a fix straight to production." What do you say?
- "Go, we've waited long enough" | The harm has stopped, so the hurry has gone. An unchecked change can start it again.
+ "Harm's stopped, so we have time. Open it as a normal change and have Ama review it." | Right. Once nobody new is being hurt, the usual checks cost little and protect a lot.
- "No changes until tomorrow" | Parents still can't pay. Waiting has a cost too.
@end

## Keep a line of time and tell people

Somebody writes down what happened and when, as it happens. From memory, the order gets mixed up within a day.

@rule An update for people outside the team
1. **What people see:** "Some parents were charged twice for lunches this morning."
2. **What we've done:** "Card payments are paused. Lunch orders still work."
3. **What they should do:** "Nothing. We'll refund the second charge."
4. **When you'll hear next:** "At 08:30."

No causes you haven't confirmed, and no names.
@end

Send the next one at the time you promised, even if nothing has changed. "No news yet, next update 09:00" tells a school office that somebody is still on it.

### A line of time looks like this

@pic Short lines, in order
<svg viewBox="0 0 460 180">
  <path d="M70 16v148"/>
  <circle class="solid" cx="70" cy="30" r="5"/>
  <circle class="solid" cx="70" cy="72" r="5"/>
  <circle class="solid" cx="70" cy="114" r="5"/>
  <circle class="solid" cx="70" cy="156" r="5"/>
  <text class="code" x="34" y="35">07:40</text>
  <text class="code" x="34" y="77">07:44</text>
  <text class="code" x="34" y="119">07:49</text>
  <text class="code" x="34" y="161">07:51</text>
  <text class="start" x="86" y="35">first parent reports two charges</text>
  <text class="start" x="86" y="77">Sam restarts server, no change</text>
  <text class="start" x="86" y="119">card payments switched off</text>
  <text class="start" x="86" y="161">no new charges seen (Jonas)</text>
</svg>
== alt
Four timed entries: the first report, a restart that changed nothing, payments switched off, and a check that no new charges appear.
@end

Write down the things that didn't work too, such as that restart. The review needs them.

@open It's 08:00. Write the update that goes to parents. You know: some were charged twice since about 07:15, payments are paused, orders work, the cause isn't confirmed.
== model
"Some parents have been charged twice for school lunches since about 07:15 this morning. We've paused card payments, and you can still order lunch before 09:00 as usual. You don't need to do anything: we'll return any second charge, and we'll say by when once we've counted them. Next update at 08:30."
== rubric
- Says what people saw, in plain words
- Says that lunch orders still work
- Tells the reader what to do, even if that's nothing
- Gives a time for the next update
- Promises no cause and no refund date that isn't known
@end

## Take the lead

@chat It's 07:55 and you're leading
Payments are off. Keep the room working until it's safe to stand down.
== goal
8
== script
[a] Director: Why is this happening? I need to know now.
> "We think the retry code sends the payment twice." -> guess (-2) A guess from you will be repeated to schools as fact.
> "Cause not known yet. Harm stopped at 07:49. I'll message you at 08:15." -> calm (2) Short, true, and with a time, so they can stop asking.
> "Jonas, can you explain it to the director?" -> pulled (-2) Your investigator is now in a meeting.
[calm] Jonas: I've found something odd in a totally different file. Want to clean it up while I'm in there?
> "Note it for later. Only the double charge for now." -> focus (2) One problem at a time, and the idea isn't lost.
> "Sure, if it's quick." -> drift (-2) A second change, during an incident, to something that wasn't broken.
[focus] Ama: I've been at this since 07:40 and I have a class to teach at 08:30.
> "Write what you know in the channel. Sam, you take over from Ama, and reply when you've read it." -> hand (3) The knowledge is written down, one person takes it and confirms.
> "OK, bye." -> lost (-2) What Ama knew left with her.
[hand] Sam: Read it. Fix is reviewed and released. One test payment went through once.
> "Turn payments on for one school first, watch ten minutes, then the rest." -> good (3) You reopen in a step you can undo, and you check it.
> "Great, all on, we're done." -> early (-1) One test payment isn't a morning's traffic.
[guess] Director: I've told the head teachers it's a retry bug.
END By noon the cause turns out to be something else, and everyone has to be told again.
[pulled] Jonas: Sorry, was on a call. Where were we?
END Twenty minutes pass with nobody looking.
[drift] Sam: Something else is failing now.
END Two problems, and nobody knows which change caused which.
[lost] Sam: Which parents had Ama checked?
END The work is done twice, during the hour that had no time for it.
[early] Director: So it's safe?
END You can't honestly say yes yet.
[good] Sam: One school is paying normally. Opening the rest.
END Payments are back, you know it for yourself, and the next job is the refunds.
== debrief
Say only what you know, keep people on one problem, hand over in writing with a clear yes, and reopen in steps.
@end

## Close it out

When payments work again, two jobs are left. Put right what happened to people, here by finding and refunding every double charge. Then hold the review.

The running lesson covered writing it without blame. As the lead, your part is the list at the end: actions that get done. Each needs a change to something, one owner and a date.

@inspect Which actions will never get done?
Click the three weak lines in this list from the review.
== html
<h1>Actions after Monday</h1>
<ul>
<li class="a">Refund all double charges. Noor, Tuesday.</li>
<li class="b">Everyone to be more careful with payment code.</li>
<li class="c">Send each payment with a one-time id, so a repeat is refused. Jonas, 14th.</li>
<li class="d">Improve monitoring.</li>
<li class="e">Alert when one parent is charged twice in a minute. Ama, 18th.</li>
<li class="f">Look into the retry library at some point. Team.</li>
</ul>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; background: #fbfaf8; }
h1 { font-size: 18px; margin: 0; padding: 14px 16px 0; }
ul { list-style: none; margin: 0; padding: 12px 16px; display: grid; gap: 8px; }
li { border: 1px solid #d9dce2; border-radius: 8px; padding: 10px 12px; }
== issues
.b :: A wish, with no change | Nothing is different on the next tired morning. Change the system: a test, a check, a limit.
.d :: Too vague to finish | Which signal, warning whom? Nobody can ever tick it off. It also has no owner or date.
.f :: No one owner, no date | "Team" and "some point" mean nobody. Name one person and a day, or drop it openly.
== why
A short list that gets done beats a long one that doesn't. Put the actions in the same backlog as other work, and look at them again in two weeks.
@end

@ask
? What if I'm junior and I'm the only one awake?
You lead. Stop the harm with something you can undo, write down what you do, and call for help early. Nobody expects you to know the cause.
? A manager keeps giving orders in the channel. What do I do?
Say kindly who's leading: "I've got this one. Send me what you need and I'll answer at each update." Agreeing that rule on a calm day is far better.
? When is it over?
When the harm has stopped, you've checked it, and someone owns what's left. Say "we're standing down" and who owns the refunds.
@end

@card What's the leader's job during an incident? :: Decide, assign, keep time and keep people informed, without doing the fixing.
@card What four things go in an outside update? :: What people see, what's done, what they should do, and when the next one comes.
@card What makes a follow-up action likely to happen? :: A concrete change, one owner and a date.
