---
title: How values convert
goal: Say what a value becomes as a string, a number or a boolean, before you run it.
min: 18
v: 2
---
A cinema's booking form has a box for the number of tickets. Someone leaves it empty and presses the button. The program turns the box into a number, gets 0, and books nothing without a word of complaint.

@see js An empty box counts as zero
const typed = "";
console.log(Number(typed));
console.log(typed === "");
== output
0
true
@end

To **convert** a value is to make a value of another type from it. The old one stays as it was. There are three you'll ask for by name.

@pic One value, three ways to convert it
<svg viewBox="0 0 460 180">
  <rect class="main" x="10" y="68" width="110" height="44" rx="8"/>
  <text class="code" x="65" y="95">"42"</text>
  <path class="open" d="M120 90L200 34M120 90H200M120 90L200 146"/>
  <rect class="box" x="200" y="12" width="130" height="44" rx="8"/>
  <text class="code" x="265" y="39">String(x)</text>
  <rect class="box" x="200" y="68" width="130" height="44" rx="8"/>
  <text class="code" x="265" y="95">Number(x)</text>
  <rect class="box" x="200" y="124" width="130" height="44" rx="8"/>
  <text class="code" x="265" y="151">Boolean(x)</text>
  <text class="start code" x="350" y="39">"42"</text>
  <text class="start code" x="350" y="95">42</text>
  <text class="start code" x="350" y="151">true</text>
</svg>
== alt
The string "42" goes three ways. String gives "42", Number gives 42 and Boolean gives true.
@end

@predict js Three conversions. Guess before you run it
console.log(Number("8"));
console.log(Number("8 seats"));
console.log(Boolean("false"));
== options
8\nNaN\ntrue
8\n8\nfalse
8\nNaN\nfalse
== output
8
NaN
true
== why
`"8 seats"` as a whole isn't a number, so you get `NaN`. And `Boolean` doesn't read the word `false`. It sees a string with characters in it and says `true`.
@end

@word ~convert, conversion, conversions :: Making a value of another type from a value, such as the number `42` from the string `"42"`.

## Into a string

Turning something into text nearly always works. Numbers give their digits, and `true`, `null` and `undefined` give their own names.

An array gives its items with commas between them. A plain object gives the odd text `[object Object]`.

@see js Text from five values
console.log(String(3.5));
console.log(String(null));
console.log(String(["tea", "milk"]));
console.log(String({ film: "Heat" }));
console.log(String({ film: "Up" }));
== output
3.5
null
tea,milk
[object Object]
[object Object]
@end

@pic What gets written, and what gets lost
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="16" width="200" height="44" rx="8"/>
  <text class="code" x="110" y="43">["tea", "milk"]</text>
  <rect class="good" x="270" y="16" width="180" height="44" rx="8"/>
  <text class="code" x="360" y="43">"tea,milk"</text>
  <rect class="box" x="10" y="100" width="200" height="44" rx="8"/>
  <text class="code" x="110" y="127">{ film: "Up" }</text>
  <rect class="bad" x="270" y="100" width="180" height="44" rx="8"/>
  <text class="code" x="360" y="127">[object Object]</text>
  <path class="open" d="M210 38H262M210 122H262"/>
  <path class="solid" d="M270 38l-10-6v12zM270 122l-10-6v12z"/>
  <text class="soft" x="360" y="80">items kept</text>
  <text class="soft" x="360" y="164">contents gone</text>
</svg>
== alt
The array becomes the text tea,milk and keeps its items. The object becomes object Object, and its contents are gone.
@end

`[object Object]` looks like an error message. It's the ordinary result: the default way of writing an object only says that it is one. If you see it on a page, you put a whole object where you wanted one of its properties.

