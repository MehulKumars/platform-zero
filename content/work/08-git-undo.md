---
title: Undoing things
goal: Pick the right undo, and know what can't be brought back.
min: 30
needs: work/git-basics
---
You run a command to undo a mistake, and an hour of work disappears with it. Many git accidents go that way. Every undo command in git changes a particular place, so you can choose safely once you know which place each one writes to.

@quiz You've edited `quiz.py` for an hour without running `git add` or `git commit`. Then you run `git restore quiz.py`. What can git do to get the hour back?
- Run the restore again in reverse | There's no such thing. `restore` overwrote the file, and nothing recorded what was there.
- Look it up in git's history of commands | Git keeps a record of where commits were, not of edits you never gave it.
+ Nothing | Right. Git never had a copy, so it has none to give back. Your editor's own undo might still have it.
@end

## Three places, three undos

From the last lesson: your work is in the **working folder**, the **index** holds the next commit, and **HEAD** is your latest commit. These are sometimes called git's three trees. An undo copies an older version over one or more of them.

@rule The undo commands for files
| Command | Writes to | Copies from |
|---|---|---|
| `git restore file` | working folder | index |
| `git restore --staged file` | index | HEAD |

The first one **throws away** edits you haven't staged, and git can't bring them back. The second takes a file out of the next commit and leaves your edits in the folder alone.
@end

The first command copies from the index, not from the last commit. If you staged a version and then broke the file, `git restore` gives you the staged version back.

## Undoing a commit

A commit can't be edited, because its id is calculated from what it holds. So "undoing" a commit means one of two things: moving your branch to a different commit, or adding a new commit that cancels an old one.

`git reset <commit>` does the first. It moves the branch you're on to that commit. `HEAD~1` means "the commit before HEAD", so `git reset HEAD~1` steps back one. A flag decides how far the change spreads.

@walk sh The same repository after each kind of reset
Two commits. In the first, `app.py` says `v1`. In the second it says `v2`. You have no other changes.
== code
git reset --soft HEAD~1
git reset --mixed HEAD~1
git reset --hard HEAD~1
== step
| branch points at = second commit
| index = v2
| folder = v2
This is the starting point. Each command below starts again from here.
== step 1
| branch points at = first commit
`--soft` moves the branch and does nothing else. The index still holds `v2`, which now differs from HEAD, so `v2` shows as **staged**. Committing again would give you the change back as one commit.
== step 2
| branch points at = first commit
| index = v1
| ask: What does git status say now? :: app.py is modified, not staged | app.py is staged | nothing to commit
| folder = v2
`--mixed` is what you get with no flag. It moves the branch and makes the index match it. Your folder still says `v2`, so the change is there, unstaged.
== step 3
| branch points at = first commit
| index = v1
| folder = v1
`--hard` moves the branch, the index **and** your files. Everything says `v1`. The second commit still exists, but an uncommitted edit would be gone for good.
@end

@predict py A model of the same repository. What does it print after a soft reset?
commits = {"first": {"score.py": "10"}, "second": {"score.py": "20"}}
branch = "second"
index = dict(commits["second"])
folder = dict(commits["second"])

branch = "first"          # git reset --soft HEAD~1

print("something staged:", index != commits[branch])
print("something unstaged:", folder != index)
print("the file says", folder["score.py"])
== options
something staged: True\nsomething unstaged: False\nthe file says 20
something staged: False\nsomething unstaged: True\nthe file says 20
something staged: False\nsomething unstaged: False\nthe file says 10
== output
something staged: True
something unstaged: False
the file says 20
== why
Only the branch moved. The index and folder still hold `20`, and HEAD is now the commit with `10`. The difference between HEAD and the index is what "staged" means. The second answer describes `--mixed`, and the third describes `--hard`.
@end

## Fixing the last commit

`git commit --amend` is for the commit you just made: a typo in the message, or a file you forgot. Stage the forgotten file, then run it with `-m "new message"`, or `--no-edit` to keep the old message.

It doesn't edit anything. It builds a **new** commit with the same parent and moves the branch to it. The old commit is left behind with no branch pointing at it.

@term Undo three ways
Three things went wrong in this quiz app. (1) You staged `debug.log` by mistake: unstage it, but keep the file. (2) You ruined `app.py`: bring back the committed version. (3) The last commit's message is "wip": change it to `Add login`.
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
"wip" is gone from the branch :: not log main has wip
== solution
git restore --staged debug.log
git restore app.py
git commit --amend -m "Add login"
== hint
`git status` suggests the commands for the first two.
== hint
Unstage before you amend, or `debug.log` ends up in the commit.
== why
Each mistake was in a different place: the index, the working folder, and the last commit. Deciding where the mistake is tells you which command to use.
@end

