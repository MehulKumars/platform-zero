---
title: Security in the design
goal: Find the trust boundaries in a design, and protect what crosses them.
min: 30
needs: sys/method, sys/storage-cdn
---
A clinic app shows your lab report at `/reports/5012`. You're logged in, the page uses HTTPS, and you change the address to `/reports/5013`.

@quiz You see a stranger's lab report. What was missing?
- Encryption of the connection | It was encrypted. HTTPS carried the stranger's report to you with nobody in between able to read it.
- A login | You were logged in. The server knew exactly who you were.
+ A check that this report belongs to you | Right. The server asked "who are you?" and never "may **you** see **this**?".
- Longer, unguessable ids | That makes guessing harder, and the report is still open to anyone who gets the link from a screenshot or a log.
@end

The first question is **authentication**, proving who someone is. The second is **authorization**, deciding what that person may do. The second has to be asked on the server, for **each object**, on every request. Breaking it is number one in the OWASP Top 10, a widely used list of web security risks, in its 2025 edition: "broken access control".

## Draw the line that data crosses

A **trust boundary** is a line in your design where data passes from something you control less to something you control more: browser to server, one company's service to yours, one customer's request to the shared database.

@rule Threat modelling, in five steps
1. **Assets:** what would hurt to lose, leak or change.
2. **Actors:** who touches the system, including strangers, customers, staff and your own services.
3. **Entry points:** every place data crosses a trust boundary.
4. At each, ask what could go wrong, with the six kinds below.
5. For each real risk, decide what prevents it, what would reveal it and what limits the damage.

| Kind of threat | The question |
|---|---|
| **Spoofing** | can someone pretend to be another? |
| **Tampering** | can data be changed that shouldn't be? |
| **Repudiation** | can someone deny what they did, with no record to show it? |
| **Disclosure** | can someone read what isn't theirs? |
| **Denial of service** | can someone stop others using it? |
| **Elevation of privilege** | can someone gain rights they weren't given? |
@end

The first letters spell **STRIDE**, a common checklist. It's there so that you don't only think of the attacks you already know.

@viz Threat model of a photo upload
Follow one upload, stopping at each arrow that crosses a boundary.
== draw
at = {"browser": (0, 1), "app": (2, 1), "storage": (4, 0), "resizer": (4, 2), "database": (2, 2.6)}
edges = [("browser", "app"), ("app", "database"), ("browser", "storage"), ("storage", "resizer")]
g = lambda path=None, hi=None: graph(edges, at=at, directed=True, path=path, hi=hi)
show(g(hi="database"), note="**Assets:** people's private photos, their accounts, and your bill. **Actors:** strangers, users, your own services. The browser is outside your control: anything it sends can be forged.")
show(g([("browser", "app")]), note="**Ask to upload.** Spoofing: require a session. Elevation: may this user add to **this** album? Denial of service: limit requests per user.")
show(g([("browser", "storage")]), note="**Upload with a signed link.** Tampering: the link names one key, a size limit and a short expiry. Denial of wallet: without a size limit, one user can store terabytes at your cost.")
show(g([("storage", "resizer")]), note="**The resizer opens the file.** A file is input too: check that it really is an image, and run the resizer with few rights, since a crafted file may attack the image library.")
show(g([("app", "database")]), note="**Records.** Disclosure: every query filters by owner. Repudiation: log who shared or deleted what, somewhere they can't edit.")
@end

@sort Which kind of threat is it?
== buckets
Spoofing
Tampering
Disclosure
Elevation of privilege
== items
1 Signing in with a password stolen from another site | The attacker passes for the real person.
2 Changing `price=30` to `price=1` in the request | Data is altered on the way in.
3 Reading another customer's invoice | Something private is seen.
4 A normal user calling the admin's delete endpoint | They do something their role doesn't allow.
1 Sending a webhook that claims to come from your payment provider | A fake sender. Checking the signature stops it.
3 A backup file left in a public bucket | Anyone can read it.
== why
Each kind points to a different defence: proof of identity against spoofing, server-side values and signatures against tampering, per-object checks against disclosure and elevation.
@end

## Nothing from outside is trusted

"Outside" means anything across a boundary: form fields, headers, cookies, files, and also the replies of other services. The server takes the price from its own database, never from the request.

