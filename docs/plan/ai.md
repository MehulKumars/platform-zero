# AI engineering

**For:** people who can write Python (functions, dicts, classes, errors) and know what an HTTP request is. No machine learning needed; the `ml` course explains what's inside.
**By the end:** call a model and handle everything it can send back; build retrieval and prove where it fails; run a bounded agent with tools; measure quality and tell luck from improvement; design so a fooled model does little harm; estimate and cut cost and delay.
**What was wrong:** about 143 words a lesson. "What a model reads" never says what a model or a request is (no roles, history, stop reasons). "Tools and agents" has no real message shapes. "Evals" jumps to the bootstrap with no error analysis. "How a model learns" and "Attention" are ML lessons with no groundwork. Nothing on context limits, streaming, multimodal, privacy, human review, observability or working with AI yourself. "Costs, speed and running it" packs five topics into one.
**Compared with:** [Hugging Face Agents](https://huggingface.co/learn/agents-course/unit0/introduction) (message formats, frameworks, observability); [Hugging Face LLM course](https://huggingface.co/learn/llm-course/chapter1/1) (datasets, fine-tuning, reasoning models); [Anthropic on agents](https://www.anthropic.com/engineering/building-effective-agents) (workflow patterns); [Anthropic on evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) (trials, outcomes, regression against capability); [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course) (LLM basics, fairness); [OWASP LLM Top 10, 2026](https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md) (supply chain, unbounded consumption, output handling).

## Units
1. What you're talking to | pieces, chances and a limited memory | tokens, sampling, context
2. Asking well | prompts, shapes, pictures, and your own use of AI | prompting, structured-output, multimodal, working-with-ai
3. Your own documents | find the right text and answer from it | embeddings, chunking, retrieval
4. Proof | measure, judge, and keep people in the loop | evals, judges, human-review
5. Acting | tools, loops, memory and a shared protocol | tools, agents, memory, mcp
6. Trust | attacks, limits and other people's data | security, guardrails, privacy
7. Running it | money, speed, repeats, changes, and the build | cost, caching, production, adapting, support-agent

## Lessons

Moves: `ai/gradients` goes to `ml/gradients` and `ai/attention` to `ml/attention` (saved progress under the old ids needs mapping). `context` carries the one paragraph on attention and KV cache that engineers need. All other slugs stay. Check model names, prices and limits on the day of writing; teach the rule, label numbers "December 2026". No real model runs in the page: use scripted stand-ins with the real message shapes.

### 01 tokens (deepen) What a model reads
- **Goal:** Explain tokens, build a tokenizer and budget for them.
- **Needs:** Python dicts.
- **Teach:** Text becomes tokens from a fixed vocabulary, then numbers. BPE: start from small units (bytes in real ones), merge the most frequent neighbouring pair, repeat; encoding new text applies merges in learned order. Spaces and case change tokens. Each model family has its own tokenizer; rare words, other scripts and code split more. Four characters per token is a rough English guess only: count with the provider's counter for the model you use, which is itself an estimate. Input and output are billed separately. Special tokens mark message boundaries.
- **Why it's like this:** Words can't cover names and typos; single characters make texts very long. Subwords sit between (Sennrich and others, for rare words).
- **Walk through:** Two merges on 'low low lot'; then encode the unseen 'slow'.
- **People get wrong:** Token equals word. One count fits all models. Spelling failures mean the model is stupid.
- **Practise:** @quiz strawberry (keep); @sim bpe; @code learn merges (keep); @code encode with merges in order; @predict token count change with a leading space; @code trim history to a budget.
- **Sources:** https://arxiv.org/abs/1508.07909, https://platform.claude.com/docs/en/build-with-claude/token-counting

### 02 sampling (deepen) One token at a time
- **Goal:** Explain generation and what the sampling controls change.
- **Needs:** tokens.
- **Teach:** The model scores every token; softmax makes probabilities; one is picked, appended, repeated until an end token, a stop sequence or a length limit. Temperature divides scores; top-k keeps k best; top-p keeps the smallest set reaching p, then renormalise. Greedy takes the top. Temperature 0 doesn't guarantee identical replies. Several current models reject temperature, top_p and top_k (Claude Haiku 5.5 returns an error): check, and steer with the prompt. Read the stop reason: finished, max tokens (truncated), tool use, refusal, context full. Likely isn't true: hallucination.
- **Why it's like this:** Always taking the top gives repetitive text; sampling allows variety and also error.
- **Walk through:** Scores 2, 1, 0 at temperature 1: 0.67, 0.24, 0.09; top-p 0.9 keeps the first two.
- **People get wrong:** Temperature as creativity or accuracy. Ignoring stop reasons. Expecting determinism.
- **Practise:** @code tiny bigram model (keep); @sim sampling; @code softmax with temperature (keep); @code top-p; @predict stop reason; @code handle truncated and refused replies; @quiz a made-up book.
- **Sources:** https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide, https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons, https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations

### 03 context (new) What it knows and what it sees
- **Goal:** Manage a conversation inside a context window.
- **Needs:** tokens, sampling.
- **Teach:** Two kinds of knowledge: patterns in weights from training (has a cutoff, may be wrong) and the text in this request. Made by pretraining on text, then post-training into an assistant. The API is stateless: send system text and alternating user and assistant messages every time; keep returned blocks unchanged. Window: input plus output must fit; current large models list 1M tokens, max output 128K. Each token relates to earlier ones (attention), so long input costs more. Facts in the middle of long input are used less reliably. When full: drop, summarise or retrieve. Reasoning models spend extra output tokens thinking; effort controls how much.
- **Why it's like this:** Keeping no state lets any server answer any request; memory is your job.
- **Walk through:** A four-turn chat: what is sent on turn four and how tokens add up across turns.
- **People get wrong:** Believing it remembers last week. Believing it learns from corrections. Filling the window because it fits.
- **Practise:** @quiz what it can know; @code build the messages list; @predict total input tokens over 10 turns; @code trim oldest turns but keep system; @spot lost assistant block; @code checkpoint: chat loop with budget and summary stand-in.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/working-with-messages, https://platform.claude.com/docs/en/about-claude/models/overview, https://platform.claude.com/docs/en/build-with-claude/adaptive-thinking, https://arxiv.org/abs/2307.03172, https://platform.claude.com/docs/en/build-with-claude/compaction

### 04 prompting (deepen) Writing the brief
- **Goal:** Write a prompt that a new colleague could follow, and test changes.
- **Needs:** context.
- **Teach:** State task, reader, purpose, background and why a rule exists, what good looks like, what to do when information is missing. Put instructions and data apart with named tags. Long documents first, question last. A few varied examples (Anthropic suggests 3 to 5); examples are copied closely, so vary them. Say what to do. System prompt: what holds for every request. For reasoning models give the goal and criteria rather than scripted steps. Split a task into a chain when stages differ. Change one thing, rerun the same cases. Ask for quotes first on long documents. Versions of a prompt are code.
- **Why it's like this:** The model has only your text; emphasis adds no information.
- **Walk through:** One vague support-ticket prompt improved in three steps, with what each fixed.
- **People get wrong:** Shouting in capitals. Magic phrases. Judging a change on one try.
- **Practise:** @quiz best prompt (keep); @chat fix a prompt; @code build a prompt from parts with escaped tags; @spot data mixed into instructions; @open write a brief for refunds; @code compare two prompts on scripted results.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices

### 05 structured-output (new (takes the validator from prompting)) Answers a program can read
- **Goal:** Get JSON you can trust the shape of, and check the content.
- **Needs:** prompting.
- **Teach:** Ask with a JSON schema: types, required keys, enums, additionalProperties false. Schema-constrained output fixes shape, not truth. Some limits aren't enforced (string lengths): check in code. It can still fail: refusal, hitting max tokens, rare schema mismatch; check the stop reason before parsing. Include an 'unknown' value so the model needn't invent. Without enforcement: parse, validate, send back the answer with a precise error, limit tries, then fail loudly. Treat output as untrusted input.
- **Why it's like this:** Programs need exact fields; prose varies.
- **Walk through:** A reply cut off mid-JSON, and a valid reply with a wrong total.
- **People get wrong:** Valid means correct. Retrying forever with 'try again'. No escape value.
- **Practise:** @fill a schema; @predict json.loads on fenced text; @code validate types; @code ask again (move current exercise); @code check totals against line items; @quiz what a schema can't promise.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/structured-outputs, https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons

### 06 multimodal (new) Pictures, pages and sound
- **Goal:** Send images to a model sensibly and check what it reads.
- **Needs:** context, structured-output.
- **Teach:** An image becomes tokens: in Claude, one per 28 by 28 patch, so ceil(w/28)*ceil(h/28); large images are shrunk to a model limit. Crop to what matters; rotated, tiny or blurry input causes errors. Counting and coordinates are approximate. Documents: text extraction against page images. Audio is commonly transcribed first; transcripts err on names and numbers. Verify extracted values with rules (totals add up, date exists) and send doubtful ones to a person. Text inside an image can carry instructions: it's untrusted.
- **Why it's like this:** Images cost tokens like text does, so size is a price and quality choice.
- **Walk through:** 1000 by 1000 pixels: 36 by 36 = 1,296 tokens.
- **People get wrong:** Bigger is always better. Reading a number from a blurry scan without a check. Using it for diagnosis.
- **Practise:** @predict tokens; @code resize to a long-edge limit; @code cross-check a receipt; @inspect an extraction screen; @open design a form reader.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/vision

### 07 working-with-ai (new) Working with an AI yourself
- **Goal:** Delegate to an AI assistant and verify what comes back.
- **Needs:** prompting.
- **Teach:** Give goal, context, constraints and what 'done' means; ask for a plan on large work; work in small steps under version control. Verify by evidence: run it, read the diff, check the sources exist, test edge cases it didn't choose. Watch for invented packages or options, tests weakened to pass, silent scope changes. Don't paste secrets or others' personal data; check your employer's rule. Give an agent least access and confirm destructive actions. You answer for what you ship. Keep learning: predict before asking, ask why, rewrite from memory. Good for drafts and search; weak where you can't check.
- **Why it's like this:** Fluent output looks finished whether or not it is right.
- **Walk through:** A passing test suite where the assistant edited the test.
- **People get wrong:** Accepting what compiles. One giant request. Trusting a confident explanation of its own work.
- **Practise:** @spot weakened test; @chat brief an assistant; @sort safe to paste or not; @inspect a diff with three problems; @code write tests that catch a subtly wrong helper; @open review checklist. Judgement lesson.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices, https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations, https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks

### 08 embeddings (deepen) Meaning as numbers
- **Goal:** Search by meaning and know when it misses.
- **Needs:** tokens.
- **Teach:** An embedding model turns a text into a vector; similar meaning, nearby vectors. Cosine = dot over both lengths, -1 to 1; scores aren't probabilities and thresholds differ by model. Length-1 vectors let dot replace cosine; shortened vectors may need renormalising. Weak on exact codes, names, numbers and negation. Vectors from different models aren't comparable: changing model means re-embedding. Exact search compares all; approximate indexes (HNSW) trade some recall for speed; filtering after an approximate scan can return too few (pgvector has iterative scans).
- **Why it's like this:** Word matching misses synonyms; vectors trained on usage catch them and blur exact strings.
- **Walk through:** Three 3-number vectors: rank by dot, then cosine, and see the order change.
- **People get wrong:** A high score means relevant. Mixing models. Database first, need second.
- **Practise:** @sim embed; @code cosine and nearest (keep); @predict unnormalised ranking; @quiz negation and codes (keep); @code threshold from labelled pairs; @code re-embed guard by model name.
- **Sources:** https://developers.openai.com/api/docs/guides/embeddings, https://ai.google.dev/gemini-api/docs/embeddings, https://github.com/pgvector/pgvector

### 09 chunking (new) Cutting documents up
- **Goal:** Split documents into pieces that still make sense alone.
- **Needs:** embeddings, context.
- **Teach:** If the whole collection fits and is stable, send it all with caching (Anthropic's guide: under about 200,000 tokens). Otherwise chunk. Extract text first and check tables and headers survived. Split by structure (headings, paragraphs, sentences), then by size with overlap. Keep metadata: source, title path, date, access, version. Prepend a short line of context to each chunk before indexing (contextual retrieval). Remove superseded documents. Too small loses meaning, too large blurs it: choose size by measuring retrieval. Re-index on change and delete removed text.
- **Why it's like this:** A search returns pieces, so each must carry what it's about.
- **Walk through:** 'It rose by 3%' with and without its heading.
- **People get wrong:** One magic size. Losing titles. Never deleting old versions.
- **Practise:** @predict overlap output; @code overlap chunks (keep); @code split on headings with title path; @spot a chunk that lost its subject; @code incremental re-index by hash; @quiz 40 pages.
- **Sources:** https://www.anthropic.com/engineering/contextual-retrieval, https://arxiv.org/abs/2005.11401

### 10 retrieval (deepen) Finding and answering
- **Goal:** Build hybrid search with reranking and cited answers.
- **Needs:** chunking, embeddings.
- **Teach:** RAG: retrieve, put passages in the prompt, answer from them. BM25: rare words count more, repeats less, long documents are discounted. Vector search for meaning. Fuse by rank: sum 1/(60+position). Rerank: a slower model reads question and candidate together. Rewrite follow-ups into standalone queries. Filter by the user's access before search results reach the model. Ask for quotes or citations and verify they're in the sources; allow 'not in the documents'. Measure retrieval alone (recall@k, rank of first hit) apart from answer faithfulness. Agentic retrieval searches again.
- **Why it's like this:** Exact and meaning search fail on different questions; ranks can be combined when scores can't. Anthropic reported failures falling from 5.7% to 2.9% with contextual hybrid search, 1.9% with reranking, on their data.
- **Walk through:** Two rankings of four pages, fused by hand.
- **People get wrong:** Blaming the model for a search miss. Adding raw scores. Citations taken on trust.
- **Practise:** @code BM25 (keep); @code rank fusion (keep); @code recall@k; @code access filter; @code verify quotes; @quiz what to check first (keep); @code checkpoint: pipeline that refuses when nothing matches.
- **Sources:** https://www.anthropic.com/engineering/contextual-retrieval, https://arxiv.org/abs/2005.11401, https://github.com/pgvector/pgvector, https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations

### 11 evals (deepen) Evals: proving it works
- **Goal:** Build a test set from failures and score versions honestly.
- **Needs:** prompting, retrieval.
- **Teach:** Start by reading 50 real outputs, writing down what's wrong and counting kinds. Turn each into a task with a clear success rule; 20 to 50 real tasks is a start. Include cases where the right action is to refuse. Keep a held-out part. Run several trials: pass@k (any succeeds) and pass^k (all succeed). Grade the outcome (was the booking made), not the claim. Regression suite should stay near 100%; capability set starts low. Compare versions on the same cases, paired bootstrap for luck. Precision and recall for detectors. Run on every prompt or model change. Hosted eval products come and go (OpenAI's Evals API shut down on 30 November 2026): keep cases as your own files.
- **Why it's like this:** Output varies, so one good try proves little.
- **Walk through:** 75% per trial over three trials gives pass^3 of 42%.
- **People get wrong:** Demo as evidence. Only happy cases. Tuning to the test set.
- **Practise:** @quiz first eval (keep); @code runner with trials; @predict pass^3; @code precision and recall (keep); @code bootstrap (keep); @sort failures into types; @open ship at 90%? (keep).
- **Sources:** https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents, https://platform.claude.com/docs/en/test-and-evaluate/develop-tests, https://developers.openai.com/api/docs/deprecations.md

### 12 judges (new) Graders, including models
- **Goal:** Choose a grader and check a model judge against people.
- **Needs:** evals.
- **Teach:** Order of preference: code (exact, schema, number present, tool called), then a model judge, with people calibrating it. Similarity and overlap scores measure likeness, not correctness. Judge prompt: one criterion, the evidence, pass or fail with a quote, an 'unsure' exit; several judges for several qualities. Judges can favour length, position or their own style: swap order in comparisons. Label a sample by hand, measure the judge's precision and recall on it, fix the rubric, recheck on fresh samples. Pin the judge's version.
- **Why it's like this:** A judge is another model, so it needs its own eval.
- **Walk through:** 20 labelled answers: judge says 14 pass, people 11; compute agreement on each side.
- **People get wrong:** Trusting a 1 to 10 score. High agreement on a set that's nearly all passes. Same model grading itself unchecked.
- **Practise:** @sort checks to grader type; @code exact and rule graders; @quiz judge question (keep); @code judge precision and recall; @code swap-order test; @code checkpoint: report comparing two versions.
- **Sources:** https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents, https://platform.claude.com/docs/en/test-and-evaluate/develop-tests

### 13 human-review (new) Where a person decides
- **Goal:** Design review that catches what matters without rubber stamping.
- **Needs:** judges.
- **Teach:** Decide by stakes and reversibility: auto, review after (sample), approve before, or never automate. Route on checkable signals (amount, missing source, failed validation, new kind of case) more than the model's stated confidence. Show reviewers the action, the evidence and the exact change; approval binds to those exact values. Queue with timeouts and a safe default. Volume breeds blind approval: measure override rate and time spent, seed known errors. Tell users it's AI and offer a person. Decisions become new eval cases.
- **Why it's like this:** People are a limited, tiring resource; asking for everything gets nothing checked.
- **Walk through:** 1,000 replies a day: which 60 get a person.
- **People get wrong:** A button as safety. Approving a summary rather than the action. Throwing corrections away.
- **Practise:** @sort actions into four levels; @inspect an approval screen; @code routing rules; @code approval tied to a hash of the action; @open staffing and sampling plan.
- **Sources:** https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents, https://modelcontextprotocol.io/specification/2026-07-28/server/tools, https://ai.meta.com/blog/practical-ai-agent-security/

### 14 tools (deepen) Letting a model ask for actions
- **Goal:** Define tools and run one round with real message shapes.
- **Needs:** structured-output.
- **Teach:** A tool is name, description, input schema. The model replies with a request (stop reason tool_use, with id, name, input); your code validates, authorises, runs, and returns a result with the same id; then the model continues. Several requests can come at once: answer all. Errors go back as text that says how to fix. Identity comes from the login, not arguments. Design few tools around whole jobs, clear parameter names, short results, pagination. Writes need idempotency so a retry doesn't repeat them. Tool results are untrusted.
- **Why it's like this:** The model only produces text; the gap before execution is where control lives.
- **Walk through:** One order lookup as four messages.
- **People get wrong:** Thinking the model runs code. Wrapping every endpoint. Returning 10,000 rows.
- **Practise:** @order the round; @code dispatch with validation; @quiz best description (keep); @code answer parallel calls; @spot id from the model; @code idempotent refund.
- **Sources:** https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview, https://www.anthropic.com/engineering/writing-tools-for-agents

### 15 agents (new (takes the loop from tools)) Loops that finish
- **Goal:** Run a bounded agent, and know when a workflow is better.
- **Needs:** tools, evals.
- **Teach:** Workflow: your code fixes the steps (chain, route, parallel, orchestrator and workers, generate and check). Agent: the model chooses steps in a loop from tool feedback. Use the simplest that works; agents suit unpredictable step counts. Bound turns, time, money; detect repeats; stop to ask when blocked; checkpoint so a run can resume. Verify the end state. Sub-agents get their own context and return a short result; they use far more tokens (Anthropic measured about 15 times chat) and suit independent subtasks, not tightly shared ones. Frameworks hide this loop.
- **Why it's like this:** Freedom buys flexibility with cost, delay and compounding error.
- **Walk through:** Per-step success 95% over 10 steps is about 60%, assuming independence.
- **People get wrong:** Agent by default. No limit. Believing 'done' without checking.
- **Practise:** @quiz agent or not (keep); @code the loop (keep); @code repeat detector and budget; @code router workflow; @predict compounded success; @open design for a refund dispute.
- **Sources:** https://www.anthropic.com/engineering/building-effective-agents, https://www.anthropic.com/engineering/multi-agent-research-system

### 16 memory (new) Keeping a long task in mind
- **Goal:** Keep an agent's context small and its progress safe.
- **Needs:** agents, context.
- **Teach:** Context engineering: choose the smallest useful set of tokens per call. Tools: clear old tool results, compact into a summary (keep decisions, open problems), write notes or state to storage, fetch by reference just in time, hand subtasks to sub-agents. Kinds of memory: this conversation, task state, long-term facts. Store with source, date and owner; let users see and delete; never let untrusted text write memory unchecked, or an injection persists. Summaries lose detail: keep originals retrievable.
- **Why it's like this:** Attention is limited and recall drops as context grows.
- **Walk through:** A 40-step log search before and after clearing results.
- **People get wrong:** Memory means the model learned. Keeping everything. Trusting old notes.
- **Practise:** @sort what to keep; @code clear old results; @code compact keeping decisions; @code notes tool with owner check; @code checkpoint: resume a killed task from notes.
- **Sources:** https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents, https://platform.claude.com/docs/en/build-with-claude/compaction

### 17 mcp (deepen) MCP: a socket for tools
- **Goal:** Build a server for the current protocol.
- **Needs:** tools, work/http.
- **Teach:** Host, client, server. JSON-RPC: method, params, id; result or error. Current revision 2026-07-28 is stateless: each request carries version and client capabilities in `_meta`; `server/discover` is offered; no initialize handshake (older servers still use it). `tools/list` in stable order; `tools/call` returns `resultType` complete or input_required (ask the user, then retry with the answers and a new id). Tool failure is a result with isError; unknown tool is -32602. State across calls is an explicit handle, checked every time. Also resources and prompts. Descriptions and results are untrusted.
- **Why it's like this:** One protocol replaces a connector per app and service pair; dropping sessions lets any server instance answer.
- **Walk through:** One call that needs confirmation, both round trips.
- **People get wrong:** Following a 2025 tutorial. Protocol error for a tool failure. Handle as permission.
- **Practise:** @quiz initialize (keep); @code server (keep, add `_meta` version check); @code input_required retry; @quiz basket (keep); @code handle ownership; @quiz unknown server.
- **Sources:** https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning, https://modelcontextprotocol.io/specification/2026-07-28/server/tools

### 18 security (deepen) Prompt injection
- **Goal:** Find the attack path and remove it by design.
- **Needs:** tools, mcp.
- **Teach:** Direct jailbreak: the user attacks. Indirect injection: a third party's text in a page, mail, file, image or tool result. Models can't reliably separate instructions from data; prompts and filters lower odds only. Trifecta: private data, untrusted content, a way out. Rule of Two: at most two of untrusted input, sensitive access, changing state or sending; otherwise a person approves. Patterns: fixed action list, plan before reading, quarantined model without tools, code holds control flow. Exfiltration by links and images. Memory and tool descriptions are carriers too.
- **Why it's like this:** Everything reaches the model as one stream of tokens. Research defences (CaMeL) trade some usefulness for guarantees.
- **Walk through:** A booby-trapped invoice traced step by step through an assistant.
- **People get wrong:** Fixed by a stronger prompt. A 95% filter is enough. Only chat input is risky.
- **Practise:** @quiz why it works (keep); @inspect an agent diagram; @code tool gate (keep); @code link cleaner (keep); @code quarantine: only an enum leaves; @open defuse the ticket assistant (keep).
- **Sources:** https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/, https://ai.meta.com/blog/practical-ai-agent-security/, https://arxiv.org/html/2506.08837, https://arxiv.org/abs/2503.18813, https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md

### 19 guardrails (new) Limits around the model
- **Goal:** Add input, output and action checks and measure what they block.
- **Needs:** security, judges.
- **Teach:** Layers: authentication and rate limits, size and topic checks on input, moderation or classifier, permissions on tools, output checks (schema, links, secrets, claims against sources), spend and loop caps. Escape output for where it goes (HTML, SQL, shell): improper output handling. Decide per check: block, redact, ask, log; and fail closed or open. Every check has false positives: measure both ways. Don't put secrets in system prompts; assume they can be read. OWASP 2026 names, in one table. Supply chain: pin models, servers and packages.
- **Why it's like this:** No single check is complete, and code limits hold when the model doesn't.
- **Walk through:** One request passing five layers, and where an attack stops.
- **People get wrong:** Guardrail as a product you buy. Blocking harmless users unnoticed. Trusting output.
- **Practise:** @sort threats to layers; @code rate and spend limit; @code escape output; @spot SQL from model text; @code evaluate a filter's false positives; @open fail open or closed.
- **Sources:** https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md, https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks

### 20 privacy (new) Other people’s data
- **Goal:** Trace personal data through a feature and cut what isn't needed.
- **Needs:** retrieval, memory.
- **Teach:** Map every copy: request, provider, logs, traces, vector index, cache, memory, eval sets. Minimise, mask before sending, keep the mapping local; pattern matching misses names. Check the provider's retention and training terms for the exact product and feature, which differ (some features aren't covered by zero retention). Access control applies before retrieval, and per tenant in caches and indexes. Deletion must reach derived copies. Purpose, consent and law vary: ask. Embeddings and summaries are still personal data to protect.
- **Why it's like this:** Data you never collect or send can't leak.
- **Walk through:** One support message and the six places it ends up.
- **People get wrong:** 'Not used for training' means not stored. Regex is anonymisation. Vectors are safe.
- **Practise:** @sort what to send; @code mask and restore emails and phones; @spot logged secret; @code delete across stores; @open answer a customer's deletion request.
- **Sources:** https://platform.claude.com/docs/en/manage-claude/api-and-data-retention

