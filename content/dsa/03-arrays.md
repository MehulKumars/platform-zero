---
title: Arrays, memory and amortised cost
goal: Say what each list operation costs and why.
min: 30
needs: dsa/big-o
---
You've used `append` many times. A list has to keep its items somewhere in memory, and memory comes in blocks of a fixed size. So what happens when you append to a list whose block is full?

An **array** is a block of memory cut into equal-sized slots that sit side by side. Because the slots are equal and touching, the computer can work out where slot `i` is without looking at any other slot:

```math
\text{address of slot } i = \text{start} + i \times \text{size of one slot}
```

That's one multiplication and one addition, whether `i` is 3 or 3,000,000. So reading or writing `a[i]` is \(O(1)\).

A Python list is an array whose slots hold **references**: each slot holds the address of an object, and the object itself lives elsewhere. References all have the same size, which is why one list can hold a number, a long string and another list.

## Appending to a full block

A block can't stretch, because the memory right after it may belong to something else. The list has to ask for a new, bigger block and copy every reference across. Python's list keeps some spare slots so that this is rare. The picture uses the simplest rule: when full, double.

@viz Nine appends, and every copy counted
`copies` counts items moved from an old block to a new one.
== code
def append(x):
    if size == capacity:
        new = [None] * (2 * capacity)
        for i in range(size):
            new[i] = data[i]
        data, capacity = new, 2 * capacity
    data[size] = x
    size += 1
== draw
data, size, copies = [None], 0, 0
cells = lambda d: ["" if v is None else v for v in d]
for x in "abcdefghi":
    if size == len(data):
        old = data
        new = [None] * (2 * len(old))
        extra = {}
        if len(old) == 4:
            extra = dict(ask=("The block of 4 is full and `e` is waiting. How many items get copied?", ["4", "1", "8"]))
        show(2, array(cells(old), name="data (full)", bad=range(size)), vars(size=size, capacity=len(old), copies=copies), note=f"`{x}` arrives, but all {len(old)} slots are taken.", **extra)
        for i in range(size):
            new[i] = old[i]; copies += 1
        show(5, array(cells(old), name="old block", dim=range(size)), array(cells(new), name="new block", hi=range(size)), vars(size=size, capacity=len(new), copies=copies), note=f"A block of {len(new)} is allocated and {size} item{'s' if size > 1 else ''} copied over. Then the old block is freed.")
        data = new
    data[size] = x; size += 1
    show(7, array(cells(data), name="data", hi=size - 1), vars(size=size, capacity=len(data), copies=copies), note=f"`{x}` goes into slot {size - 1}. " + ("There's still room after it." if size < len(data) else "The block is now full."))
show(None, array(cells(data), name="data", ok=range(size)), vars(appends=size, copies=copies), note=f"{size} appends cost {size} writes and {copies} copies. {copies} is less than 2 × {size}.")
@end

One append out of those nine copied 8 items. So a single append can cost \(O(n)\). But look at the total. The copies were 1 + 2 + 4 + 8, and you know from the last lesson that doubling sizes add up to less than twice the last one. The last copy is smaller than `n`, so all copies together are less than `2n`. Then `n` appends cost less than `n + 2n` steps: \(O(n)\) for all of them, or \(O(1)\) each when you share the total out.

@rule Amortised cost
An operation is **amortised** \(O(1)\) when **any** sequence of `n` of them, starting from empty, costs \(O(n)\) in total.

- A single one may still cost \(O(n)\).
- No chance is involved. It doesn't depend on which values you append, or on luck.
- `append` and `pop()` on a list are amortised \(O(1)\).
@end

@quiz What does "append is amortised O(1)" promise?
- For typical random inputs, an append is usually fast | Nothing random is involved. The bound holds for every sequence of appends, including the worst one.
+ Any run of n appends from an empty list takes O(n) time in total | Right. It's a promise about the total, so one slow append inside the run is allowed.
- No single append ever takes more than a fixed number of steps | The append that triggers a resize copies everything. That one is O(n).
@end

