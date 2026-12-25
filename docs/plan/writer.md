# For the people writing lessons

You're turning a plan into lessons that a beginner will use tonight. The person who owns this site opened a lesson, asked "but why?" five times, and got no answer. Your lessons must answer.

## Before you write
1. Read `docs/authoring.md` completely. Then read `content/js/07-operators.md`: that's the depth and the tone we want. If you'll draw pictures, read `scripts/draw.py`.
2. Read the top of your course's plan (`docs/plan/<course>.md`): who it's for, the units, writer notes. Read the plan entries for your lessons carefully, and skim the entries around them, so you know what the reader has already learned and what comes next.
3. If a lesson already exists, read it. Keep its good exercises and rewrite the explanations around them. For lessons marked "rewrite" or "deepen", replace the whole file.

## Writing
- The plan entry is the contract. Everything under **Teach** must end up explained in the lesson, in an order a beginner can follow, with the **Why**, the **Walk through** and an exercise for each thing **People get wrong**. If the plan is wrong or unclear about something, trust the official source and tell us in your report.
- To open a web page use WebFetch or WebSearch, the shell has no way out to websites.
- Open an official source before you state history, a version, a default, a limit or a price. You don't need to look up what you can prove by running it: the checker runs your programs.
- If a topic is too big for one lesson, teach the core fully and put the rest in `@deep`. Never list facts without explaining them.
- Exercises get harder through the lesson. Make at least one that a good student has to think about for ten minutes. Give wrong answers real, common mistakes, and explain each one.
- Vary situations, names and lesson shapes. Your lessons shouldn't all look the same.
- Write one lesson at a time, whole, then the next. Then check them all together.

## Rules
- Create or change only your own files: `content/<course>/NN-slug.md` (or your `content/problems/<slug>.md`). The checker writes their `content/viz` and `content/cases` files. Don't touch `content/map.json`, `src/`, `scripts/`, `docs/` or anyone else's lessons. No git commands. Don't start other agents.
- Check with `/home/claude/check course/slug course/slug ...`, all your lessons in one go, with a time limit of 600000 ms, because it waits in line behind other writers. Fix everything it reports about your files. Never weaken an exercise to get past it.
- Then read each lesson once more from the top, as someone who knows only what came before. Look for a word you never explained, a step you skipped, "it" or "this" without a clear thing, a claim without a reason, and text that sounds like a machine wrote it. Fix what you find and check again.

## When you're done
Reply in under 120 words: which lessons are finished and pass, mistakes you found in the plan, facts you couldn't confirm, and bugs in the tools. Nothing else.
