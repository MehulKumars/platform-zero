---
title: Terminus: a typed event client
goal: Build a client where event names and payloads are checked from the wire to the listener.
min: 40
capstone: yes
needs: ts/typing-real-code, ts/types-that-compute
---
A restaurant's kitchen screen receives messages from the server: new orders and status changes. A wrong event name or a misread field should fail in the editor. A bad message from the network should be caught before any listener sees it.

You'll build it in three parts. Each step starts from the finished one before. Nothing here is a new rule: it's generics, unions, mapped types and runtime checks working together.

The whole client is described by one **event map**, a type that says which payload each event carries. Everything else is derived from it.

```ts
type Events = {
  order: { id: string; total: number };
  status: string;
};
```

@walk ts How one name picks its payload
The emitter's `emit` uses the same tool as `get` in the generics lesson.
== code
declare function emit<K extends keyof Events>(name: K, payload: Events[K]): void;
type Events = { order: { id: string; total: number }; status: string };
emit("status", "open");
== step 1
| expr~: K extends keyof Events
| expr~: K extends «"order" | "status"»
`keyof` turns the map into the list of allowed names.
== step 3
| K = "status"
| expr~: emit(name: «"status"», payload: Events[«"status"»])
The first argument fixes `K`.
== step 3
| ask: What must the payload be now? :: a string | an order object | either of the two
| expr~: emit(name: "status", payload: «string»)
Looking up `"status"` in the map gives `string`, so `"open"` fits and an order object wouldn't.
@end

Step 2 needs one new combination. `decode` has to return "a type and the matching data", for whichever event arrived. That's a discriminated union, and you can build it from the map instead of writing it out.

@walk ts From event map to discriminated union
== code
type Events = { order: Order; status: string };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Incoming = Message<Events>;
== step 3
| expr~: Message<Events>
| expr~: { [K in keyof Events]: { type: K; data: Events[K] } }[keyof Events]
Put `Events` where `E` was.
== step 3
| expr~: { order: «{ type: "order"; data: Order }»; status: «{ type: "status"; data: string }» }[keyof Events]
The mapped type runs once per name. Each property's value is a small object that knows its own name.
== step 3
| expr~: { order: ...; status: ... }[«"order" | "status"»]
Then the object is indexed by all of its keys at once.
== step 3
| expr~: «{ type: "order"; data: Order } | { type: "status"; data: string }»
Indexing by a union gives the union of the values. `type` is the tag, so checking it narrows `data`.
@end

@code ts Step 1: an emitter that knows its events
`createEmitter<E>()` takes a map from event name to payload type. `on(name, fn)` subscribes and returns a function that stops. `emit(name, payload)` calls that event's listeners. `count(name)` says how many there are. Wrong names and wrong payloads must not compile.
== starter
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  return {
    on(name: string, fn: Listener<any>) {
      return () => {};
    },
    emit(name: string, payload: any) {},
    count(name: string) {
      return 0;
    },
  };
}
== solution
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  const listeners: { [K in keyof E]?: Set<Listener<E[K]>> } = {};
  return {
    on<K extends keyof E>(name: K, fn: Listener<E[K]>): () => void {
      const set: Set<Listener<E[K]>> = (listeners[name] ??= new Set());
      set.add(fn);
      return () => { set.delete(fn); };
    },
    emit<K extends keyof E>(name: K, payload: E[K]): void {
      for (const fn of [...(listeners[name] ?? [])]) fn(payload);
    },
    count(name: keyof E): number {
      return listeners[name]?.size ?? 0;
    },
  };
}
== tests
type Events = { order: { id: string; total: number }; status: string };
const bus = createEmitter<Events>();
const seen: number[] = [];
const stop = bus.on("order", (o) => { seen.push(o.total); });
bus.emit("order", { id: "a", total: 12 });
bus.emit("status", "open");
check("only its own event arrives", seen, [12]);
check("one listener", bus.count("order"), 1);
stop();
bus.emit("order", { id: "b", total: 5 });
check("stopped listening", seen, [12]);
check("nothing left behind", bus.count("order"), 0);
const mistakes = () => {
  // @ts-expect-error: no such event
  bus.emit("refund", "x");
  // @ts-expect-error: wrong payload
  bus.emit("order", "a");
  // @ts-expect-error: a status is text, not a number
  bus.on("status", (s) => s.toFixed());
};
== wrong
type Listener<P> = (payload: P) => void;
function createEmitter<E>() {
  const listeners: { [name: string]: Set<Listener<any>> } = {};
  return {
    on<K extends keyof E & string>(name: K, fn: Listener<E[K]>) { (listeners[name] ??= new Set()).add(fn); return () => { listeners[name].delete(fn); }; },
    emit(name: keyof E & string, payload: any) { for (const fn of listeners[name] ?? []) fn(payload); },
    count(name: keyof E & string) { return listeners[name]?.size ?? 0; },
  };
}
== hint
Make each method generic: `<K extends keyof E>(name: K, ...)`, with `E[K]` for the payload.
== hint
Store the listeners in `{ [K in keyof E]?: Set<Listener<E[K]>> }`, and create each set the first time it's needed.
== why
`K` ties the name to the payload. With `name: keyof E` and `payload: E[keyof E]`, any payload would go with any name.
@end

