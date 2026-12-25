---
title: "Terminus: a booking system"
goal: Build a booking system that is fast, correct and private.
min: 55
needs: next/data-streaming, next/server-functions, next/caching, next/sign-in
capstone: yes
---
A pottery studio takes bookings by text message and keeps double-booking. You're going to replace the messages with an app, in four steps: browse the classes, take a booking, give members their own bookings, then make it quick and safe under load.

Each step starts from a working version of the one before, so you can't get stuck behind your own earlier code. The database file changes a little between steps as the studio's needs grow. Read it first each time, along with the other locked files.

@rule The questions to ask of every feature
| Where | Question | If you skip it |
|---|---|---|
| Reading | Who is allowed to see this, and which fields does the screen need? | Private rows or columns reach the browser |
| Reading | Is it the same for everyone, and may it be a little old? | Either every visit queries again, or people see stale numbers |
| Changing | Who is asking, may they do this to this row, and is the input sensible? | Anyone who can send a request can change anything |
| Changing | Could two requests both pass my check before either writes? | The last place is sold twice |
| After changing | Which screens and cached results are now wrong? | The change seems not to have happened |
@end

@web next Step 1: browse the classes
A pottery studio takes bookings by text message and keeps double-booking. Start with what people see. Write the two queries in `lib/classes.js`. On the front page, give each class a list item, in `id` order, with its title as a link and the number of places left. Show one class at `/classes/1`, with its title as the heading and in the tab title. An unknown id needs a not-found page with a link **See all classes**.
== file lib/classes.js
import { connection } from 'next/server';
import { db } from './db';

// Each class: { id, title, day, places_left }, where places_left = seats not yet booked.
export async function getClasses() {
  await connection();
  return [];
}

export async function getClass(id) {
  await connection();
  return null;
}
== file app/page.jsx
import Link from 'next/link';
import { getClasses } from '../lib/classes';

export default async function Page() {
  return (
    <main>
      <h1>Pottery classes</h1>
    </main>
  );
}
== file app/classes/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getClass } from '../../../lib/classes';

export default async function ClassPage({ params }) {
  return <h1>A class</h1>;
}
== file app/classes/[id]/not-found.jsx
export default function NotFound() {
  return <h1>No such class</h1>;
}
== lock app/layout.jsx
import Link from 'next/link';