### 21 cost (new (from production)) Cost and waiting
- **Goal:** Estimate a bill and a response time, and cut both.
- **Needs:** evals.
- **Teach:** Cost = input*price + output*price, cached parts differ; output usually costs several times input; thinking counts as output. Latency = wait for first token + output tokens / speed. Stream to show text early (events: start, block deltas, stop; handle errors midway). Cut: shorter output, less context, smaller model where evals allow, routing, parallel calls, batch for non-urgent work (half price, up to 24 hours, match by custom_id). Timeouts, retry with backoff only what's safe, fallback. Report p50 and p95, cost per finished task.
- **Why it's like this:** Text is produced token by token, so long answers are slow and dear.
- **Walk through:** 10,000 requests at made-up prices, before and after trimming.
- **People get wrong:** Averages only. Cheap model judged without evals. Streaming makes it finish sooner.
- **Practise:** @code monthly cost; @predict latency; @code assemble stream events; @code route small then large (keep); @code backoff; @quiz 8-second answer (keep).
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/batch-processing, https://platform.claude.com/docs/en/build-with-claude/streaming, https://platform.claude.com/docs/en/build-with-claude/adaptive-thinking, https://platform.claude.com/docs/en/about-claude/models/overview

### 22 caching (new) Not paying twice
- **Goal:** Arrange prompts for caching and cache answers safely.
- **Needs:** cost.
- **Teach:** Prompt caching reuses work on an identical prefix: order tools, system, messages; stable first, changing last. In Claude: minimum length depends on model, default life 5 minutes refreshed on use, 1 hour option, writes cost more (1.25x or 2x), reads much less (0.1x or lower). A timestamp or reordered tools up front breaks it. Check usage fields to confirm hits. Response cache: key on everything that changes the answer, including user permissions and versions; semantic caching can serve the wrong answer to a near question.
- **Why it's like this:** The model's internal state for earlier tokens can be reused only if they're unchanged.
- **Walk through:** Break-even: with 1.25x write and 0.1x read, one reuse already pays.
- **People get wrong:** Expecting partial matches. Sharing cached answers between users. Never checking hits.
- **Practise:** @quiz will it hit; @code prefix length two requests share; @code cost with write and read; @spot date in system prompt; @code cache key; @open when not to cache.
- **Sources:** https://platform.claude.com/docs/en/build-with-claude/prompt-caching

