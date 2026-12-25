---
title: Hunting a bug with help
goal: Use an assistant to find the cause of a bug, and make it prove it.
min: 28
needs: work/debugging
checkpoint: yes
---
Nadia runs a bookshop's website. A customer was charged the wrong amount with a coupon, and the server log has an error nearby. She opens an assistant to help.

@quiz Which first message gives the best chance of finding the real cause?
- "Checkout is broken with coupons, please fix it." | The assistant has to guess what broken means, which code is involved and what a right total would be. It will guess, and the guess will sound reasonable.
- "I get `TypeError: items is undefined`. What does it mean?" | That's one line of the error. The rest of it, called the trace, says which function was running and who called it.
+ "Mug 250 x 2 and tea 120 with coupon SAVE10 should cost 558, but charges 502.20. Here are `checkout.js` and the full log. It started after Monday's change. Don't change code yet." | It can check every guess against real numbers, it knows where to look, and it knows what changed.
- "Here's the whole repository. Find all the bugs." | It may well find things, and you won't know whether any of them is this one.

@end

An assistant reading your code can't see your program **running**. It doesn't know what a variable held at 14:03, unless you paste it or it has a tool that runs the code and reads the result. Without that, it does what a person would do with a printout: it looks for code that resembles the cause of bugs like yours.

That's often a good guess. It's still a guess, and your job is to turn it into something you've seen happen.

@rule Hunting a bug with an assistant
1. **Hand over the evidence.** The full error message and trace, the steps, what you expected, what happened, and what changed recently. Cut out passwords, keys, tokens and customers' details first.
2. **Reproduce it.** Get one input that fails every time, best as a failing test.
3. **Ask for several possible causes**, and for each one, what you would see if it were true.
4. **Look.** Run the print, the query or the test that separates them.
5. **Change one thing**, at the cause. Run the failing test again, then all the tests.
6. **After two or three failed fixes, stop.** Undo the attempts, write down what you now know, and start a fresh session with that, or read the code yourself.
@end

The word *hypothesis* means a possible explanation that you can test. Asking for one gets you one, stated as if it were settled. Asking for three, with a way to tell them apart, gets you a plan for looking.

## One print, two guesses gone

Here is Nadia's checkout. `reduce` walks through the list and keeps a running sum. The assistant offers three causes: the quantity is ignored, one of the prices is stored wrong, or the coupon is applied twice.

@walk js A wrong total
== code
const cart = [{ price: 250, qty: 2 }, { price: 120, qty: 1 }];
const tenOff = (amount) => amount * 0.9;
function checkout(items, coupon) {
  let amount = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  console.log("before coupon", amount);
  if (coupon) amount = tenOff(amount);
  return coupon ? tenOff(amount) : amount;
}
console.log("charged", checkout(cart, "SAVE10"));
== step 1
The same cart every time. By hand: 250 twice is 500, plus 120 is 620. Ten percent off 620 is 558.
== step 5
| ask: If quantities and prices are both fine, what will this line print? :: 620 | 558 | 370
Before fixing anything, Nadia adds this one line. It shows the sum before the coupon touches it.
== step 4
| amount = 620
| out: before coupon 620
620 is what she worked out by hand. So quantities and prices are both fine: two guesses are gone, and the fault comes after this line.
== step 6
| amount = 558
The coupon is applied here. 558 is the right total.
== step 7
| out: charged 502.2
And applied again here: 558 less ten percent is 502.2, the exact amount the customer paid. The third guess is now something she has **seen**, and the fix is to delete one of the two.
@end

A good question to ask of any proposed cause is: does it explain the **exact** number, or the exact message? "Rounding error" couldn't explain a gap of 55.80.

@why Why it guesses, and what to do about it
An assistant produces text that's likely to follow what it was given. Given a symptom and some code, the likely next text is a confident diagnosis, because that's how answers to bug questions usually read. Nothing in that process checks the diagnosis against your program.

The fix is to give it something that can say no. A failing test, a printed value or a command's output is evidence that a wrong idea can't talk its way past. If your tool can run commands, ask it to run them and show you the output. If it can't, you run them and paste what you see.
@end

## Cause and symptom

The **symptom** is what you notice: the crash, the wrong number, the slow page. The **cause** is the line or the wrong assumption that produces it. A change can remove the symptom and leave the cause where it was.

Three changes do this so often that they're worth knowing by sight: a `try` around the whole thing that swallows the error, a longer timeout for something that shouldn't be slow, and a `?.` or default value on something that should never have been empty.

