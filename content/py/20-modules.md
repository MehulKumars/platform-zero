---
title: Modules and imports
goal: Split a program into files, import them safely and use other people's code.
min: 28
---
@predict py How many times does "loading" appear?
from pathlib import Path
import importlib, sys

Path("greeter.py").write_text('print("loading greeter")\nword = "hi"\n', encoding="utf-8")
sys.modules.pop("greeter", None)    # forget any earlier run
importlib.invalidate_caches()       # notice the new file

print("start")
import greeter
import greeter
print(greeter.word)
== options
start\nloading greeter\nloading greeter\nhi
start\nloading greeter\nhi
loading greeter\nstart\nhi
== output
start
loading greeter
hi
== why
The first `import greeter` runs the whole file, which is why `"loading greeter"` appears after `start`. The second finds the module already loaded and runs nothing. The first four lines only create the file, because the browser has no project folder for you.
@end

A **module** is a `.py` file. The file `prices.py` is the module `prices`. Splitting a program into modules keeps each file short and lets two programs share the same code.

`import` runs the other file and gives you a **module object**. The names the file defined are reached through it with a dot.

```py
import math                    # use math.sqrt(2)
import statistics as st        # use st.mean([1, 2, 3])
from math import sqrt, pi      # use sqrt(2) and pi, without "math."
from math import sqrt as root  # use root(2)
```

These are all from the **standard library**, the modules that come with Python. Look there before writing something yourself: `math`, `random`, `datetime`, `json`, `csv` and `pathlib` are all in it.

@rule What import does, in order
1. Look for the name in `sys.modules`, a dictionary of everything already loaded. If it's there, use that object and skip to step 4.
2. Otherwise find it: first among the modules built into Python itself, then in the folders listed in `sys.path`, in order. When you run a script, the first of those folders is the script's own.
3. Make an empty module object, put it in `sys.modules`, then run the file from top to bottom inside it.
4. Bind a name in your file: the module for `import m`, or the object called `a` inside it for `from m import a`.
@end

@why Why a module runs only once
If every `import` ran the file again, a module used by ten others would be built ten times. Worse, each user would get a separate copy of its data, so a list of settings changed through one copy wouldn't change in another. One cached module means one shared object, and the work is done once. The price is that editing a file doesn't affect a program that already imported it. Restart the program to pick up the change.
@end

@quiz After `import math`, which lines work?
+ `math.floor(2.7)` | The name `math` is bound to the module, and the dot reaches inside it.
- `floor(2.7)` | `import math` binds one name, `math`. You'd need `from math import floor` for this.
+ `m = math` and then `m.floor(2.7)` | A module is an object, so another name can refer to it.
- `from math import floor as f` and then `floor(2.7)` | With `as f` the only new name is `f`.
@end

## from takes the value as it is now

`from m import a` looks up `a` in the module **once** and binds your own name to that object. It isn't a live link.

@predict py
from pathlib import Path
import importlib, sys

Path("tally.py").write_text("count = 0\n\ndef bump():\n    global count\n    count += 1\n", encoding="utf-8")
sys.modules.pop("tally", None)
importlib.invalidate_caches()

import tally
from tally import count, bump
bump()
bump()
print(count, tally.count)
== options
2 2
0 2
0 0
== output
0 2
== why
`bump` rebinds `count` **in the module**. `tally.count` reads the module's name, so it sees 2. Your `count` still refers to the 0 it was given at import time. It's the same rule as `b = a` followed by a new `a`.
@end

So when a value in a module can be rebound later, use `import m` and write `m.a`.

## Run it or import it

Every module has a variable `__name__`. It's `"__main__"` in the file you ran, and the module's own name in a file that was imported. That lets one file be both a tool to import and a program to run.

@walk py The main guard
Suppose this file is `temperature.py`. Follow it when you run it yourself.
== code
def to_f(c):
    return c * 9 / 5 + 32

if __name__ == "__main__":
    print(to_f(100))
== step 1
| __name__ = "__main__"
You ran this file, so Python set `__name__` to `"__main__"` before the first line. The `def` creates the function.
== step 4
| ask: Is the condition true in this run? :: yes, this is the file that was run | no, the file has a different name
The file's own name doesn't matter here. What matters is how it was started.
== step 5
| out: 212.0
The demo runs.
== step 4
| __name__ = "temperature"
Now another file says `import temperature`. The same lines run, but `__name__` is `"temperature"`, so the condition is false and nothing is printed. `to_f` is still defined.
@end

