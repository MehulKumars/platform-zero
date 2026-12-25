---
title: Discovery
goal: Turn "we need an app" into a one-page brief about a real problem, with a way to measure success.
min: 25
needs: ship/life-of-software
---
Dr. Meera runs a vet clinic. Her message reads: *"We need an app. Can you build one by summer?"*

@quiz What's the most useful reply?
- "Sure. iPhone, Android or both?" | You've accepted the answer before hearing the question.
- "What features would you like in it?" | You'll get a wish list, and each wish is her guess at a fix.
+ "Happy to help. What's going wrong at the moment that made you think of an app?" | Right. It's friendly, and it asks for the event behind the request.
@end

An app is a **solution**. A **problem** is something that hurts somebody today, whether or not software exists. Keeping them apart matters because one problem has many solutions, and some cost nothing to build. **Discovery** is the work of finding the problem before choosing the fix.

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

## Get from the request to the problem

A request usually arrives as a solution. Ask what happens today, and keep asking until you hear something that goes wrong for a person.

@walk text Three times "what happens today?"
== step
| Request = "We need an app."
This names a thing to build. It doesn't say what's wrong, so you can't tell whether an app would help.
== step
| You ask = What happens today that an app would change?
| Meera = Owners forget appointments.
Now there's an event, but you don't know why they forget, or what already tries to stop it.
== step
| You ask = What happens today to remind them?
| Meera = The front desk phones them the day before.
There's already a reminder system. It's a person with a phone.
== step
| ask: Which question finds the cause? :: What happens today on the days they aren't phoned? | Would an app remind them better? | Which colour should the app be?
| You ask = What happens today when a call doesn't get made?
| Meera = On busy days nobody calls, and those owners miss.
The third answer points at the cause. Reminding works, and it stops when the desk is busy.
== step
| Problem = Reminders depend on a free moment at the desk, so about 6 appointments a week are missed.
The request has become a sentence about people, with a number in it. An app is now one option among several.
@end

## Ask about what happened

When you interview someone, ask about the past. "Tell me about the last time an owner didn't turn up" gets a day, a name and what was done. "Would you use an app for this?" gets a polite guess.

A **leading question** pushes the answer you're hoping for. "The phone calls take too long, don't they?" already says what you want to hear, and many people will agree to be agreeable.

@rule A question worth asking
1. It asks about something that **happened**: "the last time", "yesterday", "walk me through Tuesday".
2. It doesn't contain the answer. No "don't you", and no suggested reason such as "because it's slow?".
3. It can't be answered with a polite yes.
4. It's about their work, not about your idea.
@end

@why Why the past
People describe what they imagine they'd do far less reliably than what they did. Asked whether they'd use a reminder app, clients picture a tidy week in which they remember to install it. Asked about the last appointment they missed, they tell you the phone was in another room.

So questions about the past give you fewer compliments and more facts.
@end

@sort Would you ask it, or is something wrong with it?
== buckets
Good question
Leading
Asks them to predict
== items
1 "Tell me about the last time someone missed an appointment." | A real event, and no hint of the answer you want.
2 "Ringing everyone must be a nightmare, right?" | It hands them the answer, and agreeing is the polite thing to do.
3 "If we sent texts, would you turn up every time?" | Everyone is punctual in an imagined future.
1 "What did you do when you realised you'd missed it?" | It asks what they actually did, which shows what they already try.
2 "Did you miss it because the reminder came too late?" | It suggests a reason. Ask "What happened that day?" instead.
3 "How often would you open a clinic app?" | A guess about a habit they don't have.
== why
To repair a bad one, turn it towards a real day and take your own theory out of it.
@end

## Watch the work

People leave out what they do without thinking. Sit at the front desk for a morning and you may see a paper diary with ticks beside the names already phoned, which nobody mentioned because it's only the diary. That's **observation**: watching the work where it happens.

Ask users about their day and their trouble. Don't ask them to design the fix. Sunil knows when reminders fail. He isn't the right person to decide whether the answer is a text, an email or a screen.

## The person who pays and the person who uses it

