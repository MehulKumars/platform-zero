---
title: Starting a project
goal: Make a project a stranger can clone and run.
min: 35
needs: ship/architecture, work/git-basics, work/environment, work/packages
---
A neighbourhood tool library wants a small site for borrowing drills and ladders. You send your teammate the code. An hour later: *"It doesn't start."*

@quiz Which is the most likely cause?
- Their computer is slower than the one you wrote it on | Slow isn't broken.
+ A setting or a version on your machine isn't written down | Right. The fix is to make the project say everything it needs.
- Their code editor isn't the same one that you use | An editor doesn't decide whether code runs.
@end

The test of a good start is that a stranger can clone the repository and run it from the **README**, the front-page file that says what this is and how to run it. Setup steps kept in one person's head are lost the day that person is busy.

@walk text "It doesn't start", from a clean clone
Clone your own project into a new folder and follow only what's written. You'll hit what your teammate hit.
== step
| row Done: clone
A fresh folder has only what's in git. Your installed packages and your `.env` aren't there.
== step
| row Done: clone | npm ci
| out: added 212 packages
`npm ci` installs exactly what the lockfile lists, so package versions match yours.
== step
| row Done: clone | npm ci | npm run dev
| out: Error: styleText is not exported by node:util
The new machine runs an old version of Node, the program that runs JavaScript outside the browser. Your code uses something that version lacks. Nothing in the repository said which one to use.
== step
| Fix = add .nvmrc containing 26
Now the version is written down. Version tools read this file. With `nvm`, running `nvm use` switches to that version.
== step
| ask: Node is right now, but the page says "Cannot reach undefined/tools". What's missing? :: a setting that lived only in your .env file | the lockfile | a faster network
| out: Cannot reach undefined/tools
The address of the server came from a `.env` file that never went into git, and rightly so. But nothing told your teammate it was needed.
== step
| Fix = add .env.example and a README line to copy it
The repository now lists every setting by name, with harmless values. Clone once more to check.
@end

## From nothing to running

These commands need your own computer. Node comes with `npm`, which installs packages. Use the current long-term support release, the one that gets fixes for years. **Vite** creates a project, serves it while you work (the **dev server**) and builds it for release.

```
npm create vite@latest tool-library -- --template react-ts
cd tool-library
npm install
npm run dev
```

`package.json` lists the packages you use and your **scripts**, which are named commands. `package-lock.json` records the exact versions installed, so commit both.

@demo react A project you can walk through
Open each file and ask what would break without it. This is trimmed to the files that matter.
== file README.md
# Tool library
Borrow tools from your neighbours.

## Run it
1. Install Node (see .nvmrc for the version)
2. Copy .env.example to .env
3. npm ci
4. npm run dev

## Test it
npm run check

## Deploy it
Pushing to main builds and publishes the site.

## Stuck?
Open an issue in this repository.
== file package.json
{
  "name": "tool-library",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "format": "prettier --write .",
    "test": "vitest",
    "check": "npm run lint && tsc -b && vitest run"
  }
}
== file .nvmrc
26
== file .env.example
# Copy this file to .env. Never put real keys here.
VITE_API_URL=http://localhost:3000
== file .gitignore
node_modules
dist
*.local
.env
== file src/App.tsx
import { libraryName } from './config';

export default function App() {
  return <h1>{libraryName}</h1>;
}
== file src/config.ts
export const libraryName: string = 'Riverside Tool Library';
== file src/main.tsx
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the page shows the library name', () => {
  expect(screen.getByRole('heading', { name: 'Riverside Tool Library' })).toBeVisible();
});
== why
Five headings in the README answer the newcomer's five questions: what is this, how do I run it, test it and ship it, and who do I ask. Grow folders when you need them. One `src/` folder is plenty on day one.
@end

`.nvmrc` is read by version tools. The `engines` line says the same to `npm`, which by default only warns when it doesn't match.

@quiz A teammate's setup script runs `npm install`, and after it `git status` shows `package-lock.json` changed. Which command should a setup script use, and why?
- `npm install`, then commit the changed lockfile each time | Then every machine can rewrite the record of what's installed, and nobody is testing the same versions.
+ `npm ci`, which installs what the lockfile says and fails if it disagrees with `package.json` | Right. It never writes either file. Use `npm install` when you mean to change what the project depends on.
- Delete the lockfile first, so there's nothing to change | Then each install picks whatever is newest that day.
@end

