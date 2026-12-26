---
title: Typing functions
goal: Describe what goes into a function and what comes out.
min: 20
v: 2
needs: ts/types
---
A concert app prints a line on each ticket. One day a call forgets the seat number, and JavaScript prints the ticket anyway.

@see js A missing argument goes unnoticed
function ticket(name, seat) {
  return name + ", seat " + seat;
}
console.log(ticket("Asha"));
== output
Asha, seat undefined
@end

@predict ts The same function with types. What happens?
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
JavaScript fills a missing argument with `undefined` and carries on. The type checker counts the arguments, because a function with two parameters was written to use two.
@end

## Two sides to type

A function takes values in and gives a value back. You can type both.

@anatomy ts Parameters and result
function ticket(name: string, seat: number): string {}
== part name: string :: Parameter type | What callers must pass first.
== part seat: number :: Parameter type | What they must pass second.
== part : string #2 :: Return type | What the function gives back.
@end

@word parameter type, parameter types :: The type written after a parameter, which every call is checked against.
@word return type, return types :: The type of what a function gives back, written after the parameter list.

### You must type the parameters

Nothing inside a function says what callers will send. So a parameter without a type is an error under the settings this editor uses.

The return type is different. Leave it out and it's inferred from the `return` lines. Still, write it when other files call the function. A mistake inside is then reported inside, and not at twenty call sites.

@fill ts Type both parameters and the result.
== code
function total(price: [[number]], currency: [[string]]): [[string]] {
  return currency + price.toFixed(2);
}
console.log(total(4.5, "€"));
== output
€4.50
== why
`toFixed` belongs to numbers, so `price` is a `number`. The function glues text together, so the result is a `string`.
@end

## Arguments that may be missing

Sometimes a caller should be allowed to leave something out. Add `?` after the name, or give a default value.

@rule What each kind of parameter allows
| Parameter | A caller may | Inside, its type is |
|---|---|---|
| `x: number` | only pass a number | `number` |
| `x?: number` | leave it out | `number \| undefined` |
| `x = 10` | leave it out, or pass `undefined` | `number` |
| `...x: number[]` | pass any count, even none | `number[]` |
@end

Optional parameters go after the required ones. A default gives the parameter its type, so `x = 10` needs no annotation.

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
This one call passes a title, but the function is checked against **every** call it allows, including `greet("Rao")`. Write `title?.toUpperCase() ?? ""`, or give the parameter a default with `title = ""`.
== step 1
| name: type = string
| title: type = string | undefined
The `?` adds `undefined` to the type of `title` inside the function.
== step 2
| error = 'title' is possibly 'undefined'.
`toUpperCase` exists on a `string` and not on `undefined`. What the last line passes makes no difference.
@end

### One object, pulled apart

Many functions take one object and destructure it. The type goes after the whole pattern:

```ts
function banner({ title, width = 20 }: { title: string; width?: number }) {
  return title.padEnd(width, ".");
}
```

Don't write the types inside the braces. There, `{ title: string }` already means something in JavaScript: take `title` and call it `string`.

## Functions as values

You pass functions around all the time: to `map`, to `filter`, to a click handler. A function has a type too, written with an arrow.

@anatomy ts A function type
type Pricer = (nights: number) => number;
== part Pricer :: A name | So the type can be used again.
== part (nights: number) :: What it takes | The name `nights` is only a label for readers.
== part number #2 :: What it gives back | After the arrow.
@end

### The checker fills in callbacks

Once it's known that a function has to be a `Pricer`, you don't annotate its parameters. This is **contextual typing**, and it's why callbacks to `map` rarely need types.

```ts
const weekend: Pricer = (nights) => nights * 90;
```

There's also a type called `Function`. Avoid it. It accepts any function with any parameters, and what you get from calling one is `any`, a type that switches checking off.

@word contextual typing :: The checker working out a callback's parameter types from the place where the callback is put.

@code ts Type applyTwice
`applyTwice(step, start)` runs `step` on `start`, then runs it again on the result. It works on numbers. Replace `Function` and both uses of `any` with real types.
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
The result of the first run is the input of the second, so both have to be the same type. The arrow type says that.
@end

### A callback may take less

`[1, 2].map((n) => n * 2)` works, although `map` passes three arguments. A function with **fewer** parameters is accepted where one with more is expected.

@pic map passes three, this callback takes one
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="14" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="42">item</text>
  <rect class="box" x="10" y="68" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="96">index</text>
  <rect class="box" x="10" y="122" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="150">the array</text>
  <rect class="main" x="270" y="14" width="180" height="44" rx="8"/>
  <text class="code" x="360" y="42">(n) => n * 2</text>
  <path d="M156 36h98"/>
  <path class="solid" d="M254 29l12 7-12 7z"/>
  <text class="soft" x="360" y="96">the other two arrive</text>
  <text class="soft" x="360" y="120">and are ignored</text>