@spot py A user can cancel anyone's booking. Which line is the hole?
== code
def cancel(request, db):
    user = require_session(request)  ~~ this proves who is asking, which is needed
    booking = db.get_booking(request.params["id"])  #!!
    if booking is None:
        return not_found()  ~~ a missing booking is handled
    db.delete(booking.id)  ~~ deletes what was fetched, which is the trouble, but the fetch chose it
    return ok()
== why
The booking is fetched by id alone. Fetch it by id **and** owner, `db.get_booking(id, owner=user.id)`, and answer "not found" otherwise, so that nobody can even learn which ids exist. A check at the gateway can't do this: it doesn't know who owns booking 88.
@end

One input deserves its own name. If your server fetches a URL that a user typed, to make a link preview say, the user is choosing where **your server** connects. From inside your network it can reach things the internet can't, such as an admin panel or a cloud's metadata service at `169.254.169.254`, which hands out credentials. This is **server-side request forgery**, SSRF.

@code py Refuse internal addresses
`allowed(url, resolve)` decides whether your server may fetch `url`. Allow only `http` and `https`. `resolve(host)` returns the list of IP addresses the name points to. Refuse if there are none, or if **any** of them isn't a public address. Python's `ipaddress.ip_address(text).is_global` tells you whether an address is public.
== starter
from urllib.parse import urlparse
import ipaddress

def allowed(url, resolve):
    return "localhost" not in url
== solution
from urllib.parse import urlparse
import ipaddress

def allowed(url, resolve):
    parts = urlparse(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return False
    addresses = resolve(parts.hostname)
    return bool(addresses) and all(ipaddress.ip_address(a).is_global for a in addresses)
== tests
names = {"news.example": ["93.184.216.34"], "evil.example": ["127.0.0.1"], "mixed.example": ["93.184.216.34", "10.0.0.7"], "localhost": ["127.0.0.1"], "169.254.169.254": ["169.254.169.254"], "files.example": ["93.184.216.34"]}
r = lambda host: names.get(host, [])
check("an ordinary page", allowed("https://news.example/a?b=1", r), True)
check("this machine", allowed("http://localhost/admin", r), False)
check("a public name pointing inside", allowed("https://evil.example/", r), False)
check("one private address among several", allowed("https://mixed.example/", r), False)
check("the metadata service", allowed("http://169.254.169.254/latest/", r), False)
check("other schemes", allowed("file://files.example/etc/passwd", r), False)
check("a name that doesn't resolve", allowed("https://nowhere.example/", r), False)
check("a public name with localhost in the path", allowed("https://news.example/localhost-guide", r), True)
== hint
`urlparse(url)` gives `.scheme` and `.hostname`.
== hint
Look at the addresses the name resolves to, not at the text of the URL. A name anyone owns can point at `127.0.0.1`.
== wrong
from urllib.parse import urlparse
import ipaddress
def allowed(url, resolve):
    host = urlparse(url).hostname
    return urlparse(url).scheme in ("http", "https") and host not in ("localhost", "127.0.0.1", "169.254.169.254")
== wrong
from urllib.parse import urlparse
import ipaddress
def allowed(url, resolve):
    p = urlparse(url)
    if p.scheme not in ("http", "https"): return False
    a = resolve(p.hostname)
    return bool(a) and ipaddress.ip_address(a[0]).is_global
== why
A list of banned names misses endless ways of writing the same place. A real fetcher must also connect to the very address it checked, since the name can change in between, and check again after every redirect. Network rules that stop this server reaching internal hosts are a good second wall.
@end

## Limit what one mistake can reach

Assume something will be broken into, and ask what the attacker gets then.

- **Least privilege:** each service gets only the rights it uses. The resizer can read uploads and write thumbnails, and can't touch the users table.
- **Secrets** live in a secrets manager, not in code, and are **rotated** (replaced on a schedule, and at once after a leak).
- **Tenant isolation:** when many customers share a system, the customer id is part of every key and every query, including cache keys.
- **Audit log:** who did what and when, in a place the actor can't change.

@why Why not trust the inside network?
A design where services accept any request from inside is safe until one machine is taken over, and then everything is open. If each service still checks who's calling and what they may do, one foothold gets one service's rights.
@end

Encryption helps with specific threats. **TLS** (the S in HTTPS) protects data on the way from being read or altered. **Encryption at rest** protects a stolen disk or backup. Neither helps when your own application reads the data for the wrong person, which is what happened at the clinic.

Passwords aren't encrypted at all. You store a **slow, salted hash**, made by a function built for passwords. Argon2id is the usual first choice today, and scrypt the next. Slow, so that guessing billions is costly. Salted (a random value per user), so that equal passwords don't look equal.

@web api Keep the tenants apart
Several companies share this server. The `x-company` header stands in for a checked session and says who is calling. `GET /invoices/:id` returns one invoice, `GET /invoices` lists them, and `POST /invoices` creates one. A company must only ever see and create its own. Someone else's invoice answers `404`.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/invoices', (req, res) => {
  res.json(db.prepare('select * from invoices').all());
});

