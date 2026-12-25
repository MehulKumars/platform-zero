---
title: Tests that catch you
goal: Write tests that fail for the right reason, then trust your code because of them.
min: 30
checkpoint: yes
---
@quiz `largest(nums)` should return the biggest number in a list. It passes `largest([3, 9, 2]) == 9` and `largest([5]) == 5`. Which new test is most likely to find a bug?
+ A list where every number is negative | Right. A common version starts with `best = 0` and compares upwards. It passes both tests and returns 0 for `[-4, -2]`.
- Another list of three positive numbers | It exercises the same path as the first test. If that one passed, this one almost surely will.
- The same test run a second time | The function has no memory and no randomness, so it can't give a different answer.
@end

A **test** is code that runs your code and checks the answer. You've been running other people's tests all through this course. Now you write them.

The smallest one is `assert`. It does nothing when the condition is true, and raises `AssertionError` with your message when it's false.

```py
def initials(name):
    return "".join(part[0] for part in name.split()).upper()

got = initials("ada lovelace")
assert got == "AL", f"got {got!r}"
```

`!r` inside an f-string shows the value as `repr` would, with quotes, so you can tell `'7'` from `7`.

@rule What to test
1. **A normal case**, the reason the function exists.
2. **The edges**: empty input, exactly one item, zero, negative numbers, and each limit in the rules. For "10 or more", test 9 and 10.
3. **The error cases**: what should be refused, and with which exception.
4. **Every bug you've fixed**: add the input that broke it, so it can't come back unnoticed.

Give each check one reason to fail.
@end

## A bug, a test, a fix

When you find a bug, write the test **before** you fix it. A test you've never seen fail might not be testing anything.

@walk py Forty-one orders on pages of ten
A shop shows `per_page` orders on each page. Someone reports that the newest order is missing.
== code
def pages(items, per_page):
    return items // per_page

def test_part_page():
    assert pages(41, 10) == 5
== step 2
| report = "41 orders, only 4 pages"
The code divides and rounds down, so a part-filled page is lost. Don't fix it yet.
== step 5
| test = "fails"
Write the report as a test. Run it: `pages(41, 10)` gives 4 and the test fails. Now you know the test can see the bug.
== step 2
| ask: Which line fixes it for 40, 41 and 0 orders? :: return (items + per_page - 1) // per_page | return items // per_page + 1 | return round(items / per_page)
| fix = "(items + per_page - 1) // per_page"
Adding one less than a page before dividing pushes any remainder over into a new page. `+ 1` would give 5 pages for 40 orders, and `round` would give 4 for 41.
== step 5
| test = "passes"
Run the same test again. It passes. Keep it, and add `pages(40, 10) == 4` and `pages(0, 10) == 0` beside it.
@end

@why Why keep the tests
You could check the function by printing its result and looking. That works once. A week later you change the code, and you won't remember to try all the old inputs or what each should give.

A test writes down a promise about the code in a form the machine can check in a second, every time. That lets you rearrange or speed up code without fear of breaking what worked. The cost is that tests are code too: they take time to write, and they need changing when the promise itself changes.
@end

## unittest, the built-in framework

One failed `assert` at the top level stops the whole program, so the checks after it never run. A test framework runs every test on its own and reports them all. Python comes with `unittest`.

```py
import unittest

class CartTest(unittest.TestCase):
    def setUp(self):              # runs before each test
        self.cart = []

    def test_starts_empty(self):
        self.assertEqual(len(self.cart), 0)

    def test_add(self):
        self.cart.append("tea")
        self.assertEqual(self.cart, ["tea"])
```

Copy this shape for now: a `class` that builds on `unittest.TestCase`, with functions inside whose names start with `test`. `self` is how those functions share data. Classes get their own lesson next.

| Method | Checks |
|---|---|
| `self.assertEqual(got, want)` | `got == want`, and shows both if not |
| `self.assertTrue(x)` | `x` is truthy |
| `self.assertAlmostEqual(a, b)` | equal to 7 decimal places, for floats |
| `with self.assertRaises(ValueError):` | the indented block raises `ValueError` |

In this browser, run a test class like this:

```py
suite = unittest.TestLoader().loadTestsFromTestCase(CartTest)
unittest.TextTestRunner().run(suite)
```

The usual `unittest.main()` reports "Ran 0 tests" here, because of how the browser runs your code. On your own machine, put tests in files named like `test_cart.py` and run `python -m unittest`, which finds them. Many projects use **pytest** instead, a package you install, where a test is a plain function with a plain `assert`.

@predict py A **failure** is a false assertion. An **error** is any other exception.
import unittest, io

def with_tax(price):
    return price * 1.05

