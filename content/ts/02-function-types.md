---
title: Typing functions
goal: Describe what goes into a function and what comes out.
min: 25
needs: ts/types
---
@predict ts JavaScript would accept this call. What does TypeScript do?
function ticket(name: string, seat: number): string {
  return `${name}, seat ${seat}`;
}
console.log(ticket("Asha"));
== options
Asha, seat undefined
Type error: Expected 2 arguments, but got 1.
Asha, seat 0
== output
Type error: Expected 2 arguments, but got 1.
== why
JavaScript fills a missing argument with `undefined` and carries on. TypeScript counts the arguments, because a function that declares two parameters was written to use two.
@end

A function has two sides, and you can type both.

```ts
function ticket(name: string, seat: number): string {
  return `${name}, seat ${seat}`;
}
```

`name: string` and `seat: number` are **parameter types**. The `: string` after the closing bracket is the **return type**. The checker tests every call against the parameters, and every `return` against the return type.

You can leave the return type out, and it's inferred from the `return` lines. Parameters are different: nothing inside the function tells the checker what callers will send, so an unannotated parameter is an error under the settings this editor uses.

Writing the return type anyway is worth it when other files call the function. A mistake inside it is then reported inside it, and not at twenty call sites.

## Arguments that may be missing

@rule Which calls are allowed
| Parameter | A caller may | Inside the function its type is |
|---|---|---|
| `x: number` | only pass a number | `number` |
| `x?: number` | leave it out | `number \| undefined` |
| `x = 10` | leave it out, or pass `undefined` | `number` |
| `...x: number[]` | pass any count, including none | `number[]` |

Optional parameters (`?`) go after the required ones. Too few arguments and too many are both errors.
@end

A parameter with a default takes its type from the default, so `x = 10` needs no annotation. When a function takes one object and pulls it apart, the type goes after the whole pattern:

```ts
function banner({ title, width = 20 }: { title: string; width?: number }) {
  return title.padEnd(width, ".");
}
```

Writing `{ title: string }` straight inside the braces would mean something else in JavaScript: "take `title` and call it `string`".

@predict ts The second parameter is optional. What happens?
function greet(name: string, title?: string): string {
  return `${title.toUpperCase()} ${name}`;
}
console.log(greet("Rao", "Dr"));
== options
DR Rao
Type error: 'title' is possibly 'undefined'.
== output
Type error: 'title' is possibly 'undefined'.
== why
The one call here passes a title, but the checker checks the function against **every** call it allows, including `greet("Rao")`. Write `title?.toUpperCase() ?? ""`, or give the parameter a default with `title = ""`.
== step 1
| name: type = string
| title: type = string | undefined
The `?` adds `undefined` to the type of `title` inside the function.
== step 2
| error = 'title' is possibly 'undefined'.
`toUpperCase` exists on `string` and not on `undefined`. Line 4 makes no difference.
@end

## Functions as values

You pass functions to other functions all the time: to `map`, to `filter`, to a click handler. Their types are written with an arrow.

```ts
type Pricer = (nights: number) => number;

const weekend: Pricer = (nights) => nights * 90;
```

Read `(nights: number) => number` as "takes a number, gives a number". The name `nights` is only a label for the reader. Notice that `weekend` doesn't annotate `nights`: the checker already knows the function has to be a `Pricer`, so it fills the type in. That's **contextual typing**, and it's why callbacks to `map` rarely need annotations.

There's also a type called `Function`. Avoid it. It accepts any function, with any parameters, and calling one gives back `any`, the type that switches checking off.

@fill ts Give this function type a name, so both functions can use it.
== code
type Rule = (text: [[string]]) => [[boolean]];

const filled: Rule = (text) => text.length > 0;
const short: Rule = (text) => text.length < 6;
console.log(filled("tea"), short("lemonade"));
== output
true false
== why
A rule takes text and answers yes or no. Once `filled` is declared as a `Rule`, its parameter needs no annotation.
@end

@code ts Type applyTwice
`applyTwice(step, start)` runs `step` on `start`, then runs it again on the result. It works on numbers. Replace both uses of `Function` and `any` with real types.
== starter
function applyTwice(step: Function, start: any): any {
  return step(step(start));
}
== solution
function applyTwice(step: (n: number) => number, start: number): number {
  return step(step(start));
}
== tests
check("doubling twice", applyTwice((n) => n * 2, 5), 20);
check("adding twice", applyTwice((n) => n + 3, 0), 6);
typeIs<Equal<ReturnType<typeof applyTwice>, number>>();
const mistakes = () => {
  // @ts-expect-error: the step must give back a number
  applyTwice((n) => `${n}`, 1);
  // @ts-expect-error: start must be a number
  applyTwice((n) => n, "1");
};
== wrong
function applyTwice(step: (n: any) => any, start: number): number {
  return step(step(start));
}
== hint
The type of `step` is written with an arrow: parameters, `=>`, result.
== hint
`step` receives a number and gives a number, because its result is fed back into it.
== why
The result of the first run becomes the input of the second, so input and output have to be the same type. The arrow type says exactly that.
@end

## When the result doesn't matter: void

A function that returns nothing useful has the return type `void`. It behaves in two ways, and the difference surprises people.

