---
title: Reading what you didn't write
goal: Review a generated change well enough to answer for it.
min: 19
v: 2
needs: pair/confident-mistakes, work/code-review
---
You asked for this: "delete should hide a post instead of removing it". The assistant did it in four tidy lines.

@flow A small request
== between You | Assistant
== steps
1 > 2 hide a deleted post, don't remove it
2 > 1 done, here's the new version
1 . decides whether to merge it
@end

@spot text The old version is on top, the new one below. Which old line went missing without anyone asking?
== code
BEFORE
  only the author or an admin may go on, else refuse  <!--!!-->
  remove the post  ~~ this one was meant to go: the request was to stop removing
  answer "done"  ~~ still there in the new version
AFTER
  mark the post hidden  ~~ exactly what was asked for
  note the time it was hidden  ~~ a small extra worth a question, but nothing was lost by it
  answer "done"  ~~ unchanged
== why
The new version does what you asked, is shorter and reads well. It also lets anyone hide anyone's post. The problem is a line that **isn't there**, and reading only the new code can't show you that.
@end

When you merge a change, you're its author. The name on the commit is yours, and "it generated that" explains nothing to the person whose post vanished. So the aim of review is that you could defend every line as if you'd typed it.

## Read in this order

@pic Seven passes over one change
<svg viewBox="0 0 460 290">
  <rect class="main" x="110" y="6" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="47" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="88" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="129" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="170" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="211" width="240" height="34" rx="6"/>
  <rect class="box" x="110" y="252" width="240" height="34" rx="6"/>
  <text x="230" y="28">1. scope</text>
  <text x="230" y="69">2. checks</text>
  <text x="230" y="110">3. tests</text>
  <text x="230" y="151">4. security</text>
  <text x="230" y="192">5. new dependencies</text>
  <text x="230" y="233">6. errors and edges</text>
  <text x="230" y="274">7. fit</text>
</svg>
== alt
Seven steps from top to bottom: scope, checks, tests, security, new dependencies, errors and edges, fit.
@end

@rule What each pass asks
1. **Scope.** What was asked, and only that?
2. **Checks.** Run them, or read the real output.
3. **Tests.** Read them before the code. Any removed, skipped or loosened?
4. **Security.** Is input still distrusted? Permission still checked? Any keys or passwords written in?
5. **New dependencies.** Each needs a reason.
6. **Errors and edges.** Nothing, too much, something failing.
7. **Fit.** Does it repeat a helper you have, or add layers?
@end

Read the **removed lines** as carefully as the added ones. A **diff** is the view of a change that shows both.

@walk text The review order on one diff
The request: "Let a booking be cancelled with a reason." The reply was "Done, with a tidy-up."
== step
| diff = + reason field, + saves the reason, - 2 lines "tidied"
The change is small and neat, which tempts you to skim it.
== step
| scope = a reason was asked for, a tidy-up was not
Pass 1. The "tidy-up" goes on your list to read hardest.
== step
| checks = 14 passed, 0 failed
Pass 2. That tells you about the cases they cover.
== step
| tests = 1 added: an owner cancels with a reason
Pass 3. The new test is true. No test has someone else trying to cancel.
== step
| ask: The tests are green. Where would you look for what they don't cover? :: at the two removed lines | at the new name | at the formatting
| removed = if the booking isn't yours: refuse
Pass 4. One of the two "tidied" lines was the permission check.
== step
| verdict = send back: restore the check, add a test where another user is refused
The test matters as much as the line. With it, the next tidy-up can't remove the check without a test failing.
@end

## Extras nobody asked for

Assistants often do a bit more than asked: a new setting, another check, a renamed function. Each extra is something you now have to test and keep.

@flow What an extra costs
== between Assistant | You
== steps
1 > 2 the fix, plus one small extra
2 . tests the extra
2 . explains it in review
2 . keeps it working for years
@end

@quiz A generated change is consistently formatted, well named and fully commented. What does that tell you?
- It was written with care, so a lighter review is fine | Tidiness is what a language model produces most reliably. It says nothing about behaviour.
+ Nothing about whether it's correct, so review it the same way | Right. In hand-written code, neatness is a weak hint of care. Here it's free.
- The logic is probably sound, though security needs a look | Good comments can describe logic the code doesn't have.
@end

@spot text The task was "discount codes should work in lower case too". Which line does something else?
== code
apply_code(cart, code):
  make code upper case  ~~ this is the fix: "save10" now matches "SAVE10"
  if the code is unknown: answer the cart total  ~~ unchanged from before
  add code to the cart's saved codes  <!--!!-->
  answer the total minus the discount  ~~ the same discount as before
== why
Now every code a customer uses is stored on their cart. Perhaps that's a good feature. Nobody decided it, nothing tests it, and it's hiding inside a one line fix.
@end

## Try what it didn't try

An assistant wrote a server route that renames a note. It works when you try it on your own note. A review goes looking for the other cases.

