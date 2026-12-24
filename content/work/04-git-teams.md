---
title: Git: working with a team
goal: Share work through a remote, stay in step, and recover from almost anything.
min: 15
needs: work/git-branches
---
A **remote** is a shared copy, usually called `origin`. `git fetch` downloads news without touching your files. `git pull` fetches and then merges. `git push` uploads.

@term Asha got there first
You're on a team of two. Commit a file called `mine.txt` to `main` and push it. Something will get in the way: read the message, and keep the history in a straight line.
== setup
git init
mate Asha main "Start project" app.txt "v1"
git clone origin project
cd project
later "git commit" "mate Asha main 'Speed up search' search.txt fast"
== goals
mine.txt is committed :: tracked mine.txt
Asha's commit is still there :: remotelog main has Speed up search
Your main matches the shared one :: synced main
History is a straight line :: linear main
You pushed :: ran git push
== solution
write mine.txt "hello"
git add mine.txt
git commit -m "Add mine"
git push
git pull --rebase
git push
== hint
The push is rejected because Asha pushed while you were working. You need her commit first.
== hint
`git pull --rebase` puts your commit **on top of** hers, with no merge commit.
== why
Never answer a rejected push with `--force`: that would erase Asha's work. `--force-with-lease` is the safer version for your *own* branches, because it refuses if someone else has pushed.
@end

@quiz Merge or rebase?
+ Rebase your own unshared commits to tidy them, and merge shared branches | Right. Rebasing rewrites commits, so never do it to work others have already built on.
- Always rebase | Rewriting shared history breaks everyone else's copy.
- Always merge | It's safe, but the history gets noisy.

@end

@term You deleted the wrong thing
You ran `git reset --hard HEAD~2`, and two days of work vanished. Get it back.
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
Git writes down everywhere `HEAD` has been. Look with `git reflog`.
== hint
`HEAD@{1}` means "where I was one move ago".
== why
Anything you've **committed** can be found again for weeks. Changes you never committed really are gone after `--hard`. That's the best argument for committing often.
@end

@term Undo a commit others already have
The commit "Raise prices" is on the shared `main` and it was a mistake. Take it back without rewriting history, then push.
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
`git revert <commit>` adds a new commit that does the opposite.
== hint
"Raise prices" is the second newest commit, so it's `HEAD~1`.
== why
Shared history: **revert**. Private history: **reset**. That one line covers most questions about undoing.
@end

@ask
? What is a pull request?
A page that says "please merge my branch", with the changes, a discussion and automatic checks. It's a GitHub idea, not a git one.
? Should I squash commits when merging?
Many teams turn a pull request into one commit, so `main` reads as a list of finished changes. Follow your team's habit.
? What's `git bisect`?
It finds which commit broke something by binary search: about 10 steps for 1,000 commits.
@end

@card How do you undo a pushed commit? :: <code>git revert</code> makes a new commit that does the opposite. Don't rewrite shared history.
@card How do you find a commit you lost with <code>reset --hard</code>? :: <code>git reflog</code>, then reset to that entry.
