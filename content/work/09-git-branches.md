---
title: Branches and merges
goal: Work on two things at once, merge them, and settle a conflict.
min: 30
needs: work/git-basics
---
Your café's menu app is live. You're halfway through a new ordering screen when someone reports a wrong price. You want to fix the price now, without shipping half a screen with it.

@quiz You create a branch called `fix-price` in a project with 2 GB of files. What does git have to do?
- Copy the 2 GB into a new folder | Many people picture this. You'd notice the wait and the disk space, and there's neither.
- Copy only the files you're likely to edit | Git can't know what you'll edit, and it doesn't need to.
+ Write down one commit id under the new name | Right. That's the whole job, so it's instant for any size of project.
@end

## A branch is a name that moves

From the first git lesson: each commit is a snapshot that points at its parent. A **branch** is a name holding the id of one commit, its **tip**. The history "on" a branch is the tip and everything reached by following parents from it.

**HEAD** says where you are. Normally it holds the name of a branch. When you commit, git makes the new commit and writes its id into **that** branch. Other branches stay where they were.

`git switch -c fix-price` creates a branch here and moves HEAD to it. `git switch main` moves HEAD back and changes your files to match `main`'s tip.

@viz A branch, a commit and a merge
Arrows go from a commit to its parent, and from a name to what it holds.
== code
git switch -c fix-price
git commit -am "Fix price"
git switch main
git merge fix-price
== draw
at = {"a1": (0.4, 2), "b2": (1.6, 2), "c3": (2.8, 3)}
def pic(commits, main, fix, head, hi=None):
    pos = dict(at); pos["main"] = (at[main][0], 1)
    pos["HEAD"] = (pos["main"][0], 0)
    nodes = commits + ["main", "HEAD"]
    edges = [(c, p) for c, p in [("b2", "a1"), ("c3", "b2")] if c in commits] + [("main", main), ("HEAD", head)]
    if fix:
        pos["fix-price"] = (at[fix][0], at[fix][1] + 1); nodes = nodes + ["fix-price"]; edges.append(("fix-price", fix))
        if head == "fix-price": pos["HEAD"] = (at[fix][0], at[fix][1] + 2)
    return graph(edges, nodes=nodes, at=pos, directed=True, hi=hi)
two = ["a1", "b2"]; three = two + ["c3"]
show(1, pic(two, "b2", None, "main"), note="Before. `HEAD` points at `main`, and `main` holds `b2`.")
show(1, pic(two, "b2", "b2", "fix-price", hi=["fix-price"]), note="After `switch -c`. A new name holds `b2` too, and `HEAD` points at it. No commit and no file changed.")
show(2, pic(three, "b2", "c3", "fix-price", hi=["c3"]), note="After the commit. `c3` has `b2` as its parent. `fix-price` moved to it because `HEAD` points at `fix-price`. `main` didn't move.")
show(3, pic(three, "b2", "c3", "main", hi=["HEAD"]), note="After `switch main`. `HEAD` points at `main` again, so your files are back to how `b2` has them. The fix is safe in `c3`.")
show(4, pic(three, "c3", "c3", "main", hi=["main"]), note="After the merge. `b2` is on the way back from `c3`, so `main` has nothing of its own to combine. Git moves the name forward to `c3`. This is a **fast-forward**.", ask=("How many new commits did that merge make?", ["none", "one", "two"]))
@end

If you switch to a **commit** instead of a branch, HEAD holds that commit's id directly. This is a **detached HEAD**, useful for looking at old code. Commits you make there belong to no branch and are easy to lose when you switch away. To keep them, give them a name with `git switch -c some-name` before you leave.

## When both sides have moved

Suppose someone commits to `main` after `fix-price` started. Now neither tip is an ancestor of the other. An **ancestor** of a commit is its parent, its parent's parent, and so on. Git can't slide a name forward without dropping work.

@viz A merge of two lines of work
`main` and `fix-price` each have one commit the other lacks.
== code
git merge fix-price
== draw
at = {"a1": (0.4, 2), "b2": (1.6, 2), "c3": (2.8, 3), "d4": (2.8, 2), "m5": (4.0, 2)}
def pic(commits, parents, main, hi=None, ok=None):
    pos = dict(at); pos["main"] = (at[main][0], 1); pos["HEAD"] = (at[main][0], 0); pos["fix-price"] = (2.8, 4)
    edges = parents + [("main", main), ("HEAD", "main"), ("fix-price", "c3")]
    return graph(edges, nodes=commits + ["main", "HEAD", "fix-price"], at=pos, directed=True, hi=hi, ok=ok)
