---
title: Making others better
goal: Help a teammate grow without doing the work for them.
min: 20
v: 2
needs: work/code-review
---
Tobias joined your team in March. He's fixing a museum's booking emails, which show visitors from abroad the wrong time. You hear the same thing at three morning meetings.

@pic Tobias's updates, three days running
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="10" width="440" height="44" rx="10"/>
  <text class="start" x="26" y="38">Mon: "Looking into the time bug."</text>
  <rect class="box" x="10" y="66" width="440" height="44" rx="10"/>
  <text class="start" x="26" y="94">Tue: "Nearly there."</text>
  <rect class="mark" x="10" y="122" width="440" height="44" rx="10"/>
  <text class="start" x="26" y="150">Wed: "Yeah, still nearly there."</text>
</svg>
== alt
Monday: looking into the time bug. Tuesday: nearly there. Wednesday: still nearly there.
@end

@quiz It's Wednesday. What do you do?
- Nothing. He'll ask if he needs help | Many new people won't. Asking can feel like admitting they shouldn't have been hired.
- Take the bug and fix it this afternoon | The bug goes, and he learns that struggling ends with the work being taken away.
+ After the meeting, ask him privately to show you where he's got to | Right. It's low pressure, it's about the work, and you'll see what he's stuck on.
- Ask him in the meeting why it's taking so long | In front of the team, he'll defend himself instead of telling you.
@end

## Stuck for two days

"Nearly there" often means "I don't know what to try next". It isn't dishonest. Each hour he believes the next one will do it.

### Ask for something you can see

"How's it going?" gets "fine". These get an answer:

- "Show me what you tried last and what happened."
- "What do you expect this line to print, and what does it print?"
- "What would you try next? If nothing comes to mind, that's useful to know."

Then say what you'd want next time, as a team rule and not a telling off.

@pic An agreed point to ask for help
<svg viewBox="0 0 460 130">
  <path d="M10 60h440"/>
  <circle class="solid" cx="20" cy="60" r="6"/>
  <circle class="solid" cx="160" cy="60" r="6"/>
  <circle class="solid" cx="300" cy="60" r="6"/>
  <text class="start" x="10" y="36">start</text>
  <text x="160" y="36">1 hour stuck</text>
  <text x="300" y="36">ask someone</text>
  <text x="160" y="94">write down what</text>
  <text x="160" y="114">you've tried</text>
  <text x="300" y="94">bring that note</text>
</svg>
== alt
From the start, after one hour with no progress write down what you tried, then ask someone and bring the note.
@end

The hour is an example. Pick a number with your team. It depends on the work: a strange crash may deserve a day, a setup problem ten minutes.

@quiz You want Tobias to ask sooner. Which helps most?
- "Never be afraid to ask questions" | Kind, and it doesn't tell him when.
+ "If you've had no new idea for an hour, send me what you tried. I do the same." | Right. It names a moment, gives him a form, and shows that asking is normal here.
- "Ask me anything, any time", then answer with a sigh | How you react to the first question decides whether there's a second.
@end

The last sentence of the right answer only works if it's true. Share your own "I'm stuck" notes where he can see them.

## Ask first, then tell

When he shows you the code, you'll probably see the bug at once. If you say it, he has a fix. If you help him find it, he has a way to find the next one.

Asking isn't a guessing game. If he lacks a fact, such as how time zones are stored, tell him the fact. And if something is on fire, tell first and teach afterwards.

When you pair, **he types**. Watching your fingers move fast teaches little, and you'll see where he hesitates.

@chat At Tobias's desk
The visit is at 14:00 in Lisbon. The email to a visitor from Tokyo says 22:00.
== goal
6
== script
[a] Tobias: I've been adding hours to the date until it looks right. It's right for Tokyo and wrong for everyone else.
> "Store it in UTC and format with the venue's zone. Here, give me the keyboard." -> took (-2) Correct, and he'd have no idea why next time.
> "What do you think is saved in the database: a moment in time, or a clock reading?" -> probe (3) It finds the gap in his picture without giving the answer away.
> "That's a horrible way to do it." -> shut (-3) He knows. Now he'll hide the next one.
[probe] Tobias: I'm not sure. I never looked.
> "Let's look. You run the query, and read me what comes back." -> look (2) He drives, and the evidence does the teaching.
> "Think harder about it." -> stall (-1) There's nothing to think with until he looks.
[look] Tobias: It's saved with a Z on the end. So that's UTC... then the venue's zone is missing when we write the email?
> "Yes. What would you change, and how would you know it worked?" -> own (2) He designs the fix and the check.
> "Exactly. I'll write the fix." -> took (-1) You took it back at the last step.
[took] Tobias: OK. Thanks.
END The bug is fixed. The next time bug comes to you too.
[shut] Tobias: Sorry. I'll sort it.
END He sorts it alone, the same way, for another day.
[stall] Tobias: I really don't know.
END Questions without any way to answer them feel like a test.
[own] Tobias: Format with the venue's zone, and a test with a visitor in Tokyo and one in Lima.
END He found it, fixes it and can explain it. It took twenty minutes.
== debrief
Find what he pictures, let him look for himself, and hand him the last step.
@end

