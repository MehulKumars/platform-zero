---
title: Branches and merges
goal: Work on two things at once, merge them, and settle a conflict.
min: 20
v: 2
needs: work/git-basics
---
Lucía looks after the ordering page of a café. She's halfway through a new order screen when a customer reports a wrong price. The price must be fixed today, and the half-built screen mustn't go out with it.

@pic One project, two lines of work
<svg viewBox="0 0 460 230">
<path d="M116 76L140 76"/>
<path d="M236 76L260 76"/>
<path d="M188 96L260 152"/>
<rect class="box" x="20" y="56" width="96" height="40" rx="8"/>
<text class="code" x="68" y="82">menu</text>
<rect class="box" x="140" y="56" width="96" height="40" rx="8"/>
<text class="code" x="188" y="82">screen</text>
<rect class="main" x="260" y="56" width="96" height="40" rx="8"/>
<text class="code" x="308" y="82">half</text>
<rect class="good" x="260" y="132" width="96" height="40" rx="8"/>
<text class="code" x="308" y="158">price fix</text>
<rect class="mark" x="278" y="12" width="61" height="28" rx="6"/><text class="code" x="308" y="31">order</text>
<path d="M308 40v7"/><path class="solid" d="M302 47l6 9 6-9z"/>
<path d="M308 181v7"/><path class="solid" d="M302 181l6-9 6 9z"/>
<rect class="mark" x="260" y="188" width="97" height="28" rx="6"/><text class="code" x="308" y="207">fix-price</text>
</svg>
== alt
Commits menu and screen are shared. Then the line splits: one commit of half-built work on order, and a price fix on fix-price.
@end

Git can keep those two lines of work apart, and join them when you're ready.

@quiz Your project holds 2 GB of files. You start a second line of work. What do you think git has to do?
- Copy the 2 GB into a new folder | Many people picture this. You'd notice the wait and the disk space, and there's neither.
+ Note which commit the new name stands for | Right. That's the whole job, so it's instant for a project of any size.
- Copy only the files you'll edit | Git can't know what you'll edit, and it doesn't need to.
@end

## A branch is a name

Each commit remembers the one before it, its **parent**. A **branch** is a name that holds one commit's **id**, the short code git gives it. The history "on" a branch is that commit and everything before it.

`HEAD` says where you are. Normally it holds a branch name. When you commit, git moves **that** name to the new commit.

@word ~branch, branches :: A name that holds one commit and moves forward when you commit on it, such as `main`.

### Two commands

`git switch -c fix-price` makes a branch here and moves you to it. `git switch main` moves you back, and your files change to match.

@viz Make a branch, then commit on it
Lines join a commit to the one before it. A name points at the commit it holds.
== code
git switch -c fix-price
git commit -am "Fix price"
git switch main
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
show(2, pic(three, "b2", "c3", "fix-price", hi=["c3"]), note="After the commit. `c3` follows `b2`. `fix-price` moved to it because `HEAD` points at `fix-price`. `main` didn't move.", ask=("Where will main point after this commit?", ["still at b2", "at c3 too", "nowhere"]))
show(3, pic(three, "b2", "c3", "main", hi=["HEAD"]), note="After `switch main`. `HEAD` points at `main` again, so your files are back to how `b2` has them. The fix is safe in `c3`.")
@end

@quiz You're on `fix-price` and commit. Then you run `git switch main`. What happens to the price in your file?
+ It's the old price again | Right. `main` never moved, so your files match its commit. The fix is safe on the other branch.
- It stays fixed | The files follow the branch you switch to.
- Git deletes the fix | The commit is still there, and `fix-price` points at it.
@end

## Merge, when one side moved

`git merge fix-price` brings that branch into the one you're **on**. If `main` hasn't moved since the split, git has nothing to combine. It slides `main` forward. This is called a **fast-forward**.

@word fast-forward, fast-forwards :: A merge that only moves a name forward to newer commits.

