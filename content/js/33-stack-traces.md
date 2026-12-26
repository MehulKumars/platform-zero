---
title: Reading errors
goal: Get the kind, message, place and path out of any error.
min: 20
v: 2
needs: work/terminal, js/errors
---
You run a shop's till program in the terminal, with `node cart.js`. Node is a program that runs JavaScript files outside the browser. Instead of a total, this fills the screen.

```
/home/sam/shop/cart.js:4
  return PRICES[name].toFixed(2) * qty;
                      ^

TypeError: Cannot read properties of undefined (reading 'toFixed')
    at lineTotal (/home/sam/shop/cart.js:4:23)
    at orderTotal (/home/sam/shop/cart.js:10:14)
    at Object.<anonymous> (/home/sam/shop/cart.js:15:13)
    at Module._compile (node:internal/modules/cjs/loader:1781:14)
```

It looks like noise. Many people read two lines, give up and start changing code. Every line here has a job.

@quiz Which line tells you **what** went wrong?
- `/home/sam/shop/cart.js:4` | That says where the program stopped: file `cart.js`, line 4. It doesn't say what happened there.
+ `TypeError: Cannot read properties of undefined (reading 'toFixed')` | Yes. It names the kind of error, then says what was tried: reading `toFixed` from `undefined`.
- `at Module._compile (node:internal/modules/cjs/loader:1781:14)` | That's part of Node itself, the machinery that loaded your file. You can skip it.

@end

@anatomy text The line to find first
TypeError: Cannot read properties of undefined (reading 'toFixed')
== part TypeError :: Kind | The family of mistake. Here a value was the wrong kind for what the code did with it.
== part Cannot read properties of undefined :: Message | What couldn't be done.
== part 'toFixed' :: The name | The thing the code asked for when it failed.
@end

## Three ways to be wrong

@pic When each kind shows itself
<svg viewBox="0 0 460 210">
  <rect class="bad" x="10" y="12" width="140" height="70" rx="10"/>
  <text x="80" y="42">Syntax error</text>
  <text class="soft" x="80" y="66">nothing runs</text>
  <rect class="mark" x="160" y="12" width="140" height="70" rx="10"/>
  <text x="230" y="42">Runtime error</text>
  <text class="soft" x="230" y="66">stops partway</text>
  <rect class="box" x="310" y="12" width="140" height="70" rx="10"/>
  <text x="380" y="42">Logic error</text>
  <text class="soft" x="380" y="66">no message</text>
  <path class="open" d="M10 140h428"/>
  <path class="solid" d="M450 140l-12 -8v16z"/>
  <path class="dash" d="M80 82v50M230 82v50M380 82v50"/>
  <circle class="solid" cx="80" cy="140" r="7"/>
  <circle class="solid" cx="230" cy="140" r="7"/>
  <circle class="solid" cx="380" cy="140" r="7"/>
  <text class="soft" x="80" y="172">reading the file</text>
  <text class="soft" x="230" y="172">running a line</text>
  <text class="soft" x="380" y="172">you read</text>
  <text class="soft" x="380" y="192">the result</text>
</svg>
== alt
A time line with three points. A syntax error shows up while the file is read, a runtime error while a line runs, and a logic error only when you read the result.
@end

A **syntax error** means the text breaks the grammar of the language. The whole file is read before any of it runs, so one missing bracket means nothing runs.

A **runtime** error happens while the program runs. Everything before it has already happened. The error you saw above is one.

A **logic error** gives a wrong result and no message at all. The program did exactly what you wrote, and that wasn't what you meant.

@quiz Line 2 is missing a bracket. What does `node till.js` show?
```js
console.log("Opening the shop");
console.log("Counting the till";
```
- `Opening the shop`, then a `SyntaxError` | That's how a runtime error would behave. Here the file can't be read, so line 1 never gets its turn.
+ Only a `SyntaxError` | Right. Node reads the whole file first, finds the broken line and refuses to start.
- Both lines of text | The broken line is never fixed for you. JavaScript won't guess where the bracket goes.

@end

