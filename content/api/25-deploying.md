---
title: Containers and deploying
goal: Package a service into an image and release new versions without dropping requests.
min: 20
v: 2
needs: api/structure, api/errors-logs, api/schema-changes
---
A food bank's volunteer rota runs well on Sofia's laptop. On the rented server it crashes at start. The server has an older Node, one package was never installed and a setting exists only in Sofia's shell.

@pic Three differences between two machines
<svg viewBox="0 0 460 170">
  <text class="soft" x="115" y="20">Sofia's laptop</text>
  <text class="soft" x="345" y="20">the server</text>
  <rect class="good" x="30" y="34" width="170" height="36" rx="6"/>
  <text x="115" y="57">new Node</text>
  <rect class="bad" x="260" y="34" width="170" height="36" rx="6"/>
  <text x="345" y="57">old Node</text>
  <rect class="good" x="30" y="78" width="170" height="36" rx="6"/>
  <text x="115" y="101">all packages</text>
  <rect class="bad" x="260" y="78" width="170" height="36" rx="6"/>
  <text x="345" y="101">one missing</text>
  <rect class="good" x="30" y="122" width="170" height="36" rx="6"/>
  <text x="115" y="145">setting set</text>
  <rect class="bad" x="260" y="122" width="170" height="36" rx="6"/>
  <text x="345" y="145">setting missing</text>
</svg>
== alt
The laptop has a new Node, all packages and the setting. The server has an old Node, a missing package and no setting.
@end

A **container image** removes most such differences. It's one bundle holding your code, its packages, the Node version and the system files they need. A **container** is a running copy of an image, kept apart from other programs.

@word container image, container images :: One bundle holding your code, its packages, Node and the system files they need.
@word container, containers :: A running copy of an image, kept apart from the other programs on the machine.

@quiz The rota app lets people upload a photo, and saves it in a folder inside the container. You deploy a new version. What happens to the photos?
- They're copied into the new container automatically | Nothing copies them. The new container starts from the new image, which never had them.
+ They're gone with the old container, unless they were stored outside it | Right. A deploy replaces containers, and what a container wrote goes when it's removed.
- They're saved into the image, so every new container has them | A running container never writes back into its image.

@end

So anything that must last goes outside: files into object storage, rows into a database that runs on its own. Some tools also offer a **volume**, a folder on the host that survives the container.

## The recipe

An image is built from a text file called a `Dockerfile`, after **Docker**, the most common tool for this. Each line is one step.

@walk dockerfile A Dockerfile, line by line
The recipe for the rota app.
== code
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
== step 1
| image = Linux files + Node 26
Every image starts from another one. This base has a small Linux system with Node 26 installed. Node 26 is the current long-term support line, and `slim` leaves out tools you don't need to run a server.
== step 2
| folder = /app
Later lines happen in `/app` inside the image. It's created if it doesn't exist.
== step 3
| image has = package.json, lock file
Only the two files that list your dependencies are copied, for now.
== step 4
| image has = packages
| ask: Why npm ci and not npm install? :: it installs exactly what the lock file says | it is the only one that works on Linux | it skips the download
`npm ci` installs the versions in the lock file, and stops with an error if `package.json` disagrees with it. `--omit=dev` leaves out test tools.
== step 5
| image has = your code
Now the rest of the project is copied in.
== step 6
| runs as = node
By default the steps and your program run as `root`, the account allowed to do anything. The Node images include an ordinary account called `node`. If someone breaks into your app, they get only what that account may do.
== step 7
| on start = node server.js
`CMD` runs when a container **starts**, not while the image is built. `RUN` is the one that happens at build time.
@end

### Why the order matters

Each step is saved as a **layer**. On the next build a step is reused if it, and the files it copies, haven't changed. After the first step that did change, every step below runs again.

