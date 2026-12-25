---
title: "Terminus: a booking system"
goal: Build a booking system with pages, queries, safe server functions and member sign-in.
min: 35
needs: next/data-streaming, next/server-functions, next/sign-in
capstone: yes
---
Three steps, one app: browse, book, then manage your bookings. Each step starts from a working version of the one before, so you can't get stuck behind your own earlier code.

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

@open Two people press **Book** for the last place at the same moment. Your function reads the places left, then inserts. In a real app with several servers and a networked database, what can go wrong, and what would you change?
== model
Both requests can read "1 left" before either inserts, so both succeed and the class is overbooked. The check and the write have to happen as one step: a transaction that locks the class row (or runs at serializable isolation and retries), or a single statement that inserts only if places remain, with the database as the judge. Then show the loser a clear "just taken" message. The checks here press one button at a time, so they can't catch it.
== rubric
- Says both requests can pass the check before either write
- Makes the database enforce it, with a transaction, lock or conditional write
- Thinks about what the person who loses sees
@end

@ask
? Where would caching fit in this app?
Class titles and days could use `'use cache'` with a tag. Places left should stay fresh, so split the two queries rather than caching the joined result.
? What's left before this goes live?
Real sign-in, payment with a signed webhook, rate limits, error pages, a database that outlives the server and `next build` run on every change.
@end

@card Why can "check, then insert" overbook? :: Two requests can both pass the check before either writes. Make the database do both as one step.
