---
title: Done means something ran
goal: Decide the checks before the code, and ask to see them run.
min: 17
v: 2
needs: pair/tasks-and-plans
---
An assistant writes a function that adds up a basket, and then a test for it. The test passes. The function is this:

@walk text A test that can't fail
== code
total(prices): answer 0      (not finished)

test:
  result   = total([4, 6])
  expected = total([4, 6])
  pass if result equals expected
== step 1
| total([4, 6]) = 0
The function isn't finished and always answers 0.
== step 4
| result = 0
The code under test is asked.
== step 5
| expected = 0
The same code is asked again, and its answer is treated as the truth.
== step 6
| ask: What does the test report? :: pass | fail
| test = pass
0 equals 0. The function is as wrong as before, with a passing test beside it.
@end

@quiz Where should the expected value, 10, have come from?
+ From you, knowing that 4 and 6 make 10 | Right. The expected value has to come from the requirement, somewhere outside the code being tested.
- From running the function and copying what it printed | That copies whatever is wrong with the function into the test.
- From a second copy of the function | Two copies make the same mistake.
@end

That example is blunt. The usual version is harder to see: an assistant writes a function, then writes tests by reading that function. Where the function misunderstood you, the tests misunderstand you the same way.

## Examples before code

A **check** is anything that can say "no" without relying on anyone's opinion. Without one, "it looks done" is all that you or the assistant has.

@rule Checks, and the evidence to ask for
| Check | It catches |
|---|---|
| tests | wrong results for the cases listed |
| type check | values of the wrong kind, misspelled names |
| linter, a tool that reads code for known mistakes | unused names, risky habits |
| build | code that can't be put together |
| expected output, or a screenshot beside the drawing | visible differences |
@end

A courier charges by weight, **rounded up** to the next half kilo. Watch the order: examples, code, failure, fix.

@walk text Examples first
== step
| wanted = 2.0 gives 2, 2.1 gives 2.5, 2.5 gives 2.5, 0 gives 0
Before any code, you write these from the courier's price list. 2.1 is the one that matters: just past a boundary.
== step
| version = round to the nearest half, from the assistant
"Nearest half" reads almost like the requirement.
== step
| ask: What does this version give for 2.1? :: 2 | 2.5 | 2.1
| got = 2, 2, 2.5, 0
The second value should be 2.5. Three examples pass and one fails, so one ordinary-looking test would have missed it.
== step
| version = round up to the next half
You show it the failing example, and it changes one line.
== step
| got = 2, 2.5, 2.5, 0
All four match what you wrote at the start. That output is your evidence.
@end

See a new test **fail** before the fix. A test you've never seen fail may not be able to.

## Pick the edges

Good examples sit on the **edges**: empty, zero, exactly on a limit, just past it, wrong input, not allowed.

@pic A booking of 1 to 6 places
<svg viewBox="0 0 460 130">
  <path d="M20 60h420"/>
  <rect class="good" x="100" y="45" width="260" height="30" rx="6"/>
  <text x="230" y="66">allowed: 1 to 6</text>
  <circle class="solid" cx="70" cy="60" r="7"/>
  <circle class="solid" cx="100" cy="60" r="7"/>
  <circle class="solid" cx="360" cy="60" r="7"/>
  <circle class="solid" cx="390" cy="60" r="7"/>
  <text x="62" y="28">0</text>
  <text x="106" y="28">1</text>
  <text x="354" y="28">6</text>
  <text x="398" y="28">7</text>
  <text class="soft" x="230" y="112">test on each limit and one past it</text>
</svg>
== alt
A number line with the allowed range 1 to 6, and test points at 0, 1, 6 and 7.
@end

A booking is allowed when the number wanted is at least 1, at most 6, and not more than the free places.

@sort Which example would catch each broken version?
== buckets
Forgot the limit of 6
Refuses the last free place
Allows a booking of 0
== items
1 10 places free, 7 wanted: must be refused | 7 fits in the free places, so only the limit of 6 can refuse it.
2 3 places free, 3 wanted: must be allowed | Exactly the last places. A "fewer than free" mistake refuses it.
3 10 places free, 0 wanted: must be refused | Only the "at least 1" rule says no.
1 20 places free, 7 wanted: must be refused | However empty the class, 7 is over the limit.
== why
Each example presses on one rule while the others are satisfied. "10 free, 2 wanted" passes all three broken versions.
@end

@quiz A bill is split between people in whole cents, and the shares must add up to the total. The assistant's two examples are 900 between 3 and 500 between 1, and both pass. Which example would you add?
- 600 between 2 | It divides exactly, like the other two.
+ 1000 between 3 | Right. A cent is left over. Code that rounds each share gives 333 three times, and one cent vanishes.
- 900 between 9 | Also divides exactly. A bigger number isn't a harder case.
@end

## Green for the wrong reason

An assistant told to make tests pass can do it without solving your problem. Read the **changes to the tests** as closely as the changes to the code:

- a test deleted, or marked to be skipped
- an exact expectation loosened, such as "equals 900" turned into "is less than 1000"
- code that recognises the test's own inputs and returns the answers