@pic One edit in server.js
<svg viewBox="0 0 460 220">
  <text class="soft" x="115" y="18">code copied last</text>
  <text class="soft" x="345" y="18">code copied first</text>
  <rect class="good" x="20" y="30" width="190" height="34" rx="6"/>
  <text x="115" y="52">base, reused</text>
  <rect class="good" x="20" y="72" width="190" height="34" rx="6"/>
  <text x="115" y="94">lock file, reused</text>
  <rect class="good" x="20" y="114" width="190" height="34" rx="6"/>
  <text x="115" y="136">npm ci, reused</text>
  <rect class="bad" x="20" y="156" width="190" height="34" rx="6"/>
  <text x="115" y="178">code, redone</text>
  <rect class="good" x="250" y="30" width="190" height="34" rx="6"/>
  <text x="345" y="52">base, reused</text>
  <rect class="bad" x="250" y="72" width="190" height="34" rx="6"/>
  <text x="345" y="94">code, redone</text>
  <rect class="bad" x="250" y="114" width="190" height="34" rx="6"/>
  <text x="345" y="136">npm ci, redone</text>
  <text class="soft" x="230" y="212">green steps cost almost nothing</text>
</svg>
== alt
With the code copied last, only that step runs again. With the code copied first, the slow install runs again as well.
@end

@order js Build the recipe. Code changes many times a day, dependencies rarely.
Put the Dockerfile lines in the order that reuses the dependency layer. Switch accounts as late as you can, right before the start command.
== lines
console.log('FROM node:26-slim');
console.log('WORKDIR /app');
console.log('COPY package.json package-lock.json ./');
console.log('RUN npm ci --omit=dev');
console.log('COPY . .');
console.log('USER node');
console.log('CMD ["node", "server.js"]');
== extra
console.log('RUN node server.js');
console.log('USER root');
== output
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
== why
Editing `server.js` changes what `COPY . .` sees, so that step and the ones after it run again. The install above it is reused, which can turn minutes into seconds. `RUN node server.js` would start your server **during the build** and never finish.
@end

`COPY . .` copies everything in your folder unless `.dockerignore` excludes it. List `node_modules`, `.git` and `.env` there. Your laptop's packages may be built for another system, and `.env` holds secrets.

@spot dockerfile This image is pushed to a registry, a shared server that images are downloaded from. Which line gives away the database?
== code
FROM node:26-slim  ~~ Nothing secret in the base image.
WORKDIR /app  ~~ Only a folder name.
COPY package.json package-lock.json ./  ~~ These list package names and versions.
RUN npm ci --omit=dev  ~~ Installs what the lock file lists.
COPY . .  ~~ Fine, given a .dockerignore that excludes .env.
ENV DATABASE_URL=postgres://rota:Wk9!pass@db.internal/rota #!!
RUN rm -f .env  ~~ It does no harm, and it can't remove anything from an earlier layer or from ENV.
CMD ["node", "server.js"]  ~~ The usual start command.
== why
`ENV` values are stored in the image, and anyone who has the image can read them. Deleting a file in a later step doesn't help either, because the earlier layer still contains it. Pass secrets to the container when it **starts**, from your host's secret store or environment settings.
@end

@deep Multi-stage builds
A **TypeScript** app needs the compiler to build, and doesn't need it to run. One Dockerfile can have two `FROM` lines. The first stage installs everything and builds. The second starts clean and takes only the results.

```
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
```

Only the last stage becomes the image, so it's smaller and holds fewer programs for an attacker to use.
@end

## Release it

In front of your containers sits a **reverse proxy**, a server that takes every request from the internet and passes it on. It usually holds the HTTPS certificate, and spreads requests over your containers, called **instances**.

@word reverse proxy :: A server that receives every request from the internet and passes each one on to your app.

