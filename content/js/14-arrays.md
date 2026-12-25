---
title: Lists
goal: Keep an ordered list, read from it and change it.
min: 30
needs: js/loops, js/functions
---
@predict js Which positions do you think these are?
const stops = ["Depot", "Market", "Temple", "School"];
console.log(stops[1]);
console.log(stops.length);
console.log(stops[4]);
== options
Depot\n4\nSchool
Market\n4\nundefined
Market\n3\nSchool
Market\n4\nan error
== output
Market
4
undefined
== why
Counting starts at 0, so `stops[1]` is the second stop. There are 4 stops, at positions 0 to 3. Position 4 has nothing in it, and asking gives `undefined` without an error.
@end

An **array** is an ordered list of values, written between `[ ]` with commas. Each value is an **element**, and its position number is its **index**. You read an element with `list[index]`.

@rule Indexes and length
1. The first element is at index `0`.
2. `length` is one more than the highest index. For a list without gaps, that's the number of elements.
3. So the last element is at `list[list.length - 1]`. `list.at(-1)` means the same: `at` counts negative numbers from the end.
4. Reading an index with no element gives `undefined`.
5. Writing `list[i] = value` replaces what's at `i`. At `i === list.length`, it adds one element.
@end

Writing further past the end than that, say `list[10] = "x"` on a list of 2, gives a `length` of 11 with eight **holes** in between: positions with no element at all. Different tools treat holes differently, so don't make them.

@fill js Print the last element, whatever the length is
== code
const scores = [61, 75, 90];
console.log(scores[scores.[[length]] - [[1]]]);
console.log(scores.at([[-1]]));
== output
90
90
== why
With 3 elements the indexes are 0, 1 and 2. `scores[scores.length]` would be `scores[3]`, which is `undefined`.
@end

## Adding and removing at the ends

A **method** is a function that belongs to a value, called with a dot. Arrays have four for their ends:

| Method | Does | Gives back |
|---|---|---|
| `push(x)` | adds `x` at the end | the new length |
| `pop()` | removes the last element | that element |
| `unshift(x)` | adds `x` at the front | the new length |
| `shift()` | removes the first element | that element |

All four **change the array itself**. At the front, every other element has to move to a new index, so `shift` and `unshift` can take longer the longer the list is. The end has no such cost.

@predict js
const line = ["Asha", "Ben"];
line.push("Cy");
line.unshift("Dee");
const gone = line.pop();
const next = line.shift();
console.log(gone, next);
console.log(line);
== output
Cy Dee
[ "Asha", "Ben" ]
== why
`push` puts Cy at the back and `unshift` puts Dee at the front. `pop` then removes from the back, and `shift` from the front.
@end

`const` stops the **name** `line` from being given a different value. The array it holds can still change, which is why every line above worked.

## Looking, copying, cutting

- `includes(x)` answers `true` or `false`. `indexOf(x)` gives the first index of `x`, or `-1`. Both compare the way `===` does, except that `includes` can also find `NaN`.
- `slice(start, end)` gives a **copy** of the part from `start` up to, not including, `end`. The array stays as it was.
- `splice(start, count, ...items)` **changes** the array: at `start` it removes `count` elements, puts `items` there, and gives back the removed ones.
- `a.concat(b)` gives a new array with both. `join(", ")` gives one string. `reverse()` turns the array round **in place**.

@walk js Removing and inserting with splice
== code
const list = ["a", "b", "c", "d", "e"];
const part = list.slice(1, 3);
const removed = list.splice(1, 2, "X", "Y", "Z");
console.log(part.join(""), removed.join(""));
console.log(list.join(""));
== step 1
| row list: a | b | c | d | e
Indexes 0 to 4.
== step 2
| ask: What does slice(1, 3) copy? :: b and c | b, c and d | a, b and c
| row part: b | c
From index 1, stopping before index 3. `list` hasn't changed.
== step 3
| row list: a | d | e
| row removed: b | c
First, `splice` takes out 2 elements starting at index 1.
== step 3
| row list: a | X | Y | Z | d | e
Then it puts the three new ones in at that same place. `d` and `e` move up.
== step 4
| out: bc bc
`part` and `removed` happen to hold the same letters. One was copied, the other was taken out.
== step 5
| out: aXYZde
The list is now one longer: two went out, three came in.
@end

## Going through an array

`for (const x of list)` gives you each element in turn. Use a counting loop, `for (let i = 0; i < list.length; i++)`, when you need the index.

You may see `for...in`. It gives the indexes as **strings**, `"0"`, `"1"`, and also any other names that have been attached to the array, so `i + 1` turns into `"01"`. Don't use it on arrays.

Removing elements while counting forwards can go wrong, and no error tells you.

@predict js
const queue = ["ok", "spam", "spam", "ok"];
for (let i = 0; i < queue.length; i++) {
  if (queue[i] === "spam") queue.splice(i, 1);
}
console.log(queue);
== options
[ "ok", "ok" ]
[ "ok", "spam", "ok" ]
[ "ok", "spam", "spam", "ok" ]
== output
[ "ok", "spam", "ok" ]
== why
After an element is removed, the ones behind it slide down one index, but `i` still goes up by one. The element that slid into position `i` is never looked at.
== step 3
| i = 1
`queue[1]` is the first spam, so it's removed. The second spam moves from index 2 to index 1.
== step 2
| i = 2
`i++` runs. Index 2 now holds the last `"ok"`, and the spam at index 1 has been skipped.
@end

