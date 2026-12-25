---
title: Environment variables and PATH
goal: Pass settings to programs and work out why a command isn't found.
min: 28
---
You install a tool, type its name, and the shell answers `command not found`. The tool is on your disk. You watched it install. The shell has a short list of places where it looks, and yours isn't on it.

That list is kept in an **environment variable**, so we start there.

## Variables that programs carry

Every running program (a process) has a set of named text values, `NAME=value`, called its **environment**. Your shell has one. `HOME` holds your home folder's path and `USER` your name. Type `env` to see them all.

In a shell you read a variable by writing `$` before its name. `echo $HOME` prints your home folder, because the shell replaces `$HOME` with its value and `echo` receives the result.

@rule When the shell replaces $NAME
| Written | `echo` receives |
|---|---|
| `$NAME` | the value |
| `"Hi $NAME"` | `Hi` and the value, as one argument |
| `'Hi $NAME'` | exactly `Hi $NAME` |

A variable that was never set is replaced with nothing. No error is shown.
@end

@quiz After `CITY=Pune`, what does `echo '$CITY' "$CITY" $CTY` print?
+ `$CITY Pune` | Right. Single quotes keep the text as typed, double quotes let the value in, and `CTY` is a misspelling that was never set, so it becomes nothing.
- `Pune Pune Pune` | Single quotes switch replacement off, and `CTY` is a different name from `CITY`.
- `$CITY Pune $CTY` | An unquoted name is replaced even when it isn't set. It's replaced with nothing.
- `$CITY Pune`, then an error about `CTY` | A shell doesn't complain about unset variables unless you ask it to.
@end

This can do damage. In a script, `rm -r "$FOLDER/old"` with `FOLDER` unset becomes `rm -r "/old"`. Real scripts often start with `set -u`, which makes an unset variable an error.

## Who gets a copy

Writing `NAME=value`, with no spaces around `=`, sets a new variable in **your shell only**. The programs you start from the shell are its **child processes**. They get a variable only if you **export** it.

```sh
COLOUR=green            # the shell has it. Programs it starts don't.
export COLOUR           # now programs started from here get a copy
export SIZE=large       # set and export in one line
MODE=test node app.js   # MODE exists for this one program only
```

@rule How environments are inherited
1. A new process gets a **copy** of its parent's exported variables, taken at the moment it starts.
2. Changing the copy changes nothing in the parent.
3. A later change in the parent doesn't reach a child that is already running.
4. A second terminal window is a different shell process. It doesn't see what you set in the first.
@end

@walk sh Two windows and a child
`show.sh` is a script that prints `$TOKEN`. A script runs in a child process.
== code
TOKEN=abc123
./show.sh
export TOKEN
./show.sh
== step
| Window 1 shell = (no TOKEN)
| Window 2 shell = (no TOKEN)
Two terminal windows, so two shell processes, each with its own environment.
== step 1
| Window 1 shell = TOKEN=abc123, not exported
You set the variable in window 1. Window 2 is untouched.
== step 2
| Child = no TOKEN
| Child prints = (empty line)
The script's process gets copies of **exported** variables only. `TOKEN` isn't one yet.
== step 3
| Window 1 shell = TOKEN=abc123, exported
`export` marks the variable to be copied from now on.
== step 4
| ask: What does the child print this time, and what will window 2 print for echo $TOKEN? :: abc123, and an empty line | abc123, and abc123 | an empty line, and abc123
| Child = TOKEN=abc123 (a copy)
| Child prints = abc123
The new child gets the copy. Window 2 was never involved: export passes values **down** to children, never sideways or up.
@end

This explains why `cd` is part of the shell itself and not a separate program. A child process could change only its own current folder, and then it would exit, leaving yours where it was.

@term Set up the session
A deploy script reads two settings from the environment. Set `API_URL` to `https://test.example.com` and `TEAM` to `blue team`, both exported, then list the environment to check them.

(This practice terminal shows every variable in `env`, exported or not. A real shell lists only exported ones.)
== setup
write readme.txt "needs API_URL and TEAM"
== goals
API_URL is set :: env API_URL https://test.example.com
TEAM holds both words :: env TEAM blue team
You looked at the environment :: ran env
== solution
export API_URL=https://test.example.com
export TEAM="blue team"
env
== hint
`export NAME=value`, with no spaces around the `=`.
== hint
`blue team` has a space. Quote it, as with any argument.
== why
`export TEAM=blue team` would set `TEAM` to `blue` and treat `team` as a second name to export. The quotes keep the value in one piece.
@end

