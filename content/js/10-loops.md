---
title: Doing it again
goal: Repeat work with loops and trace one by hand.
min: 28
---
Printing the numbers 1 to 3 takes three lines. Printing 1 to 3,000 shouldn't take 3,000. A **loop** is a statement that runs the same block again and again for as long as you say.

@predict js How many lines come out, and what's in them?
let cups = 3;
while (cups > 0) {
  console.log("cups left: " + cups);
  cups = cups - 1;
}
console.log("done");
== options
cups left: 3\ncups left: 2\ncups left: 1\ndone
cups left: 3\ncups left: 2\ncups left: 1\ncups left: 0\ndone
cups left: 3\ndone
== output
cups left: 3
cups left: 2
cups left: 1
done
== why
The block runs, then the condition is checked **again**. When `cups` reaches 0, `0 > 0` is `false`, so the block doesn't run a fourth time and the program moves past the closing brace.
@end

## while

@rule How while runs
1. Work out the condition and turn it into a boolean.
2. If it's `false`, leave the loop.
3. If it's `true`, run the whole block, then go back to step 1.

The condition is checked **before** each round, never in the middle of one. So a loop can run zero times.
@end

One run of the block is called a **round**, or an iteration. Something inside the block has to change what the condition looks at. If nothing does, the condition stays `true` and you have an **infinite loop**: the program never finishes, and in a browser the tab freezes.

