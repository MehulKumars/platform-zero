---
kind: capstone
title: Room booking
pitch: A coworking space's meeting rooms, where two people can't get the same hour however fast they click.
line: next
kit: next
level: 3
hours: 10
skills: App Router, server functions, validation, concurrency, database constraints, sessions, cache tags
needs: next/server-functions, next/caching, next/sign-in
stretch: Email the person a link that cancels their booking, and decide what makes the link safe; Show a week at a glance for one room; Limit each member to six hours a day, and test it with requests sent at once
---
Loft Nine is a coworking space above a bakery, with three meeting rooms and a whiteboard by the door that serves as the booking system. Sam runs the front desk. "Twice last week two groups turned up for Kite. People book 10 to 12 and someone else writes themselves in at 11 because they only looked at the start time. I want it on their phones, I want to be able to cancel things, and I don't want members seeing each other's email addresses."

Rooms are booked by the hour, for 1 to 3 hours, between 9:00 and 18:00. Back to back is fine.

The database, a stand-in for the membership system (`lib/access.js`) and a fixed "today" of 1 March 2027 (`lib/clock.js`) are provided. The front desk password is in `.env`.

@start
== file app/layout.jsx
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== file app/page.jsx
export default function Home() {
  return (
    <main>
      <h1>Loft Nine</h1>
    </main>
  );
}
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');

db.exec(`
  create table rooms (id integer primary key, name text not null unique, seats integer not null);
  create table bookings (id integer primary key autoincrement, room_id integer not null references rooms(id),
    date text not null, start integer not null, hours integer not null, name text not null, email text not null);
  create table sessions (token text primary key);
  insert into rooms (name, seats) values ('Kite', 4), ('Harbour', 8), ('Pocket', 2);
`);
== lock lib/access.js
/** Asks the membership system whether this person may book. It takes a moment, as real ones do. */
export async function canBook(email) {
  await new Promise((resolve) => setTimeout(resolve, 25));
  return !email.toLowerCase().endsWith('@blocked.example');
}
== lock lib/clock.js
/** Today, fixed so the preview and its checks don't go out of date. */
export function today() {
  return '2027-03-01';
}
== lock .env
ADMIN_PASSWORD=front-desk-77
== lock app/globals.css
/* Loft Nine: walnut, butter yellow from the bakery downstairs, and a floor plan for every room. */
:root { color-scheme: light; --ink: #2a211b; --muted: #65584d; --wall: #e8e5e1; --paper: #fff; --butter: #f6d77a; --butter-soft: #fbedbb; --line: #d5cfc7; --ease: 180ms cubic-bezier(0.3, 0.7, 0.3, 1); }
* { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: var(--ink); background: var(--wall); }
h1, h2, p { margin: 0; }
h1 { font-size: clamp(2rem, 5vw, 2.75rem); line-height: 1.1; letter-spacing: -0.02em; overflow-wrap: anywhere; }
h2 { font-size: 1rem; }

nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; padding: 0.6rem max(1rem, (100% - 66rem) / 2); background: var(--ink); color: #fff; }
nav::before { content: 'Loft Nine'; margin-right: auto; font-weight: 800; font-size: 1.15rem; letter-spacing: -0.01em; }
nav a { padding: 0.35rem 0.9rem; border-radius: 2rem; color: #fff; text-decoration: none; transition: background-color var(--ease), color var(--ease); }
nav a:hover { background: var(--butter); color: var(--ink); }
nav :focus-visible { outline-color: var(--butter); }

main { max-width: 68rem; margin: 0 auto; padding: 2rem 1rem 3rem; display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 1fr); align-content: start; }

ul { list-style: none; margin: 0; padding: 0; }

/* The rooms on the front page: large tiles, each with its own plan. */
ul:not([aria-label]) { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr)); }
ul:not([aria-label]) li { position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem 1rem; padding: 0 1.25rem 1.25rem; background: var(--paper); border-radius: 1rem; box-shadow: 0 1px 2px rgb(42 33 27 / 0.12); transition: transform var(--ease), box-shadow var(--ease); }
ul:not([aria-label]) li::before { content: ''; flex: 0 0 calc(100% + 2.5rem); margin: 0 -1.25rem 0.5rem; aspect-ratio: 240 / 164; border-radius: 1rem 1rem 0 0; background: var(--plan) center / 86% no-repeat var(--butter-soft); transition: background-color var(--ease); }
ul:not([aria-label]) li:hover { transform: translateY(-4px); box-shadow: 0 14px 28px -12px rgb(42 33 27 / 0.35); }
ul:not([aria-label]) li:hover::before { background-color: var(--butter); }
ul:not([aria-label]) a { color: var(--ink); font-size: 1.6rem; font-weight: 750; letter-spacing: -0.01em; text-decoration: none; overflow-wrap: anywhere; }
ul:not([aria-label]) a::after { content: ''; position: absolute; inset: 0; border-radius: 1rem; }
ul:not([aria-label]) a:focus-visible { outline: none; }
ul:not([aria-label]) a:focus-visible::after { outline: 3px solid var(--ink); outline-offset: 3px; }

/* "Seats 4", followed by that many chairs when --seats says how many. */
.seats, ul:not([aria-label]) span { display: inline-flex; align-items: center; gap: 0.6rem; color: var(--muted); }
.seats::after { content: ''; width: min(calc(var(--seats, 0) * 0.8rem), 9.6rem); height: 0.8rem; background: radial-gradient(circle at 50% 50%, var(--ink) 0 0.26rem, transparent 0.3rem) 0 0 / 0.8rem 100% repeat-x; }

