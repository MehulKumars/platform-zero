# Algorithms

**For:** someone who can write Python functions with loops, lists, dictionaries, sets and simple classes (the Python course). Nothing about algorithms is assumed.
**By the end:**
- Read an unfamiliar problem, pull out its limits, and name the complexity they allow.
- Work out time, extra space and amortised cost from code, line by line.
- Recognise the standard patterns from their signals, and say which invariant makes each one correct.
- Write the core structures and algorithms from memory, and know what Python already gives you.
- Solve hard interview problems by combining two ideas, and test them against a brute force.
- Explain the reasoning aloud in an interview.

**What was wrong:**
- No lesson on recursion, sorting, arrays and memory, prefix sums or tries. `trees` and `backtracking` use recursion that was never taught, and `sliding-window` sends learners to prefix sums that don't exist.
- `big-o` gives a table of growth names but never counts a loop, a nested loop or a recursive call. Amortised and space cost are one `@ask` each.
- `hashing` teaches the pattern and never says how a hash table finds a key, what a collision is, or why lists can't be keys.
- `dynamic-programming` is one lesson for 1D, strings and tables. No grids, knapsack, intervals or states.
- `ordering-routes` packs topological sort, Dijkstra and union-find into one lesson. No Bellman-Ford, 0-1 BFS or spanning trees.
- Patterns are asserted, not proved: the monotonic stack, window and Dijkstra invariants get a sentence or less.

**Compared with** (a topic-level comparison):
- MIT 6.006, Spring 2020: data structures, linear-time sorting, AVL trees, Johnson's algorithm, four DP lectures. We had no sorting and one DP lesson. https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/
- Competitive Programmer's Handbook (CSES book): amortised analysis, range queries, bit manipulation, tree queries, number theory, sweep line, strings. https://cses.fi/book/book.pdf
- Princeton Algorithms (algs4): analysis, resizing arrays, mergesort and its lower bound, quicksort, search trees, tries, spanning trees. https://algs4.cs.princeton.edu/14analysis/ and https://algs4.cs.princeton.edu/22mergesort/
- cp-algorithms: segment and Fenwick trees, KMP, string hashing, 0-1 BFS, Bellman-Ford, sieve, orientation test. https://cp-algorithms.com/navigation.html
- NeetCode roadmap (18 categories in the 150 and 250 lists): prefix work, tries, advanced graphs, 2-D DP, intervals, maths and bits. https://neetcode.io/practice/practice/neetcode250

Deliberately left out: red-black and AVL rotations (explained as an idea only), network flow, strongly connected components, suffix structures. They are beyond hard interview level for most roles.

## Notes for the writer
- The course has more than 30 lessons because the required topic list does not fit in 30 without packing two ideas into one.
- The browser runs Python through Pyodide 314 (see `package.json`). The judge sets the recursion limit to 3,000 (`src/run/py-harness.ts`), so no solution may need recursion deeper than about 2,500.
- Max-heap functions (`heappush_max` and friends) are new in Python 3.14. Teach negation as the portable way and mention the new functions.
- Other languages: lessons are Python. Mention C++ or Java only for overflow and for what the standard library offers.
- Pictures are `@viz` blocks drawn by `scripts/draw.py` (see "Pictures needed"). "viz" in an exercise line means such a block. Older `@sim` widgets stay where named.
- `scripts/verify-content.ts` has stricter rules for courses marked `deep` (500 words, 6 activities, 4 kinds, a walkthrough and a rule or why note). Write to that bar.

## Units
1. Count the cost, then move along a line | What to measure, what memory looks like, and the moves that turn two loops into one. | attack, big-o, arrays, hashing, two-pointers, sliding-window, prefix-sums, stack, monotonic-stack, linked-lists, fast-slow, check-sequences
2. Split, sort, halve and branch | Recursion first, then everything built on it. | recursion, sorting, quick-sorting, binary-search, search-the-answer, backtracking, trees, search-trees, heaps, tries, check-halving
3. Graphs | Anything made of things and links. | graphs, bfs, ordering-routes, union-find, shortest-paths, spanning-trees, check-graphs
4. Choosing well | Remember every option, or prove one is enough. | dynamic-programming, dp-grids, knapsack, dp-strings, dp-states, greedy-intervals, check-choices
5. Sharper tools and the interview | Special structures, then everything at once. | bits, maths-geometry, string-matching, design, range-trees, mock-interview

## Lessons

### 01 attack (new) How to attack a problem
- **Goal:** Turn a paragraph of story into inputs, outputs, limits and a first plan.
- **Needs:** Python functions, lists, loops
- **Teach:** Six steps, in order. (1) Restate: inputs with types, the output, what counts as a tie, what happens on empty input. (2) Read limits first: with about 10^8 simple steps a second as a rough guide (much less in Python), n up to 20 allows 2^n, 500 allows n^3, 5,000 allows n^2, 10^6 needs n or n log n, 10^18 needs log n or maths. (3) Solve a small example by hand and write down what you did. (4) Write the brute force and its cost. (5) Look for waste: the same work twice, or candidates that can't win. (6) Test empty, one item, all equal, negatives, largest size. Words that hint: contiguous, sorted, smallest X that works, next greater, all ways, fewest steps.
- **Why it's like this:** Limits are part of the statement: they rule approaches in or out before any code. A brute force is also a checker you can compare a clever answer against, which is how problems on this site are tested.
- **Walk through:** A café wants the two busiest neighbouring hours from a day of till counts: restate, hand-solve on 5 numbers, brute force, notice the recomputed sum. Then the same question with n = 24 versus n = 10^7.
- **People get wrong:** Starting to type before knowing the output format. Ignoring limits. Testing only the given example. Treating a keyword as proof of a pattern.
- **Practise:**
  1. sort: statements' limits into the complexity they allow
  2. quiz: which question changes the code
  3. predict: a solution that fails on empty input
  4. open: restate a vague booking request and list edge cases
  5. code: brute force for a ticket-pairing task
  6. spot: the edge case a plausible solution misses
  7. code: given a brute force and a clever wrong solution, write random tests that find a failing input
- **Sources:** https://www.techinterviewhandbook.org/coding-interview-techniques/ , https://cses.fi/book/book.pdf

### 02 big-o (rewrite) Counting work from code
- **Goal:** Work out time and extra space from code, one line at a time.
- **Needs:** loops, functions, lists, dictionaries
- **Teach:** Count basic steps as a function of n, then keep the fastest-growing term and drop constants. Rules: statements in sequence add; a loop multiplies its body by its number of runs; nested loops over n and m give n*m, not n^2; a loop j from i+1 to n runs n(n-1)/2 times, still O(n^2); halving or doubling a counter gives log n; an outer doubling loop with an inner loop to i gives 1+2+4+...+n < 2n, so O(n). Hidden loops: `x in list`, slicing, `sum`, `min`, string joining, `list.insert(0, x)`. O means an upper bound; say worst case or average. Extra space: what you allocate plus the deepest recursion, not the input. Name the variables: O(n + m).
- **Why it's like this:** Seconds depend on the machine, growth doesn't. Constants are dropped to compare shapes, but they are real: state that an O(n) pass can lose to a built-in for small n.
- **Walk through:** Three nested snippets counted row by row in a table (i, inner runs, total). The doubling-loop sum. `s = s + c` in a loop, and why `''.join` is the safe habit.
- **People get wrong:** One loop means O(n). Two loops mean O(n^2). O(2n) differs from O(n). Space includes the input.
- **Practise:**
  1. sim growth
  2. predict: how many times a triangular loop runs
  3. fill: count of a halving loop
  4. sort: eight snippets into O(1), O(log n), O(n), O(n^2)
  5. spot: the hidden quadratic line
  6. code: make a duplicate check linear
  7. code: given limits, rewrite a report that hides `in list` and slicing so it passes on 200,000 rows
- **Sources:** https://algs4.cs.princeton.edu/14analysis/ , https://docs.python.org/3/builtins/time-complexity.html , https://cses.fi/book/book.pdf

### 03 arrays (new) Arrays, memory and amortised cost
- **Goal:** Say what each list operation costs and why.
- **Needs:** big-o
- **Teach:** An array is equal-sized slots side by side; slot i is found by start + i*size, so reading is O(1). A Python list is an array of references to objects. Appending uses spare room; when full, a bigger block is allocated and everything is copied, so one append can cost O(n). Amortised: the total for n appends is O(n). With doubling, copies are 1+2+4+... < 2n. Growing by a fixed amount would cost O(n^2) in total. Insert or delete at position k shifts n-k items. `pop()` is O(1), `pop(0)` O(n); use `collections.deque` for both ends. Slicing copies. In-place work: a write index. Rotate by three reversals. Grids: `[[0]*c for _ in range(r)]`.
- **Why it's like this:** Contiguous slots buy O(1) indexing and fast caches, and pay with slow insertion in the middle. Over-allocating buys cheap appends with some unused memory. CPython does not grow by exactly double; say 'by a proportion'.
- **Walk through:** Appending 9 items into a doubling array, counting copies. Deleting from the middle. `[[0]*3]*2` and what one assignment changes.
- **People get wrong:** Amortised means average over random inputs (it is a guarantee over any sequence). `[[0]*c]*r` makes r rows. `pop(0)` is cheap.
- **Practise:**
  1. viz: append with resizing, copy counter
  2. predict: the shared-row grid
  3. quiz: which operations are O(1)
  4. fill: rotate with three reversals
  5. code: remove all marked items in place in one pass
  6. code: merge two sorted arrays into the first from the back
  7. open: argue why a shrink-at-half rule can make every operation O(n), and fix it
