---
title: Workers and offline
goal: Move heavy work off the main thread, and explain how a page can open with no network.
min: 30
needs: dom/speed, dom/network, dom/storage
---
When you looked at speed, you cut long work into pieces so the page could breathe. There's another way: give the work to a second thread, a separate line of execution that runs at the same time as the page's. Press both buttons and watch the counter.

@demo html The same work in two places
The counter is driven by the page. Both buttons do about one second of work.
== file index.html
<p>Counter: <strong id="ticks">0</strong></p>
<button id="here">Work on the page</button>
<button id="there">Work in a worker</button>
<p id="result" role="status"></p>
<script src="app.js"></script>
== file app.js
const result = document.querySelector('#result');
let ticks = 0;
setInterval(() => { document.querySelector('#ticks').textContent = ++ticks; }, 100);

document.querySelector('#here').addEventListener('click', () => {
  const end = performance.now() + 1000;
  while (performance.now() < end) {}
  result.textContent = 'The page did it.';
});

// The worker's program. It could be a file of its own.
const program = `
  onmessage = (event) => {
    const end = performance.now() + event.data;
    while (performance.now() < end) {}
    postMessage('The worker did it.');
  };
`;
const worker = new Worker(URL.createObjectURL(new Blob([program])));
worker.onmessage = (event) => { result.textContent = event.data; };

document.querySelector('#there').addEventListener('click', () => {
  worker.postMessage(1000);
});
== tests
test('the worker sends its answer back', async () => {
  await user.click(screen.getByRole('button', { name: 'Work in a worker' }));
  await waitFor(() => expect($('#result')).toHaveTextContent('The worker did it.'), { timeout: 4000 });
});
== why
The counter stops for the first button and keeps going for the second. A **Web Worker** is a script with its own thread and its own event loop, so its long task blocks only itself.

Usually you write `new Worker('prices.js')`. This preview has no separate files to serve, so the program is put into a **Blob**, a lump of data held in memory, and `URL.createObjectURL` gives that lump an address.
@end

## Two separate worlds

A worker can't see the page. It has no `document`, no `window` and no `localStorage`, and it can't read your variables. It does have `fetch`, timers, promises and IndexedDB.

The two sides talk by sending messages. One side calls `postMessage(value)`. The other gets a `message` event, with the value in `event.data`.

@rule What happens to a value you post
1. The browser makes a **copy** of it with the **structured clone** algorithm, at the moment you post. Changing your object afterwards changes nothing on the other side.
2. Plain objects, arrays, strings, numbers, `Date`, `Map`, `Set`, `Blob` and typed arrays all survive, however deeply they're nested.
3. A function or a DOM element can't be copied. `postMessage` throws `DataCloneError`.
4. An object made from your own class arrives as a plain object. Its fields come along, its methods don't.
5. Some things can be **transferred** instead: `worker.postMessage(buffer, [buffer])` moves an `ArrayBuffer` (a block of raw bytes) without copying it, and your side is left with an empty one.
@end

The function `structuredClone` runs the same algorithm, so you can try the rules without a worker.

@predict js What does this print?
class Room {
  constructor(name) { this.name = name; }
  label() { return 'Room ' + this.name; }
}
const sent = { when: new Date(0), tags: new Set(['sea']), room: new Room('Loft') };
const got = structuredClone(sent);

console.log(got.when instanceof Date, got.tags.has('sea'));
console.log(got.room.name, typeof got.room.label);
try {
  structuredClone({ save: () => 1 });
} catch (error) {
  console.log(error.name);
}
== options
true true\nLoft function\nDataCloneError
false false\nLoft undefined\nDataCloneError
true true\nLoft undefined\nDataCloneError
== output
true true
Loft undefined
DataCloneError
== why
`Date` and `Set` are types the algorithm knows, so they arrive whole (JSON would have lost both). The class instance keeps its `name` field, but `label` lived on the class's prototype, which isn't copied. A function as a value can't be copied at all.
== step 5
| sent = a Date, a Set and a Room
`structuredClone` walks through `sent` and builds a new object, value by value.
== step 7
| got.when = a new Date
| got.tags = a new Set
`when` is rebuilt as a real `Date` and `tags` as a real `Set`, so both checks are true.
== step 8
| got.room = { name: "Loft" }
`room` arrives as a plain object with one field. Reading `got.room.label` finds nothing.
== step 10
| error.name = "DataCloneError"
Copying a function throws, and the `catch` prints the error's name.
@end

