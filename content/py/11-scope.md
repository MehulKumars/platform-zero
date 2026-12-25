---
title: Scope, and functions as values
goal: Say which variable each name means, and pass functions around.
min: 25
---
@predict py Two names called message. What does this print?
message = "outside"

def show():
    message = "inside"
    print(message)

show()
print(message)
== options
inside\ninside
inside\noutside
outside\noutside
== output
inside
outside
== why
The `message =` line inside `show` makes a **second** variable that belongs to the call of `show`. It has the same spelling as the outer one and nothing else in common with it. When the call ends, the inner variable is gone and the outer one still holds `"outside"`.
@end

A program can have many variables with the same name, so Python needs a fixed way to pick one. The part of the program where a name can be used is called its **scope**.

A name made inside a function is **local** to it. A name made at the outer level of the file, outside every function, is **global**. The names Python provides before your first line runs, such as `print` and `len`, are **built-ins**.

@rule Which variable does a name mean?
Python looks in up to four places and takes the first one that has the name.

1. **Local**: the current function.
2. **Enclosing**: any function that the current one is written inside, the nearest first.
3. **Global**: the outer level of the file.
4. **Built-in**: `print`, `len`, `range` and the rest.

If none has it, you get a `NameError`. Which function is "enclosing" depends on where the `def` is **written**, not on who calls it.
@end

@predict py Where is each name found?
size = 10

def outer():
    colour = "red"

    def inner():
        shape = "square"
        print(shape, colour, size)

    inner()

outer()
== output
square red 10
== why
`inner` uses three names and each is found at a different level.
== step 1
| global size = 10
The first line makes a global.
== step 12
`outer` is called. Nothing inside a function runs until it's called.
== step 4
| local to outer: colour = "red"
`colour` is local to this call of `outer`.
== step 10
`outer` calls `inner`, which it has just defined.
== step 7
| local to inner: shape = "square"
`shape` is local to `inner`.
== step 8
| out: square red 10
`shape` is found at once (local). `colour` isn't local, so Python looks in the enclosing function and finds it. `size` isn't in either function, so it comes from the global level. `print` itself is found last, among the built-ins.
@end

## Assigning makes a name local

Reading an outer variable works. Changing which value it holds is different, and this program shows how.

@predict py What happens?
count = 0

def add_one():
    count = count + 1
    print(count)

add_one()
== options
1
0
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
== output
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
== why
Before any of this runs, Python reads the whole body of `add_one`, sees `count = ...`, and decides that `count` is local **everywhere in that function**. So the `count` on the right of `=` is the local one too, and it has no value yet. The global `count` is never looked at.
@end

@walk py Why count = count + 1 fails
== code
count = 0

def add_one():
    count = count + 1
    print(count)

add_one()
== step 1
| global count = 0
A global called `count`.
== step 3
| row Local names of add_one: count
Python has compiled the whole file, which means it translated it into its own internal instructions. While doing that it listed the local names of `add_one`: any name the body assigns to. `count` is on the list, whether or not the assignment has run.
== step 7
The call starts. The local `count` exists as a name on the list, but it holds nothing.
== step 4
| ask: Which count does the right side read? :: the local one, which is empty | the global one, which is 0
To work out `count + 1`, Python needs `count`. It's on the local list, so only the local one counts. It's empty, and Python stops with `UnboundLocalError`.
@end

The name of the error says it: a **local** variable that is **unbound**, which means no value is attached to it yet.

@rule When a name is local
1. If a function assigns to a name **anywhere** in its body, that name is local for the **whole** body. `=`, `+=`, a `for` loop's variable and a nested `def` all count as assigning.
2. A parameter is local.
3. A line `global name` or `nonlocal name` switches this off for that name.
4. Changing what's **inside** an object is not assigning to the name. `items.append(x)`, which adds `x` to the end of the list `items`, doesn't make `items` local.
@end

@spot py This program crashes. Which line makes Python treat total as a local variable?
== code
total = 100  ~~ an ordinary global, and reading it from a function is allowed

def pay(amount):
    print("Before:", total)  ~~ the crash appears here, but reading a name never makes it local
    total = total - amount  #!!
    print("After:", total)  ~~ only reads the name

pay(30)  ~~ a normal call
== why
The traceback points at the first `print`, because that's where the empty local is first read. The cause is one line lower. An assignment anywhere in the body decides the matter for every line, including the lines above it.
@end

## Changing an outer variable

If a function really should rebind an outer name, say so. `global count` means "in this function, `count` is the global one". `nonlocal count` means "it's the one in an enclosing function".

```py
count = 0

def add_one():
    global count
    count = count + 1      # changes the global

def counter():
    seen = 0

    def bump():
        nonlocal seen
        seen = seen + 1    # changes counter's variable

    bump()
    return seen            # 1
```