export const metadata = { title: { default: 'Kiln Club', template: '%s | Kiln Club' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Classes</Link> <Link href="/classes/99">Old poster</Link>
        </nav>
        {children}
      </body>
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
  create table classes (id integer primary key, title text, day text, seats integer);
  create table users (id integer primary key, name text);
  create table bookings (id integer primary key, class_id integer, user_id integer, name text, places integer);
  create table sessions (id text primary key, user_id integer);
  insert into classes (title, day, seats) values
    ('Wheel throwing', 'Monday', 8), ('Glazing', 'Wednesday', 6), ('Hand building', 'Saturday', 10);
  insert into users (name) values ('Noor'), ('Theo');
  insert into bookings (class_id, user_id, name, places) values (1, 2, 'Theo', 2), (2, 1, 'Noor', 1), (2, 2, 'Theo', 3);
`);
== solve lib/classes.js
import { connection } from 'next/server';
import { db } from './db';

const query = `
  select c.id, c.title, c.day, c.seats - coalesce(sum(b.places), 0) as places_left
  from classes c left join bookings b on b.class_id = c.id
`;

export async function getClasses() {
  await connection();
  return db.prepare(`${query} group by c.id order by c.id`).all().map((row) => ({ ...row }));
}

export async function getClass(id) {
  await connection();
  const row = db.prepare(`${query} where c.id = ? group by c.id`).get(Number(id));
  return row ? { ...row } : null;
}
== solve app/page.jsx
import Link from 'next/link';
import { getClasses } from '../lib/classes';

export default async function Page() {
  const classes = await getClasses();

  return (
    <main>
      <h1>Pottery classes</h1>
      <ul>
        {classes.map((c) => (
          <li key={c.id}>
            <Link href={`/classes/${c.id}`}>{c.title}</Link>: {c.day}, {c.places_left} left
          </li>
        ))}
      </ul>
    </main>
  );
}
== solve app/classes/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getClass } from '../../../lib/classes';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  return { title: found?.title ?? 'Not found' };
}

export default async function ClassPage({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  if (!found) notFound();

  return (
    <main>
      <h1>{found.title}</h1>
      <p>{found.day}. {found.places_left} places left.</p>
    </main>
  );
}
== solve app/classes/[id]/not-found.jsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>No such class</h1>
      <Link href="/">See all classes</Link>
    </main>
  );
}
== wrong lib/classes.js | an inner join, so a class with no bookings vanishes
import { connection } from 'next/server';
import { db } from './db';

const query = `
  select c.id, c.title, c.day, c.seats - coalesce(sum(b.places), 0) as places_left
  from classes c join bookings b on b.class_id = c.id
`;

export async function getClasses() {
  await connection();
  return db.prepare(`${query} group by c.id order by c.id`).all().map((row) => ({ ...row }));
}

export async function getClass(id) {
  await connection();
  const row = db.prepare(`${query} where c.id = ? group by c.id`).get(Number(id));
  return row ? { ...row } : null;
}
== tests
test('all three classes, with places left', async () => {
  await waitFor(() => expect($$('li')).toHaveLength(3));
  const rows = $$('li').map((li) => li.textContent);
  [['Wheel throwing', 6], ['Glazing', 2], ['Hand building', 10]].forEach(([title, left], i) => {
    expect(rows[i]).toContain(title);
    expect(rows[i]).toMatch(new RegExp(`(^|\\D)${left}(\\D|$)`));
  });
});
test('a class has its own page and tab title', async () => {
  await user.click(await screen.findByRole('link', { name: 'Glazing' }));
  await screen.findByRole('heading', { name: 'Glazing' });
  await waitFor(() => expect(document.title).toBe('Glazing | Kiln Club'));
});
test('an old link ends on the not-found page', async () => {
  await user.click(screen.getByRole('link', { name: 'Old poster' }));
  await screen.findByRole('link', { name: 'See all classes' });
});
== hint
`left join bookings` keeps classes nobody has booked. `coalesce(sum(places), 0)` turns "no rows" into 0.
== hint
In the class page: `await params`, `await getClass(id)`, then `notFound()` if there's nothing.
== why
The queries live in one file that pages share. That file is where later rules, such as who may see what, belong.
@end

@web next Step 2: take a booking
The page now has a form. Make `book` safe: a name, 1 to 4 whole places, a class that exists, and never more places than are left. Return `{ error }` for a refusal and show it with `role="alert"`. The places left must update after a booking.
== file app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';
import { getClass } from '../lib/classes';

export async function book(classId, previousState, formData) {
  const name = formData.get('name');
  const places = Number(formData.get('places'));
  db.prepare('insert into bookings (class_id, name, places) values (?, ?, ?)').run(classId, name, places);
  return { message: 'Booked.' };
}
== file app/classes/[id]/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from '../../actions';

export default function BookingForm({ classId }) {
  const [state, formAction, pending] = useActionState(book.bind(null, classId), {});

  return (
    <form action={formAction}>
      <label>Name <input name="name" required /></label>
      <label>Places <input name="places" type="number" min="1" max="4" required /></label>
      <button disabled={pending}>Book</button>
    </form>
  );
}
== lock app/classes/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getClass } from '../../../lib/classes';
import BookingForm from './booking-form';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  return { title: found?.title ?? 'Not found' };
}

export default async function ClassPage({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  if (!found) notFound();

  return (
    <main>
      <h1>{found.title}</h1>
      <p>{found.day}. {found.places_left} places left.</p>
      <BookingForm classId={found.id} />
    </main>
  );
}
== lock lib/classes.js
import { connection } from 'next/server';
import { db } from './db';

const query = `
  select c.id, c.title, c.day, c.seats - coalesce(sum(b.places), 0) as places_left
  from classes c left join bookings b on b.class_id = c.id
`;

export async function getClasses() {
  await connection();
  return db.prepare(`${query} group by c.id order by c.id`).all().map((row) => ({ ...row }));
}

export async function getClass(id) {
  await connection();
  const row = db.prepare(`${query} where c.id = ? group by c.id`).get(Number(id));
  return row ? { ...row } : null;
}
== lock app/page.jsx
import Link from 'next/link';
import { getClasses } from '../lib/classes';

export default async function Page() {
  const classes = await getClasses();

  return (
    <main>
      <h1>Pottery classes</h1>
      <ul>
        {classes.map((c) => (
          <li key={c.id}>
            <Link href={`/classes/${c.id}`}>{c.title}</Link>: {c.day}, {c.places_left} left
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock app/classes/[id]/not-found.jsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>No such class</h1>
      <Link href="/">See all classes</Link>
    </main>
  );
}
== lock app/layout.jsx
import Link from 'next/link';

export const metadata = { title: { default: 'Kiln Club', template: '%s | Kiln Club' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Classes</Link> <Link href="/classes/99">Old poster</Link>
        </nav>
        {children}
      </body>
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
  create table classes (id integer primary key, title text, day text, seats integer);
  create table users (id integer primary key, name text);
  create table bookings (id integer primary key, class_id integer, user_id integer, name text, places integer);
  create table sessions (id text primary key, user_id integer);
  insert into classes (title, day, seats) values
    ('Wheel throwing', 'Monday', 8), ('Glazing', 'Wednesday', 6), ('Hand building', 'Saturday', 10);
  insert into users (name) values ('Noor'), ('Theo');
  insert into bookings (class_id, user_id, name, places) values (1, 2, 'Theo', 2), (2, 1, 'Noor', 1), (2, 2, 'Theo', 3);
`);
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';
import { getClass } from '../lib/classes';

export async function book(classId, previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const places = Number(formData.get('places'));
  const found = await getClass(classId);

  if (!found) return { error: 'That class does not exist.' };
  if (!name) return { error: 'Tell us your name.' };
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };
  if (places > found.places_left) return { error: `Only ${found.places_left} places left.` };

  db.prepare('insert into bookings (class_id, name, places) values (?, ?, ?)').run(found.id, name, places);
  revalidatePath(`/classes/${found.id}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}
== solve app/classes/[id]/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from '../../actions';

export default function BookingForm({ classId }) {
  const [state, formAction, pending] = useActionState(book.bind(null, classId), {});

  return (
    <form action={formAction}>
      <label>Name <input name="name" required /></label>
      <label>Places <input name="places" type="number" min="1" max="4" required /></label>
      <button disabled={pending}>Book</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
    </form>
  );
}
== wrong app/actions.js | checking the form but not how many places are left
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';
import { getClass } from '../lib/classes';

export async function book(classId, previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const places = Number(formData.get('places'));
  const found = await getClass(classId);

  if (!found) return { error: 'That class does not exist.' };
  if (!name) return { error: 'Tell us your name.' };
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };

  db.prepare('insert into bookings (class_id, name, places) values (?, ?, ?)').run(found.id, name, places);
  revalidatePath(`/classes/${found.id}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}
== wrong app/actions.js | saving, and leaving the old number on screen
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';
import { getClass } from '../lib/classes';

export async function book(classId, previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const places = Number(formData.get('places'));
  const found = await getClass(classId);

  if (!found) return { error: 'That class does not exist.' };
  if (!name) return { error: 'Tell us your name.' };
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };
  if (places > found.places_left) return { error: `Only ${found.places_left} places left.` };

  db.prepare('insert into bookings (class_id, name, places) values (?, ?, ?)').run(found.id, name, places);
  return { message: 'Booked.' };
}
== tests
const open = async (title) => {
  await user.click(await screen.findByRole('link', { name: title }));
  await screen.findByRole('heading', { name: title });
};
const send = async (name, places) => {
  await user.type(screen.getByLabelText('Name'), name);
  await user.type(screen.getByLabelText('Places'), places);
  await user.click(screen.getByRole('button', { name: 'Book' }));
};
const total = () => db('select sum(places) as n from bookings')[0].n;
test('a booking is saved and the places left drop', async () => {
  await open('Glazing');
  await send('Iris', '2');
  await screen.findByText(/\b0 places left/);
  expect(total()).toBe(8);
});
test('the class cannot be overbooked', async () => {
  await open('Glazing');
  await send('Iris', '3');
  await screen.findByRole('alert');
  expect(total()).toBe(6);
});
test('the server refuses 9 places even without the browser limit', async () => {
  await open('Hand building');
  screen.getByLabelText('Places').removeAttribute('max');
  await send('Iris', '9');
  await screen.findByRole('alert');
  expect(total()).toBe(6);
});
== hint
Look the class up with `getClass(classId)` first. It tells you whether it exists and how many places are left.
== hint
Return early for each bad case, insert, then call `revalidatePath` for the class page and the list. In the form, show `state.error`.
== why
`book.bind(null, classId)` fixes the first argument, so the state and the form data follow it. The id still travels through the browser, which is why the function looks the class up again.
@end

