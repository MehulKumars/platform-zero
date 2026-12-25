---
title: Containers
goal: Package an app into a small, safe image, and run it so it starts, stops and keeps its data.
min: 30
needs: ship/pipelines
---
A bike repair shop's booking app runs fine on Nisha's laptop with Node 26. The shop's server has Node 22 and is missing a system library. Nisha writes a page of setup notes, and the next person follows them slightly differently.

A **container** answers this by shipping the environment along with the code. Your program travels with its own Node, libraries and files, so the server only needs something that can run containers. **Docker** is the most common such tool.

## Four words

- An **image** is a packaged, read-only set of files plus a note of what to run. It's built in **layers**, one on top of the other.
- A **container** is a running process started from an image, with its own view of the files and the network. It gets a thin writable layer on top.
- A **registry** is a server that stores images, so that a pipeline can push one and a server can pull it.
- A **tag** such as `shop:1.4` is a name that can be moved to another image. A **digest**, `shop@sha256:9f2c…`, is computed from the content and always means the same image.

A container isn't a small computer. A **virtual machine** boots its own operating system, including its **kernel**, the core part that talks to the hardware. Containers share the host's kernel and are ordinary processes that have been given a restricted view. That makes them start in moments and use little memory, with a thinner wall between them than virtual machines have.

@quiz A team says, "Our containers each run their own copy of Linux, so a kernel bug on the host can't affect them." What's wrong?
- Nothing, since each container is isolated | Each has its own files and network view. The kernel underneath is one and the same.
+ They share the host's kernel, so a kernel bug affects every container on that host | Right. The image carries programs and libraries, not a running kernel of its own.
- Containers don't use Linux at all | Most images hold Linux programs, which run on the host's Linux kernel.
@end

## The recipe

A `Dockerfile` lists the steps to build an image. This one has two **stages**. The first has all the tools needed to build. The second starts clean and takes only the results.

