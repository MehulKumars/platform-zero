---
title: Values and equality
goal: Declare names safely and compare values without surprises.
min: 8
---
@predict js
console.log("5" + 3);
console.log("5" - 3);
console.log(1 == "1", 1 === "1");
== output
53
2
true false
== why
With `+`, one piece of text turns the whole thing into text. `-` only makes sense for numbers, so JavaScript converts. `==` converts before comparing and `===` doesn't.
@end

You can dodge most of JavaScript's odd corners with two habits:

- Use `const` by default, and `let` when the name must move. Never `var`.
- Compare with `===` and `!==`.

```js
const name = "Meera";
let score = 0;
score += 10;
console.log(`${name} has ${score}`);   // backticks fill in ${...}
```

@predict js
const list = [1, 2];
list.push(3);
console.log(list.length);
const a = { x: 1 };
const b = { x: 1 };
console.log(a === b);
== output
3
false
== why
`const` stops the **name** from moving. The array it points at can still change. Two objects are `===` only if they're the very same object, whatever's inside them.
@end

@code js Safe defaults
Return the user's chosen volume, or 50 if they haven't chosen one. Zero is a real choice: some people want silence.
== starter
function volume(settings) {
  return settings.volume || 50;
}
== solution
function volume(settings) {
  return settings.volume ?? 50;
}
== tests
check("chosen", volume({ volume: 80 }), 80);
check("not chosen", volume({}), 50);
check("null counts as not chosen", volume({ volume: null }), 50);
check("silence is respected", volume({ volume: 0 }), 0);
== wrong
function volume(settings) {
  return settings.volume ? settings.volume : 50;
}
== hint
`||` falls back on anything "falsy": `0`, `""`, `NaN`, `null`, `undefined` and `false`.
== hint
Another operator falls back only on `null` and `undefined`. It's two question marks.
== why
`??` asks "is it missing?" while `||` asks "is it falsy?". Its partner `?.` stops safely on missing things: `user?.address?.city`.
@end

@quiz Which of these is `true`?
- `NaN === NaN` | NaN ("not a number") isn't equal to anything, itself included. Use `Number.isNaN(x)`.
+ `typeof null === "object"` | A bug from 1995 that can never be fixed, because too much code relies on it.
- `[] === []` | Two separate arrays, so not the same object.

@end

@ask
? `null` or `undefined`?
`undefined` means nobody set it. `null` means someone deliberately set it to nothing. Many codebases use only one of them on purpose.
? Do I need semicolons?
JavaScript usually adds them for you, with a few traps. Use a formatter such as Prettier and stop thinking about it.
? Are there whole numbers?
Every normal number is a 64-bit decimal, exact for whole numbers up to about 9 quadrillion. Beyond that, use `BigInt`: `123n`.
@end

@card <code>??</code> or <code>||</code>? :: <code>??</code> falls back only on null and undefined. <code>||</code> also replaces 0, "" and false.
@card What does <code>const</code> protect? :: The name, not the contents. You can still push to a const array.