- **Sources:** https://docs.python.org/3/builtins/time-complexity.html , https://algs4.cs.princeton.edu/14analysis/ , https://algs4.cs.princeton.edu/13stacks/

### 04 hashing (deepen) Hash tables and keys
- **Goal:** Explain how a hash table finds a key, and use it to remove a search.
- **Needs:** arrays, big-o
- **Teach:** A hash function turns a key into an integer; its low bits pick a slot. Two keys may want one slot (a collision). Chaining keeps a small list per slot; open addressing, which CPython dicts use, probes other slots. The table is rebuilt when about two thirds full, so inserts are amortised O(1). Lookup: O(1) on average, O(n) if everything collides. Equal keys must have equal hashes, and a key must not change, so lists can't be keys; use tuples. Patterns: seen-set, value to position, counting (`Counter`), grouping by a canonical key, and start a run only at a value whose predecessor is absent. Signal: you are searching again for something you've passed. Invariant for pair sum: `seen` holds exactly the items left of i.
- **Why it's like this:** Trades memory for time and gives up order: no nearest value, no range. Python randomises string hashes per process, so never rely on a hash value across runs.
- **Walk through:** Insert five words into an 8-slot table with one collision, then look up a missing one. Pair-for-target with `seen` shown growing. Longest consecutive run.
- **People get wrong:** Dictionary lookup is always O(1). Order of insertion means sorted order. Storing before looking in pair problems.
- **Practise:**
  1. sim hashmap
  2. viz: open addressing with a collision
  3. predict: tuple and list keys
  4. code: pair with a target sum in one pass
  5. code: group labels that are rearrangements
  6. quiz: when a hash table is the wrong tool
  7. code: longest run of consecutive ticket numbers in O(n)
- **Sources:** https://raw.githubusercontent.com/python/cpython/main/Objects/dictobject.c , https://docs.python.org/3/builtins/time-complexity.html , https://docs.python.org/3/library/collections.html#collections.deque

### 05 two-pointers (deepen) Two pointers
- **Goal:** Discard candidates for good by moving one of two positions.
- **Needs:** arrays, hashing, sorted order
- **Teach:** Three shapes. Opposite ends on sorted data: invariant, every answer not yet ruled out lies within [left, right]. If a[left]+a[right] is too small, a[left] fails even with the largest partner, so discard it. Same direction, read and write: invariant, a[:write] is the finished output. Two sequences: advance the one with the smaller head (merge, subsequence test, intersection). Triples: sort, fix one, run the pair search, skip equal values to avoid repeats: O(n^2). Palindromes: compare inwards, or expand outwards from each of 2n-1 centres. Three-way partition: regions less, equal, unseen, greater. Signals: sorted, pair or triple, in place, compare ends. Sorting costs O(n log n) and loses positions.
- **Why it's like this:** n(n-1)/2 pairs exist, but each comparison removes a whole row or column of the pair grid, so n-1 moves are enough. Drawing that grid is the proof.
- **Walk through:** Pair search with the pair grid shaded. The water-between-walls argument: moving the taller wall can't help. Removing duplicates with a write index.
- **People get wrong:** Using it on unsorted data for sums. Moving both pointers after a mismatch. Forgetting duplicate skipping in triples.
- **Practise:**
  1. sim pointers two
  2. viz: pair grid being crossed out
  3. code: remove repeats from a sorted list in place
  4. predict: three-way partition trace
  5. code: most water between walls
  6. spot: the triple search that reports repeats
  7. code: trapped rainwater in O(1) space, with a written reason for which side to settle
- **Sources:** https://algs4.cs.princeton.edu/23quicksort/ , https://www.techinterviewhandbook.org/coding-interview-techniques/

### 06 sliding-window (deepen) Sliding windows, fixed, flexible and counted
- **Goal:** Keep a summary of a contiguous stretch as it moves.
- **Needs:** two-pointers, hashing
- **Teach:** Window [left, right]. Fixed size k: add the new item, remove the one that left. Longest valid: add right; while invalid, remove left; record. Shortest valid: add right; while valid, record and remove left. Counts: keep a dictionary of letters inside, and for cover problems a `missing` number that changes only when a count crosses the need. Condition for correctness: validity is monotone (shrinking a valid window keeps it valid for longest problems; growing keeps a satisfied window satisfied for shortest). Count of subarrays ending at right that are valid is right-left+1. Exactly k distinct = atMost(k) - atMost(k-1). Negative numbers break sum windows. O(n): each index enters and leaves once.
- **Why it's like this:** Neighbouring windows share almost everything, so recomputing is waste. The left edge never moves back because a start that was invalid stays invalid as the window grows.
- **Walk through:** Fixed busiest-days. Longest stretch with at most 2 kinds, with the counts table per step. Smallest cover with `missing`.
- **People get wrong:** A nested while means O(n^2). Using it with negative sums. Not deleting zero counts when counting distinct kinds.
- **Practise:**
  1. sim pointers window
  2. viz: window with a count map
  3. code: busiest k days
  4. quiz: which problems are monotone
  5. code: longest stretch with at most k kinds
  6. code: count stretches with exactly k distinct values
  7. code: shortest stretch covering a shopping list with repeats
- **Sources:** https://docs.python.org/3/library/collections.html#collections.deque , https://www.techinterviewhandbook.org/coding-interview-techniques/

### 07 prefix-sums (new) Prefix sums and difference arrays
- **Goal:** Answer range totals and apply range updates in constant time each.
- **Needs:** arrays, hashing
- **Teach:** P[0]=0, P[i+1]=P[i]+a[i]; sum of a[l:r] is P[r]-P[l] (half-open). Count subarrays with sum k: walk keeping counts of earlier prefixes, add count[p-k], start with {0:1}. Works with negatives. Divisible by k: store p % k. Balanced 0/1: map 0 to -1 and remember first position of each prefix. Difference array: to add v on [l, r), d[l]+=v, d[r]-=v; one running sum at the end. 2D: S[r][c] by inclusion-exclusion, rectangle = four lookups. Same trick with xor and with prefix and suffix products (no division). Maximum subarray: best = P - smallest earlier P (Kadane in other words). Offline only: values must not change between queries.
- **Why it's like this:** Precompute once, answer many times. Subtraction undoes addition; max has no inverse, so prefix maxima can't answer arbitrary ranges. Difference arrays are the inverse operation.
- **Walk through:** Build P for six numbers. Count sum-k stretches with a negative in the data. Three room-booking updates on a difference array.
- **People get wrong:** Off by one from inclusive ranges. Forgetting the empty prefix. Sorting the data first. Using it when values change (see range-trees).
- **Practise:**
  1. viz: P built under the array
  2. fill: range sum formula
  3. code: many range totals
  4. code: count stretches with sum k
  5. code: apply bookings with a difference array
  6. code: rectangle sums on a grid
  7. code: longest stretch with equal numbers of two kinds
- **Sources:** https://cp-algorithms.com/data_structures/fenwick.html , https://cses.fi/problemset/list/

### 08 stack (deepen) Stacks
- **Goal:** Use last in, first out for anything that nests or is undone.
- **Needs:** arrays
- **Teach:** `append` and `pop` are push and pop, amortised O(1). Brackets: push openers; a closer must match the top; the stack must end empty. Invariant: the stack holds the unclosed openers in order. Postfix: push numbers, an operator pops two, the second popped is the left operand. Infix with precedence: a stack of signed terms. Nested decoding: push (text so far, repeat) on an opening bracket. Min-stack: store each item with the minimum at or below it. Queue from two stacks: move only when the out stack is empty, amortised O(1). The call stack is a stack, so recursion can be rewritten with an explicit one. Python `int(a / b)` truncates toward zero, `//` floors.
- **Why it's like this:** The most recently opened thing must close first, which is exactly LIFO. Function calls use the same discipline.
- **Walk through:** Bracket check with the stack after each character. Postfix evaluation. Two-stack queue with its amortised count.
- **People get wrong:** Popping an empty stack. Operand order for minus and divide. Keeping one `minimum` variable, which breaks on pop. Stack and queue swapped.
- **Practise:**
  1. viz: stack() while matching brackets
  2. predict: recursive in/out order
  3. code: balanced brackets
  4. spot: swapped operands
  5. code: queue from two stacks
  6. code: stack that knows its minimum
  7. code: calculator with + - * / and brackets
