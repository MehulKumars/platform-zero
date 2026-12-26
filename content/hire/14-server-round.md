---
title: The server round
goal: Design a small API aloud, with its table, its index and who may see what.
min: 20
v: 2
needs: api/api-design, api/permissions, sql/query-plans
---
Tomás draws nothing and shares no code. "Climbing gyms use our app to sell places in classes," he says. "Many gyms, one server. Design the booking part. Talk."

A back-end round is often like this: a small system, and an hour of "and what if".

@pic One server, many gyms
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="140" height="42" rx="8"/>
  <text x="80" y="37">Gym in Oslo</text>
  <rect class="box" x="10" y="64" width="140" height="42" rx="8"/>
  <text x="80" y="91">Gym in Pune</text>
  <rect class="box" x="10" y="118" width="140" height="42" rx="8"/>
  <text x="80" y="145">Gym in Lima</text>
  <rect class="main" x="190" y="60" width="110" height="50" rx="8"/>
  <text x="245" y="91">server</text>
  <rect class="box" x="340" y="60" width="110" height="50" rx="8"/>
  <text x="395" y="91">database</text>
  <path d="M150 31l40 40M150 85h40M150 139l40-40M300 85h40"/>
</svg>
== alt
Three gyms all use one server, which keeps everything in one database.
@end

@quiz What's the most useful first question?
+ What can a member do, and can a class fill up? | Right. A limit on places changes the data, the replies and what happens when two people book at once.
- Which database does your company use? | Fair to ask later. Nothing you'd design yet depends on it.
- How many millions of bookings a day? | For gym classes the answer is unlikely to shape the first design. Ask it once you have something to stress.
- Should I use REST or GraphQL? | Say what you'd choose and why. It isn't the thing Tomás doesn't know you know.
@end

Tomás answers: members see a gym's classes, book a place and cancel. A class has a fixed number of places. That's your scope, and you repeat it back.

## Resources, then replies

Say the things first, then what can be done to them. Saying paths aloud is slow, so write them where Tomás can see.

@pic The booking part on one screen
<svg viewBox="0 0 460 236">
  <rect class="box" x="10" y="10" width="440" height="216" rx="10"/>
  <text class="code start" x="28" y="44">GET    /gyms/3/classes</text>
  <text class="code start" x="28" y="74">POST   /classes/58/bookings</text>
  <text class="code start" x="28" y="104">GET    /me/bookings</text>
  <text class="code start" x="28" y="134">DELETE /bookings/912</text>
  <path class="dash" d="M28 154h404"/>
  <text class="start" x="28" y="184">201 made</text>
  <text class="start" x="28" y="212">400 bad input</text>
  <text class="start" x="200" y="184">404 not yours or not there</text>
  <text class="start" x="200" y="212">409 class is full</text>
</svg>
== alt
Four requests: list a gym's classes, book a class, list my bookings, delete a booking. Below them the replies 201, 400, 404 and 409.
@end

For each request, name the good reply and the ways it fails. The failures are where you sound like someone who has run a server.

@sort Which status does each case get?
== buckets
201
400
404
409
== items
1 A member books a class with a free place | A booking was created.
4 The last place went a second ago | The request is well formed, and the class's state refuses it.
2 The body says `"places": "two"` | The input is wrong before any data is looked at.
3 A member cancels a booking number that belongs to someone else | Answer as if it didn't exist, so numbers can't be probed.
4 A member books the same class twice | It clashes with what's already there.
3 A class id that doesn't exist | There's nothing at that address.
== why
Say the reason with the number. "409, because nothing is wrong with the request, the class is full" is an answer. "409" alone is a guess from their side.
@end

## Safe to send twice

A member taps **Book** in a changing room with one bar of signal. The server books the place, and the reply is lost. The app tries again.

@flow One booking, sent twice
== between The app | The server
== steps
1 > 2 book a place, key "a1"
2 . saves the booking with "a1"
2 > 1 reply lost on the way
1 > 2 book again, same key "a1"
2 . finds "a1", makes nothing new
2 > 1 the first booking
@end

