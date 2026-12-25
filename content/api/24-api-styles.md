---
title: GraphQL and gRPC
goal: Choose REST, GraphQL or RPC for a given caller, and know what each one costs.
min: 30
needs: api/api-design, api/speed
---
A climbing gym's app has one screen called "My week". It shows your name, the classes you've booked and, for each class, the name of its coach. Your API is built from resources, the style called **REST**.

@walk text One screen, two ways
The same screen, first with resource endpoints and then with a single query.
== code
GET /me
  -> { id, name, email, phone, joined, plan, photoUrl }
GET /me/bookings
  -> [ { classId, bookedAt }, { classId, bookedAt } ]
GET /classes?ids=7,9
  -> [ { id, title, room, coach: { id, name } }, ... ]

POST /graphql
  { me { name bookings { class { title coach { name } } } } }
  -> { "data": { "me": { "name": "Li", "bookings": [ ... ] } } }
== step 1 2
| requests = 1
| unused fields = email, phone, joined, plan, photoUrl
The app wants a name and gets the whole member. That's **over-fetching**.
== step 3 4
| requests = 2
The bookings are a different resource, so they need their own request. It can go out at the same time as the first.
== step 5 6
| requests = 3
This one has to wait, because the class ids are in the bookings reply. No single endpoint held enough, which is **under-fetching**.
== step 8 9
| ask: Who decided which fields come back here? :: the app, in its query | the server, in its route | the database, from its columns
The caller writes down the shape it wants.
== step 10
| requests = 1
One request, and the reply has the same shape as the query.
@end

You could fix this in REST with a `GET /my-week` endpoint. That works well when you own both ends and have a few screens. It gets tiring when many screens, apps and teams each want a different shape.

## GraphQL: the caller picks the fields

**GraphQL** is a query language for APIs. The server publishes a **schema**, which lists every type, its fields and each field's type:

```graphql
type Query    { me: Member! }
type Mutation { book(classId: ID!): Booking! }

type Member  { name: String!  phone: String  bookings: [Booking!]! }
type Booking { class: Class! }
type Class   { title: String!  coach: Coach }
type Coach   { name: String! }
```

`!` means "never null". `coach: Coach` without it says a class may have no coach yet. `[Booking!]!` is a list that's always there and never holds a null.

There are three kinds of operation. A **query** reads, a **mutation** changes something and a **subscription** keeps a connection open so the server can push updates. All of them usually travel to one address, `POST /graphql`.

On the server, each field can have a **resolver**: a function that produces that field's value. The server walks the caller's query from the top and calls the resolver for each field it meets. A field with no resolver of its own is read straight off the object its parent returned.

@predict js Three classes, two coaches. How many database queries?
let queries = 0;
const db = (rows) => { queries += 1; return rows; };

const resolvers = {
  classes: () => db([{ title: 'Spin', coachId: 1 }, { title: 'Yoga', coachId: 2 }, { title: 'Box', coachId: 1 }]),
  coach: (cls) => db({ name: cls.coachId === 1 ? 'Ama' : 'Bo' }),
};

// The server running: { classes { title coach { name } } }
const reply = resolvers.classes().map((cls) => ({ title: cls.title, coach: resolvers.coach(cls) }));
console.log(reply.length, 'classes,', queries, 'queries');
== options
3 classes, 2 queries
3 classes, 3 queries
3 classes, 4 queries
== output
3 classes, 4 queries
== why
One query for the list, then the `coach` resolver runs once **per class**, even though Ama appears twice. This is the N+1 problem from the speed lesson. Each resolver only knows about its own object, so none of them can see that the others want coaches too.
@end

To see the walking itself, build a small one. There's no GraphQL library in these exercises, so queries here are plain objects: `{ title: true, coach: { name: true } }` stands for `{ title coach { name } }`.

