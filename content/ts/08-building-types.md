---
title: Types from other types
goal: Write each fact once and derive the other types from it.
min: 20
v: 2
needs: ts/generics, ts/shapes
---
A clinic app has an `Appointment`. Then someone needs a type for the edit form, one for the list view and one for a change request. Written by hand, that's four types repeating the same names. The day `minutes` becomes `duration`, somebody updates three of them.

@pic One source, the rest computed
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="70" width="170" height="50" rx="8"/>
  <text class="code" x="95" y="101">Appointment</text>
  <path d="M180 95l88-58M180 95h88M180 95l88 58"/>
  <rect class="box" x="268" y="14" width="182" height="44" rx="8"/>
  <text x="359" y="42">edit form</text>
  <rect class="box" x="268" y="73" width="182" height="44" rx="8"/>
  <text x="359" y="101">list view</text>
  <rect class="box" x="268" y="132" width="182" height="44" rx="8"/>
  <text x="359" y="160">change request</text>
</svg>
== alt
The type Appointment on the left has lines to three other types: the edit form, the list view and the change request.
@end

TypeScript can compute one type from another. Change the source and the others follow.

### Read a type out of something

@see ts Three small tools
type Appointment = { id: string; patient: string; minutes: number };
type Field = keyof Appointment;          // "id" | "patient" | "minutes"
type Minutes = Appointment["minutes"];   // number
const defaults = { minutes: 20 };
type Defaults = typeof defaults;         // { minutes: number }
const f: Field = "patient";
console.log(f);
== output
patient
@end

`keyof T` is the union of `T`'s property names. `T["minutes"]` is that property's type. `T[number]` is the type of an item, when `T` is an array type. `typeof value` is the type the checker already has for a value.

This `typeof` is a different operator from the one in running code. It gives a type and is erased.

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
Read it from the right. `config` is a value, `typeof config` is its type, and `keyof` of that type is the union of its names, which here has one member.
== step 2
| expr~: keyof typeof config
| expr~: keyof «{ theme: string }»
`typeof` goes first, turning the value into its type.
== step 2
| expr~: «"theme"»
`keyof` lists the property names. Add a second property to `config` and `Key` grows with it.
== step 3
| expr~: "colour" into "theme"
`"colour"` isn't in the union, so the assignment is refused.
@end

## Start from the values

Types are erased, so you can't loop over one while the program runs. When you need the list at run time too, write the value first and derive the type from it.

@anatomy ts A union from a list
const ROLES = ["nurse", "doctor"] as const;
type Role = (typeof ROLES)[number];
== part as const :: Keep the words | Without it the list is only a `string[]`.
== part typeof ROLES :: Its type | From the value to a type.
== part [number] :: Any item | The type of whatever stands at a number.
@end

@code ts One list, one type
Roles are listed once. Derive `Role` from `ROLES`, make `LABELS` require a label for every role, and write `isRole`.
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
`as const` after the array keeps the exact words. `(typeof ROLES)[number]` means "the type of any element".
== hint
`Record<Role, string>` demands every key. To call `includes` with any string, view the list as `readonly string[]`.
== why
Add `"porter"` to `ROLES` and the checker points at `LABELS` until you give it a label. Without `as const`, `ROLES` would be a `string[]` and `(typeof ROLES)[number]` would be plain `string`.
@end

## Helpers that come with TypeScript

These generic types are always there. `T` is a type you give them, and `K` is a key or a union of keys.

| For objects | Gives you |
|---|---|
| `Partial<T>`, `Required<T>` | every property optional, or required |
| `Readonly<T>` | every property read-only |
| `Pick<T, K>`, `Omit<T, K>` | only those keys, or all but those |
| `Record<K, V>` | keys `K` with values `V` |

| For unions and functions | Gives you |
|---|---|
| `Exclude<U, X>`, `Extract<U, X>` | members of `U` that don't fit `X`, or that do |
| `NonNullable<T>` | `T` without `null` and `undefined` |
| `Awaited<P>` | what `await` would give |
| `ReturnType<F>`, `Parameters<F>` | what a function type returns, or takes |

`ReturnType` wants a function **type**, so for a real function you write `ReturnType<typeof makeOrder>`.

### Work from the inside out

Helpers nest. Start at the innermost angle brackets and move outwards.

