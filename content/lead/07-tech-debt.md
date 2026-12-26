---
title: Debts worth paying
goal: Find the messy code that costs the most, and argue for fixing it.
min: 20
v: 2
needs: lead/changing-old-code
---
A gym's booking app gets two requests that sound the same size. "Add a yoga category" takes an afternoon. "Add a half price for students" takes six days and breaks refunds on the way.

@pic Two requests that sounded alike
<svg viewBox="0 0 460 120">
  <text class="start" x="10" y="22">add a yoga category</text>
  <rect class="good" x="10" y="30" width="44" height="30" rx="6"/>
  <text class="start" x="64" y="50">half a day</text>
  <text class="start" x="10" y="84">add a student price</text>
  <rect class="bad" x="10" y="92" width="430" height="28" rx="6"/>
  <text x="225" y="111">six days</text>
</svg>
== alt
A short bar for the yoga category, half a day, and a very long bar for the student price, six days.
@end

@quiz What's the likeliest difference between the two?
- The developer was slower that week | Possible once. When the same area is slow every time, look at the code.
+ The price is worked out in several places that don't agree | Right. A new kind of price has to be added to every one, and each has its own habits.
- Prices are harder than categories in every app | Not by nature. In code with one place for prices, a student rate is a small change.
- The team has no tool for discounts | A tool wouldn't find the four places that already calculate money.
@end

## A cost on every change

Ines, the product manager, sees only that prices are "slow". The team calls it **technical debt**: a problem inside the code that makes each new change cost more than it should.

@word technical debt, tech debt :: Something wrong inside a program that users may not see, and that makes every later change slower or riskier.

@word ~interest :: The extra time a debt costs each time you work near it.

@pic The same change, with and without the debt
<svg viewBox="0 0 460 150">
  <text class="start" x="10" y="24">tidy pricing</text>
  <rect class="main" x="10" y="34" width="140" height="36" rx="6"/>
  <text x="80" y="57">2 days</text>
  <text class="start" x="10" y="100">today's pricing</text>
  <rect class="main" x="10" y="110" width="140" height="36" rx="6"/>
  <text x="80" y="133">2 days</text>
  <rect class="bad" x="156" y="110" width="290" height="36" rx="6"/>
  <text x="301" y="133">4 more: interest</text>
</svg>
== alt
With tidy code a change takes 2 days. Today the same change takes 2 days of work plus 4 days of interest.
@end

Fixing it is a one-time cost. Interest comes back with every price change, and stops only when you fix it or stop changing prices.

Not everything you dislike is debt. A **bug** is wrong behaviour that someone can see now. A style you wouldn't have chosen, which slows nobody, is taste.

@sort Debt, bug or taste?
== buckets
Debt
Bug
Taste
== items
1 Prices are calculated in four files, each a little differently | Users may see nothing yet, and every price change pays for it.
2 A cancelled class is still charged | Wrong behaviour today. It goes in the bug list and gets fixed for its own sake.
3 Some files use arrow functions and some don't | It costs nobody time to change either kind.
1 Releasing needs twelve steps typed by hand, in order | No user sees it, and every release pays in time and mistakes.
3 A folder is organised by feature, and you'd have done it by type | A different choice, not a slower one.
== why
The test for debt is a sentence with a cost in it: "Because of this, each time we X, we lose Y." If you can't finish that sentence, it's probably taste.
@end

## Find where it costs most

A large codebase has ugly code everywhere. You can't fix it all, and you shouldn't try. Interest is charged only where you work.

@pic Two questions place any piece of code
<svg viewBox="0 0 460 210">
  <text x="140" y="22">rarely changed</text>
  <text x="350" y="22">changed often</text>
  <rect class="box" x="40" y="34" width="200" height="76" rx="8"/>
  <text x="140" y="78">leave it</text>
  <rect class="mark" x="250" y="34" width="200" height="76" rx="8"/>
  <text x="350" y="78">fix this first</text>
  <rect class="box" x="40" y="120" width="200" height="76" rx="8"/>
  <text x="140" y="164">fine</text>
  <rect class="box" x="250" y="120" width="200" height="76" rx="8"/>
  <text x="350" y="164">keep it that way</text>
  <text class="soft" x="18" y="76">bad</text>
  <text class="soft" x="18" y="162">ok</text>
</svg>
== alt
A grid of four. Bad code that changes often is fixed first. Bad code that rarely changes is left alone. Good code that changes often is kept good.
@end

