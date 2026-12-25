# Go

**For:** people who can already program in one language (variables, functions, loops, lists, maps).
**By the end:** write idiomatic Go; predict what a slice, map or interface does in memory; handle every error deliberately; run concurrent work that always stops; test, serve HTTP and measure.
**What was wrong:** (1) `basics` shows syntax in one page and never explains types, conversions, strings, functions, `defer` or why Go is strict. (2) `slices-maps` shows one aliasing trick without the rules of length, capacity and growth. (3) `structs-interfaces` has no pointers lesson and skips method sets and the nil interface trap. (4) No generics, `select`, `context`, mutexes, testing, HTTP or profiling. (5) `concurrency` compresses goroutines, channels, deadlock and races into one page. (6) About 500 to 700 words per lesson.
**Compared with:** [A Tour of Go][tour] (pointers, generics, method sets, stringers, readers); [Go by Example][gbe] (runes, closures, select and timeouts, mutexes, rate limiting, testing, HTTP, context, signals); [Learn Go with Tests][lgwt] (tests from the start, dependency injection, context, synctest, HTTP server).

Version checked on 25 December 2026: Go 1.27 ([release notes][r127], generic methods are new in it). The browser compiles with Go 1.27.5 for WebAssembly.

## Units
1. The language | Values, control, slices and maps | basics, control-flow, slices-maps, maps
2. Types and behaviour | Data, methods, interfaces, errors, generics | structs, structs-interfaces, errors, generics
3. Many things at once | Goroutines, stopping them, sharing safely | concurrency, select-context, sync
4. Real services | Test, serve, measure, build | testing, http, performance, worker-pool

## Lessons

### 01 basics (rewrite) Types, values and a strict compiler
- **Goal:** declare values and convert between them without surprises.
- **Needs:** nothing from this course.
- **Teach:** `package main`, `func main`, imports; capital first letter exports. Unused imports and locals are compile errors. `var x T` gets the zero value (0, "", false, nil); `:=` declares and infers, needs at least one new name, only inside functions; beware shadowing in inner blocks. Types: `bool`, sized ints, `int` (64-bit here), `float64`, `string`, `byte` = `uint8`, `rune` = `int32`. No implicit numeric conversion: `float64(n)/2`. Untyped constants are exact and take a type when used (default `int`, `float64`). Integer division truncates toward zero; integer overflow wraps. Strings are read-only bytes, usually UTF-8: `len` counts bytes, indexing gives a byte, `range` gives runes. `strconv.Itoa`/`Atoi`; `string(65)` is "A". Five precedence levels: `* / % << >> & &^`, then `+ - | ^`, comparisons, `&&`, `||`.
- **Why it's like this:** Go was designed for large teams: unused code slows builds and hides mistakes, and C's automatic conversions caused confusion ([FAQ][faq]). `gofmt` settles layout; semicolons are inserted at line ends, which is why the brace stays on the line.
- **Walk through:** `1/2*4.0` as constants; `len("héllo")` is 6.
- **People get wrong:** `:=` reuses the outer variable; `len` counts characters; int plus float works.
- **Practise:** predict zero values; predict division; fill conversions; spot the shadowed `err` or total; code: seconds to `h:mm:ss`; hard: count letters and bytes and reverse a string by runes.
- **Sources:** [spec][spec], [FAQ][faq], [strings][strings]

### 02 control-flow (new) Branches, loops, functions and defer
- **Goal:** write control flow and multi-result functions the Go way.
- **Needs:** basics.
- **Teach:** `if` with init statement; `for` is the only loop: three-part, condition only, forever, `range` over int, slice, string, map, channel, function. Each iteration has its own loop variable (1.22). `switch` breaks by itself, `fallthrough` is explicit, cases can list values, no-expression switch. Functions: typed parameters, multiple results, named results, variadic `...`, function values and closures (capture the variable). `defer`: arguments evaluated at the defer statement, calls run last-in first-out when the function returns, not at block end; deferred closures see final values. `panic`/`recover` only introduced.
- **Why it's like this:** one loop keyword keeps code uniform; per-iteration variables fixed a common closure bug that hit production ([loopvar][loopvar]); no `?:` because it was used to write unreadable code ([FAQ][faq]).
- **Walk through:** `for i := range 3 { defer fmt.Println(i) }`; `x := 1; defer fmt.Println(x); x = 2`.
- **People get wrong:** `break` needed in switch; `defer` runs at the closing brace; deferred arguments are read late.
- **Practise:** predict defers; order a loop; code: FizzBuzz with switch; code: `divmod` returning three results including an error flag; code: closure generator; hard: evaluate a postfix expression.
- **Sources:** [spec][spec], [Effective Go][eff], [loopvar][loopvar]