app.get('/invoices/:id', (req, res) => {
  const row = db.prepare('select * from invoices where id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});

app.post('/invoices', (req, res) => {
  const { company, cents } = req.body;
  const made = db.prepare('insert into invoices (company, cents) values (?, ?)').run(company ?? req.get('x-company'), cents);
  res.status(201).json({ id: Number(made.lastInsertRowid) });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table invoices (id integer primary key, company text not null, cents integer not null);
  insert into invoices (company, cents) values ('birch', 1200), ('cedar', 9900), ('birch', 300);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  req.company = req.get('x-company');
  if (!req.company) return res.status(401).json({ error: 'sign in first' });
  next();
});

app.get('/invoices', (req, res) => {
  res.json(db.prepare('select * from invoices where company = ? order by id').all(req.company));
});

app.get('/invoices/:id', (req, res) => {
  const row = db.prepare('select * from invoices where id = ? and company = ?').get(req.params.id, req.company);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});

app.post('/invoices', (req, res) => {
  const made = db.prepare('insert into invoices (company, cents) values (?, ?)').run(req.company, req.body.cents);
  res.status(201).json({ id: Number(made.lastInsertRowid) });
});

app.listen(3000);
== wrong server.js | guarding the single invoice but leaving the list open
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());
app.get('/invoices', (req, res) => {
  if (!req.get('x-company')) return res.status(401).end();
  res.json(db.prepare('select * from invoices').all());
});
app.get('/invoices/:id', (req, res) => {
  if (!req.get('x-company')) return res.status(401).end();
  const row = db.prepare('select * from invoices where id = ? and company = ?').get(req.params.id, req.get('x-company'));
  if (!row) return res.status(404).end();
  res.json(row);
});
app.post('/invoices', (req, res) => {
  const made = db.prepare('insert into invoices (company, cents) values (?, ?)').run(req.get('x-company'), req.body.cents);
  res.status(201).json({ id: Number(made.lastInsertRowid) });
});
app.listen(3000);
== wrong server.js | still believing a company name sent in the body
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => (req.get('x-company') ? next() : res.status(401).end()));
app.get('/invoices', (req, res) => res.json(db.prepare('select * from invoices where company = ? order by id').all(req.get('x-company'))));
app.get('/invoices/:id', (req, res) => {
  const row = db.prepare('select * from invoices where id = ? and company = ?').get(req.params.id, req.get('x-company'));
  if (!row) return res.status(404).end();
  res.json(row);
});
app.post('/invoices', (req, res) => {
  const made = db.prepare('insert into invoices (company, cents) values (?, ?)').run(req.body.company ?? req.get('x-company'), req.body.cents);
  res.status(201).json({ id: Number(made.lastInsertRowid) });
});
app.listen(3000);
== tests
const as = (company) => ({ 'x-company': company });

test('the list has only the caller\'s invoices', async () => {
  const r = await api.get('/invoices', undefined, as('birch'));
  expect(r.data.map((i) => i.cents)).toEqual([1200, 300]);
});
test('someone else\'s invoice is not found', async () => {
  expect((await api.get('/invoices/2', undefined, as('birch'))).status).toBe(404);
  expect((await api.get('/invoices/2', undefined, as('cedar'))).data.cents).toBe(9900);
});
test('a new invoice belongs to the caller, whatever the body says', async () => {
  await api.post('/invoices', { company: 'cedar', cents: 5 }, as('birch'));
  expect(db('select company from invoices where cents = 5')[0].company).toBe('birch');
});
test('without a company nothing is shown', async () => {
  expect((await api.get('/invoices')).status).toBe(401);
});
== hint
Take the company from one place only, the header, and never from the body.
== hint
Every `select` needs `where company = ?`, including the list.
== why
Setting `req.company` once, before all routes, gives the rest of the code one trusted value to use. Larger systems also have the database enforce it, for example with PostgreSQL's row level security, so that one forgotten `where` isn't a leak.
@end

@inspect Three holes in one design
A team's plan for a file sharing service. Click the three parts that are unsafe.
== html
<main>
  <h3>FileDrop, design v2</h3>
  <p class="edge">Gateway: checks the login token. Services behind it trust any request.</p>
  <p class="up">Uploads go straight to storage with a signed link that expires in 10 minutes.</p>
  <p class="bucket">The storage bucket is public so that downloads are fast. File names are random.</p>
  <p class="tls">All traffic uses HTTPS.</p>
  <p class="key">The database password is in <code>config.js</code> in the repository.</p>
  <p class="log">Every share and delete is written to an append-only audit log.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 16px; max-width: 30rem; display: grid; gap: 10px; }