four = ["a1", "b2", "c3", "d4"]; links = [("b2", "a1"), ("c3", "b2"), ("d4", "b2")]
show(1, pic(four, links, "d4"), note="Before. You're on `main`, at `d4`. The fix is `c3`. Both grew from `b2`.")
show(1, pic(four, links, "d4", hi=["d4", "c3"], ok=["b2"]), note="Git finds the latest **common ancestor** of the two tips, `b2`. It compares three snapshots: `b2`, `d4` and `c3`.")
show(1, pic(four + ["m5"], links + [("m5", "d4"), ("m5", "c3")], "m5", hi=["m5"]), note="After. Git commits the combined result as `m5`, a **merge commit** with two parents. `main` moves to it. `fix-price` stays on `c3`.")
@end

@rule How git merges two tips
Let "ours" be the branch you're on, and "theirs" the branch you name.

1. If theirs is already an ancestor of ours, there's nothing to do.
2. If ours is an ancestor of theirs, move ours forward: a fast-forward.
3. Otherwise compare both tips with the common ancestor, piece by piece.
   - Changed on one side only: take the change.
   - Changed the same way on both: take it once.
   - Changed differently on both: a **conflict**. You decide.
4. With no conflicts, commit the result with both tips as parents.
@end

Which change is newer makes no difference. Dates aren't consulted.

@predict py Name the kind of merge. Each commit maps to its parent.
parent = {"a": None, "b": "a", "c": "b", "d": "b"}

def ancestors(x):
    found = []
    while x:
        found.append(x)
        x = parent[x]
    return found

def merge(ours, theirs):
    if theirs in ancestors(ours):
        return "up to date"
    if ours in ancestors(theirs):
        return "fast-forward"
    return "merge commit"

print(merge("b", "d"))
print(merge("c", "d"))
print(merge("c", "a"))
== options
fast-forward\nmerge commit\nup to date
merge commit\nmerge commit\nup to date
fast-forward\nmerge commit\nfast-forward
== output
fast-forward
merge commit
up to date
== why
`b` is an ancestor of `d`, so the name can slide. `c` and `d` are siblings, so their work has to be combined. `a` is already part of `c`'s history, so merging it brings nothing.
@end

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
`main` hadn't moved, so this was a fast-forward. `git commit -am` stages changes to tracked files and commits in one step.
@end

## Why it takes three versions

Git compares text line by line. Looking only at the two tips, it would see that a line differs and have no way to tell who changed it. The ancestor answers that.

@walk text One menu file, three versions
The base is the common ancestor. Unchanged lines sit between the changed ones.
== step
| row base: soup 4 | (bread) | tea 1 | (cake) | juice 3
| row ours: soup 5 | (bread) | tea 1 | (cake) | juice 4
| row theirs: soup 4 | (bread) | tea 2 | (cake) | juice 5
Three snapshots of the prices. Git will build the result from left to right.
== step
| row result: soup 5
**soup**: ours differs from the base, theirs matches it. Only we changed it, so take ours. The unchanged bread line follows.
== step
| ask: What happens to tea, where only theirs differs from the base? :: take theirs, 2 | keep ours, 1 | conflict
| row result: soup 5 | (bread) | tea 2
**tea**: theirs differs from the base and ours matches it. Take theirs. "Ours" gets no special favour.
== step
| row result: soup 5 | (bread) | tea 2 | (cake) | CONFLICT
**juice**: the base says 3, ours says 4, theirs says 5. Both changed it, differently. Git writes both into the file and stops.
@end

Real git is a little stricter than this: when the two sides change lines that **touch**, with no unchanged line between them, it reports one conflict covering both.

@code js Merge three versions
Write `merge(base, ours, theirs)`. All three are arrays of lines with the same length, and each position is decided on its own. Return `{ lines, conflicts }`. `lines` is the merged array. For a conflicting position put `"CONFLICT"` in `lines` and add its index to `conflicts`.
== starter
function merge(base, ours, theirs) {
  const lines = [];
  const conflicts = [];
  for (let i = 0; i < base.length; i++) {
    lines.push(ours[i]);
  }
  return { lines, conflicts };
}
== solution
function merge(base, ours, theirs) {
  const lines = [];
  const conflicts = [];
  for (let i = 0; i < base.length; i++) {
    if (ours[i] === theirs[i]) {
      lines.push(ours[i]);
    } else if (ours[i] === base[i]) {
      lines.push(theirs[i]);
    } else if (theirs[i] === base[i]) {
      lines.push(ours[i]);
    } else {
      lines.push("CONFLICT");
      conflicts.push(i);
    }
  }
  return { lines, conflicts };
}
== tests
check("only ours changed", merge(["a"], ["b"], ["a"]), { lines: ["b"], conflicts: [] });
check("only theirs changed", merge(["a"], ["a"], ["c"]), { lines: ["c"], conflicts: [] });
check("both made the same change", merge(["a"], ["b"], ["b"]), { lines: ["b"], conflicts: [] });
check("different changes conflict", merge(["a"], ["b"], ["c"]), { lines: ["CONFLICT"], conflicts: [0] });
check("a mix of all cases", merge(["1", "2", "3", "4"], ["x", "2", "y", "4"], ["1", "z", "w", "4"]), { lines: ["x", "z", "CONFLICT", "4"], conflicts: [2] });
== wrong
function merge(base, ours, theirs) {
  const lines = [];
  const conflicts = [];
  for (let i = 0; i < base.length; i++) {
    if (theirs[i] !== base[i]) {
      lines.push(theirs[i]);
    } else {
      lines.push(ours[i]);
    }
  }
  return { lines, conflicts };
}
== wrong
function merge(base, ours, theirs) {
  const lines = [];
  const conflicts = [];
  for (let i = 0; i < base.length; i++) {
    if (ours[i] === theirs[i]) {
      lines.push(ours[i]);
    } else {
      lines.push("CONFLICT");
      conflicts.push(i);
    }
  }
  return { lines, conflicts };
}
== hint
There are four cases at each position. Start with the one where `ours[i]` and `theirs[i]` agree.
== hint
If they differ and one of them equals `base[i]`, that side didn't change, so take the other.
== why
The order of the checks matters. When both made the same change, neither equals the base, so that case has to be caught before it reaches the conflict.
@end

