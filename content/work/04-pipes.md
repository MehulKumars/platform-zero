---
title: Pipes, redirects and scripts
goal: Join small commands to answer a question, and save the answer as a script.
min: 30
---
A booking system writes one line for every visit to a swimming pool. There are 40,000 lines and someone asks who came most often this year. No single command answers that. A few small ones joined together do, in one line.

## Three streams

Every program you run from a shell starts with three connections:

- **standard input**, where it reads from, your keyboard unless told otherwise
- **standard output**, where it writes its results
- **standard error**, where it writes complaints

Both outputs show up on your screen, mixed together, so they look like one thing. They're two separate channels, and you can send each somewhere else.

@rule Where the streams can go
| You write | Effect |
|---|---|
| `cmd > file` | output goes into `file`, **replacing** what was there |
| `cmd >> file` | output is added to the **end** of `file` |
| `cmd < file` | the command reads `file` as its input |
| `first \| second` | the output of `first` becomes the input of `second` |
| `cmd 2> file` | error messages go into `file` |

`>` creates the file if it doesn't exist. None of `>`, `>>` and `|` touches the error stream.
@end

The `|` character is called a **pipe**. The practice terminal does everything in that table except `2>`, so try that one on your own computer:

```sh
ls photos missing-folder > list.txt 2> errors.txt
```

The names from `photos` land in `list.txt`, and the complaint about `missing-folder` lands in `errors.txt`.

@why Why errors have their own channel
Suppose you collect a command's results in a file, or pipe them into a program that counts them. If error messages travelled the same way, they'd be saved among your results and counted as data, and your screen would show nothing wrong. A second channel means the results stay clean and you still see the complaint.
@end

@quiz `todo.txt` has ten tasks. You want to add an eleventh, and type `echo "water plants" > todo.txt`. What's in the file now?
+ One line, `water plants` | Right. `>` empties the file and writes the new output. `>>` was needed, and the ten tasks are gone.
- Eleven lines, with the new one at the end | That's what `>>` does.
- Eleven lines, with the new one at the top | No redirect inserts at the top.
@end

## Commands that filter

These read lines, from a named file or from a pipe, and write lines.

| Command | What it keeps or does |
|---|---|
| `grep word file` | lines that contain `word`. `-i` ignore capitals, `-v` lines that **don't** match, `-n` add line numbers, `-c` count matching lines, `-r` search every file in a folder |
| `sort` | the lines in order. `-n` compare as numbers, `-r` reversed |
| `uniq` | merges equal lines that are **next to each other**. `-c` adds how many there were |
| `cut -d ' ' -f 2` | the second piece of each line, cutting at spaces |
| `head -n 1` | the first line |
| `wc -l` | the number of lines |

One more command looks at names, not contents: `find . -name "*.log"` lists every file under the current folder whose name matches. The quotes stop the shell from expanding the `*` first, so `find` receives the pattern itself.

@quiz A file has the lines `red`, `blue`, `red`, `red`, `blue`, one per line. How many lines does `uniq` print for it?
+ Four: `red`, `blue`, `red`, `blue` | Right. Only the two `red` lines that touch are merged. `uniq` never looks further back than the line before.
- Two: `red`, `blue` | You'd get that from `sort` followed by `uniq`, which puts equal lines side by side first.
- Five: nothing changes | The third and fourth lines are equal neighbours, so they become one.
@end

## A chain, one stage at a time

In `visits.log`, each line is a date and a name. Build the answer to "who came most?" one stage at a time, and look at the result before adding the next. That's how these lines get written in real life.

@walk sh grep 2026 visits.log | cut -d ' ' -f 2 | sort | uniq -c | sort -rn
The file has six lines: five from 2026 and one older.
== code
grep 2026 visits.log |
  cut -d ' ' -f 2 |
  sort |
  uniq -c |
  sort -rn
== step
| row Lines: 2025-12-30 ana | 2026-01-04 raj | 2026-01-09 ana | 2026-02-11 raj | 2026-03-02 raj | 2026-03-05 ana
This is the file, each box one line.
== step 1
| row Lines: 2026-01-04 raj | 2026-01-09 ana | 2026-02-11 raj | 2026-03-02 raj | 2026-03-05 ana
`grep 2026` keeps lines containing `2026`. The 2025 visit drops out.
== step 2
| row Lines: raj | ana | raj | raj | ana
`cut` splits each line at the space and keeps piece 2, the name.
== step 3
| row Lines: ana | ana | raj | raj | raj
`sort` puts equal names next to each other. This stage exists only for the next one.
== step 4
| row Lines: 2 ana | 3 raj
| ask: What would uniq -c have printed without the sort before it? :: four lines: 1 raj, 1 ana, 2 raj, 1 ana | two lines: 3 raj, 2 ana | five lines, one for each visit
Now every group is one line with its size in front.
== step 5
| row Lines: 3 raj | 2 ana
`sort -rn` compares the leading numbers, biggest first. Numbers need `-n` because, compared as plain text, `10` sorts before `9`.
@end