```
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

@rule What each line does
| Line | Meaning |
|---|---|
| `FROM` | the image to start from. A second `FROM` starts a new, clean stage |
| `WORKDIR` | the folder later lines work in |
| `COPY` | copy files from your project, or with `--from` from an earlier stage |
| `RUN` | run a command **while building**, and keep the result |
| `ENV` | set a variable that stays in the image |
| `USER` | which account runs what follows. The default is `root`, which is allowed to do everything |
| `EXPOSE` | a note that the app listens on a port. It opens nothing |
| `CMD` | what to run **when a container starts** |
@end

Only the last stage becomes the image, so the compiler and test tools stay behind. That's a smaller download with fewer programs an intruder could use. `USER node` means that someone who breaks into the app gets an ordinary account. A `.dockerignore` file keeps `node_modules`, `.git` and `.env` out of `COPY . .`.

## Layers are cached

Docker keeps each step's result. On the next build it reuses a step if the instruction is the same and the files it copies are unchanged. Once one step has to run again, **every step after it** runs again too, because each is built on the one before.

@walk dockerfile What rebuilds after you fix a typo in one source file
You change `src/booking.js` and build again.
== code
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
== step 1 2
| step 1-2 = cached
The base image and the folder haven't changed.
== step 3
| step 3 = cached
The two files named here are the same as last time.
== step 4
| step 4 = cached
| ask: package.json didn't change. Does npm ci run? :: no, its cached layer is reused | yes, installs always rerun | only if npm has a new version
Same instruction, and nothing before it changed. The slow install is skipped.
== step 5
| step 5 = built again
`COPY . .` sees a different `booking.js`, so this layer is new.
== step 6
| step 6 = built again
It comes after a rebuilt step, so it runs again. That's what you want here, since the build must see the fix.
@end

@order js Put these lines in an order that builds the image and reuses the install when only code changes
== lines
console.log('FROM node:26-slim');
console.log('WORKDIR /app');
console.log('COPY package.json package-lock.json ./');
console.log('RUN npm ci');
console.log('COPY . .');
console.log('RUN npm run build');
console.log('CMD ["node", "dist/server.js"]');
== extra
console.log('RUN node dist/server.js');
console.log('COPY . . && npm ci');
== output
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["node", "dist/server.js"]
== why
The dependency files come first and change rarely. The code comes after the install. `RUN node dist/server.js` would start the server during the build and never finish.
@end

@code js Which steps can be reused?
Model the cache. Each step is `{ line, files }`, where `files` maps a copied file name to a fingerprint of its content. `cacheReport(before, after)` returns `"cached"` or `"built"` for every step in `after`. A step is cached only if every earlier step was, and the step at the same position in `before` has the same line and the same files.
== starter
function cacheReport(before, after) {
  return after.map((step, i) => (before[i]?.line === step.line ? "cached" : "built"));
}
== solution
function cacheReport(before, after) {
  let broken = false;
  return after.map((step, i) => {
    const old = before[i];
    const same =
      old !== undefined &&
      old.line === step.line &&
      Object.keys(old.files).length === Object.keys(step.files).length &&
      Object.keys(step.files).every((f) => old.files[f] === step.files[f]);
    if (!same) broken = true;
    return broken ? "built" : "cached";
  });
}
== tests
const recipe = (pkg, src) => [
  { line: "FROM node:26-slim", files: {} },
  { line: "COPY package.json ./", files: { "package.json": pkg } },
  { line: "RUN npm ci", files: {} },
  { line: "COPY . .", files: { "package.json": pkg, ...src } },
  { line: "RUN npm run build", files: {} },
];
const base = recipe("p1", { "a.js": "1" });
check("nothing changed", cacheReport(base, recipe("p1", { "a.js": "1" })), ["cached", "cached", "cached", "cached", "cached"]);
check("a code edit keeps the install", cacheReport(base, recipe("p1", { "a.js": "2" })), ["cached", "cached", "cached", "built", "built"]);
check("a new file counts as a change", cacheReport(base, recipe("p1", { "a.js": "1", "b.js": "1" })), ["cached", "cached", "cached", "built", "built"]);
check("a deleted file counts too", cacheReport(base, recipe("p1", {})), ["cached", "cached", "cached", "built", "built"]);
check("a new dependency rebuilds from there", cacheReport(base, recipe("p2", { "a.js": "1" })), ["cached", "built", "built", "built", "built"]);
check("first build ever", cacheReport([], base), ["built", "built", "built", "built", "built"]);
== wrong
function cacheReport(before, after) {
  return after.map((step, i) =>
    before[i]?.line === step.line && JSON.stringify(before[i].files) === JSON.stringify(step.files) ? "cached" : "built"
  );
}
== hint
Once one step is built, what must every later step be?
== hint
Keep a flag that turns on at the first difference and never turns off. Compare the number of files as well as their fingerprints.
== why
`RUN npm ci` has the same line in every case, yet it must rebuild when the step above it did. Each layer sits on the one below.
@end

## Secrets and data

Every layer stays in the image. A password written with `ENV`, or copied in and deleted by a later line, can still be read by anyone who has the image. Pass secrets when the container **starts**. If the build itself needs one, for a private package, Docker has a secret mount that gives it to one `RUN` line without saving it.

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

What a container writes goes into its own writable layer, and that layer is removed with the container. A deploy replaces containers. Anything that must last goes in a database, in a file storage service, or in a **volume**, a folder kept by Docker outside the container.

A container also has its own network. To reach port 3000 inside it from the host, you **publish** it: `docker run -p 8080:3000 shop` sends the host's port 8080 to the container's 3000. `EXPOSE` alone doesn't.

**Compose** describes several containers in one file, such as your app and its database:

```yaml
services:
  app:
    build: .
    ports: ["8080:3000"]
    environment:
      DATABASE_URL: postgres://shop:${DB_PASSWORD}@db:5432/shop
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:19
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes: ["dbdata:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "shop"]
volumes:
  dbdata:
```

`docker compose up` starts both. The app reaches the database under its service name, `db`. `${DB_PASSWORD}` is filled in from your environment, so the password isn't in the file.

@quiz With the file above, where does the app connect, and what survives `docker compose down` followed by `up`?
- It connects to `localhost:5432`, and everything survives | Inside the app's container, `localhost` is the app's own container.
+ It connects to `db:5432`, and the rows survive because they're in the volume | Right. `down` removes the containers and keeps named volumes unless you ask for them to go.
- It connects to `db:8080`, and nothing survives | 8080 is the host's port for the app. The database listens on 5432.
@end

## Stopping politely

When a container is stopped, its main process gets the signal **SIGTERM**, a request to finish up. Docker waits 10 seconds by default, then kills it with **SIGKILL**, which can't be caught. Two details decide whether your code hears the request. Write `CMD ["node", "server.js"]`, the **exec form**, so that Node is the main process. In the form `CMD npm start`, other processes sit in between and may not pass the signal on. And the first process in a container gets no default action for signals, so **you must handle SIGTERM** yourself.

@web api Finish the job, but don't wait forever
A print shop's server saves print jobs, which takes a while. On `SIGTERM`: stop accepting new connections, let jobs already running finish, then `store.close()` and `host.exit(0)`. If they haven't finished after `config.graceMs`, call `host.exit(1)` yourself, before the platform kills you.
== file server.js
import express from 'express';
import { store } from './store.js';
import { config, host } from './host.js';

const app = express();
app.use(express.json());

app.post('/jobs', async (req, res) => {
  try {
    await store.save(req.body);
    res.status(201).json({ id: req.body.id });
  } catch {
    res.status(500).end();
  }
});

const server = app.listen(3000);

// stop politely here
== lock store.js
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export const store = {
  open: true,
  saved: [],
  async save(job) {
    await wait(job.ms);
    if (!this.open) throw new Error('store is closed');
    this.saved.push(job.id);
  },
  close() {
    this.open = false;
  },
};
== lock host.js
export const config = { graceMs: 1000 };
export const host = {
  code: null,
  stop: () => process.emit('SIGTERM'), // what the platform does to your process
  exit(code) {
    if (this.code === null) this.code = code; // stands in for process.exit
  },
};
== solve server.js
import express from 'express';
import { store } from './store.js';
import { config, host } from './host.js';

const app = express();
app.use(express.json());

app.post('/jobs', async (req, res) => {
  try {
    await store.save(req.body);
    res.status(201).json({ id: req.body.id });
  } catch {
    res.status(500).end();
  }
});

const server = app.listen(3000);

process.on('SIGTERM', () => {
  const deadline = setTimeout(() => host.exit(1), config.graceMs);
  server.close(() => {
    clearTimeout(deadline);
    store.close();
    host.exit(0);
  });
});
== wrong server.js | exiting the moment the signal arrives, which cuts off running jobs
import express from 'express';
import { store } from './store.js';
import { config, host } from './host.js';

const app = express();
app.use(express.json());

app.post('/jobs', async (req, res) => {
  try {
    await store.save(req.body);
    res.status(201).json({ id: req.body.id });
  } catch {
    res.status(500).end();
  }
});

const server = app.listen(3000);

process.on('SIGTERM', () => {
  server.close();
  store.close();
  host.exit(0);
});
== wrong server.js | waiting for jobs with no deadline, so one stuck job holds the process until it's killed
import express from 'express';
import { store } from './store.js';
import { config, host } from './host.js';

const app = express();
app.use(express.json());

app.post('/jobs', async (req, res) => {
  try {
    await store.save(req.body);
    res.status(201).json({ id: req.body.id });
  } catch {
    res.status(500).end();
  }
});

const server = app.listen(3000);

process.on('SIGTERM', () => {
  server.close(() => {
    store.close();
    host.exit(0);
  });
});
== tests
const stop = () => load('host.js').host.stop();
const exitCode = () => load('host.js').host.code;

test('jobs are saved while the server runs', async () => {
  expect((await api.post('/jobs', { id: 'a', ms: 10 })).status).toBe(201);
  expect(load('store.js').store.saved).toContain('a');
});
test('a running job finishes before the process exits', async () => {
  const job = api.post('/jobs', { id: 'b', ms: 500 });
  await wait(100);
  stop();
  await wait(100);
  expect(exitCode()).toBeNull();
  expect((await job).status).toBe(201);
  await wait(200);
  expect(exitCode()).toBe(0);
  expect(load('store.js').store.open).toBe(false);
});
test('new jobs are refused while stopping', async () => {
  const job = api.post('/jobs', { id: 'c', ms: 400 });
  await wait(100);
  stop();
  let accepted = false;
  try {
    accepted = (await api.post('/jobs', { id: 'd', ms: 10 })).status === 201;
  } catch {}
  expect(accepted).toBe(false);
  await job;
});
test('with nothing running it exits cleanly at once', async () => {
  stop();
  await wait(200);
  expect(exitCode()).toBe(0);
});
test('a stuck job is given up on after the grace period', async () => {
  api.post('/jobs', { id: 'e', ms: 60000 }).catch(() => {});
  await wait(100);
  stop();
  await wait(1300);
  expect(exitCode()).toBe(1);
});
== hint
`server.close(callback)` stops new connections and calls you back when the open requests are done.
== hint
Start a `setTimeout` for `config.graceMs` that calls `host.exit(1)`, and clear it inside the close callback.
== why
Both halves matter. Without the wait, every deploy loses the jobs in progress. Without the deadline, the platform's kill decides for you, and you get no chance to record what was cut off.
@end

## Many containers

**Kubernetes** runs containers across many machines. Its central idea is that you declare the **desired state**, such as "three copies of this image", and it keeps working to make reality match. If a copy dies, it starts another. It asks each copy how it's doing with three kinds of **probe**.

@rule What a failing probe does
1. **Readiness** failing: the container stops getting traffic. Nothing is restarted.
2. **Liveness** failing repeatedly: the container is restarted.
3. **Startup**: while it hasn't yet succeeded, the other two don't run. If it keeps failing, the container is restarted.
@end

@sort Which probe handles this?
== buckets
Readiness
Liveness
Startup
== items
1 The app is fine but its database is unreachable for half a minute | Restarting wouldn't fix the database. Stop sending requests until it's back.
2 The program is stuck in a deadlock, two parts each waiting for the other, and will never answer again | Only a restart gets it working.
3 A large app takes ninety seconds to load its data, and keeps being restarted before it finishes | A startup probe holds liveness back until loading is done.
1 A new copy is running and still filling its cache | It shouldn't get visitors yet.
2 A leak has left the process alive but unable to do anything | A fresh start is the cure.
== why
Ask whether a restart would help. If it would, that's liveness. If the right move is to wait, that's readiness. A liveness probe that checks the database restarts every copy during a database outage, and makes it worse.
@end

@deep Smaller still, and reproducible
`slim` images leave out many tools. Some teams go further with images that hold only the runtime, which gives an attacker even less, and also makes debugging inside the container harder.

A base tag such as `node:26-slim` moves as fixes are released, so two builds a month apart can differ. You can pin it by digest, `node:26-slim@sha256:…`. Then you get exactly the same base every time, and you need a tool or a habit that updates the digest, or you stop receiving security fixes.
@end

@ask
? Do I need Kubernetes for one small app?
Usually not. A host that takes your image and runs it does the restarting and the health checks for you.
? Can I edit a file inside a running container to fix a bug?
The change disappears with the container, and the next deploy brings the bug back. Fix the code and build a new image.
? Does a container make my app secure?
No. It limits what a break-in can reach. Running as a non-root user, keeping the image small and updating the base still matter.
@end

@card Image or container? :: An image is the read-only package. A container is a running process started from it.
@card Why copy the lockfile and install before copying the code? :: A code change then reuses the cached install layer.
@card Does <code>EXPOSE</code> open a port? :: No. It's a note. You publish a port when you run the container.
@card A liveness probe fails, or a readiness probe fails. What happens? :: Liveness: the container is restarted. Readiness: it stops getting traffic.
