---
kind: capstone
title: An honest backtest
pitch: Test a trading rule with costs, without peeking at the future, and against luck. Most rules fail, and finding that out is the job.
line: quant
kit: py
level: 3
hours: 6
skills: backtesting, look-ahead bias, trading costs, walk-forward testing, risk measures, random baselines
needs: quant/backtests, quant/risk
stretch: Allow short positions and charge for borrowing; Use several instruments and size each by its volatility; Count how many grids you tried and raise the bar to match
---
Arjun saw a video about moving average crossovers: buy when the short average rises above the long one, sell when it drops below. "On the chart it's obvious. I want to put my savings in. Can you check it first?"

He sends a price file he put together from two websites, "so a few days may be in there twice, the second one is usually the fixed one". His broker charges a fee on every trade, and you never get quite the price on the screen.

Your job is to give him an answer he can act on, including the one he doesn't want to hear. Nothing here is advice about a real market. The prices you test on are made up, so that you know what is in them.

@start
== starter
PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    prices, problems = [], []
    return prices, problems
@end

@milestone Clean the price file
Write `load_prices(text)`, returning `(prices, problems)`: a list of `(date, close)` sorted by date, and a line of text for each thing you did to the file.

- Dates are `2025-01-06`. Closes may be written `"1,023.50"`.
- Skip rows with another date form, or a close that is empty, not a number, or not above 0. Report each as `line 5: ...`, counting the header as line 1.
- If a date appears twice, the later row wins. Report that too.
== tests
prices, problems = load_prices(PRICES)
check("sorted by date", [d for d, _ in prices] == sorted(d for d, _ in prices), True)
check("the good days survive", len(prices), 6)
check("a later row corrects an earlier one", dict(prices)["2025-01-13"], 105.0)
check("thousands separators are read", dict(prices)["2025-01-16"], 1023.5)
check("empty, text, zero and odd dates are skipped", [d for d in ("2025-01-09", "2025-01-10", "2025-01-14", "2025-01-15") if d in dict(prices)], [])
check("every one of them is reported", len(problems), 5)
check("with its line number", any(p.startswith("line 5:") for p in problems), True)
check("negative and nan are not prices", load_prices("date,close\n2025-01-01,-4\n2025-01-02,nan")[0], [])
== hint
`csv.DictReader` handles the quoted number.
== hint
`date.fromisoformat` and `float` both raise `ValueError` on bad input. One `try` covers both.
== hint
`float("nan")` succeeds. `0 < close < float("inf")` rejects it, along with zero and negatives.
== hint
Collect into a dictionary by date, then sort its items.
== solution
import csv
import io
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems
== why
A single zero price looks like a 100% crash followed by an infinite gain, and a backtest will report it as your best day. Look at the data before the strategy. Notice `1023.50` among prices near 100: it parses fine and is surely wrong. Code can flag a jump, but only Arjun or a second source can say what the price was.
@end

@milestone The rule, without peeking
Write `signals(closes, fast, slow)`: for each day, 1 if the average of the last `fast` closes (today included) is above the average of the last `slow`, else 0. It is 0 until there are `slow` closes. `ValueError` unless `0 < fast < slow`.

Write `daily_returns(closes, positions)`. You only know today's close when the day is over, so the position chosen on day `t-1` earns the move from `t-1` to `t`.
== tests
import random
rng = random.Random(3)
walk = [100.0]
for _ in range(120):
    walk.append(walk[-1] * (1 + rng.gauss(0, 0.02)))
check("out until there is enough history", signals([1, 2, 3, 4, 5], 2, 4), [0, 0, 0, 1, 1])
check("out when the short average is below", signals([9, 8, 7, 6, 5], 2, 4), [0, 0, 0, 0, 0])
check("a flat price is not a signal", signals([7] * 8, 2, 4), [0] * 8)
full = signals(walk, 5, 20)
check("a day's signal never depends on later days", all(signals(walk[:k], 5, 20) == full[:k] for k in range(1, len(walk))), True)
check("you earn from the day after the signal", [round(x, 9) for x in daily_returns([100, 110, 121], [0, 1, 1])], [0.0, 0.1])
check("one return fewer than prices", len(daily_returns(walk, full)), len(walk) - 1)
check("fast must be shorter than slow", raises(ValueError, signals, walk, 20, 5), True)
== hint
Average `closes[i - fast + 1 : i + 1]`. Nothing after index `i` may be touched.
== hint
Running totals make each average one subtraction.
== hint
Averages of equal numbers can differ in the last decimal. Require the short one to be higher by a hair, such as `1e-9`.
== solution
import csv
import io
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems

