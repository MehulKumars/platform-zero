---
title: Undoing things
goal: Pick the right undo, and know what can't be brought back.
min: 20
v: 2
needs: work/git-basics
---
Tomás keeps the order page for a bakery. A change went wrong, so he typed a git command he found online to undo it. The mistake went away, and so did an hour of good work.

Every undo in git writes to one particular place. Know the place, and you know what you're about to lose.

@pic An edit that was never committed
<svg viewBox="0 0 460 150">
<rect class="main" x="10" y="30" width="200" height="56" rx="8"/>
<text x="110" y="54">Last commit</text>
<text class="soft" x="110" y="76">git has a copy</text>
<rect class="bad" x="250" y="30" width="200" height="56" rx="8"/>
<text x="350" y="54">An hour of edits</text>
<text class="soft" x="350" y="76">only in your file</text>
<path d="M210 58h29"/>
<path class="solid" d="M239 51l11 7-11 7z"/>
<text class="soft" x="230" y="124">Undo the file, and only the left one remains.</text>
</svg>
== alt
The last commit is stored by git. The hour of edits after it exists only in the file.
@end

@quiz You edited the page for an hour and never ran `git add` or `git commit`. Then a command puts the file back to the last commit. Can git get the hour back?
- Yes, git watches every save | Git records only what you give it, with `add` or `commit`.
+ No, git never had a copy | Right. Your editor's own undo might still have it, but git doesn't.
- Yes, by running the command backwards | There's no such thing. The file was written over.
@end

## Put a file back

A change can sit in three places: your **working folder** (the files as you see them), the staging area, and your latest commit. `git restore` copies a file from one place back over another.

@pic Each command copies upwards
<svg viewBox="0 0 460 250">
<rect class="box" x="10" y="10" width="300" height="52" rx="8"/>
<text x="160" y="32">Working folder</text>
<text class="soft" x="160" y="52">files as you save them</text>
<rect class="mark" x="10" y="103" width="300" height="52" rx="8"/>
<text x="160" y="125">Staging area</text>
<text class="soft" x="160" y="145">picked for the next commit</text>
<rect class="main" x="10" y="196" width="300" height="44" rx="8"/>
<text x="160" y="224">Your latest commit</text>
<path d="M310 118h40v-82h-29"/>
<path class="solid" d="M321 29l-11 7 11 7z"/>
<path d="M310 218h40v-76h-29"/>
<path class="solid" d="M321 135l-11 7 11 7z"/>
<text class="code" x="405" y="80">restore</text>
<text class="code" x="405" y="180">restore</text>
<text class="code" x="405" y="202">--staged</text>
</svg>
== alt
git restore copies a file from the staging area to the working folder. git restore --staged copies it from the latest commit to the staging area.
@end

### Two commands

- `git restore order.html` **throws away** edits you haven't added. Git can't bring them back.
- `git restore --staged order.html` takes the file out of the next commit. Your edits stay in the folder.

The first one copies from the staging area. If you added a good version and then broke the file, you get the added version back.

@term Unstage one, rescue one
In Tomás's folder two things went wrong. You staged `debug.log` by mistake: take it out of the staging area but keep the file. And `order.html` is ruined: bring back the committed version.
== setup
git init
write order.html "bread 5"
git add .
git commit -m "Add order page"
write debug.log "noise"
git add debug.log
write order.html "brqqq"
== goals
order.html is right again :: file order.html is bread 5
debug.log is still in the folder :: file debug.log
You took it out of the staging area :: ran git restore --staged debug.log
No commit holds debug.log :: not tracked debug.log
== solution
git status
git restore --staged debug.log
git restore order.html
== hint
`git status` prints the commands for both jobs.
== hint
`git restore --staged debug.log` for the first, `git restore order.html` for the second.
== why
Each mistake was in its own place: one in the staging area, one in the working folder. Where the mistake sits decides the command.
@end

## Fix or cancel a commit

### The one you just made

A typo in the message, or a forgotten file? Stage the file, then run `git commit --amend -m "new message"`. To keep the old message, use `--no-edit` instead of `-m`.

`--amend` doesn't edit the commit. Each commit has a short code, its **id**, worked out from what it holds. So git builds a **new** commit and moves the name `main` to it.

@word ~amend :: To replace your latest commit with a new one, such as after forgetting a file.

@pic What amend does
<svg viewBox="0 0 460 230">
<path d="M126 76L216 76"/>
<path d="M71 96L216 152"/>
<rect class="box" x="16" y="56" width="110" height="40" rx="8"/>
<text class="code" x="71" y="82">Start</text>
<rect class="dash" x="216" y="56" width="110" height="40" rx="8"/>
<text class="code" x="271" y="82">wip</text>
<rect class="main" x="216" y="132" width="110" height="40" rx="8"/>
<text class="code" x="271" y="158">Add form</text>
<path d="M271 181v7"/><path class="solid" d="M265 181l6-9 6 9z"/>
<rect class="mark" x="245" y="188" width="52" height="28" rx="6"/><text class="code" x="271" y="207">main</text>
<text class="soft" x="385" y="82">left behind</text>
</svg>
== alt
The wip commit is left behind. A new commit, Add form, follows Start, and main points at it.
@end

