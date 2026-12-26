---
title: Halve it, or sort it first
goal: Binary search without off-by-one mistakes, and sort to make a hard question short.
min: 20
v: 2
needs: js/maps-sets, js/array-methods
---
A shop's till writes a line for everything it does, and now there are a million, in time order. Support asks: "What was the first thing that happened after 14:00?" Reading from the top could take a million looks.

@pic Open it in the middle
<svg viewBox="0 0 460 150">
  <rect class="dash" x="10" y="44" width="215" height="54" rx="8"/>
  <text class="soft" x="117" y="76">all before 14:00</text>
  <rect class="main" x="235" y="44" width="215" height="54" rx="8"/>
  <text x="342" y="76">look here next</text>
  <path d="M230 24v96"/>
  <text class="soft" x="230" y="18">middle line: 11:20</text>
  <text class="soft" x="230" y="142">one look rules out half</text>
</svg>
== alt
A long bar cut at the middle. The middle line reads 11:20, so the left half can be ignored.
@end

@predict js How many times can 1,000,000 be halved before only 1 is left?
let left = 1000000;
let looks = 0;
while (left > 1) {
  left = Math.round(left / 2);
  looks += 1;
}
console.log(looks);
== options
20
1000
500000
== output
20
== why
Each look halves what's left, so a million takes 20 looks. That's `O(log n)`. It only works because the lines are **in order**: the middle line tells you which half to drop.
@end

## Halve it

This is **binary search**. Keep a range that could still hold the answer, look at its middle, and keep one half.

@word binary search :: Finding a place in sorted data by looking at the middle of what's left and dropping the other half, again and again.

@viz Is 31 in the list?
Two ends, `lo` and `hi`. The grey cells are ruled out.
== code
let lo = 0, hi = list.length - 1;
while (lo <= hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (list[mid] === target) return mid;
  if (list[mid] < target) lo = mid + 1;
  else hi = mid - 1;
}
return -1;
== draw
a = [2, 5, 8, 12, 16, 23, 31, 38, 45]; t = 31
lo, hi = 0, len(a) - 1; dead = []
show(1, array(a, lo=lo, hi=hi), vars(target=t), note="The whole list could hold 31.")
while lo <= hi:
    mid = (lo + hi) // 2
    ask = ("The middle is 16 and we want 31. What's ruled out?", ["16 and everything left of it", "everything right of 16"]) if a[mid] == 16 else None
    show(3, array(a, lo=lo, mid=mid, hi=hi, dim=dead), vars(target=t, mid_value=a[mid]), note=f"The middle of positions {lo} to {hi} is {mid}, holding {a[mid]}.", **({"ask": ask} if ask else {}))
    if a[mid] == t:
        show(4, array(a, mid=mid, ok=mid, dim=dead), vars(target=t), note=f"Found at position {mid} after a few looks.")
        break
    if a[mid] < t:
        dead += list(range(lo, mid + 1)); lo = mid + 1
        show(5, array(a, lo=lo, hi=hi, dim=dead), note=f"{a[mid]} is too small, so `lo` jumps past it.")
    else:
        dead += list(range(mid, hi + 1)); hi = mid - 1
        show(6, array(a, lo=lo, hi=hi, dim=dead), note=f"{a[mid]} is too big, so `hi` jumps below it.")
@end

The three places where people slip are `<=` in the loop, `mid + 1` and `mid - 1`. Each new range has to be smaller than the last, or the loop never ends.

@spot js This search never finds the last item. Which line is to blame?
== code
function find(list, target) {
  let lo = 0, hi = list.length - 1;
  while (lo < hi) {  //!!
    const mid = Math.floor((lo + hi) / 2);  ~~ the middle of the range
    if (list[mid] === target) return mid;
    if (list[mid] < target) lo = mid + 1;  ~~ moving past mid is what shrinks the range
    else hi = mid - 1;
  }
  return -1;
}
== why
When `lo` equals `hi`, one item is still unchecked, and `<` leaves the loop before looking at it. With `hi` as the last position that might hold it, the test has to be `<=`.
@end

## The first place it becomes true

Most real questions aren't "is 31 there?". They're "where's the **first** entry at or after 14:00?". Picture a row of answers: no, no, no, yes, yes. You want the first yes.

