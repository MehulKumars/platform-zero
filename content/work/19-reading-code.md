---
title: Reading other people's code
goal: Find the code behind a behaviour in a project you've never seen.
min: 28
needs: work/files, work/debugging
---
Your first week somewhere, you're handed a project with four hundred files and one sentence: "Customers say the coupon message is wrong." Nobody expects you to know the code. They expect you to find the right twenty lines.

@quiz Where do you start?
- Open the first file in the list and read downwards | Files are listed by name, which says nothing about what runs or what matters.
- Read every file in the folder that sounds most important | You could spend two days and still not know which code produces the message.
+ Get the program running, see the message, and search the project for its text | Right. You start from something you can observe and walk towards the code that causes it.
- Ask a teammate to explain the whole design first | A short pointer is worth asking for. A tour of everything won't stick yet.

@end

## Set up before you search

Read the **README**, the file at the top of a project that says what it is and how to run it. Then run it. If the project has tests, run those too, so you know what works before you touch anything.

Next, look at the folder names, and find the **entry points**: the places where the program starts or where outside events arrive. For a website that's usually a list of **routes**, the addresses the server answers. For a command line tool it's the function that reads the command.

@rule How to find the code behind a behaviour
1. Make it happen yourself.
2. Pick something visible: a button's text, an error message, an address.
3. Search the whole project for that exact thing.
4. From each hit, follow the chain: what calls this, and what does this call?
5. Stop when you reach the data being read or changed, or the decision that causes the behaviour.
6. Write down the path, and your open questions.
@end

Your editor does step 4 for you. **Go to definition** jumps from a name to where it's made, and **find references** lists every place that uses it. Both are better than a text search once you're on a name, because they don't confuse two things that are spelled alike.

@walk jsx From a button label to the database
The bug report says: "Cancel order does nothing." The excerpts below come from five files.
== code
// ui/OrderPage.jsx
<button onClick={() => cancelOrder(order.id)}>Cancel order</button>
// ui/api.js
export const cancelOrder = (id) => fetch(`/api/orders/${id}/cancel`, { method: "POST" });
// server/routes.js
router.post("/orders/:id/cancel", requireUser, orders.cancel);
// server/orders.js
export const cancel = (req) => service.cancel(req.params.id, req.user);
// server/service.js
db.run("UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'new'", id);
== step 2
| row Path: button
You searched for the words **Cancel order** and landed here. A click calls `cancelOrder`.
== step 4
| row Path: button | cancelOrder
Go to definition. It sends a request to an address that ends in `/cancel`.
== step 6
| row Path: button | cancelOrder | route
The browser code stops here, so search the server for `cancel`. The route says who answers: first `requireUser` checks you're signed in, then `orders.cancel` runs.
== step 8
| row Path: button | cancelOrder | route | handler
The **handler**, the function for this route, passes the order's id and the user to another function.
== step 10
| ask: The click reaches this line, yet the order stays as it was. What's a likely reason? :: The order's status is no longer 'new' | The button text is misspelled | The route doesn't exist
| row Path: button | cancelOrder | route | handler | database
This line asks the database to change a row, but only where the status is `'new'`. A paid order matches no row, nothing changes, and no error appears. Now you have a question for a person: should paid orders be cancellable?
@end

@order js A request passes through layers. Put them in the order that lets each line use what the one before made
== lines
const clicked = "Cancel order";
const request = clicked === "Cancel order" ? "POST /orders/7/cancel" : "";
const id = Number(request.split("/")[2]);
const row = { 7: { status: "new" } }[id];
row.status = "cancelled";
console.log(id, row.status);
== extra
console.log(row.status, "then", clicked);
== output
7 cancelled
== why
Click, request, id taken out of the address, row found, row changed, and only then the result read. When you trace real code you're looking for the same hand-offs, each one passing something to the next.
@end

## Search with the terminal

`grep -r "words" folder` searches every file in a folder and prints each matching line with the file's name in front.

Often the first hit isn't the answer. Screen text is commonly kept in one file under a short **key**, a name such as `coupon.old`, and the code uses the key. Then you search a second time, for the key.

