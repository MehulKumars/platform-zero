---
title: What it can see
goal: Give an assistant the facts it has no way of getting for itself.
min: 17
v: 2
needs: pair/how-it-answers
---
On Thursday, Farid and an assistant spent an hour working out that his project must always store times in UTC, the world's reference time zone. On Friday he opens a new conversation and asks for a booking form. The code saves local time.

@flow Two days, two conversations
== between Farid | Assistant
== steps
1 > 2 Thursday: we agree, store UTC
1 . closes the conversation
1 > 2 Friday: write a booking form
2 > 1 code that saves local time
@end

@quiz Why did Friday's assistant get it wrong?
- It learned the rule on Thursday and then forgot some of it | Talking to it doesn't train it there and then, so there was no learned rule to fade.
+ Friday's conversation didn't contain the rule, and nothing else put it there | Right. What it worked with on Friday was Friday's text and whatever it was given or read.
- It decided local time was better for a booking form | It may well write local time by habit, but it had no rule to weigh that habit against.
@end

### What's in front of it

The model doesn't change because you talked to it. Everything specific to your work has to be in front of it at the moment it answers. That material is its **context**.

@pic What makes up the context
<svg viewBox="0 0 460 260">
  <rect class="box" x="10" y="10" width="200" height="40" rx="8"/>
  <text x="110" y="36">your message</text>
  <rect class="box" x="10" y="60" width="200" height="40" rx="8"/>
  <text x="110" y="86">the conversation</text>
  <rect class="box" x="10" y="110" width="200" height="40" rx="8"/>
  <text x="110" y="136">files and output</text>
  <rect class="box" x="10" y="160" width="200" height="40" rx="8"/>
  <text x="110" y="186">standing notes</text>
  <path d="M210 30l60 80M210 80l60 40M210 130h60M210 180l60-40"/>
  <rect class="main" x="270" y="100" width="180" height="60" rx="10"/>
  <text x="360" y="136">the model</text>
  <rect class="dash" x="10" y="210" width="440" height="40" rx="8"/>
  <text class="soft" x="230" y="236">plus general knowledge from training</text>
</svg>
== alt
Your message, the conversation, files and output, and standing notes all feed the model, on top of general knowledge from training.
@end

It can't see your screen, your running program, your team's chat or yesterday, unless something brings it in. Some products keep notes between conversations, and that works by putting text back in.

@word ~context :: Everything an assistant has in front of it when it answers: your message, the conversation, files and standing notes.

## Say what you know

"Fix the login bug" leaves it to guess which bug, where it is and how anyone would know it's fixed. It will guess, and the guess will read like knowledge.

@walk text Building a message that can be acted on
The same request, filled in one fact at a time.
== code
Users say login fails after the app has been left open.
It happens in the web app, with version 2 of our sign-in package.
The check is in src/auth/refresh. The server answers 401 "token expired".
I tried reloading the page, which works, so signing in itself is fine.
Write a failing test that shows the problem, then fix it.
Done when that test and the others pass. Don't change the server.
== step 1
| known = the symptom, and when it happens
The **symptom** is what someone actually sees. "After being left open" already points away from the password check.
== step 2
| known = symptom, versions
The same function can behave differently between versions, and the model's habit may come from an older one.
== step 3
| known = symptom, versions, place, exact error
The file saves it a search. 401 is the web's status code for "you're not signed in". The exact error, copied and not retold, can be matched against real code.
== step 4
| known = symptom, versions, place, error, what was tried
| ruled out = the password check
This stops it suggesting what you've done already.
== step 5 6
| known = symptom, versions, place, error, attempts, the finish line
The last two lines say what to do and how to tell that it's done.
@end

For bigger jobs, add **an example to copy**. "Build the returns page the same way as the orders page" says more about your style than a page of adjectives.

@quiz A page crashes with `cannot read "name" of nothing`. Which message gives the best chance of a right answer?
- "My invoice page is broken, how do I fix it?" | It has to guess the error, the file and the data.
+ The full error with its file and line numbers, the code on that line, one example of the data it received, and "it started after we added guest orders" | Right. The error, the code, the real data and what changed.
- The whole project folder, with "find the bug" | The answer is in there somewhere, under thousands of irrelevant lines, and the error itself is missing.
- "I get an error about name" | A retelling drops the line numbers, which say where to look.
@end

## More isn't better

A model can take in only a limited amount at once. That limit is its **context window**. The conversation, the files it read and every command's output all take room in it.

@pic One long conversation
<svg viewBox="0 0 460 140">
  <rect class="open" x="10" y="30" width="440" height="56" rx="8"/>
  <rect class="box" x="18" y="38" width="80" height="40" rx="4"/>
  <text x="58" y="63">task A</text>
  <rect class="bad" x="104" y="38" width="96" height="40" rx="4"/>
  <text x="152" y="63">bad try</text>
  <rect class="box" x="206" y="38" width="100" height="40" rx="4"/>
  <text x="256" y="63">old files</text>
  <rect class="main" x="312" y="38" width="130" height="40" rx="4"/>
  <text x="377" y="63">today's task</text>
  <text class="soft" x="230" y="120">all of it is read, and all of it can steer</text>
