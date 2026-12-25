---
title: Patterns and dates
goal: Check the shape of text with regular expressions, and handle moments in time.
min: 30
needs: js/objects-classes
---
@predict js A form checks that a PIN is four digits
const fourDigits = /\d{4}/;
console.log(fourDigits.test("4711"));
console.log(fourDigits.test("47"));
console.log(fourDigits.test("pin: 123456"));
== options
true\nfalse\nfalse
true\nfalse\ntrue
true\ntrue\nfalse
== output
true
false
true
== why
The pattern asks whether four digits in a row appear **anywhere** in the text. `"pin: 123456"` contains them, so the check passes. To mean "the whole text is four digits" you have to say so, and you'll see how.
@end

A **regular expression**, or regex, describes a shape of text. You write it between slashes, `/\d{4}/`, and it's an object. `pattern.test(text)` answers `true` or `false`.

| Piece | Matches |
|---|---|
| `a`, `7`, `-` | that character |
| `.` | any character except a line break |
| `\d` | a digit, 0 to 9 |
| `\w` | a "word" character: A to Z, a to z, a digit or `_` |
| `\s` | a space, tab or line break |
| `[aeiou]`, `[A-Z]` | one character from the set or range |
| `[^0-9]` | one character **not** in the set |
| `^`, `$` | the start, the end of the text (they use up no characters) |
| `\b` | the edge of a word (uses up no characters) |
| `x*`, `x+`, `x?` | `x` zero or more times, one or more, zero or one |
| `x{4}`, `x{2,5}`, `x{2,}` | exactly 4, 2 to 5, at least 2 |
| `cat\|dog` | either side |
| `( )` | a group, which is also saved for you |
| `(?: )` | a group that isn't saved |

