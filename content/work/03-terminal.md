---
title: The terminal
goal: Move around, make, copy and remove files by typing commands.
min: 15
v: 2
---
Ines runs a pottery studio and you look after her website's folder. Until now you've made folders and moved files by clicking. You can also tell the computer what to do by typing.

A **terminal** is a window where you type an instruction and the computer answers in text. One instruction is a **command**. Many tools for building websites have no buttons, so this is how you use them.

@anatomy text One line in a terminal
you ~ $ ls
== part you ~ $ :: Prompt | The computer saying it's ready. You don't type this.
== part ls :: Command | What you type, followed by Enter.
@end

The answer appears on the lines below. The part where you're ready to type is called the **prompt**.

@word terminal, terminals :: A window where you type commands and read the answers.
@word ~command, commands :: One instruction typed into a terminal, such as `ls`.
@word ~prompt :: The text the terminal shows when it's waiting for you, such as `you ~ $`.

### Your first two commands

`pwd` shows which folder you're in. `ls` lists what's in that folder. Folders end in `/` in this practice terminal.

@term Ask two questions
Type `pwd` and press Enter. Then type `ls` and press Enter.
== setup
mkdir -p pottery/photos
write pottery/index.html "<h1>Clay House</h1>"
== goals
You asked where you are :: ran pwd
You listed the folder :: ran ls
== solution
pwd
ls
== hint
Type the three letters `pwd`, then press Enter.
== why
The terminal is always in one folder. `pwd` names it and `ls` shows what's in it. `~` in the prompt is short for your home folder.
@end

## Go into a folder and back

`cd` changes the folder you're in. Write the folder's name after it, with a space between. `cd ..` goes back out to the folder that holds this one.

@anatomy text A command with something to work on
cd photos
== part cd :: Command | Change folder.
== part photos :: Which one | The folder to go into.
@end

@pic Where each command takes you
<svg viewBox="0 0 460 190">
<rect class="box" x="140" y="10" width="180" height="44" rx="8"/>
<text class="code" x="230" y="38">pottery</text>
<rect class="main" x="10" y="130" width="180" height="44" rx="8"/>
<text class="code" x="100" y="158">photos</text>
<rect class="box" x="270" y="130" width="180" height="44" rx="8"/>
<text class="code" x="360" y="158">papers</text>
<path d="M180 54L100 119"/>
<path class="solid" d="M93 119l7 11 7-11z"/>
<path d="M280 54L360 119"/>
<path class="solid" d="M353 119l7 11 7-11z"/>
<text class="code" x="70" y="88">cd photos</text>
<text class="soft" x="230" y="120">cd .. goes back up</text>
</svg>
== alt
The folder pottery holds photos and papers. cd photos goes down from pottery, and cd .. comes back up.
@end

### Two keys that save typing

Two keys save typing. Press **Tab** after a few letters and the terminal finishes the name. Press the **↑** key to get your last command back.

@term Find the price list
Somewhere under `pottery` is a price list, `prices.txt`. Walk until `ls` shows it, and stop in that folder.
== setup
mkdir -p pottery/photos pottery/papers/2026
write pottery/index.html "<h1>Clay House</h1>"
write pottery/papers/2026/prices.txt "mug 18"
== goals
You are in the folder with the price list :: cwd /home/you/pottery/papers/2026
You listed it there :: ran ls
== solution
ls
cd pottery
ls
cd papers
ls
cd 2026
ls
== hint
Start with `ls`. Then `cd` into a folder you see, and `ls` again.
== hint
Wrong turn? `cd ..` takes you back out. The list is under `papers`.
== why
Look, move, look again. When you're lost, `pwd` tells you where you are, and `cd` with nothing after it takes you home.
@end

## Make folders and files

`mkdir` makes a folder. `touch` makes an empty file. Both take the new name after a space, and both say nothing when they work. In a terminal, silence usually means it went well.

@pic Before and after two commands
<svg viewBox="0 0 460 210">
<text x="110" y="24">Before</text>
<text x="350" y="24">After</text>
<rect class="box" x="10" y="40" width="200" height="150" rx="8"/>
<text class="start code" x="26" y="68">pottery</text>
<rect class="box" x="250" y="40" width="200" height="150" rx="8"/>
<text class="start code" x="266" y="68">pottery</text>
<rect class="mark" x="266" y="84" width="168" height="90" rx="8"/>
<text class="start code" x="282" y="110">events</text>
<rect class="good" x="282" y="122" width="136" height="38" rx="8"/>
<text class="code" x="350" y="146">index.html</text>
<path d="M214 115h20"/>
<path class="solid" d="M234 108l11 7-11 7z"/>
</svg>
== alt
Before, pottery is empty. After, it holds a folder events with a file index.html inside.
@end

