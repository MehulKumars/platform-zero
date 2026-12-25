---
title: Text, numbers and dates
goal: Handle text, money and time without the classic bugs.
min: 15
needs: js/collections
---
@predict js A café adds up two prices.
const total = 0.1 + 0.2;
console.log(total === 0.3);
console.log(total);
console.log((2.5).toFixed(0), typeof (2.5).toFixed(0));
== output
false
0.30000000000000004
3 string
== why
Numbers are stored in binary, where 0.1 has no exact form, so tiny errors appear. `toFixed` rounds for display and returns **text**. Its rounding also follows the stored binary value, so `(1.005).toFixed(2)` gives `"1.00"`.
@end

For money, count in the smallest unit, such as cents, as whole numbers. Turn it into euros only when you show it. Whole numbers stay exact up to `Number.MAX_SAFE_INTEGER`, about 9 quadrillion.

@code js Read a price from a text box
`toCents(text)` takes what a person typed, such as `"4.50"` or `" 12 "`, and returns cents. Anything that isn't a plain price, including an empty box, gives `null`. Allow at most two decimals, and no negatives.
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
A regular expression can say "digits, then maybe a dot and one or two digits": `/^\d+(\.\d{1,2})?$/`.
== why
Checking the shape before converting is the habit to keep. `Number` and `parseFloat` are generous on purpose, and user input shouldn't get that generosity.
@end

## Text and patterns

Strings never change in place. `trim`, `toLowerCase`, `slice`, `split`, `includes`, `padStart` and `replaceAll` all give back a new one.

@predict js How long is each one?
console.log("café".length, "👍".length);
console.log([..."👍"].length);
== output
4 2
1
== why
`length` counts 16-bit units, and many emoji take two. Spreading splits by code point instead. Some emoji are built from several code points, so for "what a person sees as one letter", use `Intl.Segmenter`.
@end

A **regular expression** describes a shape of text. `^` and `$` pin it to the start and end, `\d` is a digit, `[A-Z]` is any capital letter, `+` means one or more, and round brackets capture a part.

@fill js Pull the parts out of a booking code
Booking codes look like `TBL-0420`: letters, a dash, digits. Name the two parts.
== code
const match = /^(?<kind>[A-Z]+)[[-]](?<num>[[\d]]+)$/.exec("TBL-0420");
console.log(match.groups.kind, Number(match.groups.[[num]]));
== output
TBL 420
== why
`(?<name>...)` is a named group. It reads far better than `match[1]` once a pattern has more than one.
@end

@spot js The second valid code is rejected. Which line causes it?
== code
const pattern = /^TBL-\d+$/g; //!!
const codes = ["TBL-1", "TBL-2"];  ~~ Both are valid codes.
const valid = codes.filter((c) => pattern.test(c));  ~~ filter and test are the right tools.
== why
With the `g` flag, a regex remembers where it stopped (`lastIndex`) and starts the next `test` from there. Drop `g` for yes-or-no checks.
@end

## Dates are moments, calendars are local

A `Date` holds one moment: milliseconds since the start of 1970 in UTC. The day, month and hour you read from it depend on a time zone.

@predict js A clinic wants "one month after 31 January".
const d = new Date(2026, 0, 31);
d.setMonth(d.getMonth() + 1);
console.log(d.getMonth(), d.getDate());
== output
2 3
== why
Months are counted from 0, so month 2 is March. "31 February" doesn't exist and rolls over into 3 March. Also, `new Date("2026-03-05")` means midnight in UTC, which is still 4 March in New York.
@end

To show a moment to a person, name the time zone and let `Intl` do the wording. It also formats money and lists for any language.

```js
new Intl.NumberFormat("en-IN").format(1234567);   // "12,34,567"
new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tokyo", timeStyle: "short",
}).format(new Date("2026-03-05T14:30:00Z"));      // "23:30"
```

@code js Which day is it there?
A support team in several countries files each ticket under the local date. Write `dayIn(instant, zone)`: given an ISO time like `"2026-03-05T23:30:00Z"` and a zone like `"Asia/Kolkata"`, return `"2026-03-06"`.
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
`Intl.DateTimeFormat` takes a `timeZone` option. `formatToParts` gives you year, month and day separately.
== hint
Ask for `year: "numeric"`, `month: "2-digit"`, `day: "2-digit"`, then join the parts in the order you want.
== why
Never add a fixed number of hours yourself. Offsets change with summer time and with politics, and the time zone database inside `Intl` keeps track.
@end

@ask
? Should I use `Temporal` instead of `Date`?
`Temporal` is the newer date API, with separate types for a calendar date, a clock time and a moment with a zone. Browsers only recently all got it, so check what your users run or add a polyfill. You'll still meet `Date` in most code.
? How should I store a time?
A moment that happened: UTC, as an ISO string or a number. A future appointment: the local time plus the zone name, because the rules for that zone may change before the day comes.
? Are regular expressions safe on any input?
Some patterns, such as nested repeats like `(a+)+$`, can take seconds on a short hostile string. Keep patterns plain and limit the length of input first.
@end

@card Why store money in cents? :: Whole numbers are exact. Decimal fractions such as 0.1 aren't, so errors creep in.
@card What month is <code>new Date(2026, 1, 1)</code>? :: February. Months start at 0.
@card Why does a regex with <code>g</code> give odd results with <code>test</code>? :: It remembers <code>lastIndex</code> and continues from there on the next call.