### 03 slices-maps (deepen, retitle "Slices") Slices and the arrays under them
- **Goal:** predict when two slices share memory.
- **Needs:** control-flow.
- **Teach:** arrays have fixed length in their type and copy on assignment. A slice is pointer, length, capacity. `s[a:b]` shares the array; capacity runs to its end; `s[a:b:c]` limits it. `append` writes into spare capacity, else allocates a larger array and copies; always `s = append(s, ...)`. Growth factor is unspecified. Passing a slice copies the header: element writes are visible, appends are not. `make([]T, len, cap)`, `copy` copies min of lengths, `slices.Clone`, `slices` package (`Sort`, `Contains`, `Index`, `Reverse`, `Delete`). `nil` slice and empty slice both have length 0 and can be appended to. A small slice keeps a big array alive.
- **Why it's like this:** views give cheap sub-ranges without copying ([slices intro][slices]).
- **Walk through:** `a[:2]` then `append`, drawing array, len, cap, before and after overflow.
- **People get wrong:** append always copies (or never); passing a slice passes the whole array; `make([]int, n)` then append.
- **Practise:** predict len/cap after slicing; predict aliasing; spot `make` then append; code: remove at i without harming; code: filter in place; hard: chunk a slice so appends to a chunk cannot clobber the next (three-index).
- **Sources:** [slices intro][slices], [spec][spec], [tour][tour]

### 04 maps (new) Maps
- **Goal:** count, group and look up safely.
- **Needs:** slices-maps.
- **Teach:** `map[K]V`, keys comparable (no slices, maps, functions); `make` or literal; reading a nil map is fine, writing panics. Missing key gives zero value; `v, ok :=`. `delete`, `len`. Iteration order unspecified and may differ per run; sort keys (`slices.Sorted(maps.Keys(m))`). `fmt` prints keys sorted. A map value is not addressable: `m[k].field = 1` does not compile; use pointers or reassign. Maps are reference-like. Sets as `map[T]struct{}`. Not safe for concurrent writes. Checkpoint: word report.
- **Why it's like this:** locking every access would slow the common single-goroutine case ([FAQ][faq]); unspecified order stops code depending on it ([maps blog][maps]).
- **Walk through:** counting with `m[w]++`; lookups with and without `ok`.
- **People get wrong:** ranged order is insertion order; zero means present; `var m map` is usable.
- **Practise:** predict zero/ok; spot nil map write; fill `ok`; code: count words; code: group anagrams; hard: top n words with deterministic ties.
- **Sources:** [maps blog][maps], [FAQ][faq], [spec][spec]

### 05 structs (new) Structs, pointers and methods
- **Goal:** choose value or pointer for data and receivers.
- **Needs:** maps.
- **Teach:** struct literals by name; zero value usable; assignment and passing copy all fields (shallow: slices inside still share). `&x`, `*p`, `p.f` auto-dereferences; `new`, `&T{}`, `new(expr)` (1.26). Returning a local's address is safe (escape analysis). No pointer arithmetic. Methods with value or pointer receivers; `v.PointerMethod()` works on addressable values. Use pointer receivers to mutate, for large structs, or when others already do; never copy a struct holding a mutex. Embedding promotes fields and methods (not inheritance).
- **Why it's like this:** `gc` manages lifetimes so pointers stay safe; composition replaces type hierarchies ([FAQ][faq]).
- **Walk through:** `Up` with value and pointer receiver; copy of a struct with a slice field.
- **People get wrong:** methods change the receiver by default; `for _, v := range items { v.x++ }` changes the originals.
- **Practise:** predict receivers; spot the range copy; code: `Account` deposit/withdraw; code: linked list push and print; hard: embedded logger with an overridden method.
- **Sources:** [FAQ][faq], [tour][tour], [Effective Go][eff]

