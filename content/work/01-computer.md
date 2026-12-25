---
title: How a computer runs a program
goal: Explain what happens between opening a program and seeing a result.
min: 24
---
You've been typing for an hour in a notes program on a laptop. You haven't saved. The battery dies.

@quiz When you charge the laptop and switch it on, where is your hour of typing? Guess before reading on.
- On the laptop's disk, because everything on screen is stored there | What's on the screen and what's on the disk are two separate things. That gap is what this lesson is about.
+ Gone, unless the program had been putting copies on the disk by itself | Yes. What you type is first held somewhere that needs power. Only saving, by you or by the program, puts it somewhere that doesn't.
- In the battery, which holds it until it's charged again | A battery stores electricity and nothing else. It has no record of your words.
@end

Phones make this hard to see, because phone apps save for you all the time. Computers do the same things, and as someone who writes programs you have to know which is which.

## Three parts that do the work

A computer has many parts, and three of them matter here.

- The **processor** (CPU) carries out instructions. Each instruction is tiny: add two numbers, compare two numbers, copy a number from here to there, jump to another instruction. It does billions of them a second, one after another.
- **Memory** (RAM) holds what's being used right now: the running programs and what they're working on. It's very fast, and it forgets everything when the power goes off.
- **Storage** (a drive: SSD or hard disk) keeps **files**, which are named pieces of saved data, such as a photo or a document. It keeps them with the power off. It's much slower than memory.

A **program** is a list of instructions. An app is a program you use through a screen.

@rule Where things are
1. The processor can only run instructions that are in memory, and work on data that is in memory.
2. A program or a document on storage must therefore be **copied into memory** before anything can happen to it. This is loading, or opening.
3. Changes happen to the copy in memory. The file on storage stays as it was.
4. **Saving** copies from memory back to storage.
5. When the power goes off, or the program ends, its part of memory is given up. What was saved stays.
@end

@why Why two kinds of holding place
One kind that was fast, kept everything without power and was cheap would be better. Nobody can build that yet at the size we need. Fast memory costs much more for each byte and forgets. Storage is cheap and keeps things, and the processor would spend nearly all its time waiting if it worked from there.

So computers use both, and copy between them. The price is the thing you saw above: the newest version of your work can exist only in the copy that forgets.
@end

@sort Where does each thing live: in memory, or on storage?
== buckets
Memory
Storage
== items
1 A sentence you typed a moment ago and haven't saved | It exists only in the running program's copy, so it's in memory.
2 A photo you took last year | It has survived many restarts, so it was saved to storage.
2 A game that's installed and closed | Installing puts its files on storage. Nothing of it is in memory until you open it.
1 The score in a game you're playing | It changes many times a minute in the running game. It reaches storage only if the game saves it.
2 A document you saved and then closed | Saving copied it to storage. Closing gave up the copy in memory.
1 The page you're reading right now | Your browser loaded it into memory to show it. The original is on another computer.
== why
Ask one question: would it still be there after pulling the plug? If it would, it's on storage.
@end

## The operating system

You never hand instructions to the processor yourself. The **operating system** (Windows, macOS, Linux, Android, iOS) is the program that starts first and manages all the others.

When you double-click an icon, it loads that program from storage into memory and starts it. A running program is called a **process**. Each process gets a number, its **process id**, and its own private area of memory, so one program can't scribble over another's.

The operating system also shares the processor. There are far more processes than processors, so it gives each a very short turn and switches, fast enough that they seem to run at once. And it guards the files, the screen, the camera and the network: a process has to ask for them.

@order js These steps happen when you open a document and change it. Put them in order. The code prints one line for each step.
== lines
console.log("you double-click the document");
console.log("the system loads the editor into memory and starts it");
console.log("the editor copies the document into memory");
console.log("you type, changing the copy");
console.log("you save, writing the copy to storage");
== extra
console.log("the processor edits the file on the drive");
== output
you double-click the document
the system loads the editor into memory and starts it
the editor copies the document into memory
you type, changing the copy
you save, writing the copy to storage
== why
The editor has to be running before it can load anything. The processor never works on the drive directly, which is why the extra line has no place.
@end

## From your text to something that runs

Programmers don't write the processor's tiny instructions by hand. They write **source code**: plain text in a programming language. The processor can't run text, so something has to translate it.

- A **compiler** translates the whole program ahead of time into the processor's instructions and saves the result. You run the result. C works this way.
- An **interpreter** is a program that reads your program and carries it out, so it's needed every time you run it. Python works this way: it first turns your text into a compact in-between form, then runs that.

Many languages mix the two. JavaScript in your browser starts by interpreting, then compiles the busiest parts while the program runs.

Here are three lines of Python. A **variable** is a name for a value that's held in memory. `=` puts the value on the right under the name on the left, and `print(...)` shows something on the screen.

@walk py What happens when this runs
The file `shop.py` is on storage. You ask Python to run it.
== code
price = 4
total = price * 3
print(total)
== step
| row Memory: the Python interpreter | your three lines
The operating system starts a new process running Python. Python loads your file's text into that process's memory. Nothing in your program has happened yet.
== step 1
| price = 4
The first line runs. The value 4 is now in memory under the name `price`.
== step 2
| total = 12
| ask: What is held under total? :: 12 | price * 3 | 7
The right side is worked out first: `*` means multiply, so 4 times 3 is 12. The **result** is stored. `total` doesn't remember how it was made.
== step 3
| out: 12
`print` sends the value to the screen. This is the program's **output**.
== step
| row Memory:
| price gone
| total gone
There are no more lines, so the process **exits**. The operating system takes back its memory, and `price` and `total` no longer exist. The file `shop.py` is still on storage, unchanged, ready to run again.
@end

