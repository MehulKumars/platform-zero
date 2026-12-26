---
title: Tests that catch mistakes
goal: Write tests that catch real mistakes and survive a rewrite.
min: 20
v: 2
needs: js/async, js/modules
---
You change one line to fix a delivery charge. Did you break the charge for anyone else? You could run the program and type in orders by hand, every time, for years. Or you could write those orders down once, as code that checks the answers itself.

@flow The same check, twice a day for a year
== between You | The program
== steps
1 > 2 type an order of 100, read the charge
1 > 2 type an order of 500, read the charge
1 . compare both with the rules, in your head
1 . do it all again after the next change
== note
Code can do these four lines in a few milliseconds, and it doesn't get bored.
@end

That code is a **test**. Its building block is the **assertion**: a statement in code that something must be true. When it is, nothing happens. When it isn't, an error stops the test.

@predict js What does this print?
function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`expected ${expected}, got ${actual}`);
  }
}
const half = (n) => Math.floor(n / 2);
try {
  assertEqual(half(10), 5);
  console.log("ten is fine");
  assertEqual(half(7), 3.5);
  console.log("seven is fine");
} catch (error) {
  console.log(error.message);
}
== options
ten is fine\nexpected 3.5, got 3
true\nfalse
ten is fine\nseven is fine
== output
ten is fine
expected 3.5, got 3
== why
A true assertion is silent. The false one throws, so the line after it never runs. Whether `half(7)` giving 3 is a bug depends on what `half` promises, and writing the test makes you decide.
@end

@word ~assertion, assertions, assert :: A statement in code that must be true, which throws an error when it isn't, as in `assertEqual(half(10), 5)`.

## One test, three steps

A test is usually a small function with a name that says what it checks.

@anatomy js One test, taken apart
function test_order_of_500_ships_free() {
  const total = 500;
  const charge = shipping(total);
  assertEqual(charge, 0);
}
== part test_order_of_500_ships_free :: Name | What the code promises, so a failure reads like a sentence.
== part const total = 500; :: Arrange | Set up what you need.
== part shipping(total) :: Act | Do the one thing being tested.
== part assertEqual(charge, 0) :: Assert | Check the result.
@end

**Arrange, act, assert** is the usual shape. Each test checks one **behaviour**, meaning one thing the code promises to whoever calls it.

### Why the name matters

When `test_order_of_500_ships_free` fails, you know what broke before opening the file. A name such as `test_shipping_2` tells you nothing.

@order js Put this test together
== lines
function test_small_order_pays_50() {
  const total = 120;
  const charge = shipping(total);
  assertEqual(charge, 50);
}
== extra
  assertEqual(total, 50);
== output
== why
Arrange the total, act by calling `shipping`, then assert on what came back. Asserting on `total` would check the number you typed yourself, so it could never catch anything.
@end

## Inputs that can break it

You can't try every number. But inputs fall into **groups** that the code should treat alike: here, orders that pay and orders that ship free.

One value from each group covers the group. The mistakes gather where one group turns into the next, the **boundary**.

@pic The shop's rule: free from 500
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="50" width="220" height="46" rx="8"/>
  <text x="120" y="79">pays 50</text>
  <rect class="good" x="230" y="50" width="220" height="46" rx="8"/>
  <text x="340" y="79">ships free</text>
  <circle class="solid" cx="70" cy="28" r="5"/>
  <text class="soft start" x="84" y="33">100</text>
  <circle class="solid" cx="380" cy="28" r="5"/>
  <text class="soft start" x="394" y="33">900</text>
  <path d="M230 40v70"/>
  <text class="code" x="200" y="128">499</text>
  <text class="code" x="260" y="128">500</text>
  <text class="soft" x="90" y="128">test here:</text>
</svg>
== alt
A line split at 500. Left of the split orders pay 50, right of it they ship free. The values 499 and 500, on each side of the split, are the ones to test, more than 100 or 900.
@end

The rule says free for 500 **or more**. This code has a bug that two sensible-looking tests can't see.

@walk js From two tests to the boundary test
== code
const shipping = (total) => (total > 500 ? 0 : 50);

