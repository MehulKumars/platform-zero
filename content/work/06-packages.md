---
title: Package managers
goal: Add other people's code, pin its versions and reproduce it on another machine.
min: 30
---
Your program needs to read dates written in forty countries' styles. You could write that yourself over several weeks. Someone already has, and one command puts their code in your project. Their code then runs with the same powers as yours, and its authors will keep changing it after you've installed it.

## Words for the parts

A **package** is a bundle of code with a name and a **version** number, published so others can use it. A package your project needs is a **dependency**. A **registry** is the public server that packages are published to: the npm registry for JavaScript, PyPI for Python. A **package manager** is the tool that downloads packages and puts them where they belong.

There are two kinds, and they're easy to confuse:

| Kind | Examples | Installs |
|---|---|---|
| System | `apt` (Linux), Homebrew (Mac), `winget` (Windows) | tools for the whole computer, such as `git` or Python itself |
| Language | `npm` (JavaScript), `pip` (Python) | libraries for your code, usually for one project |

```sh
npm install date-fns          # JavaScript: into this project's node_modules folder
python3 -m venv .venv         # Python: make a private environment for this project
source .venv/bin/activate     # use it in this shell
pip install requests          # goes into .venv
```

A **virtual environment** is a folder with its own set of installed Python packages. Activating it puts its `bin` folder at the front of `PATH`, so `python` and `pip` now mean the ones inside. (On Windows the folder is `Scripts` and you run `.venv\Scripts\activate`.)

@quiz Two of your projects need different versions of the same library. What does installing per project give you?
+ Each project keeps its own copy, so both versions can exist on one computer | Right. A global install has room for one version of a package, and upgrading it for one project can break the other.
- The library downloads faster | Speed isn't the reason.
- The two projects share one copy, which saves space | Sharing is what makes their versions collide.
@end

## Version numbers

Most packages use **semantic versioning**: `MAJOR.MINOR.PATCH`, such as `4.17.2`.

- **PATCH** goes up for a bug fix that doesn't change how you use it.
- **MINOR** goes up when something is added and old code still works.
- **MAJOR** goes up when something changes in a way that can break your code.

A number to the right goes back to 0 when one to its left goes up: after `4.17.2`, the next minor is `4.18.0`. Numbers are compared one by one as numbers, so `4.10.0` is newer than `4.9.0`. This is a promise made by people, and people sometimes break it by accident.

Your project lists what it needs in a **manifest**: `package.json` for JavaScript, `pyproject.toml` for Python. It usually gives a **range** of acceptable versions, not one.

@rule npm's ^ and ~
| Range | Means | Allows changes in |
|---|---|---|
| `1.2.3` | exactly that version | nothing |
| `~1.2.3` | at least 1.2.3, below 1.3.0 | patch |
| `^1.2.3` | at least 1.2.3, below 2.0.0 | minor and patch |
| `^0.2.3` | at least 0.2.3, below 0.3.0 | patch |
| `^0.0.3` | at least 0.0.3, below 0.0.4 | nothing |

`^` keeps the **leftmost number that isn't zero** unchanged. `npm install` writes `^` ranges unless told otherwise.
@end

The `0.x` rows are there because a version starting with 0 means "still being designed": anything may change at any time. So `^` treats the next minor like a major.

@walk text Which version does npm choose?
The registry has `tidy` 1.4.0, 1.4.2, 1.5.0, 2.0.0, and `tiny` 0.3.1, 0.3.4, 0.4.0. Your manifest asks for `"tidy": "^1.4.0"` and `"tiny": "^0.3.1"`.
== step
| row tidy: 1.4.0 | 1.4.2 | 1.5.0 | 2.0.0
| Range = >=1.4.0 and <2.0.0
First turn the range into two bounds. The leftmost non-zero number of `1.4.0` is the 1, so it must stay 1.
== step
| row Allowed: 1.4.0 | 1.4.2 | 1.5.0
| Chosen = tidy 1.5.0
2.0.0 is outside. With no lockfile yet, npm chooses a version that fits, here the newest one.
== step
| row tiny: 0.3.1 | 0.3.4 | 0.4.0
| Range = >=0.3.1 and <0.4.0
For `tiny` the leftmost non-zero number is the 3.
== step
| ask: Which tiny is installed? :: 0.3.4 | 0.4.0 | 0.3.1
| row Allowed: 0.3.1 | 0.3.4
| Chosen = tiny 0.3.4
0.4.0 may have changed anything, so it's left out. The `^` didn't pin anything: you asked for 0.3.1 and got 0.3.4.
@end