@order py Build a file that prints "loaded" however it is used, and "running" only when run directly. Here it is run directly.
== lines
def main():
    print("running")

print("loaded")

if __name__ == "__main__":
    main()
== extra
if __name__ == "main":
    main
== output
loaded
running
== why
The function is defined first. `"loaded"` is at the top level, so it happens on import too. The guard uses two underscores on each side of both words, and `main()` needs its brackets to be called.
@end

## Where Python looks

Because your own folder is searched before the standard library, a file of yours can hide a real module of the same name.

@spot py Running dice_game.py stops with "module 'random' has no attribute 'randint'". Which line shows the cause?
== code
# files in the folder:
#   dice_game.py
#   random.py  #!!
# the contents of dice_game.py:
import random  ~~ this is the right way to get the module
roll = random.randint(1, 6)  ~~ randint exists in the real random module
print(roll)  ~~ printing is fine
== why
`import random` finds your `random.py` first, and that file has no `randint`. Rename it, and delete the `__pycache__` entry if one stays behind. Recent Python versions suggest the rename in the error message itself.
@end

A **package** is a folder of modules, usually with a file called `__init__.py` in it. `import shop.prices` loads `prices.py` from the folder `shop`.

Avoid `from m import *`. It copies in every public name, so you can't tell where a name came from, and one can silently replace another.

@code py Make your own module
The program writes a module to a file and imports it. Complete the module's source. `fuel_cost(km, km_per_litre, price)` gives the money spent on fuel. `share(total, people)` splits it, rounded to 2 places. When the file is **run** it prints `fuel_cost(300, 15, 100)`. When it is **imported** it prints nothing.
== starter
from pathlib import Path
import importlib, sys

source = """
def fuel_cost(km, km_per_litre, price):
    return 0

def share(total, people):
    return 0
"""

Path("trip_costs.py").write_text(source, encoding="utf-8")
sys.modules.pop("trip_costs", None)
importlib.invalidate_caches()
import trip_costs
== solution
from pathlib import Path
import importlib, sys

source = """
def fuel_cost(km, km_per_litre, price):
    return km / km_per_litre * price

def share(total, people):
    return round(total / people, 2)

if __name__ == "__main__":
    print(fuel_cost(300, 15, 100))
"""

Path("trip_costs.py").write_text(source, encoding="utf-8")
sys.modules.pop("trip_costs", None)
importlib.invalidate_caches()
import trip_costs
== tests
import sys, importlib, runpy
sys.modules.pop("trip_costs", None)
importlib.invalidate_caches()
before = out()
import trip_costs as tc
check("importing prints nothing", out()[len(before):], "")
check("fuel cost", tc.fuel_cost(120, 12, 90), 900.0)
check("shared and rounded", tc.share(100, 3), 33.33)
before = out()
runpy.run_path("trip_costs.py", run_name="__main__")
check("running it prints the demo", out()[len(before):].strip(), "2000.0")
== wrong
from pathlib import Path
import importlib, sys

source = """
def fuel_cost(km, km_per_litre, price):
    return km / km_per_litre * price

def share(total, people):
    return round(total / people, 2)

print(fuel_cost(300, 15, 100))
"""

Path("trip_costs.py").write_text(source, encoding="utf-8")
sys.modules.pop("trip_costs", None)
importlib.invalidate_caches()
import trip_costs
== hint
The number of litres is the distance divided by the distance per litre.
== hint
The demo goes inside `if __name__ == "__main__":` at the end of the source.
== why
The `sys.modules.pop` line matters when you press run a second time. Without it, `import` hands back the module from your last run, and your edit seems to do nothing. In a real project you edit the `.py` file and restart the program.
@end

## Two modules that need each other

A **circular import** is when `a` imports `b` while `b` imports `a`. Step 3 of the rule explains what happens: `a` is put in `sys.modules` before it has finished running. When `b` imports `a`, it gets that half-built module. `from a import x` then fails if the line defining `x` hasn't run yet.

@code py Break the circle
`cafe_menu` imports from `cafe_orders`, and `cafe_orders` imports from `cafe_menu`, so importing either one fails. Change the sources so that both can be imported, **in either order**. `describe("tea")` must still give `tea: 21.0`. You may add a third module.
== starter
from pathlib import Path
import importlib

menu = """
from cafe_orders import with_tax

PRICES = {"tea": 20, "bun": 40}

def describe(item):
    return f"{item}: {with_tax(item)}"
"""

orders = """
from cafe_menu import PRICES

def with_tax(item):
    return PRICES[item] * 105 / 100
"""

