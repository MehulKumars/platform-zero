---
title: Logs and the bad day
goal: Record what matters, and act in order when something goes wrong.
min: 30
needs: api/errors-logs
---
A Toolshed member writes: "My deposit was refunded to a card that isn't mine." Someone asks what happened, when, and who else it happened to. The server's log for that week reads `error`, `ok`, `ok`, `error`.

@quiz Which one record would help most with that message?
- "A refund was processed successfully" | Which refund, to where, and who asked for it?
- The complete request, with every header and the full body | It has the facts, and also the session cookie and possibly card details. Now the log itself is worth stealing.
+ "10:42:07Z, staff member 12, changed payout card for member 88, from address 203.0.113.9, request 5f1c" | Right. When, who, what, to whom, from where, and an id that ties it to other lines. No secrets.
- "Refund function entered" | Useful while writing the function. It says nothing about any person or effect.
@end

A log you write for security has one job: to let someone later work out what happened. You decide what goes in it long before you need it.

@rule What to log
**Events:** sign-ins (successful and failed), refused access, rejected input, changes to passwords, factors, roles and payment details, admin actions, data exports, server errors.

**In each entry:** when (with time zone), where (which app and route), who (the account, and the address it came from), what (the event and its result), and a **request id** shared by all lines from one request.

**Never:** passwords, session ids, tokens, keys, full card numbers, or whole request bodies. Keep personal data to what you need to answer "who".
@end

@sort Log it, log a masked form, or keep it out?
== buckets
Log as it is
Mask or shorten first
Never log
== items
1 The id of the member whose role changed | It's the point of the event.
1 The time and the route of a refused request | Needed to build a timeline.
2 The email address typed into a failed sign-in | It helps to spot an attack on many accounts, but it's personal data, and people sometimes type a password into that box. Keep part of it, or a keyed hash.
2 A bank account number on a payout change | The last few digits are enough to recognise it.
3 The password that failed | It's probably one typo away from the real one.
3 The session id of the signed-in staff member | Anyone reading the log could act as them.
== why
Ask what a person reading the log could do with each value. If they could sign in, pay or impersonate with it, it stays out.
@end

## One event, one line

A **structured** log writes each event as one object on one line, usually JSON, so a program can filter by field. It also closes a hole. If you glue user input into a line of text, a value containing a line break starts a new line, and the new line can say anything.