## Follow the path

The `at` lines are the **call stack** at the moment of the failure. When one function calls another, JavaScript keeps a note of where to carry on afterwards. The notes pile up, newest on top. An error prints the pile.

@word ~call stack :: The pile of calls that haven't finished yet, newest on top. An error message prints it, so you can see how the program got there.

@pic The pile at the moment of the crash
<svg viewBox="0 0 460 210">
  <rect class="bad" x="90" y="16" width="280" height="46" rx="8"/>
  <text class="code" x="230" y="45">lineTotal  cart.js:4</text>
  <rect class="box" x="90" y="70" width="280" height="46" rx="8"/>
  <text class="code" x="230" y="99">orderTotal  cart.js:10</text>
  <rect class="box" x="90" y="124" width="280" height="46" rx="8"/>
  <text class="code" x="230" y="153">top level  cart.js:15</text>
  <text class="soft" x="230" y="196">oldest call, at the bottom</text>
  <text class="soft" x="42" y="44">newest</text>
  <path class="open" d="M416 36v106"/>
  <path class="solid" d="M416 154l-8 -14h16z"/>
  <text class="soft" x="416" y="180">older</text>
</svg>
== alt
Three calls stacked. lineTotal at line 4 is on top and is the newest. Under it orderTotal at line 10, and under that the top level of the file at line 15.
@end

@walk text A stack trace, read from the top
== code
TypeError: Cannot read properties of undefined (reading 'toFixed')
    at lineTotal (/home/sam/shop/cart.js:4:23)
    at orderTotal (/home/sam/shop/cart.js:10:14)
    at Object.<anonymous> (/home/sam/shop/cart.js:15:13)
    at Module._compile (node:internal/modules/cjs/loader:1781:14)
== step 1
| kind = TypeError
| message = can't read 'toFixed' of undefined
The kind, then the message. The code wrote `.toFixed` after something that was `undefined`. That something is `PRICES[name]`.
== step 2
| place = cart.js, line 4, column 23
| row Call stack: lineTotal
The first `at` line is the latest call. The two numbers are the line and the column, which is the character position in that line.
== step 3 4
| row Call stack: lineTotal | orderTotal | top level
| ask: Which function called lineTotal? :: orderTotal | the file, directly | Node's loader
Reading down goes back in time. `orderTotal` called `lineTotal`, and line 15 called `orderTotal`. `Object.<anonymous>` means code outside any function.
== step 5
The `node:internal` lines are Node loading your file. They turn up in many traces and you can skip them.
@end

### The four things to pull out

@rule Reading any error
1. **Kind:** the name, such as `TypeError`.
2. **Message:** the text after it. It often holds the exact name or value that caused trouble.
3. **Place:** the file and line where it failed.
4. **Path:** the calls that led there.
@end

A browser's console shows errors in the same shape. Some languages print the path the other way round: Python puts the latest call at the **bottom**, above the error, so you read it from the bottom up.

@why Why you get the whole path
The line that fails is often used from many places. `lineTotal` might be called by the report, the checkout and a refund. "Line 4 broke" wouldn't say which of them passed the bad name. The path records how this run got there. The price is a long message, most of which you don't need at first.
@end

## Find your own line

Real programs use **libraries**, which is code other people wrote. When a library complains, the top of the path is often inside it. The line you want is the first one that's in **your** files.

@pic Start where your code meets theirs
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="14" width="320" height="42" rx="8"/>
  <text x="170" y="41">library code, not yours</text>
  <rect class="mark" x="10" y="68" width="320" height="42" rx="8"/>
  <text x="170" y="95">your function</text>
  <rect class="box" x="10" y="122" width="320" height="42" rx="8"/>
  <text x="170" y="149">your code that called it</text>
  <path d="M400 89h-50"/>
  <path class="solid" d="M338 89l14 -8v16z"/>
  <text x="432" y="95">start</text>
</svg>
== alt
A stack of three calls. The top one is in a library. An arrow points at the second, the first one in your own files, as the place to start.
@end


Here the library is JavaScript's own reader for **JSON**, a text format for data.