Most of the time you don't need either one. A function that takes a value and returns the new one, `count = add_one(count)`, shows the change right where it happens.

@why Why you have to declare it
Python has no separate line for creating a variable: the first assignment does it. So it has to guess what `x = 5` inside a function means, and it guesses "a new local". The other guess would let any function overwrite a global by accident, only because both used a name like `total` or `i`. Requiring `global` makes the risky case visible to whoever reads the code. You don't need it for reading, or every call to `print` would need a declaration first.

`nonlocal` came later. Version 2.1 taught Python to read an enclosing function's variable, but there was still no way to rebind one until `nonlocal` arrived in Python 3.0.
@end

## Functions are values

`def` makes a function object and attaches a name to it. Like a number or a string, that object can be stored under another name, passed to a function, or returned from one. The name alone is the object; the parentheses call it.

```py
def shout(word):
    return word.upper() + "!"

say = shout          # no parentheses: the same function, second name
say("hi")            # "HI!"
```

For a tiny function used once, there's a shorter form. `lambda n: n * 2` makes a function with no name that takes `n` and returns `n * 2`. After the colon comes exactly one expression, and its value is returned without the word `return`.

@code py Do it twice
Write `apply_twice(f, x)`. It calls `f` on `x`, then calls `f` again on what came back, and returns the result.
== starter
def apply_twice(f, x):
    pass
== solution
def apply_twice(f, x):
    return f(f(x))
== tests
check("add three twice", apply_twice(lambda n: n + 3, 10), 16)
check("square twice", apply_twice(lambda n: n * n, 3), 81)
def shout(s):
    return s + "!"
check("works with a def function", apply_twice(shout, "go"), "go!!")
== wrong
def apply_twice(f, x):
    return f(x) + f(x)
== wrong
def apply_twice(f, x):
    f(x)
    return f(x)
== hint
`f` is a function. You call it the way you call any function, with parentheses.
== hint
Keep what the first call returns, and give that to `f` again.
== why
`f(f(x))` runs inside out: the inner call happens first and its result is the argument of the outer one. `apply_twice` doesn't know or care what `f` does, which is the point of passing functions in.
@end

## A function that remembers

A function can return a function it has just defined. The inner one keeps access to the variables of the outer call, even after that call has finished. A function together with the outer variables it uses is called a **closure**.

@walk py A greeter that remembers its greeting
== code
def make_greeter(greeting):
    def greet(name):
        return greeting + ", " + name
    return greet

hello = make_greeter("Hello")
yo = make_greeter("Yo")
print(hello("Asha"))
print(yo("Dev"))
== step 6
| hello's greeting = "Hello"
The call makes a local `greeting`, defines `greet` and returns it. `greet` isn't called yet. `hello` is now a name for that inner function.
== step 7
| yo's greeting = "Yo"
A second call makes a second, separate `greeting` and a second function.
== step 8
| out: Hello, Asha
`greeting` isn't local to `greet`, so Python takes it from the enclosing call, which is still kept alive for this function.
== step 9
| out: Yo, Dev
`yo` has its own `greeting`, so the two don't disturb each other.
@end

@code py Make a counter
Write `make_counter()`. It returns a function that takes no arguments and gives 1 the first time it's called, 2 the second time, and so on. Two counters must count separately.
== starter
def make_counter():
    pass
== solution
def make_counter():
    count = 0

    def step():
        nonlocal count
        count += 1
        return count

    return step
== tests
a = make_counter()
check("first call", a(), 1)
check("second call", a(), 2)
b = make_counter()
check("a new counter starts again", b(), 1)
check("the old one carries on", a(), 3)
== wrong
count = 0

def make_counter():
    def step():
        global count
        count += 1
        return count

    return step
== wrong
def make_counter():
    def step():
        count = 0
        count += 1
        return count

    return step
== hint
The count has to live somewhere that survives between calls. A local inside the returned function starts fresh every time.
== hint
Put `count = 0` in `make_counter`, define the inner function under it, and return the inner function **without** calling it.
== hint
`count += 1` assigns, so the inner function needs `nonlocal count`.
== why
Each call of `make_counter` makes its own `count`, so counters don't share. A single global would be shared by all of them, and a local inside `step` would be 0 again on every call.
@end

## A closure reads the variable later

A closure holds on to the **variable**, not a copy of the value it had. The value is looked up when the function runs.

@predict py Three functions made in a loop
functions = []
for i in range(3):
    functions.append(lambda: i)

