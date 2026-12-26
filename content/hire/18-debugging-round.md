---
title: The debugging round
goal: Find a bug in code you didn't write, fix it small, and prove it stays fixed.
min: 20
v: 2
needs: js/debugging, api/sql-from-code
---
Kofi shares a small project you've never seen. It runs a tool library, where neighbours borrow drills and ladders. "A member says she paid too much late fee," he says. "You have 30 minutes. Think aloud."

Nobody expects you to know this code. Kofi wants to watch how you come to know it.

@pic The round, as a loop
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="130" height="52" rx="8"/>
  <text x="75" y="52">reproduce</text>
  <rect class="box" x="165" y="20" width="130" height="52" rx="8"/>
  <text x="230" y="52">read</text>
  <rect class="box" x="320" y="20" width="130" height="52" rx="8"/>
  <text x="385" y="52">narrow</text>
  <rect class="main" x="320" y="120" width="130" height="52" rx="8"/>
  <text x="385" y="152">small fix</text>
  <rect class="good" x="165" y="120" width="130" height="52" rx="8"/>
  <text x="230" y="152">test</text>
  <path d="M140 46h25M295 46h25M385 72v48M320 146h-25"/>
  <path class="solid" d="M165 46l-10-6v12zM320 46l-10-6v12zM385 120l-6-10h12zM295 146l10-6v12z"/>
</svg>
== alt
Reproduce, read, narrow, make a small fix, then add a test.
@end

@quiz Kofi has just stopped talking. What do you do first?
+ Ask what she expected to pay, what she paid, and for which loan | Right. Without an example you can't tell when the bug is gone.
- Read every file from the top | You'd spend ten minutes on code that may have nothing to do with fees.
- Search for "fee" and change what looks odd | A change before you've seen the bug proves nothing.
- Say it's probably a rounding problem | A guess with nothing behind it. Get the example first.
@end

## Read it out loud

Kofi's answer: "A drill, 3 days late. She's on the concession rate, half price, so it should be 6. She paid 12." You find the function. Read it as a story of values, and say what each name holds.

@walk js One function, one surprising answer
== code
const cache = {};
function fee(member, item, daysLate) {
  const key = item.id + ':' + daysLate;
  if (cache[key] !== undefined) return cache[key];
  const rate = member.concession ? item.rate / 2 : item.rate;
  cache[key] = rate * daysLate;
  return cache[key];
}
const drill = { id: 'drill', rate: 4 };
console.log(fee({ concession: false }, drill, 3));
console.log(fee({ concession: true }, drill, 3));
== step 1
| cache = {}
"There's a store of earlier answers outside the function, so it lasts between calls."
== step 3
| key = drill:3
"The label for an answer is the tool and the days."
== step 5 6
| rate = 4
| cache = { drill:3 → 12 }
"The first borrower pays full rate. 4, times 3, is stored."
== step 10
| out: 12
"Correct for the first borrower."
== step 4
| key = drill:3
| ask: The second member pays half price. What does this line do for her? :: Returns the stored 12 | Works out 6, because she's different | Stores a second answer
"Her key is the same as the first one, so she gets the first borrower's price."
== step 11
| out: 12
"That's the report. The label leaves out something the answer depends on."
@end

Saying it aloud does two jobs. Kofi can follow you, and you notice the word that doesn't fit. Here it's `key`, which has no `member` in it.

## Reproduce, then narrow

**Reproducing** a bug means making it happen on purpose. The last two lines above do that: the same tool and days, two kinds of member, in that order. Run alone, the second call gives 6, so the order is part of the bug.

@word ~reproduce, reproduces, reproducing :: To make a bug happen on purpose, with steps that give the same wrong result each time.

When the code is larger, cut the search in half: is the number already wrong where it's sent, or only where it's shown? [Debugging as a method](#/learn/js/debugging) has this in full.

@order text Put the round in order.
== lines
Get the expected and the actual result for one real case
Make the wrong result happen yourself
Check halfway: is the value wrong before it reaches the screen?
Say what you think is wrong and how you'd check it
Change one thing and run the same case again
Add a test that failed before and passes now
== why
Each step protects the next one. If you change two things at once and it works, you can't say which one did it.
@end

## Fix it small, then pin it

The fix is one part added to the key. You'll see other things you dislike in the file. Say them, and leave them: "I'd rename this, in a separate change." A large diff hides the fix.

@anatomy js The smallest change
const key = item.id + ':' + daysLate + ':' + member.concession;
== part item.id :: Before | Already there.
== part member.concession :: The fix | The other thing the price depends on.
@end

Then write the check that would have caught it. A **regression test** fails on the old code and passes on the new, so the bug can't come back unnoticed.

@word regression, regression test, regression tests :: An old bug coming back. A regression test is written for a bug that was found, so it can't return unnoticed.

@code js Write the test that catches it
Write `passesTest(fee)`. It gets a `fee` function, old or fixed, and returns `true` only if a concession member and a full-rate member each pay their own price for the same tool and days.
== starter
function passesTest(fee) {
  const saw = { id: 'saw', rate: 4 };
  return fee({ concession: false }, saw, 2) === 8;
}
== solution
function passesTest(fee) {
  const saw = { id: 'saw', rate: 4 };
  const half = fee({ concession: true }, saw, 2);
  const full = fee({ concession: false }, saw, 2);
  return half === 4 && full === 8;
}
== tests
const make = (withKind) => {
  const cache = {};
  return (member, item, days) => {
    const key = item.id + ':' + days + (withKind ? ':' + member.concession : '');
    if (cache[key] === undefined) cache[key] = (member.concession ? item.rate / 2 : item.rate) * days;
    return cache[key];
  };
};
check("it fails on the old code", passesTest(make(false)), false);
check("it passes on the fixed code", passesTest(make(true)), true);
== wrong
function passesTest(fee) {
  const saw = { id: 'saw', rate: 4 };
  return fee({ concession: true }, saw, 2) === 4;
}
== hint
One member alone never shows the bug. It takes two calls.
== hint
Call `fee` for a concession member, then for a full-rate one with the same saw and days, and check both.
== why
The order of the calls is the test. A check with one member passes on the broken code and protects nothing.
@end

## Your turn, against the clock

Same library, a second report: "Ana's account lists a ladder she never borrowed." Give yourself 10 minutes. The rule, from the library's notes: a member owes for **her own** loans that are still out and late, and for **her own** returned loans that came back more than 14 days late.

@web api A loan that isn't hers
`GET /members/1/owed` lists what member 1 owes for. Reproduce the report, then make the smallest fix. Remember that SQL joins conditions with `and` before it looks at `or`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/members/:id/owed', (req, res) => {
  const rows = db
    .prepare('select tool, days_late from loans where member_id = ? and returned = 0 and days_late > 0 or days_late > 14 order by id')
    .all(req.params.id);
  res.json(rows);
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table loans (id integer primary key, member_id integer, tool text, returned integer, days_late integer);
  insert into loans values
    (1, 1, 'drill', 0, 3),
    (2, 1, 'saw', 1, 20),
    (3, 1, 'hose', 1, 2),
    (4, 2, 'ladder', 1, 30),
    (5, 1, 'rake', 0, 0),
    (6, 2, 'spade', 0, 5);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/members/:id/owed', (req, res) => {
  const rows = db
    .prepare('select tool, days_late from loans where member_id = ? and ((returned = 0 and days_late > 0) or days_late > 14) order by id')
    .all(req.params.id);
  res.json(rows);
});

