---
title: Putting it on the internet
goal: Choose where an app runs, and get it there with its secrets safe.
min: 16
needs: work/shipping, work/http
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
- **Serverless functions** run your code when a request arrives. The provider adds and removes copies, and you don't keep anything in memory between requests.
- **A container platform** keeps your container running. You met containers in [Containers, CI and releases](#/learn/work/shipping).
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

## A name and a lock

**DNS** turns a name into an address. An `A` record points a name at an IP address. A `CNAME` record says "this name is another name for that one". **HTTPS** encrypts the traffic, and a certificate proves the server really answers for that name. Many hosts fetch and renew certificates for you.

@quiz Your host gives you `cafe.hosting.example`. You want `order.cafe.example` to show it. What do you add?
+ A `CNAME` record for `order` pointing at `cafe.hosting.example` | Right. If the host moves to a new IP address, you change nothing. Allow some time: DNS answers are cached.
- An `A` record for `order` containing `cafe.hosting.example` | An `A` record holds an IP address, not a name.
- A redirect in your app's code | A visitor has to reach your app before it can redirect them.

@end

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

## One build, several environments

An **environment** is one running setup: your laptop, a **staging** copy for checking, and **production**, which real people use. The code is the same in all of them. What differs is **configuration**, passed in as environment variables. Some of it, such as passwords and keys, is **secret**. In [Starting a project](#/learn/ship/starting-a-project) you kept those in `.env`, out of git. On a server you type them into the host's settings or a secret store.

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

## A Dockerfile, line by line

```
FROM node:26-slim AS build            # an image with Node, used only for building
WORKDIR /app                          # work in this folder
COPY package.json package-lock.json ./
RUN npm ci                            # install, including build tools
COPY . .                              # now the source
RUN npm run build                     # writes dist/

FROM node:26-slim                     # start again, clean
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev                 # only what's needed to run
COPY --from=build /app/dist ./dist    # take the result, leave the tools
USER node                             # don't run as the administrator
EXPOSE 3000                           # a note: the app listens here
CMD ["node", "dist/server.js"]        # what a new container runs
```

A `.dockerignore` file keeps `.env` and `node_modules` out of `COPY . .`.

@spot dockerfile A colleague adds one line "to save configuring the server". Which is it?
== code
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./  ~~ Copied first so the install is cached.
RUN npm ci --omit=dev
COPY dist ./dist
ENV DATABASE_URL=postgres://cafe:s3cret@db/orders #!!
ENV NODE_ENV=production  ~~ Not a secret, and the same wherever the image runs live.
USER node  ~~ A good habit: less power if someone breaks in.
CMD ["node", "dist/server.js"]
== why
The password is now inside the image, readable by anyone who can download it, and staging would use the production database. Pass it in when the container starts.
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

@ask
? Do I need staging?
For anything people rely on, yes, or a preview copy per pull request, which many hosts offer. Keep its data fake or scrubbed of personal details.
? Can the browser code read my environment variables?
Anything built into the page is public, whatever the variable is called. Keep secrets in code that runs on the server.
? A secret ended up in git. Is deleting it enough?
No. It's still in the history. Replace the key first, then tidy up.
@end

@card What should differ between staging and production? :: Configuration and data. The code and the build should be the same.
@card Why should a server check its settings when it starts? :: A missing value then fails the deploy, not a customer's request later.
@card What's the difference between an A record and a CNAME? :: An A record points a name at an IP address. A CNAME points a name at another name.
