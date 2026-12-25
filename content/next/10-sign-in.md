---
title: Signing in
goal: Sign people in with a session cookie, and check access where data is read and changed.
min: 30
needs: next/server-functions, next/handlers-proxy
---
A browser asks for a page, the server answers, and the server forgets. The next request arrives with no memory of the last one. So after you type your password, something has to travel with every later request to say who's asking.

That something is usually a **cookie**: a small named value the server asks the browser to keep, with a `Set-Cookie` header on a response. The browser then sends it back in a `Cookie` header on each request to that site. Suppose the site puts your user number in it.

@quiz A site sets the cookie `user=42` after sign-in. What's wrong?
- Cookies are too small for a number | They hold about 4 KB.
+ Anyone can edit it to `user=1` and become that person | Right. A cookie is input from the browser, like a form field.
- It should be stored in `localStorage` instead | That can be edited too, and any script on the page can read it.

@end

## Keep the facts on the server

The browser belongs to the visitor. They can read its cookies, change them, and send any request they like without using your pages at all. So the cookie must hold something that's useless to edit.

The usual answer is a **session**: a row on the server that records one sign-in. The server makes a long random id, saves it with the user it belongs to and a time when it ends, and puts only the id in the cookie. Changing the id gives you an id that matches no row.

@rule What happens at sign-in, and what each side keeps
| Step | What happens | Server keeps | Browser keeps |
|---|---|---|---|
| 1 | The form sends the email and password | nothing new | nothing new |
| 2 | Find the user by email | the user's row, with a salt and a password hash | nothing |
| 3 | Hash what was typed with that salt and compare. If it differs, refuse | nothing new | nothing |
| 4 | Make a **new** random id | | |
| 5 | Save a session row: id, user id, expiry time | the row | nothing |
| 6 | Send the cookie | the row | the id |
| Later | Each request sends the id. Find the row, check it hasn't expired | the row | the id |
| Sign out | Delete the row, then the cookie | nothing | nothing |
@end

Step 4 says **new** for a reason. If your server kept using whatever id the browser arrived with, an attacker could plant an id in someone's browser before they signed in, wait, and then use it too. That attack is called **session fixation**. Issuing a fresh id at sign-in, and again when someone gains more rights, shuts it out.

The expiry in step 5 is checked by the server. A cookie also has a lifetime (`maxAge`, in seconds), but that's a request to the browser, and someone who copied the value isn't bound by it.

## Why the password isn't stored

If your user table ever leaks, stored passwords would open those people's accounts here and everywhere they reused them. So you store a **hash**: the output of a one-way function, which you can recompute from the password but can't turn back into it. A **salt** is a random value made for each user and mixed in before hashing, so two people with the same password get different hashes and one precomputed table can't crack everyone. Password hashes are also slow on purpose (Argon2id is the usual first choice, then `scrypt`), so that each guess costs an attacker real time and memory.

@order js Put a sign-in in order. Two of the lines don't belong.
== lines
const account = { id: 7, hash: '9f2c' }; // the user row found by email
const userId = account.hash === '9f2c' ? account.id : null; // the typed password hashed to 9f2c
const row = { id: 'k9x2', userId }; // a new random id for this sign-in
const sessions = new Map([[row.id, row]]); // the server saves the session
const cookie = [...sessions.keys()][0]; // what the browser is sent
console.log(cookie, sessions.get(cookie).userId); // the next request: who is this?
== extra
const cookie = userId; // what the browser is sent
const row = { id: userId, userId }; // a new random id for this sign-in
== output
k9x2 7
== why
Each step needs the one before. Both extra lines put the user's number where the random id belongs, which is the `user=42` mistake again. On a real server the id would come from `randomUUID()`, never from a string you typed.
@end

## Three settings on the cookie

