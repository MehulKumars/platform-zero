---
title: Comparing values
goal: Predict ===, ==, the less-than family and Object.is from their rules.
min: 25
---
A sign-up form checks that a new password isn't the same as the old one. A game checks whether a score has reached 100. Every check like that rests on a comparison, and JavaScript has more than one kind of "the same".

@predict js Commit to an answer for each line
console.log(1 == "1");
console.log(1 === "1");
console.log(0 == "");
console.log("0" == "");
== options
true\nfalse\ntrue\ntrue
true\nfalse\ntrue\nfalse
true\nfalse\nfalse\nfalse
false\nfalse\ntrue\nfalse
== output
true
false
true
false
== why
`==` converts when the two types differ, and `===` never does. So `0 == ""` turns the empty string into 0. But `"0" == ""` compares two strings, so nothing is converted, and they're different strings. 0 "equals" both of them, and they don't equal each other.
@end

`===` is called **strict equality** and `==` **loose equality**. Both answer with `true` or `false`. Their opposites are `!==` and `!=`, which give the reverse answer.

## Strict equality

@rule What a === b does
1. If `a` and `b` have different types, the answer is `false`.
2. If both are numbers, compare the numbers. `NaN` is equal to nothing, not even `NaN`. `0` and `-0` are equal.
3. If both are any other primitive, such as strings or booleans, they're equal when they're the same value: the same characters, or both `true`, and so on.
4. If both are objects (arrays included), they're equal only when they are **the very same object**.
@end

The last rule catches most people once. Each time you write `[...]` or `{...}`, you make a new object.

@predict js
const first = [1, 2];
const second = [1, 2];
const third = first;
console.log(first === second);
console.log(first === third);
console.log(first[0] === second[0]);
== output
false
true
true
== why
`first` and `second` hold two separate arrays that happen to contain the same things. `third = first` doesn't make an array: it gives the one array a second name. The items themselves are numbers, and numbers are compared by value.
@end

@why Why objects aren't compared by their contents
Comparing contents has no single right answer. Should two objects match if one has an extra property set to `undefined`? How deep should the check go into objects inside objects, and what if an object contains itself? Asking "is this the same object?" has one answer and takes the same tiny time for any size. When you need to compare contents, you write that check for your own data and decide those questions yourself.
@end

## Loose equality

`==` follows a list of steps. It stops at the first one that fits, and some steps change a value and start again from the top. The conversions are the ones you learned for `Number` and for objects.

@rule What a == b does, in order
1. Same type: do what `===` does.
2. One is `null` and the other `undefined`: `true`.
3. A number and a string: turn the string into a number, and compare.
4. A bigint and a string: turn the string into a bigint, and compare.
5. Either is a boolean: turn the boolean into a number, and **start again**.
6. A primitive (string, number, bigint or symbol) and an object: ask the object for a primitive, and **start again**.
7. A bigint and a number: `true` if they stand for the same number.
8. Anything else: `false`.
@end

Step 2 is the only place `null` and `undefined` appear. They equal themselves and each other, and nothing else: `null == 0` and `undefined == ""` fall through to step 8.

Step 5 is the odd one. It's the **boolean** that gets converted, never the other value into a boolean.

@walk js "0" == false
== step
| expr: "0" == false
A string and a boolean. Steps 1 to 4 don't fit. Step 5 does, because one side is a boolean.
== step
| expr: "0" == «0»
`false` becomes the number 0. Start again from the top.
== step
| ask: Which step fits "0" == 0? :: 3, the string becomes a number | 1, they are the same type | 8, so the answer is false
| expr: «0» == 0
A string and a number: step 3. `"0"` becomes 0.
== step
| expr: «true»
Same type now, and the same number. Yet `Boolean("0")` is `true`. So `== false` doesn't ask whether something is falsy.
@end

