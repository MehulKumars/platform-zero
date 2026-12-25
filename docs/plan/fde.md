# Forward deployed engineering

**For:** people who can already program (Python, SQL, HTTP, git) and have met the `ai` lessons on prompting, retrieval, evals, tools and security (the FDE route teaches these first). No customer experience needed.
**By the end:**
- Find the real problem in a customer conversation and scope a first slice with a yes-or-no finish line.
- Build a prototype on real, messy data and connect it to systems you don't control, without losing data.
- Get it through a security review and run it inside a customer's environment.
- Deliver bad news early, get people using it, and measure whether it helped, honestly.
- Hand it over, and handle an FDE interview loop.

**What was wrong:**
- `the-job` is three quizzes: no account of where the role came from, how a deployment runs, or how it differs from solutions architect, consultant or product engineer.
- Nothing on prototypes, deploying inside a customer's environment, security reviews, communicating bad news, handover or interviews (one quiz answer each at most).
- `discovery` gives one question technique, not who to meet, how to map a workflow or what to write down.
- `messy-data` and `integrations` show code with almost no rules (encodings, keys, time zones, idempotency, auth).
- `adoption` has no way to measure value; `ninety-days` asks learners to do things never taught.
- The job-post figure ("14 posts, August 2026") has no source in the lesson. Drop it unless it can be linked, and cite posts as below.

**Compared with:**
- FDE bootcamp syllabus (20 modules): problem framing and metrics, scoping, architecture, AI and agents, security and governance, environments, observability, ROI, handoff and product feedback. https://github.com/vivianaranha/forward-deployed-engineer-bootcamp-2026/blob/main/COURSE-SYLLABUS.md
- FDE Masters: enterprise identity, deployment inside the customer's walls, security sign-off, consulting craft. https://fdemasters.com/forward-deployed-engineer-curriculum/
- FDE Academy: paired technical and consulting tracks, solution design documents, scope changes, case studies. https://fde.academy/
- These are commercial courses: use them to check coverage, not as authority.

## Units
1. The customer | the job, the first conversations, the first cut | the-job, discovery, scoping
2. Building there | prototypes, data and other people's systems | prototypes, messy-data, integrations
3. Inside their walls | environments, security, trouble | inside-the-walls, security-review, bad-news
4. Making it stick | use, value, handover | adoption, handover
5. The career | interviews and a whole engagement | interviews, ninety-days

Checkpoints: end unit 1 with the scoping document task, unit 2 with a sync-and-report program, unit 3 with an incident chat plus written update, unit 4 with the handover pack.

## Lessons

### 01 the-job (rewrite) What a forward deployed engineer does
- **Goal:** Explain the role, how an engagement runs and what it's judged by.
- **Needs:** nothing.
- **Teach:** An engineer embedded with a customer who writes production code and owns the outcome, from discovery to rollout. Palantir's framing: a product developer builds one capability for many customers; an FDE builds many capabilities for one customer. AI labs hire FDEs: OpenAI's posts describe discovery, scoping, system design, build and production rollout, with up to 50% travel; an Anthropic post asks for production LLM experience, Python, building MCP servers, sub-agents and skills in customer systems, feeding patterns back, about 25% travel. Phases: scope, validate (with evals), deliver. Versus solutions architect (advises, proofs of concept), consultant (delivers to a specification), product engineer. Judged by use and business result. The loop back to product is what stops every customer becoming bespoke code. Practice varies: many FDE teams no longer commit to the core product (Pragmatic Engineer, 2025 update).
- **Why it's like this:** some products only work after being fitted to messy local data and habits, and being there reveals needs customers can't state.
- **Walk through:** One week of an imaginary FDE, hour by hour. A one-off script vs product change decision.
- **People get wrong:** it's sales support; say yes to everything; custom code is the product.
- **Practise:** `sort` tasks across four roles; `quiz` what success is; `inspect` a job post for travel, ownership and red flags; `quiz` script or product; `open` explain the job to a customer's IT head in five sentences.
- **Sources:** https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers ; https://job-boards.greenhouse.io/anthropic/jobs/5302966008 ; https://jobs.ashbyhq.com/openai/9471b38b-f65c-4a01-9626-bd33fca90f1d/application ; https://www.svpg.com/forward-deployed-engineers