@predict js Watch the brackets and the empty places
console.log(String([1, 2, 3]));
console.log(String([]) === "");
console.log(String([null, 4]));
== options
1,2,3\ntrue\n,4
[1,2,3]\nfalse\n[null,4]
1,2,3\nfalse\nnull,4
== output
1,2,3
true
,4
== why
No brackets and no spaces. An empty array has no items, so it gives the empty string. A `null` or `undefined` inside an array leaves its place empty, so only the comma is left before the 4.
@end

## Into a number

This one can fail, because there's no number for `"hello"`. JavaScript's way of saying so is `NaN`.

Everything a person types arrives as a string, so strings are the case that matters. `Number` treats a string in three steps.

@pic What Number does with a string
<svg viewBox="0 0 460 260">
  <rect class="box" x="100" y="10" width="260" height="42" rx="8"/>
  <text x="230" y="36">cut spaces off both ends</text>
  <path class="open" d="M230 52V80"/>
  <path class="solid" d="M230 88l-6-10h12z"/>
  <rect class="mark" x="100" y="88" width="200" height="42" rx="8"/>
  <text x="200" y="114">nothing left?</text>
  <path class="open" d="M300 109H372"/>
  <path class="solid" d="M380 109l-10-6v12z"/>
  <text class="soft" x="336" y="100">yes</text>
  <rect class="box" x="380" y="88" width="70" height="42" rx="8"/>
  <text class="code" x="415" y="115">0</text>
  <path class="open" d="M200 130V160"/>
  <path class="solid" d="M200 168l-6-10h12z"/>
  <text class="soft" x="218" y="150">no</text>
  <rect class="mark" x="60" y="168" width="280" height="42" rx="8"/>
  <text x="200" y="194">all of it one number?</text>
  <path class="open" d="M130 210V220M270 210V220"/>
  <rect class="good" x="60" y="220" width="140" height="34" rx="8"/>
  <text x="130" y="242">yes: that number</text>
  <rect class="bad" x="208" y="220" width="132" height="34" rx="8"/>
  <text x="274" y="242">no: NaN</text>
</svg>
== alt
First the spaces at both ends are removed. If nothing is left the result is 0. Otherwise, if all the rest is one number you get that number, and if not you get NaN.
@end

"All of it" is the strict part. `"-3.5"` passes. A unit as in `"12px"` or a comma as in `"1,500"` doesn't.

@predict js Six lines. Take each through the steps
console.log(Number("  7 "));
console.log(Number("   "));
console.log(Number("7 8"));
console.log(Number("1,500"));
console.log(Number(null));
console.log(Number(undefined));
== output
7
0
NaN
NaN
0
NaN
== why
Only the spaces at the ends are cut, so `"  7 "` is fine and `"7 8"` isn't. A string of spaces has nothing left, so it's 0. The comma spoils the fourth. Among values that aren't strings, `null` counts as 0 and `undefined` gives `NaN`.
@end

### Arrays and objects go through text

An array or object is first turned into text, and then that text goes through the steps.

@walk js Why a one-item array can pass for a number
== step
| expr: Number(["7"])
`Number` can't work on an array directly. It asks for a simple value first, and an array answers with its text.
== step
| expr: Number(«"7"»)
One item, so there's no comma, and there are never brackets.
== step
| expr: «7»
Now it's an ordinary string. An empty array would give `""` and so 0, and two items would give `"7,8"` and so `NaN`.
@end

## Only the front of the text

Sometimes you want the 12 out of `"12px"`. `parseInt` reads whole numbers and `parseFloat` reads decimals. (To parse is to read text and work out what it means.) Both start at the front and stop at the first character that doesn't fit.

