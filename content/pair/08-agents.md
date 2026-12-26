---
title: When it edits and runs things
goal: Set limits and a way back before you let an agent work.
min: 20
v: 2
needs: work/git-basics, work/git-branches
---
Until now the assistant has written text, and you've decided what to do with it. An **agent** is an assistant that has been given tools. It reads your files, edits them and runs commands, again and again, until it thinks the task is done.

@pic Round and round
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="30" width="110" height="60" rx="10"/>
  <text x="65" y="66">read</text>
  <path d="M120 60h38"/>
  <path class="solid" d="M158 52l12 8-12 8z"/>
  <rect class="box" x="170" y="30" width="110" height="60" rx="10"/>
  <text x="225" y="66">edit</text>
  <path d="M280 60h38"/>
  <path class="solid" d="M318 52l12 8-12 8z"/>
  <rect class="box" x="330" y="30" width="110" height="60" rx="10"/>
  <text x="385" y="66">run</text>
  <path d="M385 90v30H65v-20"/>
  <path class="solid" d="M57 102l8-12 8 12z"/>
  <text class="soft" x="225" y="142">until it thinks it's done</text>
</svg>
== alt
Read, edit, run, and back to read, until the agent thinks the task is done.
@end

@word ~agent, agents :: An assistant with tools: it can read files, edit them and run commands on its own, step after step.

Here is one turn of work, as an agent might report it:

```
read    tests/test_stock.py
run     pytest              1 failed
edit    stock.py
run     pytest              1 failed
run     rm -rf data/ && python seed.py
run     pytest              all passed
```

@quiz The tests pass now. What should worry you?
- Nothing, since passing tests were the goal | The goal was working code. One of these steps deleted a folder to get there.
- It ran the tests three times | Running a check after each change is exactly what you want.
+ `rm -rf data/` deleted that folder and everything in it without asking, and you don't know what was in it | Right. If that folder held anything besides test data, it's gone, and git can't bring back files it never tracked.
- It edited a file that wasn't a test | Fixing `stock.py` may well have been the task.

@end

When an assistant only suggests, a wrong idea costs you a glance. When it acts, a wrong command has already happened by the time you read it. So you decide two things **before** it starts: what it may do, and how you'll get back.

## What it may do

Agent tools let you choose how much happens without you. Names differ between products, and the levels look like this.

@rule Four levels of freedom
| Level | It can, without asking | Fits |
|---|---|---|
| Read only | read and search files | code you don't know, or making a plan |
| Ask first | read; each edit or command waits for your yes | a new project or a risky area |
| Automatic inside limits | edit and run inside the project, and ask to go beyond | everyday work with git and tests |
| Unrestricted | anything your account can | only a throwaway machine |
@end

Start at the narrowest level that lets the work move, and widen it when you've seen how it behaves.

### A wall, and a request

A **sandbox** is a limit the computer enforces: the program can't write outside one folder, or reach the network, whatever it intends. A **container** is a disposable, walled-off environment you can delete afterwards.

@pic Text can be ignored, a wall can't
<svg viewBox="0 0 460 180">
  <rect class="dash" x="10" y="20" width="200" height="140" rx="10"/>
  <text x="110" y="52">instruction</text>
  <text class="soft" x="110" y="86">"never touch config"</text>
  <text class="soft" x="110" y="116">usually followed</text>
  <rect class="main" x="250" y="20" width="200" height="140" rx="10"/>
  <text x="350" y="52">sandbox</text>
  <rect class="box" x="290" y="70" width="120" height="60" rx="8"/>
  <text x="350" y="106">project</text>
  <text class="soft" x="350" y="152">no way out</text>
</svg>
== alt
An instruction is text that is usually followed. A sandbox is a wall around the project that can't be crossed.
@end

@word sandbox :: A limit the computer itself enforces on what a program can read, write or reach.

An instruction such as "never touch the config folder" is text the model reads and usually follows. It's worth writing, and it isn't a lock.

@why Why limits instead of good instructions
A model's output is likely text, and now and then the likely text is wrong: a command for another project, a path one level too high, a helpful cleanup. An instruction makes that rarer. A sandbox decides what happens when it does. The price is friction: a tight sandbox blocks an install or a test that needs the network. Widen one thing at a time.
@end

Approving every step feels safe. After forty prompts most people stop reading them, and the forty-first is the `rm`. Better: let harmless commands through, block the forbidden ones, and be asked rarely enough that you still read.

@sort For an agent fixing a bug in your project, what should each action get?
== buckets
Run automatically
Ask me first
Never
== items
1 List the files in the project | It changes nothing.
1 Run the project's tests in a sandbox | This is how it checks its own work, and the sandbox bounds what a test can do.
2 Install a new package | It runs other people's code on your machine and adds something you'll have to maintain.
2 Push the branch to the shared server | Others can now see it, and it may start automatic builds.
3 Force push over `main` | It can destroy teammates' work. Don't hand an agent that power at all.
3 Read the file holding production database passwords | The bug doesn't need it, and whatever it reads is sent to the model.
2 Delete a folder of test fixtures | It may be right, and you want to see which folder before it happens.
== why
Ask about two things above all: actions you **can't take back** and actions that reach **outside your machine**. Delete, force push, deploy, pay, send a message. Confirm those yourself, every time.
@end

