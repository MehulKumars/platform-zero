---
title: Scope
goal: Say which variable a name means, and where it can be used.
min: 15
v: 2
---
A bowling alley works out each bill with a small function. It uses a price that's written above it and a price that's written inside it.

@see js One price outside, one inside
const lanePrice = 20;
function bill(games) {
  const shoes = 3;
  return lanePrice * games + shoes;
}
console.log(bill(2));
== output
43
@end

@pic Two places where names are made
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="440" height="170" rx="10"/>
  <text class="start soft" x="24" y="36">your whole program</text>
  <text class="start code" x="24" y="66">lanePrice</text>
  <rect class="main" x="180" y="50" width="250" height="112" rx="8"/>
  <text class="start soft" x="196" y="76">inside bill</text>
  <text class="start code" x="196" y="110">games</text>
  <text class="start code" x="196" y="140">shoes</text>
</svg>
== alt
lanePrice is made in the outer box. games and shoes are made in the inner box, which is the function bill.
@end

@quiz Which name does `bill` use that was made outside its braces?
+ `lanePrice` | Right. It's written above the function, and the function can still use it.
- `shoes` | `shoes` is made on the first line inside the braces.
- `games` | `games` is the parameter, so it belongs to the function.
@end

## Inside stays inside

A name made between braces can only be used between those braces. Here the last line asks for `shoes` from outside.

@see js Asking from outside
function bill(games) {
  const shoes = 3;
  return games * 20 + shoes;
}
console.log(bill(2));
console.log(shoes);
== output
43
ReferenceError: shoes is not defined
@end

The function worked. The last line failed, because out there no `shoes` exists. When you read "is not defined", check the spelling first, then check where the name was made.

@pic Outside can't look in
<svg viewBox="0 0 460 160">
  <rect class="main" x="10" y="20" width="210" height="120" rx="10"/>
  <text class="soft" x="115" y="46">inside bill</text>
  <text class="code" x="115" y="90">shoes = 3</text>
  <rect class="box" x="300" y="56" width="150" height="50" rx="8"/>
  <text x="375" y="87">outside</text>
  <path class="dash open" d="M300 81H232"/>
  <path class="solid" d="M232 75l-9 6 9 6z"/>
  <text class="big" x="260" y="68">✕</text>
</svg>
== alt
A line outside the function tries to reach shoes, inside it, and can't.
@end

The part of a program where a name can be used is called its **scope**.

@word ~scope, scopes :: The part of a program where a name can be used. A variable made between braces has those braces as its scope.

### Any braces do this

It isn't only functions. The braces of an `if` or a loop hold on to their names too.

@spot js A child's lane should cost 5, but this stops with "cost is not defined". Which line is the cause?
== code
function price(age) {  ~~ the parameter age is fine
  if (age < 12) {  ~~ an ordinary test
    const cost = 5;  //!!
  }
  return cost;  ~~ this line is where it stops, but it's asking for a sensible name
}
== why
`cost` is made inside the `if` braces, so it's gone at the `}`. Make it above the `if` with `let`, and only change it inside.
@end

## Looking outward

When your code uses a name, JavaScript looks for it between the nearest braces first. If it isn't there, it looks one level out, then one further out, until it finds it.

@pic The search goes from inside to outside
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="180" rx="10"/>
  <text class="start code" x="24" y="38">alley</text>
  <rect class="box" x="90" y="52" width="344" height="122" rx="8"/>
  <text class="start code" x="104" y="80">name, games</text>
  <rect class="main" x="250" y="94" width="168" height="64" rx="8"/>
  <text x="334" y="131">start here</text>
  <path class="open" d="M250 112L216 92"/>
  <path class="solid" d="M208 87L220 88L214 98z"/>
  <path class="open" d="M90 74L66 50"/>
  <path class="solid" d="M60 44L72 48L64 56z"/>
  <text class="soft" x="170" y="140">1 step out</text>
  <text class="soft" x="50" y="112">2 steps</text>
</svg>
== alt
Three boxes, one inside the next. The search starts in the innermost box and steps outward.
@end

It never looks inward, into braces that sit further in.

@walk js Where each name is found
== code
const alley = "Pinfall";
function receipt(name) {
  const games = 2;
  if (games > 1) {
    console.log(`${name}: ${games} games at ${alley}`);
  }
}
receipt("Ravi");
== step 1
| top level: alley = "Pinfall"
A name made outside every brace.
== step 8
| receipt: name = "Ravi"
The call starts the function.
== step 3
| receipt: games = 2
Made inside the function.
== step 5
| ask: Where is alley found? :: outside the function | inside the if | inside the function
| out: Ravi: 2 games at Pinfall
The `if` braces hold neither `name`, `games` nor `alley`. One step out gives the first two. A second step out gives `alley`.
@end

### Where it's written, not who calls

"One level out" means out in the code as you read it. Which function called which doesn't matter.

@predict js Which word does it use?
const unit = "games";
function describe(n) {
  return `${n} ${unit}`;
}
function run() {
  const unit = "rounds";
  return describe(3);
}
console.log(run());
== options
3 games
3 rounds
== output
3 games
== why
`describe` is written outside `run`. Looking outward from it, the next place is the top level, where `unit` is `"games"`. `run` only calls it.
@end

## Two with one name

You can make a new variable inside braces with a name that's already used outside. Inside, the name means the new one. This is called **shadowing**, because the inner one hides the outer one.

@see js Two lanes
const lane = 4;
function move() {
  const lane = 9;
  console.log(lane);
}
move();
console.log(lane);
== output
9
4
@end

