---
kind: capstone
title: Typed form library
pitch: A small form and validation library where a misspelt field name is an error in the editor, and value types are worked out from the form itself.
line: ts
kit: ts
level: 3
hours: 5
skills: generics, mapped types, inference, validation, form UX
needs: ts/building-types, ts/types-that-compute, ts/typing-real-code
stretch: Add an async check, such as whether an email is already registered; Support a list of repeated fields; Wire the form state to a React component with useSyncExternalStore
---
A chain of physiotherapy clinics takes bookings through a dozen web forms, each with hand-written checking. Last month a developer read `values.phoneNumber` where the field was called `phone`. Every booking saved an empty phone number for nine days, and nothing complained.

Sam, the lead, wants one small library. "I describe a form once. The types follow from that. If I misspell a field, the editor tells me. The front desk also hates forms that shout at them before they've finished typing, so sort that out too."

One more thing from Sam: "Remember that a browser sends everything as text, and sends nothing at all for a box that isn't ticked."

The checks here include **type tests**: `typeIs<Equal<A, B>>()` fails to compile unless the types match, and a `// @ts-expect-error` line fails unless the line under it is an error.

@start
== starter
type Result<T> = { ok: true; value: T } | { ok: false; error: string };
type Field<T> = { parse(raw: unknown): any };

function text(): Field<string> {
  return { parse: (raw) => ({ ok: true, value: raw }) };
}
function number(): Field<number> {
  return { parse: (raw) => ({ ok: true, value: raw }) };
}
function checkbox(): Field<boolean> {
  return { parse: (raw) => ({ ok: true, value: raw }) };
}
@end

@milestone Fields that parse
A **field** turns raw form input, typed as `unknown`, into a `Result<T>`. Write `text()`, `number()` and `checkbox()`.

- Text is trimmed. Nothing but spaces, or nothing at all, gives the error `Required`.
- A number box sends text. Empty is `Required`, and anything that isn't a finite number is `Enter a number`.
- A ticked box sends `"on"` (or `true` from your own code). An unticked one sends nothing, which means `false`.
== tests
{
const name = text().parse("  Asha  ");
typeIs<Equal<typeof name, Result<string>>>();
check("text is trimmed", name, { ok: true, value: "Asha" });
check("blank text is missing", [text().parse("   "), text().parse(undefined)], [{ ok: false, error: "Required" }, { ok: false, error: "Required" }]);
const age = number().parse(" 42 ");
typeIs<Equal<typeof age, Result<number>>>();
check("numbers arrive as text", age, { ok: true, value: 42 });
check("an empty number box is not 0", number().parse(""), { ok: false, error: "Required" });
check("words are not numbers", [number().parse("12a").ok, number().parse("Infinity").ok], [false, false]);
const agreed = checkbox().parse("on");
typeIs<Equal<typeof agreed, Result<boolean>>>();
check("ticked and unticked", [agreed, checkbox().parse(undefined)], [{ ok: true, value: true }, { ok: true, value: false }]);
}
== hint
Change `Field<T>` so `parse` returns `Result<T>`. The compiler will then guide you.
== hint
Narrow before using: `typeof raw === "string"`. A small helper that returns the trimmed text, or `""`, serves two fields.
== hint
`Number("")` is 0, which is why the empty check has to come first. `Number.isFinite` rejects both `NaN` and `Infinity`.
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

type Field<T> = { parse(raw: unknown): Result<T> };

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });
const clean = (raw: unknown) => (typeof raw === "string" ? raw.trim() : "");

function field<T>(parse: (raw: unknown) => Result<T>): Field<T> {
  return { parse };
}

function text(): Field<string> {
  return field((raw) => {
    const value = clean(raw);
    return value === "" ? fail("Required") : ok(value);
  });
}

function number(): Field<number> {
  return field((raw) => {
    const value = clean(raw);
    if (value === "") return fail("Required");
    const n = Number(value);
    return Number.isFinite(n) ? ok(n) : fail("Enter a number");
  });
}

function checkbox(): Field<boolean> {
  return field((raw) => ok(raw === "on" || raw === true));
}
== why
The input is `unknown` on purpose. Whatever your types say, a form, a URL or a script can send anything. A field is the border: untrusted on one side, `T` on the other.
@end