They're often different people who want different things. The payer can tell you why the project exists and what it's worth. Only the user can tell you how the work really happens. If you skip the payer, you solve the wrong thing. If you skip the user, you build something nobody opens. [Finding the real problem](#/learn/fde/discovery) has more on leading these conversations.

@chat Two conversations at the clinic
First Dr. Meera, who pays. Then Sunil, who sits at the front desk. Find the problem, a number, and a way to tell if it's fixed.
== goal
6
== script
[a] Meera: An app would make us look modern. That's what I want.
> What would be different for the clinic if it worked? -> aim (2) You ask for the outcome, not the object.
> Great, I'll sketch some screens. -> sketch (-2) Screens of what, for whom?
[aim] Meera: Fewer missed appointments. They cost us a slot, and the animal goes without its jab.
> How many were missed last week? -> num (2) A starting number is what lets you show a change later.
> An app with reminders will sort that. -> sketch (-1) Maybe. You haven't asked why they're missed.
[num] Meera: Six. Ask Sunil, he has the book.
> Could I sit with Sunil for a morning? -> s1 (2) The user knows things the owner doesn't.
> Six is enough to go on. -> sketch (-1) Six of what, and why? You'd be guessing.
[sketch] Meera: These screens are pretty. Sunil says the clients will never install it.
> I should have asked him first. May I spend a morning at the desk? -> s1 (1) Late, but recovered.
> They'll learn. -> flop (-2) Many of them won't, and nothing makes them install it.
[s1] Sunil: We phone people the day before, when there's time. Yesterday there wasn't.
> Think of last week's six. Had they been phoned? -> root (2) You test whether reminding is the fix at all, using things that happened.
> So the app should remind them. -> flop (-1) Most of these clients read text messages and install nothing.
[root] Sunil: Let me look. No ticks beside any of the six. The ones I reach turn up, or they move the date.
> So the problem is that reminders depend on you having a free moment. -> done (2) Said in one sentence, and he can correct you.
> So the problem is that the clinic has no app. -> flop (-2) That's the solution again, dressed as a problem.
[flop] Sunil: If you say so.
END You leave with an app idea and no evidence that anyone will use it.
[done] Sunil: Yes. Exactly that. A text that goes out by itself would do it, if people can reply to move it.
END Problem, starting number and a likely fix: automatic text reminders that accept a reply. It may not need an app at all.
== debrief
The payer gave you the aim and the cost. The user gave you the cause. You needed both, and the answer turned out much smaller than "an app".
@end

## Test the riskiest guess first

Your likely fix rests on **assumptions**, things you're treating as true without having checked. Write them down. Then pick the one that would sink the project if wrong and that you know least about, and test it in the cheapest way you can.

Two cheap tests: a **mock screen**, a drawing or fake page people try to use, and a **manual version**, where a person does by hand what the software would do.

@quiz Your plan is automatic texts that owners can answer to move a date. Which assumption should you test first, and how?
- That a server can send texts. Build the sending code. | Sending texts is a well-known job with paid services for it. It's hardly likely to sink you.
+ That owners will reply to a text. Sunil sends tomorrow's reminders by hand from a phone for a week and counts the replies. | Right. The whole design depends on it, nobody knows yet, and a week of a phone costs almost nothing.
- That the screen looks good. Show Meera a polished design. | She isn't the one replying, and looks aren't the risk.
@end

Sometimes the test says don't build. The booking system the clinic already pays for may send reminders if someone switches them on. A changed routine may do it too. **Not building** is a real option, and saying so is part of the job.

## Say how you'll know

A **success measure** is a number you can read before and after, with a target and a date. The number you start from is the **baseline**. Get it before anything changes. Without it, "we cut missed appointments" can't be checked, because nobody knows what they were.

@quiz Which success measure would you write down?
- "Clients are happier with our communication" | Nobody can tell whether it's true.
- "The reminder system is live by June" | That measures whether you delivered, not whether it helped.
- "Missed appointments are 2 a week or fewer" | A target with no starting point and no date. Was it 2 already?
+ "Missed appointments fall from 6 a week, counted over March, to 2 or fewer within three months of launch" | Right. It has a baseline, a target and a date, and it could fail.
@end

## One page

A **brief** records what you learned, short enough that Meera will actually read it. Send it back and ask what's wrong with it. A correction now costs a sentence, and after the build it costs weeks. This draft was written in a hurry.

@inspect What's wrong with this brief?
Click each line that would send the team the wrong way.
== html
<article>
  <h3>Clinic project brief</h3>
  <p class="problem"><b>Problem</b> <span>We don't have an app.</span></p>
  <p class="users"><b>Users</b> <span>Everyone.</span></p>
  <p class="success"><b>Success</b> <span>People love it.</span></p>
  <p class="limits"><b>Constraints</b> <span>None known.</span></p>
  <p><b>Budget owner</b> <span class="owner">Dr. Meera.</span></p>
  <p class="out"><b>Not in this project</b> <span>(left empty)</span></p>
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
.success :: Nothing to measure | Give the baseline, the target and the date.
.limits :: There are always constraints | Budget, older clients, text messages rather than installs, rules about contacting people.
.out :: Nothing is ruled out | Listing what you won't do, such as online payment, stops the project growing without anyone noticing.
== why
A good brief can say "unknown, will find out by Friday". That beats a confident blank.
@end

@open Write the brief for the clinic, in under 150 words. Cover the problem, users, success, constraints, what's out, and what you still don't know.
== model
**Problem:** about 6 appointments a week are missed, mostly vaccines. Reminder calls stop on busy days.

**Users:** pet owners (many over 60) and Sunil at the desk.

**Success:** from 6 missed a week to 2 or fewer, within three months of launch.

**Idea to test:** a text the day before, which the owner can answer to move the date. First by hand, for one week.

**Constraints:** 2,000 this year. Nothing to install. Live by summer.

**Not included:** payments, medical records, an app.

**Unknown:** can the booking system already send texts? Did clients agree to receive them? I'll check both by Friday.
== rubric
- The problem is something that happens to people, not a missing product
- Names who pays or who uses it, specifically
- The success measure has a baseline, a target and a date
- Says what's left out and what's still unknown
@end

@ask
? What if the client only wants to talk about features?
Take each feature and ask what it would change. "What happens today without it?" leads back to the problem without telling them they're wrong.
? How long should discovery take?
For a small project, a few conversations and a morning of watching. Stop when new conversations stop changing the brief.
? Do I ever ask what someone wants?
Yes, and it's useful to know. Treat it as a clue about what hurts, and ask what happened the last time they wished they had it.
@end

@card What three things does a success measure need? :: A baseline, a target and a date.
@card Who must you talk to in discovery, at least? :: The person who pays and the person who uses it.
@card What's the difference between a problem and a solution? :: A problem hurts someone today, with or without software. A solution is one way to stop it.
@card Why ask about the last time and not about the future? :: People report what they did more reliably than what they imagine they'd do.