## PATH, the list of places to look

`PATH` is an environment variable holding folder paths, separated by `:` (by `;` on Windows):

```
PATH=/home/you/bin:/usr/local/bin:/usr/bin:/bin
```

@rule What the shell does with the first word
1. Is it something the shell does itself, such as `cd` or `export`? Then do it. No search.
2. Does it contain a `/`, such as `./run` or `/usr/bin/python3`? Then run exactly that file. No search.
3. Otherwise go through the folders in `PATH` **from left to right**. Run the first executable file with that name, and stop.
4. If no folder has one, say `command not found`.

The current folder isn't searched, unless `PATH` itself lists it.
@end

@walk text You type python3
`PATH` is `/home/you/bin:/usr/local/bin:/usr/bin`, and `python3` is installed twice.
== step
| row Folders: /home/you/bin | /usr/local/bin | /usr/bin
| Looking for = python3
The word has no `/` and isn't built into the shell, so the search starts at the left.
== step
| Checked = /home/you/bin/python3: no such file
The first folder has no file of that name, so the shell moves on.
== step
| ask: /usr/local/bin and /usr/bin both contain python3. Which runs? :: the one in /usr/local/bin | the one in /usr/bin | the newer version of the two
| Checked = /usr/local/bin/python3: found
The first match wins and the search stops. Version numbers play no part.
== step
| Runs = /usr/local/bin/python3
| Never looked at = /usr/bin/python3
If this is the "wrong" Python, the fix is to change the order of `PATH` or to give the full path.
@end

On your own computer, `which python3` prints the file that would run. `echo $PATH` shows the list.

@why Why the current folder is left out
Suppose it were searched first. You download a folder from someone, step into it and type `ls`, and it contains a program of their own called `ls`. You'd run theirs, with your permissions. Requiring `./` means a file from the current folder runs only when you say so. The old Windows Command Prompt does search the current folder first. PowerShell and Unix shells don't.
@end

@quiz `backup` is an executable script in your current folder. Typing `backup` gives `command not found`, but `./backup` works. Why?
+ A word without `/` is looked up only in the folders of `PATH`, and this folder isn't one | Right. `./backup` contains a `/`, so the shell runs that file without searching.
- `./` gives the script permission to run | Permission comes from `chmod +x`. Both spellings need it.
- `./` tells the shell the file is a script | What runs a script is decided by its first line, the `#!` line.
@end

@code js Search a PATH
Write the shell's search. (This one is in JavaScript. It fits if you're learning JavaScript beside this course.)

`find(command, path, files)` gets the typed word, a `PATH` string and an array of full paths of the executable files that exist. Return the full path that would run, or `null` for "command not found". A word containing `/` is already a path: return it if it's in `files`, otherwise `null`.

`path.split(":")` gives the folders as an array, and `files.includes(x)` says whether `x` is there.
== starter
function find(command, path, files) {
  for (const file of files) {
    if (file.endsWith("/" + command)) {
      return file;
    }
  }
  return null;
}
== solution
function find(command, path, files) {
  if (command.includes("/")) {
    return files.includes(command) ? command : null;
  }
  for (const folder of path.split(":")) {
    const full = folder + "/" + command;
    if (files.includes(full)) {
      return full;
    }
  }
  return null;
}
== tests
check("found in the only folder", find("node", "/usr/bin", ["/usr/bin/node"]), "/usr/bin/node");
check("the order of PATH decides, not the order of files", find("py", "/a:/b", ["/b/py", "/a/py"]), "/a/py");
check("a folder outside PATH is ignored", find("tool", "/usr/bin", ["/opt/tool"]), null);
check("a full path is used as it is", find("/opt/tool", "/usr/bin", ["/opt/tool"]), "/opt/tool");
check("a path that doesn't exist", find("./run", "/usr/bin", ["/usr/bin/run"]), null);
== wrong
function find(command, path, files) {
  for (const file of files) {
    if (path.split(":").some((folder) => file === folder + "/" + command)) {
      return file;
    }
  }
  return command.includes("/") && files.includes(command) ? command : null;
}
== hint
The starter walks through the files. The shell walks through the **folders**, in order.
== hint
For each folder, build the full path it would have: `folder + "/" + command`.
== hint
Deal with a word containing `/` first and return straight away, so it's never searched for.
== why
The outer loop sets the priority. Looping over folders makes the leftmost folder win. Looping over files would let the file list decide, which has nothing to do with `PATH`.
@end