Errors need care too. If the worker's program throws and doesn't catch it, the page gets an `error` event on the worker object, and no message ever arrives. Listen for it, or your "Working…" text stays forever. When you're done with a worker, `worker.terminate()` stops it at once.

@web html Price the rooms off the main thread
Pricing 150 rooms freezes the page. Run the pricing in the worker: finish the program in `program`, send it the number of rooms, and show the total it sends back. The page must stay usable while it works.
== file app.js
const status = document.querySelector('#status');

// The worker's program, as text. priceRoom stands for real work.
const program = `
  function priceRoom(room) {
    const end = performance.now() + 4;
    while (performance.now() < end) {}
    return 80 + (room % 5) * 10;
  }
`;

// The page's own copy, which is what freezes it today.
function priceRoom(room) {
  const end = performance.now() + 4;
  while (performance.now() < end) {}
  return 80 + (room % 5) * 10;
}

document.querySelector('#go').addEventListener('click', () => {
  const rooms = Number(document.querySelector('#rooms').value);
  let total = 0;
  for (let room = 0; room < rooms; room++) total += priceRoom(room);
  status.textContent = `Total: €${total}`;
});
== file index.html
<label>Rooms <input id="rooms" type="number" value="150" min="1"></label>
<button id="go">Price them</button>
<p id="status" role="status"></p>
<script src="app.js"></script>
== solve app.js
const status = document.querySelector('#status');

// The worker's program, as text. priceRoom stands for real work.
const program = `
  function priceRoom(room) {
    const end = performance.now() + 4;
    while (performance.now() < end) {}
    return 80 + (room % 5) * 10;
  }

  onmessage = (event) => {
    let total = 0;
    for (let room = 0; room < event.data; room++) total += priceRoom(room);
    postMessage(total);
  };
`;

const worker = new Worker(URL.createObjectURL(new Blob([program], { type: 'text/javascript' })));
worker.addEventListener('message', (event) => {
  status.textContent = `Total: €${event.data}`;
});
worker.addEventListener('error', () => {
  status.textContent = 'Pricing failed. Try again.';
});

document.querySelector('#go').addEventListener('click', () => {
  status.textContent = 'Working…';
  worker.postMessage(Number(document.querySelector('#rooms').value));
});
== wrong app.js | putting the loop in a timer, which only starts the freeze a moment later
const status = document.querySelector('#status');

function priceRoom(room) {
  const end = performance.now() + 4;
  while (performance.now() < end) {}
  return 80 + (room % 5) * 10;
}

document.querySelector('#go').addEventListener('click', () => {
  status.textContent = 'Working…';
  setTimeout(() => {
    const rooms = Number(document.querySelector('#rooms').value);
    let total = 0;
    for (let room = 0; room < rooms; room++) total += priceRoom(room);
    status.textContent = `Total: €${total}`;
  });
});
== tests
test('the total is right', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($('#status')).toHaveTextContent('€15000'), { timeout: 6000 });
});
test('the number of rooms is sent each time', async () => {
  await user.clear(screen.getByLabelText('Rooms'));
  await user.type(screen.getByLabelText('Rooms'), '10');
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($('#status')).toHaveTextContent('€1000'), { timeout: 6000 });
});
test('the page stays usable while it works', async () => {
  const later = (fn) => (window.scheduler?.postTask ? scheduler.postTask(fn, { delay: 10, priority: 'user-blocking' }) : setTimeout(fn, 10));
  let last = performance.now(), worst = 0, watching = true;
  const tick = () => { if (!watching) return; const now = performance.now(); worst = Math.max(worst, now - last); last = now; later(tick); };
  later(tick);
  await wait(30);
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect($('#status')).toHaveTextContent('€15000'), { timeout: 6000 });
  await wait(30);
  watching = false;
  expect(worst, 'The page was blocked for too long at a stretch').toBeLessThan(250);
});
== hint
Inside `program`, add `onmessage = (event) => { ... }`. The number of rooms arrives as `event.data`, and `postMessage(total)` sends the answer.
== hint
On the page: `new Worker(URL.createObjectURL(new Blob([program])))`, one `message` listener that writes the total, and a click listener that only posts.
== why
The worker has its own `priceRoom` because it can't reach the page's. A timer doesn't help here: the loop still runs on the main thread, only later.
@end