You don't have to guess which files change. Git remembers. On your own machine, this lists every file touched in the last six months, with how often:

```sh
git log --since="6 months ago" --name-only --format= | sort | uniq -c | sort -rn | head
```

Then count how often each of those files appears in a bug fix. A file that's high on both lists is where your time goes.

@code js Rank the trouble spots
Each file has a `name`, a number of `changes` and a number of bug `fixes`. Write `hotspots(files, n)`: the names of the `n` files with the biggest `changes * fixes`, biggest first. Leave out files where that's 0. Don't reorder the list you were given.
== starter
function hotspots(files, n) {
  return files.map((f) => f.name);
}
== solution
function hotspots(files, n) {
  return files
    .filter((f) => f.changes * f.fixes > 0)
    .toSorted((a, b) => b.changes * b.fixes - a.changes * a.fixes)
    .slice(0, n)
    .map((f) => f.name);
}
== tests
const files = [
  { name: "emails.js", changes: 40, fixes: 1 },
  { name: "old-report.js", changes: 1, fixes: 9 },
  { name: "price.js", changes: 30, fixes: 12 },
  { name: "logo.js", changes: 5, fixes: 0 },
  { name: "booking.js", changes: 25, fixes: 4 },
];
check("the two worst, worst first", hotspots(files, 2), ["price.js", "booking.js"]);
check("untroubled files are left out", hotspots(files, 10), ["price.js", "booking.js", "emails.js", "old-report.js"]);
check("the list you were given is unchanged", files[0].name, "emails.js");
== wrong
function hotspots(files, n) {
  return files.toSorted((a, b) => b.fixes - a.fixes).slice(0, n).map((f) => f.name);
}
== wrong
function hotspots(files, n) {
  files.sort((a, b) => b.changes * b.fixes - a.changes * a.fixes);
  return files.filter((f) => f.changes * f.fixes > 0).slice(0, n).map((f) => f.name);
}
== hint
Filter out the zeros, sort by the product, take the first `n`, then keep the names.
== hint
`toSorted` gives a new array. `sort` changes the one you were given.
== why
`old-report.js` has many fixes and almost never changes, so it lands at the bottom. The score is rough. It points at where to look, and you still have to read the file.
@end

## Say it in their terms

"The pricing code has bad cohesion" gives Ines nothing to decide with. She decides with days, broken things, money and dates. Bring those.

@rule A debt note has four lines
1. **What hurts:** "The last 3 price changes each took about a week, and 2 of them broke refunds."
2. **What's coming:** "Sales has family passes planned for spring."
3. **What we'd do:** "Put all price rules in one place, pinned by tests first. About 6 days."
4. **If we don't:** "Family passes take over a week, with the same risk to refunds."
@end

Use numbers you can show: tickets, commits, incident notes. If you're estimating, say so. A made up figure that gets checked costs you the next three requests.

@chat Ines asks why pricing needs "cleaning"
Family passes are due in spring. Get agreement to fix pricing without stopping everything else.
== goal
5
== script
[a] Ines: You want six days to change nothing a customer can see? Why would I agree?
> The code is a mess and it's embarrassing. -> taste (-2) She has no reason to share your feelings about code.
> The last three price changes took about a week each and broke refunds twice. Family passes are the next one. -> why (2) Past cost, shown, and tied to something she wants.
> Every good team pays down tech debt. -> taste (-1) A general rule, with nothing about her product in it.
[why] Ines: Refunds again would be bad. But I can't lose six days right now.
> Then it's the full six days later, or never. -> stuck (-1) You've made it all or nothing.
> We can split it. Two days now: tests and one shared price rule for classes. Passes get built on that. -> split (3) A smaller piece that pays for itself on work she already wants.
> OK, forget it. -> gave (-2) The cost doesn't go away because you stop mentioning it.
[split] Ines: And how will I know it was worth it?
> You'll feel it. -> vague (-1) She can't report a feeling.
> Family passes: I'd estimate 3 days with this done, 7 without. We'll compare, and I'll tell you if I was wrong. -> good (2) A claim that can be checked.
[taste] Ines: Let's talk about it next quarter.
END Nothing changes. She never heard what it costs her.
[stuck] Ines: Later, then.
END "Later" has no date.
[gave] Ines: Great.
END Family passes take eight days, and refunds break.
[vague] Ines: Two days, then. But I'm not sure what I bought.
END You got the time. The next request will be harder.
[good] Ines: Two days. Put the estimate in the ticket.
END The work is agreed, small, and will be judged by a number you both wrote down.
== debrief
Lead with what it has cost, connect it to what's planned, offer a slice, and say how you'll check.
@end