@code js Write the part that walks the query
Write `execute(selection, parent, typeName, schema)`. For each name in `selection`, find `schema[typeName][name]` and throw an `Error` if there isn't one. Get the value from its `resolve(parent)` if it has one, else from `parent[name]`. If the selection for that name is `true`, keep the value. Otherwise run the nested selection on it with the field's `type`, on each item if it's a list, and leave `null` as `null`.
== starter
function execute(selection, parent, typeName, schema) {
  const result = {};
  for (const [name, inner] of Object.entries(selection)) {
    result[name] = parent[name];
  }
  return result;
}
== solution
function execute(selection, parent, typeName, schema) {
  const result = {};
  for (const [name, inner] of Object.entries(selection)) {
    const field = schema[typeName][name];
    if (!field) throw new Error(`${typeName} has no field ${name}`);
    const value = field.resolve ? field.resolve(parent) : parent[name];
    if (inner === true || value === null) {
      result[name] = value;
    } else if (Array.isArray(value)) {
      result[name] = value.map((item) => execute(inner, item, field.type, schema));
    } else {
      result[name] = execute(inner, value, field.type, schema);
    }
  }
  return result;
}
== tests
let coachCalls = 0;
const schema = {
  Query: { classes: { type: 'Class', resolve: () => [{ title: 'Spin', coachId: 1, secret: 'x' }, { title: 'Open wall', coachId: null }] } },
  Class: { title: {}, coach: { type: 'Coach', resolve: (c) => { coachCalls += 1; return c.coachId ? { name: 'Ama', pay: 30 } : null; } } },
  Coach: { name: {} },
};
check("only the fields asked for come back", execute({ classes: { title: true } }, {}, 'Query', schema), { classes: [{ title: "Spin" }, { title: "Open wall" }] });
check("a resolver nobody asked for never runs", coachCalls, 0);
check("nested objects and a missing coach", execute({ classes: { coach: { name: true } } }, {}, 'Query', schema), { classes: [{ coach: { name: "Ama" } }, { coach: null }] });
let message = 'no error';
try { execute({ classes: { secret: true } }, {}, 'Query', schema); } catch (e) { message = 'error'; }
check("a field outside the schema is refused", message, "error");
== wrong
function execute(selection, parent, typeName, schema) {
  const result = {};
  for (const [name, inner] of Object.entries(selection)) {
    const field = schema[typeName][name];
    const value = field?.resolve ? field.resolve(parent) : parent[name];
    if (inner === true || value === null) result[name] = value;
    else if (Array.isArray(value)) result[name] = value.map((item) => execute(inner, item, field.type, schema));
    else result[name] = execute(inner, value, field.type, schema);
  }
  return result;
}
== wrong
function execute(selection, parent, typeName, schema) {
  const result = {};
  for (const [name, inner] of Object.entries(selection)) {
    const field = schema[typeName][name];
    if (!field) throw new Error('no such field');
    const value = field.resolve ? field.resolve(parent) : parent[name];
    result[name] = inner === true || value === null ? value : execute(inner, value, field.type, schema);
  }
  return result;
}
== hint
This function calls itself. The nested selection is `inner`, the new parent is the value you just got, and the new type name is `field.type`.
== hint
Handle three cases in order: keep it (`inner === true` or `null`), a list (`Array.isArray`), a single object.
== why
The schema is also a fence. A property such as `secret` sits on the object in memory, and a caller still can't ask for it, because the schema doesn't list it.
@end

## Batching the resolvers

The usual cure for N+1 here is a **loader**. Each resolver asks the loader for one coach. The loader waits until every resolver in this round has asked, then fetches all the ids in one query and hands each caller its own answer.

@code js Build a loader
`createLoader(batchFn)` returns `load(key)`, which returns a promise. All keys asked for in the same synchronous run go to `batchFn` in **one** call, without repeats. `batchFn` returns (maybe later) an array of values in the same order as the keys. If it fails, every waiting `load` fails. Keys asked for afterwards form a new batch.
== starter
function createLoader(batchFn) {
  return async function load(key) {
    const [value] = await batchFn([key]);
    return value;
  };
}
== solution
function createLoader(batchFn) {
  let waiting = new Map();

  async function flush() {
    const batch = waiting;
    waiting = new Map();
    try {
      const values = await batchFn([...batch.keys()]);
      [...batch.values()].forEach((entry, i) => entry.resolve(values[i]));
    } catch (error) {
      for (const entry of batch.values()) entry.reject(error);
    }
  }

  return function load(key) {
    if (!waiting.has(key)) {
      if (waiting.size === 0) queueMicrotask(flush);
      const entry = {};
      entry.promise = new Promise((resolve, reject) => {
        entry.resolve = resolve;
        entry.reject = reject;
      });
      waiting.set(key, entry);
    }
    return waiting.get(key).promise;
  };
}
== tests
const calls = [];
let suffix = '';
const load = createLoader(async (ids) => { calls.push(ids); return ids.map((id) => 'coach ' + id + suffix); });
const first = await Promise.all([load(2), load(1), load(2)]);
check("each caller gets its own answer", first, ["coach 2", "coach 1", "coach 2"]);
check("one call, no repeated keys", calls, [[2, 1]]);
suffix = ' (new)';
check("a later round fetches again", await load(1), "coach 1 (new)");
check("and only asks for what that round wants", calls.length === 2 ? calls[1] : calls, [1]);
const broken = createLoader(async () => { throw new Error('database down'); });
const outcomes = await Promise.allSettled([broken(1), broken(2)]);
check("a failure reaches every caller", outcomes.map((o) => o.status), ["rejected", "rejected"]);
== wrong
function createLoader(batchFn) {
  let keys = [];
  let result = null;
  return function load(key) {
    keys.push(key);
    const i = keys.length - 1;
    if (!result) result = Promise.resolve().then(() => batchFn(keys));
    return result.then((values) => values[i]);
  };
}
== wrong
function createLoader(batchFn) {
  const cache = new Map();
  let waiting = [];
  return function load(key) {
    if (!cache.has(key)) {
      cache.set(key, new Promise((resolve, reject) => {
        if (waiting.length === 0) queueMicrotask(async () => {
          const batch = waiting;
          waiting = [];
          try {
            const values = await batchFn(batch.map((w) => w.key));
            batch.forEach((w, i) => w.resolve(values[i]));
          } catch (e) { batch.forEach((w) => w.reject(e)); }
        });
        waiting.push({ key, resolve, reject });
      }));
    }
    return cache.get(key);
  };
}
== hint
Keep a `Map` from key to the promise you gave out, plus its `resolve` and `reject`.
== hint
When the first key of a round arrives, `queueMicrotask(flush)` runs `flush` right after the current code finishes, when all the others have been asked for.
== hint
In `flush`, take the map and put a new empty one in its place **before** you await anything.
== why
The popular `dataloader` package works this way and also remembers answers. You make a new one for every request, so one person's answers are never served to another, and nothing goes stale.
@end

