---
title: Text and numbers
goal: Build sentences from values, and tell text from numbers.
min: 15
v: 2
---
A hotel's front desk prints a greeting for each guest. The words stay the same and the name changes. A `+` can stick the two together.

@see js Joining text
const guest = "Noor";
console.log("Welcome, " + guest);
== output
Welcome, Noor
@end

Between two numbers, `+` adds. Between two strings, it joins them end to end. It adds nothing of its own, so the space after the comma is typed inside the quotes.

@code js A second line
Under the greeting, show `Enjoy your stay, Noor`. Build it from the `guest` variable.
== starter
const guest = "Noor";
console.log("Welcome, " + guest);
== solution
const guest = "Noor";
console.log("Welcome, " + guest);
console.log("Enjoy your stay, " + guest);
== tests
const run = (name) => { const got = []; new Function('console', src.replace(/(const|let) guest = [^;\n]+;?/, 'const guest = ' + name + ';'))({ log: (...a) => got.push(a.join(' ')) }); return got.join('\n'); };
check("both lines for Noor", out(), "Welcome, Noor\nEnjoy your stay, Noor");
check("another guest gets their own name on both lines", run('"Mateo"'), "Welcome, Mateo\nEnjoy your stay, Mateo");
== wrong
const guest = "Noor";
console.log("Welcome, " + guest);
console.log("Enjoy your stay, Noor");
== wrong
const guest = "Noor";
console.log("Welcome, " + guest);
console.log("Enjoy your stay," + guest);
== hint
Copy the last line, then change the words between the quotes.
== hint
`console.log("Enjoy your stay, " + guest);` with a space before the closing quote.
== why
`guest` has no quotes, so its value is used. Give it another name and both lines follow.
@end

## Gaps in a sentence

### A second kind of quote

With several values, all the `+` signs and quotes get hard to read. There's a second way to write a string: between **backticks**, the `` ` `` character. On many keyboards its key is just under Esc. Inside it, `${ }` leaves a gap that gets filled with a value.

@anatomy js A string with a gap
const sign = `Room ${room} is ready`;
== part ` :: Backtick | Starts the string.
== part ` #2 :: Backtick | Ends it.
== part ${ :: Gap opens | What follows is code, not text.
== part room :: Value | Its value is put here. A sum such as `room + 1` works too.
== part } :: Gap closes | Back to ordinary text.
@end

@word template literal, template literals :: A string written between backticks, in which `${ }` is filled with a value.

The proper name is a template literal.

@see js The gap is filled
const room = 14;
console.log(`Room ${room + 1} is next`);
== output
Room 15 is next
@end

@fill js Complete the card for the room door
== code
const guest = "Priya";
const room = 14;
console.log([[`]]Room ${room}: ${ [[guest]] }[[`]]);
== output
Room 14: Priya
== why
The backticks make `${ }` work. Between ordinary quotes you'd see the characters `${room}` on the screen, just as you typed them.
@end

## One plus sign, two jobs

### Text on one side

A booking form says a guest is staying `"2"` nights. They ask for 3 more.

@predict js What does the desk's program show?
const nights = "2";
console.log(nights + 3);
== options
23
5
2 + 3
== output
23
== why
`"2"` is in quotes, so it's a string. When one side of `+` is a string, `+` joins. The 3 is turned into text and put on the end.
@end

### One pair at a time

@pic What + does depends on the two sides
<svg viewBox="0 0 440 170">
  <rect class="box" x="20" y="15" width="190" height="40" rx="8"/>
  <text class="code" x="115" y="40">2 + 3</text>
  <rect class="box" x="230" y="15" width="190" height="40" rx="8"/>
  <text class="code" x="325" y="40">"2" + 3</text>
  <line x1="115" y1="60" x2="115" y2="100"/>
  <polygon class="solid" points="115,100 110,91 120,91"/>
  <line x1="325" y1="60" x2="325" y2="100"/>
  <polygon class="solid" points="325,100 320,91 330,91"/>
  <rect class="good" x="20" y="105" width="190" height="50" rx="8"/>
  <text x="115" y="135">adds: 5</text>
  <rect class="mark" x="230" y="105" width="190" height="50" rx="8"/>
  <text x="325" y="135">joins: "23"</text>
