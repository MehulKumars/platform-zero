---
title: Text
goal: Build, read and search text.
min: 28
---
@predict js The method replace swaps one piece of text for another. Guess both lines
const fruit = "banana";
fruit.replace("a", "o");
console.log(fruit);
console.log(fruit.replace("a", "o"));
== options
bonana\nbonana
banana\nbonana
banana\nbonono
== output
banana
bonana
== why
`replace` never alters the string it's called on. It builds a **new** one and gives it back. Line 2 threw that new string away. Line 4 built it again and showed it. It also swapped only the first `a`, which comes up again below.
@end

A string is a row of characters: letters, digits, spaces, punctuation. This lesson is about building strings, reading parts of them and searching them.

## Three kinds of quotes

`"tea"` and `'tea'` are the same string. Pick the one that doesn't clash with what's inside: `"Ada's cup"`.

The third kind is the backtick, `` ` ``, which makes a **template literal**. Inside it, `${...}` holds an expression, which is worked out and placed into the text. It can also run over several lines.

```js
const name = "Ravi";
const cups = 3;
console.log(`${name} drank ${cups} cups, or ${cups * 250} ml`);
console.log(name + " drank " + cups + " cups");   // + joins strings too
```

Some characters can't be typed inside quotes directly. A backslash, `\`, starts an **escape**: `\n` is a new line, `\t` a tab, `\\` one backslash and `\'` a single quote.

@fill js Complete the line so it shows: 3 x Mug = 24 euros
== code
const item = "Mug";
const count = 3;
const price = 8;
console.log([[`]]${count} x [[${item}]] = [[${count * price}]] euros[[`]]);
== output
3 x Mug = 24 euros
== why
Only a backtick string fills in `${...}`. In ordinary quotes you'd see the dollar sign and brackets on the screen. The last gap holds a whole calculation, since any expression can go there.
@end

## Positions start at zero

`word.length` is the number of characters. Each character has a position, called its **index**, and counting starts at 0.

```
text     p  l  a  n  e  t
index    0  1  2  3  4  5
```

So `word[0]` is `"p"` and `word[5]` is `"t"`, although the length is 6. `word.at(-1)` counts from the end and gives `"t"`. Asking past the end, `word[6]`, gives `undefined` and no error.

`slice(start, end)` copies a piece. It takes the character at `start` and stops **before** `end`.

@rule What slice gives
1. It starts at index `start` and includes that character.
2. It stops just before index `end`. The character at `end` is left out.
3. With no `end`, it goes to the end of the string.
4. A negative number counts back from the end: `-1` is the last character.

The result is a new string, and its length is `end - start` when both are counted from the front, are within the text, and `start` comes first.
@end

@predict js
const code = "planet";
console.log(code.slice(0, 4));
console.log(code.slice(4));
console.log(code.slice(-3));
console.log(code.slice(1, -1));
== output
plan
et
net
lane
== why
`slice(0, 4)` takes indexes 0, 1, 2 and 3, and leaves out 4. `slice(4)` continues from there, so the two pieces make the whole word again. `-3` starts three from the end. `slice(1, -1)` drops the first and last characters.
@end

## Methods return new strings

A **method** is a function that belongs to a value. You call it with a dot: `word.toUpperCase()`. No string method can change a string, because strings are primitives and primitives can't be changed. Each one gives you a new value, which you have to store or use.

| Method | Gives | `"Red red".method` |
|---|---|---|
| `toUpperCase()`, `toLowerCase()` | a copy in one case | `"RED RED"` |
| `trim()` | a copy without spaces at both ends | `"Red red"` |
| `includes("ed")` | is it in there? | `true` |
| `startsWith("Red")` | does it begin so? | `true` |
| `indexOf("d")` | index of the first match, or `-1` | `2` |
| `replace("ed", "um")` | a copy with the **first** match swapped | `"Rum red"` |
| `replaceAll("ed", "um")` | a copy with **every** match swapped | `"Rum rum"` |
| `repeat(2)` | the text that many times | `"Red redRed red"` |
| `padStart(9, ".")` | filled at the front to 9 characters | `"..Red red"` |
| `split(" ")` | a list of the pieces between spaces | `[ "Red", "red" ]` |

Because each result is a new string, you can call another method on it straight away: `text.trim().toLowerCase()` works from left to right.

