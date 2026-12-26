---
title: Your first program
goal: Write a few instructions, run them, and find a mistake with the error message.
min: 14
v: 2
---
A program is a list of instructions for a computer. The computer does the first one, then the second, and so on down the list. That's all it is.

The instructions here are written in **JavaScript**, the language that runs inside every web browser. Here's a program with two of them, and what it shows when it runs.

@see js Two instructions
console.log("Good morning");
console.log("The kitchen is open");
== output
Good morning
The kitchen is open
@end

`console.log` means "show this". What it should show goes between the round brackets.

@quiz If you swap the two lines, what changes?
+ "The kitchen is open" comes out first | Right. The computer starts at the top and takes the lines as they come.
- Nothing, it knows which one belongs first | It doesn't read the meaning. It only follows the order you wrote.
- It shows an error | Both lines are still correct instructions. They run in a different order.

@end

## Write a line yourself

Every line you write between the first and the last changes what the program shows.

@code js Say who's cooking
Add a third line, so that the program shows these three:

```
Good morning
The kitchen is open
Amara is cooking today
```
== starter
console.log("Good morning");
console.log("The kitchen is open");
== solution
console.log("Good morning");
console.log("The kitchen is open");
console.log("Amara is cooking today");
== tests
check("all three lines", out(), "Good morning\nThe kitchen is open\nAmara is cooking today");
== wrong
console.log("Amara is cooking today");
console.log("Good morning");
console.log("The kitchen is open");
== wrong
console.log("Good morning");
console.log("The kitchen is open Amara is cooking today");
== hint
Copy the second line, put it under itself, and change the words between the quotes.
== hint
`console.log("Amara is cooking today");`
== why
One instruction, one line on the screen. Longer programs are built the same way, with more kinds of instructions.
@end

## What each mark is for

Nothing in that line is decoration. The computer needs every character.

@anatomy js One instruction
console.log("Good morning");
== part console.log :: What to do | Show something. The dot belongs to the name.
== part ( :: Start | What to show starts here,
== part "Good morning" :: The text | Quotes on both sides say that this is text. They don't show up on the screen.
== part ) :: End | and ends here.
== part ; :: Finished | The instruction is complete, like the full stop of a sentence.
@end

@word console :: The place where a program shows its messages. In a browser it's part of the tools for developers. Here it's the box under your code.
@word string, strings :: A piece of text in a program, written between quotes, such as `"Good morning"`.

@spot js One of these lines won't work. Which one?
== code
console.log("Table 4");  ~~ a name, a bracket, text in quotes, a bracket and a semicolon, so it's complete
console.log("Two soups);  //!!
console.log("One coffee");  ~~ this line is complete as well
== why
The text on line 2 starts with a quote and never ends with one. The computer keeps reading `Two soups);` as text and can't find where it stops.
@end

## Let it do the sums

Text goes in quotes. Numbers don't. Without quotes, JavaScript works things out before it shows them.

@see js With quotes and without
console.log("4 * 3");
console.log(4 * 3);
console.log("Eggs:", 4 * 3);
== output
4 * 3
12
Eggs: 12
@end

`*` multiplies and `/` divides, with `+` and `-` as you know them. The last line shows two things. Put a comma between them, and they come out on one line with a space in the middle.

@predict js What does this show?
console.log("Tables:", 5 + 2);
console.log("5 + 2");
== options
Tables: 7\n5 + 2
Tables: 5 + 2\n7
Tables: 7\n7
== output
Tables: 7
5 + 2
== why
On the first line, `5 + 2` stands outside the quotes, so it's worked out. On the second line everything is inside the quotes, so it's text and shows up exactly as it's written.
@end

## Read the red text

Everyone who programs gets errors, all day long. An error message is the computer telling you where it got stuck. It has a line number and a reason, so read it before you change anything.

@anatomy text An error message, taken apart
ReferenceError: consol is not defined
== part ReferenceError :: What kind | A name was used that doesn't exist.
== part consol :: Which name | The one it stumbled over. Look at the spelling.
== part is not defined :: What's wrong | Nobody has said what this name means.
@end

@code js Three small mistakes
This should show:

```
Order for table 4
Coffees: 6
Thank you
```

Run it, read the message, fix that one thing, and run it again. Do that until all three lines are right.
== starter
console.log("Order for table 4";
console.log("Coffees:", "3 * 2");
consol.log("Thank you");
== solution
console.log("Order for table 4");
console.log("Coffees:", 3 * 2);
console.log("Thank you");
== tests
check("the three lines, in this order", out(), "Order for table 4\nCoffees: 6\nThank you");
== wrong
console.log("Order for table 4");
console.log("Coffees:", "3 * 2");
console.log("Thank you");
== hint
The first message is about line 1. Count the brackets there: every `(` needs a `)`.
== hint
`consol is not defined` means that JavaScript knows nothing with that name. Look at how it's spelled.
== hint
The last mistake gives no message, because the line is allowed. It just isn't what you meant. Should `3 * 2` be text?
== why
Two of these mistakes stopped the program, and the computer told you so. The third one didn't stop anything. Only you could see it, by comparing what came out with what you wanted. You'll meet both kinds every day.
@end

## A receipt, from nothing

@code js Print the receipt
Show these four lines. Let the program work out the total: three teas at 2 each, and one cake at 4.

```
Café Marlow
3 teas
1 cake
Total: 10
```
== starter

== solution
console.log("Café Marlow");
console.log("3 teas");
console.log("1 cake");
console.log("Total:", 3 * 2 + 4);
== tests
check("the four lines", out(), "Café Marlow\n3 teas\n1 cake\nTotal: 10");
== wrong
console.log("Café Marlow");
console.log("3 teas");
console.log("1 cake");
console.log("Total: 3 * 2 + 4");
== hint
Four lines on the screen, so four times `console.log`.
== hint
For the last line, put the text and the sum side by side with a comma: `console.log("Total:", ...)`
== why
`3 * 2 + 4` is worked out the way you learned at school: first the multiplication, then the addition.
@end

@ask
? Do I need to install something to use JavaScript?
No. Every browser runs it, and this page does too. Later you'll also run it on your own computer, outside the browser.
? Is JavaScript the same as Java?
No, they're two different languages. JavaScript got its name in 1995, when Java was new and everybody was talking about it.
? What if I leave out the semicolon?
Most of the time it still works, because JavaScript puts it in for you. There are a few cases where it guesses wrong, so we write them.
@end

@card What do the quotes in <code>console.log("4 * 3")</code> change? :: They make it text, so it's shown as it is. Without them, JavaScript works out the sum and shows 12.
@card What does <code>consol is not defined</code> tell you? :: JavaScript knows nothing with that name. Usually it's a spelling mistake.
@card A program runs without an error. Is it right? :: Not necessarily. It did what you wrote, which may not be what you meant. Compare what it shows with what you wanted.