Why double, and not add 100 slots each time? With a fixed step, the copies are 100 + 200 + 300 + ... up to `n`. That's `n / 100` resizes with `n / 2` copies on average: about \(n^2 / 200\). The `200` is a constant, and the growth is still \(n^2\). Growing by a **proportion** of the current size is what keeps the total linear.

## The middle is expensive

Slots have to stay side by side with no holes. To insert at position `k`, everything from `k` onwards moves one slot to the right first.

@viz Inserting X at position 2
Room for one more has already been made at the end.
== draw
a, k = ["A", "B", "C", "D", "E", "F", ""], 2
show(array(a), vars(k=k), note="We want `X` at position 2, where `C` is.", ask=("Which item should move first?", ["F, the last one", "C, the one at position 2"]))
moves = 0
for i in range(len(a) - 2, k - 1, -1):
    a[i + 1] = a[i]; moves += 1
    show(array(a, hi=i + 1, dim=i), vars(moves=moves), note=f"`{a[i]}` moves from {i} to {i + 1}. Going from the right, each item lands in a slot that's already been copied out of, so nothing is lost.")
a[k] = "X"
show(array(a, ok=k), vars(moves=moves, n_minus_k=6 - k), note="The gap at 2 is free now. 4 moves for a list of 6 items: `n - k`.")
@end

So `insert(k, x)` and `pop(k)` cost about `n - k` moves. At the end (`k = n`) that's nothing, and at the front it's everything.

@quiz Which of these take O(1) time on a list of n items (amortised counts)?
+ `a[n // 2] = 0` | The slot's address is computed, then written.
+ `a.append(0)` | Amortised O(1), as above.
+ `a.pop()` | Removes the last item. Nothing has to move.
- `a.pop(0)` | All the other n - 1 references move one slot left.
- `a[1:]` | A slice is a new list with its own copy of the references, so it costs the length copied.
- `x in a` | The list has to be read item by item.
@end

When you need to add and remove at **both** ends, use `collections.deque` (say "deck"). Its `appendleft` and `popleft` are \(O(1)\). It isn't one contiguous block, so reading the middle of a deque is \(O(n)\). Use a list when you index, and a deque when you take from the front.

## Grids, and the reference trap

@predict py What does this print?
grid = [[0] * 3] * 2
grid[0][1] = 7
print(grid)
== options
[[0, 7, 0], [0, 0, 0]]
[[0, 7, 0], [0, 7, 0]]
[[0, 7, 0]]
== output
[[0, 7, 0], [0, 7, 0]]
== why
`[[0] * 3] * 2` doesn't build two rows. It builds one row, then puts two references to it in the outer list. Write `[[0] * 3 for _ in range(2)]`, which runs `[0] * 3` once per row.
== step 1
| row outer slots: same row | same row
| the row = [0, 0, 0]
`[0] * 3` makes one list. `* 2` copies the **reference** to it twice.
== step 2
| the row = [0, 7, 0]
`grid[0]` follows the first reference and changes slot 1 of the only row there is.
== step 3
| out: [[0, 7, 0], [0, 7, 0]]
Printing follows both references and arrives at the same row twice.
@end

The inner `[0] * 3` is fine, because numbers can't be changed in place: assigning `row[1] = 7` replaces one reference and leaves the others alone.

## Working in place with a write index

Say you want to drop the negative readings from a list without building a second one. Popping each one shifts the tail every time, which is \(O(n^2)\) in the worst case. The waste is that a kept item can be moved again and again. Better to move it **once**, straight to its final place.

Keep two positions: `read` visits every item, and `write` marks where the next kept item goes.

@viz Squeeze out the negative readings
== code
write = 0
for read in range(len(a)):
    if a[read] >= 0:
        a[write] = a[read]
        write += 1
