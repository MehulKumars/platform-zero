---
title: Rebase and cherry-pick
goal: Move and copy commits, and know when you mustn't.
min: 20
v: 2
needs: work/git-branches
---
You've made two commits on a `search` branch. Meanwhile `main` got a fix you need. You could merge `main` into your branch. Git has a second way, which leaves a straighter history.

@pic Where things stand
<svg viewBox="0 0 460 240">
<path d="M78 80L108 80"/>
<path d="M172 80L202 80"/>
<path d="M140 100L202 156"/>
<path d="M266 156L296 156"/>
<rect class="box" x="14" y="60" width="64" height="40" rx="8"/>
<text class="code" x="46" y="86">a1</text>
<rect class="box" x="108" y="60" width="64" height="40" rx="8"/>
<text class="code" x="140" y="86">b2</text>
<rect class="box" x="202" y="60" width="64" height="40" rx="8"/>
<text class="code" x="234" y="86">m3</text>
<rect class="main" x="202" y="136" width="64" height="40" rx="8"/>
<text class="code" x="234" y="162">s4</text>
<rect class="main" x="296" y="136" width="64" height="40" rx="8"/>
<text class="code" x="328" y="162">s5</text>
<rect class="mark" x="208" y="16" width="52" height="28" rx="6"/><text class="code" x="234" y="35">main</text>
<path d="M234 44v7"/><path class="solid" d="M228 51l6 9 6-9z"/>
<path d="M328 185v7"/><path class="solid" d="M322 185l6-9 6 9z"/>
<rect class="mark" x="293" y="192" width="70" height="28" rx="6"/><text class="code" x="328" y="211">search</text>
</svg>
== alt
main holds m3. search holds s5, two commits after b2, where the two lines split.
@end

@pic Way 1: merge main into search
<svg viewBox="0 0 460 190">
<path d="M78 80L108 80"/>
<path d="M172 80L202 80"/>
<path d="M140 100L202 156"/>
<path d="M266 156L296 156"/>
<path d="M266 80L390 80"/>
<path d="M328 136L390 80"/>
<rect class="box" x="14" y="60" width="64" height="40" rx="8"/>
<text class="code" x="46" y="86">a1</text>
<rect class="box" x="108" y="60" width="64" height="40" rx="8"/>
<text class="code" x="140" y="86">b2</text>
<rect class="box" x="202" y="60" width="64" height="40" rx="8"/>
<text class="code" x="234" y="86">m3</text>
<rect class="main" x="202" y="136" width="64" height="40" rx="8"/>
<text class="code" x="234" y="162">s4</text>
<rect class="main" x="296" y="136" width="64" height="40" rx="8"/>
<text class="code" x="328" y="162">s5</text>
<rect class="good" x="390" y="60" width="64" height="40" rx="8"/>
<text class="code" x="422" y="86">m6</text>
<rect class="mark" x="387" y="16" width="70" height="28" rx="6"/><text class="code" x="422" y="35">search</text>
<path d="M422 44v7"/><path class="solid" d="M416 51l6 9 6-9z"/>
</svg>
== alt
A new commit m6 joins the two lines, and search points at it.
== note
The history forks and joins again.
@end

@quiz Git works out a commit's id, its short code, from the files, the message and the commit before it. What happens to the id if the commit before it changes?
- It stays, because your change is the same | The id covers more than your change. The commit before it is part of the sum.
+ It's a different id, so it's a different commit | Right. You can't move a commit. You can only make a new one that looks like it.
- Git stops with an error | Git won't edit the old commit, but it will make a new one somewhere else.
@end

## Rebase makes new copies

**Rebase** means "give my commits a new base". Stand on your branch and name the one to build on: `git rebase main`.

Git lists your commits made after the split. Then, starting at the tip of `main`, it applies the change from each one and records it again with the same message. This is called **replaying**. Last, your branch name moves to the newest copy. `main` doesn't move.

@word rebase, rebases :: To make copies of your commits on top of another branch.
@word ~replay, replaying :: To make the same change again, in a new commit, on a different base.

@viz Rebasing search onto main
Arrows point from a commit to the one before it, and from a name to its commit.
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