@walk ts A change request, worked out from the inside
== code
type Appointment = { id: string; patient: string; minutes: number };
type Change = Partial<Omit<Appointment, "id">>;
== step 2
| expr~: Partial<Omit<Appointment, "id">>
Two helpers. `Omit` is inside, so it's worked out first.
== step 2
| expr~: Partial<Omit<«{ id: string; patient: string; minutes: number }», "id">>
The name `Appointment` stands for this object type.
== step 2
| ask: What is left after Omit? :: patient and minutes | only id | all three, with id optional
| expr~: Partial<«{ patient: string; minutes: number }»>
`Omit` drops the `id` property and keeps the other two as they were.
== step 2
| expr~: «{ patient?: string; minutes?: number }»
`Partial` adds `?` to each property that's left. This is `Change`. It has no `id`, so a change request can't carry a new one.
@end

@sort Which helper fits?
== buckets
Pick or Omit
Partial
Record
Exclude or Extract
== items
1 A list view that shows only the name and time of a booking | You're choosing among an object's keys.
2 A request that may change any field of a profile | Every property may be left out.
3 Opening hours for each day of the week | A fixed set of keys that all hold the same kind of value.
1 A new-record form, without the server's `id` | All the keys but one.
4 Every order status except `"cancelled"` | The statuses are a union, and you're removing a member. `Omit` works on keys of objects.
4 Only the events in a union whose name starts with `user.` | You keep the members that fit a pattern.
== why
Ask what you're cutting: properties of an object, or members of a union. `Pick` and `Omit` do the first, `Extract` and `Exclude` the second.
@end

## A type never touches a value

A helper builds a new type. The object in memory is the same as before. This matters most for things you must not send out, such as passwords.

@predict ts The type has no password. What gets printed?
type User = { name: string; password: string };
type PublicUser = Omit<User, "password">;

const stored: User = { name: "Ada", password: "s3cret" };
const safe: PublicUser = stored;
console.log(JSON.stringify(safe));
== options
{"name":"Ada"}
{"name":"Ada","password":"s3cret"}
Type error: Property 'password' does not exist on type 'PublicUser'.
== output
{"name":"Ada","password":"s3cret"}
== why
A helper builds a new **type**. It never touches a value. `safe` and `stored` are one object, and it's allowed because an object with extra properties still fits the shape. To leave the password out of what you send, run code that builds a new object: `{ name: stored.name }`.
@end

@quiz `type Public = Omit<User, "pasword">` has a typo. What happens?
- A type error, because `User` has no `pasword` | `Pick` would complain. `Omit` accepts any key.
+ It compiles, and `Public` still has `password` | Right. No property matched, so none was removed. For secrets, list what you allow with `Pick`.
- `Public` becomes `never` | Removing a key that isn't there leaves the type as it was.
@end

@rule Sending an object to somebody else
- Build a new object with only the fields you mean to send.
- In the type, list what you allow with `Pick`. A property added later then stays out until you choose it.
@end

@code ts Patch without touching the id
`update(record, changes)` returns a new record with the changes applied. It must work for any type with a string `id`, must refuse a change to `id`, and must refuse unknown fields.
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
Because it's written in terms of `T`, the rule follows every record type you pass, including ones written next year.
@end

## Mapped types: how helpers are made

`Partial` isn't built into the checker. It's one line you could have written.

@anatomy ts A mapped type
type MyPartial<T> = { [K in keyof T]?: T[K] };
== part K in keyof T :: Each name | One property for every name in `T`.
== part ? :: Optional | Added to each property.
== part T[K] :: Its type | The type that property had.
@end

This is a **mapped type**. `readonly` before the bracket makes each property read-only. A minus takes a mark away: `Required<T>` is `{ [K in keyof T]-?: T[K] }`.

@word mapped type, mapped types :: A type that makes one property for each name in a union, such as every key of another type.

@walk ts Running a mapped type by hand
== code
type Check<T> = { [K in keyof T]: boolean };
type Form = { name: string; age: number };
type Valid = Check<Form>;
== step 3
| expr~: Check<Form>
| expr~: { [K in «keyof Form»]: boolean }
Put `Form` where `T` was.
== step 3
| expr~: { [K in «"name" | "age"»]: boolean }
`keyof Form` is the union of the two names. The mapped type now goes through that union.
== step 3
| K = "name"
| expr~: { «name: boolean»; ... }
First name. The right side says `boolean`, whatever the old type was.
== step 3
| K = "age"
| expr~: «{ name: boolean; age: boolean }»
Second name, same rule. No names are left, so the type is finished.
@end

