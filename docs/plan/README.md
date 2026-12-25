# The big rework: how courses are planned

Mehul opened the JavaScript course as a learner and found this: it starts with a trick question about `"5" + 3`, never teaches what a variable, a type or an `if` is, and explains the answer with "one piece of text turns the whole thing into text". He asked: which whole thing? What are the rules? Which side is converted first? Why was it made this way? What problem were they solving?

Most of our core lessons have about 120 words of explanation. That's a cheat sheet, not a course. We're rebuilding every course so that a complete beginner can start, nothing important is missing, and someone who finishes can solve hard problems by reasoning from rules, not by remembering answers.

## What a plan is

One file per course: `docs/plan/<course id>.md`. A writer who hasn't done your research will write the lessons from it, so it must hold everything they need. Use this shape exactly:

```
# <Course name>

**For:** who it's for and what they must know already (say "nothing" if it starts from zero).
**By the end:** 4 to 6 things they can really do, in plain words.
**What was wrong:** the 3 to 6 worst gaps in our current lessons, with lesson names.
**Compared with:** the curricula you checked, and what each covers that we missed. Links.

## Units
1. Unit name | one line about it | lesson slugs, in order

## Lessons

### 01 slug (keep | deepen | rewrite | new) Title
- **Goal:** one line, starting with a verb.
- **Needs:** ideas from earlier lessons this one relies on.
- **Teach:** the rules, completely and in order. Real rules with their edge cases, not topic names. "`+`: turn both sides into plain values; if either is text, turn the other into text and join; otherwise turn both into numbers and add", not "type coercion".
- **Why it's like this:** the problem the designers were solving, the trade-off, what other languages do. Only what you found in a source or are certain of. If the reason isn't known, say so.
- **Walk through:** 1 to 3 small examples whose working should be shown step by step.
- **People get wrong:** the 2 to 4 real misunderstandings.
- **Practise:** 4 to 7 exercises, from easy to hard, the last one needing real thought. One line each. Name the block kinds from docs/authoring.md.
- **Sources:** links you really opened.
```

Aim for 90 to 170 words per lesson. Precise beats long.

## Rules

- **Research first.** Open the official docs or specification, and at least three respected curricula for the subject. Look up anything that has a version. Today is 25 December 2026. Never write a fact from memory that you could check. Note the version you checked.
- **Read our current lessons** for your courses before you judge them (`content/<id>/*.md`), and `docs/authoring.md` for what a lesson can contain and what can run in the browser.
- **From zero, in order.** Nothing is used before it's taught. A course marked "Beginner" assumes nothing at all, except what another course in its path teaches (paths are in `content/map.json`). The full-stack and frontend paths go from HTML and CSS straight to JavaScript, so JavaScript must teach programming from nothing.
- **All the way up.** The last units reach what strong professionals and hard interviews expect.
- **One idea per lesson**, 10 to 25 minutes each. Split big topics instead of squeezing them.
- **Keep slugs of lessons that stay** (`values`, `closures`...), because people's progress is stored under them. You may reorder, retitle and add. Don't delete a slug unless its content moves somewhere else, and say where.
- **End each unit with something that pulls it together**: a checkpoint lesson with a small build or a hard mixed set. Don't end a unit on a definition.
- Original examples only. Never copy text or exercises from anywhere.
- Plain English, no em dashes.
