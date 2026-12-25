---
title: Server functions
goal: Change data with forms and server functions, check input on the server, and show the result.
min: 16
needs: next/data-streaming, react/state
---
Reading is half an app. To save a booking you need code on the server that the browser can call. Mark a function `'use server'` and Next.js makes that call for you: hand the function to a form's `action`, and it receives the form's `FormData`. No route and no `fetch`.

```js
'use server';

export async function join(formData) {
  const name = formData.get('name');
  // save it, then tell Next.js the page is out of date
  revalidatePath('/');
}
```

The inputs need a `name` attribute, because that's the key in `FormData`.

@web next Join the waiting list
Kayak trips are full, and people join a waiting list. Finish `join`: save the name with a parameterised query and make the list on the page update.
== file app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function join(formData) {
  // your code
}
== lock app/page.jsx
import { connection } from 'next/server';
import { db } from '../lib/db';
import { join } from './actions';

export default async function Page() {
  await connection();
  const people = db.prepare('select id, name from waiting order by id').all();

  return (
    <main>
      <h1>Waiting list</h1>
      <ul>{people.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      <form action={join}>
        <label>Name <input name="name" required /></label>
        <button>Join</button>
      </form>
    </main>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table waiting (id integer primary key, name text not null);
  insert into waiting (name) values ('Meera');
`);
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function join(formData) {
  const name = String(formData.get('name') ?? '').trim();
  if (!name) return;
  db.prepare('insert into waiting (name) values (?)').run(name);
  revalidatePath('/');
}
== wrong app/actions.js | saving, but never telling Next.js that the page is out of date
'use server';
import { db } from '../lib/db';

export async function join(formData) {
  db.prepare('insert into waiting (name) values (?)').run(formData.get('name'));
}
== wrong app/actions.js | gluing the name into the SQL, which breaks on an apostrophe and lets anyone inject
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function join(formData) {
  db.exec(`insert into waiting (name) values ('${formData.get('name')}')`);
  revalidatePath('/');
}
== tests
test('a new name appears on the list', async () => {
  await user.type(screen.getByLabelText('Name'), 'Jonas');
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await waitFor(() => expect($$('li').map((li) => li.textContent)).toEqual(['Meera', 'Jonas']));
});
test("a name like O'Brien is saved as typed", async () => {
  await user.type(screen.getByLabelText('Name'), "O'Brien");
  await user.click(screen.getByRole('button', { name: 'Join' }));
  await screen.findByText("O'Brien");
});
== hint
`formData.get('name')` gives the text. Insert it with `db.prepare('... values (?)').run(name)`.
== hint
After the insert, call `revalidatePath('/')`.
== why
The form sends a `POST`, your function runs on the server, and `revalidatePath` makes the same response carry the redrawn page.
@end

## Treat every server function as public

The button on your page isn't the only way to call it. Anyone can send that `POST` with any values they like. `required` and `max` in HTML help honest people and stop nobody, so check everything again on the server.

For mistakes a person can fix, **return** a message instead of throwing. `useActionState` gives a client component the latest returned value and a `pending` flag. The function then receives the previous state first: `(previousState, formData)`.

@web next Refuse bad bookings
A booking needs a name and 1 to 8 people. Make `book` refuse anything else with `{ error: '...' }` and save nothing. Show the error in the form with `role="alert"`.
== file app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  const name = formData.get('name');
  const people = Number(formData.get('people'));
  db.prepare('insert into bookings (name, people) values (?, ?)').run(name, people);
  revalidatePath('/');
  return { error: null };
}
== file app/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from './actions';

export default function BookingForm() {
  const [state, formAction, pending] = useActionState(book, { error: null });

  return (
    <form action={formAction}>
      <label>Name <input name="name" required /></label>
      <label>People <input name="people" type="number" min="1" max="8" required /></label>
      <button disabled={pending}>Book</button>
    </form>
  );
}
== lock app/page.jsx
import { connection } from 'next/server';
import { db } from '../lib/db';
import BookingForm from './booking-form';

export default async function Page() {
  await connection();
  const rows = db.prepare('select id, name, people from bookings').all();

  return (
    <main>
      <h1>Sunset paddle</h1>
      <BookingForm />
      <ul>{rows.map((r) => <li key={r.id}>{r.name}, {r.people}</li>)}</ul>
    </main>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec('create table bookings (id integer primary key, name text not null, people integer not null)');
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const people = Number(formData.get('people'));
  if (!name) return { error: 'Tell us your name.' };
  if (!Number.isInteger(people) || people < 1 || people > 8) {
    return { error: 'Choose 1 to 8 people.' };
  }
  db.prepare('insert into bookings (name, people) values (?, ?)').run(name, people);
  revalidatePath('/');
  return { error: null };
}
== solve app/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from './actions';

export default function BookingForm() {
  const [state, formAction, pending] = useActionState(book, { error: null });

  return (
    <form action={formAction}>
      <label>Name <input name="name" required /></label>
      <label>People <input name="people" type="number" min="1" max="8" required /></label>
      <button disabled={pending}>Book</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
== wrong app/actions.js | trusting the browser's required and max, and checking nothing on the server
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  db.prepare('insert into bookings (name, people) values (?, ?)').run(formData.get('name'), Number(formData.get('people')));
  revalidatePath('/');
  return { error: null };
}
== tests
test('a good booking is saved and listed', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ana');
  await user.type(screen.getByLabelText('People'), '3');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await screen.findByText('Ana, 3');
});
test('20 people are refused even without the browser limits', async () => {
  $$('input').forEach((input) => ['required', 'max', 'min'].forEach((a) => input.removeAttribute(a)));
  await user.type(screen.getByLabelText('Name'), 'Bo');
  await user.type(screen.getByLabelText('People'), '20');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await screen.findByRole('alert');
  expect(db('select * from bookings')).toHaveLength(0);
});
test('a blank name is refused too', async () => {
  $$('input').forEach((input) => input.removeAttribute('required'));
  await user.type(screen.getByLabelText('People'), '2');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await screen.findByRole('alert');
  expect(db('select * from bookings')).toHaveLength(0);
});
== hint
Check before the insert, and `return { error: '...' }` to leave early.
== hint
In the form: `{state.error && <p role="alert">{state.error}</p>}`.
== why
The tests strip the HTML limits, which is what a hand-written request does. In real projects a schema library such as `zod` keeps these checks short. React also clears the fields after a form action, so return the typed values and use `defaultValue` if you want to keep them.
@end

@quiz A sign-up form's email is already taken. What should the server function do?
- Throw an error | The nearest `error.jsx` would replace the form over an ordinary mistake.
+ Return a message the form can show next to the field | Right. It's expected, and the person can fix it.
- Do nothing | The person presses again and wonders what happened.

@end

## Going somewhere else

`redirect('/thanks')`, from `next/navigation`, sends the person on after saving. It works by throwing.

@predict js redirect throws. What does this print?
function redirect(to) {
  throw new Error('redirect to ' + to);
}
try {
  console.log('saved');
  redirect('/thanks');
} catch (error) {
  console.log('Could not save');
}
== options
saved
saved\nCould not save
saved\nredirect to /thanks
== output
saved
Could not save
== why
The `catch` swallows the redirect and reports a failure that didn't happen. Call `redirect` after the `try` block, and revalidate before it.
@end

## Don't make people wait to see their own tap

A save can take a second. `useOptimistic` shows the expected result at once, and drops it when the real data arrives or the save fails.

```js
const [shown, addShown] = useOptimistic(items, (current, text) => [...current, { id: `new-${current.length}`, text }]);
```

@web next Make the list feel instant
Saving a packing item takes a second and a half. Show it in the list the moment **Add** is pressed.
== file app/packing.jsx
'use client';
import { useOptimistic } from 'react';
import { addItem } from './actions';

export default function Packing({ items }) {
  return (
    <>
      <ul>{items.map((item) => <li key={item.id}>{item.text}</li>)}</ul>
      <form action={addItem}>
        <label>Item <input name="item" required /></label>
        <button>Add</button>
      </form>
    </>
  );
}
== lock app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function addItem(formData) {
  await new Promise((r) => setTimeout(r, 1500)); // a slow save
  const text = String(formData.get('item') ?? '').trim();
  if (text) db.prepare('insert into items (text) values (?)').run(text);
  revalidatePath('/');
}
== lock app/page.jsx
import { connection } from 'next/server';
import { db } from '../lib/db';
import Packing from './packing';

export default async function Page() {
  await connection();
  const items = db.prepare('select id, text from items').all().map((row) => ({ ...row }));

  return (
    <main>
      <h1>Packing list</h1>
      <Packing items={items} />
    </main>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table items (id integer primary key, text text not null);
  insert into items (text) values ('Dry bag');
`);
== solve app/packing.jsx
'use client';
import { useOptimistic } from 'react';
import { addItem } from './actions';

export default function Packing({ items }) {
  const [shown, addShown] = useOptimistic(items, (current, text) => [
    ...current,
    { id: `new-${current.length}`, text },
  ]);

  async function add(formData) {
    addShown(formData.get('item'));
    await addItem(formData);
  }

  return (
    <>
      <ul>{shown.map((item) => <li key={item.id}>{item.text}</li>)}</ul>
      <form action={add}>
        <label>Item <input name="item" required /></label>
        <button>Add</button>
      </form>
    </>
  );
}
== wrong app/packing.jsx | keeping a second copy in useState, which shows the item twice once the server answers
'use client';
import { useState } from 'react';
import { addItem } from './actions';

export default function Packing({ items }) {
  const [extra, setExtra] = useState([]);

  return (
    <>
      <ul>{[...items, ...extra].map((item, i) => <li key={i}>{item.text}</li>)}</ul>
      <form
        action={addItem}
        onSubmit={(e) => setExtra([...extra, { text: e.target.item.value }])}
      >
        <label>Item <input name="item" required /></label>
        <button>Add</button>
      </form>
    </>
  );
}
== tests
test('the item shows before the server has finished', async () => {
  await user.type(screen.getByLabelText('Item'), 'Sun hat');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  await screen.findByText('Sun hat', {}, { timeout: 700 });
});
test('after saving it is listed once', async () => {
  await user.type(screen.getByLabelText('Item'), 'Sun hat');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  await waitFor(() => expect(db('select * from items')).toHaveLength(2), { timeout: 4000 });
  await wait(300);
  expect(screen.getAllByText('Sun hat')).toHaveLength(1);
});
== hint
Write an `add(formData)` function, and give that to the form's `action`.
== hint
Inside it, call the optimistic setter first, then `await addItem(formData)`. Render the optimistic list.
== why
The optimistic list lives only while the action runs. After that the component shows `items` from the server again, so there's never a second copy to keep in step.
@end

@spot js Any signed-in person can cancel anyone's booking. Which line?
== code
'use server';
export async function cancelBooking(formData) {
  const user = await requireUser();  ~~ Checking who is calling is exactly right.
  const id = Number(formData.get('id'));  ~~ Reading the id from the form is fine, as long as you don't trust it.
  db.prepare('delete from bookings where id = ?').run(id); //!!
  revalidatePath('/bookings');  ~~ Needed so the list updates.
}
== why
The id comes from the browser, so it can be any number. Add the owner to the query: `where id = ? and user_id = ?` with `user.id`. Being signed in isn't the same as being allowed.
@end

@ask
? Is a server function the same as an API route?
It's reached by a `POST` too, but Next.js creates the address and the call. Use it for your own app's changes. Use a route handler when something else needs to call you.
? Can I use one to load data?
It works, but they run one at a time from the browser. Load data in server components.
? Does a check on the page protect the function on that page?
No. The function can be called without ever visiting the page. Check inside the function.
@end

@card What should a server function do with input from a form? :: Check it on the server, every time. HTML limits don't stop a hand-made request.
@card After saving, how does the page learn it's out of date? :: Call `revalidatePath`, or `updateTag` for tagged cached data.
@card Where do you call `redirect` in a function with `try`? :: Outside it, because `redirect` works by throwing.
