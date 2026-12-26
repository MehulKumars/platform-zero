---
title: Putting it on the internet
goal: Host an app under a name with TLS, safe settings and a backup you can restore.
min: 20
v: 2
needs: ship/infrastructure, work/dns
---
A café has an ordering page that works beautifully on Meera's laptop, at `http://localhost:3000`. She sends that address to the owner.

@flow Where the owner's request goes
== between Meera's laptop | The owner's phone
== steps
1 . runs the app on port 3000
2 . is told to open `localhost:3000`
2 > 2 asks itself
2 . finds nothing there
@end

@quiz What does the owner see?
- The ordering page, as long as they're on the same Wi-Fi | `localhost` doesn't mean Meera's laptop to anyone else.
- The ordering page, a bit slowly | Nothing reaches the laptop at all.
+ Nothing, because `localhost` means the owner's own computer | Right. The app has to run on a machine that's always on and reachable, under a name that leads there.

@end
**Deploying** is building your code into something runnable and putting it on a machine that's always on. A **build** turns what you wrote into what runs: **TypeScript** (JavaScript with types) becomes plain JavaScript, many files become a few small ones.

@word ~build, builds :: The step that turns your source files into what actually runs, or the result of that step.

## Four places to run it

@pic Down the list, more control and more chores
<svg viewBox="0 0 460 250">
  <rect class="main" x="10" y="10" width="300" height="46" rx="8"/><text x="160" y="39">static hosting</text>
  <rect class="box" x="10" y="70" width="300" height="46" rx="8"/><text x="160" y="99">serverless function</text>
  <rect class="box" x="10" y="130" width="300" height="46" rx="8"/><text x="160" y="159">container platform</text>
  <rect class="box" x="10" y="190" width="300" height="46" rx="8"/><text x="160" y="219">virtual machine</text>
  <path d="M340 20v190"/><path class="solid" d="M332 210l8 14 8-14z"/>
  <text x="396" y="100">more</text><text x="396" y="124">control,</text><text x="396" y="148">more work</text>
</svg>
== alt
Four ways to host, from static hosting at the top to a virtual machine at the bottom. Going down gives more control and more work.
@end

