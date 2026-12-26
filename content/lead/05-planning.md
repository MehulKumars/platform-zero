---
title: Planning what you don't know
goal: Give a date you can stand behind, find the surprises early and say so when it slips.
min: 20
v: 2
needs: ship/scope
---
A night market has 60 stall holders who pay their fees in cash. The market is in seven weeks. Its organiser, Dana, writes: "I want them paying online before it opens. Can you give me a date today?"

You've never used a payment firm. Neither has anyone on your team of two.

@flow What the date depends on
== between Stall holder | Your site | Payment firm
== steps
3 . must approve the market's account first
1 > 2 pay my fee
2 > 3 please charge 45
3 > 2 paid, or not
== note
You know how to build the middle. The right side is new to you.
@end

@quiz What do you answer today?
- "Three weeks." | A number with nothing behind it. Dana will tell the stall holders, and it becomes a promise.
- "I can't say until I've built some of it." | True, and Dana still has to plan. You've left her with nothing to plan with.
+ "Not a date yet. By Friday I'll have tested the payment firm, and you'll get a range." | Right. She gets something dated today: when she'll know more, and why not now.

@end

## Cut it so each piece goes live

You know how to slice work so that each part is useful. When you don't know how it'll go, add a condition: each piece should reach real people, or at least the real system.

A **milestone** is a point where something can be seen working. "Database done" can't be seen by Dana. "One stall holder paid online" can.

@word ~milestone, milestones :: A point in a plan where something works and somebody can see it, such as "one real payment arrived".

@pic Four pieces, each one usable
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="10" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="41">1. A page shows each stall what it owes</text>
  <rect class="box" x="10" y="70" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="101">2. One friendly stall pays online</text>
  <rect class="box" x="10" y="130" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="161">3. Dana sees who has paid</text>
  <rect class="box" x="10" y="190" width="440" height="50" rx="8"/>
  <text class="start" x="26" y="221">4. All 60 get a payment link</text>
</svg>
== alt
Four steps in order: a page showing what each stall owes, one stall paying online, Dana seeing who paid, and all 60 getting a link.
@end

@sort Can Dana see it, or must she take your word?
== buckets
She can see it
She takes your word
== items
1 A stall holder's page shows "You owe 45" | She can open it on her phone.
2 The payment code is 80 percent written | A percentage of what, measured how? It can stay at 80 for weeks.
1 A test payment appears in her list | It went through every part.
2 The data model is designed | Needed, and invisible to her.
1 A receipt arrives in her own inbox | Proof from the outside.
== why
Plan in things she can see. Then "where are we?" has an answer that neither of you has to trust.
@end

## Riskiest first

It's tempting to start with what you know: the pages and the list. Then in week six you meet the payment firm. Start instead with the piece that could sink the plan.

@pic The same surprise, found at two times
<svg viewBox="0 0 460 190">
  <text class="start" x="10" y="24">easy work first</text>
  <rect class="box" x="10" y="36" width="260" height="40" rx="6"/>
  <text x="140" y="62">pages and lists</text>
  <rect class="bad" x="280" y="36" width="170" height="40" rx="6"/>
  <text x="365" y="62">surprise: week 6</text>
  <text class="start" x="10" y="120">risky work first</text>
  <rect class="bad" x="10" y="132" width="170" height="40" rx="6"/>
  <text x="95" y="158">surprise: week 1</text>
  <rect class="box" x="190" y="132" width="260" height="40" rx="6"/>
  <text x="320" y="158">pages and lists</text>
</svg>
== alt
Two plans. With the easy work first, the surprise arrives in week 6. With the risky work first, it arrives in week 1, with time left to react.
@end

To learn about a risk quickly, use a **spike**: a small throwaway experiment that answers one technical question, with a time limit. Here: can we take a test payment and hear back that it worked? Give it two days. Keep what you learned, not the code.

@word ~spike, spikes :: A short, throwaway experiment that answers one question before you plan around it.

@quiz Which of these should be done first?
- The colours of the payment page | Nothing about the plan changes, however this turns out.
+ Getting the market's account approved by the payment firm | Right. Somebody outside decides how long it takes, and nothing real can be paid without it.
- The list of who has paid | You know how to build a list. There's little to find out.
- The wording of the receipt | Small, and it can't stop the release.

@end

## A range, and what it depends on

After the spike you know more, but not everything. So give a low and a high, and name what would push it to the high end. A range without its reasons sounds like hedging. With them, Dana can help.

@pic A range, and what pushes it
<svg viewBox="0 0 460 140">
  <path d="M10 70h440"/>
  <rect class="main" x="190" y="48" width="140" height="44" rx="8"/>
  <text x="260" y="75">3 to 5 weeks</text>
  <circle class="solid" cx="425" cy="70" r="7"/>
  <text x="425" y="40">market</text>
  <text class="soft" x="425" y="112">week 7</text>
  <text class="soft" x="115" y="40">fast approval</text>
  <text class="soft" x="260" y="125">refunds go wrong: later end</text>
