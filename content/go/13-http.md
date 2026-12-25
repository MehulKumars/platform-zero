---
title: HTTP servers
goal: Write handlers that check their input and fail safely.
min: 30
needs: go/testing, go/select-context
---
A web server receives a **request** (a method such as `GET`, a path such as `/books/12`, some headers and maybe a body) and sends back a **response** (a status number, headers and a body). Go's `net/http` package does the networking. You write the part in the middle, called a **handler**.

```go
func hello(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "hello")
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /hello", hello)
	log.Fatal(http.ListenAndServe(":8080", mux))
}
```

`r` is the request and `w` is where the response goes. The **mux** (router) picks a handler by method and path. Anything with a `ServeHTTP(w, r)` method is an `http.Handler`, and `http.HandlerFunc` turns a plain function into one.

`net/http` isn't available in this browser. Run server code on your own computer. The exercises use two small structs, `Request` and `Response`, so you can practise the same logic.

## Which handler gets the request

Since Go 1.22 a pattern can name a method and have wildcards in braces.

```go
mux.HandleFunc("GET /books/{id}", showBook)   // id := r.PathValue("id")
```

@rule How patterns match
- `GET /books` matches that path only. A `GET` pattern also serves `HEAD`.
- `{id}` matches exactly one segment, the part between two slashes.
- `{rest...}` matches everything that remains.
- A pattern ending in `/`, such as `/static/`, matches everything that starts with it. `/{$}` matches only `/`.
- When two patterns match, the **more specific** one wins, whatever order you registered them in.
- If neither is more specific, registering the second one panics at start-up.
- If the path matches but no method does, the answer is `405 Method Not Allowed`.
@end

@quiz The mux has `GET /books/{id}` and `GET /books/new`. A request is `GET /books/new`. Which runs?
- `/books/{id}`, if it was registered first | Order plays no part.
+ `/books/new` | Right. It matches fewer requests than `{id}` does, so it's more specific.
- Neither, this panics | They overlap, but one is clearly narrower. A panic is for overlaps where neither is.
@end

@code go Write the matcher
`Match("GET /books/{id}", method, path)` reports whether the request fits, and returns the wildcard values by name. Only plain segments and `{name}` wildcards are needed. A wildcard can't be empty.
== starter
package main

func Match(pattern, method, path string) (map[string]string, bool) {
	return nil, false
}
== solution
package main

import "strings"

func Match(pattern, method, path string) (map[string]string, bool) {
	want, route, _ := strings.Cut(pattern, " ")
	if method != want {
		return nil, false
	}
	a := strings.Split(route, "/")
	b := strings.Split(path, "/")
	if len(a) != len(b) {
		return nil, false
	}
	values := map[string]string{}
	for i, seg := range a {
		if strings.HasPrefix(seg, "{") && strings.HasSuffix(seg, "}") {
			if b[i] == "" {
				return nil, false
			}
			values[seg[1:len(seg)-1]] = b[i]
		} else if seg != b[i] {
			return nil, false
		}
	}
	return values, true
}
== tests
v, ok := Match("GET /books/{id}", "GET", "/books/12")
check("finds the id", ok && v["id"] == "12", true)
v, ok = Match("GET /shops/{shop}/books/{id}", "GET", "/shops/leeds/books/7")
check("two wildcards", ok && v["shop"] == "leeds" && v["id"] == "7", true)
_, ok = Match("GET /books/{id}", "DELETE", "/books/12")
check("the method must match", ok, false)
_, ok = Match("GET /books/{id}", "GET", "/books/12/pages")
check("no extra segments", ok, false)
_, ok = Match("GET /books/{id}", "GET", "/books/")
check("a wildcard cannot be empty", ok, false)
_, ok = Match("GET /books/{id}", "GET", "/films/12")
check("plain segments must be equal", ok, false)
== hint
`strings.Cut(pattern, " ")` separates the method from the path.
== hint
Split both paths on `/`. They must have the same number of parts, compared one by one.
== wrong
package main

import "strings"

func Match(pattern, method, path string) (map[string]string, bool) {
	want, route, _ := strings.Cut(pattern, " ")
	prefix, rest, _ := strings.Cut(route, "{")
	if method != want || !strings.HasPrefix(path, prefix) {
		return nil, false
	}
	return map[string]string{strings.TrimSuffix(rest, "}"): path[len(prefix):]}, true
}
== why
Matching segment by segment is what stops `{id}` from swallowing `12/pages`.
@end

