---
title: Strict settings, any and unknown
goal: Set up the checker so it catches what you expect, and know what still gets past.
min: 20
v: 2
needs: ts/unions
---
A guest list app reads the first name from a list that's still empty. The checker runs in strict mode. Watch what it lets through.

@predict ts What happens?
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

@pic What the checker believes, and what's there
<svg viewBox="0 0 460 150">
  <rect class="dash" x="10" y="34" width="130" height="64" rx="10"/>
  <text x="75" y="24">the list</text>
  <text class="soft" x="75" y="72">empty</text>
  <path d="M146 66h56"/>
  <path class="solid" d="M202 59l12 7-12 7z"/>
  <text class="code" x="180" y="50">[0]</text>
  <rect class="main" x="230" y="20" width="220" height="50" rx="10"/>
  <text x="340" y="51">checker: a string</text>
  <rect class="bad" x="230" y="84" width="220" height="50" rx="10"/>
  <text x="340" y="115">really: undefined</text>
</svg>
== alt
Reading position 0 of an empty list. The checker believes it gets a string, but the value is undefined.
@end

## The project's settings

How hard the checker looks is up to the project. The settings live in a file called `tsconfig.json`, next to your code. The program that reads it, checks your files and turns them into JavaScript is `tsc`, the TypeScript **compiler**.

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

| Line | What it does |
|---|---|
| `module` | how `import` lines work, here as Node does it |
| `types` | which packages' global names are known, such as Node's `process` |
| `noEmit` | only check, another tool makes the JavaScript |
| `include` | which folder to check |

@word ~compiler :: The program that checks your TypeScript and turns it into JavaScript, such as `tsc`.

### What strict turns on

`strict` is one switch for a family of checks. These are the ones you'll meet.

@rule Checks inside strict
| Setting | What it refuses |
|---|---|
| `strictNullChecks` | using a value that may be `null` or `undefined` |
| `noImplicitAny` | a type that would become `any` without you saying so |
| `strictFunctionTypes` | a callback that handles fewer kinds of input than it gets |
| `strictPropertyInitialization` | a class field left without a value |
| `useUnknownInCatchVariables` | using `e` in `catch (e)` unchecked |
@end

`noUncheckedIndexedAccess` is **not** one of them. With it on, `names[0]` has type `string | undefined`.

@quiz What changed with TypeScript 6 and 7?
- `any` was removed from the language | It's still there. The settings changed, and the types didn't.
+ `strict` is now on unless you turn it off | Right. Since 6, new projects start strict.
+ `types` starts as an empty list, so you name packages such as `node` yourself | Right. Before, every installed type package was pulled in.
- Types are now checked while the program runs | They're still removed before the code runs.
@end

## any switches the checker off

A value of type `any` may be used in any way and put into any place, with no complaint. What you get from it is `any` too, or whatever type you claim.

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
| ask: May raw go into a number? :: yes, any goes anywhere | no, it might be text
| count: type = number
From here on the checker is sure it has a number.
== step 4
| out: 51
At run time `count` holds the text `"5"`, and `+` joins it with 1.
@end

@word ~any :: The type that switches checking off for a value.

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

`unknown` also accepts every value. The difference is on the way out: you can't call it, read from it or use it as a more specific type until a test has narrowed it.

@pic Both let anything in
<svg viewBox="0 0 460 180">
  <rect class="bad" x="10" y="14" width="120" height="50" rx="10"/>
  <text class="code" x="70" y="45">any</text>
  <path d="M136 39h196"/>
  <path class="solid" d="M332 32l12 7-12 7z"/>
  <text class="soft" x="232" y="26">no questions asked</text>
  <rect class="main" x="350" y="14" width="100" height="50" rx="10"/>
  <text x="400" y="45">use it</text>
  <rect class="good" x="10" y="108" width="120" height="50" rx="10"/>
  <text class="code" x="70" y="139">unknown</text>
  <path d="M136 133h36"/>
  <path class="solid" d="M172 126l12 7-12 7z"/>
  <rect class="mark" x="190" y="100" width="100" height="66" rx="10"/>
  <text x="240" y="128">a test</text>
  <text class="soft" x="240" y="150">typeof</text>
  <path d="M296 133h36"/>
  <path class="solid" d="M332 126l12 7-12 7z"/>
  <rect class="main" x="350" y="108" width="100" height="50" rx="10"/>
  <text x="400" y="139">use it</text>
