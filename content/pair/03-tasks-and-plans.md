---
title: Ask for something you can check
goal: Turn a wish into small tasks, with a plan you've read.
min: 25
needs: pair/context
---
@quiz A library that lends tools gets this ticket: "Add late fees." Which request to an assistant would you send?
- "Add late fees to the app." | It has to invent the price, the rules and where fees appear. It will, without telling you which parts it made up.
- "Add late fees. Use a `FeeService` class with a `calculate` method and a `for` loop over the days." | This fixes how the code is typed and still says nothing about what a borrower must pay.
+ "Add late fees: 50p a day, shown on the return screen, never more than £5 per loan. No database changes. Done when tests cover on time, 1 day late and 30 days late." | Right. It says what must be true, what to leave alone, and how to tell it's finished.
- "Add late fees the way professional libraries do it. Make it production quality." | There's no one way libraries do it, and "quality" can't be checked.

@end

A wish describes something you'd like. A **task** is a wish that someone else could finish and you could check. The difference is a handful of facts.

@rule The four parts of a task
| Part | Answers | Example |
|---|---|---|
| Goal | what should change for the person using it? | a late return shows a fee |
| Context | what must the assistant know? | returns are handled in `returns.js` |
| Constraints | what must stay as it is, and what's out of scope? | no database changes, no payments yet |
| Done when | how will we know? | tests for on time, late and very late pass |

**Out of scope** means things you're choosing not to do now. Say them, or a helpful assistant may build them: emails about late fees, a settings page, online payment.
@end

Notice what's missing from the rule: which loop to write, or what to call a variable. Say **what must be true** and leave the typing to the assistant, unless a choice matters to you, such as "use the date helper we already have".

## When you don't know yet

Often you can't fill in the four parts, because nobody has decided. An assistant tends to fill gaps without saying so. So ask it to interview you: "Before writing anything, ask me what you need to know, one question at a time."

@chat The assistant has questions
You're adding late fees. Rosa runs the tool library and decides the rules. She's online today.
== goal
6
== script
[a] Assistant: Before I start: how much is the fee, and is it per day?
> 50p a day. It's in Rosa's ticket notes. -> b (2) You answered from a real source.
> Whatever is normal. -> guess (-2) There is no normal. You've asked it to invent a price.
[b] Assistant: Should a tool returned one day late be charged? Many systems allow a grace period, a short delay that costs nothing.
> I don't know. I'll ask Rosa. ... She says one day late is free, but from two days, every late day counts. -> c (3) You didn't guess, and her answer had a detail nobody would have guessed.
> Sure, give one free day. -> half (0) It sounds kind, and you've now made Rosa's rule for her.
[c] Assistant: Is there a maximum? And should I also email borrowers a reminder while I'm at it?
> £5 per loan at most. No emails: that's out of scope. -> d (2) A limit, and a clear line around the job.
> No idea about a maximum. Yes to emails, why not. -> scope (-2) A missing rule and an extra feature in one reply.
[half] Assistant: Noted. Is one free day taken off the count for later returns too?
> I should check that with Rosa. ... She says from two days late, every late day counts. -> c (2) You caught your own guess before it turned into code.
> Yes, I suppose so. -> guess (-2) A second guess on top of the first.
[d] Assistant: Here's what I have. 50p for each day late. One day late is free; from two days, all days count. At most £500 per loan.
> Close, but the maximum is £5, which is 500 pence. -> done (2) You read the summary and caught the unit.
> Perfect, go ahead. -> units (-3) It said £500.
[done] Assistant: Corrected: at most 500 pence. No emails, no database changes.
END Every rule came from someone who could decide it, and you read it back before any code.
[guess] Assistant: Understood. I'll use sensible defaults.
END The code works. The defaults are yours now, and Rosa finds out when a borrower complains.
[scope] Assistant: Great, I'll design a reminder system too.
END Two days later there's a large change with an email library in it, and still no agreed maximum.
[units] Assistant: Starting now.
END A borrower could be charged up to £500 for a spade. The summary showed the mistake and nobody read it.
== debrief
Answer from facts, take open questions to the person who decides, and read the summary as if it's wrong somewhere.
@end

## Read a plan before there's code

For anything that touches several files, or where you're unsure of the approach, ask for a plan first: "Read the code that handles returns, then propose a plan. Don't edit anything yet." Many tools have a **plan mode** that enforces the "don't edit" part.

@walk text From ticket to agreed plan
== step
| ticket = Add late fees
| files changed = 0
You ask it to look around and propose, without editing.
== step
| plan = 1. fee column in the loans table, 2. lateFee() in fees.js, 3. email reminders
| files changed = 0
The first draft. Read it as a list of decisions, because that's what it is.
== step
| ask: Which two parts of this plan would you strike out? :: the new column and the emails | the function and the emails | the column and the function
| plan = 1. lateFee() in fees.js
Rosa asked for no database change and no emails. The fee can be worked out from dates the app already stores. Striking two lines took seconds.
== step
| plan = 1. lateFee() with tests, 2. show it on the return screen, 3. show it on the receipt
| files changed = 0
The corrected plan has three steps. After each one the app still runs, and there's something to check.
== step
| files changed = fees.js, fees.test.js
| done = step 1
Now it builds step 1 only. You run the tests, read the change, commit, and go on.
@end

