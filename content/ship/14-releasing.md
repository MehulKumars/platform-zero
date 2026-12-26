---
title: Releasing without fear
goal: Turn a change on for a few people, watch it, and keep a way back.
min: 20
v: 2
needs: ship/deploying, api/schema-changes
---
A gym's booking app has a new checkout. Marketing will announce it on Monday. The developers are nervous about putting it live on Monday morning.

@pic Two different moments
<svg viewBox="0 0 460 140">
  <path d="M15 70h430"/>
  <circle class="solid" cx="90" cy="70" r="9"/><text x="90" y="40">deploy</text><text class="soft" x="90" y="100">code is on servers</text>
  <circle class="solid" cx="360" cy="70" r="9"/><text x="360" y="40">release</text><text class="soft" x="360" y="100">people can use it</text>
  <rect class="dash" x="105" y="58" width="240" height="24" rx="6"/>
  <text x="225" y="132">there, but switched off</text>
</svg>
== alt
A timeline with two points. First the deploy puts the code on servers. Later the release lets people use it.
@end

@quiz What's the calmest plan?
- Deploy on Monday, just before the announcement | Any surprise now arrives in front of the biggest crowd.
+ Deploy it last week switched off, try it with staff, and switch it on on Monday | Right. **Deploying** puts code on servers. **Releasing** lets people use it.
- Wait until there are no bugs left | You can't know that without people using it.
@end
## Switch it on for a few