</svg>
== alt
map hands over the item, the index and the whole array. The callback has one parameter, so it receives the item and ignores the rest.
@end

So a `?` on a callback's parameter doesn't mean "you may ignore it". Everyone may already ignore it. It means "I might call you without it".

@spot ts `each` always passes the index to `visit`, yet the last line is refused. Which line is wrong?
== code
type Visit = (item: string, index?: number) => void; //!!
function each(list: string[], visit: Visit) {  ~~ Takes the list and a callback of that type.
  list.forEach((item, i) => visit(item, i));  ~~ It does pass an index, every time.
}
each(["a"], (item, index) => console.log(index.toFixed(0)));  ~~ The error appears here, but the callback is reasonable.
== why
The `?` tells every callback that `index` may be `undefined`, so `index.toFixed` is refused. Since `each` always passes it, write `index: number`. A caller who doesn't care still writes `(item) => ...`.
@end

## When nobody reads the result

A function that gives back nothing useful has the return type `void`. The word behaves in two ways, and the difference surprises people.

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
| log = gives back nothing to use
You wrote `: void` on this function yourself.
== step 2
| if it returned = Type 'number' is not assignable to type 'void'.
So returning a number inside it is refused, which is why that line is commented out.
== step 5
| Visit = takes a number, the caller ignores the result
Here `void` is part of a **function type**. It describes what the caller will do with the result: nothing.
== step 6
| ask: push gives back a number. Is save accepted as a Visit? :: yes, the caller ignores the number | no, a void function can't return anything
`save` returns a number and that's fine. Whoever calls a `Visit` has promised not to use it.
== step 7 8
| list = [4, 7]
| out: [ 4, 7 ]
`forEach` expects this kind of callback. If `void` demanded "returns nothing", `(n) => list.push(n)` would be refused.
@end

@quiz A parameter has the type `onSave: () => void`. Which arguments are accepted?
+ `() => 42` | The caller of `onSave` throws the result away, so returning something does no harm.
+ `() => {}` | Returns nothing, which is the plain case.
- `(id: number) => {}` | The caller of `onSave` passes no arguments, so `id` would never arrive.
+ `async () => {}` | A promise is a result that gets ignored too. Nobody waits for it, so a failure inside goes unhandled.
@end

### A function that never returns

One more return type is for a function that can't finish normally, such as one that always throws. It's `never`.

```ts
function fail(reason: string): never {
  throw new Error(reason);
}
```

## On your own

A sign-up form needs to check a password against several rules, and show a message for each rule that fails. You'll write the function that builds such a checker.

@pic A checker built from rules
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="72" width="100" height="46" rx="8"/>
  <text class="code" x="60" y="100">"abc"</text>
  <path d="M116 95h40"/>
  <path class="solid" d="M156 88l12 7-12 7z"/>
  <rect class="main" x="174" y="20" width="130" height="150" rx="12"/>
  <text x="239" y="55">length 8?</text>
  <text x="239" y="100">has a digit?</text>
  <text x="239" y="145">more rules</text>
  <path d="M310 95h34"/>
  <path class="solid" d="M344 88l12 7-12 7z"/>
  <rect class="mark" x="362" y="40" width="88" height="110" rx="8"/>
  <text x="406" y="86">failed</text>
  <text x="406" y="110">messages</text>
</svg>
== alt
A text goes into the checker, is tested against every rule, and out come the messages of the rules it failed.
@end

@code ts Build a validator
`makeValidator(rules)` takes an array of rules and returns a **function**. That function takes text and returns the `message` of every rule the text fails, in order. A rule's `test` answers whether text passes.

Type it so that callers get `string[]`, and a wrong rule is refused.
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
Start with `Rule`: `test` takes a string and gives a boolean.
== hint
The return type of `makeValidator` is itself a function type: `(value: string) => string[]`.
== hint
Inside, return an arrow function that uses `filter` to keep the failed rules, then `map` to take their messages.
== why
The return type is a function type, so callers know what they get without looking inside. The rule callbacks need no annotations, because `Rule` supplies them.
@end

@ask
? Should every function have a return type?
No. For a small local arrow the inferred type is fine. Write it on functions that other files use, and on long ones with several `return` lines, so the error points at the line that breaks the promise.
? What's the difference between `void` and `undefined`?
`undefined` is a value you can look at. `void` as a result type says "don't use whatever is here".
? Can a parameter accept either a string or a number?
Yes, with `value: string | number`. Using it safely means finding out which one arrived, and the lesson on unions covers that.
@end

@card What type does <code>x?: number</code> have inside the function? :: <code>number | undefined</code>.
@card Why may <code>(n) =&gt; list.push(n)</code> be passed where <code>(n) =&gt; void</code> is expected? :: A <code>void</code> callback type means the caller ignores the result, so returning something is harmless.
@card Should a callback's parameter be optional so callers can ignore it? :: No. Callers may always take fewer parameters. Use <code>?</code> only when you really call without it.