## What GraphQL changes about errors and safety

A reply can be partly right. If the coach service is down, the server sends the classes with `"coach": null`, and lists what failed under `errors`, usually with status `200`:

```json
{ "data": { "classes": [ { "title": "Spin", "coach": null } ] },
  "errors": [ { "message": "Coach service unavailable", "path": ["classes", 0, "coach"] } ] }
```

So a client has to read `errors`, and monitoring that only counts status codes sees nothing wrong. If the failed field had been `Coach!`, a null wouldn't be allowed there, so the null moves up to the nearest field that does allow it, and takes more data with it.

@rule Guarding a GraphQL server
1. Check permission **in the resolver of each protected field**, or in the service it calls. A field can be reached by many paths through the schema.
2. Limit how deep a query may nest, and how much it may cost in total. Put a maximum on every list.
3. Batch lookups with a loader made fresh for each request.
4. Log and count `errors`, not only status codes.
@end

@quiz The top query `me` checks that you're signed in. `Member.phone` has no check of its own. The schema also has `Class.attendees: [Member!]!`. What can a signed-in user do?
+ Read other members' phone numbers, by going through a class to its attendees | Right. The check at the door covered one path. `phone` needs its own rule.
- Read only their own phone, because every query starts at `me` | It starts at `me` and then walks on: your class, its attendees, their phones.
- Nothing extra, because GraphQL checks that callers only see their own data | It checks that fields exist and types match. Who may see what is your code's job.

@end

@why Why one flexible endpoint costs something
Facebook built GraphQL for its own apps and published it in 2015. Screens needed data from many places, over slow networks. Letting the caller describe the shape solved that without a new endpoint per screen.

The price is on the server. A caller can write a query you never imagined, so you can't tune each one in advance, and caching by address stops helping when everything goes to one address by `POST`. GraphQL isn't faster by itself. It moves fewer bytes and makes fewer round trips, and the database work is whatever your resolvers do.
@end

## RPC: calling a function on another machine

The third style drops resources. **RPC**, remote procedure call, means the caller names a function and passes arguments. **gRPC** is Google's widely used version. You describe the functions and messages in a `.proto` file, and a tool generates client and server code in many languages from it.

```protobuf
service Bookings {
  rpc Book (BookRequest) returns (BookReply);
  rpc WatchSpaces (ClassRequest) returns (stream Spaces);
}

message BookRequest {
  string member_id = 1;
  string class_id = 2;
}
```

The `= 1` and `= 2` are **field numbers**. Messages travel as compact binary, and the bytes carry the number of each field, not its name.

@predict js A field was removed and its number given to a new one. What does the new code read?
const oldFields = { 1: 'name', 2: 'email' };
const newFields = { 1: 'name', 2: 'phone' };

// An old server writes numbers and values
const wire = [[1, 'Li'], [2, 'li@example.test']];

const message = Object.fromEntries(wire.map(([number, value]) => [newFields[number], value]));
console.log(Object.keys(oldFields).length, message.phone);
== options
2 undefined
2 li@example.test
2 Li
== output
2 li@example.test
== why
The new code sees field 2 and calls it `phone`. Nothing fails, and an email address is now stored as a phone number. Old and new versions run side by side during every release, so a number, once used, is never reused. `.proto` files mark retired ones with `reserved`.
@end

