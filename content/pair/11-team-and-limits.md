---
title: In a team, and when not to
goal: Agree rules a team can follow, and recognise work to keep for yourself.
min: 24
needs: work/code-review
---
Monday, a team of five. Each now produces about twice as much code as last year. Pull requests wait longer for review, two releases were rolled back last month, and the newest developer says she doesn't know how the billing code works, although she "wrote" half of it.

@quiz What's the most likely explanation?
- The assistant got worse | Possible, but nothing here points to it.
- The developers got careless | Careful people also fall behind when the work to check doubles.
+ Writing got faster, and reviewing, testing and understanding didn't | Right. The slow steps are now the ones after the code appears, and more goes into them.
- Five people is too few for this much code | It's the same five people. What changed is how much arrives for them to check.

@end

Using an assistant alone, the cost of an unread change lands on you. In a team it lands on whoever reviews it, whoever is on call when it breaks, and whoever has to change it next year.

@rule What a team agrees on
1. **Tools and data:** which assistants are allowed, and what may never be sent to them.
2. **Shared setup:** instruction files and reusable prompts live in the repository and are reviewed like code.
3. **Ownership:** whoever opens the change is its author, and answers for every line.
4. **Size:** small pull requests, one purpose each.
5. **Evidence:** the description says how it was checked.
6. **The gate:** tests and automatic checks must pass before merging, and a person reviews.
7. **People:** juniors still design, debug and pair, and someone on the team understands each area.
@end

A **pull request** asks teammates to take your change into the shared code. Its description is where a reviewer learns where to spend their care.

@walk text A description that helps the reviewer
== step
| row Description: title
**Charge late fees on overdue rentals.** The title says what changes for people.
== step
| row Description: title | what and why
**What and why:** rentals returned after the due time now add 50 per started hour, capped at one day's price. From ticket 214.
== step
| row Description: title | what and why | how checked
**How I checked it:** new tests for on time, one minute late and over the cap, all seen failing first. Ran a return by hand on the test site.
== step
| ask: What should the last section tell the reviewer? :: where to look hardest | how long the code took | which assistant was used
**Please look at:** `fees.py`, the rounding of part hours. I'm unsure whether the cap should include the deposit.
== step
| row Description: title | what and why | how checked | what to look at
**Not done:** no change to old invoices. Now the reviewer knows the claim, the evidence, the doubt and the boundary, and can test each.
@end

"The assistant reviewed it" doesn't go in the evidence section. A second assistant can catch real problems and is worth running. It isn't answerable for the result, it doesn't know what your customers were promised, and its silence proves little. It comes before a person's review and doesn't replace it.

@why Why more code can mean more breakage
DORA, a long-running research programme on software delivery, found in its 2025 survey of nearly 5,000 professionals that more AI use went with more **throughput** (changes delivered) and also more **instability** (changes that cause failures). Its summary is that AI magnifies what a team already has: good tests and small changes pay off more, and weak habits fail faster.

Speed itself is hard to judge. A 2025 trial by the research group METR found experienced open source developers 19% slower with AI tools. Its 2026 follow-up points towards a speed-up, and METR calls that data very weak evidence. Measure your own team.
@end

So measure what you care about: how long a change takes from start to live (**lead time**), how often releases cause failures, and how long it takes to recover. Lines of code and number of pull requests go up when an assistant writes, whether or not anything got better.

@quiz Your manager wants to know whether the assistant is helping. What do you track? Choose all that are useful.
+ Time from starting a change to it being live | It includes review and testing, where the new delay usually is.
+ Share of releases that need a fix or a rollback | It shows whether speed is being paid for in breakage.
- Lines of code per developer | An assistant can produce thousands of lines that nobody needed.
- Share of suggestions accepted | It rewards accepting, not being right.
+ Asking the team what has become harder | Numbers miss things like "nobody understands billing any more".

@end

## Work to keep

Some work is a poor fit for handing over. Not because an assistant can't produce something, but because you can't cheaply tell whether it's right, or because being wrong is expensive, or because the point was for **you** to do it.

| Situation | Why keep it |
|---|---|
| Nobody can say what's wanted yet | it will fill the gaps by guessing |
| A sweeping rewrite of code nobody understands | there's no way to judge the result |
| Sign-in, permissions, payments, personal data | a quiet mistake hurts people |
| A live incident | speed tempts you to run commands unread |
| Anything you can't test or check | you'd be trusting tone of voice |
| The thing you're trying to learn | doing it is the point |
| A one-line change you can type faster than describe | the description costs more |

"Keep" doesn't mean the assistant stays closed. In these cases use it to **explore**: explain the old code, list questions for the client, suggest what the logs might mean, draft test cases for you to judge. The decisions and the changes stay with a person who understands them.

@sort For each task, how would you work?
== buckets
Delegate and review
Work through it together
Do it yourself
== items
1 Add tests for a date formatting function with clear rules | Well defined, cheap to check, low risk.
1 Rename a setting across the project, with tests and a type check in place | Mechanical, and the checks catch a missed place.
2 Change how password reset links expire | Security. Use it to question your design and draft cases, with you deciding each line.
2 Untangle a 2,000 line billing module that nobody understands | Explore and explain together, add tests that pin down today's behaviour, then change small pieces.
3 Change one wrong word on the sign-up page | Typing it is quicker than asking.
3 Your first week learning SQL: write the exercise queries | The skill is what you're there for. Ask it questions after you've tried.
1 Produce a first draft of documentation for an internal script | A draft you can read and correct in minutes.
== why
Ask two questions: how would I know it's wrong, and what happens if it is? The harder the first and the worse the second, the more of the work stays with you.
@end