h3, p { margin: 0; }
p { padding: 10px 12px; border: 1px solid #c9d2dc; border-radius: 8px; }
== issues
.edge :: Only the front door checks | A login says who someone is, not what they may open. Each service must check the right to each file, and calls between services need authentication too.
.bucket :: Public storage | Anyone who gets a link, from a log or a forwarded message, can read the file for ever, and you can't take access back. Keep it private and issue short signed links.
.key :: Secret in the code | Everyone with the repository, and every copy of it, has the password. Put it in a secrets manager and rotate it, since history keeps the old one.
== why
None of the three is a clever attack. Each is a shortcut that trusts someone too much: everyone inside, anyone with a link, anyone with the code.
@end

One attack aims at your bill. In a **denial of wallet**, nothing breaks, and you pay. A public 50 MB file downloaded 100,000 times is 5,000 GB of traffic, about 500 dollars at roughly 0.10 dollars a GB. Set size limits, rate limits and a spending alert.

@open Threat model a password reset. List what could go wrong and what you'd do about each.
== model
Assets: accounts. Entry points: the "forgot password" form, the link in the email, the form that sets the new password. Disclosure: the form answers the same whether or not the address has an account, and takes about as long. Denial of service and nuisance: rate limit per address and per IP, so nobody can be flooded with mail. Spoofing: the link holds a long random token, stored hashed, valid for perhaps 15 minutes and for one use only; a new request cancels older ones. Tampering: the account is taken from the stored token, never from a field in the form. Elsewhere: build the link from a configured domain, not from the request's Host header. Repudiation and detection: log requests and resets, email the owner that the password changed, and end their other sessions.
== rubric
- Doesn't reveal whether an account exists
- The token is random, short-lived and single use
- Rate limits the form
- Takes the account from the token, not from user input
- Tells the owner, and ends old sessions
@end

@deep The rest of the 2025 list, and your dependencies
After broken access control come security misconfiguration and then software supply chain failures: code you didn't write, but run. Pin versions with a lock file, update on purpose, remove packages you don't use, and give your build system no more secrets than it needs. SSRF, which had its own place in the 2021 list, is now counted under broken access control.
@end

@ask
? Is it enough to validate input in the browser?
No. That's help for honest users. Anyone can send your server a request without your page, so every check that matters runs on the server.
? Should I write my own login?
Prefer a well used library or an identity provider. Sessions, resets and second factors have many small traps.
? Where do I start with an existing system?
Draw it, mark the boundaries, and check access control on every endpoint first. It's the most common hole and often the cheapest to close.
@end

@card What's the difference between authentication and authorization? :: Authentication proves who you are. Authorization decides what you may do, checked on the server for each object.
@card What is SSRF? :: A user chooses a URL that your server fetches, and reaches things inside your network.
@card What does encryption at rest not protect against? :: Your own application reading the data for the wrong person.