```
mkdir events
touch events/index.html
```

The second line names a file inside `events`, with the same kind of path as in a page.

A space ends a name, so `mkdir open day` makes two folders. Use `open-day`.

@term Start a page for the open day
You're in `pottery`. Make a folder `open-day`, and inside it two empty files, `index.html` and `style.css`.
== setup
mkdir pottery
write pottery/index.html "<h1>Clay House</h1>"
cd pottery
== goals
The folder exists :: dir pottery/open-day
It has a page :: file pottery/open-day/index.html
It has a style sheet :: file pottery/open-day/style.css
== solution
mkdir open-day
touch open-day/index.html open-day/style.css
ls open-day
== hint
The folder first: `mkdir open-day`.
== hint
Then `touch open-day/index.html`, and the same for `style.css`.
== why
You can also `cd open-day` first and use the short names. `ls open-day` lists a folder without going into it.
@end

## Copy, move and rename

`cp` copies. `mv` moves. Each needs two things: what you have, then where it goes.

@pic Copying keeps one, moving doesn't
<svg viewBox="0 0 460 190">
<text class="code big" x="40" y="52">cp</text>
<rect class="box" x="90" y="26" width="150" height="42" rx="8"/>
<text class="code" x="165" y="52">a.html</text>
<path d="M244 47h24"/>
<path class="solid" d="M268 40l11 7-11 7z"/>
<rect class="box" x="286" y="26" width="80" height="42" rx="8"/>
<text class="code" x="326" y="52">a.html</text>
<rect class="good" x="374" y="26" width="80" height="42" rx="8"/>
<text class="code" x="414" y="52">b.html</text>
<text class="code big" x="40" y="142">mv</text>
<rect class="box" x="90" y="116" width="150" height="42" rx="8"/>
<text class="code" x="165" y="142">a.html</text>
<path d="M244 137h24"/>
<path class="solid" d="M268 130l11 7-11 7z"/>
<rect class="dash open" x="286" y="116" width="80" height="42" rx="8"/>
<rect class="good" x="374" y="116" width="80" height="42" rx="8"/>
<text class="code" x="414" y="142">b.html</text>
<text class="soft" x="370" y="96">two files</text>
<text class="soft" x="370" y="182">still one file</text>
</svg>
== alt
cp leaves the first file a and adds a second, b. mv leaves only b.
@end

| Command | What happens |
|---|---|
| `cp index.html old.html` | a second file, `old.html` |
| `cp index.html events` | a copy inside the folder `events` |
| `mv old.html events` | the file leaves here and goes into `events` |
| `mv old.html winter.html` | the file is renamed |

If there's already a file with the new name, it's replaced and you aren't asked.

@term Tidy the pictures
In `pottery`, move `kiln.jpg` into `photos`. Rename `IMG-2041.jpg` to `bowls.jpg`, then move it into `photos` too. Keep a copy of `index.html` called `index-old.html`.
== setup
mkdir -p pottery/photos
write pottery/index.html "<h1>Clay House</h1>"
touch pottery/kiln.jpg pottery/IMG-2041.jpg
cd pottery
== goals
The kiln is in photos :: file pottery/photos/kiln.jpg
The bowls are in photos, renamed :: file pottery/photos/bowls.jpg
The old name is gone :: not file pottery/IMG-2041.jpg
The page has a copy :: file pottery/index-old.html has Clay House
The page is still there :: file pottery/index.html
== solution
ls
mv kiln.jpg photos
mv IMG-2041.jpg bowls.jpg
mv bowls.jpg photos
cp index.html index-old.html
== hint
`mv kiln.jpg photos` moves it. Renaming is `mv` too, with a new name in the second place.
== hint
The copy is `cp index.html index-old.html`.
== why
`mv` does both moving and renaming. After `cp` you have two files, and after `mv` you still have one.
@end

## Removing has no bin

`rm` removes a file. It doesn't go to the Recycle Bin or the Trash, and nothing asks whether you're sure. Treat it as gone for good.

@pic Two ways of deleting
<svg viewBox="0 0 460 200">
<text x="110" y="24">Delete in a window</text>
<text x="350" y="24">rm</text>
<rect class="box" x="30" y="40" width="160" height="40" rx="8"/>
<text class="code" x="110" y="65">test.html</text>
<rect class="box" x="270" y="40" width="160" height="40" rx="8"/>
<text class="code" x="350" y="65">test.html</text>
<path d="M110 80v30"/>
<path class="solid" d="M103 110l7 11 7-11z"/>
<path d="M350 80v30"/>
<path class="solid" d="M343 110l7 11 7-11z"/>
<rect class="good" x="30" y="128" width="160" height="56" rx="8"/>
<text x="110" y="152">the bin</text>
<text class="soft" x="110" y="174">can come back</text>
<rect class="bad" x="270" y="128" width="160" height="56" rx="8"/>
<text x="350" y="152">gone</text>
<text class="soft" x="350" y="174">no way back</text>
</svg>
== alt
A file deleted in a window goes to the bin and can come back. A file removed with rm is gone.
@end

