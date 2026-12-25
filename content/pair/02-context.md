---
title: What it can see
goal: Give an assistant the facts it has no way of getting for itself.
min: 25
needs: pair/how-it-answers
---
On Thursday, Farid spent an hour with an assistant and they worked out that his project's dates must always be stored as UTC, the world's reference time zone. On Friday he opens a new conversation and asks for a booking form. The code saves local time.

@quiz Why did Friday's assistant get it wrong?
- It learned the rule on Thursday and then forgot some of it | Talking to it doesn't train it there and then, so there was no learned rule to fade.
+ Friday's conversation didn't contain the rule, and nothing else put it there | Right. What it worked with on Friday was Friday's text and whatever it was given or read.
- It decided local time was better for a booking form | It may well write local time by habit, but it had no rule to weigh that habit against.

@end

The model behind an assistant doesn't change because you talked to it. Everything specific to your work has to be in front of it at the moment it answers. That material is called its **context**.

@rule What an assistant can see
1. Your current message.
2. The conversation so far, including its own replies.
3. Files, screenshots and output that you attach, or that it reads with a tool.
4. Standing instructions that the product adds every time, such as a project instruction file.
5. What it learned in training, which is general and stops at the training cutoff.

Nothing else. It can't see your screen, your running program, your team's chat or yesterday, unless one of the first four brings it in. Some products keep notes between conversations, and that works by putting text back in (number 4).
@end

## Say what you know

"Fix the login bug" leaves the assistant to guess which bug, where it is and how anyone would know it's fixed. It will guess, and the guess will read like knowledge.

@walk text Building a message that can be acted on
The same request, filled in one fact at a time.
== code
Users say login fails after the app has been left open.
It happens in this project's web app, version 2 of our auth package.
The check is in src/auth/refresh.js. The server answers 401 "token expired".
I tried reloading the page, which works, so signing in itself is fine.
Write a failing test that shows the problem, then fix it.
Done when that test and `npm test` pass. Don't change the server's API.
== step 1
| known = the symptom, and when it happens
The **symptom** is what someone actually sees. "After being left open" already points away from the password check.
== step 2
| known = symptom, versions
Versions matter because the same function can behave differently between them, and the model's habit may come from an older one.
== step 3
| known = symptom, versions, place, exact error
The file saves it a search. 401 is the web's status code for "you're not signed in". The exact error, copied and not retold, can be matched against real code.
== step 4
| known = symptom, versions, place, error, what was tried
| ruled out = the password check
This stops it suggesting what you've done already.
== step 5 6
| known = symptom, versions, place, error, attempts, the finish line
The last two lines say what to do and how to tell that it's done. You'll build on those in the next two lessons.
@end

For bigger jobs, one more thing helps a lot: **an example to copy**. "Add a returns page. Build it the same way as `orders.js`" says more about your style than a page of adjectives.

@quiz A page crashes with `TypeError: Cannot read properties of undefined (reading 'name')`. Which message gives the best chance of a right answer?
- "My invoice page is broken, how do I fix it?" | It has to guess the error, the file and the data.
+ The full error with its file and line numbers, the function on that line, one example of the data it received, and "it started after we added guest orders" | Right. The error, the code, the real data and what changed.
- The whole project folder, with "find the bug" | The answer is in there somewhere, under thousands of irrelevant lines, and the error itself is missing.
- "I get a TypeError about name" | A retelling drops the line numbers, which say where to look.

@end

## More isn't better

A model can only take in a limited amount at once. That limit is its **context window**, and a conversation, the files it read and every command's output all take room in it. Long before the room runs out, unrelated material gets in the way: an abandoned idea from an hour ago is still there, and can still steer the next answer.

So give what bears on the task, and use **one conversation per piece of work**. A tool that can read your files can fetch the rest if you name where to look.

@quiz Meera has corrected the assistant three times on the same date bug. Each new attempt mixes in parts of the old wrong ones. What's the best move?
- Tell it a fourth time, more firmly | The failed attempts are still in front of it, and there are now more of them.
+ Start a new conversation with one message that includes what she learned from the failures | Right. The new one gets the facts without the wrong code.
- Start a new conversation and send the original message again | It drops the clutter, and also everything she learned. Expect the same first mistake.
- Paste the whole file again under the conversation | More copies of the same text, and the old attempts stay.

@end

## Project instruction files

Some facts are needed every single time: how to run the tests, or that dates are stored as UTC. Typing them again each day doesn't work, because one day you won't.

