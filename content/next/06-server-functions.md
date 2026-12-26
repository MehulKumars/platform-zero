---
title: Server functions
goal: Change data safely with server functions, from the first check to the last redirect.
min: 20
v: 2
needs: next/data-streaming, react/state
---
Kayak trips are full, and people want to join a waiting list. So far your app only reads. To save a name, the browser has to ask the server to change something. In a React app that meant a server address, a `fetch`, and code to turn the answer back into state.

Next.js lets you write one function instead. Put `'use server'` at the top of a file, and every function it exports is a **server function**: it runs on the server, and the browser can call it.

@flow A form calls a function on the server
== between Browser | Server | Database
== steps
1 > 2 submit the form
2 . runs `join(formData)`
2 > 3 save the name
2 > 1 the redrawn page
@end

@anatomy js A server function
'use server';
export async function join(formData) {
  const name = formData.get('name');
  revalidatePath('/');
}
== part 'use server' :: The directive | Every function exported here can be called from the browser.
== part formData :: The fields | An object holding the form's fields.
== part 'name' :: Which field | The input's `name`.
== part revalidatePath('/') :: Out of date | Says the page at `/` must be drawn again.
@end

A change to stored data is often called a **mutation**.

@word server function, server functions :: A function marked `'use server'`, which runs on the server and can be called from the browser.
@word ~mutation, mutations :: A change to stored data, such as adding a booking.

### Writing to the database

| Query | What it does |
|---|---|
| `insert into waiting (name) values (?)` | adds a row |
| `update bookings set people = ? where id = ?` | changes the rows that match `where` |
| `delete from bookings where id = ?` | removes the rows that match |

`db.prepare(query).run(a, b)` fills the `?`s in order. The values travel apart from the query text, so a name with a quote in it, or a whole piece of SQL, stays a plain value.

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

## What the press sends

The function never reaches the browser. When the app is built, the browser's copy is swapped for an ID, a long code that means "that function over there".

Submitting the form sends a **POST** request: "here is some data, do something with it". POST is one method of **HTTP**, the language browsers and servers talk. A link or a typed address sends a **GET**, which only asks to see.

@pic Built once, then called by its ID
<svg viewBox="0 0 460 190">
  <text class="soft" x="90" y="22">your file</text>
  <rect class="box" x="10" y="36" width="160" height="50" rx="8"/>
  <text class="code" x="90" y="66">join() { }</text>
  <text class="soft" x="360" y="22">browser gets</text>
  <rect class="main" x="280" y="36" width="160" height="50" rx="8"/>
  <text class="code" x="360" y="66">"40a91c"</text>
  <path d="M180 61h82"/>
  <path class="solid" d="M262 53l12 8-12 8z"/>
  <text class="soft" x="227" y="50">build</text>
  <rect class="mark" x="100" y="120" width="260" height="56" rx="8"/>
  <text class="code" x="230" y="153">POST 40a91c, name=Ana</text>
  <path d="M360 86L300 120"/>
</svg>
== alt
At build, the function join is swapped in the browser's copy for an ID. Submitting sends a POST carrying that ID and the fields.
@end

@word POST :: The kind of request that hands data to the server to act on.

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

That queue is why server functions are a poor way to load data. Three that each take a second take three seconds, even inside `Promise.all`.

@quiz A dashboard needs sales, stock and staff when it opens. Each takes about a second. What should load them?
- Three server functions called from an effect | They're sent one at a time, so the screen fills after about three seconds, after first waiting for the JavaScript.
+ Three server components, each inside its own `<Suspense>` | They run on the server while the page is made, side by side, and each appears when ready.
- One server function per widget, with `Promise.all` in the browser | `Promise.all` can't overtake the queue. The calls still go one after another.
@end

A form in a server component also works before the page's JavaScript has arrived, or if it never does. The browser submits it the old way, and the server runs the same function. That's called **progressive enhancement**.

## Anyone can send that POST

Your form is one way to call the function. A person can also copy the request in the browser's tools, change any value and send it again. `required`, `max`, disabled buttons and hidden fields are suggestions to a polite browser.

@pic Two ways in, one function
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="20" width="170" height="50" rx="8"/>
  <text x="95" y="51">your form</text>
  <rect class="bad" x="10" y="110" width="170" height="50" rx="8"/>
  <text x="95" y="141">anyone's script</text>
  <rect class="main" x="290" y="65" width="160" height="50" rx="8"/>
  <text class="code" x="370" y="96">book()</text>
  <path d="M180 45L290 80"/>
  <path d="M180 135L290 100"/>
</svg>
== alt
Your form and anyone's script both reach the same function on the server.
@end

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

The same goes for values you attach yourself. `cancel.bind(null, booking.id)` makes a copy of `cancel` with the id filled in. That id travels to the browser and back, so it can be edited like any field.

Next.js **encrypts** the variables a function takes from the component around it, so the browser can't read them. Who sends the request is still up to the sender.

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

## Check, then write

@pic Every server function, in this order
<svg viewBox="0 0 460 260">
  <rect class="box" x="100" y="6" width="260" height="34" rx="8"/>
  <text x="230" y="29">1 who is calling?</text>
  <rect class="box" x="100" y="58" width="260" height="34" rx="8"/>
  <text x="230" y="81">2 are the values valid?</text>
  <rect class="box" x="100" y="110" width="260" height="34" rx="8"/>
  <text x="230" y="133">3 may they do this?</text>
  <rect class="main" x="100" y="162" width="260" height="34" rx="8"/>
  <text x="230" y="185">4 write</text>
  <rect class="box" x="100" y="214" width="260" height="34" rx="8"/>
  <text x="230" y="237">5 revalidate, redirect</text>
  <path d="M230 40v18"/>
  <path d="M230 92v18"/>
  <path d="M230 144v18"/>
  <path d="M230 196v18"/>
