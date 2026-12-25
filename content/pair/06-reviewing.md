---
title: Reading what you didn't write
goal: Review a generated change well enough to answer for it.
min: 30
needs: pair/confident-mistakes, work/code-review
---
@spot js You asked for "delete should hide a post instead of removing it". The old function is shown as comments. Which old line went missing without anyone asking?
== code
// BEFORE
// function deletePost(user, post) {
//   if (post.authorId !== user.id && !user.isAdmin) return false;  //!!
//   posts.remove(post.id);  ~~ this one was meant to go: the request was to stop removing
//   return true;  ~~ still there in the new version
// }

// AFTER
function deletePost(user, post) {
  post.hidden = true;  ~~ exactly what was asked for
  post.hiddenAt = Date.now();  ~~ a small extra worth a question, but nothing was lost by it
  return true;
}
== why
The new function does what you asked, is shorter and reads well. It also lets anyone delete anyone's post. The problem is a line that **isn't there**, and reading only the new code can't show you that.
@end

When an assistant writes a change and you merge it, you're its author. The name on the commit is yours, and "it generated that" explains nothing to the person whose post was deleted. So the goal of review is that you could defend every line as if you'd typed it.

@rule The order to review a generated change
1. **Scope.** Does it do what was asked, and only that?
2. **Checks.** Run them yourself, or read the real output.
3. **Tests.** Read them before the code. Do they state the requirement? Were any removed, skipped or loosened?
4. **Security.** Is input treated as untrusted? Is permission still checked? Are there keys or passwords in the code?
5. **New dependencies.** Each one needs a reason, and a look at its registry page.
6. **Errors and edges.** What happens with nothing, with too much, and when something fails?
7. **Fit.** Does it repeat a helper you already have, or add layers nobody needs?

At every step, read the **removed lines** as carefully as the added ones. A **diff** is the view of a change that shows both.

If you can't explain a line, find out what it does or take it out.
@end

Scope comes first because it's cheap and it shrinks the rest. Everything outside the request can be sent away without being read closely.

## Walk one change

The request: "Let a booking be cancelled with a reason." The reply was "Done, with a tidy-up of the handler."

@walk text The review order on one diff
== step
| diff = + reason field, + saves the reason, - 2 lines "tidied"
The change is small and neat, which tempts you to skim it.
== step
| scope = a reason was asked for, a tidy-up was not
Step 1. The "tidy-up" goes on your list to read hardest, since nobody asked for it.
== step
| checks = 14 passed, 0 failed
Step 2. They pass. That tells you about the cases they cover.
== step
| tests = 1 added: an owner cancels with a reason
Step 3. The new test is true. No test has someone else trying to cancel.
== step
| ask: The tests are green. Where would you look for what they don't cover? :: at the two removed lines | at the new variable's name | at the formatting
| removed = if (booking.userId !== user.id) return forbidden();
Step 4. One of the two "tidied" lines was the permission check.
== step
| verdict = send back: restore the check, add a test where another user is refused
The test matters as much as the line. With it, the next tidy-up can't remove the check without a test failing.
@end

@quiz A generated change is consistently formatted, well named and fully commented. What does that tell you?
- It was written with care, so a lighter review is fine | Tidiness is what a language model produces most reliably. It says nothing about whether the behaviour is right.
+ Nothing about whether it's correct, so review it the same way | Right. In hand-written code, neatness is a weak hint of care. Here it's free.
- That the logic is probably sound, though security needs a look | Good comments can describe logic the code doesn't have.

@end

## Extras nobody asked for

Assistants often do a bit more than asked: a new setting, another check, a renamed function. Each extra is something you now have to test and keep. If you want it, ask for it as its own change.

@spot py The task was "discount codes should work in lower case too". Which line does something else?
== code
def apply_code(cart, code):
    code = code.upper()  ~~ this is the fix: "save10" now matches "SAVE10"
    if code not in CODES:  ~~ unchanged from before
        return cart.total
    cart.saved_codes.append(code)  #!!
    return cart.total * (1 - CODES[code])  ~~ the same discount as before
== why
Now every code a customer uses is stored on their cart. Perhaps that's a good feature. Nobody decided it, nothing tests it, and it's hiding inside a one line fix.
@end