The switch is the feature flag you met in [Working as a team](#/learn/ship/team-flow). A real one can list who gets the feature early, give it to a percentage of everyone else, and turn it off without a deploy. That last part is the **kill switch**.

@word kill switch, kill switches :: A flag that turns a feature off at once, without deploying anything.

### The same people every time

The starting code below rolls dice with `Math.random()`. At 20 percent, a person shouldn't see the new checkout on one visit and the old one on the next. A **hash function** helps: it turns any text into a long jumble of characters, and the same text always gives the same jumble. In Node, `createHash()` from `node:crypto` makes one.

@pic Every user gets a fixed number from 0 to 99
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="20" width="200" height="44" rx="8"/><text class="code" x="110" y="48">checkout:ravi</text>
  <path d="M210 42h40"/><path class="solid" d="M250 34l12 8-12 8z"/>
  <rect class="main" x="272" y="20" width="178" height="44" rx="8"/><text x="361" y="48">hash: number 13</text>
  <rect class="mark" x="10" y="100" width="88" height="36" rx="6"/>
  <rect class="box" x="98" y="100" width="352" height="36" rx="6"/>
  <text x="54" y="124">0 to 19</text><text x="274" y="124">20 to 99</text>
  <text class="soft" x="54" y="156">new</text><text class="soft" x="274" y="156">old</text>
</svg>
== alt
A flag name and a user name go through a hash and give the number 13. Numbers from 0 to 19 see the new checkout, the rest see the old one.
@end

Raising 20 to 60 keeps the first group and adds more. The flag's name goes into the hash, so another feature picks other people.

@web api Build the flag
`isOn(flag, userId)` decides who sees the new checkout. When `flag.on` is false, nobody does. People in `flag.allow` do. Otherwise `flag.percent` of users do: the same user always gets the same answer, raising the percentage removes nobody, and another flag picks other people.
== file flags.js
export function isOn(flag, userId) {
  return Math.random() * 100 < flag.percent;
}
== lock server.js
import express from 'express';
import { isOn } from './flags.js';

const flag = { name: 'new-checkout', on: true, percent: 0, allow: ['meera'] };
const app = express();
app.use(express.json());

app.get('/checkout', (req, res) => {
  res.json({ version: isOn(flag, String(req.query.user)) ? 'new' : 'old' });
});

// In a real product, only staff who are logged in may call this.
app.patch('/flag', (req, res) => res.json(Object.assign(flag, req.body)));

app.listen(3000);
== solve flags.js
import { createHash } from 'node:crypto';

function bucket(flagName, userId) {
  const digest = createHash('sha256').update(`${flagName}:${userId}`).digest('hex');
  return parseInt(digest.slice(0, 8), 16) % 100;
}

export function isOn(flag, userId) {
  if (!flag.on) return false;
  if (flag.allow.includes(userId)) return true;
  return bucket(flag.name, userId) < flag.percent;
}
== wrong flags.js | leaving the flag's name out, so the same unlucky people test every feature
export function isOn(flag, userId) {
  if (!flag.on) return false;
  if (flag.allow.includes(userId)) return true;
  let sum = 0;
  for (const c of userId) sum = (sum * 31 + c.charCodeAt(0)) % 9973;
  return sum % 100 < flag.percent;
}
== wrong flags.js | checking the list before the switch, so turning it off doesn't turn it off
import { createHash } from 'node:crypto';

export function isOn(flag, userId) {
  if (flag.allow.includes(userId)) return true;
  if (!flag.on) return false;
  const digest = createHash('sha256').update(`${flag.name}:${userId}`).digest('hex');
  return parseInt(digest.slice(0, 8), 16) % 100 < flag.percent;
}
== tests
const version = async (user) => (await api.get('/checkout?user=' + user)).data.version;
const set = (change) => api.patch('/flag', change);
const newOnes = async () => {
  const got = [];
  for (let i = 0; i < 200; i++) if ((await version('user' + i)) === 'new') got.push(i);
  return got;
};
test('at 0 percent, only the people on the list get it', async () => {
  expect(await version('meera')).toBe('new');
  expect(await newOnes()).toHaveLength(0);
});
test('at 20 percent, roughly a fifth get it, and keep it', async () => {
  await set({ percent: 20 });
  const first = await newOnes();
  expect(first.length).toBeGreaterThan(20);
  expect(first.length).toBeLessThan(65);
  expect(await newOnes()).toEqual(first);
});
test('raising the percentage takes nobody away', async () => {
  await set({ percent: 20 });
  const before = await newOnes();
  await set({ percent: 60 });
  const after = await newOnes();
  expect(before.every((i) => after.includes(i))).toBe(true);
  expect(after.length).toBeGreaterThan(before.length);
});
test('switched off means off for everyone', async () => {
  await set({ percent: 100 });
  expect(await newOnes()).toHaveLength(200);
  await set({ on: false });
  expect(await newOnes()).toHaveLength(0);
  expect(await version('meera')).toBe('old');
});
test('another flag picks other people', async () => {
  const { isOn } = await load('flags.js');
  const pick = (name) => Array.from({ length: 200 }, (_, i) => isOn({ name, on: true, percent: 50, allow: [] }, 'user' + i)).join();
  expect(pick('new-checkout') === pick('new-search')).toBe(false);
});
== hint
The switch is checked first, then the list, then the percentage.
== hint
You need a number from 0 to 99 that never changes for a given flag and user. A hash of both text values gives one.
== hint
`createHash('sha256').update(text).digest('hex')` from `node:crypto`. Turn the first 8 characters into a number with `parseInt(part, 16)`.
== why
The server decides, so nobody can switch themselves on by editing the page. Delete the flag and the old path once everyone has the new one.
@end
## Flags cost something

Every flag is an `if` with two sides, and both sides are live code.

@pic Three flags, eight combinations
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="100" height="40" rx="8"/><text x="60" y="46">flag A</text>
  <rect class="box" x="10" y="66" width="100" height="40" rx="8"/><text x="60" y="92">flag B</text>
  <text x="60" y="134">on or off</text>
  <path d="M120 75h30"/>
  <rect class="dash" x="160" y="10" width="290" height="130" rx="12"/>
  <text class="code" x="232" y="45">000 001</text><text class="code" x="378" y="45">010 011</text>
  <text class="code" x="232" y="85">100 101</text><text class="code" x="378" y="85">110 111</text>
  <text class="soft" x="305" y="122">1 = on, three flags</text>
</svg>
== alt
With three flags there are eight combinations of on and off, written 000 up to 111.
@end

Nobody tests all of them. Test at least the combination you're about to release, and the same one with the new flag off, because off is where you'll go if it breaks.

@rule Four kinds of flag, and how long each lives
| Kind | What it's for | Lives for |
|---|---|---|
| Release | hiding a feature until it's ready | days or a few weeks |
| Experiment | comparing two versions on real users | until the result is clear |
| Ops, or kill switch | turning something off under strain or failure | usually short, a few stay for years |
| Permission | giving some customers a feature, such as a paid plan | years |

When you create a flag that should be temporary, create the task to remove it at the same time, with an owner and a date. Some teams also cap how many flags may exist at once.
@end
@why Why flags are treated like stock on a shelf
A flag separates deploying from releasing, so unfinished work can reach production safely and a bad feature can be withdrawn in seconds.

The price is that the code now has more paths than it seems to, and each one has to keep working. Pete Hodgson, writing on Martin Fowler's site, suggests seeing flags as inventory with a carrying cost: useful to have, and something you work to keep low.
@end
@sort What should happen to each flag?
== buckets
Remove it now
Keep it
== items
1 `new-checkout`, on for everyone for two months | It has done its job. Delete the flag and the old checkout.
2 `pause-card-payments`, used when the payment company has trouble | A kill switch for something that can fail again.
2 `premium-reports`, on for gyms on the paid plan | A permission flag is part of the product.
1 `blue-button-test`, whose result was decided in spring | The experiment is over. Keep the winner as ordinary code.
== why
Ask whether both sides of the `if` can still be wanted. If only one can, the other side is dead code that still has to be read and can be switched on by mistake.
@end
## A few copies at a time

Flags control who sees a feature. You can also release the new **build** gradually. A **rolling deploy** replaces the running copies a few at a time, waiting for each new one to pass its health check, so the app never stops.

@pic A rolling deploy, step by step
<svg viewBox="0 0 460 170">
  <text class="start soft" x="10" y="38">start</text>
  <rect class="box" x="90" y="14" width="100" height="36" rx="6"/><text x="140" y="38">v1</text>
  <rect class="box" x="200" y="14" width="100" height="36" rx="6"/><text x="250" y="38">v1</text>
  <rect class="box" x="310" y="14" width="100" height="36" rx="6"/><text x="360" y="38">v1</text>
  <text class="start soft" x="10" y="90">then</text>
  <rect class="main" x="90" y="66" width="100" height="36" rx="6"/><text x="140" y="90">v2</text>
  <rect class="box" x="200" y="66" width="100" height="36" rx="6"/><text x="250" y="90">v1</text>
  <rect class="box" x="310" y="66" width="100" height="36" rx="6"/><text x="360" y="90">v1</text>
  <text class="start soft" x="10" y="142">end</text>
  <rect class="main" x="90" y="118" width="100" height="36" rx="6"/><text x="140" y="142">v2</text>
  <rect class="main" x="200" y="118" width="100" height="36" rx="6"/><text x="250" y="142">v2</text>
  <rect class="main" x="310" y="118" width="100" height="36" rx="6"/><text x="360" y="142">v2</text>
</svg>
== alt
Three copies run version 1. One is replaced by version 2, and finally all three run version 2.
@end

### Canary

A **canary** release goes further. The new version gets a small share of real traffic, you compare it with the old one over the same minutes, and a rule decided **before** the release says what happens next.

@flow A canary release
== between Visitors | Old version | New version
== steps
1 > 2 95 of 100 requests
1 > 3 5 of 100 requests
3 . errors and speed compared
3 . rule says promote, abort or wait
@end

@word ~canary, canary release, canary releases :: A release that first gives the new version a small share of real traffic and compares it with the old one.

@code js Let the numbers decide
`verdict(old, canary)` gets two sets of `{ requests, errors, p95 }`, where `p95` is the time in milliseconds within which 95 percent of requests finished. Return `"wait"` while the canary has had fewer than 500 requests. Then return `"abort"` if its error rate is more than 1 percentage point above the old one, or its `p95` is more than 1.2 times the old one. Otherwise return `"promote"`.
== starter
function verdict(old, canary) {
  if (canary.errors > old.errors) return "abort";
  return "promote";
}
== solution
function verdict(old, canary) {
  if (canary.requests < 500) return "wait";
  const rate = (v) => v.errors / v.requests;
  if (rate(canary) - rate(old) > 0.01 || canary.p95 > old.p95 * 1.2) return "abort";
  return "promote";
}
== tests
const old = { requests: 20000, errors: 100, p95: 300 };
check("too little traffic to judge", verdict(old, { requests: 40, errors: 0, p95: 250 }), "wait");
check("healthy", verdict(old, { requests: 1000, errors: 8, p95: 310 }), "promote");
check("fewer errors in number, far more as a share", verdict(old, { requests: 1000, errors: 60, p95: 300 }), "abort");
check("no new errors but much slower", verdict(old, { requests: 1000, errors: 5, p95: 600 }), "abort");
check("a little slower is allowed", verdict(old, { requests: 500, errors: 3, p95: 350 }), "promote");
== wrong
function verdict(old, canary) {
  if (canary.requests < 500) return "wait";
  if (canary.errors > old.errors || canary.p95 > old.p95 * 1.2) return "abort";
  return "promote";
}
== wrong
function verdict(old, canary) {
  const rate = (v) => v.errors / v.requests;
  if (rate(canary) - rate(old) > 0.01 || canary.p95 > old.p95 * 1.2) return "abort";
  return "promote";
}
== hint
The canary gets far less traffic than the old version, so counts can't be compared. Divide errors by requests.
== hint
One percentage point is `0.01` when rates are written as fractions. Check the traffic first, then the two abort rules.
== why
Deciding the limits beforehand matters. In the middle of a release, with the announcement waiting, it's tempting to explain a bad number away.
@end
**Blue-green** is another way. You keep two full copies of production, prepare the idle one, move all traffic to it at once, and can move it straight back.

## The database doesn't roll back

**Rolling back** returns to the previous version of the code. **Rolling forward** fixes the problem with a newer version. Neither undoes what the code already did: rows it wrote stay written, and emails it sent stay sent.

@word ~rollback, rollbacks, rolling back :: Going back to the previous version of the running code.

### Old and new run together

During a rolling deploy or a canary, both versions use one database at the same time. Blue-green usually does too. So a change to the tables has to work with both.

The safe recipe is **expand, migrate, contract**, from [Changing the schema safely](#/learn/api/schema-changes). Here it is as releases.

@walk text Renaming the column phone to mobile
The old code reads and writes `phone`. One release can't swap both the column and the code at the same instant.
== code
start:    code uses phone
deploy 1: add mobile; code writes both, reads phone
fill:     copy phone into mobile for the old rows
deploy 2: code reads mobile, still writes both
deploy 3: code uses only mobile
later:    drop phone
== step 1
| row Columns: phone
| row Safe to go back to: the current version
Where you start.
== step 2
| row Columns: phone | mobile
| row Safe to go back to: the start
**Expand.** A new empty column hurts nobody, since old code never mentions it. New code writes every number to both places, and still reads the old one.
== step 3
| row Columns: phone | mobile (filled)
**Migrate.** Rows saved before deploy 1 have an empty `mobile`. A script copies them across. It runs after deploy 1, so no new row can slip through with only `phone`.
== step 4
| row Safe to go back to: deploy 1
| ask: Why does deploy 2 still write phone? :: So that going back to deploy 1, which reads phone, finds every number | Because the database requires it | So that the column can never be dropped
Reads move to `mobile`. If something is wrong, you return to deploy 1, and `phone` is up to date because deploy 2 kept writing it.
== step 5
| row Safe to go back to: deploy 2
**Contract** begins. Nothing reads `phone` now, and this version stops writing it. Deploy 2 reads `mobile`, so it's still a safe place to return to.
== step 6
| row Columns: mobile
| row Safe to go back to: deploy 3
Drop `phone` only when you're sure you won't return to deploy 2 or anything older. This is the one step you can't undo from code.
@end
@spot sql This runs while the old version is still serving. Which statement breaks it?
== code
ALTER TABLE bookings ADD COLUMN coach_note text;  ~~ Old code never mentions it, and it may be empty.
CREATE INDEX bookings_by_day ON bookings (day);  ~~ Changes speed, not results. On a big table, build it without blocking writes.
ALTER TABLE bookings DROP COLUMN phone; --!!
CREATE TABLE waitlist (id integer PRIMARY KEY, class_id integer);  ~~ Nothing old knows about it.
== why
Old code still reads `phone`. Even if the new code doesn't, drop it only after the old version is gone for good, and you're sure you won't go back.
@end
@sort The release is live and something is wrong. What do you do first?
== buckets
Switch the flag off
Roll back
Roll forward
== items
1 Errors come only from the new checkout, which is behind a flag | Fastest and smallest. Nothing is deployed.
2 Every page fails since the deploy, and the database didn't change | The last version worked. Go back to it.
3 The new version has already saved orders in a form the old one can't read | Going back would break those orders. Fix and ship.
2 A dependency upgrade in this deploy crashes the server at start | Return to the build that ran, then investigate.
== why
Decide the way back before you release. "We can't go back" is worth knowing on Friday, not during the fire.
@end
## Say what changed

Many projects number releases `MAJOR.MINOR.PATCH`, which is called **semantic versioning**, or SemVer. It's a promise to people who depend on your code.

@anatomy text A version number
2.4.1
== part 2 :: Major | Raised when something can break for people using it.
== part 4 :: Minor | Raised for a new feature that breaks nothing.
== part 1 :: Patch | Raised for a fix that breaks nothing.
@end

@rule Semantic versioning
1. Raise MAJOR for a change that can break people who use the old version. MINOR and PATCH go back to 0.
2. Raise MINOR for a new feature that breaks nothing. PATCH goes back to 0.
3. Raise PATCH for a fix that breaks nothing.
4. While MAJOR is 0, as in `0.4.2`, anything may change at any time.
5. A **pre-release** such as `2.0.0-beta.1` comes **before** `2.0.0`.
6. A released number is never reused. A mistake gets a new one.
@end
@predict js What does this pick as the latest release?
const releases = ['1.9.0', '1.10.0', '1.2.0'];
console.log(releases.sort().at(-1));
== options
1.10.0
1.9.0
1.2.0
== output
1.9.0
== why
`sort()` compares text, and `"9"` comes after `"1"`. Version parts are numbers, so compare them as numbers.
@end
A **changelog** tells people what a release means for them, newest first.

@open Turn these commits into changelog entries for gym members: `fix tz bug in cal export`, `refactor BookingService`, `add waitlist (flagged)`, which is now switched on for everyone.
== model
**Added:** You can join a waiting list when a class is full. We'll email you if a place opens.

**Fixed:** Classes added to your calendar now show the right time, including if you're travelling.
== rubric
- Describes what a member will notice, in their words
- Groups by kind, such as Added and Fixed
- Leaves out the internal refactor
- Lists the waiting list only now that people can use it
@end
@ask
? Should flags live in the code or in a database?
A flag you can only change with a deploy isn't much of a kill switch. Keep the value somewhere the running app reads again, such as a database row or a flag service, and keep a safe default for when that can't be reached.
? Should we avoid releasing on Fridays?
Release when someone can watch and fix. If Friday feels dangerous, the thing to improve is how fast you can undo.
? Does a canary need lots of traffic?
It needs enough requests for a difference to show. With a few requests an hour, try the change with staff and friendly users behind a flag instead.
@end

@card Deploying and releasing: what's the difference? :: Deploying puts code on servers. Releasing lets people use it.
@card Why hash the flag name together with the user id? :: So each feature goes to a different, stable group of users.
@card When is rolling back the wrong move? :: When the new version has changed data in a way the old one can't handle.
@card What are the three stages of a safe schema change? :: Expand (add the new shape), migrate (move data and reads), contract (remove the old).
