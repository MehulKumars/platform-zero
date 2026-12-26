---
title: Why it sounds sure
goal: Predict where an assistant is likely to be right, and where to check first.
min: 18
v: 2
---
Ines asks an AI assistant two questions, one after the other. Both answers come back in the same calm tone, with the same neat code. The second is about `shiftplan`, a small Python library that few people use.

@flow Two questions, one tone
== between Ines | Assistant
== steps
1 > 2 in Python, how do I join names?
2 > 1 use `", ".join(names)`
1 > 2 how do I make `shiftplan` retry?
2 > 1 put `retries: 3` in its settings file
@end

@quiz From the wording alone, what can you tell about which answer is right?
- Both are fine, since the code is specific | An exact option name feels like something that was looked up. Producing an exact name costs nothing, whether it's real or not.
- The second is safer, because it names the function and the option | More detail isn't more evidence. A made-up answer can be as detailed as a true one.
+ Nothing. A wrong answer would be worded the same way | Right. To know which one to trust, you have to know something about where answers come from.
@end

## Likely isn't the same as checked

Such an assistant is built on a **language model**: a program trained on a very large amount of text and code, which writes new text one small piece at a time.

@pic Where each next piece comes from
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="160" height="56" rx="8"/>
  <text x="90" y="53">its training</text>
  <rect class="box" x="10" y="110" width="160" height="56" rx="8"/>
  <text x="90" y="135">what's in front</text>
  <text class="soft" x="90" y="156">of it now</text>
  <path d="M170 48l80 34M170 138l80-34"/>
  <rect class="main" x="250" y="66" width="200" height="56" rx="8"/>
  <text x="350" y="99">a likely next piece</text>
</svg>
== alt
What the model learned in training and what is in front of it now both feed into choosing a likely next piece of text.
@end

Training stops on a certain date, the **training cutoff**. The model has seen nothing written after it.

Writing likely text doesn't involve looking anything up. Some assistants have **tools** that search the web, read your files or run a program, and put the result in front of the model. When no tool is used, nothing has been checked.

@word training cutoff :: The date where a model's training data ends. It has seen nothing written later.
@word language model, language models :: A program trained on a huge amount of text, which writes by picking likely next pieces.

@walk text Two requests, followed through
== step
| request = join these names with commas
Joining a list is one of the most written lines of code there is.
== step
| examples in training = a huge number, and they agree
When nearly everyone who wrote this wrote `join`, the likely next text and the correct text are the same thing.
== step
| answer = ", ".join(names)
| anything looked up? = no
It's right, although nothing was checked.
== step
| request = make shiftplan retry a failed job
| examples in training = almost none
The model has seen many job libraries, and very little of this one.
== step
| ask: With so little about shiftplan to go on, what is it most likely to write? :: a setting name that other job libraries use | nothing, because it has no facts | an error saying the library is too rare
| answer = retries: 3
It still has to produce likely next text, and the likeliest is what similar libraries do.
== step
| anything looked up? = still no
Suppose the real setting is called `attempts`. Many tools ignore a setting they don't know, so you'd see no error. The job would fail once and never run again.
@end

So **fluent** and **correct** are separate things. Fluent means it reads well, and a language model nearly always is.

## Where to expect trouble

Ask two things about any answer. Has the model probably seen many examples of **exactly this**? Has anything **checked** it?

@pic Two questions about any answer
<svg viewBox="0 0 460 210">
  <rect class="box" x="90" y="34" width="170" height="70" rx="8"/>
  <rect class="good" x="270" y="34" width="180" height="70" rx="8"/>
  <rect class="bad" x="90" y="114" width="170" height="70" rx="8"/>
  <rect class="box" x="270" y="114" width="180" height="70" rx="8"/>
  <text class="soft" x="175" y="22">not checked</text>
  <text class="soft" x="360" y="22">checked</text>
  <text class="soft" x="42" y="74">common</text>
  <text class="soft" x="42" y="154">rare</text>
  <text x="175" y="74">likely right</text>
  <text x="360" y="74">rely on it</text>
  <text x="175" y="154">check first</text>
  <text x="360" y="154">it held up</text>
