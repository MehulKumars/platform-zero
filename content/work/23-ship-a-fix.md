---
title: Terminus: ship a fix with a team
goal: Take a vague bug report all the way to a merged, explained fix.
min: 30
capstone: yes
---
It's Tuesday. A message arrives: *"Your discount thing is broken, it took too much off my order!!"* That's all you get.

Everything you need for this you've met already. What's new is doing it in one run, where each step hands something to the next.

@rule From report to release
1. **Understand:** what happened, and what should have happened.
2. **Locate** the code.
3. **Reproduce** it with a test that fails.
4. **Fix** the cause and see the test pass.
5. **Share** it: branch, commit, bring in others' changes, push, pull request.
6. **Review:** answer, change, merge.
7. **Tell** the people who were waiting, and check who else was hit.
@end

@why Why so many steps for a small bug
The code change here is a few lines. Most of the risk is in the hand-offs: a rule misheard, a teammate's work overwritten, affected customers forgotten. Each step leaves something another person can check.
@end

## Understand

@chat Find out what happened
You're talking to Priya from support, who can ask the customer. Get enough to reproduce the bug.
== goal
4
== script
[a] Priya: A customer says the discount took too much off. Can you look?
> Which customer, and could you send me the order number? -> order (2) With an order number, you can see exactly what happened.
> It works for me. -> shut (-2) That ends the conversation, and the bug is still there.
> I'll read through the discount code. -> guess (0) You might find something. But is it *this* bug?
[order] Priya: Order 8812. They used two codes, SAVE10 and SAVE20, on a ₹1,000 order and paid ₹700.
> So it's correct: 10 plus 20 is 30 percent. -> assume (-1) Perhaps. But who decided that codes add up?
> What should it have been? Is there a rule about using two codes together? -> rule (2) You ask what's *expected* before deciding it's a bug.
[guess] Priya: Any news? The customer wrote again.
> Sorry, could you send the order number? -> order (1) Later than ideal, but now you have facts.
> Still looking. -> shut (-1) An hour gone, and nothing learned.
[rule] Priya: Marketing says codes apply one after the other: 10% off, then 20% off what's left. So ₹720, not ₹700.
> Thanks. I'll reproduce it, and message you by 4 with where we are. Can we count how many orders used two codes? -> done (2) A precise rule, a promised update, and a thought for everyone else it touched.
> Got it, thanks. -> ok (1) Good enough to start. Priya doesn't know what happens next, though.
[assume] Priya: Marketing disagrees. They say it's ₹720.
> Can you tell me their exact rule? -> rule (1) Back on track.
> The code says ₹700. -> shut (-1) The code describes what it does, not what it should do.
[shut] Priya: OK... I'll tell the customer we can't help.
END The bug stays, and support stops asking engineering.
[ok] Priya: Fingers crossed!
END You can reproduce it: ₹1,000 with 10% then 20% must be ₹720.
[done] Priya: About 40 orders this week. I'll hold my reply until you confirm. Thank you!
END You can reproduce it: ₹1,000 with 10% then 20% must be ₹720. And you know about 40 other orders.
== debrief
The third part of a bug report, what **should** have happened, is the one people forget to ask for. Here it wasn't in the code or in the customer's message.
@end

## Locate and reproduce

You have a word, "discount", and an order number. Search the project.

@term Find the code
Find the file in `shop` that works out the price with codes. Save its name: `echo name.py > answer.txt`, inside `shop`.
== setup
mkdir -p shop/src shop/web
write shop/web/banner.html "<p>Huge discount week</p>"
write shop/web/codes.html "<label>Discount code</label>"
write shop/src/codes.py "PERCENTS = {'SAVE10': 10, 'SAVE20': 20}"
write shop/src/checkout.py "from codes import PERCENTS\nfrom price import final_price\ntotal = final_price(cart_total, [PERCENTS[c] for c in entered])"
write shop/src/price.py "def final_price(price_paise, percents):\n    total = sum(percents)\n    return price_paise - price_paise * total // 100"
cd shop
== goals
You searched :: ran grep
You found the calculation :: file shop/answer.txt has price.py
== solution
grep -r "SAVE20" .
grep -r "PERCENTS" src
grep -r "final_price" src
cat src/price.py
echo price.py > answer.txt
== hint
A code name from the report is a good thing to search for: `grep -r "SAVE20" .`
== hint
That file only lists the percentages. Who uses `PERCENTS`, and what does it call?
== why
The word "discount" hits page text. The exact code name led to a table, the table to checkout, and checkout to the function that does the sum.
@end

