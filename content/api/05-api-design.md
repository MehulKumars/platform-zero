---
title: Designing an API
goal: Design addresses, replies and errors that a caller can guess, and change them without breaking people.
min: 30
needs: api/http
---
A library app ships with these five routes. One of them is going to lose data.

@spot js Which route is dangerous?
== code
app.get('/books', listBooks);  ~~ Reading a list with GET is what GET is for.
app.get('/books/:id/delete', deleteBook); //!!
app.post('/loans', createLoan);  ~~ A loan is a new thing, so POST to the collection.
app.patch('/members/:id', updateMember);  ~~ PATCH changes part of one member.
app.delete('/reservations/:id', cancelReservation);  ~~ The method says what happens, and the path says to what.
== why
`GET` promises not to change anything. Browsers prefetch links, crawlers follow them and tools retry them. Any of those would delete a book.
@end

An **API** (application programming interface) is the set of requests your server accepts and the replies it promises. Other people write code against it, so a caller who has seen one part should be able to guess the rest.

## Name the things, and let the method be the verb

The common style for web APIs is called **REST**. In it, a **resource** is a thing your API lets callers work with: a book, a loan, a member. Each gets a plural path for the whole **collection** and a path below it for one **item**.

@rule The methods on a resource
| Request | Success | Usual failures |
|---|---|---|
| `GET /loans` | `200` with a list, possibly empty | `400` bad filter |
| `POST /loans` | `201`, `Location`, the new loan | `400` bad input, `409` book already out |
| `GET /loans/7` | `200` with the loan | `404` |
| `PUT /loans/7` | `200` with the replaced loan | `400`, `404`, `409` |
| `PATCH /loans/7` | `200` with the changed loan | `400`, `404`, `409` |
| `DELETE /loans/7` | `204`, no body | `404`, `409` not allowed now |

Any of them can also get `401` or `403`.
@end

@walk text Five verb routes become resources
== step
| before = POST /getBooks
| after = GET /books
Reading is what `GET` means, so the word "get" leaves the path. Now caches and retries work.
== step
| before = POST /createLoan
| after = POST /loans
Creating is `POST` on the collection.
== step
| before = GET /books/9/delete
| after = DELETE /books/9
The method carries the action, and the path names the thing.
== step
| before = POST /updateMemberCity
| after = PATCH /members/3 {"city": "Pune"}
You don't need one route per field. `PATCH` changes the parts you send.
== step
| before = POST /returnBook?loan=7
| after = POST /loans/7/return
| ask: Returning isn't creating, reading or deleting a loan. What is a reasonable shape? :: POST to an address under the loan | GET with a flag in the query | DELETE on the book
Some actions don't fit the four jobs. Treat the action as a thing you create under the item. Keep these rare.
@end

Things that belong to something can be listed under it: `GET /members/3/loans`. Go one level deep where you can, since `/loans/7` already identifies a loan.

## PUT replaces, PATCH changes

`PUT` means "here is the whole thing now", so a field you leave out is gone. `PATCH` means "change these parts and leave the rest".

@web api A gym's member records
`PUT /members/1` replaces the member: `name` and `email` are required (else `400`), and a missing `phone` becomes `null`. `PATCH /members/1` changes only the fields sent. Neither may change `id` or add other fields. Both reply with the saved member.
== file server.js
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

