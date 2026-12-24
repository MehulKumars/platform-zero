---
title: Terminus: ship a fix with a team
goal: Take a bug report all the way to a merged fix, the way it goes at work.
min: 25
capstone: yes
needs: work/git-teams, work/code-review, work/shipping
---
It's Tuesday. A message arrives: *"Your discount thing is broken, it took too much off my order!!"* That's all you get.

@chat Find out what happened
You're talking to Priya from support, who can ask the customer. Get enough to reproduce the bug.
== goal
4
== script
[a] Priya: A customer says the discount took too much off. Can you look?
> Which customer, and could you send me the order number? -> order (2) With an order number, you can see exactly what happened.
> It works for me. -> shut (-2) That ends the conversation, and the bug is still there.
> I'll read through the discount code. -> guess (0) You might find something. But is it *this* bug?
[order] Priya: Order 8812. They used two codes, SAVE10 and SAVE20, on a 1,000 order and paid 700.
> So it's correct: 10 plus 20 is 30 percent. -> assume (-1) Perhaps. But who decided that codes add up?
> What should it have been? Is there a rule about using two codes together? -> rule (2) You ask what's *expected* before deciding it's a bug.
[guess] Priya: Any news? The customer wrote again.
> Sorry, could you send the order number? -> order (1) Later than ideal, but now you have facts.
> Still looking. -> shut (-1) An hour gone, and nothing learned.
[rule] Priya: Marketing says codes apply one after the other: 10% off, then 20% off what's left. So 720, not 700.
> Perfect. I'll write that as a test first, and tell you when it's live. How many customers were affected? -> done (2) You have a precise rule, you promise an update, and you think about everyone else it touched.
> Got it, thanks. -> ok (1) Good enough to start. Priya doesn't know what happens next, though.
[assume] Priya: Marketing disagrees. They say it's 720.
> Can you tell me their exact rule? -> rule (1) Back on track.
> The code says 700. -> shut (-1) The code describes what it does, not what it should do.
[shut] Priya: OK... I'll tell the customer we can't help.
END The bug stays, and support stops asking engineering.
[ok] Priya: Fingers crossed!
END You can reproduce it: 1,000 with 10% then 20% must be 720.
[done] Priya: About 40 orders this week. I'll hold my reply until you confirm. Thank you!
END You can reproduce it: 1,000 with 10% then 20% must be 720. And you know that 40 other orders need a look.
== debrief
A good bug report has three parts: what they did, what happened, and what should have happened. The third is the one people forget to ask for.
@end

@code py Fix it, test first
Codes apply one after the other, each on what's left. Work in whole paise so nothing is lost to decimals, and round each discount **down**, in the shop's favour.
== starter
def final_price(price_paise, percents):
    total = sum(percents)
    return price_paise - price_paise * total // 100
== solution
def final_price(price_paise, percents):
    for p in percents:
        price_paise -= price_paise * p // 100
    return price_paise
== tests
check("the customer's order", final_price(100000, [10, 20]), 72000)
check("one code", final_price(100000, [10]), 90000)
check("no codes", final_price(999, []), 999)
check("order doesn't matter here", final_price(100000, [20, 10]), 72000)
check("rounds the discount down", final_price(99, [50]), 50)
check("never below zero", final_price(100, [60, 60]) >= 0, True)
== wrong
def final_price(price_paise, percents):
    for p in percents:
        price_paise = price_paise * (100 - p) // 100
    return price_paise
== hint
Loop over the percentages, and change the price each time.
== hint
"Round the discount down" and "round the price down" differ: half of 99 is 49.5. A discount of 49 leaves 50.
== why
With the old code, 60% and 60% would have given a **negative** price: we'd have paid the customer.
@end

@term Get it merged
Put the fix on a branch called `fix-discounts`, commit it with a message a stranger would understand, and push the branch. Then merge it into `main` and push that. Ben is working today too.
== setup
git init
mate Asha main "Start shop" price.py "total = 30"
git clone origin shop
cd shop
later "git commit" "mate Ben main 'Update footer' footer.txt 2026"
== goals
price.py has the fix :: file shop/price.py has 72
You worked on the branch :: exists fix-discounts
The branch is on the server :: ran git push -u origin fix-discounts
The fix is on the shared main :: merged fix-discounts main
Ben's work is still there :: remotelog main has Update footer
Your main matches the server :: synced main
== solution
git switch -c fix-discounts
write price.py "total = 72"
git commit -am "Apply discount codes one after another, not added together"
git push -u origin fix-discounts
git switch main
git pull
git merge fix-discounts
git push
== hint
Create the branch, then change `price.py` so it contains `72` (use `edit price.py`).
== hint
`git push -u origin fix-discounts` publishes the branch.
== hint
Before merging into main: `git switch main`, then `git pull`, to get Ben's commit.
@end

@open Write the message to Priya once the fix is live. She'll pass it on to the customer.
== model
"Hi Priya, the discount fix went live at 15:10. Using two codes now takes the second one off the reduced price, so order 8812 should have been 720 instead of 700. We undercharged, so the customer owes nothing. The same thing happened on 41 orders this week, always in the customer's favour, and we've decided to leave those as they are. I've added a check so it can't come back unnoticed. Thanks for getting me the exact rule, that made it quick."
== rubric
- Says it's fixed, and since when
- Explains the effect on this customer in plain words
- Covers the other affected orders
- No jargon, and no blame
@end

@ask
? Why write the test before the fix?
Because a test that has never failed might not be testing anything. Seeing it fail, then pass, proves both the test and the fix.
? Do I really need a branch for one line?
On your own project, no. On a team, the branch is where the review and the automatic checks happen.
@end

@card What are the three parts of a good bug report? :: What they did, what happened, and what should have happened.
