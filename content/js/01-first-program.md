---
title: Your first program
goal: Run code, read what it shows and read an error message.
min: 24
---
A **program** is a list of instructions that a computer carries out, one after another, from the top. The instructions on this page are written in a language called **JavaScript**.

The instruction you'll use most is `console.log(...)`. It shows on the screen whatever you put between its round brackets. Here are two of them. Guess what appears before you run it.

@predict js What does this show?
console.log(2 + 3);
console.log("2 + 3");
== options
5\n5
5\n2 + 3
2 + 3\n2 + 3
2 + 3\n5
== output
5
2 + 3
== why
The quote marks make the whole difference. Without them, `2 + 3` is a sum, so JavaScript works it out and shows `5`. With them, `"2 + 3"` is **text**: five characters (counting the two spaces) that are shown exactly as written. The quotes mark where the text starts and ends, and they aren't part of it, so they don't appear.
@end

## One line at a time, from the top

Each line you just ran is a **statement**: one complete instruction that does something. A statement ends with a semicolon, `;`, much as a sentence ends with a full stop.

The computer finishes the first statement before it looks at the second. So what appears on the screen comes out in the same order as the lines. If you want something to show first, write it first.

JavaScript runs inside every web browser, in a panel of the developer tools called the **console**, which is where the name `console.log` comes from. It also runs outside the browser, using a program called Node. On this site you press **Run**, and what your program shows appears underneath.

@order js Build a program that greets a visitor, then tells them where to sit, then says goodbye
== lines
console.log("Welcome, Noor");
console.log("Your table is by the window");
console.log("Enjoy your meal");
== extra
console.log(Welcome, Noor);
== output
Welcome, Noor
Your table is by the window
Enjoy your meal
== why
The statements run from the top, so the order of the lines is the order on the screen. The line you didn't use has no quotes around its text. JavaScript would try to read `Welcome, Noor` as two names of things it knows, and it knows neither.
@end

## Values and expressions

A **value** is a piece of information a program works with. You've met two kinds. A **number** is written as it is, such as `42` or `3.5`. A **string**, the programming word for text, is written between quotes, such as `"hi"`.

An **expression** is any piece of code that produces a value. `2 + 3` is an expression that produces `5`. A value written on its own, such as `"hi"`, is also an expression, a very short one. In sums, `+` adds, `-` subtracts, `*` multiplies and `/` divides.

The difference between the two words matters. An expression **produces** a value. A statement **does** something. Expressions sit inside statements, and inside bigger expressions.

@rule How a console.log line is carried out
1. Every expression between the brackets is worked out, from left to right. As in school arithmetic, `*` and `/` are done before `+` and `-`, and brackets go first of all.
2. The resulting values are shown on one line, with one space between them.
3. Then, and only then, the next line starts.

Commas separate the values: `console.log("Row", 7)` shows `Row 7`.
@end

@walk js Three statements, step by step
Watch what is worked out and what is shown.
== code
console.log(2 + 3 * 1);
console.log("Total:", 2 + 3);
console.log("2", "+", 3);
== step 1
| expr: 2 + 3 * 1
The whole line is a statement. Inside its brackets is an expression, `2 + 3 * 1`, which has to be worked out before anything can be shown.
== step 1
| expr: 2 + «3»
`*` goes before `+`, so `3 * 1` is done first.
== step 1
| expr: «5»
| out: 5
The expression has produced the value `5`, and the statement shows it.
== step 2
| ask: What will line 2 show? :: Total: 5 | Total: 2 + 3 | "Total:" 5
| out: Total: 5
There are two expressions here, separated by a comma. `"Total:"` is already a value. `2 + 3` produces `5`. Both are shown on one line with a space between.
== step 3
| out: 2 + 3
Three values: the text `2`, the text `+` and the number `3`. Nothing is added, because the `+` is inside quotes. It's an ordinary character there.
@end

@code js Print a ticket
Show this ticket, three lines exactly:

```
Cinema Orion
Seat 14
Price 9
```

The seat is row 2 of a hall with 6 seats in each row, position 2. Let the program work out the `14` with the expression `2 * 6 + 2`.
== starter
console.log("Cinema Orion");
== solution
console.log("Cinema Orion");
console.log("Seat", 2 * 6 + 2);
console.log("Price", 9);
== tests
check("three lines, in order", out(), "Cinema Orion\nSeat 14\nPrice 9");
== wrong
console.log("Cinema Orion");
console.log("Seat 2 * 6 + 2");
console.log("Price 9");
== hint
Each line of the ticket is one `console.log` statement.
== hint
A sum inside quotes stays a sum on the screen. Close the quotes after `Seat`, add a comma, then write the expression.
== why
`console.log("Seat", 2 * 6 + 2);` gives the statement one string and one expression. The string is shown as it is, the expression is worked out, and a space goes between them.
@end

## Spelling counts, and notes to yourself

JavaScript tells capital letters and small letters apart. `console.log` works. `Console.log` and `console.Log` don't, because to JavaScript they're different names that nobody has defined. Inside quotes you can write anything you like.

A **comment** is text in your program that JavaScript skips. It's for people.

```js
// Everything after two slashes, to the end of the line, is skipped.
console.log("Open"); // It can follow a statement too.
/* This kind starts and ends with these marks,
   and can run over several lines. */
```

## Two ways a program can fail

Sooner or later you'll see a red **error message**. It has a name, such as `SyntaxError`, a sentence saying what went wrong, and usually a line number. Read all three before you change anything.

Before running your program, JavaScript reads the **whole** of it to make sure it's written correctly. The grammar of a language is called its **syntax**. If a bracket or a quote is missing anywhere, you get a `SyntaxError` and nothing runs, not even line 1.

If the grammar is fine, the program starts. A line can still ask for something impossible, such as using a name that doesn't exist. That's a **runtime error** ("runtime" means while the program is running). The lines above it have already run.

@rule What an error stops
| Kind | When it's found | What has already happened |
|---|---|---|
| Syntax error | while JavaScript reads the program, before it starts | nothing, no line has run |
| Runtime error | while a line is running | every line before it has run, and no line after it will |
@end

