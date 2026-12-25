# From idea to release

**For:** someone who can build a small app and use git (needs: `work/git-teams`, `work/testing`, `work/http`; `api/express` for the capstone).
**By the end:** turn a vague request into a small tested slice; record the decisions; ship through a pipeline into containers and environments defined as code; release gradually with a way back; run an incident and learn from it; improve old code safely.
**What was wrong:** containers and CI live in another course (`work/shipping`) and are squeezed into one lesson that `deploying` and `quality` lean on. No infrastructure as code. `running` covers signals, targets, alerts and incidents together. `looking-after` puts debt, dependencies and removal in one short pass. `scope` has no method for estimating. Delivery performance is never measured.
**Compared with:** [CMU 17-313](https://cmu-313.github.io/) (metrics, specifications, design docs, fuzz and property testing, static analysis, responsible AI use, open source). [Software Engineering at Google](https://abseil.io/resources/swe-book/html/toc.html) (documentation, style rules, deprecation, dependency management, CI, CD). [Google SRE book](https://sre.google/sre-book/table-of-contents/) (release engineering, on-call, incidents, postmortems, launches). [roadmap.sh DevOps](https://roadmap.sh/devops) (infrastructure as code, containers, monitoring).

## Notes for writers
- Checked 25 December 2026: Node 26 is LTS (from October 2026; yearly releases from 27), npm 12 (install scripts, git and remote URL dependencies are opt-in), Kubernetes 1.38 (16 December 2026).
- Docker, OpenTofu, Kubernetes and GitHub Actions can't run in the browser: show files in fences, check understanding with `@spot`, `@order` and `@code js` models.
- The parser also has `@walk`, `@viz`, `@rule`, `@why`, `@deep`.
- Change `needs: work/shipping` to `ship/pipelines` or `ship/containers` wherever it appears.

## Units
1. What to build | find the real problem and cut it down | life-of-software, discovery, stories, scope
2. How to build it | decide, start clean, work together | architecture, starting-a-project, structuring-code, team-flow, quality
3. Getting it out | build, package, provision, release | pipelines, containers, infrastructure, deploying, releasing
4. Keeping it alive | watch, respond, change safely, pull it together | running, looking-after, terminus

## Lessons

### 01 life-of-software (deepen) The life of a product
- **Goal:** Name the stages and choose a way of working.
- **Needs:** nothing.
- **Teach:** Keep the text. Add: what comes out of each stage (brief, criteria, decision record, tested build, release note, runbook, retirement plan); feedback time as the thing methods differ in; Scrum's three roles, events and artifacts; Kanban flow measures (cycle time, throughput, work in progress, and average time = items in progress / throughput); retirement steps including data export and deletion.
- **Why it's like this:** Cost of a wrong assumption grows with what is built on it, so short loops are used when requirements are uncertain. Royce's 1970 paper called the straight version risky.
- **Walk through:** one board week with and without a limit.
- **People get wrong:** agile means no planning; waterfall is always wrong; release is the end.
- **Practise:** the two `@sort`s, board `@code js`, `@chat` with the owner, add `@fill js` cycle time from dates.
- **Sources:** https://dora.dev/guides/dora-metrics/

### 02 discovery (deepen) Discovery
- **Goal:** Turn a request into a one-page brief with a measure of success.
- **Needs:** life-of-software.
- **Teach:** Keep. Add: interview questions about past behaviour, not predictions ("tell me about the last time"); leading questions; observing the work; listing assumptions and testing the riskiest cheaply (mock screen, manual version); baseline before target; the option of not building.
- **Why it's like this:** People describe what they imagine they'd do less reliably than what they did.
- **Walk through:** one request rewritten as a problem, three times "what happens today".
- **People get wrong:** asking users to design; measures without baseline; payer equals user.
- **Practise:** existing `@sort`, `@chat`, `@inspect`, `@open`; add `@sort` good or leading question.
- **Sources:** existing lesson; open an interviewing guide before adding research claims.

### 03 stories (deepen) Stories and acceptance criteria
- **Goal:** Write requirements small and testable.
- **Needs:** discovery.
- **Teach:** Keep. Add: checking a story is independent, small, valuable, testable; splitting a big story (by step, rule, data type, happy path first); decision tables for rules with several conditions; non-functional criteria with numbers and how to test them (percentile latency, accessibility by keyboard).
- **Why it's like this:** A test case forces the question the sentence hid.
- **Walk through:** cancellation rules as a decision table with exact boundaries.
- **People get wrong:** story is the specification; "fast" is a requirement; edges left to the developer.
- **Practise:** existing `@code js`, `@sort`, `@quiz`, `@open`; add `@code js` implement a decision table and `@open` split a large story.
- **Sources:** existing lesson.

### 04 scope (deepen) Scope, slices and estimates
- **Goal:** Slice work, estimate in ranges and protect the date.
- **Needs:** stories.
- **Teach:** Keep slicing and MoSCoW. Add an estimating method: break into pieces of a few days at most; give low, likely, high; compare with past actuals (reference class); separate effort from calendar time (meetings, reviews, waiting); dependencies and the critical path; spike = time-boxed investigation; story points are relative size, velocity is a planning measure, not a target; re-estimate as you learn; how to report slipping early.
- **Why it's like this:** Unknown work doesn't shrink by being promised; adding up likely values underestimates when overruns are bigger than underruns.
- **Walk through:** six tasks with dependencies, longest path.
- **People get wrong:** estimate as promise; points as hours; sum of worst cases.
- **Practise:** existing `@sort`s, `@code js`, `@chat`; add `@code js` critical path and `@code js` simulate finish dates from ranges, report 50th and 85th percentile.
- **Sources:** existing lesson; open a source before quoting estimation research.

### 05 architecture (deepen) Architecture and decision records
- **Goal:** Draw the system, choose a stack and record why.
- **Needs:** scope.
- **Teach:** Keep C4 and monolith. Add: coupling and cohesion, module boundaries, synchronous against queued work, build or buy, one-way against reversible decisions, quality requirements driving choices. ADR: Title, Status (proposed, accepted, deprecated, superseded), Context (forces, neutral), Decision ("We will ..."), Consequences (good and bad); numbered, never reused, kept in the repo, one or two pages. Design doc when the change is big: goals, non-goals, options, risks, rollout.
- **Why it's like this:** Nygard's problem: later readers either accept a decision blindly or reverse it blindly, because the reason is lost.
- **Walk through:** one ADR from forces to consequences.
- **People get wrong:** ADR written to justify; microservices as tidiness; editing old records.
- **Practise:** existing `@inspect`, `@sort`, `@spot`, `@chat`, `@open`; add `@sort` reversible or not.
- **Sources:** https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions

### 06 starting-a-project (deepen) Starting a project
- **Goal:** Make a project a stranger can clone and run.
- **Needs:** architecture, `work/packages`.
- **Teach:** Keep. Add: README parts (what, run, test, deploy, where to ask); pin Node version in the repo; `npm ci` against `npm install`; pre-commit hooks help but CI is the gate; `.gitignore` before the first commit.
- **Why it's like this:** Setup steps kept in one head are lost.
- **Walk through:** "it doesn't start" diagnosed from a clean clone.
- **People get wrong:** `VITE_` hides secrets; dev server checks types.
- **Practise:** existing `@demo`, `@spot`, `@term`, `@code js`; add `@inspect` a README with gaps.
- **Sources:** https://12factor.net/config

### 07 structuring-code (keep) Structuring code
- **Goal:** Arrange code so a change stays in one place.
- **Needs:** starting-a-project.
- **Teach:** Already good. Only add names for coupling and cohesion and one note on circular imports.
- **Why it's like this:** As in lesson.
- **Walk through:** existing.
- **People get wrong:** existing three.
- **Practise:** existing `@sort`, `@spot`, `@web`, `@quiz`, `@code`.
- **Sources:** existing lesson.

### 08 team-flow (deepen) Working as a team
- **Goal:** Merge in small steps and disagree well.
- **Needs:** `work/git-teams`, `work/code-review`.
- **Teach:** Keep. Add: DORA's trunk-based guidance (three or fewer active branches, merge to trunk at least daily); hiding unfinished work (flags, branch by abstraction); protected main with required checks and review; who decides when people disagree; retrospectives with one owned action.
- **Why it's like this:** Small batches get better review and smaller conflicts.
- **Walk through:** a two-week feature cut into six merges.
- **People get wrong:** long branch is safer; standup is a report.
- **Practise:** existing `@inspect`, `@quiz`, `@term`, `@sort`, `@open`, `@chat`; add `@order` steps to hide a half-built feature.
- **Sources:** https://dora.dev/capabilities/trunk-based-development/

### 09 quality (deepen) What to test, and where
- **Goal:** Choose test levels and keep them honest.
- **Needs:** `work/testing`.
- **Teach:** Keep, moving the pipeline section to `pipelines`. Add: contract tests; property-based tests and fuzzing; static analysis; exploratory, accessibility and load testing; Playwright's principles (user-visible behaviour, isolation, don't test third parties, control data); flaky causes: time, order, shared state, network, randomness.
- **Why it's like this:** The cheapest level that can fail gives the fastest, clearest signal.
- **Walk through:** the paise bug caught at three levels.
- **People get wrong:** coverage equals quality; retries fix flakiness; all e2e is safest.
- **Practise:** existing `@predict`, `@sort`, `@web`, `@spot`, `@code`; add `@code js` property test for a price function.
- **Sources:** https://playwright.dev/docs/best-practices