To match a character that has a special meaning, put `\` before it: `\.` is a real dot, `\?` a real question mark.

@rule How a pattern is searched for
1. Start at position 0 of the text. Match the pieces from left to right, each using up some characters.
2. `*`, `+`, `?` and `{ }` are **greedy**: they first take as many as they can.
3. If a later piece then fails, a greedy piece gives back one character and the rest is tried again. This is **backtracking**.
4. If nothing works from this starting position, start again one position further on.
5. The first success wins. `^` and `$` are only true at the edges, so they stop a match from sitting in the middle.
@end

@walk js Building a booking-code pattern
== code
const text = "TBL-0420x";
console.log(text.match(/[A-Z]+/)[0]);
console.log(text.match(/[A-Z]+-\d+/)[0]);
console.log(/^[A-Z]+-\d+$/.test(text));
console.log(/^[A-Z]+-\d+$/.test("TBL-0420"));
== step 1
| text = "TBL-0420x"
A booking code should be capital letters, a dash and digits. This text has a stray `x`.
== step 2
| out: TBL
Start with the letters. `match` gives what was found, and item `0` is the matched text.
== step 3
| out: TBL-0420
Add the dash and the digits. The match stops before the `x`, and the pattern is satisfied.
== step 4
| ask: What will the anchored pattern say about TBL-0420x? :: false | true | an error
| out: false
With `^` and `$`, the match must begin at the start and end at the end. After the digits comes `x`, not the end. Backtracking gives digits back, which doesn't help.
== step 5
| out: true
The clean code passes. To check input, anchor both ends.
@end

## Greedy and lazy

A `?` after a quantifier makes it **lazy**: it takes as few characters as it can, and takes more only if the rest of the pattern fails.

@predict js Cutting out a tag
const html = "<b>hot</b>";
console.log(html.match(/<.+>/)[0]);
console.log(html.match(/<.+?>/)[0]);
console.log(html.match(/<[^>]+>/g));
== output
<b>hot</b>
<b>
[ "<b>", "</b>" ]
== why
Greedy `.+` swallows the whole rest of the text, then gives back characters until a `>` can follow, and the first one it meets going backwards is the last one. Lazy `.+?` stops at the first. `[^>]+` can't cross a `>` at all, which says what you mean.
== step 2
| out: <b>hot</b>
`.+` takes `b>hot</b>`, then returns one character so that `>` can match.
== step 3
| out: <b>
`.+?` takes `b`, sees that `>` comes next and stops.
== step 4
| out: [ "<b>", "</b>" ]
The `g` flag, short for **global**, asks `match` for every match.
@end

Backtracking has a trap. In a pattern with a repeat inside a repeat, such as `^(a+)+$`, there are very many ways to split a row of `a`s between the two. On `"aaaaaaaaaaaaaaaaaaaaaaaaaaaa!"` the engine tries them all before giving up, and the page freezes. Avoid nested repeats, and limit the length of input before you match it.

## Getting the parts out

| Call | Gives |
|---|---|
| `regex.test(text)` | `true` or `false` |
| `text.match(regex)` | without `g`: the first match and its groups. With `g`: a list of all matched texts. No match: `null` |
| `text.matchAll(regex)` | every match with its groups, for a `for...of` loop. Needs `g` |
| `text.replace(regex, new)` | a new string. With `g`, all matches are replaced |
| `text.split(regex)` | the pieces between the matches |

A group can have a name, `(?<year>\d{4})`. You then read `match.groups.year`, and in a replacement you write `$<year>`.

@fill js Pull the parts out of a booking code
Booking codes look like `TBL-0420`: letters, a dash, digits. Name the two parts.
== code
const match = /^(?<kind>[A-Z]+)[[-]](?<num>[[\d]]+)$/.exec("TBL-0420");
console.log(match.groups.kind, Number(match.groups.[[num]]));
== output
TBL 420
== why
`regex.exec(text)` gives the same result as `text.match(regex)` for a pattern without `g`. Named groups read better than `match[1]` once there's more than one.
@end

@spot js The second valid code is rejected. Which line causes it?
== code
const pattern = /^TBL-\d+$/g; //!!
const codes = ["TBL-1", "TBL-2"];  ~~ Both are valid codes.
const valid = codes.filter((c) => pattern.test(c));  ~~ filter and test are the right tools.
console.log(valid);
== why
With `g` (or the flag `y`), a regex object remembers where its last match ended, in `lastIndex`, and the next `test` starts there, even on a different string. After `"TBL-1"` it starts at position 5 of `"TBL-2"` and finds nothing. Leave `g` off yes-or-no checks.
@end

@code js Read a price from a text box
`toCents(text)` takes what a person typed, such as `"4.50"` or `" 12 "`, and returns whole cents. Anything that isn't a plain price, including an empty box, gives `null`. Allow at most two decimals, and no negatives.
== starter
function toCents(text) {
  return Number(text) * 100;
}
== solution
function toCents(text) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const [, euros, cents = ""] = match;
  return Number(euros) * 100 + Number(cents.padEnd(2, "0"));
}
== tests
check("two decimals", toCents("4.50"), 450);
check("one decimal", toCents("4.5"), 450);
check("spaces around", toCents(" 12 "), 1200);
check("no rounding surprises", toCents("19.99"), 1999);
check("empty is not zero", toCents(""), null);
check("letters are refused", toCents("4 euros"), null);
check("three decimals are refused", toCents("1.999"), null);
check("negatives are refused", toCents("-3"), null);
== wrong
function toCents(text) {
  const n = Number(text);
  return Number.isNaN(n) || n < 0 ? null : Math.round(n * 100);
}
== wrong
function toCents(text) {
  const n = parseFloat(text);
  return Number.isNaN(n) || n < 0 ? null : Math.round(n * 100);
}
== hint
`Number("")` is `0`, and `parseFloat("4 euros")` is `4`. Neither refuses enough. Check the shape of the text first.
== hint
The shape is: digits, then maybe a dot and one or two digits. `/^(\d+)(?:\.(\d{1,2}))?$/`. One decimal means tens of cents: `"5".padEnd(2, "0")` gives `"50"`.
== why
Check the shape, then convert. `Number` and `parseFloat` accept far more than a price box should. Building the cents from the two groups also avoids multiplying a decimal fraction.
@end

@code js Collect the hashtags
`tags(text)` returns the hashtags in a post, without the `#`, in lower case, each once, in the order they first appear. A tag is `#` followed by word characters, and the `#` must be at the start of the text or after a space. So `page#top` has no tag.
== starter
function tags(text) {
  return [];
}
== solution
function tags(text) {
  const found = [];
  for (const match of text.matchAll(/(?:^|\s)#(\w+)/g)) {
    const tag = match[1].toLowerCase();
    if (!found.includes(tag)) found.push(tag);
  }
  return found;
}
== tests
check("finds them", tags("#sale on #new_in shoes"), ["sale", "new_in"]);
check("each once, ignoring case", tags("#Sale today. More #sale!"), ["sale"]);
check("not inside a word", tags("see page#top and C#sharp"), []);
check("after a line break", tags("hello\n#world"), ["world"]);
check("a lone # is nothing", tags("item # 4 ##"), []);
check("no tags", tags("plain text"), []);
== wrong
function tags(text) {
  const found = text.match(/#\w+/g) ?? [];
  return [...new Set(found.map((t) => t.slice(1).toLowerCase()))];
}
== wrong
function tags(text) {
  const found = [];
  for (const match of text.matchAll(/(?:^|\s)#(\w+)/g)) found.push(match[1].toLowerCase());
  return found;
}
== hint
"Start of the text or a space" is `(?:^|\s)`. Put the part you want to keep in its own group.
== hint
Loop over `text.matchAll(/.../g)`. `match[1]` is the first saved group.
== why
`match` with `g` returns only the matched texts, including the space in front. `matchAll` hands you each match with its groups.
@end

A pattern can also be built from a string, with `new RegExp(source, flags)`. The string reads `\` first, so you double it: `new RegExp("\\d+")`. Text from a user may contain characters like `.` or `(`, which would be read as pattern pieces. `RegExp.escape(text)`, added in 2025, makes them ordinary. It's missing from older browsers and Node versions, so it's shown here without a Run button:

```js
const word = "C++";
new RegExp(`\\b${RegExp.escape(word)}`, "i");
```

## Dates are moments, calendars are local

A `Date` object holds one number: the milliseconds since the start of 1970 in **UTC**, the world's reference time. That number names a moment that is the same everywhere. The day and hour you read from it depend on a **time zone**.

@rule How Date reads and writes
1. `getHours`, `getDate`, `getMonth` and the rest answer in the zone of the machine running the code. `getUTCHours` and friends answer in UTC.
2. Months count from 0: January is 0. Days of the month count from 1.
3. A value out of range rolls over into the next month or year.
4. `new Date("2026-03-05")`, a date alone, means midnight **UTC**. `new Date("2026-03-05T00:00")`, with a time and no zone, means midnight **local**. A `Z` at the end means UTC.
@end

@predict js A clinic wants "one month after 31 January"
const d = new Date(2026, 0, 31);
d.setMonth(d.getMonth() + 1);
console.log(d.getMonth(), d.getDate());
== options
1 28
1 31
2 3
== output
2 3
== why
Month 2 is March. There's no 31 February 2026, and the three extra days roll over into 3 March. If "the last day of February" is what you mean, you have to code that rule yourself.
@end

To show a moment to a person, name the zone and let `Intl.DateTimeFormat`, the built-in formatter, do the work.

@walk js One moment, three clocks
== code
const instant = new Date("2026-03-05T23:30:00Z");
const show = (zone, options) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options }).format(instant);
const time = { hour: "2-digit", minute: "2-digit" };
console.log(instant.getTime());
console.log(show("UTC", time), show("UTC", { day: "numeric" }));
console.log(show("Asia/Kolkata", time), show("Asia/Kolkata", { day: "numeric" }));
console.log(show("America/New_York", time), show("America/New_York", { day: "numeric" }));
== step 1 4
| out: 1772753400000
The object is one number. `Z` said the text was in UTC.
== step 2 3 5
| out: 23:30 5
`show` formats that number for a zone. In UTC it's half past eleven at night on the 5th.
== step 6
| ask: India is 5 and a half hours ahead. What date is it there? :: the 6th | the 5th
| out: 05:00 6
It's already tomorrow morning.
== step 7
| out: 18:30 5
In New York it's still the evening of the 5th. The number inside `instant` never changed.
@end

@why Why Date is so odd
JavaScript's `Date` was copied from Java's first date class, bugs and all, when Brendan Eich wrote the language in a hurry. Months counted from 0 came with it. Java later replaced that class, but JavaScript can't change `Date` without breaking pages that depend on it.

The replacement is `Temporal`, a newer set of date types: separate ones for a calendar date, a clock time and a moment in a zone. It was finished in 2026 and is due in the 2027 edition of the language. Not every browser your visitors use has it yet, and most existing code uses `Date`.
@end

@code js Which day is it there?
A support team files each ticket under the local date. `dayIn(instant, zone)` takes an ISO time such as `"2026-03-05T23:30:00Z"` and a zone such as `"Asia/Kolkata"`, and returns `"2026-03-06"`.
== starter
function dayIn(instant, zone) {
  return instant.slice(0, 10);
}
== solution
function dayIn(instant, zone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
== tests
check("east of UTC is already tomorrow", dayIn("2026-03-05T23:30:00Z", "Asia/Kolkata"), "2026-03-06");
check("west of UTC is still yesterday", dayIn("2026-03-05T02:00:00Z", "America/New_York"), "2026-03-04");
check("UTC itself", dayIn("2026-03-05T12:00:00Z", "UTC"), "2026-03-05");
check("summer time is handled", dayIn("2026-07-01T23:30:00Z", "Europe/London"), "2026-07-02");
check("single digits are padded", dayIn("2026-01-02T10:00:00Z", "UTC"), "2026-01-02");
== wrong
function dayIn(instant, zone) {
  return new Date(instant).toISOString().slice(0, 10);
}
== wrong
function dayIn(instant, zone) {
  const offset = { "Asia/Kolkata": 5.5, "America/New_York": -5, "Europe/London": 0 }[zone] ?? 0;
  return new Date(Date.parse(instant) + offset * 3600000).toISOString().slice(0, 10);
}
== hint
`Intl.DateTimeFormat` takes a `timeZone` option. Its `formatToParts` method returns a list of objects like `{ type: "month", value: "03" }`.
== hint
Ask for `year: "numeric"`, `month: "2-digit"`, `day: "2-digit"`, find each part by its `type`, then join them.
== why
Never add a fixed number of hours yourself. A zone's distance from UTC changes with summer time and with new laws, and the time zone data behind `Intl` keeps track.
@end

@ask
? Should I learn to write long patterns, such as one for email addresses?
No. Check loosely (something, `@`, something) and then send a confirmation message. The full rules for addresses are too involved for a pattern you can maintain.
? How should I store a time?
For a moment that happened, store UTC, as an ISO string or a number. For a future appointment, store the local time and the zone name, because that zone's rules may change before the day comes.
? Is adding 24 hours the same as adding a day?
Not always. On the days the clocks change for summer time, a local day lasts 23 or 25 hours.
@end

@card How do you make a regex check the whole text? :: Anchor it with <code>^</code> at the start and <code>$</code> at the end.
@card Why does a regex with <code>g</code> give odd results with <code>test</code>? :: It remembers <code>lastIndex</code> and continues from there on the next call.
@card What month is <code>new Date(2026, 1, 1)</code>? :: February. Months start at 0.
