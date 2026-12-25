---
title: Putting it on the internet
goal: Host an app under a name with TLS, safe settings and a backup you can restore.
min: 25
needs: ship/infrastructure, work/dns
---
A café has an ordering page that works beautifully on Meera's laptop, at `http://localhost:3000`. She sends that address to the owner.

@quiz What does the owner see?
- The ordering page, as long as they're on the same Wi-Fi | `localhost` doesn't mean Meera's laptop to anyone else.
- The ordering page, a bit slowly | Nothing reaches the laptop at all.
+ Nothing, because `localhost` means the owner's own computer | Right. The app has to run on a machine that's always on and reachable, under a name that leads there.

@end

**Deploying** is building your code into something runnable and putting it on that machine. A **build** turns what you wrote into what runs: TypeScript becomes JavaScript, many files become a few small ones.

## Four places to run it

- **Static hosting** serves finished files. No code of yours runs on the server.
- **Serverless functions** run your code when a request arrives. The provider adds and removes copies of it.
- **A container platform** takes your [image](#/learn/ship/containers), keeps containers of it running, and replaces one that stops being healthy.
- **A virtual machine** is a whole rented computer. Updates, restarts and security are your job.

@sort Pick the least work that does the job.
== buckets
Static hosting
Serverless function
Container platform
Virtual machine
== items
1 A menu page that changes once a week | It's files. Nothing needs to run.
2 A contact form that's sent five times a day | Code that runs for a second, a few times a day, needn't stay switched on.
3 An API that holds a live connection open to every kitchen screen | A long-running process that stays connected fits a running container.
4 An old label-printing program that needs a particular operating system setup | You need control of the whole machine.
1 The documentation for your library | Prebuilt pages again.
== why
Start at the top of the list and move down only when something forces you. Each step down gives more control and more chores.
@end

@why Why there's more than one kind
Each step down that list gives you more control and more chores. With static hosting you can't run anything, and there's also no server of yours to patch, restart or fill up. With a virtual machine you can install whatever you like, and at night you're the person who notices it has run out of disk. Providers sell the steps in between because most apps need only a little control, and every chore you hand over is one you can't forget.
@end

Serverless has a catch that surprises people. A variable at the top of your file lives in **one copy** of the function. The provider may run several copies at once, and may throw any of them away when traffic drops.

@predict js A model of a visitor counter. Each call of startCopy stands for the provider starting a new copy. What does it print?
const startCopy = () => {
  let visits = 0;
  return () => ++visits;
};
const copyA = startCopy();
const copyB = startCopy();
console.log(copyA(), copyA(), copyB());
console.log(startCopy()());
== options
1 2 1\n1
1 2 3\n4
1 1 1\n1
== output
1 2 1
1
== why
Each copy counts alone, and a new copy starts from 0. The first line records three visits, and no variable anywhere says 3. Anything that must be remembered goes in a database or another shared store. That's true for containers too, as soon as you run two of them or replace one.
@end

## A name that leads there

[DNS](#/learn/work/dns) turns a name into an address. An `A` record points a name at an IP address, and a `CNAME` record says "this name is another name for that one". A host usually gives you a name of its own, such as `cafe.hosting.example`, and you point your name at it with a `CNAME`. When the host changes its IP address, you change nothing.

@code js Follow the records
`lookup(records, name)` finds the IP address for a name. `records` maps a name to `{ type: "A", value: ip }` or `{ type: "CNAME", value: otherName }`. Follow `CNAME`s until you reach an `A` record. Return `null` if a name is missing or the names go in a circle.
== starter
function lookup(records, name) {
  return records[name].value;
}
== solution
function lookup(records, name) {
  const seen = new Set();
  while (!seen.has(name)) {
    seen.add(name);
    const record = records[name];
    if (!record) return null;
    if (record.type === 'A') return record.value;
    name = record.value;
  }
  return null;
}
== tests
const records = {
  "cafe.example": { type: "A", value: "203.0.113.7" },
  "order.cafe.example": { type: "CNAME", value: "cafe.hosting.example" },
  "cafe.hosting.example": { type: "CNAME", value: "edge.hosting.example" },
  "edge.hosting.example": { type: "A", value: "198.51.100.4" },
  "old.cafe.example": { type: "CNAME", value: "gone.hosting.example" },
  "a.example": { type: "CNAME", value: "b.example" },
  "b.example": { type: "CNAME", value: "a.example" },
};
check("an A record answers directly", lookup(records, "cafe.example"), "203.0.113.7");
check("follows a chain of names", lookup(records, "order.cafe.example"), "198.51.100.4");
check("a name that doesn't exist", lookup(records, "menu.cafe.example"), null);
check("a CNAME pointing at nothing", lookup(records, "old.cafe.example"), null);
check("a circle ends", lookup(records, "a.example"), null);
== wrong
function lookup(records, name) {
  let record = records[name];
  if (record && record.type === 'CNAME') record = records[record.value];
  return record ? record.value : null;
}
== hint
Loop: look up the record, and if it's a `CNAME`, carry on with its value as the new name.
== hint
Keep a `Set` of names you've already visited, so a circle can't run forever.
== why
A `CNAME` pointing at a service you've stopped using is worth deleting. If someone else can claim that name, your address leads to their page.
@end

Records are cached. Each answer carries a **TTL** (time to live), the number of seconds a resolver may keep using it before asking again. When you move an app to a new host, resolvers that asked yesterday can still be holding yesterday's answer.

@rule Moving a name to a new host
1. Look up the record's current TTL. Say it's 86400 seconds, which is one day.
2. At least that long before the move, lower the TTL to something short, such as 300 seconds. Copies cached under the old TTL now have time to run out.
3. Keep the old host running, and change the record.
4. Wait until traffic to the old host stops. Then switch it off and raise the TTL again.
@end

@quiz The TTL is 86400 seconds. You'll move the café's site on Saturday at 10:00, and want nobody sent to the old host after about 10:05. When do you lower the TTL to 300?
- Saturday at 09:55 | A resolver that asked at 09:00 was told to keep the answer for a whole day. It won't come back to hear about your new TTL until Sunday.
+ By Friday at 10:00 | Right. Every copy with a one-day lifetime has run out by Saturday at 10:00, and every newer copy lasts five minutes.
- Saturday at 10:00, in the same edit as the new address | The new TTL only reaches resolvers that ask again, and the ones holding the old answer aren't asking.
@end

## TLS and the reverse proxy

**HTTPS** is HTTP sent over **TLS**, which encrypts the connection. The server proves who it is with a **certificate**: a file saying "this key belongs to `order.cafe.example`", signed by a company that browsers already trust, called a certificate authority.

Your app usually doesn't handle any of that itself. In front of it sits a **reverse proxy**, a server that receives every request from outside and passes it on to your app. It holds the certificate and does the decrypting, which is called **TLS termination**. On a managed platform the proxy is already there. On a virtual machine you install one, such as Caddy or nginx.

@walk http One request, from the typed name to your code
Meera's phone asks for the ordering page.
== code
https://order.cafe.example/menu
DNS:    order.cafe.example -> CNAME -> ... -> A 198.51.100.4
TLS:    the proxy shows its certificate, both sides agree keys
GET /menu  (encrypted, phone to proxy)
GET /menu  (proxy to your app, port 3000)
200 OK     (back the same way)
== step 2
| row Path: phone
The phone has a name and needs an address. It asks a resolver, which follows the records until it reaches an `A` record.
== step 3
| row Path: phone | proxy
| ask: Who has to hold the certificate for this to work? :: The proxy, because the phone's connection ends there | Your app, because it wrote the page | The DNS server
The phone connects to that address and checks the certificate against the name it typed. A wrong name or a date in the past, and the browser shows a warning page.
== step 4
| row Path: phone | proxy
The request travels encrypted. Someone on the same café Wi-Fi sees that the phone is talking to the server, and can't read what it says.
== step 5
| row Path: phone | proxy | app
The proxy decrypts and forwards the request to your process, often as plain HTTP inside the provider's private network or on the same machine. It adds headers such as `X-Forwarded-For`, so your app can still tell who asked.
== step 6
| row Path: phone | proxy | app
The response goes back through the proxy, which encrypts it. Your app listened on port 3000 the whole time and never saw a certificate.
@end

Certificates expire, on purpose, so a stolen key stops being useful. Since 15 March 2026 a public certificate may last at most 200 days, and the limit drops to 100 days in March 2027 and 47 in March 2029. Let's Encrypt, a free certificate authority, issues them for 90 days and is shortening that. Nobody should renew these by hand: your host or your proxy does it automatically, and you should still have something that warns you if a certificate is close to its end.

## Settings

The same build runs in every [environment](#/learn/ship/infrastructure). What differs is **configuration**, passed in as environment variables, and some of it, such as the database password, is secret. On a server you type secrets into the host's settings or a secret store, never into the image or the repository.

@code js Fail at start, not at midnight
`loadConfig(env)` reads the variables. `DATABASE_URL` is required. `PORT` defaults to 3000 and must be a whole number from 1 to 65535. `SEND_EMAILS` is on only when it's the text `"true"`. Return `{ databaseUrl, port, sendEmails }`, or throw an error naming the bad variable.
== starter
function loadConfig(env) {
  return {
    databaseUrl: env.DATABASE_URL,
    port: env.PORT || 3000,
    sendEmails: Boolean(env.SEND_EMAILS),
  };
}
== solution
function loadConfig(env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT is not a valid port');
  return { databaseUrl: env.DATABASE_URL, port, sendEmails: env.SEND_EMAILS === 'true' };
}
== tests
const db = { DATABASE_URL: 'postgres://x' };
const problem = (env) => { try { loadConfig(env); return 'no error'; } catch (e) { return e.message; } };
check("a full set", loadConfig({ ...db, PORT: "8080", SEND_EMAILS: "true" }), { databaseUrl: "postgres://x", port: 8080, sendEmails: true });
check("defaults", loadConfig(db), { databaseUrl: "postgres://x", port: 3000, sendEmails: false });
check("the text false means off", loadConfig({ ...db, SEND_EMAILS: "false" }).sendEmails, false);
check("a missing database is named", problem({}).includes("DATABASE_URL"), true);
check("a port that isn't a number", problem({ ...db, PORT: "abc" }).includes("PORT"), true);
check("a port out of range", problem({ ...db, PORT: "70000" }).includes("PORT"), true);
== wrong
function loadConfig(env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  return { databaseUrl: env.DATABASE_URL, port: Number(env.PORT) || 3000, sendEmails: Boolean(env.SEND_EMAILS) };
}
== hint
Every environment variable is text. What is `Boolean("false")`?
== hint
`Number("abc")` gives `NaN`. `Number.isInteger` rejects it.
== why
A server that refuses to start is noticed during the deploy. One that starts without its settings fails later, in front of a customer.
@end

## The order of a deploy

Two steps are often left out. A **migration**, the script that changes the database's tables, runs **once, as its own step**, before the new code takes traffic. If each copy of the app ran it while starting, two copies could run it at the same moment, and a failed one would leave you with a half-started app. After the new version starts, a **health check** asks it whether it can do its work, and only then does it get visitors.

@order js Put the first deploy of the café's app in order
== lines
console.log("create the production database");
console.log("set DATABASE_URL and the other settings on the host");
console.log("run the migration, once");
console.log("start the app from the build that passed the checks");
console.log("call the health check on the host's own address");
console.log("point order.cafe.example at the host");
== extra
console.log("let each copy migrate as it starts");
console.log("copy the laptop's .env file into the image");
== output
create the production database
set DATABASE_URL and the other settings on the host
run the migration, once
start the app from the build that passed the checks
call the health check on the host's own address
point order.cafe.example at the host
== why
Each step needs the one before it: the address of the database comes from creating it, the migration needs that address, and the app needs its tables. The name is pointed last, so nobody is sent to something that hasn't answered yet.
@end

## A backup is a guess until you restore it

A database host can take a backup every night and you can still lose everything. The job may have been failing for weeks, the file may be missing a table, or nobody may know the steps. So **restore one**, into a separate empty database, on a schedule, and write down how long it took.

A backup also limits what you get back. Restoring last night's copy removes every order saved since. And a copy taken **after** the damage contains the damage.

@code js Pick the backup to restore
`pickBackup(backups, damagedAt, now)` gets backups as `{ id, takenAt, finished }`, in no particular order. Times are hours counted from the same start. A usable backup finished, and was taken before the damage. Choose the newest usable one and return `{ id, hoursAtRisk }`, where `hoursAtRisk` is how far back in time restoring it takes you from `now`. Return `null` if none is usable.
== starter
function pickBackup(backups, damagedAt, now) {
  const newest = backups[backups.length - 1];
  return { id: newest.id, hoursAtRisk: now - newest.takenAt };
}
== solution
function pickBackup(backups, damagedAt, now) {
  let best = null;
  for (const b of backups) {
    if (!b.finished || b.takenAt >= damagedAt) continue;
    if (!best || b.takenAt > best.takenAt) best = b;
  }
  return best ? { id: best.id, hoursAtRisk: now - best.takenAt } : null;
}
== tests
const backups = [
  { id: "tue", takenAt: 26, finished: true },
  { id: "mon", takenAt: 2, finished: true },
  { id: "thu", takenAt: 74, finished: true },
  { id: "wed", takenAt: 50, finished: false },
];
check("skips the damaged and the unfinished", pickBackup(backups, 60, 80), { id: "tue", hoursAtRisk: 54 });
check("takes the newest when all of it is before the damage", pickBackup(backups, 90, 91), { id: "thu", hoursAtRisk: 17 });
check("a copy taken in the same hour as the damage isn't trusted", pickBackup(backups, 26, 30), { id: "mon", hoursAtRisk: 28 });
check("nothing usable", pickBackup(backups, 1, 5), null);
== wrong
function pickBackup(backups, damagedAt, now) {
  const usable = backups.filter((b) => b.finished).sort((a, b) => b.takenAt - a.takenAt);
  return usable.length ? { id: usable[0].id, hoursAtRisk: now - usable[0].takenAt } : null;
}
== wrong
function pickBackup(backups, damagedAt, now) {
  const usable = backups.filter((b) => b.finished && b.takenAt < damagedAt).sort((a, b) => b.takenAt - a.takenAt);
  return usable.length ? { id: usable[0].id, hoursAtRisk: damagedAt - usable[0].takenAt } : null;
}
== hint
Filter first, then look for the largest `takenAt`. The list isn't sorted.
== hint
`hoursAtRisk` is counted from `now`, not from the damage: everything saved after the backup is missing from it.
== why
Orders saved between the backup and now aren't in the restored copy, including the good ones saved after the damage. That's why teams often restore beside the live database and copy the lost rows back, instead of overwriting it.
@end

## What it costs

Bills grow from a few things: time a machine is on, requests, data sent out, and the database with its storage.

@predict js These prices are invented. Which is cheaper at each traffic level?
const serverless = (requests) => (requests / 1_000_000) * 2; // 2 per million requests
const server = 20; // per month, busy or idle
for (const requests of [100_000, 100_000_000]) {
  console.log(serverless(requests) < server ? 'serverless' : 'server');
}
== options
serverless\nserver
server\nserverless
serverless\nserverless
== output
serverless
server
== why
Paying per request is cheap when you're quiet and can pass a fixed price when you're busy. Check the real price list, and set a spending alert on the first day.
@end

@deep What the proxy does besides TLS
One proxy can serve many apps on one machine, choosing by the name in the request. With several copies of an app it shares requests between them and stops sending to a copy that fails its health check, and then it's usually called a **load balancer**. It can also compress responses and cache files.

Because your app now sees every request coming from the proxy, the visitor's address arrives in a header. Anyone can send that header themselves, so trust it only when your own proxy set it.
@end

@ask
? Do I need staging?
For anything people rely on, yes, or a preview copy per pull request, which many hosts offer. Keep its data fake or scrubbed of personal details.
? Can the browser code read my environment variables?
Anything built into the page is public, whatever the variable is called. Keep secrets in code that runs on the server.
? A secret ended up in git. Is deleting it enough?
No. It's still in the history. Replace the key first, then tidy up.
@end

@card What is TLS termination? :: The reverse proxy holds the certificate and decrypts, then passes the request on to your app.
@card Before moving a name to a new host, what do you do about its TTL? :: Lower it at least one old TTL ahead, so long-lived cached answers have run out by the move.
@card When do you know a backup works? :: When you've restored it and checked the data.
@card Why does a migration run as its own step? :: So it runs once, and a failure stops the release before new code takes traffic.
