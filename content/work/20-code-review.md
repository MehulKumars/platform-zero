---
title: Reading and reviewing code
goal: Find what matters in a change, and say it so people thank you.
min: 13
needs: work/testing
---
You'll read far more code than you write. In an unfamiliar project, don't start at line 1. Start from something you can see: a button, an address, an error message. Search for its text, and follow the calls from there.

@quiz A colleague's change adds this. What's the most important comment?

```py
def get_user(name):
    return db.execute(f"SELECT * FROM users WHERE name = '{name}'")
```

- "`SELECT *` is lazy: list the columns" | True, but small.
- "Please add a docstring" | Nice to have.
+ "This lets anyone run their own SQL: a name like `' OR '1'='1` returns every user. Could we pass `name` as a parameter?" | Right. **SQL injection** is still one of the most common serious holes. The comment says what's wrong, shows it, and offers the fix.

@end

@code py Review by fixing
This endpoint has three real problems: one about security, one about missing data and one about money. Fix them. `db` is a dictionary of orders, and `user` is the logged-in user's name.
== starter
def refund(db, user, order_id, amount):
    order = db[order_id]
    order["refunded"] = order.get("refunded", 0) + amount
    return {"ok": True, "refunded": order["refunded"]}
== solution
def refund(db, user, order_id, amount):
    order = db.get(order_id)
    if order is None or order["owner"] != user:
        return {"ok": False, "error": "no such order"}
    already = order.get("refunded", 0)
    if amount <= 0 or already + amount > order["paid"]:
        return {"ok": False, "error": "invalid amount"}
    order["refunded"] = already + amount
    return {"ok": True, "refunded": order["refunded"]}
== tests
fresh = lambda: {1: {"owner": "asha", "paid": 100}}
db = fresh()
check("a normal refund", refund(db, "asha", 1, 60), {"ok": True, "refunded": 60})
check("can't refund more than was paid, in total", refund(db, "asha", 1, 60)["ok"], False)
check("nothing changed after a refusal", db[1]["refunded"], 60)
check("someone else's order", refund(fresh(), "ben", 1, 5)["ok"], False)
check("missing order doesn't crash", refund(fresh(), "asha", 9, 5)["ok"], False)
check("negative refunds", refund(fresh(), "asha", 1, -50)["ok"], False)
check("the errors don't reveal who owns what", refund(fresh(), "ben", 1, 5) == refund(fresh(), "ben", 9, 5), True)
== hint
Whose order is it? What if it doesn't exist?
== hint
What if `amount` is negative, or the second refund goes past what was paid?
== why
Review in order of cost: security and money first, then wrong behaviour, then missing tests, then clarity. Leave formatting to a tool.
@end

@open Rewrite this review comment so that it's useful: *"This is a mess. Why would you do it like this?"* The code repeats the same 12 lines in three handlers.
== model
"These 12 lines appear in all three handlers, so a future fix is easy to miss in one of them. What do you think about pulling them into a `load_cart(request)` helper? If you're short of time, I'm happy for that to be a follow-up."
== rubric
- Talks about the code, not the person
- Says why it matters
- Offers a concrete suggestion
- Makes clear whether it blocks the merge
@end

@chat Someone pushes back on your review
You asked for a test on a payment change. Dev wants to merge today. Get to a good result for the product **and** the working relationship.
== goal
4
== script
[a] Dev: Can you just approve it? The change is tiny, and I promised it for today.
> Rules are rules. No test, no merge. -> cold (-1) True, perhaps, but it gives no reason and no way forward.
> I'd like to get it out today too. My worry is the refund path: if it's wrong, we pay people twice. -> worry (2) You share the goal and name one specific risk.
> Fine, approved. -> gave (-3) You had a real concern and said nothing. Your approval now means less.
[worry] Dev: Fair, but a full test suite for refunds would take me two days.
> Then it takes two days. -> cold (0) You could be right, but there's a cheaper option to look for first.
> I don't need a suite. One test: refund twice, and check that the second is refused. Shall we write it together now? -> pair (3) You shrank the request to the actual risk, and offered your time.
> OK, skip it then. -> gave (-3) The risk hasn't gone anywhere.
[pair] Dev: Twenty minutes, sure. ... Huh. It fails. The second refund goes through.
> Told you so. -> smug (-1) Right, and it'll cost you next time.
> Good catch by the test. Want me to look at the fix while you update the description? -> good (2) The credit goes to the test, and you stay on the same side.
[cold] Dev: Wow, OK. I'll ask someone else to approve it.
END The change gets merged without the test. Being right wasn't enough: he needed a reason and a cheap next step.
[gave] Dev: Thanks!
END It ships. Two weeks later, someone is refunded twice. You'd seen it coming.
[smug] Dev: ...I'll fix it.
END The bug is fixed. Dev will ask someone else for his next review.
[good] Dev: Deal. Honestly, thanks. That would have been a bad Monday.
END Fixed and shipped the same day, and Dev asks for your review next time.
== debrief
Three moves did the work: share the goal, name one concrete risk, and shrink the request to the smallest thing that covers it.
@end

@ask
? How big should a pull request be?
Small enough to review in one sitting. A few hundred lines is already a lot, and past that people skim. Split it.
? Someone was harsh in a review. What do I do?
Answer the technical point and skip the tone. If it keeps happening, talk in person. Text hides kindness.
? I don't understand the change. Should I approve it?
Ask. "Can you walk me through this?" is a perfectly good review comment, and often shows that the code needs to be clearer.
@end

@card In what order do you review? :: Security and money, then wrong behaviour, then missing tests, then clarity. Formatting is for tools.
@card How do you prevent SQL injection? :: Pass values as parameters. Never build SQL by gluing text together.
