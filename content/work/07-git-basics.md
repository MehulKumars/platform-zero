---
title: Git keeps snapshots
goal: Record changes as commits and say what each one holds.
min: 28
needs: work/terminal
---
You're building a small site for a bakery. It works on Monday, you change things on Tuesday, and by Wednesday it's broken and you can't remember what you touched. Git is a program that records your project at moments you choose, so you can see what changed and go back.

@quiz Your project has 100 files. You save a commit (git's name for one recorded moment), change one line in one file, and save another. What does the second commit describe?
- Only the line you changed | That's what many tools do, and what git shows you when you ask what changed. It isn't what git records.
- Only the one file you changed | Close. Git does save new content for that file only, but the commit still describes the others.
+ All 100 files, as they are at that moment | Right. A commit is a snapshot of the whole project. How that avoids filling your disk is the next thing to see.
@end

## What is inside a commit

A **repository** is a project folder that git is tracking. Running `git init` in a folder makes it one, by creating a hidden folder called `.git`. All the history lives in there. Delete `.git` and you still have today's files, but no past.

Inside `.git`, git keeps three kinds of object. A **blob** is the content of one file. A **tree** is a folder listing: names, each pointing at a blob or at another tree. A **commit** points at one tree and adds who, when and why.

Each object is named by a **hash**, a string of letters and digits calculated from its content. The same content always gives the same hash, and any change gives a different one. The pictures show the first 4 characters.

@viz Two commits of the bakery site
Watch which boxes are new in the second commit, and which one is used twice.
== draw
import hashlib
def oid(kind, body): return hashlib.sha1(f"{kind} {len(body)}\0".encode() + body).hexdigest()
def blob(text): return oid("blob", text.encode())
def tree(files): return oid("tree", b"".join(b"100644 " + n.encode() + b"\0" + bytes.fromhex(blob(c)) for n, c in sorted(files.items())))
def commit(files, parent, msg, t):
    who = f"Mia Ito <mia@example.com> {t} +0000"
    p = f"parent {parent}\n" if parent else ""
    return oid("commit", f"tree {tree(files)}\n{p}author {who}\ncommitter {who}\n\n{msg}\n".encode())
one = {"menu.txt": "bread\n", "hours.txt": "8 to 4\n"}
two = {"menu.txt": "bread\nbuns\n", "hours.txt": "8 to 4\n"}
c1 = commit(one, None, "Add menu and hours", 1760000000)
c2 = commit(two, c1, "Add buns to the menu", 1760003600)
B = lambda s: "blob " + blob(s)[:4]
m1, m2, h = B(one["menu.txt"]), B(two["menu.txt"]), B(one["hours.txt"])
t1, t2 = "tree " + tree(one)[:4], "tree " + tree(two)[:4]
C1, C2 = "commit " + c1[:4], "commit " + c2[:4]
at = {C1: (0.3, 0), C2: (2.6, 0), t1: (0.3, 1), t2: (2.6, 1), m1: (0.2, 2.3), h: (1.45, 2.3), m2: (2.7, 2.3)}
words = {m1: "bread", h: "8 to 4", m2: "bread, buns"}
def pic(nodes, edges, **kw): return graph(edges, nodes=nodes, at=at, sub=words, directed=True, **kw)
first = [(t1, m1, "menu"), (t1, h, "hours")]
show(pic([t1, m1, h], first, hi=[m1, h, t1]), note="The first time, git saves a **blob** for each file's content, and a **tree** that says which name goes with which blob. A blob has no file name. The name lives in the tree.")
show(pic([C1, t1, m1, h], [(C1, t1)] + first, hi=[C1]), note=f"Then the **commit**. It holds the tree's hash, the author, the time and the message \"Add menu and hours\". Its own hash, `{c1[:4]}`, is calculated from all of that.")
show(pic([C1, t1, m1, h, m2], [(C1, t1)] + first, hi=[m2]), note="You add buns to `menu.txt`. The content is different, so it gets a different hash and a **new** blob. The old blob stays as it was.")
second = [(t2, m2, "menu"), (t2, h, "hours")]
show(pic([C1, t1, m1, h, t2, m2], [(C1, t1)] + first + second, hi=[t2, h]), note="The second tree lists both files again. `hours.txt` hasn't changed, so its content has the same hash, and the tree points at the **same** blob. Nothing is stored twice.", ask=("How many blobs has git saved for hours.txt so far?", ["one", "two", "none, it was not changed"]))
show(pic([C1, t1, m1, h, t2, m2, C2], [(C1, t1), (C2, t2), (C2, C1, "parent")] + first + second, hi=[C2]), note="The second commit points at its tree and also at the first commit, its **parent**. Each commit is a complete snapshot, and the parent links turn the snapshots into a history.")
@end

@rule What a commit holds
1. The hash of one tree, which lists **every tracked file** as it was. A tracked file is one git has been told to record.
2. The hashes of its parent commits: none for the first commit, usually one, two after a merge (a later lesson).
3. The author and committer, each with a name, email and time.
4. The message.

The commit's own hash is calculated from those four things. Change any of them and the result is a **different commit**. An existing commit is never altered.
@end

Real hashes are 40 characters long, and git shows the first 7 or so. A commit's hash is also called its **id**.

@why Why snapshots
Many older tools stored a first version of each file and then a list of changes. To see last month's version, they replayed the changes. A git commit already names every file, so showing any version, or comparing two, means looking things up.

Unchanged files cost almost nothing, because two trees can point at one blob. To save space, git later packs similar objects together and compresses them. That's storage only. You can always treat a commit as a full snapshot.
@end

## Three places your work can be

A change doesn't go straight from your editor into a commit. It passes through three places.

| Place | What it holds | How things get there |
|---|---|---|
| Working folder | the files as you edit them | your editor |
| Index, or staging area | the snapshot you're preparing | `git add` |
| HEAD | the snapshot of your latest commit | `git commit` |

The **index** is a full list of files too. `git add app.py` copies the content `app.py` has **now** into the index. `git commit` turns the index into a commit. It never looks at your editor.

That gives each file a state. **Untracked**: git has never been told about it. **Modified**: the folder differs from the index. **Staged**: the index differs from HEAD. **Committed**: all three agree.

@predict py The three places, written as three dictionaries. What does it print?
head   = {"app.py": "v1"}
index  = {"app.py": "v1"}
folder = {"app.py": "v1"}

folder["app.py"] = "v2"              # you edit
index["app.py"] = folder["app.py"]   # git add app.py
folder["app.py"] = "v3"              # you edit again

print("to be committed:", index != head)
print("not staged:", folder != index)
head = dict(index)                   # git commit
print("commit holds", head["app.py"])
== options
to be committed: True\nnot staged: True\ncommit holds v2
to be committed: True\nnot staged: False\ncommit holds v3
to be committed: False\nnot staged: True\ncommit holds v1
== output
to be committed: True
not staged: True
commit holds v2
== why
`git add` copied `v2`. It didn't sign the file up for later edits. So the same file is both staged (`v2` differs from HEAD's `v1`) and modified (`v3` differs from the index's `v2`), and `git status` lists it under both headings.
== step 5
| folder = v2
| index = v1
| head = v1
The edit changes the working folder only.
== step 6
| index = v2
`git add` copies what the folder has at this moment into the index.
== step 7
| folder = v3
A later edit changes the folder. The index keeps its copy.
== step 9
| out: to be committed: True
`git status` compares the index with HEAD. They differ, so there's something staged.
== step 10
| out: not staged: True
It also compares the folder with the index. They differ too.
== step 11
| head = v2
The commit is made from the index.
== step 12
| out: commit holds v2
`v3` is still only in your folder. To record it, add and commit again.
@end

## The commands

`git status` tells you what's in which place. Run it whenever you aren't sure. `git diff` shows lines that are modified but not staged, and `git diff --staged` shows what the next commit will change. `git log` lists commits, newest first, and `git log --oneline` gives one line each.

Read a diff like this: a line starting with `-` was removed, and a line starting with `+` was added.

A new commit also moves two labels. A **branch**, such as `main`, is a name that holds one commit's id. **HEAD** says where you are, and normally it points at a branch.

@viz What git commit moves
Three commands. Look at which boxes move and which stay.
== code
git add menu.txt
git commit -m "Add cakes"
git log --oneline
== draw
at = {"a1": (0.4, 2), "b2": (1.6, 2), "c3": (2.8, 2)}
def pic(commits, tip, hi=None):
    pos = dict(at); x = at[tip][0]; pos["main"] = (x, 1); pos["HEAD"] = (x, 0)
    edges = [(b, a) for a, b in zip(commits, commits[1:])] + [("main", tip), ("HEAD", "main")]
    return graph(edges, nodes=commits + ["main", "HEAD"], at=pos, directed=True, hi=hi)
show(1, pic(["a1", "b2"], "b2"), note="Before. `b2` is the latest commit, and its arrow points back to its parent `a1`. `main` holds `b2`'s id, and `HEAD` points at `main`. (`a1` and `b2` are short stand-ins for real ids.)")
show(1, pic(["a1", "b2"], "b2"), note="`git add` changes the index only. No commit is made, so nothing in this picture moves.")
show(2, pic(["a1", "b2", "c3"], "b2", hi=["c3"]), note="`git commit` first builds the new commit, `c3`. Its parent is the commit you were on, `b2`.", ask=("What moves next?", ["main moves to c3, and HEAD goes with it", "HEAD moves to c3 and main stays on b2", "b2 changes to include the new files"]))
show(2, pic(["a1", "b2", "c3"], "c3", hi=["main"]), note="Git writes `c3`'s id into `main`. `HEAD` still points at `main`, so you're now on `c3`. The arrows go from child to parent, so `b2` doesn't know that `c3` exists.")
show(3, pic(["a1", "b2", "c3"], "c3", hi=["a1", "b2", "c3"]), note="`git log` starts at `HEAD`, goes to `main`, then to `c3`, and follows parent links back: `c3`, `b2`, `a1`.")
@end

Before your first commit on your own machine, tell git who you are, once. The terminal on this page already knows.

```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

The last line names the first branch of new repositories `main`. Without it, Git 2 uses `master`, and recent versions warn that Git 3.0 will change to `main`.

@term Your first two commits
Make this folder a repository. Commit `app.py` with the message `Add app`. Then add a line to `readme.md` and commit that file separately. Never commit `secret.env`, which holds a password.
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
`git add .` adds everything, `secret.env` included. Name the files instead.
== hint
To change the readme, use `edit readme.md`, or `echo "a line" >> readme.md`.
== why
You named each file, so only those went in. `git status` still lists `secret.env` as untracked, which is a risk: one `git add .` would take it. The next section deals with that.
@end

## Files git should never record

A file called `.gitignore` lists names and patterns, one per line, that git should leave alone: `secret.env`, `*.log`, `node_modules/`. Those files stop appearing as untracked, and `git add .` skips them. Commit the `.gitignore` itself, so everyone on the project gets the same list.

It only affects **untracked** files. A file that's already tracked stays tracked, whatever `.gitignore` says.

@quiz A password file was committed last week. Today you add its name to `.gitignore` and commit that. Where is the password now?
- Nowhere, git removed the file from the repository | Ignoring never removes anything. It only stops git picking up files it isn't tracking yet.
+ Still in the latest snapshot and in the old commits | Right. The file is still tracked. And even after you stop tracking it, last week's commit holds it for good. Change the password.
- Only in the old commits, not the latest one | That would need you to stop tracking it (`git rm --cached` on your machine, then commit). `.gitignore` alone doesn't.
@end

To stop tracking a file but keep it on disk, the command is `git rm --cached secret.env`, followed by a commit. The terminal here doesn't have `git rm`, so try it on your own machine. A secret that reached a commit has to be **replaced**, because the old commit still holds it.

@order py Put the lines in order: edit a file, stage it, commit it, checking the status after each. The comparisons answer "modified?" and "staged?".
== lines
folder, index, head = "v1", "v1", "v1"
folder = "v2"                          # edit
print(folder != index, index != head)  # status
index = folder                         # git add
print(folder != index, index != head)  # status
head = index                           # git commit
print(folder != index, index != head)  # status
== extra
head = folder                          # git commit
== output
True False
False True
False False
== why
An edit makes the file modified. `add` moves the difference: the folder now matches the index, and the index differs from HEAD. `commit` makes all three agree. The extra line is wrong because a commit is made from the index, never straight from the folder.
@end

## One commit, one change

The index lets you choose what goes into a commit. If you fixed a bug and also rewrote a help page, stage and commit them one at a time. Later you can read, undo or copy the fix without dragging the help page along.

@term Untangle an afternoon's work
Three things happened since the last commit: you fixed the tax rate in `cart.py`, you added opening hours to `about.txt`, and a program left `debug.log` behind. Make two commits, one called `Fix tax rate` and one called `Add opening hours`, each with only its own change. Get git to ignore the log for good, and finish with nothing left to commit. The fix and the hours must not share a commit.
== setup
git init
write cart.py "tax = 0.2"
write about.txt "A small bakery."
git add .
git commit -m "Start site"
write cart.py "tax = 0.05"
write about.txt "A small bakery.\nOpen 8 to 4."
write debug.log "trace 1"
== goals
A commit called "Fix tax rate" :: log main has Fix tax rate
A commit called "Add opening hours" :: log main has Add opening hours
The log was never committed :: not tracked debug.log
The ignore list is committed :: tracked .gitignore
Nothing is left over :: clean
The log file is still on disk :: file debug.log
== solution
git status
git diff
git add cart.py
git commit -m "Fix tax rate"
git add about.txt
git commit -m "Add opening hours"
echo "*.log" > .gitignore
git add .gitignore
git commit -m "Ignore log files"
== hint
Start with `git status` and `git diff`. Stage one file, check with `git diff --staged`, then commit.
== hint
`echo "*.log" > .gitignore` writes the ignore list. It is a new file, so it needs its own add and commit.
== hint
You'll finish with four commits: the start, the fix, the hours and the `.gitignore`. You may put `.gitignore` in with one of your two, but a commit of its own reads better.
== why
`git status` still sees `.gitignore` as a new file until you commit it, which is why the folder wasn't clean right after writing it. Check your work with `git show HEAD~1`: `HEAD~1` means the commit one parent back.
@end

## Messages

A message is for the person, often you, who reads `git log` later. The first line says what changes, short enough to read in a list. When the reason isn't obvious from the change, add a blank line and then say **why**.

@quiz Which message helps most, a year from now?
- `fix` | Fix what? Every second commit could say this.
- `change line 40 of cart.py` | The diff already shows which line changed. It can't show why.
+ `Charge tax once on refunds` | Right. It says what is different for the people using the program.
@end

Git and GitHub are different things. Git is the program on your computer, and everything in this lesson worked with no account and no network. GitHub is a website that stores copies of repositories.

@deep What the hash is calculated from
Git takes the object's type, its size and its content, and runs SHA-1 on them. You can check a blob on your machine with `echo "bread" | git hash-object --stdin`, and the start matches the blob in the first picture. New repositories use SHA-1 today. Git can also use SHA-256, which the project plans as the default for Git 3.0.

Because a commit's hash covers its tree and its parent's hash, changing any old file would change every later commit id. That's why old history can't be altered without the ids showing it.
@end

@ask
? How often should I commit?
Whenever something works and you can describe it in one sentence. Small commits are easier to review, undo and search.
? I staged a file and then changed it. Do I need to add it again?
Yes, if you want the newer content in the commit. `git add` copies the content at the moment you run it. `git commit -a` stages changes to already tracked files for you, but it skips new files.
? Can git record an empty folder?
No. Trees are built from the files in the index, so an empty folder leaves nothing to record. People put a small placeholder file in it.
@end

@card What does a commit hold? :: A snapshot of all tracked files (a tree), parent ids, author and committer with times, and a message.
@card What does <code>git add</code> copy, and where? :: The file's content as it is now, into the index. Later edits need another <code>add</code>.
@card Does <code>.gitignore</code> affect a file that's already tracked? :: No. It only stops untracked files being picked up.
