---
title: Scope, hoisting and the call stack
goal: Say which variable a name means, and when it can be used.
min: 28
needs: js/functions
---
@predict js Two variables, one name. What shows?
const city = "Pune";
function visit() {
  const city = "Kochi";
  console.log(city);
}
visit();
console.log(city);
== options
Kochi\nPune
Kochi\nKochi
Pune\nPune
an error, city is declared twice
== output
Kochi
Pune
== why
There are two separate variables that happen to share a spelling. Inside `visit`, the name `city` means the inner one. Outside, that one can't be seen at all.
@end

The **scope** of a variable is the part of the program where its name can be used. In the guess above, each `city` has its own scope.

These are the three places you'll meet where JavaScript makes a new scope:

- **A file.** Names declared at its top level can be used in the whole file. (When files share code with each other they're called **modules**, which come later.)
- **A function.** Its parameters and the variables declared inside belong to it.
- **A block,** any pair of `{ }` such as the body of an `if` or a loop. This holds for `let` and `const`.

@rule How a name is looked up
1. Look in the scope where the name is written.
2. Not there? Look in the scope around that one, then the one around that, out to the top of the file, and last among the built-in names such as `console`.
3. Stop at the **first** match. An inner variable that hides an outer one of the same name is said to **shadow** it.
4. Nothing anywhere? `ReferenceError`.

"Around" means around **in the code as written**. Which function called which makes no difference.
@end

The search only goes outward. Code outside a block can never look into it.

@predict js Who does `unit` belong to?
const unit = "cm";
function describe(n) {
  return n + unit;
}
function run() {
  const unit = "inch";
  return describe(5);
}
console.log(run());
== options
5cm
5inch
an error
== output
5cm
== why
`describe` is **written** at the top level of the file, so after its own scope it looks there, and finds `"cm"`. It's called from inside `run`, but that doesn't add `run`'s variables to the search.
== step 3
| n = 5
| unit = "cm"
`unit` isn't inside `describe`. One step out is the top of the file, where it's `"cm"`.
== step 9
| n gone
| out: 5cm
The `unit = "inch"` in `run` was never on the path.
@end

@why Why the writing decides
You can find out what a name means by reading upward and outward from it, without running anything. If the caller decided, `describe` could mean something different in each place that uses it, and renaming a variable in `run` could change what `describe` does. This rule is called **lexical scope**, from the text of the program.
@end

## Names exist before their line

Before JavaScript runs the first line of a scope, it reads through it and registers every name declared there. This is called **hoisting**. What differs is the state each name starts in.

@rule What a name holds before its own line has run
| Declared with | Scope | Before its line |
|---|---|---|
| `function f() {}` | the enclosing block or function | ready, you can call it |
| `var x` | the whole **function**, blocks ignored | `undefined` |
| `let x`, `const x`, `class X` | the block | reserved, using it throws `ReferenceError` |

The stretch where a `let` or `const` name is reserved but unusable is called the **temporal dead zone**. It ends when the declaration runs. Even `typeof x` throws in it.

A function stored in a variable, `const f = () => 1`, follows the rule of the **variable**.
@end

@walk js A dead zone catching a mistake
`try` runs a block, and if something in it throws an error, `catch` runs with that error.
== code
const size = "large";
function order() {
  try {
    console.log(size);
  } catch (err) {
    console.log(err.name);
  }
  const size = "small";
  console.log(size);
}
order();
== step 1
| file: size = "large"
The top-level `size` is created.
== step 11
| order: size = (reserved)
`order` is called. Before its first line runs, its own `size` is registered for the whole function body, and left unusable.
== step 4
| ask: What happens here? :: ReferenceError | it shows large | it shows small | it shows undefined
| out: ReferenceError
The lookup starts in `order` and finds `size` there at once, so it never goes out to `"large"`. The variable it found isn't ready, and that throws.
== step 8
| order: size = "small"
The declaration runs. The dead zone is over.
== step 9
| out: small
Now the same name works.
@end

@sort Each line runs **before** the declaration below it in the same scope. What happens?
== buckets
It works
You get undefined
It throws an error
== items
1 `greet();` then later `function greet() {}` | A function declaration is ready from the start of its scope.
2 reading `total` then later `var total = 5;` | The `var` name exists and holds `undefined` until its line.
3 reading `total` then later `let total = 5;` | `let` is in its dead zone.
3 `greet();` then later `const greet = () => {};` | The variable is a `const`, so it's in its dead zone. The function doesn't exist yet.
3 `greet();` then later `var greet = function () {};` | `greet` is `undefined` at this point, and calling `undefined` throws a `TypeError`.
== why
Only the `function` form gives you the function early. The other forms give you a variable, and the variable's own rule applies.
@end

`var` is the old keyword, and you'll meet it in older code. A block doesn't stop it.

@predict js
function grade(score) {
  var result = "fail";
  if (score > 40) {
    var result = "pass";
    let note = "well done";
  }
  console.log(result);
  console.log(typeof note);
}
grade(70);
== output
pass
undefined
== why
Both `var result` lines name **one** variable belonging to `grade`, so the second one overwrites the first. `note` was made with `let`, so it ended with the `if` block. Out here there's no `note`, and `typeof` of a name that doesn't exist gives `"undefined"` without an error.
@end

@why Why there are two sets of rules
The first JavaScript, unlike C which it looks like, gave blocks no scope of their own, and `var` still works that way. Changing it would have broken pages already on the web. So in 2015 `let` and `const` were added next to it, with block scope and the dead zone, which turns "used too early" from an `undefined` into an error.
@end

@spot js This throws a ReferenceError. Which line is the cause?
== code
const rate = 0.18;  ~~ a fine top-level constant
function priceWithTax(price) {
  const total = price + tax;  //!!
  const tax = price * rate;  ~~ correct on its own, but it comes too late for the line above
  return total;  ~~ never reached
}
console.log(priceWithTax(100));  ~~ an ordinary call
== why
`tax` is read one line before it's declared. It's reserved for this function, so it can't be used yet. Swap the two lines.
@end

## The call stack

A function can be called again before an earlier call has finished. So each **call** gets its own private space for its parameters and variables, called a **frame**.

The frames are kept in the **call stack**. A stack is a pile: you add to the top and remove from the top. A call adds a frame, `return` removes it, and the code that made the call carries on where it stopped.

```js
function inner(n) {
  return n + 2;
}
function outer(n) {
  const got = inner(n * 2);
  return got * 10;
}
console.log(outer(3));
```

@order js Using the code above, put what happens in order
== lines
console.log("outer starts with n = 3");
console.log("inner starts with n = 6");
console.log("inner returns 8");
console.log("outer returns 80");
console.log("80 is shown");
== extra
console.log("inner starts with n = 3");
== output
outer starts with n = 3
inner starts with n = 6
inner returns 8
outer returns 80
80 is shown
== why
`outer` waits, half done, while `inner` runs. Both have a variable called `n`, holding 3 in one frame and 6 in the other.
@end

A function may even call **itself**. That's **recursion**. It needs a **base case**, an input it answers without calling again, and every other call must move closer to that case.

@walk js sumTo(3), frame by frame
`sumTo(n)` adds the whole numbers from 1 to `n`.
== code
function sumTo(n) {
  if (n === 1) return 1;
  return n + sumTo(n - 1);
}
console.log(sumTo(3));
== step 5
| row Call stack: file
The top-level code asks for `sumTo(3)`.
== step 3
| row Call stack: file | sumTo n=3
3 isn't the base case. Before it can add, it needs `sumTo(2)`, so this frame waits.
== step 3
| row Call stack: file | sumTo n=3 | sumTo n=2
A new frame with its own `n`. It waits too.
== step 2
| row Call stack: file | sumTo n=3 | sumTo n=2 | sumTo n=1
| ask: What happens now? :: it returns 1 and its frame is removed | it calls sumTo(0) | all three frames return together
The base case answers without another call.
== step 3
| row Call stack: file | sumTo n=3 | sumTo n=2
The frame for 2 gets the 1. Its `n` is still 2, so it returns 3.
== step 3
| row Call stack: file | sumTo n=3
The frame for 3 gets 3 and returns 6.
== step 5
| row Call stack: file
| out: 6
The stack is back to where it started.
@end

The stack has a limited size. Without a base case the frames pile up until the engine, the program running your JavaScript, throws an error. Chrome and Safari call it a `RangeError`, "Maximum call stack size exceeded". Firefox calls it an `InternalError`, "too much recursion".

@code js Add up the digits
Write `digitSum(n)` for a whole number `n` of 0 or more, using recursion and no loop. `digitSum(472)` is 4 + 7 + 2, which is 13.
== starter
function digitSum(n) {

}
== solution
function digitSum(n) {
  if (n < 10) return n;
  return (n % 10) + digitSum(Math.floor(n / 10));
}
== tests
check("zero", digitSum(0), 0);
check("one digit", digitSum(7), 7);
check("three digits", digitSum(472), 13);
check("zeros inside", digitSum(1005), 6);
check("long", digitSum(999999), 54);
== wrong
function digitSum(n) {
  if (n < 10) return n;
  return (n % 10) + digitSum(n / 10);
}
== hint
`n % 10` is the last digit. What number is left when you take that digit away?
== hint
`Math.floor(n / 10)` turns 472 into 47.
== hint
The base case is a number with one digit: it's its own sum.
== why
Each call handles one digit and passes a shorter number on, so it must reach a single digit. Without `Math.floor`, 47.2 is passed on and the fractions get added in too.
@end

@code js Flatten lists inside lists
Write `flatten(list)`, which returns all the values from an array and from every array inside it, at any depth, in order, as one flat array. `[1, [2, [3]]]` becomes `[1, 2, 3]`.

Two tools: `Array.isArray(x)` tells you whether `x` is an array, and `out.push(x)` adds `x` to the end of the array `out`.
== starter
function flatten(list) {
  const out = [];

  return out;
}
== solution
function flatten(list) {
  const out = [];
  for (const item of list) {
    if (Array.isArray(item)) {
      for (const inner of flatten(item)) out.push(inner);
    } else {
      out.push(item);
    }
  }
  return out;
}
== tests
check("already flat", flatten([1, 2]), [1, 2]);
check("one level", flatten([1, [2, 3], 4]), [1, 2, 3, 4]);
check("deep", flatten([1, [2, [3, [4]]]]), [1, 2, 3, 4]);
check("empty arrays vanish", flatten([[], [1, []]]), [1]);
check("strings stay whole", flatten(["ab", ["cd"]]), ["ab", "cd"]);
const first = flatten([1]);
check("a second call starts empty", flatten([2]), [2]);
check("the first result is unchanged", first, [1]);
== wrong
function flatten(list) {
  const out = [];
  for (const item of list) {
    if (Array.isArray(item)) {
      for (const inner of item) out.push(inner);
    } else {
      out.push(item);
    }
  }
  return out;
}
== hint
Go through the items. For each one, there are two cases: it's an array, or it isn't.
== hint
If it's an array, which function do you already have that turns it into a flat one? You're writing it.
== hint
Push each value of `flatten(item)` into `out`.
== why
You don't need to know the depth. Each call flattens its own level and trusts the calls below for the rest. An array with no arrays inside is the base case. Every call has its own `out`, because every call has its own frame.
@end

@ask
? Is it true that `let` isn't hoisted?
The name is registered for the whole block, which is why it shadows outer names from the first line. It can't be used until its declaration runs. People who say "not hoisted" mean that second part.
? Loop or recursion?
Use a loop for a flat list. Recursion fits data that contains more of itself, such as folders inside folders, because the stack remembers where you were in each level.
@end

@card What decides which variable a name means? :: Where the code is written. Look in the current scope, then outward. Who called the function doesn't matter.
@card What happens if you read a <code>let</code> variable before its line? :: A <code>ReferenceError</code>. The name is reserved in that block but not usable yet.
@card What two things does recursion need? :: A base case that doesn't call again, and calls that each move closer to it.
