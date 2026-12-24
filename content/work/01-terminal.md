---
title: The terminal
goal: Move around, read files and chain small commands into answers.
min: 13
---
A terminal is a conversation: you type a command, it answers. It feels bare at first. Then you notice that anything you can type, you can also repeat, combine and automate.

@term Find your way around
You've just logged into a server and need to find the config file.

`pwd` says where you are, `ls` lists what's here, `cd folder` goes in, `cd ..` goes back up, and `cat file` prints a file.
== setup
mkdir -p app/config app/logs
write app/config/server.conf "port=8080\nmode=debug"
write app/logs/today.log "started"
write readme.txt "The config lives in app/config"
== goals
Go into the config folder :: cwd /home/you/app/config
Print the config file :: printed mode=debug
== solution
ls
cd app/config
cat server.conf
== hint
Start with `ls`, then go into a folder with `cd app`.
== hint
You can jump two levels at once: `cd app/config`. Press Tab to complete a name.
== why
`~` is your home folder, `.` is here, and `..` is one level up. Those three get you anywhere.
@end

The real power is the **pipe**, `|`, which feeds one command's output into the next.

@term Who's causing the errors?
`access.log` has one request per line: `<status> <user>`. Find the user with the most `500` errors, and save that one line, count and name, in `worst.txt`.
== setup
write access.log "200 asha\n500 ben\n500 chen\n200 ben\n500 ben\n404 asha\n500 ben\n500 chen\n200 dev"
== goals
worst.txt exists :: file worst.txt
It names ben, with 3 errors :: file worst.txt has 3 ben
It's a single line :: not file worst.txt has chen
== solution
grep 500 access.log | cut -d ' ' -f 2 | sort | uniq -c | sort -rn | head -n 1 > worst.txt
== hint
Build it one step at a time and look at each result. Start with `grep 500 access.log`.
== hint
`cut -d ' ' -f 2` keeps the second word. `sort | uniq -c` counts repeats. `sort -rn` puts the biggest first.
== hint
`head -n 1` keeps one line, and `> worst.txt` writes it to a file.
== why
`uniq` only merges lines that are **next to each other**, which is why `sort` comes first. This "sort, uniq -c, sort -rn" chain is worth knowing by heart.
@end

@quiz What's the difference between `>` and `>>`?
+ `>` replaces the file, and `>>` adds to the end | Right. Mixing them up is how people lose a file.
- `>>` is faster | Speed isn't the point.
- `>` is for text and `>>` is for errors | Errors are redirected with `2>`.

@end

@term Clean up safely
Delete every `.tmp` file in `build`, but keep everything else. Look before you delete.
== setup
mkdir -p build/keep
write build/a.tmp x
write build/b.tmp x
write build/app.js "ok"
write build/keep/data.txt "precious"
== goals
You listed before deleting :: ran ls
The .tmp files are gone :: not file build/a.tmp
Both of them :: not file build/b.tmp
app.js is still there :: file build/app.js
The data is safe :: file build/keep/data.txt has precious
== solution
ls build/*.tmp
rm build/*.tmp
== hint
`*` matches anything. Try the pattern with `ls` first, then swap in `rm`.
== why
There's no bin in a terminal: `rm` is final. Trying a pattern with `ls` first is a habit that will save you one day.
@end

@quiz Your colleague suggests `rm -rf $DIR/` in a script. What worries you?
- `-r` is slow | It isn't about speed.
+ If `DIR` is empty, this becomes `rm -rf /` | Right. It has wiped real companies' servers. Quote variables, and check they're set (`set -u`).
- Nothing | Think about what happens when the variable is missing.

@end

@ask
? How do I stop a running command?
Ctrl+C. Ctrl+D ends input, and `q` leaves a pager such as `less`.
? What is an environment variable?
A named value that programs can read. You set one with `export API_URL=...`. Use them for settings and secrets, so they stay out of your code.
? What's `sudo`?
It runs one command as the administrator. Never use it to make an error go away without knowing why the error appeared.
? Is this terminal real?
It's a simulation inside the page, so you can't break anything. The commands behave like the real ones for everything taught here.
@end

@card Which chain counts and ranks repeated lines? :: <code>sort | uniq -c | sort -rn</code>
@card <code>&gt;</code> or <code>&gt;&gt;</code>? :: <code>&gt;</code> overwrites the file, <code>&gt;&gt;</code> appends.
