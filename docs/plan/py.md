# Python

**For:** anyone, including people who have never written a line of code. Needs nothing.
**By the end:** write programs from a blank page; predict what any line does by following rules; read a traceback and fix the cause; choose a list, dict, set, tuple or class and say what it costs; test, organise and explain a small system.
**What was wrong:** (1) `names` starts with assignment and never says what a program, a value or a type is, or how to run one or read an error. (2) `text-and-numbers` shows `+`, `//`, f-strings and floats as tricks, with no precedence, conversion or method rules. (3) `decisions` has no lesson on booleans or comparisons, and `loops` packs `for`, `while`, `range`, `break` into one page. (4) `functions` skips scope; there is nothing on strings, tuples, sorting, files, modules, testing, decorators, recursion, complexity or async. (5) `comprehensions` introduces generators without ever explaining iteration. (6) About 600 words per lesson: rules are stated as one-liners.
**Compared with:** [Python 3.15 tutorial][tut] (adds modules, files, packages, class scopes, floats); [CS50P][cs50] (unit tests, file I/O, libraries, regex); [MIT 6.100L][mit] (floats and approximation, aliasing, recursion, testing and debugging, big O, sorting); [Python for Everybody][py4e] (starts with "why program", strings, files, databases).

Versions checked on 25 December 2026: newest Python is 3.15 ([what's new][w315], released 9 October 2026). The browser runs Python 3.14.2 (Pyodide). Teach 3.14 behaviour; mention 3.15 only as "newer" (lazy imports, `frozendict`, UTF-8 as default file encoding).

## Units
1. First steps | What a program is, values, numbers and text | first-program, names, numbers, text-and-numbers, strings
2. Choosing and repeating | True and false, branches, loops | booleans, decisions, loops, while-loops
3. Functions | Your own verbs, where names live, functions that call themselves | functions, scope, recursion
4. Collections | Hold many things, share them safely, order and look up | lists, mutability, sorting, dicts, comprehensions
5. Programs that hold up | Errors, files, modules, tests | errors, files, modules, testing
6. Your own types | Classes, behaviour, design, hints | classes, special-methods, composition, typing
7. Going further | Laziness, wrapping, toolbox, cost, waiting, a database | iterators, decorators, toolbox, complexity, async, tiny-database

## Lessons

### 01 first-program (new) Your first program
- **Goal:** run a program and fix it when Python complains.
- **Needs:** nothing.
- **Teach:** a program is a text file of instructions; the interpreter reads the whole file, then runs it top to bottom, one statement at a time. `print(...)` shows text; `print` is a function, parentheses call it, commas separate arguments and print puts one space between them. Text needs matching quotes; without quotes Python reads a name. `#` starts a comment. Spaces at the start of a line matter. Two kinds of failure: a syntax error is found before any line runs (so nothing prints); a runtime error stops at that line, after earlier output. A traceback is read from the bottom: error type and message last, file and line above.
- **Why it's like this:** `print` became an ordinary function in Python 3 so it behaves like other functions and can be replaced or given options ([PEP 3105][pep3105]). Indentation groups code so that what the reader sees is what runs ([design FAQ][dfaq]).
- **Walk through:** three prints with a `NameError` on line 2 (line 1 prints); the same with a missing quote on line 3 (nothing prints).
- **People get wrong:** "the computer guesses what I meant"; reading the traceback from the top; thinking the quotes are part of the text.
- **Practise:** predict two prints; quiz which failure prints nothing; order lines; fill a missing quote and bracket; spot the line that crashes; code: print a three-line receipt exactly (check with `out()`).
- **Sources:** [tutorial introduction][t-intro], [errors tutorial][t-err]

### 02 names (rewrite) Values, names and types
- **Goal:** predict what every name refers to after a run of assignments.
- **Needs:** first-program.
- **Teach:** a value is a piece of data and always has a type (`int`, `float`, `str`, `bool`, `None`); `type(x)` shows it. A name refers to a value. `name = expression`: work out the right side completely, then bind the left name. `b = a` binds `b` to the same value; rebinding `a` later does not touch `b`. Names have no fixed type. Name rules: letters, digits, underscore, not starting with a digit, case sensitive, not a keyword; `snake_case` by convention. `x += 1` means compute then rebind (for numbers and text). `a, b = b, a`: the whole right side first. Using an unbound name is `NameError`. Don't name things `list`, `str`, `sum`: you hide the built-in.
- **Why it's like this:** one rule ("names refer to objects") covers numbers, lists and functions alike ([execution model][exec]); types live on values so code works on anything that supports the operation.
- **Walk through:** `price=100; total=price; price=80` as a two-column table of names and values; a swap without and with a spare name.
- **People get wrong:** `=` is an equation; `total = price` stays linked; a name has a type for ever.
- **Practise:** predict; sort values into types; order lines into a working sum; code: swap two names; code: rotate three names with one line; hard: predict after six interleaved assignments and a `+=`.
- **Sources:** [execution model][exec], [tutorial introduction][t-intro]

### 03 numbers (new) Numbers and how expressions are worked out
- **Goal:** work out any arithmetic expression in the order Python does, and explain why 0.1 + 0.2 is not 0.3.
- **Needs:** names.
- **Teach:** `int` has unlimited size; `float` is 64-bit binary with 53 bits of precision. Operators, tightest first: `**`, then unary `-`, then `* / // %`, then `+ -`. Same level goes left to right, except `**` which goes right to left (`2**3**2` is 512; `-2**2` is -4). Parentheses win. Operands are evaluated left to right. Mixing int and float converts to float. `/` always gives a float. `//` rounds down (towards minus infinity); `%` takes the sign of the divisor, so `a == (a//b)*b + a%b`. Division by zero raises. `round(x, n)` sends exact ties to the even neighbour. 0.1 is stored as the nearest binary fraction; compare with `math.isclose`, use integer paise or `decimal.Decimal("0.1")` for money.
- **Why it's like this:** `/` used to floor for ints, which silently broke formulas when an int arrived where a float was expected, so Python 3 split `/` and `//` ([PEP 238][pep238]). Flooring keeps the remainder non-negative for positive divisors, which clocks and indexes need ([programming FAQ][pfaq]). Floats come from the hardware standard, not from Python ([floating point][fp]).
- **Walk through:** `2 + 3 * 4 ** 2 // 5` reduced step by step; `-7//2` and `-7%2` on a number line; `0.1+0.2` with the long stored digits from `Decimal(0.1)`.
- **People get wrong:** strictly left to right; `//` cuts towards zero; `round` fixes comparisons; floats are "buggy".
- **Practise:** predict precedence; predict negative division; fill operators to hit a target; code: seconds to h, m, s; code: split a bill in paise so parts add up exactly; hard: day of week `n` days from today for negative `n`.
- **Sources:** [expressions][expr], [built-in types][types], [floating point][fp], [PEP 238][pep238]

### 04 text-and-numbers (rewrite) Text, f-strings and conversion
- **Goal:** build text from values and turn text back into numbers safely.
- **Needs:** numbers.
- **Teach:** `str` literals: single, double, triple quotes; `\n`, `\t`, `\\`. `+` joins two strings; `str * int` repeats. `+` needs two numbers or two sequences of the same type: `"5" + 3` is `TypeError`, Python never guesses (contrast JavaScript). `int()`, `float()`, `str()` convert explicitly: `int(" 42 ")` works, `int("3.5")` raises `ValueError`, `int(3.9)` cuts to 3 and `int(-3.9)` to -3. f-strings evaluate `{expression}` at run time; format spec after `:` (`.2f`, `,`, `>8`, `05d`, `.1%`); `{x=}` shows name and value; `{{` is a literal brace. `input(prompt)` waits for a line and always returns `str`, so convert it. The browser has no keyboard input: show `input` in a fence, practise with a variable holding the typed text.
- **Why it's like this:** refusing to mix types avoids silent wrong answers; f-strings replaced `%` and `.format`, which were long-winded and had traps such as `'%s' % value` failing on tuples ([PEP 498][pep498]).
- **Walk through:** `"5" + str(3)` against `int("5") + 3`; a price line built with two format specs.
- **People get wrong:** input gives numbers; `int()` rounds; forgetting the `f`; `"10" * 2` is 20.
- **Practise:** predict `"2"*3 + "1"`; quiz which conversion raises; fill format specs; code: `clock(seconds)`; code: parse `"3 x 45.50"` with `split` shown in the prompt and return a formatted total; hard: an aligned three-column receipt.
- **Sources:** [built-in types][types], [PEP 498][pep498], [input and output][t-io]

### 05 strings (new) Working inside text
- **Goal:** take text apart and rebuild it with indexes, slices and methods.
- **Needs:** text-and-numbers.
- **Teach:** a string is a sequence of Unicode code points; `len`, `s[0]`, `s[-1]`, `s[a:b:step]` (stop excluded; slicing past the end is fine, indexing past it is `IndexError`). `in` tests substrings. Immutable: every method returns a new string, so keep the result. `strip` (removes a set of characters from the ends, not a prefix; use `removeprefix`), `lower`/`casefold`, `split()` (runs of whitespace) against `split(",")` (keeps empties), `sep.join(list)`, `replace`, `find` (-1) against `index` (raises), `startswith`, `isdigit`, `count`. Comparison is by code point: `"Z" < "a"`, `"10" < "9"`. `ord`, `chr`. One visible character can be several code points. `bytes` come from `encode`. Method calls chain left to right. Checkpoint: the unit comes together.
- **Why it's like this:** immutable text can be shared and used as a dict key; `join` belongs to the separator so it works with any iterable ([design FAQ][dfaq]).
- **Walk through:** `" Ann, Lee ".strip().lower().split(", ")` one call at a time.
- **People get wrong:** `s.upper()` changes `s`; `strip("abc")` removes the word; `join` fails on numbers (convert first).
- **Practise:** predict slices; spot the discarded result; fill split and join; code: initials; code: clean a phone number; hard: Caesar shift that keeps case and punctuation.
- **Sources:** [built-in types][types], [Unicode HOWTO][uni]

### 06 booleans (new) True, false and comparisons
- **Goal:** evaluate any condition and say what `and` and `or` hand back.
- **Needs:** numbers, strings.
- **Teach:** `== != < <= > >=`, `in`, `not in`, `is`. Comparisons bind looser than arithmetic and tighter than `not`, then `and`, then `or`; `not a == b` is `not (a == b)`. Chains: `a < b < c` means `a < b and b < c` with `b` evaluated once. Different number types compare by value (`1 == 1.0`); `1 == "1"` is `False`; `1 < "1"` raises. Falsy: `False`, `None`, zero, empty text and empty collections; all else truthy. `and` returns the left value if falsy, else the right; `or` returns the left if truthy, else the right; the unused side is never evaluated. `not` always returns a bool. `==` compares value, `is` compares identity; use `is` only for `None` and other single objects. `bool` is a subtype of `int`.
- **Why it's like this:** short-circuiting lets the left side guard the right (`n != 0 and total/n`); returning operands gives defaults like `name or "guest"` ([expressions][expr]); `bool` arrived late and subclasses `int` so old code using 0 and 1 kept working ([PEP 285][pep285]).
- **Walk through:** `0 or "" or "x"`; `x == "a" or "b"` expanded.
- **People get wrong:** `x == "a" or "b"`; `is` for numbers; `and` returns a bool.
- **Practise:** predict chains; sort values truthy/falsy; predict `or` results; spot the always-true test; code: `can_ride(age, height, with_adult)`; hard: leap year in one expression.
- **Sources:** [expressions][expr], [truth testing][types], [PEP 285][pep285]

### 07 decisions (deepen) if, elif and else
- **Goal:** write branches where every input lands where you meant.
- **Needs:** booleans.
- **Teach:** `if`, any number of `elif`, optional `else`; conditions are tested top to bottom and only the first true block runs. Colon and indentation (4 spaces) define the block; blocks nest. Separate `if`s are all checked. Order strictest first. Boundaries: test the edge and one each side. Guard clauses flatten nesting. `x if cond else y` is an expression. `pass` fills an empty block. `match` (3.10+) for matching shapes and literals; `case _` is the default; a bare name in a case captures, it does not compare.
- **Why it's like this:** `elif` avoids deeper and deeper indentation; Python had no `switch` for decades because `if` chains and dicts covered it, and got `match` for structural patterns ([design FAQ][dfaq]).
- **Walk through:** `temp = 35` through a badly ordered chain; a three-level nest rewritten with guards.
- **People get wrong:** several branches run; `=` in a condition (syntax error); `match` case with a variable name.
- **Practise:** predict order; spot the dead branch; fill a conditional expression; code: ticket price with edges; code: grade with validation; hard: rock, paper, scissors in as few branches as possible.
- **Sources:** [compound statements][compound], [control flow][t-flow]

### 08 loops (rewrite) for and range
- **Goal:** repeat work over a sequence and build an answer as you go.
- **Needs:** decisions, strings.
- **Teach:** `for item in iterable:` binds each item in turn; the loop name survives after the loop. `range(stop)`, `range(start, stop, step)`: stop excluded, count is `stop - start` for step 1, negative step counts down, empty range runs zero times. Loop over values, not indexes; `enumerate(x, start=1)` for positions; `zip(a, b)` walks in step and stops at the shortest (`strict=True` to raise). Accumulator shapes: sum, count, maximum, build a string. Nested loops: the inner runs fully for each outer step. Lists appear only as literals here.
- **Why it's like this:** half-open ranges make lengths subtract cleanly and adjacent ranges join with no gap; `for` asks the object for its items, so one loop works on text, files and your own types ([PEP 234][pep234]).
- **Walk through:** a running maximum traced as a table; a 3 by 4 nested loop counted.
- **People get wrong:** `range(5)` includes 5; starting a maximum at 0 with negatives; changing the loop name changes the next item.
- **Practise:** predict ranges; fill start/stop/step; code: sum of multiples; code: longest streak; code: print a triangle; hard: all pairs that add to a target, without repeats. Offer "Step through".
- **Sources:** [control flow][t-flow], [PEP 234][pep234]

### 09 while-loops (new) while, break and continue
- **Goal:** repeat until something changes, and prove the loop ends.
- **Needs:** loops.
- **Teach:** `while cond:` tests before each round; zero rounds possible. A loop ends only if the body moves the condition towards false. `break` leaves the nearest loop, `continue` jumps to the next test. A loop `else` runs when the loop ends without `break`. `while True` with `break` for run-at-least-once. Choose `for` when you know the items, `while` when you do not. Invariant: say what is true before every round. Checkpoint: guessing by halving.
- **Why it's like this:** loop `else` is paired with `break` for searches; its name confuses many, so read it as "no break" ([control flow][t-flow]). No `do while`.
- **Walk through:** halving 20 to 1 (4 steps); Collatz from 6; a search with `else`.
- **People get wrong:** off by one in `<=`; `continue` before the update loops for ever; `break` leaves all loops.
- **Practise:** predict; spot the endless loop; order a countdown; code: digits of a number with `%` and `//`; code: first prime above n; hard: binary guessing game driven by a `reply(guess)` function, at most 10 guesses for 1 to 1000.
- **Sources:** [control flow][t-flow], [compound statements][compound]

### 10 functions (deepen) Functions
- **Goal:** design a function with clear inputs and a returned result.
- **Needs:** loops.
- **Teach:** `def` creates a function object and binds a name; the body runs only on a call, which needs `()`. Parameters are new names bound to the arguments (same object, no copy). `return` ends the call; without it the result is `None`. Positional then keyword arguments; defaults; `*args` collects a tuple, `**kwargs` a dict; `*` in the signature forces keywords, `/` forces positions. A default is evaluated once, when `def` runs: use `None` for mutable defaults. Return several values as a tuple. Docstring. Define before the call runs.
- **Why it's like this:** evaluating defaults once is cheap and predictable but shares mutable ones ([programming FAQ][pfaq], [control flow][t-flow]). Keyword-only arguments keep call sites readable.
- **Walk through:** `result = double(4)` with print against return; the shared basket over two calls.
- **People get wrong:** print equals return; code after `return` runs; defaults are fresh each call; `f` against `f()`.
- **Practise:** predict `None`; fill parameters; code: `area` with a default; code: fix the shared basket; code: `describe(*items, sep=", ")`; hard: split a program into three functions that pass tests separately.
- **Sources:** [control flow][t-flow], [programming FAQ][pfaq], [compound statements][compound]

### 11 scope (new) Where names live, and functions as values
- **Goal:** say which variable each name means, and pass functions around.
- **Needs:** functions.
- **Teach:** lookup order: local, enclosing function, module global, built-in. A name assigned anywhere in a function is local for the whole body, so reading it earlier raises `UnboundLocalError`. `global` and `nonlocal` rebind outer names; mutating an outer list needs neither. Functions are values: store, pass, return them. `lambda args: expression` is a small unnamed function. A closure keeps access to the enclosing variable (not a snapshot): looked up when called, so lambdas made in a loop all see the last value; fix with a default `lambda i=i: i`.
- **Why it's like this:** nested functions originally could not see enclosing names; lexical scoping was added so they could ([PEP 227][pep227]), and `nonlocal` later allowed rebinding ([PEP 3104][pep3104]). Requiring a declaration to rebind stops accidental changes to outer state.
- **Walk through:** `x += 1` inside a function, decided at compile time; a counter made by a closure; `[f() for f in fs]` giving `[2, 2, 2]`.
- **People get wrong:** assignment inside changes the outer name; closures copy values.
- **Practise:** predict shadowing; spot the `UnboundLocalError`; code: `apply_twice`; code: `make_counter`; code: fix the loop lambdas; hard: `compose(*fns)`.
- **Sources:** [execution model][exec], [PEP 227][pep227], [PEP 3104][pep3104], [programming FAQ][pfaq]

### 12 recursion (new) Functions that call themselves
- **Goal:** solve nested and divide-and-conquer problems with a base case and a smaller step.
- **Needs:** scope; lists as literals with `len` and slicing from strings.
- **Teach:** each call gets its own locals on a call stack; returns unwind in reverse. Every path needs a base case and each call must get closer. Trust the smaller answer, then combine. Code before the call runs on the way down, code after on the way up. CPython's default limit is about 1000 frames (`RecursionError`); Python does not remove tail calls, so deep linear work should be a loop. Repeated subproblems explode (naive Fibonacci): remember results in a dict (shown lightly, returns in `decorators`). Nested lists: recurse when `isinstance(x, list)`. Checkpoint for functions.
- **Why it's like this:** the limit turns runaway recursion into a catchable error instead of a crashed interpreter.
- **Walk through:** `factorial(4)` stack drawn down and up; `fib(5)` call tree counted.
- **People get wrong:** missing `return` before the recursive call; base case never reached; thinking calls share variables.
- **Practise:** predict print-before and print-after; spot the missing return; code: digit sum; code: reverse a string; code: flatten any depth; hard: all subsets of a list.
- **Sources:** [execution model][exec], [MIT 6.100L][mit]

### 13 lists (deepen) Lists, tuples and slices
- **Goal:** read, change and slice sequences without off-by-one errors.
- **Needs:** loops, functions.
- **Teach:** list: ordered, mutable, any types. Index, negative index, slice (copy), slice assignment, `del`. `append`, `extend`, `insert`, `pop`, `remove` (first match, raises), `index`, `count`, `in`, `len`, `min`, `max`, `sum`. Methods that change return `None`. Tuple: immutable, written with commas (`(1,)`); unpacking, `a, *rest = xs`. Use a list for many alike things, a tuple for one record. A tuple can hold a mutable list. Lists compare item by item. Cost: index and append cheap, insert or pop at the front shifts everything.
- **Why it's like this:** lists are arrays of references; two types separate "collection that changes" from "fixed record that can be a key" ([design FAQ][dfaq]).
- **Walk through:** the gaps-between-items picture for `xs[1:3]`; `append` against `+` against `extend("ab")`.
- **People get wrong:** `xs = xs.append(1)`; `(1)` is a tuple; removing while looping skips items.
- **Practise:** predict slices; spot the lost list; fill unpacking; code: rotate by k (empty and large k); code: second largest distinct; hard: merge two sorted lists without `sort`.
- **Sources:** [data structures][t-data], [built-in types][types]

### 14 mutability (deepen) Shared or separate
- **Goal:** tell when two names share one object and copy exactly as deep as needed.
- **Needs:** lists, functions.
- **Teach:** every object has identity, type, value. Mutable: list, dict, set, most objects. Immutable: int, float, str, bool, tuple, `None`. Ask of each line: does it change an object or rebind a name? `x.append`, `x[i] =`, `x += [..]` change in place; `x = x + [..]` builds a new one. Arguments are the same object. `[[0]*3]*2` repeats one inner list. Shallow copy: `xs[:]`, `list(xs)`, `.copy()`, `{**d}`; deep: `copy.deepcopy`. `t[0] += ["x"]` on a tuple both mutates and raises.
- **Why it's like this:** passing references is cheap and lets functions work on large data; `+=` asks the object to change itself if it can, then rebinds ([programming FAQ][pfaq]).
- **Walk through:** `b = a; b.append(3)` against `b = b + [3]` with arrows; the grid.
- **People get wrong:** "functions get copies"; shallow copy is enough for nested data; `+=` and `= +` are the same.
- **Practise:** predict pairs; spot the aliasing; sort operations into change or rebind; code: non-destructive discount; code: build an independent grid; hard: write `deep_copy` for nested lists and dicts recursively.
- **Sources:** [data model][dm], [programming FAQ][pfaq]

### 15 sorting (new) Sorting with keys
- **Goal:** order records by any rule, including several at once.
- **Needs:** lists, scope (lambda).
- **Teach:** `sorted(iterable)` returns a new list; `list.sort()` sorts in place and returns `None`. Tuples compare element by element, stopping at the first difference. `key=` is called once per item; `reverse=True`. Several criteria: return a tuple, negate numbers for descending, or sort twice (least important first) because the sort is stable. `min`/`max` take `key`. Mixed types raise. `str.casefold` for case-blind order. Cost n log n; already sorted input is faster.
- **Why it's like this:** key functions replaced comparison functions because each key is computed once; stability lets sorts stack ([sorting how-to][sorth]).
- **Walk through:** sort players by score down then name, showing each computed key; the two-pass version.
- **People get wrong:** thinking `reverse=True` also reverses ties (equal items keep their original order); `key=f()`; assigning the result of `.sort()`.
- **Practise:** predict; fill the key; order a two-pass sort; code: leaderboard; code: sort versions `"1.10"` after `"1.9"`; hard: top k words with ties alphabetical.
- **Sources:** [sorting how-to][sorth], [time complexity][tc]

### 16 dicts (deepen) Dictionaries and sets
- **Goal:** look up, count, group and deduplicate in one pass.
- **Needs:** mutability, sorting.
- **Teach:** `d[k]` raises `KeyError`, `get(k, default)` does not, `in` tests keys, assignment adds or replaces, `del`, `pop`. Iterate keys, `.values()`, `.items()`; insertion order is kept; don't change size while iterating. `setdefault`, `|` to merge. Keys and set members must be hashable and their hash must not change: no lists or dicts; tuples of hashables are fine. `1`, `1.0` and `True` are the same key. Sets: `set()` not `{}`, `add`, `discard`, `& | - ^`, `<=`; no order (don't predict printed string sets). Lookup is O(1) on average, O(n) worst case.
- **Why it's like this:** hashing jumps to the right slot instead of scanning; a key that changed would be filed in the wrong place ([data model][dm]).
- **Walk through:** counting words round by round; why 100,000 lookups in a list may cost 10 billion comparisons.
- **People get wrong:** `{}` is a set; `in` searches values; dicts are unordered.
- **Practise:** `@sim hashmap`; predict `{True:'a', 1:'b'}`; code: count words; code: group by first letter; code: two-sum in one pass; hard: group anagrams.
- **Sources:** [data structures][t-data], [time complexity][tc], [data model][dm]

### 17 comprehensions (deepen) Comprehensions
- **Goal:** build a list, set or dict from another in one readable expression.
- **Needs:** dicts.
- **Teach:** `[expr for x in xs if cond]` reads: loop, filter, then expression. `{}` for sets and `{k: v ...}` for dicts. Several `for`s nest left to right as written loops would. A trailing `if` filters; `a if c else b` before `for` chooses a value. The loop name stays inside the comprehension. Nested comprehension builds grids. `any`, `all`, `sum`, `max` take a generator expression without building a list and `any`/`all` stop early. If it needs side effects or two conditions and two loops, write a loop. Move generators to `iterators`. Checkpoint for collections.
- **Why it's like this:** a shorter form for the append loop and for `map`/`filter` ([PEP 202][pep202]).
- **Walk through:** one comprehension unfolded into the loop and back.
- **People get wrong:** order of two `for`s; `if/else` placement; using one just to print.
- **Practise:** predict; order clauses; fill a dict comprehension; code: clean emails; code: transpose a grid; hard: invert a dict of lists (student to courses into course to students).
- **Sources:** [data structures][t-data], [PEP 202][pep202]

### 18 errors (deepen) Errors and exceptions
- **Goal:** read a traceback, catch what you can handle and raise clear errors.
- **Needs:** functions, dicts.
- **Teach:** traceback from the bottom; common types: `NameError`, `TypeError`, `ValueError`, `KeyError`, `IndexError`, `AttributeError`, `ZeroDivisionError`, `FileNotFoundError`. `try`/`except Type as e`/`else` (no error)/`finally` (always). Matching follows the class hierarchy, first match wins, so specific first. Unhandled errors climb the call stack. Never bare `except`. Keep `try` small. `raise`, `raise ... from e`, own classes from `Exception`. `assert` is for programmer mistakes and can be switched off. Debug method: reproduce, shrink, print or step through, fix one thing. Exception groups and `except*` (3.11) in passing.
- **Why it's like this:** exceptions keep the normal path clear and cannot be ignored silently; asking forgiveness avoids gaps between check and use.
- **Walk through:** a three-frame traceback; flow order of try, except, else, finally.
- **People get wrong:** wrapping whole programs; `except: pass`; thinking `finally` only runs on errors.
- **Practise:** predict flow; sort errors to causes; code: parse survey ages; code: `withdraw` with a custom error; spot the swallow; hard: retry a flaky function three times, then re-raise with the cause.
- **Sources:** [errors tutorial][t-err], [exceptions][exc]

### 19 files (new) Files, encodings and JSON
- **Goal:** save data and read it back without losing or corrupting it.
- **Needs:** errors, strings.
- **Teach:** `open(path, mode, encoding="utf-8")`; modes `r w a x`, `b`; `w` empties the file at once. `with` closes even on error. `read`, iterate lines (keeps `\n`), `write` (no newline added). `pathlib.Path`: `/`, `exists`, `read_text`. Text is code points, files are bytes: always name the encoding (3.14 default depends on the system; 3.15 makes it UTF-8). `csv` and `json` instead of splitting by hand; JSON turns tuples into lists and keys into strings. Never `pickle.load` or `eval` untrusted data; reject `..` in user-given names. The browser has a temporary in-memory disk: every exercise writes before it reads.
- **Why it's like this:** `with` packages `try/finally` so cleanup cannot be forgotten ([PEP 343][pep343]).
- **Walk through:** write, append, read line by line; a dict round-tripped through JSON changing types.
- **People get wrong:** `w` appends; lines have no newline; reading twice gives the text again (the position is at the end).
- **Practise:** predict `w` twice; fill the `with`; code: count lines containing a word; code: save and load scores as JSON; hard: sum a CSV with a quoted comma, skipping bad rows.
- **Sources:** [input and output][t-io], [PEP 343][pep343], [3.15 changes][w315]

### 20 modules (new) Modules, imports and the standard library
- **Goal:** split a program into files and use other people's safely.
- **Needs:** files.
- **Teach:** a module is a `.py` file. `import m`, `from m import a`, `as`. First import runs the file once and caches it in `sys.modules`. `__name__` is `"__main__"` when run directly, the module name when imported. Search order: built-ins, then `sys.path` (script folder first), so a file called `random.py` hides the real one. Packages are folders. Avoid `import *` and cycles. Third party code: virtual environment and `pip install` (shown in a fence, on your own machine); check names before installing. Browser exercises: write a module with `Path.write_text`, give it a unique name, then `importlib.invalidate_caches()` and import.
- **Why it's like this:** one cached copy means shared state and no repeated work; environments keep projects' versions apart.
- **Walk through:** importing a module that prints at top level, twice; the main guard.
- **People get wrong:** import copies code each time; shadowing a standard module; `from m import x` sees later rebinding in `m`.
- **Practise:** predict print order; spot the shadowing filename; order the main guard; quiz import forms; code: create a module and use it; hard: fix a two-module circular import.
- **Sources:** [modules tutorial][t-mod]

### 21 testing (new) Tests that catch you
- **Goal:** write tests that fail for the right reason before trusting code.
- **Needs:** modules, errors.
- **Teach:** `assert got == want, message`; test normal, edge (empty, one, boundary), and error cases. `unittest.TestCase`, `assertEqual`, `assertRaises`, `assertAlmostEqual`, `setUp`. In the browser run with `unittest.TextTestRunner().run(unittest.TestLoader().loadTestsFromTestCase(T))` (`unittest.main` finds no tests there). On your own machine: `python -m unittest`, and pytest as the common third-party choice. Arrange, act, assert. Pure functions are easiest to test; pass in the clock or random source. Checkpoint for this unit.
- **Why it's like this:** a test records a promise so later changes cannot break it unnoticed.
- **Walk through:** write a failing test for a bug, fix, rerun.
- **People get wrong:** passing tests prove correctness; testing how instead of what; one giant test.
- **Practise:** quiz which case is missing; spot a test that can never fail; code: write `check` cases that catch three given wrong `median`s (tests call the learner's `run_tests(fn)`); code: fix a buggy function from its tests; hard: test-first a password rule checker.
- **Sources:** [unittest][ut], [CS50P][cs50]

### 22 classes (deepen) Classes and objects
- **Goal:** bundle data with the rules that keep it valid.
- **Needs:** functions, mutability.
- **Teach:** `class` makes a new type; calling it creates an instance and runs `__init__(self, ...)`. `obj.method(a)` is `Class.method(obj, a)`. Instance attributes set on `self`; class attributes are shared, and a mutable one is a trap; assigning through an instance creates an instance attribute that hides the class one. `_name` is private by convention; `__name` is mangled. `@property` for computed or checked attributes. `@classmethod` for other constructors. Protect invariants in methods.
- **Why it's like this:** explicit `self` shows what is an instance variable and allows calling a base method directly ([design FAQ][dfaq]).
- **Walk through:** attribute lookup, instance then class; two counters.
- **People get wrong:** forgetting `self.`; lists on the class; `__init__` returns the object.
- **Practise:** predict shared against own; spot the class list; code: playlist that wraps; code: `Account` refusing overdraft with a property; hard: `Temperature` with two linked properties and a classmethod parser.
- **Sources:** [classes tutorial][t-class], [design FAQ][dfaq]

### 23 special-methods (new) Making objects behave like built-ins
- **Goal:** give a class printing, equality, ordering, length and iteration.
- **Needs:** classes, dicts.
- **Teach:** `__repr__` (for programmers) and `__str__`. `__eq__`: without it equality is identity; defining it sets `__hash__` to `None` unless you define one from the same fields, and those fields must not change. `__lt__` (sorting needs only it; `functools.total_ordering`). `__len__`, `__bool__`, `__getitem__`, `__contains__`, `__iter__`, `__add__`: `a + b` calls `a.__add__(b)`, and on `NotImplemented` tries `b.__radd__(a)`. `__enter__`/`__exit__`. Operators look methods up on the type.
- **Why it's like this:** one protocol lets `len`, `for`, `in`, `+` work on any type, including yours.
- **Walk through:** `p == q` before and after `__eq__`; `sum` of vectors needing `__radd__` or a start value.
- **People get wrong:** `==` compares fields by default; returning `False` rather than `NotImplemented` for foreign types; calling `__len__` directly.
- **Practise:** predict default equality; fill `__repr__`; code: `Money` with `+` and `==`; code: hashable `Point` usable in a set; hard: a `Deck` that supports `len`, indexing, slicing, `in` and `sorted`.
- **Sources:** [data model][dm], [functools][ftools]

### 24 composition (new) Inheritance or composition
- **Goal:** choose between extending a class and holding one.
- **Needs:** special-methods.
- **Teach:** `class Dog(Animal)` inherits attributes; override methods; `super().__init__()` continues up the chain. Lookup follows the method resolution order (`Cls.__mro__`), which matters with several parents. `isinstance` sees subclasses. Duck typing: any object with the method works. Inherit only when the child can stand in anywhere the parent is used and you want its whole interface; otherwise hold the object and delegate. Abstract base classes (`abc`) to require methods. Checkpoint for classes.
- **Why it's like this:** inheritance couples the child to the parent's internals; holding a part lets you swap it (tests pass a fake).
- **Walk through:** `Stack(list)` letting callers `insert` in the middle, against a stack that holds a list.
- **People get wrong:** inheritance is for reusing code; forgetting `super`; `isinstance` chains instead of polymorphism.
- **Practise:** predict method resolution; sort designs into is-a or has-a; spot the broken subclass; code: payment methods without type checks; code: rewrite an inherited stack as composed; hard: notifier with pluggable senders and a fake for tests.
- **Sources:** [classes tutorial][t-class], [data model][dm]

### 25 typing (new) Dataclasses and type hints
- **Goal:** describe data so readers and tools catch mistakes early.
- **Needs:** composition.
- **Teach:** hints: `def f(x: int) -> str`, `list[int]`, `dict[str, float]`, `int | None`. Python does not enforce them at run time; a checker (mypy, pyright) does, outside the browser. `TypedDict`, `Protocol` (structural), generics `def first[T](xs: list[T]) -> T` (3.12), `Enum`. `@dataclass` generates `__init__`, `__repr__`, `__eq__` from annotated fields; `frozen=True`, `order=True`, `field(default_factory=list)` (a bare `[]` default is refused). `__post_init__` validates.
- **Why it's like this:** hints target static analysis and editors and are optional by design ([PEP 484][pep484]); dataclasses remove the boilerplate of value-holding classes ([PEP 557][pep557]).
- **Walk through:** `double("ab")` runs despite `x: int`; a class before and after `@dataclass`.
- **People get wrong:** hints convert or check values; dataclasses are frozen by default.
- **Practise:** predict a mismatched call; fill annotations; spot the mutable default; code: `@dataclass` order with a total; code: frozen key in a dict; hard: model a library loan with `Enum` state and validated transitions.
- **Sources:** [dataclasses][dc], [typing][typing], [PEP 484][pep484], [PEP 557][pep557]

### 26 iterators (new) Iterators and generators
- **Goal:** process items one at a time, including endless streams.
- **Needs:** comprehensions, special-methods.
- **Teach:** iterable: `iter()` gives an iterator; iterator: `next()` gives items then raises `StopIteration`; `for` does exactly this. An iterator is used up once; `iter(it) is it`. A function containing `yield` returns a generator and runs nothing until `next`; each call runs to the next `yield` and freezes its locals. `return` ends it. `yield from`. Generator expressions. `zip`, `map`, `enumerate` are lazy. Pipelines use constant memory.
- **Why it's like this:** generators replaced callbacks or hand-kept state for producers that need to remember where they were ([PEP 255][pep255]); one iteration protocol serves all containers ([PEP 234][pep234]).
- **Walk through:** interleaved prints of a two-yield generator; a `for` loop rewritten with `iter`, `next`, `try`.
- **People get wrong:** calling the function runs it; a generator can be reused; `len` works on it.
- **Practise:** predict order; quiz second pass; fill `yield`; code: batches on endless input; code: a `Countdown` iterator class; hard: merge two endless sorted generators.
- **Sources:** [classes tutorial][t-class], [PEP 255][pep255], [PEP 234][pep234]

### 27 decorators (new) Decorators
- **Goal:** add behaviour around functions without editing them.
- **Needs:** scope, iterators, special-methods.
- **Teach:** `@d` above `def f` means `f = d(f)`, run at definition time. A wrapper takes `*args, **kwargs`, must return the result, and `functools.wraps` keeps name and docstring. Decorator with arguments: a function returning a decorator (three levels). Stacking applies bottom up. Built-ins: `property`, `classmethod`, `staticmethod`, `functools.cache` (arguments must be hashable; unbounded memory). Context managers through `contextlib.contextmanager`.
- **Why it's like this:** wrapping after the body hid an important fact far from the signature, so the syntax moved it above ([PEP 318][pep318]).
- **Walk through:** log decorator expanded to the plain assignment; stacked order with prints.
- **People get wrong:** wrapper forgets to return; decorator runs on every call; `@d` against `@d()`.
- **Practise:** predict definition-time print; spot the lost return; fill `wraps`; code: call counter; code: `retry(times)`; hard: write `memoize` and use it to make path counting on a grid fast.
- **Sources:** [PEP 318][pep318], [functools][ftools]

### 28 toolbox (new) The standard library's best tools
- **Goal:** pick a ready-made structure instead of writing a slow one.
- **Needs:** iterators, decorators, sorting.
- **Teach:** `collections.Counter` (`most_common`), `defaultdict` (reading a missing key inserts it), `deque` (cheap at both ends, `maxlen`); `itertools.count`, `chain`, `combinations`, `permutations`, `product`, `groupby` (only groups neighbours: sort first), `accumulate`; `heapq` (smallest at `h[0]`, push and pop O(log n); `_max` versions new in 3.14; tuples for priorities with a tie counter); `bisect` on sorted lists (search O(log n), `insort` still O(n)); `functools.cache`, `partial`, `reduce`. Also `datetime`, `re` in passing.
- **Why it's like this:** each replaces a common hand-rolled loop with a tested version.
- **Walk through:** top 3 with `Counter`, then with a heap; `groupby` on unsorted data.
- **People get wrong:** a heap is sorted; list `pop(0)` is cheap; `bisect` works on unsorted data.
- **Practise:** sort tasks to tools; predict `groupby`; code: moving average with `deque`; code: meeting rooms needed with `heapq`; hard: running median with two heaps.
- **Sources:** [data structures][t-data], [heapq][hq], [bisect][bis], [itertools][it], [collections][coll], [functools][ftools]

### 29 complexity (new) What operations cost
- **Goal:** estimate how running time grows and remove the worst part.
- **Needs:** toolbox, recursion.
- **Teach:** count steps as input grows; keep the biggest term. O(1), O(log n), O(n), O(n log n), O(n squared), O(2 to the n). List: index and append O(1) amortised, `insert`/`pop(0)`/`in` O(n), slice O(k). Dict and set: O(1) average, O(n) worst. Sort O(n log n). String `+=` in a loop can be quadratic: use `join`. Memory counts too. Sequential steps add, nested multiply, hidden loops (`in list` inside a loop) count. Measure with `time.perf_counter` or `timeit` after reasoning. Points to the Algorithms course for patterns.
- **Why it's like this:** big O ignores machine speed and constants to show what survives scale.
- **Walk through:** duplicate check three ways with step counts for n = 10,000.
- **People get wrong:** one line means one step; O(n) always beats O(n squared) on tiny input; dicts are always O(1).
- **Practise:** `@sim growth`; sort snippets by cost; spot the hidden loop; code: fix a quadratic intersection; hard: longest run of consecutive numbers in O(n) (tests use large input).
- **Sources:** [time complexity][tc], [MIT 6.100L][mit]

### 30 async (new) Async basics
- **Goal:** explain how one thread waits for many things, and write coroutine code correctly.
- **Needs:** iterators, errors.
- **Teach:** `async def` makes a coroutine function; calling it runs nothing. `await` runs another awaitable and lets the event loop switch tasks while it waits. `asyncio.run(main())` starts the loop. Awaiting in a row is sequential; `asyncio.gather` or `TaskGroup` (3.11) runs concurrently. One blocking call (`time.sleep`, heavy loop) stops everything. Async helps waiting, not calculating; threads and processes are the other tools, and the GIL limits threads for CPU work in the standard build. The browser cannot run `asyncio.run` here: predict is not possible, so use quiz, order, spot, and code that drives coroutines by hand with `send(None)` or a tiny scheduler over generators.
- **Why it's like this:** dedicated syntax replaced generator-based coroutines that were easy to confuse with ordinary generators ([PEP 492][pep492]).
- **Walk through:** timelines of sequential against gathered 1 s and 2 s waits.
- **People get wrong:** `async` makes code faster or parallel; forgetting `await`.
- **Practise:** quiz total time; spot the missing `await`; spot the blocking call; order a `gather` program (show output in prose); code: round-robin scheduler over generators; hard: extend it with sleeping tasks on a fake clock.
- **Sources:** [asyncio tasks][aio], [PEP 492][pep492]

### 31 tiny-database (deepen) Terminus: build a tiny database
- **Goal:** combine the course into a key-value store that survives a crash.
- **Needs:** files, classes, errors, testing, complexity.
- **Teach:** keep the three current steps (write-ahead log of JSON lines, recovery that drops only a torn last line, compaction) and add: the log written to a real file with `with` and reopened; a `Store` class with `__len__` and `__contains__`; tests written by the learner; costs of each operation. State guarantees honestly: a flush is not the same as data on disk (`os.fsync` forces it).
- **Why it's like this:** appending is cheap at any size; replay rebuilds memory.
- **Walk through:** a log before and after a torn write; compaction of three lines into one.
- **People get wrong:** skipping every broken line; logging after changing memory; logging no-op deletes.
- **Practise:** quiz torn line; code step 1; code step 2; code step 3; code step 4 file-backed; open: explain guarantees.
- **Sources:** [input and output][t-io], [errors tutorial][t-err]

Note: the old `text-and-numbers` arithmetic moves to `numbers`; the generator part of old `comprehensions` moves to `iterators`. No slug disappears.

[tut]: https://docs.python.org/3/tutorial/index.html
[t-intro]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/introduction.rst
[t-flow]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/controlflow.rst
[t-data]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/datastructures.rst
[t-mod]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/modules.rst
[t-io]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/inputoutput.rst
[t-err]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/errors.rst
[t-class]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/classes.rst
[fp]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/tutorial/floatingpoint.rst
[expr]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/reference/expressions.rst
[exec]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/reference/executionmodel.rst
[dm]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/reference/datamodel.rst
[compound]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/reference/compound_stmts.rst
[types]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/builtins/stdtypes.rst
[exc]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/builtins/exceptions.rst
[dc]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/dataclasses.rst
[typing]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/typing.rst
[ut]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/unittest.rst
[aio]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/asyncio-task.rst
[ftools]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/functools.rst
[it]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/itertools.rst
[bis]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/bisect.rst
[coll]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/collections.rst
[hq]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/library/heapq.rst
[uni]: https://raw.githubusercontent.com/python/cpython/3.14/Doc/howto/unicode.rst
[sorth]: https://docs.python.org/3/howto/sorting.html
[tc]: https://docs.python.org/3/builtins/time-complexity.html
[dfaq]: https://docs.python.org/3/faq/design.html
[pfaq]: https://docs.python.org/3/faq/programming.html
[w315]: https://docs.python.org/3.15/whatsnew/3.15.html
[pep202]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0202.rst
[pep227]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0227.rst
[pep234]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0234.rst
[pep238]: https://peps.python.org/pep-0238/
[pep255]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0255.rst
[pep285]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0285.rst
[pep318]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0318.rst
[pep343]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0343.rst
[pep484]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0484.rst
[pep492]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0492.rst
[pep498]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0498.rst
[pep557]: https://raw.githubusercontent.com/python/peps/main/peps/pep-0557.rst
[pep3104]: https://raw.githubusercontent.com/python/peps/main/peps/pep-3104.rst
[pep3105]: https://raw.githubusercontent.com/python/peps/main/peps/pep-3105.rst
[cs50]: https://cs50.harvard.edu/python/
[mit]: https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/pages/material-by-lecture/
[py4e]: https://www.py4e.com/lessons

## Notes for writers (checked by running them)
- `input()` raises in the browser. `asyncio.run` and top-level `await` fail. Threads cannot start.
- Files work in a temporary in-memory disk, and may persist between runs on one page: write first, use `w`, use unique module names.
- `unittest.main` runs zero tests; use the loader and runner shown in `testing`.
- "Step through" (values per line) exists for Python `@code` and the playground.
- Don't ask learners to predict the print order of a set of strings or an `id()`.