@web next Step 3: my bookings
Members want to see and cancel their own bookings. At `/my`, send visitors who aren't signed in to `/login`. Show only the signed-in member's bookings with `BookingRow`, and make `cancel` remove one only if it's theirs.
== file app/my/page.jsx
import BookingRow from './booking-row';

export default async function MyPage() {
  return (
    <main>
      <h1>My bookings</h1>
    </main>
  );
}
== file app/my/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
}
== lock app/my/booking-row.jsx
import { cancel } from './actions';

export default function BookingRow({ booking }) {
  return (
    <li>
      <form action={cancel}>
        {booking.title}, {booking.places} places
        <input type="hidden" name="id" value={booking.id} readOnly />
        <button>Cancel</button>
      </form>
    </li>
  );
}
== lock app/login/page.jsx
import { signInAsNoor } from '../session';

export default function LoginPage() {
  return (
    <form action={signInAsNoor}>
      <h1>Sign in</h1>
      <button>Sign in as Noor</button>
    </form>
  );
}
== lock app/session.js
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';

export async function signInAsNoor() {
  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, 1)').run(id);
  (await cookies()).set('session', id, { httpOnly: true, secure: true, sameSite: 'lax' });
  redirect('/my');
}
== lock lib/auth.js
import 'server-only';
import { cookies } from 'next/headers';
import { db } from './db';

