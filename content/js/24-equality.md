---
title: Comparing values
goal: Say what ===, == and < give for any two values, and compare lists properly.
min: 18
v: 2
---
A locker at a swimming pool opens when the code typed matches the code stored. The typed one is a string, the stored one a number. Whether the door opens depends on which "is it the same?" the programmer picked.

@see js Two answers to one question
const typed = "0420";
const stored = 420;
console.log(typed === stored);
console.log(typed == stored);
== output
false
true
@end

`===` is called **strict equality**. You've used it from the start. `==` is **loose equality**: it converts values before it compares them. Their opposites are `!==` and `!=`.

@predict js Commit to an answer for each line
console.log(1 == "1");
console.log(0 == "");
console.log(0 == "0");
console.log("" == "0");
== options
true\ntrue\ntrue\nfalse
true\ntrue\ntrue\ntrue
true\nfalse\ntrue\nfalse
== output
true
true
true
false
== why
`==` turns text into a number when the other side is a number. The last line has two strings, so nothing is converted and they differ. So 0 equals both of them, and they don't equal each other.
@end

## Strict: nothing is converted

With `===`, values of different types are never equal. With the same type, numbers, strings and booleans are equal when the value is the same. (`NaN` is the exception, further down.)

Arrays and objects are different. They're equal only when both sides are **the very same one**.

@pic Same contents, or same array
<svg viewBox="0 0 460 200">
  <text class="code" x="70" y="42">first</text>
  <text class="code" x="70" y="102">third</text>
  <text class="code" x="70" y="166">second</text>
  <rect class="main" x="250" y="44" width="180" height="50" rx="8"/>
  <text class="code" x="340" y="75">[1, 2]</text>
  <rect class="box" x="250" y="136" width="180" height="50" rx="8"/>
  <text class="code" x="340" y="167">[1, 2]</text>
  <path d="M112 38L250 58M112 98L250 78M116 162H250"/>
  <circle class="solid" cx="250" cy="58" r="4"/>
  <circle class="solid" cx="250" cy="78" r="4"/>
  <circle class="solid" cx="250" cy="162" r="4"/>
</svg>
== alt
The names first and third lead to one array. The name second leads to another array with the same contents.
@end

@predict js Three comparisons of lists
const first = [1, 2];
const second = [1, 2];
const third = first;
console.log(first === second);
console.log(first === third);
console.log(first[0] === second[0]);
== options
false\ntrue\ntrue
true\ntrue\ntrue
false\nfalse\ntrue
== output
false
true
true
== why
Each `[...]` you write makes a new array. `third = first` makes no array, it gives the one array a second name. The items are numbers, and numbers are compared by value.
@end

## Loose: convert, then compare

When both sides have the same type, `==` does what `===` does. When they differ, it takes these steps.

@pic What == does with two types
<svg viewBox="0 0 460 250">
  <rect class="mark" x="10" y="10" width="290" height="44" rx="8"/>
  <text x="155" y="37">null and undefined?</text>
  <rect class="good" x="330" y="10" width="120" height="44" rx="8"/>
  <text x="390" y="37">true</text>
  <rect class="box" x="10" y="74" width="290" height="44" rx="8"/>
  <text x="155" y="101">a boolean? make it a number</text>
  <rect class="box" x="10" y="138" width="290" height="44" rx="8"/>
  <text x="155" y="165">an object? make it text</text>
  <rect class="box" x="10" y="202" width="290" height="44" rx="8"/>
  <text x="155" y="229">text and number? both numbers</text>
  <rect class="box" x="330" y="202" width="120" height="44" rx="8"/>
  <text x="390" y="229">compare</text>
  <path class="open" d="M300 32H322M155 54V66M155 118V130M155 182V194M300 224H322"/>
  <path class="solid" d="M330 32l-10-6v12zM155 74l-6-10h12zM155 138l-6-10h12zM155 202l-6-10h12zM330 224l-10-6v12z"/>
</svg>
== alt
null and undefined are equal to each other. Otherwise a boolean becomes a number, an object becomes text, and if a string and a number remain, the string becomes a number.
@end

`null` and `undefined` equal each other and nothing else. They're never turned into numbers here.

@walk js A string against false
== step
| expr: "0" == false
A string and a boolean.
== step
| expr: "0" == «0»
It's always the boolean that gets converted: `false` becomes 0.
== step
| ask: What happens to "0" now? :: it becomes the number 0 | it becomes false | nothing, the answer is false
| expr: «0» == 0
A string and a number, so the string becomes a number.
== step
| expr: «true»
Yet `Boolean("0")` is `true`. So `== false` doesn't ask whether something is falsy.
@end

@quiz Which of these are `true`? Pick all of them.
+ `"" == false` | `false` becomes 0, then `""` becomes 0.
- `"false" == false` | `false` becomes 0, then `"false"` becomes `NaN`, which equals nothing.
- `null == 0` | `null` equals only `undefined` and itself.
+ `[5] == 5` | The array becomes the text `"5"`, then the number 5.
- `({ a: 1 }) == ({ a: 1 })` | Two objects are compared as with `===`: they're two different ones.
@end

### Which one to write

Write `===` and `!==`. You can tell the answer from the two values alone. If one side is text from a form, convert it yourself: `Number(typed) === stored`.

Many teams allow one use of `==`: `value == null` is `true` exactly when `value` is `null` or `undefined`. It asks "is anything there?" and lets 0 and `""` through.

## Less than and greater than

`<`, `>`, `<=` and `>=` also convert, by their own rule. **If both sides are strings**, they're compared as text, one character at a time. Otherwise both become numbers, and any comparison with `NaN` is `false`.

