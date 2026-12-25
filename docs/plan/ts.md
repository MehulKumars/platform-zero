# TypeScript

**For:** people who have finished the JavaScript course (functions, objects, classes, modules, errors, promises). No types experience.
**By the end:** read and fix any type error; type functions, data and libraries so wrong calls don't compile; model states with unions; check outside data at the edge; write generic, mapped and conditional types; set up and migrate a project.
**What was wrong:**
- The course starts at `strictness` (tsconfig, `any`, `unknown`); what a type is lives in the JavaScript course (`js/types`).
- Annotating functions (optional, rest, callbacks, `void`) is never taught in order.
- Literal types, widening, assignability between unions, and `never` are used before being explained (`shapes`, `types-that-compute`).
- Classes, modules, declaration files, `enum` and third-party types are missing (only asides in `strictness`).
- `typing-real-code` uses a React component, but React comes after TypeScript in the frontend and full-stack paths.

**Compared with:** [TypeScript Handbook][hb] covers everyday types, functions, classes, modules, declaration merging, enums, type compatibility. [Total TypeScript Essentials][tte] adds mutability, TypeScript-only features, declaration files, configuration, designing types. [TypeScript release notes][r70] for what changed in 6 and 7.

## Units
1. Types you write | from the first error to data you can't trust | types, function-types, shapes, unions, strictness, edges
2. Types that do work | build new types from old ones | generics, building-types, types-that-compute
3. On the job | real code, real projects, one real client | typing-real-code, classes-modules, terminus

12 lessons. Unit 1 ends with `edges` (guards, schema, brands together), unit 2 with a mixed hard set in `types-that-compute`.

**Moves:** `js/types` to `ts/types`, `js/unions` to `ts/unions`, `js/generics` to `ts/generics` (saved progress under the old ids must be mapped by the integrator). `js/reactive-store` stays in JavaScript. Change `needs`: `ts/strictness` from `js/types` to `ts/unions`; `ts/building-types` from `js/generics` to `ts/generics`; `ts/typing-real-code` from `js/unions` to `ts/unions`. The React `@web` exercise in `typing-real-code` moves to the React course (tell that planner).

**Versions and runner (checked 25 December 2026):** TypeScript 7.1 was released 17 December ([notes][r71]). The editor here runs 5.9 with a fixed config: `strict`, target and lib ES2022, no DOM types. No `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` or `erasableSyntaxOnly`, no per-exercise tsconfig, no multiple files, so settings and modules are shown in fences. Do not use ES2023+ methods (`toSorted`, `Object.groupBy`) in `ts` blocks. Copy error messages from the runner, not from memory.

## Lessons

### 01 types (rewrite, moved from js/types) What a type checker does
- **Goal:** Read an error and annotate simple values.
- **Needs:** JavaScript values, objects, arrays.
- **Teach:** TypeScript checks before the program runs, then types are removed; it changes nothing at run time. A type is a set of values plus what you may do with them. Primitives in lower case (`string`, not `String`), `number[]`, object types, `null`, `undefined`. Inference: `let s = "a"` is `string`, `const s = "a"` is the literal `"a"`; object properties widen. Annotate where information enters; let the rest be inferred. An annotation is checked on every later assignment. Errors read outer to inner: "Type X is not assignable to type Y" means a value of X may not go where Y is promised.
- **Why it's like this:** the design goals are to catch likely mistakes, add no run-time cost and keep JavaScript's behaviour; a fully sound system is an explicit non-goal ([goals][goals]).
- **Walk through:** `user.nmae` (current); a widening case.
- **People get wrong:** types check data at run time; annotate everything; `String` versus `string`.
- **Practise:** @predict typo error (current); @predict const versus let; @sort write or infer; @fill annotations; @spot lying annotation; @code describe the order (current); @code fix four errors in a small program.
- **Sources:** [handbook][hb], [design goals][goals]

