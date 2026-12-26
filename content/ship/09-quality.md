---
title: What to test, and where
goal: Choose test levels for a change and keep each test honest.
min: 20
v: 2
needs: work/testing
---
A physiotherapy clinic charges by the minute. Two developers each wrote one function, each with a passing test. Money is stored in paise, a hundred to the rupee.

@pic Two green tests, one hand-over
<svg viewBox="0 0 460 150">
  <rect class="good" x="10" y="40" width="180" height="60" rx="10"/>
  <text class="code" x="100" y="75">priceOfVisit</text>
  <rect class="good" x="270" y="40" width="180" height="60" rx="10"/>
  <text class="code" x="360" y="75">showPrice</text>
  <path d="M192 70h64"/>
  <path class="solid" d="M256 62l12 8-12 8z"/>
  <text x="230" y="26">a number</text>
  <text class="soft" x="100" y="128">tested alone: passes</text>
  <text class="soft" x="360" y="128">tested alone: passes</text>
</svg>
== alt
Two functions, each passing its own test. The first hands a number to the second.
@end

@predict js What does a customer see for a 30 minute visit?
const priceOfVisit = (minutes) => minutes * 500; // tested: 1 gives 500
const showPrice = (rupees) => `Rs ${rupees.toFixed(2)}`; // tested: 2 gives "Rs 2.00"
console.log(showPrice(priceOfVisit(30)));
== options
Rs 150.00
Rs 15000.00
Rs 500.00
== output
Rs 15000.00
== why
Each part does what its author meant. One hands over paise, the other expects rupees. Only a check that runs them **together** can see it.
@end
## Test where the bug can show

Tests come in sizes, and the size is about how much has to be running.

@pic Three levels, and what each one runs
<svg viewBox="0 0 460 230">
  <path class="main" d="M230 10l45 60h-90z"/>
  <path class="mark" d="M181 76h98l50 66h-198z"/>
  <path class="box" d="M127 148h206l40 60h-286z"/>
  <text class="start" x="290" y="40">end-to-end: a browser</text>
  <text x="230" y="115">integration</text>
  <text x="230" y="188">unit: one function</text>
  <text class="soft start" x="10" y="40">slow, few</text>
  <text class="soft start" x="10" y="226">fast, many</text>
</svg>
== alt
A pyramid. Many fast unit tests at the bottom, fewer integration tests in the middle, very few slow end-to-end tests at the top.
@end

A **unit test** runs one function and takes milliseconds. An **integration test** runs parts together, such as two functions, or your code and a real database. An **end-to-end test** drives a real browser the way a person would, and takes seconds.

### A warning about cost

That drawing is called the **test pyramid**. People argue with it, reasonably. In an app that mostly moves data around, the mistakes live between the parts, so some teams put most effort into integration tests.

@walk text The paise bug, caught at three levels
The two functions from above, `priceOfVisit` and `showPrice`, with their two green tests.
== step
| unit tests = 2 passing
| bug seen = no
Each unit test feeds its function the unit its author had in mind. A test can only check the assumption its writer held.
== step
| integration test = showPrice(priceOfVisit(30)) is "Rs 150.00"
| ask: Which side of the pair does this test need? :: both, joined the way the app joins them | only showPrice | only priceOfVisit
The test fails with `Rs 15000.00`. It needs no browser and runs in milliseconds, and the failure points at one line of glue.
== step
| end-to-end test = book 30 minutes, read the price on the page
| bug seen = yes, after a few seconds
The browser test fails too. It takes far longer and only says the page shows the wrong text. The cause could be in the database, the server or the screen.
== step
| chosen level = integration
Both higher tests catch it. Keep the cheapest one that can, and don't pay for the same bug twice.
@end
@rule Choosing a level
1. Ask what has to be running for the bug to show.
2. Test at the lowest level where all of that is running.
3. Keep a few end-to-end tests for the journeys that must never break, such as paying.
4. When a bug reaches a high level, add the cheaper test that would have caught it.
@end
### Before any test runs

A **type checker** finds values of the wrong kind. A **linter** finds suspicious patterns, such as a promise nobody waits for. Together they're called **static analysis**, because they read the program without running it.

@word static analysis :: Checking a program by reading it, without running it, as a type checker or a linter does.

@sort What's the cheapest check that would catch each one?
== buckets
Types or linter
Unit test
Integration test
End-to-end test
== items
1 A function is given text where it expects a number | The type checker sees it before anything runs.
2 The late-cancellation fee is wrong at exactly 24 hours | One function and one edge. No server needed.
3 Saving a visit fails because a column was renamed | Only code running against the real database can tell.
4 On a phone, the cookie banner covers the Pay button | Every part works. The whole page doesn't.
1 A save is called and its failure is never handled | A lint rule can flag an ignored promise.
3 The server sends `price` but the page reads `amount` | Two parts disagreeing shows when they run together.
== why
Each bug needs a certain set of things to be running, and that sets the level.
@end
## Rules, not only examples

