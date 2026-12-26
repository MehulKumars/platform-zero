---
title: Lists
goal: Keep many values under one name, and read, change and go through them.
min: 15
v: 2
---
A running club meets on Sunday mornings, and someone has to keep track of who's coming. You could make `runner1`, `runner2`, `runner3`, and then run out when a fourth person turns up. Better to keep all the names in one list.

@see js Three names, one variable
const runners = ["Ines", "Kofi", "Mei"];
console.log(runners);
== output
[ "Ines", "Kofi", "Mei" ]
@end

A list like this is called an **array**. It's written with square brackets `[ ]`, and the values have commas between them.

@code js Add a runner
Diego is coming too. Put him at the end of the list, so that the program shows four names.
== starter
const runners = ["Ines", "Kofi", "Mei"];
console.log(runners);
== solution
const runners = ["Ines", "Kofi", "Mei", "Diego"];
console.log(runners);
== tests
check("the four names, with Diego last", runners, ["Ines", "Kofi", "Mei", "Diego"]);
== wrong
const runners = ["Diego", "Ines", "Kofi", "Mei"];
console.log(runners);
== wrong
const runners = ["Ines", "Kofi", "Mei, Diego"];
console.log(runners);
== hint
It goes inside the square brackets, after `"Mei"`.
== hint
You need a comma, then the name in quotes: `, "Diego"`.
== why
Each value is text of its own, with its own quotes, and a comma separates it from the next.
@end

@word array, arrays :: A list of values in order, written in square brackets, such as `["Ines", "Kofi"]`.

## Counting starts at 0

Each value in an array has a place number, called its **index**. The first one is 0. To read a value, write the array's name and the index in square brackets.

@anatomy js Reading one value
const runners = ["Ines", "Kofi", "Mei"];
console.log(runners[1]);
== part "Ines" :: Index 0 | The first value.
== part "Kofi" :: Index 1 | The second value.
== part "Mei" :: Index 2 | The third value.
== part runners[1] :: Read | "The value in `runners` at index 1", which is `"Kofi"`.
@end

@predict js What shows?
const runners = ["Ines", "Kofi", "Mei"];
console.log(runners[0]);
console.log(runners[2]);
console.log(runners[3]);
== options
Ines\nMei\nundefined
Kofi\nMei\nundefined
Ines\nMei\nIt stops with an error
== output
Ines
Mei
undefined
== why
The indexes are 0, 1 and 2. There's nothing at 3, and asking gives `undefined`. No error tells you that you went too far.
@end

@pic Numbered places
<svg viewBox="0 0 460 136">
  <rect class="box" x="40" y="30" width="100" height="48" rx="4"/>
  <text x="90" y="60">"Ines"</text>
  <text class="big" x="90" y="102">0</text>
  <rect class="box" x="144" y="30" width="100" height="48" rx="4"/>
  <text x="194" y="60">"Kofi"</text>
  <text class="big" x="194" y="102">1</text>
  <rect class="box" x="248" y="30" width="100" height="48" rx="4"/>
  <text x="298" y="60">"Mei"</text>
  <text class="big" x="298" y="102">2</text>
  <rect class="dash" x="352" y="30" width="100" height="48" rx="4"/>
  <text x="402" y="60">undefined</text>
  <text class="big" x="402" y="102">3</text>
  <text class="code" x="196" y="22">runners</text>
  <text class="soft" x="402" y="124">nothing here</text>
  <text class="soft" x="196" y="124">index</text>
</svg>
== alt
Three boxes hold Ines, Kofi and Mei, numbered 0, 1 and 2. A dashed box numbered 3 holds nothing.
@end

@word ~index, indexes :: The place number of a value in an array. The first place is 0.

## How long is it?

`.length` tells you how many values an array holds. The last index is always one less than that, because counting starts at 0.

@see js The last name, however long the list is
const runners = ["Ines", "Kofi", "Mei"];
console.log(runners.length);
console.log(runners[runners.length - 1]);
== output
3
Mei
@end