@walk js [] == ![], which looks impossible
An empty array equals "not itself". One new sign is needed: `!` turns a value into a boolean, using the truthy and falsy list, and then flips it.
== step
| expr: [] == ![]
`!` goes first. It applies to the array on the right.
== step
| expr: [] == «false»
An array is truthy, and the opposite of `true` is `false`.
== step
| expr: [] == «0»
An object and a boolean: step 5 turns the boolean into 0.
== step
| ask: What happens to [] next? :: it becomes "" | it becomes false | it becomes NaN
| expr: «""» == 0
Step 6. The empty array is asked for a primitive and gives the empty string.
== step
| expr: «0» == 0
Step 3: the empty string becomes 0.
== step
| expr: «true»
Every step was ordinary. The surprise comes from the two sides being converted for different reasons: `![]` used the boolean table, and `==` never does.
@end

@sort Which rule settles each comparison first?
== buckets
Same type, no conversion
null or undefined, never converted
Something is turned into a number
An object is asked for a primitive
== items
1 "abc" == "ABC" | Two strings. Capital letters are different characters, so false.
3 "7" == 7 | Step 3, a number and a string.
2 undefined == null | Step 2.
4 [5] == 5 | Step 6. The array gives "5", then step 3 finishes.
3 true == 2 | Step 5. true becomes 1, and 1 isn't 2.
1 NaN == NaN | Both are numbers, so it works like ===, and NaN equals nothing.
2 undefined == 0 | false. Step 2 only pairs undefined with null, no later step converts undefined, and so it reaches step 8.
1 [] == [] | Two objects are the same type. Two separate arrays, so false.
== why
`null` and `undefined` are never turned into numbers by `==`, which is why `undefined == 0` is `false`. Any time you aren't sure, walk down the list from step 1.
@end

@why Why == converts at all
The conversions were added after the first ten days of JavaScript, because early users asked for them. One case was a web server's status code: they wanted the string `"404"` to equal the number `404`. Later, Brendan Eich, who made the language, removed most of the converting from `==` in JavaScript 1.2. When the language was being standardised, it was judged too late, because existing pages would break, and version 1.3 put the old behaviour back. `===` came through the standard as a second operator, which broke nothing.
@end

@quiz Which of these are `true`? Pick all of them.
+ `"" == false` | `false` becomes 0, then `""` becomes 0.
- `"false" == false` | `false` becomes 0, then `"false"` becomes `NaN`. `NaN` equals nothing.
- `undefined == 0` | `undefined` equals only `null` and itself. No conversion happens.
+ `"\n" == 0` | A line break is blank space, so the string becomes 0.
- `({ a: 1 }) == ({ a: 1 })` | Two objects are compared by identity with `==` too.
+ `"1.0" == 1` | The string becomes the number 1. With two strings, `"1.0" == "1"` would be `false`.
@end

## Which one to use

Use `===` and `!==`. You then know from the two values alone what the answer will be. If one side is text from a form, convert it yourself first: `Number(text) === 18`.

There is one habit where `==` is widely accepted: `value == null` is `true` exactly when `value` is `null` or `undefined`, because of step 2. It's a short way to ask "is anything there?" without rejecting `0` or `""`.

## Less than and greater than

`<`, `>`, `<=` and `>=` convert too, by a different list.

@rule What a < b does (and the other three)
1. Ask any object for a primitive, preferring a number.
2. If **both** are now strings, compare them character by character, by character code. No numbers are involved.
3. Otherwise turn both into numbers and compare.
4. If either number is `NaN`, the answer is `false`, for all four operators.
@end

@predict js
console.log("10" < "9");
console.log("10" < 9);
console.log(null == 0);
console.log(null >= 0);
console.log(undefined >= 0, undefined < 0);
== output
true
false
false
true
false false
== why
Two strings are compared as text, and `"1"` comes before `"9"`, so `"10"` is "less". With one number in the pair, `"10"` becomes 10. `null == 0` uses the `==` list, where `null` matches only `null` and `undefined`, but `>=` uses this list, where `null` becomes 0. And `undefined` becomes `NaN`, so both questions are `false`.
== step
| expr: "10" < "9"
Both sides are strings, so rule 2: compare the first characters, `"1"` and `"9"`. `"1"` has the lower code.
== step
| expr: «true»
Decided by the first character. The rest is never looked at.
== step
| expr~: "10" < 9
Now one side is a number, so rule 3 applies: `"10"` becomes 10, and 10 isn't less than 9. The last three lines work the same way: find which list the operator uses, then convert.
@end