/* Each room's floor plan. A room added later gets the plain one. */
li, .plan { --plan: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140' fill='none' stroke='%232a211b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24 134H6V6h228v128H58'/%3E%3Cpath d='M24 134V100a34 34 0 0 1 34 34'/%3E%3Cpath d='M86 3h68M86 9h68'/%3E%3Crect x='76' y='50' width='96' height='44' rx='6'/%3E%3Cg transform='translate(100 36) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(148 36) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(100 108) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(148 108) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3C/svg%3E"); }
li:has(> a[href="/rooms/1"]), .plan[data-room="1"] { --plan: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140' fill='none' stroke='%232a211b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24 134H6V6h228v128H58'/%3E%3Cpath d='M24 134V100a34 34 0 0 1 34 34'/%3E%3Cpath d='M86 3h68M86 9h68'/%3E%3Crect x='96' y='46' width='52' height='52' rx='4'/%3E%3Cg transform='translate(122 31) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(122 113) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(81 72) rotate(-90)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(163 72) rotate(90)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cpath d='M202 24l13 17-13 24-13-24zM189 41h26M202 24v41M202 65q-8 8 1 15t-2 15'/%3E%3C/svg%3E"); }
li:has(> a[href="/rooms/2"]), .plan[data-room="2"] { --plan: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140' fill='none' stroke='%232a211b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24 134H6V6h228v128H58'/%3E%3Cpath d='M24 134V100a34 34 0 0 1 34 34'/%3E%3Cpath d='M86 3h68M86 9h68'/%3E%3Crect x='56' y='52' width='136' height='40' rx='20'/%3E%3Cg transform='translate(76 38) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(76 106) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(108 38) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(108 106) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(140 38) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(140 106) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(172 38) rotate(0)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(172 106) rotate(180)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cpath d='M222 40v60M216 40v60'/%3E%3C/svg%3E"); }
li:has(> a[href="/rooms/3"]), .plan[data-room="3"] { --plan: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140' fill='none' stroke='%232a211b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24 134H6V6h228v128H58'/%3E%3Cpath d='M24 134V100a34 34 0 0 1 34 34'/%3E%3Cpath d='M86 3h68M86 9h68'/%3E%3Ccircle cx='134' cy='72' r='23'/%3E%3Cg transform='translate(95 72) rotate(-90)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cg transform='translate(173 72) rotate(90)'%3E%3Crect x='-9' y='-7' width='18' height='15' rx='4'/%3E%3Cpath d='M-10 -12H10'/%3E%3C/g%3E%3Cpath d='M202 14h26v58h-26zM202 29h26M202 43h26M202 57h26'/%3E%3Ccircle cx='28' cy='28' r='11'/%3E%3Cpath d='M28 17v22M17 28h22M20 20l16 16M36 20L20 36'/%3E%3C/svg%3E"); }

/* A room's page: plan and booked times on the left, the form beside them. */
.plan { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 1rem; }
.plan::after { content: ''; flex: 0 0 100%; height: 13rem; margin-top: 0.75rem; border-radius: 1rem; background: var(--plan) center / auto 84% no-repeat var(--butter-soft); }
section { display: grid; gap: 0.75rem; align-content: start; min-width: 0; }
section.day, section.book { padding: 1.25rem; background: var(--paper); border-radius: 1rem; box-shadow: 0 1px 2px rgb(42 33 27 / 0.12); }
@media (min-width: 56rem) {
  main:has(> .book) { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 2rem; }
  .plan, .day { grid-column: 1; }
  .book { grid-column: 2; grid-row: 1 / 3; align-self: start; }
}

/* The day, 9:00 to 18:00: one bar for each booking, placed by --from and --hours. */
.axis { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--muted); font-variant-numeric: tabular-nums; }
ul[aria-label] { display: grid; gap: 0.5rem; font-variant-numeric: tabular-nums; }
ul[aria-label]:empty { display: none; }
ul[aria-label] li { display: grid; gap: 0.15rem; font-size: 0.9rem; }
ul[aria-label] li::after { content: ''; height: 1.15rem; border-radius: 0.35rem; background:
  linear-gradient(90deg, transparent calc(var(--from, 0) / 9 * 100%), var(--ink) 0 calc((var(--from, 0) + var(--hours, 0)) / 9 * 100%), transparent 0),
  repeating-linear-gradient(90deg, transparent 0 calc(100% / 9 - 1px), var(--paper) 0 calc(100% / 9)) , var(--wall); }

form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr)); align-items: end; gap: 0.9rem; }
form > p, form > button[disabled], .book form > button, .book label:last-of-type { grid-column: 1 / -1; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; font-weight: 600; min-width: 0; }
input, select, button { font: inherit; font-size: 1rem; min-width: 0; min-height: 2.75rem; padding: 0.45rem 0.75rem; border: 1px solid #857a70; border-radius: 0.5rem; background: var(--paper); color: inherit; transition: border-color var(--ease), background-color var(--ease), box-shadow var(--ease); }
input, select { width: 100%; font-weight: 400; }
input:hover, select:hover { border-color: var(--ink); }
button { border-color: var(--ink); background: var(--ink); color: #fff; font-weight: 650; cursor: pointer; }
button:hover { background: #4a3a2e; box-shadow: 0 6px 14px -8px rgb(42 33 27 / 0.6); }
button:disabled { opacity: 0.6; cursor: progress; }
td button, main > form:last-child > button:only-child { background: var(--paper); color: var(--ink); }
td button:hover, main > form:last-child > button:only-child:hover { background: var(--butter); }
main > form:last-child:has(> button:only-child) { justify-self: start; grid-template-columns: auto; }
:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

.error, .done { padding: 0.6rem 0.9rem; border-radius: 0.5rem; font-weight: 600; }
.error { color: #8c1c14; background: #fbe4e0; }
.done { color: #175c35; background: #dff1e4; }

.table-wrap { overflow-x: auto; background: var(--paper); border-radius: 1rem; }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 0.65rem 0.9rem; border-bottom: 1px solid var(--line); white-space: nowrap; }
th { font-size: 0.8rem; color: var(--muted); background: var(--butter-soft); }
tr:last-child td { border-bottom: 0; }

@media (prefers-reduced-motion: reduce) { * { transition: none !important; } ul li:hover { transform: none !important; } }
@end

@milestone Rooms and their pages
- A nav with a link **Rooms**.
- `/` has the heading **Rooms** and a list: each room's name as a link, and `Seats 4`.
- `/rooms/1` has the room's name as its heading and the tab title `Kite | Loft Nine`.
- A room that doesn't exist shows the not found page.

Put the database queries in `lib/rooms.js`, not in the pages.

Classes ready to use: `plan` with `data-room={room.id}` around a room's heading draws its floor plan, and `seats` with `style={{ '--seats': room.seats }}` adds the chairs.
== tests
test('the front page lists the three rooms and their seats', () => {
  expect(screen.getByRole('heading', { level: 1, name: 'Rooms' })).toBeVisible();
  const items = within(screen.getByRole('main')).getAllByRole('listitem').map((li) => li.textContent);
  expect(items).toHaveLength(3);
  expect(items[0]).toMatch(/Kite.*Seats 4/);
  expect(items[1]).toMatch(/Harbour.*Seats 8/);
});
test('each room has its own page and tab title', async () => {
  await user.click(screen.getByRole('link', { name: /harbour/i }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Harbour' })).toBeVisible();
  expect(location.pathname).toBe('/rooms/2');
  await waitFor(() => expect(document.title).toBe('Harbour | Loft Nine'));
});
test('the navigation leads back to all rooms', async () => {
  await user.click(screen.getByRole('link', { name: /kite/i }));
  await screen.findByRole('heading', { level: 1, name: 'Kite' });
  await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Rooms' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Rooms' })).toBeVisible();
});
test('a room that does not exist shows a not found page', async () => {
  history.pushState(null, '', '/rooms/99');
  window.dispatchEvent(new PopStateEvent('popstate'));
  await waitFor(() => expect(document.body).toHaveTextContent(/not found|could not be found/i));
  expect(errors()).toEqual([]);
});
== hint
`app/rooms/[id]/page.jsx` handles every room. `const { id } = await params`.
== hint
`export const metadata = { title: { default: 'Loft Nine', template: '%s | Loft Nine' } }` in the root layout, and `generateMetadata` in the room page.
== hint
If `getRoom(id)` finds nothing, call `notFound()` from `next/navigation`.
== solve app/layout.jsx
import Link from 'next/link';
import './globals.css';

export const metadata = { title: { default: 'Loft Nine', template: '%s | Loft Nine' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav aria-label="Main">
          <Link href="/">Rooms</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
== solve app/page.jsx
import Link from 'next/link';
import { getRooms } from '../lib/rooms';

export default async function Home() {
  const rooms = await getRooms();
  return (
    <main>
      <h1>Rooms</h1>
      <ul>
        {rooms.map((room) => (
          <li key={room.id}>
            <Link href={`/rooms/${room.id}`}>{room.name}</Link>
            <span className="seats" style={{ '--seats': room.seats }}>Seats {room.seats}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
== solve app/rooms/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getRoom } from '../../../lib/rooms';

export async function generateMetadata({ params }) {
  const room = await getRoom((await params).id);
  return { title: room?.name ?? 'Room not found' };
}

export default async function RoomPage({ params }) {
  const room = await getRoom((await params).id);
  if (!room) notFound();
  return (
    <main>
      <header className="plan" data-room={room.id}>
        <h1>{room.name}</h1>
        <p className="seats" style={{ '--seats': room.seats }}>Seats {room.seats}</p>
      </header>
    </main>
  );
}
== solve lib/rooms.js
import 'server-only';
import { db } from './db';

export async function getRooms() {
  return db.prepare('select id, name, seats from rooms order by id').all();
}

export async function getRoom(id) {
  return (await getRooms()).find((room) => String(room.id) === id);
}
== wrong app/rooms/[id]/page.jsx | assuming every address has a room behind it
import { notFound } from 'next/navigation';
import { getRoom } from '../../../lib/rooms';

export async function generateMetadata({ params }) {
  const room = await getRoom((await params).id);
  return { title: room?.name ?? 'Room not found' };
}

export default async function RoomPage({ params }) {
  const room = await getRoom((await params).id);
  return (
    <main>
      <h1>{room.name}</h1>
      <p>Seats {room.seats}</p>
    </main>
  );
}
== why
The pages are server components: they query the database directly and send HTML, with no loading spinner and no API call of their own. `server-only` at the top of the query file turns an accidental import from the browser side into an error.
@end

@milestone Book a room with a server function
Two ways in, one set of rules:

- `POST /api/bookings` takes `{ roomId, date, start, hours, name, email }`. 201 with `{ id }`, or `{ error }` with 422 for bad input, 404 for an unknown room and 403 when `canBook(email)` says no.
- `GET /api/bookings?room=1&date=2027-03-15` answers `[{ "start": 10, "hours": 2 }]`. No names.
- On the room page, a form with **Date**, **Start** (option values 9 to 17), **Hours** (1 to 3), **Your name**, **Email** and the button **Book room**, sent to a server function.

Success goes in a `role="status"`, a refusal in a `role="alert"`, and a refused form keeps what was typed. Below the heading, a list labelled **Booked times** with items like `2027-03-15, 10:00 to 12:00`.

Overlapping bookings are the next step.

Classes ready to use: `day` and `book` for two `<section>`s, `error`, `done`, and `axis` for the hour labels. A booked time with `style={{ '--from': start - 9, '--hours': hours }}` is drawn as a bar.
== tests
function booking(extra) { return api.post('/api/bookings', Object.assign({ roomId: 1, date: '2027-03-15', start: 10, hours: 2, name: 'Ada', email: 'ada@example.com' }, extra)); }
async function times(room, date) { return (await api.get('/api/bookings?room=' + (room || 1) + '&date=' + (date || '2027-03-15'))).data; }
async function openRoom(name) { await user.click(await screen.findByRole('link', { name: new RegExp(name) })); await screen.findByRole('heading', { level: 1, name }); }
async function fillForm(f) {
  const v = Object.assign({ date: '2027-03-15', start: '10', hours: '2', name: 'Ada', email: 'ada@example.com' }, f);
  const set = async (label, value) => { await user.clear(screen.getByLabelText(label)); await user.type(screen.getByLabelText(label), value); };
  await set(/^date/i, v.date);
  await user.selectOptions(screen.getByLabelText(/^start/i), v.start);
  await user.selectOptions(screen.getByLabelText(/^hours/i), v.hours);
  await set(/your name/i, v.name);
  await set(/email/i, v.email);
  await user.click(screen.getByRole('button', { name: /book room/i }));
}
test('the API takes a good booking and lists its time without the name', async () => {
  const r = await booking();
  expect(r.status).toBe(201);
  expect(r.data.id).toBeTruthy();
  expect(await times()).toEqual([{ start: 10, hours: 2 }]);
});
test('bad input is refused and nothing is saved', async () => {
  for (const bad of [{ start: 8 }, { start: 17, hours: 2 }, { hours: 0 }, { hours: 4 }, { start: 10.5 }, { date: '2027-02-28' }, { date: '2027-02-30' }, { date: 'tomorrow' }, { name: '  ' }, { email: 'ada' }]) {
    const r = await booking(bad);
    expect(r.status, 'Accepted ' + JSON.stringify(bad)).toBe(422);
    expect(r.data.error.length).toBeGreaterThan(5);
  }
  expect((await booking({ roomId: 99 })).status).toBe(404);
  expect((await booking({ email: 'x@blocked.example' })).status).toBe(403);
  expect(await times()).toEqual([]);
});
test('booking from the room page confirms and shows the time', async () => {
  await openRoom('Kite');
  await fillForm();
  expect(await screen.findByRole('status')).toHaveTextContent('10:00 to 12:00');
  const list = screen.getByRole('list', { name: /booked times/i });
  await waitFor(() => expect(list).toHaveTextContent('2027-03-15, 10:00 to 12:00'));
});
test('a refused booking explains why and keeps what was typed', async () => {
  await openRoom('Kite');
  await fillForm({ start: '17', hours: '3' });
  expect(await screen.findByRole('alert')).toHaveTextContent(/18:00|hours/i);
  expect(screen.getByLabelText(/your name/i)).toHaveValue('Ada');
  expect(screen.getByLabelText(/email/i)).toHaveValue('ada@example.com');
});
== hint
Write `createBooking(input)` in `lib/bookings.js` and call it from both the route handler and the server function. Validate there. Anyone can send either request with anything in it.
== hint
`useActionState(book, {})` gives you the last result and a pending flag. Return `{ error }` from the function instead of throwing. Call `revalidatePath` after saving.
== hint
React empties a form after `<form action>` runs. To keep the fields, use `onSubmit`, call `preventDefault`, and run the action inside `startTransition` with `new FormData(e.currentTarget)`.
== solve lib/bookings.js
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (![1, 2, 3].includes(hours) || !Number.isInteger(start) || start < 9 || start + hours > 18) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
  return { ok: true, id, start, hours, date };
}
== solve app/api/bookings/route.js
import { bookedTimes, createBooking } from '../../../lib/bookings';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const times = bookedTimes(Number(searchParams.get('room')), searchParams.get('date'));
  // Times only. Who booked is nobody else's business.
  return Response.json(times.map(({ start, hours }) => ({ start, hours })));
}

export async function POST(request) {
  const input = await request.json().catch(() => ({}));
  const result = await createBooking(input);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ id: result.id }, { status: 201 });
}
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { createBooking, span } from '../lib/bookings';

export async function book(previous, formData) {
  const result = await createBooking(Object.fromEntries(formData));
  if (!result.ok) return { error: result.error };
  revalidatePath(`/rooms/${formData.get('roomId')}`);
  return { message: `Booked ${span(result)} on ${result.date}.` };
}
== solve app/rooms/[id]/BookingForm.jsx
'use client';
import { startTransition, useActionState } from 'react';
import { book } from '../../actions';

const STARTS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

export default function BookingForm({ roomId }) {
  const [state, send, pending] = useActionState(book, {});

  // Sent by hand: <form action> would clear every field, even when the booking fails.
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => send(data));
  }

  return (
    <form onSubmit={submit}>
      <input type="hidden" name="roomId" value={roomId} />
      <label>Date <input type="date" name="date" required /></label>
      <label>Start <select name="start">{STARTS.map((h) => <option key={h} value={h}>{h}:00</option>)}</select></label>
      <label>Hours <select name="hours"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
      <label>Your name <input name="name" autoComplete="name" required /></label>
      <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      <button disabled={pending}>Book room</button>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.message && <p className="done" role="status">{state.message}</p>}
    </form>
  );
}
== solve app/rooms/[id]/page.jsx
import { notFound } from 'next/navigation';
import { getRoom } from '../../../lib/rooms';
import { bookedTimes, span } from '../../../lib/bookings';
import BookingForm from './BookingForm';

export async function generateMetadata({ params }) {
  const room = await getRoom((await params).id);
  return { title: room?.name ?? 'Room not found' };
}

export default async function RoomPage({ params }) {
  const room = await getRoom((await params).id);
  if (!room) notFound();
  const times = bookedTimes(room.id);
  return (
    <main>
      <header className="plan" data-room={room.id}>
        <h1>{room.name}</h1>
        <p className="seats" style={{ '--seats': room.seats }}>Seats {room.seats}</p>
      </header>
      <section className="day">
        <h2>Booked times</h2>
        {times.length === 0 && <p>Nothing booked yet.</p>}
        <div className="axis" aria-hidden="true"><span>9:00</span><span>12:00</span><span>15:00</span><span>18:00</span></div>
        <ul aria-label="Booked times">
          {times.map((t) => (
            <li key={t.date + t.start} style={{ '--from': t.start - 9, '--hours': t.hours }}>
              <span><strong>{t.date}</strong>, {span(t)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="book">
        <h2>Book this room</h2>
        <BookingForm roomId={room.id} />
      </section>
    </main>
  );
}
== wrong app/rooms/[id]/BookingForm.jsx | using the action attribute, which wipes the form when the booking is refused
'use client';
import { startTransition, useActionState } from 'react';
import { book } from '../../actions';

const STARTS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

export default function BookingForm({ roomId }) {
  const [state, send, pending] = useActionState(book, {});

  // Sent by hand: <form action> would clear every field, even when the booking fails.
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => send(data));
  }

  return (
    <form action={send}>
      <input type="hidden" name="roomId" value={roomId} />
      <label>Date <input type="date" name="date" required /></label>
      <label>Start <select name="start">{STARTS.map((h) => <option key={h} value={h}>{h}:00</option>)}</select></label>
      <label>Hours <select name="hours"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
      <label>Your name <input name="name" autoComplete="name" required /></label>
      <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      <button disabled={pending}>Book room</button>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.message && <p className="done" role="status">{state.message}</p>}
    </form>
  );
}
== wrong lib/bookings.js | relying on the form to limit the hours, which the API never sees
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (!Number.isInteger(start)) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
  return { ok: true, id, start, hours, date };
}
== why
A server function looks like a function call and is a public POST request. The `required` and `type="email"` attributes help honest people type; the checks in `createBooking` are the ones that count.
@end

@milestone No double bookings, even at once
Any shared hour is a clash, and answers **409** with a message that says the time is booked. Back to back is fine. A refused booking must leave nothing behind.

The hard part: two requests can arrive together. `canBook` takes a moment, and while one request waits for it, another runs.
== tests
function booking(extra) { return api.post('/api/bookings', Object.assign({ roomId: 1, date: '2027-03-15', start: 10, hours: 2, name: 'Ada', email: 'ada@example.com' }, extra)); }
async function times(room, date) { return (await api.get('/api/bookings?room=' + (room || 1) + '&date=' + (date || '2027-03-15'))).data; }
async function openRoom(name) { await user.click(await screen.findByRole('link', { name: new RegExp(name) })); await screen.findByRole('heading', { level: 1, name }); }
async function fillForm(f) {
  const v = Object.assign({ date: '2027-03-15', start: '10', hours: '2', name: 'Ada', email: 'ada@example.com' }, f);
  const set = async (label, value) => { await user.clear(screen.getByLabelText(label)); await user.type(screen.getByLabelText(label), value); };
  await set(/^date/i, v.date);
  await user.selectOptions(screen.getByLabelText(/^start/i), v.start);
  await user.selectOptions(screen.getByLabelText(/^hours/i), v.hours);
  await set(/your name/i, v.name);
  await set(/email/i, v.email);
  await user.click(screen.getByRole('button', { name: /book room/i }));
}
test('the same time cannot be booked twice', async () => {
  expect((await booking()).status).toBe(201);
  const again = await booking({ name: 'Bo', email: 'bo@example.com' });
  expect(again.status).toBe(409);
  expect(again.data.error).toMatch(/booked/i);
});
test('any shared hour counts, and back to back is fine', async () => {
  expect((await booking()).status).toBe(201);
  for (const clash of [{ start: 11, hours: 1 }, { start: 9, hours: 2 }, { start: 9, hours: 3 }, { start: 11, hours: 3 }]) expect((await booking(clash)).status, JSON.stringify(clash)).toBe(409);
  expect((await booking({ start: 9, hours: 1 })).status).toBe(201);
  expect((await booking({ start: 12, hours: 1 })).status).toBe(201);
  expect((await booking({ roomId: 2 })).status).toBe(201);
  expect((await booking({ date: '2027-03-16' })).status).toBe(201);
});
test('two people pressing at the same moment get one booking', async () => {
  const both = await Promise.all([booking(), booking({ name: 'Bo', email: 'bo@example.com' })]);
  expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(await times()).toHaveLength(1);
});
test('a crowd asking for overlapping times never gets two', async () => {
  await Promise.all([9, 10, 11, 10, 9, 11].map((start) => booking({ start, hours: 3 })));
  const got = (await times()).sort((a, b) => a.start - b.start);
  expect(got.length).toBeGreaterThan(0);
  got.forEach((t, i) => i && expect(t.start).toBeGreaterThanOrEqual(got[i - 1].start + got[i - 1].hours));
});
test('a refused booking holds no hours', async () => {
  await booking({ start: 11, hours: 1 });
  expect((await booking({ start: 9, hours: 3 })).status).toBe(409);
  expect((await booking({ start: 9, hours: 2 })).status, 'Hours from the refused booking are still held').toBe(201);
  expect(await times()).toHaveLength(2);
});
test('the form says when the time has gone', async () => {
  await openRoom('Kite');
  await booking({ name: 'Bo', email: 'bo@example.com' });
  await fillForm({ start: '11', hours: '1' });
  expect(await screen.findByRole('alert')).toHaveTextContent(/booked/i);
});
== hint
If you check for a clash, then `await` something, then insert, a second request can do its check in the gap. Both see a free room.
== hint
Let the database enforce it. A table with one row per booked hour and `primary key (room_id, date, hour)` cannot hold the same hour twice.
== hint
Insert the booking and its hours between `db.exec('begin')` and `commit`, with no `await` in between, and `rollback` on error.
== solve lib/bookings.js
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

// One row for each hour a booking holds. The primary key makes a second one impossible.
db.exec(`create table if not exists booked_hours (room_id integer not null, date text not null, hour integer not null,
  booking_id integer not null references bookings(id) on delete cascade, primary key (room_id, date, hour))`);

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (![1, 2, 3].includes(hours) || !Number.isInteger(start) || start < 9 || start + hours > 18) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  // No await from here to the commit, so nothing else runs in between.
  db.exec('begin');
  try {
    const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
    const hold = db.prepare('insert into booked_hours (room_id, date, hour, booking_id) values (?, ?, ?, ?)');
    for (let hour = start; hour < start + hours; hour++) hold.run(roomId, date, hour, id);
    db.exec('commit');
    return { ok: true, id, start, hours, date };
  } catch (error) {
    db.exec('rollback');
    if (!/unique/i.test(error.message)) throw error;
    return fail(409, 'That time is already booked. Choose another.');
  }
}
== wrong lib/bookings.js | looking for a clash before the slow membership call, so two requests both find the room free
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (![1, 2, 3].includes(hours) || !Number.isInteger(start) || start < 9 || start + hours > 18) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  const clash = db.prepare('select 1 from bookings where room_id = ? and date = ? and start < ? and start + hours > ?').get(roomId, date, start + hours, start);
  if (clash) return fail(409, 'That time is already booked. Choose another.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
  return { ok: true, id, start, hours, date };
}
== wrong lib/bookings.js | holding the hours without a transaction, so a refused booking stays half saved
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

// One row for each hour a booking holds. The primary key makes a second one impossible.
db.exec(`create table if not exists booked_hours (room_id integer not null, date text not null, hour integer not null,
  booking_id integer not null references bookings(id) on delete cascade, primary key (room_id, date, hour))`);

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (![1, 2, 3].includes(hours) || !Number.isInteger(start) || start < 9 || start + hours > 18) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  // No await from here to the commit, so nothing else runs in between.
  
  try {
    const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
    const hold = db.prepare('insert into booked_hours (room_id, date, hour, booking_id) values (?, ?, ?, ?)');
    for (let hour = start; hour < start + hours; hour++) hold.run(roomId, date, hour, id);
    
    return { ok: true, id, start, hours, date };
  } catch (error) {
    
    if (!/unique/i.test(error.message)) throw error;
    return fail(409, 'That time is already booked. Choose another.');
  }
}
== why
There were two sound choices. Moving the clash check after the last `await`, right before the insert, works here because one process runs this code, one piece at a time. It breaks the day you run a second server. The hours table costs an extra table and a few rows per booking, and the rule holds no matter who writes to the database. On PostgreSQL, an exclusion constraint on a time range does the same job in one line.
@end