A request is **idempotent** when sending it twice has the same effect as sending it once. The HTTP standard says `PUT` and `DELETE` are meant to be, and `POST` isn't. So the app sends its own key with the `POST`, often in a header called `Idempotency-Key`.

@word idempotent :: Having the same effect when sent twice as when sent once, as cancelling a booking does.

@web api Book once, however often it's sent
10 minutes. `x-member` stands in for the signed-in member. Require an `Idempotency-Key` header (`400`). The same member and key again gets the first booking back. A full class gets `409`, and an unknown one `404`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/classes/:id/bookings', (req, res) => {
  const member = Number(req.get('x-member'));
  const classId = Number(req.params.id);
  const key = req.get('idempotency-key') ?? null;

  const added = db
    .prepare('insert into bookings (class_id, member_id, request_key) values (?, ?, ?)')
    .run(classId, member, key);
  res.status(201).json({ id: Number(added.lastInsertRowid), classId });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table classes (id integer primary key, places integer not null);
  create table bookings (
    id integer primary key,
    class_id integer not null,
    member_id integer not null,
    request_key text,
    unique (member_id, request_key)
  );
  insert into classes values (1, 10), (2, 1);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/classes/:id/bookings', (req, res) => {
  const member = Number(req.get('x-member'));
  const classId = Number(req.params.id);
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Send an Idempotency-Key header' });

  const before = db
    .prepare('select id, class_id as classId from bookings where member_id = ? and request_key = ?')
    .get(member, key);
  if (before) return res.json(before);

  const room = db
    .prepare('select places - (select count(*) from bookings where class_id = classes.id) as free from classes where id = ?')
    .get(classId);
  if (!room) return res.status(404).json({ error: 'No such class' });
  if (room.free < 1) return res.status(409).json({ error: 'This class is full' });

  const added = db
    .prepare('insert into bookings (class_id, member_id, request_key) values (?, ?, ?)')
    .run(classId, member, key);
  res.status(201).json({ id: Number(added.lastInsertRowid), classId });
});

app.listen(3000);
== wrong server.js | counting places before looking for the key, so a retry is told the class is full
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/classes/:id/bookings', (req, res) => {
  const member = Number(req.get('x-member'));
  const classId = Number(req.params.id);
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Send an Idempotency-Key header' });

  const room = db
    .prepare('select places - (select count(*) from bookings where class_id = classes.id) as free from classes where id = ?')
    .get(classId);
  if (!room) return res.status(404).json({ error: 'No such class' });
  if (room.free < 1) return res.status(409).json({ error: 'This class is full' });

  const before = db
    .prepare('select id, class_id as classId from bookings where member_id = ? and request_key = ?')
    .get(member, key);
  if (before) return res.json(before);

  const added = db
    .prepare('insert into bookings (class_id, member_id, request_key) values (?, ?, ?)')
    .run(classId, member, key);
  res.status(201).json({ id: Number(added.lastInsertRowid), classId });
});

app.listen(3000);
== wrong server.js | finding a key without asking whose it is
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/classes/:id/bookings', (req, res) => {
  const member = Number(req.get('x-member'));
  const classId = Number(req.params.id);
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ error: 'Send an Idempotency-Key header' });

  const before = db
    .prepare('select id, class_id as classId from bookings where request_key = ?')
    .get(key);
  if (before) return res.json(before);

  const room = db
    .prepare('select places - (select count(*) from bookings where class_id = classes.id) as free from classes where id = ?')
    .get(classId);
  if (!room) return res.status(404).json({ error: 'No such class' });
  if (room.free < 1) return res.status(409).json({ error: 'This class is full' });

  const added = db
    .prepare('insert into bookings (class_id, member_id, request_key) values (?, ?, ?)')
    .run(classId, member, key);
  res.status(201).json({ id: Number(added.lastInsertRowid), classId });
});