- **Sources:** https://algs4.cs.princeton.edu/13stacks/ , https://docs.python.org/3/library/collections.html#collections.deque

### 09 monotonic-stack (new) Monotonic stacks and queues
- **Goal:** Find the next larger item, or the maximum of every window, in one pass.
- **Needs:** stack, sliding-window
- **Teach:** Stack of indices whose values are kept in one direction. Next greater: while the top's value < current, pop it and record current as its answer; push current. Invariant: the stack holds exactly the items still waiting, values non-increasing, so when the top isn't smaller none below is. Strict versus non-strict decides ties. Previous smaller: the top after popping. Largest rectangle: keep increasing heights; on popping bar j, width is from the new top+1 to i-1; add a 0 sentinel. Window maximum: a deque of indices with decreasing values; drop from the back anything <= new (it is older and no larger, so can never win), drop the front when it leaves. Each index enters and leaves once: O(n). Signals: next/previous greater or smaller, spans, areas under bars, window extremes.
- **Why it's like this:** An item that is both older and worse than another can never be an answer again, so keeping it is waste. That single sentence is the proof for the deque.
- **Walk through:** Next-warmer on six days. Histogram rectangle popping. Window maximum of size 3.
- **People get wrong:** Storing values when positions are needed. Calling it O(n^2) because of the inner while. Wrong comparison for equal values. Forgetting to drop the front when it leaves the window.
- **Practise:**
  1. viz: stack() and array() for next greater
  2. quiz: which direction for previous smaller
  3. code: days until warmer
  4. code: price span
  5. viz: deque as queue()
  6. code: window maximum
  7. code: largest rectangle in a histogram, then in a grid of 0 and 1
- **Sources:** https://cp-algorithms.com/data_structures/stack_queue_modification.html , https://cses.fi/problemset/list/

### 10 linked-lists (deepen) Linked lists
- **Goal:** Rewire node references without losing the rest.
- **Needs:** arrays, Python classes and references
- **Teach:** A node has `val` and `next`; the list is its head; `None` ends it. Costs: reach position k is O(k); insert or delete after a held node is O(1). Reverse invariant: `prev` heads the reversed part, `node` the untouched part; save next, turn the arrow, advance both. Dummy node removes the special case at the head. Merge: `tail` is the last node of the sorted output. Doubly linked list: each node knows prev and next, so it can remove itself in O(1); use two sentinels. Reverse a segment or groups of k: keep the node before the segment and reconnect both ends. Draw three nodes before coding.
- **Why it's like this:** Nodes live anywhere in memory, so nothing shifts on insert, but there is no index arithmetic. In practice Python lists or deque are usually better; linked nodes matter inside other structures (LRU cache).
- **Walk through:** Reverse three nodes with chain(). Delete a node with a dummy. Merge two lists.
- **People get wrong:** Losing `next`. Returning the old head after reversing. Forgetting to cut the last node, making a cycle. Comparing values when node identity is meant.
- **Practise:**
  1. viz: chain() reversal
  2. order: the four lines of the loop
  3. code: reverse
  4. code: delete every node with a value
  5. code: merge two sorted lists
  6. code: add two numbers stored digit by digit
  7. code: reverse in groups of k
- **Sources:** https://algs4.cs.princeton.edu/13stacks/

### 11 fast-slow (new) Fast and slow pointers
- **Goal:** Find middles, cycles and the k-th from the end without extra memory.
- **Needs:** linked-lists
- **Teach:** Middle: slow moves 1, fast 2; when fast can't, slow is at the middle (state which of two on even length from the loop condition). K-th from end: start one pointer k ahead, move both. Cycle: if one exists, once both are inside, the gap shrinks by 1 each step so they meet; if fast reaches None there is none. Cycle entrance: from the meeting point and from the head, step both by 1. Proof: with tail length a, meeting b into a loop of length c, 2(a+b) = a+b+kc gives a = kc-b. Any function x -> f(x) on a finite set is a linked list with a cycle: repeated-number and number-game problems. Palindrome list and weave: find middle, reverse second half, walk both.
- **Why it's like this:** A set of visited nodes is simpler and O(n) memory; two speeds buy O(1) memory.
- **Walk through:** Cycle detection on 3 tail + 4 loop nodes with chain(next=...). The entrance algebra with those numbers.
- **People get wrong:** Checking `fast.next` before `fast`. Comparing values rather than nodes. Thinking any two speeds prove the same thing (with 1 and 2 the gap closes by exactly 1, which is the argument).
- **Practise:**
  1. viz: chain with a loop
  2. fill: the middle loop
  3. code: middle of a list
  4. code: remove k-th from the end
  5. code: find a cycle entrance in an array of next positions
  6. code: repeated badge number without changing the array
  7. code: check a palindrome list in O(1) space, restoring it
- **Sources:** https://algs4.cs.princeton.edu/13stacks/

### 12 check-sequences (new) Checkpoint: choose the move
- **Goal:** Pick the right list technique for unlabelled problems.
- **Needs:** all of unit 1
- **Teach:** No new rules. A decision table: contiguous and monotone validity, window; contiguous with exact sum or negatives, prefix plus map; sorted pair, two pointers; unsorted pair, hash; next greater, monotonic stack; nesting, stack; O(1) memory on links, two speeds. Each row with its invariant and a near-miss where it fails.
- **Why it's like this:** Real questions don't say which pattern they are. Mixed practice forces the choice.
- **Walk through:** Three statements that sound alike (sum at most k, sum exactly k, two items summing to k) solved three ways.
- **People get wrong:** Picking by keyword. Skipping the invariant. Not checking negatives or duplicates.
- **Practise:**
  1. sort: twelve short statements into patterns
  2. quiz: which assumption breaks
  3. spot: a window used with negatives
  4. code: mixed problem one (bakery orders)
  5. code: mixed problem two (lift log)
  6. open: explain the invariant of your solution
  7. code: a hard one combining prefix sums and a monotonic deque (shortest stretch with sum at least k, negatives allowed)
- **Sources:** https://cses.fi/problemset/list/ , https://www.techinterviewhandbook.org/coding-interview-techniques/

### 13 recursion (new) Recursion
- **Goal:** Write a function that solves a problem by asking itself for a smaller one.
- **Needs:** stack, big-o
- **Teach:** Three parts: base case, a strictly smaller call, combine. Each call has its own variables in a frame; frames stack up and return in reverse. Trust the call: check only the base case and one step (induction). Work before the call happens going down, after it going up. Cost: draw the call tree; time = nodes times work each, space = depth. T(n)=T(n-1)+O(1) is O(n); T(n)=T(n/2)+O(1) is O(log n); 2T(n/2)+O(n) is O(n log n); 2T(n-1) is O(2^n). Python limits depth (default about 1,000; this site sets 3,000) and does not remove tail calls; use a loop or explicit stack for deep cases. Fast power: square the half.
- **Why it's like this:** The limit stops runaway recursion from crashing the interpreter. Naming: recursion suits data that contains smaller copies of itself.
- **Walk through:** Stack frames for sum of a list. Power by halving. Towers-of-pegs call tree for n=3.
- **People get wrong:** Base case that is never reached. Forgetting to return the recursive result. Mutable default arguments collecting results. Thinking calls run at once.
- **Practise:**
  1. walk or viz: frames with stack()
  2. predict: print order
  3. fill: base case
  4. code: flatten nested lists
  5. code: fast power
  6. quiz: cost from a call tree
  7. code: count ways to tile a strip, then say why it is slow
- **Sources:** https://docs.python.org/3/library/sys.html#sys.getrecursionlimit , https://algs4.cs.princeton.edu/13stacks/

### 14 sorting (new) Sorting by inserting and merging
- **Goal:** Write insertion and merge sort, and say what stability means.
- **Needs:** recursion, arrays
- **Teach:** Insertion sort: invariant a[:i] is sorted; shift larger items right; O(n^2) worst, O(n) on nearly sorted data, stable, in place. Merge sort: split in half, sort each, merge with two pointers taking from the left on ties (stable); O(n log n) always, O(n) extra. Count inversions during merge: when a right item wins, add the number of left items remaining. Lower bound: a comparison sort must tell n! orders apart and each comparison has two outcomes, so needs at least log2(n!), about n log n, comparisons. Python: `sorted` and `list.sort` are stable; `key=` computes once per item; sort by several keys with a tuple, or sort repeatedly from minor to major.
- **Why it's like this:** CPython uses Timsort: finds runs already in order, extends short ones with binary insertion sort, and merges runs using the powersort strategy. Real data often has order in it.
- **Walk through:** Insertion on 5 items. Merge tree of 8. The decision tree for 3 items: 6 leaves, height 3.
- **People get wrong:** `list.sort()` returns None. Believing n log n is a limit for all sorting. Taking from the right on ties and losing stability.
- **Practise:**
  1. viz: insertion with a sorted prefix
  2. viz: merge as three arrays
  3. predict: stable sort by two keys
  4. code: insertion sort
  5. code: merge
  6. code: merge sort
  7. code: count pairs out of order in O(n log n)