</svg>
== alt
Two numbers are added to give 5. With a string on one side they are joined to give 23.
@end

`+` looks at the two values next to it and works from left to right. That decides what you get when there are several.

@walk js Left to right
== given
const nights = "2";
== code
console.log(2 + 3 + " nights");
console.log("Nights: " + 2 + 3);
console.log(`Nights: ${2 + 3}`);
== step 1
| expr: 2 + 3 + " nights"
Start at the left, with `2 + 3`.
== step 1
| expr: «5» + " nights"
Two numbers, so they're added.
== step 1
| expr: «"5 nights"»
| out: 5 nights
Now one side is text, so the two are joined.
== step 2
| expr: "Nights: " + 2 + 3
This one has the text first.
== step 2
| expr: «"Nights: 2"» + 3
Text and a number are joined.
== step 2
| ask: What comes next? :: "Nights: 23" | "Nights: 5" | 5
| expr: «"Nights: 23"»
| out: Nights: 23
The left side is already text, so the 3 is joined on too. The program never adds 2 and 3.
== step 3
| out: Nights: 5
Inside a gap, `2 + 3` is worked out on its own, then put into the text.
@end

## Two kinds of value

`2` and `"2"` look alike on the screen and behave differently. To JavaScript they're two **types** of value: number and string.

If you're unsure what you have, `typeof` in front of a value tells you.

@see js Asking for the type
console.log(typeof 2);
console.log(typeof "2");
== output
number
string
@end

@word ~type, types :: The kind of a value, such as number or string. It decides what the value can do.

@sort Number or string?
== buckets
number
string
== items
1 `42` | Digits without quotes.
2 `"42"` | Quotes make it text, whatever is inside.
1 `3.5` | A number with a decimal point is still a number.
2 `"three"` | A word in quotes.
1 `6 * 2` | Worked out to 12, a number.
2 `"6 * 2"` | Inside quotes nothing is worked out.
2 `` `Room ${14}` `` | Backticks make a string, even with a number in the gap.
== why
Look at the outermost marks. Quotes or backticks mean string.
@end

## Text that holds a number

### What forms give you

What a person types into a form reaches your program as a string. Before you add to it, turn it into a number with `Number( )`.

@pic Turning typed text into a number
<svg viewBox="0 0 440 110">
  <rect class="box" x="20" y="30" width="110" height="50" rx="8"/>
  <text class="code" x="75" y="61">"2"</text>
  <rect class="main" x="165" y="30" width="110" height="50" rx="8"/>
  <text class="code" x="220" y="61">Number( )</text>
  <rect class="good" x="310" y="30" width="110" height="50" rx="8"/>
  <text class="code" x="365" y="61">2</text>
  <line x1="135" y1="55" x2="160" y2="55"/>
  <polygon class="solid" points="160,55 151,50 151,60"/>
  <line x1="280" y1="55" x2="305" y2="55"/>
  <polygon class="solid" points="305,55 296,50 296,60"/>
  <text class="soft" x="75" y="100">string</text>
  <text class="soft" x="365" y="100">number</text>
</svg>
== alt
The string 2 goes into Number and the number 2 comes out.
@end

```js
const typed = "2";
console.log(Number(typed) + 3); // 5
```

`Number(typed)` gives you the number 2. The variable `typed` still holds the string. The text has to look like a number: `"2"` or `"7.5"` work, and `"two"` doesn't.