@why Why many small programs
Each of these tools was written without knowing what the others would do. They agree on one thing: text in, lines of text out. So any of them can follow any other, and you can answer questions their authors never thought of. The price is that they see only characters. `cut` doesn't know that a piece is a name, and a name with a space in it would be cut in two.
@end

@term Count the errors
`server.log` has one event per line. Find how many lines are errors, whatever their capitals, and save that number in `count.txt`.
== setup
write server.log "INFO start\nERROR disk full\nINFO retry\nerror timeout\nINFO ok\nError disk full\nINFO errors cleared"
== goals
count.txt holds the number of error lines :: file count.txt is 3
== solution
grep -i "^error" server.log
grep -i "^error" server.log | wc -l > count.txt
cat count.txt
== hint
Look at what `grep -i error server.log` picks before you count. Is every one of those an error?
== hint
The last line is information **about** errors. In a `grep` pattern, `^` means "at the start of the line".
== hint
`grep -i "^error" server.log | wc -l > count.txt`
== why
A plain search for `error` also catches `INFO errors cleared`, giving 4. Reading the matches before counting them is the habit: a count hides what was counted. `grep -ic "^error" server.log` gives the same number without `wc`.
@end

@term Who's causing the errors?
`access.log` has one request per line, a status code and a user. Status `500` means the server failed. Find the user with the most `500` lines and save that one line, count and name, in `worst.txt`.
== setup
write access.log "200 asha\n500 ben\n500 chen\n200 ben\n500 ben\n404 asha\n500 ben\n500 chen\n200 dev"
== goals
worst.txt exists :: file worst.txt
It names ben, with 3 errors :: file worst.txt has 3 ben
It's a single line :: not file worst.txt has chen
== solution
grep 500 access.log | cut -d ' ' -f 2 | sort | uniq -c | sort -rn | head -n 1 > worst.txt
== hint
Build it one stage at a time. Start with `grep 500 access.log`.
== hint
It's the chain from the walkthrough with one stage added at the end.
== hint
`head -n 1` keeps one line, and `> worst.txt` writes it to a file.
== why
`sort | uniq -c | sort -rn | head` ranks anything that repeats: users, addresses, error messages. It's worth knowing by heart.
@end

## Changing text in a stream

`sed` edits each line as it passes. The form you'll use is `sed 's/old/new/' file`: **s**ubstitute the first `old` on each line with `new`. A `g` at the end (`s/old/new/g`) replaces every one on the line. It prints the result and leaves the file alone. `sed -i` writes the change into the file.

(On a Mac, the built-in `sed` wants `-i ''` where Linux wants `-i`.)

@term Move to the new address
A shop has moved from `elm-street` to `oak-road`. Change the name in `contact.txt` itself. Preview before you change anything.
== setup
write contact.txt "shop: 4 elm-street\npost: 4 elm-street, back door (not elm-street car park)\nphone: 555 0101"
== goals
The first line has the new address :: file contact.txt has shop: 4 oak-road
Every mention on the second line changed too :: file contact.txt has not oak-road car park
The phone number survived :: file contact.txt has 555 0101
== solution
sed 's/elm-street/oak-road/g' contact.txt
sed -i 's/elm-street/oak-road/g' contact.txt
cat contact.txt
== hint
Run it without `-i` first and read what comes out.
== hint
The second line mentions the street twice. What does the `g` do?
== why
Without `g`, only the first match on each line changes. And the tempting `sed 's/...' contact.txt > contact.txt` destroys the file, as you're about to see.
@end

@quiz `names.txt` holds 50 names. In a real shell you run `sort names.txt > names.txt`. What's in the file afterwards?
+ Nothing | Right. The shell prepares the redirect **first**, which empties `names.txt`. Then `sort` starts and reads an empty file. Write to another file and rename it: `sort names.txt > sorted.txt && mv sorted.txt names.txt`.
- The 50 names, sorted | That's what it looks like it should do, but the file is emptied before `sort` reads it.
- The 50 names, unchanged | `>` acts on the file before the command runs, so it can't stay as it was.
@end

