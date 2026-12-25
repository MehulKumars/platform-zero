---
title: Code review
goal: Review a change for what matters, and take review of your own work well.
min: 30
needs: work/git-teams, work/testing
---
Before a change joins the shared code, someone else usually reads it. On GitHub this happens on the **pull request**: the reviewer sees the **diff**, the lines removed (marked `-`) and added (marked `+`), and leaves comments.

@quiz A colleague adds this function. It looks a user up in a database. What's the most important comment?

```py
def get_user(name):
    return db.execute(f"SELECT * FROM users WHERE name = '{name}'")
```

- "`SELECT *` is lazy: list the columns" | A fair point, but small beside what else is here.
- "Please add a docstring" | Nice to have. It wouldn't protect anyone.
+ "A name like `' OR '1'='1` would return every user. Could we pass `name` as a parameter?" | Right. The text the visitor types becomes part of the command to the database. The comment says what's wrong, shows it, and offers the fix.
- "I'd have called it `find_user`" | A matter of taste, and it changes nothing about what the code does.

@end

That hole is called **SQL injection**. SQL is the language of that database command, and the `f"..."` string glues the visitor's text into it. With a **parameter**, `db.execute("... WHERE name = ?", (name,))`, the database receives the command and the value separately, so the value can't turn into commands.

## What a reviewer is deciding

You're answering one question: does the codebase get better if this is merged? Google's published standard for reviewers is to approve once a change clearly improves the health of the code, even if it isn't perfect.

@rule How to judge a change
1. **Approve** when it clearly leaves the code better than before. Don't wait for perfect.
2. **Block** when it makes things worse: wrong behaviour, a security hole, lost data, or code nobody can maintain.
3. Facts and measurements beat opinions.
4. Questions of style are settled by the team's style guide. If it says nothing, the author chooses.
5. Start optional remarks with **Nit:** (short for nitpick), so the author knows they may skip them.
@end

@quiz A change fixes a crash that users hit daily. You'd also have split one long function, which was already long before. What do you do?
- Block until the function is split | The crash keeps happening while you wait, over something this change didn't cause.
+ Approve, and suggest the split as a follow-up | Right. The code is clearly better than before, and the other improvement is written down.
- Approve silently, so you don't seem fussy | The idea is useful. Say it, and say that it doesn't block.
- Split the function yourself and push it to their branch | Now their change holds work they didn't write or ask for.

@end

@why Why not insist on perfect?
If every change must be flawless, changes wait for days, people bundle more into each one to make the wait worthwhile, and bigger changes are reviewed worse. Small imperfections can be fixed next week.

The other side matters as much. Each careless change that gets approved stays in the code, and they add up. So the bar is "better than before", and never "worse but urgent".
@end

## What to look at, in order

Read the description first. Then read the **tests**, because they say what the author means the code to do. After that, look in this order, so that if time runs short you've covered what costs most.

| Order | Question |
|---|---|
| 1. Design | Should this change exist, and is it in the right place? |
| 2. Behaviour | Does it do what's described, including with nothing, too much, or twice? |
| 3. Security | Who can call it, and what if the input is hostile? |
| 4. Tests | Would they fail if the code were wrong? |
| 5. Clarity | Will someone understand it in a year? |

Design comes first because a wrong design makes comments on its lines pointless. Spacing and brackets aren't on the list: a **formatter**, a tool that rewrites layout automatically, should handle them.

@walk diff Four comments on one change, ranked
A teammate adds "gift a course". You've noted four things. Watch them find their places.
== code
+def gift(user, course_id, to_email):
+    course = courses[course_id]
+    charge(user, course.price)
+    u = find_or_create(to_email)
+    u.courses.append(course_id)
== step 4
| row Comments, most serious first: Nit: rename u
`u` could be `recipient`. It helps the next reader a little, so mark it **Nit:** and don't block for it.
== step 2
| row Comments, most serious first: unknown course crashes | Nit: rename u
A course id that doesn't exist raises an error. That's behaviour, and worth fixing.
== step 3 5
| ask: If this person already owns the course, where does that comment go? :: At the top: they're charged and get nothing | Below the nit: it's rare | Nowhere: it isn't a crash
| row Comments, most serious first: charged for a course already owned | unknown course crashes | Nit: rename u
The code takes money, then adds a course they already have. Someone loses money, so it goes first.
== step 1
| row Comments, most serious first: should gifting reuse the order system? | charged for a course already owned | unknown course crashes | Nit: rename u
The biggest question is design. Purchases elsewhere create an order with a receipt and a way to refund. If gifting skips that, fixing lines 2 to 5 is wasted work, so ask this first.
@end

@sort Would you block the merge for it?
== buckets
Blocking
Nit
== items
1 A refund can be requested twice and is paid twice | It loses money.
2 A variable is called `tmp2` | A better name would help, and nothing breaks.
1 Any signed-in user can open any invoice by changing the number in the address | A security hole: the code never checks whose invoice it is.
2 You'd have used a `for` loop where they used `map` | Taste. Both are clear, so the author chooses.
1 The new test passes even when the new function is deleted | It gives false confidence, so the behaviour is untested.
2 A comment has a spelling mistake | Worth a mention, not worth a second round.
== why
Ask what happens to a user, to money or to the next developer if this merges as it is. "Nothing much" means it's a nit.
@end

