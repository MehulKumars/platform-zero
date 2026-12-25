---
title: How values convert
goal: Work out what any value becomes as a string, a number or a boolean.
min: 25
---
@predict js Three conversions. Guess before you run it
console.log(Number(""));
console.log(Number("12px"));
console.log(Boolean("false"));
== options
NaN\nNaN\nfalse
0\nNaN\ntrue
0\n12\nfalse
NaN\n12\ntrue
== output
0
NaN
true
== why
An empty string counts as the number 0. `"12px"` doesn't count as a number at all. And `"false"` becomes `true`, because it's a string with five characters in it. None of this is random: each target type has its own fixed table, and this lesson gives you all of them.
@end

To **convert** a value is to make a new value of another type from it. The old value doesn't change. You ask for a conversion by name:

| You write | You get | Example |
|---|---|---|
| `String(x)` | a string | `String(42)` is `"42"` |
| `Number(x)` | a number | `Number("42")` is `42` |
| `Boolean(x)` | `true` or `false` | `Boolean(42)` is `true` |

You need these all the time, because whatever a person types into a web page reaches your program as a string. `"3"` looks like a number on screen, and you can't trust arithmetic with it until you've made it one.

## To a string

This is the gentlest of the three. Nearly every value has a written form.

@rule What String(x) gives
| `x` is | Result |
|---|---|
| a string | itself |
| `undefined`, `null` | `"undefined"`, `"null"` |
| `true`, `false` | `"true"`, `"false"` |
| a number | its digits, such as `"3.5"`, `"NaN"`, `"Infinity"`. Both `0` and `-0` give `"0"` |
| a bigint | its digits, without the `n` |
| an array | each item as a string, joined with commas. Items that are `null` or `undefined` leave an empty spot |
| a plain object, such as `{ a: 1 }` | `"[object Object]"` |
@end

The last row looks like an error message, but it's the ordinary result. The default way of writing an object as text only says "this is an object", and leaves its contents out.

@predict js Type the four lines you expect. (`===` asks whether two values are the same, and gives `true` or `false`.)
console.log(String([1, 2, 3]));
console.log(String([]) === "");
console.log(String([null, 4]));
console.log(String({ name: "Ola" }));
== output
1,2,3
true
,4
[object Object]
== why
An array is written as its items with commas between them. No brackets, and no spaces. An empty array has no items, so you get the empty string. In the third line the `null` leaves nothing before the comma. The object's `name` doesn't appear anywhere.
@end

## To a number

Here failure is possible, because there's no number for `"hello"`. JavaScript's way of saying "that didn't work" is `NaN`, which you met with numbers.

@rule What Number(x) gives
| `x` is | Result |
|---|---|
| a number | itself |
| `undefined` | `NaN` |
| `null` | `0` |
| `true`, `false` | `1`, `0` |
| a bigint | the nearest number |
| a symbol | an error |
| a string | see below |
| an array or object | first made into a simple value, then converted. See further down |

For a string, in this order:

1. Ignore spaces, tabs and line breaks at both ends.
2. If nothing is left, the result is `0`.
3. If **all** of what's left is one way of writing a number, the result is that number.
4. Otherwise the result is `NaN`.
@end

"A way of writing a number" means what you could type in a program: `"42"`, `"-3.5"`, `".5"`, `"1e3"` (1 followed by 3 zeros, so 1000), `"0x10"` (16, written in base 16) and `"Infinity"`. It doesn't include units, a comma as in `"1,000"`, or the underscore in `"1_000"`, even though you may write `1_000` in your own code.

@predict js Six lines. Go through the steps for each
console.log(Number("  7 "));
console.log(Number("   "));
console.log(Number("7 8"));
console.log(Number("1e2"));
console.log(Number(null), Number(undefined));
console.log(Number("1,500"));
== output
7
0
NaN
100
0 NaN
NaN
== why
Only the spaces at the **ends** are ignored, so `"  7 "` is fine and `"7 8"` isn't. A string of spaces has nothing left after step 1, so it's 0. `1e2` is 1 followed by 2 zeros. `null` and `undefined` differ: `null` is a "nothing" someone wrote on purpose and counts as 0, while `undefined` was never set and gives `NaN`. The comma makes the last one fail.
@end

## Reading only the front of a string