@pic Three values, indexes up to 2
<svg viewBox="0 0 460 140">
  <rect class="box" x="76" y="30" width="100" height="48" rx="4"/>
  <text x="126" y="60">"Ines"</text>
  <text class="big" x="126" y="102">0</text>
  <rect class="box" x="180" y="30" width="100" height="48" rx="4"/>
  <text x="230" y="60">"Kofi"</text>
  <text class="big" x="230" y="102">1</text>
  <rect class="mark" x="284" y="30" width="100" height="48" rx="4"/>
  <text x="334" y="60">"Mei"</text>
  <text class="big" x="334" y="102">2</text>
  <text x="230" y="20">length is 3</text>
  <text class="soft" x="230" y="128">last index is 2, one less</text>
</svg>
== alt
Three boxes numbered 0, 1 and 2. The length is 3 and the last index is 2.
@end

The part in the square brackets is worked out first. `runners.length - 1` is 2, so that line reads `runners[2]`.

@code js The last to sign up
Show how many people are on the list, and then who signed up last. It has to keep working when more names are added, so don't type 4 or 3.

```
4 runners
Last: Diego
```
== starter
const runners = ["Ines", "Kofi", "Mei", "Diego"];

== solution
const runners = ["Ines", "Kofi", "Mei", "Diego"];
console.log(`${runners.length} runners`);
console.log(`Last: ${runners[runners.length - 1]}`);
== tests
const run = (list) => { const lines = []; new Function("console", src.replace(/\[\s*"Ines"[^\]]*\]/, JSON.stringify(list)))({ log: (...a) => lines.push(a.join(" ")) }); return lines.join("\n"); };
check("the two lines for this list", out(), "4 runners\nLast: Diego");
check("it still works with a longer list", run(["Ines", "Kofi", "Mei", "Diego", "Yara", "Sam"]), "6 runners\nLast: Sam");
== wrong
const runners = ["Ines", "Kofi", "Mei", "Diego"];
console.log("4 runners");
console.log("Last: Diego");
== wrong
const runners = ["Ines", "Kofi", "Mei", "Diego"];
console.log(`${runners.length} runners`);
console.log(`Last: ${runners[3]}`);
== hint
`runners.length` is the number for the first line.
== hint
The last index is `runners.length - 1`. Put that inside the square brackets.
== why
`runners[runners.length]` would be one step past the end and show `undefined`.
@end

## Changing the list

You can replace a value by giving its index a new one. To add to the end, use `.push()`.

@walk js Kofi can't come, Yara can
== code
const runners = ["Ines", "Kofi"];
runners[1] = "Sam";
runners.push("Yara");
console.log(runners.length);
== step 1
| row runners: "Ines" | "Kofi"
Two names, at index 0 and index 1.
== step 2
| row runners: "Ines" | "Sam"
Index 1 gets a new value. `"Kofi"` is gone.
== step 3
| row runners: "Ines" | "Sam" | "Yara"
`push` puts `"Yara"` after the last one.
== step 4
| ask: What shows? :: 3 | 2 | 4
| out: 3
The array is one longer than before.
@end

### What a method is

@pic One more box at the end
<svg viewBox="0 0 460 182">
  <text class="start soft" x="10" y="22">before</text>
  <rect class="box" x="10" y="32" width="100" height="48" rx="4"/>
  <text x="60" y="62">"Ines"</text>
  <rect class="box" x="114" y="32" width="100" height="48" rx="4"/>
  <text x="164" y="62">"Sam"</text>
  <text class="start soft" x="10" y="112">after push("Yara")</text>
  <rect class="box" x="10" y="122" width="100" height="48" rx="4"/>
  <text x="60" y="152">"Ines"</text>
  <rect class="box" x="114" y="122" width="100" height="48" rx="4"/>
  <text x="164" y="152">"Sam"</text>
  <rect class="good" x="218" y="122" width="100" height="48" rx="4"/>
  <text x="268" y="152">"Yara"</text>
</svg>
== alt
Before, the array holds Ines and Sam. After push, it holds Ines, Sam and Yara.
@end

`push` is a **method**: a function that belongs to a value, called with a dot.

### Changing an array made with const

The array changed although it was made with `const`. `const` stops the name `runners` from being given a different value. What's inside the array can still change.

