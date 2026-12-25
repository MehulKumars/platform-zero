# Frameworks: Vue, Svelte, Angular

**For:** people who can already build React apps (components, props, state, effects, lists, forms). Angular lessons also need TypeScript shapes and classes; explain classes and decorators where first used.
**By the end:** explain how each framework knows what to redraw; build the same feature in Vue, Svelte and Angular; read an existing codebase in any of them, including older syntax; load data and handle its states; choose a framework and defend the choice.
**What was wrong:**
- `vue-basics` and `vue-parts` skip when the DOM updates, `reactive` limits, ref unwrapping, `watch` sources, cleanup and lifecycle.
- Template rules (`v-if` versus `v-show`, keys, `v-model` on components, event modifiers) are not stated.
- `svelte-runes` gives no rule for what an effect tracks, when it runs, or teardown.
- `angular-components` never explains the class, `this`, decorators or what triggers a redraw until the next lesson.
- No framework lesson loads data with loading, error and stale-response handling. Angular HTTP, Observables and routing are one paragraph.

**Compared with:** [Vue guide](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) (3.5: watchers, lifecycle, component v-model, async). [Svelte tutorial](https://svelte.dev/tutorial) (attachments, classes, context, special elements, SvelteKit). [Angular essentials](https://angular.dev/essentials) and [roadmap](https://angular.dev/roadmap) (22: signal forms, resources, linked signals). [Intermediate Vue](https://master.dev/courses/intermediate-vue/) (composable patterns, routing, state). Checked 25 Dec 2026: Vue 3.5, Svelte 5.63, Angular 22.3.

**Writer notes:** the kits have no `vue-router`, Pinia, `@angular/router`, `HttpClient` or SvelteKit, and Signal Forms were recorded as not running. Show those in fences, labelled "run on your machine", or hand-write a tiny version.

## Units
1. The shared ideas | how change reaches the screen | signals, three-ways-to-update
2. Vue | refs, templates, parts and reactions | vue-basics, vue-parts, vue-watch
3. Svelte | a compiler that writes the updates | svelte-runes, svelte-parts
4. Angular | classes, signals, services and data | angular-components, angular-services, angular-data
5. Choosing well | the wider stack, a decision, then ports | around-the-framework, choosing, terminus

## Lessons

### 01 signals (deepen) Signals
- **Goal:** build a signal, effect and computed value from scratch.
- **Needs:** closures, functions, React state.
- **Teach:** add: the "currently running effect" variable and a stack for nested effects; dependencies are re-recorded every run; a computed is both reader and source, is lazy and cached, and marks dirty on change (push) then recalculates on read (pull); same value (`Object.is`) stops the spread; batching; the diamond case where a naive push runs twice; infinite loop when an effect writes what it reads. Only synchronous reads are recorded.
- **Why it's like this:** recording reads removes hand-written dependency lists, at the cost of hidden links.
- **Walk through:** trace `active`, and each set of subscribers, over five lines with an `if`.
- **People get wrong:** a plain copy stays linked; dependencies are fixed; reads after `await` count.
- **Practise:** keep predict, two code, web, quiz. Add `@code js` lazy computed; `@predict` run count for a diamond with and without batching.
- **Sources:** https://angular.dev/guide/signals, https://svelte.dev/docs/svelte/$derived

### 02 three-ways-to-update (deepen) Three ways to update
- **Goal:** predict what reruns in each framework after one change.
- **Needs:** signals.
- **Teach:** add the step list for each, from event to DOM write: React schedules, reruns the component and children, diffs, commits; Vue's setter triggers the component's render effect, queued and deduplicated, compiler-flagged patch; Svelte compiles each dynamic spot into its own effect; Angular (zoneless, OnPush by default in 22) marks the view and rechecks its template bindings. All batch: the DOM is not updated on the next line.
- **Why it's like this:** trade between runtime simplicity and compile-time knowledge.
- **Walk through:** one price change in a 100-row list, counting work four ways.
- **People get wrong:** virtual DOM means rewriting the page; fine-grained means no work; reading the DOM right after a change.
- **Practise:** keep the demos, sort, code, web. Add `@order` the Vue update steps; `@predict` how often a logged template function runs.
- **Sources:** https://angular.dev/guide/zoneless, https://vuejs.org/guide/essentials/reactivity-fundamentals.html

### 03 vue-basics (deepen) Vue basics
- **Goal:** build a component knowing exactly what is reactive.
- **Needs:** signals.
- **Teach:** add: `ref` wraps values in `.value`, deeply proxies objects; `reactive` only objects, cannot be replaced, loses links when destructured or a property is passed. Unwrapping: top-level in templates (`object.id + 1` fails), as a property of reactive objects, never inside arrays or Maps. DOM updates wait for the next tick (`nextTick`). Template syntax: `{{ }}`, `:attr`, `@event` with `.prevent`/`.enter`, `v-if` removes versus `v-show` hides, `v-for` with primitive keys, `v-if` beats `v-for` on one element, computed getters must not mutate (`[...list].sort()`).
- **Why it's like this:** JavaScript cannot watch a plain variable, only a property access or proxy.
- **Walk through:** the same counter as `let`, `ref`, `reactive`, destructured.
- **People get wrong:** missing `.value`; destructuring `reactive`; `v-if` with `v-for`.
- **Practise:** keep spot, demo, two builds, sort. Add `@quiz` what updates for five destructure lines; `@web vue` final filtered sortable list that must not reorder the source.
- **Sources:** https://vuejs.org/guide/essentials/reactivity-fundamentals.html, https://vuejs.org/guide/essentials/list.html

### 04 vue-parts (deepen) Vue components together
- **Goal:** connect components with props, events, slots and `v-model`.
- **Needs:** vue-basics.
- **Teach:** props are one-way and read-only; mutating a passed object works but is discouraged; validation and defaults (object defaults from a factory); Boolean casting; destructure keeps reactivity from 3.5 but pass `() => prop` to functions. Emits carry payloads. `defineModel` is a prop plus `update:x` event. Default, named and scoped slots. `provide`/`inject` pass the ref. Composables: each call gets its own state. Pinia and Nuxt as fences. Move watching to `vue-watch`.
- **Why it's like this:** one-way data keeps one owner per fact.
- **Walk through:** a `v-model` round trip.
- **People get wrong:** assigning to a prop; copying a prop into a ref and expecting updates; a composable is shared state.
- **Practise:** keep quiz, two builds, demo. Add `@spot` prop mutation; `@web vue` custom input with `defineModel`; final list with scoped slot.
- **Sources:** https://vuejs.org/guide/components/props.html

### 05 vue-watch (new) Watching, lifecycle and data
- **Goal:** run outside work at the right time and cancel it.
- **Needs:** vue-parts.
- **Teach:** `watch` sources: ref, getter, reactive object (deep), array; `watch(obj.count)` passes a number and fails. Shallow by default; `deep`, `immediate`, `once`. `watchEffect` runs at once, tracks reads before the first `await`. Default flush is before the component's DOM update; `flush: 'post'` for reading the DOM. Cleanup with `onWatcherCleanup` or the callback argument runs before the next run and on unmount. `onMounted`, `onUnmounted`. Template refs with `useTemplateRef`. Loading, error and data states; abort stale requests. Unit checkpoint.
- **Why it's like this:** computed answers a question; watchers do things, so they need timing and cleanup.
- **Walk through:** typing "ab" quickly, with and without abort.
- **People get wrong:** watch for derived values; forgetting cleanup; expecting DOM already updated.
- **Practise:** `@predict js` model of flush order; `@sort` computed, watch, lifecycle; `@web vue` persist and stop a timer; `@web vue` search with `server.js`; final: fix a stale-result race plus deep watch bug.
- **Sources:** https://vuejs.org/guide/essentials/watchers.html

### 06 svelte-runes (deepen) Svelte and runes
- **Goal:** use runes with exact rules for tracking.
- **Needs:** signals, React forms.
- **Teach:** add: `$state` deeply proxies plain objects and arrays, `$state.raw` needs replacement; `$derived` and `$derived.by` must have no side effects, recalculate on read, skip downstream when identical, may be temporarily overridden. `$effect` runs after mount and, batched, after DOM updates; tracks what it read synchronously on its last run (not after `await` or in timeouts); returned teardown runs before rerun and on destroy; `$effect.pre`. Blocks `{#if}{#each (key)}{#await}`; `bind:` on number, checkbox, group.
- **Why it's like this:** runes make reactivity visible to the compiler, also outside components.
- **Walk through:** which changes rerun an effect with an `if` inside.
- **People get wrong:** effect to compute state; destructured copy updates; async reads tracked.
- **Practise:** keep demo, two builds, predict, spot. Add `@predict js` conditional dependency; `@web svelte` final timer with teardown and derived total.
- **Sources:** https://svelte.dev/docs/svelte/$effect, https://svelte.dev/docs/svelte/$derived

### 07 svelte-parts (deepen) Svelte components together
- **Goal:** pass data and markup and share state across files.
- **Needs:** svelte-runes.
- **Teach:** add: `$props` defaults, rest, renaming; `$bindable`; snippets with parameters; context with `setContext`/`getContext`; why `export let x = $state()` that is reassigned is refused (export an object or getters); reactive classes; stores in old code; old syntax table (`export let`, `$:`, `on:click`, slots). Unit checkpoint.
- **Why it's like this:** the compiler works file by file, so cross-file state must be a property access.
- **Walk through:** rewrite a Svelte 4 component line by line.
- **People get wrong:** module state is safe on a server; mutating a non-bindable prop.
- **Practise:** keep the builds, demo, spot, quiz. Add `@web svelte` table with a row snippet; final: basket module plus context per section.
- **Sources:** https://svelte.dev/tutorial, https://svelte.dev/docs/svelte/v5-migration-guide

### 08 angular-components (deepen) Angular components
- **Goal:** build a standalone component and pass values in and out.
- **Needs:** signals, TypeScript classes.
- **Teach:** add first: class, field, method, `this`, decorator. Template bindings: `{{ }}`, `[prop]`, `(event)`, `[(x)]`; `@if (x; as y)`, `@for` over iterables with required `track` (not `$index` for changing lists), `$index/$first/$count`, `@switch` with `===` and no fallthrough. `signal.set/update`, `computed` lazy, memoised, dynamic; equality is `Object.is`; `input()`, `input.required`, `output()`, `model()`; `linkedSignal` for resettable state.
- **Why it's like this:** templates are compiled and type-checked, so Angular knows each binding.
- **Walk through:** one click from template to `update` to redraw.
- **People get wrong:** forgetting `()`; mutating arrays in a signal; `this` missing.
- **Practise:** keep demo, spot, two builds, sort. Add `@predict ts` computed reruns; final `@web angular` master and detail with `linkedSignal`.
- **Sources:** https://angular.dev/guide/templates/control-flow, https://angular.dev/guide/signals

### 09 angular-services (deepen) Angular services and forms
- **Goal:** share state through injection and validate a form.
- **Needs:** angular-components.
- **Teach:** add: where `inject()` is allowed (field initialiser, constructor, guards); `@Service()` is app-wide, `providers` on a component gives that subtree its own; lookup walks up. What schedules a redraw: template listener, signal read by template, `markForCheck`, `setInput`. Reactive forms: control state (valid, touched, dirty), show errors after touch, custom and cross-field validators. Signal Forms as current style in a fence.
- **Why it's like this:** asking for a dependency lets tests and subtrees swap it; zoneless removes guessing about timers.
- **Walk through:** which instance each of three components receives.
- **People get wrong:** `new Service()`; plain fields updated in callbacks; disabled button as validation.
- **Practise:** keep predict, basket, demo, form. Add `@spot` provider giving two instances; final form with a cross-field rule.
- **Sources:** https://angular.dev/guide/di, https://angular.dev/guide/zoneless

### 10 angular-data (new) Angular: requests, streams and routes
- **Goal:** load data with all its states and read RxJS code.
- **Needs:** angular-services.
- **Teach:** Promise is one value, Observable is many and starts on subscribe; read `map`, `filter`, `debounceTime`, `switchMap` (drops the older inner stream), unsubscribe or `takeUntilDestroyed`; `toSignal`. A resource exposes value, loading, error and reloads when its params signal changes. `HttpClient`, interceptors, routes array, `router-outlet`, `routerLink`, params, guards (not security) as fences. Kit has `rxjs`, not `common/http` or router: run lessons with `fetch` wrapped in `from`, or a hand-built resource. Unit checkpoint.
- **Why it's like this:** streams model repeated events and cancellation; signals model current values.
- **Walk through:** marble-style table of `switchMap` with three keystrokes.
- **People get wrong:** nothing happens without subscribe; `mergeMap` for search; guards protect data.
- **Practise:** `@predict ts` or js cold stream order; `@fill` operators; `@web angular` states for a request; `@web angular` search with `switchMap`; final: fix a leak and a stale result.
- **Sources:** https://angular.dev/essentials, https://rxjs.dev/guide/overview (writer must open)

### 11 around-the-framework (deepen) Around the framework
- **Goal:** map routing, loading and rendering across meta-frameworks.
- **Needs:** all three frameworks.
- **Teach:** add a side by side table of route file, server loader, mutation and endpoint for Next, Nuxt, SvelteKit 3, Angular (write only rows checked in docs); what a client router does (intercept link, History API, match, render); hydration and islands steps.
- **Why it's like this:** component libraries leave the server and build to someone else.
- **Walk through:** build a 20 line router.
- **People get wrong:** SSR and SPA are whole-site choices; escaping is automatic everywhere.
- **Practise:** keep sorts, renderer, islands, quiz. Add `@code js` route matcher with params; final `@web html` client router with Back.
- **Sources:** https://svelte.dev/tutorial, https://angular.dev/roadmap

### 12 choosing (deepen) Choosing a framework
- **Goal:** write a decision that can be checked later.
- **Needs:** around-the-framework.
- **Teach:** add a scoring method with weights and its trap (false precision); reversibility; migration by routes; re-check any job or usage figure in docs/research/web-stack.md before quoting.
- **Why it's like this:** hiring, upgrades and libraries cost more than render speed.
- **Walk through:** one weighted table where a weight change flips the winner.
- **People get wrong:** benchmarks decide; rewrite fixes slowness.
- **Practise:** keep sort, inspect, quiz, chat, open. Add `@open` migration plan with stop conditions.
- **Sources:** https://angular.dev/roadmap

### 13 terminus (deepen) Terminus: one app, four ways
- **Goal:** port one app and keep behaviour identical.
- **Needs:** all above.
- **Teach:** add to each port: saved to storage, and one async load with loading and error states, so watchers, effects and teardown are exercised.
- **Why it's like this:** behaviour is the spec; syntax differs.
- **Walk through:** the state list of the original.
- **People get wrong:** storing derived values; losing keys.
- **Practise:** keep three ports and the `@open`; add the persistence step to each and a hidden test for fast refiltering.
- **Sources:** https://vuejs.org/guide/essentials/watchers.html