@spot js Saving an order sometimes fails with "email is undefined". Which line of the proposed fix hides the problem instead of solving it?
== code
async function saveOrder(form, db) {
  const email = form.customer?.email;
  if (!form.items.length) throw new Error("empty order");  ~~ refusing bad input loudly is what you want
  try {
    await db.insert("orders", { email: email.trim(), items: form.items });
  } catch (err) {} //!!
  return { saved: true };  ~~ this line is fine when the insert worked; the line above is why it also runs when it didn't
}
== why
The empty `catch` throws the error away, so the function reports `saved: true` for orders that were never written. The customer stops seeing an error and the shop loses the order. The real question is why the form arrives without a customer, and nothing here asks it.
@end

## When it keeps not working

After a few rounds of "that didn't fix it", your files hold several half-ideas, and the conversation is full of wrong explanations that the assistant still reads with every new message. Each new suggestion is built on top of them.

So go back. `git restore .` puts changed files back to the last commit. Then write three or four lines: what fails, what you've ruled out and how, and what you still don't know. That note is a far better start than the long conversation was.

@chat Get the session out of guessing
The nightly sales report has started failing. You've pasted the error: `Error: report timed out after 30s`. Steer the assistant towards the cause.
== goal
6
== script
[a] Assistant: Timeouts like this usually mean the query is too slow for the limit. In report.js, raise TIMEOUT from 30 seconds to 120.
> OK, applying that. -> longer (-2) The report may pass tonight. You still don't know why it takes four times longer than it did, and it will keep growing.
> Before changing anything: give me three possible causes, and how I'd tell them apart. -> three (2) You swap one confident answer for a way of finding out.
> That's wrong. Try again. -> again (-1) It will give you a different guess with the same confidence and no more evidence.
[longer] Assistant: If it still times out, we can also add a retry, so a slow run gets a second chance.
> Yes, add the retry too. -> stacked (-3) Now two untested changes are on top of each other, and a slow report runs twice.
> No. Let me undo that and look at why it's slow. What could cause it? -> three (2) Late, but you backed out cleanly.
[again] Assistant: Then it may be memory. Try processing the rows in batches of 500.
> Hold on. What are the possible causes, and what would each look like? -> three (1) Good. This is the question to start with.
> Sure, rewrite it with batches. -> stacked (-3) A rewrite for a cause nobody has seen.
[three] Assistant: 1) The orders table grew: a row count would show it. 2) A change removed an index, the lookup list that saves the database from reading every row: the query plan, its account of how it ran the query, would show a full scan. 3) Something else holds a lock: the database's list of running queries would show the report waiting.
> Here is the row count, the query plan and this morning's log, with the connection password and customers' emails replaced by XXX. -> plan (3) Three pieces of evidence, and nothing secret left in them.
> Here's the full log file, unedited, so you have everything. -> leak (-2) The log has the database password and customers' emails in it. They've now left your machine.
> I think it's number 1. Just fix that. -> stacked (-1) A hunch picked from a list is still a hunch.
[plan] Assistant: The row count is normal. The plan says SCAN orders, so it reads every row. Yesterday's change to the database renamed created to created_at, and the index on the old column is not in the new table definition.
> Great, add whatever indexes might help. -> extra (0) The cause is found, then the fix sprawls.
> Can we reproduce it? Show the plan before and after adding that one index, on a copy of the data. -> proved (3) One change, at the cause, with proof that it did what was claimed.
[leak] Assistant: Thanks. I can see the plan says SCAN orders. An index on created_at is missing.
> Add that one index, and show the plan before and after. -> leaked (2) The bug is handled. The password still needs changing today.
> Great, add it and ship. -> extra (-1) Unchecked fix, and a password sitting in a chat.
[stacked] Assistant: Done. I've made the change. It should be much better now.
END The report passes once and fails again two nights later, with more code in it and no better idea why.
[extra] Assistant: I've added five indexes and tidied the query.
END The report is fast. Writes are now slower, and nobody can say which of the changes mattered.
[leaked] Assistant: Before: SCAN orders, 41 s. After: SEARCH orders USING INDEX, 0.8 s.
END Fixed and proved. Now change that database password, because it was in the log you pasted.
[proved] Assistant: Before: SCAN orders, 41 s. After: SEARCH orders USING INDEX, 0.8 s. Nothing else changed.
END Cause found, one change, measured before and after. The timeout stays at 30 seconds, and will warn you next time.
== debrief
The turn came from asking for causes you could tell apart, then bringing back what you saw. A longer timeout, a retry and a rewrite would all have been changes made to see what happens.
@end

