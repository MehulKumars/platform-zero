# Backend

**For:** people who can program in JavaScript, including async code (the JavaScript course), and have met HTTP in passing. SQL basics (select, join, constraints) come from the SQL course; transactions are taught fully here because the full-stack path does not include `sql/transactions`.
**By the end:** follow a request through every layer; design a predictable HTTP API; keep data correct under retries and concurrency; sign people in and check what they may do; test, observe and deploy a service; explain when queues, caches, realtime, GraphQL or gRPC are worth their cost.
**What was wrong:**
- `first-server` never says what a server, port, connection or DNS is, or follows one request end to end.
- HTTP rules are spread thinly: `api-design` covers some methods; headers, content types, status classes, conditional requests and CORS are missing.
- No connection pools, isolation or lost updates (`sql-from-code` has two paragraphs).
- OAuth and OpenID Connect are one paragraph in `passwords-tokens`.
- No file uploads, GraphQL or gRPC beyond a line, metrics or traces, containers or deploying.
- `jobs-webhooks` and `speed` each pack several topics with little reasoning.

**Compared with:** [Full Stack Open](https://fullstackopen.com/en/about) (testing, GraphQL, CI/CD, containers, relational databases). [The Odin Project Node](https://www.theodinproject.com/paths/full-stack-javascript/courses/nodejs) (debugging Node, environment, deployment, ORM, database testing). [boot.dev backend](https://boot.dev/paths/backend) (Linux, file servers and storage, Docker, web security, pub/sub). [MDN server-side](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side) (first principles, MIME types, a bare Node server). Checked 25 Dec 2026: Node 26, Express 5.3, Hono 5.

**Writer notes:** the `api` kit is in-browser Node: no real sockets, processes, PostgreSQL, Docker or GraphQL package. One `node:sqlite` database per name is shared, so two connections cannot be shown; model pools and isolation in plain JavaScript and say so.

## Units
1. A server and HTTP | what happens, and the rules of the protocol | first-server, http, express, hono
2. Designing the edge | predictable endpoints that refuse bad input | api-design, validation
3. Data and structure | correct writes and code that stays readable | sql-from-code, transactions-pools, schema-changes, structure, errors-logs
4. Who's asking | identity, permission and attack | sessions, passwords-tokens, oauth, permissions, security, rate-limits
5. Work and time | tests, speed, jobs, messages, live data and files | testing, speed, jobs-webhooks, webhooks, live, files
6. Out in the world | other API styles, deployment, a whole service | api-styles, deploying, terminus

## Lessons

### 01 first-server (deepen) Your first server
- **Goal:** follow one request from address bar to response and write the handler.
- **Needs:** async JavaScript.
- **Teach:** add before code: a server is a program waiting on a port. Steps: parse URL; DNS name to IP; TCP connection; TLS for https; request line, headers, blank line, body; process accepts; event loop calls your function; status line, headers, body; connection reused. Then: one slow synchronous loop blocks all; `await` frees the loop; `Content-Length` or chunked marks the end.
- **Why it's like this:** text protocol, one stateless exchange at a time, so any client can talk to any server. One thread avoids shared-memory locks but punishes CPU work.
- **Walk through:** the raw text of one request and reply; two overlapping requests.
- **People get wrong:** server means a machine; a handler runs per process start; `await` blocks others.
- **Practise:** add `@order` the journey; keep demo, quiz, predict, spot, two builds; final adds a size limit and `405`.
- **Sources:** https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side, https://www.rfc-editor.org/rfc/rfc9110.html

### 02 http (new) HTTP has rules
- **Goal:** choose method, status and headers from the rules.
- **Needs:** first-server.
- **Teach:** safe: GET, HEAD, OPTIONS, TRACE. Idempotent: safe ones plus PUT, DELETE. POST and PATCH are neither by definition. Status classes. 200, 201 with Location, 202 accepted not done, 204 no body; 301/302 may change POST to GET in practice, 307/308 keep method, 303 means GET; 304; 400, 401 (with WWW-Authenticate: not identified), 403 (refused), 404 (may hide existence), 405 with Allow, 409, 415, 422; 429; 500, 502, 503 with Retry-After, 504. Headers: Content-Type, Accept, names case-insensitive. CORS: the browser enforces; simple requests (GET/HEAD/POST with three form content types and safelisted headers) go straight, others send OPTIONS preflight; credentials forbid `*`.
- **Why it's like this:** shared meanings let caches, proxies and clients act without knowing your app.
- **Walk through:** a JSON PUT from another origin, preflight included.
- **People get wrong:** CORS protects the server; 401 versus 403; errors with 200.
- **Practise:** `@sort` idempotent or not; `@predict js` Response and Headers; `@quiz` pick statuses; `@web api` 405 and 415; final `@web api` answer a preflight with one allowed origin and credentials.
- **Sources:** https://www.rfc-editor.org/rfc/rfc9110.html, https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS

### 03 express (deepen) Routing and middleware
- **Goal:** predict which functions run, in what order.
- **Needs:** http.
- **Teach:** add the matching algorithm: walk the stack in registration order; `use` matches a path prefix, routes match method and full path; `next()` continues, `next(err)` jumps to four-argument handlers, `next('route')` skips. 404 handler last, error handler after. After headers are sent, a second response throws. Code after `next()` runs before an async downstream finishes (use `res.on('finish')`). `req.body` undefined unparsed; `req.query` values may be arrays.
- **Why it's like this:** one small signature lets logging, parsing and auth be reused.
- **Walk through:** a request through logger, parser, router, handler, error.
- **People get wrong:** order does not matter; `return` is optional after replying; wildcard syntax from v4.
- **Practise:** keep the builds, predict, spot, quiz. Add `@order` middleware stack; final: write a tiny `use`/`next` runner with errors (`@code js`).
- **Sources:** https://expressjs.com/en/guide/migrating-5.html

### 04 hono (deepen) Hono and web standards
- **Goal:** build with Request and Response and compare frameworks fairly.
- **Needs:** express.
- **Teach:** add: a body can be read once; `c.set/get` passes values between middleware; the onion order with two layers; `HTTPException` and `onError`, `notFound`; validator targets (json, query, param, header). Unit checkpoint: same endpoint in node, Express, Hono.
- **Why it's like this:** web standard objects run on many runtimes.
- **Walk through:** log lines from two nested middleware.
- **People get wrong:** `c.json` sends; edge runtimes have all of Node.
- **Practise:** keep predict, demo, spot, two builds, sort. Add `@predict` onion order.
- **Sources:** https://hono.dev/docs/ (writer must open)

### 05 api-design (deepen) Designing an API
- **Goal:** design resources a caller can guess.
- **Needs:** http.
- **Teach:** add: collection and item table with status per method and failure; filtering, sorting, field names, dates as ISO 8601 UTC, money as integer minor units, IDs as strings; offset versus cursor pagination; versioning and what counts as breaking (new required input, removed or retyped field); Problem Details fields; OpenAPI as the written contract (fence). Move idempotency keys depth to `webhooks`.
- **Why it's like this:** consistency lets callers write one client; changing a published shape breaks people you cannot see.
- **Walk through:** turn five verb routes into resources.
- **People get wrong:** verbs in paths; PATCH equals PUT; adding an enum value is always safe.
- **Practise:** keep spot, sort, gym build, quiz. Add `@open` design a room booking API with rubric; final build with cursor and error shape.
- **Sources:** https://www.rfc-editor.org/rfc/rfc9110.html, https://www.rfc-editor.org/rfc/rfc9457.html (writer must open)

### 06 validation (deepen) Never trust input
- **Goal:** turn unknown input into a typed value or a useful refusal.
- **Needs:** api-design.
- **Teach:** add: inputs are body, query, params, headers, cookies, files and third-party replies; order: size, content type, parse, shape, ranges, cross-field, business rules (these need the database). zod: object, strict versus strip, optional, nullable, default, coerce, refine, `safeParse`; `z.coerce.boolean` treats `"false"` as true. Allow lists. Unit checkpoint.
- **Why it's like this:** check once at the edge so inner code can trust its types.
- **Walk through:** one bad payload producing per-field errors.
- **People get wrong:** front-end checks suffice; validation stops injection; spreading `req.body`.
- **Practise:** keep the existing set; add `@predict js` coercions; final `@code js` small schema checker.
- **Sources:** https://zod.dev (writer must open)

### 07 sql-from-code (deepen) SQL from your server
- **Goal:** query with parameters and map rows to replies.
- **Needs:** validation, sql/select, sql/joins.
- **Teach:** add the two phases: SQL text is compiled, then values bound, so a value is never parsed as SQL. `all/get/run`; rows to camelCase objects; `get` returns undefined; identifiers from allow lists; `like` escaping with `escape`; `in (?, ?, ?)` built from placeholders, empty list case; `returning`; constraint errors mapped to 409. `node:sqlite` is synchronous and a release candidate. Move transactions to the next lesson.
- **Why it's like this:** separating code from data removes a class of bug instead of filtering characters.
- **Walk through:** the injected query, then the bound one.
- **People get wrong:** escaping is enough; `prepare` on a concatenated string protects.
- **Practise:** keep demo, predict, close-the-hole, spot; add `@web api` `in` list and unique-to-409; final search with optional filters built safely.
- **Sources:** https://nodejs.org/api/sqlite.html

### 08 transactions-pools (new) Transactions and pools
- **Goal:** keep multi-step writes correct when requests overlap.
- **Needs:** sql-from-code.
- **Teach:** `begin/commit/rollback`, rollback in `catch`; all or nothing. Lost update: read, compute, write. Fixes: single `update ... set n = n - 1 where n > 0` and check changes; unique constraint; version column (optimistic); `select ... for update` (PostgreSQL). Isolation in one table (details in sql/transactions); Read Committed is PostgreSQL's default; serialization failure 40001 means retry the whole transaction. Pool: connections are costly; borrow, use, release in `finally`; a transaction stays on one client, never `pool.query`; node-postgres max 10, no checkout timeout by default; leak means requests hang. Never await outside work inside a transaction. With one shared SQLite connection, `await` inside lets other queries join.
- **Why it's like this:** the database can serialise writes; your code cannot see other servers.
- **Walk through:** two buyers, one seat, line by line.
- **People get wrong:** a transaction alone stops lost updates; any pool query joins the transaction.
- **Practise:** `@predict js` lost update; `@web api` last seat; `@code js` pool with a waiting queue; `@spot` missing release; final: retry wrapper around a conflicting transfer.
- **Sources:** https://www.postgresql.org/docs/current/transaction-iso.html, https://node-postgres.com/features/pooling, https://node-postgres.com/apis/pool

### 09 schema-changes (deepen) Changing the schema safely
- **Goal:** migrate a live database without downtime.
- **Needs:** transactions-pools.
- **Teach:** add: why old and new code overlap during deploys; table of safe and risky changes; batched backfill; adding constraints after cleaning data; rollback of code versus forward-fix of schema; two servers migrating need a lock; PostgreSQL long locks (writer checks ALTER TABLE docs).
- **Why it's like this:** code and data cannot change in one instant.
- **Walk through:** rename across four deploys with who reads and writes what.
- **People get wrong:** edit an applied migration; a down migration restores data.
- **Practise:** keep the set; add `@order` expand and contract; final batched backfill.
- **Sources:** https://www.sqlite.org/lang_altertable.html (writer must open)

### 10 structure (deepen) Structure, configuration and secrets
- **Goal:** split by job and load checked settings.
- **Needs:** sql-from-code.
- **Teach:** add: dependency direction (routes to service to repository, never back); errors thrown in services, translated in routes; a `createApp(deps)` entry separate from `listen`; config precedence, everything is a string (`"false"` is truthy), fail at boot; secret rotation and a leaked secret means revoke, not delete.
- **Why it's like this:** what changes for different reasons lives apart, so it can be tested and replaced.
- **Walk through:** splitting one 30 line handler.
- **People get wrong:** layers for their own sake; `.env` in git.
- **Practise:** keep the set; add `@predict js` env strings; final refactor a fat route with tests unchanged.
- **Sources:** https://nodejs.org/api/environment_variables.html (writer must open)

### 11 errors-logs (deepen) Errors, logs and observability
- **Goal:** answer failures clearly and find their cause later.
- **Needs:** structure.
- **Teach:** add: levels; redaction; correlation ID passed to outgoing calls; three signals (logs record events, metrics count and time, traces follow one request across services); rate, errors, duration; percentiles versus average; alerts on symptoms; retries only for idempotent calls; liveness versus readiness. Unit checkpoint.
- **Why it's like this:** you cannot attach a debugger to yesterday.
- **Walk through:** from a user's ID to a log line to a slow span.
- **People get wrong:** catching and ignoring; logging whole requests; average latency.
- **Practise:** keep the set; add `@code js` p95; `@open` incident from given logs.
- **Sources:** https://opentelemetry.io/docs/concepts/signals/

### 12 sessions (deepen) Sessions and cookies
- **Goal:** run a login's whole life.
- **Needs:** express, sql-from-code.
- **Teach:** add: `Set-Cookie` attributes precisely (Domain omitted means this host only; Path is not a security boundary; SameSite Strict, Lax, None; site versus origin); `__Host-` needs Secure, Path=/, no Domain; random IDs at least 64 bits of entropy (we use 256); hash stored IDs; new ID at login and privilege change; idle and absolute timeouts enforced server-side.
- **Why it's like this:** HTTP is stateless; the cookie is only a pointer so the server keeps control.
- **Walk through:** five requests with the table after each.
- **People get wrong:** clearing the cookie logs out; HttpOnly stops CSRF.
- **Practise:** keep the set; add `@sort` same-site or not; final idle plus absolute expiry with a fake clock.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

### 13 passwords-tokens (deepen) Passwords and tokens
- **Goal:** store credentials and verify signed tokens correctly.
- **Needs:** sessions.
- **Teach:** add: hash versus encrypt versus encode; OWASP minimums (Argon2id m=19456 KiB, t=2, p=1; scrypt N=2^17, r=8, p=1; bcrypt cost 10, 72 bytes); pepper. JWT verification steps: fix the allowed algorithm, verify signature, then `exp`, `iss`, `aud`; short life plus refresh; revocation costs a lookup. Passkey registration and login as challenge steps. Move OAuth out.
- **Why it's like this:** slow hashing makes guessing expensive; signatures prove origin, not secrecy.
- **Walk through:** build and check an HMAC token by hand.
- **People get wrong:** JWT is encrypted; trusting the header's `alg`; hashing reset tokens needs scrypt.
- **Practise:** keep the set; add `@code js` verify with expiry and audience; `@spot` `alg: none`.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html, https://www.rfc-editor.org/rfc/rfc8725.html (writer must open)

### 14 oauth (new) OAuth and OpenID Connect
- **Goal:** write the sign-in-with-a-provider sequence and check each value.
- **Needs:** passwords-tokens, sessions.
- **Teach:** roles: user, client, authorization server, resource server. Code flow: make `state`, `nonce`, verifier (43 to 128 chars), challenge = base64url(SHA-256(verifier)); redirect with response_type=code, client_id, redirect_uri, scope (openid), state, nonce, challenge S256; user signs in and consents; redirect back with code and state; compare state; server POSTs grant_type, code, redirect_uri, verifier, client secret; gets access and ID token; validate iss, aud, exp, signature, nonce; identify by `iss`+`sub`, not email; create your own session. Codes are single use, short lived. Exact redirect URI match. No implicit or password grant. OAuth grants access; OIDC says who.
- **Why it's like this:** the app never sees the password; the code travels through the browser, tokens do not; PKCE stops a stolen code being used.
- **Walk through:** every URL of one login, attacker intercepting the code.
- **People get wrong:** access token as proof of identity; decoding without verifying; loose redirect matching.
- **Practise:** `@order` the steps; `@fill js` challenge; `@web api` callback with state check against a fake provider; `@web api` ID token checks; final `@spot` three broken flows.
- **Sources:** https://www.rfc-editor.org/rfc/rfc6749.html, https://www.rfc-editor.org/rfc/rfc7636.html, https://www.rfc-editor.org/rfc/rfc9700.html, https://openid.net/specs/openid-connect-core-1_0.html

### 15 permissions (deepen) Permissions
- **Goal:** write one policy and prove the refusals.
- **Needs:** sessions.
- **Teach:** add: object, function and field level checks (each a separate failure); roles to permissions table; tenant ID in every query; list endpoints must filter too; default deny; audit log of who did what.
- **Why it's like this:** the server is the only place the caller cannot edit.
- **Walk through:** one request against four rules.
- **People get wrong:** checking reads not writes; role from the request body; unguessable IDs.
- **Practise:** keep the set; add `@code js` decision table; final multi-tenant leak hunt.
- **Sources:** https://top10.owasp.org/2025/

### 16 security (deepen) Security
- **Goal:** find and close common holes in your own service.
- **Needs:** permissions, oauth.
- **Teach:** add per attack: the steps of the attack, the rule that stops it. SQL and command injection, stored and reflected XSS with contextual escaping, CSRF, SSRF (allow list, resolved IP, redirects), path traversal, mass assignment, fail closed, headers, lockfile and dependency review. Threat model: what is valuable, who calls, what if. Move limits to `rate-limits`. If another course owns web security, link rather than repeat.
- **Why it's like this:** every hole is data treated as code or authority assumed.
- **Walk through:** a forged form post and why each defence holds.
- **People get wrong:** one filter fixes injection; HTTPS means secure; internal services are safe.
- **Practise:** keep the set; add `@web api` path traversal; final review of a small app with several flaws.
- **Sources:** https://top10.owasp.org/2025/, https://cheatsheetseries.owasp.org

### 17 rate-limits (new) Rate limits
- **Goal:** choose and build a limiter.
- **Needs:** security.
- **Teach:** fixed window (double burst at the edge), sliding log, sliding counter (weighted), token bucket (capacity, refill, fractional tokens). Key by user, key or IP; proxies and forwarded headers; `429` with Retry-After; fail open or closed; atomic update in a shared store. Unit checkpoint: protect a login and an API.
- **Why it's like this:** capacity is finite and guessing needs speed.
- **Walk through:** the same burst under three algorithms.
- **People get wrong:** per account only; memory limit across instances; trusting X-Forwarded-For.
- **Practise:** `@predict js` window edge; `@code js` token bucket (move from speed); `@code js` sliding counter; `@web api` 429; final layered limits.
- **Sources:** https://www.rfc-editor.org/rfc/rfc6585.html (writer must open)

### 18 testing (deepen) Testing an API
- **Goal:** test behaviour, failures and permissions repeatably.
- **Needs:** structure.
- **Teach:** add: arrange, act, assert; table of cases per endpoint (success, bad input, not signed in, not yours, clash, dependency down); fake versus mock versus stub; transactions or fresh database per test; concurrency test with `Promise.all`; contract tests; flaky causes (time, order, randomness, network).
- **Why it's like this:** tests are only worth their failures.
- **Walk through:** write a failing test for a bug first.
- **People get wrong:** coverage equals safety; mocking the thing tested.
- **Practise:** keep the set; add `@code js` tiny runner; final mutation run with permission and race cases.
- **Sources:** https://nodejs.org/api/test.html (writer must open)

### 19 speed (deepen) Speed and caching
- **Goal:** measure, then fix the biggest cost and keep data correct.
- **Needs:** testing.
- **Teach:** add: where time goes; N+1; indexes (link sql/indexes); cursor on (time, id); HTTP caching: freshness `max-age`, `no-cache` stores but revalidates, `no-store`, `private`, ETag/If-None-Match to 304, `Vary`; cache-aside steps, TTL, invalidate on write, stampede, the read-after-delete race.
- **Why it's like this:** a cache trades freshness for work.
- **Walk through:** interleaved read and write leaving stale data.
- **People get wrong:** `no-cache` means do not store; 304 saves server work; shared key for private data.
- **Practise:** keep the set; add `@web api` conditional GET; final single-flight cache (`@code js`).
- **Sources:** https://www.rfc-editor.org/rfc/rfc9111.html

### 20 jobs-webhooks (deepen) Jobs and queues
- **Goal:** move slow work to a queue that survives failure.
- **Needs:** transactions-pools.
- **Teach:** add: job states; claim atomically (`update ... returning`), lease timeout; at-least-once so handlers are idempotent; backoff with jitter; dead letters; ordering not guaranteed; outbox; scheduled jobs running twice. Move webhooks out (keep slug, retitle).
- **Why it's like this:** a crash between doing and recording cannot be ruled out, so repeat safely.
- **Walk through:** worker dies after sending, before marking.
- **People get wrong:** fire and forget; exactly once delivery.
- **Practise:** keep predict, sort, retry, outbox quiz; add `@web api` job table worker; final two workers never take one job.
- **Sources:** https://www.postgresql.org/docs/current/sql-select.html (SKIP LOCKED, writer must open)

### 21 webhooks (new) Webhooks and idempotency
- **Goal:** receive and send events that may repeat, reorder or be forged.
- **Needs:** jobs-webhooks.
- **Teach:** verify raw body HMAC over id, timestamp and body; constant time; timestamp tolerance; store event ID; answer 2xx fast, queue the work; order not guaranteed, fetch current state. Sender: retry over hours with jitter, sign, log, guard against SSRF. Idempotency-Key (IETF draft-09, not yet a standard): missing where required 400, same key different payload 422, still in progress 409; store key, fingerprint and reply with the write.
- **Why it's like this:** a lost reply looks like a lost request.
- **Walk through:** timeline of a payment retried three times.
- **People get wrong:** parsing before verifying; check-then-insert on the key.
- **Practise:** `@predict` signature after reserialising; `@web api` verify (from old lesson); `@web api` idempotent order (from old lesson); `@web api` sender with backoff; final out-of-order events.
- **Sources:** https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md, https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/

### 22 live (deepen) Realtime
- **Goal:** pick and build a push channel that recovers.
- **Needs:** express.
- **Teach:** add: long polling; SSE fields `data`, `id`, `event`, `retry`; WebSocket upgrade handshake (101); heartbeats; backpressure; auth at connect and Origin check; several servers need publish and subscribe; snapshot plus sequence numbers to catch up.
- **Why it's like this:** HTTP replies only when asked, so hold a reply open or switch protocol.
- **Walk through:** disconnect, three missed events, replay.
- **People get wrong:** CORS covers WebSocket; delivery guaranteed.
- **Practise:** keep the set; add `@code js` pub/sub hub; final resume with `lastSeen`.
- **Sources:** https://html.spec.whatwg.org/multipage/server-sent-events.html (writer must open), https://www.rfc-editor.org/rfc/rfc6455.html (writer must open)

### 23 files (new) Files
- **Goal:** accept and serve uploads safely.
- **Needs:** validation, permissions.
- **Teach:** multipart boundaries; `FormData` in Hono; stream, don't buffer; size limit; allow list by content bytes, not name or header; own generated name, store outside web root or in object storage; metadata row; download with Content-Type, `Content-Disposition`, nosniff, permission check; signed expiring URLs for direct upload; scanning; cleanup of orphans. Unit checkpoint. Kit `fs` is pretend; say so.
- **Why it's like this:** a file is large, untrusted and may be executed by a browser.
- **Walk through:** one multipart body as text.
- **People get wrong:** trusting extension or type; keeping files on one server's disk.
- **Practise:** `@predict js` path join with `../`; `@code js` magic bytes; `@web api` upload limits; `@web api` owner-only download; final signed URL with expiry.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

### 24 api-styles (new) GraphQL and gRPC
- **Goal:** choose REST, GraphQL or RPC for a given caller.
- **Needs:** api-design, speed.
- **Teach:** GraphQL: schema, types, nullability, query, mutation, subscription, resolvers per field, N+1 and batching loaders, depth and cost limits, permission per field; replies may carry `data` and `errors` with 200. gRPC: `.proto`, field numbers never reused, four call kinds, deadlines, status codes; binary over HTTP/2; browsers need gRPC-Web and a proxy. tRPC. Events between services.
- **Why it's like this:** flexible clients, typed internal calls and public simplicity pull different ways.
- **Walk through:** one screen as three REST calls and one query.
- **People get wrong:** GraphQL is faster; it replaces authorisation; renaming proto field numbers.
- **Practise:** `@predict js` resolver call count; `@code js` mini resolver; `@code js` batching loader; `@sort` which style; final `@open` recommend for web, mobile and two internal services.
- **Sources:** https://graphql.org/learn/serving-over-http/, https://graphql.org/learn/performance/, https://grpc.io/docs/what-is-grpc/core-concepts/

### 25 deploying (new) Containers and deploying
- **Goal:** package a service and release it without dropping requests.
- **Needs:** structure, errors-logs, schema-changes.
- **Teach:** image versus container; Dockerfile line by line: base, workdir, copy lockfile, `npm ci`, copy code, non-root USER, CMD; layer cache order; multi-stage; `.dockerignore`; no secrets in images; data lives outside. Reverse proxy and TLS; environment config; CI: test, build, migrate, release; rolling and blue-green; SIGTERM; health checks; rollback; backups tested by restoring.
- **Why it's like this:** the same artefact everywhere removes "works on my machine".
- **Walk through:** a rolling release of two instances.
- **People get wrong:** containers keep files; `latest` is a version; deploy equals release.
- **Practise:** `@order` Dockerfile; `@spot` cache-busting order and baked secret (fence text in `@spot`); `@order` release; `@web api` readiness and graceful stop; final `@chat` failed rollout.
- **Sources:** https://docs.docker.com/build/building/best-practices/

### 26 terminus (deepen) Terminus: a link shortener that lasts
- **Goal:** build a service that survives retries, abuse and restarts.
- **Needs:** all above.
- **Teach:** add one step: idempotent creation, click counting through a job table, structured logs, and a migration adding expiry without breaking old calls.
- **Why it's like this:** the parts interact.
- **Walk through:** none.
- **People get wrong:** 301 for editable links; check then insert.
- **Practise:** keep the four builds, predict, quiz, open; add the fifth build.
- **Sources:** https://www.rfc-editor.org/rfc/rfc9110.html