app.listen(3000);
== wrong server.js | removing the "or" part, which also removes her very late returns
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/members/:id/owed', (req, res) => {
  const rows = db
    .prepare('select tool, days_late from loans where member_id = ? and returned = 0 and days_late > 0 order by id')
    .all(req.params.id);
  res.json(rows);
});

app.listen(3000);
== tests
const tools = async (id) => (await api.get(`/members/${id}/owed`)).data.map((r) => r.tool);
test('she is not charged for the ladder', async () => {
  expect(await tools(1)).not.toContain('ladder');
});
test('her own late loans are all still there', async () => {
  expect(await tools(1)).toEqual(['drill', 'saw']);
});
test('the other member sees only their own', async () => {
  expect(await tools(2)).toEqual(['ladder', 'spade']);
});
== hint
Ask for member 1 and member 2, and compare the two lists.
== hint
The `or days_late > 14` applies to everybody's loans. Put brackets around the two cases, after `member_id = ? and`.
== why
`a and b or c` means `(a and b) or c`, so any very late loan matched, whoever had it. Two pairs of brackets fix it, and the last test is the one to keep.
@end

## When an assistant is allowed

Some companies now let you use an AI assistant in a round like this, and some expect it. Canva has written that it wants to see whether candidates can find and fix problems in generated code. Ask what's allowed before you start.

@pic What they can watch
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="30" width="130" height="60" rx="8"/>
  <text x="75" y="57">ask for one</text>
  <text x="75" y="79">clear thing</text>
  <rect class="main" x="165" y="30" width="130" height="60" rx="8"/>
  <text x="230" y="57">read every</text>
  <text x="230" y="79">line</text>
  <rect class="good" x="320" y="30" width="130" height="60" rx="8"/>
  <text x="385" y="66">run and check</text>
  <path d="M140 60h25M295 60h25"/>
  <path class="solid" d="M165 60l-10-6v12zM320 60l-10-6v12z"/>
</svg>
== alt
Ask for one clear thing, read every line that comes back, then run it and check.
@end

@spot js You asked an assistant to fix the fee bug, and it returned this. Which line must you not accept?
== code
function fee(member, item, daysLate) {  ~~ same signature as before
  const key = item.id + ':' + daysLate + ':' + member.concession;  ~~ this is the fix you asked for
  if (cache[key] !== undefined) return cache[key];  ~~ unchanged
  const rate = member.concession ? item.rate / 2 : item.rate;  ~~ unchanged
  cache[key] = Math.min(rate * daysLate, 20); //!!
  return cache[key];  ~~ unchanged
}
== why
Nobody asked for a limit of 20. It may sound sensible, and it changes what people pay. Compare the reply with your own code line by line, and say what you're rejecting.
@end

@open Kofi asks: "Summarise it for me, as you would for a teammate." Write three or four sentences about the fee bug.
== model
"Concession members could be charged the full price. The saved fees were labelled by tool and days only, so whoever asked first set the price for everyone. I added the member's rate to the label and a test with both kinds of member. Saved fees last as long as the server, so a restart clears them, but people who already paid the wrong amount need checking."
== rubric
- Says what people saw, then the cause
- Says what you changed, and the test
- Mentions what the fix doesn't repair, such as money already paid
- Uses no more than four sentences
@end

@ask
? What if I don't find it in time?
Say what you've ruled out, what you think is left and how you'd check it. A clear account of a narrowing search is worth a lot.
? May I add print statements?
Yes. Say what you expect each one to show before you run it.
? Should I rewrite the ugly part?
No. Note it, finish the fix, and offer the clean-up as a separate change.
@end

@card What do you ask before reading someone's code for a bug? :: What was expected, what happened, and for which case.
@card What makes a test a regression test? :: It fails on the code with the bug and passes on the fixed code.
@card With an assistant allowed, what must you do with its answer? :: Read every line, reject what wasn't asked for, then run and check it.
