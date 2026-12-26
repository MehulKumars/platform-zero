---
title: Ask for something you can check
goal: Turn a wish into small tasks, with a plan you've read.
min: 18
v: 2
needs: pair/context
---
A library that lends tools gets a ticket, a written note asking for a change: "Add late fees."

@flow What happens to a vague ticket
== between You | Assistant
== steps
1 > 2 add late fees
2 . picks a price, a maximum and where to show it
2 > 1 done, with all of that built in
1 . finds out which parts were made up
@end

@quiz Which message would you send?
- "Add late fees to the app." | It has to invent the price, the rules and where fees appear. It will, without telling you which parts it made up.
- "Add late fees. Make a FeeService with a calculate method that steps through the days." | This fixes how the code is typed and still says nothing about what a borrower must pay.
+ "Add late fees: 50p a day, shown on the return screen, never more than £5 per loan. No database changes. Done when tests cover on time, 1 day late and 30 days late." | Right. It says what must be true, what to leave alone, and how to tell it's finished.
- "Add late fees the way professional libraries do it. Make it production quality." | There's no one way libraries do it, and "quality" can't be checked.
@end

### A task has four parts

A wish describes something you'd like. A **task** is a wish that someone else could finish and you could check.

@anatomy text A task, taken apart
Show late fees on returns. Returns are handled in the returns page. No database changes. Done when tests for on time and late pass.
== part Show late fees on returns :: Goal | What should change for the person using it.
== part Returns are handled in the returns page :: Context | What the assistant must know.
== part No database changes :: Constraint | What must stay as it is.
== part tests for on time and late pass :: Done when | How you'll know it's finished.
@end

Among the constraints, say what's **out of scope**: things you're choosing not to do now. Say them, or a helpful assistant may build them: emails about late fees, a settings page, online payment.

Leave out how to type it and what to name things. Say **what must be true** and leave the typing to the assistant, unless a choice matters to you, such as "use the date helper we already have".

## Have it ask you

Often you can't fill in the four parts, because nobody has decided yet. An assistant tends to fill gaps without saying so. So ask it to interview you: "Before writing anything, ask me what you need to know, one question at a time."

@chat The assistant has questions
You're adding late fees. Rosa runs the tool library and decides the rules. She's online today.
== goal
6
== script
[a] Assistant: Before I start: how much is the fee, and is it per day?
> 50p a day. It's in Rosa's ticket notes. -> b (2) You answered from a real source.
> Whatever is normal. -> guess (-2) There is no normal. You've asked it to invent a price.
[b] Assistant: Should a tool returned one day late be charged? Many places allow a short delay that costs nothing.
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

@sort Rosa's rules are settled. What does each return pay?
50p a day late, one day late is free, from two days every late day counts, at most £5.
== buckets
Nothing
50p a day, in full
The £5 maximum
== items
1 Returned on the due day | Not late.
1 Returned one day late | The free day.
2 Returned two days late | Both days count: £1. This is the case a guess gets wrong.
2 Returned five days late | £2.50.
3 Returned thirty days late | £15 by the day, held down to £5.
== why
These five make the "done when" list. Each rule has a case, and the boundary at one and two days has both sides.
@end

## Read a plan before code

For anything that touches several files, or where you're unsure of the approach, ask first for a plan: "Read the code for returns, then propose a plan. Don't edit anything yet." Many tools have a **plan mode** that enforces the "don't edit" part.

@walk text From ticket to agreed plan
== step
| ticket = Add late fees
| files changed = 0
You ask it to look around and propose, without editing.
== step
| plan = 1. fee column in the loans table, 2. a function for the fee, 3. email reminders
| files changed = 0
The first draft. Read it as a list of decisions, because that's what it is.
== step
| ask: Which two parts of this plan would you strike out? :: the new column and the emails | the function and the emails | the column and the function
| plan = 1. a function for the fee
Rosa asked for no database change and no emails. The fee can be worked out from dates the app already stores. Striking two lines took seconds.
== step
| plan = 1. the fee function with tests, 2. show it on the return screen, 3. show it on the receipt
| files changed = 0
The corrected plan has three steps. After each one the app still runs, and there's something to check.
== step
| files changed = fees, fee tests
| done = step 1
Now it builds step 1 only. You run the tests, read the change, save it, and go on.
@end