def signals(closes, fast, slow):
    """1 (hold) or 0 (out) for each day, decided with the closes up to that day."""
    if not 0 < fast < slow:
        raise ValueError("need 0 < fast < slow")
    totals = [0.0]
    for c in closes:
        totals.append(totals[-1] + c)
    out = []
    for i in range(len(closes)):
        if i + 1 < slow:
            out.append(0)
            continue
        short = (totals[i + 1] - totals[i + 1 - fast]) / fast
        long = (totals[i + 1] - totals[i + 1 - slow]) / slow
        out.append(1 if short > long + 1e-9 else 0)
    return out

def daily_returns(closes, positions):
    """Return t comes from the position chosen at the close of day t-1."""
    return [positions[t - 1] * (closes[t] / closes[t - 1] - 1) for t in range(1, len(closes))]
== why
Using today's signal to earn today's move is **look-ahead bias**, the most common way a backtest lies. The test that cuts the data at every day and compares is worth keeping for any strategy: if the past changes when the future is removed, you were peeking.
@end

@milestone Every trade costs
Give `daily_returns` two settings, `cost_bps=0` (the broker's fee) and `slippage_bps=0` (the price moving against you). One basis point is 0.01%. On the day a new position starts, take off the sum of both, times the size of the change. You start with nothing.

Write `trades(positions)`: how many times the position changes.
== tests
flat = [100] * 6
pos = [0, 1, 1, 0, 1, 1]
check("trades are changes of position", (trades(pos), trades([1, 1]), trades([0, 0])), (3, 1, 0))
check("without costs a flat price earns nothing", sum(daily_returns(flat, pos)), 0)
r = daily_returns(flat, pos, cost_bps=10, slippage_bps=5)
check("each change costs fee plus slippage", [round(x, 6) for x in r], [0.0, -0.0015, 0.0, -0.0015, -0.0015])
check("holding costs only the way in", round(sum(daily_returns(flat, [1] * 6, cost_bps=10)), 6), -0.001)
check("costs come out of the gains", round(daily_returns([100, 101], [1, 1], cost_bps=20)[0], 6), 0.008)
== hint
For return `t`, compare `positions[t - 1]` with the position before it, or 0 for the first.
== hint
`abs(now - before) * (cost_bps + slippage_bps) / 10_000`
== solution
import csv
import io
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems

def signals(closes, fast, slow):
    """1 (hold) or 0 (out) for each day, decided with the closes up to that day."""
    if not 0 < fast < slow:
        raise ValueError("need 0 < fast < slow")
    totals = [0.0]
    for c in closes:
        totals.append(totals[-1] + c)
    out = []
    for i in range(len(closes)):
        if i + 1 < slow:
            out.append(0)
            continue
        short = (totals[i + 1] - totals[i + 1 - fast]) / fast
        long = (totals[i + 1] - totals[i + 1 - slow]) / slow
        out.append(1 if short > long + 1e-9 else 0)
    return out

def daily_returns(closes, positions, cost_bps=0, slippage_bps=0):
    """Return t comes from the position chosen at the close of day t-1, less what it cost to get there."""
    per_trade = (cost_bps + slippage_bps) / 10_000
    out = []
    for t in range(1, len(closes)):
        now = positions[t - 1]
        before = positions[t - 2] if t >= 2 else 0
        out.append(now * (closes[t] / closes[t - 1] - 1) - abs(now - before) * per_trade)
    return out

def trades(positions):
    """How often the position changes, starting from nothing."""
    return sum(a != b for a, b in zip([0] + list(positions), positions))
== why
A rule that trades 40 times a year at 15 basis points a time gives away about 6% a year before it has earned anything. A fixed charge is itself a simplification: real slippage grows with the size of your order and with how quiet the market is. When unsure, assume it costs more.
@end

@milestone Return is half the story
Write `stats(returns)` for daily returns:

- `days`, and `total`: all returns multiplied together, minus 1
- `annual`: the total turned into a yearly rate, 252 days to a year
- `vol`: sample standard deviation times `sqrt(252)`
- `sharpe`: average over standard deviation, times `sqrt(252)`, or 0 when nothing varies
- `max_drawdown`: the biggest fall from a highest point so far, as a positive share

With no returns, everything is 0. When every return is the same, `vol` and `sharpe` are exactly 0, even if rounding leaves a tiny rest.
== tests
s = stats([0.10, -0.50, 0.20])
check("returns multiply, they don't add", round(s["total"], 6), -0.34)
check("the worst fall from a peak", round(s["max_drawdown"], 6), 0.5)
check("a fall from the very start counts", round(stats([-0.2, 0.1])["max_drawdown"], 6), 0.2)
check("a year of days gives the yearly rate", round(stats([0.001] * 252)["annual"], 6), round(1.001 ** 252 - 1, 6))
check("no spread, no ratio", (stats([0.001] * 30)["sharpe"], stats([0.001] * 30)["vol"]), (0.0, 0.0))
x = stats([0.01, -0.01, 0.01, 0.01])
check("yearly volatility and Sharpe", (round(x["vol"], 4), round(x["sharpe"], 4)), (0.1587, 7.9373))
check("no data is all zeros", (stats([])["total"], stats([])["days"], stats([])["sharpe"]), (0.0, 0, 0.0))
== hint
Keep a running value starting at 1, and its peak. The drawdown today is `1 - value / peak`.
== hint
`annual` is `value ** (252 / days) - 1`.
== hint
The sample standard deviation divides by one less than the count, so it needs two numbers. Identical numbers should give exactly 0, and rounding can leave a tiny rest, so check for that case.
== solution
import csv
import io
import math
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems

def signals(closes, fast, slow):
    """1 (hold) or 0 (out) for each day, decided with the closes up to that day."""
    if not 0 < fast < slow:
        raise ValueError("need 0 < fast < slow")
    totals = [0.0]
    for c in closes:
        totals.append(totals[-1] + c)
    out = []
    for i in range(len(closes)):
        if i + 1 < slow:
            out.append(0)
            continue
        short = (totals[i + 1] - totals[i + 1 - fast]) / fast
        long = (totals[i + 1] - totals[i + 1 - slow]) / slow
        out.append(1 if short > long + 1e-9 else 0)
    return out

def daily_returns(closes, positions, cost_bps=0, slippage_bps=0):
    """Return t comes from the position chosen at the close of day t-1, less what it cost to get there."""
    per_trade = (cost_bps + slippage_bps) / 10_000
    out = []
    for t in range(1, len(closes)):
        now = positions[t - 1]
        before = positions[t - 2] if t >= 2 else 0
        out.append(now * (closes[t] / closes[t - 1] - 1) - abs(now - before) * per_trade)
    return out

def trades(positions):
    """How often the position changes, starting from nothing."""
    return sum(a != b for a, b in zip([0] + list(positions), positions))

def stats(returns):
    """The numbers that describe a run of daily returns."""
    value, peak, worst = 1.0, 1.0, 0.0
    for r in returns:
        value *= 1 + r
        peak = max(peak, value)
        worst = max(worst, 1 - value / peak)
    days = len(returns)
    mean = math.fsum(returns) / days if days else 0.0
    varies = days > 1 and max(returns) != min(returns)
    spread = math.sqrt(math.fsum((r - mean) ** 2 for r in returns) / (days - 1)) if varies else 0.0
    return {
        "days": days,
        "total": value - 1,
        "annual": value ** (252 / days) - 1 if days and value > 0 else 0.0 if not days else -1.0,
        "vol": spread * math.sqrt(252),
        "sharpe": mean / spread * math.sqrt(252) if spread else 0.0,
        "max_drawdown": worst,
    }
== why
Ask Arjun what fall he would sit through without selling. A rule with a fine total and a 45% drawdown is one most people abandon at the bottom. The Sharpe ratio here ignores what cash would earn and treats upward jumps as risk. It is a rough comparison, not a grade.
@end

@milestone Walk forward
Which `fast` and `slow`? If you pick the best on all the data, you have fitted the answer to the exam.

Write `walk_forward(closes, grid, train=250, test=60, cost_bps=0, slippage_bps=0)`. For each test window, starting at day `train` and moving by `test`: choose the pair with the best Sharpe over the previous `train` returns, costs included (first in `grid` on a tie), and hold its positions for the window. Return `{"picks", "positions", "returns"}`: `positions` has one entry per close, 0 before day `train`, and `returns` are those of these positions from return number `train` on, costs included.
== tests
import random
def made(days, seed, drift=0.0003, swing=0.0, noise=0.012):
    rng, price, out, trend = random.Random(seed), 100.0, [], swing
    turn = 0
    for i in range(days):
        if i == turn:
            trend, turn = -trend, i + rng.randint(30, 130)
        price *= 1 + drift + trend + rng.gauss(0, noise)
        out.append(price)
    return out

GRID = [(5, 20), (10, 50), (20, 100)]
closes = made(700, 5)
w = walk_forward(closes, GRID, train=250, test=100)
check("one choice per test window", len(w["picks"]), 5)
check("only days after the first training window are scored", len(w["returns"]), 700 - 1 - 250)
check("nothing is held during that first window", set(w["positions"][:250]), {0})
changed = closes[:351] + [c * 3 for c in closes[351:]]
v = walk_forward(changed, GRID, train=250, test=100)
check("later prices can't change an earlier choice", v["picks"][:2], w["picks"][:2])
check("nor earlier positions", v["positions"][:351], w["positions"][:351])
check("choices come from the grid", all(p in GRID for p in w["picks"]), True)
best = max(GRID, key=lambda p: stats(daily_returns(closes, signals(closes, *p))[:250])["sharpe"])
check("the first choice is the best of the training days", w["picks"][0], best)
dear = walk_forward(closes, GRID, train=250, test=100, cost_bps=100)
check("costs count in the result", sum(dear["returns"]) < sum(daily_returns(closes, dear["positions"])[250:]), True)
== hint
Compute signals and returns once for each pair, then slice.
== hint
For a window that starts at `start`, the training returns are `r[start - train:start]`.
== hint
Build one long list of positions from the winners, and run `daily_returns` on that. Switching between pairs then costs what it should.
== solution
import csv
import io
import math
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems

def signals(closes, fast, slow):
    """1 (hold) or 0 (out) for each day, decided with the closes up to that day."""
    if not 0 < fast < slow:
        raise ValueError("need 0 < fast < slow")
    totals = [0.0]
    for c in closes:
        totals.append(totals[-1] + c)
    out = []
    for i in range(len(closes)):
        if i + 1 < slow:
            out.append(0)
            continue
        short = (totals[i + 1] - totals[i + 1 - fast]) / fast
        long = (totals[i + 1] - totals[i + 1 - slow]) / slow
        out.append(1 if short > long + 1e-9 else 0)
    return out

def daily_returns(closes, positions, cost_bps=0, slippage_bps=0):
    """Return t comes from the position chosen at the close of day t-1, less what it cost to get there."""
    per_trade = (cost_bps + slippage_bps) / 10_000
    out = []
    for t in range(1, len(closes)):
        now = positions[t - 1]
        before = positions[t - 2] if t >= 2 else 0
        out.append(now * (closes[t] / closes[t - 1] - 1) - abs(now - before) * per_trade)
    return out

def trades(positions):
    """How often the position changes, starting from nothing."""
    return sum(a != b for a, b in zip([0] + list(positions), positions))

def stats(returns):
    """The numbers that describe a run of daily returns."""
    value, peak, worst = 1.0, 1.0, 0.0
    for r in returns:
        value *= 1 + r
        peak = max(peak, value)
        worst = max(worst, 1 - value / peak)
    days = len(returns)
    mean = math.fsum(returns) / days if days else 0.0
    varies = days > 1 and max(returns) != min(returns)
    spread = math.sqrt(math.fsum((r - mean) ** 2 for r in returns) / (days - 1)) if varies else 0.0
    return {
        "days": days,
        "total": value - 1,
        "annual": value ** (252 / days) - 1 if days and value > 0 else 0.0 if not days else -1.0,
        "vol": spread * math.sqrt(252),
        "sharpe": mean / spread * math.sqrt(252) if spread else 0.0,
        "max_drawdown": worst,
    }

def walk_forward(closes, grid, train=250, test=60, cost_bps=0, slippage_bps=0):
    """Choose (fast, slow) on the past, use it on the days that follow, move on."""
    options = [(params, signals(closes, *params)) for params in grid]
    past = [daily_returns(closes, pos, cost_bps, slippage_bps) for _, pos in options]
    held = [0] * len(closes)
    picks = []
    for start in range(train, len(closes) - 1, test):
        scores = [stats(r[start - train:start])["sharpe"] for r in past]
        best = scores.index(max(scores))
        params, pos = options[best]
        picks.append(params)
        held[start:start + test] = pos[start:start + test]
    held = held[:len(closes)]
    returns = daily_returns(closes, held, cost_bps, slippage_bps)[train:]
    return {"picks": picks, "positions": held, "returns": returns}
== why
Every scored day was unseen when its settings were chosen. That is the honest number, and it is nearly always worse than the best fit. The trade-off is in `train`: long windows give steadier choices and react slowly. And if you now try five values of `train` and keep the best, you have started fitting again.
@end

@milestone Better than luck?
Write `random_baseline(closes, positions, cost_bps=0, slippage_bps=0, trials=200, seed=1)`. In each trial, slide the positions by a random number of days, the end wrapping round to the start: same time invested, about the same trading, random timing. With `random.Random(seed)`, return `(number at least as good in total + 1) / (trials + 1)`.

Then `verdict(closes, grid, train=250, test=60, cost_bps=0, slippage_bps=0, trials=200, seed=1)`, scored on the days from `train` on, returns `{"verdict", "reasons", "p", "strategy", "hold"}`. The verdict is `"worth a closer look"` only if the walk-forward strategy made money, has a higher Sharpe than buying and holding (same costs), and `p < 0.05`. Otherwise `"no evidence"`, with a reason for each test it failed.
== tests
import random
def made(days, seed, drift=0.0003, swing=0.0, noise=0.012):
    rng, price, out, trend = random.Random(seed), 100.0, [], swing
    turn = 0
    for i in range(days):
        if i == turn:
            trend, turn = -trend, i + rng.randint(30, 130)
        price *= 1 + drift + trend + rng.gauss(0, noise)
        out.append(price)
    return out

GRID = [(5, 20), (10, 50), (20, 100)]
noise = made(900, 11)
trend = made(900, 2, drift=0.0, swing=0.006, noise=0.008)
pos = signals(trend, 5, 20)
p = random_baseline(trend, pos, trials=100)
check("real timing on trending prices beats nearly all random ones", p < 0.05, True)
check("the same seed gives the same answer", random_baseline(trend, pos, trials=100), p)
check("always holding can't be told apart from luck", random_baseline(noise, [1] * len(noise), trials=20) > 0.5, True)
a = verdict(noise, GRID, cost_bps=10, slippage_bps=5, trials=100)
check("pure noise: no evidence", a["verdict"], "no evidence")
check("and it says why", len(a["reasons"]) >= 1, True)
b = verdict(trend, GRID, cost_bps=10, slippage_bps=5, trials=100)
check("prices with real trends: worth a closer look", (b["verdict"], b["reasons"]), ("worth a closer look", []))
check("both are scored on the same later days", (b["strategy"]["days"], b["hold"]["days"]), (649, 649))
c = verdict(trend, GRID, cost_bps=3000, trials=20)
check("a high enough fee sinks a good rule", c["verdict"], "no evidence")
== hint
`k = rng.randrange(1, len(positions))`, then `positions[k:] + positions[:k]`.
== hint
Cut both lists at `train`: `closes[train:]` and the walk-forward `positions[train:]`.
== hint
Buying and holding is a position of 1 on every day.
== hint
`p` answers one question: how often does timing that knows nothing do this well?
== solution
import csv
import io
import math
import random
from datetime import date

PRICES = """date,close
2025-01-06,100.00
2025-01-08,103.00
2025-01-07,101.00
2025-01-09,
2025-01-10,n/a
2025-01-13,104.50
2025-01-13,105.00
2025-01-14,0
15-01-2025,107.00
2025-01-16,"1,023.50"
2025-01-17,106.00
"""

def load_prices(text):
    """([(date, close)] sorted by date, [problems])."""
    seen, problems = {}, []
    for number, row in enumerate(csv.DictReader(io.StringIO(text)), 2):
        try:
            day = date.fromisoformat(row["date"].strip()).isoformat()
            close = float(row["close"].replace(",", ""))
            if not 0 < close < float("inf"):
                raise ValueError
        except (ValueError, AttributeError):
            problems.append(f"line {number}: skipped {row['date']} {row['close']}")
            continue
        if day in seen:
            problems.append(f"line {number}: {day} again, using the later value")
        seen[day] = close
    return sorted(seen.items()), problems

def signals(closes, fast, slow):
    """1 (hold) or 0 (out) for each day, decided with the closes up to that day."""
    if not 0 < fast < slow:
        raise ValueError("need 0 < fast < slow")
    totals = [0.0]
    for c in closes:
        totals.append(totals[-1] + c)
    out = []
    for i in range(len(closes)):
        if i + 1 < slow:
            out.append(0)
            continue
        short = (totals[i + 1] - totals[i + 1 - fast]) / fast
        long = (totals[i + 1] - totals[i + 1 - slow]) / slow
        out.append(1 if short > long + 1e-9 else 0)
    return out

def daily_returns(closes, positions, cost_bps=0, slippage_bps=0):
    """Return t comes from the position chosen at the close of day t-1, less what it cost to get there."""
    per_trade = (cost_bps + slippage_bps) / 10_000
    out = []
    for t in range(1, len(closes)):
        now = positions[t - 1]
        before = positions[t - 2] if t >= 2 else 0
        out.append(now * (closes[t] / closes[t - 1] - 1) - abs(now - before) * per_trade)
    return out

def trades(positions):
    """How often the position changes, starting from nothing."""
    return sum(a != b for a, b in zip([0] + list(positions), positions))

def stats(returns):
    """The numbers that describe a run of daily returns."""
    value, peak, worst = 1.0, 1.0, 0.0
    for r in returns:
        value *= 1 + r
        peak = max(peak, value)
        worst = max(worst, 1 - value / peak)
    days = len(returns)
    mean = math.fsum(returns) / days if days else 0.0
    varies = days > 1 and max(returns) != min(returns)
    spread = math.sqrt(math.fsum((r - mean) ** 2 for r in returns) / (days - 1)) if varies else 0.0
    return {
        "days": days,
        "total": value - 1,
        "annual": value ** (252 / days) - 1 if days and value > 0 else 0.0 if not days else -1.0,
        "vol": spread * math.sqrt(252),
        "sharpe": mean / spread * math.sqrt(252) if spread else 0.0,
        "max_drawdown": worst,
    }

def walk_forward(closes, grid, train=250, test=60, cost_bps=0, slippage_bps=0):
    """Choose (fast, slow) on the past, use it on the days that follow, move on."""
    options = [(params, signals(closes, *params)) for params in grid]
    past = [daily_returns(closes, pos, cost_bps, slippage_bps) for _, pos in options]
    held = [0] * len(closes)
    picks = []
    for start in range(train, len(closes) - 1, test):
        scores = [stats(r[start - train:start])["sharpe"] for r in past]
        best = scores.index(max(scores))
        params, pos = options[best]
        picks.append(params)
        held[start:start + test] = pos[start:start + test]
    held = held[:len(closes)]
    returns = daily_returns(closes, held, cost_bps, slippage_bps)[train:]
    return {"picks": picks, "positions": held, "returns": returns}

def random_baseline(closes, positions, cost_bps=0, slippage_bps=0, trials=200, seed=1):
    """The share of random timings that did at least as well. Each one slides the same positions to another date."""
    rng = random.Random(seed)
    real = stats(daily_returns(closes, positions, cost_bps, slippage_bps))["total"]
    at_least = 0
    for _ in range(trials):
        k = rng.randrange(1, len(positions))
        slid = positions[k:] + positions[:k]
        at_least += stats_total(daily_returns(closes, slid, cost_bps, slippage_bps)) >= real
    return (at_least + 1) / (trials + 1)

def stats_total(returns):
    return math.prod(1 + r for r in returns) - 1

def verdict(closes, grid, train=250, test=60, cost_bps=0, slippage_bps=0, trials=200, seed=1):
    held = walk_forward(closes, grid, train, test, cost_bps, slippage_bps)["positions"][train:]
    later = closes[train:]
    strategy = stats(daily_returns(later, held, cost_bps, slippage_bps))
    hold = stats(daily_returns(later, [1] * len(later), cost_bps, slippage_bps))
    p = random_baseline(later, held, cost_bps, slippage_bps, trials, seed)
    reasons = []
    if strategy["total"] <= 0:
        reasons.append("it lost money on days it had not seen")
    if strategy["sharpe"] <= hold["sharpe"]:
        reasons.append("buying and holding did as well for the risk taken")
    if p >= 0.05:
        reasons.append("random timing does this well too often")
    return {"verdict": "no evidence" if reasons else "worth a closer look", "reasons": reasons, "p": p, "strategy": strategy, "hold": hold}
== why
Random timing is a fairer opponent than zero: a rule that is invested half the time in a rising market makes money by being there. Passing is not proof. It means one test on one history didn't rule the rule out, so the words are "worth a closer look" and not "buy". Arjun's next step would be other markets and paper trading, with money he can afford to lose.
@end
