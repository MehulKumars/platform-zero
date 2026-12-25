---
title: Settings that are safe before anyone thinks
goal: Harden a server, a container and a cloud setup so that forgetting leaves them closed.
min: 30
needs: api/express, api/security
---
@predict js Nobody set DEBUG when Toolshed was deployed. What does this print?
const env = {};
const showDetails = env.DEBUG !== 'false';
console.log(showDetails ? 'full error and file paths' : 'Something went wrong');
== options
full error and file paths
Something went wrong
undefined
== output
full error and file paths
== why
The test asks "was debugging switched off?", and when nobody said anything, the answer is no. The safe question is the opposite one.
== step 1
| env = {}
The deployment set nothing, so `env.DEBUG` is `undefined`.
== step 2
| showDetails = true
`undefined !== 'false'` is `true`. Forgetting the setting turned debugging **on**.
== step 3
| out: full error and file paths
With `env.DEBUG === 'true'` instead, a missing value, a typo and an empty string would all leave details off.
@end

Most programs run with whatever they were given. People set what they need to make the thing work and rarely go looking for the rest. So the value a setting has when nobody touches it, its **default**, is the value most installations will have.

@rule Safe by default
1. A missing or unrecognised setting means the closed choice: debug off, access private, permission refused.
2. No account, password or key exists that came with the software. Setup creates them, or the program refuses to start.
3. Features you don't use are removed or off: sample pages, debug routes, unused methods and ports.
4. Callers get a plain message. Details go to the log.
5. Limits exist before anyone asks: body size, request time, attempts.
6. When a check itself breaks, the answer is no. This is **failing closed**.
@end

@why Why the default has to be the closed one
The people who forget a setting don't know they forgot it. If forgetting leaves a door open, nothing looks wrong: the app works, the tests pass, and the door stays open until somebody else finds it. If forgetting leaves it shut, something fails at once, and the person who needs it opens it on purpose.

The cost is friction. A new setup takes more steps, and error pages say less while you're debugging. OWASP's 2025 list puts security misconfiguration second, which suggests the friction is cheap.
@end

Try the things in this lesson only on systems you own or have written permission to test.

Limits matter because work costs you something. Without them, one caller can send a huge body, hold connections open with a request that never finishes, or try passwords all night. Cap the size, give each request a time limit and count attempts.

## Headers that tell the browser to be careful

| Header | What it asks of the browser |
|---|---|
| `Strict-Transport-Security` | For this long, reach this site only over HTTPS. This is **HSTS**. |
| `X-Content-Type-Options: nosniff` | Believe the declared type. Don't guess from the content. |
| `Content-Security-Policy` | Load and run only what the policy lists. |
| `Referrer-Policy` | Limit what address is sent along to the next site. |

That last one matters for Toolshed because a password reset link carries a secret in its address. With `Referrer-Policy: no-referrer`, following a link from that page doesn't tell the other site where you came from.

@web api Make forgetting harmless
Toolshed reads its settings from `env` (in `config.js`, locked). Fix four things. Error details appear only when `env.DEBUG` is exactly `'true'`; otherwise a 500 says `Something went wrong`. Every reply, errors included, carries `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff`. Bodies over `20kb` are refused, and a broken or huge body keeps its 4xx status. The admin route compares `x-admin-key` with `env.ADMIN_KEY`, and lets **nobody** in when no key is set.
== file server.js
import express from 'express';
import { env } from './config.js';

const app = express();
app.use(express.json({ limit: '50mb' }));

app.post('/tools', (req, res) => res.status(201).json({ name: req.body.name }));

app.get('/admin/deposits', (req, res) => {
  if (req.get('x-admin-key') !== (env.ADMIN_KEY ?? 'admin')) return res.sendStatus(403);
  res.json({ held: 420 });
});

app.get('/report', () => {
  throw new Error('cannot open /srv/toolshed/private/loans.csv');
});

app.use((err, req, res, next) => {
  const hide = env.DEBUG === 'false';
  res.status(500).json({ error: hide ? 'Something went wrong' : err.stack });
});

app.listen(3000);
== lock config.js
// Filled by the deployment. Nothing is set unless somebody set it.
export const env = {};
== solve server.js
import express from 'express';
import { env } from './config.js';

const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({ 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' });
  next();
});
app.use(express.json({ limit: '20kb' }));

app.post('/tools', (req, res) => res.status(201).json({ name: req.body?.name }));

