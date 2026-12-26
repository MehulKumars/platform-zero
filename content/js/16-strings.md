---
title: Working with text
goal: Clean up, search, cut and join text that people typed.
min: 15
v: 2
---
People sign up for a book fair by typing their details into a form. They leave spaces at the ends and capital letters in odd places. Before you store what they typed, you tidy it.

@see js An email address, tidied
const typed = "  Priya@Example.COM ";
const email = typed.trim().toLowerCase();
console.log(email);
== output
priya@example.com
@end

@pic Two steps from messy to clean
<svg viewBox="0 0 460 210">
  <rect class="box" x="70" y="10" width="320" height="42" rx="8"/>
  <text class="code" x="230" y="37">"  Priya@Example.COM "</text>
  <rect class="box" x="70" y="88" width="320" height="42" rx="8"/>
  <text class="code" x="230" y="115">"Priya@Example.COM"</text>
  <rect class="good" x="70" y="166" width="320" height="42" rx="8"/>
  <text class="code" x="230" y="193">"priya@example.com"</text>
  <path class="open" d="M150 52V78M150 130V156"/>
  <path class="solid" d="M150 88l-6-10h12zM150 166l-6-10h12z"/>
  <text class="start soft" x="166" y="76">trim()</text>
  <text class="start soft" x="166" y="154">toLowerCase()</text>
</svg>
== alt
The typed address loses its outer spaces with trim, then its capitals with toLowerCase.
@end

You already know one kind of method, on arrays. Text has its own. A piece of text is a **string**, and `.trim()` and `.toLowerCase()` are two of its methods.

@quiz What does `.trim()` take away?
+ Spaces at the start and at the end | Right. Spaces between words stay.
- Every space | Spaces inside the text stay where they are. Only the two ends are cleaned.
- Capital letters | That's what `toLowerCase` changes.
@end

## The original never changes

No method can change a string. Each one builds a **new** string and hands it back. If you don't store it or use it, it's gone.

@predict js Watch what is stored
const title = "  Dune  ";
title.trim();
console.log(`[${title}]`);
console.log(`[${title.trim()}]`);
== options
[  Dune  ]\n[Dune]
[Dune]\n[Dune]
[  Dune  ]\n[  Dune  ]
== output
[  Dune  ]
[Dune]
== why
Line 2 made a clean copy and threw it away. `title` still has its spaces. Line 4 makes the copy again and shows it.
@end

@pic A method leaves the string alone
<svg viewBox="0 0 460 126">
  <rect class="box" x="10" y="40" width="130" height="46" rx="8"/>
  <text class="code" x="75" y="69">" Dune "</text>
  <path class="open" d="M140 63H212"/>
  <path class="solid" d="M222 63l-10-6v12z"/>
  <text class="code" x="182" y="30">trim()</text>
  <rect class="good" x="230" y="40" width="130" height="46" rx="8"/>
  <text class="code" x="295" y="69">"Dune"</text>
  <text class="soft" x="75" y="112">still here</text>
  <text class="soft" x="295" y="112">a new one</text>
</svg>
== alt
trim leaves the first string as it was and produces a second one without the spaces.
@end

@code js Tidy a name
`typed` has spaces around it and capitals everywhere. Store a tidy version in `name`, in small letters with no outer spaces, and show it.
== starter
const typed = "   RAVI  ";

== solution
const typed = "   RAVI  ";
const name = typed.trim().toLowerCase();
console.log(name);
== tests
check("the tidy name", name, "ravi");
check("it is shown", out(), "ravi");
check("typed is unchanged", typed, "   RAVI  ");
== wrong
const typed = "   RAVI  ";
typed.trim().toLowerCase();
const name = typed;
console.log(name);
== wrong
const typed = "   RAVI  ";
const name = typed.toLowerCase();
console.log(name);
== hint
Chain the two methods: the second works on what the first gives back.
== hint
`const name = typed.trim().toLowerCase();`
== why
The result is a new string, so it has to be stored somewhere. Here it's stored in `name`.
@end