export async function getCurrentUser() {
  const id = (await cookies()).get('session')?.value;
  if (!id) return null;
  const row = db
    .prepare('select users.id, users.name from sessions join users on users.id = sessions.user_id where sessions.id = ?')
    .get(id);
  return row ? { ...row } : null;
}
== lock app/layout.jsx
import Link from 'next/link';

export const metadata = { title: { default: 'Kiln Club', template: '%s | Kiln Club' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Classes</Link> <Link href="/my">My bookings</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== lock app/page.jsx
import Link from 'next/link';
import { getClasses } from '../lib/classes';

export default async function Page() {
  const classes = await getClasses();

  return (
    <main>
      <h1>Pottery classes</h1>
      <ul>
        {classes.map((c) => (
          <li key={c.id}>
            <Link href={`/classes/${c.id}`}>{c.title}</Link>: {c.day}, {c.places_left} left
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock lib/classes.js
import { connection } from 'next/server';
import { db } from './db';

const query = `
  select c.id, c.title, c.day, c.seats - coalesce(sum(b.places), 0) as places_left
  from classes c left join bookings b on b.class_id = c.id
`;

export async function getClasses() {
  await connection();
  return db.prepare(`${query} group by c.id order by c.id`).all().map((row) => ({ ...row }));
}

export async function getClass(id) {
  await connection();
  const row = db.prepare(`${query} where c.id = ? group by c.id`).get(Number(id));
  return row ? { ...row } : null;
}
== lock app/classes/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getClass } from '../../../lib/classes';
import BookingForm from './booking-form';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  return { title: found?.title ?? 'Not found' };
}

export default async function ClassPage({ params }) {
  const { id } = await params;
  const found = await getClass(id);
  if (!found) notFound();

  return (
    <main>
      <h1>{found.title}</h1>
      <p>{found.day}. {found.places_left} places left.</p>
      <BookingForm classId={found.id} />
    </main>
  );
}
== lock app/classes/[id]/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from '../../actions';

export default function BookingForm({ classId }) {
  const [state, formAction, pending] = useActionState(book.bind(null, classId), {});

  return (
    <form action={formAction}>
      <label>Name <input name="name" required /></label>
      <label>Places <input name="places" type="number" min="1" max="4" required /></label>
      <button disabled={pending}>Book</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
    </form>
  );
}
== lock app/classes/[id]/not-found.jsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>No such class</h1>
      <Link href="/">See all classes</Link>
    </main>
  );
}
== lock app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';
import { getClass } from '../lib/classes';

export async function book(classId, previousState, formData) {
  const name = String(formData.get('name') ?? '').trim();
  const places = Number(formData.get('places'));
  const found = await getClass(classId);

  if (!found) return { error: 'That class does not exist.' };
  if (!name) return { error: 'Tell us your name.' };
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };
  if (places > found.places_left) return { error: `Only ${found.places_left} places left.` };

  db.prepare('insert into bookings (class_id, name, places) values (?, ?, ?)').run(found.id, name, places);
  revalidatePath(`/classes/${found.id}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table classes (id integer primary key, title text, day text, seats integer);
  create table users (id integer primary key, name text);
  create table bookings (id integer primary key, class_id integer, user_id integer, name text, places integer);
  create table sessions (id text primary key, user_id integer);
  insert into classes (title, day, seats) values
    ('Wheel throwing', 'Monday', 8), ('Glazing', 'Wednesday', 6), ('Hand building', 'Saturday', 10);
  insert into users (name) values ('Noor'), ('Theo');
  insert into bookings (class_id, user_id, name, places) values (1, 2, 'Theo', 2), (2, 1, 'Noor', 1), (2, 2, 'Theo', 3);
`);
== solve app/my/page.jsx
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';
import BookingRow from './booking-row';

export default async function MyPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const bookings = db
    .prepare('select b.id, c.title, b.places from bookings b join classes c on c.id = b.class_id where b.user_id = ?')
    .all(user.id);

  return (
    <main>
      <h1>My bookings</h1>
      <ul>{bookings.map((b) => <BookingRow key={b.id} booking={b} />)}</ul>
    </main>
  );
}
== solve app/my/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  db.prepare('delete from bookings where id = ? and user_id = ?').run(Number(formData.get('id')), user.id);
  revalidatePath('/my');
}
== wrong app/my/actions.js | deleting whatever id arrives
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  db.prepare('delete from bookings where id = ?').run(Number(formData.get('id')));
  revalidatePath('/my');
}
== wrong app/my/page.jsx | showing every member's bookings to whoever signs in
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';
import BookingRow from './booking-row';