### 06 structs-interfaces (deepen, retitle "Interfaces") Interfaces
- **Goal:** accept behaviour, not concrete types.
- **Needs:** structs.
- **Teach:** interface = set of methods; satisfied implicitly. Method sets: `T` has value-receiver methods; `*T` has both, so a `T` value cannot satisfy an interface needing pointer methods. An interface value is (type, value); it is nil only if both are unset: returning a nil `*MyErr` as `error` is not nil. Type assertion `v, ok :=`, type switch. `any`. `fmt.Stringer`, `error`, `io.Reader`, `io.Writer`, `sort`. Keep interfaces small, define them where used; `var _ I = (*T)(nil)` checks at compile time.
- **Why it's like this:** implicit satisfaction lets you describe existing types without editing them; method sets differ because an interface holding a value has no safe address to hand to a pointer method ([FAQ][faq]).
- **Walk through:** the typed-nil error, showing the pair.
- **People get wrong:** typed nil equals nil; needing `implements`; big interfaces up front.
- **Practise:** predict typed nil; quiz which types satisfy; code: payment fees; code: type switch `describe`; code: an upper-casing `io.Writer`; hard: fix the nil-error bug in a validator.
- **Sources:** [FAQ][faq], [spec][spec], [code review comments][crc]

### 07 errors (deepen) Errors are values
- **Goal:** add context to errors and test for them through wrapping.
- **Needs:** structs-interfaces.
- **Teach:** `error` is `interface{ Error() string }`; return it last; check at once; handle once (log or return, not both). `errors.New` sentinels; `fmt.Errorf("...: %w", err)` wraps; `errors.Is` walks the chain comparing, `errors.As` (or generic `errors.AsType`, 1.26) extracts a type; `errors.Join`. `%w` makes the wrapped error part of your API; `%v` hides it. Error strings lowercase, no full stop. `panic` for programmer bugs; `recover` only works in a deferred function of the same goroutine. Checkpoint for the unit later in generics.
- **Why it's like this:** exceptions tie control flow to failures and encourage treating ordinary failures as exceptional ([FAQ][faq]); the team has stopped pursuing new syntax for error checks for now ([error syntax][esyn]).
- **Walk through:** a three-layer wrapped message and what `==` against `Is` says.
- **People get wrong:** `==` after wrapping; ignoring with `_`; panic as exceptions.
- **Practise:** predict `Is`; spot lost error; fill `%w`; code: `Find` with `ErrNotFound`; code: custom `ValidationError` and `As`; hard: validate a form returning all errors joined.
- **Sources:** [Go 1.13 errors][err113], [FAQ][faq], [spec][spec]

### 08 generics (new) Type parameters
- **Goal:** write one function or container for many types, and know when not to.
- **Needs:** errors, structs-interfaces.
- **Teach:** `func F[T any](x T)`; inference; constraints are interfaces listing types: `any`, `comparable`, `cmp.Ordered`, `~int | ~float64` (`~` means underlying type). Only operations allowed by every type in the constraint compile. Generic types `Stack[T]`; methods may declare their own type parameters since 1.27 but cannot implement interface methods. Iterators: `iter.Seq[T]` is `func(yield func(T) bool)`, usable in `range`; stop when yield returns false. Use generics when the code is identical for each type; use an interface when behaviour differs. Unit checkpoint.
- **Why it's like this:** added in 1.18 to stop duplicate code without losing type safety; generic methods were long ruled out because of how to implement them with interfaces, and 1.27 allows them on concrete types only ([generic methods][gm], [when generics][wg]).
- **Walk through:** `Max` rejected for `any`, fixed with `cmp.Ordered`.
- **People get wrong:** any operator works on `T`; generics replace interfaces; `Number` constraint as a variable type.
- **Practise:** predict instantiation; spot the missing constraint; code: `Map` and `Filter`; code: generic `Stack` with `Pop() (T, bool)`; hard: a generic ordered set with an `All()` iterator.
- **Sources:** [when to use generics][wg], [generic methods][gm], [range over functions][rf]