## Undoing what others already have

`git push` sends your commits to a shared copy of the repository that your team works from. Once others have a commit, moving your branch back doesn't remove it from their copies, and git will refuse your next ordinary push because your branch is missing commits the shared one has.

`git revert <commit>` works for this. It makes a new commit that does the **opposite** of the old one: lines it added are removed, and lines it removed come back. Both commits stay in the history.

@viz Three undos, drawn as commits
Each command starts from the same two commits. Watch what happens to `main`.
== code
git commit --amend -m "Add timer"
git reset --hard HEAD~1
git revert HEAD
== draw
at = {"a1": (0.4, 2), "b2": (1.6, 2), "b2-new": (1.6, 3), "c3": (2.8, 2)}
words = {"a1": "score 0", "b2": "+ timer", "b2-new": "+ timer", "c3": "- timer"}
def pic(commits, parents, tip, hi=None, dim=None):
    x, y = at[tip]
    pos = dict(at); pos["main"] = (x, y - 1 if y == 2 else y + 1); pos["HEAD"] = (x, y - 2 if y == 2 else y + 2)
    edges = parents + [("main", tip), ("HEAD", "main")]
    return graph(edges, nodes=commits + ["main", "HEAD"], at=pos, sub=words, directed=True, hi=hi, dim=dim)
start = (["a1", "b2"], [("b2", "a1")])
show(1, pic(*start, "b2"), note="Before. Two commits, and `b2` added a timer with a clumsy message.")
show(1, pic(["a1", "b2", "b2-new"], [("b2", "a1"), ("b2-new", "a1")], "b2-new", hi=["b2-new"], dim=["b2"]), note="After `--amend`. There's a **new** commit with the same parent and the new message, and `main` points at it. `b2` still exists. Nothing points at it any more.")
show(2, pic(*start, "b2"), note="Start again, before a reset.", ask=("What will reset --hard HEAD~1 do to b2?", ["leave it in the store, with main no longer pointing at it", "delete it from the store", "turn it into an opposite commit"]))
show(2, pic(*start, "a1", dim=["b2"]), note="After. `main` moved back to `a1`, and the files match `a1`. `b2` is off the branch but not deleted.")
show(3, pic(*start, "b2"), note="Start again, before a revert.")
show(3, pic(["a1", "b2", "c3"], [("b2", "a1"), ("c3", "b2")], "c3", hi=["c3"]), note="After. `c3` is a new commit on top that takes the timer out again. `main` moved **forward**, so anyone with `b2` can receive `c3` normally.")
@end

@why Why undo never edits a commit
A commit's id covers its content and its parent. If git changed a commit in place, the id would stop matching, and everyone's copy would disagree about what that id means.

So git leaves commits alone. It moves the labels that point at them, or it adds more. This costs you some clutter. In return, a commit you "removed" is usually still there to be found.
@end

@term Undo a commit others already have
The commit "Raise prices" is on the team's shared `main`, and it was a mistake. Take it back without rewriting history, then push. The menu change made after it must survive.
== setup
git init
mate Asha main "Start" prices.txt "tea 10"
mate Ben main "Raise prices" prices.txt "tea 100"
mate Asha main "Add menu" menu.txt "tea"
git clone origin project
cd project
== goals
The price is back to 10 :: file project/prices.txt is tea 10
The menu is still there :: file project/menu.txt
There's a commit that says so :: remotelog main has Revert
The original commit is still in history :: remotelog main has Raise prices
== solution
git log --oneline
git revert HEAD~1
git push
== hint
`git log --oneline` shows which commit is "Raise prices".
== hint
It's the second newest, so it's `HEAD~1`. You can also copy its id.
== why
A reset to before "Raise prices" would have thrown away "Add menu" too. `revert` cancels one commit and leaves the ones after it.
@end

## Finding a commit you lost

The **reflog** is a list, kept in your own `.git`, of every commit HEAD has been on. `git reflog` shows it, newest first. `HEAD@{1}` means "where HEAD was one move ago".

To get a lost commit back, find its line and run `git reset --hard <id>` with the id shown. Do that with nothing uncommitted, since `--hard` overwrites your files.

The reflog is temporary and it's yours alone. A clone doesn't receive it. By default, entries expire after 90 days, or after 30 days for commits your branch no longer leads to.