### 10 pipelines (new, from work/shipping and quality) CI and CD
- **Goal:** Build a pipeline that checks every change and ships what passed, safely.
- **Needs:** quality, team-flow.
- **Teach:** CI: merge often and check each merge on a clean machine. Continuous delivery keeps main releasable with a manual release; continuous deployment releases automatically. GitHub Actions: event, workflow in `.github/workflows`, jobs (parallel unless `needs`), steps, runner, actions. Stages: install from lockfile, lint, type check, test, build once, promote the same artifact. Cache and matrix. Red main is fixed or reverted first. Security: token permissions read-only by default, pin third-party actions to a full commit SHA, never paste untrusted titles into `run` (pass via an env variable), prefer OIDC short-lived credentials to stored keys. DORA's five measures: change lead time, deployment frequency, failed deployment recovery time, change fail rate, deployment rework rate.
- **Why it's like this:** Small frequent changes make a failure easy to trace and undo. Tags can be moved by an attacker; a SHA can't.
- **Walk through:** `@walk` a push that fails at type check.
- **People get wrong:** CI means having a build server; rebuilding for production; secrets safe from any workflow.
- **Practise:** `@order` stages; `@code js` pipeline runner with skip and always (from work/shipping); `@code js` job order from `needs`; `@spot yaml` script injection; `@spot yaml` excess permission; `@open` cut a 40 minute pipeline.
- **Sources:** https://docs.github.com/en/actions/get-started/understand-github-actions https://docs.github.com/en/actions/reference/security/secure-use https://dora.dev/guides/dora-metrics/

