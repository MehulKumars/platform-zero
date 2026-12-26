---
title: Put your site online
goal: Send your folder to GitHub and get an address anyone can visit.
min: 15
v: 2
needs: web/own-computer, work/git-basics
---
Your page works, and only you can see it. For your grandmother or an employer to open it, the files have to be on a computer that's always on and hands them to anyone who asks. Such a computer is called a **server**.

### The service we'll use

**GitHub** is a website that keeps copies of repositories. Its free service **GitHub Pages** can turn one of them into a website.

@pic How your page reaches someone
<svg viewBox="0 0 460 270">
<rect class="box" x="100" y="10" width="260" height="48" rx="8"/>
<text x="230" y="40">Your computer</text>
<path d="M230 58v36"/>
<path class="solid" d="M223 94l7 11 7-11z"/>
<text class="start soft" x="250" y="86">you send commits</text>
<rect class="main" x="100" y="105" width="260" height="58" rx="8"/>
<text x="230" y="130">GitHub</text>
<text class="soft" x="230" y="152">Pages makes a website</text>
<path d="M230 163v36"/>
<path class="solid" d="M223 199l7 11 7-11z"/>
<text class="start soft" x="250" y="190">sends the files</text>
<rect class="box" x="100" y="210" width="260" height="48" rx="8"/>
<text x="230" y="240">A visitor</text>
</svg>
== alt
Your computer sends commits to GitHub. GitHub Pages sends the files to a visitor.
== note
The visitor never connects to your computer. You can switch it off.
@end

@word server, servers :: A computer that's always on and sends files to people who ask for them.

@quiz You change your page and save it, and do nothing else. What does a visitor see?
- The new page, at once | The visitor gets GitHub's copy, and nothing has been sent to it.
+ The old page | Right. A change has to be committed and then sent before anyone else can have it.
- An error, because the two copies differ | GitHub doesn't know your copy changed.
@end

## Make a place for it on GitHub

@pic Where your username ends up
<svg viewBox="0 0 460 130">
<rect class="mark" x="140" y="10" width="180" height="44" rx="8"/>
<text class="code big" x="230" y="38">amara</text>
<path d="M230 54v28"/>
<path class="solid" d="M223 82l7 11 7-11z"/>
<rect class="main" x="60" y="93" width="340" height="32" rx="8"/>
<text class="code" x="230" y="115">amara.github.io/my-site</text>
</svg>
== alt
The username amara becomes the start of the site address amara.github.io/my-site.
@end

### An account

Sign up at `github.com/signup` and confirm your email address. Pick your username with care, because it will be part of your site's address.

### A new repository

Then click **+** at the top right and choose **New repository**. Name it `my-site`, choose **Public**, leave **Add README** off and add no other files. Click **Create repository**. With a free account, Pages needs the repository to be public.