@term Which file decides?
The shop shows **This code has expired** for coupons that customers say are new. Find the file where the number of days is set, and save its name with `echo`, like this: `echo some-file.js > answer.txt` (inside `shop`).
== setup
mkdir -p shop/src/text shop/src/checkout shop/src/settings
write shop/README.md "Mini shop. Run: npm start"
write shop/src/text/messages.js "export const TEXT = { couponOld: 'This code has expired', cartEmpty: 'Your cart is empty' };"
write shop/src/checkout/coupon.js "import { LIMITS } from '../settings/limits.js';\nimport { TEXT } from '../text/messages.js';\nif (ageInDays(coupon) > LIMITS.couponDays) return TEXT.couponOld;"
write shop/src/checkout/cart.js "import { TEXT } from '../text/messages.js';\nif (items.length === 0) return TEXT.cartEmpty;"
write shop/src/settings/limits.js "export const LIMITS = { couponDays: 3, cartDays: 30 };"
cd shop
== goals
You searched the project :: ran grep
You found where the number is set :: file shop/answer.txt has limits.js
== solution
grep -r "expired" src
grep -r "couponOld" src
grep -r "couponDays" src
echo limits.js > answer.txt
== hint
Start with the words on the screen: `grep -r "expired" src`
== hint
That hit is only the text. Which code uses its key, `couponOld`?
== hint
The line that uses it compares against `LIMITS.couponDays`. Search once more for `couponDays`.
== why
Three searches, three hops: words on screen, the key, the setting. The message file looked like the answer and only held the words.
@end

## Tests and history

**Tests** are worked examples that are known to run. A test called "rejects a coupon older than 3 days" tells you the rule is deliberate, which a line of code alone doesn't.

For **why** a line exists, ask git. `git blame` shows, for each line of a file, the commit that last changed it, with the author and date. `git log -S` finds the commits that added or removed a piece of text. The practice terminal here has neither, so try them in a project of your own.

```
git blame -L 1,20 src/settings/limits.js
git log -S "couponDays"
git show 4f2a9c1
```

`-L 1,20` limits blame to those lines, and `git show` prints one commit with its message and changes. The name in `blame` is who last touched the line, maybe to reformat it, so read the commit before you ask them about it.

@quiz A comment says `// coupons last 30 days`, and the setting says `couponDays: 3`. What do you do?
- Trust the comment, since a person wrote it to explain | People change code and forget the comment above it. Nothing checks a comment.
- Change the number to 30 straight away | It might be a typo, or a deliberate change after abuse. You don't know yet.
+ Treat the code as what happens now, and check the history or ask what's intended | Right. The code tells you the behaviour. Only people and history can tell you the intention.
- Delete both and ask later | Removing what you don't understand creates a second bug.

@end

## Change one behaviour

While reading, you'll meet code you'd have written differently. Leave it. If you rewrite while you're still learning, you can't tell whether a new bug was there before or came from you, and your change becomes too big to review.

@web react A loan due today shows as late
This is a small library app you haven't seen, written with React, where tags such as `<li>` inside the JavaScript describe what goes on screen. You don't need to know React for this. The librarian says: "A book due **today** shows as **Late**. It should only be late from tomorrow." Find every place the screen is affected, and make the smallest change that fixes the cause.
== file src/App.jsx
import LoanList from './components/LoanList.jsx';
import Summary from './components/Summary.jsx';
import { loans, today } from './data.js';

export default function App() {
  return (
    <main>
      <h1>Loans</h1>
      <Summary loans={loans} today={today} />
      <LoanList loans={loans} today={today} />
    </main>
  );
}
== file src/components/LoanList.jsx
import LoanRow from './LoanRow.jsx';

export default function LoanList({ loans, today }) {
  return (
    <ul>
      {loans.map((loan) => (
        <LoanRow key={loan.id} loan={loan} today={today} />
      ))}
    </ul>
  );
}
== file src/components/LoanRow.jsx
import { isLate } from '../lib/loans.js';

export default function LoanRow({ loan, today }) {
  return (
    <li>
      {loan.title}, due {loan.due}
      {isLate(loan, today) && <strong> Late</strong>}
    </li>
  );
}
== file src/components/Summary.jsx
import { countLate } from '../lib/loans.js';

export default function Summary({ loans, today }) {
  return <p>{countLate(loans, today)} late</p>;
}
== file src/lib/loans.js
// Dates are text such as "2026-03-09", so comparing them as text puts them in date order.
export function isLate(loan, today) {
  return !loan.returned && loan.due <= today;
}

export function countLate(loans, today) {
  return loans.filter((loan) => isLate(loan, today)).length;
}
== lock src/data.js
export const today = '2026-03-09';

export const loans = [
  { id: 1, title: 'Tide Tables', due: '2026-03-08', returned: false },
  { id: 2, title: 'Night Trains', due: '2026-03-09', returned: false },
  { id: 3, title: 'Clay and Fire', due: '2026-03-01', returned: true },
  { id: 4, title: 'Small Gardens', due: '2026-03-20', returned: false },
];
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/lib/loans.js
// Dates are text such as "2026-03-09", so comparing them as text puts them in date order.
export function isLate(loan, today) {
  return !loan.returned && loan.due < today;
}