@milestone A form that knows its fields
`form(shape)` takes an object of fields. Its `parse(raw)` returns either `{ ok: true, values }` or `{ ok: false, errors }`, with one message for **each** failing field. Keys that aren't in the form are dropped.

Also write a type `Infer<F>`, so that `Infer<typeof myForm>` is the values type. For `{ name: text(), age: number() }` it's `{ name: string; age: number }`. Nobody writes it by hand.
== tests
{
const booking = form({ name: text(), age: number(), reminders: checkbox() });
type Booking = Infer<typeof booking>;
typeIs<Equal<Booking, { name: string; age: number; reminders: boolean }>>();
const good = booking.parse({ name: " Asha ", age: "31", admin: "true" });
check("typed values, and nothing extra gets through", good, { ok: true, values: { name: "Asha", age: 31, reminders: false } });
const bad = booking.parse({ age: "old" });
check("every error at once, by field", bad, { ok: false, errors: { name: "Required", age: "Enter a number" } });
const mistakes = () => {
  if (good.ok) {
    // @ts-expect-error: the field is called name
    good.values.fullName;
  }
  if (!bad.ok) {
    // @ts-expect-error: no such field
    bad.errors.phone;
  }
  // @ts-expect-error: check ok before reading values
  booking.parse({}).values;
};
}
== hint
Make `form` generic over the whole shape: `<S extends Record<string, Field<unknown>>>(shape: S)`.
== hint
A mapped type walks the shape: `{ [K in keyof S]: ... }`, and inside, `S[K] extends Field<infer T> ? T : never`.
== hint
Errors are `Partial<Record<keyof S, string>>`. For `Infer`, you can match the successful branch of `parse`'s return type with `Extract` and `infer`.
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

type Field<T> = { parse(raw: unknown): Result<T> };

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });
const clean = (raw: unknown) => (typeof raw === "string" ? raw.trim() : "");

function field<T>(parse: (raw: unknown) => Result<T>): Field<T> {
  return { parse };
}

function text(): Field<string> {
  return field((raw) => {
    const value = clean(raw);
    return value === "" ? fail("Required") : ok(value);
  });
}

function number(): Field<number> {
  return field((raw) => {
    const value = clean(raw);
    if (value === "") return fail("Required");
    const n = Number(value);
    return Number.isFinite(n) ? ok(n) : fail("Enter a number");
  });
}

function checkbox(): Field<boolean> {
  return field((raw) => ok(raw === "on" || raw === true));
}

type Shape = Record<string, Field<unknown>>;
type ValueOf<F> = F extends Field<infer T> ? T : never;
type Values<S extends Shape> = { [K in keyof S]: ValueOf<S[K]> };
type Errors<S extends Shape> = Partial<Record<keyof S, string>>;
type FormResult<S extends Shape> = { ok: true; values: Values<S> } | { ok: false; errors: Errors<S> };
type Infer<F> = F extends { parse(raw: Record<string, unknown>): infer R }
  ? Extract<R, { ok: true }> extends { values: infer V } ? V : never
  : never;

function form<S extends Shape>(shape: S) {
  return {
    parse(raw: Record<string, unknown>): FormResult<S> {
      const values: Record<string, unknown> = {};
      const errors: Record<string, string> = {};
      for (const [name, f] of Object.entries(shape)) {
        const result = f.parse(raw[name]);
        if (result.ok) values[name] = result.value;
        else errors[name] = result.error;
      }
      return Object.keys(errors).length
        ? { ok: false, errors: errors as Errors<S> }
        : { ok: true, values: values as Values<S> };
    },
  };
}
== why
The shape is written once, and the value type, the error keys and every misspelling check come from it. Inside `parse` you may need an `as` cast or two where the compiler can't follow a loop. Keep them there, next to the code that makes them true.
@end