## Write the test that fails

A **reproducing test** is a test that fails because of the bug. It proves you can trigger it, it tells you when it's fixed, and it stops it coming back. Ask for it before the fix, and read it: a test that passes on the broken code has reproduced nothing.

@code py Money goes missing
A bill is split among friends, and sometimes the shares don't add up to the total. Amounts are whole paise, and no two shares may differ by more than 1.

First write `reproduces(split_fn)`. It returns `True` if `split_fn` breaks either rule for at least one bill you try, and `False` if it behaves. Then fix `split`. The tests hand your `reproduces` other versions of `split`, including a tempting wrong fix.
== starter
def split(total, people):
    return [total // people] * people

def reproduces(split_fn):
    shares = split_fn(100, 5)
    return sum(shares) != 100
== solution
def split(total, people):
    share, extra = divmod(total, people)
    return [share + 1] * extra + [share] * (people - extra)

def reproduces(split_fn):
    for total, people in [(100, 3), (100, 7), (5, 4), (90, 3)]:
        shares = split_fn(total, people)
        if len(shares) != people or sum(shares) != total:
            return True
        if max(shares) - min(shares) > 1:
            return True
    return False
== tests
old = lambda t, n: [t // n] * n
dump = lambda t, n: [t // n + t % n] + [t // n] * (n - 1)
fair = lambda t, n: [t // n + (1 if i < t % n else 0) for i in range(n)]
check("your test catches the original bug", reproduces(old), True)
check("your test accepts a correct split", reproduces(fair), False)
check("your test catches 'give the leftover to the first person'", reproduces(dump), True)
check("shares of 100 among 7 add up", sum(split(100, 7)), 100)
check("shares of 100 among 7 are fair", max(split(100, 7)) - min(split(100, 7)), 1)
check("an even split stays even", split(90, 3), [30, 30, 30])
check("fewer paise than people", sorted(split(2, 4)), [0, 0, 1, 1])
== wrong
def split(total, people):
    shares = [total // people] * people
    shares[0] += total % people
    return shares

def reproduces(split_fn):
    return sum(split_fn(100, 3)) != 100
== hint
Run the starter's test by hand. What is left over when 100 is split 5 ways? Pick bills that don't divide evenly.
== hint
Two rules, so two checks: the sum equals the total, and `max(shares) - min(shares)` is at most 1. Try a bill with a large remainder, such as 100 among 7.
== hint
`divmod(total, people)` gives the share and the leftover. Give one extra paisa to that many people.
== why
The starter's test used 100 among 5, which divides evenly, so it passed on broken code. A test earns trust when you've watched it fail for the reason you care about. The wrong version above fixes the sum and breaks fairness, and a test that only checks the sum would have called it done.
@end

## A patch that only quiets the crash

This last one mixes the unit: a failing case, a proposed patch from an assistant, and your review of it.

@web fullstack The order page that went blank
Order 3 used to crash the server with `TypeError: Cannot read properties of null (reading 'percent')`. An assistant patched `server/pricing.js` and `server/index.js`, and order 3 now loads. Review the patch before you accept it.

An order's `discount` is `null`, or `{ percent: 10 }`, or `{ amount: 50 }` for money off. A total never goes below 0. An order that doesn't exist is a `404`.
== file server/pricing.js
export function amountDue(order) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const percent = order.discount?.percent ?? 0;
  return total - (total * percent) / 100;
}
== file server/index.js
import { Hono } from 'hono';
import { orders } from './orders.js';
import { amountDue } from './pricing.js';

const app = new Hono().basePath('/api');

app.get('/orders/:id', (c) => {
  try {
    const order = orders.find((o) => o.id === Number(c.req.param('id')));
    return c.json({ id: order.id, due: amountDue(order) });
  } catch {
    return c.json({ id: Number(c.req.param('id')), due: 0 });
  }
});

export default app;
== lock server/orders.js
export const orders = [
  { id: 1, discount: { percent: 10 }, items: [{ price: 200, qty: 2 }] },
  { id: 2, discount: null, items: [{ price: 90, qty: 1 }] },
  { id: 3, discount: null, items: [{ price: 120, qty: 3 }] },
  { id: 4, discount: { amount: 50 }, items: [{ price: 300, qty: 1 }] },
  { id: 5, discount: { amount: 100 }, items: [{ price: 60, qty: 1 }] },
];
== lock src/App.jsx
import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  async function show(id) {
    const res = await fetch(`/api/orders/${id}`);
    if (!res.ok) return setText(`Order ${id} was not found`);
    const order = await res.json();
    setText(`Order ${order.id}: to pay ${order.due}`);
  }
  return (
    <main>
      <h1>Orders</h1>
      {[1, 2, 3, 4, 5, 9].map((id) => (
        <button key={id} onClick={() => show(id)}>Order {id}</button>
      ))}
      <p role="status">{text}</p>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve server/pricing.js
export function amountDue(order) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = order.discount;
  if (discount === null) return total;
  const off = 'percent' in discount ? (total * discount.percent) / 100 : discount.amount;
  return Math.max(0, total - off);
}
== solve server/index.js
import { Hono } from 'hono';
import { orders } from './orders.js';
import { amountDue } from './pricing.js';

const app = new Hono().basePath('/api');

app.get('/orders/:id', (c) => {
  const order = orders.find((o) => o.id === Number(c.req.param('id')));
  if (!order) return c.json({ error: 'no such order' }, 404);
  return c.json({ id: order.id, due: amountDue(order) });
});

export default app;
== wrong server/pricing.js | fixing only the crash, so money-off orders are charged in full
export function amountDue(order) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const percent = order.discount?.percent ?? 0;
  return total - (total * percent) / 100;
}
== wrong server/index.js | keeping the catch, so a missing order answers 200 with nothing to pay
import { Hono } from 'hono';
import { orders } from './orders.js';
import { amountDue } from './pricing.js';

const app = new Hono().basePath('/api');

app.get('/orders/:id', (c) => {
  try {
    const order = orders.find((o) => o.id === Number(c.req.param('id')));
    return c.json({ id: order.id, due: amountDue(order) });
  } catch {
    return c.json({ id: Number(c.req.param('id')), due: 0 });
  }
});

export default app;
== wrong server/pricing.js | forgetting that money off can be more than the order
export function amountDue(order) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = order.discount;
  if (discount === null) return total;
  const off = 'percent' in discount ? (total * discount.percent) / 100 : discount.amount;
  return total - off;
}
== tests
test('order 3, which used to crash, costs 360', async () => {
  expect((await api.get('/api/orders/3')).data.due).toBe(360);
});
test('a percent discount still works', async () => {
  expect((await api.get('/api/orders/1')).data.due).toBe(360);
});
test('money off is taken off: order 4 costs 250', async () => {
  expect((await api.get('/api/orders/4')).data.due).toBe(250);
});
test('a total never goes below 0', async () => {
  expect((await api.get('/api/orders/5')).data.due).toBe(0);
});
test('an order that does not exist is a 404', async () => {
  expect((await api.get('/api/orders/9')).status).toBe(404);
});
test('the page shows what order 4 has to pay', async () => {
  await user.click(screen.getByRole('button', { name: 'Order 4' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('to pay 250'));
});
== hint
The patch was written to make order 3 load. Read the list of what a discount can be, and try each kind against `pricing.js`.
== hint
Look at the `catch`. Which errors can reach it, and what does a caller receive when one does?
== why
`?.percent ?? 0` turned "this discount has no percent" into "there is no discount", so money-off orders paid full price without any error. The `catch` turned every failure, including a missing order, into a free order. Both made a loud problem quiet. Review a fix by asking which inputs it wasn't tried on.
@end

@ask
? Should I ever let it fix a bug without all this?
Yes, when the cause is plain and cheap to check, such as a typo that the error message points at. Run it and read the change. The longer method is for bugs where you can't see the cause at once.
? My tool can run the code itself. Do I still need to reproduce it?
The bug still has to be reproduced, and the tool can do the typing. Ask it to show the failing output before the fix and the passing output after, and check that the failing test fails for your reason.
? What if the bug only happens in production?
Collect more from production: add logging around the suspect step and wait for it to happen again. An assistant can help write the logging. Check what it records, so that passwords and personal details don't end up in your logs.
@end

@card What should you ask for instead of "the cause" of a bug? :: Several possible causes, and what you would see if each were true. Then look.
@card Two or three fixes have failed. What now? :: Stop, undo the pile of attempts, write down what you know, and start fresh or read the code yourself.
@card Why is an empty <code>catch</code> a bad fix? :: It removes the symptom and hides the cause, and the code carries on as if it had worked.