</svg>
== alt
A square split in four. Common and checked: rely on it. Common and not checked: likely right. Rare and not checked: check first. Rare but checked: it held up.
@end

@rule Strong, and check first
| Usually strong | Check first |
|---|---|
| everyday tasks in widely used languages | rare or very new libraries |
| the repetitive setup code every project has | anything changed after the training cutoff |
| explaining code you give it | exact sums, or counting by reading |
| writing tests | your team's unwritten rules |
| turning one form into another, such as sample data into a type | how far-apart parts of a large program depend on each other |

These are tendencies. A strong area still produces mistakes.
@end

@sort Would you rely on the first answer, or check it first?
== buckets
Likely reliable
Check first
== items
1 A few lines that add up a list of numbers, in a widely used language | This has been written countless times.
2 The setting that turns on caching in a library released last month | It may be newer than the training data.
1 What a ten line function means, when you've pasted the function | Everything it needs is in front of it.
2 How many lines of a 900 line log mention "timeout", by reading the log | Counting by eye is weak. Ask it to run a command that counts.
1 A type definition made from one sample record | Turning one form into another is a strength. Still look at fields that could be missing.
2 What your team means by a "parked" order | That rule lives in people's heads unless you tell it.
2 The total of 30 prices pasted from receipts | Arithmetic without running code is unreliable.
== why
"Check first" doesn't mean "don't ask". The answer is a suggestion until something outside the model agrees with it. For counting and sums, ask for a short program that does the work, then run it.
@end

@why Why it guesses instead of saying "I don't know"
A 2025 paper from OpenAI gives two reasons. Spelling and grammar follow patterns, so a model learns them well. A rare fact, such as one small library's option name, can't be worked out from patterns.

The second is scoring. Models have mostly been judged on how many questions they get right, where a guess sometimes scores and "I don't know" never does. Models can say they're unsure, but you can't count on it.
@end

## Code that runs, and is still wrong

Invented names are the loud kind of mistake, because they often fail when you run them. The quieter kind uses a real function that behaves a little differently from what you asked.

Ines asks: "round each price to a whole number, halves go up". The assistant uses the language's `round`. In some languages, Python among them, `round` doesn't send halves up. A number exactly halfway goes to the **even** neighbour.

@pic Halves go to the even neighbour
<svg viewBox="0 0 460 130">
  <text x="70" y="30">2.5</text>
  <text x="230" y="30">3.5</text>
  <text x="390" y="30">4.5</text>
  <path d="M70 42v30M230 42v30M390 42v30"/>
  <rect class="bad" x="42" y="72" width="56" height="44" rx="8"/>
  <text class="big" x="70" y="101">2</text>
  <rect class="good" x="202" y="72" width="56" height="44" rx="8"/>
  <text class="big" x="230" y="101">4</text>
  <rect class="bad" x="362" y="72" width="56" height="44" rx="8"/>
  <text class="big" x="390" y="101">4</text>
</svg>
== alt
2.5 becomes 2, 3.5 becomes 4 and 4.5 becomes 4. Only one of the three went up as asked.
@end

A test with only 3.5 would pass. That's the pattern: right for the value you happened to try.

@quiz A subscription app must charge on the same day next month, or on that month's last day if the day doesn't exist. An assistant wrote it. Which start dates are worth trying? Choose all that apply.
+ 31 January | Right. There's no 31 February, so this is where "same day" breaks.
+ 31 March | Right. April stops at 30.
- 15 March | Every month has a 15th. It passes however the code handles short months.
+ 31 December | Right. It crosses into a new year, another place where date code slips.
@end

You found the hard dates by asking where the rule gets difficult. That works on any generated code, without reading a line of it.

### The same question, another day

Choosing among likely pieces usually involves some chance, so the same question can get two different answers. Monday's working answer checked Monday's answer only.

## It leans your way

@flow The same fact, asked two ways
== between You | Assistant
== steps
1 > 2 it's the database, right?
2 > 1 yes, it's likely the database
1 > 2 here are timings. What could it be?
2 > 1 several causes, and a check for each
@end

Your question is part of what's in front of the model, so its framing shapes the answer. Assistants also tend to agree with whoever is asking. A 2023 study of five assistants found all of them often matching the user's stated view over the truthful answer.