Data a program receives, such as what you type, is its **input**. Data it sends out is its **output**. When a process ends it leaves a number called an **exit status**: 0 means it finished properly, anything else means something went wrong.

## The computer does what the lines say

The processor has no idea what you're trying to achieve. It runs each instruction at the moment it reaches it, with the values that exist at that moment.

@predict py What does this print?
score = 10
best = score
score = 25
print(best)
print(score)
== options
10\n25
25\n25
10\n10
== output
10
25
== why
`best = score` copies the value that `score` has **right then**, which is 10. It doesn't make `best` follow `score` around. If you meant "best should always equal the score", the program doesn't know that, because no line says so.
== step 1
| score = 10
10 is stored under `score`.
== step 2
| best = 10
The right side is looked up now, giving 10, and stored under `best`.
== step 3
| score = 25
`score` gets a new value. No line has touched `best`.
== step 4
| out: 10
`best` still holds the copy made on line 2.
== step 5
| out: 25
`score` holds what line 3 gave it.
@end

## Everything is stored as numbers

Memory and storage hold only **bits**: each is 0 or 1. Eight bits make a **byte**, which can be any number from 0 to 255. Sizes are counted in bytes: a kilobyte (KB) is 1,000 bytes, a megabyte (MB) is 1,000 KB, a gigabyte (GB) is 1,000 MB. Some programs count in 1,024s, written KiB, MiB and GiB.

Text is stored as numbers too. An **encoding** is the agreed table that says which number means which character. The one used almost everywhere is **UTF-8**: an English letter takes one byte (`A` is 65), and other characters take two, three or four.

Python can show this. `len(x)` counts the items in `x`, and `word.encode("utf-8")` gives the bytes that would be stored for `word`. A dot followed by a name, like `.encode(...)`, asks the value on the left to do something.

@fill py The word has four characters. Fill the two blanks so the program prints how many characters it has, then how many bytes.
== code
word = "café"
print(len(word))
data = word.[[encode]]("utf-8")
print([[len]](data))
== output
4
5
== why
`c`, `a` and `f` take one byte each and `é` takes two. Characters and bytes are different counts, which is why a "20 character limit" and a "20 byte limit" aren't the same rule.
@end

@quiz You press the close button on a game's window, then turn the computer off and on. Which of these are still there? Choose all that apply.
+ The installed game | Installed files are on storage. Closing a window ends a process. It doesn't delete the program.
+ Progress the game had saved | Saving wrote it to storage.
- The exact position of your character, if the game never saved it | It was only in the process's memory, which was given up when the game closed.
- The game's process, with its process id | A process exists only while the program runs. Opening the game again makes a new one.
@end

@open A friend says: "I saved nothing, but I only closed the laptop lid and my document was still there. So you're wrong, memory doesn't need saving." Then their battery ran flat overnight and the document was gone. Explain both mornings to them, naming where the document was each time.
== model
Closing the lid usually puts the laptop to sleep. It isn't off: a little power keeps the memory alive, and the editor's process is paused, so when you open the lid everything is where it was. The document was still only in memory.

When the battery ran flat, the power to memory stopped, and everything in it was lost, including the running editor and the unsaved text. Storage doesn't need power, so the files that had been saved were still there. Saving is what moves your work from the place that forgets to the place that doesn't.
== rubric
- Says that sleep keeps memory powered, so nothing was lost or reloaded
- Says the unsaved document existed only in memory both times
- Says memory is cleared when power runs out and storage isn't
- Says what to do: save, or use an editor that saves automatically
@end

@deep Sleep, hibernation and programs that save by themselves
**Sleep** keeps memory powered and stops almost everything else. **Hibernation** writes the whole contents of memory to storage and then switches off, so it survives a flat battery. Many laptops move from sleep to hibernation when the battery gets very low, which is why your friend's story sometimes ends well.

Editors with automatic saving or recovery write copies to storage every so often without being asked. After a crash they can offer back what the last copy held. Anything typed since that copy is still lost.

When memory gets full, the operating system can move parts of it to storage for a while and bring them back when needed. That's called swapping, and it's why a computer with too many things open gets slow. It doesn't save your work: what was moved aside is thrown away at shutdown like the rest.
@end

@ask
? Does closing a window delete the program?
No. It usually ends the process or hides it. The program's files stay on storage until you uninstall it.
? My phone says it has 128 GB of memory. Is that RAM?
No. Shops often say "memory" for storage. A phone with 128 GB of storage might have 8 GB of RAM.
? Why does restarting a computer fix so many problems?
A running program can get into a confused state in memory: a wrong value, or a step that never finishes. Restarting throws all of memory away and loads fresh copies from storage.
? Do I need to understand the processor's instructions to program?
No. You write in a language and a compiler or interpreter produces them. Knowing that they're tiny and run strictly in order is enough to start.
@end

@card What happens to memory and storage when the power goes off? :: Memory loses everything. Storage keeps its files.
@card Why must a file be loaded before a program can change it? :: The processor works only on what's in memory. The change reaches storage when the program saves.
@card What is a process? :: A running program, with its own memory and a process id.