An ordinary test checks examples you chose. So it only finds what you thought of. A **property-based test** states a rule that must hold for every input, then tries hundreds of generated ones.

@pic Three examples, or one rule over all of them
<svg viewBox="0 0 460 180">
  <text class="start" x="10" y="24">examples you picked</text>
  <path d="M20 56h420"/>
  <circle class="solid" cx="70" cy="56" r="7"/><circle class="solid" cx="150" cy="56" r="7"/><circle class="solid" cx="330" cy="56" r="7"/>
  <text class="start" x="10" y="116">a rule, tried on generated inputs</text>
  <path d="M20 148h420"/>
  <circle class="solid" cx="34" cy="148" r="4"/><circle class="solid" cx="70" cy="148" r="4"/><circle class="solid" cx="104" cy="148" r="4"/><circle class="solid" cx="138" cy="148" r="4"/><circle class="solid" cx="176" cy="148" r="4"/><circle class="solid" cx="212" cy="148" r="4"/><circle class="solid" cx="276" cy="148" r="4"/><circle class="solid" cx="310" cy="148" r="4"/><circle class="solid" cx="346" cy="148" r="4"/><circle class="solid" cx="384" cy="148" r="4"/><circle class="solid" cx="422" cy="148" r="4"/>
  <circle class="bad" cx="244" cy="148" r="11"/>
  <text class="soft" x="244" y="176">the one you missed</text>
</svg>
== alt
Above, three chosen inputs on a line. Below, many generated inputs, and one of them breaks the rule.
@end

"Reversing a list twice gives the same list" is a rule. Libraries such as fast-check generate the inputs for JavaScript, and shrink a failing one to a small one you can read. **Fuzzing** is a relative: throw random or broken input at a program and check that it doesn't crash or misbehave.

@word property-based test, property-based tests :: A test that states a rule every input must obey, and tries it on many generated inputs.

@code js State the rules a price must obey
A clinic's `price(minutes)` gives the price in paise. It's 500 per minute, and a discount may only lower it. Write `findBreak(price, cases)`: for each number of minutes in `cases`, check that (a) the price is a whole number, (b) it's between 0 and `500 * minutes`, and (c) one more minute never costs less. Return the first case that breaks any rule, or `null`.
== starter
function findBreak(price, cases) {
  for (const minutes of cases) {
    const p = price(minutes);
    if (!Number.isInteger(p)) return minutes;
  }
  return null;
}
== solution
function findBreak(price, cases) {
  for (const minutes of cases) {
    const p = price(minutes);
    const fine =
      Number.isInteger(p) && p >= 0 && p <= 500 * minutes && price(minutes + 1) >= p;
    if (!fine) return minutes;
  }
  return null;
}
== tests
const cases = [0, 1, 15, 30, 59, 60, 61, 90, 240];
const good = (m) => m * 500 - Math.max(0, m - 60) * 50;
const cliff = (m) => (m >= 60 ? m * 450 : m * 500);
const floaty = (m) => m * 500 * 0.999;
const negative = (m) => m * 500 - 1000;
const greedy = (m) => m * 501;
check("a sound price has no breaking case", findBreak(good, cases), null);
check("a discount cliff at 60 minutes", findBreak(cliff, cases), 59);
check("a price that isn't whole", findBreak(floaty, cases), 1);
check("a price below zero", findBreak(negative, cases), 0);
check("charging more than the full rate", findBreak(greedy, cases), 1);
== wrong
function findBreak(price, cases) {
  for (const minutes of cases) {
    const p = price(minutes);
    if (!Number.isInteger(p) || p < 0 || p > 500 * minutes) return minutes;
  }
  return null;
}
== hint
Rules (a) and (b) look at one price. Rule (c) needs a second one.
== hint
Call `price(minutes + 1)` and compare it with `price(minutes)`.
== why
Suppose a price takes 10% off the **whole** bill from 60 minutes. Then 59 minutes costs ₹295 and 60 costs ₹270. Nobody wrote "59 then 60" as an example. The rule "longer never costs less" found it, and you'd have to say what you meant: perhaps the discount applies only to minutes after the first hour.
@end
### Two programs that must agree

Your page reads `amount` and the server sends `price`. A **contract test** checks the shape of the messages between two programs, without running both together.

@flow One written agreement, checked from both ends
== between Page team | The contract | Server team
== steps
1 > 2 "a visit has `amount`, a whole number"
3 > 2 checks its real responses against it
2 > 3 fails: you send `price`
== note
Useful when the two sides are built or released separately.
@end