@milestone A front desk only staff can use
- A nav link **Front desk** to `/admin`. Signed out, it shows a **Password** field and **Sign in**, and a wrong password gets a `role="alert"`.
- Signed in: a table labelled **Bookings** with room, date, time, name and email, a button **Cancel booking for Ada** (the booker's name) on each row, and **Sign out**.
- `GET /api/admin/bookings` answers the list as `[{ id, room, date, start, hours, name, email }]`, and `DELETE /api/admin/bookings?id=3` cancels one. Both give 401 without a session.
- `DELETE /api/admin/session` signs out, with 204.

The password is `process.env.ADMIN_PASSWORD`.
== tests
function booking(extra) { return api.post('/api/bookings', Object.assign({ roomId: 1, date: '2027-03-15', start: 10, hours: 2, name: 'Ada', email: 'ada@example.com' }, extra)); }
async function times(room, date) { return (await api.get('/api/bookings?room=' + (room || 1) + '&date=' + (date || '2027-03-15'))).data; }
async function openRoom(name) { await user.click(await screen.findByRole('link', { name: new RegExp(name) })); await screen.findByRole('heading', { level: 1, name }); }
async function fillForm(f) {
  const v = Object.assign({ date: '2027-03-15', start: '10', hours: '2', name: 'Ada', email: 'ada@example.com' }, f);
  const set = async (label, value) => { await user.clear(screen.getByLabelText(label)); await user.type(screen.getByLabelText(label), value); };
  await set(/^date/i, v.date);
  await user.selectOptions(screen.getByLabelText(/^start/i), v.start);
  await user.selectOptions(screen.getByLabelText(/^hours/i), v.hours);
  await set(/your name/i, v.name);
  await set(/email/i, v.email);
  await user.click(screen.getByRole('button', { name: /book room/i }));
}
async function openDesk(password) {
  await user.click(screen.getByRole('link', { name: /front desk/i }));
  await user.type(await screen.findByLabelText(/password/i), password || 'front-desk-77');
  await user.click(screen.getByRole('button', { name: /sign in/i }));
}
test('the front desk shows nothing about bookings until you sign in', async () => {
  await booking();
  expect((await api.get('/api/admin/bookings')).status).toBe(401);
  await user.click(screen.getByRole('link', { name: /front desk/i }));
  expect(await screen.findByLabelText(/password/i)).toBeVisible();
  expect(document.body).not.toHaveTextContent('ada@example.com');
});
test('a wrong password or a made-up cookie gets nowhere', async () => {
  document.cookie = 'desk=1';
  document.cookie = 'admin=true';
  expect((await api.get('/api/admin/bookings')).status).toBe(401);
  await openDesk('password');
  expect(await screen.findByRole('alert')).toHaveTextContent(/wrong/i);
  expect((await api.get('/api/admin/bookings')).status).toBe(401);
});
test('staff see who booked, and the session cookie is hidden from scripts', async () => {
  await booking();
  await openDesk();
  const table = await screen.findByRole('table', { name: /bookings/i });
  expect(table).toHaveTextContent('Ada');
  expect(table).toHaveTextContent('10:00 to 12:00');
  expect(document.cookie).toBe('');
  expect((await api.get('/api/admin/bookings')).data[0]).toMatchObject({ name: 'Ada', room: 'Kite', start: 10 });
});
test('cancelling frees the time', async () => {
  await booking();
  await openDesk();
  await user.click(await screen.findByRole('button', { name: /cancel booking for ada/i }));
  await waitFor(() => expect(screen.queryByRole('button', { name: /cancel booking/i })).toBeNull());
  expect(await times()).toEqual([]);
  expect((await booking({ name: 'Bo' })).status).toBe(201);
});
test('a screen left open after the session ended cannot cancel', async () => {
  await booking();
  await openDesk();
  const button = await screen.findByRole('button', { name: /cancel booking for ada/i });
  expect((await api.delete('/api/admin/session')).status).toBe(204);
  await user.click(button);
  expect(await screen.findByLabelText(/password/i)).toBeVisible();
  expect(await times()).toHaveLength(1);
});
test('signing out ends access', async () => {
  await openDesk();
  await user.click(await screen.findByRole('button', { name: /sign out/i }));
  await screen.findByLabelText(/password/i);
  expect((await api.get('/api/admin/bookings')).status).toBe(401);
  expect((await api.delete('/api/admin/bookings?id=1')).status).toBe(401);
});
== hint
On the right password, save a long random token in `sessions` and put it in an `httpOnly` cookie named `desk`. Staff means the token in the cookie is in the table.
== hint
Write `isStaff()` once, in `lib/auth.js`. Call it in the page, in every admin server function and in every admin route handler.
== hint
Hiding a button protects nothing. The cancel function has to ask `isStaff()` itself, because its request can be sent long after the page was drawn.
== solve lib/auth.js
import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from './db';

const digest = (text) => createHash('sha256').update(text).digest();

export async function isStaff() {
  const token = (await cookies()).get('desk')?.value;
  return !!token && !!db.prepare('select 1 from sessions where token = ?').get(token);
}

export async function startSession(password) {
  // Comparing digests takes the same time however much of a guess is right.
  if (!timingSafeEqual(digest(String(password)), digest(process.env.ADMIN_PASSWORD))) return false;
  const token = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (token) values (?)').run(token);
  (await cookies()).set('desk', token, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 8 * 60 * 60 });
  return true;
}