console.log(shipping(100) === 50);
console.log(shipping(900) === 0);
console.log(shipping(500) === 0);
== step 3
| out: true
One value from the group that pays. It passes.
== step 4
| out: true
One value from the group that ships free. It passes too. Both groups are covered, and the bug is still there.
== step 5
| ask: 500 > 500 is false. What prints? :: false, because shipping gives 50 | true, because 500 is the limit | 0
| out: false
The test at the boundary is the one that fails. `>` means "more than", and the rule said "500 or more", so the code needs `>=`.
@end

@rule Which inputs to test
1. One ordinary value from **each group** the code should treat differently.
2. **Each boundary**: the value on the edge and the one just beside it, where the answer changes (499 and 500).
3. The **empty** cases: zero, an empty array, an empty string.
4. Input the code should **refuse**, with a check that it does.
@end

### Refusing is behaviour too

If `shipping(-1)` should throw, the test must fail when **no** error comes. A small helper does that:

```js
function assertThrows(fn) {
  try {
    fn();
  } catch {
    return; // good: it refused
  }
  throw new Error("expected an error, got none");
}
```

@code js Write tests that catch the bugs
`shipping(total)` costs 50, or nothing when the total is **500 or more**. It throws for a negative total. Fill in `runTests(shipping)` with assertions. Your tests are run against one correct version and four broken ones.
== starter
function assertEqual(actual, expected) {
  if (actual !== expected) throw new Error(`expected ${expected}, got ${actual}`);
}
function assertThrows(fn) {
  try { fn(); } catch { return; }
  throw new Error("expected an error, got none");
}
function runTests(shipping) {
  assertEqual(shipping(100), 50);
}
== solution
function assertEqual(actual, expected) {
  if (actual !== expected) throw new Error(`expected ${expected}, got ${actual}`);
}
function assertThrows(fn) {
  try { fn(); } catch { return; }
  throw new Error("expected an error, got none");
}
function runTests(shipping) {
  assertEqual(shipping(100), 50);
  assertEqual(shipping(0), 50);
  assertEqual(shipping(499), 50);
  assertEqual(shipping(500), 0);
  assertEqual(shipping(900), 0);
  assertThrows(() => shipping(-1));
}
== tests
const need = (t) => { if (t < 0) throw new Error("negative"); };
const good = (t) => { need(t); return t >= 500 ? 0 : 50; };
const offByOne = (t) => { need(t); return t > 500 ? 0 : 50; };
const forgetsNegative = (t) => (t >= 500 ? 0 : 50);
const always50 = (t) => { need(t); return 50; };
const freeAtZero = (t) => { need(t); return t >= 500 || t === 0 ? 0 : 50; };
const caught = (f) => { try { runTests(f); return false; } catch { return true; } };
check("accepts the correct version", caught(good), false);
check("catches 'more than 500' instead of '500 or more'", caught(offByOne), true);
check("catches a missing negative check", caught(forgetsNegative), true);
check("catches never being free", caught(always50), true);
check("catches free shipping on an empty cart", caught(freeAtZero), true);
== wrong
function assertEqual(actual, expected) {
  if (actual !== expected) throw new Error(`expected ${expected}, got ${actual}`);
}
function runTests(shipping) {
  assertEqual(shipping(100), 50);
  assertEqual(shipping(501), 0);
}
== hint
Test the edge and the value beside it: 499 and 500. What should an empty cart pay?
== hint
For the error, call `assertThrows(() => shipping(-1))`. The arrow function lets the helper do the calling.
== why
Your tests ran against code broken on purpose, in four ways, to see whether they noticed. That's called **mutation testing**. It asks a sharper question than "do my tests pass?", since a test that checks nothing also passes.
@end

## Test what it does, not how

Tests exist so you can change code and learn at once whether it still behaves. So they should look at what a caller sees, and leave the inside alone.

@pic Where a test should look
<svg viewBox="0 0 460 170">
  <rect class="box" x="130" y="20" width="200" height="130" rx="12"/>
  <text class="soft" x="230" y="44">inside the function</text>
  <rect class="dash" x="155" y="60" width="150" height="34" rx="6"/>
  <text class="code" x="230" y="82">helper()</text>
  <rect class="dash" x="155" y="104" width="150" height="34" rx="6"/>
  <text class="code" x="230" y="126">loop or map</text>
  <rect class="mark" x="10" y="65" width="90" height="40" rx="8"/>
  <text x="55" y="90">input</text>
  <rect class="mark" x="360" y="65" width="90" height="40" rx="8"/>
  <text x="405" y="90">result</text>
  <path d="M100 85h30M330 85h30"/>
  <text class="soft" x="55" y="130">test this</text>
  <text class="soft" x="405" y="130">and this</text>
