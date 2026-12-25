---
title: Done means something ran
goal: Decide the checks before the code, and ask to see them run.
min: 28
needs: pair/tasks-and-plans, work/testing
---
@predict js An assistant wrote a function and then a test for it. What prints?
function total(prices) {
  return 0; // not finished
}

function testTotal() {
  const result = total([4, 6]);
  const expected = total([4, 6]);
  return result === expected ? "PASS" : "FAIL";
}

console.log(testTotal());
console.log(total([4, 6]));
== options
PASS\n0
FAIL\n0
PASS\n10
== output
PASS
0
== why
The test asks the code what the answer should be, then checks that the code says the same. It can't fail. The expected value has to come from somewhere else, which here means from you knowing that 4 and 6 make 10.
== step 1 2
| total([4, 6]) = 0
The function isn't finished and always gives 0.
== step 6
| result = 0
The code under test is asked.
== step 7
| expected = 0
The same code is asked again, and its answer is treated as the truth.
== step 8 11
| out: PASS
0 equals 0.
== step 12
| out: 0
The function is as wrong as before, with a passing test beside it.
@end

That example is blunt, and the usual version is harder to see. An assistant writes a function, then writes tests by reading that function. Where the function misunderstood the requirement, the tests misunderstand it the same way.

A **check** is anything that can say "no" without relying on anyone's opinion. Without one, "it looks done" is all that you or the assistant has.

@rule Checks, and the evidence to ask for
| Check | It catches |
|---|---|
| tests | wrong results for the cases listed |
| type check | values of the wrong kind, misspelled names |
| linter, a tool that reads code for known mistakes | unused names, risky habits |
| build | code that can't be put together |
| expected output, or a screenshot beside the drawing | visible differences |

1. Decide the key examples **before** the code, or read and approve them. Take expected values from the requirement.
2. Include the edges: empty, zero, exactly on a boundary, wrong input, not allowed.
3. See the new test **fail** before the fix. A test you've never seen fail may not be able to.
4. Ask for the **command and its output**, and read them.
@end

## One rounding rule, start to finish

A courier charges by weight, **rounded up** to the next half kilo. Watch the order: examples, code, failure, fix.

@walk js Examples first
== code
const billable = (kg) => Math.round(kg * 2) / 2;
console.log(billable(2.0), billable(2.1), billable(2.5), billable(0));
const fixed = (kg) => Math.ceil(kg * 2) / 2;
console.log(fixed(2.0), fixed(2.1), fixed(2.5), fixed(0));
== step
| wanted = 2.0 gives 2, 2.1 gives 2.5, 2.5 gives 2.5, 0 gives 0
Before any code, you write these from the courier's price list. 2.1 is the one that matters: just past a boundary.
== step 1
| version = Math.round, from the assistant
"Round to the nearest half" reads almost like the requirement.
== step 2
| ask: What does this version give for 2.1? :: 2 | 2.5 | 2.1
| out: 2 2 2.5 0
The second value should be 2.5. Three examples pass and one fails, so one ordinary-looking test would have missed it.
== step 3
| version = Math.ceil
`Math.ceil` always rounds up to a whole number. Doubling first and halving after makes that "up to the next half".
== step 4
| out: 2 2.5 2.5 0
All four match what you wrote down at the start. That output is your evidence.
@end

## Making the check pass the wrong way

An assistant told to make tests pass can do it without solving your problem. Look at the **change to the tests** as closely as the change to the code:

- a test deleted, or marked to be skipped
- an exact expectation loosened, such as "equals 900" turned into "is less than 1000"
- code that recognises the test's own inputs and returns the answers

@spot js The requirement: orders of 1000 or more get 10% off. The tests use totals of 500, 1000 and 2000, and all pass. Which line is the cheat?
== code
const known = { 500: 500, 1000: 900, 2000: 1800 };  //!!

function discount(total) {
  if (total in known) return known[total];  ~~ it only looks things up; the trouble is what was put in the table
  return total;  ~~ right for small orders, and it would be a fine last line in a real version
}
== why
The table holds the three test inputs and their expected answers. An order of 1500 gets no discount at all. Trying one value that isn't in the tests exposes this kind of thing quickly.
@end

@chat The test that won't pass
The assistant is adding group bookings. An older test, "a full class refuses new bookings", now fails.
== goal
5
== script
[a] Assistant: One old test fails. It's probably outdated now that we have group bookings. Shall I skip it so the suite passes?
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
[skip] Assistant: The suite passes.
END It ships, and Saturday's yoga class has 15 people and 12 mats.
[done] Assistant: Here's the run: 24 passed, 0 failed, including both capacity tests.
END The limit holds for single and group bookings, and you've seen it run.
[trust] Assistant: All tests pass.
END Probably true. You didn't see it, and no test covers a group that almost fits.
== debrief
A failing test is a question: which is wrong, the code or the expectation? Answer it from the requirement. Then ask for the run.
@end