- **Sources:** https://algs4.cs.princeton.edu/22mergesort/ , https://docs.python.org/3/howto/sorting.html , https://raw.githubusercontent.com/python/cpython/main/Objects/listsort.txt

### 15 quick-sorting (new) Partitioning, selection and counting sorts
- **Goal:** Sort or select by splitting around a pivot, and sort small integers without comparing.
- **Needs:** sorting, two-pointers, big-o
- **Teach:** Partition: regions less, equal, greater around a pivot; pivot's final place is then known. Quicksort recurses on both sides: about 2n ln n comparisons on average, O(n^2) worst; random pivot makes the worst unlikely; three-way handles many equals. Not stable as usually written. Quickselect recurses into one side: average O(n). Counting sort: counts, prefix positions, place from the back to stay stable: O(n+k). Radix: stable counting sort per digit, least significant first. Bucket by frequency for top-k in O(n). Choose: merge for stability or linked lists, quick for in place, counting for a small known range.
- **Why it's like this:** Counting sort escapes the n log n bound because it reads values as array positions rather than comparing. Shuffling defends against inputs that are already ordered.
- **Walk through:** Partition of 8 items. Quickselect for the 3rd smallest. Counting sort of ages.
- **People get wrong:** Fixed first pivot is fine. Quickselect returns sorted output. Counting sort works for any range.
- **Practise:**
  1. viz: partition with three regions
  2. spot: partition that loops on equal keys
  3. code: three-way partition
  4. code: k-th smallest by quickselect
  5. code: counting sort for scores 0 to 100
  6. quiz: which sort for which job
  7. code: top k by frequency in O(n)
- **Sources:** https://algs4.cs.princeton.edu/23quicksort/ , https://algs4.cs.princeton.edu/22mergesort/

### 16 binary-search (deepen) Binary search on arrays
- **Goal:** Find a boundary in ordered data and get the edges right.
- **Needs:** big-o, arrays
- **Teach:** One template: smallest index in [lo, hi] where `ok` is true, with ok false...false true...true. while lo<hi: mid=(lo+hi)//2; ok(mid) then hi=mid else lo=mid+1. Invariant: everything left of lo is false, everything from hi on is true. It ends because hi-lo shrinks. hi starts at n when 'none' is possible. lower bound: a[mid]>=x; upper bound: a[mid]>x; count of x = upper-lower; last true = first false minus 1. `bisect_left`, `bisect_right`; `insort` is O(n) because of shifting. Rotated list: compare with the last item to tell which half. Peak: follow the rising side. Sorted matrix read as one list. Two sorted arrays: search the cut.
- **Why it's like this:** Each question halves the candidates, so a million takes 20. In fixed-width languages (lo+hi)/2 can overflow; write lo+(hi-lo)//2. The bug sat in Java's library for years.
- **Walk through:** Lower bound with duplicates. A rotated list. The ok() row written as F F T T under the array.
- **People get wrong:** lo=mid loops forever with two items. Returning -1 too early. Using it on unsorted data with no flip point.
- **Practise:**
  1. sim pointers binary
  2. viz: keep the existing lower-bound picture
  3. fill: the two updates
  4. code: lower bound
  5. code: first and last position
  6. code: search a rotated list
  7. code: median of two sorted lists in O(log)
- **Sources:** https://cp-algorithms.com/num_methods/binary_search.html , https://docs.python.org/3/library/bisect.html , https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/

### 17 search-the-answer (new) Binary search on the answer
- **Goal:** Turn a smallest-value-that-works question into a yes or no search.
- **Needs:** binary-search, greedy loops
- **Teach:** Recipe: (1) name the answer X; (2) show monotonicity: if X works, every larger X works; (3) pick lo that may fail and hi that surely works; (4) write check(X), usually a greedy pass; (5) first true. Cost: check times log(range). Largest X that works: search for the first failure. Minimise the maximum and maximise the minimum have this shape. K-th smallest in a sorted structure: count values <= X. Real numbers: loop a fixed number of times (about 100), compare with tolerance. State where the monotonicity comes from before coding.
- **Why it's like this:** Deciding is often far easier than optimising. The search only needs the answers to flip once.
- **Walk through:** Print-shop pages per day: table of X, days needed, yes/no. Maximise the gap between lamps.
- **People get wrong:** No monotonicity check. hi too small. Rounding up with float division on huge ints: use (p+s-1)//s.
- **Practise:**
  1. viz: number line of no/yes with the probe
  2. quiz: is this monotone
  3. code: integer square root
  4. code: slowest speed that finishes
  5. code: split chapters over days
  6. code: place sensors to maximise the smallest gap
  7. code: k-th smallest product in a multiplication table
- **Sources:** https://cp-algorithms.com/num_methods/binary_search.html

### 18 backtracking (deepen) Backtracking
- **Goal:** List every choice sequence and cut hopeless branches early.
- **Needs:** recursion
- **Teach:** State, choices, stop. Choose, explore, undo. Invariant: on return, the shared state is exactly as before the call. Subsets: take or skip, 2^n. Permutations: any unused item, n!. Combinations: a start index so order doesn't repeat; reuse allowed means recurse with i, not i+1. Duplicates in input: sort, and at one level skip a value equal to the previous one. Save copies. Prune: stop when the remaining total can't be reached; keep sets of used columns and diagonals (r+c, r-c) for queens. Grid paths: mark, explore, unmark. Cost = nodes in the search tree times work per node; copying each answer adds n.
- **Why it's like this:** It is depth-first search of the tree of partial answers. Exponential output means no clever trick can list it faster than its size; pruning only skips dead parts.
- **Walk through:** The subset tree for 3 items drawn level by level. Permutations with a repeated letter. 4 queens with cut branches.
- **People get wrong:** Saving the list itself instead of a copy. Forgetting undo. Deduplicating with a set at the end. Using it when only a count or best is needed (DP).
- **Practise:**
  1. viz: choice tree with tree() or graph()
  2. spot: missing copy
  3. code: subsets
  4. code: combinations reaching a target
  5. code: orders of letters with repeats
  6. code: queens count
  7. code: fill a 4x4 or 9x9 number grid with most-constrained-cell pruning
- **Sources:** https://cses.fi/book/book.pdf

### 19 trees (rewrite) Trees and traversals
- **Goal:** Solve a tree from the answers of its subtrees, and walk it in any order.
- **Needs:** recursion, stack, queue
- **Teach:** Words: root, child, leaf, depth, height. Template: answer for None; ask left and right; combine. Two directions: pass information down as parameters (path so far, limits) or return it up; some problems return one thing and update another (diameter: return height, record left+right). Orders: preorder (node first: copy or serialise), inorder (left, node, right), postorder (children first: sizes, deletion), level order with a deque, taking `len(queue)` per level. Iterative inorder with a stack. O(n) time, O(h) space; h is log n if balanced, n for a chain. Rebuild from preorder+inorder; serialise with null markers. Lowest common ancestor: first node where the two targets split.
- **Why it's like this:** A tree is defined in terms of smaller trees, so recursion matches its shape. One traversal order alone does not fix a tree; with null markers preorder does.
- **Walk through:** Height, then diameter with both values per node. Four orders on one seven-node tree.
- **People get wrong:** Confusing height with depth. A global answer not reset between tests. Treating a node with one child as a leaf.
- **Practise:**
  1. sim visit tree
  2. viz: tree() with sub= values
  3. predict: traversal order
  4. code: depth
  5. code: mirror
  6. code: level by level
  7. code: longest path
  8. code: best path sum with negatives, returning one value and recording another
- **Sources:** https://algs4.cs.princeton.edu/32bst/ , https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/

### 20 search-trees (new) Binary search trees
- **Goal:** Keep and query ordered data in a tree.
- **Needs:** trees, binary-search
- **Teach:** Rule covers whole subtrees: all left < node < all right (state the duplicate policy). Search and insert follow one path: O(h). Inorder is sorted; k-th smallest is inorder with a counter. Validate by passing (low, high). Successor: leftmost of the right subtree, else the last ancestor where you went left. Delete: leaf, one child, two children (copy successor, delete it). Sorted insert gives a chain. Balanced trees rotate to keep h = O(log n); know the idea only. Python has no built-in balanced tree: bisect on a list (O(n) insert) or a heap, depending on the question. Balanced from a sorted array: middle becomes root.
- **Why it's like this:** Gives order queries that hashing can't (floor, ceiling, ranges) while still updating. Balance is what turns the promise into a guarantee.
- **Walk through:** Insert 5,3,8,1,4; delete 3. The wrong 'check children only' validator on a counterexample.
- **People get wrong:** Comparing only with children. Assuming O(log n) always. Forgetting bounds are strict.
- **Practise:**
  1. studio-free viz: tree() during search
  2. spot: children-only validator
  3. code: search and insert
  4. code: validate
  5. code: k-th smallest stopping early
  6. code: delete a key
  7. code: nearest value at least x, then recover a tree with two swapped values