gRPC runs over HTTP/2, which carries many calls at once on one connection. A call has one of four shapes: one request and one reply, one request and a stream of replies, a stream of requests and one reply, or streams both ways. Every call ends with a **status code** of its own, such as `OK`, `NOT_FOUND`, `PERMISSION_DENIED` or `UNAVAILABLE`.

The caller can set a **deadline**: "I'll wait 300 ms". When it passes, the call fails with `DEADLINE_EXCEEDED`. Set one on every call, or a stuck service leaves its callers waiting, then their callers.

A web page can't speak gRPC directly, because browser code isn't given enough control over HTTP/2. **gRPC-Web** is a variant that pages can use, with a proxy that translates.

@quiz Which changes to a `.proto` message are safe while old and new code both run?
+ Adding a new field with a number never used before | Right. Old code skips numbers it doesn't know.
+ Removing a field and marking its number `reserved` | Right. Readers see a default value, and nobody can give the number a new meaning later.
- Renumbering the fields so they're in a tidy order | The numbers are the identity on the wire. Old messages would be read into the wrong fields.
- Changing a field from `string` to `int32` and keeping its number | The reader expects a different kind of bytes under that number.

@end

## Two more you'll meet

**tRPC** is RPC for a project where client and server are both TypeScript. You write server functions, and the client imports their **types**, so your editor checks every call with no schema file or code generation. It doesn't help a caller written in another language.

Between services, a call isn't always right. When a booking is made, the booking service can publish an **event**, "booking.made", to a message queue. The email and statistics services read it when they're ready. The publisher doesn't wait and doesn't know who listens, and the rules from the jobs lesson apply: an event can arrive twice, and late.

@rule Choosing a style
| Caller | Usually | Because |
|---|---|---|
| Strangers' programs, a public API | REST | any HTTP tool works, and caching works by address |
| Your own apps, many screens with different shapes | GraphQL | each screen asks for what it shows |
| Your own services calling each other | gRPC | strict shared types, deadlines, streams, compact messages |
| One TypeScript team, web app and server | tRPC or REST | types with little ceremony |
| "This happened", with no answer needed | events | the sender carries on if the receiver is down |
@end

@sort Which style fits each need?
== buckets
REST
GraphQL
gRPC
Events
== items
1 Shops you've never met will fetch their order list with whatever tools they have | A public API should need nothing but HTTP.
2 A phone app and a website with dozens of screens, each showing a different mix of the same data | The callers vary, so let them choose the shape.
3 A pricing service calls a tax service thousands of times a second and must give up after 50 ms | Internal, typed, frequent and with a deadline.
4 When a parcel is scanned, three other systems want to know, and the scanner mustn't wait for them | Nobody needs a reply.
1 Public product pages that a cache near the visitor should serve | One address per resource makes HTTP caching straightforward.
3 Two internal services, in Go and Java, that stream sensor readings to each other | Generated code in both languages and built-in streaming.
== why
Real systems mix these. A common setup is REST or GraphQL at the edge, gRPC or plain HTTP inside, and events for news.
@end

@open A food delivery company has a website, a mobile app and, inside, an ordering service and a courier service. Restaurants' own till software will also connect. Which styles would you use where, and why?
== model
For the restaurants' tills, a versioned REST API with an OpenAPI description, because I don't control their code or tools. For our website and app, I'd start with REST too, and move to GraphQL only if the screens' needs diverge enough that we keep writing one-off endpoints. That move costs query cost limits, per-field permissions and different caching. Between ordering and courier, gRPC with a deadline on each call if one needs an answer now, such as "can anyone deliver here?". "Order paid" goes out as an event, so a courier service that's down for a minute doesn't stop people ordering, and the consumer must cope with duplicates.
== rubric
- Picks a plain HTTP API for the restaurants and says why outsiders matter
- Gives a reason for the choice for web and mobile, including a cost
- Separates calls that need an answer from news that doesn't
- Mentions something that can go wrong, such as a slow service or a repeated event
@end

@ask
? Does GraphQL replace REST?
No. It's one option with different costs. Plenty of products run both, and a small app with a handful of screens rarely gains from it.
? Can I still use HTTP caching with GraphQL?
Partly. Queries can be sent with `GET`, or registered in advance under an id, so caches have something to key on. It takes setup that REST gets for free.
? Is binary always faster than JSON?
The messages are smaller and cheaper to parse. If a request spends 200 ms in a database query, that saving won't be noticed.
@end

@card In GraphQL, what causes N+1, and what's the cure? :: Each resolver fetches for one object. A per-request loader collects the keys and fetches them together.
@card Why must a protobuf field number never be reused? :: The bytes carry numbers, not names, so old data would be read as the new field.
@card Where do GraphQL permission checks belong? :: On each protected field or in the service behind it, because many paths lead to one field.
