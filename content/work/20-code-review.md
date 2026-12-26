---
title: Code review
goal: Review a change for what matters, and take review of your own work well.
min: 20
v: 2
needs: work/git-teams, work/testing
---
Before a change joins the shared code, someone else usually reads it. On GitHub this happens on the **pull request**. The reviewer sees the **diff**, the lines removed (marked `-`) and added (marked `+`), and leaves comments.

@flow Before the change joins the shared code
== between Author | Pull request | Reviewer
== steps
1 > 2 opens it, with the changed lines
3 > 2 reads the lines and comments
1 > 2 pushes a fix
3 > 2 approves
2 . merges
@end

A colleague adds this code, which looks a user up in a **database**, a program that stores records. It's the same idea in two languages.

```js
db.run("SELECT * FROM users WHERE name = '" + name + "'")
```

```py
db.execute("SELECT * FROM users WHERE name = '" + name + "'")
```

@quiz What's the most important thing to say?
- "Please add a comment above this" | Nice to have. It wouldn't protect anyone.
+ "A name like `' OR '1'='1` would return every user. Could we pass `name` separately?" | Right. The visitor's text becomes part of the command. The comment shows the problem and offers a fix.
- "`SELECT *` asks for every column" | A fair point, but small beside what else is here.
@end

That hole is called **SQL injection**. **SQL** is the language of that database command. The fix is to pass the value beside the command, with a `?` in its place, so it can never become part of the command.

@word diff :: The lines a change removes and adds, shown together.

## Is it better than before?

You're answering one question: does the code get better if this is merged? Google's standard for reviewers is to approve once a change clearly improves the health of the code, even if it isn't perfect.

@pic Approve or block
<svg viewBox="0 0 460 180">
<rect class="good" x="10" y="14" width="210" height="150" rx="10"/>
<text x="115" y="44">Approve</text>
<text class="soft" x="115" y="84">clearly better</text>
<text class="soft" x="115" y="110">than before,</text>
<text class="soft" x="115" y="136">even if not perfect</text>
<rect class="bad" x="240" y="14" width="210" height="150" rx="10"/>
<text x="345" y="44">Block</text>
<text class="soft" x="345" y="84">wrong behaviour,</text>
<text class="soft" x="345" y="110">a security hole,</text>
<text class="soft" x="345" y="136">or lost data</text>
</svg>
== alt
Approve a change that is clearly better. Block one that does harm.
@end

Facts and measurements beat opinions. Style is settled by the team's style guide, and if it says nothing, the author chooses. Start an optional remark with **Nit:** (short for nitpick), so the author knows they may skip it.

@word Nit :: The start of a small, optional review remark, as in "Nit: a clearer name".

@quiz A change fixes a crash people hit daily. You'd also have split a long function that was long before. What do you do?
- Block until it's split | The crash goes on while you wait, over something this change didn't cause.
+ Approve, and suggest the split as a follow-up | Right. The code is clearly better, and the other idea is written down.
- Approve and say nothing | The idea is useful. Say it, and say that it doesn't block.
@end

## Look in this order

Read the description first. Then read the **tests**, because they say what the author means the code to do. Then go down this list, so that if time runs short you've covered what costs most.

@pic Most costly first
<svg viewBox="0 0 460 290">
<text class="start soft" x="20" y="24">Look in this order</text>
<rect class="main" x="20" y="36" width="420" height="42" rx="8"/><text class="start" x="36" y="62">1. Design</text><text class="end soft" x="424" y="62">should it exist, here?</text>
<rect class="box" x="20" y="86" width="420" height="42" rx="8"/><text class="start" x="36" y="112">2. Behaviour</text><text class="end soft" x="424" y="112">empty, huge, done twice?</text>
<rect class="box" x="20" y="136" width="420" height="42" rx="8"/><text class="start" x="36" y="162">3. Security</text><text class="end soft" x="424" y="162">what if input is hostile?</text>
<rect class="box" x="20" y="186" width="420" height="42" rx="8"/><text class="start" x="36" y="212">4. Tests</text><text class="end soft" x="424" y="212">would they catch a bug?</text>
<rect class="box" x="20" y="236" width="420" height="42" rx="8"/><text class="start" x="36" y="262">5. Clarity</text><text class="end soft" x="424" y="262">clear in a year?</text>
</svg>
== alt
Design, behaviour, security, tests, clarity, from top to bottom.
@end

