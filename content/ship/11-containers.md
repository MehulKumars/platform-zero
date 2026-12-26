---
title: Containers
goal: Package an app into a small, safe image, and run it so it starts, stops and keeps its data.
min: 20
v: 2
needs: ship/pipelines, api/express
---
A bike repair shop's booking app runs fine on Nisha's laptop with Node 26. The shop's server has Node 22 and is missing a system library. Nisha writes a page of setup notes, and the next person follows them slightly differently.

@pic Same code, two different computers
<svg viewBox="0 0 460 180">
  <rect class="good" x="10" y="20" width="200" height="140" rx="12"/>
  <text class="big" x="110" y="52">her laptop</text>
  <text x="110" y="88">Node 26</text>
  <text x="110" y="116">library: there</text>
  <text x="110" y="144">works</text>
  <rect class="bad" x="250" y="20" width="200" height="140" rx="12"/>
  <text class="big" x="350" y="52">the server</text>
  <text x="350" y="88">Node 22</text>
  <text x="350" y="116">library: missing</text>
  <text x="350" y="144">breaks</text>
</svg>
== alt
The laptop has Node 26 and the library, and the app works. The server has Node 22 and no library, and it breaks.
@end

A **container** answers this by shipping the environment along with the code. Your program travels with its own Node, libraries and files, so the server only needs something that can run containers. **Docker** is the most common such tool.

@quiz What does a server need, to run an app shipped this way?
+ Something that can run containers, and not the app's own Node or libraries | Right. Those travel inside the package.
- The same Node version as the laptop | That's the problem being removed. The version comes with the app.
- A copy of Nisha's setup notes | The notes are replaced by a file that a machine follows the same way every time.
@end

## An image, and a container from it

An **image** is a packaged, read-only set of files plus a note of what to run. It's built in **layers**, one on top of the other. A **container** is a running program started from an image, with its own view of the files and the network.

@pic One image, many containers
<svg viewBox="0 0 460 220">
  <rect class="main" x="10" y="30" width="170" height="44" rx="6"/><text x="95" y="58">your code</text>
  <rect class="box" x="10" y="80" width="170" height="44" rx="6"/><text x="95" y="108">libraries</text>
  <rect class="box" x="10" y="130" width="170" height="44" rx="6"/><text x="95" y="158">Node on Linux</text>
  <text class="soft" x="95" y="206">image: read-only layers</text>
  <path d="M180 102l80-55M180 102h80M180 102l80 55"/>
  <rect class="mark" x="260" y="25" width="190" height="44" rx="8"/><text x="355" y="53">container 1</text>
  <rect class="mark" x="260" y="80" width="190" height="44" rx="8"/><text x="355" y="108">container 2</text>
  <rect class="mark" x="260" y="135" width="190" height="44" rx="8"/><text x="355" y="163">container 3</text>
  <text class="soft" x="355" y="206">running, each on its own</text>
</svg>
== alt
An image made of three layers. From it, three containers are running.
@end

@word ~image, images :: A read-only package of files plus a note of what to run, from which containers are started.
@word ~container, containers :: A running program started from an image, with its own view of the files and the network.
@word ~layer, layers :: One step's worth of files in an image, stacked on the layers below it.

Images are kept in a **registry**, a server that a pipeline can push to and a server can pull from. A **tag** such as `shop:1.4` is a name that can be moved to another image. A **digest**, `shop@sha256:9f2c…`, is computed from the content and always means the same image.

### Not a small computer

A **virtual machine** is a pretend computer that boots its own operating system, including its **kernel**, the core part that talks to the hardware. Containers share the host's kernel. (The **host** is the machine they run on.)

