---
title: Signing in
goal: Sign people in with a session cookie, and check access where data is read and changed.
min: 18
needs: next/server-functions, next/handlers-proxy
---
The web forgets you after every request. To stay signed in, the server gives your browser a **cookie**, a small value it sends back each time. Suppose that value is your user number.

@quiz A site sets the cookie `user=42` after sign-in. What's wrong?
- Cookies are too small for a number | They hold about 4 KB.
+ Anyone can edit it to `user=1` and become that person | Right. A cookie is input from the browser, like a form field.
- It should be stored in `localStorage` instead | That can be edited too, and any script on the page can read it.

@end

The usual fix is a **session**. The server makes a long random id, stores which user it belongs to, and puts only the id in the cookie. It can't be guessed, and deleting the row signs the person out.

@sort Which cookie setting protects against what?
== buckets
httpOnly
secure
sameSite
== items
1 A script injected into your page tries to read the session | `httpOnly` hides the cookie from JavaScript.
2 Someone on the café wifi watches unencrypted traffic | `secure` sends it only over HTTPS.
3 Another website submits a form to yours while you're signed in | `sameSite: 'lax'` keeps the cookie off that request.
1 A comment on your forum runs a script that copies `document.cookie` | A hidden cookie isn't in that string.
== why
Set all three on a session cookie, plus `maxAge` so it expires.
@end

@web next Sign in and out with a session
`login` stores the user number in the cookie, so the page never recognises it. Make it create a random session row and put that id in an `httpOnly` cookie. `logout` should delete the row and the cookie. (Sign in as `asha@example.com`, password `paddle123`.)
== file app/actions.js
'use server';
import { cookies } from 'next/headers';
import { db, findUser, passwordMatches } from '../lib/db';

export async function login(formData) {
  const user = findUser(formData.get('email'));
  if (!user || !passwordMatches(user, formData.get('password'))) return;
  (await cookies()).set('session', String(user.id));
}

export async function logout() {
}
== lock app/page.jsx
import { getCurrentUser } from '../lib/auth';
import { login, logout } from './actions';

