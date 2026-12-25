---
title: Regular expressions
goal: Read and write patterns for text, and know when to use something else.
min: 30
needs: work/pipes, js/objects
---
A support tool has to find order numbers in customers' messages. An order number is `ZX-` and then four digits, and it can be anywhere in the message. Searching for the text `ZX-` finds the start, but you'd still have to check the four characters after it by hand.

A **regular expression**, or **regex**, describes the *shape* of text: "Z, X, a hyphen, then four digits". In JavaScript you write it between slashes, and `.test()` asks whether a piece of text contains that shape. This lesson uses a little JavaScript. If you're learning it beside this course, you need strings, functions and objects.

@predict js Guess before you run it. In a pattern, a dot doesn't mean a dot
console.log("v1.5 v125".match(/1.5/g).length);
console.log(/ab*c/.test("ac"));
console.log(/\d+/.test("room 12b"));
== options
2\ntrue\ntrue
1\ntrue\nfalse
1\nfalse\ntrue
2\nfalse\nfalse
== output
2
true
true
== why
`.` stands for **any one character**, so `1.5` matches both `1.5` and `125`. The `g` asks for every match, and `.match` hands them back in a list. `b*` means "no b, or any number of them", so `ac` fits. `\d+` means "one or more digits", and `.test` finds them in the middle of other text.
@end

## The pieces

Most characters mean themselves: `cat` matches a `c`, an `a` and a `t` in a row. A few characters have jobs instead. To match one of those as an ordinary character, put a backslash in front: `\.` is a real dot and `\?` a real question mark. A real slash is written `\/`, because a bare slash would end the pattern.

@rule What each piece matches
| Piece | Matches |
|---|---|
| `.` | any one character except a line break |
| `[abc]`, `[a-z]` | one character from the set or range |
| `[^abc]` | one character that is **not** in the set |
| `\d` `\w` `\s` | a digit; a letter, digit or `_`; a space, tab or line break |
| `^` `$` | the start of the text; the end of the text |
| `\b` | a word edge: a place with a `\w` character on one side only |
| `x*` `x+` `x?` | x zero or more times; one or more; zero or one |
| `x{4}` `x{2,5}` `x{2,}` | x exactly 4 times; 2 to 5; 2 or more |
| `( )` | a group: treats what's inside as one piece, and remembers what it matched |
| `(?: )` | a group that doesn't remember |
| `a\|b` | a or b |
| `x(?=y)`, `x(?!y)` | x only if y comes next; x only if y doesn't |
@end

A **quantifier**, such as `*` or `{4}`, repeats only the one piece directly before it. In `ha+` that's the `a`, so it matches `haaa`. In `(ha)+` it's the group, so it matches `hahaha`.

`^`, `$` and `\b` match a position and use up no characters. So does the last row, called **lookahead**: `\d+(?=px)` matches the `12` in `12px`, and the `px` isn't part of the match.

One warning about `\w`: it covers only the 26 English letters in both cases, the digits and `_`. It doesn't match `é` or `ह`, so it's a poor check for people's names.

**Flags** go after the closing slash and change how the whole pattern works. `g` finds every match instead of the first, `i` ignores capital or small letters, `m` lets `^` and `$` also match at each line, and `s` lets `.` match line breaks too.

@fill js A date written as year, month, day, such as 2026-03-09, and nothing else
== code
const DATE = /[[^]][[\d{4}||[0-9]{4}]]-\d{2}-\d{2}[[$]]/;
console.log(DATE.test("2026-03-09"));
console.log(DATE.test("2026-3-9"));
console.log(DATE.test("due 2026-03-09"));
== output
true
false
false
== why
`^` and `$` tie the pattern to both ends, so no other text is allowed around the date. `\d{4}` is four digits. This checks the shape only: `2026-99-99` would pass, and it takes ordinary code to know that there's no month 99.
@end

## How the engine searches

To predict a match, you need to know what the computer tries, in order. The program that does the matching is called the **engine**.

@rule How a match is found
1. Start at the first character of the text. Work through the pattern from left to right.
2. A quantifier takes **as many** characters as it can. This is called **greedy**. With a `?` after it (`*?`, `+?`, `??`) it is **lazy** and takes as few as it can.
3. In `a|b`, try `a` first.
4. When the next piece doesn't fit, go back to the most recent choice and try another: give one character back, take one more, or try the next side of `|`. This is **backtracking**.
5. If every choice fails, move the start one character to the right and begin again. The first success wins.
@end