@milestone Rules, optional fields and choices
- `field.refine(test, message)` gives a **new** field that also runs `test` on the parsed value. An earlier failure wins.
- `field.optional()` accepts blank input as `undefined`, and its type says so. Anything typed is still checked.
- `choice([...])` accepts only those strings, and its type is the union of them, without the caller writing `as const`.
== tests
{
const password = text().refine((s) => s.length >= 8, "At least 8 characters");
check("a rule can reject a value", password.parse("abc"), { ok: false, error: "At least 8 characters" });
check("the first problem wins", password.refine((s) => /\d/.test(s), "Add a digit").parse(""), { ok: false, error: "Required" });
password.refine(() => false, "never");
check("adding a rule leaves the original alone", password.parse("longenough").ok, true);
const seats = number().refine((n) => Number.isInteger(n) && n > 0, "Whole number above 0").optional();
const s = seats.parse("");
typeIs<Equal<typeof s, Result<number | undefined>>>();
check("optional accepts nothing", s, { ok: true, value: undefined });
check("but still checks what is typed", [seats.parse("2.5").ok, seats.parse("x").ok, seats.parse("3").ok], [false, false, true]);
const visit = form({ kind: choice(["new", "follow-up"]), note: text().optional() });
typeIs<Equal<Infer<typeof visit>, { kind: "new" | "follow-up"; note: string | undefined }>>();
check("only the listed choices", [visit.parse({ kind: "new" }).ok, visit.parse({ kind: "walk-in" }).ok], [true, false]);
}
== hint
A helper `field(parse)` can attach `refine` and `optional` to any parse function, so every kind of field gets both.
== hint
`optional` wraps: blank input gives `undefined`, anything else goes to the original `parse`. The return type is `Field<T | undefined>`.
== hint
`function choice<const O extends readonly string[]>(options: O): Field<O[number]>` keeps the literal strings.
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

type Field<T> = {
  parse(raw: unknown): Result<T>;
  refine(test: (value: T) => boolean, message: string): Field<T>;
  optional(): Field<T | undefined>;
};

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });
const clean = (raw: unknown) => (typeof raw === "string" ? raw.trim() : "");
const blank = (raw: unknown) => raw === undefined || (typeof raw === "string" && raw.trim() === "");

function field<T>(parse: (raw: unknown) => Result<T>): Field<T> {
  return {
    parse,
    refine(test, message) {
      return field((raw) => {
        const result = parse(raw);
        if (!result.ok) return result;
        return test(result.value) ? result : fail(message);
      });
    },
    optional() {
      return field<T | undefined>((raw) => (blank(raw) ? ok(undefined) : parse(raw)));
    },
  };
}

function text(): Field<string> {
  return field((raw) => (blank(raw) ? fail("Required") : ok(clean(raw))));
}

function number(): Field<number> {
  return field((raw) => {
    if (blank(raw)) return fail("Required");
    const n = Number(clean(raw) || NaN);
    return Number.isFinite(n) ? ok(n) : fail("Enter a number");
  });
}

function checkbox(): Field<boolean> {
  return field((raw) => ok(raw === "on" || raw === true));
}

function choice<const O extends readonly string[]>(options: O): Field<O[number]> {
  return field((raw) => {
    const value = clean(raw);
    if (value === "") return fail("Required");
    return options.includes(value) ? ok(value as O[number]) : fail("Choose one of the options");
  });
}

type Shape = Record<string, Field<unknown>>;
type ValueOf<F> = F extends Field<infer T> ? T : never;
type Values<S extends Shape> = { [K in keyof S]: ValueOf<S[K]> };
type Errors<S extends Shape> = Partial<Record<keyof S, string>>;
type FormResult<S extends Shape> = { ok: true; values: Values<S> } | { ok: false; errors: Errors<S> };
type Infer<F> = F extends { parse(raw: Record<string, unknown>): infer R }
  ? Extract<R, { ok: true }> extends { values: infer V } ? V : never
  : never;

function form<S extends Shape>(shape: S) {
  return {
    parse(raw: Record<string, unknown>): FormResult<S> {
      const values: Record<string, unknown> = {};
      const errors: Record<string, string> = {};
      for (const [name, f] of Object.entries(shape)) {
        const result = f.parse(raw[name]);
        if (result.ok) values[name] = result.value;
        else errors[name] = result.error;
      }
      return Object.keys(errors).length
        ? { ok: false, errors: errors as Errors<S> }
        : { ok: true, values: values as Values<S> };
    },
  };
}
== why
Each method returns a new field and changes nothing. A `password` field shared by two forms can't pick up one form's extra rule in the other. The cost is a few more objects, which nobody will ever measure.
@end