app.get('/admin/deposits', (req, res) => {
  if (!env.ADMIN_KEY || req.get('x-admin-key') !== env.ADMIN_KEY) return res.sendStatus(403);
  res.json({ held: 420 });
});

app.get('/report', () => {
  throw new Error('cannot open /srv/toolshed/private/loans.csv');
});

app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err.stack);
  const message = status < 500 ? 'Bad request' : env.DEBUG === 'true' ? err.stack : 'Something went wrong';
  res.status(status).json({ error: message });
});

app.listen(3000);
== wrong server.js | removing the default password but letting a missing key match a missing header
import express from 'express';
import { env } from './config.js';

const app = express();
app.use((req, res, next) => {
  res.set({ 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' });
  next();
});
app.use(express.json({ limit: '20kb' }));
app.post('/tools', (req, res) => res.status(201).json({ name: req.body?.name }));
app.get('/admin/deposits', (req, res) => {
  if (req.get('x-admin-key') !== env.ADMIN_KEY) return res.sendStatus(403);
  res.json({ held: 420 });
});
app.get('/report', () => { throw new Error('cannot open /srv/toolshed/private/loans.csv'); });
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: env.DEBUG === 'true' ? err.stack : status < 500 ? 'Bad request' : 'Something went wrong' });
});
app.listen(3000);
== wrong server.js | adding the headers after the body parser, so refused bodies go out without them
import express from 'express';
import { env } from './config.js';

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use((req, res, next) => {
  res.set({ 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' });
  next();
});
app.post('/tools', (req, res) => res.status(201).json({ name: req.body?.name }));
app.get('/admin/deposits', (req, res) => {
  if (!env.ADMIN_KEY || req.get('x-admin-key') !== env.ADMIN_KEY) return res.sendStatus(403);
  res.json({ held: 420 });
});
app.get('/report', () => { throw new Error('cannot open /srv/toolshed/private/loans.csv'); });
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status < 500 ? 'Bad request' : env.DEBUG === 'true' ? err.stack : 'Something went wrong' });
});
app.listen(3000);
== tests
const both = (r) => {
  expect(r.headers['referrer-policy']).toBe('no-referrer');
  expect(r.headers['x-content-type-options']).toBe('nosniff');
};
test('with nothing set, an error reveals nothing', async () => {
  const r = await api.get('/report');
  expect(r.status).toBe(500);
  expect(r.text).not.toContain('private');
});
test('only the exact value true shows details', async () => {
  const { env } = load('config.js');
  env.DEBUG = 'False';
  expect((await api.get('/report')).text).not.toContain('private');
  env.DEBUG = 'true';
  expect((await api.get('/report')).text).toContain('private');
});
test('with no admin key set, nobody gets in', async () => {
  expect((await api.get('/admin/deposits')).status).toBe(403);
  expect((await api.get('/admin/deposits', undefined, { 'x-admin-key': 'admin' })).status).toBe(403);
});
test('the key that was set works, and a wrong one does not', async () => {
  load('config.js').env.ADMIN_KEY = 'long-random-value';
  expect((await api.get('/admin/deposits', undefined, { 'x-admin-key': 'long-random-value' })).status).toBe(200);
  expect((await api.get('/admin/deposits', undefined, { 'x-admin-key': 'nope' })).status).toBe(403);
});
test('adding a tool still works, with both headers', async () => {
  const r = await api.post('/tools', { name: 'Drill' });
  expect(r.status).toBe(201);
  both(r);
});
test('broken and huge bodies get 4xx, with both headers', async () => {
  const broken = await api.post('/tools', '{"x', { 'content-type': 'application/json' });
  expect(broken.status).toBe(400);
  both(broken);
  const huge = await api.post('/tools', { name: 'x'.repeat(30000) });
  expect(huge.status).toBe(413);
  both(huge);
});
== hint
Three tests in the starter ask "was it turned off?". Ask "was it turned on?" instead.
== hint
When nothing is set, `req.get(...)` and `env.ADMIN_KEY` are both `undefined`. Check for `!env.ADMIN_KEY` first.
== hint
Register the header middleware before `express.json`, so it has already run when the parser fails.
== why
The starter had two doors that opened by themselves: a fallback password and debugging that was on unless switched off. In a real app, stopping at startup when `ADMIN_KEY` is missing is better still, because you find out while deploying.
@end

## Containers

A **container** packages a program with the files it needs and runs it walled off from the rest of the machine. The wall is real but thin: containers share the host's operating system kernel, and the settings you choose decide how much gets through. You can't run Docker in this preview, so read this one and try it on your own machine.

