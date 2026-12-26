---
title: Package managers
goal: Add other people's code, choose its versions and get the same ones on another computer.
min: 20
v: 2
---
A bakery's ordering program has to show prices in forty countries' styles. You could write that yourself over several weeks. Someone already has, and one command puts their code in your project.

@flow One command fetches it
== between Your computer | The package site
== steps
1 . you type npm install date-fns
1 > 2 I need date-fns
2 > 1 here are its files
1 . saves them in your project
== note
From now on their code runs with the same powers as yours, and its authors keep changing it.
@end

The command `npm` does this for projects written in **JavaScript**, a programming language. Python projects do the same with `pip install requests`. The ideas are identical, so this lesson shows the two side by side.

@quiz After you add someone's code to your project, what can it do when your program runs?
+ Anything your own code can do | Right. It can read your files and send things over the network, so choosing it is a matter of trust.
- Only the one job it advertises | Nothing limits it to that job.
- Nothing until you copy it into your own files | Your program runs it from where it was saved.
@end

## Packages and where they come from

A **package** is a bundle of code with a name and a **version** number, published so others can use it. One that your project needs is a **dependency**.

@pic Three names for three things
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="20" width="200" height="150" rx="10"/>
  <text x="110" y="48">Registry</text>
  <text class="soft" x="110" y="72">public shelf</text>
  <rect class="box" x="30" y="92" width="160" height="28" rx="6"/>
  <text class="code" x="110" y="112">date-fns 4.1.0</text>
  <rect class="box" x="30" y="128" width="160" height="28" rx="6"/>
  <text class="code" x="110" y="148">requests 2.32.3</text>
  <rect class="main" x="290" y="20" width="160" height="150" rx="10"/>
  <text x="370" y="48">Your project</text>
  <text class="soft" x="370" y="72">gets a copy</text>
  <path d="M214 95h62"/>
  <path class="solid" d="M276 87l12 8-12 8z"/>
  <text class="soft" x="230" y="198">the package manager carries it across</text>
</svg>
== alt
A registry holds many packages with versions. The package manager copies the ones you ask for into your project.
@end

A **registry** is the public website that packages are published to. A **package manager** is the command that fetches them and puts them where they belong.

@word ~package, packages :: A bundle of code with a name and a version number that others can install.
@word ~dependency, dependencies :: A package your project needs, such as code that reads dates.
@word ~registry :: The public website that packages are published to and downloaded from.
@word package manager, package managers :: The command that installs packages, such as `npm` or `pip`.

### Two kinds of manager

| Kind | Examples | Installs |
|---|---|---|
| For the computer | `apt` (Linux), `brew` (Mac), `winget` (Windows) | tools such as git |
| For one language | `npm` (JavaScript), `pip` (Python) | code for your project |

To get **npm**, install **Node.js** from `nodejs.org`. It runs JavaScript programs on your computer, and `npm` comes with it. Python from `python.org` brings `pip`.

### Keep each project separate

`npm` installs into a folder called `node_modules` inside your project. For Python you first make a **virtual environment**, a folder with its own set of packages.

```sh
# JavaScript, inside the project's folder
npm install date-fns

# Python, inside the project's folder
python3 -m venv .venv
source .venv/bin/activate
pip install requests
```

On Windows with Git Bash, type `python` in place of `python3`, and activate with `source .venv/Scripts/activate`.

@quiz Two of your projects need different versions of the same package. What does installing per project give you?
+ Each project keeps its own copy, so both versions can live on one computer | Right. A shared install has room for one version, and upgrading it for one project can break the other.
- The package downloads faster | Speed isn't the reason.
- The two projects share one copy, which saves space | Sharing is what makes their versions collide.
@end

## What a version number says

Most packages number versions by a shared agreement called **semantic** versioning. Semantic means the numbers carry a meaning.

@anatomy text A version number
4.17.2
== part 4 :: Major | Goes up when a change can break your code.
== part 17 :: Minor | Goes up when something is added and old code still works.
== part 2 :: Patch | Goes up for a fix that doesn't change how you use it.
@end