### 02 discovery (deepen) Finding the real problem
- **Goal:** Run first conversations that produce a problem, a number and a list of people.
- **Needs:** the role.
- **Teach:** People to find: sponsor (pays), users, people whose work changes, data owners, IT and security, blockers. Ask about the last time, then each step, then frequency, time, cost, workaround, what happens if nothing changes. Watch the work. Map the workflow: trigger, steps, systems, handoffs, waits, exceptions. Separate observed, told, assumed. "Why?" until you reach a cause you can act on. Ask what was tried before and why it failed. Write back a summary for correction. Also find out whether AI is needed at all.
- **Why it's like this:** requests arrive as solutions; real process knowledge is unwritten (Palantir veterans describe learning it only on site).
- **Walk through:** One sentence, "we need a chatbot", to a workflow map with a baseline.
- **People get wrong:** interviewing only the sponsor; demoing too early; recording opinions as facts.
- **Practise:** keep `quiz`, `chat`, `open`; add `sort` observed/told/assumed; `inspect` a discovery note; `code py` compute time cost per week from a log.
- **Sources:** https://nabeelqu.substack.com/p/reflections-on-palantir

### 03 scoping (deepen) Cutting the first slice
- **Goal:** Write a scope with a small slice, success numbers and exclusions.
- **Needs:** workflow map, baseline.
- **Teach:** Thin vertical slice: real user, real data, end to end. Riskiest assumption first (access, data quality, accuracy, adoption). One-page scope: problem, users, outcome metric with baseline and target, acceptance checks, in and out, dependencies with owner and date, risks, review date, stop condition. Leading vs lagging measures. Estimates as ranges with conditions. Change requests: restate the need, state the cost, let the owner choose, log the decision. Data access is often the long pole: ask on day one.
- **Why it's like this:** trust is earned by a visible result early, and unwritten scope grows.
- **Walk through:** Turn "track all deliveries" into one route. Score three slices.
- **People get wrong:** first milestone is infrastructure; no baseline; "no" without a reason; yes without a price.
- **Practise:** keep `quiz`, `code`, `open`; add `spot`-style `inspect` of a vague scope; `chat` sponsor adds three features; checkpoint `open` the one-page scope from a messy brief.
- **Sources:** https://github.com/vivianaranha/forward-deployed-engineer-bootcamp-2026/blob/main/COURSE-SYLLABUS.md

### 04 prototypes (new) Prototypes with real data
- **Goal:** Build the smallest thing that answers whether the idea works, and measure it.
- **Needs:** riskiest assumption, `ai/evals`.
- **Teach:** State the question and pass mark before building. Use a sample of real data, chosen to include ugly cases, with permission; mask what you don't need. By hand first (you play the system), then a script, then a service. Simplest baseline before a model (a rule, a lookup); keep the model only if it beats it enough to pay its cost. For AI: a test set of real examples with the customer's expert giving the right answers, error types counted separately (wrong vs refused), costs and latency noted, person approves consequential actions. Label throwaway code; list what production needs (auth, errors, logs, tests).
- **Why it's like this:** demos on tidy invented data hide the only problems that matter.
- **Walk through:** 30 labelled tickets: rule 70%, model 85%; which errors cost more.
- **People get wrong:** demo accuracy from hand-picked cases; prototype ships as is; no expert labels.
- **Practise:** `quiz` what question this prototype answers; `code py` score predictions, with counts per error type; `code py` baseline rule; `sort` prototype shortcut: fine now or never; `chat` sponsor wants to ship the demo Monday; `open` evaluation plan.
- **Sources:** https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers ; https://fde.academy/

### 05 messy-data (deepen) Messy data
- **Goal:** Import real data with every row accounted for.
- **Needs:** Python errors, dicts.
- **Teach:** First profile: counts, nulls, distinct values, ranges, duplicates, formats. Keep raw unchanged; transformations are code. Encodings (UTF-8, BOM, legacy code pages), use the `csv` module (commas and newlines inside quotes). Leading zeros: identifiers are text. Dates: order, two-digit years, time zones (store instants in UTC, keep local zone). Money as integer minor units or `Decimal`, with currency. "", "N/A", 0 and missing differ. Keys: what identifies a thing; matching without one needs normalisation, a score and human review. Joins that multiply rows. Quarantine with reasons; good + bad = input. Reconcile totals with a report the customer trusts. Re-runnable import.
- **Why it's like this:** data was entered for another purpose by people with workarounds.
- **Walk through:** A six-row file with five faults. A many-to-many join doubling revenue.
- **People get wrong:** `split(',')`; silent drops; guessing date order; "cleaning" at source.
- **Practise:** keep `quiz`, two `code py`, `quiz`; add `predict py` on `split` vs `csv`; `code py` profile a column; `code sql` find duplicated join rows.
- **Sources:** https://nabeelqu.substack.com/p/reflections-on-palantir

