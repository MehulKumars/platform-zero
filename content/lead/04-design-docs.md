---
title: Plans people can argue with
goal: Write a short design document that lets others find the mistake before you build it.
min: 20
v: 2
needs: ship/architecture
---
A gym charges members every month. Nadia, the owner, asks for one thing: "Let people pause when they're injured or away." You think it's three days of work, and you're about to start.

@pic What "pause" turns out to touch
<svg viewBox="0 0 460 200">
  <rect class="main" x="165" y="75" width="130" height="50" rx="8"/>
  <text x="230" y="105">pause</text>
  <rect class="box" x="10" y="10" width="160" height="44" rx="8"/>
  <text x="90" y="38">monthly charges</text>
  <rect class="box" x="290" y="10" width="160" height="44" rx="8"/>
  <text x="370" y="38">booked classes</text>
  <rect class="box" x="10" y="146" width="160" height="44" rx="8"/>
  <text x="90" y="174">the front door</text>
  <rect class="box" x="290" y="146" width="160" height="44" rx="8"/>
  <text x="370" y="174">paid ahead</text>
  <path d="M185 75l-65-21M275 75l65-21M185 125l-65 21M275 125l65 21"/>
</svg>
== alt
The pause sits in the middle, joined to monthly charges, booked classes, the front door and people who paid ahead.
@end

Your colleague Ravi asks, "Is that written down anywhere?"

@quiz When is it worth writing a plan before the code?
+ When there's more than one sensible way, or a mistake would be costly | Right. Pausing touches money, and you haven't yet asked what happens to someone who has paid ahead.
- Before every change, however small | A renamed button needs no plan. Writing one for everything teaches people to skip them.
- Only when a manager asks for one | The plan is for finding mistakes early. You want that whether or not anyone asks.

@end

## Say the problem, and what you won't do

A **design document** is a written plan that others read before the work is done. For a change of this size, one to three pages is plenty.

@pic The parts, in reading order
<svg viewBox="0 0 460 300">
  <rect class="mark" x="90" y="10" width="280" height="34" rx="6"/>
  <text x="230" y="32">problem</text>
  <rect class="mark" x="90" y="52" width="280" height="34" rx="6"/>
  <text x="230" y="74">goals and non-goals</text>
  <rect class="box" x="90" y="94" width="280" height="34" rx="6"/>
  <text x="230" y="116">options and the choice</text>
  <rect class="box" x="90" y="136" width="280" height="34" rx="6"/>
  <text x="230" y="158">risks</text>
  <rect class="box" x="90" y="178" width="280" height="34" rx="6"/>
  <text x="230" y="200">how it goes live</text>
  <rect class="box" x="90" y="220" width="280" height="34" rx="6"/>
  <text x="230" y="242">how it comes back</text>
  <rect class="box" x="90" y="262" width="280" height="34" rx="6"/>
  <text x="230" y="284">open questions</text>
</svg>
== alt
Seven headings in order: problem, goals and non-goals, options and the choice, risks, how it goes live, how it comes back, and open questions.
@end

Start with the **problem**, in words Nadia would agree with: "Members who can't train keep paying, so they cancel. Staff refund some of them by hand."

No solution appears in it. A reader who has a better idea can only offer it if you've told them what hurts.

### Goals and non-goals

A goal is something the finished work must do. A **non-goal** is something a reasonable reader might expect, that you've decided not to do this time.

@word non-goal, non-goals :: Something people might expect from this work that you've decided to leave out, such as "no pausing for groups".

@sort Where does each line go?
== buckets
Goal
Non-goal
Not for this section
== items
1 A member can pause for 1 to 3 months and isn't charged for them | It can be checked when you're done.
2 Pausing for family memberships | People will ask. Saying "not now" saves a week of surprise.
3 We'll add a `paused_until` column | That's how, not what. It belongs under the choice.
1 Staff can see who is paused and until when | Something the work must do.
2 Refunding months already paid before this goes live | A reasonable wish, left out on purpose.
3 The work should be high quality | Nobody would aim for the opposite, so it decides nothing.
== why
Non-goals are where reviewers disagree early. "You're leaving out families?" is a cheap conversation now and a costly one after release.
@end

## Options, choice and risks

Show at least one other way you considered, and why you didn't take it. Without it, a reader can only say yes or no.

| Option | For | Against |
|---|---|---|
| Cancel and sign up again | no new code | member loses their price; staff do it by hand |
| Pause in our system, skip those charges | matches what Nadia asked | we must get the charge dates right |
| Use the payment firm's own pause | less to build | our screens must learn its rules |

Then the choice, in one sentence, with its price.

### Risks

A **risk** is something that could go wrong. A useful line has three parts: what happens, how you'd notice, and what you'll do about it.

@quiz Which risk line helps a reviewer most?
- "There may be bugs in billing." | True of all software. It gives the reviewer nothing to check.
+ "A pause set on the charge day might still be charged. We'll test that day, and refund by hand if it happens." | Right. It names a case, so a reader can answer "and what about the day before?"
- "Low risk overall." | A verdict with no reasons. Nobody can disagree with it, which is the trouble.

@end

## Going live, and coming back

The plan has to say how the change reaches real members. The **rollout** is that path: who gets it first, and what you watch.

The **rollback** is the way back if it goes wrong. Write it before you need it, because a few changes can't be undone by putting the old code back. A charge that wasn't taken, or an email that was sent, stays that way.