Sometimes you do want the 12 out of `"12px"`. Two other functions do that: `parseInt` (parse means read and work out the meaning) for whole numbers, and `parseFloat` for numbers with a decimal point. They start at the front, take characters for as long as those still make a number, and **stop** at the first one that doesn't fit.

| Text | `Number` | `parseInt` | `parseFloat` |
|---|---|---|---|
| `"12px"` | `NaN` | `12` | `12` |
| `"3.9"` | `3.9` | `3` | `3.9` |
| `""` | `0` | `NaN` | `NaN` |
| `"px12"` | `NaN` | `NaN` | `NaN` |
| `"1,000"` | `NaN` | `1` | `1` |

Look at the last row before you reach for them. `parseInt` gives no hint that it threw most of the text away.

@quiz A box asks for a number of tickets, and someone types `2O`, with the letter O by mistake. Which check notices that something is wrong?
- `parseInt(text)` | It reads the `2`, stops at the letter and hands you 2. The person wanted 20 and gets 2 tickets, with no warning.
+ `Number(text)` | The whole text has to be a number. It isn't, so you get `NaN`, and you can ask again.
- `parseFloat(text)` | It stops at the first character that doesn't fit, the same as `parseInt`, and also gives 2.
- `Boolean(text)` | This only tells you the text isn't empty. It's `true` for any typing at all.
@end

@why Why Number is strict and parseInt isn't
They answer different questions. `Number` asks "is this text a number?", which is what you want for anything a person typed. `parseInt` asks "what number does this text start with?", which suits text where you expect something after the digits, such as a CSS size like `"12px"`. One loose function for both jobs would let typing mistakes through without a sound.
@end

## To a boolean

This table is the shortest, and worth knowing by heart.

@rule What Boolean(x) gives
These values give `false`. They're called **falsy**:

`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`

**Every** other value gives `true`. Those are called **truthy**. JavaScript doesn't look inside: a string with any character in it is truthy, and so is every array and every object, empty or not.
@end

@sort What does Boolean() make of each one?
== buckets
true
false
== items
1 "0" | A string with one character in it. It isn't empty.
2 0 | The number zero is on the list.
1 "false" | Five characters. JavaScript doesn't read the word.
2 "" | The only falsy string.
1 [] | An empty array is still an array, and all objects are truthy.
2 NaN | On the list.
1 -1 | Only zero and NaN are falsy numbers. Negative ones are truthy.
1 " " | One space is one character, so the string isn't empty.
1 {} | An object, so truthy, with or without contents.
2 null | On the list.
== why
Don't reason about whether a value "feels empty". Check it against the list of falsy values, and if it isn't there, it's truthy. Note that `Number(" ")` is 0 while `Boolean(" ")` is `true`: each conversion has its own table.
@end

@spot js A visitor turned emails off, and still gets them. Which line is wrong?
== code
const saved = "false";  ~~ stored settings often come back as text, that part is expected
const wantsEmail = Boolean(saved);  //!!
console.log(`Send email: ${wantsEmail}`);  ~~ it prints what it's given
== why
`saved` is a string that isn't empty, so `Boolean` gives `true`. It would give `true` for `"no"` and `"off"` too. When text holds a word, compare the word: `const wantsEmail = saved === "true";`.
@end

@code js Read a quantity
`toQty` gets the text from a quantity box. It should give the number, or `NaN` when the box is blank or the text isn't a number as a whole.

The function is ready for you. A function is a named block of code, `text` is what it's given, and `return` hands back the answer. The line starting with `if` returns `NaN` early when `blank` is `true`. Fix the other three lines.
== starter
function toQty(text) {
  const cleaned = text;
  const blank = false;
  if (blank) { return NaN; }
  return parseInt(cleaned);
}
== solution
function toQty(text) {
  const cleaned = text.trim();
  const blank = cleaned === "";
  if (blank) { return NaN; }
  return Number(cleaned);
}
== tests
check("reads a number", toQty("3"), 3);
check("spaces around it are fine", toQty(" 12 "), 12);
check("zero is a real quantity", toQty("0"), 0);
check("a blank box gives NaN", Number.isNaN(toQty("")), true);
check("only spaces gives NaN", Number.isNaN(toQty("   ")), true);
check("letters after the number give NaN", Number.isNaN(toQty("2O")), true);
== wrong
function toQty(text) {
  const cleaned = text.trim();
  const blank = false;
  if (blank) { return NaN; }
  return Number(cleaned);
}
== wrong
function toQty(text) {
  const cleaned = text.trim();
  const blank = cleaned === "";
  if (blank) { return NaN; }
  return parseInt(cleaned);
}
== wrong
function toQty(text) {
  const cleaned = text;
  const blank = cleaned === "";
  if (blank) { return NaN; }
  return Number(cleaned);
}
== hint
Two things go wrong: `Number` turns a blank box into 0, and `parseInt` accepts `"2O"`.
== hint
`text.trim()` removes the spaces at both ends. After that, a blank box is exactly `""`.
== hint
`const blank = cleaned === "";` and then `return Number(cleaned);`
== why
`Number` alone can't tell "nothing typed" from "typed 0", because both give 0. So you look for the blank text **before** converting. Trimming first means `"   "` counts as blank too.
@end

