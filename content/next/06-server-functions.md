---
title: Server functions
goal: Change data safely with server functions, from the first check to the last redirect.
min: 30
needs: next/data-streaming, react/state
---
So far your app only reads. To save a booking, the browser has to ask the server to change something, and in a React app that meant writing a server address, a `fetch`, and code to turn the answer back into state.

Next.js lets you write one function instead. Put `'use server'` at the top of a file, and every function it exports is a **server function**: it runs on the server, and the browser can call it. Hand one to a form's `action` and it receives a `FormData`, an object holding the form's fields, looked up by each input's `name`.

```js
'use server';
import { revalidatePath } from 'next/cache';

export async function join(formData) {
  const name = formData.get('name');
  // save the name, then say which page is now out of date
  revalidatePath('/');
}
```

A change to stored data is often called a **mutation**. Saving goes through the same query style you used for `select`, with `?` standing for each value:

| Query | What it does |
|---|---|
| `insert into bookings (name, people) values (?, ?)` | adds a row |
| `update bookings set people = ? where id = ?` | changes the rows that match `where` |
| `delete from bookings where id = ?` | removes the rows that match |

`db.prepare(query).run(a, b)` fills the `?`s in order. The values travel separately from the query text, so a name with a quote in it, or a whole piece of SQL, stays a plain value.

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
`formData.get('name')` gives the text. Insert it with `db.prepare('insert into waiting (name) values (?)').run(name)`.
== hint
After the insert, call `revalidatePath('/')`.
== why
The form sends a `POST`, your function runs on the server, and `revalidatePath` makes the same response carry the redrawn page.
@end

## What happens when the button is pressed

The function never reaches the browser. When the app is built, the browser's copy of `join` is swapped for an ID, a long code that means "that function over there". Submitting the form sends a **POST** request, the HTTP method for "here is some data, do something with it". A link or a typed address sends a GET, which only asks to see.

@walk text One booking, refused and then accepted
A booking form for a sunset paddle. The action allows 1 to 8 people.
== step
| row Browser: form | ID of book
| row Server: book() | database
| people = 20
The page was drawn earlier. The browser holds the form and the ID, and none of the function's code. Ana types 20 and presses **Book**.
== step
| row Wire: POST with ID and fields
The browser sends one POST to the address of the page she's on. It carries the ID and the fields, `name=Ana` and `people=20`. Fields are always text.
== step
| ask: The server finds the function by its ID and runs it. What goes back after 20 is refused? :: Only the returned error message | The error and a freshly drawn page | Nothing until the input is valid
| row Server: book() returns { error } | database unchanged
`book` checks the number, returns `{ error: 'Choose 1 to 8 people.' }` and saves nothing. It didn't say that anything changed, so the response holds the return value alone.
== step
| row Browser: form shows the error | ID of book
The component receives that object and shows the message. Ana changes 20 to 2 and presses again, which sends a second POST.
== step
| people = 2
| row Server: book() saves | database has Ana, 2 | page redrawn
This time the checks pass. The function inserts the row and calls `revalidatePath('/')`, which means "what you drew for this page is out of date".
== step
| row Browser: new list | same form | ID of book
So Next.js draws the page again **before answering**, and one response carries both the return value and the new page content. React fits that into what's on screen. Client state that wasn't replaced stays as it was, and there's no second request.
@end

@rule What comes back from a server function
The response always carries the return value. It also carries the redrawn page if the function did any of these:

1. called `revalidatePath` or `updateTag` (the next lesson explains tags)
2. called `refresh()`, which redraws without throwing away any cached data
3. set or deleted a cookie
4. called `redirect`, in which case the page sent is the destination

One more rule about timing: the browser sends server functions **one at a time**. A second call waits for the first to finish.
@end

That queue is why server functions are a poor way to load data. Three of them that each take a second take three seconds, even inside `Promise.all`.

@quiz A dashboard needs sales, stock and staff when it opens. Each takes about a second. What should load them?
- Three server functions called from an effect | They're sent one at a time, so the screen fills after about three seconds, after first waiting for the JavaScript.
+ Three server components, each inside its own `<Suspense>` | They run on the server while the page is made, side by side, and each appears when ready.
- One server function per widget, with `Promise.all` in the browser | `Promise.all` can't overtake the queue. The calls still go one after another.
@end

A form in a server component also works before the page's JavaScript has arrived, or if it never does. The browser submits it the old way, as a whole page load, and the server runs the same function. That's called **progressive enhancement**.

## Anyone can send that POST

Your form is one way to call the function. A person can also open the browser's tools, copy the request, change any value and send it again, or write a script that does it a thousand times. `required`, `max`, disabled buttons and hidden fields are suggestions to a polite browser.

@predict js The form had a hidden field, price = 45. Someone sends their own fields instead. What prints?
const formData = new FormData();
formData.set('price', '1');
formData.set('people', '-3');