### 02 function-types (new) Typing functions
- **Goal:** Describe what goes in and what comes out.
- **Needs:** types.
- **Teach:** Parameter and return annotations; arity is checked. `x?: T` (reads as `T | undefined`), defaults, `...rest: T[]`, destructured parameter types. Function types `(n: number) => string`; contextual typing of callbacks. `void`: caller ignores the result, so a callback typed `=> void` may return something, while a function annotated `: void` may not return a value. `never` for functions that always throw. Fewer parameters are accepted in callbacks, so don't mark callback parameters optional unless you call without them. Avoid `Function`.
- **Why it's like this:** JavaScript ignores extra arguments, so TypeScript must allow shorter callbacks ([functions][hbfn]).
- **Walk through:** `forEach(n => list.push(n))`; an optional callback index error.
- **People get wrong:** optional callback params; `void` equals `undefined`; return types always needed.
- **Practise:** @predict arity error; @fill function type; @quiz void callback (from typing-real-code); @spot optional callback param; @code type `applyTwice`; @code `makeValidator(rules)` returning a typed function.
- **Sources:** [functions][hbfn]

### 03 shapes (deepen) Describing objects
- **Goal:** Describe objects and know what the checker lets through.
- **Needs:** function-types.
- **Teach:** Keep current content: structural typing, excess property checks on fresh literals only, `interface` versus `type`, `extends` versus `&` (conflicting property becomes `never`), merging, optional versus `| undefined`, shallow `readonly` (and ignored for assignability), index signatures and `Record`, `satisfies`, `as const`. Add tuples `[string, number]`, `readonly T[]` (mutable to readonly allowed, not back), `Object.keys` gives `string[]`.
- **Why it's like this:** JavaScript passes many anonymous objects, so shapes, not names, decide ([compatibility][compat]).
- **Walk through:** same object passed two ways; annotation versus `satisfies`.
- **People get wrong:** excess checks everywhere; `readonly` freezes; `: Type` keeps precise values.
- **Practise:** current @predict, @quiz merging, @fill optional, @code patch, @code palette with `satisfies`; @code tuple-returning `split`; @predict readonly alias mutation.
- **Sources:** [objects][hbobj], [compatibility][compat]

### 04 unions (rewrite, moved from js/unions) Unions and narrowing
- **Goal:** Model "one of these" and prove which one you have.
- **Needs:** shapes, `switch`.
- **Teach:** `A | B`: only members common to all are usable until narrowed. Literal unions. Narrow with `typeof` (`typeof null` is `"object"`), truthiness (drops `""`, `0`), `===`, `== null` (removes both), `in` (optional members stay in both branches), `instanceof`, `Array.isArray`, assignment, early return. Discriminated unions: shared literal tag. `never`: no values left; assignable to everything, nothing to it; use it for exhaustiveness. Narrowing is lost in callbacks if the variable is reassigned later (5.4 keeps it after the last assignment). User guard preview: `x is T`.
- **Why it's like this:** the checker follows the same control flow your code does, so ordinary JavaScript tests count as proof ([narrowing][narrow]).
- **Walk through:** `string | string[] | null` line by line; why three booleans allow impossible states.
- **People get wrong:** truthiness for numbers; a union means all members are available; `typeof` of arrays.
- **Practise:** current @quiz, @code draw the request, @predict size, @fill guard; @spot empty string dropped; @code state machine `next(state, event)` with exhaustiveness.
- **Sources:** [narrowing][narrow], [5.4][r54]

### 05 strictness (deepen) Strict settings, any and unknown
- **Goal:** Configure a project so the checker catches what you expect.
- **Needs:** unions.
- **Teach:** `any` turns checking off and spreads; `unknown` accepts everything, allows nothing until narrowed; `{}` and `object` are not "any object record". `strict` includes `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictPropertyInitialization`, `useUnknownInCatchVariables`; not `noUncheckedIndexedAccess`. `!` and `as` silence, they check nothing. Since 6 `strict` is default and `types` is `[]`; 7 (compiler rewritten in Go) turns old options (`baseUrl`, `target: es5`, old `moduleResolution`) into errors. `@ts-expect-error` over `@ts-ignore`. Migrating an old project: one flag at a time.
- **Why it's like this:** JavaScript code has to be able to adopt types gradually, so checks are settings; newer defaults turn them on ([7.0][r70]).
- **Walk through:** `any` from `JSON.parse` ending as `"51"` (current).
- **People get wrong:** `as` converts; `strict` covers index access; `any` is local.
- **Practise:** current @predicts, @sort, @code `messageOf`, @code handle missing item; @spot the spreading `any`.
- **Sources:** [7.0][r70], [7.1][r71], [handbook][hb]