del a[write:]
== draw
a, write = [5, -1, 8, -4, -2, 6, 3], 0
for read in range(len(a)):
    x = a[read]
    extra = {}
    if read == 2:
        extra = dict(ask=("`read` is on 8 and `write` is 1. Where does 8 go?", ["position 1", "position 2", "position 0"]))
        show(3, array(a, ok=range(write), read=read, write=write), note="8 is a reading to keep.", **extra)
    if x >= 0:
        a[write] = x; write += 1
        show(4, array(a, ok=range(write), read=read, write=write), note=f"{x} is kept. It goes to position {write - 1}, and `write` steps on.")
    else:
        show(3, array(a, ok=range(write), bad=read, read=read, write=write), note=f"{x} is dropped: `write` stays, so a later item will cover this slot.")
del a[write:]
show(6, array(a, ok=range(write)), note="Everything from `write` onwards is leftovers, so it's cut off. Each item was read once and moved at most once: O(n).")
@end

It's safe because `write` never passes `read`: it only moves on rounds where `read` moves too. So a slot is overwritten only after its value has been read. The invariant is that `a[:write]` holds exactly the kept items among those read so far, in order.

@code py Remove every marked item
`remove_marked(items, mark)` should delete every item equal to `mark` from `items` itself, keeping the order of the rest, and return the new length. Do it in one pass, without a second list.
== starter
def remove_marked(items, mark):
    while mark in items:
        items.remove(mark)
    return len(items)
== solution
def remove_marked(items, mark):
    write = 0
    for x in items:
        if x != mark:
            items[write] = x
            write += 1
    del items[write:]
    return write
== tests
a = [3, 0, 4, 0, 0, 5]
check("returns the new length", remove_marked(a, 0), 3)
check("the caller's list is changed", a, [3, 4, 5])
b = [7, 7]
check("everything marked", (remove_marked(b, 7), b), (0, []))
c = []
check("empty list", (remove_marked(c, 1), c), (0, []))
class Watch(list):
    moved = 0
    def cost(self, i):
        Watch.moved += len(self) - (i % len(self))
        if Watch.moved > 100000: raise AssertionError("too many items shifted: move each kept item once")
    def remove(self, x): self.cost(self.index(x)); super().remove(x)
    def pop(self, i=-1): self.cost(i); return super().pop(i)
    def __delitem__(self, i):
        if isinstance(i, int): self.cost(i)
        super().__delitem__(i)
w = Watch([1, 0] * 3000)
check("6,000 items in one pass", remove_marked(w, 0), 3000)
== wrong
def remove_marked(items, mark):
    kept = [x for x in items if x != mark]
    return len(kept)
== wrong
def remove_marked(items, mark):
    for i, x in enumerate(items):
        if x == mark:
            items.pop(i)
    return len(items)
== hint
Where does the first kept item belong? And the second? A counter can answer that.
== hint
For each `x` that isn't the mark: `items[write] = x`, then add 1 to `write`.
== hint
After the loop, `del items[write:]` cuts off the leftovers.
== why
Popping items inside a loop over the list skips some: the next one shifts into the position the loop has just left. Never remove from a list while looping over it. `items[:] = [x for x in items if x != mark]` also changes the caller's list and is \(O(n)\), but it builds a second list first.
@end

## Rotating with three reversals

Rotating `[1, 2, 3, 4, 5]` right by 2 should give `[4, 5, 1, 2, 3]`. Popping the last item and inserting it at the front, `k` times, costs \(O(n \times k)\). A second list costs \(O(n)\) space.

Look at what the answer is made of: the last `k` items and then the first `n - k`, each block in its old order. Reversing the whole list puts the blocks in the right order, but turns each one backwards. Reversing each block again repairs it.

@fill py Rotate `a` to the right by `k` places, in place
== code
def reverse(a, i, j):
    while i < j:
        a[i], a[j] = a[j], a[i]
        i, j = i + 1, j - 1

def rotate(a, k):
    n = len(a)
    k %= n
    reverse(a, 0, [[n - 1]])
    reverse(a, 0, [[k - 1]])
    reverse(a, [[k]], n - 1)

