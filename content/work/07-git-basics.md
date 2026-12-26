---
title: Git keeps save points
goal: Record your project with git and see what changed.
min: 15
v: 2
---
Farah coaches at a swimming club and you keep its page up to date. On Monday it works. On Friday, after a week of small changes, the timetable is wrong and nobody remembers what it said before.

**Git** is a program that records your project at moments you choose. You can then see what changed and when, get an old version back, and later share the work with other people.

@pic Saving replaces, committing keeps
<svg viewBox="0 0 460 210">
<text class="start" x="20" y="28">Saving a file</text>
<rect class="box" x="20" y="44" width="300" height="40" rx="8"/>
<text class="soft" x="170" y="69">only the newest version</text>
<text class="start" x="20" y="128">Making commits</text>
<rect class="main" x="20" y="144" width="90" height="44" rx="8"/>
<text x="65" y="172">Mon</text>
<rect class="main" x="150" y="144" width="90" height="44" rx="8"/>
<text x="195" y="172">Wed</text>
<rect class="main" x="280" y="144" width="90" height="44" rx="8"/>
<text x="325" y="172">Fri</text>
<path d="M110 166h29"/>
<path class="solid" d="M139 159l11 7-11 7z"/>
<path d="M240 166h29"/>
<path class="solid" d="M269 159l11 7-11 7z"/>
<text class="soft" x="422" y="172">all kept</text>
</svg>
== alt
Saving leaves only the newest version of a file. Commits made on Monday, Wednesday and Friday are all kept.
@end

### The save point

Each recorded moment is called a **commit**. It holds your project's files as they were, who saved it, when, and a short note.

@word ~commit, commits :: One save point in git: the files as they were, with a name, a time and a note.

@quiz You saved `index.html` in your editor twenty times today and made no commit. What can git show you about those twenty versions?
- All of them, because git watches every save | Git does nothing until you tell it to. Saving only changes the file.
+ Nothing about them, because you never asked it to record one | Right. Saving updates the file. A commit is a separate step, which you take when something is worth keeping.
- Only the first and the last | It has no record of either without a commit.
@end

## Make the folder a repository

A folder that git is keeping a record of is a **repository**. Go into the folder and run `git init` once. It adds a hidden folder called `.git`, where all the save points will live.

@pic What git init adds
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="10" width="440" height="170" rx="8"/>
<text class="start code" x="26" y="38">swim</text>
<rect class="box" x="30" y="58" width="180" height="44" rx="8"/>
<text class="code" x="120" y="86">index.html</text>
<rect class="main" x="240" y="58" width="190" height="104" rx="8"/>
<text class="code big" x="335" y="88">.git</text>
<text class="soft" x="335" y="116">hidden</text>
<text class="soft" x="335" y="140">your commits</text>
<text class="soft" x="120" y="134">your files</text>
</svg>
== alt
The folder swim holds your files and, after git init, a hidden folder .git where the commits are kept.
@end

### Ask how things stand

Then `git status` tells you how things stand. You'll run it all the time.

@word repository, repositories :: A folder whose history git keeps, such as your `my-site` after `git init`.

@term Start recording the club's page
You're in the folder `swim`. Make it a repository, then ask for its status.
== setup
write swim/index.html "<h1>Otters Swim Club</h1>\n<p>Mondays at 6</p>"
cd swim
== goals
The folder is a repository :: repo
You asked for the status :: ran git status
== solution
git init
git status
== hint
Every git command starts with the word `git`.
== hint
`git init`, then `git status`.
== why
`Untracked files` lists `index.html`. Git can see it, but it isn't recording it yet.
@end

## Choose, then record

A commit takes two steps. `git add` picks what goes in. `git commit` records what you picked.