## Pay it on the way past

The cheapest moment to fix a piece of code is while you're already working in it. You're reading it anyway, and you'll test it anyway.

@flow One feature, with a little repayment
== between You | Pricing code | Main branch
== steps
1 > 2 pin today's prices with tests
1 > 2 move the class price into one place
2 > 3 release: nothing a user sees has changed
1 > 2 add the student price
2 > 3 release: the feature
== note
The tidying is part of the feature's estimate.
@end

Keep the repayment in proportion: what this feature touches, and no more. Some debts are too big for that, such as moving off a library that's no longer maintained. Those need their own plan, owner and date.

@quiz You're adding a field to the class signup form. You notice the whole form file is messy, and so are eleven other forms. What do you do?
- Rewrite all twelve forms in the same pull request | The reviewer can't find your field in it, and eleven forms you didn't need are now at risk.
+ Tidy the part of this form that your field touches, and write down the rest | Right. The repayment rides with work that passes by, and the note keeps the rest visible.
- Add the field and say nothing | Fine for today, and the next person learns nothing.
- Refuse to add it until the forms are cleaned | The team can't ship, over a cost you haven't shown.
@end

## Leave some of it alone

Old, ugly code that works and never changes costs almost nothing. Touching it risks breaking it, and earns nothing back.

@pic Three things that move a debt up the list
<svg viewBox="0 0 460 112">
  <rect class="main" x="10" y="10" width="140" height="60" rx="8"/>
  <text x="80" y="45">you work there</text>
  <rect class="main" x="160" y="10" width="140" height="60" rx="8"/>
  <text x="230" y="45">it breaks badly</text>
  <rect class="main" x="310" y="10" width="140" height="60" rx="8"/>
  <text x="380" y="45">a date is coming</text>
  <text class="soft" x="230" y="100">none of the three: leave it</text>
</svg>
== alt
Three reasons to fix a debt: you often work there, it breaks badly, or a date is coming. With none of them, leave it.
@end

@sort Fix now, fix in passing, or leave?
== buckets
Fix now
In passing
Leave
== items
1 Refund code with no tests broke twice this month | It's costing money now. It gets its own time.
2 The class list is confusing, and you'll add a filter to it next week | Tidy what the filter touches, as part of that work.
3 A script that ran the 2019 data import, never run again | Delete it if you're sure, or leave it. Don't polish it.
3 The invoice layout code is tangled, and hasn't changed in three years | No work goes there, so no interest is charged.
1 A payment library stops getting security fixes next month | A date is coming whether you touch the code or not.
== why
Three things move an item up: how often you work there, how badly it breaks, and whether a date forces you.
@end

@open Write a debt note for this: deploying the gym app means copying files to the server by hand. It takes 40 minutes, twice a week. Last month a missed file took bookings down for an hour.
== model
"**What hurts:** releases are by hand, about 80 minutes a week, and a missed file took bookings down for an hour last month. **What's coming:** the spring timetable means releasing more often. **What we'd do:** a script that releases from the main branch, about 2 days. **If we don't:** we keep losing over an hour a week, and can expect another missed file. I'll time the first three releases afterwards."
== rubric
- Says what it costs now, with numbers from the case
- Links it to something coming
- Proposes a piece of work with a size
- Says what happens if nobody acts
- Has no jargon that a manager would need explained
@end

@ask
? Should a team reserve a fixed share of time for debt?
Some do, and it protects work that has no champion. The risk is that the time goes to whatever is fun. Ask for each item to have the same four lines either way.
? Is it wrong to take on debt on purpose?
No. Shipping a rough version before a fair can be right. Write down what you skipped and when you'll return, so it's a choice.
? How do I know an estimate like "3 days or 7" is honest?
You don't, fully. Give a range, say what it's based on, and report how it turned out. That record is what makes the next one believable.
@end

@card What is the interest on technical debt? :: The extra time or risk it adds to each change near it.
@card Which messy code do you fix first? :: Code that's changed often and breaks often.
@card How do you argue for fixing a debt? :: What it has cost, what's coming, what you'd do and how big, and what happens if not.
