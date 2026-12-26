---
title: The task at home
goal: Agree the time, ship a small finished thing and explain the choices in it.
min: 20
v: 2
---
Ifeoma passed her first call. The company makes software for tool libraries, places that lend drills and ladders. Then this arrives on a Thursday.

@pic The task, as sent
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="10" width="440" height="230" rx="14"/>
  <text class="big start" x="30" y="44">Take-home: tool loans</text>
  <text class="start" x="30" y="78">Build a page where staff lend a tool,</text>
  <text class="start" x="30" y="102">take it back and see late fees.</text>
  <text class="start" x="30" y="134">Use React or plain JavaScript.</text>
  <text class="start" x="30" y="166">It shouldn't take more than 3 hours.</text>
  <text class="start" x="30" y="198">Please send it within a week.</text>
  <text class="soft start" x="30" y="224">We'll talk it through together.</text>
</svg>
== alt
A task: build a page where staff lend a tool, take it back and see late fees. React or plain JavaScript, about 3 hours, due within a week, to be discussed afterwards.
@end

@quiz She has a free weekend. What should she do first?
- Start building, so she has time to add extras | The brief doesn't say how fees work. She'd guess, then maybe redo it.
+ Read it twice, list what's unclear and write to them | Right. Ten minutes of reading decides what the other hours are spent on.
- Set up the best tools and folder layout she knows | That's where three hours quietly go, and nobody asked for it.

@end

A task like this is a **take-home**. You get time and your own machine. In return the reader expects something that runs, and reasons for how you built it.

@word take-home, take-homes :: A task in a hiring process that you do on your own machine, in your own time.

## Find out what they'll judge

The brief tells you a lot if you read it as a list. Some things are asked for, some are yours to choose, and some are missing.

@sort What do you do with each point?
== buckets
Must do
Your choice
Ask them
== items
1 Lend a tool and take it back | It's the job the page is for.
2 React or plain JavaScript | Both are allowed. Take the one you're quicker in.
3 How is a late fee worked out? | The brief needs it and doesn't say.
1 Show late fees | It's asked for by name.
2 What the page looks like | Keep it clear and plain. Nobody asked for more.
3 Must loans survive a reload? | The answer changes how much you build.
== why
Do the musts, choose quickly, and ask about what would change the work. If they don't answer, write your guess in your notes and carry on.
@end

### Agree the time

Companies that set a time limit may do it so that people with more free evenings don't win by spending them. If they say 3 hours, plan for 3. Some people quietly spend 20, and you can't tell from outside whether that's rewarded.

@chat Writing back
Ifeoma writes to Daniel, the developer who set the task.
== goal
5
== script
[a] Daniel: Hi Ifeoma, the task is attached to my last message. Any questions?
> No, all good! You'll have it soon. -> guess (-2) Now every gap in the brief is a guess.
> Two quick ones: how is a late fee worked out, and should loans survive a reload? -> rules (3) Specific, short, and each changes the work.
> Can you tell me exactly what you want to see? -> vague (0) Too wide to answer well.
[vague] Daniel: Working software we can talk about.
> Fair. How is a late fee worked out, and should loans survive a reload? -> rules (2) Now he can answer.
> Great, thanks. -> guess (-1) You're where you started.
[rules] Daniel: 50 cents a day, closed days free, never more than 5 euros. Reload doesn't matter.
> Thanks. I'll keep to about 3 hours, list what I left out, and send it by Tuesday. -> end1 (2) He knows what to expect and when.
> I'll add accounts and a database too, to show what I can do. -> end2 (-2) More to break, and he said it doesn't matter.
[guess] Daniel: Great.
END She builds with invented rules. The review opens with "that isn't how fees work".
[end1] Daniel: Perfect. Listing what you left out is very welcome.
END She has the rules, a limit and a date.
[end2] Daniel: If you like. We only asked for the loans.
END The extras eat the time that the core needed.
@end

## Small and finished

At the end of the time, one of these two is in the reader's hands.

@pic The same three hours
<svg viewBox="0 0 460 230">
  <text class="soft" x="115" y="22">Big and half done</text>
  <text class="soft" x="345" y="22">Small and finished</text>
  <rect class="dash" x="10" y="34" width="210" height="40" rx="6"/>
  <text x="115" y="60">accounts</text>
  <rect class="dash" x="10" y="82" width="210" height="40" rx="6"/>
  <text x="115" y="108">charts</text>
  <rect class="bad" x="10" y="130" width="210" height="40" rx="6"/>
  <text x="115" y="156">returns: broken</text>
  <rect class="box" x="10" y="178" width="210" height="40" rx="6"/>
  <text x="115" y="204">lending</text>
  <rect class="good" x="240" y="82" width="210" height="40" rx="6"/>
  <text x="345" y="108">fees, tested</text>
  <rect class="good" x="240" y="130" width="210" height="40" rx="6"/>
  <text x="345" y="156">returns work</text>
  <rect class="good" x="240" y="178" width="210" height="40" rx="6"/>
  <text x="345" y="204">lending works</text>
</svg>
== alt
On the left four features, some unfinished and one broken. On the right three features that all work.
@end

A thin version that works from end to end comes first. Everything after that makes it better, and you can stop at any point.

@order text Put her three hours in order.
== lines
Lend one tool and see it listed as out, with the plainest page possible.
Take it back, so one loan goes all the way round.
Write the fee rule as its own function, with tests.
Handle the mistakes: no name, a tool already out, an empty list.
Write the README and run the whole thing from a fresh copy.
== why
After the second step there's always something to send. Running it from a fresh copy finds the file you forgot and the step you never wrote down.
@end