@walk ts The same word, two behaviours
== code
function log(msg: string): void {
  // return msg.length;
}
const list: number[] = [];
type Visit = (n: number) => void;
const save: Visit = (n) => list.push(n);
[4, 7].forEach(save);
console.log(list);
== step 1
| promise = log gives back nothing to use
You wrote `: void` on this function yourself.
== step 2
| if uncommented = Type 'number' is not assignable to type 'void'.
So returning a number inside it is refused, which is why that line is commented out. You'd be handing back something you said you wouldn't.
== step 5
| Visit = takes a number, caller ignores the result
Here `void` is part of a **function type**. It describes what the caller will do with the result: nothing.
== step 6
| ask: push returns the new length, a number. Is save allowed as a Visit? :: yes, the caller ignores the number | no, a void function can't return anything
`save` returns a number, and that's accepted. Whoever calls a `Visit` has promised not to use what comes back.
== step 7 8
| list = [4, 7]
| out: [ 4, 7 ]
`forEach` expects exactly this kind of callback. If `void` demanded "returns nothing", you couldn't write `n => list.push(n)`.
@end

@quiz A parameter has the type `onSave: () => void`. Which arguments are accepted?
+ `() => 42` | The caller of `onSave` throws the result away, so returning something does no harm.
+ `() => {}` | Returns nothing, which is the plain case.
- `(id: number) => {}` | The caller of `onSave` passes no arguments, so `id` would never arrive.
+ `async () => {}` | Accepted, because a promise is a result that gets ignored too. Nobody waits for it, so a failure inside goes unhandled.
@end

`void` isn't another name for `undefined`. `undefined` is one particular value you may look at. `void` says "whatever is here, don't use it".

There's one more return type for functions that never come back, because they always throw: `never`.

```ts
function fail(reason: string): never {
  throw new Error(reason);
}
```

## Callbacks may take less

`[1, 2].map((n) => n * 2)` works, although `map` passes three arguments: the item, the index and the whole array. A function with **fewer** parameters is accepted where one with more is expected. The extra arguments arrive and are ignored.

@why Why shorter callbacks are fine
JavaScript has always ignored extra arguments, and nearly every program relies on it. A checker that demanded `(n, index, array) => ...` every time would reject ordinary, working code.

The other direction is dangerous and is refused. A callback that needs two values, called with one, would find `undefined` in the second.
@end

This changes how you write a callback **type**. A `?` on a callback parameter doesn't mean "you may ignore it". Everyone may already ignore it. It means "I might call you without it".

@spot ts `each` always passes the index, yet the checker refuses the callback at the bottom. Which line is wrong?
== code
type Visit = (item: string, index?: number) => void; //!!
function each(list: string[], visit: Visit) {  ~~ Takes the list and a callback of that type.
  list.forEach((item, i) => visit(item, i));  ~~ It does pass an index, every time.
}
each(["a"], (item, index) => console.log(index.toFixed(0)));  ~~ The error appears here, but the callback is reasonable.
== why
The `?` tells every callback that `index` may be `undefined`, so `index.toFixed` is refused. Since `each` always passes it, write `index: number`. A caller who doesn't care still writes `(item) => ...`.
@end

@code ts Build a validator
`makeValidator(rules)` takes a list of rules and returns a **function**. That function takes text and returns the `message` of every rule the text fails, in order. A rule has a `test`, which answers whether text passes, and a `message`.

Type it so that a caller of the returned function gets `string[]`, and a wrong call is refused.
== starter
type Rule = { test: Function; message: string };

function makeValidator(rules: Rule[]) {
  return (value: any) => rules;
}
== solution
type Rule = { test: (value: string) => boolean; message: string };

function makeValidator(rules: Rule[]): (value: string) => string[] {
  return (value) => rules.filter((r) => !r.test(value)).map((r) => r.message);
}
== tests
const check1 = makeValidator([
  { test: (v) => v.length >= 8, message: "too short" },
  { test: (v) => /[0-9]/.test(v), message: "needs a digit" },
]);
check("fails both", check1("abc"), ["too short", "needs a digit"]);
check("fails one", check1("abcdefgh"), ["needs a digit"]);
check("passes", check1("abcdefg1"), []);
check("no rules", makeValidator([])("x"), []);
typeIs<Equal<ReturnType<typeof check1>, string[]>>();
typeIs<Equal<Parameters<typeof check1>, [value: string]>>();
const mistake = () => {
  // @ts-expect-error: rules answer true or false
  makeValidator([{ test: (v) => v.length, message: "x" }]);
};
== wrong
type Rule = { test: (value: string) => unknown; message: string };
function makeValidator(rules: Rule[]) {
  return (value: string) => rules.filter((r) => !r.test(value)).map((r) => r.message);
}
== wrong
type Rule = { test: (value: string) => boolean; message: string };
function makeValidator(rules: Rule[]) {
  return (value: string) => rules.filter((r) => r.test(value)).map((r) => r.message);
}
== hint
Start with `Rule`: `test` takes a string and returns a boolean.
== hint
The return type of `makeValidator` is itself a function type: `(value: string) => string[]`.
== hint
Inside, return an arrow function that uses `filter` to keep the failed rules, then `map` to take their messages.
== why
The return type is a function type, so the checker knows what you get back without looking inside. The rule callbacks you pass in need no annotations: the `Rule` type supplies them.
@end

@ask
? Should every function have a return type?
No. For a small local arrow the inferred type is fine. Write it on functions that other files use, and on long ones with several `return` lines, so the checker points at the line that breaks the promise.
? When is `never` useful besides throwing?
It's the type with no values at all. The lesson on unions uses it to make the checker find cases you forgot.
? Can one function accept either a string or a number?
Yes, with `value: string | number`. Using it safely means finding out which one arrived, and that's also in the unions lesson.
@end

@card What type does <code>x?: number</code> have inside the function? :: <code>number | undefined</code>.
@card Why may <code>n =&gt; list.push(n)</code> be passed where <code>(n) =&gt; void</code> is expected? :: A <code>void</code> callback type means the caller ignores the result, so returning something is harmless.
@card Should a callback parameter be optional so callers can ignore it? :: No. Callers may always take fewer parameters. Use <code>?</code> only when you really call without it.