@walk text Four problems in six lines
== code
FROM node:latest
ENV DATABASE_PASSWORD=spring-tools-2026
COPY . /app
WORKDIR /app
RUN npm install
CMD ["node", "server.js"]
== step 1
| problem 1 = a moving, large base
`latest` means whatever is newest on the day you build, so two builds differ. The full image also carries compilers and tools your server never uses. Name a version and a small variant, such as `FROM node:24-slim`, and rebuild regularly to pick up fixes.
== step 2
| problem 2 = a secret in the image
The password is stored inside the image. Anyone who can pull the image can read it, and a later line can't remove it from the history. Delete the line and pass the secret in when the container runs, from your platform's secret store.
== step 3
| also = what gets copied
`COPY .` takes everything in the folder, including a `.env` file or the `.git` history if they're there. List them in a file called `.dockerignore`.
== step 5
| problem 3 = versions not fixed
`npm install` may pick new versions. Copy the lockfile and use `npm ci --omit=dev`, which also leaves development tools out.
== step 6
| ask: No line names a user. Who does the server run as? :: root, the user with every right inside the container | a new unprivileged user that Docker creates | whoever typed docker run
| problem 4 = running as root
This base image starts as `root`. If someone takes over the server, they're root in the container, which makes every other weakness worse. Add `USER node`, an ordinary account that the official Node images already have.
@end

