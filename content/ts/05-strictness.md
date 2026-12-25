---
title: Strict settings, any and unknown
goal: Set up the checker so it catches what you expect, and know what still gets past.
min: 28
needs: ts/unions
---
@predict ts The list is empty. The checker is strict. What happens?
const names: string[] = [];
const first = names[0];
console.log(typeof first);
== options
undefined
string
Type error: 'first' is possibly 'undefined'.
== output
undefined
== why
The checker says `first` is a `string`, and it isn't one. Reading past the end of an array is allowed even in strict mode. One extra setting closes that gap, and you'll meet it below.
@end

How hard the checker looks is up to the project. The settings live in a file called `tsconfig.json`, next to your code. A sensible start for a script or server:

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

`noEmit` means "only check", for when another tool turns your files into JavaScript. `module` says how `import` lines work, here as Node does it. `types` lists the packages whose global names you want known, such as Node's `process`. `include` says which folder to check.

## What strict turns on

`strict` is one switch for a family of checks.

@rule The checks you'll meet most
| Setting | What it refuses |
|---|---|
| `strictNullChecks` | using a value that may be `null` or `undefined` as if it can't be |
| `noImplicitAny` | a parameter or variable whose type would become `any` without you saying so |
| `strictFunctionTypes` | passing a callback that handles fewer kinds of input than it will be given |
| `strictPropertyInitialization` | a class field with a type and no value by the end of the constructor |
| `useUnknownInCatchVariables` | using `e` in `catch (e)` before checking what it is |

`noUncheckedIndexedAccess` is **not** part of `strict`. With it on, `names[0]` has type `string | undefined`.
@end

To see `strictFunctionTypes`, say a button will call your handler with `string | number`. A handler that only accepts `string` is refused, since one day it'll get a number.

@why Why these are settings at all
TypeScript has to be something a JavaScript project can adopt a piece at a time. A large codebase that turned on every check on day one would face thousands of errors, so each check can be enabled when you're ready for it.

New projects don't have that problem, which is why the defaults have moved. Since TypeScript 6, `strict` is on unless you turn it off.
@end

@quiz What else changed with TypeScript 6 and 7?
- `any` was removed from the language | It's still there. The settings changed, and the types didn't.
+ `types` now starts as an empty list, so you name global packages such as `node` yourself | Right. Before, every installed type package was pulled in.
- Types are now checked while the program runs | They're still removed before the code runs.
@end

Version 6 also marked old options such as `baseUrl` and `target: es5` as deprecated, meaning "on the way out". Version 7 is the compiler rewritten in the Go language, which makes it much faster, and those old options are now errors. The editor on this page runs 5.9 in strict mode.

## any switches the checker off

A value of type `any` may be used in any way and put into any place, with no complaint. Worse, what you get from it is `any` too, or whatever type you claim.

@walk ts How one any reaches your arithmetic
== code
const data = JSON.parse('{"count": "5"}');
const raw = data.count;
const count: number = raw;
console.log(count + 1);
== step 1
| data: type = any
`JSON.parse` can return anything, and it's declared to give back `any`.
== step 2
| raw: type = any
A property of an `any` is `any`. The doubt has spread to a second name.
== step 3
| ask: Will the checker refuse to put raw into a number? :: no, any goes anywhere | yes, it might be text
| count: type = number
`any` is accepted into a `number`. From here on the checker is sure it has a number.
== step 4
| out: 51
At run time `count` holds the text `"5"`, and `+` joins it with 1.
@end

@spot ts The checker is happy, and `total.toFixed` crashes when it runs. Where did the checking stop?
== code
const reply = '{"price":"9"}';  ~~ A text constant. Nothing wrong here.
function read(text: string): any {  //!!
  return JSON.parse(text);  ~~ Parsing is fine. What matters is the type it's allowed to leave as.
}
const total: number = read(reply).price;  ~~ The crash shows up from here, because any was accepted.
console.log(total.toFixed(2));  ~~ A correct line for a real number.
== why
The return type `any` sends unchecked data to every caller. Declare it `unknown` and each caller has to look before using it.
@end

## unknown makes you look first