@walk js The same text, greedy and then lazy
== code
const text = "<b>hi</b>";
console.log(text.match(/<.*>/)[0]);
console.log(text.match(/<.*?>/)[0]);
== step 2
| taken by .* = b>hi</b>
Rule 1: `<` fits the first character. Rule 2: `.*` is greedy and swallows everything that's left, to the very end.
== step 2
| taken by .* = b>hi</b
Now the pattern needs a `>`, and there's no character left. Rule 4: `.*` gives back one, the final `>`.
== step 2
| out: <b>hi</b>
The `>` in the pattern takes it. The pattern is finished, so this is the match: the whole text, not the first tag.
== step 3
| taken by .*? = (nothing)
Lazy now. `.*?` starts by taking nothing, and the engine tries `>` against `b`. It doesn't fit.
== step 3
| ask: What does the lazy pattern end up matching? :: <b> | <b>hi</b> | < | </b>
| taken by .*? = b
| out: <b>
Backtracking means taking one more: `.*?` takes `b`. Now `>` fits, and the search stops at the first `>` it could reach. `[0]` picks the matched text out of what `.match` returns.
@end

@predict js Use the five rules
console.log("category".match(/cat|category/)[0]);
console.log("a1b22c333".match(/\d+/)[0]);
console.log("aaaa".match(/a{2,3}?/)[0]);
== options
cat\n1\naa
category\n333\naaa
cat\n1\naaa
category\n1\naa
== output
cat
1
aa
== why
The engine takes the first way that works, not the longest one in the whole text.
== step 1
| out: cat
Rule 3: `cat` is tried first, and it succeeds. `category` is never tried. Put the longer choice first if you want it.
== step 2
| out: 1
The earliest starting place wins (rule 5). At the `1`, the greedy `\d+` takes all the digits there, and there's only one before the `b`.
== step 3
| out: aa
Lazy: take the minimum, 2. Nothing after it needs more, so it stops.
@end

## Getting the parts out

Testing says yes or no. Often you want the pieces. Each group that remembers is numbered from the left, and `(?<name>...)` also gives a group a name, which is much easier to read.

```js
const m = "Order ZX-4410 is late".match(/(?<prefix>[A-Z]{2})-(?<number>\d{4})/);
m[0];              // "ZX-4410", the whole match
m.groups.number;   // "4410"
```

If nothing matches, `.match` gives `null`, so check before you read from it. Captured parts are strings, or `undefined` for a group that took no part. With the `g` flag you get a list of whole matches and no groups, so use `text.matchAll(pattern)`, which needs the `g`, when you want both.

@code js Take a request line apart
A web server writes lines such as `GET /cart 200 35ms`: the method in capitals, the path (starts with `/`, no spaces), a three digit status and the time taken. Return `{ method, path, status, ms }` with `status` and `ms` as numbers. Return `null` for any line that isn't exactly that shape.
== starter
function parseRequest(line) {
  const m = line.match(/(\w+) (.*) (\d+)/);
  return m;
}
== solution
function parseRequest(line) {
  const m = line.match(/^(?<method>[A-Z]+) (?<path>\/\S*) (?<status>\d{3}) (?<ms>\d+)ms$/);
  if (!m) return null;
  const { method, path, status, ms } = m.groups;
  return { method, path, status: Number(status), ms: Number(ms) };
}
== tests
check("a normal line", parseRequest("GET /cart 200 35ms"), { method: "GET", path: "/cart", status: 200, ms: 35 });
check("another method and a longer path", parseRequest("DELETE /cart/items/7 404 8ms"), { method: "DELETE", path: "/cart/items/7", status: 404, ms: 8 });
check("extra text at the front is refused", parseRequest("note: GET /cart 200 35ms"), null);
check("extra text at the end is refused", parseRequest("GET /cart 200 35ms (cached)"), null);
check("a four digit status is refused", parseRequest("GET /cart 2000 35ms"), null);
check("nonsense gives null", parseRequest("server started"), null);
== wrong
function parseRequest(line) {
  const m = line.match(/([A-Z]+) (\/\S*) (\d{3}) (\d+)ms/);
  if (!m) return null;
  return { method: m[1], path: m[2], status: Number(m[3]), ms: Number(m[4]) };
}
== hint
Build it piece by piece from the left: capitals, a space, a slash and any non-spaces. `\S` means any character that isn't a space.
== hint
`(?<status>\d{3})` names a group. Read it back with `m.groups.status`.
== hint
Anchor both ends with `^` and `$`, and handle `null` before reading `groups`.
== why
The anchors turn "contains a request line" into "is a request line". The slash in `\/` needs a backslash only because a bare slash would end the pattern.
@end

