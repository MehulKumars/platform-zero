---
title: Functions
goal: Write functions that take values and give one back.
min: 26
---
@predict js Guess both lines before you run it
function double(n) {
  console.log(n * 2);
}
const result = double(4);
console.log(result);
== options
8\n8
8\nundefined
8
undefined\n8
== output
8
undefined
== why
`double` shows 8 on the screen, but it never hands anything back. So `result` receives `undefined`, the value that means "nothing was put here". Showing a number and giving a number back are two different jobs, and this lesson is about the second one.
@end

A **function** is a block of code with a name, which you can run whenever you want. You've already used some: `console.log` and `Number` are functions that were ready for you to use. Now you write your own.

```js
function add(a, b) {
  return a + b;
}

const total = add(3, 4);
```

The first three lines **define** the function. They run none of the code inside. `add(3, 4)` **calls** it, and that's when the body, the part between `{ }`, runs.

The names `a` and `b` in the definition are **parameters**. The values `3` and `4` in the call are **arguments**. Each call creates the parameters afresh and puts the arguments in them, in order.

@rule What a call does, in order
1. Work out each argument, left to right, down to a value.
2. Put those values into the parameters, first to first, second to second.
3. Run the body from the top.
4. At `return x`, work out `x` and stop **at once**. Lines after it don't run.
5. The whole call, `add(3, 4)`, now stands for the returned value. A body that ends without `return`, or has a bare `return;`, gives `undefined`.
@end

@walk js Two calls, one inside the other
The inner call has to finish first, because its result is the outer call's argument.
== code
function greet(name) {
  return "hello " + name;
}
function shout(text) {
  return text.toUpperCase() + "!";
}
console.log(shout(greet("Meera")));
== step 1 4
Both functions are defined. Nothing inside them has run.
== step 7
| waiting = shout( … )
To call `shout`, JavaScript needs its argument. The argument is itself a call, `greet("Meera")`, so that goes first.
== step 1
| name = "Meera"
`greet` starts. Its parameter `name` receives `"Meera"`.
== step 2
| name gone
| waiting = shout("hello Meera")
`return` joins the two strings and hands the result back. The call `greet("Meera")` is replaced by `"hello Meera"`, and `name` is gone.
== step 4
| ask: What goes into `text`? :: "hello Meera" | "Meera" | greet("Meera")
| text = "hello Meera"
`shout` receives the finished string. It never sees the call that made it, only the value.
== step 5
| text gone
| waiting = console.log("HELLO MEERA!")
The text is turned into capitals, `"!"` is added, and that goes back.
== step 7
| waiting gone
| out: HELLO MEERA!
Now `console.log` has its argument and shows it.
@end

@order js Build a program that prints the price of three tickets with a booking fee
== lines
function ticketCost(count) {
  const base = count * 120;
  return base + 30;
}
console.log(ticketCost(3));
== extra
  console.log(base + 30);
return ticketCost(3);
== output
390
== why
The function works out the price and **returns** it, and the line outside decides to show it. If the function only logged the number, nobody could add it to a bill later.
@end

## When the arguments don't match

JavaScript doesn't check that you passed the right number of arguments. A parameter with no argument holds `undefined`. An argument with no parameter is ignored. No error either way.

You can give a parameter a **default value**, used when nothing arrives: `function greet(name = "friend")`.

@predict js
function label(text, unit = "kg") {
  return text + " " + unit;
}
console.log(label(5));
console.log(label(5, "g", "extra"));
console.log(label(5, undefined));
console.log(label(5, null));
== output
5 kg
5 g
5 kg
5 null
== why
The default is used when the parameter would otherwise be `undefined`: when the argument is missing, or when you pass `undefined` yourself. `null` is a value somebody chose, so it's kept. The third argument in line two has nowhere to go and is dropped.
@end

When you don't know how many arguments will come, write `...` before the last parameter. It's called a **rest parameter**, and it gathers all the remaining arguments into an **array**, which is a list of values.

```js
function sum(...numbers) {      // sum(2, 3, 4) makes numbers the list [2, 3, 4]
  let total = 0;
  for (const n of numbers) total = total + n;
  return total;
}
```

`sum()` gets an empty list, the loop runs zero times, and the answer is 0.

## A function is a value

You can also write a function where a value goes. This is a **function expression**, and here it's stored in a `const`:

```js
const square = function (n) { return n * n; };
```

The **arrow function** is a shorter way to write the same job, added to the language in 2015:

```js
const square = (n) => n * n;          // no braces: the result is returned for you
const squareToo = (n) => {            // braces: a normal body, so write return
  return n * n;
};
const makeUser = () => ({ ok: true }); // returning an object: wrap it in ( )
```

The brackets around the object are needed because a `{` right after `=>` is read as the start of a body.

@fill js Turn this into a one-line arrow function that gives the area of a rectangle
== code
const area = (width, height) [[=>]] width [[*]] height;
console.log(area(3, 5));
== output
15
== why
With no braces after `=>`, the expression on the right is the returned value. There's no `return` to write.
@end

@predict js
const twice = (n) => { n * 2; };
const thrice = (n) => n * 3;
console.log(twice(10), thrice(10));
== options
20 30
undefined 30
undefined undefined
== output
undefined 30
== why
`twice` has braces, so it has a normal body. The body works out `n * 2` and throws the answer away, because there's no `return`. Braces need `return`.
@end

Because a function is a value, you can store it, pass it to another function, and get one back from a function. A function you pass in for someone else to call is a **callback**.

The name alone, `square`, means the function itself. With brackets, `square(4)`, it means "run it now and give me the result".

