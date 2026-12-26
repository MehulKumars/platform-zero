---
title: Changing old code
goal: Change code that nobody understands, without breaking it.
min: 20
v: 2
needs: js/array-methods, work/testing, sql/tables, web/how-the-web
---
You've inherited a courier company's price function. Its author left long ago and there are no tests. Marta, who runs sales, wants members to get free delivery, and she wants it on Friday.

```js
function price(parcel) {
  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.from === 'shop') p -= 1;
  if (parcel.zone === 'island') p *= 2;
  else if (p > 20) p = 20;
  return p;
}
```

@quiz What do you do first?
- Rewrite it cleanly, then add Marta's rule | The clean version will differ somewhere you haven't noticed, and you'll have no way to tell where.
+ Write down what it returns today for a spread of parcels | Right. Then you can change it and see at once if anything else moved.
- Add Marta's rule at the bottom and try one member parcel | The bottom of the function is after the island doubling and the cap. One parcel can't show what you disturbed.
- Ask who wrote it, and wait | Worth asking around, but the person has gone and Friday hasn't.
@end

## Pin down what it does

You don't know what this function **should** do. You can find out exactly what it **does**, by running it.

@predict js The same heavy parcel, to the city and to an island
function price(parcel) {
  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.from === 'shop') p -= 1;
  if (parcel.zone === 'island') p *= 2;
  else if (p > 20) p = 20;
  return p;
}
console.log(price({ kg: 20, zone: 'city' }));
console.log(price({ kg: 20, zone: 'island' }));
== options
20\n62
20\n40
31\n62
== output
20
62
== why
Both work out to 31 first. The city parcel is cut down to 20. The island parcel is doubled and never capped, because the cap sits in the `else`.
@end

Is that a bug? Maybe. Island customers may have been paying it for years, under a contract you've never seen. Ask someone, but don't quietly "fix" it inside another change.

@word pinning test, pinning tests :: A test that records what code does today, right or wrong, so you notice when a change moves it. Also called a characterization test.

### Choose inputs that reach every line

@pic Each parcel is there to reach one rule
<svg viewBox="0 0 460 216">
  <rect class="box" x="10" y="10" width="200" height="40" rx="8"/>
  <text x="110" y="35">1 kg, city</text>
  <rect class="box" x="10" y="62" width="200" height="40" rx="8"/>
  <text x="110" y="87">3 kg, city</text>
  <rect class="box" x="10" y="114" width="200" height="40" rx="8"/>
  <text x="110" y="139">1 kg, shop</text>
  <rect class="box" x="10" y="166" width="200" height="40" rx="8"/>
  <text x="110" y="191">20 kg, island</text>
  <path d="M216 30h38M216 82h38M216 134h38M216 186h38"/>
  <text class="start" x="262" y="35">the starting price</text>
  <text class="start" x="262" y="87">the weight charge</text>
  <text class="start" x="262" y="139">the shop discount</text>
  <text class="start" x="262" y="191">island, not capped</text>
</svg>
== alt
Four sample parcels, each paired with the rule it reaches: starting price, weight charge, shop discount and island doubling.
@end

Add the edges too: exactly 2 kg, and a heavy city parcel that hits the cap. Real parcels copied from last month's orders are even better, because they include shapes you wouldn't invent.

@code js Compare old with new
Write `differences(oldFn, newFn, inputs)`. For each input, compare `oldFn(input)` with `newFn(input)`. It returns one `{ input, was, now }` for every input where the two functions give different results, in the order of `inputs`.
== starter
function differences(oldFn, newFn, inputs) {
  return [];
}
== solution
function differences(oldFn, newFn, inputs) {
  const found = [];
  for (const input of inputs) {
    const was = oldFn(input);
    const now = newFn(input);
    if (was !== now) found.push({ input, was, now });
  }
  return found;
}
== tests
const double = (n) => n * 2;
const capped = (n) => Math.min(n * 2, 10);
check("same behaviour, nothing reported", differences(double, double, [1, 2, 3]), []);
check("every difference, with both values", differences(double, capped, [2, 6, 3, 9]), [{ input: 6, was: 12, now: 10 }, { input: 9, was: 18, now: 10 }]);
check("no inputs", differences(double, capped, []), []);
== wrong
function differences(oldFn, newFn, inputs) {
  for (const input of inputs) {
    if (oldFn(input) !== newFn(input)) return [{ input, was: oldFn(input), now: newFn(input) }];
  }
  return [];
}
== hint
Loop over `inputs`, call both functions on each one, and keep the ones that don't match.
== why
This is the tool for the whole job. Run it over thousands of real parcels, and the list of differences should hold only the ones you meant to make.
@end

## Change in small steps