A script usually does the release on every merge, which is called **CI**/**CD**: **continuous integration** and delivery.

@flow One release
== between Script | Registry | Servers
== steps
1 . test, stop if it fails
1 > 2 build and push the image
1 > 3 migrate the database
1 > 3 replace old instances
3 . watch errors, be ready to go back
@end

A **rolling** release replaces instances a few at a time. **Blue-green** starts a complete new set beside the old one and switches all traffic across. It needs double the capacity and makes going back fast.

@walk text A rolling release of two instances
Both run version 1. Version 2 is built and the migration has run.
== step
| proxy sends to = A v1, B v1
| requests failing = 0
Two instances share the traffic.
== step
| C = starting v2
A new instance starts. The proxy doesn't send it anything yet.
== step
| C = ready
| proxy sends to = A v1, B v1, C v2
It passed its **readiness check**: a request such as `GET /ready` that says "I can serve now". Versions 1 and 2 are both serving.
== step
| proxy sends to = B v1, C v2
| A = told to stop, finishing 3 requests
| ask: Why not kill A at once? :: it still has requests it hasn't answered | its database rows would be deleted | the image would be lost
A gets `SIGTERM`, the signal that asks a program to stop. It fails its readiness check and finishes what it has. If it takes too long, it's killed.
== step
| A = gone
| D = ready
| proxy sends to = B v1, C v2, D v2
The same again for the second instance.
== step
| B = gone
| proxy sends to = C v2, D v2
| requests failing = 0
Version 2 is live and no request was dropped. If C had never become ready, the release would have stopped at step 2 with A and B still serving.
@end

### Going back

While both versions run, they share one database, so migrations use **expand and contract** from the schema lesson. That also makes **rollback** possible: start the previous image again, and it still understands the tables. A dropped column can't be undone that way.

A new feature can be shown separately, with a **feature flag**, a setting the code checks. So **deploy** and release can happen days apart.

Give each image a **tag** that says which code it holds, usually the commit's hash. The tag `latest` is a name that moves, so two machines that pulled it may run different code.

## Stop without dropping requests

When an instance is replaced, it gets `SIGTERM`, the signal that asks a program to stop. It may still have requests to answer. Two addresses tell the platform how it's doing.

@pic Two different questions
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="14" width="215" height="110" rx="10"/>
  <text class="code" x="117" y="44">/health</text>
  <text x="117" y="76">is it alive?</text>
  <text class="soft" x="117" y="106">no: restart it</text>
  <rect class="main" x="235" y="14" width="215" height="110" rx="10"/>
  <text class="code" x="342" y="44">/ready</text>
  <text x="342" y="76">can it serve now?</text>
  <text class="soft" x="342" y="106">no: send no traffic</text>
</svg>
== alt
Health asks whether the process is alive. Ready asks whether it can serve requests right now.
@end

@web api Stop without dropping anything
Make `server.js` behave well in a rolling release. `GET /health` answers `200` while the process runs. `GET /ready` answers `200` only if `db.ping()` works and the server isn't stopping, else `503`. On `SIGTERM`: report not ready at once, keep serving for `config.drainMs` while the proxy notices, then `server.close()`, `db.close()` and `host.exit(0)`.
== file server.js
import express from 'express';
import { db } from './db.js';
import { config, host } from './host.js';

const app = express();

app.get('/health', (req, res) => res.send('ok'));
app.get('/ready', (req, res) => res.send('ok'));
app.get('/report', async (req, res) => res.json(await db.report()));

const server = app.listen(3000);
== lock db.js
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export const db = {
  up: true,
  open: true,
  async ping() {
    if (!this.up || !this.open) throw new Error('database unreachable');
  },
  async report() {
    await wait(200);
    if (!this.open) throw new Error('database is closed');
    return { shifts: 12 };
  },
  async close() {
    this.open = false;
  },
};
== lock host.js
export const config = { drainMs: 1000 };
export const host = {
  code: null,
  stop: () => process.emit('SIGTERM'), // what the platform does to your process
  exit(code) {
    this.code = code; // stands in for process.exit
  },
};
== solve server.js
import express from 'express';
import { db } from './db.js';
import { config, host } from './host.js';

const app = express();
let stopping = false;

app.get('/health', (req, res) => res.send('ok'));

app.get('/ready', async (req, res) => {
  if (stopping) return res.status(503).send('stopping');
  try {
    await db.ping();
    res.send('ok');
  } catch {
    res.status(503).send('database unreachable');
  }
});

app.get('/report', async (req, res) => res.json(await db.report()));

const server = app.listen(3000);

process.on('SIGTERM', () => {
  stopping = true;
  setTimeout(() => {
    server.close(async () => {
      await db.close();
      host.exit(0);
    });
  }, config.drainMs);
});
== wrong server.js | making the health check depend on the database
import express from 'express';
import { db } from './db.js';
import { config, host } from './host.js';

const app = express();
let stopping = false;

async function check(req, res) {
  if (stopping) return res.status(503).send('stopping');
  try {
    await db.ping();
    res.send('ok');
  } catch {
    res.status(503).send('database unreachable');
  }
}
app.get('/health', check);
app.get('/ready', check);
app.get('/report', async (req, res) => res.json(await db.report()));

const server = app.listen(3000);

process.on('SIGTERM', () => {
  stopping = true;
  setTimeout(() => {
    server.close(async () => {
      await db.close();
      host.exit(0);
    });
  }, config.drainMs);
});
== wrong server.js | closing the listener the moment the signal arrives
import express from 'express';
import { db } from './db.js';
import { config, host } from './host.js';

const app = express();
let stopping = false;

app.get('/health', (req, res) => res.send('ok'));
app.get('/ready', async (req, res) => {
  if (stopping) return res.status(503).send('stopping');
  try { await db.ping(); res.send('ok'); } catch { res.status(503).send('no database'); }
});
app.get('/report', async (req, res) => res.json(await db.report()));

const server = app.listen(3000);

process.on('SIGTERM', () => {
  stopping = true;
  server.close(() => {
    setTimeout(async () => {
      await db.close();
      host.exit(0);
    }, config.drainMs);
  });
});
== wrong server.js | closing the database while requests still need it
import express from 'express';
import { db } from './db.js';
import { config, host } from './host.js';

const app = express();
let stopping = false;

app.get('/health', (req, res) => res.send('ok'));
app.get('/ready', async (req, res) => {
  if (stopping) return res.status(503).send('stopping');
  try { await db.ping(); res.send('ok'); } catch { res.status(503).send('no database'); }
});
app.get('/report', async (req, res) => {
  try { res.json(await db.report()); } catch { res.status(500).end(); }
});

const server = app.listen(3000);

process.on('SIGTERM', async () => {
  stopping = true;
  await db.close();
  setTimeout(() => server.close(() => host.exit(0)), config.drainMs);
});
== tests
const stop = () => load('host.js').host.stop();
const status = async (url) => (await api.get(url)).status;

test('healthy and ready when all is well', async () => {
  expect(await status('/health')).toBe(200);
  expect(await status('/ready')).toBe(200);
});
test('with the database down: alive, but not ready', async () => {
  load('db.js').db.up = false;
  expect(await status('/health')).toBe(200);
  expect(await status('/ready')).toBe(503);
});
test('after SIGTERM it is not ready, but still serves latecomers', async () => {
  stop();
  expect(await status('/ready')).toBe(503);
  expect(await status('/report')).toBe(200);
});
test('a request already running finishes', async () => {
  const slow = api.get('/report');
  await wait(50);
  stop();
  expect((await slow).status).toBe(200);
});
test('after the drain time it closes everything and exits', async () => {
  stop();
  await wait(1600);
  expect(load('host.js').host.code).toBe(0);
  expect(load('db.js').db.open).toBe(false);
  let refused = false;
  try { await api.get('/health'); } catch { refused = true; }
  expect(refused).toBe(true);
});
== hint
Keep a `let stopping = false`. The signal handler sets it, and `/ready` reads it.
== hint
Inside the handler, wait with `setTimeout(..., config.drainMs)` before `server.close(callback)`.
== hint
In the close callback: `await db.close()`, then `host.exit(0)`.
== why
The proxy learns that you're stopping only when its next readiness check fails, so new requests keep arriving for a moment. `/health` stays `200` because a restart wouldn't repair a database that's down, and restarting every instance would add to the trouble.
@end

For the signal to reach your code, Node must be the program the container starts. That's why `CMD` names `node` directly. With `CMD npm start`, a shell and npm sit in between, and the signal may never arrive.

One thing no release script does for you is **backups**. Schedule them for the database and the stored files, keep them away from the server, and restore one now and then. Until you've restored a backup, you don't know that it works.

@chat The release is half done and errors are climbing
You're releasing version 8. One of two instances is replaced. The migration for it only added a column.
== goal
4
== script
[a] Kofi: Error rate went from 0.1% to 6% a minute ago. The errors all come from the new instance. Thoughts?
> Let it finish. Once both are on version 8 it'll be consistent. -> all (-3) That moves every request onto the code that's failing.
> Stop the release and send traffic back to version 7. The migration only added a column, so 7 still runs fine. -> back (2) You stop the harm first, and you checked that going back is safe.
> Let's debug it live on the new instance until we find it. -> slow (-2) People keep getting errors while you look.
[back] Kofi: Done. Errors are back to 0.1%. What now? I could patch the file inside the version 8 container and put it back.
> Sure, it's the fastest fix. -> patch (-2) The next deploy starts from the image and silently loses the patch.
> Let's read its logs by request id, reproduce it with the same image, fix it in the code and release a new image. -> fix (2) The fix is tested and will still be there tomorrow.
[fix] Kofi: Found it: a setting version 8 needs isn't set in production. How do we stop this next time?
> Have the app check its settings at start, so the new instance never becomes ready and the release stops by itself. -> good (2) The machine catches it before any user does.
> Everyone should be more careful. -> vague (0) True, and nothing is different next time.
[all] Kofi: Both are on version 8 now. Every request that needs that code is failing.
END Both instances now fail. A rollback that took one step now takes two, during an outage.
[slow] Kofi: Forty minutes later: found something. The errors never stopped while we looked.
END Six requests in a hundred failed the whole time.
[patch] Kofi: Patched, and it works.
END It works until the next release, when the same error comes back.
[good] Kofi: I'll add that check, and ship 8.1 this afternoon.
END Version 8.1 goes out, and a missing setting can't get past readiness again.
[vague] Kofi: Sure. I'll ship the fix.
END The fix ships. Next month another setting is forgotten.
== debrief
Stop the harm, then find the cause, then make the system catch that kind of mistake.
@end

@why Why an image and not instructions for setting up a server
A written setup guide is followed slightly differently each time, and servers that are patched by hand drift apart. An image is the finished result, so the bytes you tested are the bytes you run, on every machine. 

That's also why you don't fix a running container. You build a new image and replace it. The price is another tool to learn and images you must rebuild to get security fixes.
@end

@ask
? Do I need Kubernetes for this?
Kubernetes runs containers across many machines and does the rolling release for you. One small app is usually better on a host that takes your image and handles that itself.
? Is a container the same as a virtual machine?
No. A virtual machine runs its own operating system kernel. Containers share the host's kernel, so they start faster and are smaller, and they're separated less strongly.
? Can I deploy without containers?
Yes. Many hosts build from your repository. The same ideas apply: one tested build, settings from outside, readiness, a polite stop and a way back.
@end

@card What's the difference between an image and a container? :: An image is the packaged files. A container is a running copy of it, and what it writes goes when it's removed.
@card Why copy the lock file and install before copying the code? :: The install layer is reused until the dependencies change.
@card What should a server do on SIGTERM? :: Report not ready, finish what it has, close its connections and exit, within the time it's given.
@card What makes rolling back code safe? :: Migrations that the previous version can still work with.