When a number goes up, those to its right go back to 0: after `4.17.2`, the next minor is `4.18.0`. Each part is compared as a number, so `4.10.0` is newer than `4.9.0`. It's an agreement kept by people, and they sometimes break it by accident.

@sort The package is at 2.3.1. Which version should the authors publish next?
== buckets
2.3.2
2.4.0
3.0.0
== items
1 A crash on empty input is fixed | A fix that changes nothing else is a patch.
2 A new option is added, and old calls still work | An addition is a minor version.
3 A command you could run yesterday is removed | That can break your code, so the major number goes up.
1 A spelling mistake in an error message is fixed | Still only a fix.
== why
Ask what happens to someone who upgrades without reading anything. Nothing changes: patch. Something new: minor. Something breaks: major.
@end

## Saying which versions you'll accept

Your project lists what it needs in a **manifest**: `package.json` for JavaScript, `pyproject.toml` or `requirements.txt` for Python. It usually gives a range of versions.

| npm range | Accepts |
|---|---|
| `1.2.3` | exactly that version |
| `~1.2.3` | 1.2.3 up to, not including, 1.3.0 |
| `^1.2.3` | 1.2.3 up to, not including, 2.0.0 |
| `^0.2.3` | 0.2.3 up to, not including, 0.3.0 |

`^` keeps the **leftmost number that isn't zero** unchanged, and `npm install` writes `^` ranges by default. Python spells it out: `>=2.2,<3` means 2.2 or newer, and below 3.

A version starting with 0 means "still being designed", where anything may change. That's why `^` treats its next minor like a major.

@walk text Which version does npm pick?
The registry has `tidy` 1.4.0, 1.5.0 and 2.0.0, and `tiny` 0.3.1, 0.3.4 and 0.4.0. You ask for `^1.4.0` and `^0.3.1`.
== step
| row tidy: 1.4.0 | 1.5.0 | 2.0.0
| Range = 1.4.0 and up, below 2.0.0
The leftmost non-zero number of `1.4.0` is the 1, so it must stay 1.
== step
| row Allowed: 1.4.0 | 1.5.0
| Chosen = tidy 1.5.0
With nothing recorded yet, npm takes the newest version that fits.
== step
| row tiny: 0.3.1 | 0.3.4 | 0.4.0
| Range = 0.3.1 and up, below 0.4.0
For `tiny` the leftmost non-zero number is the 3.
== step
| ask: Which tiny gets installed? :: 0.3.4 | 0.4.0 | 0.3.1
| row Allowed: 0.3.1 | 0.3.4
| Chosen = tiny 0.3.4
You asked for 0.3.1 and got 0.3.4. A range doesn't hold you to one version.
@end

@sort Your manifest says `^1.4.2`. Which of these versions fit?
== buckets
Fits
Doesn't fit
== items
1 1.4.2 | The starting version itself.
1 1.5.0 | A later minor version.
1 1.10.0 | 10 is after 4, and the major is still 1.
2 1.4.1 | Older than what you asked for.
2 2.0.0 | A new major number.
== why
Two checks: the major number is still 1, and the version isn't older than 1.4.2.
@end

## The lockfile remembers

A range says what you'd accept, not what you got. Install the same manifest a month later and newer versions fit.

@pic What you asked for and what you got
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="36" width="200" height="150" rx="10"/>
  <text x="110" y="22">Manifest</text>
  <text class="code" x="110" y="80">tidy  ^1.4.0</text>
  <text class="soft" x="110" y="160">you write it</text>
  <rect class="main" x="250" y="36" width="200" height="150" rx="10"/>
  <text x="350" y="22">Lockfile</text>
  <text class="code" x="350" y="80">tidy   1.5.0</text>
  <text class="code" x="350" y="110">pad    3.2.1</text>
  <text class="code" x="350" y="130">colour 0.9.4</text>
  <text class="soft" x="350" y="166">npm writes it</text>