- **Sources:** https://algs4.cs.princeton.edu/32bst/

### 21 heaps (deepen) Heaps
- **Goal:** Always get the smallest next, and build the structure yourself once.
- **Needs:** trees, arrays, big-o
- **Teach:** A binary heap is a complete tree stored in an array: children of i at 2i+1, 2i+2, parent (i-1)//2. Invariant: parent <= children; only the root is known to be the minimum. Push: append and sift up. Pop: move last to root and sift down toward the smaller child. Both O(log n); peek O(1). heapify sifts down from the last parent: O(n), because most nodes are low. `heapq` is a min-heap; negate for max, or Python 3.14 `*_max`. Tuples order by first then next: add a counter to break ties. Patterns: top k with a size-k heap (O(n log k)); merge k lists; two heaps for a median; lazy deletion of stale entries; greedy 'best available now' after sorting by time.
- **Why it's like this:** Keeping only a partial order is cheaper than staying sorted. Heaps aren't stable, hence the counter.
- **Walk through:** Push then pop shown as tree and array together. Why heapify is linear: count sift distances for 15 nodes.
- **People get wrong:** Treating the array as sorted. Using a max-heap for the k largest. Comparing unorderable objects on ties.
- **Practise:**
  1. viz: heap() and array()
  2. predict: array after heapify
  3. code: sift up and sift down
  4. code: k largest of a stream
  5. code: merge k sorted rosters
  6. code: median of a stream
  7. code: schedule jobs with release times on one machine
- **Sources:** https://docs.python.org/3/library/heapq.html

### 22 tries (new) Tries
- **Goal:** Store words by their letters so prefixes are cheap.
- **Needs:** trees, hashing, backtracking
- **Teach:** Each node: a map from letter to child and an end flag. Insert, search, prefix test: O(length), independent of the number of words. A prefix existing is not a word existing. Space: up to total letters. Wildcard: recurse into every child. Autocomplete: walk the prefix, then search below; store a count or best list per node to speed it. Deleting: unset the flag, prune childless nodes. Grid word search: walk grid and trie together so one search finds all words; prune empty branches. A binary trie over bits (teach reading bit i as x>>i&1 here) gives maximum xor by preferring the opposite bit at each level.
- **Why it's like this:** A hash set answers 'is this word here' but not 'does anything start with this'. A trie shares prefixes and pays with many small nodes.
- **Walk through:** Insert tea, ten, to, a. Wildcard search t.n.
- **People get wrong:** Forgetting the end flag. Claiming it is always smaller than a set. Rebuilding a trie per query.
- **Practise:**
  1. viz: graph() growing a trie
  2. quiz: word or prefix
  3. code: insert, search, starts_with
  4. code: count words with a prefix
  5. code: match with blanks
  6. code: three suggestions per typed letter
  7. code: find all list words in a letter grid
- **Sources:** https://algs4.cs.princeton.edu/52trie/ , https://docs.python.org/3/library/collections.html#collections.deque

### 23 check-halving (new) Checkpoint: split and conquer
- **Goal:** Choose between sorting, searching, trees, heaps and search.
- **Needs:** unit 2
- **Teach:** Decision guide: need order once, sort; repeated min of a changing set, heap; boundary in monotone data, binary search; all solutions, backtracking; prefix queries, trie; nested structure, recursion. Compare the cost of 'sort once then search' with 'hash' and 'heap'.
- **Why it's like this:** Several structures solve each task; the operations you need decide.
- **Walk through:** One task (running top three scores) done three ways with costs.
- **People get wrong:** Sorting inside a loop. Reaching for a BST that Python lacks. Recursing 10^5 deep.
- **Practise:**
  1. sort: tasks to structures
  2. quiz: costs compared
  3. predict: heap contents
  4. code: meeting-room style scheduling with new story
  5. code: tree query
  6. open: justify a choice
  7. code: count smaller items to the right with merge sort
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/problemset/list/

### 24 graphs (rewrite) Graphs and depth-first search
- **Goal:** Turn a situation into nodes and edges and explore all of it.
- **Needs:** recursion, stack, hashing
- **Teach:** Node, edge, directed, weighted, degree, path, cycle, component. Store as adjacency lists (O(V+E)) or matrix (O(V^2)); grids are graphs with implicit edges. Modelling question: what is a state, what is one move? DFS: mark on entry, visit unmarked neighbours: O(V+E). Components: start from every unmarked node. Cycle, undirected: a visited neighbour that isn't the edge you came by. Cycle, directed: three colours, an edge to a node still on the stack. Bipartite: two colours. Cloning: a map from old to new. Use an explicit stack for large inputs. Reverse the direction when asking 'who can reach the exits'.
- **Why it's like this:** One abstraction covers maps, dependencies, friendships and puzzles. Marking is what stops loops in a graph; trees needed none.
- **Walk through:** Adjacency list from 6 edges. DFS with the stack shown. Three colours on a directed cycle.
- **People get wrong:** Forgetting disconnected parts. Directed cycle test with one visited set. Adding an undirected edge one way.
- **Practise:**
  1. sim visit graph
  2. fill: build the adjacency list
  3. code: count groups
  4. code: count islands
  5. code: detect a cycle in prerequisites
  6. code: two-team split
  7. code: cells that can drain to both edges of a map
- **Sources:** https://cp-algorithms.com/graph/topological-sort.html , https://cp-algorithms.com/graph/breadth-first-search.html

### 25 bfs (new) Breadth-first search
- **Goal:** Find the fewest steps.
- **Needs:** graphs, queue
- **Teach:** Queue with deque; mark when adding, not when removing. Invariant: the queue holds distances d then d+1 only, so the first time a node is found is its shortest distance. O(V+E). Rebuild paths with a parent map. Multi-source: start with all sources at distance 0. Level by level by taking the queue's current length. State graphs: (cell, keys held) or (cell, breaks left) as the node. 0-1 BFS: weight-0 edges to the front, weight-1 to the back. Word ladders: neighbours through wildcard patterns. Bidirectional search expands the smaller side.
- **Why it's like this:** Rings of equal distance give shortest paths only when every step costs the same.
- **Walk through:** Rings on a grid with numbers. Two fires spreading. One 0-1 example.
- **People get wrong:** Using pop instead of popleft. Marking on removal and flooding the queue. BFS with weights.
- **Practise:**
  1. viz: grid() with distances and queue()
  2. quiz: when to mark
  3. code: fewest steps in a maze
  4. code: spread from many sources
  5. code: fewest moves of a piece on a board
  6. code: shortest word chain
  7. code: maze where one wall may be broken
- **Sources:** https://cp-algorithms.com/graph/breadth-first-search.html , https://docs.python.org/3/library/collections.html#collections.deque

### 26 ordering-routes (rewrite) Topological order
- **Goal:** Order tasks with prerequisites, or prove it can't be done.
- **Needs:** graphs, bfs
- **Teach:** (Dijkstra and union-find from the current lesson move to shortest-paths and union-find.) Only directed acyclic graphs have an order, often more than one. Kahn: count incoming edges, queue the zeros, remove and decrement; invariant: everything output has all prerequisites output before it. Fewer than n output means a cycle. DFS: append on finish, reverse. Smallest order: use a heap. Unique if the queue never holds two. Longest path or finish time in a DAG: process in order, take max of predecessors plus own time. Counting paths the same way. Deriving order from sorted words: first differing letter gives one edge; a longer word before its prefix is invalid.
- **Why it's like this:** Build tools, course plans and spreadsheets need it. A cycle has no member with zero incoming edges, so it never enters the queue.
- **Walk through:** Kahn on 6 tasks showing counts. Critical path on the same graph.
- **People get wrong:** Reversing the edge direction. Returning a partial order on a cycle. Thinking the order is unique.
- **Practise:**
  1. viz: graph() with indegree sub=
  2. quiz: direction of the edge
  3. code: a valid order
  4. code: smallest valid order
  5. code: earliest finish with parallel workers
  6. spot: missing cycle check
  7. code: recover an alphabet from sorted words
- **Sources:** https://cp-algorithms.com/graph/topological-sort.html