## Counting and cutting

`.length` counts the characters in a string, spaces included. Each character has an index, starting at 0, as in an array.

@pic Indexes of a ticket code
<svg viewBox="0 0 460 130">
  <rect class="main" x="80" y="20" width="50" height="46"/>
  <text class="big" x="105" y="50">F</text>
  <rect class="main" x="130" y="20" width="50" height="46"/>
  <text class="big" x="155" y="50">A</text>
  <rect class="main" x="180" y="20" width="50" height="46"/>
  <text class="big" x="205" y="50">I</text>
  <rect class="box" x="230" y="20" width="50" height="46"/>
  <text class="big" x="255" y="50">R</text>
  <rect class="box" x="280" y="20" width="50" height="46"/>
  <text class="big" x="305" y="50">4</text>
  <rect class="box" x="330" y="20" width="50" height="46"/>
  <text class="big" x="355" y="50">2</text>
  <text class="soft" x="105" y="90">0</text>
  <text class="soft" x="155" y="90">1</text>
  <text class="soft" x="205" y="90">2</text>
  <text class="soft" x="255" y="90">3</text>
  <text class="soft" x="305" y="90">4</text>
  <text class="soft" x="355" y="90">5</text>
  <text x="230" y="120">slice(0, 3) takes 0, 1 and 2</text>
</svg>
== alt
The letters of FAIR42 are numbered 0 to 5. A slice from 0 to 3 takes the first three.
@end

`slice(start, end)` copies a piece. It takes from `start` and stops **before** `end`.

@see js Pieces of a code
const code = "FAIR42";
console.log(code.length);
console.log(code.slice(0, 3));
console.log(code.slice(4));
console.log(code.slice(-2));
== output
6
FAI
42
42
== note
With no end, it goes to the last character. A negative start counts from the end.
@end

@fill js Show the first four letters of the code, then the last two
== code
const code = "FAIR42";
console.log(code.[[slice]](0, [[4]]));
console.log(code.slice([[-2]]));
== output
FAIR
42
== why
The end index is left out, so `slice(0, 4)` takes 0 to 3. `-2` starts two from the end.
@end

## Search and replace

`.includes()` asks whether a piece of text is inside, and answers `true` or `false`. It cares about capitals.

@see js Is there an @ sign?
const email = "priya@example.com";
console.log(email.includes("@"));
console.log(email.includes("Priya"));
== output
true
false
@end

`.replaceAll(old, new)` gives a copy with every match swapped.

@pic Every match is swapped
<svg viewBox="0 0 460 116">
  <rect class="box" x="10" y="36" width="170" height="44" rx="8"/>
  <text class="code" x="95" y="63">"2026-12-27"</text>
  <path class="open" d="M180 58H268"/>
  <path class="solid" d="M278 58l-10-6v12z"/>
  <text class="code" x="229" y="28">"-" to "/"</text>
  <rect class="good" x="280" y="36" width="170" height="44" rx="8"/>
  <text class="code" x="365" y="63">"2026/12/27"</text>
</svg>
== alt
Both dashes in the date become slashes.
@end

@predict js The capital matters
const note = "Bring a Bag. A bag helps.";
console.log(note.includes("bag"));
console.log(note.replaceAll("bag", "box"));
== options
true\nBring a Bag. A box helps.
true\nBring a box. A box helps.
false\nBring a Bag. A bag helps.
== output
true
Bring a Bag. A box helps.
== why
`"Bag"` and `"bag"` are different text. Only the small one matches. To ignore capitals, call `toLowerCase` first.
@end

## Split apart, join together

`.split(separator)` cuts a string at every separator and gives back an array of the pieces. `.join(separator)` does the reverse for an array.