## Arrays and objects take two steps

`String`, `Number` and the rest of JavaScript can only convert simple values, the **primitives**. So an array or an object is first asked for a primitive that stands for it, and that primitive is then converted using the tables above. (`Boolean` is the exception: it says `true` to any object without asking.)

The asking is done with two functions that objects carry, called `valueOf` and `toString`. A function stored in an object is called a **method**.

@rule Turning an object into a primitive
1. If the object has a method named `[Symbol.toPrimitive]` (rare), it decides. See the end of the lesson.
2. Otherwise two methods are tried in an order. When a **string** is wanted: `toString`, then `valueOf`. When a **number** is wanted, or there's no preference: `valueOf`, then `toString`.
3. The first answer that is a primitive is used. An answer that is another object is skipped.
4. If neither gives a primitive, it's an error (`TypeError`).

Arrays and plain objects have a `valueOf` that hands back the object itself. That's not a primitive, so for them `toString` always ends up answering.
@end

@walk js Why Number([]) is 0 and Number(["7"]) is 7
== step
| expr: Number([])
`Number` needs a primitive first. A number is wanted, so `valueOf` is tried. It hands back the array itself, which is skipped.
== step
| expr: Number(«""»)
Next comes `toString`. For an array it joins the items with commas, and there are no items, so the answer is the empty string.
== step
| expr: «0»
Now it's the string table: nothing left, so 0.
== step
| expr~: Number(["7"])
The same route with one item.
== step
| ask: What does toString give for ["7"]? :: the string "7" | the number 7 | the string "[7]"
| expr~: Number("7")
One item, so there's no comma to add, and there are never brackets.
== step
| expr~: 7
The whole string is a number. With two items, `["7", "8"]` would become `"7,8"`, and that gives `NaN`.
@end

Plain objects go the same way: `toString` gives `"[object Object]"`, so `Number({})` is `NaN`. You can also write your own two methods, which shows the order clearly. In the next program, `price + ""` joins the object with an empty string. The `+` is the subject of the next lesson; what matters here is that it asks for a primitive with no preference.

@walk js One object, three answers
== code
const price = {
  valueOf() { return 42; },
  toString() { return "forty-two"; },
};
console.log(String(price));
console.log(Number(price));
console.log(price + "");
== step 1 2 3 4
| price = an object with two methods
Nothing runs yet. The object is stored with both methods inside it.
== step 5
| out: forty-two
`String` wants a string, so `toString` goes first. It returns a primitive, and `valueOf` is never asked.
== step 6
| out: 42
`Number` wants a number, so `valueOf` goes first.
== step 7
| ask: What will price + "" give? :: "42" | "forty-two" | "42forty-two"
| out: 42
No preference means `valueOf` first. It returns the number 42, which is then joined with `""` to make the string `"42"`.
@end