@term Fix the last commit
You committed with the message `wip` and forgot the file `form.js`. Put both right without adding a second commit.
== setup
git init
write order.html "bread 5"
git add .
git commit -m "Start"
write button.js "order button"
git add .
git commit -m "wip"
write form.js "order form"
== goals
form.js is in the commit :: tracked form.js
The message is Add order form :: log main has Add order form
wip is gone :: not log main has wip
Nothing is left over :: clean
== solution
git add form.js
git commit --amend -m "Add order form"
== hint
Stage the forgotten file first.
== hint
`git add form.js`, then `git commit --amend -m "Add order form"`.
== why
Amend made one new commit holding both files, with the new message. The `wip` commit is left behind.
@end

### An older one

`git revert` takes the id of a commit and makes a new commit that does the **opposite**: added lines go, removed lines come back. Nothing is rewritten, so it's safe when other people already have the commit.

@word ~revert, reverts :: To cancel a commit by adding a new commit that does the opposite.

@pic Revert adds, it removes nothing
<svg viewBox="0 0 460 170">
<path d="M108 76L122 76"/>
<path d="M214 76L228 76"/>
<path d="M320 76L334 76"/>
<rect class="box" x="16" y="56" width="92" height="40" rx="8"/>
<text class="code" x="62" y="82">menu</text>
<rect class="bad" x="122" y="56" width="92" height="40" rx="8"/>
<text class="code" x="168" y="82">prices up</text>
<rect class="box" x="228" y="56" width="92" height="40" rx="8"/>
<text class="code" x="274" y="82">add cake</text>
<rect class="main" x="334" y="56" width="92" height="40" rx="8"/>
<text class="code" x="380" y="82">cancel</text>
<path d="M380 105v7"/><path class="solid" d="M374 105l6-9 6 9z"/>
<rect class="mark" x="354" y="112" width="52" height="28" rx="6"/><text class="code" x="380" y="131">main</text>
<text class="soft" x="62" y="34">kept</text>
<text class="soft" x="168" y="34">kept</text>
<text class="soft" x="274" y="34">kept</text>
<text class="soft" x="380" y="34">new</text>
</svg>
== alt
Four commits in a row. The bad one stays in the history, and a new commit at the end cancels it.
@end

`HEAD` is git's name for the commit you're on, normally your latest. `HEAD~1` means one before it.

@word HEAD :: Git's name for the commit you're on. `HEAD~1` is the one before it.

@term Take back one commit
"Raise prices" was a mistake: bread isn't 50. A later commit added the cake list, and it must survive. Cancel only the price change.
== setup
git init
write prices.txt "bread 5"
git add .
git commit -m "Start"
write prices.txt "bread 50"
git commit -am "Raise prices"
write cakes.txt "lemon"
git add .
git commit -m "Add cakes"
== goals
Bread is 5 again :: file prices.txt is bread 5
The cake list is still there :: file cakes.txt
A new commit says Revert :: log main has Revert
The old commit is still listed :: log main has Raise prices
== solution
git log --oneline
git revert HEAD~1
git log --oneline
== hint
`git log --oneline` shows which commit is "Raise prices".
== hint
It's the second newest, one before HEAD: `HEAD~1`.
== why
Revert added a commit that changes 50 back to 5. A reset to before "Raise prices" would have thrown the cake list away too.
@end

## Move back with reset

`git reset HEAD~1` moves the name `main` back one commit, as if you never made the last one. A flag says how far the change spreads: `--soft`, `--mixed` (what you get with no flag) or `--hard`.

@walk sh The same repository after each kind of reset
Two commits. In the first, `prices.txt` says `v1`. In the second it says `v2`. You have no other changes.
== code
git reset --soft HEAD~1
git reset --mixed HEAD~1
git reset --hard HEAD~1
== step
| main points at = second commit
| staging = v2
| folder = v2
This is the starting point. Each command below starts again from here.
== step 1
| main points at = first commit
`--soft` moves `main` and does nothing else. The staging area still holds `v2`, which now differs from HEAD, so `v2` shows as **staged**. Committing again would give you the change back as one commit.
== step 2
| main points at = first commit
| staging = v1
| ask: What does git status say now? :: prices.txt is modified, not staged | prices.txt is staged | nothing to commit
| folder = v2
`--mixed` is what you get with no flag. It moves `main` and makes the staging area match it. Your folder still says `v2`, so the change is there, unstaged.
== step 3
| main points at = first commit
| staging = v1
| folder = v1
`--hard` moves `main`, the staging area **and** your files. Everything says `v1`. The second commit still exists, but an uncommitted edit would be gone for good.
@end