@spot text Rosa's limits: no database changes, no new packages, receipts already printed stay as they are. Which line of the plan breaks one?
== code
1. Write a function for the late fee, with tests  ~~ a small first step that can be checked on its own
2. Show the fee on the return screen  ~~ this is what the ticket asks for
3. Add a late_fee column to the loans table to store it  <!--!!-->
4. Show the fee on new receipts  ~~ new receipts only, so printed ones don't change
5. Run the existing tests after each step  ~~ keeps the app working as it grows
== why
A new column is a database change, however small it looks. It sits in the middle of an otherwise sensible plan, which is how such lines get approved.
@end

@why Why a plan is worth the extra minutes
A wrong assumption in a plan is one line, and you delete it. The same assumption built into the code is spread across every file that relied on it, along with tests that agree with it.

The price is time spent reading, so skip the plan when you could describe the whole change in one sentence, such as "rename this button to Return". A plan you approve without reading costs the time and buys nothing.
@end

## Small steps that each work

Split the plan so that **each step leaves the code working and testable**.

@pic Two ways to cut the same job
<svg viewBox="0 0 460 210">
  <text class="start" x="10" y="22">one big step</text>
  <rect class="bad" x="10" y="34" width="440" height="40" rx="6"/>
  <text x="230" y="60">everything, then test</text>
  <text class="start" x="10" y="118">small steps</text>
  <rect class="good" x="10" y="130" width="136" height="40" rx="6"/>
  <text x="78" y="156">fee, tested</text>
  <rect class="good" x="162" y="130" width="136" height="40" rx="6"/>
  <text x="230" y="156">screen</text>
  <rect class="good" x="314" y="130" width="136" height="40" rx="6"/>
  <text x="382" y="156">receipt</text>
  <text class="soft" x="230" y="200">a failure points at one small box</text>
</svg>
== alt
One large block where everything is built before testing, compared with three small steps that are each tested.
@end

At a design choice, ask for two or three options and what each costs. "Should the fee be saved when the tool comes back, or worked out each time it's shown?" Saving it needs a database change. Working it out means a later price change also changes what old loans appear to have cost. That choice is yours and Rosa's.

@order text Put the steps of a job like this in order.
== lines
Ask the assistant to question you about anything undecided
Agree the rules with the person who decides them
Ask for a plan, with no edits yet
Correct the plan
Build step one, run its check, save
Build the next step
== why
Each step depends on the one before. Rules come before the plan, the plan before code, and every piece of code is checked before the next is built on it.
@end

## Write one yourself

A new ticket: "Members keep asking to renew loans online."

@pic When a renewal is refused
<svg viewBox="0 0 460 200">
  <rect class="main" x="10" y="75" width="130" height="50" rx="8"/>
  <text x="75" y="105">renew?</text>
  <path d="M140 100l90-70M140 100h90M140 100l90 70"/>
  <rect class="bad" x="230" y="10" width="220" height="42" rx="8"/>
  <text x="340" y="37">renewed once already</text>
  <rect class="bad" x="230" y="79" width="220" height="42" rx="8"/>
  <text x="340" y="106">somebody reserved it</text>
  <rect class="bad" x="230" y="148" width="220" height="42" rx="8"/>
  <text x="340" y="175">already overdue</text>
</svg>
== alt
A renewal request with three reasons to refuse it: renewed once already, reserved by somebody else, or already overdue.
@end

@open Write the task you'd give an assistant. Rosa has told you: one renewal per loan, one extra week, not if someone else has reserved the tool, and not if it's already overdue. The loan screen is in `loans/`.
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
