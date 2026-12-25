# For the people writing problems

These are the interview problems of Platform Zero. A learner opens one, thinks, codes, gets stuck, and needs to come out **understanding how to find such an answer**, not with a memorised trick.

1. Read `docs/authoring.md`, the parts "The standard", "Voice", "Explaining blocks" (`@viz`) and "Problems". Read `scripts/draw.py`. Look at `content/problems/window-peaks.md` and `content/problems/alarm-street.md` for the form, and at "Rules for writing them" in `docs/plan/problems.md`.
2. For each problem in your list without `have`: write `content/problems/<slug>.md`, complete.
3. For each with `have`: the file exists. Keep its title, `sig`, cases, story and solution unless something is wrong. Rewrite `approach` so it really teaches, improve hints and pitfalls where they only name a trick, and add `== draw`.

**Statement:** a short, believable situation in our own words, then exactly what to return, what happens with ties and with empty input. Every rule needed to decide any case must be there. 40 to 120 words. Never copy or closely follow a statement from LeetCode, NeetCode or any other site.
**Approach** (120 to 300 words): start from the solution most people write first and say what it does twice. Then the observation that removes the repeated work, why it's true, and the new solution in steps. End with the reason for the time and space.
**Hints:** three. The first asks a question about the situation, the second gives the observation, the third says what to keep track of.
**Pitfalls:** the real mistakes, with the input that shows each one.
**Follow:** the question an interviewer asks next, with a full answer in 2 to 5 sentences.
**Draw:** the solution on a small example (5 to 10 items, 6 to 18 frames), line numbers of the solution, a note on every frame that says what and why, one or two `ask=` questions.
**Limits** and `big` must make the slow solution too slow. `gen` must produce tricky inputs (ties, repeats, empty, one item, negatives where allowed).

Create or change only your own `content/problems/<slug>.md` files. The checker writes `content/cases` and `content/viz`. Don't touch anything else, no git commands, don't start other agents.
Check all of them together with `/home/claude/check p-<slug> p-<slug> ...` and a time limit of 600000 ms (it waits in line). Fix everything it reports, including planted bugs that the cases miss when a realistic one is among them (add a case). "Needs unknown lesson" messages about `lesson:` are fine for now.
Then read each problem once as someone who has never seen it. Could they start? Would they understand why the answer is right?

Reply in under 100 words: what's finished, problems with the list, tool bugs. Nothing else.
