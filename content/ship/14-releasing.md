---
title: Releasing without fear
goal: Turn a change on for a few people first, and have a way back.
min: 16
needs: work/shipping, work/http
---
A gym's booking app has a new checkout. Marketing will announce it on Monday. The developers are nervous about putting it live on Monday morning.

@quiz What's the calmest plan?
- Deploy on Monday, just before the announcement | Any surprise now arrives in front of the biggest crowd.
+ Deploy it last week switched off, try it with staff, and switch it on on Monday | Right. **Deploying** puts code on servers. **Releasing** lets people use it.
- Wait until there are no bugs left | You can't know that without people using it.

@end

The switch is a **feature flag**: a setting the code reads while running. It can list the people who get the feature early, give it to a percentage of everyone else, and turn it off without a deploy. That last part is the **kill switch**.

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

## Other ways to go gently

A **canary** release sends a small share of real traffic to the new version and watches it before sending more. **Blue-green** keeps two full copies of production: you prepare the idle one, move all traffic to it, and can move it straight back.

@quiz Your new version might be slow under real load, and you want few people to feel it if so. Which fits?
+ A canary at a few percent | Right. Real load on a small group, and you compare its errors and speed with the rest.
- Blue-green | Everyone moves at once. You can get back quickly, but everyone felt it.
- A longer test run on your laptop | Your laptop doesn't have your users, data or traffic.

@end

## The database doesn't roll back

During a release, old and new code run at the same time, against one database. You did the safe recipe in [Changing the schema safely](#/learn/api/schema-changes): expand, move, contract.

@spot sql This runs while the old version is still serving. Which statement breaks it?
== code
ALTER TABLE bookings ADD COLUMN coach_note text;  ~~ Old code never mentions it, and it may be empty.
CREATE INDEX bookings_by_day ON bookings (day);  ~~ Changes speed, not results. On a big table, build it without blocking writes.
ALTER TABLE bookings DROP COLUMN phone; --!!
CREATE TABLE waitlist (id integer PRIMARY KEY, class_id integer);  ~~ Nothing old knows about it.
== why
Old code still reads `phone`. Even if the new code doesn't, drop it only after the old version is gone for good, and you're sure you won't go back.
@end

**Rolling back** returns to the previous version. **Rolling forward** fixes the problem with a newer one.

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

Many projects number releases as `MAJOR.MINOR.PATCH`, called **semantic versioning**. Raise MAJOR when you break people who depend on you, MINOR for a new feature, PATCH for a fix.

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

@code js Work out the next version
`nextVersion(version, changes)` gets a version and a non-empty list of `"fix"`, `"feature"` or `"breaking"`. The biggest change decides, and the numbers after the one you raise go back to 0.
== starter
function nextVersion(version, changes) {
  return version;
}
== solution
function nextVersion(version, changes) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (changes.includes('breaking')) return `${major + 1}.0.0`;
  if (changes.includes('feature')) return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}
== tests
check("a fix", nextVersion("2.4.1", ["fix"]), "2.4.2");
check("a feature resets the patch", nextVersion("2.4.1", ["fix", "feature"]), "2.5.0");
check("breaking resets both", nextVersion("2.4.1", ["feature", "breaking", "fix"]), "3.0.0");
check("past nine", nextVersion("1.9.9", ["fix"]), "1.9.10");
== wrong
function nextVersion(version, changes) {
  const parts = version.split('.').map(Number);
  const i = changes.includes('breaking') ? 0 : changes.includes('feature') ? 1 : 2;
  parts[i]++;
  return parts.join('.');
}
== hint
Split on the dots and turn each part into a number.
== hint
Check for `"breaking"` first, then `"feature"`.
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
? Aren't flags just `if` statements that pile up?
They are `if` statements, and they do pile up. Give each one an owner and a removal date when you create it.
? Should we avoid releasing on Fridays?
Release when someone can watch and fix. If Friday feels dangerous, the thing to improve is how fast you can undo.
@end

@card Deploying and releasing: what's the difference? :: Deploying puts code on servers. Releasing lets people use it.
@card Why hash the flag name together with the user id? :: So each feature goes to a different, stable group of users.
@card When is rolling back the wrong move? :: When the new version has changed data in a way the old one can't handle.
