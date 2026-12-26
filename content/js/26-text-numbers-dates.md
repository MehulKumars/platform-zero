---
title: Patterns and dates
goal: Check the shape of text with a pattern, and handle moments and time zones.
min: 20
v: 2
---
A bike lock app asks for a new PIN of four digits. The programmer writes a check that looks right, and someone sets their PIN to `pin: 123456`.

@see js The check lets it through
const fourDigits = /\d{4}/;
console.log(fourDigits.test("pin: 123456"));
== output
true
@end

Between the slashes is a **regular expression**, or **regex**: a description of a shape of text. `\d{4}` means four digits. `pattern.test(text)` answers `true` or `false`.

@predict js Which texts pass?
const fourDigits = /\d{4}/;
console.log(fourDigits.test("4711"));
console.log(fourDigits.test("47"));
console.log(fourDigits.test("room 90210"));
== options
true\nfalse\ntrue
true\nfalse\nfalse
true\ntrue\ntrue
== output
true
false
true
== why
The pattern asks whether four digits in a row appear **anywhere** in the text. `90210` contains them. To mean "the whole text is four digits", you have to say so.
@end

## Describe the whole shape

@anatomy js Four digits and nothing else
const pin = /^\d{4}$/;
== part ^ :: Start | The match must begin where the text begins.
== part \d :: Digit | One character from 0 to 9.
== part {4} :: Count | The piece before it, four times.
== part $ :: End | The text must stop here.
@end

`^` and `$` are called **anchors**. They use up no characters.

| Piece | Matches |
|---|---|
| `a`, `-` | that character |
| `.` | any character except a line break |
| `\d`, `\s` | a digit; a space, tab or line break |
| `\w` | a letter A to Z or a to z, a digit or `_` |
| `[A-Z]`, `[^0-9]` | one from the range; one **not** in it |
| `x+`, `x*`, `x?` | one or more; any number; one or none |
| `x{2,5}` | from 2 to 5 of them |
| `\.` | a real dot |

`text.match(pattern)` gives what was found: a list whose item 0 is the matching text, or `null` when there's no match.

@walk js Building a pattern for a booking code
== code
const text = "TBL-0420x";
console.log(text.match(/[A-Z]+/)[0]);
console.log(text.match(/[A-Z]+-\d+/)[0]);
console.log(/^[A-Z]+-\d+$/.test(text));
== step 1
| text = "TBL-0420x"
A code should be capital letters, a dash and digits. This one has a stray `x`.
== step 2
| out: TBL
Start with the letters: one or more of A to Z.
== step 3
| out: TBL-0420
Add the dash and the digits. The match stops before the `x`, and the pattern is content.
== step 4
| ask: What will the anchored pattern say? :: false | true | an error
| out: false
After the digits it needs the end of the text, and finds `x`.
@end

@fill js Product codes are two capital letters and three digits, nothing more
== code
const code = /[[^]][A-Z]{2}\d{[[3]]}[[$]]/;
console.log(code.test("KB204"));
console.log(code.test("KB2041"));
console.log(code.test("a KB204"));
== output
true
false
false
== why
Without `^` and `$`, all three would pass, because each contains two capitals and three digits somewhere.
@end

@word regular expression, regular expressions, regex :: A description of a shape of text, written between slashes, such as `/\d{4}/`.
@word ~anchor, anchors :: `^` or `$` in a pattern, which pin the match to the start or the end of the text.

## Take the parts out

Brackets `( )` make a **group**: part of the match that's saved for you. A name at the front, `?<year>`, lets you read it as `match.groups.year`.

@pic Two named groups in one code
<svg viewBox="0 0 460 170">
  <rect class="main" x="90" y="14" width="120" height="46" rx="8"/>
  <text class="code" x="150" y="43">TBL</text>
  <text class="code" x="230" y="43">-</text>
  <rect class="mark" x="250" y="14" width="120" height="46" rx="8"/>
  <text class="code" x="310" y="43">0420</text>
  <path class="open" d="M150 60V92M310 60V92"/>
  <path class="solid" d="M150 100l-6-10h12zM310 100l-6-10h12z"/>
  <text class="code" x="120" y="128">groups.kind</text>
  <text class="code" x="340" y="128">groups.num</text>
  <text class="soft" x="230" y="160">the dash is matched, not saved</text>
</svg>
== alt
In TBL-0420 the letters are saved as the group kind and the digits as the group num.
@end

@see js Reading the two parts
const match = "TBL-0420".match(/^(?<kind>[A-Z]+)-(?<num>\d+)$/);
console.log(match.groups.kind);
console.log(Number(match.groups.num));
== output
TBL
420
@end

A `?` after a group means it may be missing, and then its value is `undefined`.