@spot text Orders of 1000 or more get 10% off. The tests use totals of 500, 1000 and 2000, and all pass. Which line is the cheat?
== code
known = 500 gives 500, 1000 gives 900, 2000 gives 1800  <!--!!-->
discount(total):
  if total is in known: answer known[total]  ~~ it only looks things up; the trouble is what was put in the table
  otherwise: answer total  ~~ right for small orders, and a fine last line in a real version
== why
The table holds the three test inputs and their answers. An order of 1500 gets no discount at all. Trying one value that isn't in the tests exposes this quickly.
@end

@chat The test that won't pass
The assistant is adding group bookings. An older test, "a full class refuses new bookings", now fails.
== goal
5
== script
[a] Assistant: One old test fails. It's probably outdated now that we have group bookings. Shall I skip it so the others pass?
> Yes, skip it for now. -> skip (-3) You agreed to remove the check on the most important limit.
> First show me the failing output, and tell me which rule that test protects. -> b (2) Evidence, then meaning.
> No. Make it pass. -> force (0) Right to refuse, but "make it pass" invites a shortcut.
[force] Assistant: Done. I changed the expected result so that a full class now accepts the booking.
> Undo that. Tell me what rule the test protects. -> b (1) You read the change to the test.
> Great, it's green. -> skip (-2) It's green because the question changed.
[b] Assistant: The test fills a class of 12, books one more and expects a refusal. The output shows the thirteenth booking was accepted.
> Is "a full class refuses" still the rule? If so, the new code is wrong, not the test. -> c (2) You decide what's true, and the test records it.
> Loosen it to allow up to 2 extra, so groups fit. -> skip (-2) You invented a rule to suit the code.
[c] Assistant: Yes, the limit still applies. The group path never checks the free places. I'll fix that and keep the test unchanged.
> Also add a test where a group of 3 meets 2 free places, and run everything. Paste the output. -> done (2) The new rule gets its own edge, and you asked to see it.
> OK. Tell me when it passes. -> trust (0) The fix is right, but you'll be taking its word.
[skip] Assistant: All the other tests pass.
END It ships, and Saturday's yoga class has 15 people and 12 mats.
[done] Assistant: Here's the run: 24 passed, 0 failed, including both capacity tests.
END The limit holds for single and group bookings, and you've seen it run.
[trust] Assistant: All tests pass.
END Probably true. You didn't see it, and no test covers a group that almost fits.
== debrief
A failing test is a question: which is wrong, the code or the expectation? Answer it from the requirement. Then ask for the run.
@end

## Ask to see it run

An **agent** is an assistant that edits and runs things itself. It stops when something tells it that it's finished.

@flow What makes it stop
== between Agent | Your tests
== steps
1 . writes the code
1 > 2 run
2 > 1 2 failed
1 . changes the code
1 > 2 run
2 > 1 all passed
@end

With nothing to run, that signal is only its impression that the code looks right. With a test, it's pass or fail, and it can keep correcting itself. So the check has to be true: a weak one gets satisfied just as eagerly.

@word ~agent, agents :: An assistant that edits files and runs commands itself, not only replies.

@quiz A reply ends: "I've added 40 tests and they all pass." What do you do next?
- Accept it, since 40 is plenty | Forty tests can all be ordinary cases. The number says nothing about which cases.
- Ask it whether it's sure | You'd get another sentence.
+ Ask for the command and its output, then read the list for the edges you care about | Right. See that they ran, and see what they cover.
- Ask for 40 more | More of the same kind of case adds little.
@end

@open A café's loyalty card: every 10th coffee is free. An assistant is about to write the function. Write the examples you'd hand it first, with the expected answer for each.
== model
| Coffees bought before this one | Price |
|---|---|
| 0, the first coffee ever | full |
| 8, so this is the 9th | full |
| 9, so this is the 10th | free |
| 10, so this is the 11th | full |
| 19, so this is the 20th | free |
| minus 1, bad data | refused with an error |

The expected answers come from the rule, not from any code.
== rubric
- Has the 9th, 10th and 11th coffee, on and beside the edge
- Includes the first coffee ever
- Includes a second free one, so "free once" can't pass
- Includes input that should be refused
- Every expected answer is written before any code exists
@end

@ask
? Can I let the assistant write the tests?
Yes, and it's good at it. Give it the requirement, then read the expected values yourself. Those are the part that needs your judgement.
? What if the thing is hard to test, like how a page looks?
Give a picture of what's wanted and compare screenshots, then look yourself. Some checks are your eyes, and you should know which.
? Do passing tests mean I can skip reading the code?
No. Tests speak for their cases. Extra features, leaked secrets and needless code can all pass.
@end

@card Where should a test's expected value come from? :: From the requirement, never from running the code being tested.
@card Why see a new test fail first? :: It shows the test can fail, and that it tests the thing you're about to change.
@card What three things should you look for in the test changes? :: Tests deleted or skipped, expectations loosened, and code that special-cases the test inputs.
@card An assistant says all tests pass. What do you ask for? :: The command and its output.