Path("cafe_menu.py").write_text(menu, encoding="utf-8")
Path("cafe_orders.py").write_text(orders, encoding="utf-8")
importlib.invalidate_caches()
== solution
from pathlib import Path
import importlib

prices = """
PRICES = {"tea": 20, "bun": 40}
"""

menu = """
from cafe_orders import with_tax
from cafe_prices import PRICES

def describe(item):
    return f"{item}: {with_tax(item)}"
"""

orders = """
from cafe_prices import PRICES

def with_tax(item):
    return PRICES[item] * 105 / 100
"""

Path("cafe_prices.py").write_text(prices, encoding="utf-8")
Path("cafe_menu.py").write_text(menu, encoding="utf-8")
Path("cafe_orders.py").write_text(orders, encoding="utf-8")
importlib.invalidate_caches()
== tests
import sys, importlib
def fresh(first):
    for name in ["cafe_menu", "cafe_orders", "cafe_prices"]:
        sys.modules.pop(name, None)
    importlib.invalidate_caches()
    try:
        importlib.import_module(first)
        menu = importlib.import_module("cafe_menu")
        orders = importlib.import_module("cafe_orders")
        return (menu.describe("tea"), orders.with_tax("bun"))
    except ImportError as e:
        return "ImportError: " + str(e).split(" (")[0]
check("works when the menu is imported first", fresh("cafe_menu"), ("tea: 21.0", 42.0))
check("works when orders is imported first", fresh("cafe_orders"), ("tea: 21.0", 42.0))
== wrong
from pathlib import Path
import importlib

menu = """
from cafe_orders import with_tax

PRICES = {"tea": 20, "bun": 40}

def describe(item):
    return f"{item}: {with_tax(item)}"
"""

orders = """
import cafe_menu

def with_tax(item):
    return cafe_menu.PRICES[item] * 105 / 100
"""

Path("cafe_menu.py").write_text(menu, encoding="utf-8")
Path("cafe_orders.py").write_text(orders, encoding="utf-8")
importlib.invalidate_caches()
== wrong
from pathlib import Path
import importlib

menu = """
PRICES = {"tea": 20, "bun": 40}

from cafe_orders import with_tax

def describe(item):
    return f"{item}: {with_tax(item)}"
"""

orders = """
from cafe_menu import PRICES

def with_tax(item):
    return PRICES[item] * 105 / 100
"""

Path("cafe_menu.py").write_text(menu, encoding="utf-8")
Path("cafe_orders.py").write_text(orders, encoding="utf-8")
importlib.invalidate_caches()
== hint
What does `cafe_orders` need from the menu? Does that thing need anything from `cafe_orders`?
== hint
Test your idea in your head twice, once starting with each module. A fix that works in one order can fail in the other.
== hint
Put `PRICES` in a module of its own that imports nothing, and have both of the others import it from there.
== why
Both modules needed the prices, so the prices belonged below them both. Now the imports point one way and there's no circle. Moving lines around, or changing one side to `import`, can work when you start from one module and still fail from the other.
@end

## Other people's packages

Packages that aren't in the standard library come from the Python Package Index, PyPI, through a tool called `pip`. Give each project its own **virtual environment**, a private folder of installed packages, so that two projects can use different versions. Run this on your own machine:

```
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
python -m pip install requests
```

Anyone can publish on PyPI, and attackers publish packages under names one typo away from popular ones. An installed package can do anything your own program can. Copy the name from the project's own documentation, and check who maintains it.

@ask
? Why is there a folder called `__pycache__`?
Python saves a compiled form of each imported module there so it loads faster next time. It notices when the source changes. You can delete the folder, and keep it out of version control.
? Where should imports go?
At the top of the file, so a reader sees at once what the file depends on. An import inside a function is sometimes used to get out of a cycle, but moving the shared code is usually the better fix.
? Can I reload a module without restarting?
`importlib.reload(m)` runs the file again in the same module object. Names taken with `from` still refer to the old objects, so restarting is less confusing.
@end

@card How many times does a module's code run if it's imported in three files? :: Once per run of the program. Later imports get the cached module from <code>sys.modules</code>.
@card What is <code>__name__</code> in a file you run, and in a file you import? :: <code>"__main__"</code> when run, the module's name when imported.
@card Why not call your own file <code>random.py</code>? :: The script's folder is searched before the standard library, so yours hides the real module.
@card What causes a circular import error? :: A module is cached before it finishes running, so the other side can ask it for a name that doesn't exist yet.