## Writing the response

A response goes out in this order: **headers, then status, then body**.

```go
w.Header().Set("Content-Type", "application/json")
w.WriteHeader(http.StatusCreated)
json.NewEncoder(w).Encode(book)
```

The first write to the body sends the status and headers. If you haven't chosen a status by then, it's 200.

@quiz A handler writes the body and then calls `w.WriteHeader(404)`. What does the client see?
- 404 with the body | The status line travels before the body, and it has already gone.
+ 200 with the body | Right. The first write sent 200. The later call changes nothing and Go logs a complaint.
- A crash | The server keeps running, which is why this can go unnoticed.
@end

`http.Error(w, message, code)` writes an error response. It does **not** end your function.

@spot go An empty title gets an error message, and the book is saved anyway. Which line is the mistake, by what it leaves out?
== code
func create(w http.ResponseWriter, r *http.Request) {
	var in struct{ Title string }
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		http.Error(w, "bad JSON", http.StatusBadRequest)
		return  ~~ this one stops as it should
	}
	if in.Title == "" {
		http.Error(w, "title is required", http.StatusBadRequest)  //!!
	}
	save(in.Title)  ~~ correct, as long as bad input never gets here
	w.WriteHeader(http.StatusCreated)  ~~ right status for a new thing
}
== why
There's no `return` after that `http.Error`. The function runs on, saves the empty title and then tries to send a second status.
@end

@order go A handler that refuses an empty name, then answers properly
== lines
package main
import "fmt"
func main() {
	handle := func(name string) {
		header := "none"
		if name == "" {
			fmt.Println("status 400, type", header)
			return
		}
		header = "json"
		fmt.Println("status 201, type", header)
		fmt.Println("body", name)
	}
	handle("")
	handle("Mina")
}
== output
status 400, type none
status 201, type json
body Mina
== why
Check the input first and leave if it's bad. For a good request, set headers, then send the status, then the body.
== extra
		header := "json"
@end

## Input and shared state

Treat every request as hostile until checked. Limit how much you'll read before decoding:

```go
r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // at most 1 MiB
```

Each request runs in **its own goroutine**. A map or counter that handlers share needs a mutex, as in the last two lessons. `r.Context()` is cancelled when the client goes away, so pass it to database calls and other slow work.

## Middleware

A **middleware** is a function that takes a handler and returns a new handler that does something before or after calling the old one. Logging, checking a password and recovering from panics are written this way.

```go
func logging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Println(r.Method, r.URL.Path, time.Since(start))
	})
}
```

@walk go One request through two layers
== code
handler := logging(requireKey(showBook))
// inside logging:     log "in", next, log "out"
// inside requireKey:  check the key, then next
== step 1
| row call stack: logging
A request arrives. The outermost wrapper runs first.
== step 2
| row call stack: logging | requireKey
| row log: in
`logging` notes the start and calls `next`, which is `requireKey`.
== step 3
| row call stack: logging | requireKey
| key = missing
| row log: in
The key check fails.
== step 3
| ask: Does showBook run, and does logging still write "out"? :: showBook doesn't run, logging still writes | neither happens | both happen
| row call stack: logging
| status = 401
| row log: in | out 401
`requireKey` writes 401 and returns without calling `next`. Control comes back to `logging`, after its `next` line, as from any function call.
@end

@code go Build the chain
Write `RequireKey`, which answers 401 with body `"no key"` unless the header `X-Key` equals `key`, and `Chain`, which wraps `h` so that the **first** middleware listed is the outermost.
== starter
package main

type Request struct {
	Path    string
	Headers map[string]string
}

type Response struct {
	Status int
	Body   string
}

type Handler func(Request) Response
type Middleware func(Handler) Handler

func RequireKey(key string) Middleware {
	return func(next Handler) Handler {
		return next
	}
}

func Chain(h Handler, mws ...Middleware) Handler {
	return h
}
== solution
package main

type Request struct {
	Path    string
	Headers map[string]string
}

type Response struct {
	Status int
	Body   string
}

type Handler func(Request) Response
type Middleware func(Handler) Handler

func RequireKey(key string) Middleware {
	return func(next Handler) Handler {
		return func(r Request) Response {
			if r.Headers["X-Key"] != key {
				return Response{401, "no key"}
			}
			return next(r)
		}
	}
}