@quiz `const date = "24-12-2026";` What does `date.replace("-", "/")` give?
- `"24/12/2026"` | That's what `replaceAll` gives. `replace` with a string stops after the first match.
+ `"24/12-2026"` | Right. One dash is swapped and the other stays. `date` itself is unchanged.
- `"24-12-2026"`, because strings can't change | `date` doesn't change, but `replace` gives back a new string with the swap made.
- `"24/"` | `replace` keeps the rest of the text. Only the match is swapped.
@end

@walk js Initials from a full name
== code
const full = "Grace Hopper";
const space = full.indexOf(" ");
const first = full.slice(0, 1);
const second = full.slice(space + 1, space + 2);
console.log(`${first}.${second}.`);
== step 1
| full = "Grace Hopper"
The name has a space between its two parts.
== step 2
| space = 5
`G r a c e` take indexes 0 to 4, so the space is at 5.
== step 3
| first = "G"
From index 0, stopping before 1: one character.
== step 4
| ask: Which character is at space + 1? :: H | the space | o
| second = "H"
The surname starts right after the space, at index 6. `slice(6, 7)` takes that one letter. Using `indexOf` means this works for a first name of any length.
== step 5
| out: G.H.
The template literal places both letters between the dots.
@end

@code js Mask a card number
Show only the last four characters of a card number, with a `*` for every other one. Store the result in `masked`.
== starter
const card = "4111222233334444";

== solution
const card = "4111222233334444";

const masked = "*".repeat(card.length - 4) + card.slice(-4);
console.log(masked);
== tests
const mask = (c) => new Function('console', src.replace(/const card = [^;\n]+;?/, 'const card = "' + c + '";') + '\n;return masked;')({ log() {} });
check("16 digits", masked, "************4444");
check("15 digits", mask("378282246310005"), "***********0005");
check("only four digits, so nothing to hide", mask("9876"), "9876");
== wrong
const card = "4111222233334444";
const masked = "************" + card.slice(-4);
== wrong
const card = "4111222233334444";
const masked = "*".repeat(card.length - 4) + card.slice(4);
== hint
Build it from two pieces: a run of stars, then the end of the card.
== hint
How many stars? The length of the card minus 4. `repeat` makes the run, and `slice` with a negative number takes the end.
== why
`card.length - 4` adapts to any card, where a typed row of twelve stars only fits sixteen digits. Note that card numbers are strings: you never do sums with them, and some are longer than a number can hold exactly.
@end

@code js Make a username
People type their names untidily. From `raw`, build `username`: no spaces at the ends, all small letters, and a dot between the words. `"  Maria da Silva "` becomes `"maria.da.silva"`.
== starter
const raw = "  Maria da Silva ";

== solution
const raw = "  Maria da Silva ";

const username = raw.trim().toLowerCase().replaceAll(" ", ".");
console.log(username);
== tests
const make = (t) => new Function('console', src.replace(/const raw = [^;\n]+;?/, 'const raw = "' + t + '";') + '\n;return username;')({ log() {} });
check("Maria's name", username, "maria.da.silva");
check("one word in capitals", make("  PRIYA  "), "priya");
check("two words", make("Tom Okafor"), "tom.okafor");
== wrong
const raw = "  Maria da Silva ";
const username = raw.toLowerCase().replaceAll(" ", ".");
== wrong
const raw = "  Maria da Silva ";
const username = raw.trim().toLowerCase().replace(" ", ".");
== wrong
const raw = "  Maria da Silva ";
raw.trim();
raw.toLowerCase();
const username = raw.replaceAll(" ", ".");
== hint
Three jobs, three methods. Which job has to happen before spaces are turned into dots?
== hint
Trim first, so that the spaces at the ends never become dots. Then chain the other two methods onto the result.
== why
Each method works on the string the one before it produced. If you replace before trimming, the outer spaces have already turned into dots and `trim` can't remove them. Calling `raw.trim();` on its own line does nothing useful, since the new string is thrown away.
@end

## Comparing text

`===` is true when two strings have exactly the same characters, capitals included. `<` asks "does this come first?", and it compares the **code numbers** of the characters, one position at a time, until two differ.

In the English alphabet, every capital letter has a smaller code than every small one, so `"Z" < "a"` is `true`. Digits are compared as characters too: `"10" < "9"` is `true`, because `"1"` comes before `"9"`. For sorting words people will read, use `localeCompare`, which follows a language's dictionary order.