### 06 edges (deepen) Data from outside
- **Goal:** Check outside data once, then trust its type.
- **Needs:** strictness, guards, errors.
- **Teach:** Keep current content: `as` is a claim; guards `value is T` (trusted blindly); assertion functions `asserts value is T`; schema with Zod and `z.infer`, `safeParse`, unknown keys dropped; branded types (`number & { readonly __brand }`), one `as` after the check. Add: check nested arrays element by element; since 5.5 simple arrow tests are inferred as predicates, so `filter(x => x !== undefined)` narrows (truthiness tests are not). The `@web api` exercise uses Express: explain its five lines.
- **Why it's like this:** types are erased, so anything from a network, file or form is unchecked unless code checks it ([goals][goals]).
- **Walk through:** `JSON.parse(body) as Patient` giving `411`.
- **People get wrong:** `as` validates; a guard is verified by the compiler.
- **Practise:** current predict, guard, spot, assertion, schema, brand; @predict filter narrowing.
- **Sources:** [narrowing][narrow], [5.5][r55]

### 07 generics (rewrite, moved from js/generics) Generics
- **Goal:** Write one function for many types without losing them.
- **Needs:** function-types, unions, classes.
- **Teach:** A type parameter links two or more places; inferred from arguments, or given `f<T>()`. Generic types and classes (`Box<T>`, `Map<K, V>`). Constraints `extends`; inside the body you may use only what the constraint promises, and you can't return a concrete value as `T`. `keyof T`, `K extends keyof T`, `T[K]`. Defaults `<T = string>`; `const` type parameters keep literals (5.0); `NoInfer<T>` (5.4). A parameter used once is a smell. Arrays are covariant here, which is unsound.
- **Why it's like this:** without them, reusable code must choose between `any` (loses the type) and copies per type ([functions][hbfn]).
- **Walk through:** how `T` is inferred for `first`, `map<T, U>`; the constraint error.
- **People get wrong:** `T` exists at run time; `extends` means class inheritance; more parameters is better.
- **Practise:** current @quiz, @code groupBy, @code pluck; @predict literal inference; @fill constraint; @spot single-use parameter; @code typed `Store<T>` with `get/set/subscribe`.
- **Sources:** [functions][hbfn], [5.0][r50], [5.4][r54]

### 08 building-types (keep) Types from other types
- **Goal:** Write each fact once and derive the rest.
- **Needs:** generics, shapes.
- **Teach:** Current content: `keyof`, `T["k"]`, `typeof value`, `(typeof LIST)[number]`, `Partial/Required/Readonly/Pick/Omit/Record/ReturnType/Parameters`, `Omit` accepts unknown keys, mapped types, `?` and `readonly` with `-`. Add `Exclude/Extract/NonNullable/Awaited`, and that helpers are shallow.
- **Why it's like this:** two hand-written copies of one fact drift apart; derived types fail at the place that must change.
- **Walk through:** expand `Partial<Omit<T, "id">>` inside out.
- **People get wrong:** helpers strip fields at run time; `Partial` is deep.
- **Practise:** keep current set; add @code `DeepReadonly<T>`.
- **Sources:** [types from types][tft]