export function countLate(loans, today) {
  return loans.filter((loan) => isLate(loan, today)).length;
}
== wrong src/components/LoanRow.jsx | patching the place where the word appears, not the rule that two places share
export default function LoanRow({ loan, today }) {
  return (
    <li>
      {loan.title}, due {loan.due}
      {!loan.returned && loan.due < today && <strong> Late</strong>}
    </li>
  );
}
== also src/lib/loans.js
export function isLate(loan, today) {
  return !loan.returned && loan.due <= today;
}

export function countLate(loans, today) {
  return loans.filter((loan) => isLate(loan, today)).length;
}
== wrong src/lib/loans.js | rewriting the rule without reading what it already handled
export function isLate(loan, today) {
  return loan.due < today;
}

export function countLate(loans, today) {
  return loans.filter((loan) => isLate(loan, today)).length;
}
== tests
test('a book due today is not marked Late', () => {
  expect(screen.getByText(/Night Trains/)).not.toHaveTextContent('Late');
});
test('an unreturned book due yesterday is still Late', () => {
  expect(screen.getByText(/Tide Tables/)).toHaveTextContent('Late');
});
test('a returned book is never Late', () => {
  expect(screen.getByText(/Clay and Fire/)).not.toHaveTextContent('Late');
});
test('the summary counts 1 late book', () => {
  expect(screen.getByText(/^\d+ late$/)).toHaveTextContent('1 late');
});
== hint
Search the files for the word `Late`. Then follow the function that decides it.
== hint
Who else calls that function? The summary at the top has to agree with the rows.
== hint
In `src/lib/loans.js`, a book due today passes `<=`. Change that one comparison.
== why
Two parts of the screen share one rule. Fixing the rule keeps them agreeing, and the change is one character, which anyone can review.
@end

@code js Who runs, and in what order?
When you trace code, you're listing calls. `calls` says what each function calls, in order. Return every function name in the order it **starts** running, beginning at `start`. A function runs the calls inside it completely, one by one, before its caller moves on. The same function may be listed twice. This map has no loops.
== starter
function callOrder(calls, start) {
  return [start, ...(calls[start] || [])];
}
== solution
function callOrder(calls, start) {
  const order = [start];
  for (const next of calls[start] || []) {
    order.push(...callOrder(calls, next));
  }
  return order;
}
== tests
const app = { checkout: ["validate", "charge", "email"], validate: ["findStock"], charge: ["log"], email: ["render", "log"] };
check("a function that calls nothing", callOrder(app, "log"), ["log"]);
check("one level", callOrder(app, "charge"), ["charge", "log"]);
check("goes all the way down before moving on", callOrder(app, "checkout"), ["checkout", "validate", "findStock", "charge", "log", "email", "render", "log"]);
== wrong
function callOrder(calls, start) {
  const order = [];
  const waiting = [start];
  while (waiting.length > 0) {
    const name = waiting.shift();
    order.push(name);
    waiting.push(...(calls[name] || []));
  }
  return order;
}
== hint
The answer for `checkout` is `checkout`, then the whole answer for `validate`, then the whole answer for `charge`, and so on.
== hint
Let `callOrder` call itself for each name in `calls[start]`, and add what it returns.
== why
Your function calling itself is called **recursion**, and it mirrors how the calls run. Reading a chain of code goes the same way: follow one call to the bottom, come back, take the next.
@end

@open Pick a part of any program you've written or used, such as "what happens when I press Send". Explain its path to someone joining tomorrow, in five sentences or fewer. Say what you aren't sure of.
== model
"Pressing Send calls `sendMessage` in `chat/Composer.jsx`, which refuses empty text. It posts to `/api/messages`, handled in `server/messages.js`. The handler checks that you belong to the room, saves a row in `messages`, then pushes it to everyone connected. If you're looking at delivery bugs, start at that push. I'm not sure what happens to people who are offline: I found no retry, and I mean to ask."
== rubric
- Starts from something the reader can see or do
- Names real files or functions in the order they run
- Stays with one path, not a tour of every folder
- Says plainly what you don't know yet
@end

@ask
? How long should I search before asking someone?
Set a limit, such as half an hour. Then ask with what you found: "The message comes from `coupon.js`, but I can't see where the limit is meant to come from." That takes them a minute to answer.
? Should I draw diagrams?
A list of files in call order, with one line each, is often enough. Draw when several paths meet.
? What if the project has no README or tests?
Write the README notes as you learn how to run it. It's a useful first change, and the next person will need it.
@end

@card Where do you start reading an unfamiliar project? :: Run it, pick something visible such as a button's text or an error, search for it, and follow the calls.
@card What do <code>git blame</code> and reading the commit give you that the code can't? :: Who last changed a line, when, and why.
