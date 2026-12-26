---
title: Environment variables and PATH
goal: Pass settings to programs and work out why a command isn't found.
min: 20
v: 2
---
You install a tool, type its name, and the terminal answers `command not found`. The tool is on your disk. You watched it install.

```sh
you ~ $ lintx
lintx: command not found
```

The **shell** is the program inside the terminal that reads what you type. It has a short list of folders where it looks for commands, and the tool's folder isn't on it.

@pic The tool is there, the list just misses it
<svg viewBox="0 0 460 200">
  <text x="110" y="24">the shell looks in</text>
  <rect class="box" x="10" y="40" width="200" height="40" rx="8"/>
  <text class="code" x="110" y="65">/usr/local/bin</text>
  <rect class="box" x="10" y="90" width="200" height="40" rx="8"/>
  <text class="code" x="110" y="115">/usr/bin</text>
  <rect class="box" x="10" y="140" width="200" height="40" rx="8"/>
  <text class="code" x="110" y="165">/bin</text>
  <text x="350" y="24">but the tool is in</text>
  <rect class="bad" x="250" y="90" width="200" height="60" rx="8"/>
  <text class="code" x="350" y="126">~/tools/lintx</text>
</svg>
== alt
The shell searches three folders. The tool lintx is in a fourth folder, so it isn't found.
@end

@word ~shell :: The program inside a terminal that reads your commands and runs them.

@quiz What would help most to fix this?
+ Finding out which folders the shell searches, and adding the tool's folder | Right. That list is what decides, and you'll learn to read it and change it here.
- Installing the tool a second time | It's already on the disk. A second copy lands in the same place.
- Restarting the computer | The list stays the same after a restart.
@end

## Settings every program carries

Every running program has a set of named pieces of text, `NAME=value`, called its **environment**. The list of folders is one of them.

@anatomy text One environment variable
HOME=/home/you
== part HOME :: Name | By habit, in capitals.
== part /home/you :: Value | Always text.
@end

One of these pairs is an **environment variable**. `HOME` holds your home folder and `USER` your name. The command `env` prints all of them.

@word environment variable, environment variables :: A named piece of text that a program is given when it starts, such as `HOME=/home/you`.

### Reading one

`echo` prints what you give it. Writing `$` before a name asks the shell to put the value there first.

| You type | It prints |
|---|---|
| `echo $HOME` | `/home/you` |
| `echo "Hi $USER"` | `Hi you` |
| `echo 'Hi $USER'` | `Hi $USER` |

Double quotes let the value in. Single quotes keep the text exactly as typed. A name that was never set becomes nothing, with no error.

@term Look at what you have
Print your home folder with `echo`, then print the whole environment.
== setup
write note.txt "hello"
== goals
You printed your home folder :: ran echo
You listed the environment :: ran env
== solution
echo $HOME
env
== hint
The name goes after a `$`, as in `echo $HOME`.
== why
The shell replaced `$HOME` with its value before `echo` ran, so `echo` only ever saw the folder's path.
@end

## Who gets a copy

`NAME=value`, with no spaces around `=`, makes a variable in your shell only. The programs you start from it are its **child processes**. They get the variable if you **export** it.

```sh
COLOUR=green          # your shell has it
export COLOUR         # programs you start from now on get a copy
export SIZE=large     # set and export in one line
```

A **process** is one running program. A child gets a copy at the moment it starts, so changing it later, or changing the child's copy, affects nothing on the other side.

@word ~export :: To mark a variable so that programs started from this shell get a copy of it.

@walk sh Two windows and a script
`show.sh` is a script, a file of commands, that prints `$TOKEN`. A script runs as a child of your shell.
== code
TOKEN=abc123
./show.sh
export TOKEN
./show.sh
== step
| Window 1 = no TOKEN
| Window 2 = no TOKEN
Two terminal windows are two shells, each with its own environment.
== step 1
| Window 1 = TOKEN=abc123, not exported
You set it in window 1. Window 2 is untouched.
== step 2
| Script sees = nothing
The script's process gets exported variables only, and `TOKEN` isn't one yet.
== step 3
| Window 1 = TOKEN=abc123, exported
From now on, programs started from window 1 get a copy.
== step 4
| ask: What does the script see now, and what does window 2 have? :: abc123, and nothing | abc123, and abc123 | nothing, and abc123
| Script sees = abc123
| Window 2 = no TOKEN
The new child gets the copy. Values travel down to children, never sideways to another window.
@end

@term Set up for a job
A script that sends out orders needs two settings. Set `API_URL` to `https://test.example.com` and `TEAM` to `blue team`, both exported, then list the environment.

This practice terminal lists every variable in `env`. A real one lists only exported ones.
== setup
write readme.txt "needs API_URL and TEAM"
== goals
API_URL is set :: env API_URL https://test.example.com
TEAM holds both words :: env TEAM blue team
You checked the list :: ran env
== solution
export API_URL=https://test.example.com
export TEAM="blue team"
env
== hint
`export NAME=value`, with no spaces around the `=`.
== hint
`blue team` has a space, so put quotes around it.
== why
Without quotes, `TEAM` would be `blue`, and `team` would be read as a second name to export.
@end

