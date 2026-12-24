---
title: Decisions
goal: Choose between branches, and spot the branch that can never run.
min: 8
---
@predict py
temp = 35
if temp > 20:
    print("warm")
elif temp > 30:
    print("hot")
else:
    print("cold")
== output
warm
== why
Python checks conditions from the top and stops at the **first** true one. 35 is over 20, so it never looks at `temp > 30`. The "hot" branch can never run: put the strictest test first.
@end

The indented lines belong to the condition above them. Four spaces is the convention, and the indentation isn't decoration: it's how Python knows where the branch ends.

Combine tests with `and`, `or` and `not`. You can also chain them the way you would on paper:

```py
if 13 <= age < 20:
    print("teenager")
```

@code py Fix the ticket price
This should charge 0 for under-5s, 50 for under-18s and seniors (65 and over), and 100 for everyone else. It's wrong for some ages. Fix it.
== starter
def ticket(age):
    if age < 18:
        return 50
    elif age < 5:
        return 0
    elif age > 65:
        return 50
    return 100
== solution
def ticket(age):
    if age < 5:
        return 0
    if age < 18 or age >= 65:
        return 50
    return 100
== tests
check("a 3-year-old", ticket(3), 0)
check("exactly 5", ticket(5), 50)
check("17", ticket(17), 50)
check("18", ticket(18), 100)
check("64", ticket(64), 100)
check("exactly 65", ticket(65), 50)
== wrong
def ticket(age):
    if age < 5:
        return 0
    elif age < 18:
        return 50
    elif age > 65:
        return 50
    return 100
== hint
There are two bugs. Try `ticket(3)` in your head, following the branches from the top.
== hint
The second bug sits on a boundary. What happens at exactly 65?
== why
Most bugs in decisions live on boundaries. When you test one, always try the edge itself and one step either side.
@end

@predict py
name = ""
if name:
    print("Hello", name)
else:
    print("Who are you?")
print(bool([]), bool([0]), bool("False"))
== output
Who are you?
False True True
== why
Empty things count as false: `""`, `[]`, `{}`, `0` and `None`. Anything else counts as true, including a list holding a zero, and the text `"False"`.
@end

@quiz Which test is true for every weekend day and nothing else?
- `day == "Sat" or "Sun"` | This reads as `(day == "Sat") or ("Sun")`, and the text "Sun" always counts as true. It's true every day.
+ `day in ("Sat", "Sun")` | Right, and it stays readable with ten options.
- `day == "Sat" and day == "Sun"` | One day can't be both, so this is never true.

@end

@ask
? What's the difference between `=` and `==`?
`=` attaches a name to a value. `==` asks whether two values are equal and answers `True` or `False`.
? When do I use `elif`, and when a new `if`?
`elif` means "only if nothing above matched". A separate `if` is always checked. If two things can both be true and both matter, use two `if`s.
? What does `is` do?
It asks whether two names point at the very same object. Use it for `None` (`if x is None`), and `==` for everything else.
@end

@card <code>if x == "a" or "b"</code>: what's wrong? :: The second half is just the text "b", which always counts as true. Write <code>if x in ("a", "b")</code>.