@milestone Rules across fields
Some rules need two values: the passwords match, the end is after the start. Add `form(...).check(fieldName, test, message)`. `test` receives the typed values, and the message is filed under `fieldName`. `check` returns a new form, so calls can be chained.

Run these rules only when **every** field has parsed.
== tests
{
const account = form({ password: text(), confirm: text(), from: number(), to: number().optional() })
  .check("confirm", (v) => v.password === v.confirm, "Passwords differ")
  .check("to", (v) => v.to === undefined || v.to > v.from, "Must be after the start");
const filled = { password: "abc", confirm: "abd", from: "9", to: "8" };
check("rules can compare fields", account.parse(filled), { ok: false, errors: { confirm: "Passwords differ", to: "Must be after the start" } });
check("all satisfied", account.parse({ password: "a", confirm: "a", from: "9" }).ok, true);
let ran = 0;
const spy = form({ a: text() }).check("a", () => { ran++; return true; }, "x");
spy.parse({});
check("rules wait until every field is valid", ran, 0);
typeIs<Equal<Infer<typeof spy>, { a: string }>>();
const mistakes = () => {
  // @ts-expect-error: no such field to hang an error on
  account.check("confirmation", () => true, "x");
  // @ts-expect-error: no such value to read
  account.check("to", (v) => v.until > 1, "x");
};
}
== hint
Give `form` a second parameter holding the rules so far. `check` calls `form` again with one more.
== hint
Type the name as `keyof S` and the test as `(values: Values<S>) => boolean`.
== hint
Return early when any field failed. Only after that is it true that `values` is a complete `Values<S>`.
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

type Field<T> = {
  parse(raw: unknown): Result<T>;
  refine(test: (value: T) => boolean, message: string): Field<T>;
  optional(): Field<T | undefined>;
};

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });
const clean = (raw: unknown) => (typeof raw === "string" ? raw.trim() : "");
const blank = (raw: unknown) => raw === undefined || (typeof raw === "string" && raw.trim() === "");

function field<T>(parse: (raw: unknown) => Result<T>): Field<T> {
  return {
    parse,
    refine(test, message) {
      return field((raw) => {
        const result = parse(raw);
        if (!result.ok) return result;
        return test(result.value) ? result : fail(message);
      });
    },
    optional() {
      return field<T | undefined>((raw) => (blank(raw) ? ok(undefined) : parse(raw)));
    },
  };
}

function text(): Field<string> {
  return field((raw) => (blank(raw) ? fail("Required") : ok(clean(raw))));
}

function number(): Field<number> {
  return field((raw) => {
    if (blank(raw)) return fail("Required");
    const n = Number(clean(raw) || NaN);
    return Number.isFinite(n) ? ok(n) : fail("Enter a number");
  });
}

function checkbox(): Field<boolean> {
  return field((raw) => ok(raw === "on" || raw === true));
}

function choice<const O extends readonly string[]>(options: O): Field<O[number]> {
  return field((raw) => {
    const value = clean(raw);
    if (value === "") return fail("Required");
    return options.includes(value) ? ok(value as O[number]) : fail("Choose one of the options");
  });
}

type Shape = Record<string, Field<unknown>>;
type ValueOf<F> = F extends Field<infer T> ? T : never;
type Values<S extends Shape> = { [K in keyof S]: ValueOf<S[K]> };
type Errors<S extends Shape> = Partial<Record<keyof S, string>>;
type FormResult<S extends Shape> = { ok: true; values: Values<S> } | { ok: false; errors: Errors<S> };
type Infer<F> = F extends { parse(raw: Record<string, unknown>): infer R }
  ? Extract<R, { ok: true }> extends { values: infer V } ? V : never
  : never;

type Rule<S extends Shape> = { field: keyof S; test: (values: Values<S>) => boolean; message: string };
type Form<S extends Shape> = {
  parse(raw: Record<string, unknown>): FormResult<S>;
  check(field: keyof S, test: (values: Values<S>) => boolean, message: string): Form<S>;
};