@walk js Tags typed into one box
== code
const typed = "poetry,travel,maps";
const tags = typed.split(",");
console.log(tags.length);
console.log(tags.join(" and "));
== step 1
| typed = "poetry,travel,maps"
One string with commas in it.
== step 2
| row tags: "poetry" | "travel" | "maps"
Cut at each comma. The commas are gone.
== step 3
| out: 3
Three pieces.
== step 4
| ask: What shows now? :: poetry and travel and maps | poetry,travel,maps | poetry and travel,maps
| out: poetry and travel and maps
The pieces are glued back, with ` and ` between each pair.
@end

@pic One string, a list, one string
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="28" width="110" height="44" rx="8"/>
  <text class="code" x="65" y="55">"a b c"</text>
  <rect class="main" x="170" y="28" width="120" height="44" rx="8"/>
  <text class="code" x="230" y="55">[a, b, c]</text>
  <rect class="good" x="340" y="28" width="110" height="44" rx="8"/>
  <text class="code" x="395" y="55">"a-b-c"</text>
  <text class="soft" x="145" y="18">split</text>
  <text class="soft" x="315" y="18">join</text>
  <path class="open" d="M120 50H162M290 50H332"/>
  <path class="solid" d="M170 50l-10-6v12zM340 50l-10-6v12z"/>
</svg>
== alt
A string is split into a list, and the list is joined back into a string.
@end

## On your own

@pic From a typed name to a username
<svg viewBox="0 0 460 106">
  <rect class="box" x="10" y="30" width="220" height="44" rx="8"/>
  <text class="code" x="120" y="57">"  Maria da Silva "</text>
  <path class="open" d="M230 52H272"/>
  <path class="solid" d="M280 52l-10-6v12z"/>
  <rect class="good" x="284" y="30" width="166" height="44" rx="8"/>
  <text class="code" x="367" y="57">maria.da.silva</text>
  <text class="soft" x="120" y="96">as typed</text>
  <text class="soft" x="367" y="96">the username</text>
</svg>
== alt
A typed name with extra spaces and capitals becomes a username with dots.
@end

@code js Make a username and a list of codes
From `typed`, make `username`: no spaces at the ends, small letters, and a dot between the words.

From `codes`, make `list`: an array with the three codes as separate strings.
== starter
const typed = "  Maria da Silva ";
const codes = "A12;B07;C33";

== solution
const typed = "  Maria da Silva ";
const codes = "A12;B07;C33";
const username = typed.trim().toLowerCase().replaceAll(" ", ".");
const list = codes.split(";");
== tests
const make = (t) => new Function("console", src.replace(/const typed = [^;\n]+;/, "const typed = " + JSON.stringify(t) + ";") + "\n;return username;")({ log() {} });
check("Maria's username", username, "maria.da.silva");
check("another name works too", make(" Tom OKAFOR "), "tom.okafor");
check("the codes as a list", list, ["A12", "B07", "C33"]);
== wrong
const typed = "  Maria da Silva ";
const codes = "A12;B07;C33";
const username = typed.toLowerCase().replaceAll(" ", ".");
const list = codes.split(";");
== wrong
const typed = "  Maria da Silva ";
const codes = "A12;B07;C33";
const username = typed.trim().toLowerCase().replaceAll(" ", ".");
const list = codes.split(",");
== hint
Three jobs for the name, in an order. Which has to come before the spaces become dots?
== hint
Trim first, then `toLowerCase`, then `replaceAll(" ", ".")`. For the codes, split at `";"`.
== why
If you replaced before trimming, the outer spaces would already be dots, and `trim` couldn't remove them.
@end

@ask
? Why can't a method change the string itself?
Strings are fixed values, like numbers. `5` never turns into 6, and `"cat"` never turns into `"car"`. A variable can be given a different one.
? Is `.length` a method?
No, it's a property, so there are no brackets after it.
? Should I join text with `split` and `join` or with template literals?
A template literal when you know the parts. `join` when the parts are in a list and you don't know how many there are.
@end

@card Does a string method change the string? :: No. It gives back a new one, which you have to store or use.
@card Which characters does <code>slice(2, 5)</code> take? :: Those at indexes 2, 3 and 4. The end index is left out.
@card What does <code>split(",")</code> give back? :: An array of the pieces between the commas.