Design comes first because a wrong design makes comments on its lines pointless. Spacing and brackets aren't on the list: a **formatter**, a tool that rewrites layout, handles them.

@word formatter :: A tool that rewrites the layout of code automatically.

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

## Read the removed lines too

A diff has two sides, and the `+` lines often look fine by themselves. What a change stops doing is just as easy to break. Read each `-` line and ask where its job went.

@pic The removed line was doing a job
<svg viewBox="0 0 460 140">
<rect class="bad" x="10" y="16" width="440" height="42" rx="8"/>
<text class="start code" x="24" y="42">- check the note exists and is yours</text>
<rect class="good" x="10" y="72" width="440" height="42" rx="8"/>
<text class="start code" x="24" y="98">+ check the note exists</text>
</svg>
== alt
The removed line checked existence and ownership. The added line checks existence only.
@end

@spot py This change says "tidy up deleting notes, nothing else changes". Which line makes that untrue?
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

A bug like that is easy to miss and cheap to test. When a change touches permission or money, fix it or ask for a test that fails without the check.

## Write the comment

A comment is about the code, never about the person. Say what you see, why it matters and what you suggest.

@anatomy text A comment that helps
If the list is empty, this divides by zero. Could we return 0 first?
== part If the list is empty :: When | The case that goes wrong.
== part this divides by zero :: What happens | Why it matters.
== part Could we return 0 first? :: A way out | A suggestion, asked and not ordered.
@end

Don't approve something you didn't understand to avoid looking slow. Your approval says two people have checked it. Answer quickly, even if the full review comes later. Google's guide puts one business day as the longest a request should wait for a response.

@open Rewrite this review comment so that it's useful: *"This is a mess. Why would you do it like this?"* The code repeats the same 12 lines in three handlers.
== model
"These 12 lines appear in all three handlers, so a future fix is easy to miss in one of them. What do you think about moving them into a `load_cart` function? Not blocking: a follow-up is fine if you're short of time."
== rubric
- Talks about the code, not the person
- Says why it matters
- Offers a concrete suggestion
- Makes clear whether it blocks the merge
@end

## When it's your change

You can make review easier before anyone sees it.

@pic Before you ask for review
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="14" width="210" height="72" rx="8"/><text x="115" y="44">Keep it small</text><text class="soft" x="115" y="68">about 100 lines</text>
<rect class="box" x="240" y="14" width="210" height="72" rx="8"/><text x="345" y="44">Say why</text><text class="soft" x="345" y="68">the diff shows what</text>
<rect class="box" x="10" y="104" width="210" height="72" rx="8"/><text x="115" y="134">Read your diff</text><text class="soft" x="115" y="158">before they do</text>
<rect class="box" x="240" y="104" width="210" height="72" rx="8"/><text x="345" y="134">Answer all</text><text class="soft" x="345" y="158">fix, explain or ask</text>
</svg>
== alt
Four habits: keep the change small, say why, read your own diff first, and answer every comment.
@end

Google's guide calls 100 lines a reasonable size and 1000 usually too large. If a reviewer misreads your code, the next reader may too, so fix the code or add a comment in it.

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

@why Why not insist on perfect?
If every change must be flawless, changes wait for days, people bundle more into each to make the wait worthwhile, and bigger changes are reviewed worse. The other side matters too: careless approvals stay in the code and add up. So the bar is "better than before".
@end

@ask
? Is review mainly for finding bugs?
Partly. It also spreads knowledge, so two people know each part, and keeps the code consistent. Tests and tools catch many bugs that eyes miss.
? Someone was harsh in a review. What do I do?
Answer the technical point and skip the tone. If it keeps happening, talk to them directly. Short written remarks often sound colder than meant.
? I don't understand the change. Should I approve it?
No. Ask "Can you walk me through this?" It often shows that the code needs to be clearer.
@end

@card When should a reviewer approve a change? :: When it clearly makes the code better than before, even if it isn't perfect.
@card In what order do you review? :: Design, behaviour, security, tests, clarity. Formatting is for tools.
@card How do you prevent SQL injection? :: Pass values beside the command. Never build SQL by gluing text together.