export async function endSession() {
  const jar = await cookies();
  db.prepare('delete from sessions where token = ?').run(jar.get('desk')?.value ?? '');
  jar.delete('desk');
}
== solve lib/bookings.js
import 'server-only';
import { db } from './db';
import { today } from './clock';
import { canBook } from './access';

// One row for each hour a booking holds. The primary key makes a second one impossible.
db.exec(`create table if not exists booked_hours (room_id integer not null, date text not null, hour integer not null,
  booking_id integer not null references bookings(id) on delete cascade, primary key (room_id, date, hour))`);

export const span = ({ start, hours }) => `${start}:00 to ${start + hours}:00`;

export function bookedTimes(roomId, date) {
  const rows = db.prepare('select date, start, hours from bookings where room_id = ? order by date, start').all(roomId);
  return date ? rows.filter((row) => row.date === date) : rows;
}

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const fail = (status, error) => ({ ok: false, status, error });

/** The one way in. The form and the API both come through here. */
export async function createBooking(input) {
  const roomId = Number(input.roomId);
  const start = Number(input.start);
  const hours = Number(input.hours);
  const date = String(input.date ?? '');
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();

  if (!db.prepare('select id from rooms where id = ?').get(roomId)) return fail(404, 'There is no such room.');
  if (!isDay(date) || date < today()) return fail(422, 'Choose a day from today onwards.');
  if (![1, 2, 3].includes(hours) || !Number.isInteger(start) || start < 9 || start + hours > 18) {
    return fail(422, 'Bookings are 1 to 3 hours, between 9:00 and 18:00.');
  }
  if (!name || name.length > 60) return fail(422, 'Tell us your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(422, 'That email address does not look right.');
  if (!(await canBook(email))) return fail(403, 'This membership cannot book rooms. Ask at the front desk.');

  // No await from here to the commit, so nothing else runs in between.
  db.exec('begin');
  try {
    const id = db.prepare('insert into bookings (room_id, date, start, hours, name, email) values (?, ?, ?, ?, ?, ?)').run(roomId, date, start, hours, name, email).lastInsertRowid;
    const hold = db.prepare('insert into booked_hours (room_id, date, hour, booking_id) values (?, ?, ?, ?)');
    for (let hour = start; hour < start + hours; hour++) hold.run(roomId, date, hour, id);
    db.exec('commit');
    return { ok: true, id, start, hours, date };
  } catch (error) {
    db.exec('rollback');
    if (!/unique/i.test(error.message)) throw error;
    return fail(409, 'That time is already booked. Choose another.');
  }
}

export function allBookings() {
  return db.prepare(`select bookings.id, rooms.name as room, date, start, hours, bookings.name, email
    from bookings join rooms on rooms.id = bookings.room_id order by date, start`).all();
}

/** The held hours go with it, because of "on delete cascade". */
export function cancelBooking(id) {
  return db.prepare('delete from bookings where id = ?').run(Number(id)).changes > 0;
}
== solve app/admin/page.jsx
import { isStaff } from '../../lib/auth';
import { allBookings, span } from '../../lib/bookings';
import { cancel, signOut } from './actions';
import SignIn from './SignIn';

export const metadata = { title: 'Front desk' };

export default async function FrontDesk() {
  if (!(await isStaff())) {
    return (
      <main>
        <h1>Front desk</h1>
        <SignIn />
      </main>
    );
  }
  const bookings = allBookings();
  return (
    <main>
      <h1>Front desk</h1>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      <div className="table-wrap">
        <table aria-label="Bookings">
          <thead>
            <tr><th>Room</th><th>Date</th><th>Time</th><th>Name</th><th>Email</th><th>Change</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.room}</td><td>{b.date}</td><td>{span(b)}</td><td>{b.name}</td><td>{b.email}</td>
                <td>
                  <form action={cancel}>
                    <input type="hidden" name="id" value={b.id} />
                    <button aria-label={`Cancel booking for ${b.name}`}>Cancel</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </main>
  );
}
== solve app/admin/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { endSession, isStaff, startSession } from '../../lib/auth';
import { cancelBooking } from '../../lib/bookings';