## Under pressure

The rules are tested on the day a release is due and a very large change appears that "passes all the tests".

@chat Release day
It's 4 pm, release is at 6. Mei opens a pull request of 3,100 lines across 40 files, mostly generated, rewriting how orders are saved. You're the reviewer.
== goal
6
== script
[a] Mei: It's all green. Can you approve? Sales promised the new filter for tonight.
> Green is green. Approved. -> ship (-3) Green means the tests that exist passed. Nobody has read a new way of saving orders.
> I can't review 3,100 lines in two hours well enough to answer for it. What does tonight actually need? -> need (2) You're honest about the limit and look for the real requirement.
> This is AI slop. Redo it. -> hurt (-2) It attacks her and solves nothing.
[need] Mei: Just the filter, honestly. The assistant rewrote the saving code while it was at it.
> Then can we split it? The filter alone tonight, the rewrite later in small pieces. -> split (3) The promise is kept and the risk waits until it can be read.
> OK, I'll skim the rewrite while you fix the filter. -> ship (-2) Skimming order-saving code is approving it unread.
[hurt] Mei: I spent all week on this.
> Sorry, that was unfair. What does tonight actually need? -> need (1) You recovered, and you're back on the problem.
> Then spend another. -> war (-2) The release is missed and so is the working relationship.
[split] Mei: Pulling out the filter... it's 120 lines. But two of its tests depend on the new saving code.
> Delete those two tests for now. -> thin (-1) Now the filter's gate is weaker than it looks.
> Let's rewrite those two against the old code, and I'll review the 120 lines properly. -> good (3) The change is small enough to read, and still checked.
[ship] Mei: You're a lifesaver.
END At 9 pm some orders are saved without their addresses. Nobody on the team can say why, because nobody has read the code.
[war] Mei: I'll ask someone else.
END Someone else approves it at 5:55 without opening it.
[thin] Mei: Done, green again.
END The filter ships. The two things those tests covered are now unchecked, and no one wrote that down.
[good] Mei: OK. I'll open the rewrite next week in pieces, and say how each was checked.
END The filter ships at 5:40 with a review that means something. The rewrite arrives in five readable changes.
== debrief
You didn't argue about whether generated code is good. You named what you could answer for, found what was needed tonight, and made the change small.
@end

## Writing the rules down

Rules that forbid too much get ignored quietly. If the team bans assistants outright while people find them useful, some will use personal accounts, and then company code goes somewhere nobody chose and nobody checks. An approved tool with clear limits is safer than a secret one.

The same care applies to people. In a 2025 survey of 319 knowledge workers, people who mostly work with information, those who trusted the tool more reported doing less critical thinking about its output. A team can push back on that by having authors explain their changes aloud now and then, and by letting juniors design and debug before they ask.

@spot text One line in this team's draft rules will cause trouble. Which?
== code
1. Use the assistant under the company account only.  ~~ keeps data under the terms the company agreed to
2. Never paste customer data or keys into it.  ~~ a clear limit that people can follow
3. The author explains any line a reviewer asks about.  ~~ this is what ownership means
4. Keep pull requests to one purpose.  ~~ small changes get read
5. A change that the assistant has reviewed may be merged by its author alone. #!!
6. Incidents: the assistant may suggest, a person runs commands.  ~~ help without unread commands on production
== why
Line 5 removes the one person besides the author who would look. The assistant that reviews can share the blind spots of the one that wrote, and it can't be asked on Monday why it let something through.
@end

@open Write one page of rules for a team of five starting to use coding agents on a shop's website.
== model
**Tools:** the company's assistant account only. No customer data, keys or production passwords are ever sent; use invented examples. **Agents:** work on a branch in a sandbox, no access to production, and a person confirms installs, pushes and deletes. **Shared files:** `AGENTS.md` holds build and test commands and our traps; changes to it are reviewed. **Changes:** one purpose per pull request, about 300 lines at most. The author has read every line and says how it was checked and what they're unsure of. **Gate:** tests and checks pass, and one other person approves. An AI review may run first and doesn't count as approval. **Keep for people:** sign-in, payments, personal data and incidents are designed and decided by us. **Learning:** new joiners try first and pair weekly. **Review these rules** in two months, looking at lead time, rollbacks and what people say has got harder.
== rubric
- Says which tools and which data, concretely
- Makes the author answerable and requires a person's review
- Limits change size and asks for evidence
- Names work that stays with people
- Protects learning and shared understanding
- Says how you'll tell whether it works, not counted in lines of code
@end

@ask
? Should we label code that an assistant wrote?
Some teams do, and it can help while you're learning where problems come from. It mustn't lower the author's responsibility. "The assistant wrote that part" is never an answer in review.
? What if a teammate refuses to use it at all?
That's fine if their work meets the same bar. Judge changes by what they do and how they were checked.
? Our tests are weak. Should we start anyway?
Start with the assistant helping you write tests, reading each one against what the code should do. Handing over large changes before you have a gate is where the breakage comes from.
@end

@card Who is the author of generated code in a pull request? :: The person who opened it. They answer for every line.
@card What should a team measure instead of lines of code? :: Lead time, how often releases fail, and how fast they recover.
@card Two questions for deciding whether to delegate a task? :: How would I know it's wrong, and what happens if it is?