To turn what someone typed into a number, check its shape first and convert second. `Number` accepts `"1e3"` and `"0x10"`, which no price box should. One more tool helps here: `"5".padEnd(2, "0")` adds zeros on the end until there are two characters, giving `"50"`.

@code js Read a price from a box
`toCents(text)` takes what was typed, such as `"4.50"` or `" 12 "`, and returns whole cents. Anything that isn't a plain price gives `null`, including an empty box, a minus sign or three decimals.
== starter
function toCents(text) {
  return Number(text) * 100;
}
== solution
function toCents(text) {
  const match = text.trim().match(/^(?<euros>\d+)(\.(?<cents>\d{1,2}))?$/);
  if (!match) return null;
  const cents = match.groups.cents ?? "";
  return Number(match.groups.euros) * 100 + Number(cents.padEnd(2, "0"));
}
== tests
check("two decimals", toCents("4.50"), 450);
check("one decimal", toCents("4.5"), 450);
check("spaces around", toCents(" 12 "), 1200);
check("no rounding surprises", toCents("19.99"), 1999);
check("empty is not zero", toCents(""), null);
check("words are refused", toCents("4 euros"), null);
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
The shape is: digits, then maybe a dot with one or two digits. Test the trimmed text against that first.
== hint
`/^(?<euros>\d+)(\.(?<cents>\d{1,2}))?$/`. When `match` is `null`, return `null`.
== hint
`const cents = match.groups.cents ?? "";` and then `euros * 100 + Number(cents.padEnd(2, "0"))`, converting with `Number`.
== why
The pattern decides what counts as a price. Building cents from the two groups also avoids multiplying a decimal fraction.
@end

@word ~group, groups :: A part of a pattern in brackets, whose match is saved.

## The g flag remembers

A letter after the closing slash is a **flag**, which changes how the pattern works. `g` means "find all of them". With it, `match` lists every match and `replace` swaps every one.

@see js One match, or every match
const note = "call 555 or 777";
console.log(note.match(/\d+/)[0]);
console.log(note.match(/\d+/g));
console.log(note.replace(/\d+/g, "#"));
== output
555
[ "555", "777" ]
call # or #
@end

With `g`, a pattern also keeps a place: `test` starts where its last match ended, **even on a different string**.

@pic The second test starts in the wrong place
<svg viewBox="0 0 460 150">
  <text class="start soft" x="10" y="30">first test</text>
  <rect class="good" x="110" y="8" width="170" height="36" rx="6"/>
  <text class="code" x="195" y="32">TBL-1</text>
  <text class="start" x="296" y="32">found, ends at 5</text>
  <text class="start soft" x="10" y="100">next test</text>
  <rect class="dash" x="110" y="78" width="170" height="36" rx="6"/>
  <text class="code" x="195" y="102">TBL-2</text>
  <path class="open" d="M280 144V126"/>
  <path class="solid" d="M280 116l-6 10h12z"/>
  <text class="start" x="296" y="102">starts at 5</text>
  <text class="start soft" x="296" y="140">nothing left</text>
</svg>
== alt
The first test finds its match and remembers position 5. The next test starts at position 5 of the new string and finds nothing.
@end

@spot js Both codes are valid, and only one gets through. Which line causes it?
== code
const pattern = /^TBL-\d+$/g; //!!
const codes = ["TBL-1", "TBL-2"];  ~~ both are valid codes
const valid = codes.filter((c) => pattern.test(c));  ~~ filter and test are the right tools
console.log(valid);
== why
The `g` makes the pattern remember position 5 after the first code. For yes-or-no checks, leave `g` off.
@end

@word ~flag, flags :: A letter after a pattern's closing slash that changes how it works, such as `g`.

## A date is one number

`new Date()` makes a date object for this moment. (`new` builds an object of a built-in kind.) Inside is one number: the milliseconds since the start of 1970 in **UTC**, the world's reference time.

That number is the same everywhere. The day and hour you read from it depend on a time zone.

@rule Reading and writing a Date
- `getDate()`, `getMonth()` and `getHours()` answer in the zone of the computer running the code.
- **Months count from 0.** January is 0. Days of the month count from 1.
- A value out of range rolls over into the next month or year.
- `new Date("2026-03-05")` is midnight UTC. `new Date("2026-03-05T00:00")` is midnight where the computer is.
@end

@pic There's no 31 February
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="38" width="90" height="46" rx="6"/>
  <text x="55" y="66">27 Feb</text>
  <rect class="box" x="100" y="38" width="90" height="46" rx="6"/>
  <text x="145" y="66">28 Feb</text>
  <rect class="box" x="190" y="38" width="90" height="46" rx="6"/>
  <text x="235" y="66">1 Mar</text>
  <rect class="box" x="280" y="38" width="90" height="46" rx="6"/>
  <text x="325" y="66">2 Mar</text>
  <rect class="mark" x="370" y="38" width="80" height="46" rx="6"/>
  <text x="410" y="66">3 Mar</text>
  <text class="soft" x="235" y="116">"29 Feb"</text>
  <text class="soft" x="325" y="116">"30 Feb"</text>
  <text class="soft" x="410" y="116">"31 Feb"</text>
  <text class="soft" x="145" y="22">last day</text>