## Test the core

You won't test everything in three hours. Test the part with rules, where a mistake costs money. Keep it in a function of its own, so a test can call it without a page.

The fee rule, in full: days are numbers, such as day 12. A fee of 50 cents is charged for each day after `due` up to and including `returned`. Days listed in `closed` are free. The fee is never more than 500.

@code js Write the rule, then check the edges
Write `lateFee(due, returned, closed)`. It gives the fee in cents.
== starter
function lateFee(due, returned, closed) {
  return (returned - due) * 50;
}
== solution
function lateFee(due, returned, closed) {
  let fee = 0;
  for (let day = due + 1; day <= returned; day++) {
    if (!closed.includes(day)) fee += 50;
  }
  return Math.min(fee, 500);
}
== tests
check("on time costs nothing", lateFee(10, 10, []), 0);
check("early costs nothing", lateFee(10, 7, []), 0);
check("three days late", lateFee(10, 13, []), 150);
check("closed days are free", lateFee(10, 13, [11, 12]), 50);
check("closed days outside the loan don't count", lateFee(10, 13, [3, 20]), 150);
check("never more than 500", lateFee(10, 60, []), 500);
check("the cap comes after the free days", lateFee(10, 22, [11]), 500);
== wrong
function lateFee(due, returned, closed) {
  return Math.min(Math.max(0, returned - due - closed.length) * 50, 500);
}
== wrong
function lateFee(due, returned, closed) {
  let fee = 0;
  for (let day = due + 1; day <= returned; day++) {
    if (!closed.includes(day)) fee += 50;
  }
  return fee;
}
== hint
Walk through the days one by one, from the day after `due` to `returned`. Which of them do you charge?
== hint
Add 50 for each day that `closed` doesn't include, then take the smaller of the total and 500 with `Math.min`.
== why
"Early", "closed" and "the cap" are where a first version breaks. Tests for those show a reader that you thought about the rule, not only the normal day.
@end

## Hand it in

Your README speaks for you while you're not there. Say how to run it, what you decided and why, and what you left out.

@pic What the reader opens first
<svg viewBox="0 0 460 210">
  <rect class="box" x="60" y="8" width="340" height="194" rx="14"/>
  <rect class="box" x="80" y="24" width="300" height="36" rx="6"/>
  <text x="230" y="47">How to run it and its tests</text>
  <rect class="main" x="80" y="70" width="300" height="36" rx="6"/>
  <text x="230" y="93">Decisions, each with a reason</text>
  <rect class="mark" x="80" y="116" width="300" height="36" rx="6"/>
  <text x="230" y="139">Left out, and what's next</text>
  <rect class="box" x="80" y="162" width="300" height="28" rx="6"/>
  <text class="soft" x="230" y="181">time spent, tools used</text>
</svg>
== alt
A README with four blocks: how to run it and its tests, decisions with reasons, what was left out and what comes next, and the time spent and tools used.
@end

@open Ifeoma kept loans in memory, so a reload clears them. She didn't build editing a tool's name. Write her "Decisions" and "Left out" notes, a few lines each.
== model
Decisions: loans are kept in memory, because you told me reloads don't matter for this. The fee rule is its own function so it can be tested without the page.
Left out: editing a tool's name, and saving loans. With another hour I'd save them, since staff would lose the day's loans by closing the tab.
== rubric
- Gives a reason for each decision
- Names what's missing without apologising for it
- Says what she'd do next, and why that first
- Claims nothing the code doesn't do
@end

## The talk afterwards, AI and saying no

Expect to open the code together. They may ask why, what you'd change, or for a small change on the spot. Read your own code again the day before.

### If you used an assistant

Check the brief for rules on AI tools. If it forbids them, don't use them. If it says nothing, ask, or say in the README what you used it for. Either way every line is yours to explain.

@pic One test for any line in your code
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="38" width="200" height="54" rx="10"/>
  <text x="110" y="70">Can I explain it?</text>
  <path d="M210 52l64-24M210 78l64 24"/>
  <rect class="good" x="274" y="8" width="176" height="42" rx="8"/>
  <text x="362" y="35">yes: keep it</text>
  <rect class="bad" x="274" y="80" width="176" height="42" rx="8"/>
  <text x="362" y="107">no: learn or cut</text>
</svg>
== alt
For any line, ask whether you can explain it. If yes, keep it. If not, learn what it does or remove it.
@end

@quiz Which of these is a fair reason to say no to a take-home? Choose all that are.
+ It's about two days of work and unpaid, and you have a job | Yes. Say so politely and offer something smaller, such as walking through a project of yours.
+ It asks you to build a feature of their real product | Yes. It's fair to ask how the code will be used, and to stop if the answer is "we'll ship it".
- It's the first one you've had and you feel unsure | That's a reason to practise, and this is practice.
+ You already know you wouldn't take the job | Yes. Decline early and save both sides the time.

@end

@ask
? What if I can't finish in the agreed time?
Stop near it, send what works and write what's missing. If something kept you from starting, say so before the date and propose a new one.
? Should I add a visual flourish to stand out?
Only when everything asked for works. A clear page with good labels already stands out.
? They never replied. Did it fail?
You can't tell. Write once after the date they gave, or after a week, and ask. Keep the code, and ask before making a company's task public.
@end

@card What do you do first with a take-home? :: Read it as a list: what's asked, what's your choice and what's missing. Then ask about the missing parts that change the work.
@card What should you build first? :: The thinnest version that works from end to end.
@card What goes in a take-home README? :: How to run it, decisions with reasons, what you left out, and tools used.
