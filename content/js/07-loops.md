---
title: Doing it again
goal: Repeat lines with for and while, and add things up as you go.
min: 15
v: 2
---
A theatre prints a label for every seat in row C. You could write one `console.log` for each seat. With forty seats that's forty lines, nearly all the same. Three lines can do it instead.

@see js One line of work, done five times
for (let seat = 1; seat <= 5; seat++) {
  console.log(`Row C, seat ${seat}`);
}
== output
Row C, seat 1
Row C, seat 2
Row C, seat 3
Row C, seat 4
Row C, seat 5
@end

This is a **loop**. It runs the line between the braces again and again, and `seat` is one higher each time.

@quiz Row D has 40 seats. What do you change to get 40 labels?
+ The 5 on the first line becomes 40 | Right. That number says where to stop. The line inside stays as it is.
- You add 35 more `console.log` lines | That would work, but it's the typing a loop saves you.
- The 1 becomes 40 | The 1 is where the counting starts. Starting at 40 would skip nearly every seat.
@end

@word loop, loops :: An instruction that runs the same lines again and again, such as `for`.

## How a for loop runs

The first line has the word `for` and three things in round brackets, with semicolons between them.

### The three things on the first line

@anatomy js A loop, taken apart
for (let seat = 1; seat <= 5; seat++) {
  console.log(seat);
}
== part let seat = 1 :: Start | Runs once, before anything else. It makes the counter.
== part seat <= 5 :: Test | Asked before every round. While it's `true`, the loop goes on.
== part seat++ :: Step | Runs after every round. It adds 1 to `seat`.
== part console.log(seat); :: Block | The lines that are repeated. They go between `{` and `}`.
@end

`seat++` is new. It's a short way to write `seat += 1`.


### The order things happen in

@pic The circle a for loop goes round
<svg viewBox="0 0 460 270">
  <rect class="box" x="150" y="10" width="170" height="40" rx="8"/>
  <text class="code" x="235" y="36">let seat = 1</text>
  <text class="end soft" x="138" y="36">once</text>
  <path class="open" d="M235 50V71"/>
  <path class="solid" d="M229 71h12l-6 9z"/>
  <rect class="main" x="150" y="80" width="170" height="40" rx="8"/>
  <text class="code" x="235" y="106">seat &lt;= 5 ?</text>
  <path class="open" d="M235 120V141"/>
  <path class="solid" d="M229 141h12l-6 9z"/>
  <text class="start soft" x="246" y="140">true</text>
  <rect class="mark" x="150" y="150" width="170" height="40" rx="8"/>
  <text x="235" y="176">the block</text>
  <path class="open" d="M235 190V211"/>
  <path class="solid" d="M229 211h12l-6 9z"/>
  <rect class="box" x="150" y="220" width="170" height="40" rx="8"/>
  <text class="code" x="235" y="246">seat++</text>
  <path class="open" d="M150 240H90V100H141"/>
  <path class="solid" d="M141 94l9 6-9 6z"/>
  <text class="end soft" x="80" y="175">again</text>
  <path class="open" d="M320 100H390V141"/>
  <path class="solid" d="M384 141h12l-6 9z"/>
  <text class="soft" x="355" y="90">false</text>
  <rect class="dash" x="330" y="150" width="120" height="40" rx="8"/>
  <text x="390" y="176">loop ends</text>
</svg>
== alt
The start runs once. Then the test. When it is true the block runs, then the step, and back to the test. When it is false the loop ends.
@end

### Round by round

Each run of the block is called a **round**. Watch three of them.

@word ~round, rounds :: One run of the lines inside a loop. A loop for 5 seats has 5 rounds.

@walk js Three seats, round by round
== code
for (let seat = 1; seat <= 3; seat++) {
  console.log(`Seat ${seat}`);
}
console.log("Row is ready");
== step 1
| seat = 1
The start makes `seat`. Then the test: is `1 <= 3`? Yes, so the block runs.
== step 2
| out: Seat 1
The block shows the label.
== step 1
| seat = 2
The block is done, so the step adds 1. The test `2 <= 3` is `true`.
== step 2
| out: Seat 2
The same line again, with a new number.
== step 1
| seat = 3
Step, then test. `3 <= 3` is `true`.
== step 2
| out: Seat 3
The third round.
== step 1
| seat = 4
| ask: The step made seat 4. What happens now? :: The test is false and the loop ends | Seat 4 is shown | The loop starts again at 1
`4 <= 3` is `false`, so the loop is over.
== step 4
| seat gone
| out: Row is ready
The program carries on below the closing brace. `seat` only existed inside the loop.
@end

