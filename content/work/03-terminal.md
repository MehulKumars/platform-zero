---
title: The terminal
goal: Move, look, create, copy and remove files from the command line.
min: 28
---
You want to move 200 photos from a trip into one folder and the videos into another. With a mouse that's an evening. Typed as commands it's a few short lines, and you can keep the lines for the next trip.

Two words get used for the same black window. The **terminal** is the window: it takes your typing and shows text. The **shell** is the program running inside it, which reads each line you type and acts on it. Common shells are `bash`, `zsh` (the usual one on a Mac) and PowerShell on Windows. This course uses the style of `bash` and `zsh`.

## The prompt and the shape of a command

The shell shows a **prompt** when it's waiting for you, often ending in `$`. You don't type the `$`. In this page's practice terminal the prompt shows your current folder, so you can see where you are.

```
ls -l photos
```

This line has three words. The first, `ls`, is the **command**: which program or action you want. `-l` is an **option** (or flag), which changes how it behaves; here it asks for one line per file with details. `photos` is an **argument**: the thing to act on.

@rule How the shell reads a line
1. It splits the line into words at spaces.
2. Quotes hold text together: `"old reports"` is one word, and the quotes themselves are removed.
3. It replaces unquoted patterns such as `*.jpg` with the names of matching files.
4. The first word names the command. All the other words are handed to it.
5. The command starts only now. It never sees your spaces, your quotes or your `*`.
@end

@walk sh cp report.txt "old reports/" split into words
`cp` copies. You want `report.txt` copied into a folder called `old reports`.
== code
cp report.txt "old reports/"
== step 1
| Unread = cp report.txt "old reports/"
The shell has the whole line as one piece of text.
== step
| row Words: cp
| Unread = report.txt "old reports/"
It reads up to the first space. That's the first word, the command.
== step
| row Words: cp | report.txt
| Unread = "old reports/"
The next space ends the second word.
== step
| row Words: cp | report.txt | old reports/
| Unread gone
| ask: How many arguments does cp receive? :: two | three | one
A quote opens, so the space between `old` and `reports` doesn't split. The closing quote ends the protected part and both quotes are dropped. `cp` gets two arguments: what to copy, and where to.
@end

@quiz Without the quotes, what would `cp report.txt old reports/` ask for?
+ Copy two things, `report.txt` and `old`, into a folder called `reports` | Right. The last argument is the destination, and the space made `old` a separate file to copy.
- The same as with quotes, because the shell can tell they belong together | The shell has no way to know. A space splits words unless it's quoted.
- Copy `report.txt` to `old`, ignoring the rest | Nothing is ignored. Every word is passed on.
@end

## Looking around

| Command | What it does |
|---|---|
| `pwd` | print the current folder |
| `cd folder` | change the current folder. `cd ..` goes up, `cd` alone goes home |
| `ls` | list the folder. `-a` adds hidden names, `-l` adds details, `-la` does both |
| `cat file` | print a whole file |
| `head file`, `tail file` | print the first or last 10 lines. `-n 3` asks for 3 |

`cd` takes a folder. Give it a file and it answers `Not a directory`, because you can't stand inside a file. To read a file, use `cat`.

@term Find the port number
A small server program is in the `app` folder. Somewhere in it is a configuration file that says which port it uses. Print that file.
== setup
mkdir -p app/config app/logs
write app/config/server.conf "port=8080\nmode=debug"
write app/logs/today.log "started"
write readme.txt "The config lives in app/config"
== goals
Go into the config folder :: cwd /home/you/app/config
Print the config file :: printed port=8080
== solution
ls
cd app/config
ls
cat server.conf
== hint
`ls` shows what's here, and there's a note you can `cat`.
== hint
You can go two levels at once: `cd app/config`. Press Tab to complete a name.
== why
The loop is: look with `ls`, move with `cd`, read with `cat`. When lost, `pwd` says where you are.
@end

## Making, copying, moving, removing

| Command | What it does |
|---|---|
| `mkdir name` | make a folder. `-p` also makes any missing folders above it |
| `touch name` | make an empty file, if it isn't there yet |
| `cp from to` | copy a file. `-r` copies a folder and all inside it |
| `mv from to` | move or rename. Renaming is moving to a new name |
| `rm name` | remove a file. `-r` removes a folder and all inside it |

With `cp` and `mv`, if `to` is a folder that exists, the file goes **into** it and keeps its name. Otherwise `to` becomes its new name, and a file that already had that name is replaced without a question.