@code ts Step 2: distrust the wire
Messages arrive as text like `{"type":"status","data":"open"}`. Write `decode(raw, decoders)`. There's one type guard per event. Report `"bad-json"`, `"unknown-type"` or `"bad-data"`, and never throw. A type name such as `"toString"` is unknown.
== starter
type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  return { ok: true, message: JSON.parse(raw) };
}
== solution
type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !Object.hasOwn(decoders, msg.type)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}
== tests
type Events = { order: { id: string; total: number }; status: string };
const guards: Decoders<Events> = {
  order: (d): d is Events["order"] =>
    typeof d === "object" && d !== null && "id" in d && typeof d.id === "string" &&
    "total" in d && typeof d.total === "number",
  status: (d): d is string => typeof d === "string",
};
const good = decode<Events>('{"type":"order","data":{"id":"a","total":3}}', guards);
check("a good message", good, { ok: true, message: { type: "order", data: { id: "a", total: 3 } } });
if (good.ok && good.message.type === "order") {
  const total: number = good.message.data.total;
}
const problem = (raw: string) => { const r = decode<Events>(raw, guards); return r.ok ? "accepted" : r.error; };
check("broken JSON", problem("{oops"), "bad-json");
check("not an object", problem("null"), "unknown-type");
check("a type we don't know", problem('{"type":"refund","data":1}'), "unknown-type");
check("a built-in name isn't a type", problem('{"type":"toString","data":1}'), "unknown-type");
check("right type, wrong data", problem('{"type":"order","data":{"id":"a","total":"3"}}'), "bad-data");
check("missing data", problem('{"type":"status"}'), "bad-data");
== wrong
type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !(msg.type in decoders)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}
== hint
Parse inside `try`, and keep the result as `unknown`. Then narrow: an object, not null, with a text `type`.
== hint
`"toString" in decoders` is true. `Object.hasOwn(decoders, type)` isn't.
== why
`Message<E>` is a discriminated union built from your event map, so checking `message.type` narrows `message.data`. The `as` on the result comes straight after the guard that proves it.
@end

@code ts Step 3: the client
The emitter and `decode` are given. Make `createClient` read from `transport`, send good messages to listeners and record problems. `next(name, ms)` resolves with the next payload of that event, or rejects after `ms` milliseconds with an error naming the event. Either way it leaves no listener behind. `close()` stops reading.
== starter
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  const listeners: { [K in keyof E]?: Set<Listener<E[K]>> } = {};
  return {
    on<K extends keyof E>(name: K, fn: Listener<E[K]>): () => void {
      const set: Set<Listener<E[K]>> = (listeners[name] ??= new Set());
      set.add(fn);
      return () => { set.delete(fn); };
    },
    emit<K extends keyof E>(name: K, payload: E[K]): void {
      for (const fn of [...(listeners[name] ?? [])]) fn(payload);
    },
    count(name: keyof E): number {
      return listeners[name]?.size ?? 0;
    },
  };
}

type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !Object.hasOwn(decoders, msg.type)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}

type Transport = { listen(fn: (raw: string) => void): () => void };

function createClient<E>(transport: Transport, decoders: Decoders<E>) {
  const emitter = createEmitter<E>();
  const problems: Problem[] = [];

  return {
    on: emitter.on,
    count: emitter.count,
    problems: () => problems,
    next<K extends keyof E>(name: K, ms: number): Promise<E[K]> {
      return Promise.reject(new Error("not written yet"));
    },
    close() {},
  };
}
== solution
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  const listeners: { [K in keyof E]?: Set<Listener<E[K]>> } = {};
  return {
    on<K extends keyof E>(name: K, fn: Listener<E[K]>): () => void {
      const set: Set<Listener<E[K]>> = (listeners[name] ??= new Set());
      set.add(fn);
      return () => { set.delete(fn); };
    },
    emit<K extends keyof E>(name: K, payload: E[K]): void {
      for (const fn of [...(listeners[name] ?? [])]) fn(payload);
    },
    count(name: keyof E): number {
      return listeners[name]?.size ?? 0;
    },
  };
}

