# Web stack fact sheet for lesson authors

Checked 24 December 2026. Versions come from `npm view <pkg> version`. Web pages were read through a fetch tool that summarises them (often from a stored copy a day or so old), so **re-open the source before quoting wording or a percentage in a lesson**. "Unverified" means no page was opened for it; "inference" means it is our judgement.

## 1. What employers and developers use

**Job ads**
- Huntr, 20,415 "web developer" posts (30 Jul 2026): JavaScript 77.2%, CSS 63.3%, HTML 60.2%, React 33.2%, PHP 28.7%, Git 28.0%, WordPress 20.7%, TypeScript 16.6%, Angular 14.9%. [huntr](https://huntr.co/resume-skills/web-developer)
- InterviewStack, 8,875 full-stack posts (7 Dec 2026): APIs 67%, React 50%, TypeScript 47%, JavaScript 45%, CI/CD 43%, AWS 40%, SQL 35%, code review 32%, Docker 31%, Node.js 29%, Next.js 10%. Only 8.9% of posts that state experience ask for two years or fewer. [interviewstack](https://interviewstack.io/blog/fullstack-developer-skills-companies-want-2026)
- Both are single job boards, so treat the shares as indicative.

**Stack Overflow Developer Survey 2026**
- Web technologies, all respondents (n=10,281): Node.js 46.4, React 41.5, Next.js 20.6, ASP.NET Core 19.9, jQuery 19.7, FastAPI 18.5, Vue 17.2, Angular 16.0, Express 15.6, Svelte 7.8, Astro 6.2, NestJS 5.8, SvelteKit 5.6, htmx 5.4, Nuxt 4.4, Fastify 3.5, Hono 2.8, SolidJS 1.5 (%). [web frameworks](https://survey.stackoverflow.co/2026/technology/data/web-framework)
- JavaScript 62.0%, SQL 58.4%, HTML/CSS 58.2%, TypeScript 43.8%. PostgreSQL 57.9%, SQLite 42.1%, MySQL 35.1%, Redis 28.3%, MongoDB 19.0%. [technology](https://survey.stackoverflow.co/2026/technology)
- "Admired/desired" figures: not obtained (unverified).

**State of JS 2025**: React 83.6% used; Vite 84.4%; Express 79.9%; Jest 74.4%; Next.js 58.6% (sentiment 21% positive, 17% negative); Vitest 53.8%; Playwright up 14 points; 40% write only TypeScript, 6% only JavaScript. [InfoQ](https://www.infoq.com/news/2026/03/state-of-js-survey-2025), [libraries](https://2025.stateofjs.com/en-US/libraries), [testing](https://2025.stateofjs.com/en-US/libraries/testing/)

**State of React 2025** (3,760 responses): React 19 used daily by 48.4%, React 18 still 41%; Next.js 80%, TanStack Query 68%; shadcn/ui went from 20% to 56% in two years; `useEffect` is the least satisfying hook and 37% name it the top complaint. [Strapi summary](https://strapi.io/blog/state-of-react-2025-key-takeaways), [The Register](https://tollbit.theregister.com/2026/02/17/react_survey_shows_tanstack_gains)

**State of CSS 2026**: used `:has()` 83.7%, `aspect-ratio` 81.3%, nesting 70.6%. [features](https://2026.stateofcss.com/en-US/features/)

**Teaching choice (inference):** core = HTML, CSS, JS, TS, React, Next.js, Node, Express plus one modern server (Hono or Fastify), PostgreSQL, Git, testing, Docker, CI. Vue, Angular and Svelte get one comparative line each. Teach Vite, Vitest and Playwright as defaults; mention Jest and webpack for reading existing code.

## 2. Current versions (24 Dec 2026)

| Area | Versions |
|---|---|
| Runtime | Node 26.15.1 (Active LTS since 28 Oct 2026), 24.x (maintenance since 20 Oct 2026), 22.x (ends 30 Apr 2027) [schedule](https://raw.githubusercontent.com/nodejs/Release/main/schedule.json) |
| Language | TypeScript 7.1.2 (6.0.3 still needed by some tools); ECMAScript 2026 |
| UI | React 19.3.1, React Compiler 1.0.0, Next.js 16.5.3, React Router 8.5.5 |
| Other UI | Vue 3.5.48 (3.6 is RC), Nuxt 4.7.1, Angular 22.3.4, Svelte 5.63.0, SvelteKit 3.7.0, Astro 7.5.3, Solid 2.0.6 |
| Server | Express 5.3.0, Hono 5.0.5, Fastify 5.12.10, NestJS 12.7.6 |
| Data | Prisma 8.0.1, Drizzle 0.45.4 (1.0 in beta), Zod 4.6.7, pg 8.23.1, Better Auth 1.7.32 |
| Tooling | Tailwind 4.3.5, Vite 8.4.6, Vitest 5.1.2, Playwright 1.66.1, ESLint 10.17.0 |

Pin exact majors in lessons and re-check monthly: Next.js shipped security releases repeatedly from July to December 2026 ([blog index](https://nextjs.org/blog)).

## 3. Gotchas, by technology

### React ([19](https://react.dev/blog/2024/12/05/react-19), [19.2](https://react.dev/blog/2025/10/01/react-19-2), [19.3](https://react.dev/blog/2026/09/09/react-19-3))
- Say `function Input({ ref })`, not `forwardRef`: since 19 `ref` is a prop; `forwardRef` will be deprecated.
- Say `<ThemeContext value={t}>`, not `<ThemeContext.Provider>` (19).
- Forms: `<form action={fn}>` and `const [state, formAction, isPending] = useActionState(fn, initial)`. Not `useFormState` (deprecated). The action receives `(previousState, formData)`.
- Call the dispatcher inside `startTransition` or pass it to an action prop. Calls queue in order; return expected errors as state, because a throw cancels the queue and hits the Error Boundary ([reference](https://react.dev/reference/react/useActionState)).
- `useOptimistic` reverts to the real value when the Action ends or fails.
- `use(promise)` suspends and may be called conditionally; promises created during render are not supported.
- `useEffectEvent` (19.2): for event-like logic fired from an Effect. Never list it in dependencies; do not use it to silence the linter.
- `<Activity mode="hidden">` keeps state, unmounts Effects, hides with `display:none` (19.2). Not the same as `{show && <X/>}`.
- `<ViewTransition>`, `addTransitionType`, Fragment refs are **stable since 19.3**; do not call them experimental. `use(browser())` from `react-dom` skips server rendering.
- Compiler 1.0: do not teach `useMemo`/`useCallback`/`memo` as routine; teach them as escape hatches and for reading old code. It is opt-in, follows the Rules of React and does not share memoisation between components ([docs](https://react.dev/learn/react-compiler/introduction)).

### Next.js 16 ([upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16), [caching](https://nextjs.org/docs/app/getting-started/caching), [16.5](https://nextjs.org/blog/next-16-5))
- `proxy.ts` exporting `proxy()`, not `middleware.ts`. Proxy runs on Node only; `edge` users keep `middleware` for now.
- `const { slug } = await params`; also `await cookies()`, `headers()`, `draftMode()`, `searchParams`. Synchronous access was removed.
- New `create-next-app` projects enable **Cache Components** (`cacheComponents: true`) and `partialPrefetching: true`. Cache with `'use cache'` + `cacheLife('hours')` + `cacheTag('posts')`. Uncached or request data must sit inside `<Suspense>` (or be cached) or the dev overlay reports a blocking route. Do not teach the old `fetch` cache options or `export const revalidate` as the main model; a separate "previous model" guide covers them.
- `Math.random()`, `Date.now()`, `crypto.randomUUID()` in render need `await io()` or `'use cache'`.
- `revalidateTag('posts', 'max')` (second argument required). Use `updateTag()` in a Server Action for read-your-own-writes, `refresh()` to refresh the router.
- Turbopack is the default for `dev` and `build`; webpack is removed in Next 17 (early 2027); 16 LTS runs to late 2028 ([announcement](https://nextjs.org/blog/deprecating-webpack-support-as-nextjs-moves-to-turbopack)).
- `next lint` is gone and `next build` no longer lints. `reactCompiler: true` is opt-in. Node ≥20.9.
- **Server Actions are public POST endpoints.** Validate input, authenticate and check ownership inside each action; a page-level check does not protect it. Put queries in a `server-only` data layer and return minimal objects ([data security](https://nextjs.org/docs/app/guides/data-security)).
- Experimental `route.go` handlers exist in 16.5; keep out of core lessons.

### TypeScript ([7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), [7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/))
- `tsc` is now a native Go program (7.0, July 2026).
- Defaults since 7: `strict: true`, `module: esnext`, `types: []` (list `"node"` etc. yourself), `rootDir: ./`.
- Now errors: `target: es5`, `baseUrl`, `moduleResolution: node/node10/classic`, `module: amd/umd/systemjs`, `esModuleInterop: false`, import `asserts` (use `with`).
- 7.0 had no compiler API; 7.1 (17 Dec 2026) restores a new one. Tool support lags: `typescript-eslint` 8.77 requires `<6.1.0` and Angular 22 requires `>=6.0 <6.1` (npm peer dependencies). **Projects using either must pin `typescript@~6.0`.**

### Node ([TypeScript docs](https://nodejs.org/api/typescript.html))
- `node app.ts` works (type stripping, stable) but does not type-check and ignores `tsconfig.json`. `enum`, parameter properties, decorators and `.tsx` fail. Write `import type`, include `.ts` in import paths, set `erasableSyntaxOnly` and `verbatimModuleSyntax`.

### JavaScript
- ES2026 (approved 30 June 2026) adds `Array.fromAsync`, `Error.isError`, `Math.sumPrecise`, `Uint8Array` Base64/hex, `Iterator.concat`, `JSON.parse` source access/`JSON.rawJSON`, `Map.getOrInsert` ([list](https://pawelgrzybek.com/whats-new-in-ecmascript-2026/)).
- Temporal reached Stage 4 in March 2026 ([Igalia](https://www.igalia.com/2026/03/13/Temporal-Reaches-Stage-4.html)) and became Baseline *newly* available 14 Dec 2026 (web-features). Which ECMAScript edition lists it: unverified. Keep a `Date` lesson.

### CSS and HTML: Baseline status
From the [`web-features`](https://www.npmjs.com/package/web-features) package 3.51.0 (`data.json`).

| Status | Features (date it reached that status) |
|---|---|
| **Widely available**: teach as normal | grid subgrid (Mar 2026), `:has()` and nesting (Jun 2026), container size queries (Aug 2025), `dialog`, cascade layers, `color-mix()`, `oklch`/`oklab`, `light-dark()` (Nov 2026), `text-wrap: balance` (Nov 2026), `inert`, `:focus-visible`, `aspect-ratio`, logical properties |
| **Newly available**: teach with a fallback | popover (Jan 2025), `@starting-style`, `transition-behavior`, same-document view transitions (Oct 2025), invoker commands (Dec 2025), `@scope` (Mar 2026), container style queries (May 2026), `field-sizing` (Jun 2026), scroll-driven animations (Oct 2026), **anchor positioning and cross-document view transitions (8 Dec 2026)**, `popover="hint"` (Dec 2026) |
| **Not Baseline**: enhancement only | `if()`, customizable `<select>`, `interpolate-size`, `text-wrap: pretty`, scroll-state queries, `reading-flow`, grid lanes (masonry) |

Say `:has()` is safe, not "new and risky". Do not say anchor positioning is Chrome-only.

### Tailwind 4 ([upgrade guide](https://tailwindcss.com/docs/upgrade-guide))
- `@import "tailwindcss";` not three `@tailwind` lines; Vite plugin `@tailwindcss/vite`; configure in CSS (JS config only via `@config`).
- Renames: `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`, `rounded`→`rounded-sm`, `outline-none`→`outline-hidden`. `ring` is now 1px `currentColor`; `bg-opacity-50`→`bg-black/50`; `bg-[--c]`→`bg-(--c)`.

### Vue, Svelte, Angular
- Vue 3.5: destructured `defineProps()` values stay reactive (watch with `() => count`); use `useTemplateRef()` ([3.5](https://blog.vuejs.org/posts/vue-3-5)). Vapor Mode is 3.6, not yet stable ([Nov 2026 note](https://dev.to/aloisseckar/new-in-vue-november-2026-4l2m)).
- Svelte 5: `$state`, `$derived`, `$effect`, `$props`; `onclick` not `on:click`; `{#snippet}`/`{@render}` not slots ([guide](https://svelte.dev/docs/svelte/v5-migration-guide)).
- SvelteKit 3: config in `vite.config.js` (no `svelte.config.js`), `#lib` not `$lib`, `$app/env` not `$app/environment`, `$app/stores` removed, needs TS 6 and Node 22.17 ([guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3)).
- Angular 22: components default to **OnPush**; Signal Forms and `resource()`/`httpResource()` are stable; HttpClient uses `fetch`; Node 20 dropped ([Ninja Squad](https://blog.ninja-squad.com/2026/06/03/what-is-new-angular-22.0)). Teach signals and `@if` / `@for (x of xs; track x.id)` / `@empty` ([docs](https://angular.dev/guide/templates/control-flow)).
- Solid 2.0 shipped 17 Nov 2026 (npm); its API changes are unverified.

### Servers, build and data
- Express 5 ([migration](https://expressjs.com/en/guide/migrating-5.html)): rejected async handlers reach error middleware (no `asyncHandler`); wildcards are named (`/*splat`, `/{*splat}`); optional parts use braces (`/:file{.:ext}`); `req.body` is `undefined` unparsed; `req.query` is a getter; `res.status(404).json()` not `res.json(obj, 404)`.
- Hono 5 (8 Dec 2026, [release](https://github.com/honojs/hono/releases/tag/v5.0.0)): ESM only, Node ≥22.12; adapters moved to `@hono/*` packages; `c.req.json()` returns `unknown`.
- Vite 8 bundles with Rolldown, not esbuild+Rollup; Node 20.19+/22.12+ ([post](https://vite.dev/blog/announcing-vite8)).
- **Prisma 8 is a different API** ([release status](https://www.prisma.io/docs/orm/release-status), [post](https://www.prisma.io/blog/prisma-orm-8-closes-330-most-requested-issues), written at RC stage): `contract.prisma`, no `PrismaClient` or `prisma generate`, `db.orm...all()`, different migration commands; stable on PostgreSQL only. Almost all existing tutorials are Prisma 7 (supported to June 2028, install `prisma@7`). Recommendation (inference): teach SQL first, then Drizzle; show Prisma 7 as "what you'll meet".

## 4. Quality bars

**Core Web Vitals** at the 75th percentile, mobile and desktop: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. INP, not FID ([web.dev](https://web.dev/articles/vitals)).

**OWASP Top 10:2025** ([list](https://top10.owasp.org/2025/), [changes](https://top10.owasp.org/2025/0x00_2025-Introduction/)): A01 Broken Access Control (now includes SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures (new, wider than "outdated components"), A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions (new). Do not say "injection is number 3".

**WCAG 2.2** new criteria ([W3C](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)). A: 3.2.6 Consistent Help, 3.3.7 Redundant Entry. AA: 2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements (single-pointer alternative), 2.5.8 Target Size 24×24 CSS px (with exceptions), 3.3.8 Accessible Authentication. AAA: 2.4.12, 2.4.13, 3.3.9. 4.1.1 Parsing was removed.

## 5. Other curricula

| Curriculum | Covers | Gap or caveat (inference unless linked) |
|---|---|---|
| [The Odin Project JS](https://www.theodinproject.com/paths/full-stack-javascript) | HTML/CSS, JS, React, databases, Node; about 30 projects | No TypeScript, Next.js or CI course in the path list. One developer also noted missing [DSA and Tailwind](https://dev.to/sbmsr/sr-devs-thoughts-on-the-odin-project-part-1-57c4) in Foundations |
| [Full Stack Open](https://fullstackopen.com/en/about) | React, Express, testing, GraphQL, TypeScript, React Native, CI/CD, containers, SQL, Next.js | Assumes prior programming; little CSS/design in its part list |
| [MDN Curriculum](https://developer.mozilla.org/en-US/curriculum/) | Soft skills, semantic HTML, CSS, JS, accessibility, design, Git, testing, security, performance | Front end only |
| [freeCodeCamp](https://www.freecodecamp.org/news/introducing-freecodecamp-checkpoint-certifications/) | Six certs (web design, JS, front-end libraries, Python, relational DBs, back-end) plus a final exam, ~1,800 h | Parts were still unfinished in [late 2025](https://forum.freecodecamp.org/t/major-curriculum-update-introducing-new-freecodecamp-certifications/762070); today's status unverified |
| [roadmap.sh](https://roadmap.sh/full-stack) | Front end, back end, Git, REST | Full node list not retrieved |

No rigorous survey of "what curricula leave out" was found. Evidence-backed gaps to fill (inference): deployment, CI/CD and Docker (common in job ads), code review, debugging and system design (developers [expect these to matter more](https://coderpad.io/survey-reports/coderpad-state-of-tech-hiring-2026/)), catching AI mistakes (66% call it the top skill signal where AI is allowed, same report), reading a multi-file codebase, accessibility, authorisation.

## 6. Capstones

Evidence is thin; be honest with learners.
- A team lead who surveyed 60+ hiring managers advises against [todo and weather apps](https://profy.dev/article/react-projects-for-your-portfolio) (author's judgement, undated) and values a realistic app with routing, state, API data, tests, responsive CSS, clean commits, pull requests and a README explaining choices.
- In that [survey](https://profy.dev/article/portfolio-websites-survey), 51% said having no portfolio website would not lower a junior's chances. Projects matter more than a portfolio site.
- [CoderPad 2026](https://coderpad.io/survey-reports/coderpad-state-of-tech-hiring-2026/): only 11% of recruiters rate portfolio review and 12% take-homes as good signals; companies are moving to multi-file, realistic scenarios. So a capstone is mainly for learning and for interview talking points.

**Proposed capstones (inference):** each has auth with roles, a relational schema, tests, CI, a deployed URL, an accessibility and Web Vitals pass, and a written decision log.
1. Accessible marketing site plus design system (HTML/CSS).
2. Offline-capable expense splitter (vanilla TS, browser storage).
3. Booking system that cannot double-book (transactions, time zones, Temporal).
4. Shared issue tracker (React/Next, optimistic updates, permissions, audit log).
5. Paid-API-style service (rate limits, idempotent webhooks, background jobs, logs).
6. "Inherit a codebase": fix seeded security, performance and accessibility bugs through reviewed pull requests.

Avoid as capstones: todo, weather, calculator, unmodified clones. They are fine as early exercises.

## 7. Constraint for this platform
The repo README says code runs in the browser with no server and there are 11 lines. Node, database, deployment and framework lessons therefore need simulators, in-browser substitutes, or "run on your machine" steps with self-checks (inference; check feasibility before promising graded server exercises).