Most of these print nothing when they work. In a shell, silence usually means success. If something went wrong, you get a message, so read it.

@term Lay out a small website
Starting in your home folder, make this:

```
site/
├── index.html
├── css/
│   └── main.css
└── images/
```

The two files can be empty.
== setup
touch todo.txt
== goals
There's a css folder inside site :: dir site/css
There's an images folder inside site :: dir site/images
index.html is in site :: file site/index.html
main.css is in site/css :: file site/css/main.css
== solution
mkdir -p site/css site/images
touch site/index.html site/css/main.css
ls -la site
== hint
Folders first, then files. `mkdir` accepts several names at once.
== hint
`mkdir -p site/css` makes `site` and `css` together.
== hint
`touch site/index.html site/css/main.css`
== why
`touch` and `mkdir` both take several arguments, so two lines did it. You could also `cd site` and use shorter paths. Both are fine.
@end

## Patterns with *

In a word such as `*.jpg`, the `*` stands for any run of characters, including none. These patterns are called **globs**. The shell does the matching (rule 3) and hands the command an ordinary list of names. Hidden files are left out unless the pattern starts with a dot.

@quiz A folder holds `a.txt`, `b.txt`, `notes.TXT`, `.draft.txt`, `txt.md` and a folder `old` with `c.txt` inside. What does `ls *.txt` list?
+ `a.txt` and `b.txt` | Right. The names must end in exactly `.txt`, they must not be hidden, and the pattern looks only in the current folder.
- `a.txt`, `b.txt` and `notes.TXT` | Where case matters, `.TXT` doesn't match `.txt`.
- `a.txt`, `b.txt` and `.draft.txt` | A leading `*` skips names that start with a dot.
- `a.txt`, `b.txt` and `old/c.txt` | `*` doesn't go into folders. To reach that file you'd write `old/*.txt`.
@end

@term Sort out the trip folder
In `trip` there are photos (`.jpg`), videos (`.mp4`) and a file `notes`. Make folders `photos` and `videos` inside `trip`, move each kind into its folder, and rename `notes` to `packing list.txt`, with the space.
== setup
mkdir trip
touch trip/beach.jpg trip/market.jpg trip/sunset.jpg trip/waves.mp4 trip/ferry.mp4
write trip/notes "towel, charger"
cd trip
== goals
The photos are in photos :: file trip/photos/sunset.jpg
No photo is left behind :: not file trip/beach.jpg
The videos are in videos :: file trip/videos/ferry.mp4
The notes have their new name :: file "trip/packing list.txt"
The old name is gone :: not file trip/notes
== solution
ls
mkdir photos videos
mv *.jpg photos
mv *.mp4 videos
mv notes "packing list.txt"
== hint
Make the two folders first. If `photos` doesn't exist, `mv` can't move things into it.
== hint
`mv *.jpg photos` moves every `.jpg` at once.
== hint
A name with a space needs quotes: `"packing list.txt"`.
== why
`mv *.jpg photos` reached `mv` as `mv beach.jpg market.jpg sunset.jpg photos`. The last word is where to, and all the others are what to move. If `photos` hadn't existed, a real `mv` would refuse to move three files onto one name.
@end

@sort Who does this part of the work?
You type `cp *.txt "old notes/"`.
== buckets
The shell
The cp command
== items
1 Splits the line into words at the spaces | It happens before `cp` has started.
1 Keeps "old notes/" together as one word | Quotes are instructions to the shell. `cp` never sees them.
1 Turns `*.txt` into a list of file names | `cp` receives the names, as if you had typed each one.
1 Finds the program called `cp` | The first word is the command to start.
2 Decides that the last name is where the files go | The shell passes the words on without knowing what they mean.
2 Reads the files and writes the copies | Now the real work starts.
2 Complains that "old notes/" doesn't exist | Only `cp` knows it needed a folder.
== why
This split explains most surprises in a terminal. A wrong space, quote or `*` has done its damage before the command begins, so the command can't warn you.
@end

## rm has no bin

A file removed with `rm` doesn't go to a recycle bin, and it usually doesn't ask "are you sure". Treat it as gone for good.

The danger is mostly in patterns. `rm *` removes every file in the **current** folder, whichever folder that is today. So before removing with a pattern, run `pwd`, then run `ls` with the same pattern and read the list. Press the up arrow to bring the line back, and change `ls` to `rm`.