a = [1, 2, 3, 4, 5, 6, 7]
rotate(a, 10)
print(a)
== output
[5, 6, 7, 1, 2, 3, 4]
== why
`k %= n` turns 10 into 3, since 7 rotations change nothing. After the first reversal the last 3 items are at positions 0 to 2, so those are reversed on their own, and then the rest. Each item is swapped at most twice: \(O(n)\) time and \(O(1)\) extra space.
@end

@viz The same three reversals
== draw
a, k = [1, 2, 3, 4, 5], 2
show(array(a, hi=[3, 4]), vars(k=k), note="The goal is 4, 5, 1, 2, 3.")
a.reverse()
show(array(a, hi=[0, 1], window=(0, 4)), note="Reverse everything. 4 and 5 are now in front, but in the order 5, 4.", ask=("What do the last three slots need?", ["reversing on their own, and so do the first two", "nothing, they're already right"]))
a[0:k] = a[0:k][::-1]
show(array(a, ok=[0, 1], window=(0, 1)), note="Reverse the first `k`: the front block is fixed.")
a[k:] = a[k:][::-1]
show(array(a, ok=range(5), window=(2, 4)), note="Reverse the rest. Done, with no second list.")
@end

## Merging from the back

@code py Merge into the first list
`a` holds `m` sorted numbers followed by empty slots (zeros), exactly enough to take the sorted list `b`. Merge `b` into `a` so that all of `a` is sorted. Use no second list and don't call a sort.
== starter
def merge_into(a, m, b):
    for i in range(len(b)):
        a[m + i] = b[i]
== solution
def merge_into(a, m, b):
    i, j = m - 1, len(b) - 1
    write = len(a) - 1
    while j >= 0:
        if i >= 0 and a[i] > b[j]:
            a[write] = a[i]
            i -= 1
        else:
            a[write] = b[j]
            j -= 1
        write -= 1
== tests
def run(a, m, b):
    merge_into(a, m, b)
    return a
check("interleaved", run([1, 4, 9, 0, 0, 0], 3, [2, 3, 10]), [1, 2, 3, 4, 9, 10])
check("all of b is smaller", run([5, 6, 0, 0], 2, [1, 2]), [1, 2, 5, 6])
check("nothing in a", run([0, 0], 0, [3, 4]), [3, 4])
check("nothing in b", run([2, 8], 2, []), [2, 8])
check("negatives and equals", run([-3, 0, 0, 0, 0], 2, [-3, -1, 0]), [-3, -3, -1, 0, 0])
check("no sort call", "sort" not in src, True)
== wrong
def merge_into(a, m, b):
    i = j = write = 0
    while j < len(b):
        if i < m and a[i] <= b[j]:
            i += 1
        else:
            a[write] = b[j]
            j += 1
        write += 1
== wrong
def merge_into(a, m, b):
    i, j = m - 1, len(b) - 1
    write = len(a) - 1
    while i >= 0 and j >= 0:
        if a[i] > b[j]:
            a[write] = a[i]
            i -= 1
        else:
            a[write] = b[j]
            j -= 1
        write -= 1
== hint
Writing at the front would destroy items of `a` you haven't looked at yet. Where is there free space?
== hint
Fill from the last slot backwards. The largest remaining item is either `a[i]` or `b[j]`.
== hint
Loop while `b` still has items (`j >= 0`). When `a` runs out first, the rest of `b` must still be copied.
== why
The free slots are at the back, so that's where writing is safe. Stopping when `a` runs out would leave the smallest items of `b` uncopied.
@end