</svg>
== alt
February 2026 ends on the 28th. A date of 31 February counts three days past that and lands on 3 March.
@end

@predict js One month after 31 January
const d = new Date(2026, 0, 31);
d.setMonth(d.getMonth() + 1);
console.log(d.getMonth());
console.log(d.getDate());
== options
2\n3
1\n28
1\n31
== output
2
3
== why
Month 2 is March. `setMonth` asked for 31 February, and the extra days rolled over into 3 March. If you mean "the last day of February", you have to code that yourself.
@end

## Show it in a time zone

To show a moment to a person, name the zone and let the built-in formatter, `Intl.DateTimeFormat`, do the work. Zone names look like `Asia/Kolkata`.

@walk js One moment, three clocks
== code
const instant = new Date("2026-03-05T23:30:00Z");
const show = (zone, options) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options }).format(instant);
const time = { hour: "2-digit", minute: "2-digit" };
console.log(show("UTC", time), show("UTC", { day: "numeric" }));
console.log(show("Asia/Kolkata", time), show("Asia/Kolkata", { day: "numeric" }));
console.log(show("America/New_York", time), show("America/New_York", { day: "numeric" }));
== step 1
| instant = 23:30 UTC on 5 March
The `Z` at the end says the text is in UTC.
== step 2 3 4
| out: 23:30 5
`show` formats that moment for a zone. `"en-GB"` picks the British way of writing it.
== step 5
| ask: India is 5 and a half hours ahead. What day is it there? :: the 6th | the 5th
| out: 05:00 6
It's already tomorrow morning.
== step 6
| out: 18:30 5
In New York it's still the evening of the 5th. `instant` never changed.
@end

The formatter can also hand you the pieces. `formatToParts` returns a list of objects such as `{ type: "month", value: "03" }`.

@code js Which day is it there?
A support team files each ticket under the local date. `dayIn(instant, zone)` takes a time such as `"2026-03-05T23:30:00Z"` and a zone, and returns a date such as `"2026-03-06"`.
== starter
function dayIn(instant, zone) {
  return instant.slice(0, 10);
}
== solution
function dayIn(instant, zone) {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = format.formatToParts(new Date(instant));
  const piece = (type) => parts.find((p) => p.type === type).value;
  return `${piece("year")}-${piece("month")}-${piece("day")}`;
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
Ask the formatter for `year: "numeric"`, `month: "2-digit"` and `day: "2-digit"`, with `timeZone: zone`.
== hint
Call `formatToParts(new Date(instant))`, use `find` to get each part by its `type`, and join the three with dashes.
== why
Never add a fixed number of hours yourself. A zone's distance from UTC changes with summer time and with new laws, and `Intl` keeps track.
@end

@word UTC :: The world's reference time, which zones are measured from. India is 5 and a half hours ahead of it.

@deep Greedy patterns, user text and Temporal
`+`, `*`, `?` and `{ }` are **greedy**: they take as much as they can, then give characters back if a later piece fails. In `<b>hot</b>`, `/<.+>/` matches the whole text. A `?` after them makes them lazy: `/<.+?>/` matches `<b>`.

A repeat inside a repeat, such as `^(a+)+$`, can try so many splits on a long wrong input that the page freezes. Avoid it, and limit the length of input.

A pattern can be built from a string with `new RegExp("\\d+")`, with the `\` doubled. For text from a user, `RegExp.escape(text)`, added in 2025, makes special characters ordinary. Older browsers lack it.

`Temporal` is a newer set of date types, finished in 2026 and due in the 2027 edition of the language. Most existing code still uses `Date`.
@end

@ask
? Should I write a long pattern to check email addresses?
No. Check loosely (something, `@`, something) and send a confirmation message. The full rules are too involved to maintain.
? How should a time be stored?
For something that happened, store it in UTC. For a future appointment, store the local time and the zone name, because the zone's rules may change before the day.
? Is adding 24 hours the same as adding a day?
Not always. On the days the clocks change for summer time, a local day lasts 23 or 25 hours.
@end

@card How do you make a pattern check the whole text? :: Put <code>^</code> at the start and <code>$</code> at the end.
@card Why does a pattern with <code>g</code> give odd results with <code>test</code>? :: It remembers where its last match ended and starts there next time.
@card What month is <code>new Date(2026, 1, 1)</code>? :: February. Months start at 0.