@spot py This change says "tidy up the delete handler, no behaviour change". Which line makes that untrue?
== code
 def delete_note(user, note_id):
     note = notes.get(note_id)  ~~ unchanged: it looks the note up
-    if note is None or note.owner != user.id:  #!!
-        return 404
+    if note is None:  ~~ this half of the old check is still here
+        return 404  ~~ same answer as before for a missing note
     notes.remove(note_id)
     return 204
== why
The removed line also checked **who owns the note**. Now any user can delete anyone's note. The new lines look fine by themselves, so read the `-` lines with the same care as the `+` lines.
@end

A bug like that is easy to miss and cheap to test. When a change touches permission or money, fix it or ask for a test that would fail without the check.

@code py Review by fixing
This function has three problems: one about who may do it, one about an order that isn't there, and one about money. Fix them. `db` is a dictionary of orders (number to details), and `user` is the logged-in user's name.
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
check("the errors don't reveal which orders exist", refund(fresh(), "ben", 1, 5) == refund(fresh(), "ben", 9, 5), True)
== wrong
def refund(db, user, order_id, amount):
    order = db.get(order_id)
    if order is None or order["owner"] != user:
        return {"ok": False, "error": "no such order"}
    if amount <= 0 or amount > order["paid"]:
        return {"ok": False, "error": "invalid amount"}
    order["refunded"] = order.get("refunded", 0) + amount
    return {"ok": True, "refunded": order["refunded"]}
== hint
Whose order is it? What if it doesn't exist?
== hint
What if `amount` is negative? And what has already been refunded?
== hint
Compare `already + amount` with what was paid, and give the same error for "missing" and "not yours".
== why
The limit has to count earlier refunds, or two refunds of 60 pay out 120 on an order of 100. Saying "no such order" for someone else's order stops a stranger learning which numbers exist.
@end

## Writing the comment

A comment is about the code, never about the person. Say what you see, why it matters, and what you suggest. When you aren't sure, ask: "What happens if the list is empty?" is a real comment.

Don't approve something you didn't understand just to avoid looking slow. Your approval tells the team that two people have checked it.

Answer quickly, even if the full review comes later. Google's guide puts one business day as the longest a review request should wait for a response, because the author is often blocked until you do.

@open Rewrite this review comment so that it's useful: *"This is a mess. Why would you do it like this?"* The code repeats the same 12 lines in three handlers.
== model
"These 12 lines appear in all three handlers, so a future fix is easy to miss in one of them. What do you think about moving them into a `load_cart(request)` function? Not blocking: a follow-up is fine if you're short of time."
== rubric
- Talks about the code, not the person
- Says why it matters
- Offers a concrete suggestion
- Makes clear whether it blocks the merge
@end

## Being reviewed

You can make review easier before anyone sees it:

- **Keep it small.** Google's guide calls 100 lines a reasonable size and 1000 usually too large. A small change gets a careful reader.
- **Describe why.** The diff shows what changed, and only you know what for.
- **Review it yourself first.** Read your own diff on the pull request page. You'll find forgotten debugging lines.
- **Answer every comment** by changing the code, or by explaining, or by asking what they meant.

A reviewer who misreads your code is telling you something: the next reader may misread it too. Fix the code or add a comment in it, because an explanation left only in the review thread is soon lost.

@chat Someone pushes back on your review
You asked for a test on a payment change. Dev wants to merge today. Get a good result for the product **and** the working relationship.
== goal
4
== script
[a] Dev: Can you just approve it? The change is tiny, and I promised it for today.
> Rules are rules. No test, no merge. -> cold (-1) True, perhaps, but it gives no reason and no way forward.
> I'd like to get it out today too. My worry is the refund path: if it's wrong, we pay people twice. -> worry (2) You share the goal and name one specific risk.
> Fine, approved. -> gave (-3) You had a real concern and said nothing. Your approval now means less.
[worry] Dev: Fair, but a full set of tests for refunds would take me two days.
> Then it takes two days. -> cold (0) You could be right, but look for a cheaper option first.
> I don't need them all. One test: refund twice, and check the second is refused. Shall we write it together now? -> pair (3) You shrank the request to the actual risk, and offered your time.
> OK, skip it then. -> gave (-3) The risk hasn't gone anywhere.
[pair] Dev: Twenty minutes, sure. ... Huh. It fails. The second refund goes through.
> Told you so. -> smug (-1) Right, and it'll cost you next time.
> Good thing we checked. Want me to look at the fix while you update the description? -> good (2) The credit goes to the test, and you stay on the same side.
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
? Is review mainly for finding bugs?
Partly. It also spreads knowledge, so two people know each part, and it keeps the code consistent. Tests and tools catch many bugs that eyes miss.
? Someone was harsh in a review. What do I do?
Answer the technical point and skip the tone. If it keeps happening, talk to them directly. Short written remarks often sound colder than they were meant.
? I don't understand the change. Should I approve it?
No. Ask "Can you walk me through this?" It often shows that the code needs to be clearer.
@end

@card When should a reviewer approve a change? :: When it clearly makes the code better than before, even if it isn't perfect.
@card In what order do you review? :: Design, behaviour, security, tests, clarity. Formatting is for tools.
@card How do you prevent SQL injection? :: Pass values as parameters. Never build SQL by gluing text together.