const price = Number(formData.get('price'));
const people = Number(formData.get('people'));
console.log(price * people);
console.log(Number(formData.get('coupon')));
console.log(Number.isInteger(people));
== output
-3
0
true
== why
The "hidden" price is whatever the sender says, so read prices from your own database. A negative number of people is a whole number, so `Number.isInteger` alone lets it through and the total goes below zero. And a field that was never sent comes back as `null`, which `Number` turns into a quiet 0.
@end

The same goes for values you attach to the function yourself. `cancel.bind(null, booking.id)` makes a copy of `cancel` with the id already filled in as its first argument. That id travels to the browser and back, unencrypted, so it can be edited like any field. A function written inside a component can also use the component's variables. Next.js **encrypts** those, scrambling them so the browser can't read them, but who sends the request is still up to the sender.

@rule What every server function does, in this order
1. **Authenticate**: find out who is calling, from the session cookie. No user, stop.
2. **Validate**: check that each value has the right type and range.
3. **Authorise**: check that *this* user may do this to *this* thing.
4. **Write** to the database.
5. **Revalidate**, then `redirect` if the person should end up elsewhere.

Return only what the screen needs, such as `{ error: null }`. A whole database row would hand the browser every column in it.
@end

Sign-in gets its own lesson later. Until then, a helper such as `requireUser()` stands for step 1. Next.js does one check for you: it refuses a call whose `Origin` header (the site the request came from) doesn't match your own host, so another website can't submit your actions with your visitor's cookies. It can't tell whether the person sending is allowed.

@order js Put the body of cancelBooking in a safe order. Here each step prints what it did
== lines
const user = 7; console.log(`signed in as ${user}`);
const id = Number('12'); console.log(`id ${id} looks right`);
console.log(`booking ${id} belongs to ${user}`);
console.log(`removed ${id}`);
console.log('list marked out of date');
== extra
console.log(`removed ${formData.id}`);
== output
signed in as 7
id 12 looks right
booking 12 belongs to 7
removed 12
list marked out of date
== why
Each step needs something from the ones above it. You can't check ownership before you know who is asking and which booking they mean, and there's nothing to revalidate before the write. The extra line deletes whatever was sent, before anything has been checked.
@end

@quiz The page `/admin` sends visitors who aren't admins away. Its "Delete all" button calls a server function with no check. Is it protected?
- Yes, strangers never see the button | They don't need to see it. The function has its own entrance, a POST with its ID.
- Yes, because Next.js checks the Origin header | That stops other websites using your visitor's browser. It doesn't stop a person calling your function themselves.
+ No, the function has to check the user itself | Right. The page check decides what is drawn. The function is a separate door.
@end

## Mistakes a person can fix

For "that email is taken" or "choose 1 to 8", **return** an object with a message. Throwing would replace the form with the nearest `error.js`, which suits something broken and unexpected.

`useActionState` gives a client component the last returned value and a `pending` flag that is true while the call is running. The function then receives the previous value first: `(previousState, formData)`.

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

## Going somewhere else

`redirect('/thanks')`, from `next/navigation`, sends the person to another page after saving. It works by throwing a special error that Next.js catches, so no line after it runs.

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

A save can take a second or more. React's `useOptimistic` shows the result you expect at once, and drops it when the action finishes and the real data is there.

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

## Sent twice

People double-click. Slow networks make them press again, and a script can send the same request fifty times. A disabled button while `pending` handles the impatient person. Only the database can handle the rest, with a **unique rule**: `unique (email, day)` in the table's definition means no two rows may have the same pair.

`insert ... on conflict do nothing` then skips a repeat without an error, and `run()` tells you how many rows were added in `.changes`.

@web next One person, one booking
Booking a lesson is slow. Make sure the button can't be pressed while it saves, and that the same email can't get two bookings for the same day, however often the request arrives. A repeat should show a message with `role="alert"`. A new booking shows `Booked` with `role="status"`.
== file app/actions.js
'use server';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const day = String(formData.get('day') ?? '');
  if (!email.includes('@') || !['sat', 'sun'].includes(day)) {
    return { error: 'Check your email and day.' };
  }

  await new Promise((r) => setTimeout(r, 600)); // a slow payment check
  db.prepare('insert into bookings (email, day) values (?, ?)').run(email, day);
  return { done: true };
}
== file app/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from './actions';