@word reset, resets :: To move `main` to another commit, and, with some flags, your files too.

@quiz You committed too early and want the same changes back, ready to commit again. Which one?
+ `git reset --soft HEAD~1` | Right. Only `main` moves. The changes stay staged.
- `git reset --hard HEAD~1` | That writes over your files too, so the changes leave the folder.
- `git revert HEAD` | That adds a commit cancelling your work. You wanted it back, not cancelled.
@end

## Find what you lost

Git keeps a private list of every commit `HEAD` has been on. It's the **reflog**, and `git reflog` shows it. `HEAD@{1}` means "where HEAD was one move ago".

@pic The reflog after a bad reset
<svg viewBox="0 0 460 190">
<text class="start" x="20" y="28">Where you've been, newest first</text>
<rect class="box" x="20" y="44" width="420" height="40" rx="8"/>
<text class="start code" x="36" y="69">HEAD@{0}</text>
<text class="start" x="160" y="69">reset, two commits back</text>
<rect class="main" x="20" y="92" width="420" height="40" rx="8"/>
<text class="start code" x="36" y="117">HEAD@{1}</text>
<text class="start" x="160" y="117">commit: Write chapter 2</text>
<rect class="box" x="20" y="140" width="420" height="40" rx="8"/>
<text class="start code" x="36" y="165">HEAD@{2}</text>
<text class="start" x="160" y="165">commit: Write chapter 1</text>
</svg>
== alt
A list of places HEAD has been. The newest line is the reset, and the one below is the commit that seemed lost.
== note
`git reset --hard HEAD@{1}` goes back to it.
@end

`--hard` writes over your files, so commit anything you care about first. The list lives only on your computer. By default git drops old lines after 90 days, or 30 days for commits `main` no longer leads to.

@word reflog :: Git's private list of where `HEAD` has been, used to find lost commits.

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
Chapter 1 came back too, because the "chapter 2" commit has "chapter 1" as its parent. Pointing `main` at one commit brings the whole chain behind it.
@end

### Put work aside

`git stash` saves your uncommitted changes and gives you a clean folder. `git stash pop` brings them back. It suits interruptions, and it protects work before a `--hard`. New files git has never recorded stay where they are, unless you add `-u`.

@word ~stash :: A place to put uncommitted changes aside and get them back later, with `git stash pop`.

@term Rescue the afternoon
A teammate's export project is in a bad state. Yesterday's commit "Add export" was wiped by a `reset --hard`. Today `app.txt` has a half-finished idea that must **survive**. Someone also staged a nonsense number in `config.txt`, which should return to the committed value. Get all three right.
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
`config.txt` needs two steps, because the bad value is in the staging area and in the folder.
== hint
Fix the config, `git stash`, find "Add export" in `git reflog`, reset to it, then `git stash pop`.
== why
The stash protected the uncommitted work while `--hard` rewrote the folder. On your own machine, use the id from `git reflog` here. Real git's `stash` adds its own reflog line, so `HEAD@{1}` may not be what you expect.
@end

@sort Can git on your machine bring it back?
== buckets
Git can bring it back
Gone as far as git knows
== items
1 A commit that a reset --hard removed yesterday | The reflog still has its id.
2 Edits you never added, overwritten by git restore | Git never had a copy.
1 The old commit that --amend replaced this morning | It's still stored, and the reflog lists it.
2 Uncommitted edits to a tracked file, overwritten by reset --hard | `--hard` writes over the folder, and nothing recorded the edits.
1 Changes you put away with git stash | A stash is stored as commits.
2 Commits in a folder you deleted, .git included, never pushed | The store and the reflog were both in `.git`.
== why
The question is always whether git was given the content. Committed work is very hard to lose by accident. Work that was never added or committed has no safety net.
@end

@deep Added but never committed
`git add` already stores a copy of the file inside `.git`. If a reset then drops it from the staging area, the copy can stay for a while with no name, and `git fsck --lost-found` can dig it out. It's slow detective work, and edits you never added aren't there at all.
@end

@ask
? Does `git revert` delete the bad commit?
No. It adds a commit that cancels it. Anyone reading the history sees both, which records that the change was tried and withdrawn.
? I committed a password and shared it. What comes first?
Change the password. Someone may already have copied it, and reverting the commit leaves it in the history.
? Is `git checkout` another way to do this?
Older guides use `git checkout -- file` to discard edits. `git restore` does that job under a clearer name.
@end

@card What does <code>git reset</code> change with --soft, --mixed and --hard? :: Soft moves <code>main</code>. Mixed (the default) also resets the staging area. Hard also overwrites your files.
@card How do you undo a commit that others already have? :: <code>git revert</code>, which adds a new commit that does the opposite.
@card Which work can the reflog not bring back? :: Work that was never committed. It records where commits were.
