---
title: Classes, modules and other people's code
goal: Type a class, split types across files and use code that was written without them.
min: 35
needs: ts/generics, js/objects-classes, js/modules
---
@predict ts The checker is strict. What does it say about this class?
class Ticket {
  seat: string;
}
console.log(new Ticket().seat);
== options
undefined
Type error: Property 'seat' has no initializer and is not definitely assigned in the constructor.
Type error: Object is possibly 'undefined'.
== output
Type error: Property 'seat' has no initializer and is not definitely assigned in the constructor.
== why
The field promises a `string`, and every new ticket would hold `undefined`. The checker reads the constructor to make sure each field gets a value on every path.
@end

In a TypeScript class you declare each field with its type, above the constructor. A field with a starting value needs no annotation.

```ts
class Ticket {
  seat: string;          // must be assigned in the constructor
  note?: string;         // may stay empty
  scans = 0;             // inferred as number

  constructor(seat: string) {
    this.seat = seat;
  }
}
```

A class name is also a type. `Ticket` as a type means "an object with the shape of a ticket".

## Who may touch a member

TypeScript adds three words you can put before a member. `public` is the default. `private` allows use only inside the class, and `protected` also inside classes that extend it. A fourth, `readonly`, allows assignment only in the declaration or the constructor.

These words are checked and then erased. A name that starts with `#`, which you met in JavaScript, is different: it's enforced while the program runs.

@predict ts One field is private and one starts with #. What gets printed?
class Safe {
  private pin = 1234;
  #code = 9;
}
const safe = new Safe();
console.log(JSON.stringify(safe));
console.log(safe["pin"]);
== options
{}\nundefined
{"pin":1234}\n1234
Type error: Property 'pin' is private and only accessible within class 'Safe'.
== output
{"pin":1234}
1234
== why
`private` is a rule for the checker. In the running program `pin` is an ordinary property, so `JSON.stringify` includes it. Writing `safe.pin` would be refused, but the bracket form `safe["pin"]` is deliberately let through. `#code` appears nowhere.
@end

@walk ts What is left after the types are removed
== code
class Safe {
  private pin = 1234;
  #code = 9;
}
console.log(Object.keys(new Safe()));
== step 2
| expr~: «private» pin = 1234
| expr~: pin = 1234
The checker notes that only code inside `Safe` may write `.pin`. Then the word is deleted, and plain JavaScript is left.
== step 3
| expr~: #code = 9
`#` is JavaScript's own syntax, so nothing is removed. The engine that runs the program refuses access from outside.
== step 5
| ask: Which names will Object.keys list? :: pin | pin and #code | none
| out: [ "pin" ]
`pin` is a normal property and gets listed. For anything that must stay out of reach, such as a password or a token, use `#`.
@end

## implements and abstract

An interface describes what an object can do. `class Outbox implements Notifier` asks the checker to confirm that every `Outbox` fits `Notifier`. It copies nothing into the class: no members and no types. You still write each parameter's type yourself.

An `abstract class` is a half-finished parent. It can't be created with `new`, and a member marked `abstract` has a signature and no body, which each child must supply. Unlike an interface, it can also carry working code, and it exists at run time.

@code ts A notifier that keeps its own list
Make `Outbox` implement `Notifier`. `send` refuses empty text by returning `false`, otherwise records `"to: text"` and returns `true`. `history()` gives the records, and callers must not be able to change the list. Nothing but `send` and `history` should be reachable from outside.
== starter
interface Notifier {
  send(to: string, text: string): boolean;
}

class Outbox {
  lines = [];
  send(to, text) {
    return true;
  }
}
== solution
interface Notifier {
  send(to: string, text: string): boolean;
}

class Outbox implements Notifier {
  #lines: string[] = [];

  send(to: string, text: string): boolean {
    if (text === "") return false;
    this.#lines.push(`${to}: ${text}`);
    return true;
  }