A session id is as good as a password while it lasts, so stop it leaking. The settings are `httpOnly` (page scripts can't read the cookie), `secure` (it travels over HTTPS only) and `sameSite: 'lax'` (it stays off requests that other sites start, such as their forms posting to yours, though it still arrives when someone follows an ordinary link to your site).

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

In Next.js you set and delete cookies in a server function or a route handler, with `(await cookies()).set(name, value, settings)`. A page can only read them, because by the time a page is streaming, its headers have already been sent.

@web next Sign in and out with a session
`login` stores the user number in the cookie, so the page never recognises it. Make it create a session row with a random id and put that id in an `httpOnly` cookie. The row needs an `expires_at` one week ahead, in milliseconds like `Date.now()`. `logout` should delete the row and the cookie. (Sign in as `asha@example.com`, password `paddle123`.)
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
    .prepare('select users.id, users.name from sessions join users on users.id = sessions.user_id where sessions.id = ? and sessions.expires_at > ?')
    .get(id, Date.now()) ?? null;
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';
import { scryptSync, timingSafeEqual } from 'node:crypto';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text, email text unique, salt text, hash text);
  create table sessions (id text primary key, user_id integer not null, expires_at integer not null);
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
  const week = 7 * 24 * 60 * 60 * 1000;
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)').run(id, user.id, Date.now() + week);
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
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)').run(id, user.id, Date.now() + 604800000);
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
  const week = 7 * 24 * 60 * 60 * 1000;
  db.prepare('insert into sessions (id, user_id, expires_at) values (?, ?, ?)').run(id, user.id, Date.now() + week);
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
test('the session ends after about a week, on the server', async () => {
  await signIn('paddle123');
  await screen.findByText('Signed in as Asha');
  const [row] = db('select expires_at from sessions');
  const days = (row.expires_at - Date.now()) / 86400000;
  expect(days).toBeGreaterThan(6.9);
  expect(days).toBeLessThan(7.1);
});
test('signing out deletes the session itself', async () => {
  await signIn('paddle123');
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  await screen.findByLabelText('Email');
  expect(db('select * from sessions')).toHaveLength(0);
});
== hint
`randomUUID()` comes from `node:crypto`. Insert it with the user's id and `Date.now()` plus a week of milliseconds, then set the cookie to it.
== hint
The third argument of `set` takes the settings: `{ httpOnly: true, secure: true, sameSite: 'lax' }`.
== why
The cookie holds a random id and nothing else. Everything that matters, who it belongs to and when it ends, sits in a row the visitor can't touch, and deleting that row ends the session even if a copy of the cookie survives somewhere. The preview's database hashes with Node's default `scrypt` settings so it stays quick. A real app should use stronger ones.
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