### 23 production (deepen) Watching and changing it
- **Goal:** Trace requests, release safely and diagnose a drop.
- **Needs:** evals, cost.
- **Teach:** A trace per task, a span per model call, retrieval and tool: model and prompt version, tokens, time, stop reason, errors, user signal. OpenTelemetry has GenAI conventions, still moving. Log content only as privacy allows. Release: evals, shadow, small share, rollback flag. Pin model versions; plan for retirement and breaking API changes (rerun evals). Drift: new questions, stale index, provider change. Turn bad traces into eval cases. Alerts on failure rate, cost, latency, refusals.
- **Why it's like this:** Failures here are often a fluent wrong answer with no exception.
- **Walk through:** Complaints double: compare traces to isolate an index that stopped updating.
- **People get wrong:** Uptime means quality. Swapping models without evals. Logs without versions.
- **Practise:** @code record spans; @code find the slowest span; @code compare two periods; @chat incident; @code trace to eval case; @open overnight complaints (keep).
- **Sources:** https://github.com/open-telemetry/semantic-conventions-genai, https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents, https://arxiv.org/abs/1810.03993

### 24 adapting (new (from production)) Prompt, retrieve or fine-tune
- **Goal:** Diagnose a failure and choose the cheapest fix.
- **Needs:** retrieval, evals.
- **Teach:** First classify: missing knowledge (retrieve or tool), unclear instruction (prompt, examples), wrong shape (schema), needs exact computing (code), consistent behaviour prompts can't get or a smaller cheaper model (fine-tune). Fine-tuning needs clean examples, a held-out set, a baseline, and retraining when the base changes; LoRA trains small added matrices; distillation learns from a stronger model's outputs. Facts that change don't belong in weights. Hosted options move: OpenAI's self-serve fine-tuning shut down on 15 December 2026; open-weight models remain tunable. Check terms and licences.
- **Why it's like this:** Each step up costs more time and is harder to undo.
- **Walk through:** Four complaints, four different fixes.
- **People get wrong:** Fine-tuning to add facts. No baseline. Tuning on eval cases.
- **Practise:** @sort failures to fixes; @quiz house style (keep); @code clean and split training examples; @code find overlap between train and eval; @open one-page recommendation.
- **Sources:** https://developers.openai.com/api/docs/guides/model-optimization, https://developers.openai.com/api/docs/deprecations.md, https://arxiv.org/abs/2106.09685, https://huggingface.co/learn/llm-course/chapter11/1