@pic A row of no, then yes
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="30" width="62" height="46" rx="8"/>
  <text x="41" y="59">no</text>
  <rect class="box" x="80" y="30" width="62" height="46" rx="8"/>
  <text x="111" y="59">no</text>
  <rect class="box" x="150" y="30" width="62" height="46" rx="8"/>
  <text x="181" y="59">no</text>
  <rect class="mark" x="220" y="30" width="62" height="46" rx="8"/>
  <text x="251" y="59">yes</text>
  <rect class="box" x="290" y="30" width="62" height="46" rx="8"/>
  <text x="321" y="59">yes</text>
  <rect class="box" x="360" y="30" width="62" height="46" rx="8"/>
  <text x="391" y="59">yes</text>
  <text class="soft" x="251" y="108">the first yes</text>
</svg>
== alt
Three noes followed by three yeses. The first yes is the answer.
@end

The range now holds **where the first yes could be**, including "past the end". If the middle says yes, it's still a candidate, so keep it: `hi = mid`. If it says no, `lo = mid + 1`. Stop when they meet.

@walk js The first time at or after 600
== code
const times = [480, 540, 600, 600, 660];
let lo = 0, hi = times.length;
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (times[mid] >= 600) hi = mid;
  else lo = mid + 1;
}
console.log(lo);
== step 2
| lo = 0
| hi = 5
Minutes after midnight. `hi` starts at 5, one past the end, because maybe nothing qualifies.
== step 4 5
| hi = 2
The middle is position 2, holding 600. That's a yes, and it could be the first one, so it stays.
== step 4 6
| lo = 2
| ask: lo is 0, hi is 2, mid is 1 and holds 540. Then? :: lo becomes 2 | hi becomes 1
540 is a no, so the first yes is after it.
== step 8
| out: 2
`lo` met `hi` at 2, the first of the two 600s.
@end