## Hand over a problem, not a task

"Add a zone column to the venues table" is a task. You've done the thinking. "Visitors keep turning up at the wrong time. Find out why and fix it" is a problem, and he has to think.

People grow on problems a little bigger than what they've done. Too big, and they drown.

@rule What to say when you hand one over
1. **Why it matters:** who's hurt and how.
2. **What done looks like:** how you'll both know.
3. **The limits:** what mustn't change, and by when.
4. **When you'll talk:** "Show me your plan on Thursday, before you build."
@end

The fourth line is what makes it safe. You find a wrong turn after one day, not after ten.

@open Sofia has built screens but never anything that runs on a schedule. Hand her this: the museum wants visitors reminded the day before.
== model
"Visitors forget their slot and the museum turns people away at the door. Can you own the reminder? Done means everyone with a booking gets one email the day before, never two, in the venue's time. Don't change how bookings are stored. We'd like it live by the 20th. Send me a short plan on Thursday, and we'll go through it before you build. I've never enjoyed scheduled jobs, so ask early."
== rubric
- Says who's affected, not only what to build
- Says what done means, including at least one edge
- Names a limit and a date
- Fixes a point to look at the plan before the work
- Leaves the how to her
@end

## Review to teach one thing

Tobias opens his pull request. You have eleven things to say. If you send all eleven, he'll change eleven lines and remember none.

Block on what must change. Pick **one** thing worth learning, explain why, and let the rest go or mark it as a nit. Say what he did well, and be exact about it.

@inspect What's wrong with this review?
Click the three comments that won't help him.
== html
<h1>Review of "Fix times in booking emails"</h1>
<div class="a">Good test with the two visitors. It would have caught the old bug.</div>
<div class="b">This is wrong.</div>
<div class="c">The reminder job uses the old formatter too, so it still shows the wrong time. Could you use the new function there?</div>
<div class="d">Why would you ever write it like this?</div>
<div class="e">Nit: <code>fmt2</code> could be <code>formatForVenue</code>.</div>
<div class="f">Also please rename these nine other things, move two files and switch to my preferred date library.</div>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; background: #fbfaf8; }
h1 { font-size: 17px; margin: 0; padding: 14px 16px 4px; }
div { margin: 8px 16px; border: 1px solid #d9dce2; border-radius: 8px; padding: 10px 12px; }
== issues
.b :: No reason and no way forward | He can't tell what's wrong or how to fix it. Say what happens, and with which input.
.d :: It's about him | The question blames. Write about what the code does.
.f :: A pile that buries the lesson | Unrelated changes and taste, all at once. Keep what matters and drop or separate the rest.
== why
The other three work: praise that names the thing, a real problem with a suggestion, and a small remark marked as optional.
@end

## Praise and criticism that help

Praise and criticism both need a **case**. "Great work" and "communicate more" give nothing to repeat or change.

@pic Three pieces of one remark
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="34">when: "In Tuesday's demo"</text>
  <rect class="box" x="10" y="56" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="80">what: "you showed the failing case first"</text>
  <rect class="main" x="10" y="102" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="126">effect: "the curator saw why it mattered"</text>
</svg>
== alt
A remark in three parts: when it happened, what the person did, and what effect it had.
@end

Say it soon, while you both remember. Criticism goes in private. Praise can be public, if the person likes that: ask.

@sort Can they act on it?
== buckets
Can act
Can't act
== items
2 "You need to be more senior." | There's nothing to do on Monday morning.
1 "Your pull request description told me how to test it, so I reviewed it in ten minutes." | A thing to keep doing, and why.
2 "Nice job this week!" | Pleasant, and it teaches nothing.
1 "When the designer asked about offline use, you said 'no problem' before we'd checked. Next time, try 'let me find out'." | The moment, the words and an alternative.
2 "People find you a bit difficult." | No case, and unnamed people. It only worries.
== why
If the person can't picture the moment, they can't change what they did in it.
@end

@ask
? Helping takes hours I don't have. What then?
It's part of the job at this level, so put it in your week and tell whoever plans your work. Some days, fixing it yourself is right. Say that you're doing so, and come back to it with him.
? What if they don't improve?
Check that you've told them plainly what's missing, with cases, and what you'd expect to see. If you have, talk to their manager. That isn't yours to carry alone.
? I'm not their manager. May I tell them what I see?
About work you do together, yes. Ask first if it's about more than one change.
@end

@card How do you find out whether someone is stuck? :: Ask to see what they tried and what happened, not how it's going.
@card What four things go with a handed over problem? :: Why it matters, what done looks like, the limits, and when you'll talk.
@card What makes praise or criticism usable? :: A moment, what the person did, and its effect.