## Settling a conflict

A conflicted file holds both versions between markers:

```
<<<<<<< HEAD
juice 4
=======
juice 5
>>>>>>> summer-prices
```

Above `=======` is your branch. Below it is the branch you're merging. Edit that block into what the file **should** say, which may be either side or something new, and delete all three marker lines. Then `git add` the file and `git commit`. To give up and return to how things were before the merge, run `git merge --abort`.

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
Run `git merge new-theme`, then `edit theme.txt`. Delete the marker lines, and leave the file exactly as it should be.
== hint
`git add theme.txt` tells git you've settled it. Then `git commit`.
== why
The size line was inside the conflict although only one side changed it, because it touches the colour line. Read the whole block, not only the line you expected.
@end

## A clean merge can still be broken

Git compares text. It doesn't know what your program means. If one branch renames a function and another adds a new call using the old name, in a different file, the merge succeeds and the program fails. Run your tests after merging.

@term Two branches, one conflict
Two finished branches need to go into `main`: `footer` and `summer-prices`. One of them will conflict with a change already on `main`. For that file, juice should end up costing 5, and the note about ice must stay. Merge both and delete neither.
== setup
git init
write prices.txt "soup 4\njuice 3"
git add .
git commit -m "Add prices"
git switch -c footer
write footer.txt "Open daily"
git add .
git commit -m "Add footer"
git switch main
git switch -c summer-prices
write prices.txt "soup 4\njuice 5"
git commit -am "Summer prices"
git switch main
write prices.txt "soup 4\njuice 3 (with ice)"
git commit -am "Mention ice"
== goals
The footer is on main :: merged footer main
The summer prices are merged :: merged summer-prices main
Juice costs 5, with the note :: file prices.txt has juice 5 (with ice)
No markers left :: not file prices.txt has ====
Nothing is left half done :: clean
== solution
git merge footer
git merge summer-prices
write prices.txt "soup 4\njuice 5 (with ice)"
git add prices.txt
git commit
== hint
Stay on `main` and merge one branch at a time. `git status` tells you if something is unfinished.
== hint
In the conflicted file, neither side is right on its own. Write the line that has both changes.
== why
`main` gained the merge of `footer` first, and that didn't stop the second merge: each merge compares the current tip, the other tip and their common ancestor.
@end

@quiz You merged `fix-price` into `main`, then ran `git branch -d fix-price`. What happens to its commits?
+ They stay, because `main` leads to them | Right. Only the name was removed. `-d` refuses to delete a branch whose commits aren't merged.
- They're deleted with the branch | A branch never contained commits. It held one id.
- They're copied into `main` and the originals deleted | Nothing is copied. The merge made `main` point at, or through, the same commits.
@end

@why Why branches are only names
If a branch were a copy of the files, making one would be slow and comparing two would mean reading everything. Because commits already link to their parents, a name is enough to describe a whole line of work.

The cost is that a branch doesn't remember which commits were made on it. Once merged and deleted, the history shows the commits and any merge commit, and the name survives only if a message mentions it.
@end

@ask
? How long should a branch live?
Days, where you can. The longer two lines of work run apart, the more places they can collide.
? Which branch should I be on when I merge?
The one that should receive the work. `git merge fix-price` changes the branch you're on and leaves `fix-price` alone.
? I switched branches and my uncommitted edit came with me. Why?
An edit that isn't committed belongs to no branch. Git carries it over if it can, and refuses to switch if the switch would overwrite it.
@end

@card What is a branch? :: A name that holds one commit's id, and moves when you commit while on it.
@card When can git fast-forward? :: When your tip is an ancestor of the other one, so the name can move forward.
@card Why does a merge need the common ancestor? :: It shows which side changed each line.
@card How do you finish a conflicted merge? :: Edit the file, remove the markers, <code>git add</code> it, then <code>git commit</code>. <code>git merge --abort</code> backs out.
