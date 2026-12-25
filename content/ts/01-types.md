---
title: TypeScript: types that help
goal: Describe data so mistakes show up while you type, not in production.
min: 9
needs: js/collections
---
TypeScript is JavaScript plus descriptions of your data. The descriptions disappear when it runs. Their only job is to catch mistakes early.

@predict ts What does the type checker say?
const user = { name: "Meera", age: 30 };
console.log(user.nmae);
== options
Type error: Property 'nmae' does not exist on type '{ name: string; age: number; }'.
undefined
== output
Type error: Property 'nmae' does not exist on type '{ name: string; age: number; }'.
== why
You never wrote a type, but TypeScript worked one out. JavaScript would have printed `undefined` and carried on. The editor here runs the real checker.
@end

```ts
type User = { id: number; name: string; email?: string };   // ? means it may be missing

function label(u: User): string {
  return u.email ?? u.name;
}
```

Write types for function inputs and for data that comes from outside. Let TypeScript work out the rest.

@code ts Describe the order
Fill in the `Order` type so this passes the checker. Status can only be one of three words, and `note` may be missing.
== starter
type Order = any;

function summary(o: Order): string {
  return `${o.id}: ${o.items.length} items, ${o.status}`;
}
== solution
type Order = {
  id: string;
  items: { sku: string; qty: number }[];
  status: "placed" | "shipped" | "delivered";
  note?: string;
};

function summary(o: Order): string {
  return `${o.id}: ${o.items.length} items, ${o.status}`;
}
== tests
check("works", summary({ id: "A1", items: [{ sku: "x", qty: 2 }], status: "shipped" }), "A1: 1 items, shipped");
// @ts-expect-error: a status nobody defined
summary({ id: "A1", items: [], status: "lost" });
// @ts-expect-error: qty must be a number
summary({ id: "A1", items: [{ sku: "x", qty: "2" }], status: "placed" });
// @ts-expect-error: id is required
summary({ items: [], status: "placed" });
summary({ id: "A2", items: [], status: "placed", note: "ring twice" });
== wrong
type Order = { id: string; items: { sku: string; qty: number }[]; status: string; note?: string };
function summary(o: Order): string { return `${o.id}: ${o.items.length} items, ${o.status}`; }
== hint
`any` switches checking off, so nothing gets caught. List the fields one by one.
== hint
A set of allowed words is written `"placed" | "shipped" | "delivered"`. A list of objects is `{ ... }[]`.
== why
The tests include code that **must not** compile. `any` lets it through, and a good type refuses it.
@end

@predict ts What does the type checker say?
function first(xs: string[]): string {
  return xs.find((x) => x.startsWith("a"));
}
== options
Type error: Type 'string | undefined' is not assignable to type 'string'.
Nothing: it's fine
== output
Type error: Type 'string | undefined' is not assignable to type 'string'.
== why
`find` may find nothing. The checker makes you decide what happens then. This one rule prevents a huge share of real crashes.
@end

@quiz You're fairly sure a value is a `User`, but it came from an API. What's safest?
- `data as User` | `as` tells the checker to trust you. Nothing is checked, so a surprise from the API crashes somewhere far away.
+ Check its shape at the edge, then use the type | Right. Libraries such as Zod do the checking and give you the type from the same definition.
- `data: any` | This turns checking off for everything the value touches.

@end

@ask
? `type` or `interface`?
Mostly interchangeable. `type` can also describe unions. Follow whatever your team uses.
? `any` or `unknown`?
`unknown` means "I don't know yet, so make me check first". `any` means "stop checking". Prefer `unknown`.
? Do types make the code slower?
No. They're removed before it runs.
@end

@card What does <code>as User</code> do at run time? :: Nothing. It only silences the checker, so wrong data still gets through.
