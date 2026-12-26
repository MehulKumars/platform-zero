---
title: Generics
goal: Write one function that works for many types without losing track of them.
min: 20
v: 2
needs: ts/function-types, ts/unions, js/objects-classes
---
A music app needs the first item of a list: the first song, the first playlist, the first artist. One helper with `any` handles them all.

@quiz What's wrong with `function first(xs: any[]): any`?
- It runs slower than a typed version | Types are removed before the program runs, so they can't change its speed.
+ `first(["a"]).toFixed()` passes the check, then crashes | Right. A string went in, and the checker has no idea that a string came out.
- It refuses an array of numbers | `any[]` accepts every array there is. Accepting too much is the problem.
@end

@see ts The type is lost on the way through
function first(xs: any[]): any {
  return xs[0];
}
const title = first(["Blue", "Green"]);
console.log(typeof title);
== output
string
== note
The value is a string, but the checker only knows `any`.
@end

## A type with a blank

What you want to say is "whatever the array holds, that's what comes back". You do it with a blank that each call fills in.

@anatomy ts A generic function
function first<T>(xs: T[]): T | undefined {}
== part <T> :: Type parameter | A name for a type that isn't known yet.
== part xs: T[] :: Takes | An array of that type.
== part T | undefined :: Gives back | One item of that type, or nothing.
@end

A function parameter such as `xs` stands for a value. A **type parameter** such as `T` stands for a type. A function or type with one is called **generic**. `T` is a habit, and `Item` would work the same.

@word type parameter, type parameters :: A name for a type that isn't known yet, written in `<>`, such as `<T>`.
@word ~generic, generics :: A function, type or class with a type parameter.

### The checker fills it in

You almost never say what `T` is. The checker reads it off the arguments. Where the same `T` appears twice, those two places are tied together.

@pic One function, two calls
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="14" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="42">string[]</text>
  <rect class="box" x="10" y="122" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="150">number[]</text>
  <rect class="main" x="175" y="55" width="110" height="70" rx="12"/>
  <text class="code" x="230" y="95">first&lt;T&gt;</text>
  <rect class="good" x="310" y="14" width="140" height="44" rx="8"/>
  <text class="code" x="380" y="42">string</text>
  <rect class="good" x="310" y="122" width="140" height="44" rx="8"/>
  <text class="code" x="380" y="150">number</text>
  <path d="M152 44l26 22M152 138l26-22M286 66l26-22M286 114l26 22"/>
</svg>
== alt
An array of strings goes into first and a string comes out. An array of numbers goes in and a number comes out.
@end

A generic can have several type parameters. `map` takes items of one type and may give back another.

@walk ts Working out both types in one call
== code
function map<T, U>(items: T[], change: (item: T) => U): U[] {
  return items.map(change);
}
const lengths = map(["ash", "fern"], (s) => s.length);
== step 4
| expr~: map<T, U>(items: T[], change: (item: T) => U): U[]
| T = ?
| U = ?
Two type parameters, both unknown. The arrow function has no annotation on `s`, so the checker looks at the other argument first.
== step 4
| expr~: map<«string», U>(items: «string[]», change: (item: «string») => U): U[]
| T = string
`["ash", "fern"]` is a `string[]`. Laid over `T[]`, the part that matches `T` is `string`.
== step 4
| ask: What type is s in the arrow? :: string | any | unknown
| s = string
The arrow takes an `item: T`, and `T` is already `string`. So `s` is a `string` without you writing it.
== step 4
| expr~: map<string, «number»>(items: string[], change: (item: string) => «number»): «number[]»
| U = number
`s.length` is a `number`, so that's `U`.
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
`T` can only be one type, and the first argument chose `number`. The checker doesn't invent `number | string` here, because mixing is more often a slip than a plan. If you mean it, write `pair<number | string>(1, "two")`.
== step 4
| expr~: pair<T>(a: T, b: T): T[]
The call is `pair(1, "two")`. Both parameters are typed `T`.
== step 4
| T = number
Neither type fits inside the other, so the checker takes the first.
== step 4
| expr~: pair<number>(a: number, b: «number»)
Now every argument has to fit. `"two"` isn't a `number`, so it's the one reported.
@end

## What the body may do

Inside a generic function you don't know what `T` will be. It could be a number, a date or `null`. So you may only do what's safe for every type: pass it along, store it, return it.

When you need more, set a **constraint** with `extends`. `T extends { length: number }` reads "any type that has a numeric `length`". No class is involved, so strings and arrays both qualify.

@pic T must have a length
<svg viewBox="0 0 460 190">
  <rect class="good" x="10" y="14" width="130" height="44" rx="8"/>
  <text class="code" x="75" y="42">"pine"</text>
  <rect class="good" x="10" y="72" width="130" height="44" rx="8"/>
  <text class="code" x="75" y="100">[1, 2]</text>
  <rect class="bad" x="10" y="130" width="130" height="44" rx="8"/>
  <text class="code" x="75" y="158">42</text>
  <rect class="mark" x="290" y="30" width="160" height="72" rx="12"/>
  <text x="370" y="60">has a</text>
  <text class="code" x="370" y="84">length</text>
  <path d="M146 36l138 18M146 94l138-18"/>
  <path class="dash" d="M146 152h90"/>
  <text class="soft" x="300" y="158">refused</text>
</svg>
== alt
A string and an array have a length and are accepted. The number 42 has none and is refused.
@end

@word ~constraint :: What a type parameter must at least have, written after `extends`.