@word ~method, methods :: A function that belongs to a value and is called with a dot, such as `runners.push("Yara")`.

@spot js Mei should be added at the end, but she takes someone's place. Which line is wrong?
== code
const runners = ["Ines", "Sam", "Yara"];  ~~ the list as it stands
runners[2] = "Mei";  //!!
console.log(runners);  ~~ it only shows what's there
== why
Index 2 is taken by Yara, so this line replaces her. To add to the end, write `runners.push("Mei");`.
@end

## One at a time with for...of

To do something with every value, use `for` with `of`. Each round takes the next value from the array and gives it a name you choose.

@pic for...of hands out the values in order
<svg viewBox="0 0 460 188">
  <rect class="box" x="76" y="30" width="100" height="48" rx="4"/>
  <text x="126" y="60">"Ines"</text>
  <rect class="box" x="180" y="30" width="100" height="48" rx="4"/>
  <text x="230" y="60">"Kofi"</text>
  <rect class="box" x="284" y="30" width="100" height="48" rx="4"/>
  <text x="334" y="60">"Mei"</text>
  <path class="open" d="M126 90L192.1 125.7"/>
  <path class="solid" d="M200 130L189.2 131.0L194.9 120.4z"/>
  <path class="open" d="M230 90V121"/>
  <path class="solid" d="M224 121h12l-6 9z"/>
  <path class="open" d="M334 90L267.9 125.7"/>
  <path class="solid" d="M260 130L265.1 120.4L270.8 131.0z"/>
  <rect class="main" x="150" y="130" width="160" height="46" rx="8"/>
  <text class="code" x="230" y="159">name</text>
  <text class="soft" x="230" y="20">one value in each round</text>
</svg>
== alt
The three values of the array go into the name, one for each round.
@end

@walk js A greeting for everyone
== code
const runners = ["Ines", "Sam"];
for (const name of runners) {
  console.log(`Morning, ${name}`);
}
console.log("Off we go");
== step 1
| row runners: "Ines" | "Sam"
The list.
== step 2
| name = "Ines"
The first round. `name` holds the first value.
== step 3
| out: Morning, Ines
The block runs.
== step 2
| name = "Sam"
The next round, the next value. No counter and no index.
== step 3
| out: Morning, Sam
The block again.
== step 2
| ask: The list has no more values. What happens? :: The loop ends | It starts again with Ines | name becomes undefined and it runs once more
| name gone
The loop is over.
== step 5
| out: Off we go
On with the rest of the program.
@end

@code js Add up the distances
These are one runner's distances this month, in kilometres. Use `for...of` to add them up, and show `Total: 30 km`.
== starter
const distances = [5, 8, 7, 10];
let total = 0;

== solution
const distances = [5, 8, 7, 10];
let total = 0;
for (const km of distances) {
  total = total + km;
}
console.log(`Total: ${total} km`);
== tests
const run = (list) => { const lines = []; new Function("console", src.replace(/\[\s*5\s*,[^\]]*\]/, JSON.stringify(list)))({ log: (...a) => lines.push(a.join(" ")) }); return lines.join("\n"); };
check("the total for this month", out(), "Total: 30 km");
check("it adds up a different list too", run([3, 4]), "Total: 7 km");
== wrong
console.log("Total: 30 km");
== wrong
const distances = [5, 8, 7, 10];
let total = 0;
for (const km of distances) {
  total = km;
}
console.log(`Total: ${total} km`);
== hint
`for (const km of distances)` gives you one distance in each round.
== hint
Add `km` to `total` inside the braces, and show the total after the closing brace.
== why
This is the same total as with a counting loop, without any counting. The list decides how many rounds there are.
@end

## Is it on the list?

`.includes()` asks whether a value is in the array. The answer is `true` or `false`, so it fits straight into an `if`.

@see js Two questions
const runners = ["Ines", "Sam", "Yara"];
console.log(runners.includes("Sam"));
console.log(runners.includes("sam"));
== output
true
false
== note
It looks for exactly that value. A capital letter makes a different text.
@end