### 11 containers (new, from work/shipping and deploying) Containers
- **Goal:** Package an app into a small, safe image and run it.
- **Needs:** pipelines.
- **Teach:** Image (layers, read only), container (a running process with its own files and network view, sharing the host kernel), registry, tags are movable while digests aren't. Dockerfile line by line (move from `deploying`); layer cache: copy lockfile, install, then source. Multi-stage builds. Non-root `USER`, `.dockerignore`, exec-form `CMD` so signals arrive, never bake secrets (layers keep them). Data goes in volumes or a database. Publishing a port. Compose for app plus database. Kubernetes in one idea: you declare desired state and it keeps it; readiness failing removes from traffic, liveness failing restarts, startup probe holds the others off.
- **Why it's like this:** The problem was "works on my machine": ship the environment with the code, more lightly than a virtual machine.
- **Walk through:** `@walk` which layers rebuild after a source change.
- **People get wrong:** container is a small VM; `EXPOSE` opens a port; files inside persist across replacement.
- **Practise:** `@quiz` cache order; `@order` Dockerfile lines; `@spot dockerfile` baked secret (move); `@code js` which layers are reused; `@code js` graceful shutdown on SIGTERM in `@web api`; `@quiz` liveness or readiness.
- **Sources:** https://docs.docker.com/build/building/best-practices/ https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/

### 12 infrastructure (new) Environments and infrastructure as code
- **Goal:** Describe servers and services in files and change them through review.
- **Needs:** containers.
- **Teach:** Environments: local, preview, staging, production; keep them alike; separate data and credentials. Declarative (desired state) against scripts. OpenTofu/Terraform loop: write, plan, apply. State maps config to real resources, can hold secrets, so keep it remote, locked and access-controlled, never in git. Read a plan: create, update, destroy, replace; replacing a database destroys data. Drift from manual changes. Modules. Least privilege. Destroy what you don't use; budget alerts.
- **Why it's like this:** Hand-clicked setups can't be reviewed or repeated.
- **Walk through:** a plan that says "replace" for a database.
- **People get wrong:** apply is safe if the code looks small; state file is a cache; staging with real customer data.
- **Practise:** `@quiz` what state is for; `@spot hcl` line that opens the database to the world; `@code js` compute a plan from desired and actual; `@code js` apply twice changes nothing; `@sort` what differs between environments; `@open` recover from a manual change.
- **Sources:** https://opentofu.org/docs/intro/core-workflow/ https://developer.hashicorp.com/terraform/language/state https://12factor.net/config