@pic Before git merge fix-price
<svg viewBox="0 0 330 200">
<path d="M84 80L130 80"/>
<path d="M194 80L240 80"/>
<rect class="box" x="20" y="60" width="64" height="40" rx="8"/>
<text class="code" x="52" y="86">a1</text>
<rect class="box" x="130" y="60" width="64" height="40" rx="8"/>
<text class="code" x="162" y="86">b2</text>
<rect class="good" x="240" y="60" width="64" height="40" rx="8"/>
<text class="code" x="272" y="86">c3</text>
<rect class="mark" x="136" y="16" width="52" height="28" rx="6"/><text class="code" x="162" y="35">main</text>
<path d="M162 44v7"/><path class="solid" d="M156 51l6 9 6-9z"/>
<path d="M272 109v7"/><path class="solid" d="M266 109l6-9 6 9z"/>
<rect class="mark" x="224" y="116" width="97" height="28" rx="6"/><text class="code" x="272" y="135">fix-price</text>
</svg>
== alt
main points at b2, and fix-price at c3, one commit ahead.
@end

@pic After: main slid forward
<svg viewBox="0 0 330 200">
<path d="M84 80L130 80"/>
<path d="M194 80L240 80"/>
<rect class="box" x="20" y="60" width="64" height="40" rx="8"/>
<text class="code" x="52" y="86">a1</text>
<rect class="box" x="130" y="60" width="64" height="40" rx="8"/>
<text class="code" x="162" y="86">b2</text>
<rect class="good" x="240" y="60" width="64" height="40" rx="8"/>
<text class="code" x="272" y="86">c3</text>
<rect class="mark" x="246" y="16" width="52" height="28" rx="6"/><text class="code" x="272" y="35">main</text>
<path d="M272 44v7"/><path class="solid" d="M266 51l6 9 6-9z"/>
<path d="M272 109v7"/><path class="solid" d="M266 109l6-9 6 9z"/>
<rect class="mark" x="224" y="116" width="97" height="28" rx="6"/><text class="code" x="272" y="135">fix-price</text>
</svg>
== alt
main and fix-price both point at c3. No new commit was made.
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
`main` hadn't moved, so git only slid the name forward. `git commit -am` stages changes to tracked files and commits in one step.
@end

## Merge, when both moved

Now suppose someone commits to `main` after `fix-price` started. Each side has work the other lacks, so sliding a name would drop some.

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
show(1, pic(four, links, "d4", hi=["d4", "c3"], ok=["b2"]), note="Git finds the newest commit both lines share, `b2`. It's their **common ancestor**. Git compares three versions: `b2`, `d4` and `c3`.")
show(1, pic(four + ["m5"], links + [("m5", "d4"), ("m5", "c3")], "m5", hi=["m5"]), note="After. Git records the combined result as `m5`, a **merge commit** that follows both. `main` moves to it. `fix-price` stays on `c3`.", ask=("Which names moved?", ["only main", "only fix-price", "both"]))
@end

@word merge commit, merge commits :: A commit that joins two lines of work, so it follows two commits.

### Why three versions

Comparing only the two newest versions, git would see that a line differs, with no way to tell who changed it. The common ancestor answers that.

@walk text One menu file, three versions
**Base** is the common ancestor, **ours** is the branch you're on, and **theirs** the branch you name.
== step
| row base: soup 4 | (bread) | tea 1 | (cake) | juice 3
| row ours: soup 5 | (bread) | tea 1 | (cake) | juice 4
| row theirs: soup 4 | (bread) | tea 2 | (cake) | juice 5
Three versions of the prices. Brackets mark lines nobody changed. Git will build the result from left to right.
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

@sort Base says `tea 1`. What does git take?
== buckets
Ours
Theirs
Conflict
== items
1 ours `tea 2`, theirs `tea 1` | Only ours differs from the base, so ours wins.
2 ours `tea 1`, theirs `tea 3` | Only theirs changed it.
3 ours `tea 2`, theirs `tea 3` | Both changed it, differently. Git can't choose.
1 ours `tea 6`, theirs `tea 1` | Theirs is the same as the base, so only ours changed it.
== why
Compare each side with the base, not the two sides with each other. Which change is newer makes no difference.
@end