@fill py Write the upper bound that each range must stay below.
`version[0]`, `version[1]` and `version[2]` are MAJOR, MINOR and PATCH. Fill the blanks to print the bounds for `^2.5.1`, `^0.5.1` and `~2.5.1`.
== code
version = [2, 5, 1]
print("^ below", [version[0] + 1, 0, 0])
version = [0, 5, 1]
print("^ below", [0, version[1] + [[1]], [[0]]])
version = [2, 5, 1]
print("~ below", [version[0], version[[[1]]] + 1, 0])
== output
^ below [3, 0, 0]
^ below [0, 6, 0]
~ below [2, 6, 0]
== why
`^2.5.1` stops before 3.0.0. With a 0 in front, `^0.5.1` stops before 0.6.0. `~2.5.1` keeps major and minor and stops before 2.6.0.
@end

## The lockfile

A range says what you'd accept. It doesn't say what you got. Install the same manifest a month later and newer versions fit the range.

So the package manager also writes a **lockfile** (`package-lock.json`) recording the exact version of every package installed, including the dependencies of your dependencies, called **indirect** or transitive dependencies. You ask for one package and often get dozens.

@rule What npm does with the two files
1. `npm install`: if the locked versions fit the ranges in `package.json`, install the locked ones. Where one doesn't fit, choose a new one and update the lockfile.
2. `npm ci`: install exactly what the lockfile says, into an emptied `node_modules`. If it disagrees with `package.json`, stop with an error. It never writes either file.

Commit both files, which means recording them in git (a later lesson). Don't commit `node_modules` or `.venv`: they can be rebuilt.
@end

Python's `pip` doesn't write a lockfile when you install. Projects record exact versions with `pip freeze > requirements.txt`, or use a tool that keeps a lockfile.

@why Why two files
With only ranges, two computers installing on different days get different code, and a bug appears on one of them. With only exact versions written by hand, you'd never receive a security fix without editing dozens of lines. Ranges say which updates are acceptable. The lockfile says which you have, until you decide to move with `npm update`.
@end

@order js A new teammate sets up the project. Put the steps in order.
== lines
console.log("get the project, with package.json and the lockfile");
console.log("run npm ci");
console.log("npm installs the locked versions into node_modules");
console.log("run the tests");
== extra
console.log("delete the lockfile so the newest versions are chosen");
console.log("copy node_modules from a colleague");
== output
get the project, with package.json and the lockfile
run npm ci
npm installs the locked versions into node_modules
run the tests
== why
`npm ci` needs the lockfile and gives the versions everyone else has. Deleting it throws that away, and a copied `node_modules` may hold files built for another operating system.
@end

`package.json` also separates **dependencies**, needed when the program runs, from **devDependencies**, needed only while building it, such as a test tool. `npm install --save-dev name` adds to the second list.

@code js Does the version fit ^?
Write `fits(version, base)`: does `version` satisfy `^base`? Both are strings such as `"1.4.2"`. (In JavaScript, for those learning it beside this course.)

`"1.4.2".split(".").map(Number)` gives `[1, 4, 2]`.
== starter
function fits(version, base) {
  return version >= base;
}
== solution
function fits(version, base) {
  const v = version.split(".").map(Number);
  const b = base.split(".").map(Number);
  let fixed = b[0] !== 0 ? 0 : b[1] !== 0 ? 1 : 2;
  for (let i = 0; i <= fixed; i++) {
    if (v[i] !== b[i]) return false;
  }
  for (let i = fixed + 1; i < 3; i++) {
    if (v[i] !== b[i]) return v[i] > b[i];
  }
  return true;
}
== tests
check("the base itself", fits("1.4.2", "1.4.2"), true);
check("a later minor", fits("1.5.0", "1.4.2"), true);
check("10 is after 9", fits("1.10.0", "1.9.0"), true);
check("older than the base", fits("1.4.1", "1.4.2"), false);
check("a later major", fits("2.0.0", "1.4.2"), false);
check("0.x allows a later patch", fits("0.2.9", "0.2.3"), true);
check("0.x refuses a later minor", fits("0.3.0", "0.2.3"), false);
check("0.0.x allows only itself", fits("0.0.4", "0.0.3"), false);
== wrong
function fits(version, base) {
  const v = version.split(".").map(Number);
  const b = base.split(".").map(Number);
  if (v[0] !== b[0]) return false;
  if (v[1] !== b[1]) return v[1] > b[1];
  return v[2] >= b[2];
}
== hint
Comparing the strings goes wrong: as text, `"1.10.0"` comes before `"1.9.0"`. Split into numbers.
== hint
First find the position that `^` keeps fixed: the leftmost number of `base` that isn't 0. All positions up to it must be equal.
== hint
After those, the first position that differs decides: `version` must be bigger there. If none differs, it fits.
== why
Two checks, in order: has the protected part stayed the same, and is the rest at least as new. The starter compares text, which reads character by character and puts `10` before `9`.
@end

## What you're letting in