@rule Plan or go?
1. If you could describe the change in one sentence, such as "rename this button to Return", skip the plan.
2. If it spans several files, or you don't know the code, or there's more than one sensible approach: explore, plan, correct the plan, then build.
3. Split the plan so that **each step leaves the code working and testable**.
4. At a design choice, ask for two or three options and what each costs. Then you choose.
@end

For point 4: "Should the fee be saved when the tool comes back, or worked out each time it's shown? Give the cost of each." Saving it needs a database change. Working it out means that changing the price later also changes what old loans appear to have cost. That's a real trade, and it's Rosa's and yours to make.

@why Why a plan is worth the extra minutes
A wrong assumption in a plan is one line, and you delete it. The same assumption built into the code is spread across every file that relied on it, along with tests that agree with it. You have to find all of it.

The price is time spent reading, which is why one-sentence changes skip it. A plan you approve without reading costs that time and buys nothing, and it feels like you checked.
@end

@spot text Rosa's limits: no database changes, no new packages, receipts already printed stay as they are. Which line of the plan breaks one?
== code
1. Add lateFee(daysLate) to fees.js, with tests  ~~ a small first step that can be checked on its own
2. Show the fee on the return screen  ~~ this is what the ticket asks for
3. Add a late_fee column to the loans table to store it  <!--!!-->
4. Show the fee on new receipts  ~~ new receipts only, so printed ones don't change
5. Run the existing tests after each step  ~~ keeps the app working as it grows
== why
A new column is a database change, however small it looks. It sits in the middle of an otherwise sensible plan, which is how such lines get approved.
@end

@order js Build a fee in steps, printing a check after each one. A book is due on day 3 and comes back on day 8, at 10p a day, capped at 30p.
== lines
const days = 8 - 3;
console.log("days late:", days);
const fee = days * 10;
console.log("fee:", fee);
const capped = Math.min(fee, 30);
console.log("to pay:", capped);
== extra
const limited = Math.min(days, 30) * 10;
console.log("to pay:", limited);
== output
days late: 5
fee: 50
to pay: 30
== why
Each pair is a step: add one thing, look at it, carry on. If `fee` had printed 80, you'd know the mistake was in that step. The extra lines cap the number of days at 30, when the rule caps the money at 30p.
@end

@code js Late fees, as agreed
Write `lateFee(daysLate)`. The answer is in **pence**. These are the rules from your conversation with Rosa:

- 50p for each day late.
- One day late is free. From two days, every late day counts, the first included.
- Never more than 500p per loan.
- A tool returned on time or early (0 or a negative number) costs nothing.
== starter
function lateFee(daysLate) {
  return daysLate * 50;
}
== solution
function lateFee(daysLate) {
  if (daysLate <= 1) return 0;
  return Math.min(daysLate * 50, 500);
}
== tests
check("on time", lateFee(0), 0);
check("early", lateFee(-3), 0);
check("one day late is free", lateFee(1), 0);
check("two days: both count", lateFee(2), 100);
check("ten days reaches the cap", lateFee(10), 500);
check("a year late", lateFee(365), 500);
check("five days", lateFee(5), 250);
== wrong
function lateFee(daysLate) {
  return Math.max(0, Math.min((daysLate - 1) * 50, 500));
}
== wrong
function lateFee(daysLate) {
  if (daysLate <= 1) return 0;
  return daysLate * 50;
}
== hint
Deal with everything that costs nothing first. Which values of `daysLate` are those?
== hint
`Math.min(a, b)` gives the smaller of two numbers, so it can hold a fee down to a maximum.
== why
The tempting version charges for `daysLate - 1`, which is the usual meaning of a grace period. Rosa's rule is different. It was only in the conversation, so an assistant working from the ticket would have had no way to get it right.
@end

@open Write the task you'd give an assistant for this ticket: "Members keep asking to renew loans online." Rosa has told you: one renewal per loan, one extra week, not if someone else has reserved the tool, and not if it's already overdue. The loan screen is in `loans/`.
== model
"Goal: a member can renew a loan from the loan screen, which moves the due date 7 days later.

Context: loan screens are in `loans/`. Look at how reserving works before planning.

Rules: one renewal per loan. Not allowed if another member has reserved the tool, or if the loan is overdue. Say why on screen when it's refused.

Out of scope: emails, fees, renewing from the admin side.

Done when: tests cover a normal renewal and each of the three refusals, and the existing tests pass.

Propose a plan first and don't edit yet. Tell me if anything here needs a database change."
== rubric
- States the goal as something a member can do
- Includes all of Rosa's rules, the refusals too
- Names what's out of scope
- "Done when" can be checked, with a case for each refusal
- Asks for a plan before any edits
@end

@ask
? Isn't writing all this slower than writing the code?
For a tiny change, often yes, so skip it or do the change yourself. For a feature, the four parts take a few minutes and settle questions you'd have had to answer anyway.
? The plan was good, but the code drifted from it. What now?
Point to the step and ask it to follow that. If drift keeps happening, make the steps smaller and check after each.
? Should the plan go in a file?
For work that takes more than one sitting, yes. A new conversation can read it, and a reviewer can compare the result with it.
@end

@card What are the four parts of a task? :: Goal, context, constraints (with what's out of scope), and "done when".
@card When can you skip the plan? :: When you could describe the whole change in one sentence.
@card What should each step of a plan leave behind? :: Code that works and can be tested.