@fill ts Let longest accept strings and arrays, and refuse numbers.
== code
function longest<T [[extends]] { [[length]]: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
console.log(longest("pine", "oak"), longest([1], [2, 3]).length);
== output
pine 2
== why
The body may read `.length`, and `longest(1, 2)` is refused because a number has none. The caller still gets their own type back: a `string` from the first call, a `number[]` from the second.
@end

## A key and what's behind it

`keyof T` is the union of `T`'s property names. For `{ name: string; price: number }` it is `"name" | "price"`. `T[K]` is the type found under the key `K`.

@pic keyof and lookup
<svg viewBox="0 0 460 170">
  <text class="code" x="90" y="24">keyof T</text>
  <text class="code" x="330" y="24">T[K]</text>
  <rect class="main" x="20" y="40" width="140" height="44" rx="8"/>
  <text class="code" x="90" y="68">"name"</text>
  <rect class="main" x="20" y="104" width="140" height="44" rx="8"/>
  <text class="code" x="90" y="132">"price"</text>
  <path d="M166 62h88M166 126h88"/>
  <path class="solid" d="M254 55l12 7-12 7zM254 119l12 7-12 7z"/>
  <rect class="good" x="270" y="40" width="120" height="44" rx="8"/>
  <text class="code" x="330" y="68">string</text>
  <rect class="good" x="270" y="104" width="120" height="44" rx="8"/>
  <text class="code" x="330" y="132">number</text>
</svg>
== alt
The key name leads to the type string, and the key price leads to the type number.
@end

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
| K = "price"
`K` must be one of `"name" | "price"`. So the checker keeps the exact word and doesn't widen it to `string`.
== step 5
| ask: The return type is T[K]. What is it here? :: number | string | string \| number
| price = number
Look up `"price"` in `T`. `get(dish, "cost")` wouldn't compile.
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
The result is an array of that field's type: `T[K][]`.
== why
With only `field: keyof T`, `pluck(people, "age")` gives `(string | number)[]`. It remembers that you asked for some field and forgets which one. A second type parameter remembers.
@end

## Generic types of your own

Types can take parameters too. You've met some: `string[]` is short for `Array<string>`, and there are `Map<K, V>` and `Promise<T>`. Yours look like this:

@anatomy ts A generic type
type Page<T> = { items: T[]; next: number | null };
const songs: Page<string> = { items: ["Blue"], next: null };
== part <T> :: The blank | Named after the type's name.
== part T[] :: Used inside | The items are of that type.
== part <string> :: Filled in | Here each item is a string.
@end

With nothing to infer from, you name the type yourself. `new Map()` is a `Map<any, any>`, which checks nothing, so write `new Map<string, number>()`.

@code ts A store that remembers its type
Write `createStore(initial)` with three methods. `get()` returns the value. `set(next)` replaces it and tells every subscriber. `subscribe(fn)` adds a listener and returns a function that removes it. The value's type comes from `initial`, or from the caller naming it.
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
`T` is chosen once, when the store is made, and every method shares it. With `initial: any` there's nothing to infer `T` from. And from `null` alone the checker can only infer `null`, so there the caller names the type.
@end

### When a parameter does nothing

A type parameter has to tie two places together. One that appears once ties nothing.

@spot ts The checker is happy and the program crashes. Which line allowed it?
== code
type Settings = { retries: number };

function load<T>(raw: string): T { //!!
  return JSON.parse(raw);  ~~ JSON.parse returns any, which this signature lets through. The signature is what made that look safe.
}
const settings = load<Settings>('{"retries":"3"}');  ~~ A reasonable thing to write, given what load claims.
console.log(settings.retries.toFixed(0));  ~~ This is where it crashes, but the checker was told retries is a number.
== why
`T` appears only in the return type. No argument can supply it, so the caller picks any type and the function claims to return it without looking. It's `as` in another form. Return `unknown` and check the value.
@end

@why Why generics exist
Without them, code for any type has two bad choices: one copy per type, or `any`, which switches checking off. Generics keep one body and let each call keep its own types. The price is signatures that are harder to read, so don't add a type parameter you don't need.
@end

@deep Steering what T becomes
A **default**, `<T = string>`, is used when nothing else decides `T`. Writing `const` before the parameter, `<const T>` (TypeScript 5.0 and later), infers the narrowest reading, so `["red", "green"]` stays a `readonly` tuple of those words. `NoInfer<T>` (5.4 and later) marks a place that must fit `T` but gets no say in choosing it.

`T` is erased like every type, so `value instanceof T` is an error. Pass a class or a checking function if the running code needs to know.

One gap: a `Dog[]` is accepted as an `Animal[]`, and through that name a non-dog can be pushed into it. A parameter that only reads should be `readonly Animal[]`, which has no `push`.
@end

@ask
? When do you need a type parameter?
"When two places in a signature must share a type that the caller decides, such as the argument and the result." Then show `first<T>`.
? Why `T`? Can I use a real word?
`T` for "type" is a habit from other languages, with `K` for key and `V` for value. With two or three parameters, names like `Item` and `Key` often read better.
? Can I give some type arguments and let the rest be inferred?
Not in one call. Once you write `<...>`, every parameter without a default has to be listed.
@end

@card When does a function need a type parameter? :: When two or more places in its signature must share a type that the caller decides.
@card What may the body do with a value of type <code>T</code>? :: Only what every possible <code>T</code> allows, plus whatever the constraint after <code>extends</code> promises.
@card What is <code>T[K]</code>, with <code>K extends keyof T</code>? :: The type of the property <code>K</code> of <code>T</code>.
