---
title: Change, pick, find
goal: Use map, filter and find to make new lists and pick out values, without a loop.
min: 15
v: 2
---
A plant nursery has a list of prices, and everything goes up by 1 for spring. You could write a loop that builds a second list. Arrays have a method that does that for you.

@see js Every price, one more
const prices = [4, 7, 12];
const spring = prices.map((price) => price + 1);
console.log(spring);
== output
[ 5, 8, 13 ]
@end

@pic Each value goes through the callback
<svg viewBox="0 0 460 176">
  <rect class="box" x="76" y="10" width="90" height="40" rx="6"/>
  <text x="121" y="36">4</text>
  <rect class="box" x="185" y="10" width="90" height="40" rx="6"/>
  <text x="230" y="36">7</text>
  <rect class="box" x="294" y="10" width="90" height="40" rx="6"/>
  <text x="339" y="36">12</text>
  <rect class="main" x="60" y="66" width="340" height="40" rx="8"/>
  <text class="code" x="230" y="92">price + 1</text>
  <rect class="good" x="76" y="122" width="90" height="40" rx="6"/>
  <text x="121" y="148">5</text>
  <rect class="good" x="185" y="122" width="90" height="40" rx="6"/>
  <text x="230" y="148">8</text>
  <rect class="good" x="294" y="122" width="90" height="40" rx="6"/>
  <text x="339" y="148">13</text>
  <path class="open" d="M121 50V66M230 50V66M339 50V66M121 106V122M230 106V122M339 106V122"/>
</svg>
== alt
4, 7 and 12 each pass through price plus 1 and come out as 5, 8 and 13.
@end

@quiz The list has 3 prices. How many will `spring` have?
+ 3 | Right. `map` gives one result for each value.
- 1 | `map` doesn't add the values up. It changes each one and keeps them all.
- 4 | The 1 is added to each price. It isn't added to the list.
@end

## map changes every value

`map` takes a callback. It calls it once for each value, and collects what comes back into a new array. The first list is not touched.

@walk js Heights after a month
Every seedling grew 5 centimetres.
== code
const heights = [10, 14];
const later = heights.map((cm) => cm + 5);
console.log(later);
console.log(heights);
== step 1
| row heights: 10 | 14
The list we start with.
== step 2
| row later: 15
The callback gets 10 and gives back 15. That goes in first.
== step 2
| row later: 15 | 19
Then 14 becomes 19.
== step 3
| out: [ 15, 19 ]
The new list.
== step 4
| ask: What does heights hold now? :: 10 and 14 | 15 and 19 | nothing
| out: [ 10, 14 ]
The old list is as it was.
@end

### The callback has to give something back

@spot js This should show the names with "pot" after each. It shows [ undefined, undefined ]. Which line is wrong?
== code
const plants = ["fern", "mint"];  ~~ a list of two names
const labels = plants.map((plant) => {
  `${plant} pot`;  //!!
});  ~~ this closes the callback and the call
console.log(labels);  ~~ shows what map built
== why
With braces, an arrow function needs `return`. Without it the callback gives `undefined` each time, and `map` collects exactly that. Write ``return `${plant} pot`;``.
@end

## filter keeps some of them

Often you don't want to change values. You want to pick the ones that pass a test. `filter` calls your callback on each value, and keeps the value when the answer is `true`.

@see js Only the cheap ones
const prices = [4, 12, 7, 20];
const cheap = prices.filter((price) => price < 10);
console.log(cheap);
== output
[ 4, 7 ]
@end