export default function BookingForm() {
  const [state, formAction, pending] = useActionState(book, {});

  return (
    <form action={formAction}>
      <label>Email <input name="email" type="email" required /></label>
      <label>Day
        <select name="day">
          <option value="sat">Saturday</option>
          <option value="sun">Sunday</option>
        </select>
      </label>
      <button>Book</button>
      {state.done && <p role="status">Booked</p>}
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
== file lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bookings (
    id integer primary key,
    email text not null,
    day text not null
  )
`);
== lock app/page.jsx
import BookingForm from './booking-form';

export default function Page() {
  return (
    <main>
      <h1>Paddle lessons</h1>
      <BookingForm />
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
== solve app/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from './actions';

export default function BookingForm() {
  const [state, formAction, pending] = useActionState(book, {});

  return (
    <form action={formAction}>
      <label>Email <input name="email" type="email" required /></label>
      <label>Day
        <select name="day">
          <option value="sat">Saturday</option>
          <option value="sun">Sunday</option>
        </select>
      </label>
      <button disabled={pending}>Book</button>
      {state.done && <p role="status">Booked</p>}
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
== solve app/actions.js
'use server';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const day = String(formData.get('day') ?? '');
  if (!email.includes('@') || !['sat', 'sun'].includes(day)) {
    return { error: 'Check your email and day.' };
  }

  await new Promise((r) => setTimeout(r, 600)); // a slow payment check
  const result = db
    .prepare('insert into bookings (email, day) values (?, ?) on conflict do nothing')
    .run(email, day);
  if (result.changes === 0) return { error: 'You already have that day.' };
  return { done: true };
}
== solve lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bookings (
    id integer primary key,
    email text not null,
    day text not null,
    unique (email, day)
  )
`);
== wrong app/actions.js | relying on the disabled button, which does nothing about a second request later
'use server';
import { db } from '../lib/db';

export async function book(previousState, formData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const day = String(formData.get('day') ?? '');
  await new Promise((r) => setTimeout(r, 600));
  db.prepare('insert into bookings (email, day) values (?, ?)').run(email, day);
  return { done: true };
}
== wrong lib/db.js | making the email alone unique, so nobody can ever book a second day
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bookings (
    id integer primary key,
    email text not null unique,
    day text not null
  )
`);
== tests
test('the button is off while the booking is saved', async () => {
  await user.type(screen.getByLabelText('Email'), 'ana@example.com');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Book' })).toBeDisabled());
  await screen.findByRole('status', {}, { timeout: 3000 });
});
test('the same booking sent again stays one booking, with a message', async () => {
  for (const wanted of ['status', 'alert']) {
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Book' }));
    await screen.findByRole(wanted, {}, { timeout: 3000 });
  }
  expect(db('select * from bookings')).toHaveLength(1);
});
test('the same person can book the other day', async () => {
  for (const day of ['sat', 'sun']) {
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    await user.selectOptions(screen.getByLabelText('Day'), day);
    await user.click(screen.getByRole('button', { name: 'Book' }));
    await waitFor(() => expect(db('select * from bookings where day = ?', day)).toHaveLength(1), { timeout: 3000 });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled(), { timeout: 3000 });
  }
});
== hint
`pending` is already there. Give it to the button's `disabled`.
== hint
Add `unique (email, day)` as a last line inside `create table`, after a comma.
== hint
Add `on conflict do nothing` to the insert. If `.run(...).changes` is 0, return an error.
== why
Looking for the row first and inserting if there's none has a gap: two requests can both look, both find nothing, and both insert. That's likelier when something slow sits between the two steps. A unique rule is checked by the database at the moment of writing, so there's no gap.
@end

@deep Old builds and several servers
The IDs are made when the app is built, and a new release can change them. Someone with yesterday's page open may press a button and get "Failed to find Server Action"; reloading fixes it. If you run several copies of the server, they must share one encryption key, set with `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. Requests to server functions are also capped at 1 MB unless you raise the limit, which matters for file uploads.
@end

@why Why a function and no address
A mutation written by hand is three things that must agree: an address on the server, a `fetch` in the browser, and the shape of the data between them. A server function makes them one call, and because Next.js runs the request, it can send the redrawn page back in the same trip. The price is that it looks like calling your own code. It's still a public entrance to your server, and the checks an address would need are all still yours to write.
@end

@ask
? Is a server function the same as an API?
It's reached over HTTP, but Next.js invents the address and writes the call, for your own app to use. When another program needs to call you, such as a payment company, you write a route handler. That's two lessons ahead.
? Do I have to write these checks in every function?
Yes, every one has to run them. Teams put the sign-in and ownership checks in shared data functions so they're hard to forget, which the sign-in lesson builds.
? Where do I put a function that only one button uses?
In a `'use server'` file, or inline in a server component with `'use server'` as the first line of the function. A client component can't define one; it can only import it or receive it as a prop.
@end

@card What does a server function need before it writes? :: Who is calling, whether the values are valid, and whether this user may do this to this thing.
@card Is a value passed with <code>bind</code> or a hidden input safe to trust? :: No. Both go to the browser and back, and the sender can change them.
@card When does a server function's response include a redrawn page? :: When it revalidates, calls refresh, changes a cookie or redirects.
@card How do you make sure a repeated request creates one row? :: A unique rule in the database. A disabled button only stops polite double clicks.