@term You deleted the wrong thing
You ran `git reset --hard HEAD~2`, and two days of work on a report vanished. Get it back.
== setup
git init
write a.txt 1
git add .
git commit -m "Start"
write report.txt "chapter 1"
git add .
git commit -m "Write chapter 1"
write report.txt "chapter 1\nchapter 2"
git commit -am "Write chapter 2"
git reset --hard HEAD~2
== goals
Chapter 2 is back :: file report.txt has chapter 2
It's in the history :: log main has Write chapter 2
== solution
git reflog
git reset --hard HEAD@{1}
== hint
Look with `git reflog`. Each line says where HEAD was and what moved it.
== hint
You want the place HEAD was just before the reset.
== why
Chapter 1 came back too, because the "chapter 2" commit has "chapter 1" as its parent. Pointing the branch at one commit brings the whole chain behind it.
@end

## Putting work aside

`git stash` saves your uncommitted changes to tracked files and gives you a clean folder. `git stash pop` brings them back. It's for interruptions: something urgent comes in while you're halfway through.

New files that git doesn't track are left where they are, unless you add `-u` on your own machine.

@sort Can git on your machine bring it back?
== buckets
Git can bring it back
Gone as far as git knows
== items
1 A commit that a reset --hard removed from main yesterday | The reflog still has its id.
2 Edits you never added, overwritten by git restore | Git never had a copy.
1 The old commit that --amend replaced this morning | It's still stored, and the reflog lists it.
2 Uncommitted edits to a tracked file, overwritten by reset --hard | `--hard` writes over the folder, and nothing recorded the edits.
1 Changes you put away with git stash | A stash is stored as commits.
2 Commits in a folder you deleted, .git included, never pushed | The store and the reflog were both in `.git`.
== why
The question is always whether git was given the content. Committed work is very hard to lose by accident. Work that was never added or committed has no safety net.
@end

@quiz You committed a password and pushed it an hour ago. What comes first?
+ Change the password | Right. Someone may already have copied it. After it stops working, cleaning the history is optional tidying.
- `git revert` the commit | The new commit removes the line from the latest files. The old commit still shows it.
- `git reset` and force the push | This may remove it from the branch, but clones and cached copies can keep it.
@end

@term Rescue the afternoon
A colleague's export project is in a bad state. Yesterday's commit "Add export" was wiped by a `reset --hard`. Today `app.txt` has a half-finished idea that must **survive**. Someone also staged a nonsense port number in `config.txt`, which should return to the committed value. Get all three right.
== setup
git init
write app.txt "main screen"
write config.txt "port = 80"
git add .
git commit -m "Start"
write export.txt "csv export"
git add .
git commit -m "Add export"
git reset --hard HEAD~1
write app.txt "main screen\nnew idea: dark mode"
write config.txt "port = 9999"
git add config.txt
== goals
The export commit is back on main :: log main has Add export
export.txt is back :: file export.txt has csv
The half-finished idea survived :: file app.txt has dark mode
The port is 80 again :: file config.txt is port = 80
== solution
git status
git restore --staged config.txt
git restore config.txt
git stash
git reflog
git reset --hard HEAD@{1}
git stash pop
== hint
Order matters. Getting the commit back with `reset --hard` would overwrite the idea in `app.txt`.
== hint
`config.txt` needs two steps, because the bad value is in the index and in the folder.
== hint
Fix the config, `git stash`, find "Add export" in `git reflog`, reset to it, then `git stash pop`.
== why
The stash protected the uncommitted work while `--hard` rewrote the folder. On your own machine, use the id from `git reflog` here. Real git's `stash` adds its own reflog line, so `HEAD@{1}` may not be what you expect.
@end

@deep When content was staged but never committed
`git add` already stores the file's content as an object. If a reset then drops it from the index, the object can stay in `.git` for a while with no name, and `git fsck --lost-found` can dig it out. It's slow detective work, and edits you never added aren't there at all.
@end

@ask
? Does `git revert` delete the bad commit?
No. It adds a commit that cancels it. Anyone reading the history sees both, which is often useful: it records that the change was tried and withdrawn.
? Can I amend a commit that isn't the last one?
Not with `--amend`. Git can rewrite older commits with rebase, which is two lessons from here.
? Is `git checkout` another way to do this?
Older guides use `git checkout -- file` to discard edits. `git restore` does that job under a clearer name.
@end

@card What does <code>git reset</code> change with --soft, --mixed and --hard? :: Soft moves the branch. Mixed (the default) also resets the index. Hard also overwrites your files.
@card How do you undo a commit that others already have? :: <code>git revert</code>, which adds a new commit that does the opposite.
@card Which work can the reflog not bring back? :: Work that was never committed. The reflog records where commits were.
@card You pushed a password. What do you do first? :: Change it, so the leaked one stops working.
