---
title: Starting a project
goal: Take an empty folder to a shared, checked and deployed project that a teammate can run.
min: 16
needs: ship/architecture, work/git-basics
---
A neighbourhood tool library wants a small site for borrowing drills and ladders. You send your teammate the code. An hour later: *"It doesn't start."*

@quiz Which is the most likely cause?
- Their computer is slower than the one you wrote it on | Slow isn't broken.
+ A setting or a version on your machine isn't written down | Right. The fix is to make the project say everything it needs.
- Their code editor isn't the same one that you use | An editor doesn't decide whether code runs.
@end

The test of a good start is that a stranger can clone it and run it from the **README**, the front-page file that says what this is and how to run it.

## From nothing to running

These commands need your own computer. [Node](https://nodejs.org) runs JavaScript outside the browser and comes with `npm`, which installs packages. Use the current long-term support release. **Vite** creates a project, serves it while you work and builds it for release.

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
3. npm install
4. npm run dev
== file package.json
{
  "name": "tool-library",
  "private": true,
  "type": "module",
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
Grow folders when you need them. One `src/` folder is plenty on day one.
@end

A **linter** reads your code for likely mistakes. A **formatter** settles layout so nobody argues about it. Vite's React template includes a linter, Oxlint. Many older projects use ESLint. Add Prettier for formatting and Vitest for tests with `npm install -D prettier vitest`, then add their scripts.

@quiz `npm run dev` shows the page, although one file passes a number where TypeScript expects text. Why?
- TypeScript only checks files you've opened | Your editor may, but that isn't why the page runs.
+ The dev server removes the types without checking them | Right. Vite is fast because it doesn't check. The `tsc -b` step does, so run it before you push.
- The browser fixes types while running | Browsers never see the types.
@end

The template's `tsconfig` files tell TypeScript how to check. These lines from `tsconfig.app.json` are worth knowing:

```json
{
  "compilerOptions": {
    "noEmit": true,
    "noUnusedLocals": true,
    "moduleResolution": "bundler"
  },
  "include": ["src"]
}
```

`tsc` only checks here, because Vite produces the JavaScript. Unused variables are errors, imports are found the way Vite finds them, and only `src/` is looked at. TypeScript 7 is also strict unless you turn that off. Leave it on, because tightening an old project is much harder than starting tight.

## Settings and secrets

Values that differ between machines go in a `.env` file, which stays out of git. Commit a `.env.example` with the names and harmless values.

One trap: Vite copies every variable starting `VITE_` into the JavaScript it sends to visitors.

@spot env Which line gives something away?
== code
VITE_API_URL=https://api.tools.example  ~~ The browser has to know where to send requests, so this is public anyway.
VITE_LIBRARY_NAME=Riverside  ~~ It's printed on the page.
VITE_PAYMENT_SECRET=sk_live_8f2a91 #!!
DATABASE_URL=postgres://app:pw@localhost/tools  ~~ No VITE_ prefix, so it never reaches the browser. Only server code reads it.
== why
Anyone can read a site's JavaScript. A secret key belongs on a server. If one has been published, replace it at once.
@end

## Share it

The template's `.gitignore` covers installed packages and build output, and `*.local` files. Read the next exercise's version carefully.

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
README.md says to run npm install :: file tool-library/README.md has npm install
.env was never committed :: not tracked .env
The example file is committed :: tracked .env.example
package.json is committed :: tracked package.json
Installed packages are left out :: not tracked node_modules/react/index.js
You committed before anything else was at risk :: commits main 1
The shared repository has your work :: synced main
== solution
cat .gitignore
echo ".env" >> .gitignore
write README.md "# Tool library\nRun npm install, then npm run dev"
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

For the **first deploy**, connect the repository to a static host. Give it the build command `npm run build`, the output folder `dist`, your Node version and your settings. Do it on day one, while there's little that can go wrong. See [Containers, CI and releases](#/learn/work/shipping) for what comes next.

@ask
? Should I set all this up before writing any feature?
Spend an hour or two: run, commit, check, deploy. Add more tooling when a real problem asks for it.
? Should I use ESLint instead?
Follow the project you're in. If you use `typescript-eslint` today, check which TypeScript versions it supports, because at the end of 2026 it doesn't accept TypeScript 7 and needs version 6.
? Where do I put the server?
In its own folder or repository, with its own `package.json` and its own secrets. The browser code calls it over HTTP.
@end

@card Why commit <code>.env.example</code> but not <code>.env</code>? :: The example tells others which settings exist. The real file holds secrets and differs per machine.
@card Is a <code>VITE_</code> variable secret? :: No. It's copied into the JavaScript that every visitor downloads.
@card Does Vite's dev server check TypeScript types? :: No. It strips them. Run <code>tsc</code> to check.