@pic parseInt stops, Number refuses
<svg viewBox="0 0 460 170">
  <rect class="good" x="140" y="16" width="44" height="44" rx="6"/>
  <text class="code" x="162" y="43">1</text>
  <rect class="good" x="188" y="16" width="44" height="44" rx="6"/>
  <text class="code" x="210" y="43">2</text>
  <rect class="bad" x="236" y="16" width="44" height="44" rx="6"/>
  <text class="code" x="258" y="43">p</text>
  <rect class="dash" x="284" y="16" width="44" height="44" rx="6"/>
  <text class="code" x="306" y="43">x</text>
  <text class="soft" x="186" y="82">read</text>
  <text class="soft" x="282" y="82">stops here</text>
  <text class="code" x="110" y="124">parseInt</text>
  <text class="big" x="110" y="154">12</text>
  <text class="code" x="350" y="124">Number</text>
  <text class="big" x="350" y="154">NaN</text>
</svg>
== alt
In the text 12px, parseInt reads 1 and 2, stops at p and gives 12. Number looks at the whole text and gives NaN.
@end

The catch is that `parseInt` doesn't tell you it threw text away. Someone types `2O`, with the letter O, meaning 20. `parseInt` gives 2.

| Text | `Number` | `parseInt` | `parseFloat` |
|---|---|---|---|
| `"12px"` | `NaN` | `12` | `12` |
| `"3.9"` | `3.9` | `3` | `3.9` |
| `""` | `0` | `NaN` | `NaN` |
| `"1,000"` | `NaN` | `1` | `1` |

So use `Number` for anything a person typed. Use `parseInt` or `parseFloat` when you expect something after the number, as in a size like `"12px"`.

@code js Read the ticket box
`toQty(text)` gets what's in the ticket box. Return it as a number. Return `NaN` when the box is blank, or when the text as a whole isn't a number.
== starter
function toQty(text) {
  return parseInt(text);
}
== solution
function toQty(text) {
  const cleaned = text.trim();
  if (cleaned === "") return NaN;
  return Number(cleaned);
}
== tests
check("reads a number", toQty("3"), 3);
check("spaces around it are fine", toQty(" 12 "), 12);
check("zero is a real quantity", toQty("0"), 0);
check("a blank box gives NaN", Number.isNaN(toQty("")), true);
check("only spaces gives NaN", Number.isNaN(toQty("   ")), true);
check("a letter after the digit gives NaN", Number.isNaN(toQty("2O")), true);
== wrong
function toQty(text) {
  return Number(text);
}
== wrong
function toQty(text) {
  if (text.trim() === "") return NaN;
  return parseInt(text);
}
== wrong
function toQty(text) {
  if (text === "") return NaN;
  return Number(text);
}
== hint
There are two traps: `Number` turns a blank box into 0, and `parseInt` accepts `"2O"`.
== hint
Check for blank text **before** converting. `text.trim()` removes the spaces at both ends, so a blank box is then `""`.
== hint
`const cleaned = text.trim();`, then an `if` that returns `NaN` when `cleaned === ""`, then `return Number(cleaned);`.
== why
After converting, "nothing typed" and "typed 0" are both 0. So you have to look for the blank first.
@end

## True or false

`Boolean(x)` has the shortest rule of the three. A few values give `false`. They're called **falsy**. Every other value gives `true`, and is called **truthy**.

@pic The whole falsy list
<svg viewBox="0 0 460 150">
  <rect class="bad" x="10" y="14" width="104" height="42" rx="8"/>
  <text class="code" x="62" y="40">false</text>
  <rect class="bad" x="122" y="14" width="104" height="42" rx="8"/>
  <text class="code" x="174" y="40">0</text>
  <rect class="bad" x="234" y="14" width="104" height="42" rx="8"/>
  <text class="code" x="286" y="40">-0</text>
  <rect class="bad" x="346" y="14" width="104" height="42" rx="8"/>
  <text class="code" x="398" y="40">0n</text>
  <rect class="bad" x="10" y="66" width="104" height="42" rx="8"/>
  <text class="code" x="62" y="92">""</text>
  <rect class="bad" x="122" y="66" width="104" height="42" rx="8"/>
  <text class="code" x="174" y="92">null</text>
  <rect class="bad" x="234" y="66" width="104" height="42" rx="8"/>
  <text class="code" x="286" y="92">undefined</text>
  <rect class="bad" x="346" y="66" width="104" height="42" rx="8"/>
  <text class="code" x="398" y="92">NaN</text>
  <text class="soft" x="230" y="136">everything else is truthy</text>