### Change the numbers

@code js Print seats 6 to 10
The second half of the row needs labels. Change the first line so that the program shows seats 6, 7, 8, 9 and 10.
== starter
for (let seat = 1; seat <= 5; seat++) {
  console.log(`Row C, seat ${seat}`);
}
== solution
for (let seat = 6; seat <= 10; seat++) {
  console.log(`Row C, seat ${seat}`);
}
== tests
check("seats 6 to 10, one on each line", out(), "Row C, seat 6\nRow C, seat 7\nRow C, seat 8\nRow C, seat 9\nRow C, seat 10");
== wrong
for (let seat = 6; seat <= 5; seat++) {
  console.log(`Row C, seat ${seat}`);
}
== wrong
for (let seat = 1; seat <= 10; seat++) {
  console.log(`Row C, seat ${seat}`);
}
== hint
Two numbers on the first line have to change: where to start and where to stop.
== hint
Start with `let seat = 6`. What must the test be so that 10 is still let in?
== why
The start and the test decide which rounds happen. The block didn't need to change at all.
@end

## One too few, one too many

The test has a small sign in it that decides whether the last number gets in.

@predict js This test uses < and not <=. What does it show?
for (let seat = 1; seat < 4; seat++) {
  console.log(seat);
}
== options
1\n2\n3
1\n2\n3\n4
2\n3\n4
== output
1
2
3
== why
When `seat` is 4, the question is `4 < 4`. That's `false`, so there's no fourth round. With `<=` there would be.
@end

@pic Where this loop stops
<svg viewBox="0 0 460 132">
  <text class="code" x="230" y="24">seat &lt; 4</text>
  <rect class="main" x="60" y="40" width="70" height="50" rx="8"/>
  <text class="big" x="95" y="71">1</text>
  <rect class="main" x="150" y="40" width="70" height="50" rx="8"/>
  <text class="big" x="185" y="71">2</text>
  <rect class="main" x="240" y="40" width="70" height="50" rx="8"/>
  <text class="big" x="275" y="71">3</text>
  <rect class="dash" x="350" y="40" width="70" height="50" rx="8"/>
  <text class="big soft" x="385" y="71">4</text>
  <text x="185" y="118">three rounds</text>
  <text class="soft" x="385" y="118">left out</text>
</svg>
== alt
The numbers 1, 2 and 3 get a round each. The number 4 is left out, because 4 is not less than 4.
@end

### Check both ends

Being wrong by one round is so common that it has a name, an **off-by-one error**. Check the first round and the last one by hand.

### Counting from 0

You'll often see loops that start at 0 and use `<`, with a counter called `i`. `for (let i = 0; i < 3; i++)` gives `i` the values 0, 1 and 2. That's three rounds.

@fill js Show tickets 1, 2 and 3 with a counter that starts at 0
== code
for (let i = 0; i [[<]] 3; i[[++|| += 1||+=1]]) {
  console.log(`Ticket ${i + 1}`);
}
== output
Ticket 1
Ticket 2
Ticket 3
== why
`i` goes 0, 1, 2, which is three rounds. People count tickets from 1, so the text shows `i + 1`.
@end

## Adding up as you go

A loop can also build one answer. Here three seats are sold at 12 each, and `total` grows by 12 in every round.

@pic One total, carried from round to round
<svg viewBox="0 0 460 128">
  <rect class="box" x="10" y="40" width="60" height="46" rx="8"/>
  <text class="big" x="40" y="69">0</text>
  <text class="soft" x="40" y="112">before</text>
  <rect class="box" x="137" y="40" width="60" height="46" rx="8"/>
  <text class="big" x="167" y="69">12</text>
  <text class="soft" x="167" y="112">round 1</text>
  <rect class="box" x="264" y="40" width="60" height="46" rx="8"/>
  <text class="big" x="294" y="69">24</text>
  <text class="soft" x="294" y="112">round 2</text>
  <rect class="good" x="390" y="40" width="60" height="46" rx="8"/>
  <text class="big" x="420" y="69">36</text>
  <text class="soft" x="420" y="112">round 3</text>
  <path class="open" d="M70 63H128"/>
  <path class="solid" d="M128 57l9 6-9 6z"/>
  <text class="soft" x="103" y="50">+12</text>
  <path class="open" d="M197 63H255"/>
  <path class="solid" d="M255 57l9 6-9 6z"/>
  <text class="soft" x="230" y="50">+12</text>
  <path class="open" d="M324 63H381"/>
  <path class="solid" d="M381 57l9 6-9 6z"/>
  <text class="soft" x="357" y="50">+12</text>
  <text class="code" x="230" y="22">total</text>