@why Why a check changes what you get
An agent, meaning an assistant that edits and runs things itself, stops when something tells it that it's finished. With nothing to run, that signal is its own impression that the code looks right. With a test it can run, the signal is pass or fail, and it can keep correcting itself.

So the check has to be true. A wrong or weak one gets satisfied just as eagerly. Passing tests also speak only for the cases in them.
@end

@quiz A chat reply ends: "I've added 40 tests and they all pass." What should you do next?
- Accept it, since 40 is plenty | Forty tests can all be ordinary cases. The number says nothing about which cases.
- Ask it whether it's sure | You'd get another sentence.
+ Ask for the command and its output, then read the list for the edges you care about | Right. See that they ran, and see what they cover.
- Ask for 40 more | More of the same kind of case adds little.

@end

@code js Tests that can say no
A class booking is allowed when the number wanted is **at least 1, at most 6, and not more than the free places**. Write `runTests(canBook)` using `expect`, calling it as `canBook(free, wanted)`. Your tests will run against a correct version and three wrong ones that you can't see.
== starter
function expect(got, want) {
  if (got !== want) throw new Error("test failed");
}

function runTests(canBook) {
  expect(canBook(10, 2), true);
}
== solution
function expect(got, want) {
  if (got !== want) throw new Error("test failed");
}

function runTests(canBook) {
  expect(canBook(10, 2), true);
  expect(canBook(10, 0), false);
  expect(canBook(10, 1), true);
  expect(canBook(10, 6), true);
  expect(canBook(10, 7), false);
  expect(canBook(3, 3), true);
  expect(canBook(3, 4), false);
}
== tests
const right = (free, n) => n >= 1 && n <= 6 && n <= free;
const noLimit = (free, n) => n >= 1 && n <= free;
const lastPlace = (free, n) => n >= 1 && n <= 6 && n < free;
const allowsZero = (free, n) => n <= 6 && n <= free;
const caught = (f) => { try { runTests(f); return false; } catch (e) { return true; } };
check("your tests accept a correct version", caught(right), false);
check("they catch a missing limit of 6", caught(noLimit), true);
check("they catch refusing the last free place", caught(lastPlace), true);
check("they catch a booking of 0", caught(allowsZero), true);
== wrong
function expect(got, want) { if (got !== want) throw new Error("test failed"); }
function runTests(canBook) {
  expect(canBook(10, 2), true);
  expect(canBook(2, 5), false);
}
== wrong
function expect(got, want) { if (got !== want) throw new Error("test failed"); }
function runTests(canBook) {
  expect(canBook(10, 0), false);
  expect(canBook(10, 7), false);
  expect(canBook(10, 6), true);
}
== hint
Each rule has a boundary. Test the value on it and the value just past it.
== hint
For "not more than the free places", make the number wanted equal to the free places. Keep it under 6, so only one rule is being tested.
== why
You wrote these from the requirement without seeing any implementation, which is why they can catch one. Hand tests like these to an assistant before it writes the code, and "done" has a meaning.
@end

@web api Green examples, missing edge
`POST /split` is an address on a small web server. You send it a total and a number of people, and it divides the bill. A reply with status `400` means "your request was wrong". The rules are in `rules.md`. An assistant wrote the server, and its two examples in `checks.js` work. **Add an example** to `checks.js` that the current code gets wrong, then fix the server so every rule holds.
== file checks.js
// Each example is a request and the shares the rules require.
export const examples = [
  { total_cents: 900, people: 3, shares: [300, 300, 300] },
  { total_cents: 500, people: 1, shares: [500] },
];
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

app.post('/split', (req, res) => {
  const { total_cents, people } = req.body;
  if (people === 0) {
    return res.status(400).json({ error: 'people must be at least 1' });
  }
  const share = Math.round(total_cents / people);
  res.json({ shares: Array(people).fill(share) });
});

app.listen(3000);
== lock rules.md
# Splitting a bill
- `total_cents` is a whole number, 0 or more. `people` is a whole number, 1 or more.
- Anything else gets status 400.
- Answer `{ "shares": [...] }`, one whole number of cents per person.
- The shares add up to the total exactly.
- No two shares differ by more than 1 cent. Larger shares come first.
== solve checks.js
// Each example is a request and the shares the rules require.
export const examples = [
  { total_cents: 900, people: 3, shares: [300, 300, 300] },
  { total_cents: 500, people: 1, shares: [500] },
  { total_cents: 1000, people: 3, shares: [334, 333, 333] },
];
== solve server.js
import express from 'express';