### Removing a folder

`rm` alone won't remove a folder. `rm -r` removes a folder with everything in it. The `-r` is an **option**: a short addition that changes how a command works.

@word ~option, options :: An addition to a command, starting with `-`, that changes how it works.

### Look first

So look first. `pwd` for where you are, `ls` for what's there, then type the name.

@term Clear out last year
In `pottery`, the folder `drafts` and the file `test.html` can go. Keep everything else.
== setup
mkdir -p pottery/drafts pottery/photos
write pottery/index.html "<h1>Clay House</h1>"
touch pottery/drafts/a.html pottery/test.html pottery/photos/kiln.jpg
cd pottery
== goals
You looked before removing :: ran ls
The drafts are gone :: not dir pottery/drafts
The test page is gone :: not file pottery/test.html
The page is safe :: file pottery/index.html
The photo is safe :: file pottery/photos/kiln.jpg
== solution
ls
rm test.html
rm -r drafts
ls
== hint
A file and a folder need different commands.
== hint
`rm test.html`, then `rm -r drafts`.
== why
You checked the names and removed exactly those. That habit is the only safety net `rm` has.
@end

## On your own computer

@pic The terminal sits inside VS Code
<svg viewBox="0 0 460 230">
<rect class="box" x="10" y="10" width="440" height="210" rx="8"/>
<rect class="mark" x="22" y="22" width="110" height="186" rx="8"/>
<text x="77" y="48">my-site</text>
<text class="soft" x="77" y="82">index.html</text>
<rect class="box" x="144" y="22" width="294" height="100" rx="8"/>
<text class="soft" x="291" y="78">your page</text>
<rect class="main" x="144" y="134" width="294" height="74" rx="8"/>
<text class="start soft" x="160" y="160">TERMINAL</text>
<text class="start code" x="160" y="190">you@pc my-site $</text>
</svg>
== alt
In VS Code the file list is on the left, the editor on the right, and the terminal is a panel below the editor.
@end

### Open it

In VS Code, with `my-site` open, choose **Terminal**, then **New Terminal**. It starts inside your folder.

A Mac is ready as it is. Its prompt ends in `%` where ours has `$`.

### On Windows, one install first

The usual terminal there is PowerShell, where some of these commands differ and `touch` is missing. Install **Git for Windows** from `git-scm.com/install/windows`. You'll need it next lesson anyway.

Most PCs take the x64 Setup. Keep the suggested choices, then close VS Code and open it again. In the terminal panel, click the arrow beside `+`, choose **Select Default Profile**, pick **Git Bash**, and press `+`.

### Try it

Now run `pwd`, `ls`, `mkdir practice`, `cd practice`, `touch a.txt`, `rm a.txt`, `cd ..` and `rm -r practice`. Watch the list on the left as you go.

@sort Which command does the job?
== buckets
cd
mkdir
mv
rm
== items
3 Give photo.jpg a better name | Renaming is moving to a new name.
2 Make a place for the new pictures | `mkdir` makes a folder.
1 Go into the folder photos | `cd` changes where you are.
4 Get rid of an old test page | `rm` removes it, for good.
3 Put a picture into the folder photos | `mv` moves a file into a folder.
== why
Say the job in one verb first: go, make, move or remove.
@end

@quiz You typed `cd my-sit` and the answer was `No such file or directory`. What happened?
- The folder was deleted | `cd` never removes anything.
+ There's no folder with exactly that name here | Right. A letter is missing. Run `ls` to read the real names, or let Tab finish it for you.
- The terminal is broken and needs restarting | It understood you and told you what it couldn't find.
@end

@ask
? Is the practice terminal real?
No. It's a copy inside this page, so you can't break anything. The one on your computer works on your real files.
? Something is running and I can't get my prompt back.
Press Ctrl+C. It stops the running command, or throws away a half typed line. That's Ctrl on a Mac too.
? Do I have to stop using the mouse?
No. Use whichever is quicker. Some tools, including the one in the next lesson, are run by typing.
@end

@card What do <code>pwd</code> and <code>ls</code> show? :: The folder you're in, and what's in it.
@card What does <code>cd ..</code> do? :: Goes out to the folder that holds the current one.
@card A file removed with <code>rm</code>: where can you get it back from? :: Nowhere. It doesn't go to a bin.