</svg>
== alt
The total is 0 before the loop, then 12, 24 and 36 after rounds one, two and three.
@end

@walk js The box office adds up
== code
let total = 0;
for (let seat = 1; seat <= 3; seat++) {
  total = total + 12;
}
console.log(total);
== step 1
| total = 0
Nothing is sold yet. `total` is made **before** the loop, so it lasts from round to round.
== step 2
| seat = 1
The loop starts.
== step 3
| total = 12
Round one adds 12 to 0.
== step 2
| seat = 2
Step and test.
== step 3
| total = 24
Round two adds 12 to what was there.
== step 2
| seat = 3
Step and test.
== step 3
| ask: What is total after this round? :: 36 | 12 | 27
| total = 36
24 + 12.
== step 2
| seat = 4
`4 <= 3` is `false`, so the loop ends.
== step 5
| seat gone
| out: 36
This line is after the loop, so it runs once.
@end

@code js The fundraising night
The first guest gives 1 coin, the second gives 2, the third gives 3, and so on up to guest 20. Add it all up with a loop and show `Raised: ` followed by the total.
== starter
let total = 0;

== solution
let total = 0;
for (let guest = 1; guest <= 20; guest++) {
  total = total + guest;
}
console.log("Raised:", total);
== tests
check("one line, with the total of 1 to 20", out(), "Raised: 210");
== wrong
let total = 0;
for (let guest = 1; guest < 20; guest++) {
  total = total + guest;
}
console.log("Raised:", total);
== wrong
let total = 0;
for (let guest = 1; guest <= 20; guest++) {
  total = guest;
}
console.log("Raised:", total);
== wrong
let total = 0;
for (let guest = 1; guest <= 20; guest++) {
  total = total + guest;
  console.log("Raised:", total);
}
== hint
The counter can be used inside the block. Here the guest's number is also what that guest gives.
== hint
Inside the braces, add `guest` to `total`. The `console.log` goes after the closing brace.
== why
Make the total before the loop, add to it inside, show it after. You'll use this shape all the time.
@end

## while: as long as it's true

Sometimes you don't know the number of rounds. A `while` loop has only a test. It runs its block for as long as the test is `true`.

@see js Seating groups of four
let seatsLeft = 10;
while (seatsLeft >= 4) {
  seatsLeft = seatsLeft - 4;
  console.log(`Group seated, ${seatsLeft} seats left`);
}
== output
Group seated, 6 seats left
Group seated, 2 seats left
@end

@pic A while loop is a test and a block
<svg viewBox="0 0 460 165">
  <rect class="main" x="20" y="30" width="170" height="44" rx="8"/>
  <text class="code" x="105" y="58">seatsLeft &gt;= 4 ?</text>
  <path class="open" d="M190 52H261"/>
  <path class="solid" d="M261 46l9 6-9 6z"/>
  <text class="soft" x="230" y="42">true</text>
  <rect class="mark" x="270" y="30" width="170" height="44" rx="8"/>
  <text x="355" y="58">the block</text>
  <path class="open" d="M355 74V106H130V83"/>
  <path class="solid" d="M124 83h12l-6-9z"/>
  <text class="soft" x="242" y="126">ask again</text>
  <path class="open" d="M55 74V131"/>
  <path class="solid" d="M49 131h12l-6 9z"/>
  <text class="start soft" x="68" y="148">false: carry on below</text>
</svg>
== alt
The test is asked. When it is true the block runs and the test is asked again. When it is false the program carries on below.
@end

### The loop that never ends

Something inside the block has to change what the test looks at. If nothing does, the test stays `true` forever. That's an **endless loop**. This page stops it after a while and tells you it ran for too long.