## Running the next command, or not

Every command ends with an **exit status**: 0 for success, another number for failure. In a real shell, `echo $?` prints the last one. `grep` uses it to say whether it found anything.

| Between two commands | The second one runs |
|---|---|
| `a ; b` | always |
| `a && b` | only if `a` succeeded |
| `a \|\| b` | only if `a` failed |

So `mkdir backup && cp notes.txt backup` doesn't try to copy into a folder that couldn't be made.

## Saving the line as a script

A **script** is a file of commands. The first line says which program should run it, and starts with `#!` (read as "shebang"):

```sh
#!/bin/sh
grep 500 access.log | cut -d ' ' -f 2 | sort | uniq -c | sort -rn
```

A new file isn't allowed to run until you say so. `chmod +x top.sh` marks it **executable**. Then `./top.sh` runs it. The `./` means "the file of that name right here".

@term Write your own script
`orders.txt` has one order per line: a table number and a dish. Write a script `popular.sh` that prints each dish with how many times it was ordered, most ordered first. Then make it executable and run it.
== setup
write orders.txt "4 soup\n2 pasta\n7 soup\n1 salad\n3 soup\n2 pasta"
== goals
The script starts with a shebang line :: file popular.sh has #!/bin/sh
It works from the orders file :: file popular.sh has orders.txt
You ran it as a script :: ran ./popular.sh
It counted the soup :: printed 3 soup
It counted the pasta :: printed 2 pasta
== solution
write popular.sh "#!/bin/sh\ncut -d ' ' -f 2 orders.txt | sort | uniq -c | sort -rn"
chmod +x popular.sh
./popular.sh
== hint
`code popular.sh` opens an editor. The first line is `#!/bin/sh`. Press Save when done.
== hint
The dish is piece 2 of each line. `cut` can read `orders.txt` directly, with no `grep` first.
== hint
After saving: `chmod +x popular.sh`, then `./popular.sh`. "Permission denied" means the `chmod` is missing.
== why
The script has the same words you'd type. It's worth a file once you'd want it again, or want someone else to check what you ran.
@end

A script can also repeat things. This one needs a real shell, because the practice terminal has no loops:

```sh
for f in *.txt; do
  cp "$f" "$f.bak"
done
```

`for` takes the names that `*.txt` matches, one at a time, and puts each into the **variable** `f`. `"$f"` means "the value of `f`". The quotes matter: without them, a file called `my notes.txt` would be split into two words.

@open A colleague leaves this in the team's notes. Explain what it prints, stage by stage, and name one way it could give a wrong answer. `grep -rh TODO src | sed 's/.*TODO(//' | cut -d ')' -f 1 | sort | uniq -c | sort -rn | head -n 3`. The comments in the code look like `# TODO(mina): tidy this`, and `-h` tells grep to leave out file names.
== model
`grep -rh TODO src` prints every line containing TODO from every file under `src`, without the file names. `sed` removes everything up to and including `TODO(`, so each line now starts with the person's name. `cut -d ')' -f 1` keeps what's before the closing bracket: the name. `sort` groups equal names, `uniq -c` counts each group, `sort -rn` puts the biggest count first and `head -n 3` keeps three. So it prints the three people with the most TODO comments, with their counts.

It goes wrong for lines that mention TODO without the brackets, such as `# TODO fix`: `sed` finds nothing to remove and the whole line is counted as a "name". `Mina` and `mina` would also be counted as two people.
== rubric
- Explains each stage's input and output in order
- Says the result is the three names with the most TODOs, with counts
- Says why `sort` is needed before `uniq -c`
- Names a real failure: a TODO with no brackets, different capitals, or the word appearing somewhere else
@end

@ask
? Do I need to remember all these options?
No. Remember what each command is for, and check options with `--help` or `man`. The ones you use weekly will stick.
? What does `2>&1` mean in commands I find online?
It sends the error stream to wherever normal output is going at that point. `cmd > all.txt 2>&1` puts both in one file.
? Why does my script work with `./` but not by name alone?
The shell looks for plain names in a set list of folders, and yours isn't in it. The next lesson explains that list.
@end

@card <code>&gt;</code> or <code>&gt;&gt;</code>? :: <code>&gt;</code> replaces the file, <code>&gt;&gt;</code> adds to the end.
@card Why does <code>sort</code> come before <code>uniq -c</code>? :: <code>uniq</code> only merges equal lines that are next to each other.
@card What happens with <code>sort file &gt; file</code>? :: The shell empties the file before <code>sort</code> reads it, so it ends up empty.