Most coding assistants can load a **project instruction file** at the start of each session. `AGENTS.md`, a plain Markdown file in the project's folder, is read by many tools. Some have their own as well, such as `CLAUDE.md` or `.github/copilot-instructions.md`. Check what yours reads.

@rule What goes in the file
| Put in | Leave out |
|---|---|
| the commands to install, build and test | what the code already shows, such as the language |
| conventions you couldn't guess from the code | general advice such as "write clean code" |
| traps: things that look right and aren't | anything about today's task only |
| what must not be edited, and what to do instead | secrets such as passwords and keys |

Keep it short, because every line competes for attention with the task. Fix or delete a line as soon as it's out of date. Commit it, and review changes to it like code.
@end

@sort A line for the project instruction file, or not?
== buckets
Put it in the file
Leave it out
== items
1 Run tests with `npm run test:once`. Plain `npm test` watches for changes and never finishes. | A command plus a trap, and nobody would guess it.
2 This project is written in JavaScript. | It can see that from the files.
1 Money is stored as whole cents, never as decimals. | A convention that's costly to get wrong.
2 Be careful and think hard. | It names no action, so it changes nothing you can point to.
1 Don't edit `src/generated/`. Change `schema.json` and run `npm run generate`. | What not to touch, and what to do instead.
2 Today I'm fixing the search box. | True for one day. It belongs in today's message.
2 The `components` folder holds components. | The name already says so.
== why
The test for a line: without it, would the assistant probably get something wrong? If it wouldn't, the line only makes the others easier to miss. A 300 line file that says "be careful" in twenty ways is worse than 20 lines of facts.
@end

A line in the file is still only text in the context. The assistant usually follows it, and nothing forces it to. A rule that **must** hold needs something that runs: a test, a permission setting that blocks the action, or a check in **CI** (a server that runs your checks on every change). Many agent tools also offer **hooks**, which are scripts that run at set moments, such as before a command.

@spot text One line in this `AGENTS.md` will cause damage. Which?
== code
# Commands
- Install with `npm install`  ~~ an exact command, needed often
- Test with `npm test`  ~~ tells it how to check its work
# Conventions
- Money is in whole cents  ~~ a fact the code alone may not make clear
- If a test fails, update its expected value so the build passes  <!--!!-->
- Don't edit `dist/`, it's built from `src/`  ~~ protects generated files, and says where to work
== why
A failing test says the code and the expectation disagree. This line tells the assistant to settle it by changing the expectation, every time, so a real bug gets written into the tests. A bad line in this file does harm in every session, which is why it's reviewed like code.
@end

@why Why you have to keep telling it
Training a model takes a long time and happens before you ever use it. A conversation is handled by giving the finished model the text so far and asking for what comes next. That's why nothing carries over unless something puts it back in the text.

It has a good side. What you told it for one project doesn't quietly bend answers in another, and you can see and edit what's being carried: a file in your repository that the whole team shares.
@end

## Feel the difference

@web html The signup box, with the notes
An assistant was asked only "add a newsletter signup", and made what's in `index.html`. It's a reasonable guess. Then you read the team's `notes.md`, which it never saw. Make the page meet the notes.
== file index.html
<!doctype html>
<html lang="en">
  <body>
    <h1>Our newsletter</h1>
    <form id="signup">
      <input type="text" placeholder="Your name">
      <input type="text" placeholder="Your email">
      <button type="button">Subscribe</button>
    </form>
    <p id="status" role="status"></p>
    <script src="app.js"></script>
  </body>
</html>
== file app.js
const button = document.querySelector('button');

button.addEventListener('click', () => {
  document.querySelector('#status').textContent = 'Thanks!';
});
== lock notes.md
# Signup box: team notes
- We collect the email address and nothing else (privacy promise).
- The field has a visible label: Email.
- The browser must refuse an empty or badly formed address.
- The button says: Join the list.
- Pressing Enter works too.
- After a good submit, show "Check your inbox" without reloading the page.
== solve index.html
<!doctype html>
<html lang="en">
  <body>
    <h1>Our newsletter</h1>
    <form id="signup">
      <label for="email">Email</label>
      <input id="email" type="email" required>
      <button type="submit">Join the list</button>
    </form>
    <p id="status" role="status"></p>
    <script src="app.js"></script>
  </body>