export default async function MyPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const bookings = db
    .prepare('select b.id, c.title, b.places from bookings b join classes c on c.id = b.class_id')
    .all();

  return (
    <main>
      <h1>My bookings</h1>
      <ul>{bookings.map((b) => <BookingRow key={b.id} booking={b} />)}</ul>
    </main>
  );
}
== tests
const signIn = async () => {
  await user.click(screen.getByRole('link', { name: 'My bookings' }));
  await user.click(await screen.findByRole('button', { name: 'Sign in as Noor' }));
  await screen.findByRole('heading', { name: 'My bookings' });
};
const ids = () => db('select id from bookings').map((r) => r.id);
test('a visitor is sent to sign in', async () => {
  await user.click(screen.getByRole('link', { name: 'My bookings' }));
  await screen.findByRole('button', { name: 'Sign in as Noor' });
  expect(location.pathname).toBe('/login');
});
test("Noor sees her booking and nobody else's", async () => {
  await signIn();
  await waitFor(() => expect($$('li')).toHaveLength(1));
  expect($('li').textContent).toContain('Glazing');
});
test('she can cancel it', async () => {
  await signIn();
  await user.click(await screen.findByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(ids()).toEqual([1, 3]));
  await waitFor(() => expect($$('li')).toHaveLength(0));
});
test("an edited id cannot cancel Theo's booking", async () => {
  await signIn();
  await screen.findByRole('button', { name: 'Cancel' });
  $('input[name="id"]').value = '1';
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await wait(400);
  expect(ids()).toContain(1);
});
== hint
`const user = await getCurrentUser(); if (!user) redirect('/login');` comes before any query.
== hint
Both the list and the delete need `user_id = ?` with `user.id`.
== why
The page check decides what's shown, and the check in `cancel` guards the data. You need both, because each can be reached without the other.
@end

## The last seat

Step 2 reads how many places are left, decides, and then writes. That works while you're the only person pressing the button.

