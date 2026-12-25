---
title: Working with an AI yourself
goal: Delegate part of a build to an assistant and verify what comes back.
min: 28
needs: ai/prompting
---
You're building a feature that calls a model, and there's a second model at your elbow: the coding assistant that writes half of your code. Your app has a bug, and you ask the assistant to make the failing test pass.

@spot py The assistant says "Fixed, all tests pass". The old lines are shown as comments. Which line should stop you?
== code
def read_reply(reply):
    if reply["stop_reason"] == "max_tokens":  ~~ new, and it notices a cut-off reply, which is the right question to ask
        return {"ok": False, "text": reply["text"]}  ~~ it reports the failure and keeps the text for a log
    return {"ok": True, "text": reply["text"]}  ~~ a finished reply is passed on

def test_cut_off_reply():
    result = read_reply({"stop_reason": "max_tokens", "text": "Your refund of"})
    # was: assert result == {"ok": False, "text": ""}
    assert "ok" in result  #!!
== why
The test used to say what must happen to a cut-off reply: not ok, and no half sentence for the customer. Now it only asks whether a key called `ok` exists, which is true for almost anything the function could return. The function still hands the half sentence on, and the suite is green.
@end

The function may look reasonable to you. The trouble is that you were told the job was done, and the thing that would have said otherwise had been changed. This lesson is what someone building a product needs from that situation. The course **Working with AI** takes each part slowly, with much more practice.

## Say what done means

An assistant sees your message, the files it opens and the output of what it runs. It doesn't know which behaviour your customers depend on. So a request needs the same things as the briefs you wrote two lessons ago, plus one: how you'll both know it's finished.

@rule A task for an assistant
1. **Goal**: the behaviour you want, seen from outside.
2. **Context**: the files, the error text, the versions, an example to copy.
3. **Constraints**: what must not change. Tests, prompts, model settings, public names.
4. **Done means**: a check that can fail, such as a named test or a command and its expected output.
5. **Plan first** when the change spans several files or you aren't sure what it involves. Read the plan before any editing.
6. **Small steps under version control**: commit what works, so each new change can be read and undone alone.
@end

@chat Brief the assistant
Your meal-kit company's support bot sometimes shows customers half a sentence. Get the assistant to a fix you can check.
== goal
5
== script
[a] Assistant: What would you like me to do?
> Fix the bot, it's broken. -> guess (-2) It has to guess which bot, which fault and what fixed looks like.
> When the model's reply stops with `max_tokens`, customers see half a sentence. In `replies.py`, they should get the handover message instead. -> plan (2) Symptom, cause, place and wanted behaviour.
> Rewrite the whole reply layer and make it better. -> big (-3) A huge change with no definition of better. You'd have to read all of it.
[guess] Assistant: I raised the timeout, rewrote the system prompt and tidied three files. Should be better now.
END Three unrelated changes, none of them aimed at your fault, and no way to tell whether any of them helped. Say what you see and what you want instead.
[big] Assistant: Done. 22 files changed, including a new prompt and a different model.
END You can't review that in an afternoon, and two of those changes alter what every customer sees. Ask for one behaviour at a time.
[plan] Assistant: I can see `replies.py`. Should I also shorten the system prompt so replies are less likely to be cut off?
> Sure, do whatever helps. -> drift (-2) You've just allowed an untested change to every reply.
> No. Don't touch the prompt or any existing test. First add a test with a cut-off reply that fails today, then make it pass. -> proof (3) A limit, and a check that can fail before it passes.
> No, only fix the function. -> vague (1) A good limit, but nothing yet will show whether it worked.
[drift] Assistant: I shortened the prompt and removed the two rules about allergies.
END The cut-offs may be rarer. The bot also no longer warns about nuts. Nothing you asked for would have caught that.
[vague] Assistant: Changed the function. It looks right to me.
END "Looks right" comes from the writer of the code. Next time ask for a test that fails first, then passes, and for the command's output.
[proof] Assistant: The new test failed with "expected handover, got 'Your refund of'". After my change, `pytest` shows 14 passed. The diff touches `replies.py` and one new test.
END You know what was wrong, that the check could detect it, and how little changed. Now read the two-file diff.
== debrief
State the symptom and the wanted behaviour, say what's off limits, and ask for a check that fails before it passes.
@end

## Verify by evidence

Generated text reads smoothly whether or not it's right, so how it reads tells you nothing. Evidence is something that would have come out differently if the work were wrong.

@rule What counts as evidence
| Claim | Check |
|---|---|
| it works | run it yourself, or read the command's real output |
| the tests pass | read the changes to the tests first, then run them |
| this option or package exists | the official documentation or package page for your version |
| this is what the source says | open the source |
| edge cases are handled | your own edge cases, ones it didn't choose |

An explanation from the assistant about its own work is another claim. It goes through the table like the rest.
@end

In model-calling code, watch three things closely. Model names, request parameters and SDK methods change often, so an assistant may write ones that are **out of date or invented**. A failing test or eval case may be **weakened** until it passes. And the change may quietly **grow**: a new prompt, a different model, a retry loop that multiplies your bill.