## When git asks you

If both sides changed the same lines differently, git stops. It writes both versions into the file, between marker lines. That's a **conflict**.

@word ~conflict, conflicts :: Two changes to the same lines that git can't combine, so a person decides.

@pic A conflicted file
<svg viewBox="0 0 460 240">
<rect class="main" x="10" y="10" width="270" height="116" rx="8"/>
<text class="start code" x="26" y="36">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</text>
<text class="start code" x="26" y="72">juice 4</text>
<text class="start code" x="26" y="110">=======</text>
<rect class="mark" x="10" y="128" width="270" height="102" rx="8"/>
<text class="start code" x="26" y="164">juice 5</text>
<text class="start code" x="26" y="208">&gt;&gt;&gt;&gt;&gt;&gt;&gt; summer-prices</text>
<text x="375" y="66">yours, on the</text>
<text x="375" y="88">branch you're on</text>
<text x="375" y="168">the branch</text>
<text x="375" y="190">coming in</text>
</svg>
== alt
Between the first marker and the line of equals signs is your version. Below it is the incoming one.
@end

### Settle it

Edit the whole block into what the file **should** say: either side or something new. Delete all three marker lines. Then `git add` the file and `git commit`. To give up and return to before the merge, run `git merge --abort`.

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

## Tidy up, and test

A merged branch has done its job. `git branch -d fix-price` removes the name, and refuses if its commits aren't merged yet.

@quiz You merged `fix-price` into `main` and deleted the branch. What happens to its commits?
+ They stay, because `main` leads to them | Right. Only the name was removed. `-d` refuses to delete a branch whose commits aren't merged.
- They're deleted with the branch | A branch never contained commits. It held one id.
- They're copied into `main` and the originals deleted | Nothing is copied. The merge made `main` point at, or through, the same commits.
@end

### A clean merge can still break

Git compares text. It doesn't know what your program means. Run your tests after merging.

@pic No conflict, still broken
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="14" width="210" height="100" rx="10"/>
<text x="115" y="42">One branch</text>
<text class="code" x="115" y="74">renames total()</text>
<text class="code" x="115" y="98">to sum()</text>
<rect class="box" x="240" y="14" width="210" height="100" rx="10"/>
<text x="345" y="42">Other branch</text>
<text class="code" x="345" y="86">calls total()</text>
<rect class="bad" x="70" y="134" width="320" height="44" rx="10"/>
<text x="230" y="162">merges cleanly, then fails</text>
</svg>
== alt
One branch renames total to sum. Another adds a new use of total in a different place. Git merges both without complaint, and the program fails.
@end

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

@why Why branches are only names
If a branch were a copy of the files, making one would be slow and comparing two would mean reading everything. Because commits already link to their parents, a name is enough to describe a whole line of work.

The cost is that a branch doesn't remember which commits were made on it. Once merged and deleted, the history shows the commits and any merge commit, and the name survives only if a message mentions it.
@end

@deep Looking at an old commit
If you switch to a commit instead of a branch, `HEAD` holds that commit directly. This is a **detached HEAD**, useful for reading old code. Commits made there belong to no branch and are easy to lose. To keep them, run `git switch -c some-name` before you leave.
@end

@ask
? How long should a branch live?
Days, where you can. The longer two lines of work run apart, the more places they can collide.
? I switched branches and my uncommitted edit came with me. Why?
An edit that isn't committed belongs to no branch. Git carries it over if it can, and refuses to switch if that would overwrite it.
? How would you explain a fast-forward in an interview?
The branch you're on has nothing the other lacks, so git moves its name forward. No new commit is needed.
@end

@card What is a branch? :: A name that holds one commit, and moves when you commit on it.
@card When can git fast-forward? :: When your branch has no commits the other one lacks.
@card Why does a merge need the common ancestor? :: It shows which side changed each line.
@card How do you finish a conflicted merge? :: Edit the file, remove the markers, <code>git add</code> it, then <code>git commit</code>.