A worker costs memory and takes a little time to start, and every message is copied. Use one for work that takes long enough to feel, such as parsing a large file, searching thousands of records or processing an image.

## A worker that stands between you and the network

A **service worker** is a second kind of worker. It isn't tied to one page. The browser keeps it installed for your site, and passes it the requests your pages make, so it can answer them itself. That's how a page opens with no connection.

The page asks for it once:

```js
navigator.serviceWorker.register('/sw.js');
```

It only works over HTTPS (and on `localhost` while you develop), because whoever controls this script controls every page it serves. It covers its **scope**: by default the folder the script is in, so `/sw.js` covers the whole site and `/shop/sw.js` covers only addresses under `/shop/`.

Saved responses go in the **Cache API**, a store of request and response pairs that your script fills and empties itself. Nothing in it expires on its own.

```js
// sw.js. Run this on your own machine: previews here can't install service workers.
const VERSION = 'shell-v2';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(['/', '/app.css', '/app.js'])),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== VERSION).map((n) => caches.delete(n))),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((saved) => saved ?? fetch(event.request)),
  );
});
```

In a worker, `self` is the worker's own global object, the place where `window` would be in a page. `event.waitUntil(promise)` tells the browser this step isn't finished until the promise is. `event.respondWith(promise)` says "I'll provide the response".

@rule The life of a service worker
1. **Register.** The browser downloads the script.
2. **Install.** Fill your cache. If the promise given to `waitUntil` fails, this worker is thrown away.
3. **Wait.** If an older worker still controls any open page, the new one does nothing yet.
4. **Activate.** Once no page uses the old one, the new one takes over. Delete old caches here.
5. **Fetch.** It now receives requests from the pages it controls.

A page that was already open before the first worker activated isn't controlled until its next load. `self.skipWaiting()` cancels step 3, and `self.clients.claim()` takes over open pages at once. The browser may stop an idle service worker at any time, so don't keep data in its variables.
@end

@walk text Shipping version two
Rhea has the app open in one tab. Version 1 of the worker controls it. You deploy a changed `sw.js`.
== step
| row Tabs: tab A (version 1)
| row Workers: v1 active
| row Caches: shell-v1
She presses reload. The old worker answers from its cache, so she sees **version 1**. In the background the browser fetches `sw.js` and notices it has changed.
== step
| row Workers: v1 active | v2 waiting
| row Caches: shell-v1 | shell-v2
The new worker installs and fills `shell-v2`. Then it waits, because tab A is still controlled by version 1.
== step
| ask: She reloads again. Which version does she see? :: Version 1 | Version 2 | An error page
Reload. She still sees **version 1**. The browser asks for the new page before it lets go of the old one, so there's never a moment with no page using version 1.
== step
| row Tabs:
| row Workers: v2 active
| row Caches: shell-v2
She closes the tab. Nothing uses version 1 now, so version 2 activates and deletes `shell-v1`.
== step
| row Tabs: tab B (version 2)
She opens the app again and sees **version 2**.
@end

@why Why the new worker waits
Imagine a tab that loaded version 1's HTML an hour ago. If version 2 took over now and deleted the old cache, that tab's next request could get a new script that doesn't fit its old page, or find its file gone. Waiting means one version of the app runs at a time, across all tabs.

The price is that an update can sit unused for days in a tab nobody closes. Many apps show "A new version is ready" and call `skipWaiting` only when the person presses it, then reload.
@end

@order js A site already has a worker, and you deploy a new one. Put what happens in order.
== lines
console.log('the browser sees that sw.js has changed');
console.log('the new worker installs and fills its cache');
console.log('it waits while open tabs still use the old worker');
console.log('the last of those tabs is closed');
console.log('the new worker activates and deletes the old cache');
== extra
console.log('a reload of one tab activates the new worker');
== output
the browser sees that sw.js has changed
the new worker installs and fills its cache
it waits while open tabs still use the old worker
the last of those tabs is closed
the new worker activates and deletes the old cache
== why
Install happens early, while the old worker is still serving, so the new files are ready before they're needed. A reload doesn't end the wait.
@end

## Choosing who answers

Inside the `fetch` listener you decide, for each request, between the cache and the network.

