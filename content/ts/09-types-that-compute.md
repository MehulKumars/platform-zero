---
title: Types that compute
goal: Read and write conditional and template literal types, and know when to stop.
min: 35
needs: ts/building-types
---
@predict ts What does the checker say?
type UserId = `user_${number}`;
const id: UserId = "user_abc";
console.log(id);
== options
user_abc
Type error: Type '"user_abc"' is not assignable to type '`user_${number}`'.
Type error: Type 'string' is not assignable to type 'number'.
== output
Type error: Type '"user_abc"' is not assignable to type '`user_${number}`'.
== why
A **template literal type** describes text by its pattern. The backticks work like a template string, with types in the holes. `"user_42"` fits, because `42` reads as a number, and `"user_abc"` doesn't.
@end

Put a union in a hole and you get every combination: `` `${"sm" | "lg"}-${"red" | "blue"}` `` is four strings, from `"sm-red"` to `"lg-blue"`.

A type can also make a choice. A **conditional type** is written like the `? :` operator, with `extends` as the test:

```ts
type Kind<T> = T extends string ? "text" : "other";

type A = Kind<"hi">;   // "text"
type B = Kind<42>;     // "other"
```

@rule What A extends B ? X : Y does
1. The test asks one thing: could a value of type `A` be used wherever a `B` is expected? That's called **assignability**.
2. If yes, the whole expression is `X`. If no, it's `Y`.
3. It doesn't ask whether `A` and `B` are the same type. A narrower type passes a wider test, and not the other way round.
4. If `A` is a bare type parameter and it receives a union, steps 1 and 2 run once for **each member**, and the results are joined into a union. This is called **distribution**.
5. `never` is the union with no members, so under rule 4 the answer is `never`, without the test ever running.
@end

@quiz Which of these tests come out as "yes"? Each is `... ? "yes" : "no"`.
+ `"hi" extends string` | Every `"hi"` is a string.
- `string extends "hi"` | Plenty of strings aren't `"hi"`, so a `string` can't go where `"hi"` is expected.
+ `{ a: 1; b: 2 } extends { a: number }` | It has the property that's asked for. Extra properties don't matter, as you saw with shapes.
- `number extends string \| boolean` | A number fits neither member.
@end

## One member at a time

Rule 4 is the one that surprises people. Here it is, slowly.

@walk ts Why Box gives two array types
== code
type Box<T> = T extends unknown ? T[] : never;
type R = Box<string | number>;
== step 2
| expr~: Box<string | number>
`T` in the test is bare: it isn't wrapped in anything. And it's receiving a union.
== step 2
| expr~: «Box<string>» | «Box<number>»
The union is taken apart before anything is tested. Each member gets its own run.
== step 2
| T = string
| expr~: «string[]» | Box<number>
`string extends unknown` is true, since every type fits `unknown`. This run takes the first branch with `T` as `string`.
== step 2
| ask: What does the second run give? :: number[] | never | (string \| number)[]
| T = number
| expr~: string[] | «number[]»
The second run has `T` as `number`. The two results are joined, so `R` is `string[] | number[]`: an array of one kind or an array of the other, never a mix.
@end

Distribution is how `Exclude` works. It's defined as `T extends U ? never : T`, so each member that fits `U` turns into `never`, and `never` vanishes from a union.

@predict ts Is never never?
type IsNever<T> = T extends never ? "yes" : "no";
const answer: IsNever<never> = "yes";
console.log(answer);
== options
yes
Type error: Type '"yes"' is not assignable to type 'never'.
Type error: Type '"yes"' is not assignable to type '"no"'.
== output
Type error: Type '"yes"' is not assignable to type 'never'.
== why
Neither branch is chosen. `never` is an empty union, and running the test once per member means running it zero times.
== step 2
| expr~: IsNever<never>
`T` is bare in the test, so distribution applies.
== step 2
| expr~: the members of never are «(none)»
There's nothing to run the test on.
== step 2
| expr~: IsNever<never> is «never»
The join of no results is `never`, and no value, `"yes"` included, can be assigned to it.
@end