@predict js
console.log("Zebra" < "apple");
console.log("10" < "9");
console.log(10 < 9);
console.log("apple".localeCompare("Zebra"));
== output
true
true
false
-1
== why
`Z` has a smaller code than `a`. The strings `"10"` and `"9"` differ at the first character, and `1` is below `9`, while the numbers 10 and 9 are compared by size. `localeCompare` gives a negative number when the first word sorts before the second, so here `apple` correctly comes before `Zebra`.
@end

## When one symbol counts as two

A string is stored as a row of 16-bit units in an encoding called **UTF-16**, and `length` and indexes count those units. Most letters take one. Many emoji take two.

@quiz What are `"👍".length` and `[..."👍"].length`? (`[...text]` makes a list with one item for each code point, which is Unicode's number for a symbol.)
- `1` and `1` | It looks like one character, but it's stored as two units, and `length` counts units.
+ `2` and `1` | Right. Two 16-bit units make up one code point.
- `2` and `2` | Spreading into a list keeps the two units of a code point together.
- `1` and `2` | It's the other way round: `length` sees the units, and the list sees the symbol.
@end

@why Why strings are counted this way
JavaScript's strings are sequences of UTF-16 units, the same choice Java made. Every unit has the same size, so fetching the character at an index is quick. The cost is that symbols outside the basic set take two units, and `length` doesn't match what a person sees.
@end

A palindrome reads the same in both directions. To reverse a string, use this recipe. `[...text]` makes a list of characters, `.reverse()` turns the list around and `.join("")` glues it back into a string. Lists are explained in a later lesson.

```js
console.log([..."stream"].reverse().join(""));   // maerts
```

@code js Is it a palindrome?
Set `isPalindrome` to `true` if `phrase` reads the same backwards when you ignore spaces and capital letters, and `false` otherwise.
== starter
const phrase = "Never odd or even";

== solution
const phrase = "Never odd or even";

const clean = phrase.toLowerCase().replaceAll(" ", "");
const reversed = [...clean].reverse().join("");
const isPalindrome = clean === reversed;
console.log(isPalindrome);
== tests
const test = (t) => new Function('console', src.replace(/const phrase = [^;\n]+;?/, 'const phrase = "' + t + '";') + '\n;return isPalindrome;')({ log() {} });
check("Never odd or even", isPalindrome, true);
check("a phrase that isn't one", test("Nearly odd"), false);
check("capitals and uneven spaces are ignored", test("  Was it a car or a cat I saw "), true);
check("a single word", test("Level"), true);
== wrong
const phrase = "Never odd or even";
const reversed = [...phrase].reverse().join("");
const isPalindrome = phrase === reversed;
== wrong
const phrase = "Never odd or even";
const isPalindrome = true;
== hint
Compare two strings with `===`. What has to be done to the phrase before comparing makes sense?
== hint
Make one tidy version first: small letters, no spaces. Reverse **that** one, and compare the two.
== why
`replaceAll(" ", "")` swaps each space for nothing. Doing the tidying once, into `clean`, means both sides of `===` have had the same treatment. The comparison itself already produces `true` or `false`, so it can be stored directly.
@end

@deep Characters as people see them
Some things that look like one character are several code points, such as a family emoji or a letter followed by a separate accent mark. For those, even `[...text]` splits too much. `Intl.Segmenter` divides text into what a reader would call characters:

```js
const parts = new Intl.Segmenter().segment("👨‍👩‍👧");
console.log([...parts].length);   // 1
```

Use it when you limit or count what people type, such as a name field.
@end

@ask
? Should I join with + or with template literals?
Template literals are easier to read once there's more than one value, because the spaces appear in the text as they'll appear on the screen. `+` is fine for joining two strings.
? Why does word[0] = "X" not work?
Strings can't be changed. In the strict mode used here it stops with a `TypeError`. Build a new string instead: `"X" + word.slice(1)`.
? How do I turn text such as "42" into a number?
`Number("42")`. The next lesson covers what it accepts.
@end

@card Does a string method change the string? :: No. Strings can't change. The method gives back a new value.
@card Which characters does <code>slice(2, 5)</code> take? :: Indexes 2, 3 and 4. The end index is left out.
@card Why is <code>"10" &lt; "9"</code> true? :: Strings are compared character by character, and <code>"1"</code> comes before <code>"9"</code>.
@card How many matches does <code>replace</code> swap when given a string? :: Only the first. <code>replaceAll</code> swaps every one.