### 09 types-that-compute (deepen) Conditional and template types
- **Goal:** Read and write types that decide, and know when to stop.
- **Needs:** building-types.
- **Teach:** `A extends B ? X : Y` tests assignability; `infer`; distribution over a naked parameter, stopped with `[T]`; `never` distributes to `never`; template literal types and `Capitalize`; key remapping `as`; recursion and its limits. 7.0 keeps whole Unicode characters when inferring from template literals (5.9 here does not). 7.1 is stricter about some distributive cases (fence only, don't rely on it).
- **Why it's like this:** libraries need to describe APIs whose output type depends on input text or shape.
- **Walk through:** `Box<string | number>` expanded; `Params` recursion step by step.
- **People get wrong:** distribution; `extends` as equality; clever type proves database contents.
- **Practise:** current predict, quiz, `Payload`, `Handlers`, `Params`, @open review; add one mixed @code `Path<T>` of dotted keys.
- **Sources:** [types from types][tft], [7.0][r70], [7.1][r71]

### 10 typing-real-code (deepen) Async, failures and overloads
- **Goal:** Type asynchronous work and expected failures.
- **Needs:** generics, edges, promises.
- **Teach:** `Promise<T>`, `await`, `Awaited`, `Promise.all` tuple types; `catch` is `unknown`; `Result<T>` union for expected failures (a `throw` is not in the type); overloads (implementation signature hidden, prefer unions when enough); `res.json()` is `any`, treat as `unknown`. Drop the React exercise; keep one short fence showing typed props, marked as for later.
- **Why it's like this:** the type system records returns, not throws, so returned failures are what it can enforce.
- **Walk through:** `price() + 1` error; narrowing a `Result`.
- **People get wrong:** generic cast on `json<T>()` checks data; overload bodies per signature.
- **Practise:** current predict, `attempt`, `find` overloads; @predict `Promise.all` types; @spot unchecked json; @code `retry<T>` returning `Result<T>`.
- **Sources:** [functions][hbfn], [narrowing][narrow]

### 11 classes-modules (new) Classes, modules and other people's code
- **Goal:** Type classes and work across files and packages.
- **Needs:** generics, JavaScript classes and modules.
- **Teach:** Field types, definite initialisation, `public/protected/private` (erased, checked only; `#` is real), `implements` checks but adds no types, `abstract`, classes compared by shape except private members. `import type`. Declaration files `.d.ts`, `declare`, `@types/*`, a small `declare module`. `enum` and parameter properties generate code: `erasableSyntaxOnly` rejects them and Node's type stripping can't run them; prefer literal unions or `as const` objects. `node app.ts` strips types without checking, so run `tsc --noEmit`. Some tools still require TypeScript 6 (no old compiler API in 7.0), check before upgrading.
- **Why it's like this:** TypeScript aims to be erasable; early features that emit code predate that rule ([erasable][erase], [goals][goals]).
- **Walk through:** `private` read from JavaScript versus `#`.
- **People get wrong:** `private` is secret; `.d.ts` adds behaviour.
- **Practise:** @predict private bracket access; @code class implementing an interface; @code replace an `enum` with `as const`; @sort erased or emitted; @fill `declare`; @open plan a JavaScript to TypeScript migration.
- **Sources:** [classes][hbcls], [erasableSyntaxOnly][erase], [compatibility][compat], [7.1][r71]

### 12 terminus (keep) Terminus: a typed event client
- **Goal:** Build a client whose events are checked from wire to listener.
- **Needs:** typing-real-code, types-that-compute, edges.
- **Teach:** No new rules; keep the three steps (emitter, `decode`, client) and the @open question.
- **Why it's like this:** it joins generics, discriminated unions and runtime checks.
- **Walk through:** how `K` ties name to payload.
- **People get wrong:** shared types protect an old deployed client; `in` finds inherited keys.
- **Practise:** current three @code steps and @open.
- **Sources:** [narrowing][narrow], [compatibility][compat]

[hb]: https://www.typescriptlang.org/docs/handbook/intro.html
[hbfn]: https://www.typescriptlang.org/docs/handbook/2/functions.html
[hbobj]: https://www.typescriptlang.org/docs/handbook/2/objects.html
[hbcls]: https://www.typescriptlang.org/docs/handbook/2/classes.html
[narrow]: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
[tft]: https://www.typescriptlang.org/docs/handbook/2/types-from-types.html
[compat]: https://www.typescriptlang.org/docs/handbook/type-compatibility.html
[erase]: https://www.typescriptlang.org/tsconfig/erasableSyntaxOnly.html
[goals]: https://github.com/Microsoft/TypeScript/wiki/TypeScript-Design-Goals
[r50]: https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html
[r54]: https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html
[r55]: https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html
[r70]: https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
[r71]: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/
[tte]: https://www.totaltypescript.com/books/total-typescript-essentials