`unknown` also accepts every value. The difference is on the way out: you can't call it, read from it or use it as a more specific type until a test has narrowed it. Use it for anything you haven't checked.

Two types look like "some object" and aren't what people expect. `{}` means any value except `null` and `undefined`, so `5` and `"tea"` fit. `object` means a non-primitive value, but the checker won't let you read the properties you put in it. For an object with unknown contents, write `Record<string, unknown>`.

@code ts Turn any failure into a message
In a `catch`, the value is `unknown`, because code can throw strings, objects or nothing useful. Write `messageOf(err)`: an `Error` gives its `message`, a string gives itself, and anything else gives `"Unknown error"`. Take `unknown`, not `any`.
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
`as Error` compiles too, and crashes on `null`. A test is code that runs. `as` isn't.
@end

## Two ways to silence it

`value as T` tells the checker "treat this as a `T`". `value!` says "this isn't `null` or `undefined`". Both are removed with the other types, so neither checks or converts anything.

The checker does stop an `as` that's plainly impossible, such as `"5" as number`. Going through `unknown` gets round even that.

@predict ts A conversion, apparently.
const typed = "5" as unknown as number;
console.log(typed + 1);
console.log(typeof typed);
== options
6\nnumber
51\nstring
51\nnumber
== output
51
string
== why
`as` changed what the checker believes and left the value alone. To convert, call `Number(...)`, which runs.
@end

@code ts Handle the missing one
Write `shout(list, index)`. It returns the item in capitals, or `"(none)"` when there's nothing there. The checker calls the item a `string` even past the end, so the handling is up to you.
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
`?.` stops at `undefined`, and `??` supplies the fallback.
== hint
Use `??`, not `||`. An empty string is a real item.
== why
The `!` removes a warning and keeps the crash. Here there wasn't even a warning, so only your own care stood between the caller and a `TypeError`.
@end

## Silencing one line, and old projects

`// @ts-expect-error` hides the error on the next line, and complains once there's no error there any more, so it can't be forgotten. `// @ts-ignore` hides and never complains. Prefer the first, and write the reason after it.

For a project that was written without strict mode, turn on one setting, such as `noImplicitAny`, fix what it finds, commit, then turn on the next.

@sort With `strict` on and nothing else, will the checker complain?
== buckets
It complains
It stays quiet
== items
1 `function add(a, b) { return a + b; }` | The parameters would be `any` without you saying so.
2 `const n: number = JSON.parse(text);` | `any` was declared by the parser, so it's not implicit.
2 `list[99].toUpperCase()` on a `string[]` | Index reads are trusted unless `noUncheckedIndexedAccess` is on.
1 `e.message` inside `catch (e)` | `e` is `unknown`.
2 `value!.length` where `value` may be `null` | You told it not to worry.
1 `user.name` where `user` may be `undefined` | That's `strictNullChecks`.
== why
The quiet ones are where bugs hide in a strict project: `any` that came from a library, index reads, and places where someone wrote `!` or `as`.
@end

@ask
? Should a new project turn on `noUncheckedIndexedAccess`?
It's worth it. You'll write a few more checks, and they're the ones that would have crashed.
? Is `any` ever right?
Now and then, for a short time while moving old code over, or in a type helper that truly accepts anything. Keep it in as small a place as you can, and give the result a real type before it leaves.
? Can Node run a `.ts` file directly?
Recent versions remove the types and run it, without checking anything. Run `tsc --noEmit` as well. Lesson 11 has the details.
@end

@card <code>any</code> or <code>unknown</code>? :: <code>unknown</code> must be narrowed before use. <code>any</code> turns checking off and spreads.
@card What does <code>noUncheckedIndexedAccess</code> change, and is it part of <code>strict</code>? :: <code>list[0]</code> gets <code>T | undefined</code>. It isn't part of <code>strict</code>.
@card What do <code>as</code> and <code>!</code> do when the program runs? :: Nothing. They're removed, so they check and convert nothing.
@card Why prefer <code>@ts-expect-error</code> to <code>@ts-ignore</code>? :: It complains when the error is gone, so it can't stay behind unnoticed.
