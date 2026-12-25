---
title: Git: save points
goal: Record changes in clear steps, and undo the common mistakes.
min: 13
needs: work/terminal
---
Git keeps snapshots of your project. The part that confuses everyone is that a change passes through **three places**:

| Place | Meaning | Move it on with |
|---|---|---|
| Working folder | the files you edit | `git add` |
| Staging area | what goes into the next snapshot | `git commit` |
| History | saved snapshots | |

`git status` always tells you what's where. When you're lost, run it.

@term Your first two commits
Make this folder a repository. Commit `app.py` with the message `Add app`. Then add a line to `readme.md` and commit it separately. Never commit `secret.env`.
== setup
write app.py "print('hi')"
write readme.md "# My app"
write secret.env "KEY=123"
== goals
app.py is committed :: tracked app.py
There's a commit called "Add app" :: log main has Add app
readme.md is committed too :: tracked readme.md
In two separate commits :: commits main 2
secret.env was never committed :: not tracked secret.env
== solution
git init
git status
git add app.py
git commit -m "Add app"
echo "Run it with python app.py" >> readme.md
git add readme.md
git commit -m "Explain how to run it"
== hint
`git init`, then `git add app.py`, then `git commit -m "Add app"`.
== hint
`git add .` would add everything, `secret.env` included. Name the files instead, or list the secret in `.gitignore`.
== why
A secret in history stays there after you delete the file. If it ever happens, **replace the key**, because deleting isn't enough.
@end

@quiz Which commit message helps most, a year from now?
- `fix` | Fix what?
- `changed line 40 of cart.py` | The diff already shows what changed.
+ `Stop charging tax twice on refunds` | Right. It says what's different for people. If the reason isn't obvious, add it below.

@end

@term Undo three ways
Three things went wrong. (1) You staged `debug.log` by mistake: unstage it, but keep the file. (2) You ruined `app.py`: bring back the committed version. (3) The last commit's message is "wip": rename it to `Add login`.
== setup
git init
write app.py "good"
git add .
git commit -m "Start"
write login.py "login"
git add .
git commit -m "wip"
write debug.log "noise"
git add debug.log
write app.py "broken"
== goals
app.py is good again :: file app.py is good
debug.log still exists :: file debug.log
debug.log isn't in any commit :: not tracked debug.log
The commit is called "Add login" :: log main has Add login
"wip" is gone from history :: not log main has wip
== solution
git restore --staged debug.log
git restore app.py
git commit --amend -m "Add login"
== hint
`git status` suggests the commands for the first two.
== hint
Unstage before you amend, or `debug.log` ends up in the commit.
== why
`--amend` replaces the last commit with a new one. That's fine while it's only on your machine. Once others have it, make a new commit instead.
@end

@ask
? How often should I commit?
Whenever something works and can be described in one sentence. Small commits are easier to review, undo and search.
? What's the difference between git and GitHub?
Git is the tool on your computer. GitHub is a website that hosts copies and adds pull requests and reviews.
? What goes into `.gitignore`?
Secrets, installed packages (`node_modules`), build output, and your editor's files.
@end

@card What are git's three places? :: Working folder, staging area, history. <code>add</code> moves to staging and <code>commit</code> moves to history.
@card You committed an API key. What now? :: Replace the key straight away. Deleting the file doesn't remove it from history.