@why Why review is now the slow part
Producing code got cheap. Reading it carefully takes about as long as it ever did, so it's tempting to read less.

The risk in reading less is real. A security company, Veracode, reported in 2026 that in its tests about 44% of code generation tasks produced code with a known kind of security weakness. It sells tools that find these, and its tasks aren't your project, but code that works and code that's safe are clearly two different checks.
@end

@web api Repair the generated endpoint
An assistant wrote `PATCH /notes/:id`, a server route that renames a note. The `x-user` header, a label sent with each request, stands in for a real login. Status `404` means "not found" and `400` means "your request was wrong". It works when you try it on your own note, and it has three flaws. The rules:

- Only the owner can rename a note. A missing note and someone else's note both get `404`.
- A missing or blank title gets `400`.
- Any text is a legal title, quotes included, and it changes nothing but the title.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'no such note' });
  res.json(note);
});

app.patch('/notes/:id', (req, res) => {
  const { title } = req.body;
  const id = Number(req.params.id);
  db.exec(`UPDATE notes SET title = '${title}' WHERE id = ${id}`);
  res.json({ ok: true });
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  CREATE TABLE notes (id INTEGER PRIMARY KEY, owner TEXT, title TEXT);
  INSERT INTO notes VALUES (1, 'asha', 'Shopping'), (2, 'ben', 'Ideas');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'no such note' });
  res.json(note);
});

app.patch('/notes/:id', (req, res) => {
  const title = req.body?.title;
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'a title is needed' });
  }
  const result = db
    .prepare('UPDATE notes SET title = ? WHERE id = ? AND owner = ?')
    .run(title, Number(req.params.id), req.get('x-user') ?? '');
  if (result.changes === 0) return res.status(404).json({ error: 'no such note' });
  res.json({ ok: true });
});

app.listen(3000);
== wrong server.js | adding the owner check but still building the SQL by gluing text
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'no such note' });
  res.json(note);
});

app.patch('/notes/:id', (req, res) => {
  const title = req.body?.title;
  if (typeof title !== 'string' || title.trim() === '') return res.status(400).json({ error: 'a title is needed' });
  const id = Number(req.params.id);
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  if (!note || note.owner !== req.get('x-user')) return res.status(404).json({ error: 'no such note' });
  db.exec(`UPDATE notes SET title = '${title}' WHERE id = ${id}`);
  res.json({ ok: true });
});

app.listen(3000);
== wrong server.js | using a placeholder for the title and forgetting who is asking
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/notes/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'no such note' });
  res.json(note);
});

app.patch('/notes/:id', (req, res) => {
  const title = req.body?.title;
  if (typeof title !== 'string' || title.trim() === '') return res.status(400).json({ error: 'a title is needed' });
  const result = db.prepare('UPDATE notes SET title = ? WHERE id = ?').run(title, Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'no such note' });
  res.json({ ok: true });
});

app.listen(3000);
== tests
test('the owner can rename their note', async () => {
  const r = await api.patch('/notes/1', { title: 'Groceries' }, { 'x-user': 'asha' });
  expect(r.status).toBe(200);
  expect((await api.get('/notes/1')).data.title).toBe('Groceries');
});
test('nobody else can, and a missing note looks the same', async () => {
  const other = await api.patch('/notes/1', { title: 'mine now' }, { 'x-user': 'ben' });
  expect(other.status).toBe(404);
  expect((await api.get('/notes/1')).data.title).toBe('Shopping');
  expect((await api.patch('/notes/99', { title: 'x' }, { 'x-user': 'ben' })).status).toBe(404);
});
test('a title with quotes is stored as typed and changes nothing else', async () => {
  const title = "Asha's list', owner = 'eve";
  await api.patch('/notes/1', { title }, { 'x-user': 'asha' });
  const note = (await api.get('/notes/1')).data;
  expect(note.title).toBe(title);
  expect(note.owner).toBe('asha');
});
test('a missing or blank title gets 400', async () => {
  expect((await api.patch('/notes/1', {}, { 'x-user': 'asha' })).status).toBe(400);
  expect((await api.patch('/notes/1', { title: '   ' }, { 'x-user': 'asha' })).status).toBe(400);
});
== hint
Try it as someone who isn't the owner. Then try a title with an apostrophe in it.
== hint
`db.prepare('... title = ? WHERE id = ? AND owner = ?').run(a, b, c)` sends the values separately from the SQL, so they can't change what it does. The result's `changes` says how many rows were updated.
== why
Trying your own note with an ordinary title passes. The flaws show only when you act as someone else, type a quote or send nothing, which are the edges a review has to go looking for.
@end