</svg>
== alt
The manifest holds one range for tidy. The lockfile holds the exact version of tidy and of the two packages that tidy itself needs.
@end

A **lockfile**, `package-lock.json` for npm, records the exact version of every package installed. That includes the dependencies of your dependencies. You ask for one and often get dozens.

@word lockfile, lockfiles :: A file recording the exact version of everything installed, so another computer gets the same.

`npm ci` installs exactly what the lockfile says and never rewrites it. `npm install` may change it when the manifest asks for something else. Save both files in git, and leave `node_modules` and `.venv` out, since they can be rebuilt.

Plain `pip install` writes no lockfile. You can record exact versions with `pip freeze > requirements.txt`, where `>` sends the output into that file.

@order text A new teammate sets up the JavaScript project. Put the steps in order.
== lines
Get the project, with `package.json` and the lockfile
Run `npm ci` in its folder
npm installs the locked versions into `node_modules`
Start the program
== why
`npm ci` needs the lockfile, and gives the versions everyone else has. Deleting the lockfile first would throw that away.
@end

@why Why two files
With only ranges, two computers installing on different days get different code, and a bug shows on one of them. With only exact versions written by hand, a security fix means editing dozens of lines. Ranges say which updates you accept, and the lockfile says which you have.
@end

## What you're letting in

Installing a package can run its **install scripts**, commands that execute during installation. npm 12 no longer runs a dependency's install scripts unless your project approves them.

### Names that look almost right

A **typosquat** is a package named to look like a popular one. In 2017, `crossenv`, one hyphen away from the real `cross-env`, sent the installer's private settings and passwords to a stranger's computer.

Before adding a package, check the exact spelling in its official documentation, who uses it, when it was last released and where its source is.

@spot json Someone's change adds these dependencies. Which line needs stopping?
== code
{
  "dependencies": {
    "express": "^5.1.0",  ~~ a widely used package, spelled correctly
    "lodahs": "^4.17.21",  //!!
    "zod": "~3.23.0"  ~~ the ~ is a cautious range, nothing suspicious
  }
}
== why
The well known package is `lodash`. `lodahs` has two letters swapped, yet carries the version number you'd expect from the real one. Check the name at its source, and if it has been installed, treat passwords and keys on that machine as exposed.
@end

@open A teammate writes: "The install is broken, so I'll delete the lockfile and `node_modules` and install again." What do you answer?
== model
Delete `node_modules` if you like, since it can be rebuilt, then run `npm ci`. Keep the lockfile. Deleting it picks new versions of everything at once, so you could trade one problem for several unknown ones. If a version really has to change, change that one package on purpose and commit the new lockfile.
== rubric
- Says `node_modules` is safe to delete
- Says to keep the lockfile and why
- Suggests `npm ci`, or changing one package deliberately
@end

@deep Scripts, pre-releases and Python's ~=
`npm approve-scripts --allow-scripts-pending` lists the packages whose install scripts are waiting, and `npm approve-scripts name` approves one.

A version such as `2.0.0-beta.1` is a **pre-release**. npm's ranges skip these unless the range names one for that same `2.0.0`.

Python also writes `~=2.2`, which means at least 2.2 and still major version 2. A Python environment holds only one version of a package, so `pip` must find one that satisfies everyone, or report a conflict.
@end

@ask
? Does `^` keep me on one version?
No. The lockfile does that. `^` says what you'd accept when versions are chosen again.
? When is it right to install something for the whole computer?
For a command you use in many places, unrelated to any one project. What a project needs belongs in its manifest, so everyone gets the same.
@end

@card What does <code>^1.2.3</code> allow, and <code>^0.2.3</code>? :: From 1.2.3 up to 2.0.0. From 0.2.3 up to 0.3.0.
@card What is the lockfile for? :: It records the exact version of every package, so another computer installs the same code.
@card <code>npm ci</code> or <code>npm install</code> for an exact copy? :: <code>npm ci</code>. It installs the lockfile and never rewrites it.