print(functions[0](), functions[1](), functions[2]())
== options
0 1 2
2 2 2
3 3 3
== output
2 2 2
== why
All three lambdas look up the same `i`. By the time any of them is called, the loop has finished and `i` is 2.
== step 1
| functions = []
An empty list to collect the functions.
== step 3
| i = 0
| functions = [λ]
The first lambda is stored. Its body, `i`, has **not** run, so no 0 was saved in it.
== step 3
| i = 1
| functions = [λ, λ]
The loop moves `i` on and stores a second function.
== step 3
| i = 2
| functions = [λ, λ, λ]
A third. The loop ends and `i` stays at 2.
== step 5
| out: 2 2 2
Now each function runs, looks up `i`, and finds 2.
@end

The usual fix is a default value. Defaults are worked out **once, when the function is made**, so `lambda i=i: i` stores the current `i` in a parameter of its own. The left `i` is the new parameter and the right `i` is the loop's variable.

@code py Give each button its own number
`make_buttons(n)` should return `n` functions. Calling function number `k` (counting from 0) should give `"button k"`. Right now they all report the last one.
== starter
def make_buttons(n):
    buttons = []
    for i in range(n):
        buttons.append(lambda: "button " + str(i))
    return buttons
== solution
def make_buttons(n):
    buttons = []
    for i in range(n):
        buttons.append(lambda i=i: "button " + str(i))
    return buttons
== tests
b = make_buttons(3)
check("three functions", len(b), 3)
check("the first one", b[0](), "button 0")
check("the middle one", b[1](), "button 1")
check("the last one", b[2](), "button 2")
== wrong
def make_buttons(n):
    buttons = []
    for i in range(n):
        j = i
        buttons.append(lambda: "button " + str(j))
    return buttons
== hint
When is `i` looked up: while the loop runs, or when the button is called?
== hint
Each lambda needs a value of its own, saved at the moment it's made. Which part of a function is worked out at that moment?
== why
Copying `i` into another name, `j`, inside the loop doesn't help: there's still only one `j`, and it ends at the last value, because a loop body isn't a scope of its own. A default argument is different, since every function stores its own.
@end

## Chaining any number of functions

@code py Compose
Write `compose` so that `compose(f, g, h)` returns a **new function**. Calling it with `x` gives `f(g(h(x)))`: the function written last runs first. With no functions at all, the new function gives back `x` unchanged.
== starter
def compose(*fns):
    pass
== solution
def compose(*fns):
    def run(x):
        for i in range(len(fns) - 1, -1, -1):
            x = fns[i](x)
        return x

    return run
== tests
def add_one(n):
    return n + 1
def double(n):
    return n * 2
check("the last one runs first", compose(add_one, double)(5), 11)
check("other way round", compose(double, add_one)(5), 12)
check("three functions", compose(str, double, add_one)(3), "8")
check("no functions", compose()(7), 7)
f = compose(double)
check("can be called again", [f(1), f(4)], [2, 8])
== wrong
def compose(*fns):
    def run(x):
        for f in fns:
            x = f(x)
        return x

    return run
== wrong
def compose(*fns):
    def run(x):
        for i in range(len(fns) - 1, 0, -1):
            x = fns[i](x)
        return x

    return run
== hint
`compose` doesn't get `x`. It returns an inner function that does, and that function uses `fns` as a closure.
== hint
Inside the inner function, feed `x` through one function at a time, keeping the result in `x`.
== hint
You need to start at the last function: `range(len(fns) - 1, -1, -1)` counts down to position 0.
== why
`compose` only builds; nothing is applied until you call what it returns. `x` is a parameter of `run`, so assigning to it is fine without any declaration, and `fns` is only read.
@end

@deep Hiding a built-in by accident
Built-ins are searched last, so any name of yours wins over them. After `list = [1, 2]`, the word `list` means your list, and `list("abc")` fails with `TypeError: 'list' object is not callable`. In a function the damage stays inside that function. At the global level it lasts for the rest of the program.
@end

@ask
? Do `if` and `for` blocks have their own scope?
No. Functions do, and so do modules, classes and comprehensions, which you'll meet later. A name first assigned inside an `if` or a loop is still usable after it, in the same function.
? Are global variables bad?
A global that never changes, such as a tax rate, is fine and common. Globals that many functions change are hard to follow, because any call might have altered them. Pass values in and return results instead.
? When should I use lambda and when def?
Use `lambda` when the function is one short expression handed straight to something else. If you'd give it a name, or it needs two lines, write `def`.
? Why does `items.append(x)` work on a global without `global`?
Because no name is rebound. Python looks up `items`, finds the global list, and asks that list to change.
@end

@card A function assigns to <code>x</code> on its last line and reads it on its first. What happens? :: <code>UnboundLocalError</code>. Assigning anywhere makes <code>x</code> local for the whole body.
@card In what order does Python look up a name? :: Local, enclosing function, global, built-in.
@card Why do lambdas made in a loop all give the last value, and what fixes it? :: They look the loop variable up when called. <code>lambda i=i: ...</code> stores the current value as a default.
