# React

**For:** people who know HTML, CSS, JavaScript (closures, array methods, promises, modules) and the basics of the DOM.
**By the end:** build a multi-screen app from components; say when a component renders, when its state is kept or lost and why; use Effects only where they belong; load and save server data with honest waiting and failure states; keep it quick, accessible and tested; rebuild the core of React by hand.
**What was wrong:**
- `state` never explains render and commit, batching or the update queue; keys and state reset are split across `lists` and `sharing-state` without the one rule (type and position).
- `effects` packs lifecycle, cleanup, dependencies, "you don't need one" and `useEffectEvent` into one lesson.
- Error boundaries exist only as an `@ask`; Suspense is one section inside `actions`.
- No server components, no accessibility lesson, no patterns for large apps.
- `inside-react` stops before hooks with effects, render and commit phases, or scheduling.
**Compared with:**
- [react.dev Learn](https://react.dev/learn): purity, UI as a tree, render and commit, queueing updates, choosing state structure, lifecycle of effects, removing dependencies, TypeScript.
- [Epic React](https://www.epicreact.dev/): advanced APIs, Suspense internals, eight advanced patterns, profiling, server components built from scratch.
- [Joy of React](https://www.joyofreact.com/): component API design, happy practices, full-stack React.
- [The Odin Project React](https://www.theodinproject.com/paths/full-stack-javascript/courses/react): class components and lifecycle (for reading old code), mocking.

Versions checked: React 19.3, Compiler 1.0, React Router 8, TanStack Query 5. See `docs/research/web-stack.md`.

## Units
1. Components and state | Parts that remember, and when React redraws them. | components, state, rendering, forms, lists
2. Reaching outside | Effects, when to skip them, refs. | effects, no-effect, refs
3. Growing an app | Share state and shape components. | sharing-state, reducers-context, own-hooks, patterns
4. A real product | Data, waiting, failing, routes, server, speed, people, tests. | server-data, actions, boundaries, routing, server-components, speed, accessibility, tests
5. How it works | A tiny React, then a tracker. | inside-react, terminus

## Lessons

### 01 components (deepen) Components
- **Goal:** Build a screen from components that take props and children.
- **Needs:** functions, objects, destructuring, modules.
- **Teach:** Keep JSX, props, children, conditions, stray `0`. Add: `import`/`export`; JSX rules in full (one root, closed tags, camelCase, `style` takes an object, `{...props}`); default prop values apply only for `undefined`; what renders (strings, numbers, elements, arrays) and what draws nothing (`true`, `false`, `null`, `undefined`); plain objects throw; `{fn}` against `{fn()}`; thinking in React: split a mock into a tree.
- **Why it's like this:** UI is a function of data, so markup lives in the language that has the data.
- **Walk through:** one JSX tree turned into its objects.
- **People get wrong:** calling a component as a function; `if` inside braces; defining components inside components.
- **Practise:** keep; add `fill jsx`-style `web` for defaults and spread; hard: rebuild a small product page from a picture (`== goal`).
- **Sources:** https://react.dev/learn

### 02 state (deepen) State
- **Goal:** Keep changing facts in state and update them correctly.
- **Needs:** components, closures.
- **Teach:** Keep `useState`, events, setters, copying objects and arrays. Add: each render has its own values, so a timeout shows the old count; each component instance has its own state; lazy initialiser `useState(fn)`; storing a function needs `useState(() => fn)`; `Object.is` bail out; nested update copies every level on the path; structure rules: group related, no contradictions, no redundant or duplicated state, not deeply nested.
- **Why it's like this:** a fixed snapshot keeps one render consistent; immutable updates make "did it change" a single comparison.
- **Walk through:** click, then a 3 second alert while clicking again.
- **People get wrong:** state changes at once; spread copies deeply.
- **Practise:** keep; add `predict js` closure snapshot; `web` nested address update; hard: replace three booleans with one `status`.
- **Sources:** https://react.dev/reference/react/useState , https://react.dev/learn/choosing-the-state-structure

### 03 rendering (new) Render, commit and purity
- **Goal:** Predict when components run, what reaches the DOM and whether state survives.
- **Needs:** state.
- **Teach:** Trigger (first mount, or a set in the component or above), render (React calls components, recursively to every child, whether props changed or not), commit (only differences touch the DOM), then the browser paints. Render must be pure: no changing outside values, no requests; Strict Mode calls twice in development. Batching: sets in one event, timeout or promise are applied together after the handler; the queue runs in order (`value` replaces, function transforms); `flushSync` is the escape. State belongs to a position in the tree: same type at same place keeps it; different type, removal or different `key` destroys it and the subtree.
- **Why it's like this:** purity lets React run, pause or throw away a render safely; batching avoids half-updated screens.
- **Walk through:** queue `set(5); set(n => n+1); set(42)` gives 42; `cond ? <Box big/> : <Box/>` keeps state, `div` to `section` loses it.
- **People get wrong:** render means repaint; children render only if props change; two returns mean two states.
- **Practise:** `predict js` queue; `code js` `applyQueue`; `demo` console logs; `quiz` keep or reset (four cases); `spot jsx` impure render; `web` fix a component defined inside another; hard: swap two panels and keep each draft.
- **Sources:** https://react.dev/learn/render-and-commit , https://react.dev/learn/preserving-and-resetting-state

### 04 forms (deepen) Forms
- **Goal:** Build a form that knows what was typed and says what's wrong.
- **Needs:** state, events.
- **Teach:** Keep controlled and uncontrolled, checkbox, submit, derived errors, function `action`. Add: `value` without `onChange` is read only; `null`/`undefined` makes it uncontrolled; select and textarea take `value`; multiple select gives an array; updates to a controlled input must be synchronous and not in a transition (caret jumps); `FormData.getAll`; `useId` for label and error ids.
- **Why it's like this:** React overrides the input's own memory so state can be the only truth.
- **Walk through:** one keystroke through event, set, render, DOM.
- **People get wrong:** reading state right after set on submit; storing errors.
- **Practise:** keep; add `web` `useId` with two copies of a form; hard: multi-step booking keeping values.
- **Sources:** https://react.dev/reference/react/useTransition (controlled input caveat); https://web.dev/learn/forms

### 05 lists (deepen) Lists and keys
- **Goal:** Draw, change and filter a list without mixing rows.
- **Needs:** rendering, identity.
- **Teach:** Keep. Add: keys are unique among siblings only and not passed as a prop; matching is by type plus key, else by position; random keys remount every render; derived sort and filter; updating one item with `map`.
- **Why it's like this:** without names React can only compare by order, which is cheap and wrong after a reorder.
- **Walk through:** before and after table of keys for insert at front, with index and with id.
- **People get wrong:** key is for speed only; `Math.random()` silences the warning safely.
- **Practise:** keep; add unit checkpoint `web`: an editable rota with add, rename, sort, filter and per-row notes.
- **Sources:** https://react.dev/learn/preserving-and-resetting-state

### 06 effects (rewrite) Effects
- **Goal:** Keep something outside React in step, with correct cleanup.
- **Needs:** rendering, closures.
- **Teach:** An effect starts syncing; its cleanup stops. Runs after commit; on dependency change, cleanup with old values then setup with new; cleanup on removal; Strict Mode runs one extra cycle. Dependencies are every reactive value read (props, state, anything computed in the body), compared with `Object.is`; setters, refs and module constants are stable; objects and functions made in render change every time, so move them inside or outside. One effect per process. No array, `[]`, list. `useEffectEvent` for reading the latest value from inside an effect without restarting; call only from effects, never a dependency. `useLayoutEffect` runs before paint.
- **Why it's like this:** describing start and stop, not mount and unmount, makes the same code right however often it repeats.
- **Walk through:** room changes `a`, `b`, unmount: the exact log.
- **People get wrong:** `[]` is "on load" and safe to force; silencing the linter; cleanup only runs on unmount.
- **Practise:** keep timer, rooms and mute; add `predict js` log model; `web` subscribe to window size; `spot jsx` object dependency; hard: two effects wrongly merged, split them.
- **Sources:** https://react.dev/learn/lifecycle-of-reactive-effects

### 07 no-effect (new, takes "you often don't need one" from effects) You might not need an Effect
- **Goal:** Replace needless Effects with calculation, handlers or keys.
- **Needs:** effects, rendering.
- **Teach:** Ask why the code runs: because it's shown (Effect), because someone acted (handler), because values changed (calculate). Cases: derived data calculate; slow calculation `useMemo`; reset all state with `key`; adjust part of state, prefer storing an id and deriving; shared handler logic a function; POST in the handler; no chains of effects setting state; tell the parent in the same handler or lift state; app start-up once at module level; external store `useSyncExternalStore`.
- **Why it's like this:** an effect that sets state renders twice and shows a stale frame between.
- **Walk through:** `fullName` in an effect: render, commit, effect, render.
- **People get wrong:** effects are "when X changes, do Y".
- **Practise:** `sort` jobs (keep); `web` café double order (keep); `web` derived total; `web` reset by key; `web` remove a three-effect chain; hard: refactor a component with five effects to zero, tests count renders.
- **Sources:** https://react.dev/learn/you-might-not-need-an-effect

### 08 refs (deepen) Refs
- **Goal:** Reach elements and keep values the screen doesn't show.
- **Needs:** effects.
- **Teach:** Keep. Add: don't read or write `current` while rendering except one-time setup; refs are set at commit, `null` before and after; a list of refs uses callback refs and a `Map`; `ref` is a prop (React 19), `forwardRef` in old code; Fragment refs stable in 19.3; `flushSync` then scroll to a new item.
- **Why it's like this:** a box React ignores is what you need for timer ids, and ignoring it is why the screen won't follow.
- **Walk through:** click order: handler, render, commit, ref set, effect.
- **People get wrong:** ref changes re-render; reading in render.
- **Practise:** keep; add `web` scroll the newest message into view; hard: debounced autosave using a ref for the timer and flush on unmount.
- **Sources:** https://react.dev/reference/react/useRef , https://react.dev/blog/2026/09/09/react-19-3

### 09 sharing-state (keep) Sharing state
- **Goal:** Put each fact in the component that fits.
- **Needs:** rendering, lists.
- **Teach:** as now; add: controlled versus uncontrolled components (a parent can own a `Toggle`'s value, else `defaultOpen`), and store ids, not copies of items.
- **Why it's like this:** data flows one way so a change has one place to come from.
- **Walk through:** lifting `openId` step by step.
- **People get wrong:** copying props into state.
- **Practise:** keep; add `web` a component that works both controlled and not.
- **Sources:** https://react.dev/learn/choosing-the-state-structure

### 10 reducers-context (deepen) Reducers and context
- **Goal:** Gather changes in a reducer and share state without threading it through.
- **Needs:** sharing state, immutability.
- **Teach:** Keep. Add: `dispatch` is stable and the new state shows next render; lazy init as third argument; unknown action should throw; nearest provider above wins, never one in the same component; default value only with no provider; consumers re-render when the value fails `Object.is`, and `memo` doesn't stop them; split state and dispatch contexts; wrap in a provider component and `useThing()` hook; try passing `children` before context.
- **Why it's like this:** reducers name what happened so rules live in one testable place; context solves delivery, not storage.
- **Walk through:** trace one `dispatch` to the header.
- **People get wrong:** context is a store; reducers may fetch.
- **Practise:** keep; add `quiz` which provider; `web` split contexts and count renders; hard: undo and redo reducer.
- **Sources:** https://react.dev/reference/react/useContext

### 11 own-hooks (keep) Your own hooks
- **Goal:** Move repeated logic into hooks and follow their rules.
- **Needs:** effects, context.
- **Teach:** as now; add: returned functions read latest values (updaters or `useEffectEvent`), `useSyncExternalStore` needs a cached snapshot and stable `subscribe`, and `use` (context or promise) may be conditional because it isn't a Hook.
- **Why it's like this:** state is matched by call order, so no names or registration are needed.
- **Walk through:** the slot list over two renders.
- **People get wrong:** hooks share state between callers.
- **Practise:** keep; add `spot jsx` snapshot returning a new object; hard: `useFetch` with cancel and reload.
- **Sources:** https://react.dev/reference/react/use

### 12 patterns (new) Patterns for larger apps
- **Goal:** Design component APIs and folders that stay changeable.
- **Needs:** context, hooks, composition.
- **Teach:** `children` and slot props instead of boolean flags; variants instead of `isX isY`; compound components sharing context (`Tabs`, `Tab`, `Panel`); controlled plus uncontrolled; headless hooks; render props as older form; passing through native props and `ref`; organise by feature; separate data fetching from display; higher-order components and classes for reading old code.
- **Why it's like this:** every boolean doubles the states a component can be in.
- **Walk through:** `Modal` with six flags rewritten by composition.
- **People get wrong:** abstracting after one use; context for everything.
- **Practise:** `quiz` which API; `web` slots; `web` compound tabs with keyboard; `web` headless `useDisclosure`; `open` review a folder tree; unit checkpoint: a reusable, accessible select used two ways.
- **Sources:** https://www.epicreact.dev/ , https://www.joyofreact.com/ (outlines only; take API details from react.dev)

### 13 server-data (deepen) Server data
- **Goal:** Load and change server data without races or stale lists.
- **Needs:** effects, fetch.
- **Teach:** Keep race, abort, four endings, TanStack Query. Add: `ignore` flag form; why fetch-in-effect makes waterfalls; `isPending` against `isFetching`; `staleTime` against `gcTime`; retries and refetch on focus defaults (verify in v5 docs); optimistic cache update with rollback; paging with placeholder data.
- **Why it's like this:** server data is a copy that goes out of date, unlike state you own.
- **Walk through:** timeline of two keys in the cache.
- **People get wrong:** copying query data into state; key missing a variable.
- **Practise:** keep; add `web` optimistic update with rollback; hard: paged list that prefetches the next page.
- **Sources:** https://react.dev/learn/you-might-not-need-an-effect ; open TanStack Query v5 docs before writing defaults.

### 14 actions (deepen) Actions and transitions
- **Goal:** Handle submissions and slow updates with actions and transitions.
- **Needs:** forms, server data.
- **Teach:** Keep `useActionState`, `useFormStatus`, `useOptimistic`, `useTransition`, `useDeferredValue`; move Suspense out. Add: action receives `(previous, formData)`, calls queue in order, a throw cancels the queue and reaches the boundary, call dispatch inside a transition or as an `action`; `startTransition` runs its function at once; sets after `await` need another `startTransition`; transitions are interruptible and can't drive text inputs; since 19.3 separate transitions render independently; `requestFormReset`.
- **Why it's like this:** pending, errors and ordering were rewritten in every app.
- **Walk through:** two fast submits through the queue.
- **People get wrong:** transition means delay; `useDeferredValue` cuts requests.
- **Practise:** keep; add `quiz` which updates are transitions; hard: queue of likes with rollback.
- **Sources:** https://react.dev/reference/react/useTransition , https://raw.githubusercontent.com/facebook/react/main/CHANGELOG.md

### 15 boundaries (new, takes Suspense from actions) Loading and failing with boundaries
- **Goal:** Place Suspense and error boundaries so one slow or broken part doesn't take the screen.
- **Needs:** transitions, lazy promises.
- **Teach:** Suspense shows its fallback when a child suspends: `lazy`, `use(promise)`, framework data; not fetches in effects. Promise must be cached; no `try` around `use`. A boundary's content appears together; nesting sets the order. Shown content that suspends again is replaced by the fallback unless the update was a transition or deferred; `key` resets it. Unmounted suspended trees keep no state. Reveals are throttled to 300 ms. Error boundary: class with `getDerivedStateFromError` (pure) and `componentDidCatch` (log), or `react-error-boundary`. It catches errors in rendering and lifecycles below it, and in `startTransition` actions; not event handlers, timers, server rendering or itself. Reset with a button or `key`.
- **Why it's like this:** declaring the fallback beside the tree replaces `isLoading` flags in every component.
- **Walk through:** nested boundaries with 1 s and 3 s data.
- **People get wrong:** boundary inside the component that suspends; errors in `onClick` caught.
- **Practise:** `web` stops on demand (keep); `quiz` what's caught; `web` write an `ErrorBoundary` with retry; `web` nest two fallbacks; `spot jsx` new promise each render; hard: dashboard of three panels that load and fail independently.
- **Sources:** https://react.dev/reference/react/Suspense , https://react.dev/reference/react/Component

### 16 routing (keep) Routing
- **Goal:** Give each screen an address.
- **Needs:** lists, refs, addresses.
- **Teach:** as now; add: match ranking (static beats dynamic), index routes, `useNavigate` in handlers only, `lazy` per route with a boundary.
- **Why it's like this:** the address is state the whole web already understands.
- **Walk through:** nested match of `/bikes/2`.
- **People get wrong:** client guards protect data.
- **Practise:** keep; add one route-splitting `web`.
- **Sources:** current lesson; check React Router 8 docs before new API claims.

### 17 server-components (new) Server components
- **Goal:** Split an app between server and client components and explain the line.
- **Needs:** boundaries, routing, server data.
- **Teach:** Server components run ahead of time or per request, may be `async`, read data directly, send no code of their own, and can't use state, effects or browser events. `'use client'` marks the boundary module; everything it imports is client. Server can pass JSX as `children` into client components; client can't import server ones. Props across the line must be serializable (no functions except server functions). `'use server'` marks server functions, not components; they are public endpoints: check input and permission inside. Differs from server rendering and hydration: SSR makes HTML from client components too; hydration mismatches. `use(browser())` skips server rendering.
- **Why it's like this:** keeps data access and large libraries off the reader's device and removes request waterfalls.
- **Walk through:** a tree coloured server or client, and what is downloaded.
- **People get wrong:** client components never run on the server; `'use server'` makes a server component.
- **Practise:** `sort` where each runs; `spot` `onClick` in a server component; `web` (kit `next`) move the boundary down; `web` pass server content as `children`; `web` server function with validation; hard: a page whose tests check the secret never reaches the client.
- **Sources:** https://react.dev/reference/rsc/server-components , https://react.dev/reference/react/use

### 18 speed (deepen) Speed
- **Goal:** Find why a screen is slow and fix the cause with the smallest change.
- **Needs:** rendering, context.
- **Teach:** Keep measure first, move state down, `memo`, `useMemo`, `useCallback`, lazy, windowing, compiler. Add: `memo` compares props with `Object.is` and doesn't block own state or context; `children` passed as elements don't re-render with the wrapper; memo hooks are caches React may drop; compiler is build time, follows the Rules of React, memoises inside components and hooks only, shares nothing between them, works with React 17 to 19; DevTools Profiler steps (on the learner's machine).
- **Why it's like this:** re-running is simple and usually cheap, so caching is opt in, now automated by the compiler.
- **Walk through:** one unstable prop defeating `memo`.
- **People get wrong:** every render is a DOM change; wrap everything.
- **Practise:** keep; add `web` `children` as elements; hard: three different causes on one screen.
- **Sources:** https://react.dev/reference/react/memo , https://react.dev/learn/react-compiler/introduction

### 19 accessibility (new) Accessible React
- **Goal:** Keep names, focus and announcements right when the screen changes without a page load.
- **Needs:** refs, routing, HTML accessibility.
- **Teach:** native elements first; `htmlFor` with `useId`; `aria-*` keep hyphens; icon button names; live region present before its text changes; move focus after delete, route change and dialog open and return it on close; `<dialog>` with `showModal` through a ref; disclosure with `aria-expanded`; keyboard patterns for tabs (arrows, roving `tabIndex`); errors linked with `aria-describedby`; reduced motion with view transitions.
- **Why it's like this:** a browser handles focus and announcements on navigation; a single-page app takes that job over.
- **Walk through:** delete a row: where focus goes.
- **People get wrong:** `div` with `onClick`; `autoFocus` everywhere.
- **Practise:** `inspect`; `web` label and name fixes; `web` live basket count; `web` focus after delete; `web` dialog; hard: keyboard tabs.
- **Sources:** https://testing-library.com/docs/queries/about ; open the W3C ARIA Authoring Practices tab and dialog patterns before writing.

### 20 tests (deepen) Tests
- **Goal:** Test what a person can do so tests fail only when something breaks.
- **Needs:** server data, accessibility.
- **Teach:** Keep queries, limits, waiting, MSW. Add: query order (role, label, placeholder, text, display value, alt, title, test id); `get` throws on none or many, `query` returns null, `find` retries 1000 ms; `userEvent.setup()`; arrange, act, assert; mock at the network, not your components; testing a hook or reducer; `act` warnings mean an update you didn't wait for; Playwright for a few journeys.
- **Why it's like this:** tests tied to implementation block refactoring.
- **Walk through:** one flaky test made reliable.
- **People get wrong:** snapshot everything; `getByTestId` first.
- **Practise:** keep; add `fill js` query choice; `open` test plan; unit checkpoint: a small feature with four failing colleague tests.
- **Sources:** https://testing-library.com/docs/queries/about

### 21 inside-react (deepen) Inside React
- **Goal:** Build a small React and use it to explain keys, renders and hook rules.
- **Needs:** rendering, hooks.
- **Teach:** Keep `h`, render, diff, `useState`. Add: diff rules (different type replaces the subtree; keyed children matched by key); patch the DOM from the diff; a setter schedules one batched re-render with a microtask; updater queue; `useEffect` as stored dependencies run after commit with cleanup; real React keeps a fiber tree, can pause rendering, commits in one go.
- **Why it's like this:** comparing any two trees perfectly is too slow, so React assumes type and key identify things.
- **Walk through:** one click through set, render, diff, patch, effect.
- **People get wrong:** virtual DOM is faster than DOM code.
- **Practise:** keep; add `code js` keyed diff, `code js` `useEffect`, `code js` batching; hard `web`: assemble them and keep input focus.
- **Sources:** https://react.dev/learn/preserving-and-resetting-state

### 22 terminus (keep) Terminus: an issue tracker
- **Goal:** Build a tracker with shareable filters, server validation, instant updates and keyboard control.
- **Needs:** routing, server data, actions, boundaries, tests, accessibility.
- **Teach:** nothing new.
- **Why it's like this:** joining the parts is its own skill.
- **Walk through:** where each piece of state lives.
- **People get wrong:** duplicating server data in state.
- **Practise:** keep four milestones; add an error boundary around the list and a focus rule after closing an issue.
- **Sources:** current lesson.
