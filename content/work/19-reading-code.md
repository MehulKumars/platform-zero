---
title: Reading other people's code
goal: Find the code behind a behaviour in a project you've never seen.
min: 20
v: 2
needs: work/files, work/debugging
---
Your first week somewhere, you're handed a project with four hundred files and one sentence: "Customers say the coupon message is wrong." Nobody expects you to know the code. They expect you to find the right twenty lines.

@pic One place matters
<svg viewBox="0 0 460 200">
<rect class="box" x="10" y="10" width="440" height="180" rx="10"/>
<text class="start soft" x="26" y="38">400 files</text>
<rect class="box" x="26" y="52" width="60" height="30" rx="4"/><rect class="box" x="96" y="52" width="60" height="30" rx="4"/><rect class="box" x="166" y="52" width="60" height="30" rx="4"/><rect class="box" x="236" y="52" width="60" height="30" rx="4"/><rect class="box" x="306" y="52" width="60" height="30" rx="4"/><rect class="box" x="376" y="52" width="60" height="30" rx="4"/>
<rect class="box" x="26" y="92" width="60" height="30" rx="4"/><rect class="box" x="96" y="92" width="60" height="30" rx="4"/><rect class="mark" x="166" y="92" width="60" height="30" rx="4"/><rect class="box" x="236" y="92" width="60" height="30" rx="4"/><rect class="box" x="306" y="92" width="60" height="30" rx="4"/><rect class="box" x="376" y="92" width="60" height="30" rx="4"/>
<text x="230" y="158">You need about twenty lines.</text>
</svg>
== alt
Twelve file boxes standing for four hundred. One of them is highlighted.
@end

@quiz Where do you start?
- Open the first file in the list and read downwards | Files are listed by name, which says nothing about what runs.
+ Run the program, see the message, and search the project for its text | Right. Start from something you can see and walk towards the code that causes it.
- Read the folder that sounds most important | You could spend two days and still not know what makes the message.
@end

## Run it first

Read the **README**, the file at the top of a project that says what it is and how to run it. Then run it. If it has tests, run them too, so you know what works before you touch anything.

Then look for the **entry points**: the places where outside events arrive. For a website that's often a list of **routes**, the addresses the server answers. For a tool you run by typing, it's the code that reads what you typed.

@word README :: The file at the top of a project that says what it is and how to run it.
@word entry point, entry points :: A place where a program starts, or where an outside event comes in.

@pic From the outside inwards
<svg viewBox="0 0 460 228">
<rect class="box" x="10" y="14" width="160" height="50" rx="8"/><text x="90" y="44">a visitor</text>
<rect class="mark" x="280" y="14" width="170" height="50" rx="8"/><text x="365" y="44">entry point</text>
<path d="M170 39h99"/><path class="solid" d="M269 32l11 7-11 7z"/>
<rect class="box" x="280" y="96" width="170" height="50" rx="8"/><text x="365" y="126">the logic</text>
<rect class="main" x="280" y="176" width="170" height="40" rx="8"/><text x="365" y="202">the data</text>
<path d="M365 64v21"/><path class="solid" d="M358 85l7 11 7-11z"/>
<path d="M365 146v19"/><path class="solid" d="M358 165l7 11 7-11z"/>
<text class="soft" x="140" y="126">start where</text>
<text class="soft" x="140" y="150">events arrive</text>
</svg>
== alt
A visitor reaches an entry point. From there the code goes to the logic and then to the data.
@end

@quiz The project won't run on your computer, and the README is two years old. What now?
+ Ask for help with the exact error, then fix the README | Right. You learn how it runs, and the next person has it written down.
- Read the code without running it | Possible, but you can't check any guess you make.
- Change code until it starts | You'd be changing things you don't understand yet.
@end

## Follow the words

Pick something visible: a button's text, an error, an address. Search the whole project for that exact thing. `grep -r "words" folder` searches every file in a folder and prints each matching line with the file's name.

Often the first hit isn't the answer. Screen text is commonly kept in one file under a short **key**, and the code uses the key. Then you search again, for the key.