@pic A test that each value passes or fails
<svg viewBox="0 0 460 184">
  <text class="soft" x="230" y="20">is it under 10?</text>
  <rect class="good" x="46" y="32" width="80" height="40" rx="6"/>
  <text x="86" y="58">4</text>
  <rect class="bad" x="142" y="32" width="80" height="40" rx="6"/>
  <text x="182" y="58">12</text>
  <rect class="good" x="238" y="32" width="80" height="40" rx="6"/>
  <text x="278" y="58">7</text>
  <rect class="bad" x="334" y="32" width="80" height="40" rx="6"/>
  <text x="374" y="58">20</text>
  <path class="open" d="M86 72L172 128M278 72L280 128"/>
  <path class="solid" d="M180 133l-13-1 6-9zM280 136l-7-11h13z"/>
  <rect class="box" x="140" y="136" width="80" height="40" rx="6"/>
  <text x="180" y="162">4</text>
  <rect class="box" x="240" y="136" width="80" height="40" rx="6"/>
  <text x="280" y="162">7</text>
</svg>
== alt
4 and 7 pass the test and go into the new list. 12 and 20 are left out.
@end

The values that come out are the same as the ones that went in. The callback only says yes or no.

@predict js Look at what the callback gives back
const sizes = [3, 8, 5];
console.log(sizes.filter((n) => n > 4));
console.log(sizes.map((n) => n > 4));
== options
[ 8, 5 ]\n[ false, true, true ]
[ 8, 5 ]\n[ 8, 5 ]
[ true, true ]\n[ false, true, true ]
== output
[ 8, 5 ]
[ false, true, true ]
== why
Same callback, different method. `filter` uses the answer to decide what to keep. `map` collects the answers themselves.
@end

## find stops at the first one

When you want one value, not a list, use `find`. It gives back the first value that passes the test, and then it stops looking.

@walk js The first tree that's too tall for the van
== code
const heights = [90, 210, 150, 240];
const tooTall = heights.find((cm) => cm > 200);
console.log(tooTall);
== step 1
| row heights: 90 | 210 | 150 | 240
The van takes plants up to 200.
== step 2
| cm = 90
Is 90 over 200? No. On to the next.
== step 2
| cm = 210
| tooTall = 210
Is 210 over 200? Yes. `find` hands back 210 and stops.
== step 3
| cm gone
| ask: What shows? :: 210 | [ 210, 240 ] | 240
| out: 210
One value, not a list. 240 was never looked at.
@end

### When nothing passes

@predict js No plant costs over 100
const prices = [4, 12, 7];
console.log(prices.find((p) => p > 100));
console.log(prices.filter((p) => p > 100));
== options
undefined\n[]
[]\n[]
undefined\nundefined
== output
undefined
[]
== why
`find` answers with a value, and there's none, so you get `undefined`. `filter` always answers with a list, and here the list is empty.
@end

## Choose one, then chain

Ask what you want to get back, and the method follows.

| You want | Use | You get |
|---|---|---|
| every value, changed | `map` | a list of the same length |
| some of the values | `filter` | a shorter list, or an empty one |
| one value | `find` | a value, or `undefined` |

@sort Which method does each job?
== buckets
map
filter
find
== items
1 Put a euro sign on every price | Every value changes, and none are dropped.
2 Keep the plants that are in stock | Some stay, some go.
3 Get the first order over 50 | One value is wanted.
2 Remove empty names from a list | Keeping the ones that aren't empty.
1 Turn heights in cm into metres | Every value changes.
== why
The question to ask is what comes out: all of them changed, some of them, or one.
@end

### One method after another

`filter` and `map` give back arrays, so you can call the next method on the result. This is called **chaining**.

@see js Cheap plants, as labels
const prices = [4, 12, 7];
const labels = prices
  .filter((price) => price < 10)
  .map((price) => `Only ${price}`);
console.log(labels);
== output
[ "Only 4", "Only 7" ]
@end

@pic Read it top to bottom
<svg viewBox="0 0 460 96">
  <rect class="box" x="10" y="26" width="100" height="44" rx="8"/>
  <text x="60" y="54">4, 12, 7</text>
  <rect class="box" x="180" y="26" width="100" height="44" rx="8"/>
  <text x="230" y="54">4, 7</text>
  <rect class="good" x="350" y="26" width="100" height="44" rx="8"/>
  <text x="400" y="54">2 labels</text>
  <text class="soft" x="145" y="18">filter</text>
  <text class="soft" x="315" y="18">map</text>
  <path class="open" d="M110 48H170M280 48H340"/>
  <path class="solid" d="M178 48l-10-6v12zM348 48l-10-6v12z"/>