app.listen(3000);
== tests
const book = (classId, member, key) =>
  api.post(`/classes/${classId}/bookings`, {}, { 'x-member': String(member), ...(key && { 'idempotency-key': key }) });

test('a booking without a key is refused', async () => {
  expect((await book(1, 7)).status).toBe(400);
});
test('the same request twice makes one booking', async () => {
  const first = await book(1, 7, 'a1');
  const again = await book(1, 7, 'a1');
  expect(first.status).toBe(201);
  expect([200, 201]).toContain(again.status);
  expect(again.data.id).toBe(first.data.id);
});
test('another member using the same key gets their own booking', async () => {
  const mine = await book(1, 7, 'a1');
  const theirs = await book(1, 8, 'a1');
  expect(theirs.status).toBe(201);
  expect(theirs.data.id).not.toBe(mine.data.id);
});
test('a full class is refused', async () => {
  await book(2, 7, 'a1');
  expect((await book(2, 8, 'b1')).status).toBe(409);
  expect((await book(99, 8, 'c1')).status).toBe(404);
});
test('a retry for the last place still succeeds', async () => {
  const first = await book(2, 7, 'a1');
  const again = await book(2, 7, 'a1');
  expect([200, 201]).toContain(again.status);
  expect(again.data.id).toBe(first.data.id);
});
== hint
First the key: is there one, and has this member used it before? Only then look at places.
== hint
Free places are `places` minus the number of bookings for that class.
== why
Here one server handles one request at a time, so counting and then inserting is safe. With several servers, say that the check and the insert belong in one transaction with the class row locked, or two people get the last place.
@end

## The slow query

"**My bookings** takes four seconds," says Tomás. "What do you do?" Don't answer "add an index" yet. Say that you'd read the query plan, then say what you'd expect to see.

@walk text The same query, three plans
The query is `select id, starts_at from bookings where gym_id = 3 and member_id = 41 order by starts_at limit 20`. These are SQLite's words.
== step
| plan = SCAN bookings
| also = USE TEMP B-TREE FOR ORDER BY
No index helps. It reads **every** booking of every gym, then sorts what's left.
== step
| index = (member_id)
| plan = SEARCH bookings USING INDEX (member_id=?)
| also = USE TEMP B-TREE FOR ORDER BY
| ask: Which index would also remove the sort? :: (gym_id, member_id, starts_at) | (starts_at, gym_id, member_id) | (id, starts_at)
Now it jumps to one member's rows. It still has to sort them.
== step
| index = (gym_id, member_id, starts_at)
| plan = SEARCH bookings USING COVERING INDEX
| also gone
The two columns you match come first, then the one you sort by. The rows come out already in order, so the first 20 are enough. **Covering** means the index holds everything asked for.
@end

Then the list itself. Return it in pages: `?limit=20&after=...`, where `after` marks the last booking the app already has. Without a limit, a long history makes a reply that grows for ever.

@quiz Tomás asks what the index costs. What do you say?
+ Every new, changed or cancelled booking also updates it, and it takes space | Right. For a table read far more than written, that's a good trade, and you can say so.
- Nothing, indexes only speed things up | Each write now has more to do.
- It makes all other queries slower | Other reads are not made slower by it. Writes are what pay.
- It locks the table for as long as it exists | An index that exists doesn't lock anything.
@end

## Who may see what

With many gyms on one server, the worst bug is one gym reading another's members. Say this before Tomás asks. An API that takes an id and never checks whose it is comes first on OWASP's list of API security risks.

@pic Two checks, and both are needed
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="40" width="100" height="56" rx="8"/>
  <text x="60" y="73">request</text>
  <rect class="box" x="150" y="40" width="130" height="56" rx="8"/>
  <text x="215" y="64">signed in,</text>
  <text x="215" y="86">and staff?</text>
  <rect class="main" x="320" y="40" width="130" height="56" rx="8"/>
  <text x="385" y="64">is this row</text>
  <text x="385" y="86">their gym's?</text>
  <path d="M110 68h40M280 68h40"/>
  <path class="solid" d="M150 68l-10-6v12zM320 68l-10-6v12z"/>
  <text class="soft" x="215" y="128">who you are</text>
  <text class="soft" x="385" y="128">what it belongs to</text>
