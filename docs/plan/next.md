# Next.js

**For:** people who can build React apps with components, state, effects and forms (the React course). No server, database or HTTP knowledge is assumed beyond `fetch`: the frontend path never teaches SQL or backend, so every query, cookie, header and status code shown here is explained where it appears.
**By the end:** say for any line of an app where and when it runs; build pages with nested routes, streaming and error states; change data safely with server functions; decide what to cache and prove it stays fresh; protect private data; build, test and deploy the result.
**What was wrong:**
- `where-pages-are-made` names static, server and streaming rendering but never follows one request from address bar to clickable page, or says what the RSC payload is.
- `two-worlds` gives the rule of `'use client'` as a slogan. The import graph, what is serialised, and what happens on a later navigation are missing.
- `caching` (21 minutes) holds four ideas: keys, lifetimes, invalidation and the static shell.
- Nothing on `searchParams`, filtering, pagination, prefetching, catch-all routes or `generateStaticParams`.
- Nothing on reading a build, testing, environment variables per stage or deploying.

**Compared with:** [Next.js docs](https://nextjs.org/docs/app/getting-started) (16.x, pages dated up to 15 Dec 2026; adds navigation and prefetching, CSS, fonts, deploying, upgrading). [Next.js Learn](https://nextjs.org/learn/dashboard-app) (search and pagination with URL params, form accessibility, sign-in). [Next.js Fundamentals v4](https://master.dev/courses/next-js-v4/) (deployment and testing). [Intermediate Next.js](https://master.dev/courses/intermediate-next-js/) (protected and active routes, route slots). Checked 25 Dec 2026 against Next.js 16.5.

**Writer notes:** the `next` kit is our model (docs/authoring.md). It has no parallel or intercepting routes and no real build; show those in fences and say so.

## Units
1. Where things run | one request, the route tree and the server/client line | where-pages-are-made, routes, two-worlds
2. Moving around and reading | the address as state, then data that streams in | navigation, data-streaming
3. Changing and keeping | writes, caching, and what is ready before the visitor | server-functions, caching, static-shell
4. Doors and locks | outside callers and signed-in people | handlers-proxy, sign-in
5. Shipping it | polish, deploy, then a whole app | polish, shipping, terminus

## Lessons

### 01 where-pages-are-made (deepen) Where pages are made
- **Goal:** trace one visit from request to clickable page.
- **Needs:** React components, state, effects.
- **Teach:** add the numbered journey: browser sends GET; server matches a route; runs server components into the RSC payload (a description of the tree, with holes and file references for client components and their props); uses payload plus client components to make HTML; browser paints HTML; loads JavaScript; reconciles with the payload; hydrates. Later `Link` navigations fetch only the payload, and new client components render in the browser with no server HTML. Define server, request, response, build.
- **Why it's like this:** client-only rendering shows nothing until code arrives and ships data logic to every visitor. Server HTML fixes first view; hydration restores interaction; the payload lets navigation keep client state.
- **Walk through:** a menu page with one Add button, listing what the browser holds after each step.
- **People get wrong:** client components never run on the server; hydration redraws the page; server rendering is always faster.
- **Practise:** keep the predict, sort, demo and mismatch fix. Add `@order` the eight steps; `@spot` three causes of mismatch in turn (`Date.now()`, locale date, invalid nesting) and pick the fix.
- **Sources:** https://nextjs.org/docs/app/getting-started/server-and-client-components

### 02 routes (deepen) Routes
- **Goal:** map any address to the files that draw it.
- **Needs:** where-pages-are-made.
- **Teach:** add the matching rules: segments are folders; static folder beats `[id]`, which beats `[...slug]`; `[[...slug]]` also matches nothing; `(group)` adds no segment; `_folder` is private. Render order for one address: layouts outside in, then `template` (remounts on navigation, unlike layout), `error`, `loading`, `not-found`, page. Params are strings, decoded, inside a promise. A layout cannot read the current path on the server.
- **Why it's like this:** folders make the route table visible and let code split per segment. Layouts persist so menus and media keep state. `params` became a promise so rendering can start before request values are known.
- **Walk through:** `/shop/bikes/7` through a tree with a group, a static sibling and a catch-all.
- **People get wrong:** any file in `app` is a page; layouts rerender on navigation; `params.id` is a number.
- **Practise:** keep the quiz, two web builds and the sort. Add `@predict` which file answers five addresses; `@web next` docs section with `[...slug]` breadcrumbs, last step deciding static over dynamic.
- **Sources:** https://nextjs.org/docs/app/api-reference/file-conventions

### 03 two-worlds (deepen) Server and client components
- **Goal:** place the boundary and predict what reaches the browser.
- **Needs:** where-pages-are-made.
- **Teach:** add: `'use client'` marks an edge between module graphs, so every import below it is in the bundle, while elements passed as `children` or props are not imports and stay server-rendered. Serialisable: primitives, plain objects, arrays, Date, Map, Set, promises (read with `use`), elements, server functions. Not: functions, class instances, objects without a prototype. Context needs a client provider taking `children`; wrap third-party client libraries in your own file. Non-`NEXT_PUBLIC_` env values become empty strings in client code; public ones are baked in at build.
- **Why it's like this:** data crosses a network, so only data can cross. Server by default keeps secrets and libraries off the phone.
- **Walk through:** an import graph of six files, colouring each server or client.
- **People get wrong:** every client component needs the directive; `'use client'` means browser only; a child of a client component must be client.
- **Practise:** keep the sort, two builds, spot and quiz. Add `@sort` which files ship in a given graph; `@web next` theme provider plus server list inside it.
- **Sources:** https://nextjs.org/docs/app/getting-started/server-and-client-components

### 04 navigation (new) The address is state
- **Goal:** build search, filters and pages that live in the URL.
- **Needs:** routes, two-worlds.
- **Teach:** `searchParams` is a promise on pages only, not layouts; every value is a string, an array when repeated, or missing. Parse with defaults and limits. Change with `<Link>`, `<Form action="/search">` or `router.push/replace` (push adds history, replace does not). `useSearchParams` in client code needs a Suspense boundary for prerendered pages. Debounce typing. Reset the page number when the query changes. `Link` prefetches links in view: full for static routes, the shell or loading state for dynamic ones; `prefetch={false}` for huge lists; `useLinkStatus` for slow networks (fence).
- **Why it's like this:** state in the URL survives reload, can be shared and renders on the server.
- **Walk through:** `?q=sea&page=3` from click to server query.
- **People get wrong:** copying params into state; expecting a number; using `useState` for filters and losing them on Back.
- **Practise:** `@predict js` `URLSearchParams` with repeats and missing keys; `@web next` search form; `@web next` pagination that keeps the query; `@web next` final: filters plus Back button plus bad `page=-2` input.
- **Sources:** https://nextjs.org/docs/app/getting-started/linking-and-navigating, https://nextjs.org/learn/dashboard-app

### 05 data-streaming (deepen) Data and streaming
- **Goal:** load independent data in parallel and show each part when ready.
- **Needs:** two-worlds, async functions.
- **Teach:** first explain the query used: `select columns from table where` with `?` placeholders (frontend learners have no SQL). Add: how a boundary works (a child that is not ready suspends; nearest fallback is sent; the real HTML follows in the same response and is swapped in); status code is already sent once streaming starts; sequential versus parallel versus started-early-awaited-later; `cache` from React dedupes one request; `use(promise)` passes a pending value to a client component. Error rules: expected problems are return values; thrown errors reach the nearest `error.js` above the segment, not its own layout; not event handlers; `global-error` replaces the root layout; `catchError` for a single component (fence).
- **Why it's like this:** one slow query should not decide when anything appears.
- **Walk through:** timeline of three queries (100, 300, 900 ms) in waterfall, `Promise.all` and boundaries.
- **People get wrong:** Suspense makes things faster; wrapping after awaiting; `Promise.all` when one call needs another's result.
- **Practise:** keep the builds and sort. Add `@predict` total time for a mixed dependency chain; `@web next` final dashboard: one dependency, two independent, one failing part.
- **Sources:** https://nextjs.org/docs/app/getting-started/error-handling

### 06 server-functions (deepen) Server functions
- **Goal:** write a mutation that survives hostile input and slow networks.
- **Needs:** data-streaming, React forms.
- **Teach:** add the wire steps: the build swaps the function for an ID; submitting sends a POST with the arguments; server runs it; response carries the return value and, if revalidated or cookies changed, the new tree. The client dispatches actions one at a time. Forms in server components work before JavaScript loads. `bind` args and closed-over values travel through the browser (closures are encrypted, bound args are not). Inside every action: authenticate, authorise, validate, write, revalidate, then `redirect` outside `try`. Return only what the screen needs. Next checks Origin against Host for actions, not for route handlers.
- **Why it's like this:** one typed call replaces an endpoint plus fetch code, but the endpoint still exists and is public.
- **Walk through:** one booking submit with a validation failure, then success.
- **People get wrong:** hidden inputs are safe; page checks protect actions; actions are a way to load data.
- **Practise:** keep the builds, predict and spot. Add `@order` the five checks; `@web next` final: double submit must create one booking (pending state plus a unique rule).
- **Sources:** https://nextjs.org/docs/app/getting-started/mutating-data, https://nextjs.org/docs/app/guides/data-security

### 07 caching (deepen) Caching
- **Goal:** cache shared data and refresh it after a change.
- **Needs:** server-functions.
- **Teach:** move the shell material to `static-shell`. Add: key is the function's identity and code plus arguments plus captured values; arguments must be serialisable. `cacheLife` has three numbers: `stale` (browser may reuse), `revalidate` (refresh in background), `expire` (must recompute); list profiles from the docs, do not guess. A timeline: fresh, stale-while-revalidate, expired. Tags versus paths. `updateTag` (actions only, read your own write), `revalidateTag(tag, 'max')`, `refresh()` (router only, no tags). Default store is memory of one instance; `'use cache: remote'` and `'use cache: private'` exist. Previous model (`revalidate`, fetch options) only as "what old code looks like".
- **Why it's like this:** nothing watches your database, so freshness is a promise you declare and break on purpose.
- **Walk through:** requests at 0, 2, 70 and 4000 seconds against `minutes`-like numbers.
- **People get wrong:** cache invalidates itself; `revalidateTag` shows the change immediately; per-user data is fine if keyed carelessly.
- **Practise:** keep the predict, demo, two builds and sort. Add `@predict` the timeline; `@spot` a key missing the user or currency.
- **Sources:** https://nextjs.org/docs/app/getting-started/caching

### 08 static-shell (new) Ready before anyone asks
- **Goal:** split a page into static, cached and per-request parts.
- **Needs:** caching, data-streaming.
- **Teach:** with `cacheComponents` (default in new apps), build prerenders everything it can: pure work and synchronous file or `node:sqlite` reads run at build; `'use cache'` output is included; Suspense fallbacks are included; uncached async data or `cookies`, `headers`, `params`, `searchParams` outside Suspense is a blocking-route error. Random numbers, time and UUIDs need `await io()` (fresh) or caching (shared); `connection()` when it must be a real visitor. Push the `await` as deep as possible; pass the promise down. `generateStaticParams` prerenders listed addresses, others get the app shell then are cached. `partialPrefetching` prefetches that shell. Unit checkpoint.
- **Why it's like this:** a shell can come from a CDN at once, while personal parts still stream.
- **Walk through:** a product page sorted into three piles.
- **People get wrong:** reading a cookie makes the whole page dynamic; Suspense alone makes work happen per request; `Date.now()` updates on a static page.
- **Practise:** `@sort` shell or stream; `@predict` which lines run at build; `@web next` with `prerenders()` fix a layout awaiting params; `@web next` stamp a fresh order ID; final `@web next` shop page: all three kinds and `prerenders` null.
- **Sources:** https://nextjs.org/docs/app/getting-started/caching

### 09 handlers-proxy (deepen) Route handlers and proxy
- **Goal:** accept calls from other programs safely.
- **Needs:** server-functions.
- **Teach:** add HTTP basics here: method, path, headers, body, status (200, 201, 400, 401, 404, 405). `Request`/`Response` APIs; `params` context; unexported methods give 405; with Cache Components a GET can be prerendered. Webhook order: read raw text, check timestamp, verify HMAC with constant-time compare, check event ID not seen, act, answer 2xx. Proxy: one file, runs before routes, `matcher` rules, may redirect, rewrite (address unchanged) or set headers; no slow data, no `use cache`; not an authorisation layer.
- **Why it's like this:** actions have private addresses; partners need stable ones. Proxy sits in front of everything, so keep it cheap.
- **Walk through:** one webhook delivered twice.
- **People get wrong:** parse JSON before verifying; redirect equals rewrite; proxy protects data.
- **Practise:** keep the builds, sort and quiz. Add `@predict` which paths a matcher catches; extend the webhook build so a repeat changes nothing.
- **Sources:** https://nextjs.org/docs/app/getting-started/proxy

### 10 sign-in (deepen) Signing in
- **Goal:** build sessions and check access next to the data.
- **Needs:** server-functions, handlers-proxy.
- **Teach:** add: the full sign-in sequence with what is stored on each side; why passwords use a slow salted hash (one paragraph, define salt); rotate the session ID at login; expiry checked on the server; delete the row to sign out. Data access layer: `server-only` module, `getCurrentUser` wrapped in `cache`, every function checks and returns a small object. Roles versus ownership. Say when to use a maintained library.
- **Why it's like this:** HTTP forgets; the browser is under the visitor's control; layouts do not rerun on navigation.
- **Walk through:** request with cookie to query filtered by owner.
- **People get wrong:** hiding a button is permission; a signed-in user may touch any ID; checking in the layout is enough.
- **Practise:** keep sort, two builds, spot. Add `@order` the sign-in steps; final `@web next` refactor two leaky queries into the data layer with owner and admin rules.
- **Sources:** https://nextjs.org/docs/app/guides/data-security

### 11 polish (deepen) Titles, images and speed
- **Goal:** fix a slow or jumping page by the measure it fails.
- **Needs:** two-worlds.
- **Teach:** add: how metadata merges from root to page (nearer wins, nested objects replaced), title templates, `generateMetadata` sharing cached data; `sizes` with `fill`; `next/font` removes a font swap shift; finding the largest client dependency and moving it to the server; dynamic import for a rarely opened widget. Thresholds at the 75th percentile: LCP 2.5 s, INP 200 ms, CLS 0.1.
- **Why it's like this:** each measure matches a complaint: nothing shows, taps lag, things jump.
- **Walk through:** one page's diagnosis for all three measures.
- **People get wrong:** lazy loading the hero; a good laptop score is enough.
- **Practise:** keep the sorts, two builds, spot. Add `@inspect` a layout with shift causes; `@open` diagnose a given report.
- **Sources:** https://web.dev/articles/vitals, https://nextjs.org/docs/app/getting-started

### 12 shipping (new) Build, check and deploy
- **Goal:** release an app and know which features the host must support.
- **Needs:** static-shell, sign-in.
- **Teach:** `dev` versus `build` plus `start`; read the route table of a build (show a labelled sample from docs, checked by the writer); env files, build-time public values versus run-time secrets. Hosts: Node server and Docker support all features, static export is limited (no actions, no per-request work), adapters vary. Several instances: shared cache store, same server-action encryption key. Migrations before code. Testing: unit-test data functions, browser-test key journeys (Playwright), async server components are best tested end to end. Rollback and security updates. Unit checkpoint lives in `terminus`.
- **Why it's like this:** the build decides what is static, so only a real build shows what will happen.
- **Walk through:** one release from commit to live, with a failing step.
- **People get wrong:** changing a `NEXT_PUBLIC_` value without rebuilding; memory state shared across instances.
- **Practise:** `@sort` which host; `@predict js` env value baked at build; `@web next` extract a pure function and fix it against tests; `@chat` a broken Friday deploy; `@open` write a release checklist for a two-instance app.
- **Sources:** https://nextjs.org/docs/app/getting-started/deploying

### 13 terminus (deepen) Terminus: a booking system
- **Goal:** build a booking app that is fast, correct and private.
- **Needs:** all above.
- **Teach:** brief only. Add a fourth step: cache the class list with a tag, keep places-left fresh, and make the last seat safe with one guarded write (`update ... where places > 0`, check rows changed).
- **Why it's like this:** real features cross caching, security and concurrency together.
- **Walk through:** none.
- **People get wrong:** caching availability; checking then inserting.
- **Practise:** keep three `@web next` steps and the `@open`; add the fourth with tests for stale data, someone else's booking and overbooking.
- **Sources:** https://nextjs.org/docs/app/guides/data-security