`list.indexOf(x)` gives the position of `x` in an array, counting from 0, or `-1` if it isn't there. It decides "is this it?" with `===`.

@spot js This should report that a reading failed. It says everything is fine. Which line is wrong?
== code
const readings = [21.5, NaN, 19];  ~~ a failed sensor reading stored as NaN is normal
const position = readings.indexOf(NaN);  //!!
const failed = position !== -1;  ~~ the right test for an indexOf result
console.log(failed);  ~~ only prints
== why
`indexOf` uses `===`, and `NaN === NaN` is `false`, so it can never find `NaN`. Write `readings.includes(NaN)`, which answers `true` or `false` and does treat `NaN` as matching `NaN`.
@end

## A third kind of same

`Object.is(a, b)` works like `===` with two differences: `Object.is(NaN, NaN)` is `true`, and `Object.is(0, -0)` is `false`. It asks whether two values can't be told apart. You'll rarely call it, but tools you'll use later, such as React, rely on it to notice that a value changed.

@code js Build Object.is yourself
Make `sameValue(a, b)` answer the way `Object.is` does, without using it. The `if` lines are ready: each returns early when its name is `true`. Replace the two `false` values. `p && q` is `true` when both `p` and `q` are.
== starter
function sameValue(a, b) {
  const bothNaN = false;
  const oppositeZeros = false;
  if (bothNaN) { return true; }
  if (oppositeZeros) { return false; }
  return a === b;
}
== solution
function sameValue(a, b) {
  const bothNaN = Number.isNaN(a) && Number.isNaN(b);
  const oppositeZeros = a === 0 && b === 0 && 1 / a !== 1 / b;
  if (bothNaN) { return true; }
  if (oppositeZeros) { return false; }
  return a === b;
}
== tests
check("same text", sameValue("tea", "tea"), true);
check("different types", sameValue(5, "5"), false);
check("NaN matches NaN", sameValue(NaN, NaN), true);
check("two different words don't match", sameValue("x", "y"), false);
check("0 and -0 differ", sameValue(0, -0), false);
check("-0 and 0 differ", sameValue(-0, 0), false);
check("-0 matches -0", sameValue(-0, -0), true);
check("0 matches 0", sameValue(0, 0), true);
check("two separate arrays differ", sameValue([], []), false);
== wrong
function sameValue(a, b) {
  const bothNaN = isNaN(a) && isNaN(b);
  const oppositeZeros = a === 0 && b === 0 && 1 / a !== 1 / b;
  if (bothNaN) { return true; }
  if (oppositeZeros) { return false; }
  return a === b;
}
== wrong
function sameValue(a, b) {
  const bothNaN = Number.isNaN(a) && Number.isNaN(b);
  const oppositeZeros = a === 0 && b === -0;
  if (bothNaN) { return true; }
  if (oppositeZeros) { return false; }
  return a === b;
}
== hint
`Number.isNaN(x)` is `true` only for the real `NaN`. It doesn't convert first.
== hint
`0 === -0`, so comparing them directly can't separate them. What do `1 / 0` and `1 / -0` give?
== hint
`oppositeZeros` needs three things at once: `a === 0`, `b === 0`, and `1 / a !== 1 / b`.
== why
`1 / 0` is `Infinity` and `1 / -0` is `-Infinity`, which `===` can tell apart. The older function `isNaN`, without `Number.` in front, converts first, so it calls `"x"` and `"y"` both `NaN`.
@end

@code js Rebuild == for yourself
Write the logic of `==` for numbers, strings, booleans, `null` and `undefined`. Use only `===`, `Number` and `typeof`. `p || q` is `true` when at least one of the two is.