A **small step** is a change after which everything still works and the pinning tests still pass. Commit it, then take the next one.

@walk text Three commits instead of one
How Marta's rule goes in.
== step
| row Commits: add pinning tests
The first commit changes no behaviour at all. It only records it.
== step
| row Commits: add pinning tests | name the island check
Tidy just enough to make room: give `parcel.zone === 'island'` a name, such as `isIsland`. Run the tests. Same results.
== step
| row Commits: add pinning tests | name the island check | free delivery for members
| ask: A test for a city parcel without membership now fails. What does that tell you? :: The new rule touched someone it shouldn't have | The test is out of date | Members and others need one shared price
Now the one commit that changes behaviour, with its own new test. It's a few lines, so a reviewer can really read it.
== step
| if = something breaks next week
| then = undo one small commit
Because tidying and new behaviour are separate, you can take back the rule and keep the rest.
@end

@code js Add the rule, move nothing else
Members pay `0` for a parcel of 5 kg or less, unless it goes to an island. A member has `member: true`. Everyone else must pay exactly what they pay today.
== starter
function price(parcel) {
  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.from === 'shop') p -= 1;
  if (parcel.zone === 'island') p *= 2;
  else if (p > 20) p = 20;
  return p;
}
== solution
function price(parcel) {
  const isIsland = parcel.zone === 'island';
  if (parcel.member && parcel.kg <= 5 && !isIsland) return 0;

  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.from === 'shop') p -= 1;
  if (isIsland) p *= 2;
  else if (p > 20) p = 20;
  return p;
}
== tests
check("a light city parcel, as before", price({ kg: 1, zone: 'city' }), 4);
check("weight charge, as before", price({ kg: 4, zone: 'city' }), 7);
check("cap, as before", price({ kg: 20, zone: 'city' }), 20);
check("islands aren't capped, as before", price({ kg: 20, zone: 'island' }), 62);
check("shop discount before doubling, as before", price({ kg: 1, zone: 'island', from: 'shop' }), 6);
check("a member with 5 kg pays nothing", price({ kg: 5, zone: 'city', member: true }), 0);
check("a member over 5 kg pays as before", price({ kg: 6, zone: 'city', member: true }), 10);
check("a member on an island pays as before", price({ kg: 1, zone: 'island', member: true }), 8);
== wrong
function price(parcel) {
  if (parcel.member && parcel.kg <= 5) return 0;
  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.from === 'shop') p -= 1;
  if (parcel.zone === 'island') p *= 2;
  else if (p > 20) p = 20;
  return p;
}
== wrong
function price(parcel) {
  if (parcel.member && parcel.kg <= 5 && parcel.zone !== 'island') return 0;
  let p = 4;
  if (parcel.kg > 2) p += (parcel.kg - 2) * 1.5;
  if (parcel.zone === 'island') p *= 2;
  if (parcel.from === 'shop') p -= 1;
  return Math.min(p, 20);
}
== hint
The new rule can answer on its own, before any of the old arithmetic runs.
== hint
Three things must all be true: a member, 5 kg or less, and not an island.
== why
An early `return` leaves every old line as it was. The five "as before" checks are your pinning tests.
@end

## Move callers over one by one

Some changes are too big to add as a few lines. You write `newPrice` beside `price` and move the places that call it, one at a time.

@flow A switch decides which code answers
== between Checkout | Switch | Old price | New price
== steps
1 > 2 price this parcel
2 > 3 switch off: ask the old one
2 > 4 switch on: ask the new one
== note
Turning the switch off brings the old behaviour back, with no new release.
@end

A **switch** (often called a feature flag) is a setting you can change while the program runs. Turn it on for the quote page first, watch it for a few days, then checkout, then invoices.

Before any customer sees the new answer, you can run **both**: return the old result, and log every parcel where the new one differs. That's your `differences` running on live traffic. Do this only with code that just calculates, or you'll charge twice.

@quiz The new price has been on for the quote page for a week. Checkout still uses the old one. A customer is quoted 12 and charged 14. What went wrong in the plan?
- The switch should have been removed already | Removing it wouldn't make the two answers agree.
+ Two places that must agree were moved at different times | Right. Some callers can't move alone. The quote and the charge have to switch together.
- Feature flags don't work for prices | They do, as long as you group the callers that have to match.
@end

And give the switch an end date. When everything is on the new code, delete the old function and the switch. Two price functions are worse than one bad one.

## Change a database column safely

Marta's next request needs the column `address` renamed to `delivery_address`. While a new release goes out, old and new copies of the program often run side by side. A straight rename breaks the old copies at once.

@word expand and contract :: Changing something shared in three moves: add the new form beside the old, move everyone over, then remove the old.