### 06 integrations (deepen) Integrations that don't break
- **Goal:** Sync with a system you don't control without losing or doubling anything.
- **Needs:** HTTP, retries.
- **Teach:** Ask for access, test system, rate limits, owner, maintenance windows. Kinds: API, webhook, file drop, database replica, screen automation last. Timeouts always; retry only safe or idempotent calls; exponential backoff with jitter; honour `Retry-After`. Idempotency key: client sends a unique key, server stores the first result and returns it for repeats (Stripe keeps keys at least 24 h and rejects changed parameters). Webhooks: verify signature, expect repeats and disorder, acknowledge fast, queue. Cursor vs offset paging. Versions and tombstones. Dead-letter list. Reconciliation. Secrets in a manager, least privilege, rotation.
- **Why it's like this:** a timeout doesn't tell you whether the action happened.
- **Walk through:** A payment retried with and without a key.
- **People get wrong:** retrying everything; assuming exactly once; no error means complete.
- **Practise:** keep `quiz`, two `code py`, `quiz`; add `code py` idempotent handler; checkpoint `code py` sync with duplicates, disorder, failures, then reconcile.
- **Sources:** https://docs.stripe.com/api/idempotent_requests

### 07 inside-the-walls (new) Deploying inside their walls
- **Goal:** Plan how your software runs in a customer's environment and gets fixed when it breaks.
- **Needs:** integrations, containers in outline.
- **Teach:** Options from least to most isolation: your SaaS, a dedicated instance, their cloud account (private network), on their own servers, air-gapped. Each changes who installs, updates, sees logs and pays. Ask early: region and data residency, egress rules and proxies, private certificates, identity provider, approved images and packages, change windows, your access method. Models can be reached through the customer's cloud platform (check which models and regions that month). Config apart from code; one repeatable install; health check; rollback tested; logs, metrics, traces you're allowed to read; a support bundle that strips personal data; version skew.
- **Why it's like this:** regulated buyers must control where data goes and what changes.
- **Walk through:** A hospital with no outbound internet: what breaks (package installs, model API, telemetry) and each answer.
- **People get wrong:** "works on my laptop"; discovering the proxy in the last week; SSH access assumed; no rollback.
- **Practise:** `sort` questions by when to ask; `quiz` which deployment model; `code py` validate a config, listing all problems; `code py` redact a support bundle; `chat` IT refuses outbound access; `open` runbook for install and rollback.
- **Sources:** https://fdemasters.com/forward-deployed-engineer-curriculum/ ; https://claude.com/regional-compliance

### 08 security-review (new) Getting through a security review
- **Goal:** Answer a security review truthfully and design so the answers are good.
- **Needs:** environments, `ai/security`.
- **Teach:** Data map: what, where, who, how long, which subprocessors. Questionnaires ask about SAML or OIDC single sign-on, SCIM provisioning and especially deprovisioning (often a change setting `active` to false), session revocation, MFA, role-based access, audit logs, encryption in transit and at rest, incident response, residency, compliance reports (e.g. SOC 2). Least privilege; retrieval must respect the asking user's permissions. LLM apps: prompt injection has no reliable prompt-level fix; avoid combining private data, untrusted content and a way to send data out (OWASP cites a "Rule of Two"; assume injection sometimes works and limit what it can do); limit what tools can do; approval for consequential actions. Personal data: have a lawful purpose, minimise, delete. EU AI Act: the 2026 omnibus moved stand-alone high-risk duties to 2 December 2027, while chatbot disclosure duties stayed at 2 August 2026; check the law for your case, you aren't the lawyer. Say "not yet" with a plan rather than a soft yes.
- **Why it's like this:** the customer carries the risk if you're wrong.
- **Walk through:** An email-reading agent with a send tool: the attack, then the redesign.
- **People get wrong:** security at the end; "we told the model not to"; hiding a gap.
- **Practise:** `inspect` an architecture drawing; `sort` control to risk; `code py` permission-filtered search; `code py` handle a deactivation event; `chat` reviewer asks what you don't have; `open` data flow page.
- **Sources:** https://workos.com/blog/enterprise-security-questionnaire-identity ; https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ ; https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/ ; https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under-the-ai-omnibus ; https://genai.owasp.org/llm2026/llm012026-prompt-injection/

### 09 bad-news (new) Telling them bad news
- **Goal:** Report a slip, a failure or a wrong assumption early and usefully.
- **Needs:** scope with dates and metrics.
- **Teach:** Tell the owner as soon as the risk is real, not when certain. Order: what happened, who it affects, what you know and don't, what you've done, options with a recommendation, when the next update comes (keep it even with no news). Lead with the headline; no blame, no jargon. In an incident: one lead, one channel, restore first, then find causes. Blameless postmortem: impact, timeline, contributing causes, actions with owners; triggers such as data loss or visible downtime. Disagreeing and saying no.
- **Why it's like this:** late surprises destroy trust; blame makes people hide facts.
- **Walk through:** A vague update rewritten. A postmortem of a sync that dropped rows.
- **People get wrong:** waiting for the fix; over-apologising; "human error" as cause.
- **Practise:** `quiz` when to send; `inspect` a bad update; `sort` postmortem statements blame vs cause; `chat` sponsor angry about wrong numbers; `open` status update; checkpoint `open` postmortem.
- **Sources:** https://sre.google/sre-book/postmortem-culture/

