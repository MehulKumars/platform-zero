# C++

**For:** people who can already program in one language (variables, functions, loops, lists, maps).
**By the end:** explain how source becomes a program; say what is copied, moved, shared and destroyed on any line; write classes that cannot leak; use the standard library and templates fluently; spot undefined behaviour; reason about cache and thread safety.
**What was wrong:** (1) The course starts at references (`values-references`) with no compile model, types, conversions, classes, or stack and heap. (2) Undefined behaviour gets one quiz and an answer in `values-references`. (3) `memory-raii` packs destructors, RAII and three smart pointer ideas into one page without constructors. (4) `move` shows a move constructor without value categories or the rule of five. (5) `stl` is a table: no iterators, ranges or lambdas; there are no templates or concepts, no virtual, no concurrency before `ring-buffer` asks for acquire and release. (6) About 550 to 650 words per lesson.
**Compared with:** [learncpp.com][lcpp] (compile and link, types, conversions, scope, error handling, classes, inheritance, virtual, templates, exceptions); [Stanford CS106L][106l] (initialisation, streams, const correctness, templates, lambdas, operator overloading, special members, `optional`); [hackingcpp beginner's guide][hack] (sanitizers and debugging, streams and files, random numbers, iterators, memory). Rules of good practice come from the [C++ Core Guidelines][cg].

Checked on 25 December 2026 by running it: the browser compiles with clang 22, `-std=c++20 -O1 -fno-exceptions -Wall`, to 32-bit WebAssembly. C++23 library types such as `std::expected` are not available.

## Units
1. From source to values | Building, types, copies and references | build-model, types, values-references
2. Memory and ownership | Addresses, lifetimes, classes, cleanup, moves | pointers, lifetimes, classes, memory-raii, move, smart-pointers
3. The library and generic code | Containers, algorithms, templates, choices | stl, algorithms, templates, choices
4. Correct and fast | Undefined behaviour, caches, threads, the queue | undefined-behaviour, cache, measuring, concurrency, ring-buffer

## Lessons

### 01 build-model (new) From source file to program
- **Goal:** tell a compile error, a link error and a runtime failure apart.
- **Needs:** nothing.
- **Teach:** preprocessor handles `#include` (pastes text) and macros; the compiler turns each `.cpp` (translation unit) into an object file, checking types; the linker joins objects and libraries. A declaration says a name exists; a definition provides it; one definition rule; headers hold declarations (plus templates and `inline`) with `#pragma once`. `int main()`, `std::cout <<`, `std::`, braces, semicolons. A function must be declared before use. Warnings: `-Wall -Wextra -Werror`. C++20 modules exist but are not used here.
- **Why it's like this:** separate compilation lets big programs rebuild only what changed; it comes from C, and headers are its cost.
- **Walk through:** a two-file program in fences; one error from each stage.
- **People get wrong:** "undefined reference" is a syntax problem; `#include` imports like Python; code runs top of file first.
- **Practise:** sort errors by stage; order a program; spot the missing declaration; code: fix three compile errors read one at a time; hard: given two "files" in one, fix a duplicate definition and a missing one.
- **Sources:** [compiling and linking][link], [learncpp][lcpp]

### 02 types (new) Types, initialisation and conversions
- **Goal:** predict the type and value of mixed arithmetic.
- **Needs:** build-model.
- **Teach:** `bool char int long long double`; sizes are implementation defined (here `int` and `long` 32, `size_t` 32); use `<cstdint>` when size matters. Initialise always; an uninitialised local is indeterminate. `int x{7.5}` refuses narrowing, `int x = 7.5` truncates. `auto`, `const`, `constexpr`. Integer division truncates toward zero. Small types promote to `int`. Usual arithmetic conversions: a floating operand wins; same signedness goes to higher rank; unsigned of equal or higher rank wins over signed, so `-1 < v.size()` is false. Signed overflow is undefined; unsigned wraps. `static_cast`. Control flow as in other C-family languages, range-for, `switch` falls through.
- **Why it's like this:** the rules follow hardware and C; guidelines advise signed for arithmetic and no mixing ([cg] ES.100, ES.102).
- **Walk through:** `-1 < v.size()`; `7/2*2.0`.
- **People get wrong:** `auto` picks the biggest type; unsigned prevents negatives; locals start at zero.
- **Practise:** predict division; predict signed/unsigned; spot fallthrough; code: average without integer division; hard: safe midpoint and `size()-1` on an empty vector.
- **Sources:** [arithmetic conversions][uac], [implicit conversion][conv], [cg][cg]

### 03 values-references (rewrite) Copies and references
- **Goal:** say exactly what gets copied.
- **Needs:** types.
- **Teach:** a variable is an object with its own storage; `b = a` copies, including whole vectors and strings. `T& r = x` is another name for `x`, must be bound at once, cannot be reseated; assigning to `r` assigns to `x`. `const T&` reads without copying and can bind a temporary. Parameters: cheap types by value, big read-only by `const&`, to modify by `&`. Return by value. `for (auto x : v)` copies each; `auto&`, `const auto&`. `auto` drops `&` and top-level `const`.
- **Why it's like this:** value semantics give each object one clear owner and predictable lifetime; references avoid the cost ([cg] F.15, F.16).
- **Walk through:** copy against reference pushes; `r = y` changing `x`.
- **People get wrong:** assignment shares, as in Python; `r = y` rebinds; range-for edits the container.
- **Practise:** predict; choose parameter types (sort); spot the loop copy; code: total and doubleAll; code: swap; hard: a function returning a reference to the largest element of the caller's vector, safely.
- **Sources:** [cg][cg], [106L][106l]

### 04 pointers (new) Pointers and arrays
- **Goal:** follow addresses through arrays safely.
- **Needs:** values-references.
- **Teach:** `&x`, `*p`, `p->m`, `nullptr`; check before deref. `const int*` against `int* const`. Built-in arrays have fixed size, decay to a pointer to the first element and lose length; `a[i]` means `*(a+i)`; arithmetic counts elements; one past the end may be formed, not read. Prefer `std::array`, `std::vector`, `std::span` (pointer plus length). Pointer when "none" or reseating is meaningful, else reference. Raw pointers do not own.
- **Why it's like this:** C arrays are a thin view of memory; `span` puts the length back.
- **Walk through:** `p = a; *(p+2)`; `sizeof` of array against pointer in a function.
- **People get wrong:** pointer copy copies data; arrays know their size; `[]` checks bounds.
- **Practise:** predict; `@sim pointers`; spot off-by-one; code: find returning pointer or `nullptr`; code: sum over `span`; hard: reverse in place with two pointers.
- **Sources:** [cg][cg] ES.65, I.11

### 05 lifetimes (new) Stack, heap and lifetimes
- **Goal:** say when each object dies and spot a dangling reference.
- **Needs:** pointers.
- **Teach:** automatic storage: created at declaration, destroyed at end of block in reverse order. Dynamic storage: `new`/`delete`, `new[]`/`delete[]`, lives until freed; leak, double free, use after free. Static storage. Returning a reference or pointer to a local dangles; so does a `string_view` of a temporary, or a reference to a vector element across growth. A temporary dies at the end of the full expression unless bound to a `const&` or `&&`. Deep recursion overflows the stack. Unit warning: here these bugs often "work" silently.
- **Why it's like this:** no garbage collector means destruction time is known and cheap, at the price of getting it right.
- **Walk through:** a stack drawn across two calls; dangling `int& f()`.
- **People get wrong:** it printed 5 so it is fine; setting one pointer to null fixes copies.
- **Practise:** quiz dangle; spot four lifetime bugs; sort storage kinds; code: fix a function returning a local's address by returning a value; hard: find the bug where a reference survives `push_back`.
- **Sources:** [undefined behaviour][ub], [string_view][sv], [cg][cg] R.11

### 06 classes (new) Classes, constructors and const
- **Goal:** build a type that is valid from construction to destruction.
- **Needs:** lifetimes.
- **Teach:** `struct` and `class` differ in default access. Constructors; member initialiser list; members initialise in declaration order, not list order; default member initialisers; `explicit`; `this`; `const` member functions callable on const objects; `static` members; destructors; operator overloading for `==`, `<=>` (C++20 defaults) and `<<`. Keep invariants private.
- **Why it's like this:** an object that is never half built needs fewer checks.
- **Walk through:** order of member initialisation bug; a const object calling a non-const method.
- **People get wrong:** list order decides; assigning in the body is initialising; `const` methods are optional decoration.
- **Practise:** predict constructor order; spot missing `const`; fill the initialiser list; code: `Account` with invariant; code: `Point` with defaulted comparisons; hard: fixed-capacity stack class.
- **Sources:** [106L][106l], [cg][cg]

### 07 memory-raii (rewrite) Ownership and RAII
- **Goal:** tie every resource to an object that releases it.
- **Needs:** classes.
- **Teach:** destructor runs on every way out of the scope, including early return (and exceptions, not enabled here); reverse order of construction; members destroyed after the body. Acquire in constructor, release in destructor. Library examples: `vector`, `string`, file streams, `lock_guard`. A class owning a raw resource must deal with copying, or two objects free it twice: delete copy for now.
- **Why it's like this:** manual release is missed on some path; one place cannot be forgotten.
- **Walk through:** nested scopes printing open and close; a leak through early return fixed.
- **People get wrong:** destructor must be called by hand; only for memory; default copy of an owner is safe.
- **Practise:** predict destruction order; spot the leak; spot double free by copy; code: `Visit` counter; code: scope timer that records into a log; hard: an owning int array with deleted copy.
- **Sources:** [cg][cg] R.11, CP.20

### 08 move (deepen) Copy, move and the rule of five
- **Goal:** write and predict copy and move operations.
- **Needs:** memory-raii.
- **Teach:** special members: destructor, copy constructor, copy assignment, move constructor, move assignment. Lvalue has identity; prvalue is a temporary; xvalue may be reused. `std::move` is a cast; the move operation does the work; moved-from is valid but unspecified for library types. Deep copy; self-assignment; copy and swap. Declaring a destructor or copy suppresses implicit moves. Rule of zero first; else define or delete all five. Return locals by name: `return T()` is guaranteed elided since C++17, named return usually; never `return std::move(local)`. Mark moves `noexcept` or vector copies when growing. Const objects cannot be moved from.
- **Why it's like this:** moving was added so temporaries need not be duplicated.
- **Walk through:** trace prints of make, copy, move; a buffer's pointer before and after.
- **People get wrong:** `std::move` moves; moved-from is destroyed; move always beats elision.
- **Practise:** predict prints; spot `return std::move`; code: move constructor; code: copy constructor deep; code: move assignment; hard: complete five for an owning buffer, tested by counts.
- **Sources:** [rule of five][r5], [value categories][vc], [copy elision][elide], [cg][cg] C.20, C.21, F.48, ES.56

### 09 smart-pointers (new) unique_ptr, shared_ptr, weak_ptr
- **Goal:** express who owns what in types.
- **Needs:** move.
- **Teach:** `unique_ptr`: one owner, move only, `make_unique`, pass by value to hand over, pass `T&` or `T*` to lend. `shared_ptr`: counted, `make_shared`, copying counts; the count is thread safe, the object is not; cycles leak; `weak_ptr` with `lock()`. Containers or values before pointers.
- **Why it's like this:** `unique_ptr` is simpler, predictable and cheaper, so default to it ([cg] R.20, R.21).
- **Walk through:** `use_count` over a scope; a parent/child cycle.
- **People get wrong:** shared is the safe default; `get()` transfers ownership; two `shared_ptr` from one raw pointer.
- **Practise:** sort ownership cases; predict counts; spot the cycle; code: linked list with `unique_ptr`; code: break a cycle; hard: tree with owning children and non-owning parent. Unit checkpoint.
- **Sources:** [cg][cg] R.20, R.21, I.11

### 10 stl (deepen) Containers and iterators
- **Goal:** pick a container by cost and keep iterators valid.
- **Needs:** smart-pointers.
- **Teach:** `vector` (default), `array`, `deque`, `list`, `map`/`set` (ordered, log n), `unordered_*` (average 1), `priority_queue` (largest first; `greater` for smallest), `stack`, `queue`, `string`, `string_view` (non-owning). Iterators: half-open `[begin, end)`. `size`, `capacity`, `reserve`. Invalidation: vector growth invalidates all; insert/erase invalidates from the point on; node containers only the erased; unordered rehash invalidates iterators, not references. `it = c.erase(it)`, `std::erase_if`. `m[k]` inserts; `find`, `contains`, `at` (aborts here when missing).
- **Why it's like this:** contiguous storage is fast, so growth moves items.
- **Walk through:** capacity steps (implementation specific); erase loop bug.
- **People get wrong:** `m[k]` is a read; pointers survive growth; `list` is good for inserting.
- **Practise:** sort needs to containers; predict `[]` on a missing key; spot invalidation; code: word counts; code: erase while iterating; hard: LRU cache with `list` and `unordered_map`.
- **Sources:** [containers][cont], [push_back][push], [string_view][sv]

### 11 algorithms (new) Lambdas, algorithms and ranges
- **Goal:** replace hand loops with named operations.
- **Needs:** stl.
- **Teach:** lambda `[captures](params){}`; `[=]` copy, `[&]` reference, init-capture, `mutable`; reference captures dangle if the lambda outlives the scope. `sort` (strict weak ordering: `<`, never `<=`), `find_if`, `count_if`, `transform`, `accumulate`, `lower_bound`/`upper_bound` on sorted data. `std::ranges::sort(v, {}, &T::field)`. Views (`filter`, `transform`, `take`, `iota`) are lazy and do not own; pipelines with `|`. C++23 views (`zip`, `enumerate`) and `ranges::to` are not for exercises here.
- **Why it's like this:** an algorithm's name states intent and it is tested; lazy views avoid temporary containers.
- **Walk through:** one pipeline, element by element.
- **People get wrong:** building a view runs it; `remove` shrinks the vector; capture copies see later changes.
- **Practise:** predict captures; spot `<=`; code: sort by two keys with a projection; code: top k words; code: pipeline of squares of evens; hard: merge intervals.
- **Sources:** [lambda][lam], [ranges][rng], [cg][cg] F.53

### 12 templates (new) Templates and concepts
- **Goal:** write generic code with requirements the compiler can explain.
- **Needs:** algorithms.
- **Teach:** `template <class T>`; instantiated per type, so definitions live in headers; argument deduction (no mixing `int` and `double` in one `T`); non-type parameters (`size_t N`); class templates; `auto` parameters; `if constexpr`; `static_assert`. Concepts (C++20): `template <std::integral T>`, `requires`, writing a `concept`; more constrained overload wins. Include `<concepts>`.
- **Why it's like this:** code generated per type has no run-time cost; unconstrained errors surfaced deep inside, concepts report them at the call ([constraints][cons]).
- **Walk through:** `max(1, 2.5)` failing; the same function constrained.
- **People get wrong:** templates are checked once like Java generics; concepts check behaviour, not just syntax.
- **Practise:** quiz deduction; fill a concept; code: `clamp`; code: `Stack<T>`; code: overload for integral and floating; hard: `FixedVector<T, N>`.
- **Sources:** [constraints][cons], [106L][106l]

### 13 choices (new) optional, variant, virtual and failure
- **Goal:** model "maybe", "one of these" and "anything with this behaviour".
- **Needs:** templates.
- **Teach:** `std::optional` (`has_value`, `value_or`, `*` on empty is undefined); `std::variant` with `std::visit` for a closed set; `virtual` for an open set: `override`, pure virtual, call through reference or pointer, base destructor virtual, copying a derived into a base slices. `enum class`, structured bindings. Exceptions: `throw`, `try`, `catch(const E&)`, unwinding runs destructors; show in fences only, the browser build disables them. Return `optional` or an error code when failure is normal.
- **Why it's like this:** virtual costs an indirect call and buys extension; variant keeps values inline and the compiler checks every case.
- **Walk through:** dispatch with and without `virtual`; slicing.
- **People get wrong:** overrides happen without `virtual`; non-virtual destructor is fine; `catch` by value.
- **Practise:** predict dispatch; spot the missing virtual destructor; code: parse returning `optional`; code: shapes with virtual; code: same with variant; hard: expression evaluator. Unit checkpoint.
- **Sources:** [virtual][virt], [106L][106l], [cg][cg] C.35, C.67

### 14 undefined-behaviour (new) Undefined behaviour
- **Goal:** recognise code the language makes no promise about.
- **Needs:** choices.
- **Teach:** three classes: undefined (anything), unspecified (one of some results, e.g. argument evaluation order), implementation defined (documented). UB list: out of bounds, null or dangling use, signed overflow, uninitialised read, data race, double delete, missing return value, `*` on empty optional, invalidated iterator. The optimiser assumes UB never happens, so a check can vanish. Defences: warnings, `-fsanitize=address,undefined` and `thread` on your machine, `.at`, the library, initialise.
- **Why it's like this:** leaving it undefined lets compilers optimise and map to hardware without checks.
- **Walk through:** `x + 1 > x` compiling to `true`; the loop `i <= 4` over four items.
- **People get wrong:** UB means a crash; it worked in testing; `-O0` removes it.
- **Practise:** sort the three classes; spot (several); code: overflow check before adding; code: bounds-safe get; hard: fix a function with three kinds of UB. Never `@predict` a UB program.
- **Sources:** [undefined behaviour][ub], [evaluation order][eval], [cg][cg] ES.20, ES.65

### 15 cache (deepen) Memory is not flat
- **Goal:** lay data out so loops are fast.
- **Needs:** stl.
- **Teach:** keep current material: cache lines (typically 64 bytes), prefetching of sequential access, row against column traversal, struct padding and member order, array of structs against struct of arrays, pointer chasing, false sharing (`alignas(64)`). Latency numbers are order of magnitude only.
- **Why it's like this:** processors are far faster than main memory, so caches bet on locality ([cg] Per.19).
- **Walk through:** `sizeof` of `{char,double,int}` (24) against reordered (16).
- **People get wrong:** same big O means same speed; `list` insertion is fast.
- **Practise:** `@sim cacheline`; predict `sizeof`; quiz traversal; code: struct of arrays; code: reorder members under a size limit; hard: matrix multiply loop order (check reads, not time).
- **Sources:** [cg][cg] Per.19

### 16 measuring (new) Measuring performance
- **Goal:** make a timing claim you can defend.
- **Needs:** cache.
- **Teach:** measure optimised builds (`-O2`); `steady_clock`; repeat and report median and spread; warm up; stop the compiler deleting unused results; change one thing; profile (`perf`, flame graphs) before rewriting; complexity first, constants second; `reserve`, avoid copies. Browser timers and WebAssembly give rough figures, so tests count operations or allocations, never milliseconds.
- **Why it's like this:** intuition about hot spots is unreliable and noise is large.
- **Walk through:** a timed loop that the optimiser removed.
- **People get wrong:** one run is enough; debug timings mean something.
- **Practise:** spot the broken benchmark; quiz tool choice; code: median of samples; code: cut copies (counted by a tracing type); hard: reduce allocations in a string builder.
- **Sources:** [cg][cg] (Per section)

### 17 concurrency (new) Threads, locks and atomics
- **Goal:** explain a race and a correct fix.
- **Needs:** undefined-behaviour, algorithms.
- **Teach:** `std::thread`/`jthread` (joins itself), pass `std::ref` for references; a data race is UB; `mutex` with `lock_guard`/`scoped_lock` (several at once, no deadlock); never call unknown code under a lock; `condition_variable` with a predicate; `atomic` and `memory_order`: relaxed gives atomicity only, a release store read by an acquire load makes earlier writes visible; default is sequentially consistent. `volatile` is not for threads. The browser cannot start threads: fences for real code, and quiz, order, spot; code exercises only single-threaded logic (guards, atomics).
- **Why it's like this:** compilers and CPUs reorder; the memory model says what another thread may see.
- **Walk through:** two increments interleaved; the data-and-flag example.
- **People get wrong:** atomic variables make a whole operation atomic; `volatile`; manual `unlock` is fine.
- **Practise:** spot the race; order producer and consumer; quiz relaxed; code: thread-safe counter class (compiles, checked on one thread); hard: bounded queue interface with mutex, tested single-threaded.
- **Sources:** [memory order][mo], [cg][cg] CP.20, CP.22

### 18 ring-buffer (deepen) Terminus: a lock-free ring buffer
- **Goal:** build a single-producer, single-consumer queue and justify every ordering.
- **Needs:** concurrency, cache, move, templates.
- **Teach:** keep both steps; add step 3: `bool push(T&&)` and `std::optional<T> pop()`; step 4: cached copy of the other index. State plainly that tests cannot prove ordering.
- **Why it's like this:** no lock or allocation keeps worst-case latency low.
- **Walk through:** indices 0 to 13 in 8 slots; the release/acquire pair.
- **People get wrong:** wrapping counters; safe for many producers; passing tests prove it.
- **Practise:** quiz slot; code steps 1 to 4; open: why not a mutex.
- **Sources:** [memory order][mo]

[lcpp]: https://www.learncpp.com/
[hack]: https://hackingcpp.com/cpp/beginners_guide.html
[link]: https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/
[106l]: https://web.stanford.edu/class/cs106l/
[cg]: https://raw.githubusercontent.com/isocpp/CppCoreGuidelines/master/CppCoreGuidelines.md
[uac]: https://en.cppreference.com/w/cpp/language/usual_arithmetic_conversions
[conv]: https://en.cppreference.com/w/cpp/language/implicit_conversion
[ub]: https://en.cppreference.com/w/cpp/language/ub
[eval]: https://en.cppreference.com/w/cpp/language/eval_order
[sv]: https://en.cppreference.com/w/cpp/string/basic_string_view
[r5]: https://en.cppreference.com/w/cpp/language/rule_of_three
[vc]: https://en.cppreference.com/w/cpp/language/value_category
[elide]: https://en.cppreference.com/w/cpp/language/copy_elision
[cont]: https://en.cppreference.com/w/cpp/container
[push]: https://en.cppreference.com/w/cpp/container/vector/push_back
[lam]: https://en.cppreference.com/w/cpp/language/lambda
[rng]: https://en.cppreference.com/w/cpp/ranges
[cons]: https://en.cppreference.com/w/cpp/language/constraints
[virt]: https://en.cppreference.com/w/cpp/language/virtual
[mo]: https://en.cppreference.com/w/cpp/atomic/memory_order

No slug disappears.

## Notes for writers (checked by running them)
- `std::thread` aborts; `throw`/`try` do not compile; out-of-bounds, null dereference, use after free and overflow run silently with arbitrary-looking output.
- `std::format`, ranges, concepts, `<=>`, designated initialisers, `span`, `<bit>` work. Include their headers; the test prelude has common ones only and says `using namespace std;`, so avoid user names like `size`, `count`, `move`.
- `check()` cannot print `unsigned long long`/`uint64_t`, sets, unordered maps or tuples: compare to a bool.
- `long` and `size_t` are 32-bit. No "Step through" for C++.