@order js Build a countdown that prints 3, 2, 1, go
== lines
let n = 3;
while (n > 0) {
  console.log(n);
  n--;
}
console.log("go");
== extra
while (n >= 0) {
  n++;
== output
3
2
1
go
== why
Print first, then subtract, or you'd see 2, 1, 0. With `>=` there'd be an extra 0, and with `n++` the number would only grow, so the loop would never end.
@end

A `do ... while` loop puts the check after the block, so the block always runs at least once. It suits "try, then see whether to try again":

```js
let roll;
do {
  roll = Math.ceil(Math.random() * 6);
} while (roll !== 6);
```

## for

Counting loops have three parts: where to start, when to go on, and how to move. A `for` loop puts all three on one line.

@rule How for (start; test; step) runs
1. Run `start`. This happens once.
2. Check `test`. If it's `false`, leave the loop.
3. Run the block.
4. Run `step`, then go back to 2.
@end

@walk js Adding the numbers 1 to 3
== code
let total = 0;
for (let i = 1; i <= 3; i++) {
  total = total + i;
}
console.log(total);
== step 1
| total = 0
`total` lives outside the loop, so it survives from one round to the next.
== step 2
| i = 1
The start runs: `i` is 1. Then the test, `1 <= 3`, is `true`.
== step 3
| total = 1
0 + 1.
== step 2
| i = 2
The step runs first (`i++` adds 1), then the test: `2 <= 3` is `true`.
== step 3
| total = 3
1 + 2.
== step 2
| i = 3
`3 <= 3` is `true`. With `<` instead, the loop would stop here and miss the 3.
== step 3
| ask: What is total after this round? :: 6 | 3 | 9
| total = 6
3 + 3.
== step 2
| i = 4
`4 <= 3` is `false`. The loop is over.
== step 5
| i gone
| out: 6
`i` only existed inside the loop.
@end

A variable that collects a result across rounds, like `total`, is called an **accumulator**. The same shape counts things (`count++`) or keeps the best value seen so far.

@why Why three parts on one line
JavaScript's statement syntax was modelled on C, the language Java had also copied, because it had to look like Java. The benefit of the three-part line is that everything controlling the loop is in one place. With `while`, the step sits at the bottom of the block, where it's easy to forget.
@end

@fill js Print the even numbers from 2 to 10
== code
for (let i = 2; i [[<=]] 10; i [[+= 2||+=2]]) {
  console.log(i);
}
== output
2
4
6
8
10
== why
`<=` lets 10 itself in. `i += 2` is short for `i = i + 2`. Being wrong by one round at an edge is so common that it has a name, an **off-by-one error**. Check the first and the last round by hand.
@end

A `for` loop's counter is an ordinary variable, so the block can change it. The step still runs as usual.

@predict js The block moves i too. What prints?
for (let i = 0; i < 5; i++) {
  if (i === 1) {
    i += 2;
  }
  console.log(i);
}
== output
0
3
4
== why
In the second round `i` is 1, the block makes it 3 and prints it. Then the step adds 1 as usual, giving 4. The values 1 and 2 are never printed. The first line of the loop no longer tells you how `i` moves, so if you need irregular jumps, use `while`.
@end

## Walking through text

`for...of` gives you the items of something one at a time, with no counter to get wrong. On a string, the items are its characters.

```js
for (const letter of "hi") {
  console.log(letter);   // h, then i
}
```

It works on arrays in the same way. Each round gets a new variable, so `const` is fine.

@code js Count the vowels
Return how many of the letters `a e i o u` are in `text`, in either case. `countVowels` is a function: it receives `text`, and `return` hands back your answer. `"aeiou".includes(x)` asks whether `x` is in that string.
== starter
function countVowels(text) {
  let count = 0;
  return count;
}
== solution
function countVowels(text) {
  let count = 0;
  for (const letter of text.toLowerCase()) {
    if ("aeiou".includes(letter)) {
      count++;
    }
  }
  return count;
}
== tests
check("one word", countVowels("banana"), 3);
check("capitals count", countVowels("OCEAN"), 3);
check("no vowels", countVowels("rhythm"), 0);
check("empty", countVowels(""), 0);
check("a sentence", countVowels("Open a file"), 5);
== wrong
function countVowels(text) {
  let count = 0;
  for (const letter of text) {
    if ("aeiou".includes(letter)) { count++; }
  }
  return count;
}
== wrong
function countVowels(text) {
  let count = 0;
  for (const letter of text.toLowerCase()) {
    if ("aeiou".includes(letter)) { return count + 1; }
  }
  return count;
}
== hint
Start at 0, look at each letter once, and add 1 when it's a vowel.
== hint
`for (const letter of text.toLowerCase())` deals with capitals.
== why
The `return` comes after the loop. A `return` inside the loop would leave the function at the first vowel, with the rest of the text unread.
@end

## break and continue

`break` leaves the loop at once. `continue` abandons the current round and goes on to the next one (in a `for` loop, the step still runs). A loop can sit inside another loop, and then `break` and `continue` act on the **nearest** one only.

The inner loop runs from start to finish for **every single round** of the outer one.

@walk js One row of a times table, then the next
== code
for (let row = 2; row <= 3; row++) {
  let line = "";
  for (let col = 1; col <= 3; col++) {
    line = line + row * col + " ";
  }
  console.log(line);
}
== step 1
| row = 2
The outer loop starts its first round.
== step 2
| line = ""
A fresh, empty line, because this is inside the outer loop.
== step 3 4
| col = 1
| line = "2 "
The inner loop begins at 1.
== step 3 4
| col = 3
| line = "2 4 6 "
It runs all the way to 3 while `row` stays 2.
== step 6
| col gone
| out: 2 4 6 
The inner loop is over, so the finished line is printed.
== step 1 2
| row = 3
| line = ""
| ask: Where does col start this time? :: at 1 again | at 4 | wherever it stopped
The inner `for` is run anew, so its start runs again.
== step 3 4
| col = 3
| line = "3 6 9 "
Three more inner rounds, this time multiplying by 3.
== step 6
| col gone
| out: 3 6 9 
Two outer rounds of three inner rounds each: the inner block ran six times.
@end

@predict js
for (let a = 1; a <= 3; a++) {
  for (let b = 1; b <= 3; b++) {
    if (b === a) {
      break;
    }
    console.log(a, b);
  }
}
== output
2 1
3 1
3 2
== why
`break` ends only the inner loop, and the outer one carries on with the next `a`. When `a` is 1, `b` equals it at once, so nothing prints. When `a` is 2, the pair `2 1` prints before `b` reaches 2.
@end

Often you loop to find out whether something exists. Keep a boolean, called a **flag**, that starts `false`, and set it to `true` when you find what you want:

```js
let hasDigit = false;
for (const ch of password) {
  if (ch >= "0" && ch <= "9") {
    hasDigit = true;
    break;
  }
}
```

Never set it back to `false` in an `else`, or the last character alone would decide.

@code js A bus stop's timetable
Bus 12 comes every 3 minutes and bus 40 every 5. For each minute from 1 to `n`, add one entry: `12`, `40`, `12+40` when both arrive, or `.` when neither does. Separate entries with one space. For `n` = 5 the answer is `. . 12 . 40`.
== starter
function board(n) {
  let result = "";
  return result;
}
== solution
function board(n) {
  let result = "";
  for (let minute = 1; minute <= n; minute++) {
    let entry = ".";
    if (minute % 3 === 0 && minute % 5 === 0) {
      entry = "12+40";
    } else if (minute % 3 === 0) {
      entry = "12";
    } else if (minute % 5 === 0) {
      entry = "40";
    }
    if (minute > 1) {
      result += " ";
    }
    result += entry;
  }
  return result;
}
== tests
check("five minutes", board(5), ". . 12 . 40");
check("both at minute 15", board(15), ". . 12 . 40 12 . . 12 40 . 12 . . 12+40");
check("one minute", board(1), ".");
check("no minutes", board(0), "");
== wrong
function board(n) {
  let result = "";
  for (let minute = 1; minute <= n; minute++) {
    let entry = ".";
    if (minute % 3 === 0) { entry = "12"; }
    else if (minute % 5 === 0) { entry = "40"; }
    else if (minute % 15 === 0) { entry = "12+40"; }
    if (minute > 1) { result += " "; }
    result += entry;
  }
  return result;
}
== wrong
function board(n) {
  let result = "";
  for (let minute = 1; minute < n; minute++) {
    let entry = ".";
    if (minute % 15 === 0) { entry = "12+40"; }
    else if (minute % 3 === 0) { entry = "12"; }
    else if (minute % 5 === 0) { entry = "40"; }
    if (minute > 1) { result += " "; }
    result += entry;
  }
  return result;
}
== hint
`minute % 3 === 0` means bus 12 is there. Decide the entry for one minute first.
== hint
Which case has to be tested first in the `else if` chain?
== hint
To avoid a space at the start, add `" "` only when `minute > 1`.
== why
"Both" must come first in the chain, since it also satisfies each single test. The space is the other detail: it goes **between** entries, so there's one fewer space than there are entries.
@end

@code js A staircase
Return a right-aligned staircase of `height` rows. For 3 it is:

```text
  #
 ##
###
```

Rows are separated by `"\n"`, the line-break character, with none after the last row.
== starter
function stairs(height) {
  let picture = "";
  return picture;
}
== solution
function stairs(height) {
  let picture = "";
  for (let row = 1; row <= height; row++) {
    for (let col = 1; col <= height; col++) {
      picture += col <= height - row ? " " : "#";
    }
    if (row < height) {
      picture += "\n";
    }
  }
  return picture;
}
== tests
check("three rows", stairs(3), "  #\n ##\n###");
check("one row", stairs(1), "#");
check("five rows", stairs(5), "    #\n   ##\n  ###\n ####\n#####");
check("no rows", stairs(0), "");
== wrong
function stairs(height) {
  let picture = "";
  for (let row = 1; row <= height; row++) {
    for (let col = 1; col <= row; col++) { picture += "#"; }
    if (row < height) { picture += "\n"; }
  }
  return picture;
}
== wrong
function stairs(height) {
  let picture = "";
  for (let row = 1; row <= height; row++) {
    for (let col = 1; col <= height; col++) {
      picture += col <= height - row ? " " : "#";
    }
    picture += "\n";
  }
  return picture;
}
== hint
On paper, write how many spaces and how many `#` each row has when the height is 3. How does each depend on the row number?
== hint
Row `row` has `height - row` spaces, then `row` hashes. Use one inner loop for each, or one inner loop that chooses.
== why
Working out the counts on paper turns a drawing into arithmetic. `" ".repeat(height - row) + "#".repeat(row)` also works: `repeat` is a loop someone already wrote for you.
@end

@code js Prime, and how soon you can stop
A **prime** is a whole number above 1 that nothing divides except 1 and itself. Test divisors 2, 3, 4 and so on.

You can stop early. If `n` is `a * b`, the two can't both be bigger than the square root of `n`. So if no `d` from 2 upwards with `d * d <= n` divides `n`, then `n` (2 or more) is prime.

Write `isPrime(n)`, and `tries(n)`, which gives **how many divisors your loop tested** before it knew. It stops at the first divisor that works. For 9 it tests 2 and 3, so `tries(9)` is 2.
== starter
function isPrime(n) {
  return true;
}

function tries(n) {
  return 0;
}
== solution
function isPrime(n) {
  if (n < 2) {
    return false;
  }
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      return false;
    }
  }
  return true;
}