## Making a change stick

A variable you set lives only as long as that shell. To have it in every new window, put the line in a **start-up file** that the shell reads when it starts: usually `~/.zshrc` for zsh (the Mac's usual shell) and `~/.bashrc` for bash.

```sh
export PATH="$HOME/bin:$PATH"
```

Read it from the right: take the old `PATH`, put `$HOME/bin` in front, and save the result. Writing `export PATH="$HOME/bin"` without the old value leaves the shell unable to find `ls`.

Shells that are already open read the file before you changed it. Open a new window, or run `source ~/.zshrc` to read it again in this one.

@sort A web app needs these things. Which belong in the code, and which should come from the environment?
== buckets
Code, the same everywhere
Configuration, from the environment
== items
2 The database's address and password | Your laptop and the live server use different databases, and the password is a secret.
1 The rule that orders over 500 get free delivery | It's how the shop behaves, wherever it runs. It belongs in code, where changes are reviewed.
2 The key for the payment service | A secret, and test and live use different keys.
1 The list of pages the site has | Part of the program itself.
2 Whether to print detailed debug messages | On while you develop, off on the live server.
1 The function that adds tax to a total | Logic. It doesn't change from machine to machine.
== why
Ask whether it differs between your computer and the live one, or whether you'd mind a stranger reading it. Yes to either makes it configuration. A common test: could you publish the code today without giving anything away?
@end

## .env files and secrets

Many projects keep settings in a file called `.env`, with `NAME=value` lines. The operating system gives it no special treatment. A library or a tool has to read the file and put the values into the program's environment. If nothing reads it, nothing happens.

A `.env` with real secrets stays out of version control (the tool that records your project's history, coming soon in this course). Also avoid typing secrets into commands: shells keep a **history** file of what you typed, which you can see with `history`. Put them into a file with your editor.

@open A teammate writes: "I installed `lintx` with its installer, it said success. In the same terminal window `lintx` says command not found. My colleague's machine runs it fine." List what you'd check, in order, and what each check tells you.
== model
1. Ask where the installer put the file. The success message or the tool's documentation usually says, and `ls` on that folder confirms it's there.
2. `echo $PATH` and see whether that folder is in the list. If it isn't, that's the cause.
3. If the installer added the folder to a start-up file such as `~/.zshrc`, this window read the file before the change. Open a new window or `source` the file.
4. If it's still not found, check the line went into the file their shell reads (`.zshrc` for zsh, `.bashrc` for bash).
5. If the folder is on `PATH` and the file is there, check that the name is spelled the same and that the file is executable.
6. To get going right now, run it by its full path. `which lintx` afterwards shows which copy runs.
== rubric
- Finds where the file really is before changing anything
- Compares that folder with `PATH`
- Knows an open shell doesn't re-read start-up files
- Considers the wrong shell's file, or a file that isn't executable
@end

@ask
? Why are the names in capitals?
It's a habit, not a rule. It keeps environment variables apart from a script's own ordinary variables.
? Are environment variables a safe place for secrets?
They keep secrets out of your code, which is a real gain. Any process you start gets a copy though, and a program that prints its environment into a log will print the secret too.
? I changed PATH and now nothing works. What now?
Close the window. If you changed a start-up file, run an editor by its full path, for example `/usr/bin/nano ~/.zshrc`, and fix the line.
@end

@card What does <code>export</code> change? :: Programs started from this shell afterwards get a copy of the variable.
@card Which of two programs with the same name runs? :: The one in the folder that comes first in <code>PATH</code>.
@card Why <code>./run</code> and not <code>run</code>? :: A word without a slash is searched for only in <code>PATH</code>, and the current folder usually isn't in it.