@predict js A member's "name" contains a line break. How many lines does each version produce?
const name = 'ada\n10:00 admin signed in';
const glued = 'login failed for ' + name;
const structured = JSON.stringify({ event: 'login_failed', name });
console.log(glued.split('\n').length, structured.split('\n').length);
== options
2 1
1 1
2 2
== output
2 1
== why
The glued version now contains a second line that looks like a real entry about an admin. This is **log injection**.
== step 2
| glued = two lines
The `\n` inside `name` is a real line break, and joining text keeps it.
== step 3
| structured = one line
`JSON.stringify` writes a line break inside a string as the two characters `\` and `n`, so the value can't end the line.
@end

@web api Write security events that can be trusted
Fill in `securityLog(event, details)`. It prints **one** JSON line with `time` (from `clock.now()`, as an ISO string), `event`, and only these fields from `details`: `requestId`, `actor`, `target`, `ip`, `outcome`. Line breaks in any value must be removed. Then call it on the two routes: `login` with outcome `ok` or `fail` (the actor is the name tried), and `loan_denied` when a member asks for someone else's loan (actor is the member, target is the loan id). Use `req.id` and `req.ip`.
== file server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { checkLogin, loanOwner } from './data.js';
import { securityLog } from './log.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.id = randomUUID();
  next();
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  console.log('login ' + name + ' ' + password);
  if (!checkLogin(name, password)) return res.sendStatus(401);
  res.json({ name });
});

app.get('/loans/:id', (req, res) => {
  const member = req.get('x-user'); // stands in for the session
  if (loanOwner(req.params.id) !== member) return res.sendStatus(404);
  res.json({ id: req.params.id });
});

app.listen(3000);
== file log.js
import { clock } from './clock.js';

export function securityLog(event, details) {
}
== lock data.js
export const checkLogin = (name, password) => name === 'ada' && password === 'ladder-kettle-moss';
export const loanOwner = (id) => ({ 5: 'ada', 6: 'ben' })[id];
== lock clock.js
export const clock = { now: () => Date.now() };
== solve server.js
import express from 'express';
import { randomUUID } from 'node:crypto';
import { checkLogin, loanOwner } from './data.js';
import { securityLog } from './log.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.id = randomUUID();
  next();
});

app.post('/login', (req, res) => {
  const { name, password } = req.body ?? {};
  const ok = checkLogin(name, password);
  securityLog('login', { requestId: req.id, actor: name, ip: req.ip, outcome: ok ? 'ok' : 'fail' });
  if (!ok) return res.sendStatus(401);
  res.json({ name });
});

app.get('/loans/:id', (req, res) => {
  const member = req.get('x-user');
  if (loanOwner(req.params.id) !== member) {
    securityLog('loan_denied', { requestId: req.id, actor: member, target: req.params.id, ip: req.ip, outcome: 'refused' });
    return res.sendStatus(404);
  }
  res.json({ id: req.params.id });
});

app.listen(3000);
== solve log.js
import { clock } from './clock.js';

const FIELDS = ['requestId', 'actor', 'target', 'ip', 'outcome'];
const clean = (value) => String(value).replace(/[\r\n\u2028\u2029]/g, '').slice(0, 200);

export function securityLog(event, details) {
  const entry = { time: new Date(clock.now()).toISOString(), event };
  for (const field of FIELDS) {
    if (details[field] !== undefined) entry[field] = clean(details[field]);
  }
  console.log(JSON.stringify(entry));
}
== wrong log.js | spreading every detail into the line, so whatever a caller passes is recorded
import { clock } from './clock.js';

export function securityLog(event, details) {
  console.log(JSON.stringify({ time: new Date(clock.now()).toISOString(), event, ...details }));
}
== wrong log.js | relying on JSON escaping and leaving the line breaks in the values
import { clock } from './clock.js';

export function securityLog(event, details) {
  const entry = { time: new Date(clock.now()).toISOString(), event };
  for (const f of ['requestId', 'actor', 'target', 'ip', 'outcome']) if (details[f] !== undefined) entry[f] = details[f];
  console.log(JSON.stringify(entry));
}
== tests
const events = () => logs().flatMap((t) => { try { const o = JSON.parse(t); return o.event ? [o] : []; } catch { return []; } });

test('a good sign-in and a bad one are both recorded', async () => {
  load('clock.js').clock.now = () => 0;
  expect((await api.post('/login', { name: 'ada', password: 'ladder-kettle-moss' })).status).toBe(200);
  expect((await api.post('/login', { name: 'ada', password: 'guess-one' })).status).toBe(401);
  expect(events().map((e) => e.outcome)).toEqual(['ok', 'fail']);
  expect(events()[0]).toMatchObject({ event: 'login', actor: 'ada', time: '1970-01-01T00:00:00.000Z' });
  expect(events()[0].requestId).toBeTruthy();
});
test('no password reaches the log', async () => {
  await api.post('/login', { name: 'ada', password: 'ladder-kettle-moss' });
  expect(logs().join(' ')).not.toContain('kettle');
});
test('asking for another member\'s loan is recorded', async () => {
  expect((await api.get('/loans/6', undefined, { 'x-user': 'ada' })).status).toBe(404);
  expect(events()[0]).toMatchObject({ event: 'loan_denied', actor: 'ada', target: '6' });
});
test('your own loan opens without a warning', async () => {
  expect((await api.get('/loans/5', undefined, { 'x-user': 'ada' })).status).toBe(200);
  expect(events()).toEqual([]);
});
test('only the listed fields are written', async () => {
  load('log.js').securityLog('test', { actor: 'ada', password: 'oops', token: 'oops' });
  expect(logs().join(' ')).not.toContain('oops');
});
test('line breaks are removed from values', async () => {
  load('log.js').securityLog('test', { actor: 'ada\r\nfake line' });
  expect(events()[0].actor).toBe('adafake line');
});
== hint
Start with an object holding `time` and `event`, then copy over only the names in a list you wrote.
== hint
`String(value).replace(/[\r\n]/g, '')` removes both kinds of line break.
== hint
Log before you `return` the refusal, and log the success too.
== why
The list of allowed fields is what protects you later, when someone calls `securityLog` with the whole request body. JSON would have escaped the breaks, but removing them as well keeps the value safe if another tool prints it as plain text.
@end

Writing the line isn't the end. Send logs somewhere the app itself can't edit or delete, so a break-in can't erase its own tracks. Decide how long you keep them. Then pick a **few** alerts that a named person will act on, such as many failed sign-ins followed by a success, or a new admin.

@code py Find the guess that worked
`events` is a list in time order, each with `account` and `outcome` (`"ok"` or `"fail"`). Return the accounts, sorted and without repeats, where a success came after at least `limit` failures **in a row** for that account. A success resets that account's count.
== starter
def suspicious(events, limit):
    return []
== solution
def suspicious(events, limit):
    streak = {}
    found = set()
    for e in events:
        name = e["account"]
        if e["outcome"] == "fail":
            streak[name] = streak.get(name, 0) + 1
        else:
            if streak.get(name, 0) >= limit:
                found.add(name)
            streak[name] = 0
    return sorted(found)
== tests
e = lambda pairs: [{"account": a, "outcome": o} for a, o in pairs]
check("many failures then a success", suspicious(e([("ada", "fail"), ("ada", "fail"), ("ada", "fail"), ("ada", "ok")]), 3), ["ada"])
check("too few failures", suspicious(e([("ada", "fail"), ("ada", "ok")]), 3), [])
check("an earlier success resets the count", suspicious(e([("ben", "fail"), ("ben", "fail"), ("ben", "ok"), ("ben", "fail"), ("ben", "ok")]), 3), [])
check("accounts are counted apart, even when mixed", suspicious(e([("cy", "fail"), ("dee", "fail"), ("cy", "fail"), ("dee", "ok"), ("cy", "ok")]), 2), ["cy"])
check("no success, nothing to report here", suspicious(e([("eve", "fail")] * 9), 3), [])
== wrong
def suspicious(events, limit):
    fails = {}
    ok = set()
    for e in events:
        if e["outcome"] == "fail":
            fails[e["account"]] = fails.get(e["account"], 0) + 1
        else:
            ok.add(e["account"])
    return sorted(a for a in ok if fails.get(a, 0) >= limit)
== hint
Keep a count per account in a dictionary, and walk the events once.
== hint
On a success, look at the count **before** you reset it.
== why
Order matters. Three failures spread over months with successes between them are typos. A run of failures ending in a success is what a working password guess looks like. Failures with no success deserve their own alert.
@end

## When it happens

An **incident** is an event that harms, or is about to harm, your data or service. The worst time to decide who does what is during one, so write the order down beforehand. US guidance from NIST (SP 800-61, revision 3, 2025) folds this into everyday risk management, using the six headings of its Cybersecurity Framework 2.0: govern, identify, protect, detect, respond and recover. The working order looks like this.

@rule The order on the day
1. **Prepare** (before): contacts, who decides, where logs are, backups you have actually restored.
2. **Detect and record:** confirm something is wrong, and start a written timeline at once.
3. **Contain:** stop the harm from growing. Revoke the key, disable the account, block the route.
4. **Preserve:** copy logs and the affected system before changing more.
5. **Remove the cause,** then **recover** and watch closely.
6. **Tell** those who must know: your own people, affected members, and where the law requires it, a regulator.
7. **Review without blame:** what allowed it, what slowed you, what changes.
@end

Steps 3 and 4 pull against each other. Cleaning up feels right, but wiping the server removes the record of how they got in and what they took. Cut it off first, keep the evidence, then rebuild.

About telling: under the EU's **GDPR**, an organisation must notify the data protection authority of a personal data breach within 72 hours of becoming aware of it, where feasible, unless the breach is unlikely to put people at risk. Other countries and contracts have their own rules, so find yours while things are calm.

@walk text Building the timeline from four lines
The member's complaint again. These are Toolshed's structured logs, shortened.
== code
09:58 login   fail  staff12  203.0.113.9   (7 times)
10:01 login   ok    staff12  203.0.113.9
10:42 payout_changed  staff12 -> member88
10:43 refund    staff12 -> member88  40.00
== step 1
| known = someone is guessing staff12's password
Seven failures from one address in a short burst.
== step 2
| known = one guess worked at 10:01
From this moment, treat everything that account does from that address as suspect.
== step 3 4
| known = payout card changed, then a refund sent to it
This matches the complaint. It's a fact about member 88. It doesn't yet say member 88 is the only one.
== step
| ask: What do you search for next? :: every action by staff12, and every sign-in from 203.0.113.9 | only other refunds to member 88 | the newest error messages
| next = widen by actor and by address
The same account may have touched others, and the same address may have tried other accounts.
== step
| do = end staff12's sessions, reset the password, require a second factor
Containment first. Only then repair member 88's details.
@end

@chat A token has been posted in public
A tester messages you: a Toolshed deploy token is visible in a public paste. You're on call. Take the first hour.
== goal
5
== script
[a] Kim (tester): This looks like our deploy token. It was posted three hours ago. What do we do?
> Delete the paste if we can, then see whether anyone used it. -> slow (-2) Copies may exist, and the token still works while you chase the paste.
> I'm revoking it now and issuing a new one. Can you save a copy of the paste and note the time you saw it? -> revoked (2) The harm can't grow, and the evidence is kept.
> Probably a test token. I'll look on Monday. -> ignored (-3) Guessing that it's harmless is how small leaks become large ones.
[revoked] Kim: Revoked. The new one is in the secret store. Now what?
> Check the deploy and cloud logs for anything done with the old token since it was posted, and before. Write times down as we go. -> checked (2) The paste may not be where it first leaked, so look further back too.
> All done, the token's dead. -> closed (-1) You've stopped new use. You don't know what already happened.
[checked] Kim: There's one deploy nobody recognises, two hours ago.
> Roll back and wipe that server right away. -> wiped (-1) Acting fast is good, but you just destroyed the only record of what they ran.
> Take the server out of service, copy its disk and logs, rebuild from the last good commit. Then tell the lead, who decides about members and regulators. -> good (2) Contained, evidence kept, and the right person brought in early.
[slow] Kim: The paste is gone, but the cloud bill just jumped.
END The token was used while you were tidying up. Revoke first.
[ignored] Kim: ...if you say so.
END By Monday there's a lot to explain.
[closed] Kim: OK!
END A change made with the old token is still running.
[wiped] Kim: Rebuilt. So what did they take?
END Nobody can say.
[good] Kim: On it. Timeline is in the shared doc.
END The hour went to stopping, keeping, finding and telling, in that order.
== debrief
Revoke, keep the evidence, find out what was done, tell whoever decides. A written timeline makes every later step possible.
@end

@open Write the timeline and three follow-ups for this: a volunteer's laptop was stolen on Tuesday evening with their Toolshed session still signed in. They reported it on Thursday. The logs show a member list export on Wednesday at 02:14 from an unfamiliar address.
== model
**Timeline.** Tue evening: laptop stolen (volunteer's account). Wed 02:14: member list exported by that account from an unfamiliar address (logs). Thu: theft reported; sessions for the account revoked, password and second factor reset, logs copied. Still unknown: what else the session did, and how many members were in the export.

**Actions now.** Search all events for that account and that address. Count the records exported and which fields. Pass that to the person who decides about notifying members and the authority, noting when we became aware.

**Follow-ups.** (1) Idle and absolute session timeouts, so a stolen session dies by itself. (2) Exports need a fresh sign-in, and raise an alert. (3) An easy, blame-free way to report a lost device at any hour. Each has an owner and a date.
== rubric
- Gives times in order and separates what's known from what isn't
- Revokes the session before anything else
- Finds out what data left, and passes the notification decision to a named person
- Follow-ups fix causes (session lifetime, export protection, reporting), with no blaming of the volunteer
@end

@deep Why "without blame"
If people expect to be punished, they report late and leave out the awkward parts, and you lose the two things a review needs. The volunteer in the exercise waited a day and a half. A review asks why reporting felt hard, and why one stolen laptop was enough, instead of who to be angry with. Deliberate wrongdoing is a different matter and goes elsewhere.
@end

@ask
? How long should I keep security logs?
Long enough to investigate something you notice late, and no longer than your privacy rules allow, since logs hold personal data. Many teams pick some months, write the number down and delete on schedule.
? Do I need special tools?
Not to start. One JSON line per event, kept somewhere the app can't rewrite, and two or three alerts a person reads will answer most questions. Add tools when searching gets slow.
? Should I tell members if I'm not sure they were affected?
That decision belongs to a named person with legal advice, using what you know and when you knew it. Your job is to give them facts early, including what you can't rule out.
@end

@card Name five things a security log entry should answer. :: When, where, who, what happened and the result, plus a request id to join lines.
@card How can user input forge log lines, and what stops it? :: With line breaks. Write structured one-line entries and remove the breaks.
@card First move when a token leaks? :: Revoke it and issue a new one, then preserve the evidence and check what it was used for.
@card GDPR's time limit for notifying the authority of a breach? :: 72 hours from becoming aware, where feasible, unless risk to people is unlikely.