@code js Find the values
Each name needs a value that makes all the comments on its line true. Replace every `undefined`. There's often more than one right answer, and the last one needs an object with methods of your own.
== starter
const a = undefined; // Boolean(a) is true, Number(a) is 0
const b = undefined; // Boolean(b) is false, String(b) is "NaN"
const c = undefined; // Number(c) is NaN, parseInt(c) is 12
const d = undefined; // String(d) is "", Boolean(d) is true
const e = undefined; // Number(e) is 7, typeof e is "object"
const f = undefined; // Boolean(f) is false, String(f) is "0", typeof f is not "number" or "string"
const g = undefined; // Number(g) is 5, String(g) is "five"
== solution
const a = "0";
const b = NaN;
const c = "12px";
const d = [];
const e = [7];
const f = 0n;
const g = {
  valueOf() { return 5; },
  toString() { return "five"; },
};
== tests
check("a is truthy and counts as 0", Boolean(a) === true && Number(a) === 0, true);
check("b is falsy and reads NaN", Boolean(b) === false && String(b) === "NaN", true);
check("c starts with 12 but isn't a number", Number.isNaN(Number(c)) && parseInt(c) === 12, true);
check("d is truthy and reads as empty", Boolean(d) === true && String(d) === "", true);
check("e is an object worth 7", typeof e === "object" && Number(e) === 7, true);
check("f is falsy, reads 0, and is another type", Boolean(f) === false && String(f) === "0" && typeof f !== "number" && typeof f !== "string", true);
check("g is 5 as a number and five as text", Number(g) === 5 && String(g) === "five", true);
== wrong
const a = 0;
const b = NaN;
const c = "12px";
const d = [];
const e = [7];
const f = 0n;
const g = { valueOf() { return 5; }, toString() { return "five"; } };
== wrong
const a = "0";
const b = NaN;
const c = "12px";
const d = [];
const e = [7];
const f = 0n;
const g = { toString() { return "five"; } };
== hint
Go through the tables backwards. For `a`: which values count as 0, and which of those aren't on the falsy list?
== hint
For `d` and `e`, think about how an array turns into a string. For `f`, look for a falsy value whose type you haven't tried: there's one with an `n` in it.
== hint
`g` is `{ valueOf() { return 5; }, toString() { return "five"; } }`. For `a`, `"0"` or `[]` both work.
== why
`a` can be `"0"`, `" "` or `[]`. `d` is an empty array, `e` is `[7]` or `["7"]`, and `f` is `0n`, a bigint. For `g` you need both methods: with `toString` alone, `valueOf` hands back the object, so `Number` falls through to `"five"` and gets `NaN`.
@end

@why Why there's so much converting
Automatic conversion was meant to make JavaScript easier to start with. It was made in 1995 for short scripts in web pages, where text from the page and numbers from the script meet all the time. Its historians also record the price: the conversions turned out to be a significant source of confusion and bugs. They couldn't be removed later, because existing pages relied on them. Converting on purpose, with `Number` and a check, is how you stay out of trouble.
@end

@deep The rare cases
**Symbols** can be converted on purpose with `String(sym)`, but `Number(sym)` is an error, and so is joining a symbol onto a string without asking.

**Bigints**: `Number(10n)` is `10` because you asked. A `+` written in front of a single value, as in `+"5"`, is a short way to turn it into a number. It refuses bigints: `+10n` is an error.

**`[Symbol.toPrimitive]`** is a method that replaces both `valueOf` and `toString`. It's told what's wanted as `"string"`, `"number"` or `"default"`.

**Large and tiny numbers** are written with an exponent: `String(1e21)` is `"1e+21"`. This is one more reason not to use `parseInt` on a number: `parseInt(0.0000005)` first writes it as `"5e-7"`, then reads the `5`.

**One browser oddity**: `document.all`, a very old feature, is an object that counts as falsy. The language specification allows it so that ancient pages keep working.
@end

@ask
? Is `Number("")` being 0 a bug?
It's deliberate. An early request was that empty form fields should count as 0, so a script would get a default. Today most people find it surprising, which is why you check for blank text first.
? Does JavaScript only convert when I call these three?
No. Operators convert on their own when they get a type they can't work with, using these same tables. The next lesson shows which operator asks for what.
? What about `new Number("5")`, with `new`?
That makes an object wrapped around a number, which is truthy even when the number is 0. You almost never want it. Call `Number(x)` without `new`.
@end

@card Which values are falsy? :: <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Everything else is truthy.
@card What are <code>Number("")</code>, <code>Number(null)</code> and <code>Number(undefined)</code>? :: <code>0</code>, <code>0</code> and <code>NaN</code>.
@card How do <code>Number</code> and <code>parseInt</code> differ on <code>"12px"</code>? :: <code>Number</code> needs the whole text and gives <code>NaN</code>. <code>parseInt</code> reads from the front, stops at the <code>p</code> and gives <code>12</code>.
@card How is an array or object turned into a number? :: First into a primitive (<code>valueOf</code>, then <code>toString</code>), then that primitive is converted.