@pic Three places a change can be
<svg viewBox="0 0 460 250">
<rect class="box" x="90" y="10" width="280" height="52" rx="8"/>
<text x="230" y="32">Your folder</text>
<text class="soft" x="230" y="52">files as you save them</text>
<path d="M230 62v30"/>
<path class="solid" d="M223 92l7 11 7-11z"/>
<text class="start code" x="250" y="86">git add</text>
<rect class="mark" x="90" y="103" width="280" height="52" rx="8"/>
<text x="230" y="125">Staging area</text>
<text class="soft" x="230" y="145">picked for next commit</text>
<path d="M230 155v30"/>
<path class="solid" d="M223 185l7 11 7-11z"/>
<text class="start code" x="250" y="179">git commit</text>
<rect class="main" x="90" y="196" width="280" height="44" rx="8"/>
<text x="230" y="224">History of commits</text>
</svg>
== alt
git add takes a change from your folder to the staging area. git commit takes it from the staging area into the history.
@end

### Two commands

@anatomy text One command, taken apart
git commit -m "Add the timetable"
== part git commit :: The action | Record what's been added.
== part -m :: Message option | The note comes next.
== part "Add the timetable" :: The note | In quotes, so the spaces stay part of it.
@end

`git add index.html` picks one file. `git add .` picks everything new or changed in the folder, where `.` means this folder.

@word staging area :: Where git holds what you've added, until you commit it.

@term Your first commit
Add `index.html`, check the status, then commit with the message `Add club page`.
== setup
write swim/index.html "<h1>Otters Swim Club</h1>\n<p>Mondays at 6</p>"
cd swim
git init
== goals
The page is in a commit :: tracked index.html
The commit says Add club page :: log main has Add club page
Nothing is left over :: clean
== solution
git add index.html
git status
git commit -m "Add club page"
== hint
First `git add index.html`.
== hint
Then `git commit -m "Add club page"`, with the quotes.
== why
The status before committing said `Changes to be committed`. The line after committing shows `main`, the name of your line of commits, and a short code that names this one.
@end

## See what changed

`git diff` shows the changes you haven't added yet. A line starting with `-` is how it was, and a line starting with `+` is how it is now.

```
-<p>Mondays at 6</p>
+<p>Mondays at 7</p>
```

@pic A history, newest on the right
<svg viewBox="0 0 460 130">
<rect class="box" x="20" y="30" width="180" height="52" rx="8"/>
<text x="110" y="62">Add club page</text>
<rect class="main" x="260" y="30" width="180" height="52" rx="8"/>
<text x="350" y="62">Move to 7</text>
<path d="M200 56h49"/>
<path class="solid" d="M249 49l11 7-11 7z"/>
<text class="soft" x="110" y="110">older</text>
<text class="soft" x="350" y="110">newest</text>
</svg>
== alt
Two commits in a row. The older one is Add club page and the newer one is Move to 7.
@end

### The list of commits

`git log --oneline` lists your commits, newest first, one per line. If the list fills the screen and stops, press `q`.

@term The pool changes the time
Training moves from 6 to 7. Change it with `code index.html` and press **Save**. Look at the diff, then add and commit. Finish with the list of commits.
== setup
write swim/index.html "<h1>Otters Swim Club</h1>\n<p>Mondays at 6</p>"
cd swim
git init
git add index.html
git commit -m "Add club page"
== goals
The page says 7 :: file swim/index.html has at 7
You looked at the difference :: ran git diff
There are two commits :: commits main 2
Nothing is left over :: clean
You listed them :: ran git log --oneline
== solution
write index.html "<h1>Otters Swim Club</h1>\n<p>Mondays at 7</p>"
git diff
git add index.html
git commit -m "Move Monday training to 7"
git log --oneline
== hint
`code index.html` opens the page. Change the 6, then Save.
== hint
After saving: `git diff`, `git add index.html`, `git commit -m "Move Monday training to 7"`, `git log --oneline`.
== why
That is the everyday routine: change, save, look, add, commit. In this terminal `code` opens a small editor. On your computer you edit in VS Code as usual.
@end

## Write a note you can read later

The message is for whoever reads the list next, often you. Say what is different, in under about 50 characters.

If you forget `-m`, git may open a full screen editor. Press Esc, type `:q!` and press Enter to leave without committing. If it opens as a tab in VS Code, close the tab.