export default async function Page() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <form action={logout}>
        <p>Signed in as {user.name}</p>
        <button>Sign out</button>
      </form>
    );
  }
  return (
    <form action={login}>
      <label>Email <input name="email" type="email" required /></label>
      <label>Password <input name="password" type="password" required /></label>
      <button>Sign in</button>
    </form>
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
== lock lib/auth.js
import 'server-only';
import { cookies } from 'next/headers';
import { db } from './db';

export async function getCurrentUser() {
  const id = (await cookies()).get('session')?.value;
  if (!id) return null;
  return db
    .prepare('select users.id, users.name from sessions join users on users.id = sessions.user_id where sessions.id = ?')
    .get(id) ?? null;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';
import { scryptSync, timingSafeEqual } from 'node:crypto';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text, email text unique, salt text, hash text);
  create table sessions (id text primary key, user_id integer not null);
`);
const hash = (password, salt) => scryptSync(password, salt, 32).toString('hex');
db.prepare('insert into users (name, email, salt, hash) values (?, ?, ?, ?)')
  .run('Asha', 'asha@example.com', 'k7x2', hash('paddle123', 'k7x2'));

export const findUser = (email) => db.prepare('select * from users where email = ?').get(String(email));
export const passwordMatches = (user, password) =>
  timingSafeEqual(Buffer.from(user.hash), Buffer.from(hash(String(password), user.salt)));
== solve app/actions.js
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { db, findUser, passwordMatches } from '../lib/db';

export async function login(formData) {
  const user = findUser(formData.get('email'));
  if (!user || !passwordMatches(user, formData.get('password'))) return;

  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, ?)').run(id, user.id);
  (await cookies()).set('session', id, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });
}

export async function logout() {
  const store = await cookies();
  const id = store.get('session')?.value;
  if (id) db.prepare('delete from sessions where id = ?').run(id);
  store.delete('session');
}
== wrong app/actions.js | a random session, but a cookie that page scripts can read
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { db, findUser, passwordMatches } from '../lib/db';

export async function login(formData) {
  const user = findUser(formData.get('email'));
  if (!user || !passwordMatches(user, formData.get('password'))) return;
  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, ?)').run(id, user.id);
  (await cookies()).set('session', id);
}

export async function logout() {
  const store = await cookies();
  db.prepare('delete from sessions where id = ?').run(store.get('session')?.value);
  store.delete('session');
}
== wrong app/actions.js | removing the cookie but leaving the session usable
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { db, findUser, passwordMatches } from '../lib/db';

export async function login(formData) {
  const user = findUser(formData.get('email'));
  if (!user || !passwordMatches(user, formData.get('password'))) return;
  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, ?)').run(id, user.id);
  (await cookies()).set('session', id, { httpOnly: true, secure: true, sameSite: 'lax' });
}

export async function logout() {
  (await cookies()).delete('session');
}
== tests
const signIn = async (password) => {
  await user.type(await screen.findByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
};
test('the right password signs you in', async () => {
  await signIn('paddle123');
  await screen.findByText('Signed in as Asha');
});
test('a wrong password does not', async () => {
  await signIn('guess');
  await wait(300);
  expect(screen.queryByText('Signed in as Asha')).toBeNull();
  expect(db('select * from sessions')).toHaveLength(0);
});
test('scripts cannot read the session cookie', async () => {
  await signIn('paddle123');
  await screen.findByText('Signed in as Asha');
  expect(document.cookie).not.toContain('session');
});
test('signing out deletes the session itself', async () => {
  await signIn('paddle123');
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  await screen.findByLabelText('Email');
  expect(db('select * from sessions')).toHaveLength(0);
});
== hint
`randomUUID()` comes from `node:crypto`. Insert it with the user's id, then set the cookie to it.
== hint
The third argument of `set` takes the settings: `{ httpOnly: true, secure: true, sameSite: 'lax' }`.
== why
Passwords are stored as a slow salted hash, never as text. This is worth understanding, and in a real product it's also worth handing to a maintained sign-in library.
@end

@spot js This sign-in works, and it hands an attacker a shortcut. Which line?
== code
const user = findUser(email);
if (!user) return { error: 'No account with that email' }; //!!
if (!passwordMatches(user, password)) return { error: 'Email or password is wrong' };  ~~ This message doesn't say which of the two failed.
const id = randomUUID();  ~~ A long random id is what a session needs.
(await cookies()).set('session', id, { httpOnly: true, secure: true, sameSite: 'lax' });  ~~ All three protections are on.
== why
The first message tells anyone which emails have accounts. Give the same message for both failures, and limit how often someone can try.
@end

## Check next to the data

A redirect on a page, or in a layout, decides what's shown. It doesn't guard the server functions, and a layout doesn't run again when you move between its pages. Put the check in the code that touches data, often a small **data access layer** that every page and function goes through.

A protected page starts by asking who's there:

```js
const user = await getCurrentUser();
if (!user) redirect('/login');
```

@web next Two leaks
Asha is signed in. Two things are wrong: the whole user record reaches the browser, and editing the hidden id lets her cancel Ben's booking. Fix both, and send the badge only what it shows.
== file app/page.jsx
import { connection } from 'next/server';
import { getCurrentUser } from '../lib/auth';
import Badge from './badge';
import Bookings from './bookings';

export default async function Page() {
  await connection();
  const user = await getCurrentUser();

  return (
    <main>
      <Badge user={user} />
      <Bookings userId={user.id} />
    </main>
  );
}
== file app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../lib/db';

export async function cancel(formData) {
  db.prepare('delete from bookings where id = ?').run(Number(formData.get('id')));
  revalidatePath('/');
}
== lock app/badge.jsx
'use client';

export default function Badge({ user }) {
  return (
    <p>
      {user.name}. Fields sent to the browser: {Object.keys(user).sort().join(', ')}
    </p>
  );
}
== lock app/bookings.jsx
import { db } from '../lib/db';
import { cancel } from './actions';

export default function Bookings({ userId }) {
  const rows = db.prepare('select id, trip from bookings where user_id = ?').all(userId);
  return (
    <ul>
      {rows.map((row) => (
        <li key={row.id}>
          <form action={cancel}>
            {row.trip}
            <input type="hidden" name="id" value={row.id} readOnly />
            <button>Cancel</button>
          </form>
        </li>
      ))}
    </ul>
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
== lock lib/auth.js
import 'server-only';

// Stands in for the session lookup you just wrote.
export async function getCurrentUser() {
  return { id: 1, name: 'Asha', email: 'asha@example.com', passwordHash: 'f3a9c1', isStaff: false };
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table bookings (id integer primary key, user_id integer, trip text);
  insert into bookings (user_id, trip) values (1, 'Sea caves'), (2, 'Puffin rocks'), (1, 'Estuary dawn');
`);
== solve app/page.jsx
import { connection } from 'next/server';
import { getCurrentUser } from '../lib/auth';
import Badge from './badge';
import Bookings from './bookings';

