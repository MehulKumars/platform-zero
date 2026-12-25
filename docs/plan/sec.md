# Security

**For:** people who can already write JavaScript functions, a little HTML, a small Express server and a basic SQL `select` (`js/*`, `web/forms`, `api/first-server`, `api/express`, `sql/select`). No security knowledge needed.
**By the end:**
- Draw how data moves through an app and say what could go wrong at each boundary.
- Explain what the browser allows between sites, from the rules.
- Find and fix injection, scripting, access, sign-in and file weaknesses, and prove each fix with a test.
- Choose the right tool for passwords, tokens and encryption, and know what not to build.
- Handle secrets, dependencies, settings, logs and a bad day.
- Review a change for security and write up a finding others can act on.

**What was wrong:**
- No risk thinking or threat modelling anywhere. `api/security` opens with the OWASP list as names.
- `dom/safety` gives XSS, CSRF, CORS and CSP about 16 minutes together. No three forms, no contexts, no site versus origin, no preflight.
- `api/passwords-tokens` packs hashing, JWTs, reset links, OAuth and passkeys into one lesson. No MFA, no OAuth mistakes.
- `api/permissions` has ownership and roles but no tenant isolation, and nothing covers races or business logic.
- Nothing on command injection, uploads and paths, prototype pollution, deserialisation, encryption, secrets in history, containers, incidents or privacy.

