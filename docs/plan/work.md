# Tools and teamwork

**For:** nothing. It starts from someone who has used a computer for browsing. Lessons with code say "if you're learning Python or JavaScript beside this"; the first two units need no programming.
**By the end:** move around a computer and automate small jobs in a terminal; record, undo and share work with git; read an error and find a cause with a method and a debugger; write tests; read a web request, a domain lookup and a pattern; review code, write clearly and use AI help without giving up judgement.
**What was wrong:** about 115 words a lesson. `terminal` assumes you know what a file, folder, program and server are. `git-basics` names commits without saying what one holds; rebase is one `@quiz` in `git-teams`. `debugging` needs Python and never teaches reading an error or using a debugger. `http` needs Python and skips DNS, TLS, headers and caching. Environment variables are one `@ask`. Editors, regex, packages, reading code and writing are missing.
**Compared with:** [MIT Missing Semester 2026](https://missing.csail.mit.edu/) (command-line environment, editors and language servers, profiling, packaging, agentic coding, code quality). [The Odin Project Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations) (how the web works, installations, text editors, asking for help). [Software Carpentry shell](https://swcarpentry.github.io/shell-novice/) (loops, scripts, finding things). [Google Technical Writing One](https://developers.google.com/tech-writing/one) (audience, active voice, lists, short sentences).

## Notes for writers
- Checked 25 December 2026: Git 2.56 (`git history` is experimental; Git 3.0 will default new repositories to `main` and SHA-256 and has no date), Node 26 LTS, Python 3.15, npm 12.
- `@term` today has: pipes, `>` `>>` `<`, `&&`, `;`, `pwd ls cd cat echo grep find wc head tail sort uniq cut sed mkdir touch rm cp mv chmod export env history`, `./script`, and git `init clone status add commit log diff show branch switch merge rebase cherry-pick revert reset restore stash remote fetch pull push reflog tag`. It does not have `$PATH` lookup, `which`, `man`, `ps`, loops, `2>`, `git blame`, `git bisect` or `rebase -i`. Show those in fences and say to try them on your own machine.
- `@code` for py and js has a "Step through" tracer; use it for the debugger lesson. There are no breakpoints in the page.
- The parser also has `@walk`, `@viz`, `@rule`, `@why`, `@deep`.
- `work/shipping` is removed: containers go to `ship/containers`, CI to `ship/pipelines`, flags to `ship/releasing`. Fix `needs: work/shipping` in other courses and `ship-a-fix`.
- `content/map.json` route "New to coding" should add `work/computer` and `work/files` before `work/terminal`.

## Units
1. Your computer | what runs, where it lives, how to command it | computer, files, terminal, pipes, environment, packages
2. History you can trust | git from snapshot to team | git-basics, git-undo, git-branches, git-rebase, git-teams
3. When it breaks | read, reason, inspect, pin down | errors, debugging, debugger, testing
4. How machines talk | requests, names and patterns | http, dns, regex
5. Working with people and tools | read, review, write, ask | reading-code, code-review, writing, ai-assistants, ship-a-fix

## Lessons

### New form, first four (27 December 2026)
On the full-stack route these come right after the first two stages, when someone has built a landing page in our editor and wants it on the real web. They know HTML and CSS and no programming. Written like `web/first-page`: `v: 2`, small parts, 15 minutes at most.

- **web/own-computer** (it began as `files`, which stays as it was for the other routes) Your own editor and your first folder. Teaches folder, file, file ending, path in a folder, installing Visual Studio Code (what to click, for Windows and macOS), opening a **folder** and not a file, `index.html`, saving, opening the page in the browser, reloading. Show the file tree with `@nest`-like text or a fence. Capital letters matter on servers. Leave absolute and relative paths for the terminal. From: files.
- **terminal** Tell the computer what to do in words. Teaches terminal, prompt, command, `pwd`, `ls`, `cd`, `cd ..`, `mkdir`, `touch` or making a file, `cp`, `mv`, `rm` (no bin!), Tab to complete, arrow up. Mostly `@term` exercises, one or two commands at a time. No pipes, no wildcards. From: terminal.
- **git-basics** Save points for your project. Teaches why (undo, history, working together), repository, commit, `git init`, `git status`, `git add`, `git commit -m`, `git log --oneline`, `git diff`, a good message. `@flow` or a picture of the three places. From: git-basics (leave `.gitignore` and the inside of a commit for `@deep`).
- **web/publish** (new) Put your site online. Teaches GitHub, remote, `git remote add`, `git push`, GitHub Pages for a repository (settings, branch, folder, the address you get), what happens after a push, checking it on your phone, what must never go into a public repository. Check every step at docs.github.com first (Pages quickstart, creating a repository, pushing), including how signing in works from the terminal today. `@flow`: your computer, GitHub, a visitor. `@order text` for the steps, `@term` for the git part, `@open` or `@sort` for what may be public. The learner really does it at the end, on their own computer: give a checklist.


### 01 computer (new) How a computer runs a program
- **Goal:** Explain what happens between double-clicking and seeing a result.
- **Needs:** nothing.
- **Teach:** Processor runs very simple instructions one after another; memory (RAM) holds what's in use and is cleared on power off; storage keeps files. Source code is text; it becomes runnable by compiling ahead of time or by an interpreter reading it (many languages mix both). A running program is a process with its own memory and an id. The operating system starts processes, shares the processor and guards files and devices. Bits, bytes, KB to GB; text is numbers through an encoding (UTF-8). Input, output, exit.
- **Why it's like this:** Fast memory is costly and forgets; storage is cheap and slower, so programs load from one into the other.
- **Walk through:** `@walk py` a three-line program: loaded, each line, variables in memory.
- **People get wrong:** closing a window deletes the program; memory and storage are the same; the computer understands what you meant.
- **Practise:** `@sort` memory or storage; `@quiz` what survives a restart; `@order` steps of launching; `@predict py` run order of three prints; `@fill py` bytes of a string with accents; `@open` why is unsaved work lost.
- **Sources:** https://missing.csail.mit.edu/2026/development-environment/ (open an operating systems or "how computers work" reference before adding detail)

### 02 files (new) Files, folders, paths and your editor
- **Goal:** Find any file by path and edit it in a code editor.
- **Needs:** computer.
- **Teach:** A file is named bytes; the extension is a hint. Folders form a tree with a root; home folder. Absolute path from root; relative from the current folder; `.`, `..`, `~`. Case matters on Linux and usually not on default macOS and Windows; `/` against `\`. Hidden files start with a dot. An editor saves plain text; word processors don't. Open a whole folder; search across files; go to definition, find references, rename, format on save, which come from a language server. A few shortcuts.
- **Why it's like this:** A tree gives every file one name; language servers let many editors share one understanding of a language.
- **Walk through:** resolve `../data/a.txt` from three places.
- **People get wrong:** unsaved file runs the new code; renaming an extension converts; relative paths start at the file.
- **Practise:** `@quiz` absolute or relative; `@fill js` a path; `@code js` resolve a path with `..`; `@term` find a file in a tree; `@sort` what belongs in one project folder; `@inspect` a messy project folder.
- **Sources:** https://missing.csail.mit.edu/2026/development-environment/

### 03 terminal (rewrite) The terminal
- **Goal:** Move, look, create, copy and remove from the command line.
- **Needs:** files.
- **Teach:** Terminal is the window, shell the program reading commands. Prompt. Shape: command, options, arguments; spaces split words, so quote names with spaces. `pwd ls -la cd cat head tail mkdir touch cp mv rm rm -r`. Tab completion, up arrow, Ctrl+C, Ctrl+D, `q`. `--help` and `man`. No output often means success. `rm` has no bin. Globs `*` are expanded by the shell before the command runs. `sudo` runs as administrator.
- **Why it's like this:** Small programs driven by text can be repeated and combined.
- **Walk through:** `cp report.txt "old reports/"` split into words.
- **People get wrong:** `cd` into a file; spaces; `rm *` in the wrong folder.
- **Practise:** `@term` find config (keep); `@predict` what `ls *.txt` lists; `@term` build a folder layout; `@term` move and rename many; `@quiz` quoting; `@term` clean up safely (keep).
- **Sources:** https://swcarpentry.github.io/shell-novice/

### 04 pipes (new) Pipes, redirects and scripts
- **Goal:** Join small commands to answer a question and save it as a script.
- **Needs:** terminal.
- **Teach:** Standard input, output and error. `>` overwrite, `>>` append, `<` read, `|` connect output to input; `2>` for errors. `grep` (`-i -n -r -v -c`), `sort -n -r`, `uniq -c` only merges neighbours, `wc -l`, `cut`, `sed s/a/b/`, `find -name`. Exit status 0 is success; `&&`, `||`, `;`. A script file with `#!` line, `chmod +x`, `./name`. Loops and variables shown in a fence (bash: `for f in *.txt; do ...; done`, quote `"$f"`).
- **Why it's like this:** Text streams let tools written apart work together; a separate error stream keeps errors out of your data.
- **Walk through:** `@walk` the `grep | cut | sort | uniq -c | sort -rn` chain stage by stage.
- **People get wrong:** `sort file > file` empties it; `uniq` without sort; `>` when `>>` meant.
- **Practise:** `@predict` of `uniq` on unsorted lines; `@term` count errors; `@term` most frequent user (keep); `@term` find and replace in a file; `@term` write and run a script; `@open` explain a long pipeline.
- **Sources:** https://swcarpentry.github.io/shell-novice/

### 05 environment (new) Environment variables and PATH
- **Goal:** Pass settings to programs and fix "command not found".
- **Needs:** pipes.
- **Teach:** Each process has name=value variables. `NAME=x` sets a shell variable; `export` makes children inherit a copy; a child can't change its parent. `NAME=x command` for one run. `$NAME` expands in double quotes, not single. PATH is a `:` separated list searched in order (`;` on Windows); first match wins; the current folder isn't searched, hence `./`. `which`. Shell start-up files make changes last. `.env` files are read by tools, not by the computer itself. Secrets stay out of git and out of command history where possible.
- **Why it's like this:** Settings differ per machine, so they live outside code.
- **Walk through:** typing `python`: which folders are checked.
- **People get wrong:** export in one window affects others; installing puts it on PATH; editing a start-up file changes open shells.
- **Practise:** `@predict` quotes and `$`; `@term` export and read with `env`; `@code js` search a PATH list for a command; `@quiz` why `./run`; `@sort` code or configuration; `@open` diagnose "command not found".
- **Sources:** https://12factor.net/config https://missing.csail.mit.edu/ (open the command-line environment lecture)

### 06 packages (new) Package managers
- **Goal:** Add, pin and reproduce other people's code.
- **Needs:** environment.
- **Teach:** Package, registry, system managers against language managers (npm, pip). Manifest (`package.json`, `pyproject.toml`) states ranges; lockfile states exact versions; `npm ci` installs the lock. SemVer MAJOR.MINOR.PATCH; `^1.2.3` allows below 2.0.0, `^0.2.3` below 0.3.0, `~1.2.3` below 1.3.0. `dependencies` against `devDependencies`. Indirect dependencies. Per-project installs; Python virtual environment. npm 12 doesn't run dependency install scripts unless approved. Check a package before adding; typosquats.
- **Why it's like this:** Ranges accept fixes; lockfiles make two machines identical.
- **Walk through:** resolving two ranges.
- **People get wrong:** delete the lockfile to fix things; global install; `^` pins.
- **Practise:** `@quiz` which versions match; `@fill py` range bounds; `@code js` does a version satisfy `^`; `@spot json` suspicious dependency; `@order` install steps; `@code js` install order from a dependency graph.
- **Sources:** https://docs.npmjs.com/cli/v11/configuring-npm/package-json https://semver.org/ https://github.blog/changelog/2026-07-08-npm-install-time-security-and-gat-bypass2fa-deprecation

### 07 git-basics (rewrite) Git keeps snapshots
- **Goal:** Record changes as commits and say what each holds.
- **Needs:** terminal.
- **Teach:** Repository in `.git`. A commit holds a snapshot of all tracked files (a tree), parent commit ids, author, time and message; its id is a hash of that, so changing anything makes a new commit. Unchanged files are stored once. Working folder, index, HEAD. `init status add diff diff --staged commit log`. File states: untracked, modified, staged, committed. `.gitignore` affects only untracked files. Set name, email, `init.defaultBranch`. Good messages: what and why. git is not GitHub.
- **Why it's like this:** Snapshots make branching and comparing cheap; the index lets you choose what goes in one commit.
- **Walk through:** `@viz` graph: two commits, trees, blobs shared.
- **People get wrong:** commits store differences; `add` once tracks future edits into commits; ignore removes a committed secret.
- **Practise:** `@quiz` what a commit holds; `@predict` status after add then edit; `@term` first two commits (keep); `@term` split changes into two commits; `@order` cycle; `@quiz` messages.
- **Sources:** https://git-scm.com/book/en/v2/Git-Internals-Git-Objects

### 08 git-undo (new) Undoing things
- **Goal:** Pick the right undo and know what can't be recovered.
- **Needs:** git-basics.
- **Teach:** Three trees. `restore file` (discard edits, gone for good), `restore --staged` (unstage), `commit --amend` (new commit), `reset --soft` (move branch only), `--mixed` default (also index), `--hard` (also files), `revert` (new opposite commit, for shared history), `stash`, `reflog` (local record of where HEAD was; entries expire, by default after about 90 days, 30 for unreachable). Uncommitted work overwritten by `--hard` or `restore` is lost. A leaked secret must be replaced.
- **Why it's like this:** Commits aren't edited; "undo" moves labels or adds commits.
- **Walk through:** `@walk` same repository after soft, mixed, hard.
- **People get wrong:** revert erases; amend edits; reflog saves uncommitted work.
- **Practise:** `@quiz` which command; `@predict` status after `reset --soft`; `@term` undo three ways (keep); `@term` revert a shared commit (from git-teams); `@term` recover after hard reset (from git-teams); `@term` multi-fault rescue.
- **Sources:** https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified

### 09 git-branches (deepen) Branches and merges
- **Goal:** Branch, merge and settle a conflict.
- **Needs:** git-basics.
- **Teach:** Keep. Add: HEAD points to a branch, commit moves it; detached HEAD; fast-forward against three-way merge using the two tips and their common ancestor: a change on one side wins, on both sides differently is a conflict; merge commit with two parents; `--abort`; conflict markers side by side; a clean merge can still break behaviour, so run tests.
- **Why it's like this:** The ancestor tells git who changed what; with only two versions it couldn't.
- **Walk through:** `@walk` three versions of one file, line by line.
- **People get wrong:** branch copies files; newer wins; deleting a merged branch loses commits.
- **Practise:** `@quiz` what a branch is; existing `@term`s; `@predict` merge type; `@code js` three-way merge of lines of equal length; `@term` two branches, one conflict.
- **Sources:** https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging

### 10 git-rebase (new) Rebase and cherry-pick
- **Goal:** Move commits and know when not to.
- **Needs:** git-branches.
- **Teach:** Rebase finds the common ancestor, takes each of your commits' changes and replays them on the new base, producing new ids; old ones linger in reflog. Conflicts per commit: `add`, `--continue`, `--abort`. In a rebase, "ours" is the branch you replay onto. Golden rule: don't rebase commits others may have built on. After rewriting your own pushed branch, `push --force-with-lease`. Cherry-pick copies one. Interactive rebase (squash, reword, reorder) in a fence; `git history` is experimental.
- **Why it's like this:** A straight history is easier to read and search; the price is rewritten identity.
- **Walk through:** `@viz` graph before and after, ids changing.
- **People get wrong:** rebase moves commits; it equals merge; force is the fix for a rejected push.
- **Practise:** `@quiz` merge or rebase (from git-teams); `@predict` log after rebase; `@term` rebase a feature; `@term` rebase with conflict; `@term` cherry-pick a fix (from git-branches); `@order` safe update of your PR.
- **Sources:** https://git-scm.com/book/en/v2/Git-Branching-Rebasing

### 11 git-teams (deepen) Remotes and GitHub
- **Goal:** Share work through a remote and a pull request.
- **Needs:** git-rebase, git-undo.
- **Teach:** Remote, `origin`, remote-tracking branches, upstream; fetch changes only your copy of their branches; pull = fetch + merge or rebase; rejected push. GitHub flow: branch, commit and push, open pull request, review, merge, delete branch. Fork for projects you can't push to. Issues, linking them, draft pull requests, required checks, merge styles (merge commit, squash, rebase). SSH keys or tokens for sign-in; keep private keys private.
- **Why it's like this:** Every clone is complete; the shared copy is a convention.
- **Walk through:** two people push; pointers at each step.
- **People get wrong:** fetch updates my files; PR is a git feature; force push to fix.
- **Practise:** `@quiz` fetch or pull; `@term` rejected push (keep); `@order` GitHub flow; `@open` PR description; `@term` sync a feature branch with main; `@sort` what a fork or branch is for.
- **Sources:** https://docs.github.com/en/get-started/using-github/github-flow

### 12 errors (new) Reading errors
- **Goal:** Extract type, message, place and path from any error.
- **Needs:** terminal; a little Python or JavaScript.
- **Teach:** Syntax errors (nothing runs), runtime errors, wrong results with no error. Parts: kind, message, file, line, call chain. Python tracebacks end with the latest call, so read the last line first; JavaScript stacks list the latest call first. Find the first frame in your own code. The line shown is where it failed; the cause may be earlier. First error before later ones. Common kinds in both languages. Logs. Asking for help: what you did, expected, got (exact text), tried. Remove secrets.
- **Why it's like this:** The stack shows how execution got there.
- **Walk through:** `@walk` one Python and one JS stack.
- **People get wrong:** read only the top; screenshot a fragment; fix the library file.
- **Practise:** `@quiz` which line is yours; `@predict py` error type; `@spot py` line that causes (not raises); `@code py` fix from a traceback; `@sort` syntax, runtime or logic; `@open` write a help request.
- **Sources:** https://docs.python.org/3/library/pdb.html (open the Python tutorial on errors before citing)

### 13 debugging (rewrite) Debugging as a method
- **Goal:** Find a cause by hypothesis and halving.
- **Needs:** errors.
- **Teach:** Reproduce; shrink; state expected against actual; write one guess and a test that could disprove it; halve the path (data or history); change one thing; fix cause; add a test; look for siblings. `git bisect` as binary search over commits (about 10 steps for 1,000), in a fence. Printing useful values with labels. When stuck: explain aloud, check assumptions, ask.
- **Why it's like this:** Each well chosen check removes half the possibilities.
- **Walk through:** five-stage pipeline halved.
- **People get wrong:** change many things; "works now" without knowing why; blame the tool first.
- **Practise:** `@quiz` where to look (keep); `@code py` two hidden bugs (keep); `@fill py` bisect over commits; `@code py` shrink input (keep); `@order` method; `@open` bug write-up (keep).
- **Sources:** https://missing.csail.mit.edu/ (open the debugging lecture)

### 14 debugger (new) Using a debugger
- **Goal:** Pause a program and inspect it.
- **Needs:** debugging.
- **Teach:** Breakpoint (also conditional), step over, into, out, continue, watch, variables, call stack and moving up frames. Python `breakpoint()` and pdb: `b n s r c p w u`; after an exception `pdb.pm()`. JavaScript `debugger;` and browser Sources panel; editor run-and-debug. Logpoints. Debuggers change timing. Profiler for "slow", a different question: measure before optimising.
- **Why it's like this:** You can ask questions you didn't think of before running.
- **Walk through:** `@walk py` stepping over against into a function.
- **People get wrong:** breakpoint line has already run; step over skips the call; leave `breakpoint()` in.
- **Practise:** `@quiz` which step; `@predict py` value at the pause; `@code py` find the loop bug with Step through; `@order` pdb session; `@code py` record a call stack; `@open` when to print instead.
- **Sources:** https://docs.python.org/3/library/pdb.html

### 15 testing (deepen) Tests
- **Goal:** Write tests that catch mistakes and survive rewrites.
- **Needs:** errors.
- **Teach:** Keep. Add from the start: what an assertion is; arrange, act, assert; one behaviour per test with a descriptive name; boundaries and equivalence groups; testing errors; fakes and stubs; red then green for bugs; running with `pytest` or `node --test`; levels are in `ship/quality`.
- **Why it's like this:** Tests let you change code and learn at once what broke.
- **Walk through:** shipping function from no tests to boundary tests.
- **People get wrong:** coverage proves; testing internals; a test never seen failing.
- **Practise:** `@predict py` failing assert; existing three `@code`s and `@quiz`; `@code py` fix a bug test first.
- **Sources:** https://abseil.io/resources/swe-book/html/toc.html (open the unit testing chapter)

### 16 http (rewrite) HTTP from the ground up
- **Goal:** Read and write a request and response.
- **Needs:** computer.
- **Teach:** Client, server, port. URL parts. Request: method, path, headers, blank line, body; response: status, headers, body. Stateless; cookies carry sessions. GET, HEAD safe; PUT, DELETE also idempotent; POST neither; PATCH not by definition. Status classes and 200 201 204 301 302 304 400 401 403 404 409 422 429 500 502 503. `Content-Type`, `Authorization`, JSON. HTTPS is HTTP over TLS: encrypts and checks the server's certificate; host name still visible to the network. HTTP/1.1 text, HTTP/2 multiplexes binary, HTTP/3 runs over QUIC. CORS is a browser rule about reading cross-origin replies, not server protection.
- **Why it's like this:** Uniform methods let caches and tools act without knowing your app.
- **Walk through:** `@walk` one fetch with headers.
- **People get wrong:** POST against PUT; 401 against 403; CORS protects the API.
- **Practise:** `@fill js` URL parts; `@quiz` status; `@web api` GET route; `@web api` POST with validation; `@code js` idempotent methods; `@web api` notes API with 404, 405 and 201.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview https://www.rfc-editor.org/rfc/rfc9110.html

### 17 dns (new) DNS: names to addresses
- **Goal:** Trace a lookup and diagnose a name problem.
- **Needs:** http.
- **Teach:** IP address (IPv4, IPv6), localhost, port. Uncached lookup: browser asks a recursive resolver; it asks a root server, then the TLD server, then the domain's authoritative server. Caches at browser, OS, resolver, each for the TTL. Records: A, AAAA, CNAME, MX, TXT, NS. Registrar against DNS host. CNAME can't sit beside other records at the same name (so not at the root of a domain). Tools: `dig`, `nslookup`. Order of checking a dead site: name, connection, certificate, HTTP.
- **Why it's like this:** A tree spreads the job and ownership; caching keeps load bearable at the price of slow changes.
- **Walk through:** `@viz` graph of the four servers.
- **People get wrong:** changes instant; root returns the IP; DNS redirects paths.
- **Practise:** `@order` lookup; `@sort` record types; `@code js` resolve with CNAME chain; `@code js` cache with TTL; `@quiz` old address after a change; `@open` diagnose.
- **Sources:** https://www.cloudflare.com/learning/dns/what-is-dns/

### 18 regex (new) Regular expressions
- **Goal:** Read and write patterns, and know when not to.
- **Needs:** pipes; a little JavaScript.
- **Teach:** Literals; `.`; classes `[a-z]`, `[^...]`, `\d \w \s`; escapes; anchors `^ $ \b`; quantifiers `* + ? {n,m}`, greedy by default, `?` after makes lazy; groups, capture, named, `(?:)`, alternation; lookahead; flags `g i m s`. The engine tries each start position left to right and backtracks. Nested quantifiers such as `(a+)+` can take exponential time on hostile input. Search finds anywhere; validation needs anchors. Don't parse HTML or fully validate email with one. Dialects differ.
- **Why it's like this:** A compact language for text shape.
- **Walk through:** `@walk` `<.*>` against `<.*?>` with backtracking.
- **People get wrong:** `.` is literal; `*` means any text; unanchored validation.
- **Practise:** `@predict js` matches; `@fill js` a date pattern; `@code js` extract fields with named groups; `@term` `grep` a log; `@spot js` missing anchor; `@code js` parse log lines with edge cases.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers

### 19 reading-code (new) Reading other people's code
- **Goal:** Find the code behind a behaviour in an unfamiliar project.
- **Needs:** files, debugging.
- **Teach:** Read the README, run it, run tests; map folders and entry points; start from something visible (button text, route, error) and search; go to definition, find references; follow one request end to end; read tests as examples; `git log` and `git blame` for why (fence); note questions; don't rewrite what you don't understand.
- **Why it's like this:** Large code is read by following a path, not front to back.
- **Walk through:** from a button label to the database write.
- **People get wrong:** start at line 1; trust comments over code; refactor while reading.
- **Practise:** `@term` find a message with `grep -r`; `@quiz` next step; `@web react` change one behaviour in a small multi-file app; `@order` tracing a request; `@code js` call order from a map; `@open` explain a module.
- **Sources:** https://google.github.io/eng-practices/review/reviewer/standard.html (and keep the current lesson's advice)

### 20 code-review (deepen) Code review
- **Goal:** Review for what matters and receive review well.
- **Needs:** git-teams, testing, reading-code.
- **Teach:** Keep. Add: standard is approve when the change clearly improves code health, not when perfect; facts over taste; style guide settles style; mark "Nit:"; order: design, behaviour, security, tests, clarity; read tests first; respond quickly; as author, small change, description of why, self-review, answer or ask.
- **Why it's like this:** Demanding perfection stalls progress; approving harm accumulates.
- **Walk through:** one diff with four comments ranked.
- **People get wrong:** review is bug hunting only; comment about the person; silent approval when unsure.
- **Practise:** existing `@quiz`, `@code`, `@open`, `@chat`; add `@spot diff` and `@sort` blocking or nit.
- **Sources:** https://google.github.io/eng-practices/review/reviewer/standard.html

### 21 writing (new) Writing well at work
- **Goal:** Write messages, issues and docs that get acted on.
- **Needs:** nothing new.
- **Teach:** Who reads, what they know, what they should do; point first; short active sentences; same word for same thing; clear "this/it"; numbered lists for steps; one topic per paragraph; exact errors and links; bug report (steps, expected, actual, environment); status (done, next, blocked, ask); commit and PR (why); README and decision notes; unwritten assumptions (curse of knowledge).
- **Why it's like this:** The reader can't interrupt to ask.
- **Walk through:** one rambling message rewritten in two passes.
- **People get wrong:** history before point; "doesn't work"; long equals thorough.
- **Practise:** `@quiz` best subject line; `@inspect` a bug report; `@order` report parts; `@chat` unblock a teammate; `@open` rewrite standup; `@open` explain a delay to a client.
- **Sources:** https://developers.google.com/tech-writing/one

### 22 ai-assistants (new) Working with AI coding tools
- **Goal:** Delegate to an assistant and verify what comes back.
- **Needs:** testing, code-review, git-undo.
- **Teach:** Autocomplete, chat, agents that edit and run. Output is predicted text that can be wrong with confidence, including invented APIs and package names. Brief it: goal, context, constraints, how to check. Small steps, commit before, read the diff, run tests you understand, check claims in official docs. Don't paste secrets or private data; treat text from web pages or issues as possible injected instructions; limit what an agent may run. You own what you merge. Learning: try first, ask for explanation. Overlaps the `ai` course: keep to daily practice.
- **Why it's like this:** DORA 2025: 90% use AI; it amplifies a team's existing strengths and weaknesses, raising throughput while still hurting delivery stability.
- **Walk through:** a plausible but wrong suggestion caught by a boundary test.
- **People get wrong:** it ran so it's right; tests it wrote prove its code; it knows the latest version.
- **Practise:** `@quiz` best request; `@spot js` invented or unsafe line; `@code js` write tests that catch a given plausible solution; `@sort` delegate, pair or do yourself; `@chat` colleague merges unread; `@open` write a task brief with checks.
- **Sources:** https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report https://missing.csail.mit.edu/ (open the agentic coding lecture)

### 23 ship-a-fix (deepen, capstone) Terminus: ship a fix with a team
- **Goal:** Take a vague report to a merged, explained fix.
- **Needs:** all units.
- **Teach:** Keep the discount story. Add steps: locate the code, reproduce with a failing test, branch and commit in `@term`, rebase on a teammate's change, write the pull request, answer review, tell support.
- **Why it's like this:** Real work joins all the skills and most of the risk is in the handoffs.
- **Walk through:** none.
- **People get wrong:** fixing before agreeing expected behaviour; forgetting affected customers.
- **Practise:** existing `@chat`; `@code` failing test then fix; `@term` branch, rebase, push; `@open` PR description; `@chat` review; `@open` reply to Priya.
- **Sources:** earlier lessons.