## Finding is not checking

`.test` looks for the shape **anywhere** inside the text. That's right for searching and wrong for checking what someone typed.

@spot js A PIN must be exactly six digits, yet `abc1234567` was saved. Which line is to blame?
== code
const PIN = /\d{6}/;  //!!
function savePin(input) {
  const typed = input.trim();  ~~ removing stray spaces first is sensible
  if (!PIN.test(typed)) return "Six digits, please";  ~~ the check is used correctly; what it looks for is too loose
  return "saved";  ~~ only reached when the test passed
}
== why
`abc1234567` contains six digits in a row, so the test succeeds. To validate, anchor both ends: `/^\d{6}$/`.
@end

The same patterns work in the terminal. `grep` prints the lines that contain a match, and `grep -E` turns on the "extended" style, where `+`, `{ }`, `( )` and `|` mean what they mean above. Regex comes in **dialects** that differ in details: `\d` works in JavaScript and Python, but in `grep -E` write `[0-9]`.

@term Pull the failures out of a log
`server.log` has one request per line: time, method, path, status, duration. Save every line whose **status** is 500 to 599 into `errors.txt`. Look at the file first: `5` followed by two digits turns up in other places too.
== setup
write server.log "09:02 GET /home 200 1503ms\n09:05 GET /cart 503 12ms\n09:11 GET /page/512 200 40ms\n09:14 POST /pay 500 900ms\n09:20 GET /search 200 537ms\n09:31 POST /login 401 22ms\n09:40 GET /cart 502 15ms"
== goals
errors.txt has the 503 line :: file errors.txt has /cart 503
It has the 500 line :: file errors.txt has /pay 500
It has the 502 line :: file errors.txt has /cart 502
No slow but successful request :: not file errors.txt has 537ms
No page that only has 512 in its address :: not file errors.txt has /page/512
== solution
cat server.log
grep -E ' 5[0-9]{2} ' server.log > errors.txt
== hint
The status has a space on each side. A duration has `ms` straight after it, and an address has a `/` before the number.
== hint
Put the pattern in single quotes, spaces included: `' 5[0-9]... '`
== hint
`grep -E ' 5[0-9]{2} ' server.log > errors.txt`
== why
The two spaces in the pattern are what pin it to the status column. Without them, `5[0-9]{2}` also finds `1503ms`, `537ms` and `/page/512`. A good pattern says what surrounds the thing, not only what it looks like.
@end

## When a pattern is the wrong tool

Some text has structure that nests inside itself, such as HTML tags within tags, or JSON. A pattern that works on your sample breaks on the next page. Use a **parser**, a tool that understands the format: `JSON.parse`, or the browser's own HTML reader.

Email addresses allow far more than you'd guess. Check for something like `^\S+@\S+$`, then send a message with a link. Only a delivered message proves the address works.

Backtracking also has a cost. In `^(a+)+$` there are two quantifiers, one inside the other, and a run of a's can be shared between them in a huge number of ways. On `aaaaaaaaaaaaaaaaaaaaaaaaaaaa!` the engine tries all of them before giving up, and each extra `a` roughly doubles the work.

@quiz A sign-up form runs a pattern on whatever strangers type. Which one could freeze the server?
- `^[a-z0-9]{3,20}$` | Each character can only be taken one way, and there are at most 20.
+ `^(\w+\s?)*$` | Right. The space is optional, so a long word can be split between rounds of the outer `*` in countless ways. One `!` at the end makes the engine try them all.
- `^\d{4}-\d{2}$` | Every count is fixed, so there's nothing to backtrack over.
- `^(cat|dog)+$` | The two choices start with different letters, so only one can ever fit at each place.

@end