The shop keeps money in **paise**, hundredths of a rupee, as whole numbers. So ₹1,000 is `100000`, and no decimals can drift. `//` divides and drops the remainder.

@predict py What does the current code charge for order 8812?
def final_price(price_paise, percents):
    total = sum(percents)
    return price_paise - price_paise * total // 100

print(final_price(100000, [10, 20]))
== options
70000
72000
30000
== output
70000
== why
This is the customer's ₹700, so you've reproduced the report and found the right function.
== step 2
| total = 30
The percentages are added together first: that's the fault.
== step 3 5
| out: 70000
One discount of 30% on the full price. The rule wants 10% off 100000, then 20% off the 90000 that's left.
@end

## Fix it, test first

A test you write **before** the fix has to fail on the old code. If it passes there, it isn't testing this bug.

The team's rounding rule: when a discount isn't a whole number of paise, round the **discount** down, in the shop's favour.

@code py A failing test, then the fix
First, make `check_codes` assert what order 8812 should cost, using the function it's given. Then fix `final_price`.
== starter
def final_price(price_paise, percents):
    total = sum(percents)
    return price_paise - price_paise * total // 100

def check_codes(price_of):
    # assert something here that the old code gets wrong
    pass
== solution
def final_price(price_paise, percents):
    for p in percents:
        price_paise -= price_paise * p // 100
    return price_paise

def check_codes(price_of):
    assert price_of(100000, [10, 20]) == 72000
== tests
def old(price, percents): return price - price * sum(percents) // 100
def fails(f):
    try:
        check_codes(f)
        return False
    except AssertionError:
        return True
check("your test fails on the old code", fails(old), True)
check("your test passes on your fix", fails(final_price), False)
check("the customer's order", final_price(100000, [10, 20]), 72000)
check("one code", final_price(100000, [10]), 90000)
check("no codes", final_price(999, []), 999)
check("rounds the discount down", final_price(99, [50]), 50)
check("never below zero", final_price(100, [60, 60]) >= 0, True)
== wrong
def final_price(price_paise, percents):
    for p in percents:
        price_paise = price_paise * (100 - p) // 100
    return price_paise

def check_codes(price_of):
    assert price_of(100000, [10, 20]) == 72000
== wrong
def final_price(price_paise, percents):
    for p in percents:
        price_paise -= price_paise * p // 100
    return price_paise

def check_codes(price_of):
    assert price_of(100000, [10]) == 90000
== hint
Which input shows the difference between adding the codes and applying them one by one? One code alone doesn't.
== hint
Loop over the percentages and take each discount off the price as it now stands.
== hint
Half of 99 is 49.5. Work out the discount with `//` and subtract it. Rounding the new price down instead gives 49.
== why
`price - price * p // 100` rounds the discount down. `price * (100 - p) // 100` rounds the price down, which is one paisa different when the discount isn't a whole number of paise. The old code also gave a negative price for two codes of 60%.
@end

## Share it

Ben has been working on `main` since you started. You'll put your commit on top of his with a **rebase** before you share it, which keeps the history a straight line. The practice file below holds only the line that matters.

@term Branch, rebase, push
Make a branch `fix-discounts`. Change `price.py` to contain `price -= price * p // 100`, and commit with a message that says why. Fetch, rebase your branch on `origin/main`, and push the branch.
== setup
git init
mate Asha main "Start shop" price.py "total = sum(percents)"
git clone origin shop
cd shop
later "git commit" "mate Ben main 'Update footer' footer.txt 2026"
== goals
price.py has the fix :: file shop/price.py has price * p // 100
You worked on a branch :: exists fix-discounts
Your branch has Ben's commit under yours :: log fix-discounts Update footer
In a straight line :: linear fix-discounts
You pushed the branch :: ran git push
== solution
git switch -c fix-discounts
write price.py "price -= price * p // 100"
git commit -am "Apply discount codes one after another, as marketing's rule says"
git fetch
git rebase origin/main
git push -u origin fix-discounts
== hint
`git switch -c fix-discounts`, then `edit price.py` (or `write price.py "..."`), then commit.
== hint
`git fetch` downloads Ben's commit. `git rebase origin/main` replays yours on top of it.
== hint
`git push -u origin fix-discounts`. If you pushed before rebasing, your own branch needs `--force-with-lease`.
== why
You rebased a commit nobody else had, so rewriting it harmed no one. Conflicts with Ben's work, if there were any, would have shown up now, on your branch.
@end

@open Write the pull request's title and description.
== model
"**Apply discount codes one after another**

Order 8812 paid ₹700 with SAVE10 and SAVE20. Marketing's rule is that codes apply in turn, so it should be ₹720. We were adding the percentages together.