export async function signIn(previous, formData) {
  if (!(await startSession(formData.get('password')))) return { error: 'Wrong password.' };
  revalidatePath('/admin');
  return {};
}

export async function signOut() {
  await endSession();
  revalidatePath('/admin');
}

export async function cancel(formData) {
  // Anyone can send this request. The page having hidden the button proves nothing.
  if (await isStaff()) cancelBooking(formData.get('id'));
  revalidatePath('/admin');
}
== solve app/admin/SignIn.jsx
'use client';
import { useActionState } from 'react';
import { signIn } from './actions';

export default function SignIn() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action}>
      <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={pending}>Sign in</button>
      {state.error && <p className="error" role="alert">{state.error}</p>}
    </form>
  );
}
== solve app/api/admin/bookings/route.js
import { isStaff } from '../../../../lib/auth';
import { allBookings, cancelBooking } from '../../../../lib/bookings';

const refused = () => Response.json({ error: 'Sign in first' }, { status: 401 });

export async function GET() {
  if (!(await isStaff())) return refused();
  return Response.json(allBookings());
}

export async function DELETE(request) {
  if (!(await isStaff())) return refused();
  const found = cancelBooking(new URL(request.url).searchParams.get('id'));
  return new Response(null, { status: found ? 204 : 404 });
}
== solve app/api/admin/session/route.js
import { endSession } from '../../../../lib/auth';

