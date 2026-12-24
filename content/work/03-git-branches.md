---
title: Git: branches and conflicts
goal: Work on several things at once, and settle a conflict calmly.
min: 14
needs: work/git-basics
---
A branch is just a **movable label on a commit**. Creating one copies nothing, so it's instant.

@term Branch, fix, merge
Create a branch `fix-typo`, correct the spelling in `page.txt` from `Helo` to `Hello`, commit it, and merge it into `main`.
== setup
git init
write page.txt "Helo world"
git add .
git commit -m "Add page"
== goals
You merged the branch :: ran git merge
The typo is fixed on main :: file page.txt is Hello world
You're on main :: branch main
Two commits on main :: commits main 2
You used a branch :: ran fix-typo
== solution
git switch -c fix-typo
write page.txt "Hello world"
git commit -am "Fix typo"
git switch main
git merge fix-typo
== hint
`git switch -c fix-typo` creates the branch and moves to it. Edit with `edit page.txt`.
== hint
Go back to `main` before merging. You merge **into** the branch you're on.
== why
`main` hadn't moved, so git just slid its label forward. That's a **fast-forward**. If both branches had moved, it would make a merge commit with two parents.
@end

A **conflict** isn't an error. It means two people changed the same lines, and git won't guess who's right.

```
<<<<<<< HEAD
colour = "red"          what your branch says
=======
colour = "green"        what the other branch says
>>>>>>> new-theme
```

@term Settle a conflict
Merging `new-theme` conflicts. The team agreed on the green colour **and** the larger size. Fix the file, then finish the merge.
== setup
git init
write theme.txt "colour = blue\nsize = 10"
git add .
git commit -m "Add theme"
git switch -c new-theme
write theme.txt "colour = green\nsize = 10"
git commit -am "Go green"
git switch main
write theme.txt "colour = red\nsize = 14"
git commit -am "Bigger and red"
== goals
Green colour :: file theme.txt has colour = green
Size 14 :: file theme.txt has size = 14
No conflict markers left :: not file theme.txt has <<<<
No red left :: not file theme.txt has red
The merge is finished :: merged new-theme main
Everything is committed :: clean
== solution
git merge new-theme
write theme.txt "colour = green\nsize = 14"
git add theme.txt
git commit
== hint
Run `git merge new-theme`, then `edit theme.txt`. Delete the three marker lines, and leave the file exactly as it should be.
== hint
`git add theme.txt` tells git you've settled it. Then `git commit`.
== hint
In a mess? `git merge --abort` takes you back to before the merge.
== why
The answer is often neither side but a mix, and only a person who understands the change can decide. When you don't, ask whoever wrote the other half.
@end

@quiz You're halfway through a change when an urgent bug comes in on `main`. What's quickest?
- Copy the folder | That works, and leaves you with `project-final-2`.
+ `git stash`, switch to main, fix the bug, come back and `git stash pop` | Right. A small "WIP" commit on your branch works too.
- Commit half-finished work to main | Now everyone has your half-finished work.

@end

@term Bring one commit over
The fix for the login bug was committed on `experiment`, along with a lot you don't want. Bring **only** that commit to `main`.
== setup
git init
write app.txt "v1"
git add .
git commit -m "Start"
git switch -c experiment
write wild.txt "crazy idea"
git add .
git commit -m "Try something wild"
write login.txt "fixed"
git add .
git commit -m "Fix login"
write wild.txt "crazier"
git commit -am "Even wilder"
git switch main
== goals
The fix is on main :: file login.txt is fixed
main has the fix's commit :: log main has Fix login
The experiment isn't on main :: not tracked wild.txt
== solution
git log --oneline experiment
git cherry-pick experiment~1
== hint
`git log --oneline experiment` shows the ids. Copy the one for "Fix login".
== hint
`git cherry-pick <id>` copies one commit onto the branch you're on.
== why
It's a **copy** with a new id. That's fine for a hotfix. If you do it all the time, your branches are probably living too long.
@end

@ask
? How long should a branch live?
Hours or a few days. The longer it lives, the worse the conflicts.
? Can I delete a branch after merging?
Yes. The commits stay, because `main` leads to them. `git branch -d name` refuses if something isn't merged yet.
@end

@card What is a branch? :: A movable label that points to a commit.
@card How do you finish a conflicted merge? :: Edit the file to its final form, remove the markers, <code>git add</code> it, then <code>git commit</code>. <code>git merge --abort</code> backs out.