@code js Where the afternoon starts
`times` is sorted, smallest first, and may repeat. Write `firstFrom(times, t)`: the position of the first entry that is `t` or later, or `times.length` if none is. The list is long, so halve it.
== starter
function firstFrom(times, t) {

}
== solution
function firstFrom(times, t) {
  let lo = 0, hi = times.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (times[mid] >= t) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
== tests
check("in the middle", firstFrom([1, 3, 5, 7], 4), 2);
check("an exact time", firstFrom([1, 3, 5, 7], 5), 2);
check("the first of several equal", firstFrom([1, 5, 5, 5, 9], 5), 1);
check("before everything", firstFrom([4, 8], 1), 0);
check("after everything", firstFrom([4, 8], 9), 2);
check("an empty list", firstFrom([], 3), 0);
let looks = 0;
const long = Array.from({ length: 100000 }, (_, i) => i);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("100,000 lines: right place", firstFrom(watched, 99990), 99990);
check("100,000 lines: under 40 looks", looks < 40, true);
== wrong
function firstFrom(times, t) {
  const i = times.findIndex((x) => x >= t);
  return i < 0 ? times.length : i;
}
== wrong
function firstFrom(times, t) {
  let lo = 0, hi = times.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (times[mid] === t) return mid;
    if (times[mid] < t) lo = mid + 1;
    else hi = mid - 1;
  }
  return lo;
}
== wrong
function firstFrom(times, t) {
  let lo = 0, hi = times.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (times[mid] >= t) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
== hint
Don't stop when you find `t`. There may be an earlier one.
== hint
`hi` starts at `times.length`. While `lo < hi`, a yes gives `hi = mid` and a no gives `lo = mid + 1`.
== why
The search that returns as soon as it sees `t` can land on the third of three equal entries. The version with `length - 1` can't answer "past the end".
@end

## Sort it first

If the data isn't in order, sorting it can turn a hard question into one pass. It costs `O(n log n)`, so say that.

@predict js What order do these come out in?
console.log([9, 10, 1, 25].toSorted().join(" "));
== options
1 10 25 9
1 9 10 25
9 10 1 25
== output
1 10 25 9
== why
Without a **compare function**, items are compared as text, and `"10"` comes before `"9"`. For numbers write `toSorted((a, b) => a - b)`.
@end

@quiz You want to know whether any two entries in a long list of bank amounts are equal. Sorting first helps because…
- Sorting removes the duplicates | It keeps every entry and only moves them.
+ Equal values end up next to each other | Right. One pass comparing neighbours is then enough. A set would do it in `O(n)` if you have the memory.
- Sorting makes it `O(n)` | The sort itself is `O(n log n)`, and that's the larger part.

@end

## Joining overlapping times

A meeting room has bookings in no particular order. When is it busy? Sort by start time, and then each booking either overlaps the block you're building or starts a new one.

@viz Turning five bookings into blocks
Sorted by start, one pass.
== draw
books = [(13, 15), (9, 11), (10, 12), (16, 17), (10, 10.5)]
s = sorted(books)
show(spans(books, name="as booked"), note="Bookings in the order they were made.")
show(spans(s, name="sorted by start"), note="Sorted by start. Now anything that overlaps the current block comes right after it.")
out_ = [list(s[0])]
for i in range(1, len(s)):
    a, b = s[i]; last = out_[-1]
    ask = ("The block is 9 to 12 and the next booking is 13 to 15. What happens?", ["a new block starts", "the block grows to 15"]) if a == 13 else None
    if ask: show(spans(s, name="sorted by start", hi=i), spans([tuple(x) for x in out_], name="busy"), note=f"The next booking starts at {a}.", ask=ask)
    if a <= last[1]:
        last[1] = max(last[1], b); note = f"It starts at {a:g}, inside the block, so the block ends at the later of the two ends: {last[1]:g}."
    else:
        out_.append([a, b]); note = f"It starts after {last[1]:g}, so a new block begins."
    show(spans(s, name="sorted by start", hi=i), spans([tuple(x) for x in out_], name="busy"), note=note)
@end

@code js When is the room busy
`bookings` is a list of `[start, end]` hours in any order. Write `busy(bookings)`: the merged blocks, earliest first. Blocks that touch, such as 9 to 10 and 10 to 11, become one. Don't change the input.
== starter
function busy(bookings) {

}
== solution
function busy(bookings) {
  const sorted = bookings.toSorted((a, b) => a[0] - b[0]);
  const out = [];
  for (const [start, end] of sorted) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
== tests
check("overlap joins", busy([[13, 15], [9, 11], [10, 12]]), [[9, 12], [13, 15]]);
check("touching joins", busy([[9, 10], [10, 11]]), [[9, 11]]);
check("one inside another", busy([[9, 17], [10, 11], [12, 13]]), [[9, 17]]);
check("times after 10 sort properly", busy([[10, 11], [9, 9.5]]), [[9, 9.5], [10, 11]]);
check("no bookings", busy([]), []);
const mine = [[2, 3], [1, 4]];
busy(mine);
check("the input is left as it was", mine, [[2, 3], [1, 4]]);
== wrong
function busy(bookings) {
  const out = [];
  for (const [start, end] of bookings.toSorted()) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
== wrong
function busy(bookings) {
  const out = [];
  for (const [start, end] of bookings.toSorted((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = end;
    else out.push([start, end]);
  }
  return out;
}
== wrong
function busy(bookings) {
  bookings.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const b of bookings) {
    const last = out.at(-1);
    if (last && b[0] <= last[1]) last[1] = Math.max(last[1], b[1]);
    else out.push(b);
  }
  return out;
}
== hint
If the bookings were in order of start time, how could you tell that the next one overlaps the current block?
== hint
Sort a copy with `toSorted((a, b) => a[0] - b[0])`. If `start <= last[1]`, stretch `last[1]` with `Math.max`, else push a new `[start, end]`.
== why
Three classic slips are here: sorting without a compare function, taking the newer end even when it's earlier, and sorting the caller's array in place. More of these are under Practice.
@end

@ask
? Do I need to write a sort in an interview?
Usually you call `toSorted`. Know that it costs about `O(n log n)`, and ask whether they want you to write one.
? When can't I binary search?
When the data isn't sorted and there's no yes-or-no rule that changes only once. Then a lookup table or a pass is the way.
? Is `(lo + hi) / 2` safe?
In JavaScript, yes, for any list that fits in memory. In some languages the sum can overflow, and people write `lo + (hi - lo) / 2`.
@end

@card What must be true before you can binary search? :: The data is in order, so one look at the middle rules out half.
@card How do you find the first place a condition becomes true? :: Start <code>hi</code> one past the end, keep the middle on yes, skip it on no, and stop when they meet.
@card What goes wrong with <code>sort()</code> on numbers? :: It compares them as text. Pass <code>(a, b) =&gt; a - b</code>.