Signing in answers "who is this?", called **authentication**. A second question follows every time: "may this person do this to this thing?", called **authorisation**. There are two common kinds of rule. A **role** rule depends on what sort of user you are (staff may see every booking). An **ownership** rule depends on the particular row (you may cancel a booking if it's yours).

Where you ask matters. A server function has its own address that anyone can post to, so a check on the page that shows the button doesn't protect it. A layout is a poor place too: it doesn't run again when you move between its pages, and it doesn't stop the page inside it from running.

@quiz A layout at `app/admin/layout.jsx` redirects anyone who isn't staff. A server function in `app/admin/actions.js` deletes a product and has no check. Who can delete products?
- Only staff, because the layout guards everything under `/admin` | The layout runs when its pages are drawn. A call to the function doesn't draw them first.
- Staff, plus anyone who was staff when they opened the tab | That describes one problem with layout checks, but the hole is much wider.
+ Anyone who can send the request | Right. The function is its own entrance, so it has to ask for itself.
- Nobody outside, because the function's ID is secret | The ID is hard to guess, but it's sent to browsers that use it. It isn't a permission.
@end

@quiz The page hides the **Delete** button unless `user.role === 'staff'`. What does that achieve?
+ A tidier page for members, and no protection | Right. Hide it for their sake, and check the role again inside the function that deletes.
- Members can't delete, since they have nothing to press | They can send the request without your page, or re-enable things in developer tools.
- Protection, as long as the check runs in a server component | Running on the server decides what gets drawn. It doesn't decide who may call the function.
@end

So put the check in the code that touches the data. Gather that code in a **data access layer**: a few files that are the only ones allowed to talk to the database. Each starts with `import 'server-only'`, which makes the build fail if browser code ever imports it.

```js
import 'server-only';
import { cache } from 'react';

export const getCurrentUser = cache(async () => {
  // read the cookie, find an unexpired session, return { id, name, role } or null
});
```

`cache` from React means that a layout, a page and a data function can all ask during one render and the database is read once. It lasts for that render only, and inside a server function it does nothing, so every call there reads the session fresh.

Every function in the layer asks who's there, puts the rule into the query, and returns a small object with the fields the screen needs.

@walk http One request, from cookie to rows
Ines opens the page that lists her notes about her garden plot.
== code
GET /notes HTTP/1.1
Cookie: session=k9x2

select user_id from sessions where id = 'k9x2' and expires_at > 1798200000000
select id, name, role from users where id = 7
select id, text from notes where owner_id = 7
== step 1 2
| row Request: GET /notes | session=k9x2
The browser sends the path and, by itself, the cookie. Nothing in the request says "Ines".
== step 4
| user_id = 7
The data layer looks the id up and ignores sessions that have expired. No row would mean nobody is signed in.
== step 5
| user = Ines, member
Now there's a person, loaded from your own table. Her role comes from here, never from the request.
| ask: Which part of the last query stops her seeing Pavel's notes? :: where owner_id = 7 | the cookie being httpOnly | listing only id and text
== step 6
| row Sent: id | text
The ownership rule is part of the query, and `7` came from the session, not from the address or a form. Only two columns leave the database, so nothing else can reach the browser by accident.
@end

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

@why Why the rule lives beside the data
An app has many ways in: pages, server functions, route handlers, and whatever gets added next year. If each way in has to remember the check, one of them will forget. A function that reads or deletes notes is something they all have to go through, so a check inside it covers callers that don't exist yet. The cost is a little ceremony: you write `getNotes()` where a query in the page would have been shorter.

`proxy.js` can redirect visitors with no session cookie early, which saves work. A check there usually only looks for the cookie, so treat it as a convenience and keep the real check in the data layer.
@end

@web next Move two queries behind a door
A community garden app keeps notes about each plot. The page and the delete button both go through `lib/data.js`, and both of its functions trust everyone. Make members see and remove their own notes only, let the **coordinator** see and remove all of them, give a stranger nothing, and send the browser just `id` and `text`.
== file lib/data.js
import 'server-only';
import { db } from './db';

export async function getNotes() {
  return db.prepare('select * from notes order by id').all().map((row) => ({ ...row }));
}

export async function removeNote(id) {
  db.prepare('delete from notes where id = ?').run(id);
}
== lock lib/auth.js
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { db } from './db';

// { id, name, role } for a signed-in visitor, or null.
export const getCurrentUser = cache(async () => {
  const id = (await cookies()).get('session')?.value;
  if (!id) return null;
  const row = db
    .prepare('select users.id, users.name, users.role from sessions join users on users.id = sessions.user_id where sessions.id = ?')
    .get(id);
  return row ? { ...row } : null;
});
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table users (id integer primary key, name text, role text);
  create table sessions (id text primary key, user_id integer);
  create table notes (id integer primary key, owner_id integer, text text, owner_phone text);
  insert into users (name, role) values ('Ines', 'member'), ('Pavel', 'member'), ('Ola', 'coordinator');
  insert into notes (owner_id, text, owner_phone) values
    (1, 'Beans need a taller frame', '555 0101'),
    (2, 'Water butt is leaking', '555 0102'),
    (1, 'Courgette seedlings to swap', '555 0101');
`);
== lock app/page.jsx
import { connection } from 'next/server';
import { getCurrentUser } from '../lib/auth';
import { getNotes } from '../lib/data';
import { remove } from './actions';
import { signInAs, signOut } from './session';
import NoteText from './note-text';

export default async function Page() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    return (
      <main>
        {['Ines', 'Pavel', 'Ola'].map((name, i) => (
          <form key={name} action={signInAs}>
            <input type="hidden" name="who" value={i + 1} readOnly />
            <button>Sign in as {name}</button>
          </form>
        ))}
      </main>
    );
  }

  const notes = await getNotes();
  return (
    <main>
      <h1>Notes for {user.name}</h1>
      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            <NoteText note={note} />
            <form action={remove}>
              <input type="hidden" name="id" value={note.id} readOnly />
              <button>Remove</button>
            </form>
          </li>
        ))}
      </ul>
      <form action={signOut}><button>Sign out</button></form>
    </main>
  );
}
== lock app/note-text.jsx
'use client';

export default function NoteText({ note }) {
  return <p>{note.text} [sent: {Object.keys(note).sort().join(', ')}]</p>;
}
== lock app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { removeNote } from '../lib/data';

export async function remove(formData) {
  await removeNote(Number(formData.get('id')));
  revalidatePath('/');
}
== lock app/session.js
'use server';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from '../lib/db';

// A stand-in for real sign-in, so you can switch people.
export async function signInAs(formData) {
  const id = randomUUID();
  db.prepare('insert into sessions (id, user_id) values (?, ?)').run(id, Number(formData.get('who')));
  (await cookies()).set('session', id, { httpOnly: true, secure: true, sameSite: 'lax' });
}

export async function signOut() {
  (await cookies()).delete('session');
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
== solve lib/data.js
import 'server-only';
import { getCurrentUser } from './auth';
import { db } from './db';

const isCoordinator = (user) => user.role === 'coordinator';

export async function getNotes() {
  const user = await getCurrentUser();
  if (!user) return [];
  const rows = isCoordinator(user)
    ? db.prepare('select id, text from notes order by id').all()
    : db.prepare('select id, text from notes where owner_id = ? order by id').all(user.id);
  return rows.map((row) => ({ ...row }));
}

export async function removeNote(id) {
  const user = await getCurrentUser();
  if (!user) return;
  if (isCoordinator(user)) db.prepare('delete from notes where id = ?').run(id);
  else db.prepare('delete from notes where id = ? and owner_id = ?').run(id, user.id);
}
== wrong lib/data.js | asking whether someone is signed in, but not whose note it is
import 'server-only';
import { getCurrentUser } from './auth';
import { db } from './db';

export async function getNotes() {
  const user = await getCurrentUser();
  if (!user) return [];
  const rows = user.role === 'coordinator'
    ? db.prepare('select id, text from notes order by id').all()
    : db.prepare('select id, text from notes where owner_id = ? order by id').all(user.id);
  return rows.map((row) => ({ ...row }));
}

export async function removeNote(id) {
  if (!(await getCurrentUser())) return;
  db.prepare('delete from notes where id = ?').run(id);
}
== wrong lib/data.js | an ownership rule that forgets the coordinator
import 'server-only';
import { getCurrentUser } from './auth';
import { db } from './db';

export async function getNotes() {
  const user = await getCurrentUser();
  if (!user) return [];
  return db.prepare('select id, text from notes where owner_id = ? order by id').all(user.id).map((row) => ({ ...row }));
}

export async function removeNote(id) {
  const user = await getCurrentUser();
  if (!user) return;
  db.prepare('delete from notes where id = ? and owner_id = ?').run(id, user.id);
}
== wrong lib/data.js | the right rows, with every column still in them
import 'server-only';
import { getCurrentUser } from './auth';
import { db } from './db';

export async function getNotes() {
  const user = await getCurrentUser();
  if (!user) return [];
  const rows = user.role === 'coordinator'
    ? db.prepare('select * from notes order by id').all()
    : db.prepare('select * from notes where owner_id = ? order by id').all(user.id);
  return rows.map((row) => ({ ...row }));
}

export async function removeNote(id) {
  const user = await getCurrentUser();
  if (!user) return;
  if (user.role === 'coordinator') db.prepare('delete from notes where id = ?').run(id);
  else db.prepare('delete from notes where id = ? and owner_id = ?').run(id, user.id);
}
== tests
const signIn = async (name) => {
  await user.click(await screen.findByRole('button', { name: `Sign in as ${name}` }));
  await screen.findByRole('heading', { name: `Notes for ${name}` });
};
const ids = () => db('select id from notes order by id').map((r) => r.id);
test('a member sees their own notes only', async () => {
  await signIn('Ines');
  await waitFor(() => expect($$('li')).toHaveLength(2));
  expect(screen.queryByText(/Water butt/)).toBeNull();
});
test('the coordinator sees every note', async () => {
  await signIn('Ola');
  await waitFor(() => expect($$('li')).toHaveLength(3));
});
test('only id and text reach the browser', async () => {
  await signIn('Ola');
  await waitFor(() => expect($$('li p')).toHaveLength(3));
  for (const p of $$('li p')) expect(p.textContent).toContain('[sent: id, text]');
});
test("an edited id cannot remove another member's note", async () => {
  await signIn('Ines');
  await screen.findAllByRole('button', { name: 'Remove' });
  $('input[name="id"]').value = '2';
  await user.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
  await wait(400);
  expect(ids()).toContain(2);
});
test("a member can remove their own note", async () => {
  await signIn('Pavel');
  await user.click(await screen.findByRole('button', { name: 'Remove' }));
  await waitFor(() => expect(ids()).toEqual([1, 3]));
});
test("the coordinator can remove anybody's note", async () => {
  await signIn('Ola');
  await user.click((await screen.findAllByRole('button', { name: 'Remove' }))[1]);
  await waitFor(() => expect(ids()).toEqual([1, 3]));
});
test('the data layer gives a stranger nothing, whoever calls it', async () => {
  const { getNotes, removeNote } = await load('lib/data.js');
  let seen = [];
  try {
    seen = await getNotes();
    await removeNote(2);
  } catch {}
  try {
    await removeNote(2);
  } catch {}
  expect(seen).toEqual([]);
  expect(ids()).toEqual([1, 2, 3]);
});
== hint
Both functions start the same way: `const user = await getCurrentUser();` and stop if there's nobody.
== hint
There are two cases in each function. For the coordinator the query has no owner condition. For everyone else it has `owner_id = ?` with `user.id`.
== hint
Name the columns: `select id, text from notes`. For removing, a member's delete is `where id = ? and owner_id = ?`.
== why
The page and the action didn't change at all, and both became safe. The `id` they pass along is still only a wish from the browser. The data layer decides whether this person's wish applies to that row.
@end

@deep Should you write this yourself?
You've now built the core of database sessions, and that's worth knowing whatever you use. A real product also needs password resets, email checks, limits on how many guesses one address may make, passkeys or sign-in with another account, and careful handling of all of them. The Next.js documentation recommends an authentication library for this reason, and lists several. You still write the authorisation rules yourself, because only you know who owns what.

Some libraries keep the session in the cookie itself, signed or encrypted with a server secret, so there's no row to look up. That saves a query. The cost is that you can't end one session early without keeping some record on the server after all.
@end

@ask
? Do server functions protect against requests from other sites?
Next.js refuses a server function call whose `Origin` header doesn't match the site's own host, and `sameSite` cookies help too. Your route handlers get no such check from Next.js.
? Should a failed check throw, redirect or return nothing?
A page usually redirects to sign-in, or calls `notFound()` so strangers can't tell that the thing exists. A server function can return an error message. Whatever you choose, do it before any private data is read or anything is written.
? Where do secrets such as API keys go?
In environment variables, for example in `.env.local`, which stays out of version control. Never give a secret a name starting with `NEXT_PUBLIC_`.
@end

@card What goes in a session cookie? :: A long random id. The server looks up who it belongs to and when it ends.
@card Why make a new session id at sign-in? :: So an id someone planted beforehand can't be used to share the session (session fixation).
@card Why isn't a check in a layout enough? :: It doesn't guard server functions, and it doesn't run again when you move between pages under it.
@card Authentication or authorisation: which one is "may she cancel this booking?" :: Authorisation. Authentication is "who is this?".
