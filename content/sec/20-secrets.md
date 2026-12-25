---
title: Secrets in the wrong places
goal: Keep keys out of your code, and act in the right order when one leaks.
min: 27
needs: work/git-basics, api/express, react/state
---
Toolshed takes deposits through a payment service, which recognises Toolshed by a long password called an **API key**. A volunteer once saved that key in `config.js`, committed it, noticed, and removed it in the next commit. The file is clean now.

@term Is the old key really gone?
Find the key that used to be in `config.js`, and save it in a file called `found.txt`. `git log --oneline` lists the commits, and `git show` followed by a commit's id shows what that commit changed. `echo some-text > found.txt` writes a file. The key here is made up.
== setup
git init
write config.js "export const PAY_KEY = 'toolshed-demo-4f9a21';"
git add .
git commit -m "Take deposits online"
write config.js "export const PAY_KEY = process.env.PAY_KEY;"
git commit -am "Read the key from the environment"
== goals
You looked at a commit :: ran git show
found.txt holds the old key :: file found.txt has toolshed-demo-4f9a21
== solution
git log --oneline
git show HEAD
echo toolshed-demo-4f9a21 > found.txt
== hint
Run `git log --oneline` first. The newest commit is at the top, and `HEAD` is another name for it.
== hint
In the output of `git show`, a line starting with `-` was removed by that commit.
== why
Git keeps every version of every file. A later commit adds a new version and leaves the old one where it was, and everyone who cloned or fetched has a copy of both.
@end

A **secret** is any value that gets its holder in: passwords, API keys, tokens, private keys, database addresses with a password inside. The test is what a stranger could do after reading it.

@walk text What "delete it" really does
== code
commit 1: config.js contains the key
commit 2: config.js no longer contains it
a teammate clones the repository
you rewrite history to drop commit 1
== step 1
| your history = key
The key is now part of commit 1.
== step 2
| your history = key, then removal
| current files = clean
The files you look at are clean. The history holds both versions.
== step 3
| teammate's copy = key, then removal
A clone copies the whole history, the key included. So does a fork, a backup and a build server.
== step 4
| ask: Who still has the key now? :: anyone who copied it before the rewrite | nobody | only GitHub
| your history = clean
| teammate's copy = key, then removal
Rewriting changes your copy and the server's branch. It can't reach into anyone else's machine, and the server may keep old commits reachable for a while too.
@end

So the order of work after a leak is fixed, and history comes last.

@rule When a secret has leaked
1. **Revoke** it: tell the service that issued it to stop accepting it. From this moment the copy is useless.
2. **Issue** a new one, and give it to the places that need it.
3. **Check** the service's logs for use you didn't make, and tell the people who need to know.
4. **Clean up**: remove it from the code, logs and chat, and rewrite history only if it's still worth the disruption.
@end

A leak is anywhere the value reached someone or something that shouldn't have it: a public or private repository, a screenshot, a ticket, a log, a chat message.

@chat The key in the screenshot
It's Friday afternoon. Sam has posted a screenshot in Toolshed's volunteer chat, and the payment key is readable in it.
== goal
6
== script
[a] Sam: Oh no. You can see the payment key in that screenshot, can't you?
> Delete the message, quick. -> deleted (-1) It hides it from people who haven't looked. The key still works.
> Yes. Can you revoke it in the payment dashboard now? -> revoke (3) The one step that makes every copy useless.
> It's a private chat, so we're fine. -> private (-2) Private means a list of people and devices you don't control.
[deleted] Sam: Deleted. Phew.
> Now revoke it anyway: phones may have shown it, and the key still works. -> revoke (1) Back on track.
> Good. Sorted. -> end_bad (0) Nothing has changed for the key.
[private] Sam: That's thirty people, and two of them left last month but I think they're still in here...
> Then revoke it now. -> revoke (2) Right.
> Let's watch the logs and see if anything odd happens. -> end_bad (0) You'd learn about misuse after it happened.
[revoke] Sam: If I revoke it, online deposits stop until the new one is set up. It's the weekend rush.
> Create the new key, put it in the server's secret settings, restart, then revoke the old one in the same ten minutes. -> logs (3) A short overlap is fine when you do it at once and watch it.
> Wait until Monday, then. -> end_wait (-1) That leaves a working key in thirty pockets all weekend.
[logs] Sam: Done. New key is live, old one is dead. Anything else?
> Check the payment service's log for calls we didn't make since the screenshot was posted. -> end_good (2) You find out whether it was used.
> Change the database password too, and all the others. -> end_over (0) Those weren't exposed. Rotate what leaked, and keep your head.
END The screenshot is gone, and the key still opens the payment account. Deleting was never the fix.
[end_bad] Sam: OK, if you're sure.
END The key still works. You're now hoping.
[end_wait] Sam: Fine. Monday.
END A live key sat exposed for three days.
[end_good] Sam: No unknown calls. I'll write down what happened and turn off previews for that screen.
END Contained within the hour, checked, and written down. That's what a good leak looks like.
[end_over] Sam: That'll take all night.
END The leaked key is dealt with, but you never checked whether it was used.
== debrief
Revoke and replace first. Where stopping the old key would break things, make the new one, switch over and revoke at once. Then check the logs. Cleaning up the message is last.
@end

