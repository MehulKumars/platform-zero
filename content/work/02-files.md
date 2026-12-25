---
title: Files, folders, paths and your editor
goal: Find any file by its path and edit it in a code editor.
min: 26
---
On a phone, your photos are "in the gallery" and a download is "somewhere in the app". The phone decides where files go and mostly hides it. Programming doesn't work that way: you tell programs where files are, exactly, and they believe you.

A **file** is a named run of bytes on storage. A **folder** (also called a **directory**) holds files and other folders.

## Names and extensions

In `holiday.jpg`, the part after the last dot, `jpg`, is the **extension**. It's a label that tells people and programs what the bytes are probably meant to be. The bytes themselves are what they are, whatever the label says.

@quiz You rename `song.mp3` to `song.txt`. What have you changed?
+ Only the name. The bytes are the same as before | Right. Some programs will now try to open it as text and show nonsense. Rename it back and it plays again.
- The sound has been turned into text, such as the lyrics | Renaming never rewrites a file's contents. Making one format from another needs a program that converts it.
- The file is now smaller, because text takes less room | Not one byte changed, so the size is the same.
@end

## The tree

Folders sit inside folders, so together they make a tree. At the top is one folder called the **root**, written `/`. Here's a small part of one:

```
/
└── home
    └── maya            (Maya's home folder)
        ├── music
        └── report
            ├── code
            │   └── count.py
            └── data
                └── a.txt
```

Your **home folder** is the one that holds your own things. On Linux it's `/home/yourname`, on macOS `/Users/yourname`, on Windows `C:\Users\yourname`. Windows starts each drive with a letter, and writes `\` between folders where the others write `/`.

A **path** is the written route to a file. `/home/maya/report/data/a.txt` starts at the root and names each folder on the way down. Since it starts at the root, it means the same file wherever you are. That's an **absolute path**.

## Relative paths and the current folder

Writing the whole route every time gets long. So every running program has a **current folder**, the one it counts from, and a path that doesn't start at the root is counted from there. That's a **relative path**.

@rule Reading a path
1. If it starts with `/` (or a drive letter on Windows), it's absolute. Start at the root.
2. If it starts with `~`, start at your home folder. `~` is shorthand that the command line expands. Not every program understands it.
3. Otherwise it's relative. Start at the **current folder of the program that's reading the path**.
4. Then take the names from left to right. A name goes down into it. `.` stays where you are. `..` goes up one folder.
@end

Rule 3 is the one people get wrong. A relative path inside a program is **not** counted from the folder the program's file is in. It's counted from the current folder, which depends on where the program was started from.

@walk text ../data/a.txt from three places
The same five characters and a few more, read from three current folders in Maya's tree.
== step
| Current folder = /home/maya/report/code
| Read so far = ..
`..` goes up one folder, from `code` to `report`. We are now at `/home/maya/report`.
== step
| Read so far = ../data/a.txt
| Result = /home/maya/report/data/a.txt
`data` goes down, then `a.txt` names the file. This one exists.
== step
| Current folder = /home/maya/report
| Read so far = ..
| Result = not known yet
Same path, new starting point. `..` goes from `report` up to `maya`.
== step
| ask: Where does the whole path lead now? :: /home/maya/data/a.txt | /home/maya/report/data/a.txt | /home/data/a.txt
| Read so far = ../data/a.txt
| Result = /home/maya/data/a.txt
From `maya`, `data` goes down. Maya has no folder called `data` directly in her home, so a program would say there's no such file.
== step
| Current folder = /home/maya/music
| Result = /home/maya/data/a.txt
From `music`, `..` also lands in `maya`, so the answer is the same missing file. From `/home/maya/report` you would have needed `data/a.txt`, with no `..` at all.
@end

@why Why a tree with paths
A computer holds hundreds of thousands of files. A tree lets two of them share a name, such as `notes.txt`, as long as they're in different folders, while every file still has exactly one full name.

Relative paths exist so a folder can be moved. If the files in `report` find each other with relative paths, you can copy the whole folder to another computer and they still do. The price is that the meaning depends on where you're standing.
@end