### 09 concurrency (rewrite) Goroutines and channels
- **Goal:** start concurrent work, pass results and wait for it.
- **Needs:** control-flow.
- **Teach:** `go f()` does not wait; `main` returning ends everything. `sync.WaitGroup`: `Add` before `go`, `Done` deferred, or `wg.Go(f)` (1.25). Unbuffered send and receive wait for each other; buffered send blocks only when full. Only the sender closes; receive on closed gives zero and `ok=false` after draining; send on closed or double close panics; nil channel blocks for ever. `range ch` until closed. Directional types `chan<-`, `<-chan`. "all goroutines are asleep" deadlock. Pipelines, fan-out, fan-in. Results in order by writing to own index.
- **Why it's like this:** goroutines start with a few KB and are multiplexed on threads; channels share memory by communicating ([FAQ][faq], [Effective Go][eff]).
- **Walk through:** unbuffered handshake as two timelines; drain of a closed buffered channel.
- **People get wrong:** goroutines run in order; receiver closes; buffering fixes deadlocks.
- **Practise:** predict deadlock; predict closed receive; order producer; code: parallel map keeping order; code: merge two channels; hard: three-stage pipeline with fan-out.
- **Sources:** [pipelines][pipe], [FAQ][faq], [tour][tour]

### 10 select-context (new) select, timeouts and context
- **Goal:** make every goroutine stoppable.
- **Needs:** concurrency, errors.
- **Teach:** `select` waits on many channel operations; if several are ready one is chosen at random; `default` makes it non-blocking; nil channels disable a case; `time.After`, `Ticker`. Leak: a goroutine blocked for ever keeps memory. `context`: `Background`, `WithCancel`, `WithTimeout`, `WithDeadline`, `WithCancelCause`; `Done()` closes, `Err()` says why; cancellation flows to children; always `defer cancel()`; pass `ctx` first, do not store it in a struct; values only for request-scoped data. Cancellation is cooperative.
- **Why it's like this:** servers need one signal to stop all the work for a request ([context blog][ctx]); passing it explicitly keeps lifetimes visible ([contexts and structs][ctxs]).
- **Walk through:** leaking "first result wins" fixed with a buffer or `Done`.
- **People get wrong:** cancel kills goroutines; `select` prefers the first case; skipping `cancel`.
- **Practise:** predict `default`; spot the leak; fill a timeout; code: first of n with cancellation; code: worker that stops on `Done`; hard: retry with backoff honouring a deadline.
- **Sources:** [context][ctx], [contexts and structs][ctxs], [spec][spec], [pipelines][pipe]

### 11 sync (new) Sharing memory safely
- **Goal:** find data races and fix them.
- **Needs:** select-context.
- **Teach:** a data race is two goroutines on one variable, at least one writing, without synchronisation; the result is not just a wrong number (maps and multiword values can corrupt). `x++` is read, add, write. `sync.Mutex` with `defer Unlock`, `RWMutex`, `sync.Once`/`OnceValue`, `atomic.Int64`. Never copy a mutex. Lock ordering avoids deadlock. Channel to hand over ownership, mutex to guard state. `go run -race` on your machine finds races that happen during the run. The browser runs one thread, so races usually do not show: use spot and reasoning, never predict. Checkpoint for concurrency.
- **Why it's like this:** see maps: locking by default would tax all code.
- **Walk through:** two goroutines interleaving `count++`; bank transfer deadlock.
- **People get wrong:** "it passed, so no race"; lock writes only; `atomic` on one of two related fields.
- **Practise:** spot the race; sort fixes to channel or mutex; code: safe counter; code: cache that computes each key once; hard: transfer between accounts without deadlock.
- **Sources:** [race detector][race], [FAQ][faq]