@inspect What would stop a newcomer?
This README was written by someone who has run the project a hundred times. Click each gap.
== html
<article>
  <h3 class="title">app2</h3>
  <p><b>Setup</b> <span class="install">Install everything.</span></p>
  <p><b>Settings</b> <span class="env">Ask Sam for the .env file.</span></p>
  <p><b>Run</b> <span class="run">npm run dev</span></p>
  <p><b>Tests</b> <span class="test">Some tests fail, that's normal.</span></p>
  <p><b>Licence</b> <span class="lic">MIT</span></p>
</article>
== css
:host { font: 16px/1.5 system-ui; color: #1f2933; }
article { padding: 16px; display: grid; gap: 8px; }
h3, p { margin: 0; }
b { display: block; font-size: 13px; color: #52606d; }
span { display: inline-block; padding: 2px 0; }
== issues
.title :: Doesn't say what this is | One or two sentences: what it does and for whom.
.install :: No versions and no command | Name the Node version and write the exact command, `npm ci`.
.env :: Setup depends on one person | Commit a `.env.example` and say where each real value comes from.
.test :: Failing tests called normal | A reader can't tell their own breakage from the usual one. Fix or remove them, and give the command.
== why
`npm run dev` and the licence are fine. A newcomer can't ask what you meant, so each step has to be a command or a fact.
@end

## Checks before anything gets big

A **linter** reads your code for likely mistakes. A **formatter** settles layout so nobody argues about it. Vite's React template includes a linter, Oxlint. Add Prettier for formatting and Vitest for tests with `npm install -D prettier vitest`, then add their scripts.

@quiz `npm run dev` shows the page, although one file passes a number where TypeScript expects text. Why?
- TypeScript only checks files you've opened | Your editor may, but that isn't why the page runs.
+ The dev server removes the types without checking them | Right. Vite is fast because it doesn't check. The `tsc -b` step does.
- The browser fixes types while running | Browsers never see the types.
@end

So something has to run the check. A **pre-commit hook** is a script git runs before each commit, and it can lint and check types on your machine. It helps you, but it isn't a guarantee: hooks don't travel with a clone, and `git commit --no-verify` skips them. The **gate**, the check nobody can skip, is **CI** (continuous integration): a shared server that runs `npm run check` on every change. The pipelines lesson builds one.

TypeScript 7 is strict unless you turn that off. Leave it on, because tightening an old project is much harder than starting tight.

@rule A project is ready for others when
1. A clean clone, on a machine that has never seen it, runs after the commands in the README and nothing else.
2. The versions are written down: Node in `.nvmrc` and `engines`, every package in the lock file, installed with `npm ci`.
3. One command checks everything, and a server runs that same command on every change.
4. The repo holds no secret, and `.env.example` names every setting it needs.

Test number 1 by doing it: clone into a new folder and follow your own README.
@end

@why Why npm has two install commands
`npm install` is for the person **changing** the packages. It reads `package.json`, works out versions that fit, keeps the locked ones where they still do, and writes every change into the lock file. `npm ci` is for everyone who only wants the project **as it is**. It installs exactly what the lock file says, and it stops with an error if the lock file and `package.json` disagree. One command that did both would leave you never knowing whether a teammate has the same packages as you.
@end

## Settings and secrets

Values that differ between machines go in a `.env` file, which stays out of git. Commit a `.env.example` with the names and harmless values. One test from the Twelve-Factor App, a well known guide to building web services: could you publish the code this minute without giving away a password?

One trap: Vite copies every variable whose name starts `VITE_` into the JavaScript it sends to visitors. The prefix means "show this to the browser".

@spot env Which line gives something away?
== code
VITE_API_URL=https://api.tools.example  ~~ The browser has to know where to send requests, so this is public anyway.
VITE_LIBRARY_NAME=Riverside  ~~ It's printed on the page.
VITE_PAYMENT_SECRET=sk_live_8f2a91 #!!
DATABASE_URL=postgres://app:pw@localhost/tools  ~~ No VITE_ prefix, so it never reaches the browser. Only server code reads it.
== why
Anyone can read a site's JavaScript. A secret key belongs on a server. Keeping `.env` out of git doesn't help here, because the build puts the value into the files you publish. If one has been published, replace it at once.
@end

## Share it

Write `.gitignore` **before the first commit**. Once a file is committed it stays in history, even if you ignore it afterwards. The template's `.gitignore` covers installed packages, build output and `*.local` files. Read the next exercise's version carefully.

@term Make the first commit, safely
This folder came from a template. Keep the secret in `.env` out of git, say how to run the project in `README.md`, then make a repository, commit, and push `main`. The empty shared repository is at `git@example.com:team/tool-library.git`.
== setup
mkdir -p tool-library/src tool-library/node_modules/react
cd tool-library
write .gitignore "node_modules\ndist\n*.local"
write package.json "name tool-library"
write README.md "# React template"
write .env "PAYMENT_KEY=sk_test_4eC39"
write .env.example "PAYMENT_KEY=your-test-key-here"
write src/App.tsx "export default function App() {}"
write node_modules/react/index.js "installed package"
== goals
.gitignore lists .env :: file tool-library/.gitignore has .env
README.md says how to install, with npm :: file tool-library/README.md has npm
.env was never committed :: not tracked .env
The example file is committed :: tracked .env.example
package.json is committed :: tracked package.json
Installed packages are left out :: not tracked node_modules/react/index.js
You made the first commit :: commits main 1
The shared repository has your work :: synced main
== solution
cat .gitignore
echo ".env" >> .gitignore
write README.md "# Tool library\nRun npm ci, then npm run dev"
git init
git status
git add .
git commit -m "Set up the project"
git remote add origin git@example.com:team/tool-library.git
git push -u origin main
== hint
`*.local` matches `.env.local`, but not `.env`. Add it with `echo ".env" >> .gitignore`.
== hint
`edit README.md` opens the file. After `git init`, run `git status` and check that `.env` isn't listed before `git add .`.
== hint
Connect with `git remote add origin git@example.com:team/tool-library.git`, then `git push -u origin main`.
== why
Look at `git status` before the first `git add .`. It's the cheapest moment to catch a secret. On your own computer, if git calls the first branch `master`, rename it with `git branch -m main`.
@end

## A first test and a first deploy

A first test proves the test command works, and gives the next test a place to go. With Vitest it looks like this, and `npm test` runs it.

```ts
import { expect, test } from 'vitest';
import { dueDate } from './dueDate';

test('due a week later, across a month end', () => {
  expect(dueDate('2027-01-28')).toBe('2027-02-04');
});
```

@code js Make the first test worth keeping
`dueDate(borrowed)` should return the date 7 days later, as `YYYY-MM-DD`. Write `runTests(dueDate)` so it throws an `Error` when the function is wrong. It's tried on one correct version and three broken ones.
== starter
function runTests(dueDate) {
  // if (dueDate(...) !== ...) throw new Error("...");
}
== solution
function runTests(dueDate) {
  const expectDue = (from, to) => {
    if (dueDate(from) !== to) throw new Error(from + " should be due " + to);
  };
  expectDue("2027-03-01", "2027-03-08");
  expectDue("2027-01-28", "2027-02-04");
  expectDue("2027-12-30", "2028-01-06");
}
== tests
const iso = (d) => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = new Date(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const caught = (f) => { try { runTests(f); return false; } catch (e) { return true; } };
check("accepts the correct version", caught((s) => add(s, 7)), false);
check("catches a loan one day short", caught((s) => add(s, 6)), true);
check("catches a month that never changes", caught((s) => s.slice(0, 8) + String(Number(s.slice(8)) + 7).padStart(2, "0")), true);
check("catches a year that never changes", caught((s) => s.slice(0, 4) + add(s, 7).slice(4)), true);
== wrong
function runTests(dueDate) {
  if (dueDate("2027-03-01") !== "2027-03-08") throw new Error("wrong");
}
== hint
One date in the middle of a month can't show what happens at the end of one.
== hint
Try a date near the end of January and one near the end of December.
== why
[Tests that earn their keep](#/learn/work/testing) goes further. Today's goal is that `npm test` exists before the project gets busy.
@end

For the **first deploy**, connect the repository to a static host, a service that serves ready-made files. Give it the build command `npm run build`, the output folder `dist`, your Node version and your settings. Do it on day one, while there's little that can go wrong.

@ask
? Should I set all this up before writing any feature?
Spend an hour or two: run, commit, check, deploy. Add more tooling when a real problem asks for it.
? Should I use ESLint instead?
Follow the project you're in. If it uses `typescript-eslint`, check which TypeScript versions that supports: at the end of 2026 it stops below 6.1, so it can't check with TypeScript 7.
? Where do I put the server?
In its own folder or repository, with its own `package.json` and its own secrets. The browser code calls it over HTTP.
@end

@card Why commit <code>.env.example</code> but not <code>.env</code>? :: The example tells others which settings exist. The real file holds secrets and differs per machine.
@card Is a <code>VITE_</code> variable secret? :: No. It's copied into the JavaScript that every visitor downloads.
@card Does Vite's dev server check TypeScript types? :: No. It strips them. Run <code>tsc</code> to check.
@card Why is a pre-commit hook not enough? :: It can be skipped and isn't copied by a clone. CI is the check everyone's change must pass.
