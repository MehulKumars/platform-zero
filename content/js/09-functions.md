---
title: Functions
goal: Write your own instructions, give them values and use them again and again.
min: 15
v: 2
---
A vet's receptionist gets asked for the opening hours all day, and always answers with the same two lines. In a program, you can write those lines once, give them a name, and then use the name.

@see js Two lines with a name, used twice
function showHours() {
  console.log("Riverside Vets");
  console.log("Open 9 to 6");
}

showHours();
showHours();
== output
Riverside Vets
Open 9 to 6
Riverside Vets
Open 9 to 6
@end

@pic Written once, used from two places
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="30" width="150" height="40" rx="8"/>
  <text class="code" x="85" y="56">showHours();</text>
  <rect class="box" x="10" y="100" width="150" height="40" rx="8"/>
  <text class="code" x="85" y="126">showHours();</text>
  <rect class="main" x="240" y="10" width="210" height="150" rx="8"/>
  <text class="code" x="345" y="38">showHours</text>
  <rect class="box" x="260" y="56" width="170" height="84" rx="8"/>
  <text x="345" y="92">Riverside Vets</text>
  <text x="345" y="118">Open 9 to 6</text>
  <path class="open" d="M160 50L231.3 69.6"/>
  <path class="solid" d="M240 72L229.7 75.4L232.9 63.8z"/>
  <path class="open" d="M160 120L231.3 100.4"/>
  <path class="solid" d="M240 98L232.9 106.2L229.7 94.6z"/>
</svg>
== alt
Two lines that say showHours each point to one box, which holds the two lines of the function.
@end

`showHours` is a **function**. You made it yourself, and it does what the lines between its braces say.

@quiz The clinic now closes at 7. In how many places do you change the program?
+ One, inside the braces | Right. Every use of `showHours` runs those lines, so they all show the new time.
- Two, once for each `showHours();` | Those lines only say "do it now". The time isn't written there.
- Four, one for each line on the screen | The screen shows the text twice, but it's written once.
@end

@word function, functions :: Instructions with a name, which you can run whenever you want, such as `showHours`.

## Make it, then use it

There are two separate things here. First you **define** the function: you write down what it does. Later you **call** it: you tell the computer to do it now.