@pic Way 2: after rebase
<svg viewBox="0 0 460 170">
<path d="M78 80L108 80"/>
<path d="M172 80L202 80"/>
<path d="M266 80L296 80"/>
<path d="M360 80L390 80"/>
<rect class="box" x="14" y="60" width="64" height="40" rx="8"/>
<text class="code" x="46" y="86">a1</text>
<rect class="box" x="108" y="60" width="64" height="40" rx="8"/>
<text class="code" x="140" y="86">b2</text>
<rect class="box" x="202" y="60" width="64" height="40" rx="8"/>
<text class="code" x="234" y="86">m3</text>
<rect class="good" x="296" y="60" width="64" height="40" rx="8"/>
<text class="code" x="328" y="86">s4'</text>
<rect class="good" x="390" y="60" width="64" height="40" rx="8"/>
<text class="code" x="422" y="86">s5'</text>
<rect class="mark" x="208" y="16" width="52" height="28" rx="6"/><text class="code" x="234" y="35">main</text>
<path d="M234 44v7"/><path class="solid" d="M228 51l6 9 6-9z"/>
<path d="M422 109v7"/><path class="solid" d="M416 109l6-9 6 9z"/>
<rect class="mark" x="387" y="116" width="70" height="28" rx="6"/><text class="code" x="422" y="135">search</text>
</svg>
== alt
One straight line: a1, b2, m3, then the copies of your work on search.
@end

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

@quiz After the rebase, `git log` on `search` shows your commit "Add search". Is it the same commit as before?
+ No, it's a copy with a new id | Right. Its parent changed, so its id changed. The old one is in the reflog for a while.
- Yes, git moved it | A commit can't be changed, and its parent is part of it.
- Yes, because the message matches | The message is one part of the id, not all of it.
@end

## When a rebase stops

Replaying a change can conflict, like a merge. Git stops at that commit. Fix the file, `git add` it, then run `git rebase --continue`. It may stop again at a later commit. `git rebase --abort` puts everything back.

### Who is above the line?

A rebase starts at the other branch and applies **your** commits there. So the part labelled `HEAD`, above `=======`, is the branch you're building onto. Your own commit is below.

@pic A conflict during rebase
<svg viewBox="0 0 460 220">
<rect class="main" x="10" y="10" width="250" height="100" rx="8"/>
<text class="start code" x="24" y="34">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</text>
<text class="start code" x="24" y="66">juice 3 (with ice)</text>
<text class="start code" x="24" y="96">=======</text>
<rect class="mark" x="10" y="112" width="250" height="98" rx="8"/>
<text class="start code" x="24" y="146">juice 5</text>
<text class="start code" x="24" y="192">&gt;&gt;&gt;&gt;&gt;&gt;&gt; Summer</text>
<text x="362" y="52">main, where</text>
<text x="362" y="74">you're building</text>
<text x="362" y="152">your commit,</text>
<text x="362" y="174">being replayed</text>
</svg>
== alt
Above the equals line is main, the branch being built on. Below it is your commit.
@end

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

## Which commits may you rewrite?

Rebase replaces commits with copies. That's fine while only you have the old ones. A **shared copy** of the repository, such as one on GitHub, is where teammates get your commits.

@rule Before you rebase
1. Commits only you have: rebase freely.
2. Your own branch, already shared, and nobody built on it: you may, but sending it again needs care. The next lesson shows how.
3. Commits others may have built on, such as `main`: don't. Merge, or add a new commit.
@end

If you rewrite a shared commit, teammates still have the old one. Their next merge brings it back, and the history holds both copies.

@pic Rewriting what a teammate has
<svg viewBox="0 0 460 240">
<path d="M114 80L150 80"/>
<path d="M72 100L150 156"/>
<path d="M234 156L270 156"/>
<rect class="box" x="30" y="60" width="84" height="40" rx="8"/>
<text class="code" x="72" y="86">a1</text>
<rect class="bad" x="150" y="136" width="84" height="40" rx="8"/>
<text class="code" x="192" y="162">old</text>
<rect class="good" x="150" y="60" width="84" height="40" rx="8"/>
<text class="code" x="192" y="86">copy</text>
<rect class="box" x="270" y="136" width="84" height="40" rx="8"/>
<text class="code" x="312" y="162">theirs</text>
<rect class="mark" x="162" y="16" width="61" height="28" rx="6"/><text class="code" x="192" y="35">yours</text>
<path d="M192 44v7"/><path class="solid" d="M186 51l6 9 6-9z"/>
<path d="M312 185v7"/><path class="solid" d="M306 185l6-9 6 9z"/>
<rect class="mark" x="286" y="192" width="52" height="28" rx="6"/><text class="code" x="312" y="211">Asha</text>
</svg>
== alt
You replaced old with copy, but Asha still has old and built on it.
@end