## Too big, and second opinions

If a change is too big to read properly, send it back to be split. That's a normal review result, and an assistant will redo the work without complaining.

A second assistant in a **fresh conversation** is a useful extra reader, because it hasn't seen the reasoning that produced the code. Keep your judgement, though. A reviewer that's asked to find problems tends to find some, whether or not they matter.

@sort A second assistant reviewed a change and reported these. What do you do with each?
== buckets
Must fix before merging
Worth asking for
Let it go
== items
1 A test for refunds is now marked as skipped. | A check was switched off.
1 An access key for the payment service is written in the code. | Move it out, and replace the key if it was ever committed.
2 It adds its own date formatter, though the project has `formatDate`. | Two copies drift apart. A small fix.
3 "Consider making the page size of 20 configurable." | Nobody has asked for that. It's more to keep.
3 "Add error handling around this string join." The values are always text. | It guards against something that can't happen.
2 A new class with one method wraps what was a plain function. | A needless layer. Ask for the function back.
== why
The test is what goes wrong, and for whom, if you leave it. Fixing every suggestion leaves you with more code than the problem needed.
@end

@chat Forty files
You asked for a "forgot my password" link. The assistant has changed 40 files, and Lina needs the feature this week.
== goal
5
== script
[a] Assistant: Done. I added password reset, and while there I refactored the sign-in module (reorganised its code) and updated several dependencies. All tests pass.
> Great, I'll skim it and merge. -> skim (-3) Sign-in and new dependencies, on a skim.
> That's three changes. Give me only password reset, on a fresh branch. No refactor, no updates. -> b (2) You cut the scope before spending any time reading.
> Explain all 40 files to me. -> explain (0) You'd be studying work you don't want.
[explain] Assistant: Certainly. The first 12 files are the sign-in refactor, which reorganises how sessions work...
> Stop. Redo it with only the password reset. -> b (1) The right move, one step later.
> Sounds reasonable. Merge. -> skim (-3) An explanation isn't a review.
[b] Assistant: Here's the smaller change: 6 files. It also changes one existing test so the new flow passes.
> Which test, and what did it check before? -> c (2) A changed test is the first thing to open.
> Six files is fine. Merge. -> skim (-2) You haven't looked at the test it changed.
[c] Assistant: "Reset links expire after one hour." I changed it to 24 hours, since that's friendlier.
> Put it back to one hour. The code must meet the rule, not the other way round. -> done (2) The requirement decides.
> 24 hours does sound friendlier. Fine. -> long (-2) A security rule changed because it sounded nice.
[skim] Assistant: Merged.
END A week later sessions end at random, and nobody can tell which of the three changes did it.
[long] Assistant: Keeping 24 hours.
END Links to get into any account now live a day, and nobody who owns that rule was asked.
[done] Assistant: Restored to one hour. The test is as it was, and it passes.
END Lina gets her link this week: six files, each of which you can explain.
== debrief
Shrink first, then read, tests first. The refactor may be worth doing, as its own change with its own review.
@end

@ask
? Do I really read every line?
Every line you merge, yes. That's the reason to keep changes small. For a throwaway experiment that nobody else will run, you can choose not to, as long as it stays one.
? Can a second assistant replace a human reviewer?
No. It catches some things early, and it doesn't know why your team works as it does or take responsibility for the result.
? What if the change is better than I could have written?
Then ask it to explain the parts you don't follow, and check the explanation against the docs. If you still can't defend it, don't merge it.
@end

@card Who is the author of generated code you merge? :: You are.
@card In a review, what do you read besides the added lines? :: The removed lines and the changed tests.
@card A change is too big to read properly. What do you do? :: Send it back to be made smaller.
@card Why judge each finding from an AI reviewer? :: Asked to find problems, it tends to find some whether or not they matter.