## In a real browser

**Playwright** drives a browser from a script. Its guide gives principles that hold for any end-to-end test. Test what a user sees. Give each test its own data, so it passes alone or in any order. Don't test other people's sites, and fake their replies instead.

@anatomy ts One line of a browser test
await page.getByRole('button', { name: 'Book' }).click();
== part page :: Browser tab | The tab the script drives.
== part getByRole('button' :: What it is | Found the way a screen reader finds it.
== part name: 'Book' :: Its label | The words a person reads on it.
== part .click() :: Action | Waits until the button can be clicked.
@end

A whole test is a few such lines: go to the page, type, click, then say what should be true.

```ts
import { test, expect } from '@playwright/test';

test('a visitor can book', async ({ page }) => {
  await page.goto('/book');
  await page.getByLabel('Your name').fill('Ada');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText('Booked for Ada');
});
```

You run it on your machine with `npx playwright test`. Here, you can get a page ready for it.

### Two attributes you'll meet

`placeholder="..."` is the grey hint inside an empty box. It vanishes when you type, so it's no label. `role="status"` marks an element as a status message, which screen readers read out when it changes.

@web html Make the page testable
The Playwright test above can't find anything on this page. Fix the page so that it can, and so that an empty name doesn't get a booking.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book a visit</title>
</head>
<body>
  <h1>Book a visit</h1>
  <input id="name" placeholder="Your name">
  <div id="book">Book</div>
  <p id="result"></p>
  <script src="app.js"></script>
</body>
</html>
== file app.js
document.querySelector('#book').addEventListener('click', () => {
  const name = document.querySelector('#name').value;
  document.querySelector('#result').textContent = `Booked for ${name}`;
});
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book a visit</title>
</head>
<body>
  <h1>Book a visit</h1>
  <label for="name">Your name</label>
  <input id="name">
  <button id="book">Book</button>
  <p id="result" role="status"></p>
  <script src="app.js"></script>
</body>
</html>
== solve app.js
document.querySelector('#book').addEventListener('click', () => {
  const name = document.querySelector('#name').value.trim();
  document.querySelector('#result').textContent = name ? `Booked for ${name}` : 'Please enter your name';
});
== wrong index.html | giving the div a button role, which a keyboard still can't reach
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book a visit</title>
</head>
<body>
  <h1>Book a visit</h1>
  <label for="name">Your name</label>
  <input id="name">
  <div id="book" role="button">Book</div>
  <p id="result" role="status"></p>
  <script src="app.js"></script>
</body>
</html>
== wrong app.js | testing only the happy path, so an empty name is booked
document.querySelector('#book').addEventListener('click', () => {
  const name = document.querySelector('#name').value;
  document.querySelector('#result').textContent = `Booked for ${name}`;
});
== tests
test('the box can be found by its label, "Your name"', () => {
  expect(screen.getByLabelText('Your name')).toBeVisible();
});
test('a button called "Book" confirms the booking in a status message', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Ada');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect(screen.getByRole('status')).toHaveTextContent('Booked for Ada');
});
test('booking works from the keyboard', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Ada');
  screen.getByRole('button', { name: 'Book' }).focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('Booked for Ada');
});
test('an empty name is not booked', async () => {
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect(screen.getByRole('status')).not.toHaveTextContent('Booked');
});
== hint
A placeholder isn't a label. Add a `label` whose `for` matches the input's `id`.
== hint
Use a real `button`, and give the result line `role="status"`.
== hint
In `app.js`, check whether the trimmed name is empty before confirming.
== why
A page that a test can find by role and name is usually a page a screen reader can use too.
@end
### What a script can't judge

In **exploratory testing** a person uses the product with a goal and follows whatever looks odd. **Accessibility testing** tries the page with a keyboard and a screen reader, because automated tools catch only part of the problems. **Load testing** sends many requests at once, on a copy of production, to learn where it slows down.

## When a test lies

A **flaky** test passes and fails on the same code. Soon people press "run again" without reading, and a real failure slips through with the rest.

@flow One cause: reading too early
== between Test | Page | Server
== steps
1 > 2 clicks "10:30"
2 > 3 book it
1 . reads the message now: still empty
3 > 2 booked
== note
On a fast day the answer beats the read, and the test passes.
@end

@word ~flaky, flaky test, flaky tests :: A test that sometimes passes and sometimes fails although the code hasn't changed.

It always has a cause, and these are the usual five:

| Cause | Looks like | Fix |
|---|---|---|
| Time | reads too early, or fails after midnight | wait for the result, control the clock |
| Order | fails only after another test | each test makes what it needs |
| Shared state | two tests edit one account | separate data per test |
| Network | a third party is slow today | fake it |
| Randomness | a rare value comes up | fix the seed, where the random numbers start |