## Where secrets live

The code should say **which** secret it needs, and get the value from outside when it runs. The common way is an **environment variable**, a named value that the system hands to a program: `process.env.PAY_KEY`. On your machine they usually sit in a file called `.env`, which must be listed in `.gitignore` before the first commit.

Environment variables are convenient and fairly weak. Every part of the program can read them, and they can end up in crash reports and debug pages. A **secret manager**, a service that stores secrets, controls who reads each one and records it, is better once more than one person or machine is involved.

@term Stop tracking .env
Someone committed `.env`. Make git stop tracking it, keep the file on your disk, make sure it can't be added again, and commit. Real git has one command for the first part, `git rm --cached .env`. This terminal doesn't have it, so take the long way: move the file out, `git add .env` to record that it's gone, commit, and move it back.
== setup
mkdir app
cd app
git init
write server.js "start()"
write .env "PAY_KEY=toolshed-demo-4f9a21"
git add .
git commit -m "Start"
== goals
.env is no longer tracked :: not tracked .env
The file is still on your disk :: file app/.env has toolshed-demo-4f9a21
.gitignore lists it :: file app/.gitignore has .env
You made a commit for this :: commits main 2
.gitignore is committed :: tracked .gitignore
== solution
mv .env ../env.keep
git add .env
mv ../env.keep .env
echo .env > .gitignore
git add .gitignore
git commit -m "Stop tracking .env"
== hint
`mv .env ../env.keep` moves the file out of the project. Then `git add .env` stages its removal.
== hint
Move it back with `mv ../env.keep .env`, then write `.gitignore` with `echo .env > .gitignore`.
== hint
Stage `.gitignore` and commit. `git status` should no longer mention `.env`.
== why
The next commits are clean, but the key is still in the first one. In real life you'd now revoke it: this stops the next leak and does nothing about the past one.
@end

A browser is outside your walls. Everything you send it, including all your JavaScript, can be read with the developer tools. Build tools make this easy to miss: variables whose names start with `VITE_` or `NEXT_PUBLIC_` are copied **into** the browser code on purpose. A `.env` file protects nothing that ends up in that bundle.

@sort Toolshed's site is built with Vite. Who can read each value?
== buckets
Anyone who visits the site
Only the server and those who run it
== items
1 `VITE_MAP_KEY` in `.env`, used by a React component | The `VITE_` prefix copies it into the JavaScript that every visitor downloads.
2 `TEXT_KEY` in `.env`, read only in server code | It stays in the server process.
1 A key typed into a React file as a constant | The file is part of the bundle. Minifying it doesn't hide the text.
1 A token the server puts into the page as JSON | Whatever is sent to the browser can be read there, however it got into the page.
2 The database password read by an Express route that returns only tool names | The route uses it and never sends it.
== why
Ask where the value ends up, not which file it started in. `.env` only keeps it out of git.
@end

@web fullstack Move the key behind your own route
The reminder button sends a text message straight from React, with the key in the code. Move the sending to the server. The page calls `POST /api/reminders` with `{ loanId }` only. The server reads `process.env.TEXT_KEY`, looks up the phone number itself and writes the message itself. An unknown loan gets `404`.
== file src/App.jsx
import { useState } from 'react';
import { sendText } from '../server/textco.js';

const TEXT_KEY = 'demo-text-key-7c41';