### 27 union-find (new) Union-find
- **Goal:** Merge groups and ask whether two things are connected.
- **Needs:** graphs, arrays
- **Teach:** parent[i]=i at first; find follows parents to the leader; union links leaders, smaller size under larger; path compression or halving in find. With both, amortised nearly constant, O(alpha(n)), alpha at most 4 for any realistic n. union returning False means the edge closes a cycle. Keep a component count and sizes. Works for adding edges, not removing them; offline, process deletions backwards as additions. Also: grid cells as r*cols+c, a virtual node for 'the border', merging accounts that share a key.
- **Why it's like this:** A forest of parent pointers answers only 'same group?', which is why it is so cheap compared with a search per question.
- **Walk through:** Eight unions showing the forest before and after compression.
- **People get wrong:** Linking a and b instead of their leaders. Comparing parent[a] with parent[b]. Using it on directed reachability.
- **Practise:**
  1. viz: graph() forest, array() parent
  2. fill: find
  3. code: union with sizes
  4. code: the redundant cable
  5. code: groups after each new link
  6. code: merge customer records sharing contacts
  7. code: islands appearing one cell at a time, or removals processed in reverse
- **Sources:** https://cp-algorithms.com/data_structures/disjoint_set_union.html

### 28 shortest-paths (new) Shortest paths with weights
- **Goal:** Pick the right shortest-path algorithm and say why it works.
- **Needs:** bfs, heaps
- **Teach:** Relax: if d[u]+w < d[v], update. Dijkstra: heap of (distance, node), pop, skip if stale, relax neighbours: O((V+E) log V). Invariant: with non-negative weights, the smallest tentative distance is final, because any other route goes through a node at least that far. Negative edges break it: give the 3-node counterexample. Bellman-Ford: relax all edges V-1 times (a shortest path has at most V-1 edges), one more improvement means a negative cycle: O(VE). Limit of k edges: copy the previous round. Floyd-Warshall: for k, i, j: O(V^3), all pairs, k outermost. Variants: minimise the maximum edge along a path (same Dijkstra with max); state (node, coupons used). DAG: topological order works with negatives.
- **Why it's like this:** Each algorithm assumes more or less about the weights, and pays accordingly.
- **Walk through:** Dijkstra table on 5 nodes, including a stale entry. Negative edge failure. Two Bellman-Ford rounds.
- **People get wrong:** Marking done on push. Using Dijkstra with negative weights. Floyd with k innermost.
- **Practise:**
  1. viz: graph() with distance labels and heap entries
  2. quiz: which algorithm
  3. code: cheapest route
  4. code: when does everyone hear
  5. code: at most k hops
  6. code: least steep hike on a height grid
  7. code: cheapest route with one half-price ticket
- **Sources:** https://cp-algorithms.com/graph/dijkstra.html , https://cp-algorithms.com/graph/bellman_ford.html , https://cp-algorithms.com/graph/breadth-first-search.html

### 29 spanning-trees (new) Minimum spanning trees
- **Goal:** Connect everything as cheaply as possible.
- **Needs:** union-find, heaps, greedy
- **Teach:** A spanning tree joins V nodes with V-1 edges. Cut property: for any split of the nodes, the lightest edge crossing it belongs to a minimum tree (exchange proof: adding it to a tree makes a cycle containing another crossing edge no lighter; swap). Kruskal: sort edges, add if union succeeds: O(E log E). Prim: grow from one node with a heap of crossing edges: O(E log E); for dense graphs an O(V^2) array version suits points on a plane. Stop at V-1 edges; fewer means disconnected. Ties can give several trees with equal total. It minimises total, not the distance between two nodes; it also minimises the largest edge used.
- **Why it's like this:** Two greedy algorithms, one proof.
- **Walk through:** Kruskal and Prim on the same 6-node graph. A case where the tree path is longer than the direct edge.
- **People get wrong:** Confusing it with shortest paths. Not skipping nodes already in Prim's tree. Forgetting disconnected input.
- **Practise:**
  1. viz: graph() with path= and seen=
  2. quiz: which edge is forced
  3. code: Kruskal
  4. code: Prim on points
  5. code: with some roads already built
  6. spot: missing visited check
  7. code: villages where a well may be dug instead of piping (virtual node)
- **Sources:** https://algs4.cs.princeton.edu/43mst/ , https://cp-algorithms.com/data_structures/disjoint_set_union.html

### 30 check-graphs (new) Checkpoint: model it as a graph
- **Goal:** Choose a graph model and algorithm from a story.
- **Needs:** unit 3
- **Teach:** Guide: reachability, DFS or union-find; fewest steps, BFS; weights, Dijkstra; negatives, Bellman-Ford; prerequisites, topological; connect all, spanning tree; growing connectivity, union-find. Always define node, edge and state first, and count them for the cost.
- **Why it's like this:** Most difficulty is in the modelling.
- **Walk through:** A ferry network asked five different questions.
- **People get wrong:** State missing information (keys, time). Building a full edge list when neighbours can be generated.
- **Practise:**
  1. sort: questions to algorithms
  2. quiz: size of a state graph
  3. code: lock-dial fewest turns
  4. code: delivery round with dependencies
  5. open: describe the model before coding
  6. spot: wrong algorithm choice
  7. code: earliest arrival with doors that open at times
- **Sources:** https://cses.fi/problemset/list/ , https://cp-algorithms.com/navigation.html

### 31 dynamic-programming (deepen) Dynamic programming in one dimension
- **Goal:** Turn a slow recursion into a table by naming the state.
- **Needs:** recursion, hashing
- **Teach:** Needs overlapping subproblems and answers built from optimal smaller answers. Order of work: (1) state in a sentence, (2) last choice, (3) recurrence, (4) base cases, (5) order, (6) where the answer is, (7) cost = states times choices. Write recursion, add `cache`, then a table, then keep only what is read. Forms: from the previous two (climbing, no two neighbours), from all coins (minimum, count), from all earlier j (longest rising run O(n^2)), and the O(n log n) method keeping the smallest tail per length. Best subarray and best product (track min too). Count orders versus combinations by which loop is outside. Recover the choices by storing them.
- **Why it's like this:** Recomputation makes the recursion exponential; storing each state once makes it states times work. Python's recursion limit is a reason to go bottom up.
- **Walk through:** Call tree of ways(5) with repeats marked. Coins {1,3,4} to 6, where greedy fails. Table of best tail values.
- **People get wrong:** State that omits what the future depends on. Wrong 'impossible' value. Confusing subsequence with subarray.
- **Practise:**
  1. viz: tree() of calls then array() table
  2. quiz: say the state in one sentence
  3. predict: call count
  4. code: climb with costs
  5. code: no two neighbours
  6. code: fewest coins
  7. code: ways to decode
  8. code: longest rising run in O(n log n)
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/book/book.pdf

### 32 dp-grids (new) Dynamic programming on grids
- **Goal:** Fill a two-dimensional table in the right order.
- **Needs:** dynamic-programming
- **Teach:** State (r,c); moves right and down give dependencies on up and left, so row order works. Count paths, cheapest path, largest all-filled square (min of three neighbours plus 1). Blocked cells are 0 ways or infinity. Set first row and column carefully or add a padding row. One row of memory: state what `row[c]` means before and after the update. Reverse order when the need comes from the end (minimum starting health). Longest rising path: order by value or memoised DFS. Two walkers at once: state (step, r1, r2).
- **Why it's like this:** Dependencies form a DAG; any topological order of it is correct. Row order is one.
- **Walk through:** A 4x4 path count. Largest square table.
- **People get wrong:** Filling in an order that reads unfilled cells. Init of blocked first row. Using DP when moves allow cycles (use BFS or Dijkstra).
- **Practise:**
  1. viz: grid() being filled
  2. fill: recurrence
  3. code: routes with blocked cells
  4. code: cheapest path
  5. code: largest square
  6. code: minimum starting energy
  7. code: two couriers collecting once from the same grid
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/problemset/list/

### 33 knapsack (new) Knapsack problems
- **Goal:** Choose items under a limit.
- **Needs:** dynamic-programming, dp-grids
- **Teach:** State: best using the first i items with capacity c: skip or take. 0/1: one row, capacity downward, so each item is used once. Unbounded: capacity upward. Subset sum and equal split: booleans, or a Python int as a bitset. Count ways: items outer loop gives combinations; capacity outer gives orders. Signs +/-: becomes subset sum of (total+target)/2. Cost O(nC): pseudo-polynomial, grows with the number C itself. When C is huge and n <= 40, meet in the middle. Greedy by value per weight is right only if items can be cut.
- **Why it's like this:** The direction of the loop decides whether the cell read is from before or after this item was considered.
- **Walk through:** Three items, capacity 7, full table then one row. Upward loop reusing an item, shown wrong.
- **People get wrong:** Wrong loop direction. Calling O(nC) polynomial in input size. Greedy for 0/1.
- **Practise:**
  1. viz: grid() then array()
  2. predict: up versus down
  3. code: subset sum
  4. code: 0/1 knapsack
  5. code: fewest and count with unlimited coins
  6. code: equal split
  7. code: meet in the middle for 36 large weights
- **Sources:** https://cses.fi/book/book.pdf , https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/