@inspect This form will cause trouble. Click the three mistakes.
== html
<div class="form">
<p><b>Create a new repository</b></p>
<p class="name">Repository name: <b>My Website FINAL</b></p>
<p class="vis">Visibility: <b>Private</b></p>
<p class="readme">Add README: <b>On</b></p>
<p class="ignore">Add .gitignore: <b>None</b></p>
<p><span class="btn">Create repository</span></p>
</div>
== css
:host { font-family: system-ui; padding: 12px; }
p { margin: 6px 0; padding: 4px 6px; }
.btn { border: 1px solid #1a7f37; padding: 4px 10px; }
== issues
.name :: An awkward name | The name becomes part of your address. Use a short one in small letters, such as `my-site`.
.vis :: Private | On a free account, Pages only works from a public repository.
.readme :: A file you didn't make | GitHub would start the repository with a commit of its own. Your computer doesn't have it, so your first send would be refused.
== why
You already have the files and the commits. GitHub only needs to give them an empty place.
@end

## Check what you're about to share

A public repository can be read by anyone, including every old commit. Deleting a file in a new commit leaves it in the old ones. If a password ever gets in, change the password.

@pic What a push takes with it
<svg viewBox="0 0 460 190">
<rect class="main" x="10" y="10" width="200" height="170" rx="8"/>
<text x="110" y="38">Committed</text>
<rect class="box" x="30" y="54" width="160" height="36" rx="8"/>
<text class="code" x="110" y="77">index.html</text>
<rect class="box" x="30" y="100" width="160" height="36" rx="8"/>
<text class="code" x="110" y="123">style.css</text>
<text class="soft" x="110" y="164">gets sent</text>
<rect class="dash open" x="250" y="10" width="200" height="170" rx="8"/>
<text x="350" y="38">Not committed</text>
<rect class="box" x="270" y="54" width="160" height="36" rx="8"/>
<text class="code" x="350" y="77">notes.txt</text>
<text class="soft" x="350" y="164">stays with you</text>
</svg>
== alt
Committed files are sent by a push. Files that are not committed stay on your computer.
@end

### Only commits travel

Only what you've committed gets sent. Before your first send, run `git status` and look through the folder.

@sort What can go into a public repository?
== buckets
Fine to publish
Keep it out
== items
1 index.html and style.css | They're the site. Visitors receive them anyway.
2 A text file with your passwords | Anyone could read it.
1 A picture you took of your own drawing | Yours to share, and meant to be seen.
2 A scan of your passport | It's private, and copies of it can be misused.
2 A list of your students' phone numbers | They're other people's details, and they didn't agree to it.
2 A secret key that another service gave you | It works like a password. Programs search public repositories for these.
== why
Ask whether you'd pin it to a noticeboard in the street. Photos from a phone can also carry the place where they were taken, so turn location off for any you publish.
@end

## Connect and push

GitHub now shows the new repository's address, ending in `.git`. Copy the one marked `HTTPS`.

### A nickname for the address

A copy of your repository that lives somewhere else is called a **remote**. Sending your commits to it is called a **push**.

@anatomy text Telling git where to send
git remote add origin https://github.com/amara/my-site.git
== part git remote add :: The action | Remember a new remote.
== part origin :: Its nickname | The usual name for your main remote.
== part https://github.com/amara/my-site.git :: Its address | Yours has your username.
@end

### Send

Then `git push -u origin main` sends your `main` commits to `origin`. The `-u` makes git remember the pair, so from then on `git push` is enough.

@word ~remote, remotes :: A copy of your repository kept elsewhere, such as on GitHub.
@word ~push :: Sending your new commits to a remote.

@term Send the repair café's page
The folder `cafe` has one commit, and a changed page that isn't committed yet. Commit it. Then add the remote `https://github.com/amara/cafe.git` and push.
== setup
write cafe/index.html "<h1>Repair Cafe</h1>"
cd cafe
git init
git add index.html
git commit -m "Add page"
write index.html "<h1>Repair Cafe</h1>\n<p>First Saturday of the month</p>"
== goals
The new line is committed :: clean
You added the remote :: ran git remote add origin
The commits are on the remote :: synced main
== solution
git status
git add index.html
git commit -m "Add opening day"
git remote add origin https://github.com/amara/cafe.git
git push -u origin main
== hint
`git status` shows what's waiting. Add it and commit it first.
== hint
`git remote add origin https://github.com/amara/cafe.git`, then `git push -u origin main`.
== why
A push sends commits, so anything uncommitted stays at home. The real GitHub also asks you to sign in the first time.
@end

## Switch Pages on

On your repository's page at GitHub, open **Settings**, then **Pages** in the left column. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Choose the branch `main` and the folder `/ (root)`, and click **Save**. The same screen shows your address once the site is live.

@pic The four choices on the Pages screen
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="10" width="440" height="170" rx="8"/>
<text class="start" x="30" y="44">Source</text>
<rect class="mark" x="170" y="22" width="260" height="34" rx="8"/>
<text class="code" x="300" y="45">Deploy from a branch</text>
<text class="start" x="30" y="96">Branch</text>
<rect class="mark" x="170" y="74" width="120" height="34" rx="8"/>
<text class="code" x="230" y="97">main</text>
<rect class="mark" x="306" y="74" width="124" height="34" rx="8"/>
<text class="code" x="368" y="97">/ (root)</text>
<rect class="main" x="170" y="126" width="120" height="38" rx="8"/>
<text x="230" y="151">Save</text>
</svg>
== alt
Source is Deploy from a branch, the branch is main, the folder is root, then Save.
@end

### What the words mean

To **deploy** is to put something where its users can reach it. A **branch** is a named line of commits, and yours is `main`. Root means the top of the repository, which is where your `index.html` has to be.

@anatomy text Your new address
https://amara.github.io/my-site/
== part amara :: Your username | In your address, your own.
== part github.io :: GitHub Pages | Where the free sites live.
== part my-site :: The repository | The name you gave it.
@end

@quiz You clicked Save a minute ago and the address says 404, meaning no such page was found. What now?
+ Wait, then reload. The first publish can take up to 10 minutes | Right. GitHub is still building the site.
- Delete the repository and start again | Nothing is wrong yet. Give it time.
- Change `index.html` to `home.html` | Pages looks for `index.html` as the first page, so this would break it.
@end

## Do it for real

@pic Every later change repeats this
<svg viewBox="0 0 460 230">
<rect class="box" x="30" y="20" width="160" height="48" rx="8"/>
<text class="code" x="110" y="50">save</text>
<rect class="box" x="270" y="20" width="160" height="48" rx="8"/>
<text class="code" x="350" y="50">git add, commit</text>
<rect class="main" x="270" y="150" width="160" height="48" rx="8"/>
<text class="code" x="350" y="180">git push</text>
<rect class="box" x="30" y="150" width="160" height="48" rx="8"/>
<text class="code" x="110" y="180">wait, reload</text>
<path d="M190 44h69"/>
<path class="solid" d="M259 37l11 7-11 7z"/>
<path d="M350 68v71"/>
<path class="solid" d="M343 139l7 11 7-11z"/>
<path d="M270 174h-69"/>
<path class="solid" d="M201 167l-11 7 11 7z"/>
<path d="M110 150v-71"/>
<path class="solid" d="M103 79l7-11 7 11z"/>
</svg>
== alt
A loop: save, then git add and commit, then git push, then wait and reload, then save again.
@end

### The first push

In VS Code's terminal, inside `my-site`, run your own `git remote add` line, then `git push -u origin main`. The first time, a window asks you to sign in to GitHub. Follow it into your browser and allow it. If the terminal asks for a password instead, press Ctrl+C: your GitHub password won't work there. Restart VS Code and try again.

### Go live

Turn Pages on, wait, and open the address. Then open it on your phone.

For every change after this: save, `git status`, `git add .`, `git commit -m "..."`, `git push`. GitHub then rebuilds the site, which can take a few minutes, so wait before you reload.

### If something goes wrong

| If you see | Then |
|---|---|
| `remote origin already exists` | `git remote set-url origin` with the right address |
| `Repository not found` | check the address with `git remote -v` |
| `rejected` on the first push | the GitHub repository wasn't empty. Make a new, empty one |

@spot html The page is at `amara.github.io/my-site/`, and the folder holds `photos/bench.jpg`. Why is one picture missing online?
== code
<link rel="stylesheet" href="style.css">  ~~ starts from the page's own folder, which is right
<h1>Repair Cafe</h1>  ~~ ordinary text
<img src="/photos/bench.jpg" alt="A workbench">  <!--!!-->
== why
A slash at the front means start at the top of the whole site, `amara.github.io/`. That skips `my-site`. Write `photos/bench.jpg`.
@end

@open Your friend's site is online, but it still shows last week's text. Which things do you check, in order?
== model
First, was the file saved? Then `git status`: is the change committed? Then was it pushed, which `git push` will do or report that everything is up to date. After a push, wait a few minutes and reload the page. The repository on GitHub shows whether the new commit arrived.
== rubric
- Checks saving and committing
- Checks that the commit was pushed
- Allows time for Pages and reloads
@end

@ask
? Does it cost anything?
Not for a public repository on a free GitHub account. The `github.io` address is free too. A name of your own, such as `yourname.com`, is bought separately.
? Can I take the site down?
Yes. In Settings, then Pages, you can unpublish it. People may already have copies of what was public.
? Why does it say `deployment` on GitHub?
Deploying means putting a site where people can reach it. Each push starts a new deployment of your site.
@end

@card What does <code>git push</code> send? :: Your commits that the remote doesn't have yet. Uncommitted changes stay on your computer.
@card Where must <code>index.html</code> be for Pages with the folder set to root? :: At the top of the repository, on the branch you chose.
@card A password got into a public repository. What must you do? :: Change the password. Old commits still hold it.