function tries(n) {
  let count = 0;
  for (let d = 2; d * d <= n; d++) {
    count++;
    if (n % d === 0) {
      break;
    }
  }
  return count;
}
== tests
check("2 is prime", isPrime(2), true);
check("1 is not", isPrime(1), false);
check("9 is not", isPrime(9), false);
check("25 is not", isPrime(25), false);
check("97 is prime", isPrime(97), true);
check("9 takes 2 tries", tries(9), 2);
check("10 takes 1 try", tries(10), 1);
check("97 takes 8 tries", tries(97), 8);
check("2 takes no tries", tries(2), 0);
== wrong
function isPrime(n) {
  if (n < 2) { return false; }
  for (let d = 2; d * d < n; d++) {
    if (n % d === 0) { return false; }
  }
  return true;
}
function tries(n) {
  let count = 0;
  for (let d = 2; d * d < n; d++) {
    count++;
    if (n % d === 0) { break; }
  }
  return count;
}
== wrong
function isPrime(n) {
  if (n < 2) { return false; }
  for (let d = 2; d < n; d++) {
    if (n % d === 0) { return false; }
  }
  return true;
}
function tries(n) {
  let count = 0;
  for (let d = 2; d < n; d++) {
    count++;
    if (n % d === 0) { break; }
  }
  return count;
}
== hint
The loop's test can be the stopping rule itself: `d * d <= n`.
== hint
In `isPrime`, finding a divisor means `return false` straight away. Only after the whole loop do you know it's prime. In `tries`, count first, then `break` if it divides.
== why
For 97 the loop tries 8 numbers where going up to 96 would try 95. For a number near a billion it's about 31,600 tries against a billion. `<=` matters: for 9 or 25 the only divisor between 1 and the number **is** the square root.
@end

@deep Each round gets its own i
In `for (let i = 0; ...)`, JavaScript makes a new `i` for every round, copying the value across before the step runs. You can't see the difference yet. It matters once code created inside a loop runs later, which the lesson on closures covers.

You may also see `for...in`. It gives the **names** of an object's properties as strings, which is rarely what you want for text or lists. Use `for...of` for those.
@end

@ask
? Which loop should I use?
`for...of` when you want each item. `for` when you need the position or count in unusual steps. `while` when you don't know the number of rounds in advance.
? I froze my tab. What now?
Close it or stop the script, then look for what's meant to change the condition. Usually the step is missing, or it moves the wrong way.
? Is it bad to change `i` inside a `for` loop?
It works, and it confuses readers, because they trust the first line to tell them how `i` moves. If you need irregular jumps, use `while`.
@end

@card In what order do the parts of a <code>for</code> loop run? :: Start once, then test, block, step, test, block, step, until the test is false.
@card What does <code>break</code> leave when loops are nested? :: Only the nearest loop around it.
@card When is <code>do ... while</code> different from <code>while</code>? :: Its block runs once before the condition is first checked.
@card What should you check for an off-by-one error? :: The first and the last round, by hand: <code>&lt;</code> or <code>&lt;=</code>.