app.put('/members/1', (req, res) => {
  member = { ...member, ...req.body };
  res.json(member);
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

app.put('/members/1', (req, res) => {
  const { name, email, phone = null } = req.body ?? {};
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
  member = { id: member.id, name, email, phone };
  res.json(member);
});

app.patch('/members/1', (req, res) => {
  const changes = {};
  for (const key of ['name', 'email', 'phone']) {
    if (key in (req.body ?? {})) changes[key] = req.body[key];
  }
  member = { ...member, ...changes };
  res.json(member);
});

app.listen(3000);
== wrong server.js | merging in PUT and PATCH alike, and letting the caller overwrite the id
import express from 'express';

const app = express();
app.use(express.json());

let member = { id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0101' };

app.get('/members/1', (req, res) => res.json(member));

const merge = (req, res) => {
  member = { ...member, ...req.body };
  res.json(member);
};
app.put('/members/1', merge);
app.patch('/members/1', merge);

app.listen(3000);
== tests
test('PATCH changes one field and keeps the rest', async () => {
  const r = await api.patch('/members/1', { phone: '555-0199' });
  expect(r.data).toEqual({ id: 1, name: 'Noor', email: 'noor@example.com', phone: '555-0199' });
});
test('PUT replaces: a phone left out becomes null', async () => {
  const r = await api.put('/members/1', { name: 'Noor K', email: 'nk@example.com' });
  expect(r.data).toEqual({ id: 1, name: 'Noor K', email: 'nk@example.com', phone: null });
});
test('PUT without an email is refused and changes nothing', async () => {
  expect((await api.put('/members/1', { name: 'X' })).status).toBe(400);
  expect((await api.get('/members/1')).data.name).toBe('Noor');
});
test('the id cannot be changed, and unknown fields are not stored', async () => {
  await api.patch('/members/1', { id: 99, admin: true });
  const r = await api.get('/members/1');
  expect(r.data.id).toBe(1);
  expect(r.data.admin).toBeUndefined();
});
== hint
For PUT, build a brand new object from the body, keeping only `id` from the old one.
== hint
For PATCH, copy over only the fields you allow, and only when the body has them: `if (key in req.body)`.
== why
Listing the fields you accept matters as much as the verb. Spreading the whole body into a record lets a caller set things like `admin: true`.
@end

## The same choices everywhere

Callers write one piece of code for dates and reuse it, if every date looks alike. Pick these once:

- **Field names** in one style, such as `dueAt` everywhere.
- **Dates and times** as ISO 8601 text in UTC, the world's reference clock: `"2027-03-04T09:30:00Z"`.
- **Money** as a whole number of the smallest unit, with its currency: `{"amount": 1250, "currency": "EUR"}` is 12.50 euros. Most decimals in JavaScript aren't exact.
- **Filtering and sorting** in the query: `GET /books?author=Okri&sort=-year`, where a leading `-` commonly means newest first.

@predict js IDs are the odd one. What does this print?
const reply = '{"id": 9007199254740993}';
console.log(JSON.parse(reply).id);
console.log(JSON.parse('{"id": "9007199254740993"}').id);
== options
9007199254740993\n9007199254740993
9007199254740992\n9007199254740993
9007199254740992\n9007199254740992
== output
9007199254740992
9007199254740993
== why
JavaScript's whole numbers are exact only up to 9007199254740991. A database can count past that, and the caller would silently get a different ID. Send IDs as strings, since nobody does sums with them.
@end

## Lists come in pages

A list that can grow needs a `limit` with a maximum, and a way to ask for more. There are two ways.

**Offset** paging says "skip 40, give me 20". It can jump to any page, but the database still walks past the skipped rows, and the pages shift when rows are added or removed. **Cursor** paging says "give me 20 after this one", using a value from the last reply. It stays in place, but can't jump to page 7.

@predict js A reader takes page 1, one item is deleted, then they take page 2. What does this print?
let ids = [1, 2, 3, 4, 5, 6];
const byOffset = (offset) => ids.slice(offset, offset + 3);
const after = (last) => ids.filter((id) => id > last).slice(0, 3);
console.log(byOffset(0).join());
ids = ids.filter((id) => id !== 2);
console.log(byOffset(3).join());
console.log(after(3).join());
== options
1,2,3\n4,5,6\n4,5,6
1,2,3\n5,6\n4,5,6
1,2,3\n5,6\n5,6
== output
1,2,3
5,6
4,5,6
== why
After the delete, everything moved up one place, so "skip 3" also skipped item 4, which the reader never saw. "After id 3" means the same thing however the list has shifted.
@end

## Errors in one shape

Give every error the same shape, so callers handle them once. There is a standard one, **Problem Details** (RFC 9457), sent with the content type `application/problem+json`:

```json
{
  "type": "https://api.library.example/problems/book-out",
  "title": "Book already on loan",
  "status": 409,
  "detail": "Copy 12 is due back on 4 May.",
  "instance": "/loans"
}
```

`type` is an identifier for the kind of problem, which code can compare. `title` names the kind for people, `detail` explains this case, `status` repeats the code and `instance` says where it happened. You may add fields of your own, such as a list of bad inputs.

@web api Trail reports, page by page
`GET /trails?limit=2` replies `{"items": [...], "next": "2"}`, oldest first. `?after=2` continues after that id, and `next` is `null` on the last page. `limit` defaults to 2 and may be 1 to 5. A bad `limit` or an `after` that isn't a whole number gets `400` as Problem Details. Paging must stay correct when reports are deleted.
== file server.js
import express from 'express';

const app = express();
let trails = ['Ridge', 'Falls', 'Marsh', 'Quarry', 'Dunes'].map((name, i) => ({ id: String(i + 1), name }));

app.delete('/trails/:id', (req, res) => {
  trails = trails.filter((t) => t.id !== req.params.id);
  res.status(204).end();
});

app.get('/trails', (req, res) => {
  res.json(trails);
});

app.listen(3000);
== solve server.js
import express from 'express';

const app = express();
let trails = ['Ridge', 'Falls', 'Marsh', 'Quarry', 'Dunes'].map((name, i) => ({ id: String(i + 1), name }));

app.delete('/trails/:id', (req, res) => {
  trails = trails.filter((t) => t.id !== req.params.id);
  res.status(204).end();
});

function problem(res, detail) {
  res.status(400).type('application/problem+json');
  res.send(JSON.stringify({ type: 'about:blank', title: 'Bad Request', status: 400, detail }));
}

app.get('/trails', (req, res) => {
  const { limit = '2', after = '0' } = req.query;
  if (!/^[1-5]$/.test(limit)) return problem(res, 'limit must be from 1 to 5');
  if (!/^[0-9]+$/.test(after)) return problem(res, 'after must be an id');
  const rest = trails.filter((t) => Number(t.id) > Number(after));
  const items = rest.slice(0, Number(limit));
  res.json({ items, next: rest.length > items.length ? items.at(-1).id : null });
});

app.listen(3000);
== wrong server.js | looking for the cursor's item, which fails once that item is deleted
import express from 'express';

const app = express();
let trails = ['Ridge', 'Falls', 'Marsh', 'Quarry', 'Dunes'].map((name, i) => ({ id: String(i + 1), name }));

app.delete('/trails/:id', (req, res) => {
  trails = trails.filter((t) => t.id !== req.params.id);
  res.status(204).end();
});

function problem(res, detail) {
  res.status(400).type('application/problem+json');
  res.send(JSON.stringify({ type: 'about:blank', title: 'Bad Request', status: 400, detail }));
}

app.get('/trails', (req, res) => {
  const { limit = '2', after } = req.query;
  if (!/^[1-5]$/.test(limit)) return problem(res, 'bad limit');
  if (after !== undefined && !/^[0-9]+$/.test(after)) return problem(res, 'bad after');
  const start = trails.findIndex((t) => t.id === after) + 1;
  const items = trails.slice(start, start + Number(limit));
  res.json({ items, next: start + items.length < trails.length ? items.at(-1).id : null });
});

app.listen(3000);
== wrong server.js | giving a next cursor on the last page when it happens to be full
import express from 'express';

const app = express();
let trails = ['Ridge', 'Falls', 'Marsh', 'Quarry', 'Dunes'].map((name, i) => ({ id: String(i + 1), name }));

app.delete('/trails/:id', (req, res) => {
  trails = trails.filter((t) => t.id !== req.params.id);
  res.status(204).end();
});

function problem(res, detail) {
  res.status(400).type('application/problem+json');
  res.send(JSON.stringify({ type: 'about:blank', title: 'Bad Request', status: 400, detail }));
}

app.get('/trails', (req, res) => {
  const { limit = '2', after = '0' } = req.query;
  if (!/^[1-5]$/.test(limit)) return problem(res, 'bad limit');
  if (!/^[0-9]+$/.test(after)) return problem(res, 'bad after');
  const items = trails.filter((t) => Number(t.id) > Number(after)).slice(0, Number(limit));
  res.json({ items, next: items.length === Number(limit) ? items.at(-1).id : null });
});

app.listen(3000);
== tests
const ids = (r) => r.data.items.map((t) => t.id);
test('the first page has two reports and a cursor', async () => {
  const r = await api.get('/trails');
  expect(ids(r)).toEqual(['1', '2']);
  expect(r.data.next).toBe('2');
});
test('the cursor leads to the following page', async () => {
  expect(ids(await api.get('/trails?after=2&limit=2'))).toEqual(['3', '4']);
});
test('the last page says there is no more, even when it is full', async () => {
  expect((await api.get('/trails?after=3&limit=2')).data.next).toBeNull();
  expect((await api.get('/trails?after=4')).data.next).toBeNull();
});
test('deleting the report the cursor points at loses nothing', async () => {
  await api.delete('/trails/2');
  expect(ids(await api.get('/trails?after=2'))).toEqual(['3', '4']);
});
test('a bad limit or cursor gets a Problem Details 400', async () => {
  for (const q of ['limit=0', 'limit=50', 'limit=two', 'after=abc']) {
    const r = await api.get('/trails?' + q);
    expect(r.status, q + ' should be refused').toBe(400);
    expect(r.headers['content-type']).toContain('application/problem+json');
    expect(r.data).toMatchObject({ status: 400, title: expect.any(String) });
  }
});
== hint
Don't look for the cursor's item. Keep every report whose id is larger than the cursor, then take the first few.
== hint
You know there is more when the filtered list is longer than the page you took.
== hint
`res.status(400).type('application/problem+json').send(JSON.stringify(...))` keeps your content type.
== why
The cursor is a position in the order, not a row that must still exist. Real APIs often encode it into an opaque string, so callers don't build their own and you can change what's inside.
@end

## Changing an API people use

You can't update your callers' code. A change is **breaking** when code that worked yesterday can fail today: removing or renaming a field, changing its type or meaning, or requiring new input. Adding an optional input or a new reply field is usually safe.

For a breaking change, offer a new **version** beside the old, often as `/v2/...`, say when the old one ends, and watch who still calls it.

@sort Will existing callers keep working?
== buckets
Breaking
Usually safe
== items
1 Rename dueAt to dueDate | Code reading `dueAt` now finds nothing.
2 Add a reply field "renewals" | Callers that ignore unknown fields carry on.
1 Require a new "branch" field on POST /loans | Old requests don't send it, so they're now refused.
2 Add an optional ?author= filter | Requests without it behave as before.
1 Send "amount" as "12.50" instead of 1250 | Both the type and the meaning changed.
1 Add a new status value "lost" that loan replies can contain | A caller with a case for each known value meets one it has no case for.
== why
The last one surprises people. A new **enum** value (one of a fixed set of allowed values) is an addition, and can still break code that assumed the set was complete. Say in your documentation that callers must expect new values.
@end

@why Why consistency beats cleverness
A caller learns your first endpoint and guesses the next. Every exception has to be read about, coded for and remembered. And once a shape is published, people you can't see depend on it, so a hasty choice costs far more to undo than it did to make.
@end

## Write the contract down

**OpenAPI** is a standard format for describing an API: paths, inputs, replies and errors. Tools turn it into documentation and client code.

```yaml
paths:
  /loans:
    post:
      requestBody: { required: true }
      responses:
        "201": { description: The new loan }
        "409": { description: The book is already out }
```

Resources and methods aren't the only style. With GraphQL, callers send one query that names the fields they want. With tRPC, TypeScript code on the client calls functions on the server and shares their types.

When a `POST` reply gets lost, the caller can't safely repeat it. Payment APIs solve this with an **idempotency key**, an id the caller sends again on a retry so the server can recognise it. You'll build that in the lesson on jobs and webhooks.

@open Design the booking API for a building's meeting rooms. Staff list rooms, see what's free on a day, book a room, move a booking and cancel it. Write the requests, their success statuses, the ways each can fail, and one example booking body.
== model
`GET /rooms` gives `200` and a list.

`GET /rooms/{roomId}/bookings?date=2027-03-04` gives `200`, possibly with an empty list. A missing room is `404`, a bad date `400`.

`POST /bookings` with `{"roomId": "r2", "start": "2027-03-04T09:00:00Z", "end": "2027-03-04T10:00:00Z", "title": "Planning"}` gives `201` with `Location`. It fails with `400` (end before start), `401` (not signed in) and `409` (the room is taken for that time).

`PATCH /bookings/{id}` with a new `start` and `end` gives `200`. It can fail with `403` (not yours), `404` and `409`.

`DELETE /bookings/{id}` gives `204`, or `403` or `404`.

Errors use Problem Details. Lists that can grow take `limit` and a cursor.
== rubric
- Paths are plural nouns, with no verbs such as `/bookRoom`
- Booking twice for the same time is answered with `409`
- Times are ISO 8601 in UTC and IDs are strings
- Cancelling or moving someone else's booking is refused
- Every error has the same shape
@end

@quiz Your own React app and server are both TypeScript, in one repository. Which description is right?
- GraphQL is required whenever the front end is React | They're unrelated. React works with any of these.
+ tRPC lets the client call server functions with shared types, which suits this case | Right. It's less useful when outside developers in other languages must call you.
- REST can't be typed | It can, for example by writing an OpenAPI description and generating types from it.

@end

@ask
? What is GraphQL, then?
One address where the caller asks for exactly the fields it wants, across related things. It helps when many screens need different shapes of the same data. A later lesson compares the styles.
? Do I need to follow REST strictly?
Predictable matters more than pure: the same naming, statuses and error shape everywhere.
@end

@card What's the difference between PUT and PATCH? :: PUT replaces the whole resource. PATCH changes the parts you send.
@card Why does cursor paging survive deletions when offset paging doesn't? :: A cursor means "after this value". An offset counts places, which shift.
@card Which additions can still break callers? :: A new required input, or a new enum value in replies.