func Chain(h Handler, mws ...Middleware) Handler {
	for i := len(mws) - 1; i >= 0; i-- {
		h = mws[i](h)
	}
	return h
}
== tests
import "strings"
var seen []string
tag := func(name string) Middleware {
	return func(next Handler) Handler {
		return func(r Request) Response {
			seen = append(seen, name+" in")
			res := next(r)
			seen = append(seen, name+" out")
			return res
		}
	}
}
calls := 0
h := Chain(func(Request) Response { calls++; return Response{200, "ok"} }, tag("a"), RequireKey("s3"), tag("b"))
check("no key is refused", h(Request{Path: "/"}), Response{401, "no key"})
check("the handler did not run", calls, 0)
check("only the outer layer saw it", strings.Join(seen, ", "), "a in, a out")
seen = nil
check("the right key gets through", h(Request{Headers: map[string]string{"X-Key": "s3"}}), Response{200, "ok"})
check("first listed is outermost", strings.Join(seen, ", "), "a in, b in, b out, a out")
== hint
`RequireKey` returns a middleware, which returns a handler. That's two nested functions.
== hint
The last middleware wraps `h` first, so loop over `mws` backwards.
== wrong
package main

type Request struct {
	Path    string
	Headers map[string]string
}

type Response struct {
	Status int
	Body   string
}

type Handler func(Request) Response
type Middleware func(Handler) Handler

func RequireKey(key string) Middleware {
	return func(next Handler) Handler {
		return func(r Request) Response {
			if r.Headers["X-Key"] != key {
				return Response{401, "no key"}
			}
			return next(r)
		}
	}
}

func Chain(h Handler, mws ...Middleware) Handler {
	for _, mw := range mws {
		h = mw(h)
	}
	return h
}
== why
Each wrap goes around what's there already, so the last one applied is on the outside. Going backwards makes the list read in the order requests meet it.
@end

@why Why a handler is so small
The whole interface is one method that takes a writer and a request. So middleware needs no framework: it's a function from handler to handler. Before 1.22 the standard router couldn't match on method or read values from the path, and most projects added a third-party router for that. Putting both into `ServeMux` removed that need for many of them.
@end

## Running it for real

`http.ListenAndServe` uses a server with **no timeouts**, so a client that sends its request very slowly can hold a connection open for as long as it likes. Configure your own:

```go
srv := &http.Server{
	Addr:              ":8080",
	Handler:           mux,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       15 * time.Second,
	WriteTimeout:      15 * time.Second,
	IdleTimeout:       60 * time.Second,
}
```

When you deploy a new version, call `srv.Shutdown(ctx)`. It stops accepting connections and waits for requests in progress, until `ctx` ends. `ListenAndServe` returns as soon as shutdown starts, so wait for `Shutdown` to return before leaving `main`.

For tests, `net/http/httptest` gives you a fake writer. No network is involved:

```go
w := httptest.NewRecorder()
r := httptest.NewRequest("GET", "/books/12", nil)
mux.ServeHTTP(w, r)
if w.Code != http.StatusOK { t.Errorf("status %d", w.Code) }
```

@code go Limit each client
A **token bucket** allows bursts and then a steady rate. Each client starts with `capacity` tokens. `Allow` spends one and returns true, or returns false when there are none. One token comes back every `every`, never above `capacity`. Time comes from `now`. Handlers call `Allow` from many goroutines.
== starter
package main

import "time"

type Limiter struct {
	capacity int
	every    time.Duration
	now      func() time.Time
}

func NewLimiter(capacity int, every time.Duration, now func() time.Time) *Limiter {
	return &Limiter{capacity: capacity, every: every, now: now}
}

func (l *Limiter) Allow(client string) bool {
	return true
}
== solution
package main

import (
	"sync"
	"time"
)

type bucket struct {
	tokens int
	filled time.Time
}

type Limiter struct {
	capacity int
	every    time.Duration
	now      func() time.Time
	mu       sync.Mutex
	clients  map[string]*bucket
}

func NewLimiter(capacity int, every time.Duration, now func() time.Time) *Limiter {
	return &Limiter{capacity: capacity, every: every, now: now, clients: map[string]*bucket{}}
}