</svg>
== alt
A test gives the input and checks the result. The helper and the loop inside the function are none of its business.
@end

A test that checks which helper was called fails when you tidy the code, even though every answer is the same. After a few false alarms, people start "fixing" tests to match the code, and the alarm stops meaning anything.

@quiz Which test will still be useful after someone rewrites the inside of the function?
- One that checks the private helper `calc` was called twice | A harmless rewrite breaks it.
+ One that checks that this cart gives a total of 118 | Right. It states what a caller sees.
- One that repeats the function's formula to work out the expected value | If the formula is wrong, both are wrong together. Work the number out yourself and write it down.

@end

### Coverage is not proof

@quiz A report says your tests have 100% **coverage**, meaning every line ran while they did. What does that show?
- The code is correct | Running a line proves nothing about its result. The `>` bug above ran in the first test.
- Every boundary was tested | One value can run a line. The values beside the edge need not have been tried.
+ Only that no line was left unrun | Yes. Coverage is good for finding code with no test at all. It can't see missing assertions.

@end

@word ~coverage :: The share of your code that ran while the tests did.

## Stand-ins for awkward parts

Some code depends on things a test can't control or shouldn't touch: the clock, a random number, a text message service that charges money. The fix is to **pass that thing in**. Then a test can pass a substitute.

@flow A reminder job, in real life and in a test
== between remind() | send
== steps
1 . real life: `send` texts a phone and costs money
1 > 2 send("Asha", "Please return your book")
2 . in a test: a fake that only writes it down
1 . the test reads what was written down
@end

A **stub** returns a fixed answer ("it's 9 o'clock"). A **fake** is a small working substitute, such as a `send` that only collects names in an array.

@word ~stub, stubs :: A stand-in that returns a fixed answer, such as a clock that always says 9.
@word ~fake, fakes :: A small working substitute for something real, such as a sender that only writes down what it was asked to send.

@code js Test with a fake
`remind(loans, today, send)` reminds people who borrowed tools from a shared shed. For each loan whose `due` day is **before** `today`, it calls `send(who, message)`. Write `runTests(remind)` so it passes a correct version and fails the broken ones. No real message may be sent, so give it a fake `send`.
== starter
function runTests(remind) {
  const sent = [];
  const fakeSend = (who) => sent.push(who);

  remind([{ who: "Asha", due: 3 }], 10, fakeSend);
  if (sent.join() !== "Asha") throw new Error("wrong people: " + sent.join());
}
== solution
function runTests(remind) {
  const sent = [];
  const fakeSend = (who) => sent.push(who);

  const loans = [
    { who: "Asha", due: 3 },
    { who: "Ben", due: 10 },
    { who: "Chitra", due: 12 },
    { who: "Dev", due: 9 },
  ];
  remind(loans, 10, fakeSend);
  if (sent.join() !== "Asha,Dev") throw new Error("wrong people: " + sent.join());
}
== tests
const msg = "Please return your book";
const good = (loans, today, send) => { for (const l of loans) if (l.due < today) send(l.who, msg); };
const includesToday = (loans, today, send) => { for (const l of loans) if (l.due <= today) send(l.who, msg); };
const everyone = (loans, today, send) => { for (const l of loans) send(l.who, msg); };
const stopsAfterOne = (loans, today, send) => { const l = loans.find((x) => x.due < today); if (l) send(l.who, msg); };
const nobody = () => {};
const caught = (f) => { try { runTests(f); return false; } catch { return true; } };
check("accepts the correct version", caught(good), false);
check("catches reminding people whose book is due today", caught(includesToday), true);
check("catches reminding everyone", caught(everyone), true);
check("catches stopping after the first reminder", caught(stopsAfterOne), true);
check("catches sending nothing", caught(nobody), true);
== wrong
function runTests(remind) {
  const sent = [];
  remind([{ who: "Asha", due: 3 }, { who: "Ben", due: 12 }], 10, (who) => sent.push(who));
  if (sent.join() !== "Asha") throw new Error("wrong people");
}
== hint
The list of loans needs more than one person. Which days would show each mistake?
== hint
You need two overdue loans (to catch stopping early) and one due exactly on day 10 (to catch `<=`).
== why
One well-chosen list covers both groups, the boundary and "more than one". The fake lets you check who was contacted, which is the behaviour. The exact wording of the message isn't part of the promise, so the test leaves it alone.
@end

