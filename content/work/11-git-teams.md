---
title: Remotes and GitHub
goal: Share work through a remote and a pull request.
min: 20
v: 2
needs: work/git-rebase, work/git-undo
---
Asha and you build the same app on two computers. Each of you has a full copy of the history. Sooner or later one of you sends work while the other is still busy, and git has to keep both.

A **remote** is another copy of your repository that yours knows by name. The shared one is usually called `origin`, and often lives on GitHub. Running `git clone` makes your copy and sets `origin` up.

@word ~remote, remotes :: Another copy of a repository that yours knows by name, usually `origin`.

@pic Three copies of one history
<svg viewBox="0 0 460 220">
<rect class="main" x="130" y="10" width="200" height="66" rx="10"/>
<text x="230" y="38">Shared copy</text>
<text class="soft" x="230" y="62">on GitHub</text>
<rect class="box" x="10" y="144" width="190" height="66" rx="10"/>
<text x="105" y="172">Your computer</text>
<text class="soft" x="105" y="196">full history</text>
<rect class="box" x="260" y="144" width="190" height="66" rx="10"/>
<text x="355" y="172">Asha's computer</text>
<text class="soft" x="355" y="196">full history</text>
<path d="M105 144L180 76"/>
<path d="M355 144L280 76"/>
<text class="code" x="90" y="110">push, fetch</text>
<text class="code" x="370" y="110">push, fetch</text>
</svg>
== alt
A shared copy on GitHub, with your computer and Asha’s computer each connected to it.
@end

@quiz Asha sent a commit a minute ago. You run `git fetch`. What changes in the files you're editing?
- Her changes appear in them | That needs a second step, which combines her work with yours.
+ Nothing | Right. `fetch` only downloads her commit and notes where the shared branch is now.
- Your unsaved edits are replaced | `fetch` never touches your files.
@end

## Three names that move

Your computer keeps two names for the shared `main`: your own `main`, and `origin/main`, its last known position.

@pic Who holds what
<svg viewBox="0 0 460 220">
<rect class="box" x="10" y="10" width="440" height="66" rx="10"/>
<text class="start" x="26" y="36">Shared copy</text>
<text class="start code" x="26" y="62">main</text>
<text class="end" x="434" y="50">the real shared branch</text>
<rect class="box" x="10" y="96" width="440" height="114" rx="10"/>
<text class="start" x="26" y="122">Your computer</text>
<rect class="mark" x="26" y="134" width="132" height="28" rx="6"/>
<text class="code" x="92" y="153">origin/main</text>
<text class="end" x="434" y="153">what you last saw</text>
<rect class="main" x="26" y="170" width="132" height="28" rx="6"/>
<text class="code" x="92" y="189">main</text>
<text class="end" x="434" y="189">your own work</text>
</svg>
== alt
The shared copy has main. Your computer has origin/main, the position you last saw, and main, your own work.
@end

### The three commands

- `git fetch` downloads commits and updates `origin/main`. Nothing else.
- `git pull` is a fetch, then a merge into your branch. With `--rebase` it rebases instead.
- `git push` sends your commits to the shared copy.

If both sides have new commits, real git stops and asks you to choose `--rebase` or `--no-rebase`.

@word ~fetch :: To download the shared commits without changing your own files.
@word ~push :: To send your commits to the shared copy.

@quiz You want Asha's new commit in your files, with your own commit on top. Which one?
+ `git pull --rebase` | Right. It downloads hers, then replays yours on top.
- `git fetch` | That downloads hers and leaves your files and `main` alone.
- `git push` | That sends your work out. It brings nothing in.
@end

## When a push is rejected

The shared copy accepts a push only if its newest commit is already part of yours. Otherwise your push would throw someone's work away, so it's **rejected**.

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

The **upstream** of a branch is the shared branch it's paired with. `git push -u origin search` sends `search` and records the pairing, so a plain `git push` or `git pull` knows where to go.

@word upstream :: The shared branch your branch is paired with.

## Ask before it goes in

Most teams don't push straight to `main`. You push a branch and open a **pull request**: a page on GitHub asking "please merge my branch", with the changes and a discussion. GitHub and similar sites add it. Git itself has no such thing.

@word pull request, pull requests :: A page on GitHub asking a team to merge your branch, where others can read and comment.

@flow One change, start to finish
== between You | GitHub | Asha
== steps
1 > 2 push branch `search`
1 > 2 open a pull request
3 > 2 comments on a line
1 > 2 push a fix
3 > 2 approves
2 . merges into `main`
1 > 2 delete the branch
@end

@order text Put the steps of a change in order.
== lines
Make a branch.
Commit, then push the branch.
Open a pull request.
A teammate reviews it, and you fix what they find.
Merge it.
Delete the branch.
== why
The branch keeps unfinished work away from `main`, and review happens before the merge, when changes are still cheap.
@end

### Three merge buttons