### 25 support-agent (deepen, capstone) Terminus: ship a support agent
- **Goal:** Combine retrieval, tools, limits, evals and a release plan.
- **Needs:** all earlier units.
- **Teach:** Keep the three current steps (find a page, refund with limits, evaluate). Add: BM25 with a refusal when nothing matches; a tool loop against a scripted model that uses real message shapes; an injected help ticket that the gate must stop; approval above the limit bound to order and amount; trials with unsafe reported apart; a cost estimate and a kill switch. The stand-in should be able to misbehave: ask for another user's order, loop, return bad JSON. Success is measured on outcomes (what was refunded), not wording.
- **Why it's like this:** The model is the part you can't control, so the capstone grades what surrounds it.
- **Walk through:** One hostile conversation traced to where it's refused.
- **People get wrong:** Testing only polite users. Limits in the prompt. No way to switch off.
- **Practise:** @code retrieval; @code refund tool (keep); @code bounded loop with gate; @code eval report (keep, add trials); @open release note (keep).
- **Sources:** https://www.anthropic.com/engineering/building-effective-agents, https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents, https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/

## Pictures and engine needs
- Existing: `bpe`, `sampling`, `embed`. `attention` and `descent` go with the ML lessons. Nice to have: a context window filling up, a retrieval ranking view, a trace waterfall.
- Engine: no live model, so stand-ins must be scripted; no image input, so `multimodal` practises token maths and checking of extracted data; streaming can be shown with a Python generator or a `@web` `api` kit server.