@spot js This should print three tickets and stop, but it never stops. Which line is wrong?
== code
let tickets = 3;  ~~ three tickets to print is a fine place to start
while (tickets > 0) {  ~~ the test is right: go on while some are left
  console.log("Printing a ticket");  ~~ this is the work to repeat
  tickets - 1;  //!!
}
== why
`tickets - 1` works out 2 and then throws it away, so `tickets` stays 3. To keep the answer, write `tickets = tickets - 1;`.
@end

## On your own

@pic Row A and its prices
<svg viewBox="0 0 460 118">
  <rect class="mark" x="18" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="41" y="65">1</text>
  <text class="soft" x="41" y="104">15</text>
  <rect class="box" x="72" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="95" y="65">2</text>
  <text class="soft" x="95" y="104">12</text>
  <rect class="box" x="126" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="149" y="65">3</text>
  <text class="soft" x="149" y="104">12</text>
  <rect class="box" x="180" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="203" y="65">4</text>
  <text class="soft" x="203" y="104">12</text>
  <rect class="box" x="234" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="257" y="65">5</text>
  <text class="soft" x="257" y="104">12</text>
  <rect class="box" x="288" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="311" y="65">6</text>
  <text class="soft" x="311" y="104">12</text>
  <rect class="box" x="342" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="365" y="65">7</text>
  <text class="soft" x="365" y="104">12</text>
  <rect class="mark" x="396" y="36" width="46" height="46" rx="8"/>
  <text class="big" x="419" y="65">8</text>
  <text class="soft" x="419" y="104">15</text>
  <text class="soft" x="41" y="22">aisle</text>
  <text class="soft" x="419" y="22">aisle</text>
</svg>
== alt
Eight seats in a row. Seats 1 and 8 are on the aisle and cost 15. Seats 2 to 7 cost 12.
@end

@code js A row with aisle seats
Row A has 8 seats. Seats 1 and 8 are on the aisle and cost 15. The others cost 12.

Show one line for each seat, such as `Seat 1: 15` and `Seat 2: 12`. After the last seat, show the price of the whole row as `Row total: ` and the number. Use a loop.
== starter

== solution
let total = 0;
for (let seat = 1; seat <= 8; seat++) {
  let price = 12;
  if (seat === 1 || seat === 8) {
    price = 15;
  }
  console.log(`Seat ${seat}: ${price}`);
  total = total + price;
}
console.log(`Row total: ${total}`);
== tests
check("eight seats and then the total", out(), "Seat 1: 15\nSeat 2: 12\nSeat 3: 12\nSeat 4: 12\nSeat 5: 12\nSeat 6: 12\nSeat 7: 12\nSeat 8: 15\nRow total: 102");
== wrong
let total = 0;
for (let seat = 1; seat <= 8; seat++) {
  console.log(`Seat ${seat}: 12`);
  total = total + 12;
}
console.log(`Row total: ${total}`);
== wrong
let total = 0;
let price = 12;
for (let seat = 1; seat <= 8; seat++) {
  if (seat === 1 || seat === 8) {
    price = 15;
  }
  console.log(`Seat ${seat}: ${price}`);
  total = total + price;
}
console.log(`Row total: ${total}`);
== hint
Get the loop showing `Seat 1` to `Seat 8` first. Run it before you add anything else.
== hint
Inside the block, start with `let price = 12;` and use an `if` to make it 15 for seat 1 or seat 8.
== hint
Make `let total = 0;` above the loop, add `price` to it inside, and show it below.
== why
`price` is made inside the block, so every round starts again at 12. `total` is made outside, so it keeps growing.
@end

@ask
? When do I use for, and when while?
`for` when you can say how many rounds, or what you're counting through. `while` when you only know the condition for going on.
? My program says it ran for too long. What now?
Look for the line that's meant to change what the test looks at. Usually it's missing, or it changes the wrong way, such as a counter that goes up when the test waits for it to go down.
@end

@card In what order do the parts of a <code>for</code> loop run? :: The start once, then test, block, step, and again test, block, step, until the test is <code>false</code>.
@card How many rounds does <code>for (let i = 0; i < 3; i++)</code> have? :: Three, with <code>i</code> as 0, 1 and 2.
@card Where do you make a total that a loop adds to? :: Before the loop, so that it lasts from one round to the next.
@card What makes a loop endless? :: Nothing inside it changes what the test looks at, so the test stays <code>true</code>.