@pic What main receives
<svg viewBox="0 0 460 250">
<text class="start" x="20" y="24">Merge commit: your commits and a join</text>
<rect class="box" x="20" y="36" width="60" height="32" rx="6"/><text class="code" x="50" y="58">C</text>
<rect class="box" x="96" y="36" width="60" height="32" rx="6"/><text class="code" x="126" y="58">D</text>
<rect class="main" x="172" y="36" width="60" height="32" rx="6"/><text class="code" x="202" y="58">M</text>
<path d="M80 52h16"/><path d="M156 52h16"/>
<text class="start" x="20" y="108">Squash: one new commit</text>
<rect class="main" x="20" y="120" width="60" height="32" rx="6"/><text class="code" x="50" y="142">CD</text>
<text class="start" x="20" y="192">Rebase: copies, no join</text>
<rect class="main" x="20" y="204" width="60" height="32" rx="6"/><text class="code" x="50" y="226">C'</text>
<rect class="main" x="96" y="204" width="60" height="32" rx="6"/><text class="code" x="126" y="226">D'</text>
<path d="M80 220h16"/>
</svg>
== alt
A merge commit keeps your commits and adds a join. Squash makes one new commit. Rebase copies your commits without a join.
@end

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

### No permission to push? Fork

A **fork** is your own copy of someone's project on GitHub. You push to your fork and ask them, with a pull request, to take the change.

@pic Sending work to a project that is not yours
<svg viewBox="0 0 460 200">
<rect class="box" x="10" y="16" width="200" height="60" rx="10"/>
<text x="110" y="42">Their repository</text>
<text class="soft" x="110" y="64">you can't push</text>
<rect class="main" x="250" y="16" width="200" height="60" rx="10"/>
<text x="350" y="42">Your fork</text>
<text class="soft" x="350" y="64">you can push</text>
<rect class="box" x="250" y="136" width="200" height="50" rx="10"/>
<text x="350" y="166">Your computer</text>
<path d="M210 46h29"/><path class="solid" d="M239 39l11 7-11 7z"/>
<text class="code" x="230" y="32">fork</text>
<path d="M350 136v-49"/><path class="solid" d="M343 87l7-11 7 11z"/>
<text class="start code" x="362" y="112">push</text>
<path d="M280 76v24H110V87"/><path class="solid" d="M103 87l7-11 7 11z"/>
<text x="140" y="122">pull request</text>
</svg>
== alt
You fork their repository, push from your computer to your fork, and open a pull request from the fork to theirs.
@end

@word ~fork, forks :: Your own copy of a repository on GitHub, used to suggest changes to a project you can't push to.

@sort Branch in the team's repository, or fork?
== buckets
Branch
Fork
== items
1 A feature for your own team's app, where you can push | A branch is enough.
2 A typo fix in an open source library you've never worked on | You can't push there.
1 A bug fix at your job, in a repository your team owns | Teammates can see and try the branch.
2 Your own version of someone's project, going another way | A fork is a copy you control.
== why
Ask whether you have permission to push to that repository.
@end

## Keep your branch current

While your request waits, `main` moves. Fetch, then rebase your branch onto `origin/main`.

@pic Your branch before and after
<svg viewBox="0 0 400 190">
<path d="M110 80L150 80"/>
<path d="M65 100L150 156"/>
<path d="M240 80L280 80"/>
<rect class="box" x="20" y="60" width="90" height="40" rx="8"/>
<text class="code" x="65" y="86">Start</text>
<rect class="box" x="150" y="60" width="90" height="40" rx="8"/>
<text class="code" x="195" y="86">footer</text>
<rect class="main" x="150" y="136" width="90" height="40" rx="8"/>
<text class="code" x="195" y="162">search</text>
<rect class="good" x="280" y="60" width="90" height="40" rx="8"/>
<text class="code" x="325" y="86">search'</text>
<rect class="mark" x="290" y="16" width="70" height="28" rx="6"/><text class="code" x="325" y="35">search</text>
<path d="M325 44v7"/><path class="solid" d="M319 51l6 9 6-9z"/>
</svg>
== alt
search used to start at Start. Its copy now sits after the footer fix.
@end

You rewrote commits you had already sent, so a plain push is rejected. Use `git push --force-with-lease`. It overwrites only if the shared branch is still where you last saw it, so a teammate's new commit stops you. Plain `--force` overwrites whatever is there.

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

@why Why there's a shared copy at all
Every clone holds the whole history, so git needs no central server. You could fetch straight from Asha's laptop. Teams agree that one copy is **the** shared one, so there's one place to look and work survives a lost laptop. The cost is that your picture of it goes stale until you fetch.
@end

@deep Signing in, issues and draft requests
To push, GitHub has to know who you are. Over SSH you give GitHub a public key and keep the private one. With an `https://` address, a sign-in helper logs you in, or you use a **token**, a long password made for programs. Treat keys and tokens like passwords: never commit or paste them.

An **issue** is a page describing a task or a bug. Writing `Fixes #12` in a pull request closes issue 12 when it's merged into the main branch. A **draft** request says the work isn't ready, and a repository can require tests to pass before the merge button works.
@end

@ask
? Do I need to pull before every commit?
No. Commits are local. Fetch or pull before you push, and often enough that conflicts stay small.
? A secret got committed and pushed. Is deleting it in a new commit enough?
No. It's still in the history. Change the secret at once, so the old one stops working.
@end

@card What does git fetch change? :: Only the downloaded commits and the origin/... names. Not your branches or files.
@card Why is a push rejected? :: The shared branch has a commit yours lacks, so accepting it would drop work.
@card When do you fork? :: When you can't push to the repository.