</svg>
== alt
A value of type any goes straight to being used. A value of type unknown has to pass a test first.
@end

Use it for anything you haven't checked. In a `catch`, the value is `unknown`, because code can throw strings, objects or nothing useful.

@code ts Turn any failure into a message
Write `messageOf(err)`: an `Error` gives its `message`, a string gives itself, and anything else gives `"Unknown error"`. Take `unknown`, not `any`.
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
`as Error` compiles too, and crashes on `null`. A test is code that runs, and `as` isn't.
@end

## Two ways to silence it

`value as T` tells the checker "treat this as a `T`". `value!` says "this isn't `null` or `undefined`". Both are removed with the other types, so neither checks or converts anything.

@anatomy ts A claim, not a test
const port = input as number;
const box = list[0]!;
== part as number :: Type assertion | You claim the type. Nothing looks.
== part ! :: Non-null assertion | You claim it isn't empty. Nothing looks.
@end

An `as` that's plainly impossible, such as `"5" as number`, is refused. Going through `unknown` first gets round even that.

@predict ts A conversion, apparently. What prints?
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

@word type assertion, assertions :: Writing `as` to claim a type, without any check.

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

## Old projects, and what stays quiet

For a project written without strict mode, don't turn everything on at once.

@pic One setting at a time
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="25" width="126" height="50" rx="10"/>
  <text x="73" y="56">turn one on</text>
  <path d="M142 50h16"/>
  <path class="solid" d="M158 43l12 7-12 7z"/>
  <rect class="mark" x="176" y="25" width="108" height="50" rx="10"/>
  <text x="230" y="56">fix errors</text>
  <path d="M290 50h16"/>
  <path class="solid" d="M306 43l12 7-12 7z"/>
  <rect class="good" x="324" y="25" width="126" height="50" rx="10"/>
  <text x="387" y="56">commit</text>
</svg>
== alt
Turn on one setting, fix what it finds, commit, then start again with the next setting.
@end

To hide the error on one line, write `// @ts-expect-error` above it. It complains once there's no error there any more, so it can't be forgotten. `// @ts-ignore` hides and never complains. Prefer the first, with the reason after it.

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

@deep Object types that look alike, and old options
`{}` means any value except `null` and `undefined`, so `5` and `"tea"` fit. `object` means any value that isn't a primitive. For an object with unknown contents, write `Record<string, unknown>`.

TypeScript 6 marked old options such as `baseUrl` and `target: es5` as on the way out. TypeScript 7, the compiler rewritten in the Go language and much faster, turns them into errors. The editor on this site runs 5.9 in strict mode.
@end

@ask
? What's the difference between `any` and `unknown`?
Both accept every value. `any` then lets you do anything and spreads to whatever you take from it. `unknown` lets you do nothing until a test has narrowed it.
? Should a new project turn on `noUncheckedIndexedAccess`?
It's worth it. You'll write a few more checks, and they're the ones that would have crashed.
? Is `any` ever right?
Now and then, for a short time while moving old code over. Keep it in as small a place as you can, and give the result a real type before it leaves.
@end

@card <code>any</code> or <code>unknown</code>? :: <code>unknown</code> must be narrowed before use. <code>any</code> turns checking off and spreads.
@card Is <code>noUncheckedIndexedAccess</code> part of <code>strict</code>? :: No. With it on, <code>list[0]</code> has type <code>T | undefined</code>.
@card What do <code>as</code> and <code>!</code> do when the program runs? :: Nothing. They're removed, so they check and convert nothing.
@card Why prefer <code>@ts-expect-error</code> to <code>@ts-ignore</code>? :: It complains when the error is gone, so it can't stay behind unnoticed.