@fill py You only need to edit the two quoted paths. `start` is the current folder, and the last line prints where each relative path leads from there.
Type each path from `start`, which is `/home/maya/report/code`. First reach `a.txt`. Then reach Maya's `music` folder.
== code
import posixpath
start = "/home/maya/report/code"
first = "[[../data/a.txt]]"
second = "[[../../music]]"
print(posixpath.normpath(posixpath.join(start, first)))
print(posixpath.normpath(posixpath.join(start, second)))
== output
/home/maya/report/data/a.txt
/home/maya/music
== why
From `code`, one `..` reaches `report`, which holds `data`. Two reach `maya`, which holds `music`. The other lines join the current folder and your path and then tidy away each `..`, the same work you did by hand.
@end

## Moving around yourself

You can walk the tree by typing commands into a **terminal**, a window where you type and the computer answers. The next lessons are about it. For now, four commands are enough:

| Type | What it does |
|---|---|
| `pwd` | prints the current folder |
| `ls` | lists what's in it. Folders end in `/` |
| `cd name` | makes that folder current (`cd ..` goes up) |
| `cat name` | prints a file's contents |

Type one command, then press Enter. The Tab key completes a half typed name.

@term Find the wifi password
A shared computer has a note with the wifi password, somewhere under your home folder. You start in your home folder. Find the note and print it.
== setup
mkdir -p documents/bills documents/house pictures/trip
write documents/bills/june.txt "electricity 40"
write documents/house/readme.txt "The wifi note is hidden in this folder. Hidden names start with a dot."
write documents/house/.wifi "network: kettle\npassword: otter-lamp-42"
write pictures/trip/list.txt "beach, harbour"
== goals
Go into the folder that holds the note :: cwd /home/you/documents/house
Print the password :: printed otter-lamp-42
== solution
ls
cd documents
ls
cd house
ls
cat readme.txt
ls -a
cat .wifi
== hint
`ls`, then `cd` into a folder, then `ls` again. Keep going until you find something to read.
== hint
Read `readme.txt` in `documents/house`.
== hint
A name that starts with a dot is **hidden**: plain `ls` skips it. `ls -a` shows all names.
== why
Hidden files are ordinary files with a dot in front of the name. Programs use them for settings you don't want to see every day, such as `.gitignore` or `.env`. Hidden doesn't mean protected: anyone who asks can list them.
@end

## Capital letters

Are `Photo.jpg` and `photo.jpg` the same file? On Linux, no: case matters. On Windows and on a Mac as usually set up, yes: the capitals are remembered and shown, but ignored when looking a file up. Code that asks for `Logo.png` when the file is `logo.png` can work on your Mac and fail on the Linux computer that serves your website. Type names with the exact capitals every time.

## Your editor

A word processor saves fonts, sizes and layout along with your words, so a `.docx` file is full of things a programming language can't read. Code is written in a **code editor**, such as Visual Studio Code, which saves **plain text**: the characters you typed and nothing else.

Typing changes the copy in memory. Until you **save** (Ctrl+S, or Cmd+S on a Mac), the file on storage is the old one, and that's the one a program run from outside the editor will read. VS Code marks an unsaved file with a dot on its tab, and it doesn't save by itself unless you turn that on.

@term Why does it still say Good morning?
`greet.sh` holds a command that greets you. It's afternoon. Type `./greet.sh` to run it. Then type `code greet.sh` to open it in an editor, change `morning` to `afternoon`, press **Save**, and run it again.

Try running it once while the editor shows your change but before you save, if you can bear to see the old greeting.
== setup
write greet.sh "echo Good morning"
chmod +x greet.sh
== goals
The saved file says afternoon :: file greet.sh has Good afternoon
The program printed the new greeting :: printed Good afternoon
== solution
./greet.sh
write greet.sh "echo Good afternoon"
./greet.sh
== hint
`code greet.sh` opens the file. The change counts only after you press Save.
== hint
After saving, run `./greet.sh` again.
== why
Running a program reads the file on storage. The editor's screen shows memory. When a change "does nothing", check that the file is saved, then check that you're editing the same file you're running.
@end

## Open the folder, not one file

A program you write is usually several files that refer to each other: a **project**. Open the project's **folder** in your editor (File, then Open Folder). Now it can see all of them.

| What you want | VS Code keys (Cmd for Ctrl on a Mac) |
|---|---|
| Open a file by typing part of its name | Ctrl+P |
| Search the text of every file | Ctrl+Shift+F |
| Go to where a name is defined | F12 |
| List every place a name is used | Shift+F12 |
| Rename it everywhere | F2 |