export async function DELETE() {
  await endSession();
  return new Response(null, { status: 204 });
}
== solve app/layout.jsx
import Link from 'next/link';
import './globals.css';

export const metadata = { title: { default: 'Loft Nine', template: '%s | Loft Nine' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav aria-label="Main">
          <Link href="/">Rooms</Link>
          <Link href="/admin">Front desk</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
== wrong app/admin/actions.js | trusting that only staff can see the cancel button
'use server';
import { revalidatePath } from 'next/cache';
import { endSession, isStaff, startSession } from '../../lib/auth';
import { cancelBooking } from '../../lib/bookings';

export async function signIn(previous, formData) {
  if (!(await startSession(formData.get('password')))) return { error: 'Wrong password.' };
  revalidatePath('/admin');
  return {};
}

export async function signOut() {
  await endSession();
  revalidatePath('/admin');
}

export async function cancel(formData) {
  // Anyone can send this request. The page having hidden the button proves nothing.
  cancelBooking(formData.get('id'));
  revalidatePath('/admin');
}
== wrong lib/auth.js | using a cookie that says you are staff, which anyone can set
import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from './db';

const digest = (text) => createHash('sha256').update(text).digest();

export async function isStaff() {
  const token = (await cookies()).get('desk')?.value;
  return !!token;
}

export async function startSession(password) {
  // Comparing digests takes the same time however much of a guess is right.
  if (!timingSafeEqual(digest(String(password)), digest(process.env.ADMIN_PASSWORD))) return false;
  const token = randomBytes(32).toString('hex');
  db.prepare('insert into sessions (token) values (?)').run(token);
  (await cookies()).set('desk', token, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 8 * 60 * 60 });
  return true;
}

export async function endSession() {
  const jar = await cookies();
  db.prepare('delete from sessions where token = ?').run(jar.get('desk')?.value ?? '');
  jar.delete('desk');
}
== why
The same check appears in several places, and that's right. Each is a separate door. A check in the page alone would leave the functions and the route handlers open to anyone who sends the request by hand.
@end

@milestone Cache the room list
Every visit reads the same three rooms. Cache `getRooms` with `'use cache'`, a lifetime of hours and the tag `rooms`.

Then add to the front desk a form with **Room name**, **Seats** and **Add room**. The new room must show on the front page at once. A duplicate name gets a `role="alert"`, and success a `role="status"`.

The console shows `cache hit` and `cache miss` lines so you can watch it work.

Caching makes Next.js stricter in two ways, and `next build` stops at both.

- A cached value is saved and sent on, so it has to be made of plain objects. Rows from `node:sqlite` have no prototype. Copy them with `.map((row) => ({ ...row }))`.
- Every page needs a part that can be prepared before anyone visits. A page that awaits `params` or `cookies()` at the top has none. On the room page and the front desk, move the waiting part into its own component inside `<Suspense>`.
== tests
function booking(extra) { return api.post('/api/bookings', Object.assign({ roomId: 1, date: '2027-03-15', start: 10, hours: 2, name: 'Ada', email: 'ada@example.com' }, extra)); }
async function times(room, date) { return (await api.get('/api/bookings?room=' + (room || 1) + '&date=' + (date || '2027-03-15'))).data; }
async function openRoom(name) { await user.click(await screen.findByRole('link', { name: new RegExp(name) })); await screen.findByRole('heading', { level: 1, name }); }
async function fillForm(f) {
  const v = Object.assign({ date: '2027-03-15', start: '10', hours: '2', name: 'Ada', email: 'ada@example.com' }, f);
  const set = async (label, value) => { await user.clear(screen.getByLabelText(label)); await user.type(screen.getByLabelText(label), value); };
  await set(/^date/i, v.date);
  await user.selectOptions(screen.getByLabelText(/^start/i), v.start);
  await user.selectOptions(screen.getByLabelText(/^hours/i), v.hours);
  await set(/your name/i, v.name);
  await set(/email/i, v.email);
  await user.click(screen.getByRole('button', { name: /book room/i }));
}
async function openDesk(password) {
  await user.click(screen.getByRole('link', { name: /front desk/i }));
  await user.type(await screen.findByLabelText(/password/i), password || 'front-desk-77');
  await user.click(screen.getByRole('button', { name: /sign in/i }));
}
async function addRoom(name, seats) {
  await user.type(await screen.findByLabelText(/room name/i), name);
  await user.type(screen.getByLabelText(/seats/i), seats);
  await user.click(screen.getByRole('button', { name: /add room/i }));
}
test('next build can prepare the room pages and the front desk', async () => {
  expect(await prerenders('/rooms/1')).toBeNull();
  expect(await prerenders('/admin')).toBeNull();
});
test('the room list comes from the cache on a second visit', async () => {
  await openRoom('Kite');
  await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Rooms' }));
  await screen.findByRole('heading', { level: 1, name: 'Rooms' });
  expect(logs().join(' ')).toMatch(/cache hit/);
});
test('a room added at the front desk appears on the front page at once', async () => {
  await openDesk();
  await screen.findByRole('button', { name: /sign out/i });
  const nav = () => within(screen.getByRole('navigation'));
  await user.click(nav().getByRole('link', { name: 'Rooms' }));
  await screen.findByRole('heading', { level: 1, name: 'Rooms' });
  await user.click(nav().getByRole('link', { name: /front desk/i }));
  await addRoom('Attic', '6');
  expect(await screen.findByRole('status')).toHaveTextContent(/attic/i);
  await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Rooms' }));
  expect(await screen.findByRole('link', { name: /attic/i })).toBeVisible();
  await openRoom('Attic');
  await fillForm();
  expect(await screen.findByRole('status')).toHaveTextContent('10:00');
});
test('a second room with the same name is refused with a message', async () => {
  await openDesk();
  await addRoom('Kite', '6');
  expect(await screen.findByRole('alert')).toHaveTextContent(/already|name/i);
  expect(errors()).toEqual([]);
});
== hint
Put `'use cache'` as the first line inside `getRooms`, then `cacheLife('hours')` and `cacheTag('rooms')`.
== hint
An error about plain objects or a null prototype means the database rows went into the cache as they were. Copy each one with `{ ...row }` before returning the list.
== hint
After inserting, the old list is still cached for hours. `updateTag('rooms')` in the server function drops it, and the next page shows the new one.
== hint
On the room page, `RoomPage` returns `<main><Suspense fallback={<p>Loading the room...</p>}><Room params={params} /></Suspense></main>`. It passes the promise on without awaiting it. `Room` is async and does what the page did. The front desk works the same way, with nothing to pass.
== hint
Cache what is the same for everyone and changes rarely. Never cache booked times here: a stale one sends two groups to one room.
== solve lib/rooms.js
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from './db';

/** The same for everyone and rarely changed, so worth keeping. */
export async function getRooms() {
  'use cache';
  cacheLife('hours');
  cacheTag('rooms');
  // Cached values must be plain objects, and database rows aren't quite: copy them.
  return db.prepare('select id, name, seats from rooms order by id').all().map((row) => ({ ...row }));
}

export async function getRoom(id) {
  return (await getRooms()).find((room) => String(room.id) === id);
}
== solve app/rooms/[id]/page.jsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getRoom } from '../../../lib/rooms';
import { bookedTimes, span } from '../../../lib/bookings';
import BookingForm from './BookingForm';

