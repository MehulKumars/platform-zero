---
title: Typing real code
goal: Type async work, expected failures, overloads, callbacks and React components.
min: 16
needs: ts/edges, js/async, js/unions
---
@predict ts Someone forgot a keyword.
async function price(): Promise<number> {
  return 4;
}
const total = price() + 1;
console.log(total);
== options
5
[object Promise]1
Type error: Operator '+' cannot be applied to types 'Promise<number>' and '1'.
== output
Type error: Operator '+' cannot be applied to types 'Promise<number>' and '1'.
== why
An `async` function returns `Promise<number>`, and the checker won't let you add to a promise. JavaScript would have produced `"[object Promise]1"`. `await` turns the `Promise<number>` back into a `number`.
@end

## Failures you expect

A `throw` doesn't appear in a function's type, and a caught value is `unknown`. For failures the caller should handle, return them. A union with a tag makes forgetting hard.

@code ts Turn a throw into a value
Write `attempt(run)`: it awaits `run()` and resolves to `{ ok: true, value }`, or to `{ ok: false, error }` where `error` is always an `Error`. The value's type must follow from `run`.
== starter
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function attempt(run: () => Promise<any>): Promise<any> {
  return await run();
}
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err : new Error(String(err)) };
  }
}
== tests
export {};
const good = await attempt(async () => 42);
typeIs<Equal<typeof good, Result<number>>>();
check("success", good, { ok: true, value: 42 });
const bad = await attempt(async (): Promise<string> => { throw "offline"; });
check("failure", bad.ok, false);
check("a thrown string becomes an Error", !bad.ok && bad.error instanceof Error && bad.error.message, "offline");
const misuse = () => {
  // @ts-expect-error: check ok before reading value
  good.value.toFixed();
};
== wrong
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (err) {
    return { ok: false, error: err as Error };
  }
}
== hint
Make it generic in `T`, the thing `run` resolves to, and return `Promise<Result<T>>`.
== hint
In `catch`, check `err instanceof Error` and wrap anything else with `new Error(String(err))`.
== why
The caller can't reach `value` without testing `ok` first. Keep `throw` for bugs, and use a result for outcomes like "card declined".
@end

## One function, two shapes

**Overloads** list several signatures, followed by one implementation that handles them all. Callers see only the signatures.

@code ts One or many
`find(id)` gives one user or `undefined`. `find([ids])` gives the list of users that exist. Add overloads so each call has the right type.
== starter
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];

function find(id: number | number[]): any {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== solution
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];

function find(id: number): User | undefined;
function find(ids: number[]): User[];
function find(id: number | number[]): User | User[] | undefined {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== tests
const one = find(1);
typeIs<Equal<typeof one, User | undefined>>();
const many = find([2, 9]);
typeIs<Equal<typeof many, User[]>>();
check("one", one?.name, "Asha");
check("many", many.map((u) => u.name), ["Ben"]);
== wrong
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];
function find(id: number | number[]): User | User[] | undefined {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== hint
Write two signatures without bodies above the function.
== hint
`function find(id: number): User | undefined;` and `function find(ids: number[]): User[];`
== why
The implementation's own signature is hidden from callers. If the shapes differ only a little, a union or two named functions is often clearer.
@end

@quiz `onSave` has the type `(id: string) => void`. May you pass `(id) => list.push(id)`, which returns a number?
+ Yes: a `void` callback may return something, and the caller ignores it | Right. It means "I won't use what you give back".
- No, the number doesn't match `void` | A function you write with `: void` may not return a value. A callback passed where a `void` function type is expected may.
- Only with `as any` | Nothing needs silencing.

@end

## Components in .tsx

Props are one object type. Event handlers get their type from React, such as `ChangeEvent<HTMLInputElement>`. Written inline, the type is inferred. The preview runs the code without checking types, so here your checks are about behaviour.

@web react A typed quantity picker
`Quantity` shows a number box and a **+** button. Typing 3 and pressing + should give 4. It gives 31 now, because the box's text is passed on as if it were a number. Fix it and type the props, with an optional `max`. **+** is disabled once the value reaches it.
== file src/Quantity.tsx
export default function Quantity(props: any) {
  return (
    <div>
      <label>
        Seats{' '}
        <input type="number" value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      </label>
      <button type="button" onClick={() => props.onChange(props.value + 1)}>+</button>
    </div>
  );
}
== lock src/App.tsx
import { useState } from 'react';
import Quantity from './Quantity.tsx';

export default function App() {
  const [seats, setSeats] = useState(1);
  return (
    <main>
      <Quantity value={seats} max={6} onChange={setSeats} />
      <p data-testid="total">Total: €{seats * 12}</p>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Quantity.tsx
import type { ChangeEvent } from 'react';

type Props = { value: number; max?: number; onChange: (next: number) => void };

export default function Quantity({ value, max = Infinity, onChange }: Props) {
  function typed(e: ChangeEvent<HTMLInputElement>) {
    onChange(Math.min(e.target.valueAsNumber || 0, max));
  }
  return (
    <div>
      <label>
        Seats <input type="number" value={value} onChange={typed} />
      </label>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
== wrong src/Quantity.tsx | declaring the type but still passing the text on
import type { ChangeEvent } from 'react';

type Props = { value: number; max?: number; onChange: (next: any) => void };

export default function Quantity({ value, max = Infinity, onChange }: Props) {
  return (
    <div>
      <label>
        Seats <input type="number" value={value} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} />
      </label>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
== tests
test('typing a number then pressing + adds one', async () => {
  const box = screen.getByLabelText('Seats');
  await user.tripleClick(box);
  await user.keyboard('3');
  await user.click(screen.getByRole('button', { name: '+' }));
  expect(screen.getByTestId('total')).toHaveTextContent('Total: €48');
});
test('+ stops at the maximum', async () => {
  const plus = screen.getByRole('button', { name: '+' });
  for (let i = 0; i < 9; i++) await user.click(plus);
  expect(screen.getByLabelText('Seats')).toHaveValue(6);
  expect(plus).toBeDisabled();
});
== hint
`e.target.value` is always text, even for a number box. `e.target.valueAsNumber` or `Number(...)` converts it.
== hint
`type Props = { value: number; max?: number; onChange: (next: number) => void }`
== why
With the real checker in your editor, passing `e.target.value` to `(next: number) => void` is an error at once. Here `any` had hidden it.
@end

@ask
? Should I annotate return types?
For exported functions, yes: it keeps the promise to callers stable and puts errors in the function instead of far away. Inside a module, inference is fine.
? Should I use `React.FC`?
You don't need it. Typing the props parameter of an ordinary function says the same thing and works with generic components.
? How do I type a `fetch` response?
`res.json()` returns `any`, which lets everything through. Treat it as `unknown` and check it with a guard or a schema.
@end

@card Why return a result type instead of throwing? :: The failure shows in the type, so the caller has to handle it.
@card What type does <code>e.target.value</code> have on an input? :: <code>string</code>, whatever the input's <code>type</code>.
