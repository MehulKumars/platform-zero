---
title: Kinds of value
goal: Name the type of any value.
min: 22
---
@predict js Each line asks JavaScript what kind of value it's looking at. Guess the three answers
console.log(typeof 7);
console.log(typeof "7");
console.log(typeof null);
== options
number\nstring\nnull
number\nnumber\nnull
number\nstring\nobject
number\nstring\nundefined
== output
number
string
object
== why
`7` is a number. `"7"` is a string, because it's in quotes, even though the character looks like a number. The third answer surprises everyone: `null` means "nothing", yet `typeof` says `object`. That's a known mistake in the language, explained below.
@end

Every value has a **type**: the kind of thing it is. The type decides what you can do with the value. You can multiply two numbers. Multiplying two people's names means nothing.

The word `typeof` is an operator, a built-in word or sign that makes a new value out of others, as `+` does. `typeof` takes the value to its right and gives back a **string** naming its type.

## The eight types

@rule The types of JavaScript
| Type | Example | What it's for | `typeof` gives |
|---|---|---|---|
| number | `42`, `3.5` | counting and measuring | `"number"` |
| string | `"hello"` | text | `"string"` |
| boolean | `true`, `false` | a yes or no answer | `"boolean"` |
| undefined | `undefined` | nothing was put here | `"undefined"` |
| null | `null` | someone wrote "nothing" here | `"object"` (a mistake) |
| bigint | `10n` | whole numbers of any size | `"bigint"` |
| symbol | `Symbol("id")` | a label that's unlike every other | `"symbol"` |
| object | `{ age: 30 }` | a collection of values | `"object"`, or `"function"` |

The first seven are called **primitives**. Everything that isn't a primitive is an object.
@end

`true` and `false` are written without quotes. A comparison produces one of them: `5 > 3` is `true`. So is `===`, which asks whether two values are the same: `2 + 2 === 4` is `true`.

A `bigint` is a whole number with an `n` on the end, used when ordinary numbers are too small to be exact. A `symbol` is for rare jobs that a late lesson covers. You won't need either for a while.

@sort Which type is each value?
== buckets
number
string
boolean
== items
1 `0` | A number. Zero is still a number.
2 `"0"` | Quotes make it text, whatever is inside.
2 `"false"` | This is a string of five letters. It isn't the boolean `false`.
3 `false` | No quotes: one of the two boolean values.
1 `-2.5` | Negative and decimal numbers are the same type as whole ones.
3 `10 > 20` | A comparison produces a boolean, here `false`.
2 `""` | Text with no characters in it is still text.
== why
Look at how a value is written. Quotes mean string, whatever is between them. Digits without quotes mean number. `true`, `false` and the answers to comparisons are booleans.
@end

## Two kinds of nothing

`undefined` is what JavaScript gives you when nothing was ever put somewhere. A variable declared with `let name;` holds it.

`null` is never filled in for you by a variable declaration. A programmer writes it to say "I looked, and there's nothing". A form might use `let chosenSeat = null;` to mean that no seat is picked yet.

@quiz A phone book program has `let middleName = null;` for someone who has no middle name, and `let nickname;` on the next line. What does each variable tell a reader?
+ `middleName` was deliberately set to "none", and `nickname` hasn't been given anything | Right. Both mean "no value", but only `null` says a person decided it.
- Both mean the variable doesn't exist | Both variables exist, and you can read them without an error. Reading a name that was never declared is what causes an error.
- `middleName` holds empty text, and `nickname` holds zero | `null` is neither `""` nor `0`. It's its own type, and so is `undefined`.
- `middleName` is an error waiting to happen, and `nickname` is safe | Neither is an error. `null` is an ordinary value to store.
@end

## Objects

An **object** holds several values together. Curly brackets make one with named parts, and square brackets make an **array**, which is a numbered list.

```js
const user = { name: "Ada", age: 36 };
const scores = [90, 72, 85];
```

`console.log` itself is a **function**, a piece of code you can run by writing `(...)` after it. Functions are objects too, and so are dates and most other things you'll meet. `typeof` gives `"function"` for functions, and `"object"` for the rest, **arrays included**.

@predict js
console.log(typeof [1, 2, 3]);
console.log(typeof { done: true });
console.log(typeof console.log);
console.log(Array.isArray([1, 2, 3]), Array.isArray({ done: true }));
== output
object
object
function
true false
== why
An array is an object, so `typeof` can't tell it apart from other objects. `Array.isArray(...)` is the question to ask when you want to know if something is a list. It answers with a boolean.
@end

@rule Finding out what you have
1. Is `value === null` true? It's `null`. Check this first, because `typeof` gives `"object"` for it.
2. Is `Array.isArray(value)` true? It's an array.
3. Otherwise `typeof value` is the answer.
@end

Here is that rule written as a function. You haven't learned to write these yet, so read it like this: `if (question) return answer;` means "if the question gives `true`, hand back the answer and stop". `kindOf(null)` runs the lines with `value` standing for `null`.

@fill js Complete the three gaps so that each kind of value gets the right name
== code
function kindOf(value) {
  if (value === [[null]]) return "null";
  if ([[Array.isArray]](value)) return "array";
  return [[typeof]] value;
}
console.log(kindOf(null), kindOf([4]), kindOf("4"), kindOf({}));
== output
null array string object
== why
The order matters. `null` and arrays both give `"object"` from `typeof`, so they're caught first. Whatever gets past those two lines can be trusted to `typeof`.
@end

## Variables have no type

A type belongs to a value, never to a variable. The same variable can hold a number now and a string later.

