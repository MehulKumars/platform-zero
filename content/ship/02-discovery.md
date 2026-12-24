---
title: Discovery
goal: Turn "we need an app" into a one-page brief about a real problem, with a way to measure success.
min: 15
needs: ship/life-of-software
---
Dr. Meera runs a vet clinic. Her message reads: *"We need an app. Can you build one by summer?"*

@quiz What's the most useful reply?
- "Sure. iPhone, Android or both?" | You've accepted the answer before hearing the question.
- "What features would you like in it?" | You'll get a wish list, and each wish is a guess at a fix.
+ "Happy to help. What's going wrong at the moment that made you think of an app?" | Right. It's friendly, and it asks for the event behind the request.
@end

An app is a **solution**. A **problem** is something that hurts somebody today, whether or not software exists. Keeping them apart matters because one problem has many solutions, and some cost nothing to build.

@sort Read each note from the first week. What kind of thing is it?
== buckets
Problem
Solution
Constraint
== items
1 About 6 owners a week miss a vaccine appointment | Something that happens, and can be counted.
2 Send push notifications | One way to remind people. There are others.
3 Two thirds of clients are over 60 | It limits which solutions can work, whatever you build.
1 The phone rings so much that animals wait at the desk | A cost that someone feels.
2 Add a chat window to the website | A fix looking for its problem.
3 The clinic can spend 2,000 this year | Money is a limit on every option.
== why
A **constraint** is a fact your solution has to live with: money, dates, laws, skills, the systems already there. Collect them early, because one can rule out your favourite idea.
@end

Collect constraints by asking. When must it work, and why that date? What can you spend, now and every month after? What must it connect to? Which rules apply to the data? Who'll look after it when you've gone?

## The person who pays and the person who uses it