@open Two people press **Book** for the last place at the same moment. Your function reads the places left, then inserts. In a real app with several servers and a networked database, what can go wrong, and what would you change?
== model
Both requests can read "1 left" before either inserts, so both succeed and the class is overbooked. The check and the write have to happen as one step: a transaction that locks the class row (or one run at the database's strictest isolation setting, retried if it fails), or a single statement that takes a place only if one remains, with the database as the judge. Then show the loser a clear message. A test that presses one button at a time can't catch this.
== rubric
- Says both requests can pass the check before either write
- Makes the database enforce it, with a transaction, lock or conditional write
- Thinks about what the person who loses sees
@end

The single statement looks like this. The condition and the change travel together, and the database applies them to one row without letting another write slip in between.

```sql
update classes set places_left = places_left - 2
where id = 7 and places_left >= 2
```

If there weren't enough places, the statement matches no row and nothing changes. `run()` tells you how many rows it changed, so `changes` is `1` when you got the places and `0` when you didn't. A **transaction** is a group of statements that all happen or none do. A real app would put this update and the booking's `insert` in one, so a crash between them can't lose places.

Cancelling has the mirror problem: give places back only for a booking you really removed. `delete ... returning class_id, places` hands you the deleted row, or nothing, in the same step.

## What may be cached

The titles and days of classes are the same for everyone and change rarely, so they're worth caching with a tag. The number of places changes with every booking and decides whether someone can have a seat, so read it every time. When staff rename a class they should see the new name at once, which is what `updateTag` is for.

@web next Step 4: fast, and never oversold
The studio added a `places_left` column and a staff page for renaming classes. Cache `getClassList` with the tag `classes`, and keep places fresh. Make `book` take places with one guarded write. Make `rename` work for staff only and show the new title at once. When a member cancels, give the places back, once, and only for their own booking.
== file lib/classes.js
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import { db } from './db';

// Titles and days: the same for everyone.
export async function getClassList() {
  return db.prepare('select id, title, day from classes order by id').all().map((row) => ({ ...row }));
}

// Places change with every booking.
export async function getPlacesLeft(id) {
  await connection();
  return db.prepare('select places_left from classes where id = ?').get(Number(id))?.places_left ?? 0;
}
== file app/actions.js
'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { getCurrentUser } from '../lib/auth';
import { getPlacesLeft } from '../lib/classes';
import { db } from '../lib/db';

export async function book(classId, previousState, formData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Sign in to book.' };

  const places = Number(formData.get('places'));
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };

  const left = await getPlacesLeft(classId);
  if (places > left) return { error: `Only ${left} places left.` };

  db.prepare('update classes set places_left = places_left - ? where id = ?').run(places, classId);
  db.prepare('insert into bookings (class_id, user_id, places) values (?, ?, ?)').run(classId, user.id, places);
  revalidatePath(`/classes/${classId}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}

export async function rename(formData) {
  const title = String(formData.get('title') ?? '').trim();
  db.prepare('update classes set title = ? where id = ?').run(title, Number(formData.get('id')));
}
== file app/my/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  db.prepare('delete from bookings where id = ? and user_id = ?').run(Number(formData.get('id')), user.id);
  revalidatePath('/my');
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table classes (id integer primary key, title text, day text, places_left integer);
  create table users (id integer primary key, name text, role text);
  create table bookings (id integer primary key, class_id integer, user_id integer, places integer);
  create table sessions (id text primary key, user_id integer);
  insert into classes (title, day, places_left) values
    ('Wheel throwing', 'Monday', 6), ('Glazing', 'Wednesday', 2), ('Hand building', 'Saturday', 10);
  insert into users (name, role) values ('Noor', 'member'), ('Theo', 'member'), ('Mo', 'staff');
  insert into bookings (class_id, user_id, places) values (1, 2, 2), (2, 1, 1), (2, 2, 3);
`);
== lock lib/auth.js
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { db } from './db';

export const getCurrentUser = cache(async () => {
  const id = (await cookies()).get('session')?.value;
  if (!id) return null;
  const row = db
    .prepare('select users.id, users.name, users.role from sessions join users on users.id = sessions.user_id where sessions.id = ?')
    .get(id);
  return row ? { ...row } : null;
});
== lock app/page.jsx
import Link from 'next/link';
import { Suspense } from 'react';
import { getClassList } from '../lib/classes';
import Places from './places';

export default async function Page() {
  const classes = await getClassList();

  return (
    <main>
      <h1>Pottery classes</h1>
      <ul>
        {classes.map((c) => (
          <li key={c.id}>
            <Link href={`/classes/${c.id}`}>{c.title}</Link>: {c.day},{' '}
            <Suspense fallback={<span>checking places</span>}>
              <Places id={c.id} />
            </Suspense>
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock app/places.jsx
import { getPlacesLeft } from '../lib/classes';

export default async function Places({ id }) {
  return <span>{await getPlacesLeft(id)} left</span>;
}
== lock app/classes/[id]/page.jsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getClassList } from '../../../lib/classes';
import Places from '../../places';
import BookingForm from './booking-form';

export default async function ClassPage({ params }) {
  const { id } = await params;
  const found = (await getClassList()).find((c) => c.id === Number(id));
  if (!found) notFound();

  return (
    <main>
      <h1>{found.title}</h1>
      <p>
        {found.day},{' '}
        <Suspense fallback={<span>checking places</span>}>
          <Places id={found.id} />
        </Suspense>
      </p>
      <BookingForm classId={found.id} />
    </main>
  );
}
== lock app/classes/[id]/booking-form.jsx
'use client';
import { useActionState } from 'react';
import { book } from '../../actions';

export default function BookingForm({ classId }) {
  const [state, formAction, pending] = useActionState(book.bind(null, classId), {});

  return (
    <form action={formAction}>
      <label>Places <input name="places" type="number" min="1" max="4" required /></label>
      <button disabled={pending}>Book</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
    </form>
  );
}
== lock app/my/page.jsx
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';
import { cancel } from './actions';

export default async function MyPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const bookings = db
    .prepare('select b.id, c.title, b.places from bookings b join classes c on c.id = b.class_id where b.user_id = ?')
    .all(user.id);

  return (
    <main>
      <h1>My bookings</h1>
      <ul>
        {bookings.map((b) => (
          <li key={b.id}>
            <form action={cancel}>
              {b.title}, {b.places} places
              <input type="hidden" name="id" value={b.id} readOnly />
              <button>Cancel</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock app/staff/page.jsx
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { getClassList } from '../../lib/classes';
import { rename } from '../actions';

export default async function StaffPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'staff') return <p>Staff only.</p>;
  const classes = await getClassList();

  return (
    <main>
      <h1>Rename classes</h1>
      {classes.map((c) => (
        <form key={c.id} action={rename}>
          <input type="hidden" name="id" value={c.id} readOnly />
          <label>Title of class {c.id} <input name="title" defaultValue={c.title} required /></label>
          <button>Rename {c.id}</button>
        </form>
      ))}
    </main>
  );
}
== lock app/login/page.jsx
import { signIn } from '../session';

export default function LoginPage() {
  return (
    <main>
      <h1>Sign in</h1>
      {[[1, 'Noor'], [3, 'Mo']].map(([id, name]) => (
        <form key={id} action={signIn}>
          <input type="hidden" name="who" value={id} readOnly />
          <button>Sign in as {name}</button>
        </form>
      ))}
    </main>
  );
}
== lock app/session.js
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';

// A stand-in for real sign-in, so you can switch people.
export async function signIn(formData) {
  const who = Number(formData.get('who'));
  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, ?)').run(id, who);
  (await cookies()).set('session', id, { httpOnly: true, secure: true, sameSite: 'lax' });
  redirect(who === 3 ? '/staff' : '/my');
}
== lock app/layout.jsx
import Link from 'next/link';

export const metadata = { title: 'Kiln Club' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Classes</Link> <Link href="/my">My bookings</Link> <Link href="/staff">Staff</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
== lock app/loading.jsx
export default function Loading() {
  return <p>Loading...</p>;
}
== solve lib/classes.js
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import { db } from './db';

// Titles and days: the same for everyone.
export async function getClassList() {
  'use cache';
  cacheLife('hours');
  cacheTag('classes');
  return db.prepare('select id, title, day from classes order by id').all().map((row) => ({ ...row }));
}

// Places change with every booking.
export async function getPlacesLeft(id) {
  await connection();
  return db.prepare('select places_left from classes where id = ?').get(Number(id))?.places_left ?? 0;
}
== solve app/actions.js
'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { getCurrentUser } from '../lib/auth';
import { db } from '../lib/db';

export async function book(classId, previousState, formData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Sign in to book.' };

  const places = Number(formData.get('places'));
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };

  const taken = db
    .prepare('update classes set places_left = places_left - ? where id = ? and places_left >= ?')
    .run(places, Number(classId), places);
  if (taken.changes === 0) return { error: 'There are not enough places left.' };

  db.prepare('insert into bookings (class_id, user_id, places) values (?, ?, ?)').run(Number(classId), user.id, places);
  revalidatePath(`/classes/${classId}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}

export async function rename(formData) {
  const user = await getCurrentUser();
  if (user?.role !== 'staff') return;
  const title = String(formData.get('title') ?? '').trim();
  if (!title) return;
  db.prepare('update classes set title = ? where id = ?').run(title, Number(formData.get('id')));
  updateTag('classes');
}
== solve app/my/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  const gone = db
    .prepare('delete from bookings where id = ? and user_id = ? returning class_id, places')
    .get(Number(formData.get('id')), user.id);
  if (!gone) return;
  db.prepare('update classes set places_left = places_left + ? where id = ?').run(gone.places, gone.class_id);
  revalidatePath('/my');
  revalidatePath('/');
}
== wrong lib/classes.js | caching the places along with the titles
import { cacheLife, cacheTag } from 'next/cache';
import { db } from './db';

export async function getClassList() {
  'use cache';
  cacheLife('hours');
  cacheTag('classes');
  return db.prepare('select id, title, day from classes order by id').all().map((row) => ({ ...row }));
}

export async function getPlacesLeft(id) {
  'use cache';
  cacheLife('hours');
  return db.prepare('select places_left from classes where id = ?').get(Number(id))?.places_left ?? 0;
}
== wrong app/actions.js | checking first and writing afterwards, so two requests both pass
'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { getCurrentUser } from '../lib/auth';
import { getPlacesLeft } from '../lib/classes';
import { db } from '../lib/db';

export async function book(classId, previousState, formData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Sign in to book.' };
  const places = Number(formData.get('places'));
  if (!Number.isInteger(places) || places < 1 || places > 4) return { error: 'Book 1 to 4 places.' };
  const left = await getPlacesLeft(classId);
  if (places > left) return { error: `Only ${left} places left.` };
  db.prepare('update classes set places_left = places_left - ? where id = ?').run(places, Number(classId));
  db.prepare('insert into bookings (class_id, user_id, places) values (?, ?, ?)').run(Number(classId), user.id, places);
  revalidatePath(`/classes/${classId}`);
  revalidatePath('/');
  return { message: 'Booked.' };
}

export async function rename(formData) {
  const user = await getCurrentUser();
  if (user?.role !== 'staff') return;
  db.prepare('update classes set title = ? where id = ?').run(String(formData.get('title')), Number(formData.get('id')));
  updateTag('classes');
}
== wrong app/my/actions.js | giving places back for a booking that was never removed
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../../lib/auth';
import { db } from '../../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  const id = Number(formData.get('id'));
  const booking = db.prepare('select class_id, places from bookings where id = ?').get(id);
  db.prepare('delete from bookings where id = ? and user_id = ?').run(id, user.id);
  db.prepare('update classes set places_left = places_left + ? where id = ?').run(booking.places, booking.class_id);
  revalidatePath('/my');
  revalidatePath('/');
}
== tests
const signIn = async (name) => {
  await user.click(screen.getByRole('link', { name: name === 'Mo' ? 'Staff' : 'My bookings' }));
  await user.click(await screen.findByRole('button', { name: `Sign in as ${name}` }));
  await screen.findByRole('heading', { name: name === 'Mo' ? 'Rename classes' : 'My bookings' });
};
const left = (id) => db('select places_left from classes where id = ?', id)[0].places_left;
const taken = (id) => db('select coalesce(sum(places), 0) as n from bookings where class_id = ?', id)[0].n;
const form = (places) => {
  const data = new FormData();
  data.set('places', String(places));
  return data;
};
test('a member can book, and the places drop', async () => {
  await signIn('Noor');
  await user.click(screen.getByRole('link', { name: 'Classes' }));
  await user.click(await screen.findByRole('link', { name: 'Hand building' }));
  await user.type(await screen.findByLabelText('Places'), '3');
  await user.click(screen.getByRole('button', { name: 'Book' }));
  await screen.findByText('7 left');
  expect(taken(3)).toBe(3);
});
test('two bookings at the same moment cannot oversell a class', async () => {
  await signIn('Noor');
  const { book } = await load('app/actions.js');
  const results = await Promise.allSettled([book(2, {}, form(2)), book(2, {}, form(2))]);
  expect(left(2)).toBe(0);
  expect(taken(2)).toBe(6);
  expect(results.filter((r) => r.value?.error)).toHaveLength(1);
});
test('titles come from the cache, places never do', async () => {
  await screen.findByRole('link', { name: 'Glazing' });
  await screen.findByText('10 left');
  db("update classes set day = 'Friday' where id = 1");
  db('update classes set places_left = 4 where id = 3');
  await user.click(screen.getByRole('link', { name: 'Glazing' }));
  await screen.findByRole('heading', { name: 'Glazing' });
  await user.click(screen.getByRole('link', { name: 'Classes' }));
  await screen.findByText('4 left');
  expect($$('li')[0].textContent).toContain('Monday');
});
test('staff see a new title at once', async () => {
  await screen.findByRole('link', { name: 'Glazing' });
  await signIn('Mo');
  const box = screen.getByLabelText('Title of class 2');
  await user.clear(box);
  await user.type(box, 'Glaze night');
  await user.click(screen.getByRole('button', { name: 'Rename 2' }));
  await wait(400);
  await user.click(screen.getByRole('link', { name: 'Classes' }));
  await screen.findByRole('link', { name: 'Glaze night' });
});
test('a member cannot rename a class', async () => {
  await signIn('Noor');
  const { rename } = await load('app/actions.js');
  const data = new FormData();
  data.set('id', '2');
  data.set('title', 'Free for all');
  try {
    await rename(data);
  } catch {}
  expect(db('select title from classes where id = 2')[0].title).toBe('Glazing');
});
test('cancelling gives the places back', async () => {
  await signIn('Noor');
  await user.click(await screen.findByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(left(2)).toBe(3));
  expect(taken(2)).toBe(3);
});
test("an edited id changes nothing of Theo's", async () => {
  await signIn('Noor');
  await screen.findByRole('button', { name: 'Cancel' });
  $('input[name="id"]').value = '1';
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await wait(400);
  expect(taken(1)).toBe(2);
  expect(left(1)).toBe(6);
});
test('next build accepts the pages', async () => {
  expect(await prerenders('/')).toBeNull();
  expect(await prerenders('/classes/2')).toBeNull();
});
== hint
For the list: `'use cache'` as the first line of `getClassList`, then `cacheTag('classes')`. Leave `getPlacesLeft` alone.
== hint
Replace the check and the update in `book` with one `update` whose `where` includes `places_left >= ?`, and look at `.changes` on what `run` returns. In `rename`, check the role first and call `updateTag('classes')` after the write.
== hint
In `cancel`, use `delete ... returning class_id, places` with `.get(...)`. If it gives nothing, stop. Otherwise add `places` back to that class.
== why
The class list can wait in the static shell while the numbers stream in behind their fallbacks. The number on screen is only a hint to the visitor, since it can be out of date a moment later. The guarded write is what decides, and it decides inside the database.
@end

@why Why the last step was the hard one
Caching, permissions and two people acting at once are each manageable alone. A booking touches all three: the list should be quick, the numbers current, the action closed to the wrong people, and the last place sold once. A test that clicks as one polite user passes with most of these broken, which is why the checks here edit hidden fields and send two bookings together. Write checks like that for your own apps.
@end

@ask
? Does the guarded update work with several servers?
Yes. The servers may all ask at once, but they share one database, and it applies the writes to a row one after another. Each write tests the condition against the value the previous one left.
? What's left before this goes live?
Real sign-in from a library, sessions that expire, the booking's two writes in a transaction, payment with a verified webhook, error pages, a database that outlives the server, and `next build` plus end-to-end tests on every change.
? Should I cache the number of places for a few seconds?
You can show a slightly old number on a busy listing if you say so to yourself on purpose. The decision to sell a place must still come from the guarded write.
@end

@card Why can "check, then insert" overbook? :: Two requests can both pass the check before either writes. Make the database check and change in one statement.
@card How do you know a guarded update got the place? :: The number of rows it changed is 1. With 0, the condition failed and nothing happened.
@card In a booking app, what do you cache and what do you read every time? :: Cache what everyone shares and may be a little old, such as titles. Read availability every time.