type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !Object.hasOwn(decoders, msg.type)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}

type Transport = { listen(fn: (raw: string) => void): () => void };

function createClient<E>(transport: Transport, decoders: Decoders<E>) {
  const emitter = createEmitter<E>();
  const problems: Problem[] = [];
  const stopReading = transport.listen((raw) => {
    const result = decode<E>(raw, decoders);
    if (result.ok) emitter.emit(result.message.type, result.message.data);
    else problems.push(result.error);
  });

  return {
    on: emitter.on,
    count: emitter.count,
    problems: () => problems,
    next<K extends keyof E>(name: K, ms: number): Promise<E[K]> {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          stop();
          reject(new Error(`No ${String(name)} within ${ms} ms`));
        }, ms);
        const stop = emitter.on(name, (payload) => {
          clearTimeout(timer);
          stop();
          resolve(payload);
        });
      });
    },
    close: stopReading,
  };
}
== tests
export {};
type Events = { order: { id: string; total: number }; status: string };
const guards: Decoders<Events> = {
  order: (d): d is Events["order"] =>
    typeof d === "object" && d !== null && "id" in d && typeof d.id === "string" &&
    "total" in d && typeof d.total === "number",
  status: (d): d is string => typeof d === "string",
};
const subs = new Set<(raw: string) => void>();
const wire: Transport = { listen: (fn) => { subs.add(fn); return () => { subs.delete(fn); }; } };
const push = (raw: string) => subs.forEach((f) => f(raw));
const client = createClient<Events>(wire, guards);
const states: string[] = [];
client.on("status", (s) => { states.push(s); });
push('{"type":"status","data":"open"}');
check("messages reach listeners", states, ["open"]);
push("{oops");
check("bad messages are recorded", client.problems(), ["bad-json"]);
const waiting = client.next("order", 50);
push('{"type":"order","data":{"id":"a","total":9}}');
const order = await waiting;
typeIs<Equal<typeof order, { id: string; total: number }>>();
check("next gives the payload", order.total, 9);
check("waiting leaves no listener behind", client.count("order"), 0);
let failed = "";
try { await client.next("order", 10); } catch (e) { failed = e instanceof Error ? e.message : ""; }
check("gives up after the time limit", failed.includes("order"), true);
check("and cleans up after giving up", client.count("order"), 0);
client.close();
push('{"type":"status","data":"closed"}');
check("close stops listening", states, ["open"]);
== wrong
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  const listeners: { [K in keyof E]?: Set<Listener<E[K]>> } = {};
  return {
    on<K extends keyof E>(name: K, fn: Listener<E[K]>): () => void {
      const set: Set<Listener<E[K]>> = (listeners[name] ??= new Set());
      set.add(fn);
      return () => { set.delete(fn); };
    },
    emit<K extends keyof E>(name: K, payload: E[K]): void {
      for (const fn of [...(listeners[name] ?? [])]) fn(payload);
    },
    count(name: keyof E): number {
      return listeners[name]?.size ?? 0;
    },
  };
}

type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !Object.hasOwn(decoders, msg.type)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}

type Transport = { listen(fn: (raw: string) => void): () => void };

function createClient<E>(transport: Transport, decoders: Decoders<E>) {
  const emitter = createEmitter<E>();
  const problems: Problem[] = [];
  const stopReading = transport.listen((raw) => {
    const result = decode<E>(raw, decoders);
    if (result.ok) emitter.emit(result.message.type, result.message.data);
    else problems.push(result.error);
  });

  return {
    on: emitter.on,
    count: emitter.count,
    problems: () => problems,
    next<K extends keyof E>(name: K, ms: number): Promise<E[K]> {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          stop();
          reject(new Error(`No ${String(name)} within ${ms} ms`));
        }, ms);
        const stop = emitter.on(name, (payload) => {
          clearTimeout(timer);
          resolve(payload);
        });
      });
    },
    close: stopReading,
  };
}
== wrong
type Listener<P> = (payload: P) => void;