### 34 dp-strings (new) Dynamic programming on strings
- **Goal:** Compare two strings, or one with itself, cell by cell.
- **Needs:** dp-grids
- **Teach:** State (i,j) over prefixes, size (n+1)(m+1); empty rows are the base. LCS: match takes diagonal+1, else max(up, left). Edit distance: match takes diagonal, else 1+min(delete, insert, replace). Interleaving and counting subsequences. Wildcard and `*` matching: zero or one-more-of. Palindromes: expand around centres O(n^2), or table by length. Splitting into dictionary words: best[end] over starts. Reconstruct by walking back from the corner. Two rows suffice for lengths only.
- **Why it's like this:** A prefix pair is all the future needs to know.
- **Walk through:** LCS table, then walk back. Edit distance for two short words.
- **People get wrong:** Indexing string and table off by one. Substring versus subsequence. Treating `*` alone as any text in regex-style matching.
- **Practise:**
  1. sim table
  2. viz: grid() with the three neighbours
  3. code: LCS
  4. code: edit distance
  5. code: word splitting
  6. code: longest mirrored subsequence
  7. code: match a pattern with . and *
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/book/book.pdf

### 35 dp-states (new) Intervals, states, trees and bitmasks
- **Goal:** Design states for problems where position alone is not enough.
- **Needs:** dp-strings, trees, bits idea introduced here
- **Teach:** Interval DP: state (l,r), filled by length, try every split k: O(n^3); choose what happens LAST inside the interval so the two sides are independent. State machines: (day, holding, cooldown or transactions left), draw states and arrows. Game DP: value = best over moves of (gain - opponent's value). Tree DP: return (best with node, best without). Bitmask: state = set of used items, 2^n*n for visiting all; n <= 20. Always: list what the future depends on; that is the state.
- **Why it's like this:** Adding a dimension is how you make the past irrelevant again.
- **Walk through:** Share-trading state diagram. Cutting a rod at marks. A 3-node visiting mask.
- **People get wrong:** Choosing the first cut in interval DP so sides stay dependent. State too small. Forgetting opponents play to win.
- **Practise:**
  1. viz: graph() of states
  2. viz: grid() filled by diagonals
  3. code: trade with a rest day
  4. code: tree with no two adjacent
  5. code: take from either end game
  6. code: cheapest cutting order
  7. code: visit every station once with a bitmask
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/book/book.pdf

### 36 greedy-intervals (deepen) Greedy choices and intervals
- **Goal:** Prove a local choice is safe, and handle overlapping ranges.
- **Needs:** sorting, heaps, dynamic-programming
- **Teach:** Exchange argument, written out: take a best solution that differs at the first step, swap in the greedy choice, show it stays valid and no worse. Or 'greedy stays ahead'. Without a proof, search small random cases for a counterexample. Intervals: state whether ends touch. Most non-overlapping: sort by end. Merge: sort by start, extend with max. Rooms needed: sort starts and ends, or heap of ends; equals the largest overlap. Fewest points to hit all: sort by end. Sweep line: +1/-1 events, order ties deliberately. Others: farthest reach for jumps; restart after a negative running total; scheduling by deadline with a heap that drops the longest job.
- **Why it's like this:** Greedy skips the table because one choice is provably never worse.
- **Walk through:** The exchange proof for earliest end. Three rules that fail, each with a counterexample. A sweep of five bookings.
- **People get wrong:** Passing examples as proof. Sorting by start for maximum count. Merge without max.
- **Practise:**
  1. viz: spans() sorted and swept
  2. quiz: which rule
  3. open: write an exchange argument
  4. code: most talks
  5. code: merge bookings
  6. code: rooms needed
  7. code: find a coin set where greedy fails, by brute force
  8. code: maximum jobs with deadlines and lengths
- **Sources:** https://cses.fi/book/book.pdf , https://cses.fi/problemset/list/

### 37 check-choices (new) Checkpoint: greedy or DP
- **Goal:** Decide, with evidence, which choosing method applies.
- **Needs:** unit 4
- **Teach:** Test: try to prove the exchange; try to break it with brute force; if it breaks, name the state. Cost check from limits. Pairs of near-identical problems: unit versus weighted intervals (weighted needs DP plus binary search); fractional versus 0/1 knapsack.
- **Why it's like this:** A small change in the statement can flip the method.
- **Walk through:** Weighted bookings solved by sort plus bisect plus DP.
- **People get wrong:** Assuming the story dictates the method. Huge tables where greedy works.
- **Practise:**
  1. sort: greedy or DP
  2. quiz: the counterexample
  3. spot: unproved greedy
  4. code: unweighted then weighted bookings
  5. open: state definition
  6. code: random tester
  7. code: a hard mix of DP and monotonic deque (best route with limited jump length)
- **Sources:** https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/calendar/ , https://cses.fi/book/book.pdf

### 38 bits (new) Bit manipulation
- **Goal:** Use the binary form of integers to store and combine flags.
- **Needs:** big-o, hashing
- **Teach:** & | ^ ~ << >>. Test bit i: x>>i&1; set x|1<<i; clear x&~(1<<i); lowest set bit x&-x; drop it x&(x-1). XOR: a^a=0, a^0=a, order doesn't matter, so pairs cancel; split two odd ones out by a differing bit. `int.bit_count()`. Subsets of n items = 0..2^n-1; submask loop s=(s-1)&mask. Python ints are unbounded and ~x = -x-1; to imitate 32 bits mask with 0xFFFFFFFF and convert sign. Add without + using xor and carry. Count bits table: c[i]=c[i>>1]+(i&1). Precedence: in Python + and - bind tighter than shifts, then &, ^, |, then comparisons (so 1<<i-1 is 1<<(i-1); unlike C, x&1==0 means (x&1)==0).
- **Why it's like this:** Hardware works on whole words at once. Fixed-width languages wrap; Python does not.
- **Walk through:** XOR over a list in binary columns. x&(x-1) on 44.
- **People get wrong:** Negative numbers behave like C's. 1<<i-1 precedence. XOR finds any duplicate (only pairing).
- **Practise:**
  1. predict: operator results
  2. fill: set, test, clear
  3. code: the single sock
  4. code: count ones 0..n
  5. code: list all subsets by mask
  6. code: two unpaired values
  7. code: maximum xor of two numbers with a binary trie
- **Sources:** https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types

### 39 maths-geometry (new) Maths, grids and geometry
- **Goal:** Handle divisors, primes, modular counting, matrices and orientation.
- **Needs:** big-o, bits
- **Teach:** gcd(a,b)=gcd(b,a%b), O(log). Primality by trial division to sqrt. Sieve: cross out from i*i: O(n log log n). Modular add and multiply may be reduced at each step; fast power with pow(a,b,m); division needs an inverse (prime m: pow(a,m-2,m)). Combinations math.comb; Pascal's rule. Matrix: rotate = transpose then reverse rows; spiral with four bounds; use the first row and column as flags. Geometry: compare squared distances; cross product of (b-a),(c-a): positive left turn, negative right, zero collinear; segments intersect by orientations plus collinear cases; slopes as reduced fractions, not floats. Convex hull by sorted monotone chain.
- **Why it's like this:** Integers stay exact; floats don't. Modulus keeps numbers small in other languages and in judges.
- **Walk through:** gcd of 252 and 105. Sieve to 50. Orientation of three points.
- **People get wrong:** Sieve starting at 2i is wrong (only slower). Float slopes. Forgetting both diagonal directions.
- **Practise:**
  1. viz: grid() for sieve
  2. viz: plot() for orientation
  3. code: sieve
  4. code: rotate in place
  5. code: spiral
  6. code: most points on one line
  7. code: fence around beehives (convex hull)
- **Sources:** https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html , https://cp-algorithms.com/geometry/oriented-triangle-area.html

### 40 string-matching (new) Finding a pattern in text
- **Goal:** Search text in linear time.
- **Needs:** hashing, two-pointers, dp-strings
- **Teach:** Naive O(nm) and its worst case aaaa...b. Prefix function: pi[i] = length of longest proper prefix of p[:i+1] that is also its suffix; compute with j=pi[i-1], fall back j=pi[j-1] on mismatch; matching never moves back in the text: O(n+m). Invariant: j is the longest prefix of p ending at the current text position. Uses: occurrences, smallest period n-pi[-1] when it divides n. Rolling hash: h = sum s[i]*p^i mod m, slide in O(1), verify on match; collisions are possible. Python `in` is fine in practice; say when you'd write these.
- **Why it's like this:** KMP reuses what a failed match already proved. Hashing trades certainty for simplicity.
- **Walk through:** pi table for abacabab. A hash window sliding.
- **People get wrong:** Resetting j to 0 on mismatch. Trusting hash equality. Small modulus.
- **Practise:**
  1. viz: array() of pattern with pi
  2. predict: a pi table
  3. code: prefix function
  4. code: all occurrences
  5. code: smallest repeating block
  6. code: longest repeated stretch with binary search and rolling hash
  7. code: shortest text to prepend to make a palindrome
- **Sources:** https://cp-algorithms.com/string/prefix-function.html , https://cp-algorithms.com/string/string-hashing.html

### 41 design (new) Design problems
- **Goal:** Combine structures so every operation meets its bound.
- **Needs:** hashing, linked-lists, heaps, arrays, tries
- **Teach:** Method: list operations and required costs; find which single structure fails which; combine and state the invariant linking them. LRU: map key to node in a doubly linked list ordered by use (also OrderedDict.move_to_end). LFU: a list per count plus min count. Random-set: array plus positions, delete by swapping with the last. Time-stamped store: per-key sorted times with bisect. Rate limiter: deque of times. Leaderboard: map plus lazy heap. Invariants after every call are the test.
- **Why it's like this:** Each structure is fast at something; keeping two in step costs a little on writes.
- **Walk through:** LRU of size 2 with map and chain drawn together. Swap-remove.
- **People get wrong:** Updating one structure and not the other. get not refreshing use. Unbounded lazy heap.
- **Practise:**
  1. viz: chain() plus table()
  2. quiz: which pair
  3. code: set with random pick
  4. code: history by time
  5. code: least recently used cache
  6. spot: eviction forgets the map
  7. code: least frequently used cache
- **Sources:** https://docs.python.org/3/library/collections.html#collections.deque , https://docs.python.org/3/library/bisect.html , https://docs.python.org/3/library/heapq.html

### 42 range-trees (new) Fenwick and segment trees
- **Goal:** Query and update ranges, both in logarithmic time.
- **Needs:** prefix-sums, recursion, bits
- **Teach:** Prefix sums make updates O(n). Fenwick (1-based): t[i] covers i&-i items; query adds while i-=i&-i; update while i+=i&-i; O(log n); range = difference, needs an inverse. Segment tree: each node holds the combination of a half; query takes O(log n) whole nodes; works for any associative operation (min, max, gcd); array of 4n is safe. Lazy propagation: store a pending change on a covering node and push it down when visiting. Uses: count inversions with compressed values, k-th free slot by descending. Choose: static, prefix or sparse table; point update and sum, Fenwick; the rest, segment tree.
- **Why it's like this:** Both cut a range into a logarithmic number of precomputed blocks.
- **Walk through:** Fenwick coverage diagram for 8. A min query on a segment tree. One lazy update.
- **People get wrong:** 0-based Fenwick loops forever at 0. Forgetting to push before reading. Using Fenwick for range minimum with arbitrary updates.
- **Practise:**
  1. viz: tree() with ranges in sub=
  2. predict: indices visited
  3. code: Fenwick add and sum
  4. code: count out-of-order pairs
  5. code: segment tree with min
  6. code: booking calendar with range add and max
  7. code: k-th free locker
- **Sources:** https://cp-algorithms.com/data_structures/fenwick.html , https://cp-algorithms.com/data_structures/segment_tree.html

### 43 mock-interview (deepen) The interview
- **Goal:** Solve an unfamiliar problem aloud from start to finish.
- **Needs:** all units
- **Teach:** Keep the existing lesson and add: a 45 minute timeline; asking about limits; stating invariant and cost; testing by dry run; what to do when stuck (small case, brute force, ask which structure would make the slow line fast); follow-ups (stream, memory, concurrency). Two full mixed rounds, one medium and one hard, with a self-scoring rubric.
- **Why it's like this:** The interviewer can only score what is said or written.
- **Walk through:** A recorded-style chat for one problem. A dry run table finding a bug.
- **People get wrong:** Silence. Optimising before anything works. Claiming a pattern without reasons.
- **Practise:**
  1. order: interview steps
  2. chat: vague question
  3. chat: stuck and hinted
  4. open: explain an invariant aloud
  5. code: timed medium round
  6. code: timed hard round
  7. open: rubric self-review and follow-up answer
- **Sources:** https://www.techinterviewhandbook.org/coding-interview-techniques/

## Pictures needed

**What exists.** `@sim` widgets in `src/ui/sims.tsx`: `growth`, `pointers` (brute, two, window, binary), `hashmap`, `visit` (a fixed tree and a fixed graph), `table` (one fixed LCS table). `dsa` uses 9 `@sim` lines. `ring` and `cacheline` belong to other courses. `@viz` blocks with a `== draw` section use `scripts/draw.py`: `array` (pointers, marks, window), `vars`, `out`, `stack`, `queue`, `table` (a map), `chain` (linked list, cycles through `next=`), `grid`, `tree` (with `sub=` labels), `heap`, `graph` (weights, `path=`, `seen=`, `sub=`), `spans`, `plot`. So far `06-binary-search.md` has one. Frames are built with `python3 scripts/frames.py`, at most 80 per picture. Use small inputs, 6 to 9 items. Add `ask=` on one or two frames where the learner should predict the next step. No new drawing code is needed: a trie, union-find forest, recursion tree and state machine are all `graph` with `at=`.

| Lesson | Draw | Steps that must be visible |
|---|---|---|
| attack | array, vars | brute force recomputing a sum, then the reused one |
| big-o | grid of (i, j) visits; plot of curves; `growth` | triangle filling; doubling costs adding to under 2n |
| arrays | two arrays (old, new block), vars for copies | full, allocate, copy, append; shifting on insert at k |
| hashing | array of slots, table; `hashmap` | hash, slot, collision, probe, resize and reinsert; `seen` growing in pair search |
| two-pointers | array with pointers; grid of pairs | which row or column each move crosses out; write index |
| sliding-window | array with `window=`, table of counts | grow, becomes invalid, shrink until valid, record |
| prefix-sums | array and P beneath; table of seen prefixes; grid | P[r]-P[l]; lookup of p-k; two marks of a difference update then the running sum |
| stack | array, stack | push, matching pop, leftover |
| monotonic-stack | array, stack of indices; queue as deque | each pop with the answer it settles; back removal; front expiry; rectangle width on pop |
| linked-lists | chain with prev, node, after | save, turn arrow, advance; dummy; splice |
| fast-slow | chain with `next=` loop | positions each step, gap shrinking, meeting, second walk to entrance |
| check-sequences | array, table | prefix values and the deque together |
| recursion | stack of frames, graph call tree | call pushes, return value travels up |
| sorting | array with sorted prefix; three arrays in merge; graph decision tree | shift, insert; take smaller head; inversions counted |
| quick-sorting | array with region marks; counts array | partition boundaries, pivot settled, the side quickselect drops |
| binary-search | array with lo, mid, hi, dim | the F/T row; discard half; finish at lo == hi |
| search-the-answer | plot or array of yes/no over X, vars | probe, run check, keep a side |
| backtracking | graph choice tree, vars for chosen; grid for queens | choose, descend, prune (bad), undo |
| trees | tree with `sub=` | value returned from children; visit order; queue per level |
| search-trees | tree | comparison path, limits narrowing, successor swap on delete |
| heaps | heap and array together | sift up and down swaps in both; heapify from last parent |
| tries | graph | shared prefix, new node, end flag, wildcard branching |
| check-halving | array, heap | merge step counting smaller items |
| graphs | graph, stack, table of colours | mark, go deeper, back up, edge to a node on the stack |
| bfs | grid and graph with distance labels, queue | mark on add; ring by ring; front/back in 0-1 BFS |
| ordering-routes | graph with incoming counts, queue | count drops to zero; cycle left stuck |
| union-find | graph forest, array parent | link leaders; path compression before and after |
| shortest-paths | graph, table of distances, queue of (d, node) | pop, stale skip, relax; Bellman-Ford rounds; negative-edge failure |
| spanning-trees | graph with weights | sorted edge accepted or rejected (bad); Prim frontier |
| check-graphs | grid, graph | state (cell, flag) as two layers |
| dynamic-programming | tree of calls, array table | repeated subtree marked; cell filled from marked sources |
| dp-grids | grid | dependencies hi, result ok; one-row version |
| knapsack | grid, then array | skip or take arrows; loop direction reusing or not |
| dp-strings | grid with letter headings; `table` | diagonal, up, left; walk back |
| dp-states | graph state machine; grid by diagonals; vars bitmask | transitions per day; splits tried for one interval |
| greedy-intervals | spans, heap of ends | sort, accept or reject, merge, overlap count |
| check-choices | spans, array | weighted case: greedy wrong, DP right |
| bits | grid of bit columns | XOR cancelling; x&(x-1) dropping a bit |
| maths-geometry | grid; plot | sieve crossing from i*i; layer rotation; turn left or right |
| string-matching | two arrays (text, pattern), pi array | mismatch, fall back to pi, text pointer never returns |
| design | chain, table, array | both structures updated in one operation; eviction |
| range-trees | tree with ranges, array | nodes touched by query and update; lazy tag pushed down |
| mock-interview | vars, array | dry run finding an off-by-one |

`visit` and `table` are fixed examples: keep them as warm-ups, and use `@viz` for the worked ones. Problems can also carry a `== draw` section ("Watch it work"): add one to every core level 3 problem first.