Fill in the four expressions. Test your plan on paper with `"1" == true` and `null == 0` first.
== starter
function looseEquals(a, b) {
  const sameType = typeof a === typeof b;
  if (sameType) { return false; }

  const aIsNothing = false;
  const bIsNothing = false;
  if (aIsNothing || bIsNothing) { return false; }

  return false;
}
== solution
function looseEquals(a, b) {
  const sameType = typeof a === typeof b;
  if (sameType) { return a === b; }

  const aIsNothing = a === null || a === undefined;
  const bIsNothing = b === null || b === undefined;
  if (aIsNothing || bIsNothing) { return aIsNothing && bIsNothing; }

  return Number(a) === Number(b);
}
== tests
check("same type, same value", looseEquals("tea", "tea"), true);
check("two different strings stay different", looseEquals("0", ""), false);
check("null matches undefined", looseEquals(null, undefined), true);
check("null matches null", looseEquals(null, null), true);
check("null doesn't match 0", looseEquals(null, 0), false);
check("undefined doesn't match an empty string", looseEquals(undefined, ""), false);
check("null doesn't match false", looseEquals(false, null), false);
check("a string and a number", looseEquals(" 5 ", 5), true);
check("a string and a boolean", looseEquals("1", true), true);
check("the word true isn't true", looseEquals("true", true), false);
check("NaN matches nothing", looseEquals(NaN, "NaN"), false);
== wrong
function looseEquals(a, b) {
  const sameType = typeof a === typeof b;
  if (sameType) { return a === b; }
  const aIsNothing = false;
  const bIsNothing = false;
  if (aIsNothing || bIsNothing) { return false; }
  return Number(a) === Number(b);
}
== wrong
function looseEquals(a, b) {
  const sameType = typeof a === typeof b;
  if (sameType) { return a === b; }
  const aIsNothing = a === null || a === undefined;
  const bIsNothing = b === null || b === undefined;
  if (aIsNothing || bIsNothing) { return aIsNothing && bIsNothing; }
  return Boolean(a) === Boolean(b);
}
== hint
Go down the `==` list. Same type is step 1. What should the second `return` answer when at least one side is `null` or `undefined`?
== hint
`typeof null` and `typeof undefined` differ, so that pair gets past the first check. It should be `true` only if **both** are nothing.
== hint
Once the types differ and neither is `null` or `undefined`, you have some mix of number, string and boolean. Steps 3 and 5 both end the same way: `Number(a) === Number(b)`.
== why
For these five types the eight steps shrink to three: same type, the two "nothings", and otherwise compare as numbers. A boolean against a string takes two trips through the list, but it lands on the same answer as converting both at once.
@end

@deep Where the pieces come from
The language specification names these operations. `===` is *IsStrictlyEqual*, `==` is *IsLooselyEqual*, the less-than family shares *IsLessThan*, and `Object.is` is *SameValue*. `includes` uses a fourth, *SameValueZero*, which matches `NaN` with `NaN` and also treats `0` and `-0` as equal.

`a <= b` isn't worked out as "`a < b` or `a == b`". It's worked out as "not `b < a`", with `NaN` giving `false`. That's why `null <= 0` is `true` while both `null < 0` and `null == 0` are `false`.
@end

@ask
? Is `===` faster than `==`?
When both sides have the same type they do the same work, because step 1 of `==` is `===`. Choose `===` because it's predictable.
? How do I compare two arrays by their contents?
Compare the lengths, then each item. You'll write that once you have loops and functions. There's no operator for it.
? How do I compare decimals such as `0.1 + 0.2`?
Neither operator helps, because the two numbers are slightly different. Check that the gap is tiny, or keep money in whole cents.
@end

@card When is <code>a === b</code> true for two objects? :: Only when both names hold the very same object. Equal contents don't count.
@card What do <code>null</code> and <code>undefined</code> equal with <code>==</code>? :: Each other and themselves, nothing else.
@card In <code>==</code>, what happens to a boolean compared with another type? :: The boolean becomes a number (0 or 1) and the comparison starts again.
@card Why is <code>"10" &lt; "9"</code> true? :: Both are strings, so they're compared character by character, and "1" comes before "9".