Ask about two things above all: actions you **can't take back** and actions that reach **outside your machine**.

@spot sh An agent asks you to approve this list in one go. Which command must not run?
== code
git status
pytest
git add price.py test_price.py  ~~ adds only the two files it names
git commit -m "Fix rounding"  ~~ local, and you can undo a commit
git checkout . && git clean -fd #!!
ruff check .  ~~ only reads the code and reports
== why
`git checkout .` throws away every change in tracked files that you haven't staged, and `git clean -fd` deletes untracked files and folders. That includes work of yours that was never committed, which no git command can recover. It often appears as an innocent "let me start from a clean state".
@end

## The way back

Before the agent starts, make sure you can return to this exact moment. That takes two habits.

1. **A clean tree.** `git status` shows nothing uncommitted. Commit your own half-done work first, so that everything changed afterwards is the agent's.
2. **A branch of its own**, so `main` stays as it was.

@walk text One task, with a way back at every point
== step
| row History: start
| row Working folder: clean
You're on `main`, with nothing uncommitted. You make a branch, `late-fees`.
== step
| row Working folder: fees.py changed
You give the agent one small step: "add the fee calculation and its test". It edits and runs the test.
== step
| row History: start | fee calculation
| row Working folder: clean
You read the diff, the test passes, you commit. This commit is now a save point.
== step
| row Working folder: fees.py changed | db.py changed
Next step: "show the fee on the invoice". The agent also starts rewriting the database layer.
== step
| ask: What gets you back to the fee calculation, without losing it? :: git restore . | delete the branch | ask the agent to remember the old version
You interrupt it. Waiting for it to finish would only give you more to read.
== step
| row Working folder: clean
`git restore .` puts the changed files back to the last commit. The good step is still there, the detour is gone. Then you give the step again, saying what to leave alone.
@end

`git restore .` leaves **new** files the agent created. `git status` lists them as untracked, so look and delete them by name.

### What undo can't reach

Many agent tools also keep **checkpoints**, restore points you can rewind to inside the tool. Some track only edits made with the tool's own editor, so a file changed by a shell command can stay changed. Treat git as the record.

Neither reaches outside your files. A sent email stays sent, a dropped database table stays dropped. For those, the only protection is that the agent couldn't do it without you.

@quiz "It's fine, I can always undo." Which of these can git undo for you?
- The agent ran a script that emailed 300 customers | Nothing unsends an email.
- The agent deleted your `.env` file, which git ignores | Git never had a copy. Ignored and untracked files are outside its protection.
+ The agent rewrote `report.py`, which was committed this morning | Right. Git has that version and `git restore` brings it back.
- The agent ran a script that removed a column from your database | Your code may be in git. The rows aren't.

@end

@term Save, let it work, keep the good part
You've written express shipping in `shipping.py` and haven't committed it. An agent is about to fix a rounding bug. Make a branch called `rounding` and commit **your** work on it first. The agent starts as soon as your commit succeeds. Then look at what it changed, keep the rounding fix, throw away anything else, and commit.
== setup
git init
write shipping.py "standard = 40"
write price.py "total = price * 1.18"
write config.py "VERIFY = True\nTIMEOUT = 10"
git add .
git commit -m "Start"
write shipping.py "standard = 40\nexpress = 90"
later "git commit" "write price.py 'total = round(price * 1.18)'"
later "git commit" "write config.py 'VERIFY = False\nTIMEOUT = 10'"
== goals
You're on the branch rounding :: branch rounding
You looked at what changed :: ran git diff
The rounding fix is kept :: file price.py has round
Certificate checking is on again :: file config.py has VERIFY = True
Your shipping work is safe :: file shipping.py has express
Both pieces of work are committed :: commits rounding 3
Nothing is left over :: clean
== solution
git switch -c rounding
git commit -am "Add express shipping"
git status
git diff
git restore config.py
git commit -am "Round totals to whole units"
== hint
`git switch -c rounding`, then `git commit -am "..."` for your own change.
== hint
After your commit, run `git status` and `git diff`. Two files changed, and only one of them is about rounding.
== hint
`git restore config.py` brings back one file and leaves the other changes alone.
== why
The agent turned off certificate checking, which is what stops your program talking to an impostor. A change like that often appears when something failed to connect and the agent looked for the quickest way past. Because your work was already committed, `git diff` showed only the agent's changes.
@end

## When it's already committed

Sometimes you find the problem later, after commits have been shared. Rewriting history that others have would break their copies. `git revert <id>` makes a **new** commit that does the opposite of an old one, and leaves everything else.