To test a union as a whole, stop `T` from being bare. Wrapping **both** sides in a one-item tuple does it, and changes nothing about what fits what.

@fill ts Make IsNever answer "yes" for never.
== code
type IsNever<T> = [[[T]]] extends [never] ? "yes" : "no";
const a: IsNever<never> = "yes";
const b: IsNever<string> = "no";
console.log(a, b);
== output
yes no
== why
`[T]` isn't a bare parameter, so nothing is split. `[never] extends [never]` is true, and `[string] extends [never]` is false.
@end

## Naming a part with infer

Inside the test, `infer X` means "whatever stands here, call it `X`". You can use `X` in the first branch only.

```ts
type ElementOf<T> = T extends (infer E)[] ? E : T;

type C = ElementOf<number[]>;   // number: number[] has the shape E[]
type D = ElementOf<boolean>;    // boolean: not an array, so the second branch
```

@code ts Unwrap one layer
Write `Payload<T>`. For a promise it gives what the promise resolves to. For an array it gives the element type. Anything else stays as it is.
== starter
type Payload<T> = T;
== solution
type Payload<T> = T extends Promise<infer V> ? V : T extends (infer E)[] ? E : T;
== tests
typeIs<Equal<Payload<Promise<string>>, string>>();
typeIs<Equal<Payload<number[]>, number>>();
typeIs<Equal<Payload<boolean>, boolean>>();
typeIs<Equal<Payload<{ id: string }[]>, { id: string }>>();
typeIs<Equal<Payload<string[] | Promise<number>>, string | number>>();
check("types only", 1, 1);
== wrong
type Payload<T> = T extends Promise<infer V> ? V : never;
== wrong
type Payload<T> = [T] extends [Promise<infer V>] ? V : [T] extends [(infer E)[]] ? E : T;
== hint
Two conditions, the second inside the "else" of the first.
== hint
`T extends Promise<infer V> ? V : ...`, then the same idea with `(infer E)[]`.
== why
Given a union such as `Promise<string> | number[]`, distribution unwraps each member on its own. With `[T]` in brackets, the union would be tested as a whole, match neither shape and come back unchanged.
@end

## Building names

In a mapped type, `as` gives each property a new name. `Capitalize<S>` is a built-in that upper-cases the first letter of a literal string.

@code ts Handler names from events
A dashboard has events such as `saved` and `failed`. Write `Handlers<T>` so that each event `name` with payload `P` becomes a property `onName: (payload: P) => void`.
== starter
type Events = { saved: { id: string }; failed: string };

type Handlers<T> = T;
== solution
type Events = { saved: { id: string }; failed: string };

type Handlers<T> = {
  [K in keyof T & string as `on${Capitalize<K>}`]: (payload: T[K]) => void;
};
== tests
typeIs<Equal<keyof Handlers<Events>, "onSaved" | "onFailed">>();
let last = "";
const h: Handlers<Events> = {
  onSaved: (p) => { last = p.id; },
  onFailed: (reason) => { last = reason.toUpperCase(); },
};
h.onSaved({ id: "A1" });
check("saved carries its id", last, "A1");
h.onFailed("disk");
check("failed carries text", last, "DISK");
== wrong
type Events = { saved: { id: string }; failed: string };
type Handlers<T> = { [K in keyof T & string as `on${K}`]: (payload: T[K]) => void };
== hint
The shape is `[K in ... as NewName]: ...`, where `K` is still the old name.
== hint
`[K in keyof T & string as `on${Capitalize<K>}`]`
== why
`keyof T & string` keeps the names that are strings, because a property can also be keyed by a `symbol`, which can't go into text. `K` stays the old name, so `T[K]` still finds the payload.
@end

## A type that calls itself

`infer` works inside template literal types too, so a type can take a string apart. And a type may refer to itself, which lets it repeat until the string runs out.

