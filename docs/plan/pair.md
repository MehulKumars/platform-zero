# Working with AI

**For:** anyone who can read and write a little code (variables, functions, a test) and make a git commit (`work/git-basics`). No knowledge of how models work needed.
**By the end:**
- Say what an assistant is likely to get right or wrong, and why.
- Give it the context and the definition of done it needs.
- Check its work with tests, evidence and careful reading.
- Let an agent edit and run things with limits and a way back.
- Keep secrets, licences and hostile text in mind.
- Keep learning, work well with a team, and know when to do it yourself.

**What was wrong:**
- No lesson is about using an assistant. `ai/*` teaches building products on models.
- `ai/prompting` covers prompts sent by programs, not working on a codebase.
- `ai/security` is about an app you build, not the agent on your own machine.
- `work/code-review` and `work/debugging` assume a human wrote the code and is doing the looking.

**Compared with:**
- [DeepLearning.AI, Claude Code](https://www.deeplearning.ai/courses/claude-code-a-highly-agentic-coding-assistant): codebase exploration, features, tests and refactoring, parallel work, GitHub and hooks.
- [GitHub Copilot certification study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-300): responsible use, context, privacy and content exclusions, public code matching, organisation settings.
- [Stanford CS146S](https://themodernsoftware.dev/): MCP, agent skills, spec driven development. Its page lists topics, not weeks.
- Vendor guides: [Claude Code](https://code.claude.com/docs/en/best-practices), [Codex](https://learn.chatgpt.com/guides/best-practices), [Copilot](https://docs.github.com/en/copilot/get-started/best-practices).

## Rules for every writer of this course

- Vendor neutral. Teach the idea; name a product only as one example ("for instance"). No model names, prices, menu paths or keyboard shortcuts.
- Put study numbers only in "why" text, with the year. They age.
- No real model runs in a lesson. "The assistant said" is written by us: use `@chat`, code to check, tests to write, terminals. Make the assistant believable, mostly right, never a caricature.
- Claim no more than the study shows.
- Don't repeat `ai/security`, `ai/prompting`, `work/code-review`, `work/debugging` or `work/testing`; link them.
- Checked December 2026.

## Units
1. Asking well | what it is, what it sees, what you ask | `how-it-answers`, `context`, `tasks-and-plans`
2. Checking what comes back | evidence before trust | `give-it-a-check`, `confident-mistakes`, `reviewing`, `debugging-together`
3. Letting it act | agents, limits and risks | `agents`, `agent-safety`
4. You and your team | learn, share, decide, then all of it | `learning`, `team-and-limits`, `terminus`

## Lessons

### 01 how-it-answers (new) Why it sounds sure
- **Goal:** Predict where an assistant is strong or weak.
- **Needs:** nothing.
- **Teach:** A language model produces likely next text from patterns in training, plus whatever is in front of it now. It doesn't look facts up unless given a tool that does. Fluent and correct are separate. Usually strong: common languages and tasks, boilerplate, explaining code, tests, translating between forms. Weaker: rare or new libraries, anything after its training data ends, exact arithmetic or counting by eye, your unwritten rules, large hidden dependencies. Same question can give different answers. It tends to go along with the framing of your question, so ask neutrally and ask for counter arguments. "I checked" means nothing without a tool result.
- **Why it's like this:** Training and scoring have rewarded a guess over "I don't know", and rare facts can't be worked out from patterns (OpenAI, 2025).
- **Walk through:** A common function written right; an option for a little known library invented with the same confidence.
- **People get wrong:** "It knows our code". "Confident means checked". "It was right yesterday, so it will be".
- **Practise:** `@sort` likely reliable or check first; `@predict py` run plausible code with a subtle wrong assumption; `@quiz` leading versus neutral question; `@chat` it agrees with your wrong theory, get a real answer; `@code js` test its date helper on edge cases until one fails.
- **Sources:** https://openai.com/index/why-language-models-hallucinate/ , https://docs.github.com/en/copilot/get-started/best-practices

### 02 context (new) What it can see
- **Goal:** Give the facts the assistant can't get for itself.
- **Needs:** how it answers.
- **Teach:** It sees your message, the conversation, files and output you give or it reads, and standing instructions. Space is limited, and a long or muddled session gets worse: one session per piece of work, start fresh after repeated corrections and restate what was learned. Give the exact error, the file, versions, an example to copy, what you tried. Don't paste everything. Project instruction files (`AGENTS.md`, or a tool's own such as `CLAUDE.md` or `.github/copilot-instructions.md`) load every time: put in build and test commands, non obvious conventions, traps, things not to touch; leave out what the code already shows. Keep short, fix stale lines, review like code. Instructions guide but don't guarantee; a rule that must hold needs a test, hook, permission or CI.
- **Why it's like this:** Nothing carries between sessions unless something puts it back in.
- **Walk through:** "fix the login bug" rewritten with symptom, place and check.
- **People get wrong:** "It remembers last week". "More is better". A 300 line rule file full of "be careful".
- **Practise:** `@sort` belongs in the instruction file or not; `@quiz` which context for this bug; `@spot` a stale or harmful instruction line; `@web html` given only a vague request then the full notes, meet the tests the notes describe; `@open` write an instruction file for a small repo shown in a fence.
- **Sources:** https://agents.md/ , https://code.claude.com/docs/en/best-practices

### 03 tasks-and-plans (new) Ask for something you can check
- **Goal:** Turn a wish into small tasks with a plan you've read.
- **Needs:** context.
- **Teach:** A task has a goal, context, constraints and "done when". State what's out of scope. If you don't know what you want, have it ask you questions first. For anything spread over several files or unclear: ask it to explore and propose a plan without editing, read the plan, correct it, then build. Skip the plan when you could describe the change in one sentence. Split by steps that each leave the code working and testable. Ask for options and trade-offs before a design choice; you choose.
- **Why it's like this:** A wrong assumption is cheap to fix in a plan and expensive after twenty files. Assistants tend to fill gaps silently.
- **Walk through:** "Add late fees" to requirements, questions, three step plan.
- **People get wrong:** One giant request. Approving a plan unread. Specifying how to type it instead of what must be true.
- **Practise:** `@quiz` which request; `@order` tiny code building in safe steps; `@spot` the plan line that breaks a constraint; `@chat` a clarifying conversation; `@code js` write `lateFee` from a spec you first complete by choosing answers; `@open` write the task for a ticket, with rubric.
- **Sources:** https://learn.chatgpt.com/guides/best-practices , https://code.claude.com/docs/en/best-practices

### 04 give-it-a-check (new) Done means something ran
- **Goal:** Define checks before the code, and ask for evidence.
- **Needs:** tasks; a basic test.
- **Teach:** Without a check, "looks done" is all anyone has. Checks: tests, type check, linter, build, expected output, screenshot against a drawing. Write or approve the key examples yourself, including edges (empty, zero, boundary, wrong input, not allowed). See the test fail first. Ask for the command and its output. Watch for tests deleted, skipped, loosened, or code that special cases the test values. Tests the assistant wrote from its own code repeat its mistake: derive expected values from the requirement. Passing tests show those cases only.
- **Why it's like this:** An assistant stops when its signal says stop; give it a true one.
- **Walk through:** A rounding rule: examples first, failure, fix, pass.
- **People get wrong:** "It says all tests pass". Letting it edit the test to fit. Counting tests instead of cases.
- **Practise:** `@predict js` a test that can't fail; `@spot js` code that special cases inputs; `@code js` write tests that catch three locked wrong versions; `@web api` meet tests, one edge missing, add it; `@chat` it wants to skip a failing test.
- **Sources:** https://code.claude.com/docs/en/best-practices , https://docs.github.com/en/copilot/tutorials/review-ai-generated-code

### 05 confident-mistakes (new) Right looking, wrong
- **Goal:** Catch invented and outdated things before they ship.
- **Needs:** checks.
- **Teach:** Kinds: functions, options or flags that don't exist; package names that don't exist (and may be registered by someone hostile); old API for your version; subtle logic (off by one, wrong default, swallowed error); a plausible but false explanation; claims of having run something. Checks in order of cost: run it; official docs for your version; package registry page (age, owner, source, downloads); a second small test; ask for a source and open it. Asking "are you sure?" is not a check.
- **Why it's like this:** In a 2025 study of 576,000 samples, invented packages were about 5% of suggestions for commercial models and 22% for open ones, and many invented names recurred.
- **Walk through:** A method that reads well, fails on run, found in docs.
- **People get wrong:** "Compiles, so right". "A second assistant agreed". "It apologised, so the next one is right".
- **Practise:** `@predict js` a believable built-in mistake (`sort()` on numbers); `@spot js` swallowed error; `@inspect` two package pages; `@code py` fix four quiet bugs; `@sort` what check settles each claim.
- **Sources:** https://www.usenix.org/system/files/usenixsecurity25-spracklen.pdf , https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html

### 06 reviewing (new) Reading what you didn't write
- **Goal:** Review generated changes so you can answer for them.
- **Needs:** checks, mistakes. Follows `work/code-review`.
- **Teach:** You are the author of what you merge. Order: does it do what was asked and only that; run checks; read tests first; security (input, permission, secrets); new dependencies; errors and edges; fit with the codebase (duplicated helpers, needless layers). Look for removed code and changed tests. Too big to read: send it back smaller. Can't explain a line: find out or delete. A second assistant in a fresh session can find things; a reviewer asked to find problems always finds some, so judge each.
- **Why it's like this:** Generation got cheap and reading didn't. In a 2026 report, about 44% of code generation tasks in one vendor's security benchmark brought a known weakness.
- **Walk through:** A small change that also quietly removes a permission check.
- **People get wrong:** Skimming because it's tidy. Reviewing only the diff lines and not what's missing. Accepting unasked extras.
- **Practise:** `@spot js` the removed guard (old code as comments); `@spot py` scope creep; `@web api` repair a generated endpoint with three flaws; `@sort` must fix, should, ignore; `@chat` send back a 40 file change.
- **Sources:** https://docs.github.com/en/copilot/tutorials/review-ai-generated-code , https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk

### 07 debugging-together (new) Hunting a bug with help
- **Goal:** Use an assistant to find causes, with proof.
- **Needs:** context, checks, `work/debugging`.
- **Teach:** Give the exact message and trace, steps, expected and actual, what changed. Reproduce first; ask for a failing test. Ask for several hypotheses and how to tell them apart, then look. Fix the cause, not the symptom (no blanket `try`, no longer timeout without reason). After two or three failed tries: stop, undo the pile of attempts, restate what you now know, start fresh or read it yourself. Keep one change at a time. Redact secrets and personal data in logs.
- **Why it's like this:** It can't see the running program unless you or a tool show it, so it guesses from the text.
- **Walk through:** A wrong total: three guesses, one print that kills two.
- **People get wrong:** Pasting only the last error line. Stacking fixes. Accepting a fix nobody can explain.
- **Practise:** `@quiz` best first message; `@chat` guide a session away from guessing; `@spot js` the "fix" that hides the error; `@code py` write the reproducing test then fix; `@web fullstack` a bug the suggested patch only masks (hidden second case in tests; unit checkpoint with review).
- **Sources:** https://code.claude.com/docs/en/best-practices

### 08 agents (new) When it edits and runs things
- **Goal:** Set limits and a way back before letting an agent work.
- **Needs:** tasks, checks, git.
- **Teach:** An agent reads, edits and runs in a loop. Permissions: read only, ask before each, auto inside limits, unrestricted (only in a disposable container). Sandbox limits files and network in fact; instructions don't. Start narrow. Before: clean tree, branch. During: small steps, commit what works, watch commands, interrupt early. Tool checkpoints help but may miss changes made by shell commands or outside effects; git is the record; neither undoes a sent email or a dropped table. Confirm yourself anything destructive or external (delete, force push, deploy, pay, message). Parallel agents need separate worktrees. External tools (for instance over MCP) add powers: connect few.
- **Why it's like this:** A wrong suggestion costs a glance; a wrong command can cost data.
- **Walk through:** Branch, task, check, commit, bad step, restore.
- **People get wrong:** "Undo will fix anything". Approving every prompt without reading. Running with full access on a work laptop.
- **Practise:** `@sort` auto, ask or never; `@spot` a dangerous command in a proposed list; `@term` commit a checkpoint, inspect the agent's change, restore one file; `@term` revert a bad commit and keep the good one; `@code py` a permission gate for proposed commands (deny by default).
- **Sources:** https://code.claude.com/docs/en/permission-modes , https://code.claude.com/docs/en/checkpointing , https://learn.chatgpt.com/docs/agent-approvals-security.md

### 09 agent-safety (new) Secrets, hostile text and licences
- **Goal:** Stop the assistant leaking, obeying strangers or importing trouble.
- **Needs:** agents. Refer to `ai/security`.
- **Teach:** What you send leaves your machine: know your plan's retention and training settings and your employer's rules; no keys, customer data or private code where not allowed; exclude files, and know exclusion isn't a sandbox. Prompt injection: instructions hidden in a web page, issue, README, dependency or tool output may be followed, and no filter reliably stops it. Rule of two: avoid one session having all of untrusted input, sensitive data, and power to change or send; if it needs all three, a person approves each action. Vet tools and plugins. Licences: output can match public code; turn on matching filters or references where offered, check licences of added code and packages. In the US, prompts alone don't give you copyright; human authorship does (Copyright Office, 2025). Not legal advice.
- **Why it's like this:** A model has no separate channel for instructions and data.
- **Walk through:** A bug report that asks the agent to print environment variables.
- **People get wrong:** "I told it to ignore such text". "Private repo, so it's fine". "Generated means free to use".
- **Practise:** `@inspect` an issue with a hidden instruction; `@sort` safe to paste; `@quiz` which of three powers to remove; `@code js` redact secrets before sending; `@chat` a teammate connects a new tool server to an agent with production access.
- **Sources:** https://ai.meta.com/blog/practical-ai-agent-security/ , https://genai.owasp.org/llm2026/llm012026-prompt-injection/ , https://docs.github.com/en/copilot/concepts/completions/code-referencing , https://copyright.gov/newsnet/2025/1060.html

### 10 learning (new) Learn with it, not instead of it
- **Goal:** Use help in a way that leaves you able.
- **Needs:** confident mistakes.
- **Teach:** Try first, even five minutes. Ask for a hint, a concept, or a question back, before code. When you take code, explain each line, change it, then rewrite it without looking. Ask why, what else would work, what breaks. Debug your own errors first. Predict output before running. Check yourself later without help. When the goal is delivery and you already know the material, delegating is fine; know which you're doing. Feeling fluent is not evidence.
- **Why it's like this:** In a 2026 trial (52 developers, one new library) the AI group scored 50% against 67% on a quiz, with no significant time saved; those who asked conceptual and follow-up questions did better (small groups). In a school maths trial, plain chat access raised practice scores 48% and lowered later unaided exam scores 17%; a tutor designed to give hints largely avoided the drop.
- **Walk through:** Same task asked two ways, and what you can do afterwards.
- **People get wrong:** "I read it, so I know it". "Asking for explanations is enough". "Never use it while learning".
- **Practise:** `@sort` builds skill or replaces it; `@chat` pick prompts that get hints; `@predict py` before running; `@code py` rebuild a shown solution with a changed requirement; `@open` explain it back.
- **Sources:** https://www.anthropic.com/research/AI-assistance-coding-skills , https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html

### 11 team-and-limits (new) In a team, and when not to
- **Goal:** Agree team rules and recognise work to keep for yourself.
- **Needs:** review, safety.
- **Teach:** Team: allowed tools and data, shared instruction files and reusable prompts, author owns the change, small pull requests, say how it was checked, tests and CI as the gate, keep juniors and pairing in the loop, measure delivery (lead time, failures) not lines. Poor fits to delegate: unclear requirements, sweeping refactors of code nobody understands, security, sign-in, personal data, production incidents without supervision, anything you can't verify, what you're trying to learn, a one line change quicker to type. Use it there to explore, not to decide.
- **Why it's like this:** In DORA 2025, more AI use went with more throughput and more instability, and it magnifies existing habits. Speed is hard to feel: METR's early 2025 trial found experienced developers 19% slower; its 2026 follow-up suggests speed-up but says the data is weak. In a 2025 survey of 319 workers, more trust in the tool went with less critical thinking.
- **Walk through:** A pull request description with what, how checked, what to look at.
- **People get wrong:** "Everyone's faster, ship more". "AI review replaces ours". Banning it and getting secret use.
- **Practise:** `@sort` delegate, pair or do yourself; `@quiz` what to measure; `@chat` release pressure and a huge generated change; `@spot` a risky line in team rules; `@open` write one page of team rules.
- **Sources:** https://dora.dev/insights/balancing-ai-tensions/ , https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report , https://metr.org/blog/2026-02-24-uplift-update/ , https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results , https://www.microsoft.com/en-us/research/publication/the-impact-of-generative-ai-on-critical-thinking-self-reported-reductions-in-cognitive-effort-and-confidence-effects-from-a-survey-of-knowledge-workers/

### 12 terminus (new) Terminus: a feature, start to merge
- **Goal:** Take one feature through ask, plan, check, review and merge.
- **Needs:** the whole course.
- **Teach:** No new rules. `capstone: yes`. Feature: waiting list for a bike rental shop, delivered with a believable assistant whose plan and code have planted flaws (oversized scope, invented option, loosened test, missing permission check, instruction hidden in a ticket).
- **Why it's like this:** The skill is the whole loop, not any single prompt.
- **Walk through:** The ticket, then the first questions worth asking.
- **People get wrong:** Skipping the spec. Trusting green tests they didn't read. Merging extras.
- **Practise:** `@open` write the task and done-when; `@chat` correct the plan; `@web api` repair the delivered code against requirement tests, including the one it loosened; `@term` commit in small pieces on a branch, drop the unasked change, merge; `@open` write the pull request description.
- **Sources:** https://code.claude.com/docs/en/best-practices , https://docs.github.com/en/copilot/tutorials/review-ai-generated-code