@code js Read a service's log
Each good line looks like `[2026-03-02 09:14:07] ERROR payment: card declined (code=51)`: date and time in square brackets, a level (`INFO`, `WARN` or `ERROR`), a service name, a colon, then a message. The `(code=...)` at the end is **optional**, and messages may contain brackets of their own. Return `{ entries, skipped }`: an entry is `{ level, service, message, code }` with `code` a number or `null`. Count lines that don't fit in `skipped`, and ignore blank lines. Files from Windows end lines with `\r\n`.
== starter
function readLog(text) {
  const entries = [];
  let skipped = 0;
  for (const line of text.split("\n")) {
  }
  return { entries, skipped };
}
== solution
const LINE = /^\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\] (?<level>INFO|WARN|ERROR) (?<service>\w+): (?<message>.*?)(?: \(code=(?<code>\d+)\))?$/;

function readLog(text) {
  const entries = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === "") continue;
    const m = line.match(LINE);
    if (!m) {
      skipped += 1;
      continue;
    }
    const { level, service, message, code } = m.groups;
    entries.push({ level, service, message, code: code === undefined ? null : Number(code) });
  }
  return { entries, skipped };
}
== tests
check("a line with a code", readLog("[2026-03-02 09:14:07] ERROR payment: card declined (code=51)").entries, [{ level: "ERROR", service: "payment", message: "card declined", code: 51 }]);
check("a line without one", readLog("[2026-03-02 09:15:00] INFO mail: receipt sent").entries, [{ level: "INFO", service: "mail", message: "receipt sent", code: null }]);
check("brackets inside the message stay", readLog("[2026-03-02 09:16:00] WARN payment: retry (second) failed (code=7)").entries, [{ level: "WARN", service: "payment", message: "retry (second) failed", code: 7 }]);
check("junk is counted", readLog("restarting...\n[2026-03-02 09:17:00] DEBUG mail: hi").skipped, 2);
check("blank lines are ignored", readLog("\n[2026-03-02 09:15:00] INFO mail: ok\n\n").skipped, 0);
check("Windows line endings", readLog("[2026-03-02 09:15:00] INFO mail: ok\r\n[2026-03-02 09:15:01] INFO mail: done\r\n").entries.map((e) => e.message), ["ok", "done"]);
== wrong
function readLog(text) {
  const entries = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === "") continue;
    const m = line.match(/^\[[^\]]+\] (INFO|WARN|ERROR) (\w+): (.*)( \(code=(\d+)\))?$/);
    if (!m) { skipped += 1; continue; }
    entries.push({ level: m[1], service: m[2], message: m[3], code: m[5] === undefined ? null : Number(m[5]) });
  }
  return { entries, skipped };
}
== hint
Write the fixed front part first and check it on one line. `\[` is a real square bracket.
== hint
The message and the optional code compete for the end of the line. Which quantifier takes as much as it can?
== hint
`(?<message>.*?)(?: \(code=(?<code>\d+)\))?$`: a lazy message, then an optional group, then the end.
== why
With a greedy `.*`, the message swallows the code. The optional group can then match nothing, `$` fits, and there's never a reason to backtrack. A lazy `.*?` grows one character at a time and tries "code, then end" at every step. The `$` is what stops it from staying empty.
@end

@deep Where grep got its name
Ken Thompson wrote `grep` at Bell Labs in the early 1970s, taking the pattern matching out of a text editor called `ed`. In `ed`, the command `g/re/p` meant: everywhere (global), find this regular expression, and print the line.

Not every engine backtracks. Some, such as the one in the Go language, follow all the choices at once, so no pattern can take exponential time. In exchange they leave out some features, such as referring back to what an earlier group matched.
@end

@ask
? Do people write these from memory?
The common pieces, yes: classes, quantifiers, groups and anchors. For the rest they look it up, and they test the pattern on lines that should match and lines that shouldn't.
? My pattern is one long unreadable line. Is that normal?
It's a sign to split the work. Match a simpler shape, then check the details in ordinary code, which you can read and test.
? Why does a saved pattern with `g` sometimes give `false` the second time I call `.test`?
A pattern with `g` remembers where its last match ended, in `lastIndex`, and continues from there. Leave `g` off when you only want yes or no.
@end

@card In a regex, what does <code>.</code> match, and how do you match a real dot? :: Any one character except a line break. A real dot is <code>\.</code>
@card Why does validation need <code>^</code> and <code>$</code>? :: Without them the pattern only has to appear somewhere inside the text.
@card What does a greedy quantifier do when the rest of the pattern fails? :: It gives characters back one at a time (backtracking). A lazy one, <code>*?</code>, takes one more at a time.
