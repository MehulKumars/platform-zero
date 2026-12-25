---
title: Rebase and cherry-pick
goal: Move and copy commits, and know when you mustn't.
min: 30
needs: work/git-branches
---
You've made two commits on a `search` branch. Meanwhile `main` got a fix you need. You could merge `main` into your branch. Git has a second way, which leaves a straighter history.

@quiz A commit records its snapshot, its message, its author and its parent. Its id is calculated from all of that. What happens to the id if the parent changes?
- It stays the same, because your code change is the same | The id covers more than your change. The parent is part of what gets calculated.
+ It's a different id, so it's a different commit | Right. You can't move a commit. You can only make a new one that looks like it.
- Git refuses to change a parent and stops | Git won't edit the old commit, but it will make a new one with another parent.
@end

## Rebase makes new copies

**Rebase** means "give my commits a new base". You stand on your branch and name the branch to build on: `git rebase main`.

@rule What git rebase main does
1. Find the latest **common ancestor** of your branch and `main`.
2. List your commits after that point, oldest first.
3. Start at the tip of `main`.
4. For each listed commit, work out what it changed compared with its parent, apply that change here, and commit it with the same message. This is called **replaying**.
5. Move your branch name to the last new commit.

`main` doesn't move.
@end

@viz Rebasing search onto main
Arrows go from a commit to its parent, and from a name to the commit it holds.
== code
git rebase main
== draw
at = {"a1": (0.4, 2), "b2": (1.6, 2), "m3": (2.8, 2), "s4": (2.8, 3), "s5": (4.0, 3), "s4'": (4.0, 2), "s5'": (5.2, 2)}
base = [("b2", "a1"), ("m3", "b2"), ("s4", "b2"), ("s5", "s4")]
def pic(commits, links, tip, hi=None, dim=None):
    pos = dict(at); pos["main"] = (at["m3"][0], 1); pos["search"] = (at[tip][0], at[tip][1] + 1)
    edges = links + [("main", "m3"), ("search", tip)]
    return graph(edges, nodes=commits + ["main", "search"], at=pos, directed=True, hi=hi, seen=dim)
five = ["a1", "b2", "m3", "s4", "s5"]
show(1, pic(five, base, "s5"), note="Before. You're on `search`. The common ancestor with `main` is `b2`, so your commits to replay are `s4` and then `s5`.")
show(1, pic(five + ["s4'"], base + [("s4'", "m3")], "s5", hi=["s4'"]), note="Git starts at `m3` and applies the change `s4` made. The result is a new commit, shown as `s4'`. Its parent is `m3`.")
show(1, pic(five + ["s4'", "s5'"], base + [("s4'", "m3"), ("s5'", "s4'")], "s5", hi=["s5'"]), note="Next it applies the change from `s5` on top of `s4'`.", ask=("Which commit will the name search hold when this ends?", ["s5'", "s5", "m3"]))
show(1, pic(five + ["s4'", "s5'"], base + [("s4'", "m3"), ("s5'", "s4'")], "s5'", hi=["search"]), note="The name `search` moves to `s5'`. `s4` and `s5` still exist, but no branch leads to them.")
@end

The old commits aren't deleted at once. `git reflog` lists everywhere `HEAD` has been, so you can find them and go back for a while if a rebase goes wrong.

@predict py Each id depends on the parent and the change. What does this print?
import hashlib

def commit(parent, change):
    return hashlib.sha1((parent + change).encode()).hexdigest()[:7]

base = commit("", "start")
main = commit(base, "fix")
old1 = commit(base, "search box")
old2 = commit(old1, "results")

new1 = commit(main, "search box")
new2 = commit(new1, "results")

print(old1 == new1)
print(old2 == new2)
print(commit(base, "search box") == old1)
== options
False\nFalse\nTrue
False\nTrue\nTrue
True\nTrue\nTrue
== output
False
False
True
== why
`new1` has a different parent, so it has a different id. `new2` made the same change as `old2`, but its parent is `new1`, so it differs too. One new parent changes every id after it. The same parent and change give the same id.
@end

Now do it for real. After the rebase, `main` can fast-forward to your branch, because `main`'s tip is one of its ancestors.

@term Put your work on top
You're on `search`, and `main` has moved since you started. Rebase `search` onto `main`.
== setup
git init
write app.txt "menu"
git add .
git commit -m "Start"
git switch -c search
write search.txt "box"
git add .
git commit -m "Add search"
git switch main
write fix.txt "price fixed"
git add .
git commit -m "Fix price"
git switch search
== goals
The fix is now part of your branch :: merged main search
Your commit is still there :: log search has Add search
No merge commit :: linear search
You're on search :: branch search
== solution
git rebase main
== hint
You stand on the branch whose commits should move, and name the one to build on.
== why
Compare `git log --oneline` before and after: "Add search" has a new id. `main` still points where it did.
@end

## Conflicts, one commit at a time

Replaying a change can conflict, the same way a merge can. Git stops at that commit. You fix the file, `git add` it, then run `git rebase --continue`. It may stop again at a later commit. `git rebase --abort` puts everything back as it was before you started.

The markers can surprise you. A rebase starts at the other branch and applies your commits there. So the part above `=======`, labelled `HEAD`, is the branch you're replaying **onto**, and the part below is **your** commit. Git's words for these are "ours" for the top and "theirs" for the bottom.