class TaxTest(unittest.TestCase):
    def test_round_price(self):
        self.assertEqual(with_tax(100), 105)
    def test_paise(self):
        self.assertAlmostEqual(with_tax(19.99), 20.9895)
    def test_free(self):
        self.assertEqual(with_tax(0), 1)
    def test_text(self):
        with_tax("10")
    def check_big(self):
        self.assertEqual(with_tax(1000), 0)

suite = unittest.TestLoader().loadTestsFromTestCase(TaxTest)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print(result.testsRun, len(result.failures), len(result.errors))
== options
5 2 1
4 1 1
4 2 0
== output
4 1 1
== why
`check_big` doesn't start with `test`, so it never runs, however wrong it is. `test_free` expects the wrong value, which is a failure. `test_text` multiplies a string by a float, raising `TypeError`, which counts as an error. The other two pass. The `stream` argument only hides the printed report.
@end

@spot py This test passes even though double(4) returns 16. Which line can never fail?
== code
def double(n):
    return n * n  ~~ this is the bug the test should have caught

def test_double():
    got = double(4)  ~~ calling the function and keeping the result is fine
    assert (got == 8, "double of 4 is 8")  #!!

test_double()  ~~ the test does need to be called
print("all tests passed")
== why
The brackets make a **tuple** of two things, and a tuple with items in it is truthy. So the `assert` never fails. Write `assert got == 8, "double of 4 is 8"`, without the outer brackets. Making a new test fail once would have exposed this.
@end

## Write code that can be tested

A test is easiest when the function takes everything it needs as arguments and returns its answer. Such a function is called **pure** if it also changes nothing outside itself. Keep reading files, printing and asking for the time at the edges of your program, and put the decisions in pure functions.

Each test then has three steps: **arrange** the inputs, **act** by calling the function once, **assert** on what came back.

Check **what** the function promises, not **how** it does it. A test that demands a particular helper is called breaks when you tidy the code, although nothing is wrong.

@quiz `greeting()` calls `datetime.now()` inside and returns "Good morning" before noon. How should you make it testable?
- Run the tests only in the morning | The afternoon branch would never be checked, and the tests would fail after lunch.
+ Change it to `greeting(hour)` and pass the hour in | Now a test can ask for 11, 12 and 0 at any time of day. The one call to `datetime.now()` moves out to the caller.
- Accept either greeting in the test | That test passes even if morning and afternoon are swapped.
@end

A passing test shows that the code is right **for that input**. It says nothing about the inputs you didn't try, so choose them with care.

@code py Tests that catch bad medians
Write `run_tests(median)`. It's handed a function and must raise `AssertionError` (or let another exception out) if the function breaks any of these promises, and finish quietly if it keeps them all.

1. Returns the middle value of the numbers in sorted order.
2. With an even count, returns the mean of the two middle values.
3. Doesn't change the list it was given.
4. Raises `ValueError` for an empty list.

It will be run against one correct function and four broken ones.
== starter
def run_tests(median):
    assert median([1, 2, 3]) == 2
== solution
def run_tests(median):
    assert median([3, 1, 2]) == 2, "sorts first"
    assert median([4, 1, 3, 2]) == 2.5, "mean of the middle two"
    data = [3, 1, 2]
    median(data)
    assert data == [3, 1, 2], "input unchanged"
    try:
        median([])
    except ValueError:
        pass
    else:
        raise AssertionError("an empty list must be refused")
== tests
def good(nums):
    if not nums:
        raise ValueError("empty")
    s = sorted(nums)
    m = len(s) // 2
    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2
def unsorted(nums):
    if not nums:
        raise ValueError("empty")
    m = len(nums) // 2
    return nums[m] if len(nums) % 2 else (nums[m - 1] + nums[m]) / 2