export default function App() {
  const [status, setStatus] = useState('');

  async function remind() {
    await sendText(TEXT_KEY, '555-0142', 'Your ladder is due tomorrow.');
    setStatus('Reminder sent');
  }

  return (
    <main>
      <h1>Loan 7: ladder</h1>
      <button onClick={remind}>Send reminder</button>
      <p role="status">{status}</p>
    </main>
  );
}
== file server/index.js
import express from 'express';
import { loans } from './loans.js';

const app = express();
app.use(express.json());

app.listen(3000);
== lock server/textco.js
// A pretend texting service. Nothing is really sent.
export const sent = [];

export async function sendText(key, to, message) {
  if (key !== 'demo-text-key-7c41') throw new Error('Unknown key');
  sent.push({ to, message });
}
== lock server/loans.js
export const loans = new Map([['7', { tool: 'ladder', phone: '555-0142' }]]);
== lock .env
TEXT_KEY=demo-text-key-7c41
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('');

  async function remind() {
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ loanId: '7' }),
    });
    setStatus(res.ok ? 'Reminder sent' : 'Could not send');
  }

  return (
    <main>
      <h1>Loan 7: ladder</h1>
      <button onClick={remind}>Send reminder</button>
      <p role="status">{status}</p>
    </main>
  );
}
== solve server/index.js
import express from 'express';
import { loans } from './loans.js';
import { sendText } from './textco.js';

const app = express();
app.use(express.json());

app.post('/api/reminders', async (req, res) => {
  const loan = loans.get(String(req.body?.loanId));
  if (!loan) return res.status(404).json({ error: 'No such loan' });
  await sendText(process.env.TEXT_KEY, loan.phone, `Your ${loan.tool} is due tomorrow.`);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong server/index.js | a route that sends any text to any number, which lends your key to everyone
import express from 'express';
import { sendText } from './textco.js';

const app = express();
app.use(express.json());

app.post('/api/reminders', async (req, res) => {
  const { to = '555-0142', message = 'Your ladder is due tomorrow.' } = req.body ?? {};
  await sendText(process.env.TEXT_KEY, to, message);
  res.status(201).json({ ok: true });
});

app.listen(3000);
== wrong src/App.jsx | calling the new route but leaving the key in the browser code
import { useState } from 'react';

const TEXT_KEY = 'demo-text-key-7c41';

export default function App() {
  const [status, setStatus] = useState('');

  async function remind() {
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ loanId: '7', key: TEXT_KEY }),
    });
    setStatus(res.ok ? 'Reminder sent' : 'Could not send');
  }

  return (
    <main>
      <h1>Loan 7: ladder</h1>
      <button onClick={remind}>Send reminder</button>
      <p role="status">{status}</p>
    </main>
  );
}
== tests
test('the browser code holds no key and never calls the texting service', async () => {
  expect(source('src/App.jsx')).not.toContain('demo-text-key');
  expect(source('src/App.jsx')).not.toContain('textco');
});
test('the button sends the reminder through your server', async () => {
  await user.click(screen.getByRole('button', { name: 'Send reminder' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Reminder sent'));
  expect(load('server/textco.js').sent).toEqual([{ to: '555-0142', message: expect.stringMatching(/ladder/i) }]);
});
test('a caller cannot choose the number or the words', async () => {
  await api.post('/api/reminders', { loanId: '7', to: '555-9999', message: 'You won a prize' });
  for (const text of load('server/textco.js').sent) {
    expect(text.to).toBe('555-0142');
    expect(text.message).not.toContain('prize');
  }
});
test('an unknown loan gets 404', async () => {
  expect((await api.post('/api/reminders', { loanId: '99' })).status).toBe(404);
});
== hint
In `server/index.js`, add `app.post('/api/reminders', ...)` and import `sendText` there.
== hint
The only thing to trust from the request is which loan. Get the phone and tool from `loans`.
== why
The key stays on the server, and the new route can do one narrow thing. A real app would also require sign-in here and limit how often it can be called, or anyone could spam a member with reminders.
@end

## Make each leak smaller

Assume one secret will get out, and limit what it can do. Give each service and each environment (your laptop, testing, live) its **own** secret with only the rights it needs. Then you know which one leaked, replacing it breaks one thing, and a test key can't move real money.

Prefer secrets that expire soon. A build server can prove who it is with a short-lived signed token, a method called **OIDC** (OpenID Connect), and get temporary access to your cloud. Then there's no permanent cloud key stored in it to steal.

Logs are a common leak, because it's tempting to print a whole request. Remove secrets before writing.

@code js Redact before logging
Write `redact(value)`. It returns a copy in which the value of every key named `password`, `token`, `authorization`, `cookie` or `apiKey` is replaced with `"[redacted]"`, at any depth, inside arrays too, ignoring capital letters in key names. The original must not change.
== starter
function redact(value) {
  if (value.password) value.password = "[redacted]";
  return value;
}
== solution
const HIDE = ["password", "token", "authorization", "cookie", "apikey"];

function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, HIDE.includes(key.toLowerCase()) ? "[redacted]" : redact(inner)]),
  );
}
== tests
const entry = { user: "noor", password: "hunter2", headers: { Authorization: "Bearer abc", accept: "*/*" }, tries: [{ token: "t1" }, { token: "t2" }], apiKey: "k", note: null, count: 3 };
check("secrets are replaced at every depth", redact(entry), { user: "noor", password: "[redacted]", headers: { Authorization: "[redacted]", accept: "*/*" }, tries: [{ token: "[redacted]" }, { token: "[redacted]" }], apiKey: "[redacted]", note: null, count: 3 });
check("the original is untouched", entry.password, "hunter2");
check("nested originals too", entry.headers.Authorization, "Bearer abc");
check("plain values pass through", redact("hello"), "hello");
check("arrays stay arrays", Array.isArray(redact([1, 2])), true);
== wrong
function redact(value) {
  const copy = { ...value };
  for (const key of ["password", "token", "authorization", "cookie", "apiKey"]) {
    if (key in copy) copy[key] = "[redacted]";
  }
  return copy;
}
== hint
Handle three cases in order: an array, something that isn't an object (give it back), and an object.
== hint
`Object.entries(value)` gives pairs. Change the pairs and rebuild with `Object.fromEntries`.
== hint
The function calls itself on each inner value, so depth takes care of itself. Compare `key.toLowerCase()` with a list in small letters.
== why
Building a new value means the code that still needs the real password isn't affected. A list of key names misses secrets hiding in ordinary text, so the safer habit is to log only the fields you chose.
@end