</svg>
== alt
Three prices go through filter, leaving two, which go through map and become two labels.
@end

@word ~chaining, chain :: Calling a method on what the method before gave back, such as `.filter(...)` and then `.map(...)`.

## On your own

The nursery's website needs two things from a list of seedling heights: which ones are ready to sell, and the first one that needs a bigger pot.

@pic What you are building
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="38" width="160" height="44" rx="8"/>
  <text x="90" y="66">8, 22, 15, 41</text>
  <path class="open" d="M170 52L232 30M170 68L232 90"/>
  <path class="solid" d="M240 27l-9 10-5-12zM240 93l-14 2 5-12z"/>
  <rect class="good" x="242" y="6" width="208" height="42" rx="8"/>
  <text x="346" y="33">labels for 15 and up</text>
  <rect class="mark" x="242" y="72" width="208" height="42" rx="8"/>
  <text x="346" y="99">first one over 30</text>
</svg>
== alt
From one list of heights come labels for plants of 15 and up, and the first height over 30.
@end

@code js Ready to sell
From `heights`, make `ready`: a list of labels such as `22 cm`, only for plants of 15 cm or more, in the same order.

Make `bigPot`: the first height over 30.

Leave `heights` as it is.
== starter
const heights = [8, 22, 15, 41, 35];

== solution
const heights = [8, 22, 15, 41, 35];
const ready = heights.filter((cm) => cm >= 15).map((cm) => `${cm} cm`);
const bigPot = heights.find((cm) => cm > 30);
== tests
const run = (list) => new Function("console", src.replace(/const heights = \[[^\]]*\];/, "const heights = " + JSON.stringify(list) + ";") + "\n;return [ready, bigPot, heights];")({ log() {} });
check("labels for the plants of 15 and more", ready, ["22 cm", "15 cm", "41 cm", "35 cm"]);
check("the first height over 30", bigPot, 41);
check("heights is unchanged", heights, [8, 22, 15, 41, 35]);
check("another list works too", run([50, 3, 31]), [["50 cm", "31 cm"], 50, [50, 3, 31]]);
== wrong
const heights = [8, 22, 15, 41, 35];
const ready = heights.filter((cm) => cm > 15).map((cm) => `${cm} cm`);
const bigPot = heights.find((cm) => cm > 30);
== wrong
const heights = [8, 22, 15, 41, 35];
const ready = heights.filter((cm) => cm >= 15).map((cm) => `${cm} cm`);
const bigPot = heights.filter((cm) => cm > 30);
== hint
Two statements. The first is a chain: pick the tall enough ones, then turn each into text.
== hint
`heights.filter((cm) => cm >= 15).map(...)`, and in `map` a template literal. For `bigPot` you want one value, so use `find`.
== why
Each step says what it does by its name. A reader knows from `filter` that something is left out, and from `map` that each value is changed.
@end

@ask
? Do these replace loops?
For these three jobs, mostly. A `for...of` loop is still right when you need to stop early for some other reason, or do several things with each value.
? Why is it good that the first list stays the same?
Other parts of a program may be using it. If a method changed it, they'd suddenly see different values.
? Can I chain more than two?
Yes, as many as you like. If it gets hard to read, store a step in a `const` with a good name.
@end

@card What does <code>map</code> give back? :: A new array of the same length, holding what the callback returned for each value.
@card What does <code>filter</code> give back? :: A new array with the values for which the callback answered true.
@card What's the difference between <code>find</code> and <code>filter</code>? :: <code>find</code> gives the first matching value, or <code>undefined</code>. <code>filter</code> gives an array of all matches.
