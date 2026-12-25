---
title: Remotes and GitHub
goal: Share work through a remote and a pull request.
min: 30
needs: work/git-rebase, work/git-undo
---
Asha and you work on the same app, on two computers. Each of you has a full copy of the history. Sooner or later one of you pushes while the other is still working.

A **remote** is another copy of the repository that yours knows by name. The shared one is usually called `origin`, and often lives on a site such as GitHub. `git clone` makes your copy and sets `origin` up.

@quiz Asha pushed a commit a minute ago. You run `git fetch`. What changes in the files you're editing?
- Her changes appear in them | That needs a second step, combining her work with yours.
+ Nothing | Right. Fetch downloads commits and updates git's note of where the shared branches are.
- Your uncommitted edits are replaced | Fetch never touches your files.
@end

## Three pointers to keep apart

@rule Which name moves when
| Name | What it says | Moves when you |
|---|---|---|
| `main` | your branch | commit, merge, rebase or reset |
| `origin/main` | where the shared `main` was when you last looked | fetch, pull or push |
| `main` on `origin` | the shared branch itself | or someone else pushes to it |

1. `git fetch` downloads commits and updates `origin/...` names. Nothing else.
2. `git pull` is a fetch, then a merge or a rebase into your branch. `git pull --rebase` picks rebase. If both sides have new commits, real git stops until you choose: `--rebase`, or `--no-rebase` to merge.
3. `git push` is accepted if the shared branch's tip is an ancestor of yours. Otherwise it's **rejected**.
@end

The **upstream** of a branch is the shared branch it's paired with. `git push -u origin search` pushes `search` and records that pairing, so later a plain `git push` or `git pull` knows where to go.

@walk text You and Asha both commit
Both of you start from commit `A`.
== step
| row shared main: A
| row your main: A
| row your origin/main: A
All three agree.
== step
| row shared main: A | B
Asha commits `B` and pushes. Nothing on your computer knows yet.
== step
| row your main: A | C
You commit `C`.
| ask: You push now. What happens? :: it's rejected | it's accepted and B is lost | git merges B and C on the server
== step
| out: rejected
The shared tip is `B`. `B` isn't an ancestor of your `C`, so accepting your push would drop `B`.
== step
| row your origin/main: A | B
You fetch. Your `origin/main` now shows her commit. Your `main` still ends at `C`.
== step
| row your main: A | B | C'
You rebase onto `origin/main`. `C` is replayed after `B` as a new commit, `C'`.
== step
| row shared main: A | B | C'
| row your origin/main: A | B | C'
Now the shared tip `B` is an ancestor of yours, so the push is accepted.
@end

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
Never answer this with `--force`: it would erase Asha's commit from the shared branch.
@end

@why Why there's a shared copy at all
Every clone holds the whole history, so git needs no central server. You could fetch straight from Asha's laptop. Teams agree that one copy is **the** shared one so there's a single place to look, and so work survives a lost laptop. The cost is that your picture of it goes stale until you fetch.
@end

## The pull request

Most teams don't push straight to `main`. A **pull request** is a page on GitHub that asks "please merge my branch", showing the changes, a discussion and the results of automatic checks. It's a feature of GitHub and similar sites, and git itself has nothing by that name.

@order py Put the steps of a change in order.
== lines
steps = []
steps.append("make a branch")
steps.append("commit and push")
steps.append("open a pull request")
steps.append("review and fix")
steps.append("merge")
steps.append("delete the branch")
print(" > ".join(steps))
== extra
steps.append("push to main")
== output
make a branch > commit and push > open a pull request > review and fix > merge > delete the branch
== why
The branch keeps unfinished work away from `main`. Review happens before the merge, when changes are still cheap. The merged branch's name has no further use.
@end

A **draft** pull request says the work isn't ready to merge. A repository can require certain checks, such as tests, to pass before the merge button works. An **issue** is a page describing a task or a bug, and writing `Fixes #12` in the description links the two and closes issue 12 when the request is merged into the main branch.

| Merge button | What `main` gets |
|---|---|
| Create a merge commit | your commits, plus a merge commit |
| Squash and merge | one new commit holding all your changes |
| Rebase and merge | copies of your commits, with no merge commit |

@open You fixed a bug: the order total ignored the delivery fee when the basket had one item. Write the pull request title and description.
== model
**Title:** Add the delivery fee to one-item orders

**Why:** Customers with one item were charged without the delivery fee. Fixes #12.
**What changed:** The fee was added inside the loop over items after the first. It's now added once, after the loop.
**How to check:** Add one item to the basket. The total should be the item's price plus the fee. I added a test for one and two items.
== rubric
- The title says what the change does
- It explains what was wrong for the user
- It says what changed, briefly
- A reviewer can tell how to check it
@end

## Keeping your branch current

While your request waits, `main` moves. Fetch, rebase your branch onto `origin/main`, and push. You rewrote pushed commits, so a plain push is rejected. Use `git push --force-with-lease` on **your own** branch.

@term Catch up with main
You're on `search`, already pushed. Ben has since added a commit to the shared `main`. Put your work on top of it and update the shared `search`.
== setup
git init
mate Asha main "Start" app.txt "v1"
git clone origin project
cd project
git switch -c search
write search.txt "box"
git add .
git commit -m "Add search"
git push -u origin search
mate Ben main "Fix footer" footer.txt "open daily"
== goals
Ben's fix is in the shared search branch :: remotelog search has Fix footer
Your commit is there too :: remotelog search has Add search
Your branch matches the shared one :: synced search
History is straight :: linear search
You didn't push to main :: not remotelog main has Add search
== solution
git fetch
git rebase origin/main
git push --force-with-lease
== hint
Your copy doesn't know about Ben's commit yet.
== hint
Fetch, rebase onto `origin/main`, then push with the flag that checks nobody else changed your branch.
== why
Rebasing onto plain `main` would have done nothing, because your local `main` never moved. `origin/main` is what you fetched.
@end

## Forks, and signing in

You can't push to a stranger's project. A **fork** is your own copy of it on GitHub. You push a branch to your fork and open a pull request from there to the original.

@sort Branch in the team's repository, or fork?
== buckets
Branch
Fork
== items
1 A feature for your own team's app, where you have push access | You can push, so a branch is enough.
2 A typo fix in an open source library you've never worked on | You can't push there.
1 A bug fix at your job, in a repository your team owns | Teammates can see and check out the branch.
2 Your own version of someone's project, to take in another direction | A fork is a copy you control.
== why
The question is whether you have permission to push to the repository.
@end

To push, GitHub has to know who you are. Over SSH you make a **key pair**: you give GitHub the public key and keep the private one on your computer. Over HTTPS you use a token or a sign-in helper. A private key or token works like a password, so never commit it or paste it into a chat.

@ask
? Do I need to pull before every commit?
No. Commits are local. Fetch or pull before you push, and often enough that conflicts stay small.
? A secret got committed and pushed. Is deleting it in a new commit enough?
No. It's still in the history. Change the secret at once, so the old one stops working.
@end

@card What does git fetch change? :: Only the downloaded commits and the origin/... names. Not your branches or files.
@card Why is a push rejected? :: The shared tip isn't an ancestor of yours, so accepting it would drop commits.
@card When do you fork? :: When you can't push to the repository.