@spot ts This test fails about once in twenty runs in CI. Which line is to blame?
== code
test('a booked slot shows as confirmed', async ({ page }) => {
  await page.goto('/slots');  ~~ Relative to the base address in the config, so it works in CI too.
  await page.getByRole('button', { name: '10:30' }).click();  ~~ Playwright waits until the button can be clicked.
  expect(await page.getByRole('status').textContent()).toBe('Booked for 10:30'); //!!
});
== why
That line reads the text once, at whatever moment the script gets there. On a busy CI machine the booking hasn't come back yet. Write `await expect(page.getByRole('status')).toHaveText('Booked for 10:30')`, which keeps checking until it's true or time runs out. Adding a fixed wait such as `waitForTimeout(2000)` is only a guess, and slows every run.
@end
@code js Catch the flaky ones
A CI tool runs a test several times. `verdict(test, times)` calls `test()` that many times. A run fails if it throws. Return `'pass'` if none failed, `'fail'` if all did, and `'flaky'` otherwise.
== starter
function verdict(test, times) {
  try {
    test();
    return 'pass';
  } catch {
    return 'fail';
  }
}
== solution
function verdict(test, times) {
  let failures = 0;
  for (let i = 0; i < times; i++) {
    try {
      test();
    } catch {
      failures++;
    }
  }
  if (failures === 0) return 'pass';
  return failures === times ? 'fail' : 'flaky';
}
== tests
const boom = () => { throw new Error('no'); };
check("always passes", verdict(() => {}, 5), "pass");
check("always fails", verdict(boom, 5), "fail");
let a = 0;
check("fails the third time only", verdict(() => { if (++a === 3) boom(); }, 5), "flaky");
let b = 0;
check("fails first, then passes", verdict(() => { if (++b === 1) boom(); }, 5), "flaky");
let c = 0;
verdict(() => { c++; boom(); }, 4);
check("runs the test every time", c, 4);
== wrong
function verdict(test, times) {
  for (let i = 0; i < times; i++) {
    try { test(); return i === 0 ? 'pass' : 'flaky'; } catch {}
  }
  return 'fail';
}
== hint
Count the failures. Don't stop at the first run that passes.
== hint
Compare the count with 0 and with `times`.
== why
Retrying until green hides the problem. Retrying and **reporting** it as flaky keeps the build useful while someone fixes the cause.
@end
## What green doesn't prove

**Coverage** is the share of your code that ran during the tests. A tool shows it line by line, and it's easy to read more into it than it says.

@pic Run is not the same as checked
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="300" height="38" rx="6"/>
  <text class="code start" x="24" y="34">const fee = price * 0.1;</text>
  <rect class="box" x="10" y="56" width="300" height="38" rx="6"/>
  <text class="code start" x="24" y="80">send(receipt);</text>
  <rect class="dash" x="10" y="102" width="300" height="38" rx="6"/>
  <text class="start soft" x="24" y="126">no refund case at all</text>
  <text class="start" x="325" y="34">ran, checked</text>
  <text class="start" x="325" y="80">ran, unchecked</text>
  <text class="start" x="325" y="126">invisible</text>
</svg>
== alt
Three rows. One line ran and its result was checked. One ran and nothing looked at it. A missing case has no line, so coverage can't show it.
@end

@word ~coverage :: The share of the code's lines that ran while the tests ran.

@quiz A suite has 100% **coverage**, meaning every line ran during the tests. A bug still reaches patients. How?
- Coverage tools count lines wrongly | They count correctly. They count something narrower than you hoped.
+ A line can run without any test checking its result, and a missing case has no line to cover | Right. Coverage finds code that no test touched. It can't tell you the assertions are any good.
- The bug must be in the test files | The bug is in the product, and the tests ran it without noticing.
@end
@ask
? Should a failing check block the merge?
Yes, for any check you keep. A check people may ignore trains them to ignore all of them.
? Aren't end-to-end tests the safest, so why not use them for everything?
Every rule would pay seconds, and a failure could point anywhere. The run gets slow and flaky, and people stop trusting it. Keep the browser for the journeys.
? Should a flaky test be retried automatically?
A retry can keep work moving, as long as it's reported as flaky and someone is assigned to find the cause. A silent retry hides it, and the same timing fault may be in the product.
? Do tests written by an AI count?
Read them like any code. Then break the feature on purpose. A test that still passes is checking nothing.
@end

@card At which level should you test something? :: The cheapest one at which the bug can show itself.
@card Two units pass their tests and the product is broken. What's missing? :: A test that runs them together: an integration test.
@card What does a property-based test check? :: A rule that must hold for every input, tried on many generated ones.
@card Why is a fixed wait in a browser test a problem? :: It's a guess about speed. Wait for the result you expect instead.