@walk js Passing a function in
== code
function applyTwice(fn, value) {
  return fn(fn(value));
}
const addTen = (n) => n + 10;
console.log(applyTwice(addTen, 1));
== step 5
| fn = addTen (the function)
| value = 1
`addTen` has no brackets here, so nothing is called yet. The function itself goes into the parameter `fn`.
== step 2
| ask: What does the inner `fn(value)` give? :: 11 | 1 | 21
| inner = 11
`fn` is `addTen`, so `fn(value)` is `addTen(1)`, which is 11.
== step 2
| outer = 21
The outer call receives 11 and gives 21.
== step 5
| fn gone
| value gone
| inner gone
| outer gone
| out: 21
`applyTwice` returns 21, and it's shown.
@end

@spot js The reminder should appear after two seconds. It appears at once. Which line?
== code
function remind() {
  console.log("Drink some water");  ~~ showing the message is this function's whole job
}
const delay = 2000;  ~~ milliseconds, so this is two seconds
setTimeout(remind(), delay);  //!!
== why
`setTimeout(fn, ms)` is a built-in function that calls `fn` later, after `ms` thousandths of a second. It needs the function itself. `remind()` calls it **now**, on the way to working out the argument, and passes on what it returned, `undefined`. Write `setTimeout(remind, delay)`.
@end

@why Why functions are values
Brendan Eich, who made JavaScript, was hired by Netscape with the promise of putting Scheme, a language built around passing functions about, into the browser. The bosses then wanted something that looked like Java, but he kept Scheme's idea that a function is a value like any other. It's why you can tell a button "run **this** when clicked". Without it you'd need a special piece of syntax for every place where code should run later.

The second spelling, arrows, came in 2015. They're shorter, and they treat the word `this` differently, which gets its own lesson.
@end

@code js Keep a number inside limits
A volume control must never go below `min` or above `max`. Write `clamp(n, min, max)`: it returns `n` when it's inside the limits, and the nearer limit when it's outside.
== starter
function clamp(n, min, max) {

}
== solution
function clamp(n, min, max) {
  if (n < min) return min;
  if (n > max) return max;
  return n;
}
== tests
check("inside", clamp(5, 0, 10), 5);
check("too low", clamp(-3, 0, 10), 0);
check("too high", clamp(14, 0, 10), 10);
check("on the edge", clamp(10, 0, 10), 10);
check("other limits", clamp(1, 20, 30), 20);
== wrong
function clamp(n, min, max) {
  if (n < min) console.log(min);
  else if (n > max) console.log(max);
  else console.log(n);
}
== hint
There are three cases: below, above, and in between. Which value comes back in each?
== hint
`if (n < min) return min;` ends the function right there, so the next line only sees numbers that aren't too low.
== why
Each `return` leaves at once, so you don't need `else`. After the two `if` lines, the only numbers left are the ones inside the limits.
@end

@code js Join two functions into one
Write `compose(f, g)`. It returns a **new function** which takes one value, gives it to `g`, then gives `g`'s result to `f`. So `compose(f, g)(x)` is `f(g(x))`.
== starter
function compose(f, g) {

}
== solution
function compose(f, g) {
  return (x) => f(g(x));
}
== tests
const addOne = (n) => n + 1;
const double = (n) => n * 2;
check("gives back a function", typeof compose(addOne, double), "function");
check("g runs first", compose(addOne, double)(5), 11);
check("the other order", compose(double, addOne)(5), 12);
check("works with text", compose((s) => s + "!", (s) => s.toUpperCase())("hi"), "HI!");
let calls = 0;
compose((n) => n, (n) => { calls = calls + 1; return n; });
check("nothing runs until the new function is called", calls, 0);
== wrong
function compose(f, g) {
  return (x) => g(f(x));
}
== hint
`compose` doesn't receive `x`. It receives two functions and must return a third.
== hint
Start with `return (x) => ...;` and write what should happen to `x`.
== hint
The innermost call runs first: `f(g(x))`.
== why
The new function can still use `f` and `g` after `compose` has finished. How it manages that is the subject of the lesson on closures. For now, notice the two moments: `compose` only builds the function, and `f` and `g` run later.
@end

## Functions you can trust

A **pure** function gives the same result every time for the same arguments, and changes nothing outside itself. `clamp` is pure. A function that adds to a variable defined outside it, shows text, or uses `Math.random()` is not.

Programs need both kinds. The habit is to keep the working out in pure functions, which you can test with one line, and keep the showing and saving in a few other places.

@quiz Which of these functions is pure?
- `const roll = () => Math.random();` | It takes nothing and still gives a different result each time.
- `function add(n) { total = total + n; return total; }` | It changes `total`, which lives outside, so calling `add(1)` twice gives two different answers.
+ `const withTax = (price) => price * 1.18;` | The same price always gives the same result, and nothing else is touched.
- `function show(n) { console.log(n); }` | Writing to the screen is a change outside the function.
@end

@ask
? Should I write `function` or arrows?
Use `function` for the named functions that make up your program, and arrows for short ones you pass to other functions. Teams differ, so follow the code you're working in.
? Can a function return two values?
It returns one value. That value can be an array or an object holding as many as you like, which the next few lessons cover.
@end

@card What does a function give back when it has no <code>return</code>? :: <code>undefined</code>, even if it showed something with <code>console.log</code>.
@card What's the difference between <code>f</code> and <code>f()</code>? :: <code>f</code> is the function itself. <code>f()</code> runs it now and stands for the result.
@card When is a default parameter used? :: When the argument is missing or is <code>undefined</code>. Not for <code>null</code>.