</svg>
== alt
A time line with a bar from week 3 to week 5, and the market marked at week 7. Fast approval pulls toward the early end, trouble with refunds toward the late end.
@end

@rule An estimate someone can use
1. **The range:** "3 to 5 weeks."
2. **What it assumes:** "The account is approved by the 12th."
3. **What could move it:** "Refunds. I haven't tried them."
4. **When it gets sharper:** "I'll update you every Friday."
@end

@open It's Friday. The test payment worked. Approval of the account takes "up to 10 working days" and you applied yesterday. Refunds are untested. Write Dana the estimate.
== model
Dana, the test payment worked, so it can be done. My range is 3 to 5 weeks, which is inside your 7.

It assumes the firm approves our account within 10 working days. If they're slower, nothing can be paid for real, so please tell me if you know anyone there. Refunds are untested: at worst you'd do them by hand in the first month.

Next update next Friday, with one stall holder's real payment if approval has come.
== rubric
- Gives a range, not one date
- Names what it depends on, in words Dana understands
- Says something she can do, or decide
- Says when she'll hear next
@end

## When it slips

Plans slip. You have three things to move: what's in it, the date, and how many hours you work. Extra nights are the one that looks free and isn't. Tired people make mistakes, and this code moves money.

@pic What to move, in order
<svg viewBox="0 0 460 170">
  <rect class="good" x="10" y="10" width="440" height="42" rx="8"/>
  <text x="230" y="37">first: scope (take a piece out)</text>
  <rect class="box" x="10" y="64" width="440" height="42" rx="8"/>
  <text x="230" y="91">then: the date</text>
  <rect class="bad" x="10" y="118" width="440" height="42" rx="8"/>
  <text x="230" y="145">last: longer hours, briefly if ever</text>
</svg>
== alt
Three steps: first take out scope, then move the date, and only last work longer hours.
@end

So decide early what can go. Dana's list of who paid could be a file you send her each morning.

### Tell them while it's still small

Bad news gets worse with keeping, because the choices run out. Three weeks before the market, Dana can print cash envelopes. The day before, she can't.

@quiz On Wednesday of week 3 you learn that approval will take 10 days longer. When do you tell Dana?
- On Friday, in the usual update | Two days is small, and still two days she could have used. This changes her plan.
+ Today, with what it changes and two options | Right. She has the most choices now, and you've done some of the thinking for her.
- When you're sure it'll affect the date | By then there may be nothing left to choose.

@end

## Dana wants a date

@chat Week one, on the phone
Dana has to print leaflets. Give her something true that she can print.
== goal
4
== script
[a] Dana: I need a date for the leaflet. Just pick one.
> The 3rd. -> pick (-3) She'll print it. You chose it in two seconds.
> What does the leaflet need to say, and when does it go to print? -> print (2) You find the real deadline behind the question.
> I really can't give dates. -> wall (-2) She'll make one up for you.
[print] Dana: It prints in two weeks. It tells stalls how to pay.
> By then I'll know if approval came. Print "pay online or in cash", and both stay true. -> safe (3) Her leaflet no longer depends on your estimate.
> Then say online only. I'll work weekends if I have to. -> pick (-2) Weekends don't speed up the firm's approval.
[safe] Dana: Fine. But is it going to happen or not?
> Likely. The one thing that could stop it is the approval, and I'll tell you the day I hear anything. -> done (2) Straight, with the single risk named.
> Definitely. -> pick (-2) You don't control the thing it depends on.
[pick] Dana: Great, printing it now.
END The approval is late. Sixty leaflets promise something that doesn't work yet.
[wall] Dana: Then I'll tell them the 1st.
END There's a date after all, and you had no say in it.
[done] Dana: That I can work with. Cash stays as the fallback.
END The leaflet is true whatever happens, and Dana knows what to watch.
== debrief
Ask what the date is for. Often the person needs a safe plan more than a number.
@end

@ask
? My manager turns every range into its lowest number.
Say what the low number means: "3 weeks if approval is fast, which I can't control." If only one number will travel, give the higher one and say why.
? How often should I re-estimate?
Whenever you learn something that moves it, and at least at the rhythm you promised. "Nothing changed" is a useful message too.
? An interviewer asks about a deadline you missed. What do I say?
What you saw, when you told people, what you cut and what you'd check sooner now. Being late is common. Staying quiet about it is what they're listening for.
@end

@card What do you do first in a plan full of unknowns? :: The piece that could sink it, often with a short throwaway experiment.
@card What goes with an estimate? :: A range, what it assumes, what could move it and when you'll update.
@card A plan is slipping. What do you move first? :: Scope. Then the date. Long hours last, if ever.