</html>
== solve app.js
const form = document.querySelector('#signup');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#status').textContent = 'Check your inbox';
});
== wrong app.js | listening to the button's click, which also fires for an address the browser would refuse
const button = document.querySelector('button');

button.addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#status').textContent = 'Check your inbox';
});
== wrong index.html | adding the label and the email type but keeping the name field
<!doctype html>
<html lang="en">
  <body>
    <h1>Our newsletter</h1>
    <form id="signup">
      <input type="text" placeholder="Your name">
      <label for="email">Email</label>
      <input id="email" type="email" required>
      <button type="submit">Join the list</button>
    </form>
    <p id="status" role="status"></p>
    <script src="app.js"></script>
  </body>
</html>
== tests
test('one field, labelled Email, and nothing else is collected', () => {
  expect($$('form input, form textarea, form select')).toHaveLength(1);
  expect(screen.getByLabelText(/email/i)).toBeVisible();
});
test('an empty or badly formed address is refused', async () => {
  const button = screen.getByRole('button', { name: /join the list/i });
  await user.click(button);
  expect(screen.getByRole('status')).not.toHaveTextContent(/check your inbox/i);
  await user.type(screen.getByLabelText(/email/i), 'nadia');
  await user.click(button);
  expect(screen.getByRole('status')).not.toHaveTextContent(/check your inbox/i);
});
test('a good address shows the message', async () => {
  await user.type(screen.getByLabelText(/email/i), 'nadia@example.com');
  await user.click(screen.getByRole('button', { name: /join the list/i }));
  expect(screen.getByRole('status')).toHaveTextContent(/check your inbox/i);
});
test('pressing Enter works too', async () => {
  await user.type(screen.getByLabelText(/email/i), 'nadia@example.com{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent(/check your inbox/i);
});
== hint
`type="email"` together with `required` makes the browser do the refusing. A `<label for="...">` points at the field's `id`.
== hint
Listen for the form's `submit` event, not the button's click. It only fires when the fields pass the browser's checks, and Enter triggers it too. `event.preventDefault()` stops the reload.
== why
None of the team's six rules could be worked out from "add a newsletter signup". The first version wasn't careless. It filled every gap with what signup boxes usually have, a name field included.
@end

@open Write an `AGENTS.md` for this small project. Here is what you found in it, and what a teammate told you.

Two words you'll need: to **seed** a database is to fill it with starting data, and a **migration** is a file that changes the database's structure, run once, in order.

```text
package.json    scripts: "dev", "test": "vitest", "test:once": "vitest run", "seed"
src/api/        route handlers, one file per resource
src/db/         schema.sql, migrate.js
src/legacy/     old price code, still used by invoices
src/types.gen.ts   header says "generated, do not edit"

Teammate: "Run seed before the tests or half of them fail. Prices are in pence.
Never edit an old migration, add a new one. The legacy price code rounds
differently on purpose, the tax office needs it."
```
== model
```md
# Commands
- Run `npm run seed` before testing, or many tests fail.
- Test once with `npm run test:once` (`npm test` keeps watching).

# Conventions and traps
- Prices are whole pence.
- `src/legacy/` rounds differently on purpose, for tax rules. Don't "fix" it or copy it into new code.
- Never edit an existing migration. Add a new one.
- `src/types.gen.ts` is generated. Don't edit it.
```
== rubric
- Gives the exact commands, including seeding first and the test command that finishes
- Records the things the code doesn't show: pence, and why the legacy rounding differs
- Says what not to edit, and what to do about migrations
- Leaves out the folder tour and general advice
- Fits on a screen
@end

@ask
? Should I write a huge, detailed prompt every time?
No. A small change in a named file needs a sentence. Add detail where a wrong guess would cost you something.
? Can the assistant write the instruction file for me?
Many tools will draft one from your code. Cut it hard: a draft tends to repeat what the code shows, and the facts that matter most are the ones it couldn't find.
? Is it safe to paste anything it might find useful?
No. Keys, passwords and other people's data stay out. The lesson on agent safety covers what leaves your machine.
@end

@card What can an assistant see when it answers? :: Your message, the conversation, files and output it's given or reads, standing instructions, and general knowledge from training.
@card What do you do after correcting the same mistake twice? :: Start a fresh conversation with one message that includes what you learned.
@card What belongs in a project instruction file? :: Facts it would otherwise get wrong: commands, hidden conventions, traps and what not to touch. Short and current.
@card A rule must never be broken. Is an instruction line enough? :: No. It guides only. Use a test, a permission, a hook or a CI check.