@quiz Which message is most likely to get an honest picture of why a page is slow?
- "This page is slow because of the database, right? Fix it." | You've told it the answer. It will probably build on it.
- "I'm sure it's the database. Please confirm." | It's been asked to confirm, and confirming is the likely reply.
+ "This page takes 6 seconds. Here are timings for each step. What could cause that, and how would I tell the causes apart? Also argue against it being the database." | Right. It gives evidence, leaves the cause open, and asks for checks and for the case against.
- "Why is my site bad?" | Neutral, but with nothing to work from. You'd get a general list.
@end

@chat Tomasz has a theory
A shop page still shows the old price after Tomasz saves a new one. He told the assistant he thinks the browser is caching it, meaning it reuses an old copy it kept. Find out what's really wrong.
== goal
6
== script
[a] Assistant: You're right, this does sound like browser caching. You could add the current time to the address, so the browser can't reuse an old copy. Want me to write that?
> Yes, write it. -> cache (-2) Its agreement repeated your theory. It wasn't evidence.
> What would I see if it were NOT caching? List other causes, with one check for each. -> list (2) You opened the question again and asked for ways to tell.
> Are you sure it's caching? -> sure (0) A yes or no question with no new facts can't move things far.
[sure] Assistant: Yes, caching is the most common reason for an old value after a save.
> List other causes, with one check for each. -> list (1) Good recovery: now there's something to test.
> OK, write it. -> cache (-2) "Most common" says nothing about your page.
[list] Assistant: Three others: the save never reached the database, the server reads from a copy that updates late, or the page shows a different product. A first check: open the browser's network tab, reload, and look at the reply for the product.
> Here's what I see: the request went to the server, not to the cache, and the reply says 40. I saved 45. -> evidence (3) Now the next answer rests on something real.
> Sounds possible, but I still think it's caching. -> cache (-1) You had a way to find out and didn't use it.
[evidence] Assistant: Then it isn't the browser's cache: the server itself sent 40. Next, find out whether the save worked. What did the save answer?
> It answered with status 500, an error. The page ignored it and showed "Saved". -> done (2) That's the bug, found by looking.
> Add the time to the address anyway, to be safe. -> extra (-1) Your own evidence just ruled that out.
[cache] Assistant: Here's the change. It adds the time to the address of every product request.
END The change ships. The price is still 40, and the shop now can't cache products at all.
[done] Assistant: So the save is failing and the page hides it. Let's read the server's error, then make the page show failures.
END The real bug: saving failed, and the page said it hadn't. No amount of cache busting would have touched it.
[extra] Assistant: Sure, adding it now.
END The save still needs fixing, and the project now holds code that solves nothing.
== debrief
Ask for other causes and a check for each, then bring back what you saw. The assistant agreed with you, and then with the evidence. Only one of those was worth something.
@end

The same goes for claims about its own work. "I checked this" is more likely next text, unless a tool really ran and you can see what it returned.

@quiz An assistant that can't run code writes: "I've tested this and all 12 cases pass." What do you have?
- Proof that the code works, for those 12 cases | Nothing ran, so there are no results.
- A weaker sign that it works, still worth something | It tells you nothing about the code. It's a sentence shaped like a report.
+ Code that nobody has run | Right. Run it yourself, or use an assistant that can, and read the command and its output.
@end

@ask
? Don't newer assistants make this go away?
They get better, and ones with tools can check more of their own work. The questions stay the same: has it probably seen this, and did anything check it?
? Can I ask it how confident it is?
You can, and the reply can help you choose what to check first. It's more generated text, though, so "very confident" doesn't replace a check.
? Is it safe for explaining code?
It's one of the stronger uses, because the code is in front of it. It can still invent a reason why someone wrote it that way, so treat "this is here because" with care.
@end

@card What two questions tell you how far to trust an answer? :: Has it probably seen many examples of exactly this, and has anything outside the model checked it?
@card Why can a language model be wrong and sound sure? :: It produces likely next text. Fluent wording comes out whether or not the facts match.
@card How do you ask about a theory without getting your own view back? :: Give the evidence, leave the cause open, ask for other causes with a check for each, and ask for the case against.