@quiz You're on `search` and run `git rebase main`. It conflicts. Whose line is above the `=======`?
+ The line as `main` has it, plus anything already replayed | Right. `HEAD` is the place being built, and it started at `main`.
- The line from your `search` commit, because you're on `search` | That's how it works in a merge. In a rebase your commit is the one being brought in, so it's below.
- Whichever line was written most recently | Dates play no part. Position depends on which side is being built on.
@end

@term A rebase that stops
Rebase `summer-prices` onto `main`. Juice should cost 5, and the note about ice must stay.
== setup
git init
write prices.txt "juice 3"
git add .
git commit -m "Add prices"
git switch -c summer-prices
write prices.txt "juice 5"
git commit -am "Summer prices"
git switch main
write prices.txt "juice 3 (with ice)"
git commit -am "Mention ice"
git switch summer-prices
== goals
Juice costs 5, with the note :: file prices.txt is juice 5 (with ice)
Built on top of main :: merged main summer-prices
History is straight :: linear summer-prices
The rebase is finished :: idle
You're back on your branch :: branch summer-prices
== solution
git rebase main
write prices.txt "juice 5 (with ice)"
git add prices.txt
git rebase --continue
== hint
Run `git rebase main`, then `edit prices.txt`. Remove all the marker lines.
== hint
Finish with `git add prices.txt` and `git rebase --continue`, not `git commit`.
== why
Neither side of the conflict was right alone. After `--continue`, git made a new "Summer prices" commit holding your settled file.
@end

## When not to

@rule Which commits may be rewritten
1. Commits only you have: rebase them freely.
2. Commits on your own branch that you've pushed, and nobody has built on: rebase, then `git push --force-with-lease`.
3. Commits others may have built on, such as `main`: don't rebase. Merge, or add a new commit.
@end

If you rewrite a shared commit, your teammates still have the old one. Their next merge brings it back, and the history holds both copies.

A normal push of a rewritten branch is rejected, because the shared copy has commits yours no longer leads to. `--force` overwrites it whatever is there. `--force-with-lease` overwrites only if the shared branch is still where you last saw it, so a teammate's new commit stops you. A rejected push that you **didn't** cause by rewriting means someone else pushed. Forcing would erase their work.

@why Why rebase rewrites instead of moving
A commit's id is calculated from its contents, parent included. That lets git detect any change to history, and lets two computers agree that they hold the same commit. The price is that nothing can be edited in place. Rebase gives you a history that reads as one line, which is easier to search, and pays for it with new ids. A merge keeps the true shape and ids, and adds a merge commit.
@end

## Copying one commit

Sometimes you want one commit from another branch and none of the rest. `git cherry-pick <id>` replays that single change on your current branch. The original stays where it is, so now there are two commits with different ids. `experiments~1` means "one commit before the tip of `experiments`".

@term Take only the fix
The `experiments` branch has unfinished work and one good fix to the tea price. Bring only the fix to `main`.
== setup
git init
write prices.txt "tea 100"
git add .
git commit -m "Add prices"
git switch -c experiments
write layout.txt "new layout"
git add .
git commit -m "Try new layout"
write prices.txt "tea 10"
git commit -am "Fix tea price"
write spin.txt "half done"
git add .
git commit -m "Start animation"
git switch main
== goals
Tea costs 10 on main :: file prices.txt is tea 10
No new layout on main :: not file layout.txt
No animation on main :: not file spin.txt
experiments is untouched :: log experiments has Start animation
You're on main :: branch main
== solution
git log --oneline experiments
git cherry-pick experiments~1
== hint
`git log --oneline experiments` lists that branch's commits with their ids.
== hint
The fix is the second newest commit there. Stay on `main` and cherry-pick it.
== why
A merge would have brought all three commits. Cherry-pick took the change of one.
@end

Your branch is in a pull request (a request to merge it, on a site like GitHub), and `main` has moved. The order of the steps matters.

@order py Update your branch safely. Each letter is a commit, and tracking is your copy of the shared main.
== lines
shared_main, tracking, my_branch = ["A", "B"], ["A"], ["A", "C"]
tracking = list(shared_main)
my_branch = tracking + [my_branch[-1] + "'"]
shared_branch = list(my_branch)
print(shared_branch)
== extra
shared_branch = list(tracking)
== output
['A', 'B', "C'"]
== why
Fetch first, so you know where `main` is now. Then rebase your commit onto it. Then push your branch. Rebasing before fetching would build on an old `main`. The first line sets the scene: the shared `main` has gained `B`, and your copy doesn't know yet.
@end

@deep Tidying commits before you share them
On your own computer, `git rebase -i main` opens a list of your commits that you can edit. The practice terminal here doesn't have it, so try it in a real project.

```
pick a1f3 Add search box
squash 9c2e fix typo
reword 77b0 results
```

`pick` keeps a commit, `squash` folds it into the one above, `reword` lets you change its message. Reordering the lines reorders the commits. Every commit from the first changed one onward gets a new id, so the rule about shared commits applies. Recent versions of git also have an experimental `git history` command for some of these edits.
@end

@ask
? Should I merge or rebase to catch up with main?
If the branch is yours alone, either works, and many teams prefer rebase. If others commit to it, merge. Follow your team's habit.
? I rebased and it went wrong. Is my work gone?
Run `git reflog`, find the entry from before the rebase, and `git reset --hard` to it. Commit or stash other edits first, because `--hard` discards them.
@end

@card What does rebase do to your commits? :: It makes new copies on a new base, with new ids. The branch name moves to the last copy.
@card Which commits shouldn't you rebase? :: Ones that others may have built on.
@card Why use --force-with-lease? :: It refuses to overwrite if the shared branch moved since you last saw it.