@pic Text is compared from the left
<svg viewBox="0 0 460 160">
  <text class="soft" x="60" y="38">"10"</text>
  <rect class="mark" x="110" y="12" width="44" height="42" rx="6"/>
  <text class="code" x="132" y="38">1</text>
  <rect class="box" x="160" y="12" width="44" height="42" rx="6"/>
  <text class="code" x="182" y="38">0</text>
  <text class="soft" x="60" y="100">"9"</text>
  <rect class="mark" x="110" y="74" width="44" height="42" rx="6"/>
  <text class="code" x="132" y="100">9</text>
  <text class="start" x="236" y="68">"1" comes before "9",</text>
  <text class="start" x="236" y="94">so "10" is the smaller</text>
  <text class="soft" x="230" y="146">the rest is never looked at</text>
</svg>
== alt
The first characters, 1 and 9, are compared. 1 comes first, so the string 10 counts as less than the string 9.
@end

@predict js Text or numbers?
console.log("10" < "9");
console.log("10" < 9);
console.log("Zoe" < "adam");
== options
true\nfalse\ntrue
false\nfalse\nfalse
true\nfalse\nfalse
== output
true
false
true
== why
Two strings are compared as text. With one number in the pair, `"10"` becomes 10. Every capital letter comes before every small letter, so `"Zoe"` is "less" than `"adam"`.
@end

## NaN, and comparing lists

`NaN` isn't equal to anything, even itself. That catches methods that use `===` inside. `list.indexOf(x)` gives the position of `x` in a list, counting from 0, or `-1` if it isn't there.

@spot js This should report that a reading failed. It says all is well. Which line is wrong?
== code
const readings = [21.5, NaN, 19];  ~~ a failed sensor reading stored as NaN is normal
const position = readings.indexOf(NaN);  //!!
const failed = position !== -1;  ~~ the right test for an indexOf result
console.log(failed);  ~~ only prints
== why
`indexOf` compares with `===`, so it can never find `NaN`. Write `readings.includes(NaN)`, which does treat `NaN` as matching `NaN`.
@end

### A third kind of same

`Object.is(a, b)` works like `===` with two differences: `Object.is(NaN, NaN)` is `true`, and `Object.is(0, -0)` is `false`.

@see js Where it differs
console.log(Object.is(NaN, NaN));
console.log(Object.is(0, -0));
console.log(Object.is([1], [1]));
== output
true
false
false
@end

You'll seldom call it. Tools you'll meet later use it to tell whether a value has changed. An array you've added to is still the same array, so they see no change.

### By contents

No operator compares what's inside two lists. You write that check yourself.

@code js Are two lists the same?
Write `sameList(a, b)`. It returns `true` when both lists have the same items in the same order. A `NaN` matches a `NaN`, and `"1"` doesn't match `1`. The items are never arrays or objects.
== starter
function sameList(a, b) {
  return a === b;
}
== solution
function sameList(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}
== tests
check("equal contents", sameList(["tea", "milk"], ["tea", "milk"]), true);
check("another order", sameList([1, 2], [2, 1]), false);
check("the second is longer", sameList([1], [1, 2]), false);
check("the second is shorter", sameList([1, 2], [1]), false);
check("text is not a number", sameList(["1"], [1]), false);
check("NaN matches NaN", sameList([NaN], [NaN]), true);
check("two empty lists", sameList([], []), true);
== wrong
function sameList(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}
== wrong
function sameList(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
== wrong
function sameList(a, b) {
  return String(a) === String(b);
}
== hint
First compare the lengths. If they differ, you're done.
== hint
Then go through the positions with a `for` loop, and return `false` at the first pair that doesn't match. Which comparison treats `NaN` as matching?
== hint
`if (!Object.is(a[i], b[i])) return false;` inside the loop, and `return true;` after it.
== why
Return `false` as soon as you know, and `true` only after every pair has passed.
@end

@deep The exact steps of == and <
`==` in order. Same type: as `===`. `null` and `undefined`: `true`. A number and a string: the string becomes a number. A BigInt and a string: the string becomes a BigInt. A boolean: it becomes a number, and start again. An object and a simple value: the object becomes a simple value, and start again. A BigInt and a number: compare the amounts. Anything else: `false`.

This gives the famous `[] == ![]`, which is `true`. `![]` is `false` because an array is truthy, `false` becomes 0, `[]` becomes `""` and then 0.

`a <= b` is worked out as "not `b < a`", with `NaN` giving `false`. So `null <= 0` is `true`, although `null < 0` and `null == 0` are both `false`.

`includes`, `Map` and `Set` use one more rule, like `Object.is` except that `0` and `-0` are equal.
@end

@ask
? What's the difference between `==` and `===`?
`===` compares type and value and converts nothing. `==` converts first when the types differ. Say that you use `===`, and `== null` to catch `undefined` too.
? Why are two objects with the same contents not equal?
The comparison asks whether they're the same object. That has one answer and takes the same short time at any size. Comparing contents means choosing how deep to go, so you write it for your data.
? How do I compare `0.1 + 0.2` with `0.3`?
Neither operator helps, since the numbers differ slightly. Check that the gap is tiny, or keep money in whole cents.
@end

@card When is <code>a === b</code> true for two objects? :: Only when both sides are the very same object.
@card What do <code>null</code> and <code>undefined</code> equal with <code>==</code>? :: Each other and themselves, nothing else.
@card Why is <code>"10" &lt; "9"</code> true? :: Both are strings, so they're compared character by character, and "1" comes before "9".
@card How do you find <code>NaN</code> in a list? :: <code>includes</code> finds it. <code>indexOf</code> doesn't, because it uses <code>===</code>.