A routing library wants the parameter names from `"/users/:userId/orders/:orderId"`. Here's the whole thing and how it runs.

@walk ts Taking a route apart
Between `${...}` holes, each piece of fixed text is a landmark. A hole takes as little as it can before the next landmark, and the last hole takes the rest.
== code
type Params<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<Rest>
  : P extends `${string}:${infer Name}` ? Name
  : never;
type R = Params<"/users/:userId/orders/:orderId">;
== step 2
| P = "/users/:userId/orders/:orderId"
| expr~: `${string}:${infer Name}/${infer Rest}`
The first pattern looks for a `:`, and later a `/`.
== step 2
| Name = "userId"
| Rest = "orders/:orderId"
| expr~: «"userId"» | Params<«"orders/:orderId"»>
`string` swallows `/users/`. `Name` runs from the colon to the next `/`, and `Rest` gets everything after that.
== step 2
| P = "orders/:orderId"
| Name gone
| Rest gone
| ask: Does this P match the first pattern? :: No, there is no slash after the colon | Yes, with an empty Rest | Yes, using the slash after orders
The second run. There's a colon, but no `/` anywhere after it, so the first pattern fails. The slash after `orders` is before the colon and can't count.
== step 3
| Name = "orderId"
| expr~: "userId" | «"orderId"»
The second pattern matches: whatever follows the colon is the name. This run doesn't call `Params` again, so it ends here.
== step 5
| R = "userId" | "orderId"
A path with no colon at all would fail both patterns and give `never`, which adds nothing to the union.
@end

@code ts Parameters with suffixes
Some routes have a file ending, as in `"/reports/:id.pdf"`, and some have two parameters in one segment, as in `"/flights/:from-:to"`. Write `Segment<S>` and `Params<P>`. `Params` splits the path at each `/`. `Segment` handles one piece: a parameter's name stops at a `.` if there is one.
== starter
type Segment<S extends string> = S extends `:${infer Name}` ? Name : never;

type Params<P extends string> = Segment<P>;
== solution
type Segment<S extends string> =
  S extends `:${infer From}-:${infer To}` ? From | To
  : S extends `:${infer Name}.${string}` ? Name
  : S extends `:${infer Name}` ? Name
  : never;

type Params<P extends string> =
  P extends `${infer Head}/${infer Rest}` ? Segment<Head> | Params<Rest> : Segment<P>;
== tests
typeIs<Equal<Params<"/users/:userId/orders/:orderId">, "userId" | "orderId">>();
typeIs<Equal<Params<"/reports/:id.pdf">, "id">>();
typeIs<Equal<Params<"/flights/:from-:to/seats">, "from" | "to">>();
typeIs<Equal<Params<"/about">, never>>();
check("types only", 1, 1);
== wrong
type Segment<S extends string> = S extends `:${infer Name}` ? Name : never;
type Params<P extends string> =
  P extends `${infer Head}/${infer Rest}` ? Segment<Head> | Params<Rest> : Segment<P>;
== wrong
type Segment<S extends string> =
  S extends `:${infer Name}.${string}` ? Name : S extends `:${infer Name}` ? Name : never;
type Params<P extends string> =
  P extends `${infer Head}/${infer Rest}` ? Segment<Head> | Params<Rest> : Segment<P>;
== hint
Do `Params` first: split into `Head` and `Rest` at the first `/`, and join `Segment<Head>` with `Params<Rest>`.
== hint
In `Segment`, test the most particular shape first: two parameters with `-:` between them, then a name before a dot, then a plain name.
== why
Order matters, as with `if` statements. `":from-:to"` also matches the plain pattern, which would give the single name `"from-:to"`.
@end