| Strategy | What it does | Good for | What you give up |
|---|---|---|---|
| Cache first | Saved copy if there is one, else network | Files whose name changes when they change, such as `app.9f3a.js` | Never notices a new copy at the same address |
| Network first | Network, saved copy only if the network fails | Data that must be current | As slow as the network |
| Stale while revalidate | Saved copy now, fetch a new one for next time | Things that may be a little old, such as an avatar | This visit can see old content |

@sort Which strategy fits each request?
== buckets
Cache first
Network first
Stale while revalidate
== items
1 `/assets/app.9f3a.js`, renamed on every build | The content at this address never changes, so asking again is wasted.
2 The list of free tables for tonight | An old list leads to double bookings. The saved one is a last resort.
3 A shop's logo, always at `/logo.svg` | Show it at once. If it changed, the next visit gets the new one.
1 A font file with a version in its name | A new version would have a new name.
2 The balance of a gift card | A stale number is worse than a short wait.
3 The list of help articles | Instant matters more than the newest article appearing this very second.
== why
Ask what it costs if the person sees yesterday's copy.
@end

One detail trips everyone. A response's body can be read **once**. If you put a response in the cache and also return it to the page, one of them finds it already used. Store `response.clone()`, a second copy, and return the original.

@code js Write the three strategies
Each function gets an address, a cache and a fetch function. `cache.match(url)` gives a saved response or `undefined`. `cache.put(url, response)` saves one and uses up its body. Save only responses whose `ok` is true. `staleWhileRevalidate` must not wait for the network when it has a copy.
== starter
async function cacheFirst(url, cache, fetch) {
  return fetch(url);
}

async function networkFirst(url, cache, fetch) {
  return fetch(url);
}

async function staleWhileRevalidate(url, cache, fetch) {
  return fetch(url);
}
== solution
async function fetchAndSave(url, cache, fetch) {
  const response = await fetch(url);
  if (response.ok) await cache.put(url, response.clone());
  return response;
}

async function cacheFirst(url, cache, fetch) {
  return (await cache.match(url)) ?? fetchAndSave(url, cache, fetch);
}

async function networkFirst(url, cache, fetch) {
  try {
    return await fetchAndSave(url, cache, fetch);
  } catch (error) {
    const saved = await cache.match(url);
    if (saved) return saved;
    throw error;
  }
}

async function staleWhileRevalidate(url, cache, fetch) {
  const saved = await cache.match(url);
  const fresh = fetchAndSave(url, cache, fetch);
  if (!saved) return fresh;
  fresh.catch(() => {});
  return saved;
}
== tests
const response = (text, ok = true) => {
  let used = false;
  const take = () => { if (used) throw new TypeError("body already used"); };
  return { ok, text() { take(); used = true; return text; }, clone() { take(); return response(text, ok); } };
};
const makeCache = (start = {}) => {
  const data = { ...start };
  return { data, async match(u) { return u in data ? response(data[u]) : undefined; }, async put(u, r) { data[u] = r.text(); } };
};
const net = (text, ok = true) => async () => response(text, ok);
const down = async () => { throw new TypeError("Failed to fetch"); };
const read = async (p) => { try { return (await p).text(); } catch (e) { return e.message; } };
const pause = () => new Promise((r) => setTimeout(r, 20));

let c = makeCache({ "/a": "old" });
check("cache first: a saved copy wins", await read(cacheFirst("/a", c, net("new"))), "old");
c = makeCache();
check("cache first: a miss goes to the network", await read(cacheFirst("/a", c, net("new"))), "new");
check("cache first: and is saved", c.data["/a"], "new");

c = makeCache({ "/a": "old" });
check("network first: the network wins", await read(networkFirst("/a", c, net("new"))), "new");
check("network first: and updates the copy", c.data["/a"], "new");
check("network first: offline uses the copy", await read(networkFirst("/a", c, down)), "new");
check("network first: offline with no copy fails", await read(networkFirst("/b", c, down)), "Failed to fetch");
await read(networkFirst("/a", c, net("Server error", false)));
check("a failed response is not saved", c.data["/a"], "new");