export async function generateMetadata({ params }) {
  const room = await getRoom((await params).id);
  return { title: room?.name ?? 'Room not found' };
}

/** Nothing here waits, so this much is ready before anyone visits. */
export default function RoomPage({ params }) {
  return (
    <main>
      <Suspense fallback={<p>Loading the room...</p>}>
        <Room params={params} />
      </Suspense>
    </main>
  );
}

async function Room({ params }) {
  const room = await getRoom((await params).id);
  if (!room) notFound();
  const times = bookedTimes(room.id);
  return (
    <>
      <header className="plan" data-room={room.id}>
        <h1>{room.name}</h1>
        <p className="seats" style={{ '--seats': room.seats }}>Seats {room.seats}</p>
      </header>
      <section className="day">
        <h2>Booked times</h2>
        {times.length === 0 && <p>Nothing booked yet.</p>}
        <div className="axis" aria-hidden="true"><span>9:00</span><span>12:00</span><span>15:00</span><span>18:00</span></div>
        <ul aria-label="Booked times">
          {times.map((t) => (
            <li key={t.date + t.start} style={{ '--from': t.start - 9, '--hours': t.hours }}>
              <span><strong>{t.date}</strong>, {span(t)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="book">
        <h2>Book this room</h2>
        <BookingForm roomId={room.id} />
      </section>
    </>
  );
}
== solve app/admin/actions.js
'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { endSession, isStaff, startSession } from '../../lib/auth';
import { cancelBooking } from '../../lib/bookings';
import { db } from '../../lib/db';

export async function signIn(previous, formData) {
  if (!(await startSession(formData.get('password')))) return { error: 'Wrong password.' };
  revalidatePath('/admin');
  return {};
}

export async function signOut() {
  await endSession();
  revalidatePath('/admin');
}

export async function cancel(formData) {
  // Anyone can send this request. The page having hidden the button proves nothing.
  if (await isStaff()) cancelBooking(formData.get('id'));
  revalidatePath('/admin');
}

export async function addRoom(previous, formData) {
  if (!(await isStaff())) return { error: 'Sign in again.' };
  const name = String(formData.get('name') ?? '').trim();
  const seats = Number(formData.get('seats'));
  if (!name || name.length > 40 || !Number.isInteger(seats) || seats < 1 || seats > 100) {
    return { error: 'Give a name and a number of seats from 1 to 100.' };
  }
  if (db.prepare('select 1 from rooms where name = ?').get(name)) return { error: 'There is already a room with that name.' };
  db.prepare('insert into rooms (name, seats) values (?, ?)').run(name, seats);
  updateTag('rooms');
  return { message: `Added ${name}.` };
}
== solve app/admin/AddRoom.jsx
'use client';
import { useActionState } from 'react';
import { addRoom } from './actions';

export default function AddRoom() {
  const [state, action, pending] = useActionState(addRoom, {});
  return (
    <form action={action}>
      <label>Room name <input name="name" maxLength="40" required /></label>
      <label>Seats <input name="seats" type="number" min="1" max="100" required /></label>
      <button disabled={pending}>Add room</button>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.message && <p className="done" role="status">{state.message}</p>}
    </form>
  );
}
== solve app/admin/page.jsx
import { Suspense } from 'react';
import { isStaff } from '../../lib/auth';
import { allBookings, span } from '../../lib/bookings';
import { cancel, signOut } from './actions';
import SignIn from './SignIn';
import AddRoom from './AddRoom';

export const metadata = { title: 'Front desk' };

export default function FrontDesk() {
  return (
    <main>
      <h1>Front desk</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Desk />
      </Suspense>
    </main>
  );
}

/** Reads the session cookie, so it can only be made when somebody asks. */
async function Desk() {
  if (!(await isStaff())) return <SignIn />;
  const bookings = allBookings();
  return (
    <>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      <div className="table-wrap">
        <table aria-label="Bookings">
          <thead>
            <tr><th>Room</th><th>Date</th><th>Time</th><th>Name</th><th>Email</th><th>Change</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.room}</td><td>{b.date}</td><td>{span(b)}</td><td>{b.name}</td><td>{b.email}</td>
                <td>
                  <form action={cancel}>
                    <input type="hidden" name="id" value={b.id} />
                    <button aria-label={`Cancel booking for ${b.name}`}>Cancel</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Add a room</h2>
      <AddRoom />
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </>
  );
}
== wrong app/admin/page.jsx | reading the session at the top of the page, so nothing can be prepared ahead
import { isStaff } from '../../lib/auth';
import { allBookings, span } from '../../lib/bookings';
import { cancel, signOut } from './actions';
import SignIn from './SignIn';
import AddRoom from './AddRoom';

export const metadata = { title: 'Front desk' };

export default async function FrontDesk() {
  if (!(await isStaff())) {
    return (
      <main>
        <h1>Front desk</h1>
        <SignIn />
      </main>
    );
  }
  const bookings = allBookings();
  return (
    <main>
      <h1>Front desk</h1>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      <div className="table-wrap">
        <table aria-label="Bookings">
          <thead>
            <tr><th>Room</th><th>Date</th><th>Time</th><th>Name</th><th>Email</th><th>Change</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.room}</td><td>{b.date}</td><td>{span(b)}</td><td>{b.name}</td><td>{b.email}</td>
                <td>
                  <form action={cancel}>
                    <input type="hidden" name="id" value={b.id} />
                    <button aria-label={`Cancel booking for ${b.name}`}>Cancel</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Add a room</h2>
      <AddRoom />
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </main>
  );
}
== wrong app/admin/actions.js | adding the room and leaving the old list in the cache
'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { endSession, isStaff, startSession } from '../../lib/auth';
import { cancelBooking } from '../../lib/bookings';
import { db } from '../../lib/db';

export async function signIn(previous, formData) {
  if (!(await startSession(formData.get('password')))) return { error: 'Wrong password.' };
  revalidatePath('/admin');
  return {};
}

export async function signOut() {
  await endSession();
  revalidatePath('/admin');
}

export async function cancel(formData) {
  // Anyone can send this request. The page having hidden the button proves nothing.
  if (await isStaff()) cancelBooking(formData.get('id'));
  revalidatePath('/admin');
}

export async function addRoom(previous, formData) {
  if (!(await isStaff())) return { error: 'Sign in again.' };
  const name = String(formData.get('name') ?? '').trim();
  const seats = Number(formData.get('seats'));
  if (!name || name.length > 40 || !Number.isInteger(seats) || seats < 1 || seats > 100) {
    return { error: 'Give a name and a number of seats from 1 to 100.' };
  }
  if (db.prepare('select 1 from rooms where name = ?').get(name)) return { error: 'There is already a room with that name.' };
  db.prepare('insert into rooms (name, seats) values (?, ?)').run(name, seats);
  return { message: `Added ${name}.` };
}
== wrong lib/rooms.js | caching the rows exactly as the database returns them, which are not plain objects
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from './db';

export async function getRooms() {
  'use cache';
  cacheLife('hours');
  cacheTag('rooms');
  return db.prepare('select id, name, seats from rooms order by id').all();
}

export async function getRoom(id) {
  return (await getRooms()).find((room) => String(room.id) === id);
}
== why
A cache is a second copy, and every second copy can be wrong. Tags let you say which copies a change spoils. The room list earns a cache. Booked times don't: they change often and being wrong about them is the problem you were hired to fix.
@end