function createEmitter<E>() {
  const listeners: { [K in keyof E]?: Set<Listener<E[K]>> } = {};
  return {
    on<K extends keyof E>(name: K, fn: Listener<E[K]>): () => void {
      const set: Set<Listener<E[K]>> = (listeners[name] ??= new Set());
      set.add(fn);
      return () => { set.delete(fn); };
    },
    emit<K extends keyof E>(name: K, payload: E[K]): void {
      for (const fn of [...(listeners[name] ?? [])]) fn(payload);
    },
    count(name: keyof E): number {
      return listeners[name]?.size ?? 0;
    },
  };
}

type Decoders<E> = { [K in keyof E]: (data: unknown) => data is E[K] };
type Message<E> = { [K in keyof E]: { type: K; data: E[K] } }[keyof E];
type Problem = "bad-json" | "unknown-type" | "bad-data";
type Decoded<E> = { ok: true; message: Message<E> } | { ok: false; error: Problem };

function decode<E>(raw: string, decoders: Decoders<E>): Decoded<E> {
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false, error: "bad-json" };
  }
  if (typeof msg !== "object" || msg === null || !("type" in msg) ||
      typeof msg.type !== "string" || !Object.hasOwn(decoders, msg.type)) {
    return { ok: false, error: "unknown-type" };
  }
  const type = msg.type as keyof E;
  const data: unknown = "data" in msg ? msg.data : undefined;
  if (!decoders[type](data)) return { ok: false, error: "bad-data" };
  return { ok: true, message: { type, data } as Message<E> };
}

type Transport = { listen(fn: (raw: string) => void): () => void };

function createClient<E>(transport: Transport, decoders: Decoders<E>) {
  const emitter = createEmitter<E>();
  const problems: Problem[] = [];
  const stopReading = transport.listen((raw) => {
    const result = decode<E>(raw, decoders);
    if (result.ok) emitter.emit(result.message.type, result.message.data);
    else problems.push(result.error);
  });

  return {
    on: emitter.on,
    count: emitter.count,
    problems: () => problems,
    next<K extends keyof E>(name: K, ms: number): Promise<E[K]> {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          stop();
          reject(new Error(`No ${String(name)} within ${ms} ms`));
        }, ms);
        const stop = emitter.on(name, (payload) => {
          clearTimeout(timer);
          stop();
          resolve(payload);
        });
      });
    },
    close() {},
  };
}
== hint
`transport.listen` returns the function that `close` needs. Inside it, call `decode` and then `emitter.emit`.
== hint
In `next`, make a `new Promise`. Start a timer and subscribe. Whichever fires first cancels the other.
== why
Nothing outside these few lines deals with raw text. A screen that listens for `"order"` gets a checked object with the right type.
@end

@open The server team adds a new event, `refund`, and deploys before the kitchen screen is updated. What happens with your client, and what would you change?
== model
The message decodes as `unknown-type`, is recorded and reaches no listener, so the screen keeps working. That's the right default, but it's silent: I'd log and count these so someone notices. A new field on an existing event passes the guards and is ignored. A renamed or retyped field gives `bad-data`, and orders would vanish from the screen, which is serious in a kitchen, so I'd show a visible warning and agree changes with the server team: add first, remove later. Sharing one schema package would turn many of these into build errors, but old screens still run old code.
== rubric
- Says what happens to the unknown event
- Separates adding something from changing something
- Suggests how someone would find out
- Notes that shared types don't protect an already deployed old client
@end

@why Why checks at one edge and types everywhere else
The types inside the client are proofs only because one function, `decode`, refuses to pass anything it hasn't checked. Without it, `Message<E>` would be a wish about what the server sends. With it, the doubt is in a few lines that you can test, and every listener can rely on its payload.

Types also describe one build of the program. A server and a screen that share `Events` agree when they're compiled, and an old screen that's still running agrees with nobody. That's why the runtime check stays, even when both sides are yours.
@end

@ask
? Why write guards by hand when Zod exists?
So you can see what a schema library does. In a real project, make each decoder a schema and derive `Events` from the schemas, so the two can't drift.
? Would this work with a real WebSocket?
Yes. Write a `transport` whose `listen` adds a `message` handler and returns a function that removes it. The client doesn't need to know where the text came from, which is also why it's testable.
@end

@card What ties an event's name to its payload type? :: One type parameter, <code>K extends keyof E</code>, used for both: <code>name: K, payload: E[K]</code>.
@card Why isn't <code>"toString" in obj</code> a safe lookup test? :: <code>in</code> also finds inherited properties. Use <code>Object.hasOwn</code>.
