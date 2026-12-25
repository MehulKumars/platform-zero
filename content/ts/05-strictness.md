---
title: Strict settings
goal: Set up a project so the checker catches what you'd expect it to.
min: 13
needs: js/types
---
@predict ts The list is empty and the checker is strict. What happens?
const names: string[] = [];
const first = names[0];
console.log(typeof first);
== options
undefined
string
Type error: Object is possibly 'undefined'.
== output
undefined
== why
The type of `first` says `string`, and it isn't one. Reading past the end of an array is allowed even in strict mode. One extra setting closes that gap.
@end

The checker's behaviour comes from `tsconfig.json`. A sensible start for a server or script project:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "module": "nodenext",
    "types": ["node"],
    "noEmit": true
  },
  "include": ["src"]
}
```

`strict` turns on a family of checks, including `strictNullChecks`, which makes `null` and `undefined` separate types that you must handle. `noUncheckedIndexedAccess` isn't in that family. With it, `names[0]` has type `string | undefined`. `noEmit` means "only check", for when another tool turns your files into JavaScript.

@quiz What changed for new projects in TypeScript 6 and 7?
- `any` was removed from the language | It's still there. The settings changed, not the types.
+ `strict` is on by default, and `types` starts empty | Right. You now list global type packages such as `node` yourself.
- Types are now checked while the program runs | TypeScript still disappears before the code runs.

@end

Version 6 changed those defaults and marked old options such as `baseUrl` and `target: es5` as deprecated. Version 7 is the compiler rewritten in Go, much faster, and those old options are now errors. Code that compiles cleanly under 6 is meant to compile the same under 7. Some tools built on the old compiler still need 6, so check before upgrading. The editor on this page runs 5.9 in strict mode.

## Inference and annotation

TypeScript works out types from values. `let n = 4` is a `number`, and `const n = 4` is the narrower type `4`. Write types yourself where information enters: parameters, outside data and the public edges of a module.

@sort Which ones need you to write a type?
== buckets
Write it
Let it be inferred
== items
1 A function's parameters | Nothing tells the checker what callers will pass.
2 `const total = price * qty` | Both sides are known, so the result is too.
1 An empty array you'll fill later, `const queue = []` | Say what goes in, or checking is weak until something does.
2 The `user` in `users.map((user) => user.name)` | It comes from the type of the array.
1 The return value of an exported library function | It's a promise to callers, and a change inside shouldn't silently change it.
== why
An annotation that repeats what's already known is noise, and it can even widen a precise type.
@end

## any and unknown

@predict ts JSON.parse returns any. What happens?
const data = JSON.parse('{"count": "5"}');
const count: number = data.count;
console.log(count + 1);
== options
6
51
Type error: Type 'string' is not assignable to type 'number'.
== output
51
== why
`any` switches checking off, and it spreads: the value went into a `number` with no complaint. The text "5" plus 1 is "51".
@end

`unknown` also accepts anything, but lets you do nothing with it until you've checked what it is.

@code ts Turn any failure into a message
In a `catch`, the error is `unknown`: code can throw strings, objects or nothing useful. Write `messageOf(err)`: an `Error` gives its `message`, a string gives itself, and anything else gives `"Unknown error"`. Take `unknown`, not `any`.
== starter
function messageOf(err: any): string {
  return err.message;
}
== solution
function messageOf(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Unknown error";
}
== tests
check("an Error", messageOf(new Error("disk full")), "disk full");
check("a thrown string", messageOf("timeout"), "timeout");
check("a number", messageOf(404), "Unknown error");
check("null doesn't crash", messageOf(null), "Unknown error");
typeIs<Equal<Parameters<typeof messageOf>[0], unknown>>();
== wrong
function messageOf(err: unknown): string {
  return (err as Error).message ?? "Unknown error";
}
== hint
Check `err instanceof Error`, then `typeof err === "string"`.
== hint
Change the parameter type to `unknown`. The checker then refuses anything you haven't proved.
== why
`as Error` would compile too, and crash on `null`. A check is code that runs, and `as` isn't.
@end

@code ts Handle the missing one
Write `shout(list, index)`. It returns the item in capitals, or `"(none)"` when there's nothing there. The checker calls the item a `string` even when the index points past the end, so the handling is up to you.
== starter
function shout(list: string[], index: number): string {
  const item = list[index];
  return item.toUpperCase();
}
== solution
function shout(list: string[], index: number): string {
  return list[index]?.toUpperCase() ?? "(none)";
}
== tests
check("there", shout(["a", "b"], 1), "B");
check("past the end", shout(["a"], 5), "(none)");
check("negative", shout(["a"], -1), "(none)");
check("an empty string is still an item", shout([""], 0), "");
== wrong
function shout(list: string[], index: number): string {
  const item = list[index]!;
  return String(item).toUpperCase();
}
== wrong
function shout(list: string[], index: number): string {
  return list[index]?.toUpperCase() || "(none)";
}
== hint
Optional chaining `?.` stops at `undefined`, and `??` supplies the fallback.
== hint
Use `??`, not `||`. An empty string is a real item.
== why
The `!` in `list[index]!` means "trust me, it's there". It removes the warning and keeps the crash.
@end

@ask
? Should I turn `strict` on in an old project?
Yes, in steps. Turn on one check at a time, such as `noImplicitAny`, fix what it finds and commit. A long branch that fixes thousands of errors at once rarely gets merged.
? Can Node run TypeScript directly?
Yes. Recent versions strip the types and run the file, without checking anything, so run `tsc --noEmit` as well. Syntax that produces code, such as `enum`, doesn't work that way.
? What are `// @ts-ignore` and `// @ts-expect-error`?
Both silence the next line. `@ts-expect-error` complains once the error is gone, so it can't quietly stay behind. Prefer it, and say why in the comment.
@end

@card What does <code>noUncheckedIndexedAccess</code> change? :: <code>list[0]</code> gets type <code>T | undefined</code>, so you have to handle a missing item. <code>strict</code> doesn't include it.
@card <code>any</code> or <code>unknown</code>? :: <code>unknown</code> makes you check before use. <code>any</code> turns checking off and spreads.