Each discount is now taken from what's left, rounded down to the paisa. This also stops two large codes making a price negative. New test: ₹1,000 with 10% then 20% is ₹720.

Not included: the orders already undercharged (about 40). Priya and marketing are deciding."
== rubric
- The title says what changes
- Explains why, with the real example
- Mentions how it was tested
- Says what's left out or still open
@end

## Review and merge

@chat Answer the review
Ben reviews your pull request.
== goal
4
== script
[a] Ben: If someone enters SAVE10 twice, what happens?
> It takes 10% twice. The old code let a code count twice too. Is that allowed? I don't know, so I'll ask marketing and open an issue for it. -> issue (2) Honest, separates an old problem from this fix, and makes sure it isn't lost.
> That can't happen. -> sure (-2) Did you check? The function accepts any list.
> Good point, I'll rewrite the whole checkout. -> big (-1) A small urgent fix turns into a large one.
[issue] Ben: Fine. Also, could you add a test for the rounding? That's the part I'd break by accident.
> Added: 99 paise with a 50% code gives 50. Pushed. -> ok (2) The test protects the rule he's worried about.
> It's obvious from the code. -> no (-1) It's obvious today. The two ways of rounding look almost the same.
[sure] Ben: I just tried it on the test site. It takes it twice.
> You're right. I'll open an issue for it, since the old code did that too. -> issue (1) Good recovery.
> Weird. Must be your machine. -> no (-2) He showed you evidence.
[big] Ben: Please don't. Can we get the fix out and track the rest separately?
> Agreed. I'll open an issue. -> issue (1) Back to a change that can ship today.
> No, it needs doing properly. -> no (-2) Customers stay affected while you rebuild.
[ok] Ben: Approved.
END Approved, with the rounding rule protected and the other question written down.
[no] Ben: I can't approve this yet.
END The fix waits another day, and more orders are charged wrongly.
== debrief
Answer the question that was asked, with evidence. Say "I don't know" when you don't, and give side problems their own issue.
@end

Normally you'd press **Merge** on the pull request. Here you do what that button does, by hand.

@term Add the test and merge
You're on `fix-discounts` again, already pushed. Add `test_price.py` containing `99`, commit and push it. Then merge the branch into `main` and push `main`.
== setup
git init
mate Asha main "Start shop" price.py "total = sum(percents)"
git clone origin shop
cd shop
git switch -c fix-discounts
write price.py "price -= price * p // 100"
git commit -am "Apply discount codes one after another"
git push -u origin fix-discounts
== goals
The rounding test is committed :: log fix-discounts test
Its file has the case :: file shop/test_price.py has 99
The branch is merged :: merged fix-discounts main
The shared main has the fix :: remotelog main has Apply discount
The shared main matches yours :: synced main
== solution
write test_price.py "assert final_price(99, [50]) == 50"
git add test_price.py
git commit -m "Add test for discount rounding"
git push
git switch main
git pull
git merge fix-discounts
git push
== hint
A new file needs `git add` before the commit. Put the word "test" in your message.
== hint
After pushing the branch: `git switch main`, `git pull`, `git merge fix-discounts`, `git push`.
== why
The second push to the branch needed no force: you added a commit on top and rewrote nothing. A pull request picks up new pushes by itself.
@end

## Close the loop

The fix is live at 15:10. Marketing has decided not to charge anyone the difference.

@open Write the message to Priya. She'll pass it on to the customer.
== model
"Hi Priya, the discount fix went live at 15:10. With two codes, the second now comes off the already reduced price, so order 8812 should have been ₹720 and was charged ₹700. We undercharged, so the customer owes nothing. The same happened on about 40 orders this week, and marketing has decided to leave them. Thanks for getting me the exact rule."
== rubric
- Says it's fixed, and since when
- Explains the effect on this customer in plain words
- Covers the other affected orders and what was decided
- No jargon, and no blame
@end

@ask
? The customer paid too little, not too much. Does it still matter?
Yes. The shop was losing money on every such order, and the customer expected something different from what they got. You only learned which way it went by checking the numbers.
? Do I really need a branch and a pull request for a few lines?
On a team, that's where the automatic checks and the second pair of eyes happen. Money code is where you want both.
? What if the fix had been urgent, say overcharging?
Same steps, faster. You might first switch the codes off, so no one else is hurt while you fix it.
@end

@card Before fixing a reported bug, what two things must you know? :: What happened, and what should have happened.
@card Why write the test before the fix? :: Seeing it fail on the old code proves it tests this bug.