@walk text The same program with two different mistakes
== code
console.log("Kettle on");
console.log("Tea in pot";
console.log("Pour");
== step
| screen = empty
JavaScript reads all three lines first. On line 2 the closing bracket is missing, so the text doesn't follow the grammar.
== step 2
| screen = empty
| error = SyntaxError
Nothing is shown, and line 1 is perfectly good. The site says **JavaScript can't run this yet**.
== step 2
| error gone
| ask: Now the bracket is fixed, but line 2 says consol.log. What appears? :: Kettle on, then an error | only an error | all three lines
Imagine line 2 is now `consol.log("Tea in pot");`, with the `e` missing from `console`. Every bracket and quote matches, so the grammar is fine.
== step 1
| screen = Kettle on
The program starts, and line 1 runs.
== step 2
| screen = Kettle on
| error = ReferenceError
JavaScript looks for something called `consol` and finds nothing. The message is `consol is not defined`, the site says **It stopped with an error**, and line 3 never runs.
@end

@spot js This program shows nothing at all. Which line is to blame?
== code
console.log("Checking stock");  ~~ correct, and it still doesn't run, because of a mistake further down
console.log("Apples:", 12 + 30);  ~~ a comma between the text and the sum is right
console.log("Pears:, 8);  //!!
console.Log("Done");  ~~ a capital L is a mistake, but it would only show up once the program was running
== why
Line 3 has an opening quote with no closing one, so the comma, the 8 and the bracket are all swallowed into the text. That breaks the grammar, and a syntax error anywhere stops every line. Line 4 is wrong too. Once line 3 is fixed, the first three lines will run and line 4 will stop with a runtime error.
@end

@quiz What appears on the screen before this program stops?

```js
console.log("one");
console.log("two");
console.lg("three");
console.log("four");
```

- Nothing at all | That's what a syntax error does. Here every bracket and quote matches, so the program starts and runs until it reaches the bad line.
+ `one` and `two` | Right. Those two statements finished before line 3 asked for `console.lg`, which doesn't exist. Line 4 is never reached.
- `one`, `two` and `four` | JavaScript doesn't skip a failed line and carry on. A runtime error ends the program there.
- `one`, `two`, `three` and `four` | JavaScript doesn't guess that `lg` meant `log`. A name has to match letter for letter.
@end

@code js Repair the bill
This program has four mistakes. Fix them until it shows exactly these three lines:

```
Bill for table 4
Coffees: 8
Thank you
```

There are two people and each had four coffees. Keep the program working out the `8`. Run it after every fix and read what it says.
== starter
console.log("Bill for table 4";
Console.log("Thank you");
console.log("Coffees:", "2 * 4");
== solution
console.log("Bill for table 4");
console.log("Coffees:", 2 * 4);
console.log("Thank you");
== tests
check("the three lines, in this order", out(), "Bill for table 4\nCoffees: 8\nThank you");
== wrong
console.log("Bill for table 4");
console.log("Coffees:", "2 * 4");
console.log("Thank you");
== wrong
console.log("Bill for table 4");
console.log("Thank you");
console.log("Coffees:", 2 * 4);
== hint
Start with the error message. A syntax error hides everything else, so fix that one first.
== hint
An error message only finds mistakes that break the grammar or stop the program. Two of these mistakes do neither. Compare what's on the screen with what you wanted.
== why
The mistakes were a missing bracket (syntax error), `Console` with a capital (runtime error), a sum inside quotes and two lines in the wrong order. The last two give no error at all, because the program is legal JavaScript that does something you didn't mean. You find those by checking the output yourself.
@end

@why Why JavaScript looks like this
In 1995 the company Netscape wanted a small language that people could write a few lines of directly inside a web page. Brendan Eich built the first prototype in ten days that May. His managers required it to look like Java, a popular and much larger language at the time.

That's where the round brackets, the curly brackets you'll meet later and the semicolons come from. The strictness about spelling means a name has exactly one meaning, at the price of an error for one wrong capital.
@end

@deep Are the semicolons needed?
JavaScript adds missing semicolons for you in many places. The feature is called automatic semicolon insertion. It doesn't add one at every line end: if the next line could be read as a continuation, it's joined on.

```js
console.log("a")
(2 + 3) * 2
```

The second line starts with a bracket, so JavaScript reads `console.log("a")(2 + 3) * 2`. It shows `a` and then stops with a `TypeError`. A line starting with `[` can be joined in the same way.

The opposite trap is a semicolon added where you didn't want one. `return` is the word a function uses to hand back a value (you'll learn it with functions). If the value is written on the line below `return`, a semicolon is slipped in after `return` and the value is lost.

This course writes every semicolon, so you don't have to remember where JavaScript would have put them.
@end

@ask
? Do I need to memorise error messages?
No. Read the name, the sentence and the line number. After a few weeks you'll recognise the common ones. The exact wording differs a little from one browser to another.
? The error says line 3, but line 3 looks fine. Why?
JavaScript reports the place where it got stuck, which can be after the place where you slipped. A missing bracket or quote is often noticed later, so look at the line above too.
? Can I use single quotes?
Yes. `'hi'` and `"hi"` are the same string. Start and end with the same kind.
@end

@card What is the difference between a statement and an expression? :: An expression produces a value. A statement is a complete instruction that does something, and it can contain expressions.
@card How much of a program runs if it has a syntax error on its last line? :: None of it. The whole program is read before the first line runs.
@card What does <code>console.log("2 + 3")</code> show? :: <code>2 + 3</code>. Inside quotes it's text, so nothing is added up.