@pic What each one carries
<svg viewBox="0 0 460 210">
  <text x="110" y="22">virtual machines</text>
  <rect class="box" x="15" y="34" width="90" height="100" rx="8"/><text x="60" y="65">app</text><text x="60" y="115">kernel</text>
  <rect class="box" x="115" y="34" width="90" height="100" rx="8"/><text x="160" y="65">app</text><text x="160" y="115">kernel</text>
  <rect class="dash" x="15" y="144" width="190" height="44" rx="8"/><text x="110" y="172">hardware</text>
  <text x="350" y="22">containers</text>
  <rect class="box" x="255" y="34" width="90" height="50" rx="8"/><text x="300" y="65">app</text>
  <rect class="box" x="355" y="34" width="90" height="50" rx="8"/><text x="400" y="65">app</text>
  <rect class="main" x="255" y="94" width="190" height="40" rx="8"/><text x="350" y="120">one kernel</text>
  <rect class="dash" x="255" y="144" width="190" height="44" rx="8"/><text x="350" y="172">hardware</text>
</svg>
== alt
Each virtual machine has its own kernel above the hardware. The containers all sit on one shared kernel.
@end

So containers start in moments and use little memory, with a thinner wall between them than virtual machines have.

@quiz A team says, "Our containers each run their own copy of Linux, so a kernel bug on the host can't affect them." What's wrong?
- Nothing, since each container is isolated | Each has its own files and network view. The kernel underneath is one and the same.
+ They share the host's kernel, so a kernel bug affects every container on that host | Right. The image carries programs and libraries, not a running kernel of its own.
- Containers don't use Linux at all | Most images hold Linux programs, which run on the host's Linux kernel.
@end
## The recipe: a Dockerfile

A **Dockerfile** lists the steps to build an image. This one has two **stages**. The first has all the tools needed to build. The second starts clean and takes only the results.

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

@word Dockerfile, Dockerfiles :: A file of steps that a tool follows to build an image.

@rule What each line does
| Line | Meaning |
|---|---|
| `FROM` | the image to start from. A second one starts a new, clean stage |
| `WORKDIR` | the folder later lines work in |
| `COPY` | copy files from your project, or with `--from` from an earlier stage |
| `RUN` | run a command **while building**, and keep the result |
| `ENV` | set a variable that stays in the image |
| `USER` | the account that runs what follows. The default, `root`, may do everything |
| `EXPOSE` | a note that the app listens on a port. It opens nothing |
| `CMD` | what to run **when a container starts** |
@end

Only the last stage becomes the image, so build tools stay behind. `USER node` means someone who breaks in gets an ordinary account. A `.dockerignore` file keeps `node_modules`, `.git` and `.env` out of `COPY . .`.

### Layers are cached

Docker reuses a step if the instruction and the files it copies are unchanged. Once one step has to run again, **every step after it** runs again too.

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
## Secrets, data and ports

Every layer stays in the image. A password written with `ENV`, or copied in and deleted by a later line, can still be read by anyone who has the image. Pass secrets when the container **starts**. If the build itself needs one, Docker has a secret mount that doesn't save it.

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
### What survives a deploy

What a container writes goes into its own thin layer, which is removed with the container. A deploy replaces containers. Anything that must last goes in a database, a file storage service, or a **volume**, a folder Docker keeps outside.

@pic Ports come in, data goes out to a volume
<svg viewBox="0 0 460 200">
  <text x="50" y="66">visitor</text>
  <path d="M90 60h70"/><path class="solid" d="M160 52l12 8-12 8z"/>
  <text class="soft" x="130" y="42">8080</text>
  <rect class="mark" x="172" y="20" width="270" height="86" rx="12"/>
  <text x="307" y="50">container</text>
  <text class="code" x="307" y="82">app on 3000</text>
  <path d="M307 106v34"/><path class="solid" d="M299 134l8 12 8-12z"/>
  <rect class="main" x="220" y="148" width="174" height="44" rx="8"/><text x="307" y="176">volume: data</text>
</svg>
== alt
A visitor reaches port 8080 on the host, which leads to port 3000 inside the container. Lasting data goes to a volume outside it.
@end

@word ~volume, volumes :: A folder kept outside the container, so its contents stay when the container is replaced.

