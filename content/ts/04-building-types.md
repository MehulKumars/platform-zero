---
title: Types from other types
goal: Write each fact once and derive the other types from it.
min: 14
needs: ts/shapes, js/generics
---
A clinic app has an `Appointment`, then an edit form, then a list view. Written by hand, that's three types that drift apart. Derive them from one instead.

```ts
type Appointment = { id: string; patient: string; minutes: number };

type Field = keyof Appointment;              // "id" | "patient" | "minutes"
type Minutes = Appointment["minutes"];       // number
const defaults = { minutes: 20, room: "A" };
type Defaults = typeof defaults;             // { minutes: number; room: string }
```

`keyof` gives the property names, `T["name"]` looks up one property's type, and `typeof value` turns a value you already have into a type.

@predict ts What does the checker say?
const config = { theme: "dark" };
type Key = keyof typeof config;
const k: Key = "colour";
console.log(k);
== options
colour
Type error: Type '"colour"' is not assignable to type '"theme"'.
Type error: Type '"colour"' is not assignable to type 'string'.
== output
Type error: Type '"colour"' is not assignable to type '"theme"'.
== why
`typeof config` is the object's type, and `keyof` turns it into the union of its property names, here just `"theme"`. Add a property to `config` and `Key` grows with it.
@end

## Start from the data

When a list of allowed values also has to exist while the code runs, write the values first and derive the type. `as const` keeps the exact words.

@code ts One list, one type
Roles are listed once. Derive `Role` from `ROLES`, write `isRole`, and make `LABELS` require a label for every role.
== starter
const ROLES = ["nurse", "doctor", "admin"];

type Role = string;

const LABELS: Record<string, string> = {
  nurse: "Nurse",
  doctor: "Doctor",
};

function isRole(value: string): value is Role {
  return true;
}
== solution
const ROLES = ["nurse", "doctor", "admin"] as const;

type Role = (typeof ROLES)[number];

const LABELS: Record<Role, string> = {
  nurse: "Nurse",
  doctor: "Doctor",
  admin: "Administrator",
};

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}
== tests
typeIs<Equal<Role, "nurse" | "doctor" | "admin">>();
typeIs<Equal<keyof typeof LABELS, Role>>();
check("a real role", isRole("nurse"), true);
check("not a role", isRole("Nurse"), false);
check("every role has a label", ROLES.every((r) => Boolean(LABELS[r])), true);
== wrong
const ROLES = ["nurse", "doctor", "admin"];
type Role = "nurse" | "doctor" | "admin";
const LABELS: Record<Role, string> = { nurse: "Nurse", doctor: "Doctor", admin: "Admin" };
function isRole(value: string): value is Role { return true; }
== hint
`as const` after the array keeps the words. `(typeof ROLES)[number]` means "the type of any element".
== hint
`Record<Role, string>` demands all the keys. To call `includes` with any string, view the list as `readonly string[]`.
== why
Add `"porter"` to `ROLES` and the checker points at `LABELS` until you give it a label. The list is the only place to edit.
@end

## Built-in helpers

| Helper | Gives you |
|---|---|
| `Partial<T>` | every property optional |
| `Required<T>`, `Readonly<T>` | every property required, or readonly |
| `Pick<T, K>`, `Omit<T, K>` | only those keys, or all but those |
| `Record<K, V>` | an object with keys `K` and values `V` |
| `ReturnType<F>`, `Parameters<F>` | what a function returns, or takes |

@quiz `type Public = Omit<User, "pasword">` has a typo. What happens?
- A type error: `User` has no `pasword` | `Pick` would complain. `Omit` accepts any key.
+ It compiles, and `Public` still has `password` | Right. Nothing matched, so nothing was removed. For secrets, list what you allow with `Pick`.
- `Public` becomes `never` | Removing a key that isn't there leaves the type as it was.

@end

@sort Which helper fits?
== buckets
Pick or Omit
Partial
Record
== items
1 A list view that shows only the name and time | You're choosing some of the keys.
2 A patch request that may change any field | Each property may be left out.
3 Opening hours for each day of the week | A fixed set of keys, all with the same kind of value.
1 A new-record form, without the server's `id` | All the keys except one.
== why
Types only describe. To keep a password out of a real response, the code has to build an object without it.
@end

@code ts Patch without touching the id
`update(record, changes)` returns a new record with the changes. It must work for any type with a string `id`, must not allow changing `id`, and must not allow unknown fields.
== starter
function update<T extends { id: string }>(record: T, changes: any): T {
  return { ...record, ...changes };
}
== solution
function update<T extends { id: string }>(record: T, changes: Partial<Omit<T, "id">>): T {
  return { ...record, ...changes };
}
== tests
const a = { id: "a1", patient: "Ravi", minutes: 20 };
const b = update(a, { minutes: 30 });
check("changed", b.minutes, 30);
check("kept", b.patient, "Ravi");
check("the original is untouched", a.minutes, 20);
const mistakes = () => {
  // @ts-expect-error: the id is fixed
  update(a, { id: "other" });
  // @ts-expect-error: no such field
  update(a, { minuets: 5 });
  // @ts-expect-error: minutes is a number
  update(a, { minutes: "30" });
};
== wrong
function update<T extends { id: string }>(record: T, changes: Partial<T>): T {
  return { ...record, ...changes };
}
== hint
Combine two helpers: remove `id`, then make the rest optional.
== hint
`changes: Partial<Omit<T, "id">>`
== why
These helpers nest, and you read them from the inside out: all of `T`, without `id`, each part optional.
@end

## How the helpers work

A **mapped type** loops over keys. `Partial` is one line:

```ts
type MyPartial<T> = { [K in keyof T]?: T[K] };
```

@code ts Make your own
A form keeps an error message for some fields. Write `Errors<T>`: the same keys as `T`, each optional, each a `string`.
== starter
type Errors<T> = unknown;
== solution
type Errors<T> = { [K in keyof T]?: string };
== tests
type Form = { name: string; age: number };
typeIs<Equal<Errors<Form>, { name?: string; age?: string }>>();
const e: Errors<Form> = { age: "Too young" };
check("usable", e.age, "Too young");
== wrong
type Errors<T> = { [K in keyof T]: string };
== wrong
type Errors<T> = Partial<T>;
== hint
Start from `[K in keyof T]` and choose what goes on the right.
== hint
Add `?` after the closing square bracket to make each one optional.
== why
The key names come from `T`, so the error object can't mention a field the form doesn't have.
@end

@ask
? Should every type be derived?
No. Derive when two things must change together. If an API response and a form only look alike today, separate types are clearer.
? What does `?` or `readonly` with a minus mean in a mapped type?
`-?` removes optional and `-readonly` removes readonly. `Required<T>` is written that way.
@end

@card How do you get a union type from an array of values? :: Declare it <code>as const</code>, then <code>(typeof LIST)[number]</code>.
@card What is <code>keyof T</code>? :: The union of T's property names.
@card What does a mapped type do? :: Builds an object type by looping over a set of keys.