### 10 adoption (deepen) From demo to daily habit
- **Goal:** Get people using it and show what changed.
- **Needs:** baseline, users.
- **Teach:** Demo: their moment, their data, the after first; have a fallback. Barriers: more work, looking foolish, fear of replacement, distrust of wrong answers. Fix the workflow before training; champions; pilot group then wider. Measures: activated, weekly active, retained, task coverage (share of eligible work done in it), override or correction rate. Value: baseline, same definition after, comparison group or staggered rollout where possible, other changes listed, costs counted, time saved is value only if used. State ranges and counts.
- **Why it's like this:** unused software is worth nothing to the customer however good it is.
- **Walk through:** Before-after 9 to 2 calls, with a holiday; then the same with a comparison site.
- **People get wrong:** logins = use; training fixes design; minutes × staff = savings.
- **Practise:** keep `quiz`×2, `chat`, `code py`; add `code py` compare two sites' change; `open` value summary with its limits.
- **Sources:** https://github.com/vivianaranha/forward-deployed-engineer-bootcamp-2026/blob/main/COURSE-SYLLABUS.md

### 11 handover (new) Handing over
- **Goal:** Leave something their team can run and yours can learn from.
- **Needs:** runbook, adoption.
- **Teach:** Name their owner early. Pack: purpose and diagram, access, how to deploy and roll back, alerts with actions, known limits, costs, contacts, support end date. Their person does each task while you watch. Remove your access. For AI parts: keep the test set, re-run on model or prompt change, watch drift. Send home: what you built around the product, repeated needs, with evidence, so it becomes a feature or template.
- **Why it's like this:** otherwise you're the permanent support desk and the company gathers one-off code.
- **Walk through:** A thin handover doc made usable.
- **People get wrong:** documentation = handover; last-week start; no owner for the eval.
- **Practise:** `sort` in or out of the runbook; `inspect` runbook gaps; `code py` alert that maps failures to runbook steps; `chat` owner leaves; `quiz` generalise or not; checkpoint `open` handover pack.
- **Sources:** https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers

### 12 interviews (new) The FDE interview
- **Goal:** Work through a case aloud, and prepare the other rounds.
- **Needs:** units 1 to 4.
- **Teach:** Loops reported by candidates (vary by company and team, check with the recruiter): coding, often practical; system design for an LLM deployment or enterprise customer; decomposition of a vague real problem; learning something new live; past project deep dive; behavioural. Rules on AI tools differ. Case method: restate, ask who and what decision, state assumptions, pick the metric, map data, smallest slice, risks, rollout, what you'd do if wrong. Think aloud; treat it as working together (Palantir's advice). Stories: situation, your action, result with a number, what you'd change.
- **Why it's like this:** the loop samples the job: ambiguity, learning, code, people.
- **Walk through:** "Reduce ambulance response times" decomposed in eight moves.
- **People get wrong:** jumping to architecture; silence; "we" in every story.
- **Practise:** `order` case steps; `chat` interviewer with a vague brief; `code py` timed data reconciliation; `quiz` unfamiliar API: what first; `open` project story; `open` full case against a rubric.
- **Sources:** https://blog.palantir.com/interviewing-at-palantir-advice-from-palantirians-88444a90e7c4 ; https://www.landed.jobs/articles/forward-deployed-engineer-interview (secondary; say so)

### 13 ninety-days (deepen, capstone) Terminus: ninety days at a customer
- **Goal:** Lead a whole deployment from day one to the decision about what's next.
- **Needs:** everything.
- **Teach:** A plan: days 1 to 30 learn and get access, baseline, one small win; 31 to 60 slice in real use; 61 to 90 harden, measure, hand over, decide: expand, keep, stop. Early wins build credibility (Watkins, written for new leaders; we borrow the idea).
- **Why it's like this:** first impressions form from little information.
- **Walk through:** A one-page 90-day plan for an imaginary customer, with what would change it.
- **People get wrong:** promising before looking; hiding the number that didn't move.
- **Practise:** keep `open`, `code`, `chat`, `open`; add `code py` import with report before the data check; a security objection at day 30 (`chat`).
- **Sources:** https://www.library.hbs.edu/working-knowledge/a-fast-start-on-your-new-job

## Pictures needed
None exist for this course and none are required. Nice to have: `retry` (timeouts, retries and idempotency keys on a timeline), also useful to `sys`.