@viz Why the writing never catches the reading
== draw
a, m, b = [2, 5, 8, 0, 0, 0], 3, [1, 6, 9]
i, j, w = m - 1, len(b) - 1, len(a) - 1
show(array(a, name="a", i=i, write=w, dim=range(m, len(a))), array(b, name="b", j=j), note="The last three slots of `a` are free.")
while j >= 0:
    extra = {}
    if w == 4:
        extra = dict(ask=("Which goes into slot 4, `a[i]` = 8 or `b[j]` = 6?", ["8", "6"]))
        show(array(a, name="a", i=i, write=w), array(b, name="b", j=j), note="Compare the two largest items not yet placed.", **extra)
    if i >= 0 and a[i] > b[j]:
        a[w] = a[i]; note = f"{a[i]} is larger than {b[j]}, so it moves to slot {w}."; i -= 1
    else:
        a[w] = b[j]; note = f"{b[j]} from `b` is the largest left, so it goes into slot {w}."; j -= 1
    w -= 1
    show(array(a, name="a", ok=range(w + 1, len(a)), i=i if i >= 0 else None, write=w if w >= 0 else None), array(b, name="b", dim=range(j + 1, len(b)), j=j if j >= 0 else None), note=note + f" Unplaced: {i + 1} in `a` and {j + 1} in `b`.")
show(array(a, name="a", ok=range(len(a))), note="`b` is used up, and what's left of `a` is already where it belongs.")
@end

The proof is one line of counting. There are `i + 1` unplaced items in `a` and `j + 1` in `b`, and they need slots `0` to `write`, so `write = i + j + 1`. While `b` still has an item (`j >= 0`), `write` is greater than `i`, so writing can't land on an unread item of `a`.

@why Why lists are built this way
The designers bought fast indexing with contiguous slots. Neighbours also sit together in memory, and the processor fetches memory in small chunks, so reading items in order is fast in practice as well as on paper. The price is slow insertion in the middle. Over-allocating trades some unused memory for cheap appends. A structure made of scattered linked pieces makes the opposite trade, and you'll build one in the linked lists lesson.
@end

@open A growing array doubles when it's full. To save memory, someone adds: "when it's less than half full, halve it." Find a sequence of operations that makes every operation cost O(n), and fix the rule.
== model
Fill the array to exactly its capacity, say 8 items in 8 slots. Append: it doubles to 16 and copies 8. Pop: 8 items in 16 slots; pop once more and it's less than half full, so it halves to 8 and copies 7. Now alternate at this boundary: with 8 items in 8 slots, append (copy 8, capacity 16), pop, pop (halve, copy 7), append (back to 8 in 8). Every couple of operations copies the whole array, so n operations cost O(n²) in total.

Fix: keep doubling when full, but halve only when less than a **quarter** full. After any resize the array is about half full. From there it takes about capacity / 2 appends to fill it, or capacity / 4 pops to reach a quarter. So each resize of size O(capacity) is paid for by at least capacity / 4 cheap operations before it, and the total stays O(n).
== rubric
- Finds a repeating pattern of appends and pops at the boundary
- Says why each resize costs O(n) there
- Puts a gap between the grow and shrink thresholds, such as shrinking at a quarter
- Argues that many cheap operations must happen between two resizes
@end

@deep What CPython really does
CPython doesn't double. Its list grows by about one eighth plus a little, rounded to a multiple of 4, so the capacities go 0, 4, 8, 16, 24, 32, 40, 52, 64, 76 and on. It's still a proportion, so appends are still amortised \(O(1)\). Say "it grows by a proportion" and you'll be right whatever the exact number is in the next version. It also gives memory back when a list shrinks to under half of its capacity, leaving a gap so that the problem in the exercise above doesn't happen.
@end

@ask
? Is `len(a)` O(n)?
No. The list stores its length and returns it.
? Does Python have real arrays of numbers?
The `array` module and the NumPy library store the numbers themselves in the slots, which saves memory. In interview code a list is the usual choice.
? Is deque just a better list?
No. It's better at the ends and worse in the middle, and it can't be sliced.
@end

@card Why is reading a[i] O(1)? :: The slots are equal-sized and side by side, so the address is start + i × size.
@card Why are n appends O(n) in total, although some copy everything? :: The capacity grows by a proportion, so all the copies add up to a constant times n.
@card What do insert(k) and pop(k) cost? :: About n - k moves, because later items shift. pop() is O(1) and pop(0) is O(n).
@card What's the idea of a write index? :: One position reads every item, another marks where the next kept one goes. It never passes the reader, so nothing unread is lost.