export default async function Page() {
  await connection();
  const user = await getCurrentUser();

  return (
    <main>
      <Badge user={{ name: user.name }} />
      <Bookings userId={user.id} />
    </main>
  );
}
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../lib/auth';
import { db } from '../lib/db';

export async function cancel(formData) {
  const user = await getCurrentUser();
  if (!user) return;
  db.prepare('delete from bookings where id = ? and user_id = ?').run(Number(formData.get('id')), user.id);
  revalidatePath('/');
}
== wrong app/actions.js | checking that someone is signed in, but not that the booking is theirs
'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '../lib/auth';
import { db } from '../lib/db';

export async function cancel(formData) {
  if (!(await getCurrentUser())) return;
  db.prepare('delete from bookings where id = ?').run(Number(formData.get('id')));
  revalidatePath('/');
}
== wrong app/page.jsx | removing only the password, and still sending the rest
import { connection } from 'next/server';
import { getCurrentUser } from '../lib/auth';
import Badge from './badge';
import Bookings from './bookings';

export default async function Page() {
  await connection();
  const user = await getCurrentUser();
  const { passwordHash, ...rest } = user;
  return (
    <main>
      <Badge user={rest} />
      <Bookings userId={user.id} />
    </main>
  );
}
== tests
test('only the name reaches the browser', async () => {
  await screen.findByText(/Fields sent to the browser: name$/);
});
test('you can cancel your own booking', async () => {
  await user.click((await screen.findAllByRole('button', { name: 'Cancel' }))[0]);
  await waitFor(() => expect(db('select id from bookings').map((r) => r.id)).toEqual([2, 3]));
});
test("an edited id cannot cancel someone else's", async () => {
  await screen.findAllByRole('button', { name: 'Cancel' });
  $('input[name="id"]').value = '2';
  await user.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
  await wait(400);
  expect(db('select id from bookings').map((r) => r.id)).toContain(2);
});
== hint
Pick what to send: `<Badge user={{ name: user.name }} />`.
== hint
In `cancel`, get the current user and add `and user_id = ?` to the delete.
== why
Choosing the fields to send is safer than removing the dangerous ones, because a column added next month stays private without anyone remembering.
@end

@ask
? Should I write sign-in myself?
Learn how it works, then use a maintained library for real accounts. Resets, email checks, rate limits and passkeys are a lot to get right.
? Do server functions protect against requests from other sites?
Next.js compares the request's origin with the site's own, and `sameSite` cookies help. Your route handlers get no such check.
? Where do secrets go?
In `.env.local`, which stays out of version control. Never give a secret a name starting with `NEXT_PUBLIC_`.
@end

@card What goes in a session cookie? :: A long random id and nothing else that matters. The server looks up who it belongs to.
@card Why isn't a check in a layout enough? :: It doesn't guard server functions, and it doesn't re-run on every navigation.
@card How should you choose what data to send to a client component? :: Pick the fields it needs, instead of removing the secret ones.