@pic Two or three searches
<svg viewBox="0 0 460 250">
<rect class="box" x="60" y="10" width="340" height="56" rx="8"/><text x="230" y="34">words on screen</text><text class="soft code" x="230" y="56">This code has expired</text>
<path d="M230 66v26"/><path class="solid" d="M223 92l7 11 7-11z"/>
<rect class="main" x="60" y="103" width="340" height="56" rx="8"/><text x="230" y="127">a short key</text><text class="soft code" x="230" y="149">couponOld</text>
<path d="M230 159v26"/><path class="solid" d="M223 185l7 11 7-11z"/>
<rect class="mark" x="60" y="196" width="340" height="44" rx="8"/><text x="230" y="224">the code that uses the key</text>
</svg>
== alt
From words on screen to a key, and from the key to the code that uses it.
@end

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

## Follow the chain

From a hit, ask two things: what calls this, and what does this call? A **database** is a program that stores records. Stop when you reach the data being read or changed, or the decision that causes the behaviour.

Your editor helps. **Go to definition** jumps from a name to where it's made. **Find references** lists every place that uses it. Once you're on a name, both beat a text search, because they don't mix up two things spelled alike.

@walk jsx From a button label to the database
The bug report says: "Cancel order does nothing." The excerpts below are JavaScript from five files. Read them for names, not for syntax.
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

@order text A click on "Cancel order" does something. Put the hops in the order you'd find them.
== lines
The button's text on the screen.
The function the click calls.
The address that function sends a request to.
The server's route for that address.
The line that changes the database.
== why
Each hop gives you the name to look for next. Write the path down as you go, with your open questions.
@end

## Ask why, then change little

**Tests** are worked examples you can run. A test called "rejects a coupon older than 3 days" says the rule is deliberate.

For why a line exists, ask git. `git blame` shows the commit that last changed each line. `git log -S` finds commits that added or removed some text. The practice terminal has neither, so try them in your own project.

@anatomy text Asking git about a line
git blame -L 1,20 limits.js
== part git blame :: Who and when | Each line's last commit.
== part -L 1,20 :: Which lines | Lines 1 to 20 only.
== part limits.js :: Which file | The file you're reading.
@end

Then run `git show` with the commit's id to read its message. The name in `blame` may only have reformatted the line, so read the commit before you ask them.

@quiz A comment says `// coupons last 30 days`, and the setting says `couponDays: 3`. What do you do?
- Trust the comment, since a person wrote it to explain | People change code and forget the comment above it. Nothing checks a comment.
- Change the number to 30 straight away | It might be a typo, or a deliberate change after abuse. You don't know yet.
+ Treat the code as what happens now, and check the history or ask what's intended | Right. The code tells you the behaviour. Only people and history can tell you the intention.
- Delete both and ask later | Removing what you don't understand creates a second bug.

@end

## Change one behaviour

While reading, you'll meet code you'd have written differently. Leave it. If you rewrite while you're still learning, you can't tell whether a new bug was there before, and your change becomes too big to review.

@pic Change the cause, leave the rest
<svg viewBox="0 0 460 170">
<text x="115" y="24">A rewrite</text><text x="345" y="24">A small fix</text>
<rect class="bad" x="20" y="40" width="190" height="22" rx="4"/><rect class="bad" x="20" y="68" width="190" height="22" rx="4"/><rect class="bad" x="20" y="96" width="190" height="22" rx="4"/><rect class="bad" x="20" y="124" width="190" height="22" rx="4"/>
<rect class="box" x="250" y="40" width="190" height="22" rx="4"/><rect class="box" x="250" y="68" width="190" height="22" rx="4"/><rect class="good" x="250" y="96" width="190" height="22" rx="4"/><rect class="box" x="250" y="124" width="190" height="22" rx="4"/>
</svg>
== alt
On the left every line has changed. On the right only one line has.
@end

@web react A loan due today shows as late
This is a small library app you haven't seen, written with React, where the `<li>` marks inside the JavaScript describe what goes on screen. You don't need to know React for this. The librarian says: "A book due **today** shows as **Late**. It should only be late from tomorrow." Find every place the screen is affected, and make the smallest change that fixes the cause.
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
Set a limit, such as half an hour. Then ask with what you found: "The message comes from `coupon.js`, but I can't see where the limit should come from." That takes them a minute to answer.
? What if the project has no README or tests?
Write notes as you learn how to run it. It's a useful first change.
@end

@card Where do you start reading an unfamiliar project? :: Run it, pick something visible such as a button's text, search for it, and follow the calls.
@card What do <code>git blame</code> and reading the commit give you that the code can't? :: Who last changed a line, when and why.