**Compared with:**
- [PortSwigger Web Security Academy topics](https://portswigger.net/web-security/all-topics): adds path traversal, command injection, file upload, business logic, races, deserialisation, prototype pollution, OAuth, JWT, clickjacking. We leave request smuggling, cache poisoning and template injection out.
- [Stanford CS253](https://web.stanford.edu/class/cs253/): same origin policy and cookies before attacks, HTTPS, WebAuthn, denial of service, tracking.
- [OpenSSF Developing Secure Software](https://training.linuxfoundation.org/training/developing-secure-software-lfd121/): secure design principles, reuse of outside code, calling other programs, verification, threat modelling, cryptography.
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/) and [ASVS 5.0.0](https://asvs.owasp.org/) as the coverage check.

## Rules for every writer of this course

- One practice app throughout: **Toolshed**, a neighbourhood tool library (members, tools, loans, deposits, branches, staff). Original code each lesson, same names.
- Defensive only. Every weakness is in our own preview. Inputs that show a weakness are the smallest that prove it and only work against the lesson's code. No tools, payload collections, evasion or real targets. Say once per unit: test only what you own or have written permission to test.
- Every fix is proven by a check, including one that the honest use still works and at least one `== wrong` half fix.
- Preview limits (read `src/web/frame.ts` before writing): one origin only; `SameSite`, `Secure` and `Domain` are not enforced; CSP from a server header is not applied, and a learner's own strict `<meta>` CSP would block the preview's inlined scripts; frames are blocked; no `child_process`; `node:crypto` has hashes, HMAC, scrypt, PBKDF2 and random values only; `node:fs` does not resolve `..` unless the code goes through `path.join`. So: fake the other site by sending headers in `api` tests, and model browser decisions with a small locked module or `@code`.
- Don't repeat exercises from `dom/safety`, `api/security`, `api/passwords-tokens`, `api/permissions`, `api/sessions`, `next/sign-in` or `ai/security`. Those are first passes in one stack. This course teaches the reasoning and the hard cases.

## Units
1. Thinking about risk | what you protect and from what | `risk`, `threat-model`
2. The browser's trust rules | origins, cookies and other sites | `origins`, `cookies`, `other-sites`
3. Data that turns into code | injection and scripting | `injection`, `xss`, `output-contexts`, `csp`
4. Who someone is | passwords, sessions, factors, delegated sign-in | `passwords`, `sessions-tokens`, `second-factor`, `oauth`
5. What they may do | ownership, tenants and rules under pressure | `access-control`, `logic-races`
6. Servers, files and objects | what your server can be talked into | `server-requests`, `files`, `objects`
7. What you hold and depend on | keys, secrets, packages, settings | `crypto`, `secrets`, `supply-chain`, `safe-defaults`
8. Living with it | notice, review, respect, repair | `incidents`, `security-review`, `privacy`, `terminus`

## Lessons

### 01 risk (new) Risk before rules
- **Goal:** Rank what could go wrong by what it would cost.
- **Needs:** nothing from this course.
- **Teach:** Asset: something worth protecting (accounts, deposits, addresses, the service staying up, trust). Three properties: confidentiality (only the right people read), integrity (only the right people change), availability (it works when needed). Weakness (a flaw), threat (who or what could use it), risk (how likely times how bad). Rate roughly: high, medium, low. Four answers: reduce, remove (don't collect it, drop the feature), transfer (a payment provider; you still own what's left), accept (written down, with an owner). Principles used all course: least privilege, deny by default, fail closed, several layers, keep it small, the server never trusts the client, never rely on the design being secret.
- **Why it's like this:** Time is limited and nothing is fully safe, so effort goes where loss is largest. A secret design can't be changed once it leaks; a key can.
- **Walk through:** A Toolshed member list with home addresses: asset, properties, likelihood, impact, answer. Then deleting the date of birth field as "remove".
- **People get wrong:** "We're too small to be a target" (much abuse is automatic). "HTTPS means secure". "Security is a final step".
- **Practise:** `@sort` which property broke; `@quiz` which answer to a risk; `@sort` rank six risks high or low; `@code js` `rank(risks)` with tie on impact; `@spot js` the check that fails open; `@open` list Toolshed's assets and top three risks with reasons.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html , https://training.linuxfoundation.org/training/developing-secure-software-lfd121/

### 02 threat-model (new) Drawing what can go wrong
- **Goal:** Model a feature and list its threats with STRIDE.
- **Needs:** assets, risk answers.
- **Teach:** Four questions: what are we working on, what can go wrong, what will we do, did we do a good job. Data flow diagram: outside people and systems, processes, data stores, flows. Trust boundary: any line where data passes from something you control less to something you control more (browser to server, your server to a payment service, a file or a queue message coming back). Everything crossing is checked on the receiving side. STRIDE, with the property each breaks: spoofing (authentication), tampering (integrity), repudiation (accountability), information disclosure (confidentiality), denial of service (availability), elevation of privilege (authorisation). Walk each element and flow through all six. Each threat gets an answer and a test or ticket. Redo it when the design changes.
- **Why it's like this:** Design flaws cost more to fix after building. A checklist of six stops you only finding the threat you already had in mind.
- **Walk through:** The "borrow a tool" flow: draw, mark two boundaries, one threat per letter.
- **People get wrong:** Treating their own front end as trusted. Treating the database or a queue as always clean. Listing threats with no action.
- **Practise:** `@sort` threat to STRIDE letter; `@inspect` click the trust boundaries in a drawn diagram (HTML boxes); `@order py` the four questions on a tiny example, or `@quiz`; `@chat` a colleague says the API is internal so it's safe; `@open` model the "return a tool and refund the deposit" flow, six threats and answers (unit mix with lesson 1).
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html

### 03 origins (new) Origins and who may read what
- **Goal:** Predict whether the browser lets one page read from another.
- **Needs:** URLs, `fetch`, headers.
- **Teach:** Origin = scheme + host + port; all three equal or different origin (path ignored). Same origin policy: a page's script can't read another origin's responses, DOM or storage. It can still send: links, forms, images, scripts. CORS is the server relaxing the read rule with `Access-Control-Allow-Origin`. A request is "simple" (sent at once) if method is GET, HEAD or POST, only safelisted headers, and `Content-Type` is form-urlencoded, multipart or text/plain. Otherwise an `OPTIONS` preflight asks first. With cookies: `credentials: 'include'`, `Access-Control-Allow-Credentials: true`, and an exact origin, never `*`. Echo only origins from your own list and add `Vary: Origin`. CORS does not stop curl or servers, and is not sign-in.
- **Why it's like this:** You're signed in to many sites at once, so one site must not read another with your cookies. Forms could already cross origins before scripts could, so those sends stayed allowed.
- **Walk through:** Compare five address pairs. A JSON `DELETE` across origins: preflight, answer, real request.
- **People get wrong:** "CORS blocks the request" (a simple one still reaches the server). Reflecting any `Origin` with credentials. `endsWith('toolshed.example')`.
- **Practise:** `@code js` `sameOrigin(a, b)` including default ports; `@predict js` `new URL().origin`; `@sort` preflight or not; `@web api` an exact allowlist with preflight and `Vary`; `@spot js` the look-alike origin check; `@code js` given request and response headers, can the script read it?
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS , https://developer.mozilla.org/en-US/docs/Web/Security

### 04 cookies (new) What a cookie promises
- **Goal:** Set a session cookie so only the right requests carry it.
- **Needs:** origins.
- **Teach:** `Set-Cookie` stores, the browser sends it back automatically. `HttpOnly`: scripts can't read it (they can still make requests that carry it). `Secure`: HTTPS only (localhost excepted). No `Domain`: that host only; with `Domain`: all subdomains too. `Path` is not a security boundary. `Max-Age`/`Expires`; without them it lasts the browser session. `SameSite`: `Strict` never on cross-site requests; `Lax` also on top-level navigation with a safe method; `None` needs `Secure`. Defaults differ between browsers, so always set it. **Site** = scheme + registrable domain (`a.example.com` and `b.example.com` are same site, different origins). `__Host-` prefix: requires `Secure`, `Path=/`, no `Domain`. Anyone can edit their own cookies.
- **Why it's like this:** Cookies are older than the origin rule, so their scope is looser and attributes were added to tighten it.
- **Walk through:** One response header read attribute by attribute. The same cookie on a link click from a mail versus a cross-site form post.
- **People get wrong:** "HttpOnly stops XSS". "Same site means same origin". Setting `Domain` to be tidy.
- **Practise:** `@quiz` which requests carry a `Lax` cookie; `@predict js` site versus origin with a given registrable domain; `@fill js` a strong `__Host-` cookie; `@web api` fix a cookie set three wrong ways; `@code js` `cookiesFor(request, jar)` applying Secure, Domain, SameSite (hard).
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie , https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF

### 05 other-sites (new) When another site acts through your visitor
- **Goal:** Stop forged requests and hidden framing.
- **Needs:** origins, simple requests, SameSite.
- **Teach:** CSRF: another site makes the visitor's browser send a change, and the cookie goes along. Needs: cookie-like automatic sign-in, a state change, a request the other site can build. Rules: never change state on GET. Layers: (1) token the other site can't read (per session token checked on the server, or stateless signed double submit: HMAC bound to the session); (2) check `Sec-Fetch-Site` (`same-origin`, `same-site`, `cross-site`, `none`), falling back to exact `Origin`; refuse if neither allows; (3) JSON or a custom header, which forces preflight, with CORS kept strict; (4) `SameSite` as extra only. Login can be forged too. XSS defeats all of these. Clickjacking: your page shown invisibly in a frame so clicks land on it. Fix: header `Content-Security-Policy: frame-ancestors 'none'` (or listed origins), plus `X-Frame-Options: DENY` for old browsers; `frame-ancestors` does nothing in a `<meta>`.
- **Why it's like this:** The browser attaches cookies by destination, not by who asked. SameSite trusts sibling subdomains.
- **Walk through:** A forged "change my email" form and each layer refusing it.
- **People get wrong:** "Only POST, so safe". "CORS prevents CSRF". Naive double submit (comparing cookie to field with no signature).
- **Practise:** `@quiz` is this request forgeable; `@spot js` GET that cancels a loan; `@web api` add fetch-metadata and origin check, tests send headers; `@web api` HMAC token bound to the session; `@web api` framing headers on every reply; `@web api` mixed: one app with three different holes (unit checkpoint).
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html , https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Clickjacking

### 06 injection (new) Data that gets read as code
- **Goal:** Keep input apart from queries and commands.
- **Needs:** boundaries; `select`, `where`.
- **Teach:** Injection: you build text for an interpreter (SQL, shell, HTML) by joining your code with their data, and it can't tell them apart. Handle input in two steps: validate at entry (type, length, allowlist), and encode or parameterise at the point of use. Validation alone doesn't fix injection. SQL: placeholders send values apart from the query. Names of tables, columns and `asc`/`desc` can't be parameters: map from your own list. `like` needs `%` and `_` escaped if they shouldn't be wildcards. Stored values are still untrusted when used later. An ORM's raw query helper can reopen it. Database account with least rights. Commands: best, call a library, no program. Else pass an argument array with no shell (`execFile`, not `exec`), allowlist values, and stop values starting with `-` being read as options (`--` where supported). Don't escape by hand.
- **Why it's like this:** Interpreters take one string of text; parameters give them two channels.
- **Walk through:** The same search with `O'Brien` glued in, then bound. A file name in a command line, then in an array.
- **People get wrong:** "I removed quotes". "It came from my own database". "execFile makes any argument safe".
- **Practise:** `@predict sql` what a glued query returns; `@web api` parameterise a search and a sort; `@web api` a second-order case (saved name used in a later report); `@web api` with a locked fake `shell.js` that records calls, move to an argument array; `@spot js` argument that becomes an option; `@code py` build a safe filter from user-chosen columns (hard).
- **Sources:** https://owasp.org/Top10/2025/0x00_2025-Introduction/ , https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html

### 07 xss (new) Three ways a script gets in
- **Goal:** Trace an injected script from source to sink and close it.
- **Needs:** data versus code, origins.
- **Teach:** XSS: someone else's text runs as script in your origin, so it can read the page and act as the visitor. Three forms: stored (saved, served to others), reflected (from this request, echoed in the server's HTML), DOM based (browser code moves a source such as `location` into a sink; the server may never see it). Sinks: `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, string `setTimeout`, `href`/`src` with `javascript:`. Safe: `textContent`, `append`, `createElement` with a fixed tag, `setAttribute` with a fixed safe name. Server pages: auto escaping templates. Frameworks escape text; their escape hatches don't. Real HTML from users: a maintained sanitiser (DOMPurify), patched, and don't edit its output after. Fix at output, not by cleaning at input.
- **Why it's like this:** HTML mixes markup and text in one string. The same stored text may go to HTML, JSON or mail, and each needs different treatment, so escape where it's used.
- **Walk through:** One tool review through each of the three paths.
- **People get wrong:** "Removing `<script>` is enough". "React means no XSS". "HttpOnly fixes it".
- **Practise:** `@sort` stored, reflected or DOM; `@spot js` source to sink; `@web html` fix a DOM case from the address; `@web fullstack` fix a reflected page and a stored comment; `@web react` a rich text field with `dangerouslySetInnerHTML`: allow only bold and links by building elements (no sanitiser package in the kits, say to use one at work).
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS , https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html

### 08 output-contexts (new) Why one escape function isn't enough
- **Goal:** Pick the right encoding for where a value lands.
- **Needs:** XSS sinks.
- **Teach:** HTML text: entity encode `& < > " '`, `&` first. Attribute: same, and always quoted; unquoted values break at a space. Never data in tag names, attribute names, event handlers, comments, or inside `<style>`. URL part: `encodeURIComponent`. Whole URL: parse and allow `http:`/`https:`, then attribute encode. JavaScript: don't build code; put data in a `data-` attribute or a JSON block. JSON inside `<script>`: escape `<` as `\u003c`, since `</script>` ends the block even inside a string. CSS: set one known property with an allowlisted value. Nested contexts are decoded outermost first, so encode innermost first.
- **Why it's like this:** The HTML parser, URL parser and JavaScript parser each have their own special characters. Entities are decoded before an `onclick` value is run, so HTML escaping inside a handler protects nothing.
- **Walk through:** The name `x onfocus=alert(1) autofocus` in quoted and unquoted attributes. `</script>` inside JSON.
- **People get wrong:** One `escape()` for everything. Encoding at input. Assuming `JSON.stringify` is HTML safe.
- **Practise:** `@sort` context to method; `@predict js` what `JSON.stringify` leaves; `@code js` `jsonForScript(value)`; `@web api` server page using text, attribute, link and JSON contexts; `@spot js` handler attribute; `@code js` an `html` tagged template that escapes by default with a safe link helper (hard).
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html

### 09 csp (new) A second wall
- **Goal:** Write a policy that stops injected script, and roll it out safely.
- **Needs:** XSS, headers.
- **Teach:** `Content-Security-Policy` header lists what may load and run. Directives fall back to `default-src`, except `frame-ancestors`, `base-uri`, `form-action`. Strict policy: `script-src 'nonce-R' 'strict-dynamic'; object-src 'none'; base-uri 'none'`. Nonce: new, random, unguessable per response; never add it to scripts by rewriting the output. Static pages: hashes (any change to the script breaks it). Blocks inline handlers, `javascript:` links, `eval`. Host allowlists are easy to bypass. Start with `Content-Security-Policy-Report-Only`, fix, enforce. Trusted Types (`require-trusted-types-for 'script'`) makes DOM sinks refuse plain strings; newly available across browsers in 2026. CSP is a backstop; still fix the bug. It doesn't stop injected HTML without script, or every data leak.
- **Why it's like this:** A nonce lets the browser tell your scripts from injected ones, which a list of hosts can't.
- **Walk through:** One page, four injected things, which run under the policy.
- **People get wrong:** `'unsafe-inline'` "to make it work". A fixed nonce. Thinking CSP removes the markup.
- **Practise:** `@sort` runs or blocked; `@spot js` the reused nonce; `@fill js` a strict header; `@web api` fresh nonce per request in header and page; `@code js` `allows(policy, script)` for nonce and hash; `@web api` unit checkpoint: a page with stored, reflected and context bugs, fix all and add the policy.
- **Sources:** https://web.dev/articles/strict-csp , https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html , https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/require-trusted-types-for

### 10 passwords (new) Passwords people can live with
- **Goal:** Set password rules and storage that survive a stolen table.
- **Needs:** risk. Refer to `api/passwords-tokens` for the first salted scrypt.
- **Teach:** NIST SP 800-63B-4: at least 15 characters if the password is the only factor, 8 if part of MFA; allow at least 64; accept spaces and Unicode (normalise, never truncate); no composition rules; no scheduled changes, only on evidence of compromise; check new ones against common and breached lists (whole value); allow paste and managers; no hints or security questions; limit failures. Storage: per user salt and a slow hash. OWASP: Argon2id (19 MiB, 2 passes, 1 lane), else scrypt (N=2^17, r=8, p=1); bcrypt only for old systems (72 byte limit); PBKDF2-SHA256 600,000 where FIPS is required. Store algorithm and cost; rehash at next sign-in. Optional pepper kept outside the database. Online guessing (limit it) differs from offline (slow hash). Stuffing: reused passwords from elsewhere.
- **Why it's like this:** Forced rules and changes produce predictable patterns; length and blocklists help more. Fast hashes let thieves try enormous numbers of guesses.
- **Walk through:** Guesses per second turned into time, for a fast and a slow hash with stated rates.
- **People get wrong:** "Encrypt passwords". "Salt is secret". Capital and symbol rules.
- **Practise:** `@quiz` which rules to keep; `@code js` `checkPassword` per NIST with a blocklist; `@predict js` time to exhaust a space; `@web api` parameters stored with hash and upgrade on login (low N in preview, say why); `@web api` per account and per address limits that don't let one person lock another out.
- **Sources:** https://pages.nist.gov/800-63-4/sp800-63b/authenticators , https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

### 11 sessions-tokens (new) Staying signed in without being copied
- **Goal:** Manage a session's whole life and verify a token properly.
- **Needs:** cookies, hashing.
- **Teach:** Session id: from a secure random generator, at least 64 bits of entropy (use 128 or more). New id at sign-in and any privilege change, destroy the old (stops fixation). Idle and absolute timeouts, enforced on the server. Sign out, password change and reset revoke sessions. Cookie over `localStorage`. Never in URLs or logs. JWT: header, payload, signature; readable by anyone. Verify with an algorithm list you chose (never trust `alg`, never `none`), then `iss`, `aud`, `exp`, and the token's intended type; strong random key; treat `kid` and key URLs as input. Can't be withdrawn without server state, so keep short, with rotating refresh tokens.
- **Why it's like this:** Whoever holds it is you. Stateless tokens trade revocation for not looking anything up.
- **Walk through:** Fixation: an id planted before sign-in, with and without regeneration. A token's checks in order.
- **People get wrong:** Deleting only the cookie. Decoding instead of verifying. JWTs because they sound safer.
- **Practise:** `@quiz` session or token; `@web api` regenerate on sign-in; `@web api` timeouts with an injected clock; `@code js` verify an HS256 token with HMAC and `timingSafeEqual`, rejecting seven bad tokens; `@web api` "sign out everywhere" and refresh rotation that kills the family on reuse (hard).
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html , https://www.rfc-editor.org/rfc/rfc8725.html

### 12 second-factor (new) Second factors and passkeys
- **Goal:** Add a second factor and recovery that isn't a back door.
- **Needs:** sessions, rate limits.
- **Teach:** Factors: know, have, are; two passwords is one factor. TOTP (RFC 6238): HMAC of a shared secret over the 30 second step number, cut to digits; accept at most about one step of drift; never accept a used code; rate limit; protect the secret. SMS is restricted under NIST; email isn't allowed as an out-of-band factor. Typed codes can be phished. Push approve taps invite tiredness. Passkeys (WebAuthn Level 3): a key pair per site, server keeps the public key; it signs a fresh challenge, and the browser binds the site name, so a look-alike site gets nothing useful. Server checks challenge (yours, unused), origin, relying party id hash, user present flag, signature. Recovery: single use codes stored hashed; changing factors needs re-authentication and a notice.
- **Why it's like this:** A person can't reliably check an address; software can.
- **Walk through:** One TOTP step computed. A passkey sign-in message by message.
- **People get wrong:** Believing the server gets the fingerprint. A weak "lost my phone" path. Marking the session signed in before the second step.
- **Practise:** `@sort` phishable or not; `@code js` TOTP checked against the RFC's SHA-1 test values; `@web api` reject replay and limit tries; `@web api` half signed-in session until the code passes; `@code js` check a passkey response's challenge and origin (signature given as a locked function).
- **Sources:** https://www.rfc-editor.org/rfc/rfc6238.html , https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html , https://www.w3.org/TR/webauthn-3/ , https://pages.nist.gov/800-63-4/sp800-63b/authenticators

### 13 oauth (new) Signing in through someone else
- **Goal:** Explain the code flow and catch the usual mistakes.
- **Needs:** cookies, CSRF, tokens.
- **Teach:** Roles: user, your app (client), authorisation server, API. OAuth grants access; OpenID Connect adds sign-in with an ID token. Code flow: redirect with client id, redirect address, scope, `state`, PKCE challenge; come back with a short code; exchange it on the server with the verifier. RFC 9700: exact match of redirect addresses; PKCE with `S256`; CSRF protection bound to the user's browser; no implicit grant, never the password grant; no open redirectors; refresh tokens rotated or bound for public clients; check issuer when using several providers. ID token: verify signature, `iss`, `aud`, `exp`, `nonce`; key the account on issuer plus `sub`, not email. Smallest scopes. Use a maintained library.
- **Why it's like this:** The app never sees the password. The code passes through the browser, so PKCE proves the one exchanging it started the flow.
- **Walk through:** `verifier` to challenge, then the whole exchange with a fake provider.
- **People get wrong:** "OAuth is login". Matching redirect by prefix. Linking accounts by unverified email.
- **Practise:** `@order js` the flow; `@fill js` PKCE challenge; `@spot js` prefix match; `@web api` callback that checks single use state and verifier against a locked fake provider; `@code js` choose the account from ID token claims; `@open` audit a sign-in design with five flaws across units 2 and 4 (checkpoint).
- **Sources:** https://www.rfc-editor.org/rfc/rfc9700.html

### 14 access-control (new) Whose is this?
- **Goal:** Enforce access on every object, action, field and tenant.
- **Needs:** sessions, deny by default. Follows `api/permissions`.
- **Teach:** Authentication says who; authorisation says whether. Three levels: object (is this loan yours? missing check is IDOR), function (may you call the staff route at all?), field (may you set `role` or read `deposit_note`?). Check on the server, on every request, at the data; identity only from the session. Deny by default. Roles get coarse; rules on attributes or relationships fit ownership and branches. Tenant isolation: every query, cache key, file path, job and export carries the tenant, taken from the session, never the request; database row level rules as second layer. Unguessable ids help but are not the check. `404` hides existence. Test as the wrong user for each route.
- **Why it's like this:** A framework knows the route, not who owns the row. This is first on OWASP 2025.
- **Walk through:** A staff member of one branch trying four routes.
- **People get wrong:** Hidden button as protection. Checking the list but not the export. Trusting `branchId` from the body.
- **Practise:** `@sort` object, function or field; `@web api` scope queries by branch; `@web api` pick allowed fields; `@spot js` cache key without tenant; `@code js` `can()` with attributes and a test table; `@web api` six routes, find the two forgotten ones by writing a matrix (hard).
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html , https://owasp.org/Top10/2025/0x00_2025-Introduction/

### 15 logic-races (new) Rules that break under pressure
- **Goal:** Protect money and stock rules from odd order and timing.
- **Needs:** access control, SQL updates.
- **Teach:** Business logic flaw: every request is allowed, the sequence or values break the rule (negative quantity, coupon twice, skipping payment, price sent by the client). Write the rules as invariants and check them on the server with server prices and states. State machine: list allowed moves. Race: two requests pass a check before either writes (check then act); `await` between them is enough in Node. Fix in the data store: one conditional update (`set stock = stock - 1 where id = ? and stock > 0`, check rows changed), unique constraints, transactions. Idempotency key for retries. A button disabled in the page does nothing. In-memory locks fail with two servers.
- **Why it's like this:** Scanners can't know your rules, and tests usually send one request at a time.
- **Walk through:** Two loans of the last drill, interleaved line by line.
- **People get wrong:** "JavaScript is single threaded, so no races". "A transaction fixes any race" (isolation matters). Trusting totals from the client.
- **Practise:** `@predict js` two async handlers; `@web api` `Promise.all` test lends one item once; `@web api` single use voucher with a unique constraint; `@web api` loan states that refuse skipped steps; `@web api` deposit refund with idempotency key, partial refunds and a total cap (checkpoint with access control).
- **Sources:** https://portswigger.net/web-security/race-conditions

### 16 server-requests (new) Your server can reach things they can't
- **Goal:** Let users give addresses without opening your network.
- **Needs:** URLs, allowlists. Follows the preview exercise in `api/security`.
- **Teach:** SSRF: your server fetches an address someone else chose, from inside your network: localhost, private ranges, cloud metadata (`169.254.169.254`). Best: don't accept addresses; accept an id you map. Else allowlist scheme, host and port, and build the request yourself. If any public host is allowed (webhooks): resolve the name, refuse loopback, private and link local addresses in IPv4 and IPv6 (including IPv4 written inside IPv6), connect to the address you checked (DNS rebinding changes the answer between check and use), no redirects or check each hop, size and time limits, don't return raw responses. Network egress rules and hardened metadata (AWS IMDSv2) as layers. OWASP 2025 files SSRF under access control.
- **Why it's like this:** Inside addresses often trust whoever can reach them.
- **Walk through:** Name checked, then resolving differently on the second lookup.
- **People get wrong:** Blocklisting `localhost`. Checking the string. Forgetting redirects.
- **Practise:** `@predict js` how `new URL` reads odd addresses; `@code js` `isPrivate(ip)` for both families; `@web api` webhook delivery with a locked fake resolver that rebinds; `@spot js` check-then-fetch-by-name; `@open` design a safe "import from link".
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html

### 17 files (new) Uploads and paths
- **Goal:** Accept and serve files without letting names or contents run anything.
- **Needs:** validation, access control, headers.
- **Teach:** Path traversal: `..` in a name climbs out of the folder. Best: your own random name, keep theirs only as data. Else `path.resolve(base, name)` and require the result to start with `base + path.sep`. Uploads: allowlist extensions after decoding; `Content-Type` is the client's claim; check the first bytes, and know that isn't proof; size and count limits, also after unzipping; re-encode images and strip metadata (location); store outside the web root or in object storage; serve with a fixed type, `nosniff`, `Content-Disposition: attachment` for untrusted types, ideally another domain; SVG and HTML can carry script; check permission on download too.
- **Why it's like this:** A server decides what a file is by name and type, and a browser may guess from content.
- **Walk through:** `path.join('uploads', '../server.js')` step by step.
- **People get wrong:** Removing `../` once. Trusting the extension or type. Public URLs as access control.
- **Practise:** `@predict js` join and resolve results; `@web api` confine downloads (include a sibling folder with a shared prefix); `@code js` sniff PNG and JPEG bytes; `@web api` upload with `express.raw`: limit, type, random name, safe headers; `@spot js` single replace of `../`.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

### 18 objects (new) Objects that arrive with surprises
- **Goal:** Parse and merge outside data without changing how your program behaves.
- **Needs:** JSON, objects and prototypes.
- **Teach:** Deserialisation: turning bytes back into objects. Formats that can name classes or functions (Python `pickle`, unsafe YAML loading) can run code: never on untrusted data; use JSON, `yaml.safe_load`, and sign what you hand out and take back. `JSON.parse` runs nothing but gives any shape: validate with a schema, refuse unknown keys. Prototype pollution: a deep merge or `obj[a][b] = v` with keys `__proto__` or `constructor.prototype` writes to the shared prototype, so every object "has" the property. Defences: refuse those keys, `Map` or `Object.create(null)`, `Object.hasOwn`, don't hand-write deep merge, optionally freeze the prototype or `--disable-proto`.
- **Why it's like this:** JavaScript looks up missing properties on a shared object. A format that can rebuild any object can also call things while doing it.
- **Walk through:** `merge({}, JSON.parse('{"__proto__":{"isStaff":true}}'))`, then `({}).isStaff`.
- **People get wrong:** "TypeScript types check it". "JSON.parse pollutes by itself". Blocking only `__proto__`.
- **Practise:** `@predict js` pollution result; `@code js` safe merge (two key routes); `@web api` settings endpoint that must not grant staff (test asserts a fresh object stays clean); `@quiz` pickle and signatures; `@web api` checkpoint: an import feature mixing a fetch, a filename and a merge.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution , https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html

### 19 crypto (new) Cryptography you use and never write
- **Goal:** Choose between encoding, hashing, MAC, encryption and signature.
- **Needs:** tokens, password hashing.
- **Teach:** Encoding (base64) hides nothing. Hash: fingerprint, no key. HMAC: proves a key holder made it. Encryption: hides; use authenticated (AES-256-GCM first choice) so changes are detected. Signature: private key signs, public key verifies. Random values from a secure generator (`randomBytes`), never `Math.random`. GCM nonce: unique per key, never reused. In transit: TLS (HTTPS) everywhere, HSTS, never switch off certificate checking. At rest: keys in a key manager or vault, apart from data, with key ids for rotation; data key wrapped by a master key. TLS doesn't protect a stolen database; disk encryption doesn't protect from an app bug. Don't invent algorithms or formats. Quantum resistant standards exist (ML-KEM); libraries adopt them for you.
- **Why it's like this:** Small mistakes leave output that looks random and is broken, and no test notices.
- **Walk through:** A tampered value under plain encryption idea, HMAC and GCM.
- **People get wrong:** Base64 as protection. Encrypting passwords. Reusing a nonce.
- **Practise:** `@sort` job to tool; `@predict js` base64 decode; `@web api` signed expiring download link with HMAC; `@code js` AES-GCM with `webcrypto.subtle`, fresh nonce, tamper fails (check `subtle` works in the runner and preview first, else make it `@spot`); `@spot js` three crypto misuses; `@open` choose for four Toolshed needs.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html

### 20 secrets (new) Secrets in the wrong places
- **Goal:** Keep keys out of code and respond when one leaks.
- **Needs:** git commits, environment variables.
- **Teach:** Secrets: passwords, API keys, tokens, private keys. Never in source, images, client bundles (anything sent to the browser is public, including `NEXT_PUBLIC_`/`VITE_` variables), logs, tickets or chats. Use a secret manager; environment variables are a common but weaker delivery. `.env` in `.gitignore` before the first commit. Least privilege, one per service and environment, short lived where possible (CI signs in with OIDC, no stored cloud key). Leaked: **revoke first**, issue new, check use logs, then clean up. Deleting a line or even rewriting history doesn't undo copies. Scanning: pre-commit and push protection (on GitHub.com, user push protection covers public pushes by default).
- **Why it's like this:** Git keeps every version and clones spread.
- **Walk through:** Commit a key, delete it, find it with `git log` and `git show`.
- **People get wrong:** "The repo is private". "I removed it in the next commit". One key everywhere.
- **Practise:** `@term` find the old key in history; `@term` stop tracking `.env`, add ignore; `@order` or `@chat` the leak response; `@web fullstack` move a key from React to the server behind your own route; `@code js` `redact(logObject)`.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html , https://docs.github.com/en/code-security/concepts/secret-security/push-protection

### 21 supply-chain (new) Code you didn't write
- **Goal:** Decide what to install and how to build it repeatably.
- **Needs:** packages, secrets.
- **Teach:** Your app includes every dependency of your dependencies, with your program's powers. Before adding: exact name (look-alikes; AI tools invent names others can register), maintainers, history, licence, need. Lockfile committed, `npm ci` in builds. npm 12 (2026): dependency install scripts, git and remote URL dependencies are off unless allowed. Don't update the minute a version appears; do update for security fixes. Audit tools only know reported problems. Pin CI actions to a commit, limit CI tokens. Publish with trusted publishing (OIDC), which records provenance. SLSA 1.2: a build track with levels for how trustworthy provenance is, plus a source track. SBOM: list of parts, so you can answer "are we affected?".
- **Why it's like this:** Attackers aim at one widely used package or build account instead of many apps.
- **Walk through:** One small dependency's tree; answering "are we affected" from a lockfile.
- **People get wrong:** "Popular means safe". "Clean audit means safe". `npm install` in CI.
- **Practise:** `@inspect` a suspicious package page; `@code js` find every path to a bad version in a lockfile-like object; `@spot js` risky install script; `@sort` what each defence covers; `@chat` pushing back on a same day upgrade or an unknown package.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html , https://blog.github.com/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12/ , https://slsa.dev/spec/ , https://www.usenix.org/system/files/usenixsecurity25-spracklen.pdf

### 22 safe-defaults (new) Settings that are safe before anyone thinks
- **Goal:** Harden a server, container and cloud setup.
- **Needs:** least privilege, headers, secrets.
- **Teach:** Production: debug off, plain error messages with details in logs, no default accounts, unused features removed. Headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, CSP, `Referrer-Policy`. Body, time and rate limits. Fail closed. Container: run as non-root, small up to date base image, drop capabilities, no `--privileged`, never mount the Docker socket, no secrets in image or build arguments, read only where possible, resource limits, scan and rebuild. Cloud: storage private by default, database not on the public internet, one narrow role per service, MFA on admin accounts, settings in code and reviewed. Shared responsibility: the provider secures the platform, you secure what you configure.
- **Why it's like this:** Most people keep defaults, so the default has to be the closed one. Misconfiguration is second on OWASP 2025.
- **Walk through:** A six line Dockerfile with four problems, fixed one by one (shown, to run on your own machine).
- **People get wrong:** "A container is a sandbox from everything". "The cloud handles security". Wildcard permissions "for now".
- **Practise:** `@spot` Dockerfile (fence as text in code section); `@code py` `audit(config)` for public buckets, open ports, wildcard roles; `@web api` harden errors, headers and limits including errored replies; `@inspect` an admin console; `@web api` unit checkpoint mixing a committed key, a debug route and an over-powered role in a policy module.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html

### 23 incidents (new) Logs and the bad day
- **Goal:** Record what matters and act in order when something happens.
- **Needs:** boundaries, secrets, access control.
- **Teach:** Log sign-ins (both results), refusals, validation failures, permission and admin changes, exports, errors. Each entry: when, where, who, what, request id. Never passwords, tokens, session ids, keys, card data; minimise personal data. Structured logs; strip newlines from input so it can't forge lines. Keep them away from the app that writes them, alert on few meaningful things. Incident: prepare (contacts, roles, backups you've restored), detect, contain, preserve evidence, remove the cause, recover, tell those who must know, review without blame. NIST SP 800-61r3 ties this to CSF 2.0 (govern, identify, protect, detect, respond, recover). Under GDPR, tell the authority within 72 hours where feasible, unless risk to people is unlikely; other laws differ.
- **Why it's like this:** Without records you can't tell what was taken. Under stress people need a written order.
- **Walk through:** Read a short log and build the timeline.
- **People get wrong:** Wiping the server first. Logging whole request bodies. Alerts nobody reads.
- **Practise:** `@sort` log, mask or never; `@web api` structured security events with redaction and injection-safe fields; `@code py` find accounts with many failures then a success; `@chat` run the first hour of a leaked token; `@open` write the timeline and follow-ups.
- **Sources:** https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html , https://csrc.nist.gov/pubs/sp/800/61/r3/final , https://gdpr-info.eu/art-33-gdpr/

### 24 security-review (new) Looking for it on purpose
- **Goal:** Review a change for security and report a finding well.
- **Needs:** units 3 to 6. Builds on `work/code-review` and `work/testing`.
- **Teach:** Order: what boundary does this change touch; follow each outside value to where it's used; check identity and permission on each new route; errors and limits; secrets, dependencies, settings. Tests: for every "may", a "may not"; keep a regression test for each fixed bug. Tools: static analysis, dependency and secret scanning, running-app scanners only on systems you own; they miss logic and access flaws and raise false alarms. ASVS as a checklist of requirements by level. Finding: title, where, steps to reproduce safely, impact, severity, fix, test. Accept reports from outsiders kindly, with a published contact.
- **Why it's like this:** Reading along the data finds what reading line by line doesn't.
- **Walk through:** A 20 line diff: trace two values.
- **People get wrong:** "The scanner passed". Only testing the happy path. Fixing the one example, not the class.
- **Practise:** `@spot js` three separate diffs; `@web api` write the fix until given refusal tests pass; `@web api` learner completes missing negative tests (tests run them against a locked broken and fixed policy via `load`); `@sort` severity; `@chat` review with a hurried author; `@open` write a finding with rubric.
- **Sources:** https://asvs.owasp.org/ , https://training.linuxfoundation.org/training/developing-secure-software-lfd121/

### 25 privacy (new) Other people's data
- **Goal:** Collect less, keep it shorter and honour requests.
- **Needs:** assets, access control, logs.
- **Teach:** Personal data: anything about an identifiable person, including ids and addresses that can be linked. GDPR principles as a good design test: lawful, fair and clear; stated purpose; only what's needed; accurate; kept no longer than needed; secured; and you can show it. Ask of each field: why, who reads it, how long, how to delete (also backups, logs, vendors). Pseudonymised (re-linkable with a key) is still personal; anonymised must not be. Aggregates of tiny groups identify people. Third party scripts see your pages. Production data doesn't belong on laptops. Laws differ by country; get advice for yours. This is not legal advice.
- **Why it's like this:** Data you never stored can't leak.
- **Walk through:** A sign-up form cut from nine fields to four, each with a reason.
- **People get wrong:** "Removing names anonymises". "Delete = `deleted = true`". "Consent allows anything".
- **Practise:** `@inspect` an over-asking form; `@studio` rebuild it with only what's needed; `@code py` retention job with an injected date; `@web api` export and delete for one member, keeping what money records require and nothing else; `@quiz` anonymous or not.
- **Sources:** https://gdpr-info.eu/art-5-gdpr/

### 26 terminus (new) Terminus: the leaky tool library
- **Goal:** Repair a small app piece by piece and prove each repair.
- **Needs:** all units.
- **Teach:** No new rules. Method: draw the app, list threats, rank, fix highest first, add a refusal test, make sure honest use still works, note accepted risk. `capstone: yes`. If four steps in one lesson get too long, add `content/projects/leaky-toolshed.md` (kind capstone) and keep this as its short form.
- **Why it's like this:** Real apps have several weaknesses that combine, and a fix can break another feature.
- **Walk through:** Triage of the first report.
- **People get wrong:** Fixing in the order found. Patching one route of a pattern. Breaking honest use.
- **Practise:** `@open` model and rank; `@web fullstack` 1: sign-in, sessions, limits; `@web fullstack` 2: loans across members and branches, plus the last-item race; `@web fullstack` 3: review text (XSS), search (SQL), photo names (paths); `@web api` 4: headers, errors, logging, a leaked key moved out; `@open` report with what's left.
- **Sources:** https://asvs.owasp.org/