- **Static hosting** serves finished files. No code of yours runs on the server.
- **Serverless functions** run your code when a request arrives. The provider adds and removes copies of it.
- **A container platform** keeps containers of your [image](#/learn/ship/containers) running, and replaces one that stops being healthy.
- **A virtual machine** is a whole rented computer. Updates, restarts and security are your job.

@word ~serverless :: Hosting where the provider runs your code only when a request arrives, and decides how many copies exist.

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
Each step down that list gives you more control and more chores.

With static hosting you can't run anything, and there's also no server of yours to patch, restart or fill up. With a virtual machine you can install whatever you like, and at night you're the person who notices it has run out of disk.

Providers sell the steps in between because most apps need only a little control, and every chore you hand over is one you can't forget.
@end
### Serverless forgets

A variable at the top of your file lives in **one copy** of the function. The provider may run several copies at once, and may throw any of them away when traffic drops.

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

[DNS](#/learn/work/dns) turns a name into an address. An `A` record points a name at an IP address. A `CNAME` record says "this name is another name for that one".

@flow From a name to an address
== between Phone | DNS
== steps
1 > 2 where is `order.cafe.example`?
2 > 1 that's `cafe.hosting.example`
2 > 1 and that one is 198.51.100.4
== note
When your host changes its address, you change nothing.
@end

### Answers are remembered

Each answer carries a **TTL** (**time to live**): the seconds a resolver, the machine that looks names up for you, may keep reusing it. So after a move, some visitors can still be sent to the old host.

@pic A one day TTL outlives your change
<svg viewBox="0 0 460 130">
  <path d="M15 70h430"/>
  <circle class="solid" cx="60" cy="70" r="7"/><text x="60" y="40">asked</text><text class="soft" x="60" y="100">Fri 15:00</text>
  <circle class="solid" cx="210" cy="70" r="7"/><text x="210" y="40">you move</text><text class="soft" x="210" y="100">Sat 10:00</text>
  <circle class="solid" cx="390" cy="70" r="7"/><text x="390" y="40">asks again</text><text class="soft" x="390" y="100">Sat 15:00</text>
  <rect class="bad" x="215" y="62" width="168" height="16"/>
  <text x="300" y="122">still the old address</text>
</svg>
== alt
A resolver asks on Friday, you move the site on Saturday morning, and it only asks again on Saturday afternoon. In between it sends people to the old host.
@end

@word TTL :: Time to live: how many seconds a DNS answer may be reused before asking again.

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
## The way in: TLS and a proxy

**HTTPS** is HTTP sent over **TLS**, which encrypts the connection. The server proves who it is with a **certificate**: a file saying "this key belongs to `order.cafe.example`", signed by a certificate authority that browsers already trust.

@pic A reverse proxy stands in front of your app
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="45" width="90" height="60" rx="10"/><text x="55" y="81">phone</text>
  <path d="M100 75h70"/><text class="soft" x="135" y="30">encrypted</text>
  <rect class="mark" x="170" y="45" width="130" height="60" rx="10"/><text x="235" y="70">proxy</text><text class="soft" x="235" y="92">certificate</text>
  <path d="M300 75h50"/><text class="soft" x="325" y="30">plain</text>
  <rect class="main" x="350" y="45" width="100" height="60" rx="10"/><text x="400" y="81">your app</text>
  <text class="soft" x="290" y="136">inside the provider's network</text>
</svg>
== alt
The phone talks to the proxy over an encrypted connection. The proxy passes the request on to your app inside the provider's network.
@end

Your app usually doesn't handle certificates itself. A **reverse proxy** receives every request from outside and passes it to your app. It does the decrypting, called **TLS termination**. A managed platform has one already. On a virtual machine you install one, such as Caddy or nginx.

@word reverse proxy :: A server in front of your app that receives outside requests and passes them on.
@word certificate, certificates :: A signed file that proves a server is the one for a given domain name.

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
Certificates expire on purpose, so a stolen key stops being useful. Since 15 March 2026 a public certificate may last at most 200 days, and the limit drops to 100 days in March 2027 and 47 in March 2029.

Let's Encrypt, a free certificate authority, issues them for 90 days and is shortening that. Your host or proxy renews them by itself. Have something warn you anyway if one is close to its end.

@deep What the proxy does besides TLS
One proxy can serve many apps on one machine, choosing by the name in the request. With several copies of an app it shares requests between them and stops sending to a copy that fails its health check, and then it's usually called a **load balancer**. It can also compress responses and cache files.

Because your app now sees every request coming from the proxy, the visitor's address arrives in a header. Anyone can send that header themselves, so trust it only when your own proxy set it.
@end
## Settings and the first deploy

The same build runs in every [environment](#/learn/ship/infrastructure). What differs is **configuration**, passed in as environment variables. Secrets, such as the database password, go into the host's settings or a secret store, never into the image or the repository.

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
### The order matters

@flow A first deploy
== between You | The host | The database
== steps
1 > 3 create it, and get its address
1 > 2 set the settings
2 > 3 run the migration, once
2 . starts the app, then checks its health
1 . points the name at it
@end

A **migration**, the script that changes the database's tables, runs **once, as its own step**, before the new code takes traffic. If every copy ran it while starting, two could run it at once. Then a **health check** asks the new version whether it can do its work, and only then does it get visitors.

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
## Backups and the bill

A database host can take a backup every night and you can still lose everything. The job may have been failing for weeks, or nobody may know the steps. So **restore one**, into a separate empty database, on a schedule, and write down how long it took.

@pic What a restore gives back, and what it loses
<svg viewBox="0 0 460 140">
  <path d="M15 70h430"/>
  <circle class="solid" cx="60" cy="70" r="8"/><text x="60" y="40">backup</text>
  <circle class="bad" cx="270" cy="70" r="9"/><text x="270" y="40">damage</text>
  <circle class="solid" cx="420" cy="70" r="8"/><text x="420" y="40">now</text>
  <rect class="mark" x="72" y="90" width="340" height="40" rx="8"/><text x="242" y="116">orders missing after a restore</text>
</svg>
== alt
A backup, then damage, then now. Everything saved between the backup and now is missing from the restored copy.
@end

A copy taken **after** the damage contains the damage too.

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
### What it costs

Bills grow from a few things: time a machine is on, requests, data sent out, and the database with its storage. Paying per request is cheap while you're quiet and can pass a fixed monthly price when you're busy. Check the real price list, and set a spending alert on the first day.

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