@walk js The type follows the value
== code
let answer = 42;
console.log(typeof answer);
answer = "forty-two";
console.log(typeof answer);
console.log(typeof typeof answer);
== step 1
| answer = 42
The variable holds a number.
== step 2
| out: number
`typeof` looks at the value inside `answer`.
== step 3
| answer = "forty-two"
Allowed. `answer` now holds a string. Nothing about the variable had to change.
== step 4
| out: string
The same question, a different value, a different answer.
== step 5
| ask: typeof typeof answer. What appears? :: string | typeof | number
| expr: typeof typeof answer
There are two `typeof`s. The one nearest the value goes first.
== step 5
| expr: typeof «"string"»
The inner one gives the string `"string"`.
== step 5
| expr: «"string"»
| out: string
The outer one asks about that. It was handed a piece of text, so the answer is `"string"`. It would be `"string"` whatever `answer` held, because `typeof` always gives text.
== given
const answer = "forty-two";
@end

Being free to change type is convenient and risky. In your own code, keep one variable for one kind of thing, so that a reader can rely on it.

## Primitives are never changed

You can put a **different** primitive in a variable. You can't alter a primitive itself. Text has a method (a function that belongs to a value) called `toUpperCase`, which gives a capital-letter version.

@predict js
let word = "cat";
word.toUpperCase();
console.log(word);
word = word.toUpperCase();
console.log(word);
== output
cat
CAT
== why
Line 2 builds a new string, `"CAT"`, and nobody stores it, so it's thrown away. The string `"cat"` can't be altered. Line 4 also builds a new string, and this time the variable is given it.
@end

@code js Describe a mystery record
A record arrived from somewhere and you need to report what's in it. Set each variable by **asking** about the value, using `typeof`, `Array.isArray` and `===`. The tests will swap in a different record, so typing the answers by hand won't pass.

- `idType`: the type name of `id`
- `tagsIsList`: whether `tags` is an array
- `endIsNull`: whether `end` is `null`
- `noteMissing`: whether `note` is `undefined`
== starter
const id = "88213";
const tags = ["new", "paid"];
const end = null;
let note;

const idType = "";
const tagsIsList = false;
const endIsNull = false;
const noteMissing = false;
== solution
const id = "88213";
const tags = ["new", "paid"];
const end = null;
let note;

const idType = typeof id;
const tagsIsList = Array.isArray(tags);
const endIsNull = end === null;
const noteMissing = note === undefined;
== tests
const ask = (a, b, c, d) => new Function('console', src.replace(/const id = [^;\n]+;?/, 'const id = ' + a + ';').replace(/const tags = [^;\n]+;?/, 'const tags = ' + b + ';').replace(/const end = [^;\n]+;?/, 'const end = ' + c + ';').replace(/let note[^;\n]*;?/, 'let note = ' + d + ';') + '\n;return [idType, tagsIsList, endIsNull, noteMissing];')({ log() {} });
check("the four answers for this record", [idType, tagsIsList, endIsNull, noteMissing], ["string", true, true, true]);
check("a record with a number, an object, an end date and a note", ask('7', '{}', '"May"', '"hi"'), ["number", false, false, false]);
check("undefined is not counted as null", ask('10n', '[]', 'undefined', 'null'), ["bigint", true, false, false]);
== wrong
const id = "88213";
const tags = ["new", "paid"];
const end = null;
let note;
const idType = "string";
const tagsIsList = true;
const endIsNull = true;
const noteMissing = true;
== wrong
const id = "88213";
const tags = ["new", "paid"];
const end = null;
let note;
const idType = typeof id;
const tagsIsList = typeof tags === "object";
const endIsNull = typeof end === "object";
const noteMissing = note === undefined;
== hint
Each line is one question. `typeof id` gives text, and `end === null` gives `true` or `false`.
== hint
`typeof` can't answer the two middle questions, because arrays, plain objects and `null` all give `"object"`. Use `Array.isArray(tags)` and `end === null`.
== why
`typeof` is the right tool for primitives, with `null` as the exception. For `null` and `undefined` compare with `===`, since each of those types has exactly one value. For lists use `Array.isArray`.
@end

@why Why typeof null says "object"
The first JavaScript engine (the program that runs the language) marked each value internally with a tag saying what it was. `null` carried the same tag as objects, and `typeof` reported what the tag said. Brendan Eich has described it as a leak of that internal detail.

Fixing it was proposed later and turned down. Code already on the web expects `"object"`, and a browser that changed the answer would break pages. So the mistake stays, and you check for `null` with `===`.
@end

@deep Asking about a name that doesn't exist
Reading an undeclared name is a `ReferenceError`. `typeof` is the exception: `typeof somethingNeverDeclared` gives `"undefined"` with no error. Older code uses this to check whether the browser provides a feature.

The history of the two "nothings" is partly known. `null` was modelled on Java's `null` and meant "no object", while `undefined` covered things that were never set. The designers' own history of the language says that having two has confused programmers ever since.
@end

@ask
? Should I use null or undefined?
Let JavaScript produce `undefined`, and write `null` when you mean "deliberately empty". Some teams use only one of them, so follow the code you're working in.
? Is NaN a type?
No. `NaN` is a value of type number, which you'll meet in the next lesson. `typeof NaN` is `"number"`.
? Why does it matter that functions are objects?
It means a function is a value. You can store it in a variable or hand it to other code, which much of JavaScript is built on.
@end

@card What does <code>typeof null</code> give? :: <code>"object"</code>. It's an old mistake. Test with <code>value === null</code>.
@card How do you check whether a value is an array? :: <code>Array.isArray(value)</code>, because <code>typeof</code> says <code>"object"</code>.
@card Does a variable have a type? :: No. Values have types, and a variable can be given a value of any type.
@card <code>null</code> and <code>undefined</code>: who puts them there? :: <code>undefined</code> is what you get when nothing was set. <code>null</code> is written on purpose to mean nothing.
