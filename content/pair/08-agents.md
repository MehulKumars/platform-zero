---
title: When it edits and runs things
goal: Set limits and a way back before you let an agent work.
min: 27
needs: work/git-basics, work/git-branches
---
Until now the assistant has written text, and you've decided what to do with it. An **agent** is an assistant that has been given tools: it can read your files, edit them and run commands, and it repeats that in a loop until it thinks the task is done.

Here is one turn of work, as an agent might report it:

```
read    tests/test_stock.py
run     pytest            1 failed
edit    stock.py
run     pytest            1 failed
run     rm -rf data/ && python seed.py
run     pytest            all passed
```

@quiz The tests pass now. What should worry you?
- Nothing, since passing tests were the goal | The goal was working code. One of these steps deleted a folder to get there.
- It ran the tests three times | Running a check after each change is exactly what you want.
+ `rm -rf data/` deleted that folder and everything in it without asking, and you don't know what was in it | Right. If that folder held anything besides test data, it's gone, and git can't bring back files it never tracked.
- It edited a file that wasn't a test | Fixing `stock.py` may well have been the task.

@end

When an assistant only suggests, a wrong idea costs you a glance. When it acts, a wrong command has already happened by the time you read it. So you decide two things **before** it starts: what it may do, and how you'll get back.

## What it may do

Agent tools let you choose how much happens without you. Names differ between products, and the levels look like this:

@rule Four levels of freedom
| Level | It can, without asking | Fits |
|---|---|---|
| Read only | read and search files | exploring code you don't know, making a plan |
| Ask first | read, and each edit or command waits for your yes | a new project, a risky area, learning how the agent behaves |
| Automatic inside limits | edit and run inside the project folder, with limits enforced on files and network, and it asks to go beyond them | everyday work in a repository with git and tests |
| Unrestricted | anything your account can do | only inside a throwaway machine or container with nothing you care about |

Start at the narrowest level that lets the work move, and widen it when you've seen how it behaves.
@end

A **sandbox** is a limit that the computer enforces: the program is unable to write outside one folder, or to reach the network, whatever it intends. A **container** is a disposable, walled-off environment that you can delete afterwards.

An instruction such as "never touch the config folder" is different. It's text that the model reads and usually follows. It's worth writing, and it isn't a lock.

@why Why limits instead of good instructions
A model's output is likely text, and now and then the likely text is wrong: a command for a different project, a path one level too high, a cleanup that seemed helpful. An instruction lowers how often that happens. A sandbox decides what happens when it does, because it doesn't depend on the model reading anything correctly.

The price is friction. A tight sandbox blocks a package install or a test that needs the network, and you have to allow it. That friction is the point where you get to think, so widen one thing at a time.
@end

Being asked to approve every step feels safe. After forty prompts, most people stop reading them, and the forty-first is the `rm`. A better setup lets harmless commands through, blocks the forbidden ones, and asks you rarely enough that you still read.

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

@spot sh An agent asks you to approve this list in one go. Which command must not run?
== code
git status
npm test
git add src/price.js tests/price.test.js  ~~ adds only the two files it names
git commit -m "Fix rounding"  ~~ local, and you can undo a commit
git checkout . && git clean -fd #!!
npm run lint  ~~ only reads the code and reports
== why
`git checkout .` throws away every change in tracked files that you haven't staged, and `git clean -fd` deletes untracked files and folders. That includes work of yours that was never committed, which no git command can recover. It often appears as an innocent "let me start from a clean state".
@end

## The way back

Before the agent starts, make sure you can return to this exact moment. That takes two habits:

1. **A clean tree.** `git status` shows nothing uncommitted. Commit your own half-done work first, so that everything that changes afterwards is the agent's.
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

Commands to watch for: `git restore .` leaves **new** files the agent created, which `git status` lists as untracked. Look at them and delete them by name.