@code ts Error messages for a form
A form may have an error message for any of its fields. Write `Errors<T>`: the same names as `T`, each optional, each a `string`.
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
Start from `{ [K in keyof T]: ... }` and decide what goes on the right.
== hint
Add `?` after the closing square bracket.
== why
The names come from `T`, so an error object can't mention a field the form doesn't have.
@end

## Helpers only go one level deep

`Partial`, `Readonly` and the rest change the top level. A property that holds an object keeps that object's type.

@predict ts The settings are Readonly. What does this print?
type Settings = { name: string; limits: { seats: number } };
const s: Readonly<Settings> = { name: "Hall", limits: { seats: 40 } };
s.limits.seats = 0;
console.log(s.limits.seats);
== options
0
40
Type error: Cannot assign to 'seats' because it is a read-only property.
== output
0
== why
`Readonly` marks `name` and `limits`, so `s.limits = ...` is refused. `seats` belongs to the inner object, which nobody marked.
@end

A mapped type can use itself on the right side, and that reaches every level. On a `string` or a `number`, a mapped type over `keyof T` gives the type back unchanged, so the repetition stops by itself.

@code ts Read-only all the way down
Write `DeepReadonly<T>`, so that nothing at any depth can be reassigned, including items inside arrays.
== starter
type DeepReadonly<T> = Readonly<T>;
== solution
type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };
== tests
type Trip = { title: string; stops: { city: string; nights: number }[] };
const trip: DeepReadonly<Trip> = { title: "Coast", stops: [{ city: "Porto", nights: 2 }] };
check("still readable", trip.stops[0].nights + 1, 3);
typeIs<Equal<DeepReadonly<string>, string>>();
const mistakes = () => {
  // @ts-expect-error: top level
  trip.title = "Hills";
  // @ts-expect-error: a property inside an array item
  trip.stops[0].nights = 5;
  // @ts-expect-error: a read-only array has no push
  trip.stops.push({ city: "Faro", nights: 1 });
};
== wrong
type DeepReadonly<T> = { readonly [K in keyof T]: Readonly<T[K]> };
== hint
It's a mapped type with `readonly` in front of the bracket.
== hint
What should each property's type be? The deep version of `T[K]`.
== why
When `T` is an array, a mapped type over it produces a read-only array and runs on the item type, which is why `push` disappears too. It's still only a check: nothing is frozen while the program runs.
@end

@why Why derive types at all
Two hand-written copies of one fact drift apart, and the checker can't know they were meant to match. A derived type states the relationship. When the source changes, every place that no longer fits turns red, at the line that has to change.

The cost is that a reader has to work the type out, as you did above. So derive when two things must change together. If a saved record and a form only happen to look alike today, two plain types are clearer and let them go separate ways.
@end

@deep Where the homemade versions differ
A mapped type over `keyof T` keeps each property's `readonly` and `?` unless you add or remove them, which is why `MyPartial` behaves like `Partial`. It has a catch with functions: `DeepReadonly` turns a function property into an object with no call signature, because a mapped type only copies properties. Library versions test for functions first, using a type that can choose, which the next lesson teaches.
@end

@ask
? An interviewer asks for the difference between `Pick` and `Omit`, and `Exclude` and `Extract`. What do I say?
The first pair cuts properties of an object type. The second pair cuts members of a union. Then offer to write `MyPartial` as a mapped type, which shows you know how they're built.
? Do these helpers cost anything when the program runs?
No. All of them are erased with the other types. The only run-time code in this lesson is the code you wrote.
? How do I check what a derived type came out as?
Hover over its name in your editor. If it shows the helpers instead of the result, hover over a value of that type, or over one of its properties.
? Should I use `Omit` or `Pick`?
`Pick` lists what goes through, so a property added later stays out until you choose it. `Omit` lets new properties through. For anything sent to other people, `Pick` is the safer habit.
@end

@card How do you get a union type from an array of values? :: Declare it <code>as const</code>, then <code>(typeof LIST)[number]</code>.
@card What does a mapped type do? :: Makes one property for each key in a union, using the type you write on the right.
@card What do <code>Omit</code> and <code>Pick</code> remove at run time? :: Nothing. They only build types.
@card How deep do <code>Partial</code> and <code>Readonly</code> reach? :: One level.