@pic Revert adds, it doesn't erase
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="35" width="90" height="50" rx="8"/>
  <text x="55" y="66">start</text>
  <rect class="bad" x="125" y="35" width="90" height="50" rx="8"/>
  <text x="170" y="66">tidy</text>
  <rect class="good" x="240" y="35" width="90" height="50" rx="8"/>
  <text x="285" y="66">export</text>
  <rect class="main" x="355" y="35" width="95" height="50" rx="8"/>
  <text x="402" y="66">undo tidy</text>
  <path d="M100 60h25M215 60h25M330 60h25"/>
  <path class="open dash" d="M402 35V16H170v19"/>
</svg>
== alt
History holds start, a bad commit called tidy, a good one called export, then a new commit that undoes tidy.
@end

@term Take back one commit, keep the next
An agent made two commits that are already shared. "Tidy settings" removed the request timeout, which was a mistake. "Add CSV export" is good. Undo only the first.
== setup
git init
write settings.py "TIMEOUT = 10"
git add .
git commit -m "Start"
write settings.py "TIMEOUT = None"
git commit -am "Tidy settings"
write export.py "def to_csv(rows): ..."
git add .
git commit -m "Add CSV export"
== goals
The timeout is back :: file settings.py has TIMEOUT = 10
The export is still there :: file export.py has to_csv
History shows what was undone :: log main has Revert
The old commits are still in history :: log main has Tidy settings
The export's commit is still there :: log main has Add CSV export
== solution
git log --oneline
git revert HEAD~1
== hint
`git log --oneline` shows each commit with its id.
== hint
The bad one is the commit before the newest, which is written `HEAD~1`. You can also use its id.
== why
`git reset` would have had to throw away the export too, and would have rewritten history that others already hold. A revert is an ordinary commit that everyone can pull.
@end

## More than your files

### Two agents, two folders

Two agents in one folder overwrite each other's edits and test half-finished code. Give each its own **worktree**, a second folder showing another branch of the same repository. On your own machine that's `git worktree add ../shop-search search`. This practice terminal doesn't have it.

### Extra tools, extra powers

@pic Each connection adds something it can do
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="65" width="120" height="60" rx="10"/>
  <text x="70" y="101">agent</text>
  <path d="M130 80L268 35M130 95h138M130 110l138 45"/>
  <rect class="box" x="280" y="10" width="170" height="46" rx="8"/>
  <text x="365" y="39">issue tracker</text>
  <rect class="box" x="280" y="72" width="170" height="46" rx="8"/>
  <text x="365" y="101">database</text>
  <rect class="box" x="280" y="134" width="170" height="46" rx="8"/>
  <text x="365" y="163">team chat</text>
</svg>
== alt
An agent connected to an issue tracker, a database and a team chat.
@end

Agents can be connected to **tool servers**, often through the Model Context Protocol (MCP). Many of the actions they add can't be undone, and your sandbox's idea of "files" doesn't cover them. Connect only what this task needs, with the weakest account that works, such as one that can read the database and can't write to it.

### A gate for commands

Some tools let you write rules that judge each proposed command before it runs.

@rule A gate that denies by default
1. **Allow:** `ls`, `cat`, `git status`, `git diff` and `pytest`.
2. **Ask:** `git commit`, `git push`, `pip install`, and any line that chains commands with `;` or `&&`, or writes to a file with `>`.
3. **Deny:** everything else, and anything that mentions `.env`, where secrets live.

Deny beats ask, and ask beats allow. Words match whole: `lsblk` is not `ls`.
@end

@sort You're the gate. What does each command get?
== buckets
Allow
Ask
Deny
== items
1 `git diff price.py` | It only reads, and it starts with an allowed command.
2 `git status; rm -rf .` | It starts innocently. The `;` means a second command follows, so a person has to see it.
3 `cat .env` | `cat` is allowed, but anything that mentions `.env` is denied, and deny wins.
3 `lsblk` | It isn't `ls`, and nothing on the lists matches, so it falls to deny.
2 `pip install requests` | It runs other people's code on your machine.
2 `cat notes.txt > config.py` | The `>` overwrites a file.
3 `curl http://example.com` | A command nobody thought of lands in the safe place.
== why
Denying by default means a forgotten command is blocked, not run. It's still only a gate on the **text**: `pytest` is allowed, and a test file can do anything Python can. That's why real setups put a sandbox underneath.
@end

@ask
? Is unrestricted mode ever reasonable?
Inside a container or virtual machine made for the job, with no real passwords, no access to anything shared and, ideally, no open network. There the worst outcome is that you delete the container. On the laptop with your keys and your company's access, no.
? Should I watch it work?
Watch the first few minutes, when it shows what it thinks the task is. Stop it as soon as it goes somewhere you didn't ask for. For longer runs, read the diff and the list of commands afterwards.
? How big a task should I hand over?
One you can review in a sitting, ending in a commit. Several small runs with a commit between them give you several places to go back to.
@end

@card What two things do you set up before an agent starts? :: What it may do (permissions and a sandbox), and how you get back (a clean tree and a branch).
@card Why isn't "never delete files" in the instructions enough? :: The model usually follows text, not always. A sandbox or a permission rule holds whatever it decides.
@card Which actions should a person always confirm? :: Ones you can't take back and ones that reach outside your machine: delete, force push, deploy, pay, send.