function form<S extends Shape>(shape: S, rules: Rule<S>[] = []): Form<S> {
  return {
    parse(raw) {
      const values: Record<string, unknown> = {};
      const errors: Errors<S> = {};
      for (const name of Object.keys(shape) as (keyof S & string)[]) {
        const result = shape[name].parse(raw[name]);
        if (result.ok) values[name] = result.value;
        else errors[name] = result.error;
      }
      if (Object.keys(errors).length) return { ok: false, errors };

      const typed = values as Values<S>;
      for (const rule of rules) {
        if (!errors[rule.field] && !rule.test(typed)) errors[rule.field] = rule.message;
      }
      return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values: typed };
    },
    check(field, test, message) {
      return form(shape, [...rules, { field, test, message }]);
    },
  };
}
== why
Waiting has a cost: someone with a blank phone number learns about the mismatched passwords only on the second try. In return, `test` can trust its types: `v.from` really is a number, never missing. Running rules on half-parsed values would force every rule to check for `undefined`, and the types would have to admit it.
@end

@milestone State that waits its turn
`formState(myForm)` holds what's been typed. It has:

- `set(name, value)`: text for text-like fields, `true` or `false` for checkboxes
- `blur(name)`: the person has left the field
- `errorFor(name)`: the message, but only after they've left that field or tried to submit
- `submit(send)`: resolves `false` if there are errors or a send is already running, otherwise awaits `send(values)` and resolves `true`
- `isSending()`
== tests
export {};
{
const signup = form({ email: text().refine((s) => s.includes("@"), "Enter an email"), terms: checkbox().refine((v) => v, "Please accept") });
const state = formState(signup);
check("a fresh form shows no errors", [state.errorFor("email"), state.errorFor("terms")], [undefined, undefined]);
state.set("email", "asha");
check("still quiet while typing", state.errorFor("email"), undefined);
state.blur("email");
check("speaks up after leaving the field", [state.errorFor("email"), state.errorFor("terms")], ["Enter an email", undefined]);
state.set("email", "asha@example.com");
check("and clears as soon as it is fixed", state.errorFor("email"), undefined);
let sent: unknown[] = [];
check("submit refuses a form with errors", await state.submit((v) => { sent.push(v); }), false);
check("then shows every error", state.errorFor("terms"), "Please accept");
state.set("terms", true);
let release = () => {};
const slow = (v: Infer<typeof signup>) => new Promise<void>((done) => { sent.push(v); release = done; });
const first = state.submit(slow);
check("knows it is sending", state.isSending(), true);
check("a second click sends nothing", await state.submit(slow), false);
release();
check("the first one succeeds", await first, true);
check("sent exactly once, with typed values", sent, [{ email: "asha@example.com", terms: true }]);
await state.submit(() => { throw new Error("offline"); }).catch(() => {});
check("a failed send can be tried again", state.isSending(), false);
const mistakes = () => {
  // @ts-expect-error: misspelt field
  state.set("emial", "x");
  // @ts-expect-error: a checkbox takes true or false
  state.set("terms", "yes");
  // @ts-expect-error: a text box takes text
  state.set("email", true);
  // @ts-expect-error: the handler is promised these values only
  state.submit((v) => v.phone);
};
}
== hint
Keep the raw input, not parsed values. Parse when asked, and the errors can never be stale.
== hint
Two flags and a set are enough: which fields were left, whether submit was tried, and whether a send is running.
== hint
Reset the sending flag in `finally`. For the type of `set`: `[NonNullable<T>] extends [boolean] ? boolean : string`. The square brackets stop `boolean` being split into `true` and `false`.
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

type Field<T> = {
  parse(raw: unknown): Result<T>;
  refine(test: (value: T) => boolean, message: string): Field<T>;
  optional(): Field<T | undefined>;
};

const ok = <T,>(value: T): Result<T> => ({ ok: true, value });
const fail = <T,>(error: string): Result<T> => ({ ok: false, error });
const clean = (raw: unknown) => (typeof raw === "string" ? raw.trim() : "");
const blank = (raw: unknown) => raw === undefined || (typeof raw === "string" && raw.trim() === "");