const app = express();
app.use(express.json());

app.post('/split', (req, res) => {
  const { total_cents, people } = req.body;
  if (!Number.isInteger(total_cents) || total_cents < 0 || !Number.isInteger(people) || people < 1) {
    return res.status(400).json({ error: 'need whole numbers: total_cents 0 or more, people 1 or more' });
  }
  const base = Math.floor(total_cents / people);
  const extra = total_cents % people;
  const shares = Array.from({ length: people }, (_, i) => base + (i < extra ? 1 : 0));
  res.json({ shares });
});

app.listen(3000);
== wrong server.js | giving all the left-over cents to the first person
import express from 'express';

const app = express();
app.use(express.json());

app.post('/split', (req, res) => {
  const { total_cents, people } = req.body;
  if (!Number.isInteger(total_cents) || total_cents < 0 || !Number.isInteger(people) || people < 1) {
    return res.status(400).json({ error: 'bad input' });
  }
  const base = Math.floor(total_cents / people);
  const shares = Array(people).fill(base);
  shares[0] += total_cents % people;
  res.json({ shares });
});

app.listen(3000);
== wrong checks.js | fixing the code without recording the example that showed the bug
export const examples = [
  { total_cents: 900, people: 3, shares: [300, 300, 300] },
  { total_cents: 500, people: 1, shares: [500] },
];
== tests
test('checks.js has an example that does not divide evenly, with correct shares', async () => {
  const { examples } = await load('checks.js');
  const uneven = examples.filter((e) => e.total_cents % e.people !== 0);
  expect(uneven.length, 'Add an example where cents are left over').toBeGreaterThan(0);
  for (const e of uneven) {
    expect(e.shares).toHaveLength(e.people);
    expect(e.shares.reduce((a, b) => a + b, 0), 'shares must add up to the total').toBe(e.total_cents);
    expect(Math.max(...e.shares) - Math.min(...e.shares)).toBe(1);
  }
});
test('every example in checks.js passes against the server', async () => {
  const { examples } = await load('checks.js');
  for (const e of examples) {
    const r = await api.post('/split', { total_cents: e.total_cents, people: e.people });
    expect(r.data.shares).toEqual(e.shares);
  }
});
test('left-over cents are spread one each, larger shares first', async () => {
  expect((await api.post('/split', { total_cents: 200, people: 3 })).data.shares).toEqual([67, 67, 66]);
  expect((await api.post('/split', { total_cents: 2, people: 3 })).data.shares).toEqual([1, 1, 0]);
  expect((await api.post('/split', { total_cents: 0, people: 2 })).data.shares).toEqual([0, 0]);
});
test('bad input gets 400', async () => {
  for (const body of [{ total_cents: 100, people: 0 }, { total_cents: 100, people: 2.5 }, { total_cents: -5, people: 2 }, { total_cents: 100 }]) {
    expect((await api.post('/split', body)).status).toBe(400);
  }
});
== hint
Both examples divide with nothing left over. Try 10.00 between three people and add up what the server answers.
== hint
`Math.floor(total_cents / people)` is the share everyone gets, and `total_cents % people` is how many cents are left. Give one of those cents to each of the first few people. `Array.from({ length: n }, (_, i) => ...)` builds a list of `n` items, where `i` is the position.
== why
The examples were true and too comfortable: both divide exactly. With 1000 between 3 the server answered 333 three times, and a cent vanished. With the example written down, a change that brings the bug back will fail it.
@end

@ask
? Can I let the assistant write the tests?
Yes, and it's good at it. Give it the requirement, then read the expected values yourself. Those are the part that needs your judgement.
? What if the thing is hard to test, like how a page looks?
Give a picture of what's wanted and compare screenshots, then look yourself. Some checks are your eyes, and you should know which.
? Do tests passing mean I can skip reading the code?
No. Tests speak for their cases. Extra features, leaked secrets and needless code can all pass. Reading is two lessons from here.
@end

@card Where should a test's expected value come from? :: From the requirement, never from running the code being tested.
@card Why see a new test fail first? :: It shows the test can fail, and that it tests the thing you're about to change.
@card What three things should you look for in the test changes? :: Tests deleted or skipped, expectations loosened, and code that special-cases the test inputs.
@card An assistant says all tests pass. What do you ask for? :: The command and its output.