func (l *Limiter) Allow(client string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	t := l.now()
	b, ok := l.clients[client]
	if !ok {
		b = &bucket{l.capacity, t}
		l.clients[client] = b
	}
	if earned := int(t.Sub(b.filled) / l.every); earned > 0 {
		b.tokens += earned
		b.filled = b.filled.Add(time.Duration(earned) * l.every)
	}
	if b.tokens >= l.capacity {
		b.tokens = l.capacity
		b.filled = t
	}
	if b.tokens == 0 {
		return false
	}
	b.tokens--
	return true
}
== tests
import (
	"sync"
	"sync/atomic"
	"time"
)
at := time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC)
l := NewLimiter(3, time.Second, func() time.Time { return at })
take := func(c string, n int) (got int) {
	for range n {
		if l.Allow(c) {
			got++
		}
	}
	return got
}
check("a burst up to capacity", take("ann", 10), 3)
check("clients are separate", take("bob", 1), 1)
at = at.Add(600 * time.Millisecond)
check("not a whole token yet", take("ann", 1), 0)
at = at.Add(600 * time.Millisecond)
check("one is back, and part-time was not lost", take("ann", 5), 1)
at = at.Add(800 * time.Millisecond)
check("the next is due 2 s after the start", take("ann", 5), 1)
at = at.Add(time.Hour)
check("never more than capacity", take("ann", 10), 3)
slow := NewLimiter(5, time.Hour, func() time.Time {
	time.Sleep(time.Millisecond)
	return at
})
var wg sync.WaitGroup
var allowed atomic.Int64
for range 40 {
	wg.Go(func() {
		if slow.Allow("eve") {
			allowed.Add(1)
		}
	})
}
wg.Wait()
check("40 at once still get only 5", allowed.Load(), int64(5))
== hint
Keep a map from client to its token count and the time of the last refill, and guard it with a mutex.
== hint
Whole tokens earned are `t.Sub(filled) / every`. Move `filled` forward by exactly that many periods, so the leftover time still counts.
== hint
A full bucket stores nothing extra: when it's at capacity, set `filled` to the current time.
== wrong
package main

import (
	"sync"
	"time"
)

type bucket struct {
	tokens int
	filled time.Time
}

type Limiter struct {
	capacity int
	every    time.Duration
	now      func() time.Time
	mu       sync.Mutex
	clients  map[string]*bucket
}

func NewLimiter(capacity int, every time.Duration, now func() time.Time) *Limiter {
	return &Limiter{capacity: capacity, every: every, now: now, clients: map[string]*bucket{}}
}

func (l *Limiter) Allow(client string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	t := l.now()
	b, ok := l.clients[client]
	if !ok {
		b = &bucket{l.capacity, t}
		l.clients[client] = b
	}
	b.tokens = min(l.capacity, b.tokens+int(t.Sub(b.filled)/l.every))
	b.filled = t
	if b.tokens == 0 {
		return false
	}
	b.tokens--
	return true
}
== why
Setting `filled = t` on every call throws away the part of a period already waited, so a client who asks often never earns a token. A real server would also delete buckets that haven't been used for a while, or the map grows for ever.
@end

@deep Three more things before you go public
**SQL.** Never build a query by joining strings with user input. Pass values separately, as in `db.QueryContext(ctx, "SELECT title FROM books WHERE id = ?", id)`. The placeholder's spelling depends on the database driver.

**HTML.** Use `html/template`, which escapes values for the place they land in. `text/template` doesn't.

**Errors and dependencies.** Log the real error and send the client a short message, because internal errors can reveal table names and file paths. Run `govulncheck` to find known security holes in code you actually call.
@end

@ask
? Do I need a web framework?
For many services the standard library is enough. Frameworks add conveniences such as binding and validation, and tie your handlers to their types.
? Where do handlers get the database from?
Make them methods on a struct that holds it, such as `func (s *server) showBook(w, r)`. A test builds that struct with a fake.
? What happens if a handler panics?
`net/http` recovers it, logs it and drops that connection. A goroutine the handler started is not covered, and its panic ends the program.
@end

@card In what order do you write a response? :: Headers, then status, then body. The first body write sends a 200 if you chose nothing.
@card What must usually follow <code>http.Error</code>? :: <code>return</code>. It writes a response and doesn't stop your function.
@card Why configure your own <code>http.Server</code>? :: The default has no timeouts, so slow clients can hold connections open.