Installing a package means running a stranger's code. Packages can also run **install scripts**, commands that execute during installation, before you've called anything. npm 12 no longer runs a dependency's install scripts unless your project approves them: `npm approve-scripts --allow-scripts-pending` lists the ones waiting, and `npm approve-scripts name` approves one.

A **typosquat** is a package named to look like a popular one. In 2017, a package called `crossenv`, one hyphen away from the real `cross-env`, sent the installer's environment variables, secrets included, to an outside server.

Before adding a package, check the exact spelling against its official documentation, how many people use it, when it was last released, where its source is, and whether you could write the few lines yourself.

@spot json Someone's change adds these dependencies. Which line needs stopping?
== code
{
  "dependencies": {
    "express": "^5.1.0",  ~~ a widely used web server, spelled correctly
    "lodahs": "^4.17.21",  //!!
    "zod": "~3.23.0"  ~~ the ~ is a cautious range, nothing suspicious
  },
  "devDependencies": {
    "typescript": "^5.6.0"  ~~ a build tool, correctly listed as a development one
  }
}
== why
The well known library is `lodash`. `lodahs` has two letters swapped, yet carries the version number you'd expect from the real one. Check the name at its source, don't install it to find out, and if it has been installed, treat secrets on that machine as exposed.
@end

@code js Install order
A package can be installed only after the packages it needs. `order(needs)` gets an object such as `{ app: ["web", "log"], web: ["log"], log: [] }` and returns an array of all names, each listed once, with everything a name needs appearing before it. Every name is a key, and there are no circles. (JavaScript. Plan on ten minutes.)

`Object.keys(needs)` gives the names.
== starter
function order(needs) {
  return Object.keys(needs);
}
== solution
function order(needs) {
  const done = [];
  function visit(name) {
    if (done.includes(name)) return;
    for (const dependency of needs[name]) visit(dependency);
    done.push(name);
  }
  for (const name of Object.keys(needs)) visit(name);
  return done;
}
== tests
const good = (needs) => { const r = order(needs); return r.length === Object.keys(needs).length && new Set(r).size === r.length && Object.keys(needs).every((n) => needs[n].every((d) => r.indexOf(d) >= 0 && r.indexOf(d) < r.indexOf(n))); };
check("a short chain", good({ app: ["web"], web: ["log"], log: [] }), true);
check("a shared dependency appears once", good({ app: ["web", "log"], web: ["log"], log: [] }), true);
check("a deep branch listed last", good({ a: ["b", "c"], b: [], c: ["d"], d: ["e"], e: [] }), true);
check("two separate programs", good({ x: ["y"], y: [], p: ["q"], q: [] }), true);
check("listed with the deepest first", good({ log: [], web: ["log"], app: ["web"] }), true);
check("nothing to install", order({}).length, 0);
== wrong
function order(needs) {
  return Object.keys(needs).sort((a, b) => needs[a].length - needs[b].length);
}
== wrong
function order(needs) {
  return Object.keys(needs).reverse();
}
== hint
Think about one package. What must be in the list before you may add it?
== hint
Write a function `visit(name)` that first visits everything `name` needs, then adds `name`. It may call itself.
== hint
Begin `visit` by returning if `name` is already in the list, so shared packages are added once.
== why
Each package waits for its own needs, which wait for theirs, so the deepest ones are added first. Sorting by the number of direct needs looks plausible but says nothing about how deep the chain below each one goes.
@end

@deep Peer ranges, pre-releases and Python's ~=
A version such as `2.0.0-beta.1` is a **pre-release**. npm's ranges skip pre-releases unless the range itself names one for that same `2.0.0`.

Two of your dependencies may need incompatible versions of a third. npm can often install both, one nested inside the other's folder. A Python environment holds only one version of a package, so `pip` has to find one that satisfies everyone, or report a conflict.

Python writes ranges differently: `>=2.2,<3` or `~=2.2`, which means at least 2.2 and still in major version 2.
@end

@ask
? The install is broken. Can't I delete the lockfile and start again?
That replaces every version at once, so you may trade one problem for several unknown ones. Delete `node_modules` and run `npm ci` first. Change versions on purpose, one package at a time.
? When is a global install right?
For a command you use in many places, unrelated to any one project. A project's own tools should be in its devDependencies so everyone gets the same version.
? Does `^` keep me on one version?
No. The lockfile does that. `^` states what you'd accept when versions are chosen again.
@end

@card What does <code>^1.2.3</code> allow, and <code>^0.2.3</code>? :: At least 1.2.3 and below 2.0.0. At least 0.2.3 and below 0.3.0.
@card What is the lockfile for? :: It records the exact version of every package, so another machine installs the same code.
@card <code>npm ci</code> or <code>npm install</code> for a fresh, exact copy? :: <code>npm ci</code>. It installs the lockfile and never rewrites it.