function field<T>(parse: (raw: unknown) => Result<T>): Field<T> {
  return {
    parse,
    refine(test, message) {
      return field((raw) => {
        const result = parse(raw);
        if (!result.ok) return result;
        return test(result.value) ? result : fail(message);
      });
    },
    optional() {
      return field<T | undefined>((raw) => (blank(raw) ? ok(undefined) : parse(raw)));
    },
  };
}

function text(): Field<string> {
  return field((raw) => (blank(raw) ? fail("Required") : ok(clean(raw))));
}

function number(): Field<number> {
  return field((raw) => {
    if (blank(raw)) return fail("Required");
    const n = Number(clean(raw) || NaN);
    return Number.isFinite(n) ? ok(n) : fail("Enter a number");
  });
}

function checkbox(): Field<boolean> {
  return field((raw) => ok(raw === "on" || raw === true));
}

function choice<const O extends readonly string[]>(options: O): Field<O[number]> {
  return field((raw) => {
    const value = clean(raw);
    if (value === "") return fail("Required");
    return options.includes(value) ? ok(value as O[number]) : fail("Choose one of the options");
  });
}

type Shape = Record<string, Field<unknown>>;
type ValueOf<F> = F extends Field<infer T> ? T : never;
type Values<S extends Shape> = { [K in keyof S]: ValueOf<S[K]> };
type Errors<S extends Shape> = Partial<Record<keyof S, string>>;
type FormResult<S extends Shape> = { ok: true; values: Values<S> } | { ok: false; errors: Errors<S> };
type Infer<F> = F extends { parse(raw: Record<string, unknown>): infer R }
  ? Extract<R, { ok: true }> extends { values: infer V } ? V : never
  : never;

type Rule<S extends Shape> = { field: keyof S; test: (values: Values<S>) => boolean; message: string };
type Form<S extends Shape> = {
  parse(raw: Record<string, unknown>): FormResult<S>;
  check(field: keyof S, test: (values: Values<S>) => boolean, message: string): Form<S>;
};

function form<S extends Shape>(shape: S, rules: Rule<S>[] = []): Form<S> {
  return {
    parse(raw) {
      const values: Record<string, unknown> = {};
      const errors: Errors<S> = {};
      for (const name of Object.keys(shape) as (keyof S & string)[]) {
        const result = shape[name].parse(raw[name]);
        if (result.ok) values[name] = result.value;
        else errors[name] = result.error;
      }
      if (Object.keys(errors).length) return { ok: false, errors };

      const typed = values as Values<S>;
      for (const rule of rules) {
        if (!errors[rule.field] && !rule.test(typed)) errors[rule.field] = rule.message;
      }
      return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values: typed };
    },
    check(field, test, message) {
      return form(shape, [...rules, { field, test, message }]);
    },
  };
}

type RawOf<T> = [NonNullable<T>] extends [boolean] ? boolean : string;

function formState<S extends Shape>(definition: Form<S>) {
  const raw: Record<string, unknown> = {};
  const touched = new Set<keyof S>();
  let submitted = false;
  let sending = false;

  return {
    set<K extends keyof S & string>(name: K, value: RawOf<ValueOf<S[K]>>): void {
      raw[name] = value;
    },
    blur(name: keyof S): void {
      touched.add(name);
    },
    errorFor(name: keyof S): string | undefined {
      if (!submitted && !touched.has(name)) return undefined;
      const result = definition.parse(raw);
      return result.ok ? undefined : result.errors[name];
    },
    isSending: () => sending,
    async submit(send: (values: Values<S>) => Promise<void> | void): Promise<boolean> {
      submitted = true;
      const result = definition.parse(raw);
      if (!result.ok || sending) return false;
      sending = true;
      try {
        await send(result.values);
        return true;
      } finally {
        sending = false;
      }
    },
  };
}
== why
"Stay quiet until they've left the field, then update as they type" is the timing that doesn't scold someone halfway through an email address, and confirms the moment it's fixed. The `sending` flag matters as much: without it, a double click books two appointments. A server must still refuse duplicates and validate again, because anyone can skip your page.
@end