The last three need to understand the language: to know that two things called `total` in two files are different things. A separate program called a **language server** does that, and the editor asks it. You usually get one by installing your language's extension. It can also **format** your code, tidying spaces and line breaks, and "format on save" is a setting you switch on.

@sort A friend's project is a small website that shows a club's matches. Where does each thing belong?
== buckets
Inside the project folder
Somewhere else
== items
1 The page's code | It's the project itself.
1 The club's logo that the page shows | The page refers to it, so it should travel with the folder and be found by a relative path.
2 Your holiday photos | Nothing to do with the website, and they'd be published or shared along with it.
1 A short README file saying how to run the site | The next person, maybe you, looks for it in the project.
2 The installer for your code editor | A tool for your computer. The project doesn't need it.
2 A file of your own bank statements you saved while testing downloads | Private. Project folders get copied and shared, so this must never be in one.
== why
The test is whether someone who copies the folder needs it. Everything the project needs goes in. Everything else stays out.
@end

@inspect Click what would cause trouble in this project folder
The page's code refers to the picture as `images/logo.png`.
== html
<div class="tree">
<p><b>club-site/</b></p>
<p class="index">index.html</p>
<p class="style">style.css</p>
<p><b>images/</b></p>
<p class="logo">&nbsp;&nbsp;Logo.PNG</p>
<p class="team">&nbsp;&nbsp;team.jpg</p>
<p class="doc">matches.html.docx</p>
<p class="pass">my passwords.txt</p>
<p class="copy">index final NEW (2).html</p>
<p class="readme">README.md</p>
</div>
== css
:host { font-family: monospace; padding: 16px; }
p { margin: 4px 0; padding: 2px 6px; }
== issues
.logo :: Capitals don't match | The code asks for `logo.png`. On a computer where case matters, `Logo.PNG` isn't found and the picture is missing. Rename the file.
.doc :: A word processor file posing as a page | The last extension is `.docx`, so these are word processor bytes, and renaming wouldn't convert them. Write the page as plain text in a code editor.
.pass :: Private data in the project | Project folders get published and shared. Keep passwords out of them.
.copy :: An unclear second copy | Nobody can tell which page is the real one, and edits will go into the wrong file. Keep one.
== why
`index.html`, `style.css`, the `images` folder and the README are what you'd expect. Lowercase names without spaces save trouble later.
@end

@term Fix the broken report
The program `run.sh` in `report` must print the sales figures. It gives an error. Go into `report` and run it with `./run.sh`, read the message, look around, and repair `run.sh` with `code run.sh`. Don't move or copy the data.
== setup
mkdir -p report/code report/data archive
write report/run.sh "cat ../data/Sales.txt"
chmod +x report/run.sh
write report/data/sales.txt "north 120\nsouth 95"
write archive/sales.txt "north 3\nsouth 1"
== goals
The script points at the right file :: file report/run.sh has data/sales.txt
It no longer climbs out of report :: not file report/run.sh has ..
The figures were printed :: printed north 120
== solution
cd report
./run.sh
ls
ls data
write run.sh "cat data/sales.txt"
./run.sh
== hint
The script runs with `report` as the current folder. Follow the path in it from there. What does `..` do?
== hint
There are two mistakes in the one path. Compare the real file's name letter by letter.
== hint
From `report`, the folder `data` is right there, and the file starts with a small `s`.
== why
`../data` looked for a `data` folder beside `report`, not inside it, and `Sales.txt` isn't `sales.txt` where case matters. Note that the script counted from the **current folder**: it worked from `report` because you were standing there. Run it from somewhere else and `data/sales.txt` would not be found.
@end

@ask
? Where do downloaded files go on a computer?
By default, a folder called `Downloads` in your home folder. Browsers let you change it.
? Should I put spaces in file names?
You can, but in a terminal a space separates words, so you'd have to quote the name every time. Programmers mostly write `match-results.txt` instead.
? Is a folder different from a directory?
No. "Directory" is the older word, and you'll see it in error messages.
? Do I have to use VS Code?
No. Any editor that saves plain text works. It's a common choice, and the ideas here, saving, opening the folder and language servers, are the same in other code editors.
@end

@card A relative path is counted from where? :: From the current folder of the program reading it, not from the folder the program's file is in.
@card What do <code>.</code>, <code>..</code> and <code>~</code> mean in a path? :: This folder, the folder above, and your home folder.
@card What does changing a file's extension do to its contents? :: Nothing. Only the name changes.