## A bug gets a test first

For a bug, write the test **before** the fix and watch it fail. It's called **red then green**, after the colours test tools use.

@flow Red then green
== between Test | Code
== steps
1 > 2 run the new test on the old code
2 > 1 fails (red): the bug is caught
2 . you fix the code
1 > 2 run the same test again
2 > 1 passes (green): the bug is fixed
== note
A test you've never seen fail might be checking nothing: a misspelt name, a missing assertion, the wrong function.
@end

@code js Test first, then fix
`initials` takes the first letter of each word and makes it a capital with `.toUpperCase()`. A customer typed `"Ada  Lovelace"`, with two spaces, and `initials` crashed. First make `testInitials` catch that. Then fix `initials`.
== starter
function initials(name) {
  return name.split(" ").map((part) => part[0].toUpperCase()).join("");
}

function testInitials(initials) {
  if (initials("Grace Hopper") !== "GH") throw new Error("Grace Hopper");
}
== solution
function initials(name) {
  return name.split(" ").filter((part) => part !== "").map((part) => part[0].toUpperCase()).join("");
}

function testInitials(initials) {
  if (initials("Grace Hopper") !== "GH") throw new Error("Grace Hopper");
  if (initials("Ada  Lovelace") !== "AL") throw new Error("two spaces");
}
== tests
const old = (name) => name.split(" ").map((part) => part[0].toUpperCase()).join("");
const caught = (f) => { try { testInitials(f); return false; } catch { return true; } };
check("your test fails on the old code", caught(old), true);
check("your test passes on your fix", caught(initials), false);
check("two spaces", initials("Ada  Lovelace"), "AL");
check("spaces at the ends", initials("  ada byron "), "AB");
check("an empty name", initials(""), "");
== wrong
function initials(name) {
  return name.split(" ").filter((part) => part !== "").map((part) => part[0].toUpperCase()).join("");
}
function testInitials(initials) {
  if (initials("Grace Hopper") !== "GH") throw new Error("Grace Hopper");
}
== hint
Add a check with the input from the report. Run it before touching `initials`.
== hint
`"a  b".split(" ")` leaves an empty string between the two spaces, and `""[0]` is `undefined`. Use `.filter` to drop empty parts.
== why
The new check failed on the old code and passes on the new, so you know it guards this bug. It stays in the project, and if someone removes the `filter`, they'll hear about it.
@end

### In a real project

Tools find and run tests for you. Node has a runner and an assertion module built in. Save this as `shipping.test.js` and run `node --test` on your own machine:

```js
import test from 'node:test';
import assert from 'node:assert';
import { shipping } from './shipping.js';

test('an order of exactly 500 ships free', () => {
  assert.strictEqual(shipping(500), 0);
});
```

Tests like these check one function each, which makes them **unit tests**. Tools such as Vitest and Jest follow the same shape.

@ask
? How much coverage is enough?
There's no right number. Use the report to find important code that nothing runs, then decide. Chasing 100% tends to produce tests that run lines and check little.
? Should I always write the test first?
For bugs, yes. For new code, first or straight after both work, as long as you see the test fail once, for example by breaking the code for a moment.
? What's a flaky test?
A **flaky** test sometimes fails with no change to the code, often because of time, order or a network. Fix or remove it quickly, since people learn to ignore failures.
@end

@card What should a test check? :: What the code does for its caller, not how it does it inside. Then it survives a rewrite.
@card Where do you put test inputs around a limit such as "500 or more"? :: On the edge and just beside it: 500 and 499.
@card Why watch a bug's test fail before fixing? :: A test never seen failing might not check anything.