@anatomy js Defining, then calling
function showHours() {
  console.log("Open 9 to 6");
}
showHours();
== part function :: Start | Says "here comes a new function".
== part showHours :: Name | You choose it, like the name of a variable.
== part () :: Brackets | Every function has them. Here they're empty.
== part { :: Block | The lines up to `}` are what the function does.
== part showHours(); :: Call | The name with brackets runs those lines.
@end

@predict js The last line was forgotten. What does this show?
function showWarning() {
  console.log("Dog in the waiting room");
}
console.log("Good morning");
== options
Good morning
Dog in the waiting room\nGood morning
Good morning\nDog in the waiting room
== output
Good morning
== why
Defining a function runs nothing. The warning would only show if a line said `showWarning();`.
@end

@word ~define, defines, defining :: To write down what a function does, starting with `function`. Nothing runs yet.
@word ~call, calls, calling :: To run a function, by writing its name and brackets, as in `showHours();`.

## Where the computer goes

A call sends the computer into the function. When the block is finished, it comes back to where it was and carries on.

@walk js Into the function and back
== code
function thank() {
  console.log("Thank you");
}
console.log("Paid");
thank();
console.log("Next, please");
== step 1
The function is defined. The computer remembers it and skips over the block.
== step 4
| out: Paid
The first line that does something.
== step 5
A call. The computer remembers this spot and jumps to `thank`.
== step 2
| ask: Which line runs after this one? :: The one below thank(); | The one that shows "Paid" | The function line again
| out: Thank you
Inside the function now.
== step 5
The block is finished, so the computer is back at the call.
== step 6
| out: Next, please
It carries on as usual.
@end

@order js Make this show Welcome, then Take a seat, then Nurse called
== lines
function greet() {
  console.log("Welcome");
  console.log("Take a seat");
}
greet();
console.log("Nurse called");
== extra
greet;
== output
Welcome
Take a seat
Nurse called
== why
The two lines of the greeting belong inside the braces. `greet();` runs them. `greet;` without brackets only names the function and runs nothing.
@end

## Give it a value

The clinic sends reminders. The words are always the same, and only the pet's name changes. Put a name in the function's brackets, and you can hand over a different value in each call.

### Watch the value arrive

@walk js One reminder, two pets
== code
function remind(pet) {
  console.log(`${pet} is due for a check-up`);
}
remind("Biscuit");
remind("Mango");
== step 4
The call hands over the text `"Biscuit"`.
== step 1
| pet = "Biscuit"
Inside the function, `pet` now holds it.
== step 2
| out: Biscuit is due for a check-up
The block uses `pet` like any other variable.
== step 5
| pet gone
The first call is over, and its `pet` is gone. The second call hands over `"Mango"`.
== step 1
| pet = "Mango"
A fresh `pet` for this call.
== step 2
| ask: What shows now? :: Mango is due for a check-up | Biscuit is due for a check-up | pet is due for a check-up
| out: Mango is due for a check-up
Same line, different value.
@end

### Parameter and argument

@pic A value goes in
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="30" width="130" height="46" rx="8"/>
  <text class="code" x="75" y="59">"Biscuit"</text>
  <text class="soft" x="75" y="100">argument</text>
  <path class="open" d="M140 53H171"/>
  <path class="solid" d="M171 47l9 6-9 6z"/>
  <rect class="main" x="180" y="10" width="270" height="110" rx="8"/>
  <text class="code" x="315" y="36">remind</text>
  <rect class="mark" x="195" y="48" width="80" height="40" rx="8"/>
  <text class="code" x="235" y="74">pet</text>
  <text class="soft" x="235" y="106">parameter</text>
  <path class="open" d="M275 68H301"/>
  <path class="solid" d="M301 62l9 6-9 6z"/>
  <text x="375" y="66">shows the</text>
  <text x="375" y="86">reminder</text>
</svg>
== alt
The text Biscuit goes into the function remind, where the name pet holds it. The text is the argument and pet is the parameter.
@end

The name in the definition, `pet`, is a **parameter**. The value in a call, `"Biscuit"`, is an **argument**. A parameter only works between its function's braces.

@word parameter, parameters :: A name in a function's brackets that receives a value, such as `pet` in `function remind(pet)`.
@word ~argument, arguments :: A value you hand over in a call, such as `"Biscuit"` in `remind("Biscuit")`.

### Your turn

@code js Say who's ready
Write a function `ready(pet)` that shows a line such as `Biscuit can go home`. Then call it for Biscuit and for Pepper, in that order.
== starter

== solution
function ready(pet) {
  console.log(`${pet} can go home`);
}
ready("Biscuit");
ready("Pepper");
== tests
check("Biscuit's line, then Pepper's", out(), "Biscuit can go home\nPepper can go home");
const before = out().length;
ready("Noodle");
check("ready works for any name", out().slice(before).trim(), "Noodle can go home");
== wrong
console.log("Biscuit can go home");
console.log("Pepper can go home");
== wrong
function ready(pet) {
  console.log("Biscuit can go home");
}
ready("Biscuit");
ready("Pepper");
== hint
Start with `function ready(pet) {` and close it with `}`. The line that shows the text goes in between.
== hint
Inside, use a template literal: `${pet} can go home` between backticks. Then write the two calls below the closing brace.
== why
You wrote the sentence once. Each call filled in the name.
@end

## More than one value

A function can have several parameters, with commas between them. The arguments are handed over in order: first to first, second to second.

@see js A booking takes a pet and a day
function book(pet, day) {
  console.log(`${pet}: see you on ${day}`);
}
book("Mango", "Tuesday");
== output
Mango: see you on Tuesday
@end

@pic Matched by position
<svg viewBox="0 0 460 182">
  <text class="code" x="170" y="22">book("Mango", "Tuesday");</text>
  <rect class="box" x="40" y="40" width="120" height="40" rx="8"/>
  <text class="code" x="100" y="66">"Mango"</text>
  <rect class="box" x="200" y="40" width="120" height="40" rx="8"/>
  <text class="code" x="260" y="66">"Tuesday"</text>
  <path class="open" d="M100 80V121"/>
  <path class="solid" d="M94 121h12l-6 9z"/>
  <path class="open" d="M260 80V121"/>
  <path class="solid" d="M254 121h12l-6 9z"/>
  <rect class="mark" x="40" y="130" width="120" height="40" rx="8"/>
  <text class="code" x="100" y="156">pet</text>
  <rect class="mark" x="200" y="130" width="120" height="40" rx="8"/>
  <text class="code" x="260" y="156">day</text>
  <text class="soft" x="390" y="66">1st, 2nd</text>
  <text class="soft" x="390" y="156">1st, 2nd</text>
</svg>
== alt
The first argument, Mango, goes into the first parameter, pet. The second, Tuesday, goes into the second, day.
@end

@spot js The slip should read "Pepper: 2 tablets a day". It reads "2: Pepper tablets a day". Which line is wrong?
== code
function label(pet, tablets) {  ~~ two parameters, the pet first
  console.log(`${pet}: ${tablets} tablets a day`);  ~~ the sentence uses each one in the right place
}
label(2, "Pepper");  //!!
== why
Arguments go by position. `2` came first, so `pet` received it. The call should be `label("Pepper", 2);`. There's no error message for this, so compare what shows with what you meant.
@end

## On your own

@pic The two slips you are after
<svg viewBox="0 0 460 148">
  <rect class="box" x="10" y="30" width="210" height="84" rx="8"/>
  <text x="115" y="66">Biscuit: 20 minutes</text>
  <text class="soft" x="115" y="136">20 minutes</text>
  <rect class="mark" x="240" y="30" width="210" height="84" rx="8"/>
  <text x="345" y="66">Mango: 45 minutes</text>
  <text x="345" y="92">Please arrive early</text>
  <text class="soft" x="345" y="136">longer than 30</text>
</svg>
== alt
The slip for 20 minutes has one line. The slip for 45 minutes has a second line asking to arrive early.
@end

@code js Appointment slips
Write a function `slip(pet, minutes)`. It shows one line, such as `Biscuit: 20 minutes`. When the appointment is longer than 30 minutes, it shows a second line, `Please arrive early`.

Then call it for Biscuit with 20 minutes and for Mango with 45.
== starter

== solution
function slip(pet, minutes) {
  console.log(`${pet}: ${minutes} minutes`);
  if (minutes > 30) {
    console.log("Please arrive early");
  }
}
slip("Biscuit", 20);
slip("Mango", 45);
== tests
check("the slips for Biscuit and Mango", out(), "Biscuit: 20 minutes\nMango: 45 minutes\nPlease arrive early");
let before = out().length;
slip("Noodle", 30);
check("30 minutes is not longer than 30", out().slice(before).trim(), "Noodle: 30 minutes");
before = out().length;
slip("Olive", 31);
check("31 minutes gets the second line", out().slice(before).trim(), "Olive: 31 minutes\nPlease arrive early");
== wrong
function slip(pet, minutes) {
  console.log(`${pet}: ${minutes} minutes`);
  console.log("Please arrive early");
}
slip("Biscuit", 20);
slip("Mango", 45);
== wrong
function slip(pet, minutes) {
  console.log(`${pet}: ${minutes} minutes`);
  if (minutes >= 30) {
    console.log("Please arrive early");
  }
}
slip("Biscuit", 20);
slip("Mango", 45);
== hint
Two parameters in the brackets, with a comma between them. Get the first line working before the `if`.
== hint
The `if` goes inside the function's braces, below the first `console.log`.
== why
One function holds the sentence and the rule. If the clinic changes either, you change it in one place.
@end

@ask
? Why not copy and paste the lines instead?
Copies drift apart. Someone changes three of them and misses the fourth. With a function there's one place to fix, and its name tells the reader what the lines are for.
? Is console.log a function too?
Yes. It's one that comes with JavaScript. `console.log("Hi")` is a call, and the text is its argument. `Number("12")` is a call as well.
? Can one function call another?
Yes. A call inside a block works like any other call, and afterwards the computer comes back to that line.
@end

@card What runs when you define a function? :: Nothing. The lines run when the function is called.
@card What's the difference between a parameter and an argument? :: The parameter is the name in the definition. The argument is the value handed over in a call.
@card In <code>label(2, "Pepper")</code>, which parameter gets <code>2</code>? :: The first one. Arguments are handed over in order.