@pic Both columns exist in the middle
<svg viewBox="0 0 460 150">
  <text x="75" y="26">expand</text>
  <text x="230" y="26">move over</text>
  <text x="385" y="26">contract</text>
  <rect class="box" x="10" y="42" width="130" height="40" rx="8"/>
  <text class="code" x="75" y="67">address</text>
  <rect class="main" x="10" y="92" width="130" height="40" rx="8"/>
  <text class="soft" x="75" y="117">new, empty</text>
  <rect class="box" x="165" y="42" width="130" height="40" rx="8"/>
  <text class="code" x="230" y="67">address</text>
  <rect class="main" x="165" y="92" width="130" height="40" rx="8"/>
  <text class="soft" x="230" y="117">new, filled</text>
  <rect class="dash" x="320" y="42" width="130" height="40" rx="8"/>
  <text class="soft" x="385" y="67">removed</text>
  <rect class="main" x="320" y="92" width="130" height="40" rx="8"/>
  <text class="soft" x="385" y="117">new</text>
</svg>
== alt
Three moments. First the old column and an empty new one, then both filled, then only the new one.
@end

@order text Rename `address` without a moment of downtime
== lines
Add an empty column delivery_address.
Release code that writes to both columns and still reads address.
Copy the old rows' values into delivery_address.
Release code that reads delivery_address and still writes both.
Release code that writes only delivery_address.
Remove the address column.
== why
Copying before the program writes both would miss rows that change after they were copied. Stopping the writes to `address` comes after no running copy reads it, or an old copy would show stale addresses.
@end

That's four releases for one rename. It's worth it where downtime costs something. For an internal tool that nobody uses at night, one rename at 9 pm can be the sensible choice.

## Should you rewrite it?

After a day with this code, throwing it away will look attractive. You'd build something clean, on tools you like.

@pic Where the value goes while you wait
<svg viewBox="0 0 460 170">
  <text class="start" x="10" y="24">rewrite</text>
  <rect class="dash" x="10" y="34" width="330" height="34" rx="6"/>
  <text class="soft" x="175" y="56">nothing reaches users</text>
  <rect class="main" x="340" y="34" width="110" height="34" rx="6"/>
  <text x="395" y="56">all at once</text>
  <text class="start" x="10" y="108">piece by piece</text>
  <rect class="good" x="10" y="118" width="84" height="34" rx="6"/>
  <rect class="good" x="100" y="118" width="84" height="34" rx="6"/>
  <rect class="good" x="190" y="118" width="84" height="34" rx="6"/>
  <rect class="good" x="280" y="118" width="84" height="34" rx="6"/>
  <text x="52" y="140">live</text>
  <text x="142" y="140">live</text>
  <text x="232" y="140">live</text>
  <text x="322" y="140">live</text>
</svg>
== alt
A rewrite delivers nothing until the end. Replacing piece by piece puts something live at every step.
@end

The old code is full of answers to problems you haven't met yet, like that uncapped island price. A rewrite has to find every one of them again. Meanwhile requests keep arriving for the old system, so you change two.

A rewrite can still be right: nobody can run or release the old thing any more, or it's small enough to redo in days. Even then, try to replace it a piece at a time behind a switch.

@open A colleague, Devraj, writes: "This price code is a disgrace. Give me six weeks and I'll rewrite the whole service." Reply in a few sentences.
== model
"I agree it's hard to change. Six weeks with nothing live worries me, and we don't know all the rules in there. Could we start with pricing alone: pin today's results with a week of real parcels, write the new version beside it and compare the two behind a switch? After two weeks we'd know how many surprises there are, and can decide about the rest."
== rubric
- Agrees with what's true in the complaint
- Names a concrete risk of the big rewrite
- Offers a first piece that goes live on its own
- Says how you'll know that old and new agree
- Sets a point where you decide again
@end

@ask
? The old behaviour is clearly a bug. Should my pinning test still expect it?
Yes, while you're restructuring. Then fix it in its own change, with the test updated in the same commit, after asking who might depend on it.
? The code is too tangled to test. Now what?
Test from further out: send a whole request and record the whole response. It's slower and coarser, but it lets you make the first careful cuts that allow smaller tests.
? My manager wants the feature today. Do I still write tests first?
A few pins around the lines you'll touch can take minutes. Say what you're skipping, and why that's a risk, so the choice is shared.
@end

@card What does a pinning test record? :: What the code does today, right or wrong, so a change that moves it is noticed.
@card What are the three moves of expand and contract? :: Add the new form beside the old, move everyone over, remove the old.
@card Why keep tidying and new behaviour in separate commits? :: Each can be reviewed, checked and undone on its own.