</svg>
== alt
A request passes a first check of who is asking, then a second check of whether the row belongs to their gym.
@end

The rule you say aloud: take the person from their sign-in, never from the request, and check on **every** query that the row is theirs.

@spot js Staff may cancel bookings at their own gym. Which line lets them cancel at any gym?
== code
app.delete('/bookings/:id', requireStaff, (req, res) => {  ~~ only signed-in staff get this far
  const gym = req.user.gymId;  ~~ taken from the sign-in, so it can't be faked
  const booking = db.prepare('select * from bookings where id = ?').get(req.params.id);
  if (!booking) return res.status(404).end();  ~~ a missing booking is a fine 404
  db.prepare('delete from bookings where id = ?').run(booking.id); //!!
  res.status(204).end();
});
== why
`gym` is read and never used. The booking is found by id alone and then deleted. Both queries should also say `and gym_id = ?`, and the reply for another gym's booking should be the same `404`.
@end

## Say it aloud

@chat Tomás pushes
You've given your routes and tables. Now he changes things.
== goal
6
== script
[a] Tomás: Ten people tap Book for one last place, at the same moment. We run four servers.
> Each server counts the bookings before inserting. -> count (-1) Two servers can count at once, and both see a free place.
> The check and the insert go in one transaction that locks the class row, so they queue at the database. -> lock (3) You put the rule in the one place all four servers share.
> It's very unlikely they arrive at the same moment. -> count (-1) A popular class opening at noon makes it likely.
[count] Tomás: Two of them both see one free place. Now what?
> Let the database decide: lock the class row, then count and insert inside the same transaction. -> lock (2) Recovered.
> Delete the extra booking later with a job. -> end2 (-1) Someone has been told they have a place, and turns up.
[lock] Tomás: A gym wants an email sent on every booking. The mail service is slow today.
> Save the booking, put the email in a queue, and reply. A worker sends it and retries. -> mail (3) The member doesn't wait for someone else's slow server.
> Send it inside the same transaction, so they succeed or fail together. -> slow (-2) The class row stays locked while you wait for mail, and sent mail can't be rolled back.
[slow] Tomás: So every booking for that class waits for the mail service?
> Yes, that's a mistake. Commit first, then send from a queue. -> mail (1) Good to correct yourself out loud.
> Mail services are usually fast. -> end2 (-1) You've just been told that it's slow today.
[mail] Tomás: How would you know all this works, once it's live?
> Count refused and failed bookings, watch how long the request takes, and check that no class is ever over its places. -> end1 (2) Three things you can look at, one of them the promise itself.
> We'd hear from the gyms. -> end2 (-1) By then members have been turned away at the door.
[end1] Tomás: Good. That's the round.
END You put the rule in the database, moved slow work out of the way and said how you'd watch it.
[end2] Tomás: Hm. We're out of time.
END Go again. For each push, ask where the shared truth is and who is kept waiting.
== debrief
Three habits carry a back-end round: say the failure replies, put rules where every server shares them, and end with what you'd watch.
@end

@ask
? What if I don't know the database they use?
Say which you know and reason in it: "In PostgreSQL I'd use `explain analyze`, and I'd expect yours to have something similar."
? How much code should I write?
Ask. Many of these rounds are talk and a few lines. A table with its columns and keys, written out, is usually worth more than a controller.
? Should I bring up caching?
When a number or a complaint calls for it. Offered too early, it's a part you'll have to defend for nothing.
@end

@card How do you make a POST safe to retry? :: The caller sends a key. The server stores it with the result and returns that result when it sees the key again.
@card In what order do an index's columns go for a filtered, sorted list? :: The columns matched exactly first, then the column sorted by.
@card Where does the server learn who is asking? :: From their sign-in, never from an id in the request. Every query checks the row is theirs.