@term Clean up safely
`build` holds temporary files (ending `.tmp`) that can go. Remove them all and keep everything else. Look before you delete.
== setup
mkdir -p build/keep
write build/a.tmp x
write build/b.tmp x
write build/app.js "ok"
write build/keep/data.txt "precious"
== goals
You listed before deleting :: ran ls
The first .tmp file is gone :: not file build/a.tmp
So is the second :: not file build/b.tmp
app.js is still there :: file build/app.js
The data is safe :: file build/keep/data.txt has precious
== solution
ls build/*.tmp
rm build/*.tmp
== hint
Try your pattern with `ls` first.
== hint
`build/*.tmp` matches only the `.tmp` files in `build`.
== why
The same words that `ls` showed are the words `rm` received. That's the check: you saw the exact list before it was destroyed.
@end

@quiz You meant to type `rm logs/*` but typed `rm logs /*`, with a space. What did you ask for?
+ Remove the thing called `logs`, and everything matched by `/*`, the contents of the root | Right. One space made two arguments, and the second names the top of the whole disk. Without `-r` it can't remove folders, and with `-r` it would try to remove all it's allowed to.
- Remove the files inside `logs`, as intended | The space splits the word. Rule 1 has no exceptions for what you meant.
- Nothing, because the shell spots the mistake | The shell can't tell a typing slip from a wish.
@end

@term Rescue before you delete
`desk` is being thrown away, but two things in it must survive: the folder `recipes` and the file `tax 2026.txt`. Put both into a folder called `keep` in your home folder, then remove `desk` with everything left in it.
== setup
mkdir -p desk/recipes desk/junk
write desk/recipes/soup.txt "onion, stock"
write "desk/tax 2026.txt" "paid"
write desk/junk/old.txt "x"
write desk/scrap.txt "x"
== goals
The recipes are in keep :: file keep/recipes/soup.txt has onion
The tax file is in keep :: file "keep/tax 2026.txt" has paid
desk is gone :: not dir desk
== solution
mkdir keep
mv desk/recipes keep
mv "desk/tax 2026.txt" keep
ls keep
rm -r desk
== hint
Make `keep` first, then move the two things into it, then look inside `keep` before removing anything.
== hint
`mv desk/recipes keep` moves a whole folder. `mv` needs no `-r`.
== hint
The tax file's name has a space, so quote the path: `"desk/tax 2026.txt"`.
== why
The order matters because `rm -r` is final: rescue, check with `ls`, then delete. If you had typed the delete first, no later command could have helped.
@end

## Getting out and getting help

These work in a real terminal. The practice one has `help` for its list of commands, the up arrow and Tab.

| Press or type | What it does |
|---|---|
| Ctrl+C | stop the running command, or throw away a half typed line |
| Ctrl+D | tell a program there's no more input. At an empty prompt it closes the shell |
| `q` | leave a viewer that fills the screen, such as the one `man` opens |

```sh
ls --help      # many commands print a short summary of their options
man ls         # the full manual page. q to leave
```

You may also meet `sudo` in front of a command. It runs that one command as the **administrator**, who is allowed to change or remove anything, including the system itself. Don't add it to make a "Permission denied" go away until you know why you were denied.

@why Why type commands at all
These shells grew up on computers where typing text was the only way in. The design has lasted because text can be saved, sent to a colleague, repeated exactly and joined together. Each command does one small job, and you build bigger jobs from them.

The price is that nothing is shown until you ask, and the shell does what you typed, not what you meant.
@end

@ask
? Is this terminal real?
It's a simulation inside the page, so you can't break anything. The commands here behave like the real ones, with fewer options.
? I'm on Windows. Will these work?
PowerShell accepts several of the names, such as `ls` and `cd`, but its options differ: `ls -la` fails there. To practise what's taught here on Windows, use WSL (a Linux system inside Windows) or Git Bash.
? Why did `cat` on a photo print rubbish and mess up my screen?
`cat` prints bytes as if they were text. A photo's bytes aren't text. In a real terminal, type `reset` and press Enter to tidy the screen.
@end

@card Who expands <code>*.txt</code>, the shell or the command? :: The shell, before the command starts. The command receives a list of names.
@card Why quote a name with a space in it? :: Spaces split a line into words. Quotes keep the name as one argument.
@card What should you do before <code>rm</code> with a pattern? :: Check <code>pwd</code> and run <code>ls</code> with the same pattern.
