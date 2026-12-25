---
title: Generics
goal: Write one function that works for many types without losing track of them.
min: 28
needs: ts/function-types, ts/unions, js/objects-classes
---
@quiz A helper returns the first item of any list: `function first(xs: any[]): any`. What's wrong with it?
- It runs slower than a typed version | Types are removed before the program runs, so they can't change its speed.
+ `first(["a"]).toFixed()` passes the check, then crashes | Right. A string went in, and the checker has no idea that a string came out.
- It refuses a list of numbers | `any[]` accepts every array there is. Accepting too much is the problem.
@end

You could write `firstString`, `firstNumber`, `firstOrder`, one copy for each type, all with the same body. Or you could use `any` and lose the type. What you want to say is "whatever the list holds, that's what comes back".

```ts
function first<T>(xs: T[]): T | undefined {
  return xs[0];
}
```

The `<T>` after the name declares a **type parameter**: a name for a type that isn't known yet. A function parameter such as `xs` stands for a value that the caller passes in. `T` stands for a type, and each call fills it in. A function, type or class with a type parameter is called **generic**.

`T` appears in two places, `xs: T[]` and the return type `T | undefined`. That repetition is the whole point, because it says the two are tied together. The name `T` is a habit; `Item` would work the same.

## How the checker fills in T

You almost never say what `T` is. The checker reads it off the arguments, and this is called **type inference**, as with `let count = 0`.

@rule How a type parameter gets its type
1. If the call names it, as in `first<string>(names)`, that type is used and the arguments are checked against it.
2. Otherwise each argument is laid over its parameter's type. Where the parameter says `T`, the matching part of the argument's type is a **candidate** for `T`.
3. Arguments that are functions with unannotated parameters wait. They're checked after the other arguments have said what they can.
4. From the candidates the checker picks one type and puts it everywhere `T` appears. Then every argument must fit, or you get an error.
5. With no candidate at all, `T` gets its default if it has one, and otherwise its constraint, which is `unknown` when you wrote none. (An empty array `[]` gives the candidate `never`, the type with no values.)
@end

A generic can have several type parameters. Here `map` takes items of one type and may return another.

@walk ts Working out both types in one call
Watch `T` and `U` get filled in, one at a time.
== code
function map<T, U>(items: T[], change: (item: T) => U): U[] {
  return items.map(change);
}
const lengths = map(["ash", "fern"], (s) => s.length);
== step 4
| expr~: map<T, U>(items: T[], change: (item: T) => U): U[]
| T = ?
| U = ?
Two type parameters, both unknown. The second argument is an arrow function whose `s` has no annotation, so it waits (rule 3).
== step 4
| expr~: map<«string», U>(items: «string[]», change: (item: «string») => U): U[]
| T = string
The first argument is `["ash", "fern"]`, a `string[]`. Laid over `T[]`, the part that matches `T` is `string`, and it goes everywhere `T` stands.
== step 4
| ask: The arrow is checked now. What is the type of s? :: string | any | unknown
| s = string
Now the arrow. Its parameter must be an `item: T`, and `T` is already `string`. So `s` is a `string` without you writing it.
== step 4
| expr~: map<string, «number»>(items: string[], change: (item: string) => «number»): «number[]»
| U = number
With `s` known, the body `s.length` is a `number`. That's what the function returns, so it's the candidate for `U`.
== step 4
| lengths = number[]
The return type `U[]` is now `number[]`.
@end

@predict ts Both arguments are a T. What does the checker say?
function pair<T>(a: T, b: T): T[] {
  return [a, b];
}
const mixed = pair(1, "two");
console.log(mixed.length);
== options
2
Type error: Argument of type 'string' is not assignable to parameter of type 'number'.
Type error: Argument of type 'number' is not assignable to parameter of type 'string'.
== output
Type error: Argument of type 'string' is not assignable to parameter of type 'number'.
== why
Two arguments offer two candidates, and `T` can only be one type. The checker doesn't invent `number | string` for you here, because mixing them is more often a slip than a plan. If you mean it, say so: `pair<number | string>(1, "two")`.
== step 4
| expr~: pair<T>(a: T, b: T): T[]
The call is `pair(1, "two")`. Both parameters are typed `T`.
== step 4
| expr~: a gives the candidate «number», b gives the candidate «string»
Each argument is laid over its parameter.
== step 4
| T = number
Neither type fits inside the other, so the checker takes the first, `number`.
== step 4
| expr~: pair<number>(a: number, b: «number»)
Now every argument has to fit. `"two"` isn't a `number`, so the second argument is the one reported.
@end