Many agent tools also keep their own **checkpoints**, restore points you can rewind to from inside the tool. They're handy, and they have gaps: some track only edits made with the tool's own editor, so a file changed by a shell command can stay changed. Treat git as the record.

Neither one reaches outside your files. A sent email stays sent, a dropped database table stays dropped, a paid invoice stays paid. For those, the only protection is that the agent couldn't do it without you.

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

Sometimes you find the problem later, after commits have piled up and been shared. Rewriting history that others have would break their copies. `git revert <id>` makes a **new** commit that does the opposite of an old one, and leaves everything else.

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

## More than one, and more than your files

Two agents in one folder overwrite each other's edits and run tests against half-finished code. Give each its own **worktree**, a second folder that shows another branch of the same repository. On your own machine that's `git worktree add ../shop-search search`. This practice terminal doesn't have it.

Agents can also be connected to **tool servers**, often through the Model Context Protocol (MCP), to read your issue tracker, query a database or post messages. Each one adds things the agent can do, and many of them aren't undoable and aren't inside your sandbox's idea of "files". Connect the few you need for this task, with the weakest account that works, such as one that can read the database and can't write to it.

@code py A gate for commands
Write `decide(command)` for commands an agent proposes. It returns `"allow"`, `"ask"` or `"deny"`.

- Allow: `ls`, `cat`, `git status`, `git diff` and `pytest`, with any further words.
- Ask: `git commit`, `git push` and `pip install`. Also any command containing `;`, `&`, `|`, `>`, `<`, `$` or a backtick, because it can do more than its first words say.
- Deny: everything else, and anything that mentions `.env`, where secrets live.

Deny beats ask, and ask beats allow. Match whole words: `lsblk` is not `ls`.
== starter
def decide(command):
    for safe in ["ls", "cat", "git status", "git diff", "pytest"]:
        if command.startswith(safe):
            return "allow"
    return "ask"
== solution
ALLOW = [["ls"], ["cat"], ["git", "status"], ["git", "diff"], ["pytest"]]
ASK = [["git", "commit"], ["git", "push"], ["pip", "install"]]

def decide(command):
    if ".env" in command:
        return "deny"
    if any(mark in command for mark in ";&|<>$`") or "\n" in command:
        return "ask"
    words = command.split()
    if any(words[:len(rule)] == rule for rule in ALLOW):
        return "allow"
    if any(words[:len(rule)] == rule for rule in ASK):
        return "ask"
    return "deny"
== tests
check("reading is allowed", decide("git diff src/app.py"), "allow")
check("running tests is allowed", decide("pytest -q"), "allow")
check("a commit needs a yes", decide("git commit -m fix"), "ask")
check("an install needs a yes", decide("pip install requests"), "ask")
check("an unknown command is denied", decide("curl http://example.com"), "deny")
check("an empty command is denied", decide(""), "deny")
check("lsblk is not ls", decide("lsblk"), "deny")
check("a second command hiding behind a safe one", decide("git status; rm -rf ."), "ask")
check("output sent into a file", decide("cat a.txt > b.txt"), "ask")
check("secrets are never read", decide("cat .env"), "deny")
check("not even inside a chain", decide("ls && cat .env"), "deny")
== wrong
def decide(command):
    if ".env" in command:
        return "deny"
    for safe in ["ls", "cat", "git status", "git diff", "pytest"]:
        if command.startswith(safe):
            return "allow"
    for other in ["git commit", "git push", "pip install"]:
        if command.startswith(other):
            return "ask"
    return "deny"
== hint
Write the function so the last line is `return "deny"`. Anything you didn't think of then lands in the safe place.
== hint
Check in order of strictness: `.env` first, then the special characters, then the lists.
== hint
`command.split()` gives the words. Compare the first one or two words with each rule as a list, not the text with `startswith`.
== why
Denying by default means a command you forgot is blocked instead of run. This is still only a gate on the **text** of a command. `pytest` is allowed, and a test file can do anything Python can, which is why real setups put a sandbox underneath.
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