@sort May you rebase these?
== buckets
Rebase away
Leave them
== items
1 Three commits on your computer that you haven't shared | Nobody else has them.
2 A commit on the team's `main` from last week | Others have built on it.
1 A branch you shared that only you work on | Your own branch, with care when you send it again.
2 A branch that Ben has added commits to | His work sits on your old commits.
== why
Ask who else has the commit. If only you do, a new id harms nobody.
@end

## Copy one commit

Sometimes you want one commit from another branch and none of the rest. `git cherry-pick <id>` applies that single change on your current branch. The original stays, so now there are two commits with different ids.

`experiments~1` means "one commit before the newest on `experiments`".

@word cherry-pick, cherry-picks :: To copy one commit's change onto the branch you're on.

@pic Picking the fix
<svg viewBox="0 0 460 240">
<path d="M56 100L122 156"/>
<path d="M206 156L230 156"/>
<path d="M314 156L338 156"/>
<path d="M98 80L122 80"/>
<rect class="box" x="14" y="60" width="84" height="40" rx="8"/>
<text class="code" x="56" y="86">a1</text>
<rect class="box" x="122" y="136" width="84" height="40" rx="8"/>
<text class="code" x="164" y="162">layout</text>
<rect class="main" x="230" y="136" width="84" height="40" rx="8"/>
<text class="code" x="272" y="162">price</text>
<rect class="box" x="338" y="136" width="84" height="40" rx="8"/>
<text class="code" x="380" y="162">spin</text>
<rect class="good" x="122" y="60" width="84" height="40" rx="8"/>
<text class="code" x="164" y="86">price'</text>
<rect class="mark" x="138" y="16" width="52" height="28" rx="6"/><text class="code" x="164" y="35">main</text>
<path d="M164 44v7"/><path class="solid" d="M158 51l6 9 6-9z"/>
<path d="M380 185v7"/><path class="solid" d="M374 185l6-9 6 9z"/>
<rect class="mark" x="323" y="192" width="115" height="28" rx="6"/><text class="code" x="380" y="211">experiments</text>
</svg>
== alt
experiments holds layout, price and spin. main gets a copy of price only.
@end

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

@why Why rebase copies instead of moving
A commit's id is worked out from its contents, the commit before it included. That lets git notice any change to history, and lets two computers agree they hold the same commit. So nothing can be edited in place. Rebase gives a history that reads as one line and pays with new ids. A merge keeps the true shape and the old ids.
@end

@deep Tidying commits before you share them
`git rebase -i main` opens a list of your commits that you can edit. The practice terminal here doesn't have it, so try it in a real project.

```
pick a1f3 Add search box
squash 9c2e fix typo
reword 77b0 results
```

`pick` keeps a commit, `squash` folds it into the one above, and `reword` lets you change its message. Every commit from the first changed one onward gets a new id, so the rule about shared commits applies. Recent versions of git also have an experimental `git history` command for some of these edits.
@end

@ask
? Should I merge or rebase to catch up with main?
If the branch is yours alone, either works, and many teams prefer rebase. If others commit to it, merge. Follow your team's habit.
? I rebased and it went wrong. Is my work gone?
Run `git reflog`, find the entry from before the rebase, and `git reset --hard` to it. Commit or stash other edits first, because `--hard` discards them.
@end

@card What does rebase do to your commits? :: It makes new copies on a new base, with new ids. The branch name moves to the last copy.
@card Which commits shouldn't you rebase? :: Ones that others may have built on.
@card In a rebase conflict, what is above the <code>=======</code>? :: The branch you're building onto. Your own commit is below.