They're often different people who want different things. The payer can tell you why the project exists and what it's worth. Only the user can tell you how the work really happens. If you skip the payer, you solve the wrong thing. If you skip the user, you build something nobody opens. For more on how to ask, see [Finding the real problem](#/learn/fde/discovery).

@chat Two conversations at the clinic
First Dr. Meera, who pays. Then Sunil, who sits at the front desk. Find the problem, a number, and a way to tell if it's fixed.
== goal
6
== script
[a] Meera: An app would make us look modern. That's what I want.
> What would be different for the clinic if it worked? -> aim (2) You ask for the outcome, not the object.
> Great, I'll sketch some screens. -> sketch (-2) Screens of what, for whom?
[aim] Meera: Fewer missed appointments. They cost us a slot, and the animal goes without its jab.
> How many are missed in a normal week? -> num (2) A starting number is what lets you show a change later.
> An app with reminders will sort that. -> sketch (-1) Maybe. You haven't asked why they're missed.
[num] Meera: Six, maybe more. Ask Sunil, he has the book.
> Could I sit with Sunil for a morning? -> s1 (2) The user knows things the owner doesn't.
> Six is enough to go on. -> sketch (-1) Six of what, and why? You'd be guessing.
[sketch] Meera: These screens are pretty. Sunil says the clients will never install it.
> I should have asked him first. May I spend a morning at the desk? -> s1 (1) Late, but recovered.
> They'll learn. -> flop (-2) Many of them won't, and they can simply not install it.
[s1] Sunil: We phone people the day before, when there's time. On busy days there isn't, and those are the days people forget.
> Do the reminded ones still miss appointments? -> root (2) You test whether reminding is the fix at all.
> So the app should remind them. -> flop (-1) Most of these clients read text messages and install nothing.
[root] Sunil: Hardly ever. When I manage to ring, they turn up, or they move the date.
> So the problem is that reminders depend on you having a free moment. -> done (2) Said in one sentence, and he can correct you.
> So the problem is that the clinic has no app. -> flop (-2) That's the solution again, dressed as a problem.
[flop] Sunil: If you say so.
END You leave with an app idea and no evidence that anyone will use it.
[done] Sunil: Yes. Exactly that. A text that goes out by itself would do it, if people can reply to move it.
END Problem, baseline and a likely fix: automatic text reminders that accept a reply. It may not need an app at all.
== debrief
The payer gave you the aim and the cost. The user gave you the cause. You needed both, and the answer turned out much smaller than "an app".
@end

## Say how you'll know

A **success measure** is a number you can read before and after, with a target and a date.

@quiz Which success measure would you write down?
- "Clients are happier with our communication" | Nobody can tell whether it's true.
- "The reminder system is live by June" | That measures whether you delivered, not whether it helped.
+ "Missed appointments fall from about 6 a week to 2 or fewer, within three months of launch" | Right. It has a starting point, a target and a date, and it could fail.
@end

## One page

A **brief** records what you learned, short enough that Meera will actually read it. Send it back and ask what's wrong with it. A correction now costs a sentence, and after the build it costs weeks. This draft was written in a hurry.

@inspect What's wrong with this brief?
Click each line that would send the team the wrong way.
== html
<article>
  <h3>Clinic project brief</h3>
  <p><b>Problem</b> <span class="problem">We don't have an app.</span></p>
  <p><b>Users</b> <span class="users">Everyone.</span></p>
  <p><b>Success</b> <span class="success">People love it.</span></p>
  <p><b>Constraints</b> <span class="limits">None known.</span></p>
  <p><b>Budget owner</b> <span class="owner">Dr. Meera.</span></p>
  <p><b>Not in this project</b> <span class="out">(left empty)</span></p>
</article>
== css
:host { font: 16px/1.5 system-ui; color: #1f2933; }
article { padding: 16px; display: grid; gap: 8px; }
h3, p { margin: 0; }
b { display: block; font-size: 13px; color: #52606d; }
span { display: inline-block; padding: 2px 0; }
== issues
.problem :: A missing solution isn't a problem | Say what hurts: owners miss vaccine appointments because reminder calls only happen on quiet days.
.users :: "Everyone" helps nobody design | Name them: pet owners, many over 60, and the receptionist who handles replies.
.success :: Nothing to measure | Give the number now, the target and the date.
.limits :: There are always constraints | Budget, older clients, text messages rather than installs, rules about contacting people.
.out :: Nothing is ruled out | Listing what you won't do, such as online payment, stops the project growing quietly.
== why
An honest brief can say "unknown, will find out by Friday". That beats a confident blank.
@end

@open Write the brief for the clinic, in under 150 words. Cover the problem, users, success, constraints, what's out, and what you still don't know.
== model
**Problem:** about 6 appointments a week are missed, mostly vaccines. Reminder calls stop on busy days.

**Users:** pet owners (many over 60) and Sunil at the desk.

**Success:** 2 or fewer missed a week, within three months of launch.

**Idea to test:** a text the day before, which the owner can answer to move the date.

**Constraints:** 2,000 this year. Nothing to install. Live by summer.

**Not included:** payments, medical records, an app.

**Unknown:** can the booking system export tomorrow's appointments? Did clients agree to receive texts? I'll check both by Friday.
== rubric
- The problem is something that happens to people, not a missing product
- Names who pays or who uses it, specifically
- The success measure has a current value, a target and a date
- Says what's left out and what's still unknown
@end

@ask
? What if the client only wants to talk about features?
Take each feature and ask what it would change. "What happens today without it?" leads back to the problem without telling them they're wrong.
? How long should discovery take?
For a small project, a few conversations and a morning of watching. Stop when new conversations stop changing the brief.
? What if I find that software isn't the answer?
Say so. A changed routine or an existing tool may fix it for a fraction of the cost, and the client will trust you with the next problem.
@end

@card What three things does a success measure need? :: Today's value, a target and a date.
@card Who must you talk to in discovery, at least? :: The person who pays and the person who uses it.
@card What's the difference between a problem and a solution? :: A problem hurts someone today, with or without software. A solution is one way to stop it.