@quiz Which line should you look at first?
```
SyntaxError: Unexpected end of JSON input
    at JSON.parse (<anonymous>)
    at loadOrder (/home/sam/app/storage.js:2:15)
    at Object.<anonymous> (/home/sam/app/main.js:4:1)
```
- `at JSON.parse (<anonymous>)` | That's built into JavaScript. It raised the error because it was handed text that isn't complete JSON.
+ `at loadOrder (/home/sam/app/storage.js:2:15)` | Yes. It's the first line that's yours, and it shows what you handed over. Then go one line down to see who called it.
- `at Object.<anonymous> (/home/sam/app/main.js:4:1)` | It matters, one step later. Start where your code met the problem.

@end

## The cause can be far away

The trace shows where JavaScript **noticed**. A bad value can be made much earlier, travel through several functions and only fail when something tries to use it.

@spot js This stops with a `TypeError` about reading `length` of `undefined`. Which line is the **cause**?
== code
function tidy(name) {
  const tidied = name.trim();  ~~ This correctly removes the outer spaces.
  console.log(tidied);  //!!
}

function fits(name) {
  const clean = tidy(name);  ~~ Calling tidy and keeping the answer is right. The answer is what's wrong.
  return clean.length <= 20;  ~~ The error is raised here, but this line only trusts what it was given.
}

console.log(fits("  Meera  "));  ~~ A name with spaces is what tidy is for.
== why
`tidy` shows the name and never **returns** it, so `clean` is `undefined`, and reading its `length` fails later. The fix is `return tidied;`. When a message mentions `undefined`, ask where that value was supposed to come from.
@end

### Sometimes nothing fails at all

JavaScript often carries on with a value that makes no sense. Then the failure shows up far from its cause, or never.

@predict js What does this print?
const stock = { apple: 3, pear: "5" };
let total = 0;
for (const fruit of ["apple", "pear"]) {
  total = total + stock[fruit];
  console.log(fruit, total);
}
== options
apple 3\npear 8
apple 3\npear 35
apple 3\nTypeError
== output
apple 3
pear 35
== why
The quotes make `"5"` text. `+` with text joins, so `3 + "5"` is `"35"`. No error, only a wrong number. That's a logic error.
== step 1
| stock = { apple: 3, pear: "5" }
The 5 is in quotes, so it's text.
== step 4
| total = 3
| fruit = apple
3 is added to 0.
== step 5
| out: apple 3
The first round is fine.
== step 4
| total = "35"
| fruit = pear
A number plus text joins them as text.
== step 5
| out: pear 35
The wrong total is printed without complaint.
@end

If you see several errors, start with the **first one**. A later one is often a result of it.

## Fix it, and ask well

@code js Fix it from two bug reports
A film site's `averageRating` gives `NaN` (not a number) in two cases: when a review has only text and no `stars`, and when the list is empty. A review without stars shouldn't count. When nothing has stars, return `null`.
== starter
function averageRating(reviews) {
  let total = 0;
  for (const review of reviews) {
    total += review.stars;
  }
  return total / reviews.length;
}
== solution
function averageRating(reviews) {
  let total = 0;
  let rated = 0;
  for (const review of reviews) {
    if (review.stars !== undefined) {
      total += review.stars;
      rated += 1;
    }
  }
  if (rated === 0) return null;
  return total / rated;
}
== tests
check("all reviews have stars", averageRating([{ stars: 4 }, { stars: 2 }]), 3);
check("a review without stars doesn't count", averageRating([{ stars: 5 }, { text: "ok" }, { stars: 3 }]), 4);
check("no reviews", averageRating([]), null);
check("reviews, but none with stars", averageRating([{ text: "loud" }]), null);
check("zero stars is a real rating", averageRating([{ stars: 0 }, { stars: 4 }]), 2);
== wrong
function averageRating(reviews) {
  if (reviews.length === 0) return null;
  let total = 0;
  for (const review of reviews) {
    total += review.stars ?? 0;
  }
  return total / reviews.length;
}
== wrong
function averageRating(reviews) {
  let total = 0;
  for (const review of reviews) {
    if (review.stars) total += review.stars;
  }
  if (reviews.length === 0) return null;
  return total / reviews.length;
}
== hint
`review.stars !== undefined` is true when the review has stars, even 0.
== hint
Dividing by the number of reviews is wrong once some are skipped. Count the ones you add, in a second variable.
== hint
Check that count before dividing. When it's 0, return `null`.
== why
Skipping the missing stars changes what you divide by, and a list full of skipped reviews leads back to dividing by zero. A bug report tells you about the runs that failed. You still have to think about the other inputs.
@end