@pic Which list can you search?
<svg viewBox="0 0 460 180">
<text x="110" y="24">Hard to use</text>
<text x="350" y="24">Easy to use</text>
<rect class="bad" x="20" y="40" width="180" height="126" rx="8"/>
<text class="start code" x="36" y="70">update</text>
<text class="start code" x="36" y="108">update</text>
<text class="start code" x="36" y="146">stuff</text>
<rect class="good" x="240" y="40" width="210" height="126" rx="8"/>
<text class="start code" x="256" y="70">Add junior prices</text>
<text class="start code" x="256" y="108">Fix pool address</text>
<text class="start code" x="256" y="146">Drop Friday class</text>
</svg>
== alt
A list of commits called update and stuff says nothing. A list with clear messages says what each one did.
@end

@sort Which notes will still help in a year?
== buckets
Helps
Doesn't help
== items
1 Add prices for junior swimmers | It says what changed and for whom.
2 update | Every commit is an update.
1 Fix wrong pool address | You could find this one when the address matters.
2 changes to index.html | Git already knows which file changed.
2 asdf | It says nothing at all.
1 Remove the cancelled Friday session | Clear, and it names the thing that went.
== why
Read your note as if someone else wrote it. It should tell you whether this is the commit you're looking for.
@end

## On your own computer

@pic What you set up once, and every time
<svg viewBox="0 0 460 160">
<rect class="mark" x="10" y="20" width="210" height="120" rx="8"/>
<text x="115" y="48">Once per computer</text>
<text class="soft" x="115" y="86">your name</text>
<text class="soft" x="115" y="112">your email</text>
<rect class="main" x="240" y="20" width="210" height="120" rx="8"/>
<text x="345" y="48">Once per project</text>
<text class="code" x="345" y="100">git init</text>
</svg>
== alt
Name and email are set once on a computer. git init is run once in each project.
@end

### Check that git is there

Open the terminal in VS Code. On Windows, git came with Git for Windows. On a Mac, run `git --version`. If git is missing, a window offers to install the developer tools. Accept it.

### Say who you are

Tell git who you are, once. Put your own name and email in the quotes.

```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

The last line makes new repositories name their line of commits `main`.

### Your email is visible

Your email is written into every commit, and people can read it if you publish the project. To keep it private, first make an account on `github.com` and turn on **Keep my email addresses private** under Settings, then Emails. Use the address shown there, which ends in `users.noreply.github.com`.

### Record your own page

Then, inside `my-site`, run `git init`, `git status`, `git add .` and `git commit -m "Add my first page"`.

On a Mac, `git status` may list `.DS_Store`. Finder made that file, and it does no harm.

@order text You've fixed a spelling mistake on your page. Put the steps in order.
== lines
Save the file.
Run git diff and read what changed.
Run git add to pick the change.
Run git commit with a short message.
== why
Git reads the saved file, so saving comes first. Read the change before you add it, because that's when a surprise is easiest to catch.
@end

@deep Leaving files out, and what a commit holds
A file called `.gitignore` lists names git should leave alone, one per line. On a Mac you might list `.DS_Store`, a file Finder makes. It only works on files git isn't already recording.

A commit doesn't store a list of edits. It points to a full picture of every recorded file, and files that didn't change are stored once and shared. It also points to the commit before it, which is how the history hangs together.
@end

@ask
? How often should I commit?
When something works and you can say what it is in one sentence.
? Is git the same as GitHub?
No. Git is the program on your computer, and it works with no internet. GitHub is a website that can hold a copy of your repository. That's the next lesson.
? I changed a file after `git add`. What gets committed?
The version you added. Run `git add` again if you want the newer one.
@end

@card What do <code>git add</code> and <code>git commit</code> each do? :: Add picks what goes into the next commit. Commit records it with your note.
@card Which command shows changes you haven't added yet? :: <code>git diff</code>
@card Does saving a file make a commit? :: No. A commit happens only when you run <code>git commit</code>.