  history(): readonly string[] {
    return this.#lines;
  }
}
== tests
const box = new Outbox();
const notifier: Notifier = box;
check("sends", notifier.send("Ana", "Table ready"), true);
check("refuses empty text", box.send("Ana", ""), false);
check("remembers only what was sent", box.history(), ["Ana: Table ready"]);
typeIs<Equal<keyof Outbox, "send" | "history">>();
const mistake = () => {
  // @ts-expect-error: the history is for reading
  box.history().push("fake");
};
== wrong
interface Notifier { send(to: string, text: string): boolean; }
class Outbox implements Notifier {
  lines: string[] = [];
  send(to: string, text: string) { if (!text) return false; this.lines.push(`${to}: ${text}`); return true; }
  history(): readonly string[] { return this.lines; }
}
== wrong
interface Notifier { send(to: string, text: string): boolean; }
class Outbox implements Notifier {
  #lines: string[] = [];
  send(to: string, text: string) { if (!text) return false; this.#lines.push(`${to}: ${text}`); return true; }
  history() { return this.#lines; }
}
== hint
`private` or `#` hides the list. Give it the type `string[]`.
== hint
The return type of `history` can be `readonly string[]`, an array type with no `push`.
== why
`keyof` lists only the public members, which is how the test checks that the list is hidden. `readonly string[]` stops a caller who keeps to the types. To stop everyone, return a copy: `[...this.#lines]`.
@end

@quiz Two classes each have one field, `value: number`, and nothing else. May an instance of one be passed where the other is expected?
+ Yes, because their shapes match | Right. Classes are compared by their members, like any object type.
- No, they were declared separately | That's how Java or C# would see it. TypeScript compares shapes.
- Only if one extends the other | No relationship is needed when the members match.
@end

The exception: once a class has a `private`, `protected` or `#` member, only that class and its children fit its type. Another class with a private member of the same name doesn't.

## Types across files

Types are exported and imported like values. Writing `import type` says that the line brings in types only, so it can be removed entirely.

```ts
// order.ts
export type Order = { id: string; total: number };
export function parseTotal(text: string): number { return Number(text); }

// app.ts
import type { Order } from "./order.ts";
import { parseTotal } from "./order.ts";
```

Code written in plain JavaScript has no types to import. A **declaration file**, ending in `.d.ts`, supplies them: it holds only descriptions, and the word `declare` means "this exists somewhere else".

Many packages ship their own declarations. For others, a community project publishes them as separate packages under `@types/`, such as `@types/express`. When there are none, you can write the little you use:

```ts
// shims.d.ts
declare module "old-slug-library" {
  export function slug(text: string): string;
}
```

@fill ts A script on the page sets APP_VERSION. Tell the checker it exists.
== code
Object.assign(globalThis, { APP_VERSION: "2.4" }); // stands in for that other script

[[declare]] const APP_VERSION: [[string]];
console.log("v" + APP_VERSION);
== output
v2.4
== why
`declare const` creates nothing. It tells the checker that a name exists and what type it has. Delete the first line and the program still passes the check, then fails with a `ReferenceError`, because a declaration adds no behaviour.
@end

## Syntax that leaves code behind

Nearly everything TypeScript adds can be deleted to leave working JavaScript. A few older features can't, because they **produce** code. The main ones are `enum`, a set of named constants, and **parameter properties**, where `constructor(private id: string)` declares a field and assigns it.

@predict ts This enum has two names. How many keys does the object have?
enum Size {
  Small,
  Large,
}
console.log(Object.keys(Size).length);
console.log(Size.Large, Size[0]);
== options
2\n1 Small
4\n1 Small
4\n2 undefined
== output
4
1 Small
== why
An `enum` becomes a real object. A numeric one maps names to numbers and numbers back to names: `Small`, `Large`, `0` and `1`. None of that is visible in the source, and it surprises anyone who loops over it.
@end

@sort What happens to each line when the types are stripped out?
== buckets
Deleted completely
Turns into running code
== items
1 `interface User { name: string }` | A description only.
2 `enum Role { Admin, Guest }` | Builds an object while the program runs.
1 `private total: number;` | The word `private` and the type go. A field declaration stays, as ordinary JavaScript.
2 `constructor(public id: string) {}` | The word `public` here means "also make a field and assign it".
1 `declare const VERSION: string;` | It describes something that's elsewhere.
1 `value as string` | The claim vanishes and `value` is left as it was.
== why
If removing a piece of syntax would change what the program does, it isn't only a type.
@end

This matters because some tools only strip types. `node app.ts` does: it deletes the type syntax and runs the rest, without checking anything and without reading your `tsconfig.json`. An `enum` or a parameter property makes it fail. So run `tsc --noEmit` to check, and turn on `erasableSyntaxOnly` to have the checker reject such syntax early.

@code ts Replace the enum
Rewrite `Status` without `enum`. `Status.Paid` must still work, its value should be the text `"paid"` (and likewise for the others), and the type `Status` must be the union of the three words.
== starter
enum Status {
  Placed,
  Paid,
  Shipped,
}

function next(status: Status): Status {
  if (status === Status.Placed) return Status.Paid;
  return Status.Shipped;
}
== solution
const Status = {
  Placed: "placed",
  Paid: "paid",
  Shipped: "shipped",
} as const;

type Status = (typeof Status)[keyof typeof Status];

function next(status: Status): Status {
  if (status === Status.Placed) return Status.Paid;
  return Status.Shipped;
}
== tests
typeIs<Equal<Status, "placed" | "paid" | "shipped">>();
check("by name", next(Status.Placed), "paid");
check("a plain word works too", next("paid"), "shipped");
check("three keys and no more", Object.keys(Status).length, 3);
== wrong
const Status = { Placed: "placed", Paid: "paid", Shipped: "shipped" };
type Status = string;
function next(status: Status): Status {
  if (status === Status.Placed) return Status.Paid;
  return Status.Shipped;
}
== hint
Make a `const` object with `as const`. A type and a value may share one name.
== hint
The type is "the value under any key": `(typeof Status)[keyof typeof Status]`.
== why
The object is ordinary JavaScript and the type is erased, so any tool can run it. A plain union, `type Status = "placed" | "paid" | "shipped"`, is enough when nothing needs the object.
@end

@why Why two kinds of syntax exist
One of TypeScript's stated design goals is to add types that can be removed, leaving JavaScript's behaviour alone. `enum` and parameter properties are early features that generate code, and taking them away now would break a great many programs. So they stay, and newer tooling lets you opt out.
@end

@deep Upgrading a project's compiler
Version 7 is the compiler rewritten in Go. Version 7.0 shipped without the programming interface that other tools used to call the old one, and 7.1 brought a new, different one. Some tools, among them parts of the linting and Angular toolchains, still require version 6. Before you upgrade, check which version range each of your tools accepts.
@end

@open A 40-file JavaScript project is in use, and you've been asked to move it to TypeScript. How do you go about it without stopping other work?
== model
I'd add TypeScript with `allowJs`, so old and new files build together, and get the build and tests passing before renaming anything. Then I'd rename files a few at a time, starting with the ones many others import, such as the data types and helpers. I'd install the `@types` packages we need and write small declarations for the rest. `strict` checks come on one at a time, fixing what each finds. Where I can't type something yet I'd use `unknown` or a commented `@ts-expect-error`, so it stays visible. Each step is a small pull request that leaves the program working, and the type check runs in CI so it can't slide back.
== rubric
- Moves in small steps that each leave the project working
- Lets JavaScript and TypeScript files live side by side
- Says what to do about libraries without types
- Tightens strictness gradually and keeps the check running automatically
@end

@ask
? Do I need classes to write TypeScript?
No. Plenty of codebases use functions and plain objects. Learn class typing because libraries and frameworks use it.
? `private` or `#`?
`#` if it must hold at run time. `private` if your team already uses it and you only want the checker's help. Don't mix both in one class without a reason.
? Where do I learn what a `.d.ts` should say for a big library?
Look for its own types or an `@types` package first. Writing declarations for a large library by hand is a long job that's usually already done.
@end

@card Is a TypeScript <code>private</code> field hidden at run time? :: No. It's an ordinary property. Only <code>#</code> names are enforced by JavaScript.
@card What does <code>implements</code> add to a class? :: Nothing. It only checks that the class fits the interface.
@card What does <code>declare</code> mean? :: This exists somewhere else, and here is its type. No code is produced.
