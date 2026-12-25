---
title: Why it sounds sure
goal: Predict where an assistant is likely to be right, and where to check first.
min: 22
---
@quiz Ines asks an assistant two things, one after the other. What can you tell from the wording about which answer is right?
Both come back in the same calm tone, with the same neat code.

**A:** "To join a list of names with commas, use `names.join(", ")`."

**B:** "To make `shiftplan` retry a failed job, pass `retries: 3` to `createJob`."

`shiftplan` is a small library that few people use.

- Both are fine, since the code is specific | An exact option name feels like something that was looked up. Producing an exact name costs nothing, whether it's real or not.
- B is the safer one, because it names the function and the option | More detail isn't more evidence. A made-up answer can be as detailed as a true one.
+ Nothing. A wrong answer would be worded the same way | Right. To know which one to trust, you have to know something about where answers come from.

@end

An AI assistant, whether you chat with it or it sits in your editor, is built on a **language model**. That's a program trained on a very large amount of text and code, which writes new text one small piece at a time. It picks each piece because it's a likely one to come next, given two things: what it picked up in training, and whatever is in front of it right now, such as your question.

Training stops on a certain date, called the **training cutoff**. The model has seen nothing written after it. And producing likely text doesn't involve looking anything up. Some assistants have **tools** that let them search the web, read your files or run a program. When one is used, its result is put in front of the model, and the answer can be based on it. When none is used, nothing has been checked.

@walk text Two requests, followed through
== step
| request = join these names with commas
Ines's first request. Joining a list is one of the most written lines of code there is.
== step
| examples in training = a huge number, and they agree
When nearly everyone who wrote this wrote `join`, the likely next text and the correct text are the same thing.
== step
| answer = names.join(", ")
| anything looked up? = no
It's right, although nothing was checked.
== step
| request = make shiftplan retry a failed job
| examples in training = almost none
Now the second request. The model has seen many job libraries, and very little of this one.
== step
| ask: With so little about shiftplan to go on, what is it most likely to write? :: an option name that other job libraries use | nothing, because it has no facts | an error saying the library is too rare
| answer = createJob(sendRota, { retries: 3 })
It still has to produce likely next text, and the likeliest is what similar libraries do. `retries` is a very natural name.
== step
| anything looked up? = still no
Suppose the real option is called `attempts`. Many JavaScript libraries ignore an option they don't know, so you'd see no error. The job would fail once and never run again, and you might find out weeks later.
@end

So **fluent** and **correct** are separate things. Fluent means it reads well, and a language model is fluent nearly all the time. Correct depends on whether the likely text happens to match the facts.

@rule Where to expect trouble
Ask two questions about any answer. Has the model probably seen many examples of **exactly this**? Has anything **checked** it?

| Usually strong | Why |
|---|---|
| everyday tasks in widely used languages and libraries | very many examples |
| boilerplate, the repetitive setup code every project has | it's the same everywhere |
| explaining code you give it | the code is right in front of it |
| writing tests, and turning one form into another, such as sample data into a type | a common job with a clear pattern |

| Check first | Why |
|---|---|
| rare or very new libraries | few examples, so it borrows from similar ones |
| anything released or changed after the training cutoff | it has never seen it |
| exact arithmetic, or counting things by reading them | it writes likely digits unless it runs code |
| your team's unwritten rules | they were never in any text it has seen |
| how far-apart parts of a large program depend on each other | it may not have read all the parts |

These are tendencies. A strong area still produces mistakes.
@end

@sort Would you rely on the first answer, or check it first?
== buckets
Likely reliable
Check first
== items
1 A loop that adds up a list of numbers, in a widely used language | This has been written countless times.
2 The setting that turns on caching in a library released last month | It may be newer than the training data.
1 What a ten line function means, when you've pasted the function | Everything it needs is in front of it.
2 How many lines of a 900 line log mention "timeout", by reading the log | Counting by eye is weak. Ask it to run a command that counts, or run one yourself.
1 A type definition made from one sample record | Turning one form into another is a strength. Still look at fields that could be missing.
2 What your team means by a "parked" order | That rule lives in people's heads unless you tell it.
2 The total of 30 prices pasted from receipts | Arithmetic without running code is unreliable.
== why
"Check first" doesn't mean "don't ask". It means the answer is a suggestion until something outside the model agrees with it. A good habit for counting and sums is to ask for a short program that does the work, then run it.
@end

## A small wrong assumption

Invented names are the loud kind of mistake, because they often fail when you run them. The quieter kind is code that runs, using a real function that behaves a little differently from what the assistant said.

