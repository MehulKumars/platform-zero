# The problem collection

**Today:** 52 problems. **Planned:** 172 (120 new), 143 core and 29 extra; level 1: 47, level 2: 86, level 3: 39. No existing slug is removed or renamed.

## What the well-known lists cover
NeetCode 150 and Blind 75 counts were tallied from the `neetcode150` and `blind75` flags in NeetCode's public data file (https://raw.githubusercontent.com/neetcode-gh/leetcode/main/.problemSiteData.json). NeetCode 250 counts come from https://neetcode.io/practice/practice/neetcode250. Only category names and counts were used.

| Category | Blind 75 | NC 150 | NC 250 | NC 250 share | Ours | Our share |
|---|---|---|---|---|---|---|
| Arrays & Hashing | 8 | 9 | 22 | 9% | 16 | 9% |
| Two Pointers | 3 | 5 | 13 | 5% | 6 | 3% |
| Sliding Window | 4 | 6 | 9 | 4% | 6 | 3% |
| Stack | 1 | 7 | 14 | 6% | 9 | 5% |
| Binary Search | 2 | 7 | 14 | 6% | 8 | 5% |
| Linked List | 6 | 11 | 14 | 6% | 8 | 5% |
| Trees | 11 | 15 | 23 | 9% | 16 | 9% |
| Tries | 3 | 3 | 4 | 2% | 4 | 2% |
| Heap / Priority Queue | 1 | 7 | 12 | 5% | 6 | 3% |
| Backtracking | 2 | 9 | 17 | 7% | 7 | 4% |
| Graphs | 6 | 13 | 21 | 8% | 9 | 5% |
| Advanced Graphs | 1 | 6 | 10 | 4% | 14 | 8% |
| 1-D DP | 10 | 12 | 17 | 7% | 7 | 4% |
| 2-D DP | 2 | 11 | 16 | 6% | 18 | 10% |
| Greedy | 2 | 8 | 14 | 6% | 5 | 3% |
| Intervals | 5 | 6 | 7 | 3% | 6 | 3% |
| Math & Geometry | 3 | 8 | 13 | 5% | 6 | 3% |
| Bit Manipulation | 5 | 7 | 10 | 4% | 5 | 3% |
| Not a NeetCode category (recursion, sorting, string matching, design, range queries) | 0 | 0 | 0 | 0% | 16 | 9% |