c = makeCache({ "/a": "old" });
const slow = () => new Promise((r) => setTimeout(() => r(response("new")), 10));
let done = false;
const first = read(staleWhileRevalidate("/a", c, () => slow().then((r) => { done = true; return r; })));
check("stale while revalidate: the old copy at once", await first, "old");
check("stale while revalidate: without waiting for the network", done, false);
await pause();
check("stale while revalidate: the copy is updated afterwards", c.data["/a"], "new");
check("stale while revalidate: offline still answers", await read(staleWhileRevalidate("/a", c, down)), "new");
check("stale while revalidate: a miss waits for the network", await read(staleWhileRevalidate("/b", c, net("b"))), "b");
== wrong
async function fetchAndSave(url, cache, fetch) {
  const response = await fetch(url);
  if (response.ok) await cache.put(url, response);
  return response;
}
async function cacheFirst(url, cache, fetch) {
  return (await cache.match(url)) ?? fetchAndSave(url, cache, fetch);
}
async function networkFirst(url, cache, fetch) {
  try { return await fetchAndSave(url, cache, fetch); } catch (error) {
    const saved = await cache.match(url);
    if (saved) return saved;
    throw error;
  }
}
async function staleWhileRevalidate(url, cache, fetch) {
  const saved = await cache.match(url);
  const fresh = fetchAndSave(url, cache, fetch);
  if (!saved) return fresh;
  fresh.catch(() => {});
  return saved;
}
== hint
All three need "fetch, save a clone if `ok`, return the original". Write that once.
== hint
`networkFirst` is a `try` around the fetch, with the cache in the `catch`. If there's no copy either, throw the error again.
== hint
For the last one, start the fetch and **don't** `await` it when there's a copy. Add `.catch(() => {})` so an offline failure is handled.
== why
These three functions are most of what a service worker does. In a real one you'd call them from the `fetch` listener inside `respondWith`, and pass the background update to `event.waitUntil` so the browser doesn't stop the worker half way.
@end

## Changes made offline

Reading from a cache is half of working offline. When someone **saves** something with no connection, keep it in a queue (in IndexedDB, so it survives a closed tab) and send it later. This queue is often called an **outbox**.

Sending later has a trap. A request can reach the server while the answer gets lost on the way back, so you'll send it again. Give every change a **key** when it's created, send the key each time, and have the server ignore a key it has already handled.

@code js An outbox that never sends twice
Finish `createOutbox(send)`. `send(entry)` resolves to `{ status }` or rejects when there's no network. `flush()` sends the waiting entries in order. On 2xx remove the entry. On a rejection, a 5xx or a 429 (too many requests), stop and keep it for next time. On any other 4xx, move its key to `rejected`, since repeating it can't help. Calling `flush()` while it's already running must not send anything twice.
== starter
function createOutbox(send) {
  const waiting = [];
  const rejected = [];
  return {
    add(key, body) {
      waiting.push({ key, body });
    },
    async flush() {
      // send what is waiting
    },
    waiting: () => waiting.map((entry) => entry.key),
    rejected: () => [...rejected],
  };
}
== solution
function createOutbox(send) {
  const waiting = [];
  const rejected = [];
  let running = null;

  async function run() {
    while (waiting.length) {
      const entry = waiting[0];
      let status;
      try {
        ({ status } = await send(entry));
      } catch {
        return;
      }
      if (status >= 500 || status === 429) return;
      if (status >= 400) rejected.push(entry.key);
      waiting.shift();
    }
  }

  return {
    add(key, body) {
      waiting.push({ key, body });
    },
    flush() {
      running ??= run().finally(() => { running = null; });
      return running;
    },
    waiting: () => waiting.map((entry) => entry.key),
    rejected: () => [...rejected],
  };
}
== tests
const server = (answers) => {
  const sent = [];
  const send = async (entry) => {
    sent.push(entry.key);
    await new Promise((r) => setTimeout(r, 5));
    const a = answers.shift() ?? 201;
    if (a === "offline") throw new TypeError("Failed to fetch");
    return { status: a };
  };
  return { sent, send };
};
const fill = (box) => { box.add("k1", "a"); box.add("k2", "b"); box.add("k3", "c"); return box; };

let s = server([]);
let box = fill(createOutbox(s.send));
await box.flush();
check("everything is sent in order", s.sent, ["k1", "k2", "k3"]);
check("and removed", box.waiting(), []);