</svg>
== alt
A context window holding an earlier task, a bad attempt, old files and today's task. Only the last part is wanted.
@end

Long before the room runs out, leftovers get in the way. So give what bears on the task, and use **one conversation per piece of work**. A tool that reads your files can fetch the rest if you name where to look.

@word ~context window :: The most an assistant can take in at once: the conversation, files and output together.

@quiz Meera has corrected the assistant three times on the same date bug. Each new attempt mixes in parts of the old wrong ones. What's the best move?
- Tell it a fourth time, more firmly | The failed attempts are still in front of it, and there are now more of them.
+ Start a new conversation with one message that includes what she learned from the failures | Right. The new one gets the facts without the wrong code.
- Start a new conversation and send the original message again | It drops the clutter, and also everything she learned. Expect the same first mistake.
- Paste the whole file again under the conversation | More copies of the same text, and the old attempts stay.
@end

## Notes that load every time

Some facts are needed every single time, such as how to run the tests. Most coding assistants can load a **project instruction file** at the start of each **session**, which means each new conversation. `AGENTS.md`, a plain text file in the project's folder, is read by many tools. Some have their own as well.

@rule What goes in the file
| Put in | Leave out |
|---|---|
| the commands to build and test | what the code already shows |
| conventions you couldn't guess | general advice such as "write clean code" |
| traps: things that look right and aren't | anything about today's task only |
| what must not be edited, and what to do instead | secrets such as passwords and keys |

Keep it short, fix stale lines, and review changes to it like code.
@end

@sort A line for the instruction file, or not?
== buckets
Put it in the file
Leave it out
== items
1 Run tests with `make test-once`. Plain `make test` keeps watching and never finishes. | A command plus a trap, and nobody would guess it.
2 This project is a web app. | It can see that from the files.
1 Money is stored as whole cents, never as decimals. | A convention that's costly to get wrong.
2 Be careful and think hard. | It names no action, so it changes nothing you can point to.
1 Don't edit `generated/`. Change `schema.json` and run `make generate`. | What not to touch, and what to do instead.
2 Today I'm fixing the search box. | True for one day. It belongs in today's message.
2 The `components` folder holds components. | The name already says so.
== why
The test for a line: without it, would the assistant probably get something wrong? If not, the line only makes the others easier to miss.
@end

A line in the file is still only text. The assistant usually follows it, and nothing forces it to. A rule that **must** hold needs something that runs: a test, a permission that blocks the action, or a check on every change.

@spot text One line in this `AGENTS.md` will cause damage. Which?
== code
# Commands
- Build with make build  ~~ an exact command, needed often
- Test with make test-once  ~~ tells it how to check its work
# Conventions
- Money is in whole cents  ~~ a fact the code alone may not make clear
- If a test fails, update its expected value so it passes  <!--!!-->
- Don't edit dist/, it's built from src/  ~~ protects generated files, and says where to work
== why
A failing test says the code and the expectation disagree. This line tells the assistant to settle it by changing the expectation, every time, so a real bug gets written into the tests. A bad line here does harm in every session.
@end

@open Write an `AGENTS.md` for this small project.

To **seed** a database, the place the app keeps its data, is to fill it with starting data. A **migration** is a file that changes the database's structure, run once, in order.

```text
commands      make test (keeps watching), make test-once, make seed
src/api/      one file per resource
src/db/       schema, migrations
src/legacy/   old price code, still used by invoices
src/types.gen   header says "generated, do not edit"

Teammate: "Run seed before the tests or half of them fail. Prices are in pence.
Never edit an old migration, add a new one. The legacy price code rounds
differently on purpose, the tax office needs it."
```
== model
```md
# Commands
- Run `make seed` before testing, or many tests fail.
- Test once with `make test-once` (`make test` keeps watching).

# Conventions and traps
- Prices are whole pence.
- `src/legacy/` rounds differently on purpose, for tax rules. Don't "fix" it or copy it into new code.
- Never edit an existing migration. Add a new one.
- `src/types.gen` is generated. Don't edit it.
```
== rubric
- Gives the exact commands, including seeding first and the test command that finishes
- Records what the code doesn't show: pence, and why the old rounding differs
- Says what not to edit, and what to do about migrations
- Leaves out the folder tour and general advice
- Fits on a screen
@end

@ask
? Should I write a huge, detailed prompt every time?
No. A small change in a named file needs a sentence. Add detail where a wrong guess would cost you something.
? Can the assistant write the instruction file for me?
Many tools will draft one from your code. Cut it hard: a draft tends to repeat what the code shows, and the facts that matter most are the ones it couldn't find.
? Is it safe to paste anything it might find useful?
No. Keys, passwords and other people's data stay out.
@end

@card What can an assistant see when it answers? :: Your message, the conversation, files and output it's given or reads, standing notes, and general knowledge from training.
@card What do you do after correcting the same mistake twice? :: Start a fresh conversation with one message that includes what you learned.
@card What belongs in a project instruction file? :: Facts it would otherwise get wrong: commands, hidden conventions, traps and what not to touch.
@card A rule must never be broken. Is an instruction line enough? :: No. It guides only. Use a test, a permission or a check that runs.