### 13 deploying (deepen) Putting it on the internet
- **Goal:** Host an app under a name with TLS and safe settings.
- **Needs:** infrastructure, `work/dns`.
- **Teach:** Keep four hosting kinds, DNS records, config checks and costs. Move Dockerfile to `containers` and environments to `infrastructure`. Add: reverse proxy and TLS termination, certificate renewal, health check after deploy, DNS TTL before a move, running a migration as its own step, backups and a tested restore.
- **Why it's like this:** Less control in exchange for less upkeep.
- **Walk through:** a request from typed name to your process.
- **People get wrong:** backup never restored; DNS changes are instant; serverless keeps memory.
- **Practise:** existing `@sort`, `@quiz`, `@code`s, `@predict`; add `@order` first deploy steps.
- **Sources:** https://www.cloudflare.com/learning/dns/what-is-dns/ https://12factor.net/config

### 14 releasing (deepen) Releasing without fear
- **Goal:** Release to a few, watch, and go back safely.
- **Needs:** deploying.
- **Teach:** Keep. Add flag kinds and lifetimes (release: days or weeks; experiment; ops kill switch; permission: years), testing both states, removal task and limit on flags; rolling deploy; canary abort rule on stated numbers; expand, migrate, contract in full; SemVer: 0.y.z may change anything, pre-releases sort before the release.
- **Why it's like this:** Flags separate deploy from release, and each adds paths to test, so they're treated as stock to keep low.
- **Walk through:** renaming a column across three deploys.
- **People get wrong:** rollback restores data; flags are free; blue-green solves migrations.
- **Practise:** existing blocks, plus user-bucketing `@code js` moved from work/shipping and `@code js` canary verdict.
- **Sources:** https://martinfowler.com/articles/feature-toggles.html https://semver.org/

### 15 running (deepen) Observability and incidents
- **Goal:** Notice harm early, lead an incident and write it up.
- **Needs:** releasing, `api/errors-logs`.
- **Teach:** Keep signals and budget. Add: golden signals; structured logs with request id; symptom alerts; runbooks; declare when another team is needed, customers see it, or an hour of work hasn't solved it; roles: commander, operations, communications, planning; only operations changes the system; explicit handover; mitigate before diagnosing. Postmortem: triggers, timeline, impact, contributing causes (more than one), actions with owner and date, blameless rules.
- **Why it's like this:** Uncoordinated fixes collide; blame hides the details needed.
- **Walk through:** a timeline from alert to review.
- **People get wrong:** one root cause; "be more careful" is an action; dashboards equal alerting.
- **Practise:** existing `@sort`s, `@code`, `@chat`, `@open`; add `@code js` error budget and burn, `@order` incident steps.
- **Sources:** https://sre.google/sre-book/monitoring-distributed-systems/ https://sre.google/sre-book/managing-incidents/ https://sre.google/sre-book/postmortem-culture/

### 16 looking-after (deepen) Old code, debt and dependencies
- **Goal:** Change inherited code and pay debt deliberately.
- **Needs:** quality.
- **Teach:** Keep characterization tests, lockfile, deprecation. Add: debt as principal and interest; deliberate or accidental, careless or careful; record and prioritise by how often the code changes; refactor in small behaviour-preserving steps; strangler replacement behind one interface; dependency updates, advisories, checking a new package (maintenance, size, install scripts, name typos).
- **Why it's like this:** Rewrites lose behaviour nobody wrote down.
- **Walk through:** late-fee function pinned then refactored.
- **People get wrong:** all old code is debt; tests define correct behaviour; delete when unused "as far as I know".
- **Practise:** existing `@predict`, `@code`s, `@sort`, `@spot`, `@quiz`; add `@code js` strangler router and `@open` debt case for a manager.
- **Sources:** https://abseil.io/resources/swe-book/html/toc.html (open the deprecation and dependency chapters before citing) https://github.blog/changelog/2026-07-08-npm-install-time-security-and-gat-bypass2fa-deprecation

### 17 terminus (deepen, capstone) Terminus: take a product to launch
- **Goal:** Scope, build, release and rescue a small product.
- **Needs:** all units.
- **Teach:** Keep the bakery. Add: a short ADR (database, not memory), a pipeline order step, a restore-or-rollback decision, a blameless write-up.
- **Why it's like this:** Fewer features, same promises.
- **Walk through:** none.
- **People get wrong:** accounts first; in-memory data; fixing before stopping harm.
- **Practise:** existing `@sort`, two `@web api`, `@chat`; add `@open` ADR, `@order` pipeline, `@open` write-up.
- **Sources:** earlier lessons.