The usual cure is to leave the old list alone and build a new one with the elements you want.

@code js Remove every copy
Write `without(list, value)`, which returns a new array holding every element of `list` except those equal to `value`. Leave `list` unchanged.
== starter
function without(list, value) {

}
== solution
function without(list, value) {
  const kept = [];
  for (const item of list) {
    if (item !== value) kept.push(item);
  }
  return kept;
}
== tests
check("removes them", without([1, 2, 3, 2], 2), [1, 3]);
check("two in a row", without(["a", "b", "b", "c"], "b"), ["a", "c"]);
check("none to remove", without([1, 3], 9), [1, 3]);
check("all removed", without([5, 5, 5], 5), []);
const original = [1, 2, 2];
without(original, 2);
check("the original is unchanged", original, [1, 2, 2]);
== wrong
function without(list, value) {
  for (let i = 0; i < list.length; i++) {
    if (list[i] === value) list.splice(i, 1);
  }
  return list;
}
== hint
Start with an empty array, and decide for each element whether it goes in.
== hint
`for (const item of list)` and `push` the items that are `!==` the value.
== why
Nothing moves, because you never remove anything. You only add to `kept`.
@end

@code js Find the largest
Write `largest(numbers)` without using `Math.max`. For an empty array, return `undefined`. The numbers may all be negative.
== starter
function largest(numbers) {
  let best = 0;

  return best;
}
== solution
function largest(numbers) {
  let best = numbers[0];
  for (const n of numbers) {
    if (n > best) best = n;
  }
  return best;
}
== tests
check("in the middle", largest([3, 9, 2]), 9);
check("at the end", largest([1, 2, 30]), 30);
check("all negative", largest([-8, -3, -5]), -3);
check("one element", largest([4]), 4);
check("empty", largest([]), undefined);
== wrong
function largest(numbers) {
  let best = 0;
  for (const n of numbers) {
    if (n > best) best = n;
  }
  return best;
}
== hint
What does your function give for `[-8, -3]`? Is 0 in that list?
== hint
Start `best` at the first element instead of 0.
== why
Starting from a real element means the answer always comes from the list. For an empty array `numbers[0]` is `undefined` and the loop never runs, so that case is handled too.
@end

## Lists inside lists

An element can be any value, including another array. That gives you a grid: `seats[1][2]` means "take row 1, then element 2 of that row".

```js
const seats = [
  [1, 0, 1],
  [0, 0, 1],
];
seats[1][2];       // 1
seats.length;      // 2 rows
seats[0].length;   // 3 columns
```

To make a list of a given size, `Array.from({ length: 3 })` gives three `undefined` elements. Hand it a function as well and each element is what the function returns: `Array.from({ length: 3 }, () => 0)` is `[0, 0, 0]`.

@code js Count the booked seats
In a seat grid, 1 means booked and 0 means free. Every row has the same length, and there's at least one row. Return an array of two arrays: the booked count of each row, then the booked count of each column.
== starter
function counts(grid) {
  const rows = [];
  const cols = [];

  return [rows, cols];
}
== solution
function counts(grid) {
  const rows = [];
  const cols = Array.from({ length: grid[0].length }, () => 0);
  for (const row of grid) {
    let total = 0;
    for (let c = 0; c < row.length; c++) {
      total += row[c];
      cols[c] += row[c];
    }
    rows.push(total);
  }
  return [rows, cols];
}
== tests
check("two by three", counts([[1, 0, 1], [0, 0, 1]]), [[2, 1], [1, 0, 2]]);
check("one row", counts([[1, 1]]), [[2], [1, 1]]);
check("tall", counts([[1], [0], [1]]), [[1, 0, 1], [2]]);
check("all free", counts([[0, 0], [0, 0]]), [[0, 0], [0, 0]]);
== wrong
function counts(grid) {
  const rows = [];
  const cols = [];
  for (const row of grid) {
    let total = 0;
    for (let c = 0; c < row.length; c++) {
      total += row[c];
      cols[c] += row[c];
    }
    rows.push(total);
  }
  return [rows, cols];
}
== hint
One loop over the rows, and inside it one loop over the column indexes.
== hint
Each seat adds to two totals: its row's and its column's.
== hint
The column totals must start as zeros. `undefined + 1` is `NaN`.
== why
One pass over the grid fills both lists. The column list has to exist, full of zeros, before the first `+=`.
@end

@why Why arrays look and behave like this
The first JavaScript had no working array type, which arrived in version 1.1. Version 1.2 added the `[ ]` way of writing one, along with `slice` and `concat`, which were inspired by Python. Underneath, an array is an object whose names happen to be numbers, plus a `length` that keeps up. That's why `typeof` says `"object"`, and why holes are possible at all.
@end

@ask
? `for...of` or a counting loop?
`for...of` when you only need the values. Count with `i` when you need the position, want to step by two, or go backwards.
? Can an array hold different kinds of value?
Yes. In practice keep one kind per list, so the code that loops over it doesn't have to check each element.
@end

@card What is the last index of an array, and what's past it? :: <code>length - 1</code>. Reading past it gives <code>undefined</code>, with no error.
@card How do <code>slice</code> and <code>splice</code> differ? :: <code>slice</code> copies a part and changes nothing. <code>splice</code> removes and inserts in the array itself.
@card Why can removing elements in a forward loop skip one? :: The later elements slide down an index while the counter still goes up.