def upper(nums):
    if not nums:
        raise ValueError("empty")
    return sorted(nums)[len(nums) // 2]
def mutates(nums):
    if not nums:
        raise ValueError("empty")
    nums.sort()
    return good(nums)
def quiet(nums):
    return good(nums) if nums else 0
def caught(fn):
    try:
        run_tests(fn)
    except Exception:
        return True
    return False
check("accepts a correct median", caught(good), False)
check("catches one that doesn't sort", caught(unsorted), True)
check("catches a wrong even-length answer", caught(upper), True)
check("catches one that changes your list", caught(mutates), True)
check("catches one that accepts an empty list", caught(quiet), True)
== wrong
def run_tests(median):
    assert median([1, 2, 3]) == 2
    assert median([1, 2, 3, 4]) == 2.5
    try:
        median([])
    except ValueError:
        pass
    else:
        raise AssertionError("empty")
== wrong
def run_tests(median):
    data = [3, 1, 2]
    assert median(data) == 2
    assert median([4, 1, 3, 2]) == 2.5
    assert median(data) == 2
    try:
        median([])
    except ValueError:
        pass
== hint
Write one check per promise. If your test lists are already in order, what can't they tell you?
== hint
For promise 3, keep the list in a name, call the function, then compare the list with what it was.
== hint
For promise 4, use `try`, `except ValueError: pass`, and `else: raise AssertionError(...)`. Without the `else`, a function that returns normally slips through.
== why
Each broken function is right on the inputs a hurried test uses. Sorted test data hides a missing sort, and a `try` with no `else` passes a function that never raises.
@end

@code py Fix it until the tests pass
`load_prices(path)` reads lines such as `tea:15` into `{"tea": 15.0}`. These tests describe it:

```py
# a file containing "tea:15\n\nbun:40.5\n"
assert load_prices(path) == {"tea": 15.0, "bun": 40.5}
assert load_prices("no_such_file.txt") == {}
# a file containing "tea:15\nbun:cheap\n" raises ValueError,
# and the message contains "line 2"
```

A line with no colon is bad in the same way. Fix the function.
== starter
def load_prices(path):
    prices = {}
    f = open(path, encoding="utf-8")
    for line in f.read().split("\n"):
        name, price = line.split(":")
        prices[name] = price
    return prices
== solution
def load_prices(path):
    prices = {}
    try:
        with open(path, encoding="utf-8") as f:
            for number, line in enumerate(f, start=1):
                if not line.strip():
                    continue
                try:
                    name, price = line.split(":")
                    prices[name] = float(price)
                except ValueError as e:
                    raise ValueError(f"bad price on line {number}") from e
    except FileNotFoundError:
        return {}
    return prices
== tests
from pathlib import Path
Path("t_prices.txt").write_text("tea:15\n\nbun:40.5\n", encoding="utf-8")
Path("t_bad.txt").write_text("tea:15\nbun:cheap\n", encoding="utf-8")
Path("t_colon.txt").write_text("tea:15\n\nbun 40\n", encoding="utf-8")
Path("t_missing.txt").unlink(missing_ok=True)
def message(path):
    try:
        load_prices(path)
    except ValueError as e:
        return str(e)
    return "no ValueError"
check("reads prices as numbers", load_prices("t_prices.txt"), {"tea": 15.0, "bun": 40.5})
check("a missing file is empty", load_prices("t_missing.txt"), {})
check("names the bad line", "line 2" in message("t_bad.txt"), True)
check("counts blank lines when numbering", "line 3" in message("t_colon.txt"), True)
== wrong
def load_prices(path):
    prices = {}
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                if ":" not in line:
                    continue
                name, price = line.split(":")
                prices[name] = float(price)
    except FileNotFoundError:
        return {}
    return prices
== wrong
def load_prices(path):
    prices = {}
    try:
        with open(path, encoding="utf-8") as f:
            lines = [line for line in f if line.strip()]
    except FileNotFoundError:
        return {}
    for number, line in enumerate(lines, start=1):
        try:
            name, price = line.split(":")
            prices[name] = float(price)
        except ValueError:
            raise ValueError(f"bad price on line {number}")
    return prices
== hint
Take one promise at a time: blank lines, then numbers, then the missing file, then the line number.
== hint
`enumerate(f, start=1)` gives each line with its number. Skip blank ones inside the loop, so they're still counted.
== why
Skipping every line without a colon makes the blank-line test pass and loses a mistyped line such as `bun 40` without any error. Removing blank lines before numbering sends whoever reads the error to the wrong line.
@end

@code py Tests first: a password rule
`problems(password, username)` returns a list of what's wrong, in this order, with all that apply:

- `"short"`: fewer than 10 characters
- `"digit"`: no digit
- `"space"`: a space at the start or end
- `"username"`: contains the username, ignoring capitals. An empty username never counts.

A good password gives `[]`. Write `run_tests(problems)` **first**, with asserts that would catch a wrong version. Then write `problems`. Your tests will be run against a correct function and several that each get one rule slightly wrong.
== starter
def run_tests(problems):
    assert problems("correcthorse9", "ana") == []

def problems(password, username):
    return []
== solution
def run_tests(problems):
    assert problems("correcthorse9", "ana") == []
    assert problems("abcdefgh1", "zed") == ["short"]
    assert problems("abcdefghi1", "zed") == []
    assert problems("abc", "zed") == ["short", "digit"]
    assert problems(" abcdefghi1", "zed") == ["space"]
    assert problems("abcdefghi1 ", "zed") == ["space"]
    assert problems("myANAword123", "Ana") == ["username"]
    assert problems("abcdefghi1", "") == []

def problems(password, username):
    found = []
    if len(password) < 10:
        found.append("short")
    if not any(c.isdigit() for c in password):
        found.append("digit")
    if password.startswith(" ") or password.endswith(" "):
        found.append("space")
    if username and username.lower() in password.lower():
        found.append("username")
    return found
== tests
def ref(p, u):
    out = []
    if len(p) < 10: out.append("short")
    if not any(c.isdigit() for c in p): out.append("digit")
    if p != p.strip(" "): out.append("space")
    if u and u.lower() in p.lower(): out.append("username")
    return out
def off_by_one(p, u):
    r = [x for x in ref(p, u) if x != "short"]
    return (["short"] if len(p) <= 10 else []) + r
def front_only(p, u):
    r = ref(p, u)
    return r if p.startswith(" ") else [x for x in r if x != "space"]
def case_matters(p, u):
    r = [x for x in ref(p, u) if x != "username"]
    return r + (["username"] if u and u in p else [])
def empty_name(p, u):
    r = [x for x in ref(p, u) if x != "username"]
    return r + (["username"] if u.lower() in p.lower() else [])
def first_only(p, u):
    return ref(p, u)[:1]
def caught(fn):
    try:
        run_tests(fn)
    except Exception:
        return True
    return False
check("your function: a good password", problems("river-stone-42", "kim"), [])
check("your function: everything wrong at once", problems(" kim ", "KIM"), ["short", "digit", "space", "username"])
check("your function: exactly 10 is long enough", problems("abcdefghi1", ""), [])
check("your function: a space at the end", problems("abcdefghi1 ", "zed"), ["space"])
check("your tests accept a correct version", caught(ref), False)
check("your tests check the length limit", caught(off_by_one), True)
check("your tests check both ends for spaces", caught(front_only), True)
check("your tests check capitals in the username", caught(case_matters), True)
check("your tests check an empty username", caught(empty_name), True)
check("your tests check several problems together", caught(first_only), True)
== wrong
def run_tests(problems):
    assert problems("correcthorse9", "ana") == []
    assert problems("abc", "zed") == ["short", "digit"]
    assert problems(" abcdefghi1", "zed") == ["space"]
    assert problems("myanaword123", "ana") == ["username"]

def problems(password, username):
    found = []
    if len(password) < 10:
        found.append("short")
    if not any(c.isdigit() for c in password):
        found.append("digit")
    if password != password.strip(" "):
        found.append("space")
    if username and username.lower() in password.lower():
        found.append("username")
    return found
== wrong
def run_tests(problems):
    assert problems("correcthorse9", "ana") == []
    assert problems("abcdefgh1", "zed") == ["short"]
    assert problems("abcdefghi1", "zed") == []
    assert problems("abc", "zed") == ["short", "digit"]
    assert problems(" abcdefghi1", "zed") == ["space"]
    assert problems("abcdefghi1 ", "zed") == ["space"]
    assert problems("myANAword123", "Ana") == ["username"]

def problems(password, username):
    found = []
    if len(password) < 10:
        found.append("short")
    if not any(c.isdigit() for c in password):
        found.append("digit")
    if password != password.strip(" "):
        found.append("space")
    if username.lower() in password.lower():
        found.append("username")
    return found
== hint
Go through the rules one by one and ask of each: what would someone who misread this write?
== hint
You need a password of exactly 9 characters and one of exactly 10, a space at each end separately, a username in different capitals, and an empty username.
== hint
In the function, make an empty list and use a separate `if` for each rule, not `elif`.
== why
Writing the tests first made you settle the awkward cases (exactly 10, empty username) before any code could push you towards an answer. `"" in text` is always true in Python, which is why the empty username needs its own check.
@end

@ask
? How many tests are enough?
Cover each rule, each edge and each error at least once, and add one for every bug. When you can't think of an input that would behave differently, stop.
? Should tests be allowed to touch files?
Yes, when file handling is what you're testing. Write to a temporary file the test creates itself, so it doesn't depend on anything left over.
? My test failed but the code is right. What now?
Then the test holds a wrong expectation. Work out the correct answer by hand, fix the test, and say why in a comment.
@end

@card Why write the failing test before fixing a bug? :: Seeing it fail proves it can detect the bug. Seeing it pass afterwards proves the fix.
@card Why can't <code>assert (x == 1, "msg")</code> fail? :: It asserts a tuple with two items, which is always truthy.
@card What does a passing test suite prove? :: That the code is right for the inputs tried, and nothing about the others.
@card Which cases do you test besides the normal one? :: The edges (empty, one, each limit), the errors, and every bug you've fixed.