@rule Running a container
- Run as a non-root user.
- Drop all Linux **capabilities** (slices of root's power) and add back only what's needed.
- Never use `--privileged`, which hands over nearly everything.
- Never mount the Docker socket (`/var/run/docker.sock`). Whoever can talk to it controls the host.
- Make the file system read-only where you can, and limit memory and CPU.
- Keep secrets out of the image and out of build arguments. Scan images, and rebuild them when the base gets fixes.
@end

@spot text Toolshed's deployment file. Which line gives a break-in on the web container control of the whole machine?
== code
services:
  web:
    image: toolshed-web:1.8.2  ~~ A fixed version, so you know what's running.
    user: node  ~~ An ordinary account, not root.
    read_only: true  ~~ The program can't rewrite its own files.
    ports:
      - "443:3000"  ~~ A web server has to be reachable.
    volumes:
      - ./uploads:/app/uploads  ~~ Uploads need one place to be written.
      - /var/run/docker.sock:/var/run/docker.sock #!!
== why
The socket is the control channel of Docker on the host. A program that can reach it can start a new privileged container with the host's disk mounted. Running as `node` or `read_only` doesn't take that away if the account can use the socket, so don't mount it at all.
@end

## The cloud account

A cloud provider secures its buildings, hardware and platform. You secure what you set up on it: who can read a bucket (a cloud folder for files), what a server is allowed to do, what's reachable from the internet. This split is called **shared responsibility**.

Start closed here too. Storage is private unless there is a reason, the database isn't reachable from the public internet, admin accounts need a second factor, and the settings live in files that someone reviews.

A **role** is the set of permissions a program or person has. `*` in a permission means "everything", and "for now" tends to mean for years.

@code py Audit Toolshed's cloud settings
`config` has `buckets` (each with `name`, `public`), `ports` (each with `service`, `port`, `open_to`) and `roles` (each with `name`, `actions`). Return a list of finding strings, buckets first, then ports, then roles.
- A bucket is a finding unless `public` is exactly `False`. A missing value counts as public. Message: `public bucket: NAME`
- A port is a finding when `open_to` is `"internet"` and the port isn't `443`. Message: `open port: SERVICE PORT`
- A role is a finding when any action is `*` or ends with `:*`. One per role: `wildcard role: NAME`
== starter
def audit(config):
    return []
== solution
def audit(config):
    findings = []
    for b in config.get("buckets", []):
        if b.get("public") is not False:
            findings.append(f"public bucket: {b['name']}")
    for p in config.get("ports", []):
        if p["open_to"] == "internet" and p["port"] != 443:
            findings.append(f"open port: {p['service']} {p['port']}")
    for r in config.get("roles", []):
        if any(a == "*" or a.endswith(":*") for a in r["actions"]):
            findings.append(f"wildcard role: {r['name']}")
    return findings
== tests
config = {
    "buckets": [{"name": "photos", "public": False}, {"name": "exports", "public": True}, {"name": "backups"}],
    "ports": [{"service": "web", "port": 443, "open_to": "internet"}, {"service": "database", "port": 5432, "open_to": "internet"}, {"service": "cache", "port": 6379, "open_to": "private"}],
    "roles": [{"name": "web", "actions": ["files:read", "files:*"]}, {"name": "report", "actions": ["loans:read"]}, {"name": "old-admin", "actions": ["*", "*"]}],
}
check("finds everything, in order", audit(config), ["public bucket: exports", "public bucket: backups", "open port: database 5432", "wildcard role: web", "wildcard role: old-admin"])
check("a clean setup has no findings", audit({"buckets": [{"name": "a", "public": False}], "ports": [], "roles": [{"name": "r", "actions": ["loans:read"]}]}), [])
check("the text 'false' is not False", audit({"buckets": [{"name": "odd", "public": "false"}]}), ["public bucket: odd"])
== wrong
def audit(config):
    findings = []
    for b in config.get("buckets", []):
        if b.get("public"):
            findings.append(f"public bucket: {b['name']}")
    for p in config.get("ports", []):
        if p["open_to"] == "internet" and p["port"] != 443:
            findings.append(f"open port: {p['service']} {p['port']}")
    for r in config.get("roles", []):
        for a in r["actions"]:
            if a == "*" or a.endswith(":*"):
                findings.append(f"wildcard role: {r['name']}")
    return findings
== hint
`b.get("public")` is `None` when the key is missing. Which comparison treats `None` as a finding?
== hint
`any(...)` answers "does at least one action match?" once per role.
== why
The audit fails closed like the server did: anything that isn't clearly private is reported. Keeping cloud settings in files (often called infrastructure as code) lets a check like this run on every change, and lets a person review the change.
@end

@inspect Toolshed's admin console, the week before launch
Click the settings that need fixing.
== html
<main>
  <h2>Admin settings</h2>
  <ul>
    <li class="acct">Sign-in: <b>admin / admin123</b> (factory account, still active)</li>
    <li class="mfa">Second factor for admins: <b>Off</b></li>
    <li class="db">Database: <b>reachable from any address</b></li>
    <li class="samples">Sample app and test members: <b>Installed</b></li>
    <li class="tls">Plain HTTP: <b>Redirects to HTTPS</b></li>
    <li class="role">Website's database user: <b>owner, can drop tables</b></li>
    <li class="bk">Backups: <b>Nightly, private, restore tested</b></li>
  </ul>
</main>
== css
:host { font: 15px/1.6 system-ui; color: #1f2933; }
main { padding: 16px; }
ul { list-style: none; padding: 0; display: grid; gap: 8px; }
li { border: 1px solid #cbd2d9; border-radius: 8px; padding: 8px 12px; }
== issues
.acct :: A default account | The first thing anyone tries. Remove it and give each person their own account.
.mfa :: One password protects everything | Admin accounts can do the most damage, so they need a second factor.
.db :: A database on the open internet | Only the app server needs to reach it. Restrict it to the private network.
.samples :: Leftover sample code | Extra pages and accounts are extra ways in, and nobody maintains them. Remove them.
.role :: Far more rights than needed | The website reads and writes rows. An account that can drop tables turns one injection into total loss.
== why
The redirect and the backups were fine. Everything else is a setting nobody came back to.
@end

@web api Before Toolshed goes live
Unit checkpoint. Three problems are left, each from an earlier lesson. The old payment key was committed inside `server.js`; it has been revoked and a new one is in `.env` as `DEPOSIT_KEY`. A `/debug` route shows the environment. And in `policy.js`, a volunteer may do anything: they should only be able to `read` tools and `update` loans. Admins may still do everything.
== file server.js
import express from 'express';
import { refund } from './payments.js';
import { can } from './policy.js';

const DEPOSIT_KEY = 'test_old_7f3a9c';
const app = express();
app.use(express.json());

app.get('/debug', (req, res) => res.json(process.env));

app.post('/refunds', (req, res) => {
  const role = req.get('x-role'); // stands in for the session
  if (!can(role, 'refund', 'deposit')) return res.sendStatus(403);
  res.json(refund(DEPOSIT_KEY, req.body.loanId));
});

app.listen(3000);
== file policy.js
const rules = {
  admin: ['*'],
  volunteer: ['*'],
};

export function can(role, action, thing) {
  const allowed = rules[role] ?? [];
  return allowed.includes('*') || allowed.includes(`${thing}:${action}`);
}
== lock payments.js
// A pretend payment service. It accepts only the current key.
export function refund(key, loanId) {
  if (key !== 'test_new_b81d44') return { ok: false, error: 'key revoked' };
  return { ok: true, loanId };
}
== lock .env
DEPOSIT_KEY=test_new_b81d44
== solve server.js
import express from 'express';
import { refund } from './payments.js';
import { can } from './policy.js';

const app = express();
app.use(express.json());

app.post('/refunds', (req, res) => {
  const role = req.get('x-role');
  if (!can(role, 'refund', 'deposit')) return res.sendStatus(403);
  res.json(refund(process.env.DEPOSIT_KEY, req.body?.loanId));
});

app.listen(3000);
== solve policy.js
const rules = {
  admin: ['*'],
  volunteer: ['tool:read', 'loan:update'],
};

export function can(role, action, thing) {
  if (!Object.hasOwn(rules, role)) return false;
  return rules[role].includes('*') || rules[role].includes(`${thing}:${action}`);
}
== wrong policy.js | narrowing the wildcard to everything on loans and deposits
const rules = {
  admin: ['*'],
  volunteer: ['tool:read', 'loan:update', 'deposit:refund'],
};

export function can(role, action, thing) {
  const allowed = rules[role] ?? [];
  return allowed.includes('*') || allowed.includes(`${thing}:${action}`);
}
== wrong server.js | keeping the debug route behind a header anyone can send
import express from 'express';
import { refund } from './payments.js';
import { can } from './policy.js';

const app = express();
app.use(express.json());
app.get('/debug', (req, res) => (req.get('x-role') === 'admin' ? res.json(process.env) : res.sendStatus(403)));
app.post('/refunds', (req, res) => {
  if (!can(req.get('x-role'), 'refund', 'deposit')) return res.sendStatus(403);
  res.json(refund(process.env.DEPOSIT_KEY, req.body?.loanId));
});
app.listen(3000);
== tests
const refundAs = (role) => api.post('/refunds', { loanId: 7 }, { 'x-role': role });

test('an admin refund goes through with the current key', async () => {
  expect((await refundAs('admin')).data).toEqual({ ok: true, loanId: 7 });
});
test('the old key is gone from the code', async () => {
  expect(source('server.js')).not.toContain('test_old');
  expect(source('server.js')).not.toContain('test_new');
});
test('there is no debug route for anyone', async () => {
  expect((await api.get('/debug')).status).toBe(404);
  expect((await api.get('/debug', undefined, { 'x-role': 'admin' })).status).toBe(404);
});
test('volunteers and strangers cannot refund', async () => {
  expect((await refundAs('volunteer')).status).toBe(403);
  expect((await refundAs('constructor')).status).toBe(403);
  expect((await api.post('/refunds', { loanId: 7 })).status).toBe(403);
});
test('volunteers can still do their job', async () => {
  const { can } = load('policy.js');
  expect(can('volunteer', 'read', 'tool')).toBe(true);
  expect(can('volunteer', 'update', 'loan')).toBe(true);
  expect(can('volunteer', 'delete', 'tool')).toBe(false);
});
== hint
`process.env.DEPOSIT_KEY` reads the value from `.env`. Don't paste the new key into the code.
== hint
A debug route isn't needed in the live app at all. Delete it.
== hint
List exactly `'tool:read'` and `'loan:update'`. For a role you don't know, the answer is no.
== why
Each fix is small, and each was a default nobody revisited. In a real repository the old key stays in the history, which is why revoking it came first and deleting the line second.
@end

@ask
? Isn't my container already isolated from the machine?
Partly. It has its own view of files and processes, but it shares the kernel. Root inside, extra capabilities, a mounted socket or a mounted host folder all shrink the wall. Treat a container as one layer.
? Does my cloud provider handle security?
It handles the platform. A public bucket, an open database port and a role with `*` are your settings, and the provider will run them exactly as you wrote them.
? Is HSTS safe to switch on straight away?
Check that every part of the site works over HTTPS first. Browsers remember the instruction for the whole `max-age`, so a mistake can't be taken back quickly. Start with a short time and raise it.
@end

@card What should a missing or misspelled setting mean? :: The closed choice: debug off, access private, permission refused.
@card Why is mounting the Docker socket so dangerous? :: Whoever can talk to it can start containers with full access to the host.
@card Who secures a public storage bucket, you or the cloud provider? :: You. The provider secures the platform, and you secure what you configure.