## PATH, the list of places to look

`PATH` is the environment variable holding the folders to search, separated by `:`. PowerShell on Windows uses `;`.

```
PATH=/home/you/bin:/usr/local/bin:/usr/bin
```

When you type a word with no `/` in it, the shell tries these folders from left to right. It runs the first file of that name and stops. A few commands, such as `cd`, are built into the shell and need no search.

@walk text You type python3
`PATH` is `/home/you/bin:/usr/local/bin:/usr/bin`, and `python3` is installed twice.
== step
| row Folders: /home/you/bin | /usr/local/bin | /usr/bin
The word has no `/`, so the search starts at the left.
== step
| Checked = /home/you/bin: no python3 there
The first folder has no file of that name, so the shell moves on.
== step
| ask: Both other folders hold a python3. Which one runs? :: the one in /usr/local/bin | the one in /usr/bin | whichever is newer
| Runs = /usr/local/bin/python3
The first match wins and the search stops. Version numbers play no part.
@end

On your computer, `which python3` prints the file that would run, and `echo $PATH` shows the list.

@quiz `backup` is a script in your current folder. `backup` gives `command not found`, but `./backup` works. Why?
+ A word without `/` is looked up only in the folders of `PATH`, and this folder isn't one | Right. `./backup` contains a `/`, so the shell runs that file without searching.
- `./` gives the file permission to run | Permission is a separate setting on the file, and both spellings need it.
- `./` tells the shell the file is a script | What runs a script is decided by what's inside the file.
@end

### Why the current folder is left out

If it were searched first, a folder you downloaded could hold its own program called `ls`, and typing `ls` would run it. Requiring `./` means a file from the current folder runs only when you say so.

### Making a change stick

A variable lasts as long as its shell. To have it in every new window, add a line to the file the shell reads when it starts: `~/.zshrc` on a Mac, `~/.bashrc` for Git Bash and most Linux.

```sh
export PATH="$HOME/tools:$PATH"
```

Read it from the right: take the old list, put `~/tools` in front, and keep the result. Leave out `$PATH` and the shell can't find `ls` any more. Windows that are already open read the file before your change, so open a new one.

## Settings and secrets

A program that behaves differently on your laptop and on the real website can read the difference from its environment. Passwords and keys go there too, so they stay out of the code.

@sort A web shop needs these things. Which belong in the code, and which come from the environment?
== buckets
Code, the same everywhere
Settings, from the environment
== items
2 The database's address and password | Your laptop and the real site use different ones, and the password is a secret.
1 Orders over 500 get free delivery | It's how the shop behaves wherever it runs, and changes to it get reviewed.
2 The key for the payment service | A secret, and testing uses a different one from real sales.
1 The list of pages the site has | Part of the program itself.
2 Whether to print extra messages for debugging | On while you work, off on the real site.
== why
Ask whether it differs between your computer and the real one, or whether you'd mind a stranger reading it. Yes to either makes it a setting.
@end

### .env files

Many projects keep settings in a file called `.env`, with one `NAME=value` per line. Your computer gives it no special treatment: a program or tool has to read it.

Keep a `.env` with real secrets out of git. Also don't type secrets into commands, because the shell saves what you typed in a **history** file. Put them in with your editor.

@open A teammate writes: "I installed `lintx`, it said success. In the same window `lintx` says command not found. My colleague's computer runs it fine." List what you'd check, in order.
== model
1. Find where the installer put the file, from its message or its documentation, and confirm with `ls`.
2. Run `echo $PATH` and see whether that folder is there. If not, that's the cause.
3. If the installer added the folder to a start-up file, this window read the file before the change. Open a new window.
4. If it's still not found, check the line went into the file their shell reads.
5. To carry on right now, run it by its full path.
== rubric
- Finds where the file really is before changing anything
- Compares that folder with `PATH`
- Knows an open window doesn't re-read start-up files
@end

@deep A variable that was never set
In a script, `rm -r "$FOLDER/old"` with `FOLDER` unset becomes `rm -r "/old"`. Scripts often start with `set -u`, which makes using an unset variable an error.

`MODE=test some-command` sets `MODE` for that one command and nothing else.
@end

@ask
? Are environment variables a safe place for secrets?
They keep secrets out of your code, which is a real gain. Every program you start gets a copy though, and one that prints its environment into a log prints the secret too.
? I changed `PATH` and now nothing works. What now?
Close the window. If you changed a start-up file, open it with an editor by its full path, such as `/usr/bin/nano ~/.zshrc`, and fix the line.
@end

@card What does <code>export</code> change? :: Programs started from this shell afterwards get a copy of the variable.
@card Which of two programs with the same name runs? :: The one in the folder that comes first in <code>PATH</code>.
@card Why <code>./run</code> and not <code>run</code>? :: A word without a slash is searched for only in <code>PATH</code>, and the current folder usually isn't in it.