One array with mixed items is different. `[1, "two"]` already has the type `(string | number)[]` before `T` is considered, so `first([1, "two"])` gives `string | number | undefined`.

## Inside the function, T is a stranger

While you write the body, you don't know what `T` will be. It could be a number, a date, `null`. So the checker only lets you do what's safe for every possible type, which is very little: pass it around, store it, return it.

When the body needs more, set a **constraint** with `extends`. `T extends { length: number }` reads "T can be any type that has a numeric `length`". It has nothing to do with `class B extends A`: no class is involved, and strings and arrays both qualify.

@fill ts Let longest accept strings and arrays, and refuse numbers.
== code
function longest<T [[extends]] { [[length]]: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
console.log(longest("pine", "oak"), longest([1], [2, 3]).length);
== output
pine 2
== why
The constraint is a promise in both directions. The body may read `.length`, and a call such as `longest(1, 2)` is refused because a number has none. The caller still gets their own type back: `string` for the first call, `number[]` for the second.
@end

@quiz Inside `function keep<T extends { length: number }>(x: T): T`, which bodies compile?
+ `return x;` | It's a `T` by definition.
+ `console.log(x.length); return x;` | The constraint promises `length`.
- `return "none";` | A string has a `length`, so it meets the constraint, but the caller may have chosen `number[]`. They're owed their own `T`, and a string isn't one.
- `x.toUpperCase(); return x;` | Only `length` is promised. `x` might be an array.
@end

## Keys of another type

`keyof T` is the union of `T`'s property names. For `{ name: string; age: number }` it is `"name" | "age"`. `T[K]` is the type found under the key `K`, so `T["age"]` is `number`.

Put them together and you can say "a key of this object, and the type behind that key":

@walk ts Reading one field
== code
function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const dish = { name: "Dal", price: 6 };
const price = get(dish, "price");
== step 5
| T = { name: string; price: number }
The first argument is `dish`, so its type becomes `T`.
== step 5
| expr~: K extends keyof T
| expr~: K extends «"name" | "price"»
The constraint on `K` can be worked out now: `keyof T` is the two property names.
== step 5
| K = "price"
The second argument is `"price"`. Because `K` is limited to property names, the checker keeps the exact word and doesn't widen it to `string`. It's in the union, so it's allowed.
== step 5
| ask: The return type is T[K]. What is it here? :: number | string | string \| number
| expr~: T[K]
| expr~: { name: string; price: number }[«"price"»]
| expr~: «number»
| price = number
Look up `"price"` in `T`. The caller gets a `number`, and `get(dish, "cost")` wouldn't compile.
@end

@code ts Pick one field from each
Write `pluck(items, field)`: the value of `field` from each item. A misspelt field must not compile, and the result must have the field's own type.
== starter
function pluck(items: any[], field: string): any[] {
  return items.map((item) => item[field]);
}
== solution
function pluck<T, K extends keyof T>(items: T[], field: K): T[K][] {
  return items.map((item) => item[field]);
}
== tests
const people = [{ name: "Al", age: 5 }, { name: "Bo", age: 9 }];
const ages = pluck(people, "age");
check("values", ages, [5, 9]);
typeIs<Equal<typeof ages, number[]>>();
typeIs<Equal<ReturnType<typeof pluck<{ a: string; b: boolean }, "b">>, boolean[]>>();
const typo = () => {
  // @ts-expect-error: no such field
  pluck(people, "agee");
};
== wrong
function pluck<T>(items: T[], field: keyof T): T[keyof T][] {
  return items.map((item) => item[field]);
}
== hint
You need the item type, `T`, and the particular field, `K extends keyof T`.
== hint
The result is a list of that field's type: `T[K][]`.
== why
The wrong version with `field: keyof T` compiles, but `pluck(people, "age")` then returns `(string | number)[]`. It remembers that you asked for some field and forgets which one. A second type parameter remembers.
@end

## Literal types and where T comes from

With `let word = "go"` the type is `string`, and with `const word = "go"` it's the literal type `"go"`. Inference through a generic widens too: `["red", "green"]` becomes `string[]`. Writing `const` before the type parameter (TypeScript 5.0 and later) asks for the narrowest reading, as if the caller had written `as const`.

@predict ts One of the two pushes is refused. What does the checker say?
function loose<T>(x: T): T { return x; }
function exact<const T>(x: T): T { return x; }

const a = loose(["red", "green"]);
const b = exact(["red", "green"]);
a.push("blue");
b.push("blue");
== options
Type error: Property 'push' does not exist on type 'readonly ["red", "green"]'.
Type error: Argument of type '"blue"' is not assignable to parameter of type '"red" | "green"'.
Nothing: it compiles
== output
Type error: Property 'push' does not exist on type 'readonly ["red", "green"]'.
== why
`a` is a `string[]`, so anything textual can be pushed. `b` kept the exact words, their order and their number, as a read-only tuple, and a read-only tuple has no `push`.
@end

You can steer inference in two more ways. A **default**, `<T = string>`, is used when nothing else decides `T`. `NoInfer<T>` (5.4 and later) marks a place that must fit `T` but gets no say in choosing it: in `menu<T>(items: T[], selected: NoInfer<T>)`, only `items` offers candidates, so a `selected` that isn't on the list is an error.

## Generic types and classes

Types can take parameters too. You've already used some: `string[]` is short for `Array<string>`, and there are `Map<K, V>`, `Set<T>` and `Promise<T>`. Your own look like this:

```ts
type Page<T> = { items: T[]; next: number | null };

class Box<T> {
  value: T;
  constructor(value: T) { this.value = value; }
}
const box = new Box(4);   // Box<number>
```

A class works like a function here: `T` is inferred from what you pass to the constructor, then holds for that object's whole life. When there's nothing to infer from, name it. `new Map()` is a `Map<any, any>`, which checks nothing, so write `new Map<string, number>()`.

@code ts A store that remembers its type
Write `createStore(initial)` with three methods. `get()` returns the value. `set(next)` replaces it and tells every subscriber. `subscribe(fn)` adds a listener and returns a function that removes it. The type of the value comes from `initial`, or from the caller naming it.
== starter
function createStore(initial: any) {
  return {
    get: (): any => initial,
    set(next: any): void {},
    subscribe(fn: (value: any) => void) {
      return () => {};
    },
  };
}
== solution
function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: (): T => value,
    set(next: T): void {
      value = next;
      for (const fn of listeners) fn(value);
    },
    subscribe(fn: (value: T) => void) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
  };
}
== tests
const count = createStore(0);
const seen: number[] = [];
const stop = count.subscribe((n) => { seen.push(n); });
count.set(1);
count.set(2);
stop();
count.set(3);
check("get gives the latest value", count.get(), 3);
check("listeners hear changes until they stop", seen, [1, 2]);
typeIs<Equal<ReturnType<typeof count.get>, number>>();
const user = createStore<string | null>(null);
user.set("Ines");
check("the caller can name the type", user.get(), "Ines");
const mistakes = () => {
  // @ts-expect-error: this store holds numbers
  count.set("four");
  // @ts-expect-error: the listener is given a number
  count.subscribe((n) => n.toUpperCase());
  // @ts-expect-error: text or null only
  user.set(7);
};
== wrong
function createStore<T>(initial: any) {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: (): T => value,
    set(next: T): void { value = next; for (const fn of listeners) fn(value); },
    subscribe(fn: (value: T) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
}
== hint
One type parameter on `createStore` is enough. The methods inside can all use it.
== hint
Keep the current value in `let value = initial;` and the listeners in `new Set<(value: T) => void>()`.
== why
`T` is chosen once, when the store is made, and every method shares it. In the wrong version `initial` is `any`, so there's nothing to infer `T` from and `count` doesn't hold numbers at all. Note the last store too: from `null` alone the checker could only infer `null`, so the caller names the type.
@end

## When a type parameter does nothing

@spot ts The checker is happy and the program crashes. Which line allowed it?
== code
type Settings = { retries: number };

function load<T>(raw: string): T { //!!
  return JSON.parse(raw);  ~~ JSON.parse returns any, which this signature lets through. The signature is what made that look safe.
}
const settings = load<Settings>('{"retries":"3"}');  ~~ A reasonable thing to write, given what load claims.
console.log(settings.retries.toFixed(0));  ~~ This is where it crashes, but the checker was told retries is a number.
== why
`T` appears once, in the return type. No argument can supply it, so it links nothing: the caller picks any type and the function claims to return it without looking. It's `as` wearing a disguise. Return `unknown` and check the value, as in the lesson on outside data.
@end

A type parameter earns its place when it appears at least twice: between two parameters, or between a parameter and the return type. Once is a sign you wanted `unknown`, or a plain type.

@why Why generics exist
Without them, code that works on any type has two bad choices: one copy per type, or `any`, which switches checking off for everything that passes through. Generics keep one body and let each call keep its own types. The price is signatures that are harder to read, which is why libraries look scary and why you shouldn't add a type parameter you don't need.

Like all types, `T` is erased before the program runs. So `value instanceof T` is an error: there's no `T` left to compare with. If the running code needs to know, pass a value, such as a class or a checking function.
@end

## One gap to know about

@predict ts A list of dogs is handed to a name that expects animals.
type Animal = { name: string };
type Dog = { name: string; bark: () => string };

const dogs: Dog[] = [{ name: "Rex", bark: () => "woof" }];
const animals: Animal[] = dogs;
animals.push({ name: "Tom" });

console.log(dogs.length);
console.log(typeof dogs[1].bark);
== options
2\nundefined
Type error: Type 'Dog[]' is not assignable to type 'Animal[]'.
2\nfunction
== output
2
undefined
== why
`animals` and `dogs` are the same array. A `Dog[]` is accepted as an `Animal[]`, and through that name a non-dog can be added. `dogs[1].bark()` would crash, though the checker says it's a `function`. TypeScript allows this because reading from such an array is safe and extremely common. A parameter that only reads can be typed `readonly Animal[]`, which has no `push`.
@end

@code ts Group by anything
Write `groupBy(items, key)`. It returns a `Map` from each key to the list of items with that key, in their original order. Both types must be worked out from the call, and it must accept a read-only list.
== starter
function groupBy(items: any[], key: (item: any) => any): any {
  const out = new Map();
  return out;
}
== solution
function groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const group = out.get(k);
    if (group) group.push(item);
    else out.set(k, [item]);
  }
  return out;
}
== tests
const g = groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even"));
check("groups keep their order", [...g], [["odd", [1, 3]], ["even", [2, 4]]]);
typeIs<Equal<typeof g, Map<"odd" | "even", number[]>>>();
const words = ["a", "bb", "c"] as const;
const h = groupBy(words, (s) => s.length);
typeIs<Equal<typeof h, Map<number, ("a" | "bb" | "c")[]>>>();
check("a read-only list works", [...h.keys()], [1, 2]);
== wrong
function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const item of items) {
    const group = out.get(key(item));
    if (group) group.push(item);
    else out.set(key(item), [item]);
  }
  return out;
}
== wrong
function groupBy<T>(items: readonly T[], key: (item: T) => string | number): Map<string | number, T[]> {
  const out = new Map<string | number, T[]>();
  for (const item of items) out.set(key(item), [...(out.get(key(item)) ?? []), item]);
  return out;
}
== hint
Two type parameters: one for the item and one for whatever `key` returns.
== hint
`out.get(k)` may be `undefined`, so check it before pushing. And which array type accepts both `string[]` and `readonly string[]`?
== why
`readonly T[]` is the honest type for a list you only read, and it accepts more callers. In the last test, `words` holds literal types, so `T` is `"a" | "bb" | "c"`. `s.length` is a `number`, so that's `K`.
@end

@ask
? Why `T`? Can I use a real word?
`T` for "type" is a convention from other languages, with `K` for key and `V` for value. In anything with two or three parameters, names like `Item` and `Key` often read better.
? How do I see what the checker inferred?
Hover over the call or the variable in your editor. If the answer is `unknown` or `any`, inference had nothing to work with at that spot.
? Can I give some type arguments and let the rest be inferred?
Not in one call. Once you write `<...>`, every parameter without a default has to be listed.
@end

@card When does a function need a type parameter? :: When two or more places in its signature must share a type that the caller decides.
@card What may the body do with a value of type <code>T</code>? :: Only what every possible <code>T</code> allows, plus whatever the constraint after <code>extends</code> promises.
@card What is <code>T[K]</code>, with <code>K extends keyof T</code>? :: The type of the property <code>K</code> of <code>T</code>.