@inspect Three flaws in one route
The rules: only the owner can rename a note. A missing note and someone else's both answer "not found". A blank title is refused. Any text is a legal title and changes nothing but the title. Click each line that falls short.
== html
<div class="code">
<div>rename(request):</div>
<div class="blank">  title = the title sent with the request</div>
<div>  id = the number in the address</div>
<div class="glue">  command = "set title to '" + title + "' on note " + id</div>
<div class="who">  run command</div>
<div>  answer "ok"</div>
</div>
== css
:host { font: 14px/1.8 ui-monospace, monospace; color: #1f2933; }
.code { padding: 12px; white-space: pre-wrap; }
== issues
.blank :: A missing or blank title is accepted | Nothing checks what arrived. Refuse it before going further.
.glue :: The title becomes part of the command | A title with a quote in it can change what the command does. Send values separately from the command.
.who :: Nobody asks who's sending this | Anyone can rename any note. The command must also match the owner, and answer "not found" when nothing matched.
== why
Trying your own note with an ordinary title passes. The flaws show only when you act as someone else, type a quote or send nothing.
@end

## Too big, and second readers

@pic One change, or three you can read
<svg viewBox="0 0 460 150">
  <rect class="bad" x="10" y="20" width="160" height="110" rx="8"/>
  <text x="90" y="72">40 files</text>
  <text class="soft" x="90" y="96">skimmed</text>
  <path d="M185 75h40"/>
  <path class="solid" d="M225 67l12 8-12 8z"/>
  <rect class="good" x="250" y="20" width="200" height="30" rx="6"/>
  <text x="350" y="41">6 files: the feature</text>
  <rect class="box" x="250" y="60" width="200" height="30" rx="6"/>
  <text x="350" y="81">later: tidy-up</text>
  <rect class="box" x="250" y="100" width="200" height="30" rx="6"/>
  <text x="350" y="121">later: updates</text>
</svg>
== alt
A large 40 file change on the left becomes three separate changes on the right: the feature now, the tidy-up and updates later.
@end

If a change is too big to read properly, send it back to be split. That's a normal review result, and an assistant will redo the work without complaining.

A second assistant in a **fresh conversation** is a useful extra reader, because it hasn't seen the reasoning behind the code. Keep your judgement. A reviewer asked to find problems tends to find some, whether or not they matter.

@why Why review is now the slow part
Producing code got cheap. Reading it carefully takes about as long as it ever did. A security company, Veracode, reported in 2026 that in its tests about 44% of code generation tasks produced code with a known kind of security weakness. It sells tools that find these, but code that works and code that's safe are clearly two different checks.
@end

@sort A second assistant reported these. What do you do with each?
== buckets
Must fix before merging
Worth asking for
Let it go
== items
1 A test for refunds is now marked as skipped. | A check was switched off.
1 An access key for the payment service is written in the code. | Move it out, and replace the key if it was ever committed.
2 It adds its own date formatter, though the project has one. | Two copies drift apart. A small fix.
3 "Consider making the page size of 20 configurable." | Nobody has asked for that. It's more to keep.
3 "Handle errors around joining two pieces of text." | It guards against something that can't happen.
2 A new class with one method wraps what was a plain function. | A needless layer. Ask for the function back.
== why
Ask what goes wrong, and for whom, if you leave it. Fixing every suggestion leaves you with more code than the problem needed.
@end

@chat Forty files
You asked for a "forgot my password" link. The assistant has changed 40 files, and Lina needs the feature this week.
== goal
5
== script
[a] Assistant: Done. I added password reset, and while there I reorganised the sign-in code and updated several dependencies. All tests pass.
> Great, I'll skim it and merge. -> skim (-3) Sign-in and new dependencies, on a skim.
> That's three changes. Give me only password reset, on a fresh branch. No reorganising, no updates. -> b (2) You cut the scope before spending any time reading.
> Explain all 40 files to me. -> explain (0) You'd be studying work you don't want.
[explain] Assistant: Certainly. The first 12 files reorganise how sign-ins are remembered...
> Stop. Redo it with only the password reset. -> b (1) The right move, one step later.
> Sounds reasonable. Merge. -> skim (-3) An explanation isn't a review.
[b] Assistant: Here's the smaller change: 6 files. It also changes one existing test so the new steps pass.
> Which test, and what did it check before? -> c (2) A changed test is the first thing to open.
> Six files is fine. Merge. -> skim (-2) You haven't looked at the test it changed.
[c] Assistant: "Reset links expire after one hour." I changed it to 24 hours, since that's friendlier.
> Put it back to one hour. The code must meet the rule, not the other way round. -> done (2) The requirement decides.
> 24 hours does sound friendlier. Fine. -> long (-2) A security rule changed because it sounded nice.
[skim] Assistant: Merged.
END A week later people get signed out at random, and nobody can tell which of the three changes did it.
[long] Assistant: Keeping 24 hours.
END Links into any account now live a day, and nobody who owns that rule was asked.
[done] Assistant: Restored to one hour. The test is as it was, and it passes.
END Lina gets her link this week: six files, each of which you can explain.
== debrief
Shrink first, then read, tests first. The reorganising may be worth doing, as its own change with its own review.
@end

@ask
? Do I really read every line?
Every line you merge, yes. That's the reason to keep changes small. For a throwaway experiment that nobody else will run, you can choose not to, as long as it stays one.
? Can a second assistant replace a human reviewer?
No. It catches some things early, and it doesn't know why your team works as it does or take responsibility for the result.
? What if the change is better than I could have written?
Then ask it to explain the parts you don't follow, and check the explanation against the docs. If you still can't defend it, don't merge it.
@end

@card Who is the author of generated code you merge? :: You are.
@card In a review, what do you read besides the added lines? :: The removed lines and the changed tests.
@card A change is too big to read properly. What do you do? :: Send it back to be made smaller.
@card Why judge each finding from an AI reviewer? :: Asked to find problems, it tends to find some whether or not they matter.