A container has its own network. To reach port 3000 inside from the host, you **publish** it: `docker run -p 8080:3000 shop`. `EXPOSE` alone doesn't.

### Two containers together

**Compose** describes several containers in one file, such as your app and its database.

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

`docker compose up` starts both. The `healthcheck` lines ask the database whether it's ready, and `depends_on` makes the app wait for that. The app reaches the database under its service name, `db`. `${DB_PASSWORD}` comes from your environment, so it isn't in the file.

@quiz With the file above, where does the app connect, and what survives `docker compose down` followed by `up`?
- It connects to `localhost:5432`, and everything survives | Inside the app's container, `localhost` is the app's own container.
+ It connects to `db:5432`, and the rows survive because they're in the volume | Right. `down` removes the containers and keeps named volumes unless you ask for them to go.
- It connects to `db:8080`, and nothing survives | 8080 is the host's port for the app. The database listens on 5432.
@end
## Stopping politely

A deploy stops the old container. That shouldn't cut off the job someone is saving.

@flow What happens when a container is stopped
== between Docker | Your program
== steps
1 > 2 SIGTERM: please finish up
2 . finishes the jobs in progress
2 > 1 exits
1 . after 10 seconds, if still running: SIGKILL
== note
SIGKILL can't be caught. The program ends mid-sentence.
@end

`SIGTERM` is a **signal**, a short message the operating system sends to a running program. Two details decide whether your code hears it.

Write `CMD ["node", "server.js"]`, the **exec form**, so that Node is the main program. With `CMD npm start`, other programs sit in between and may not pass the signal on. And the main program in a container gets no default reaction to signals, so **you must handle SIGTERM** yourself.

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

**Kubernetes** runs containers across many machines. You declare the **desired state**, such as "three copies of this image", and it keeps working to make reality match. If a copy dies, it starts another.

@pic Declare a number, and it keeps it
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="70" width="140" height="56" rx="10"/><text x="80" y="104">want: 3</text>
  <path d="M150 98h40"/>
  <rect class="box" x="190" y="12" width="120" height="44" rx="8"/><text x="250" y="40">copy</text>
  <rect class="box" x="190" y="76" width="120" height="44" rx="8"/><text x="250" y="104">copy</text>
  <rect class="bad" x="190" y="140" width="120" height="44" rx="8"/><text x="250" y="168">died</text>
  <path d="M310 162h24"/><path class="solid" d="M334 154l12 8-12 8z"/>
  <rect class="good" x="350" y="140" width="100" height="44" rx="8"/><text x="400" y="168">new one</text>
</svg>
== alt
Three copies are wanted. One dies, and a new one is started in its place.
@end

It asks each copy how it's doing with three kinds of **probe**.

@word ~probe, probes :: A small check that the platform repeats against a running copy, such as asking for one address and expecting a good answer.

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

A base tag such as `node:26-slim` moves as fixes are released, so two builds a month apart can differ. You can pin it by digest, `node:26-slim@sha256:…`. Then you get the same base every time, and you need a tool or a habit that updates the digest, or you stop receiving security fixes.
@end
@ask
? Do I need Kubernetes for one small app?
Usually not. A host that takes your image and runs it restarts it and checks on it for you.
? Can I edit a file inside a running container to fix a bug?
The change disappears with the container, and the next deploy brings the bug back. Fix the code and build a new image.
? Does a container make my app secure?
No. It limits what a break-in can reach. Running as a non-root user, keeping the image small and updating the base still matter.
@end

@card Image or container? :: An image is the read-only package. A container is a running program started from it.
@card Why copy the lockfile and install before copying the code? :: A code change then reuses the cached install layer.
@card Does <code>EXPOSE</code> open a port? :: No. It's a note. You publish a port when you run the container.
@card A liveness probe fails, or a readiness probe fails. What happens? :: Liveness: the container is restarted. Readiness: it stops getting traffic.