@why Why a private repository isn't a safe place
Git was built so that every copy is complete, which is what lets people work offline and recover from a lost server. The price for secrets is that they travel with each copy: to every colleague's laptop, to build machines, to any tool you connect. A private repository can also be made public, or one account can be taken over. None of those events would matter much if the key weren't in there.
@end

@quiz A volunteer says: "Our repository is private, so one payment key for laptops, testing and the live site is fine. It's less to manage." What's the best answer?
+ Every copy of the repository carries the key, and one leak from anywhere exposes real money. Keep it out of the code and give each environment its own | Right. A test key that leaks from a laptop then can't charge anyone.
- It's fine until the repository is made public | Colleagues, build machines, connected tools and stolen accounts can all read a private repository.
- Use one key, but change it every year | A leaked key is useful today. A yearly change leaves it working for months, and it's still shared everywhere.

@end

Scanners can catch a key before it spreads. A **pre-commit hook**, a check git runs on your machine before saving a commit, can refuse it. On GitHub.com, **push protection for users** is on by default and blocks known kinds of secret from being pushed to public repositories. Protection for private repositories has to be switched on by the owner and needs a paid GitHub feature. Scanners recognise known formats, so they miss some secrets.

@ask
? Can I encrypt the .env file and commit it?
Some tools do this. Then there's one decryption key to protect, and everyone who has it can read everything. A secret manager gives finer control.
? Are public keys secrets?
No. Some services also give a "publishable" key meant for browsers. Read their documentation for what it can do, and never assume from the name.
? I committed a key but haven't pushed. Do I still revoke it?
If it has truly never left your machine, removing it from that commit before pushing is enough. If you're not sure, revoke it: that's cheaper than being wrong.
@end

@card A secret has leaked. What comes first? :: Revoke it, so that the copies stop working. Cleaning history comes last.
@card Is a <code>VITE_</code> or <code>NEXT_PUBLIC_</code> variable secret? :: No. It's copied into the code sent to the browser.
@card Why one secret per service and environment? :: A leak can do less, and you can replace it without breaking everything.