### 12 testing (new) Tests, benchmarks and packages
- **Goal:** write table-driven tests and organise code into packages.
- **Needs:** errors, generics.
- **Teach:** `x_test.go`, `func TestX(t *testing.T)`, `t.Errorf` against `t.Fatalf`, tables with `t.Run`, `go test ./...`, `-race`, `-cover`, `Benchmark` with `b.Loop()`, fuzz tests, `testing/synctest` for timers. Modules: `go.mod`, import paths, `internal/`, capital letters. Fakes through small interfaces. Standard library tour: `strings`, `strconv`, `slices`, `maps`, `time`, `io`, `bufio`, `encoding/json` (exported fields and tags). The `testing` package is not in the browser: show real test files in fences; exercises write the table loop as a normal function.
- **Why it's like this:** tests are ordinary Go with no assertion language; the FAQ explains why there are no assertions ([FAQ][faq]).
- **Walk through:** a table for `Abs` including the smallest int; JSON round trip with a lost lowercase field.
- **People get wrong:** unexported fields marshal; `Fatal` in a goroutine; timing tests with sleeps.
- **Practise:** quiz missing case; spot unexported field; fill struct tags; code: table runner that reports failing names; code: find the inputs that break three wrong `Median`s; hard: make time-dependent code testable with a clock interface.
- **Sources:** [testing package][testing], [synctest][synct], [fuzzing][fuzz]

### 13 http (new) HTTP servers
- **Goal:** write handlers that validate input and fail safely.
- **Needs:** testing, select-context.
- **Teach:** `http.Handler`/`HandlerFunc`; `ServeMux` patterns `"GET /items/{id}"` and `r.PathValue` (1.22); set headers, then status, then body; each request has its own goroutine, so shared state needs a lock; `r.Context()`; JSON decode with `MaxBytesReader`; middleware as `func(http.Handler) http.Handler`; configure `http.Server` timeouts; graceful `Shutdown`; `httptest`. Security: parameterised SQL, `html/template` escaping, no internal errors to clients, `govulncheck`. `net/http` is not in the browser: show real code in fences; practise the logic with a small `Request`/`Response` struct and the same shapes.
- **Why it's like this:** 1.22 put method and path matching into the standard router ([routing][route]).
- **Walk through:** one request through logging middleware to a handler.
- **People get wrong:** writing the status after the body; `return` missing after `http.Error`; default server has timeouts.
- **Practise:** order a handler; spot the missing return; quiz which pattern matches; code: route matcher with `{id}`; code: middleware chain over the fake types; hard: per-client token bucket with a mutex and injected clock.
- **Sources:** [routing enhancements][route], [security best practices][sec], [Effective Go][eff]

### 14 performance (new) Measure before you change
- **Goal:** find where time and memory go and fix the biggest cost.
- **Needs:** testing, sync.
- **Teach:** benchmark, then profile: `go test -bench . -cpuprofile cpu.out`, `go tool pprof`, `net/http/pprof`, goroutine and leak profiles (1.27). Escape analysis (`-gcflags=-m`); heap allocations feed the garbage collector; `GOGC` and `GOMEMLIMIT`. Cheap wins: preallocate slices and maps, `strings.Builder` instead of `+=` in loops, `sync.Pool` only after proof. `runtime.ReadMemStats` works in the browser (`Mallocs` differences). `GOMAXPROCS` follows container limits (1.25). Never assert exact timings. Common traps recap.
- **Why it's like this:** guesses about hot spots are often wrong, so tools sample real runs ([pprof][pprof]).
- **Walk through:** 1000 `+=` against `Builder`, comparing allocation counts.
- **People get wrong:** optimising before measuring; goroutines always speed up; one benchmark run is truth.
- **Practise:** quiz which tool; predict which allocates more; spot the quadratic concat; code: join without quadratic work (test counts mallocs generously); code: preallocate; hard: cut allocations in a log parser below a limit.
- **Sources:** [diagnostics][diag], [pprof][pprof], [GC guide][gcg], [GOMAXPROCS][gmp]