@code js Add the extra nights
The guest booked `booked` nights and asked for `extra` more. Both came from a form, so both are strings. Make `total` the number of nights, and show it.
== starter
const booked = "2";
const extra = "3";
const total = booked + extra;
console.log(total);
== solution
const booked = "2";
const extra = "3";
const total = Number(booked) + Number(extra);
console.log(total);
== tests
const run = (a, b) => new Function('console', src.replace(/(const|let) booked = [^;\n]+;?/, 'const booked = ' + a + ';').replace(/(const|let) extra = [^;\n]+;?/, 'const extra = ' + b + ';') + '\n;return total;')({ log() {} });
check("2 nights and 3 more make 5", out(), "5");
check("total is a number", typeof total, "number");
check("works for another booking", run('"10"', '"4"'), 14);
== wrong
const booked = "2";
const extra = "3";
const total = Number(booked + extra);
console.log(total);
== wrong
const booked = "2";
const extra = "3";
const total = 5;
console.log(total);
== hint
Each string has to become a number **before** the `+` sees it.
== hint
`const total = Number(booked) + Number(extra);`
== why
`Number(booked + extra)` would join first, giving `"23"`, and then turn that into 23. Convert each value, then add.
@end

## On your own

@pic The slip at the desk
<svg viewBox="0 0 440 130">
  <rect class="box" x="100" y="10" width="240" height="110" rx="8"/>
  <text class="big" x="220" y="45">Sam, room 7</text>
  <text class="soft" x="220" y="75">booked: 3 nights</text>
  <text x="220" y="102">to pay: 4 nights</text>
</svg>
== alt
A check-out slip for Sam in room 7: three nights booked, four to pay.
@end

@code js The check-out slip
From the three variables, show these two lines. The guest is charged for one extra night, because they're leaving late.

```
Sam, room 7
Nights to pay: 4
```
== starter
const guest = "Sam";
const room = 7;
const nightsText = "3";

== solution
const guest = "Sam";
const room = 7;
const nightsText = "3";

console.log(`${guest}, room ${room}`);
console.log(`Nights to pay: ${Number(nightsText) + 1}`);
== tests
const run = (g, r, n) => { const got = []; new Function('console', src.replace(/(const|let) guest = [^;\n]+;?/, 'const guest = ' + g + ';').replace(/(const|let) room = [^;\n]+;?/, 'const room = ' + r + ';').replace(/(const|let) nightsText = [^;\n]+;?/, 'const nightsText = ' + n + ';'))({ log: (...a) => got.push(a.join(' ')) }); return got.join('\n'); };
check("the two lines for Sam", out(), "Sam, room 7\nNights to pay: 4");
check("works for another guest", run('"Ines"', '21', '"9"'), "Ines, room 21\nNights to pay: 10");
== wrong
const guest = "Sam";
const room = 7;
const nightsText = "3";
console.log(`${guest}, room ${room}`);
console.log(`Nights to pay: ${nightsText + 1}`);
== wrong
const guest = "Sam";
const room = 7;
const nightsText = "3";
console.log("Sam, room 7");
console.log("Nights to pay: 4");
== hint
The first line is a template literal with two gaps.
== hint
In the second gap you can write a sum: `Number(nightsText) + 1`.
== why
Template literals build the sentence, and `Number` makes sure the sum is a sum.
@end

@ask
? Should I use `+` or backticks?
Either works. Most people reach for backticks as soon as there's a value in the middle of a sentence, because the spaces are where you see them.
? What do I get if the text isn't a number, like `Number("two")`?
A special value called `NaN`, short for "not a number". The lesson on numbers shows how to check for it.
? Why doesn't JavaScript turn `"2"` into a number by itself?
`+` has two jobs, and a string might be a room code or a phone number. So it joins, and you say when you mean a number.
@end

@card What does <code>"2" + 3</code> give? :: The string <code>"23"</code>. When one side of <code>+</code> is a string, it joins.
@card How do you put a value inside a sentence? :: Write the string between backticks and put the value in <code>${ }</code>.
@card A form gives you <code>"4"</code>. How do you add 1 to it? :: <code>Number(text) + 1</code>. Convert first, then add.