@sort Which kind of mistake is each?
== buckets
Syntax: nothing runs
Runtime: stops partway
Logic: wrong answer, no message
== items
1 An opening quote with no closing quote | The text of the program can't be read, so none of it runs.
2 Calling `.trim()` on a value that's `null` | The line is valid. It fails when it runs, with a `TypeError`.
3 A sale price worked out as `price - 10` when the sale is 10 percent | It runs and charges the wrong amount.
2 Using a name that was never made, such as a typo | Valid grammar that fails when the line is reached, with a `ReferenceError`.
3 A countdown that stops at 1 when it should show 0 as well | No error. Only someone who knows what was wanted can tell.
1 A `{` that's never closed | The grammar is broken, so the file is refused.
== why
Syntax errors are the cheapest, because they show up on the first run. Logic errors cost the most: you only find them by comparing the result with what you expected.
@end

### Asking for help

The person you ask only has what you send.

@pic What a good question carries
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="14" width="215" height="70" rx="10"/>
  <text x="117" y="42">1. What I did</text>
  <text class="soft" x="117" y="66">node cart.js</text>
  <rect class="box" x="235" y="14" width="215" height="70" rx="10"/>
  <text x="342" y="42">2. What I expected</text>
  <text class="soft" x="342" y="66">one order's total</text>
  <rect class="mark" x="10" y="96" width="215" height="70" rx="10"/>
  <text x="117" y="124">3. What happened</text>
  <text class="soft" x="117" y="148">the error, as text</text>
  <rect class="box" x="235" y="96" width="215" height="70" rx="10"/>
  <text x="342" y="124">4. What I tried</text>
  <text class="soft" x="342" y="148">checked the spelling</text>
</svg>
== alt
Four cards: what I did, what I expected, what happened with the error as copied text, and what I tried.
@end

Copy the whole error as **text**. A photo of three lines can't be searched or copied.

Before you paste, remove passwords, secret keys for paid services and other people's personal details.

@open A friend writes "my code doesn't work, help??" with a blurry photo. They ran `node cart.js` to print an order's total and got the `TypeError` from the top of this lesson. Write the message they should have sent.
== model
I'm running `node cart.js` in the shop folder. I expected the total of one order. It stopped with this:

```
(the whole error, pasted as text, from "TypeError" to the last "at" line)
```

`PRICES` has tea and coffee but no cocoa, and the order I pass in has cocoa. I checked the spelling. I don't know whether cocoa should have a price or whether the order is a mistake. Who decides what we sell?
== rubric
- Says which command was run and what was expected
- Includes the full error as text
- Says what has already been checked
- Ends with a clear question
@end

@ask
? The error has no line number in my code. Now what?
Work from what you know: what you were doing, and the message. Add a `console.log` near the start of the code involved and move it forward until it stops appearing. The next lesson turns that into a method.
? Should I search for the message?
Yes, after reading it. Remove your own file names and values first, and check that the answer is about the same error in the same language.
? Should I catch errors so they stop appearing?
Catch an error when you know what to do next. Catching it only to silence it turns a loud runtime error into a quiet logic error.
@end

@card In a JavaScript stack trace, which end is the latest call? :: The top, right under the message. In Python it's the bottom.
@card The error was raised inside a library. Which line do you look at? :: The first line in your own code, to see what you handed to the library.
@card What four things go in a request for help? :: What you did, what you expected, what happened (full error as text), and what you've tried.