@pic From sign-ups to a list without repeats
<svg viewBox="0 0 460 182">
  <text class="start code" x="10" y="22">signUps</text>
  <rect class="box" x="10" y="32" width="70" height="40" rx="4"/>
  <text x="45" y="58">Ines</text>
  <rect class="box" x="84" y="32" width="70" height="40" rx="4"/>
  <text x="119" y="58">Sam</text>
  <rect class="bad" x="158" y="32" width="70" height="40" rx="4"/>
  <text x="193" y="58">Ines</text>
  <rect class="box" x="232" y="32" width="70" height="40" rx="4"/>
  <text x="267" y="58">Yara</text>
  <rect class="box" x="306" y="32" width="70" height="40" rx="4"/>
  <text x="341" y="58">Mei</text>
  <rect class="bad" x="380" y="32" width="70" height="40" rx="4"/>
  <text x="415" y="58">Sam</text>
  <path class="open" d="M230 78V109"/>
  <path class="solid" d="M224 109h12l-6 9z"/>
  <text class="start soft" x="242" y="104">skip the repeats</text>
  <text class="start code" x="10" y="120">runners</text>
  <rect class="good" x="10" y="130" width="70" height="40" rx="4"/>
  <text x="45" y="156">Ines</text>
  <rect class="good" x="84" y="130" width="70" height="40" rx="4"/>
  <text x="119" y="156">Sam</text>
  <rect class="good" x="158" y="130" width="70" height="40" rx="4"/>
  <text x="193" y="156">Yara</text>
  <rect class="good" x="232" y="130" width="70" height="40" rx="4"/>
  <text x="267" y="156">Mei</text>
</svg>
== alt
Six sign-ups, two of them repeats. The new list holds Ines, Sam, Yara and Mei once each.
@end

@code js Sign-ups for Sunday
`signUps` holds the names as people sent them in, and some sent theirs twice. Start with an empty array, `[]`, called `runners`. Go through `signUps` and add each name that isn't in `runners` yet. For a name that's already there, show `Already in: ` and the name.

At the end, show `4 runners`, using the array's length.
== starter
const signUps = ["Ines", "Sam", "Ines", "Yara", "Mei", "Sam"];

== solution
const signUps = ["Ines", "Sam", "Ines", "Yara", "Mei", "Sam"];
const runners = [];
for (const name of signUps) {
  if (runners.includes(name)) {
    console.log(`Already in: ${name}`);
  } else {
    runners.push(name);
  }
}
console.log(`${runners.length} runners`);
== tests
check("each name is on the list once, in order", runners, ["Ines", "Sam", "Yara", "Mei"]);
check("the two repeats and the count are shown", out(), "Already in: Ines\nAlready in: Sam\n4 runners");
== wrong
const signUps = ["Ines", "Sam", "Ines", "Yara", "Mei", "Sam"];
const runners = [];
for (const name of signUps) {
  runners.push(name);
}
console.log("Already in: Ines");
console.log("Already in: Sam");
console.log("4 runners");
== wrong
const signUps = ["Ines", "Sam", "Ines", "Yara", "Mei", "Sam"];
const runners = [];
for (const name of signUps) {
  if (runners.includes(name)) {
    console.log(`Already in: ${name}`);
  }
  runners.push(name);
}
console.log(`${runners.length} runners`);
== hint
Make `const runners = [];` above a `for...of` loop over `signUps`.
== hint
In each round there are two cases. If `runners.includes(name)`, show the message. Otherwise, `push` the name.
== why
The second list grows as you go, so each new name is checked against the ones already accepted.
@end

@ask
? When do I use for...of, and when the for with a counter?
`for...of` when you want each value. The counter when you also need the index, or want to skip some or go backwards.
? Can one array hold numbers and text together?
It can. In practice keep one kind of thing in each array, so the code that goes through it can treat them all alike.
@end

@card What is the index of the first value in an array? :: 0. So the last one is at <code>length - 1</code>.
@card What do you get when you read past the end of an array? :: <code>undefined</code>, with no error.
@card How do you add a value to the end of an array? :: <code>list.push(value)</code>.
@card Why can you <code>push</code> to an array made with <code>const</code>? :: <code>const</code> stops the name from getting a new value. The array's contents can still change.