</svg>
== alt
The eight falsy values are false, 0, minus 0, 0n, the empty string, null, undefined and NaN.
@end

(`0n` is zero as a BigInt, a second number type for very large whole numbers. You'll rarely meet it.)

An `if` applies this rule to whatever you put in its brackets. So `if (name)` means "if the name isn't empty".

@sort What does Boolean() make of each one?
== buckets
true
false
== items
1 "0" | A string with one character in it. It isn't empty.
2 0 | The number zero is on the list.
1 " " | One space is one character, so the string isn't empty.
2 "" | The only falsy string.
1 [] | An empty array is still an array, and every array and object is truthy.
2 NaN | On the list.
1 -1 | Of the numbers, only zero and `NaN` are falsy.
2 null | On the list.
== why
Don't ask whether a value feels empty. Look for it on the list. Note that `Number(" ")` is 0 while `Boolean(" ")` is `true`: each conversion has its own rule.
@end

### A word in a string is still a string

@spot js A visitor turned emails off and still gets them. Which line is wrong?
== code
const saved = "false";  ~~ stored settings often come back as text, that part is expected
const wantsEmail = Boolean(saved);  //!!
console.log(`Send email: ${wantsEmail}`);  ~~ it prints what it's given
== why
`saved` is a string that isn't empty, so `Boolean` gives `true`. It would for `"no"` and `"off"` too. When text holds a word, compare the word: `const wantsEmail = saved === "true";`.
@end

@word falsy :: A value that counts as `false` in an `if`, such as `0` or `""`.
@word truthy :: A value that counts as `true` in an `if`, such as `"no"` or `[]`.

@deep The exact rules, with the rare cases
| `x` | `String(x)` | `Number(x)` |
|---|---|---|
| `undefined` | `"undefined"` | `NaN` |
| `null` | `"null"` | `0` |
| `true`, `false` | `"true"`, `"false"` | `1`, `0` |
| `-0` | `"0"` | `-0` |
| `10n` (a BigInt) | `"10"` | `10` |
| a Symbol | text such as `"Symbol(id)"` | an error |

`Number` also reads `"1e3"` (1000), `"0x10"` (16, written in base 16) and `"Infinity"`. It refuses `"1_000"`, although you may write `1_000` in code.

An object is turned into a simple value by its own methods. When a number is wanted, `valueOf` is tried first and then `toString`. When a string is wanted, the order is the other way round. A method that returns another object is skipped. Arrays and plain objects have a `valueOf` that returns the object itself, so `toString` answers. A method under the key `[Symbol.toPrimitive]` replaces both.

`new Number("0")`, with `new`, makes an object, which is truthy. Leave `new` out.
@end

@ask
? Is `Number("")` being 0 a bug?
It's deliberate. Early users asked for empty boxes on a form to count as 0. Today it surprises people, which is why you check for blank text first.
? An interviewer asks for the falsy values. What do I say?
Name all eight: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`. Then add that empty arrays and objects are truthy, which is usually the follow-up.
? Does JavaScript only convert when I call these?
No. Signs such as `-` and `*` convert on their own, with the same rules. That's the next lesson.
@end

@card Which values are falsy? :: <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>.
@card What are <code>Number("")</code>, <code>Number(null)</code> and <code>Number(undefined)</code>? :: <code>0</code>, <code>0</code> and <code>NaN</code>.
@card How do <code>Number</code> and <code>parseInt</code> differ on <code>"12px"</code>? :: <code>Number</code> needs the whole text and gives <code>NaN</code>. <code>parseInt</code> stops at the <code>p</code> and gives <code>12</code>.