@code ts Every path into an object
A settings screen saves one value at a time, named by a dotted path such as `"theme.font.size"`. Write `Path<T>`: every path into `T`, including the paths to the objects on the way. Arrays count as single values, so don't go inside them.
== starter
type Path<T> = keyof T;
== solution
type Path<T> = {
  [K in keyof T & string]:
    T[K] extends unknown[] ? K
    : T[K] extends object ? K | `${K}.${Path<T[K]>}`
    : K;
}[keyof T & string];
== tests
type Settings = {
  name: string;
  theme: { dark: boolean; font: { size: number } };
  tags: string[];
};
typeIs<Equal<Path<Settings>, "name" | "theme" | "tags" | "theme.dark" | "theme.font" | "theme.font.size">>();
typeIs<Equal<Path<{ a: number }>, "a">>();
const set = (path: Path<Settings>) => path;
check("a deep path is accepted", set("theme.font.size"), "theme.font.size");
const typo = () => {
  // @ts-expect-error: no such setting
  set("theme.font.colour");
};
== wrong
type Path<T> = {
  [K in keyof T & string]: T[K] extends object ? `${K}.${Path<T[K]>}` : K;
}[keyof T & string];
== wrong
type Path<T> = {
  [K in keyof T & string]: T[K] extends object ? K | `${K}.${Path<T[K]>}` : K;
}[keyof T & string];
== hint
Make a mapped type whose values are the paths starting at that key. Then collect all the values by indexing it with `[keyof T & string]`.
== hint
For each key there are three cases: an array gives `K`, another object gives `K` or `K.` followed by a path inside it, and anything else gives `K`.
== hint
`T[K] extends unknown[] ? K : T[K] extends object ? K | `${K}.${Path<T[K]>}` : K`
== why
This joins most of this unit. A mapped type visits each key, a conditional decides how deep to go, a template literal glues the names, and indexing by all the keys turns an object of answers into a union. An array is also an `object`, so its test has to come first.
@end

## Knowing when to stop

The checker protects itself from types that never finish. In the version on this page, a self-call that is the whole result of a branch can repeat about 1,000 times. One that's wrapped in something else, such as more text, stops at around 50. Past that you get `Type instantiation is excessively deep and possibly infinite`.

@why Why types can compute at all
Some JavaScript functions return a type that depends on what you pass in: the fields you asked a database for, the parameters inside a route string. Without computed types, a library's author could only answer `any` there. Conditional and template literal types let the author describe it.

The price is paid by readers. Error messages from a deep type are long and hard to follow, the editor slows down, and a type that computes is a program with no `console.log`. In application code, a plain type written by hand is usually the better trade.
@end

@open A teammate has written a 60-line type that checks SQL strings while you type. The team runs about a dozen queries. What do you say in review?
== model
It's impressive work, and I'd still not merge it. For a dozen queries, a hand-written result type beside each one, or a tool that generates types from the database schema, does the job and anyone can maintain it. This type would only understand the SQL we thought of, give confusing errors when it fails and slow down the editor. It also can't tell that the database really has those columns. If we keep it, it needs type tests and an owner.
== rubric
- Weighs the cost to the people who maintain it
- Offers a simpler alternative
- Notes that a type can't check what the database really holds
- Stays respectful about the work
@end

@deep Versions differ in a corner
From TypeScript 7.0, `infer` in a template literal type takes a whole character at a time, so an emoji comes out in one piece. Earlier versions, including the 5.9 on this page, split many emoji into two halves that mean nothing on their own. It matters only if you take text apart character by character in a type.
@end

@ask
? How do I debug a type?
Give each middle step its own name and hover over it. You can also write `const probe: MyType<Input> = null!;` and hover over `probe`, or assign it something wrong and read the error.
? Where will I meet these?
Mostly in library types: routers, form libraries, database tools. In application code you'll read them far more often than you write them.
? Can a conditional type check a value while the program runs?
No. It's erased with every other type. To decide something at run time, write an `if`.
@end

@card What does a conditional type do with a union passed to a bare type parameter? :: It runs on each member separately and joins the results.
@card How do you stop a conditional type from distributing? :: Wrap both sides of <code>extends</code> in square brackets: <code>[T] extends [U]</code>.
@card What does <code>infer X</code> do? :: Names the part of a type that stands at that spot in the pattern, for use in the first branch.