@word ~rollout, rollouts :: The steps by which a change reaches its users, such as staff first and then everyone.
@word ~rollback :: Going back to how things were before a change.

@pic A rollout in widening steps
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="95" width="100" height="45" rx="8"/>
  <text x="60" y="123">built, off</text>
  <rect class="box" x="125" y="70" width="100" height="70" rx="8"/>
  <text x="175" y="110">staff</text>
  <rect class="mark" x="240" y="45" width="100" height="95" rx="8"/>
  <text x="290" y="98">some</text>
  <rect class="main" x="355" y="15" width="95" height="125" rx="8"/>
  <text x="402" y="83">all</text>
</svg>
== alt
Four bars growing from left to right: built but switched off, staff only, some members, all members.
== note
At each step there's a way to switch it off again.
@end

@order text Put this rollout in a safe order
== lines
Add the new column, which the old code ignores
Release the code with pausing switched off
Switch it on for staff accounts and check the next charges
Switch it on for ten members who asked to pause
Switch it on for all members
Watch charges and complaints for one full month
== why
Each step can stop without harm. The column comes first because the new code needs it, and a month matters because billing mistakes only show on charge days.
@end

End with **open questions**: what you don't know, and who could tell you. "Does a pause move the yearly price rise? Nadia." A reader trusts a plan more when it shows its holes.

## Who reads it, and what they ask

Send it before you build, to few people: someone who'll live with the code, someone who knows the users, and whoever carries the cost. Say what you want from each, and by when.

@flow One round of comments
== between You | Ravi | Nadia
== steps
1 > 2 Please check the charge dates. By Thursday?
1 > 3 Please check the goals. Anything missing?
2 > 1 What if the payment fails the month they return?
3 > 1 Staff need to pause someone who phones in.
1 . updates the document, then builds
@end

A useful comment asks about a case, a person or a cost. "What happens if…?" finds more than "looks fine".

@sort Does the comment help the plan?
== buckets
Helps
Doesn't help yet
== items
1 "What happens to a class they've booked inside the paused month?" | A case the plan missed.
2 "LGTM" (short for "looks good to me") | You can't tell whether it was read.
1 "Who answers when a member says they paused and were still charged?" | About a person and a cost.
2 "I'd have built this completely differently." | Which part fails, and how? Ask them.
1 "Non-goal says no families. Family plans are a third of the desk's calls, is that all right?" | Challenges a choice with a fact from the desk.
2 "Typo on page 2." | Worth fixing, and it changes nothing about the plan.
== why
If you get only short approvals, ask a pointed question of your own: "Which part worries you most?"
@end

## Fix a weak one, then write

This is the plan you nearly didn't write, in its first draft.

@inspect What's wrong with this plan?
Click each part that would stop a reviewer from helping.
== html
<main>
  <h3>Membership pause</h3>
  <p class="prob"><b>Problem:</b> We need a pause button.</p>
  <p class="goal"><b>Goals:</b> Make pausing great.</p>
  <p class="opt"><b>Design:</b> Add paused_until to members.</p>
  <p class="risk"><b>Risks:</b> None.</p>
  <p class="live"><b>Release:</b> Ship it on Friday.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 16px; max-width: 22rem; display: grid; gap: 8px; }
h3 { margin: 0; font-size: 18px; }
p { margin: 0; padding: 8px 12px; border: 1px solid #ccd4dd; border-radius: 8px; }
== issues
.prob :: The problem is a solution | "We need a button" can't be questioned. Say who is hurt and how.
.goal :: A goal nobody can check | What would you test? Give the length of a pause and what isn't charged. Add non-goals.
.opt :: One option, so nothing to weigh | Show what else you considered and why not.
.risk :: "None" for a change to money | Name the cases: charge day, failed payment, booked classes.
.live :: No first group and no way back | Say who gets it first, what you watch and how you undo it.
== why
Each weak line closes a conversation. A better one gives the reader something to answer.
@end

@open Write a half-page plan for this: the library of a school wants an email two days before a book is due. About 600 pupils. Cover problem, goal, one non-goal, choice, one risk, rollout and rollback.
== model
**Problem:** pupils forget due dates, books come back late, and the librarian chases about 30 a week by walking to classrooms.

**Goal:** a pupil with a book due in two days gets one email. **Non-goal:** fines or text messages.

**Choice:** a job runs each morning, finds those loans and sends the emails, and notes which were sent. Considered: a printed weekly list, cheaper but still by hand.

**Risk:** a job that runs twice sends two emails. We'll check the note before sending.

**Rollout:** one class for two weeks, then all. **Rollback:** switch the job off.
== rubric
- The problem says who is hurt, without naming the solution
- The goal could be tested
- At least one non-goal a reader might have expected
- The risk names a case and what you'd do
- There's a way to stop or undo it
@end

@ask
? Do I update the plan after I start?
Yes, when you learn something that changes the choice. Add a short note of what and why, so readers aren't misled. Once it's built, the code is the truth.
? Nobody comments. Is it approved?
Don't assume so. Ask one person one question, or take 20 minutes and walk through it together.
? How is this different from a decision record?
A decision record is short and keeps one choice for later. A design document is for getting comments before the work, and may lead to several records.
@end

@card What does a non-goal do? :: It names something a reader might expect that you're leaving out, so you can disagree about it early.
@card What goes in a useful risk line? :: What could happen, how you'd notice and what you'll do.
@card What must a plan say besides how to go live? :: How to come back.