@pic Two boxes, two variables
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="14" width="200" height="110" rx="10"/>
  <text class="soft" x="110" y="40">outside</text>
  <rect class="mark" x="40" y="56" width="140" height="44" rx="8"/>
  <text class="code" x="110" y="83">lane = 4</text>
  <rect class="main" x="250" y="14" width="200" height="110" rx="10"/>
  <text class="soft" x="350" y="40">inside move</text>
  <rect class="mark" x="280" y="56" width="140" height="44" rx="8"/>
  <text class="code" x="350" y="83">lane = 9</text>
</svg>
== alt
The outer lane holds 4. The inner lane, inside move, holds 9. They are separate.
@end

@word ~shadow, shadows, shadowing :: A new variable inside braces that has the same name as one outside, and hides it there.

### The usual accident

Writing `const` or `let` always makes a **new** variable. To change the one that's already there, leave that word out.

@code js Members pay less
A lane costs 20, and members pay 15. Members are being charged 20. Fix `price` so that both cases work.
== starter
function price(isMember) {
  let cost = 20;
  if (isMember) {
    const cost = 15;
  }
  return cost;
}

console.log(price(true));
== solution
function price(isMember) {
  let cost = 20;
  if (isMember) {
    cost = 15;
  }
  return cost;
}

console.log(price(true));
== tests
check("members pay 15", price(true), 15);
check("others pay 20", price(false), 20);
== wrong
function price(isMember) {
  let cost = 15;
  if (isMember) {
    const cost = 15;
  }
  return cost;
}
== wrong
function price(isMember) {
  let cost = 20;
  if (isMember) {
    const discount = 15;
  }
  return cost;
}
== hint
There are two variables called `cost`. Which one does `return` see?
== hint
Delete the word `const` on the inner line.
== why
`cost = 15;` changes the outer variable. With `const` in front, a second one was made and thrown away at the `}`.
@end

## Keep names close

It's tempting to make every variable at the top, so that everything can reach it. Then everything can change it too. This function adds to a `total` that lives outside.

@walk js The second customer pays for the first
== code
let total = 0;
function bill(games) {
  total = total + games * 6;
  return total;
}
console.log(bill(2));
console.log(bill(1));
== step 1
| total = 0
One total, at the top level.
== step 6
| total = 12
| out: 12
The first customer plays 2 games. Right so far.
== step 7
| ask: What does the second customer see for 1 game? :: 18 | 6 | 12
| total = 18
| out: 18
`total` still holds 12 from before. It was never set back to 0.
@end

@pic One total that stays, or a fresh one each time
<svg viewBox="0 0 460 150">
  <text class="start soft" x="10" y="22">outside the function</text>
  <rect class="bad" x="10" y="32" width="200" height="40" rx="8"/>
  <text class="code" x="110" y="58">12, then 18</text>
  <text class="start soft" x="250" y="22">inside the function</text>
  <rect class="good" x="250" y="32" width="90" height="40" rx="8"/>
  <text class="code" x="295" y="58">12</text>
  <rect class="good" x="360" y="32" width="90" height="40" rx="8"/>
  <text class="code" x="405" y="58">6</text>
  <text class="soft" x="110" y="106">carried over</text>
  <text class="soft" x="350" y="106">one for each call</text>
</svg>
== alt
A total outside the function keeps growing. A total inside the function starts again in every call.
@end

Make a variable in the smallest place that needs it. Then each call starts clean, and a reader has less to keep in mind.

@code js A score card that starts at zero
`score` adds up the pins knocked down. The second card comes out too high. Fix it.
== starter
let sum = 0;
function score(pins) {
  for (const n of pins) {
    sum += n;
  }
  return sum;
}

console.log(score([7, 9]));
console.log(score([5, 3]));
== solution
function score(pins) {
  let sum = 0;
  for (const n of pins) {
    sum += n;
  }
  return sum;
}

console.log(score([7, 9]));
console.log(score([5, 3]));
== tests
check("the first card", score([7, 9]), 16);
check("the next card starts again", score([5, 3]), 8);
check("an empty card", score([]), 0);
== wrong
let sum = 0;
function score(pins) {
  for (const n of pins) {
    sum = n;
  }
  return sum;
}
== wrong
function score(pins) {
  for (const n of pins) {
    let sum = 0;
    sum += n;
  }
  return 0;
}
== hint
Where does `sum` live now, and when is it set to 0?
== hint
Move `let sum = 0;` to the first line inside the function, above the loop.
== why
Each call of `score` makes its own `sum`. It has to be above the loop, or it would start again for every pin.
@end

@deep var, hoisting and the call stack
Older code uses `var` instead of `let`. A `var` ignores the braces of an `if` or a loop, and belongs to the whole function around it.

Before running a scope, JavaScript notes every name made in it. This is called **hoisting**. A function written with `function` can be called above its own lines. A `var` holds `undefined` until its line runs. A `let` or `const` throws a `ReferenceError` if you use it early.

Each call gets its own set of variables. The calls that haven't finished are kept in a pile called the **call stack**, the newest on top.
@end

@ask
? Can a function change a variable from outside?
Yes, with `total = total + 1` and no `let`. It works, and it's how the bug above happened. Passing values in and returning results is easier to follow.
? Is shadowing an error?
No. It's allowed and sometimes harmless. It bites when you meant to change the outer variable and made a new one.
@end

@card Where can you use a variable made between braces? :: Only between those braces, including braces nested inside them.
@card Where does JavaScript look for a name? :: Between the nearest braces first, then outward, in the code as written.
@card What happens if you write <code>let</code> again inside a block? :: A second variable is made, which hides the outer one there.