### 15 worker-pool (deepen) Terminus: a worker pool
- **Goal:** build a bounded, cancellable pool that leaks nothing.
- **Needs:** all of the concurrency unit, errors.
- **Teach:** keep steps 1 and 2 (fixed workers, first error with context). Add step 3: results with per-job errors joined with `errors.Join`; a recovered panic in a worker becomes an error; step 4: generic `Pool[J, R any]`. Explain sizing by what the work waits on, and what `errgroup` (outside the standard library) offers.
- **Why it's like this:** a fixed pool gives backpressure.
- **Walk through:** the feeder loop with `select` on queue and `ctx.Done()`.
- **People get wrong:** closing the queue from workers; cancel stops running work by force; unguarded first-error write.
- **Practise:** quiz pool size; code steps 1 to 4; open: explain how memory, leaks and lost errors are prevented.
- **Sources:** [pipelines][pipe], [context][ctx]

[tour]: https://raw.githubusercontent.com/golang/website/master/_content/tour/moretypes.article
[gbe]: https://gobyexample.com/
[lgwt]: https://raw.githubusercontent.com/quii/learn-go-with-tests/main/SUMMARY.md
[r127]: https://go.dev/doc/go1.27
[spec]: https://raw.githubusercontent.com/golang/go/release-branch.go1.27/doc/go_spec.html
[faq]: https://raw.githubusercontent.com/golang/website/master/_content/doc/faq.md
[eff]: https://raw.githubusercontent.com/golang/website/master/_content/doc/effective_go.html
[crc]: https://raw.githubusercontent.com/golang/wiki/master/CodeReviewComments.md
[strings]: https://raw.githubusercontent.com/golang/website/master/_content/blog/strings.md
[slices]: https://go.dev/blog/slices-intro
[loopvar]: https://go.dev/blog/loopvar-preview
[maps]: https://raw.githubusercontent.com/golang/website/master/_content/blog/maps.md
[err113]: https://raw.githubusercontent.com/golang/website/master/_content/blog/go1.13-errors.md
[esyn]: https://raw.githubusercontent.com/golang/website/master/_content/blog/error-syntax.md
[wg]: https://raw.githubusercontent.com/golang/website/master/_content/blog/when-generics.md
[gm]: https://raw.githubusercontent.com/golang/website/master/_content/blog/generic-methods.md
[rf]: https://raw.githubusercontent.com/golang/website/master/_content/blog/range-functions.md
[pipe]: https://raw.githubusercontent.com/golang/website/master/_content/blog/pipelines.md
[ctx]: https://raw.githubusercontent.com/golang/website/master/_content/blog/context.md
[ctxs]: https://raw.githubusercontent.com/golang/website/master/_content/blog/context-and-structs.md
[race]: https://raw.githubusercontent.com/golang/website/master/_content/doc/articles/race_detector.html
[testing]: https://raw.githubusercontent.com/golang/go/release-branch.go1.27/src/testing/testing.go
[synct]: https://raw.githubusercontent.com/golang/website/master/_content/blog/synctest.md
[fuzz]: https://raw.githubusercontent.com/golang/website/master/_content/doc/tutorial/fuzz.md
[route]: https://raw.githubusercontent.com/golang/website/master/_content/blog/routing-enhancements.md
[sec]: https://raw.githubusercontent.com/golang/website/master/_content/doc/security/best-practices.md
[diag]: https://raw.githubusercontent.com/golang/website/master/_content/doc/diagnostics.html
[pprof]: https://raw.githubusercontent.com/golang/website/master/_content/blog/pprof.md
[gcg]: https://raw.githubusercontent.com/golang/website/master/_content/doc/gc-guide.html
[gmp]: https://raw.githubusercontent.com/golang/website/master/_content/blog/container-aware-gomaxprocs.md

No slug disappears. Maps move out of `slices-maps` into `maps`; structs and method receivers move out of `structs-interfaces` into `structs`.

## Notes for writers (checked by running them)
- Bundled packages: bufio, bytes, cmp, container/heap, container/list, context, encoding/json, errors, fmt, io, iter, maps, math, math/rand, os, reflect, regexp, slices, sort, strconv, strings, sync, sync/atomic, time, unicode (and runtime, unicode/utf8, unsafe, io/fs as dependencies). No testing, net/http, log, log/slog.
- One thread (`GOMAXPROCS` 1): the unsynchronised `total++` example prints 1000. Do not use it in a predict.
- Deadlock, nil map and index panics show as they should. `int` is 64-bit.
- In `@code go`, `check` uses `reflect.DeepEqual`, so types must match exactly.