- **Grind 169:** it extends Blind 75 toward the same core (arrays, strings, trees, graphs, DP, linked lists, stacks, heaps, binary search). An authoritative per-topic count could not be read: the official page does not serve the list as text, and the one public copy opened had 183 entries, so no Grind numbers are used.
- **CSES** (section counts from https://cses.fi/problemset/): Introductory 24, Sorting and Searching 35, DP 23, Graph 36, Range Queries 25, Tree 16, Mathematics 37, String 21, Geometry 16, Advanced Techniques 25, Sliding Window 11, Bitwise 11, plus smaller sets. It weights graphs, range queries, maths and strings far above interview lists. We take a slice of those and stay interview-shaped.
- **Choices:** trees, graphs and DP together are the largest block, as in the lists. Two pointers, heaps, backtracking, 1-D DP and greedy sit a little under the NeetCode 250 share, to make room for sorting, design, string matching and range queries. In the table, "Arrays & Hashing" includes our prefix sums, and "Advanced Graphs" includes topological order and union-find, which NeetCode files partly under Graphs, so read the two graph rows together.

## Rules for writing them
- Every statement is our own story, names and numbers. Do not open the source problem while writing. Check the story does not mirror a known statement. `alarm-street` currently retells a very well-known story almost unchanged: rewrite its statement to the one below and keep the slug.
- One answer only: state the tie rule, or use `cmp: set` or `deepset`.
- The judge's types are int, float, bool, str, List, Tree, arrays and a class with methods (`src/engine/parse.ts`). Graphs are edge lists. A `List` cannot contain a cycle, so loop problems give an array of next positions. Shared-node or random-pointer structures are not possible. `shared-ancestor` takes values, which must be distinct.
- Keep recursion depth under the judge's 3,000 limit, or require an iterative answer in `limits`.
- `limits` and the hidden big test must be large enough that the slower approach fails and the intended one passes in the browser.
- The line order inside a pattern is the teaching order. Write core first.
- `existing text` for a `have` line: the story stays as published; the line here is a short summary.

## Problems
`slug | pattern | level | core or extra | lesson | situation | technique | time and space | have`

### Arrays (3)

late-shift-gap | Arrays | 1 | core | dsa/arrays | A bakery logs oven temperatures; find the biggest rise between two neighbouring readings | single pass | time O(n), space O(1)
shelve-the-returns | Arrays | 1 | core | dsa/arrays | Drop every withdrawn book code from a shelf list in place and report how many remain | write index | time O(n), space O(1)
carousel-shift | Arrays | 1 | core | dsa/arrays | A sushi belt of plates advances k places; rotate the list in place | three reversals | time O(n), space O(1)

### Hashing (7)

pair-for-target | Hashing | 1 | core | dsa/hashing | Two gifts that spend a voucher exactly | complement lookup | time O(n), space O(n) | have
first-lonely-letter | Hashing | 1 | extra | dsa/hashing | Position of the first letter that appears once | counting | time O(n), space O(1) | have
double-booked-badge | Hashing | 1 | core | dsa/hashing | A door reader lists badge numbers; did any badge enter twice within k swipes | map of last position | time O(n), space O(n)
anagram-shelves | Hashing | 2 | core | dsa/hashing | Group words built from the same letters | canonical key | time O(n · k log k), space O(n · k) | have
longest-number-run | Hashing | 2 | core | dsa/hashing | Longest run of consecutive free seat numbers | start only where x-1 is missing | time O(n), space O(n) | have
seed-swap-codes | Hashing | 2 | core | dsa/hashing | Translate gardeners' code words to plant names and check the pairing is one to one | two maps | time O(n), space O(n)
mirror-stall-pairs | Hashing | 3 | extra | dsa/hashing | Stall codes are short words; count ordered pairs whose joined code reads the same backwards | map of reversed words with split points | time O(n · L²), space O(n · L)

### Two pointers (6)

clean-palindrome | Two pointers | 1 | core | dsa/two-pointers | Does a message read the same both ways ignoring punctuation | inward pointers | time O(n), space O(1) | have
ferry-queue-merge | Two pointers | 1 | core | dsa/two-pointers | Merge two sorted ticket queues into the first queue's spare space, from the back | merge from the end | time O(n + m), space O(1)
crate-pair-sorted | Two pointers | 1 | core | dsa/two-pointers | Crate weights are sorted; find the two that exactly fill a lift limit | opposite ends on sorted data | time O(n), space O(1)
tank-walls | Two pointers | 2 | core | dsa/two-pointers | Choose two fence posts of an aquarium plan that hold the most water between them | move the shorter end | time O(n), space O(1)
three-cancel | Two pointers | 2 | core | dsa/two-pointers | All different triples of account entries that net to zero | sort, fix one, two pointers | time O(n²), space O(1) | have
rain-between | Two pointers | 3 | core | dsa/two-pointers | Water held on a roof profile after a storm | settle the lower side | time O(n), space O(1) | have

### Sliding window (6)

best-single-trade | Sliding window | 1 | core | dsa/sliding-window | Buy a lot of saffron on one day and sell later for the most profit | lowest so far | time O(n), space O(1) | have
warmest-week | Sliding window | 1 | core | dsa/sliding-window | Highest average over any k consecutive greenhouse readings | fixed window | time O(n), space O(1)
radio-no-repeat | Sliding window | 2 | core | dsa/sliding-window | Longest stretch of a radio playlist with no song twice | window with last-seen map | time O(n), space O(n)
paint-over | Sliding window | 2 | core | dsa/sliding-window | Longest one-colour stripe after repainting at most k tiles | window length minus top count | time O(n), space O(1) | have
hidden-jingle | Sliding window | 2 | core | dsa/sliding-window | Does a bird recording contain the call's notes in any order, side by side | fixed window of counts | time O(n), space O(1)
smallest-cover | Sliding window | 3 | core | dsa/sliding-window | Shortest stretch of a tile strip containing every letter of a sign | shrink while satisfied | time O(n + m), space O(m) | have

### Prefix sums (6)

till-range-totals | Prefix sums | 1 | core | dsa/prefix-sums | A kiosk answers many questions about takings between two hours | prefix array | time O(n + q), space O(n)
balance-point-plank | Prefix sums | 1 | core | dsa/prefix-sums | Find the spot on a loaded plank where weight left equals weight right | total minus prefix | time O(n), space O(1)
net-zero-stretches | Prefix sums | 2 | core | dsa/prefix-sums | Count stretches of a ledger of credits and debits that total exactly k | prefix counts in a map | time O(n), space O(n)
product-without-me | Prefix sums | 2 | core | dsa/prefix-sums | For each machine, the combined factor of all the others without division | prefix and suffix products | time O(n), space O(1) | have
ferry-headcount | Prefix sums | 2 | core | dsa/prefix-sums | Groups ride a shuttle between stops; does it ever exceed its seats | difference array | time O(n + L), space O(L)
fewest-trim-for-crew | Prefix sums | 3 | extra | dsa/prefix-sums | Shortest stretch of gains and losses that reaches at least k, losses allowed | prefix sums with monotonic deque | time O(n), space O(n)

### Stack (5)

kiln-door-order | Stack | 1 | core | dsa/stack | Check that nested hatch open and close marks in a kiln log pair up | matching stack | time O(n), space O(n)
reverse-notation | Stack | 1 | core | dsa/stack | Evaluate a calculator tape written operator-last | operand stack | time O(n), space O(n) | have
min-stack | Stack | 2 | core | dsa/stack | A stack of parcels that always knows the lightest | store minimum alongside | time O(1), space O(n) | have
unfold-text | Stack | 2 | extra | dsa/stack | Expand a knitting chart with nested repeat counts | stack of partial strings | time O(length of the result), space O(length of the result) | have
recipe-calculator | Stack | 3 | core | dsa/stack | Evaluate a quantity formula with + - * / and brackets | sign and term stack | time O(n), space O(n)

### Monotonic stack and queue (4)

river-gauge-wait | Monotonic stack and queue | 1 | core | dsa/monotonic-stack | For each day, how long until the river gauge reads higher | next greater with a stack | time O(n), space O(n)
price-reign | Monotonic stack and queue | 2 | core | dsa/monotonic-stack | For each morning's stock price, how many days back it has been the highest | previous greater span | time O(n), space O(n)
window-peaks | Monotonic stack and queue | 3 | core | dsa/monotonic-stack | Loudest reading in every k-second window | monotonic deque | time O(n), space O(k) | have
biggest-poster | Monotonic stack and queue | 3 | core | dsa/monotonic-stack | Largest banner that fits on a row of buildings | histogram rectangle | time O(n), space O(n) | have

### Linked list (8)

unhook-wagons | Linked list | 1 | core | dsa/linked-lists | Uncouple every wagon carrying a recalled code from a train | dummy node deletion | time O(n), space O(1)
reverse-the-convoy | Linked list | 1 | core | dsa/linked-lists | Turn a chain of delivery stops into the return route | reverse in place | time O(n), space O(1)
two-queues-one | Linked list | 1 | core | dsa/linked-lists | Splice two clinic queues sorted by appointment time | merge with tail | time O(n + m), space O(1)
long-tally-add | Linked list | 2 | core | dsa/linked-lists | Add two huge meter totals stored one digit per node, lowest first | carry walk | time O(n + m), space O(1)
drop-from-end | Linked list | 1 | core | dsa/fast-slow | Remove the k-th wagon counted from the back in one pass | gap pointers | time O(n), space O(1) | have
loop-in-the-trail | Linked list | 2 | core | dsa/fast-slow | Signposts each name the next; find the first post of the loop a hiker falls into | cycle entrance (array of next) | time O(n), space O(1)
fold-the-chain | Linked list | 2 | core | dsa/fast-slow | Seat a chain alternating first and last | middle, reverse, weave | time O(n), space O(1) | have
flip-in-crews | Linked list | 3 | core | dsa/linked-lists | Reverse a chain of rowers in groups of k, leaving a short tail alone | segment reversal | time O(n), space O(1)

### Recursion (2)

nested-crate-count | Recursion | 1 | core | dsa/recursion | Total items in crates that may hold crates, written as a bracket string | recursive descent | time O(n), space O(depth)
doubling-culture | Recursion | 1 | core | dsa/recursion | Compute a large growth factor modulo a lab number | fast power | time O(log n), space O(log n)

### Sorting (6)

exam-hall-order | Sorting | 1 | core | dsa/sorting | Order runners by time then bib number | key with tuple | time O(n log n), space O(n)
merge-the-shifts-log | Sorting | 2 | core | dsa/sorting | Sort a chain of sensor readings without copying them into a list | merge sort on a linked list | time O(n log n), space O(log n)
grade-jars | Sorting | 1 | core | dsa/quick-sorting | Sort honey jars by grade 0 to 100 without comparing | counting sort | time O(n + k), space O(k)
kth-heaviest-pumpkin | Sorting | 2 | core | dsa/quick-sorting | Find the k-th heaviest pumpkin without sorting them all | quickselect | time O(n) average, space O(1)
largest-code-from-tiles | Sorting | 2 | extra | dsa/sorting | Arrange number tiles to spell the largest possible number | custom comparison order | time O(n log n), space O(n)
out-of-order-pairs | Sorting | 3 | core | dsa/sorting | Count pairs of books shelved in the wrong order | count during merge | time O(n log n), space O(n)

### Binary search (8)

catalogue-slot | Binary search | 1 | core | dsa/binary-search | Where does a new call number go in a sorted catalogue | lower bound | time O(log n), space O(1)
stamp-run | Binary search | 1 | core | dsa/binary-search | First and last position of a year in a sorted stamp album | two bounds | time O(log n), space O(1)
turned-list | Binary search | 2 | core | dsa/binary-search | Find a slot in a sorted dial that was rotated | compare with one end | time O(log n), space O(1) | have
versioned-notes | Binary search | 2 | extra | dsa/binary-search | What a value was at a given time | bisect over times | time O(log n) per read, space O(n) | have
slow-printer | Binary search | 2 | core | dsa/search-the-answer | Slowest printer speed that finishes all leaflet batches by opening time | search the answer | time O(n log m), space O(1)
split-the-load | Binary search | 2 | core | dsa/search-the-answer | Lightest busiest day when chapters are read in order | minimise the maximum | time O(n log S), space O(1) | have
lamp-spacing | Binary search | 2 | core | dsa/search-the-answer | Place k lamps on hooks so the closest two are as far apart as possible | maximise the minimum | time O(n log n + n log R), space O(1)
two-ledgers-median | Binary search | 3 | core | dsa/binary-search | Middle price across two sorted supplier lists | binary search the cut | time O(log min(n, m)), space O(1)

### Backtracking (7)

pizza-toppings | Backtracking | 1 | core | dsa/backtracking | List every possible topping selection | subsets | time O(n · 2ⁿ), space O(n)
every-order | Backtracking | 1 | core | dsa/backtracking | Every order in which bands can play | permutations | time O(n · n!), space O(n) | have
stamp-postage | Backtracking | 2 | core | dsa/backtracking | All stamp combinations making exact postage, stamps reusable | combinations with start index | time O(2^t · t), space O(t)
one-of-each-jar | Backtracking | 2 | core | dsa/backtracking | All distinct jam selections of a weight when jars repeat | sort and skip equals | time O(n · 2ⁿ), space O(n)
knot-brackets | Backtracking | 2 | extra | dsa/backtracking | All valid ways to nest n pairs of clamps | prune by open and close counts | time O(Catalan(n) · n), space O(n)
hidden-word | Backtracking | 2 | core | dsa/backtracking | Trace a word through a letter tray | grid DFS with undo | time O(cells · 3^L), space O(L) | have
safe-queens | Backtracking | 3 | core | dsa/backtracking | Place rival lighthouse beacons so none share a line | column and diagonal sets | time O(n!), space O(n) | have

### Trees (11)

tallest-branch | Trees | 1 | core | dsa/trees | Levels in a family tree | height recursion | time O(n), space O(h)
flip-the-tree | Trees | 1 | core | dsa/trees | Mirror a sculpture's branch plan | swap children | time O(n), space O(h) | have
twin-mobiles | Trees | 1 | core | dsa/trees | Are two hanging mobiles identical | parallel recursion | time O(n), space O(h)
floor-by-floor | Trees | 1 | core | dsa/trees | Read an org chart level by level | queue by level | time O(n), space O(n) | have
widest-path | Trees | 2 | core | dsa/trees | Longest cable run between any two junctions | return height, record sum | time O(n), space O(h) | have
level-enough | Trees | 2 | core | dsa/trees | Is a shelving tree balanced at every junction | height with failure flag | time O(n), space O(h)
trail-sum-route | Trees | 2 | core | dsa/trees | Is there a root-to-leaf trail whose distances total exactly d | pass remainder down | time O(n), space O(h)
shared-ancestor | Trees | 2 | core | dsa/trees | Nearest common supervisor of two staff numbers | split point recursion | time O(n), space O(h)
blueprint-from-walks | Trees | 2 | extra | dsa/trees | Rebuild a tree from two survey orders | preorder and inorder with index map | time O(n), space O(n)
pack-and-unpack | Trees | 3 | core | dsa/trees | Write a tree to a string and read it back | preorder with null marks | time O(n), space O(n)
richest-route | Trees | 3 | core | dsa/trees | Best-scoring path between any two caves, scores may be negative | best downward gain | time O(n), space O(h)

### Search trees (5)

catalogue-lookup | Search trees | 1 | core | dsa/search-trees | Insert a new accession number into a search tree | walk down | time O(h), space O(1)
ordered-or-not | Search trees | 2 | core | dsa/search-trees | Check that a filing tree really is ordered | bounds passed down | time O(n), space O(h)
kth-in-tree | Search trees | 2 | core | dsa/search-trees | The k-th lightest parcel in a search tree | inorder with early stop | time O(h + k), space O(h) | have
retire-a-record | Search trees | 2 | extra | dsa/search-trees | Delete a member number and keep the tree ordered | successor replacement | time O(h), space O(h)
two-swapped-labels | Search trees | 3 | extra | dsa/search-trees | Two labels were swapped in an ordered tree; put them right | inorder anomalies | time O(n), space O(h)

### Heap (6)

closest-stops | Heap | 1 | core | dsa/heaps | The k bus stops nearest to you | size-k max-heap | time O(n log k), space O(k) | have
most-played | Heap | 2 | core | dsa/heaps | The k most requested songs | counts then heap | time O(n log k), space O(n) | have
rest-between | Heap | 2 | extra | dsa/heaps | Shortest schedule when same-name chores need a gap | greedy on highest count | time O(n), space O(1) | have
one-oven-queue | Heap | 2 | extra | dsa/heaps | One oven takes orders as they arrive, always the quickest waiting one next | sort by arrival plus heap | time O(n log n), space O(n)
rosters-into-one | Heap | 2 | core | dsa/heaps | Merge many sorted duty rosters | k-way merge | time O(N log k), space O(k)
middle-of-stream | Heap | 3 | core | dsa/heaps | Running median of incoming readings | two heaps | time O(log n) per add, space O(n) | have

### Trie (4)

prefix-directory | Trie | 1 | core | dsa/tries | A phone directory answers exact and starts-with queries | trie insert and walk | time O(L) per call, space O(total letters)
word-tree | Trie | 2 | core | dsa/tries | Look up words where a dot is any letter | DFS over trie | time O(length) without blanks, space O(total letters) | have
all-signs-in-grid | Trie | 3 | core | dsa/tries | Find every listed plant name hidden in a letter garden | trie plus grid backtracking | time O(cells · 3^L), space O(total letters)
strongest-pairing | Trie | 3 | extra | dsa/tries | Pick two key codes whose xor is largest | binary trie | time O(n · bits), space O(n · bits)

### Graphs (5)

reach-the-hut | Graphs | 1 | core | dsa/graphs | Can a hiker get from one hut to another on the paths listed | DFS reachability | time O(V + E), space O(V + E)
count-islands | Graphs | 2 | core | dsa/graphs | Count separate patches of moss on a tile wall | flood fill | time O(rows · cols), space O(rows · cols) | have
biggest-flowerbed | Graphs | 2 | core | dsa/graphs | Size of the largest connected bed in a garden plan | flood fill with size | time O(rows · cols), space O(rows · cols)
rival-tables | Graphs | 2 | core | dsa/graphs | Can wedding guests be split into two tables so no feuding pair shares one | two colouring | time O(V + E), space O(V + E)
weak-footbridge | Graphs | 3 | extra | dsa/graphs | Which footbridges would cut the campus in two if closed | bridges with low-link | time O(V + E), space O(V + E)

### Breadth-first search (4)

spreading-rust | Breadth-first search | 2 | core | dsa/bfs | Days until rust reaches all metal | multi-source BFS | time O(rows · cols), space O(rows · cols) | have
nearest-hydrant | Breadth-first search | 2 | core | dsa/bfs | For every square of a site map, steps to the closest hydrant | multi-source distances | time O(rows · cols), space O(rows · cols)
dial-the-safe | Breadth-first search | 2 | core | dsa/bfs | Fewest wheel turns to open a lock while avoiding jamming codes | BFS over states | time O(10^d · d), space O(10^d)
one-letter-steps | Breadth-first search | 3 | core | dsa/bfs | Change one letter at a time between two words | pattern neighbours | time O(n · L²), space O(n · L) | have

### Topological order (4)

can-the-build-finish | Topological order | 2 | core | dsa/ordering-routes | Can all assembly steps be done given what each needs first | cycle detection by Kahn | time O(V + E), space O(V + E)
kitchen-prep-order | Topological order | 2 | core | dsa/ordering-routes | Give the smallest valid order of prep tasks | Kahn with a heap | time O((V + E) log V), space O(V + E)
crew-finish-time | Topological order | 3 | core | dsa/ordering-routes | Earliest the whole renovation ends with unlimited workers | longest path in a DAG | time O(V + E), space O(V + E)
lost-alphabet | Topological order | 3 | extra | dsa/ordering-routes | Recover the letter order from a sorted glossary of an invented tongue | edges from first difference | time O(total letters), space O(1)

### Union-find (3)

extra-cable | Union-find | 2 | core | dsa/union-find | Which cable was unnecessary | union returns false | time O(n · α(n)), space O(n) | have
club-circles | Union-find | 2 | core | dsa/union-find | After each new friendship, how many circles remain | component count | time O(q · α(n)), space O(n)
drowned-stepping-stones | Union-find | 3 | core | dsa/union-find | Stones sink one by one; after which does the crossing break | process in reverse | time O(n · α(n)), space O(n)

### Shortest paths (4)

signal-reach | Shortest paths | 2 | core | dsa/shortest-paths | Minutes until news reaches the last village | Dijkstra | time O(E log V), space O(V + E) | have
gentlest-hike | Shortest paths | 2 | core | dsa/shortest-paths | Route across a height map whose biggest single climb is smallest | minimax Dijkstra | time O(rc log rc), space O(rc)
limited-transfers | Shortest paths | 2 | core | dsa/shortest-paths | Cheapest parcel route using at most k handovers | bounded Bellman-Ford | time O(kE), space O(V)
one-free-toll | Shortest paths | 3 | extra | dsa/shortest-paths | Cheapest drive when one toll may be halved | Dijkstra on two layers | time O(E log V), space O(V + E)

### Spanning trees (3)

village-pipes | Spanning trees | 2 | core | dsa/spanning-trees | Cheapest set of pipes joining every farm | Kruskal | time O(E log E), space O(V + E)
lantern-wires | Spanning trees | 2 | core | dsa/spanning-trees | Least wire to link lanterns at given points, wire runs along the streets | Prim on a dense graph | time O(n²), space O(n)
wells-or-pipes | Spanning trees | 3 | extra | dsa/spanning-trees | Each hut digs a well or takes a pipe from a neighbour; cheapest plan | virtual node | time O(E log E), space O(V + E)

### Dynamic programming (7)

porch-steps | Dynamic programming | 1 | core | dsa/dynamic-programming | Ways to climb a lighthouse taking one or two steps | previous two states | time O(n), space O(1)
alarm-street | Dynamic programming | 1 | core | dsa/dynamic-programming | Pick festival pitches with no two adjacent for most footfall (rewrite the current story) | take or skip | time O(n), space O(1) | have
secret-digits | Dynamic programming | 2 | core | dsa/dynamic-programming | How many messages a digit string can mean | count over prefixes | time O(n), space O(1) | have
token-change | Dynamic programming | 2 | core | dsa/dynamic-programming | Fewest arcade tokens making a score | min over coins | time O(n · k), space O(n)
glossary-split | Dynamic programming | 2 | core | dsa/dynamic-programming | Can a run-together label be cut into glossary words | reachable prefixes | time O(n · L²), space O(n)
rising-line | Dynamic programming | 2 | core | dsa/dynamic-programming | Longest strictly rising selection of readings | tails with binary search | time O(n log n), space O(n) | have
billboard-weights | Dynamic programming | 3 | extra | dsa/dynamic-programming | Most earnings from non-overlapping paid bookings | sort, binary search, DP | time O(n log n), space O(n)

### Grid DP (5)

robot-corridor | Grid DP | 1 | core | dsa/dp-grids | Routes for a cart moving right or down around crates | count paths | time O(rows · cols), space O(cols) | have
cheapest-crossing | Grid DP | 2 | core | dsa/dp-grids | Cheapest way down and across a muddy field | min path | time O(rows · cols), space O(cols)
largest-clear-plot | Grid DP | 2 | core | dsa/dp-grids | Largest square of clear ground for a marquee | min of three neighbours | time O(rows · cols), space O(cols)
lantern-oil | Grid DP | 3 | extra | dsa/dp-grids | Least starting oil to cross a cave of costs and refills | DP from the far corner | time O(rows · cols), space O(cols)
two-gatherers | Grid DP | 3 | extra | dsa/dp-grids | Two mushroom pickers cross the same wood, each patch counted once | two walkers in one state | time O(n³), space O(n²)

### Knapsack (4)

equal-halves | Knapsack | 2 | core | dsa/knapsack | Split luggage into two equal loads | subset sum | time O(n · S), space O(S) | have
festival-budget | Knapsack | 2 | core | dsa/knapsack | Most enjoyment from stalls within a budget | 0/1 knapsack | time O(n · B), space O(B)
ways-to-pay | Knapsack | 2 | core | dsa/knapsack | Count different coin mixes for a price | unbounded counting | time O(n · A), space O(A)
heavy-cargo-halves | Knapsack | 3 | extra | dsa/knapsack | Balance 36 very heavy containers as closely as possible | meet in the middle | time O(2^(n/2) · n), space O(2^(n/2))

### String DP (4)

shared-melody | String DP | 2 | core | dsa/dp-strings | Longest tune two birds share in order, gaps allowed | common subsequence | time O(nm), space O(min(n, m))
typo-distance | String DP | 2 | core | dsa/dp-strings | Fewest edits to turn one place name into another | edit distance | time O(nm), space O(min(n, m))
longest-mirror | String DP | 2 | core | dsa/dp-strings | Longest palindromic stretch of a banner | expand around centres | time O(n²), space O(1) | have
wildcard-filing | String DP | 3 | core | dsa/dp-strings | Does a file name fit a pattern with . and * | pattern DP | time O(nm), space O(nm)

### Interval and state DP (5)

rest-day-trader | Interval and state DP | 2 | core | dsa/dp-states | Best profit trading a crate with a day off after each sale | state machine | time O(n), space O(1)
quiet-orchard-tree | Interval and state DP | 2 | extra | dsa/dp-states | Harvest a branching orchard without taking joined trees | tree DP pairs | time O(n), space O(h)
ends-of-the-table | Interval and state DP | 2 | core | dsa/dp-states | Two players take cards from either end; best margin | game interval DP | time O(n²), space O(n)
rod-cut-marks | Interval and state DP | 3 | core | dsa/dp-states | Cheapest order to saw a beam at marked points | interval DP | time O(m³), space O(m²)
courier-every-door | Interval and state DP | 3 | core | dsa/dp-states | Shortest round visiting every one of 15 doors | bitmask DP | time O(2ⁿ · n²), space O(2ⁿ · n)

### Greedy (5)

boat-pairs | Greedy | 1 | core | dsa/greedy-intervals | Fewest two-seat canoes within a weight limit | sort and pair ends | time O(n log n), space O(1)
hop-to-the-end | Greedy | 2 | core | dsa/greedy-intervals | Fewest hops across stepping stones | farthest reach | time O(n), space O(1) | have
round-trip-fuel | Greedy | 2 | extra | dsa/greedy-intervals | Where to start a loop of charging posts | restart when the total goes negative | time O(n), space O(1) | have
best-stretch | Greedy | 2 | core | dsa/greedy-intervals | Most profitable run of consecutive days, losses included | Kadane | time O(n), space O(1)
deadline-bench | Greedy | 3 | core | dsa/greedy-intervals | Most repairs finished by their deadlines on one bench | sort by deadline, drop the longest with a heap | time O(n log n), space O(n)

### Intervals (6)

telescope-bookings | Intervals | 1 | core | dsa/greedy-intervals | Can one person attend all their telescope slots | sort by start | time O(n log n), space O(1)
merge-watering | Intervals | 2 | core | dsa/greedy-intervals | Merge overlapping sprinkler run times | sort and extend | time O(n log n), space O(n)
squeeze-in | Intervals | 2 | core | dsa/greedy-intervals | Insert a booking into a sorted diary | three-phase sweep | time O(n), space O(n) | have
most-shows | Intervals | 2 | core | dsa/greedy-intervals | Most puppet shows one can watch whole | sort by end | time O(n log n), space O(1)
dock-berths | Intervals | 2 | core | dsa/greedy-intervals | Fewest berths so no boat waits | sweep of arrivals and departures | time O(n log n), space O(n)
awning-poles | Intervals | 3 | extra | dsa/greedy-intervals | Fewest vertical poles that pierce every awning span | sort by end | time O(n log n), space O(1)

### Bits (5)

odd-one-out | Bits | 1 | core | dsa/bits | The single unpaired glove | xor | time O(n), space O(1) | have
count-the-ones | Bits | 1 | core | dsa/bits | Lit lamps for each number on a binary clock | DP on i >> 1 | time O(n), space O(1) | have
missing-ticket | Bits | 1 | core | dsa/bits | One ticket stub from 0 to n is missing | xor with indices | time O(n), space O(1)
two-odd-gloves | Bits | 2 | core | dsa/bits | Two gloves lack partners; find both | split by a differing bit | time O(n), space O(1)
menu-without-clash | Bits | 3 | extra | dsa/bits | Largest potluck with no pair sharing an ingredient letter | bitmask of letters | time O(n² + total letters), space O(n)

### Maths and geometry (6)

tile-the-floor | Maths and geometry | 1 | core | dsa/maths-geometry | Largest square tile that covers a hall exactly | gcd | time O(log n), space O(1)
prime-lockers | Maths and geometry | 1 | core | dsa/maths-geometry | How many locker numbers below n are prime | sieve | time O(n log log n), space O(n)
turn-the-photo | Maths and geometry | 2 | core | dsa/maths-geometry | Rotate a square mosaic in place | transpose and reverse | time O(n²), space O(1) | have
spiral-walk | Maths and geometry | 2 | core | dsa/maths-geometry | Visit a garden grid in a spiral | shrinking bounds | time O(rows · cols), space O(1) | have
blank-the-lines | Maths and geometry | 2 | extra | dsa/maths-geometry | A broken sensor blanks its whole row and column, in place | first row and column as flags | time O(rows · cols), space O(1)
aligned-buoys | Maths and geometry | 3 | extra | dsa/maths-geometry | Most buoys lying on one straight line | reduced slopes per point | time O(n²), space O(n)

### String matching (2)

find-the-motif | String matching | 2 | core | dsa/string-matching | Every place a birdsong motif starts in a long recording | prefix function | time O(n + m), space O(m)
longest-echo | String matching | 3 | extra | dsa/string-matching | Longest phrase that occurs twice in a chant | binary search with rolling hash | time O(n log n) expected, space O(n)

### Design (3)

tap-limiter | Design | 1 | core | dsa/design | A water tap allows only so many uses per minute | queue of timestamps | time amortised O(1), space O(limit)
swap-bag | Design | 2 | core | dsa/design | A raffle drum supports add, remove and fair draw in constant time | array plus position map | time O(1) average, space O(n)
recent-cache | Design | 3 | core | dsa/design | A small shelf that throws out the item unused longest | hash map plus doubly linked list | time O(1), space O(size) | have

### Range queries (3)

tide-gauge-sums | Range queries | 2 | core | dsa/range-trees | Rainfall gauges change and range totals are asked | Fenwick tree | time O(log n), space O(n)
later-but-smaller | Range queries | 3 | core | dsa/range-trees | For each parcel, how many later ones are lighter | Fenwick over compressed values | time O(n log n), space O(n)
hall-bookings-peak | Range queries | 3 | extra | dsa/range-trees | Add groups over day ranges and ask the busiest day in a range | lazy segment tree | time O(log n), space O(n)

## Changes to existing problems

Edit only the front matter (and add the new pattern names to any pattern filter, which is built from the files). Saved progress is keyed by slug and is unaffected.

- `product-without-me`: lesson dsa/sliding-window -> dsa/prefix-sums; pattern Prefix -> Prefix sums
- `window-peaks`: lesson dsa/stack -> dsa/monotonic-stack; pattern Sliding window -> Monotonic stack and queue; core no -> yes
- `biggest-poster`: lesson dsa/stack -> dsa/monotonic-stack; pattern Stack -> Monotonic stack and queue; core no -> yes
- `drop-from-end`: lesson dsa/linked-lists -> dsa/fast-slow
- `fold-the-chain`: lesson dsa/linked-lists -> dsa/fast-slow; core no -> yes
- `split-the-load`: lesson dsa/binary-search -> dsa/search-the-answer; level 3 -> 2; core no -> yes
- `safe-queens`: core no -> yes
- `floor-by-floor`: lesson dsa/graphs -> dsa/trees
- `kth-in-tree`: lesson dsa/trees -> dsa/search-trees; pattern Trees -> Search trees
- `word-tree`: lesson dsa/trees -> dsa/tries; core no -> yes
- `spreading-rust`: lesson dsa/graphs -> dsa/bfs; pattern Graphs -> Breadth-first search
- `one-letter-steps`: lesson dsa/graphs -> dsa/bfs; pattern Graphs -> Breadth-first search; core no -> yes
- `extra-cable`: lesson dsa/ordering-routes -> dsa/union-find
- `signal-reach`: lesson dsa/ordering-routes -> dsa/shortest-paths; pattern Graphs -> Shortest paths
- `robot-corridor`: lesson dsa/dynamic-programming -> dsa/dp-grids; pattern Dynamic programming -> Grid DP
- `equal-halves`: lesson dsa/dynamic-programming -> dsa/knapsack; pattern Dynamic programming -> Knapsack
- `longest-mirror`: lesson dsa/dynamic-programming -> dsa/dp-strings; pattern Dynamic programming -> String DP
- `squeeze-in`: core no -> yes
- `odd-one-out`: lesson dsa/big-o -> dsa/bits
- `count-the-ones`: lesson dsa/dynamic-programming -> dsa/bits; core no -> yes
- `turn-the-photo`: lesson dsa/big-o -> dsa/maths-geometry; pattern Matrix -> Maths and geometry; core no -> yes
- `spiral-walk`: lesson dsa/big-o -> dsa/maths-geometry; pattern Matrix -> Maths and geometry; core no -> yes
- `recent-cache`: lesson dsa/linked-lists -> dsa/design; pattern Linked list -> Design

Smaller fix: `extra-cable` says α is never above 5; cp-algorithms says at most 4 for practical sizes (https://cp-algorithms.com/data_structures/disjoint_set_union.html). Both bounds are true, so it is optional.