</svg>
== alt
Five steps in a column: find out who is calling, check the values, check this user may do this, write, then revalidate and redirect.
@end

A **cookie** is a small value the server asks the browser to keep and send back with every request. A **session** cookie is how a server knows the same person is back.

@rule What every server function does, in this order
1. **Authenticate**: find out who is calling, from the session cookie. No user, stop.
2. **Validate**: check that each value has the right type and range.
3. **Authorise**: check that *this* user may do this to *this* thing.
4. **Write** to the database.
5. **Revalidate**, then `redirect` if the person should end up elsewhere.

Return only what the screen needs, such as `{ error: null }`. A whole database row would hand the browser every column in it.
@end

Sign-in gets its own lesson later, and until then `requireUser()` stands for step 1. Next.js does one check for you: it refuses a call whose `Origin` header (the site it came from) doesn't match your own host. It can't tell whether the sender is allowed.

### Mistakes a person can fix

For "choose 1 to 8", **return** an object with a message. Throwing would replace the form with the nearest `error.js`, which suits something broken.

`useActionState` gives a client component the last returned value and a `pending` flag that is true while the call runs. The function then receives the previous value first: `(previousState, formData)`.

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
The tests strip the HTML limits, which is what a hand-written request does. In real projects a library such as `zod` keeps these checks short. React also clears the fields after a form action, so return the typed values and use `defaultValue` if you want to keep them.
@end

## While it saves

A save can take a second or more. React's `useOptimistic` shows the result you expect at once, and drops it when the action finishes and the real data is there.

@pic What the list shows
<svg viewBox="0 0 460 150">
  <path d="M10 100h440"/>
  <text x="70" y="130">tap Add</text>
  <text x="370" y="130">server done</text>
  <circle class="solid" cx="70" cy="100" r="7"/>
  <circle class="solid" cx="370" cy="100" r="7"/>
  <rect class="mark" x="90" y="30" width="260" height="46" rx="8"/>
  <text x="220" y="59">your guess is shown</text>
  <rect class="good" x="370" y="30" width="80" height="46" rx="8"/>
  <text x="410" y="59">real</text>
</svg>
== alt
From the tap until the server is done the list shows your guess. After that it shows the real data.
@end

```js
const [shown, addShown] = useOptimistic(items, (current, text) => [...current, { id: `new-${current.length}`, text }]);
```

The slow save below is `addItem`, so `addItem()` is what your code calls.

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

To send the person elsewhere after saving, call `redirect('/thanks')` from `next/navigation`. It works by throwing a special error, so call it after any `try` block, and revalidate before it.

## Sent twice

People double-click. Slow networks make them press again, and a script can send the same request fifty times. A disabled button while `pending` handles the impatient person. Only the database can handle the rest.

A **unique rule** does it: `unique (email, day)` in the table's definition means no two rows may have the same pair.

@pic The database refuses the second row
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="20" width="150" height="40" rx="8"/>
  <text x="85" y="46">request 1</text>
  <rect class="box" x="10" y="100" width="150" height="40" rx="8"/>
  <text x="85" y="126">request 2</text>
  <rect class="good" x="290" y="20" width="160" height="40" rx="8"/>
  <text x="370" y="46">row added</text>
  <rect class="bad" x="290" y="100" width="160" height="40" rx="8"/>
  <text x="370" y="126">skipped</text>
  <path d="M160 40h130"/>
  <path d="M160 120h130"/>
  <text class="soft" x="225" y="86">same email and day</text>
</svg>
== alt
The first request adds a row. The second, with the same email and day, is skipped.
@end

In the next exercise, `lib/db.js` makes the database with `new DatabaseSync(':memory:')`, and `db.exec()` runs the `create table` text.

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
The IDs are made when the app is built, and a new release can change them. Someone with yesterday's page open may press a button and get "Failed to find Server Action"; reloading fixes it.

If you run several copies of the server, they must share one secret key, set with `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. Requests to server functions are also capped at 1 MB unless you raise the limit, which matters for file uploads.
@end

@why Why a function and no address
A mutation written by hand is three things that must agree: an address on the server, a `fetch` in the browser, and the shape of the data between them.

A server function makes them one call, and because Next.js runs the request, it can send the redrawn page back in the same trip. The price is that it looks like calling your own code. It's still a public entrance to your server, and the checks an address would need are all still yours to write.
@end

@ask
? Should another company's program call my server function?
It's reached over HTTP, but Next.js invents the address and writes the call, for your own app to use. When another program needs to call you, such as a payment company, you write a **route handler**, a file that answers requests at an address you choose. That's two lessons ahead.
? Do I have to write these checks in every function?
Yes, every one has to run them. Teams put the sign-in and ownership checks in shared data functions so they're hard to forget, which the sign-in lesson builds.
? Where do I put a function that only one button uses?
In a `'use server'` file, or inline in a server component with `'use server'` as the first line of the function. A client component can't define one; it can only import it or receive it as a prop.
@end

@card What does a server function need before it writes? :: Who is calling, whether the values are valid, and whether this user may do this to this thing.
@card Is a value passed with <code>bind</code> or a hidden input safe to trust? :: No. Both go to the browser and back, and the sender can change them.
@card When does a server function's response include a redrawn page? :: When it revalidates, calls refresh, changes a cookie or redirects.
@card How do you make sure a repeated request creates one row? :: A unique rule in the database. A disabled button only stops polite double clicks.