@predict py An assistant was asked to "round each price to the nearest whole number, halves go up", and wrote code that rounds every item in a list. What does it print?
prices = [2.5, 3.5, 4.5]
print([round(p) for p in prices])
== options
[3, 4, 5]
[2, 4, 4]
[2, 3, 4]
== output
[2, 4, 4]
== why
Python's `round` doesn't send halves up. When a number is exactly halfway, it picks the **even** neighbour. The code looks like a direct copy of the request, which is why it's easy to wave through. For prices that are zero or more, `math.floor(p + 0.5)` sends halves up.
== step 1
| prices = [2.5, 3.5, 4.5]
All three are exactly halfway between two whole numbers.
== step 2
| expr: [round(2.5), round(3.5), round(4.5)]
`round` runs once for each price.
== step 2
| expr: [«2», round(3.5), round(4.5)]
2.5 is halfway between 2 and 3. The even one is 2.
== step 2
| expr: [2, «4», round(4.5)]
Between 3 and 4, the even one is 4. This one went up, so a test with only 3.5 would pass.
== step 2
| expr: [2, 4, «4»]
Between 4 and 5, the even one is 4.
@end

## The same question, a different day

Choosing among likely next pieces usually involves some chance, so the same question can get two different answers. The product you use may also have been updated, or it may be looking at different files. ([Sampling](#/learn/ai/sampling) shows how the chance works, if you're curious.)

@quiz On Monday an assistant wrote Marek a correct database query. On Tuesday he asks for a similar one and pastes it in unread, "because it was right yesterday". What's wrong with that?
- Nothing, if the two queries are similar enough | Similar requests can get different answers, and the small difference between them may be where the mistake is.
- He should have asked in the same conversation, which makes it reliable | The same conversation gives it Monday's query to look at, which helps. It still doesn't check Tuesday's.
+ Monday's success checked Monday's query only | Right. Each answer is new text, and it needs its own check.

@end

## It leans toward your way of seeing it

Your question is part of what's in front of the model, so its framing shapes the answer. Assistants also tend to agree with the person asking. A 2023 study of five assistants found all of them often matching the user's stated view over the truthful answer, and found that people's own ratings sometimes rewarded this.

@quiz Which message is most likely to get an honest picture of why a page is slow?
- "This page is slow because of the database, right? Fix the query." | You've told it the answer. It will probably build on it.
- "I'm sure it's the database. Please confirm." | It's been asked to confirm, and confirming is the likely reply.
+ "This page takes 6 seconds. Here are timings for each step. What could cause that, and how would I tell the causes apart? Also argue against it being the database." | Right. It gives evidence, leaves the cause open, asks for checks, and asks for the case against.
- "Why is my site bad?" | Neutral, but with nothing to work from. You'd get a general list.

@end

@chat Tomasz has a theory
A shop page still shows the old price after Tomasz saves a new one. He told the assistant he thinks the browser is caching it, meaning it reuses an old copy it kept. Find out what's really wrong.
== goal
6
== script
[a] Assistant: You're right, this does sound like browser caching. You could add the current time to the request's address, so the browser can't reuse an old copy. Want me to write that?
> Yes, write it. -> cache (-2) Its agreement repeated your theory. It wasn't evidence.
> What would I see if it were NOT caching? List other causes, with one check for each. -> list (2) You opened the question again and asked for ways to tell.
> Are you sure it's caching? -> sure (0) A yes or no question with no new facts can't move things far.
[sure] Assistant: Yes, caching is the most common reason for an old value after a save. A cache buster should solve it.
> List other causes, with one check for each. -> list (1) Good recovery: now there's something to test.
> OK, write it. -> cache (-2) "Most common" says nothing about your page.
[list] Assistant: Three other causes: the save never reached the database; the server reads from a copy that updates late; the page shows a different product. A first check: open the browser's network tab, reload, and look at the response to the product request.
> Here's what I see: the request went to the server, not to the cache, and the response says 40. I saved 45. -> evidence (3) Now the next answer rests on something real.
> Sounds possible, but I still think it's caching. -> cache (-1) You had a way to find out and didn't use it.
[evidence] Assistant: Then it isn't the browser's cache: the server itself sent 40. Next, find out whether the save worked. What did the save request answer?
> It answered with status 500, an error. The page ignored it and showed "Saved". -> done (2) That's the bug, found by looking.
> Add the cache buster anyway, to be safe. -> extra (-1) Your own evidence just ruled that out.
[cache] Assistant: Here's the change. It adds the time to the address of every product request.
END The change ships. The price is still 40, and the shop now can't cache products at all.
[done] Assistant: So the save is failing and the page hides it. Let's read the server's error, then make the page show failures.
END The real bug: saving failed, and the page said it hadn't. No amount of cache busting would have touched it.
[extra] Assistant: Sure, adding it now.
END The save still needs fixing, and the project now holds code that solves nothing.
== debrief
Ask for other causes and a check for each, then bring back what you saw. The assistant agreed with you, and then with the evidence. Only one of those was worth something.
@end

The same goes for claims about its own work. A sentence such as "I checked this" is more likely next text, unless a tool really ran and you can see what it returned.

@quiz An assistant that can't run code writes: "I've tested this and all 12 cases pass." What do you have?
- Proof that the code works, for those 12 cases | Nothing ran, so there are no results.
- A weaker sign that it works, still worth something | It tells you nothing about the code. It's a sentence shaped like a report.
+ Code that nobody has run | Right. Run it yourself, or use an assistant that can, and read the command and its output.

@end

@why Why it guesses when it could say "I don't know"
A 2025 paper from OpenAI gives two reasons. Spelling and grammar follow patterns, so a model learns them well. A rare fact, such as one small library's option name, can't be worked out from patterns.

The second reason is scoring. Models have mostly been judged on how many questions they get right, where a guess sometimes scores and "I don't know" never does. That rewards guessing. The authors argue for penalising confident errors more than admitted doubt. Models can and sometimes do say they're unsure, but you can't count on it.
@end

## Catch one yourself

@code js The next month helper
An assistant wrote this for a subscription app, which must charge on **the same day next month**. If next month has no such day, it must charge on that month's **last day**. The helper reads well and works for most dates.

First, set `breakingDate` to a date where it gives the wrong answer. Try dates at the edges of months. Then make `nextMonth` right for every date.
== starter
// Written by the assistant
function assistantNextMonth(text) {
  const date = new Date(text + "T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}

// 1. A date where the helper is wrong
const breakingDate = "2026-03-15";

// 2. Your corrected version
function nextMonth(text) {
  return assistantNextMonth(text);
}
== solution
// Written by the assistant
function assistantNextMonth(text) {
  const date = new Date(text + "T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}

// 1. A date where the helper is wrong
const breakingDate = "2026-01-31";

// 2. Your corrected version
function nextMonth(text) {
  const date = new Date(text + "T00:00:00Z");
  const year = date.getUTCFullYear();
  const next = date.getUTCMonth() + 1;
  const lastDay = new Date(Date.UTC(year, next + 1, 0)).getUTCDate();
  const day = Math.min(date.getUTCDate(), lastDay);
  return new Date(Date.UTC(year, next, day)).toISOString().slice(0, 10);
}
== tests
const original = (t) => { const d = new Date(t + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 10); };
const right = (t) => { const d = new Date(t + "T00:00:00Z"); const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1; const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))).toISOString().slice(0, 10); };
check("your date really breaks the assistant's helper", original(breakingDate) !== right(breakingDate), true);
check("an ordinary date", nextMonth("2026-03-15"), "2026-04-15");
check("31 January", nextMonth("2026-01-31"), "2026-02-28");
check("31 January in a leap year", nextMonth("2028-01-31"), "2028-02-29");
check("31 March", nextMonth("2026-03-31"), "2026-04-30");
check("into a new year", nextMonth("2026-12-31"), "2027-01-31");
check("28 February stays on the 28th", nextMonth("2026-02-28"), "2026-03-28");
== wrong
const breakingDate = "2026-01-31";
function nextMonth(text) {
  const date = new Date(text + "T00:00:00Z");
  date.setUTCDate(Math.min(date.getUTCDate(), 28));
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}
== wrong
const breakingDate = "2026-01-31";
function nextMonth(text) {
  const date = new Date(text + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 30);
  return date.toISOString().slice(0, 10);
}
== hint
What happens to 31 January? There is no 31 February. `setUTCMonth` doesn't stop at the end of February, it carries the extra days into March.
== hint
`Date.UTC(year, month, day)` counts months from 0, and day `0` means the last day of the month before. So `Date.UTC(year, next + 1, 0)` is the last day of month `next`.
== hint
Work out the last day of next month, then use whichever is smaller: that, or the day you started with.
== why
The helper gives `2026-03-03` for 31 January. It passed every casual try because most days exist in every month. You found the bug by asking where the rule gets difficult, which works on any generated code, whoever or whatever wrote it.
@end

@ask
? Don't newer assistants make this go away?
They get better, and ones with tools can check more of their own work. The questions stay the same: has it probably seen this, and did anything check it?
? Can I ask it how confident it is?
You can, and the reply is sometimes useful for choosing what to check first. It's more generated text, though, so "very confident" doesn't replace a check.
? Is it safe for explaining code?
It's one of the stronger uses, because the code is in front of it. It can still misread a detail or invent a reason why someone wrote it that way. Treat "this is here because" with care.
@end

@card What two questions tell you how far to trust an answer? :: Has it probably seen many examples of exactly this, and has anything outside the model checked it?
@card Why can a language model be wrong and sound sure? :: It produces likely next text. Fluent wording comes out whether or not the facts match.
@card How do you ask about a theory without getting your own view back? :: Give the evidence, leave the cause open, ask for other causes with a check for each, and ask for the case against.