s = server([201, "offline"]);
box = fill(createOutbox(s.send));
await box.flush();
check("offline: the unsent entries stay", box.waiting(), ["k2", "k3"]);
check("offline: nothing after the failure was tried", s.sent, ["k1", "k2"]);
await box.flush();
check("the next flush sends the same key again", s.sent, ["k1", "k2", "k2", "k3"]);

s = server([503]);
box = fill(createOutbox(s.send));
await box.flush();
check("a server error keeps the entry", box.waiting(), ["k1", "k2", "k3"]);
s = server([429]);
box = fill(createOutbox(s.send));
await box.flush();
check("429 keeps it too", box.waiting(), ["k1", "k2", "k3"]);

s = server([422]);
box = fill(createOutbox(s.send));
await box.flush();
check("a refused entry doesn't block the rest", box.waiting(), []);
check("and is reported", box.rejected(), ["k1"]);

s = server([]);
box = fill(createOutbox(s.send));
await Promise.all([box.flush(), box.flush()]);
check("two flushes at once send each entry once", s.sent, ["k1", "k2", "k3"]);
box.add("k4", "d");
await box.flush();
check("it still works afterwards", s.sent, ["k1", "k2", "k3", "k4"]);
== wrong
function createOutbox(send) {
  const waiting = [];
  const rejected = [];
  let running = null;
  async function run() {
    while (waiting.length) {
      const entry = waiting.shift();
      let status;
      try { ({ status } = await send(entry)); } catch { return; }
      if (status >= 500 || status === 429) return;
      if (status >= 400) rejected.push(entry.key);
    }
  }
  return {
    add(key, body) { waiting.push({ key, body }); },
    flush() { running ??= run().finally(() => { running = null; }); return running; },
    waiting: () => waiting.map((e) => e.key),
    rejected: () => [...rejected],
  };
}
== wrong
function createOutbox(send) {
  const waiting = [];
  const rejected = [];
  return {
    add(key, body) { waiting.push({ key, body }); },
    async flush() {
      while (waiting.length) {
        const entry = waiting[0];
        let status;
        try { ({ status } = await send(entry)); } catch { return; }
        if (status >= 500 || status === 429) return;
        if (status >= 400) rejected.push(entry.key);
        const i = waiting.indexOf(entry);
        if (i >= 0) waiting.splice(i, 1);
      }
    },
    waiting: () => waiting.map((e) => e.key),
    rejected: () => [...rejected],
  };
}
== hint
Look at `waiting[0]` while you send it. Remove it only after you know what happened.
== hint
For the double call, keep the promise of the run in progress in a variable. `flush` returns it if it exists, and starts a run if it doesn't.
== hint
When the run ends, set that variable back to `null`: `run().finally(() => { running = null; })`.
== why
Removing before sending loses the change when the network drops. The shared promise stops a second caller (say the `online` event and a timer firing together) from sending the same entry while it's still in the air. The key protects you from the case the page can't see: it arrived, but the answer didn't.
@end

@deep Other details
`new Worker(url, { type: 'module' })` lets the worker use `import`. A **shared worker** can be used by several tabs of one site.

Writing a good service worker by hand takes care, especially the list of files to precache, which changes on every build. Libraries such as Workbox generate that list for you.

The browser's `online` event only says the device has some connection. It doesn't promise your server can be reached, so an outbox should still expect failures.
@end

@ask
? Can a worker change the page if I send it the element?
No. An element can't be cloned, so `postMessage` throws. The worker sends back data, and the page draws it. One exception in spirit: a canvas can hand its drawing surface to a worker with `transferControlToOffscreen`.
? Do async functions already run on another thread?
No. `await` lets other work take turns on the same thread. Waiting for a server costs the page nothing, but a long calculation inside an `async` function still blocks.
? How do I get rid of a service worker that's misbehaving?
In developer tools, the Application panel can unregister it. For your visitors, deploy a new `sw.js` with no `fetch` listener that deletes the caches. Don't delete the file and hope.
@end

@card What can't a Web Worker touch? :: The page: no <code>document</code>, no <code>window</code>, none of your variables. It talks through messages, which are copied.
@card Why doesn't a reload activate a waiting service worker? :: The old page is still using the old worker while the new one is requested. All its pages have to close, or the worker calls <code>skipWaiting</code>.
@card Why give each offline change a key? :: It may be sent twice when an answer gets lost, and the key lets the server apply it once.
