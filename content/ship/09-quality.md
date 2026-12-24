---
title: Quality without a queue
goal: Decide what to test at which level, and let a pipeline check every change.
min: 16
needs: work/testing
---
A physiotherapy clinic charges by the minute. Two developers each wrote one function, each with a passing test. Money is stored in paise, a hundred to the rupee.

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

## Test at the cheapest level that can fail

The **test pyramid** says: many **unit tests** (one function, milliseconds), fewer **integration tests** (parts together, such as code and a real database), and very few **end-to-end tests** (a real browser doing what a person does). Higher up is slower and breaks more often.

People argue with it, reasonably. In a web app that mostly moves data around, the mistakes live between the parts, so some teams put most of their effort into integration tests. Treat the pyramid as a warning about cost, not a quota.

Below all of these sit two tools that need no test at all. A **type checker** finds values of the wrong kind. A **linter** finds suspicious patterns, such as a variable that's never used or a promise nobody awaits.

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
1 A save is called and its failure is never handled | Lint rules can flag an ignored promise.
3 The server returns `price` but the page reads `amount` | Two parts disagreeing is an integration problem.
== why
Ask what has to be running for the bug to show. That's your level.
@end

[Tests that earn their keep](#/learn/work/testing) showed how to write one that survives a rewrite.

## A pipeline runs the checks for you

A **CI pipeline** is a list of steps a server runs on every push, on a clean machine. This one is for GitHub Actions:

```yaml
on: [push]
jobs:
  check:
    runs-on: ubuntu-latest           # a fresh machine each time
    steps:
      - uses: actions/checkout@v7    # get the code
      - uses: actions/setup-node@v7
        with: { node-version: 26 }
      - run: npm ci                  # install exactly what the lockfile says
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build
```

Quick checks go first, so you hear about a typo in seconds rather than after ten minutes of browser tests.

@order js Put the pipeline in order. Each stage uses what the one before it produced.
== lines
const code = 'checkout';
const installed = `${code}, install`;
const linted = `${installed}, lint`;
const tested = `${linted}, test`;
const built = `${tested}, build`;
console.log(`${built}, deploy`);
== extra
const built = `${linted}, build`;
== output
checkout, install, lint, test, build, deploy
== why
Deploying comes last, and only happens when everything before it passed. The extra line builds without testing, which is how broken code reaches customers.
@end

## End to end, in a real browser

**Playwright** drives a browser from a script. You find things the way a person does, by role and visible name, then say what should be true:

```ts
import { test, expect } from '@playwright/test';

test('a visitor can book', async ({ page }) => {
  await page.goto('/book');
  await page.getByLabel('Your name').fill('Ada');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText('Booked for Ada');
});
```

Run it on your machine with `npx playwright test`. Here, you can get a page ready for it.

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
A page that a test can find by role and name is usually a page a screen reader can use too. One fix, two gains.
@end

## When a test lies

A **flaky** test passes and fails on the same code. Soon people press "run again" without reading, and a real failure slips through with the rest.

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

@ask
? Should a failing check block the merge?
Yes, for any check you keep. A check people may ignore trains them to ignore all of them.
? The pipeline takes 40 minutes. What now?
Measure which step is slow. Cache the installed packages, split the tests across machines, and move checks from end-to-end down to a lower level where you can.
? Do AI-written tests count?
Read them like any code. Then break the feature on purpose. A test that still passes is checking nothing.
@end

@card At which level should you test something? :: The cheapest one at which the bug can show itself.
@card Two units pass their tests and the product is broken. What's missing? :: A test that runs them together: an integration test.
@card Why is a fixed wait in a browser test a problem? :: It's a guess about speed. Wait for the result you expect instead.