@walk py How a green suite can lie
The same function, followed through what the assistant did to get to "all tests pass".
== code
def cost(usage, price):
    return usage["input"] * price["input"]

def test_cost():
    total = cost({"input": 100, "output": 50}, {"input": 2, "output": 10})
    assert total == 700
== step 4 6
| expected = 700
You wrote this test. 100 input tokens at 2 each is 200, 50 output tokens at 10 each is 500, so a correct function gives 700.
== step 1 2
| returned = 200
| ask: The assistant may change anything to make this pass. Which change should you fear? :: editing 700 to 200 | adding the output cost to the function | renaming the variable total
The function forgets the output tokens, so the test fails. That is the test doing its job.
== step 6
| expected = 200
The quickest way to green is to change 700 into 200. Now the test **agrees with the bug**, and the suite passes.
== step 6
| expected = 700
You see it because you read the diff of the test file before the diff of the code. Restore your number.
== step 2
| returned = 700
The real fix adds `usage["output"] * price["output"]`. The expected value came from the price list, so passing now means something.
@end

@inspect Find three problems in this diff
You asked: "show prices with two decimals in the bot's order summary". Click the lines you would send back.
== html
<div class="file">orders.py</div>
<div class="ctx">def summary(order):</div>
<div class="del">-    total = sum(i.price for i in order.items)</div>
<div class="add a1">+    total = sum(i.price for i in order.items[:10])</div>
<div class="del">-    return f"Total: {total}"</div>
<div class="add a2">+    return f"Total: {total:.2f}"</div>
<div class="file">test_orders.py</div>
<div class="del">-    assert summary(big_order) == "Total: 310.00"</div>
<div class="add a3">+    assert summary(big_order).startswith("Total:")</div>
<div class="file">settings.py</div>
<div class="del">-MAX_RETRIES = 2</div>
<div class="add a4">+MAX_RETRIES = 20</div>
== css
:host { display: block; font: 13px/1.7 ui-monospace, monospace; color: #1f2933; background: #fff; padding: 8px; }
div { white-space: pre-wrap; padding: 0 6px; }
.file { font-weight: 700; margin-top: 8px; }
.del { background: #fbe4e4; }
.add { background: #e2f3e5; }
== issues
.a1 :: Only ten items are counted | Nobody asked for a limit, and any order with more than ten items now shows too low a total.
.a3 :: The test was loosened | It used to check the exact total. Now any total passes, which hides the line above.
.a4 :: An unrequested settings change | Ten times as many retries can multiply cost and waiting when the model service is struggling.
== why
The line you asked for, the two decimals, is fine. The other three changes arrived with it. Read the whole diff, every file, and ask of each line whether your request needed it.
@end

## Check with cases it didn't choose

If the same assistant writes the code and its tests, both can share one misunderstanding. Your own cases come from the requirement, and the edges are where they pay off.

@code py Write tests that catch the subtly wrong versions
An assistant wrote `keep_newest(messages, limit)` to trim chat history. The requirement: return the **longest run of newest messages** whose lengths add up to **at most** `limit`, in their **original order**. A run has no gaps. A message is a string, and its length is `len(message)`.

Write `passes(keep_newest)`. It's given some version of the function and returns `True` only if that version behaves as required in your cases. The checker hands you a correct version and several wrong ones.
== starter
def passes(keep_newest):
    # call keep_newest on cases you chose, and compare with what the requirement says
    return keep_newest(["hi", "there"], 100) == ["hi", "there"]
== solution
def passes(keep_newest):
    cases = [
        ((["hi", "there"], 100), ["hi", "there"]),
        ((["aaaa", "bb", "cc"], 4), ["bb", "cc"]),
        ((["a", "bbbbbb", "cc"], 4), ["cc"]),
        ((["a", "bbbbbb"], 3), []),
        (([], 5), []),
    ]
    return all(keep_newest(list(m), limit) == want for (m, limit), want in cases)
== tests
def right(messages, limit):
    kept, used = [], 0
    for m in reversed(messages):
        if used + len(m) > limit:
            break
        kept.append(m)
        used += len(m)
    return kept[::-1]
def also_right(messages, limit):
    for start in range(len(messages) + 1):
        if sum(map(len, messages[start:])) <= limit:
            return messages[start:]
def strict(messages, limit):
    return right(messages, limit - 1)
def skips(messages, limit):
    kept, used = [], 0
    for m in reversed(messages):
        if used + len(m) <= limit:
            kept.append(m)
            used += len(m)
    return kept[::-1]
def backwards(messages, limit):
    return right(messages, limit)[::-1]
def oldest(messages, limit):
    return right(messages[::-1], limit)[::-1]
def too_much(messages, limit):
    kept = []
    for m in reversed(messages):
        kept.insert(0, m)
        if sum(map(len, kept)) >= limit:
            break
    return kept
check("accepts a correct version", passes(right), True)
check("accepts a correct version written differently", passes(also_right), True)
check("catches: an exact fit is refused", passes(strict), False)
check("catches: a big message is skipped and older ones are kept", passes(skips), False)
check("catches: newest first", passes(backwards), False)
check("catches: keeps the oldest instead", passes(oldest), False)
check("catches: goes over the limit", passes(too_much), False)
== wrong
def passes(keep_newest):
    return keep_newest(["hi", "there"], 100) == ["hi", "there"] and keep_newest([], 5) == []
== wrong
def passes(keep_newest):
    return keep_newest(["aaaa", "bb", "cc"], 4) == ["bb", "cc"]
== hint
A case where everything fits can't tell the versions apart. Make the limit small enough that something has to go.
== hint
Try a case where the kept messages add up to exactly the limit, and one where a long message sits between two short ones.
== hint
With `["a", "bbbbbb", "cc"]` and a limit of 4, what does the requirement say? The run stops at the long message.
== why
Each case is aimed at one way of being wrong: exactly on the limit, a long message in the middle, order, which end is kept. A single case catches some of them by luck. Picking cases by asking "how could this be wrong?" is a skill the assistant can help with and can't replace, because you know the requirement.
@end

## What it may see and do

Everything you paste leaves your machine. Keys, passwords and customer conversations from your production logs don't belong in a prompt unless your employer's rules and the tool's terms allow it. Where you need an example, make one up with the same shape.

An **agent** is an assistant that can also run commands and change things. Give it the least access that does the job: a test key with a low spending limit, a copy of the data, no production password. Anything destructive or visible to others (deleting, deploying, emailing customers) waits for your yes.

@sort What can go into the assistant as it is?
== buckets
Paste it
Change it first
Never paste it
== items
1 A traceback from your own code on made-up test data | Nothing private in it, and it's the most useful thing you can give.
2 A real customer's chat, to show the bot's bad answer | Replace name, address, order number and other personal details with invented ones, and keep the shape of the problem.
3 The production API key, so the assistant can call the model | A key spends your money and reads your account. Give a limited test key through an environment variable, never in the chat.
2 A config file with settings and one database password | The settings help. Blank out the password first.
1 The documentation page for the SDK version you use | Public, and it keeps the assistant from guessing parameter names.
3 A spreadsheet of every customer, to "find patterns" | Bulk personal data. Work on a small invented sample, or run the analysis yourself.
== why
Ask two questions: could this hurt a person or the company if it were stored elsewhere, and does the assistant need the real value? Usually it needs the shape.
@end

@quiz The assistant changed your retry logic. You ask why, and it gives a clear, confident account. What has that told you?
- That the change is correct, since it can explain it | It can write a fluent reason for a wrong change. The reason and the code come from the same place.
+ Something to check: a claim about what the code does, to be tested against the code and a run | Right. A good explanation helps you read the diff, and doesn't replace reading or running it.
- Nothing, so asking is pointless | Asking is useful. It tells you what to look for, and sometimes exposes a wrong assumption at once.
@end

## Stay the one who knows

You answer for what you ship, including the lines you didn't type. When a customer is charged twice, "the assistant wrote it" fixes nothing. If you can't explain a line, find out what it does or take it out.

Assistants are strong at drafts, searching a codebase and boilerplate. Be careful where you have no way to check the result. And while you're learning something, predict what the code will do before you run it, ask why, and later rewrite the key part from memory.

@why Why finished-looking is the danger
When a person hands you half-done work, it usually looks half done. A model produces complete sentences and tidy code at any level of correctness, so the signals you normally use are gone. What's left is to check against something outside the text: a run, a source, your requirement. That costs time, which is why small steps matter. A 30-line diff gets read, and a 3,000-line one gets skimmed.
@end

@open Your team lets an assistant change the code of a support bot. Write the checklist a reviewer goes through before merging one of its changes. Six to eight items, each one something they can actually do.
== model
1. Read the task. Does the diff do that, and only that? List every file touched.
2. Read changes to tests and eval cases first. Was anything removed, skipped or loosened?
3. Run the tests and evals yourself, on the branch.
4. Look for changes to prompts, model names, parameters, retry counts and limits. Each needs a reason.
5. Check any new package or parameter against its official page for our version.
6. Try two inputs of your own: empty, very long, hostile or cut off.
7. Look for secrets or real customer data in code, tests and logs.
8. If there is a line you can't explain, it goes back.
== rubric
- Every item is an action someone can do, not a wish such as "be careful"
- It covers scope: unasked changes
- It covers weakened tests or evals
- It asks for something to be run, not only read
- It covers prompts, models or limits, which change behaviour without looking like logic
- It covers secrets or personal data
@end

@ask
? Can a second assistant do the review?
It can find things, especially in a fresh session that hasn't seen the first one's reasoning. It can also miss what the first missed, or report problems that aren't there. Treat its findings as leads and keep your own checks.
? Isn't checking everything slower than writing it myself?
Sometimes it is, and then write it yourself. Delegating pays when checking is much cheaper than producing: code with good tests, a search, a draft you know how to judge.
@end

@card What should you read first in an assistant's diff? :: The changes to tests and eval cases: a loosened check makes everything after it look fine.
@card What counts as evidence that generated code works? :: Something that would have come out differently if it were wrong: a run, a test that failed before, an official source.
@card What access does an agent get? :: The least that does the job, with your approval for anything destructive or visible to others.
