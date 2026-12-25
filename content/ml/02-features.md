---
title: Turning things into numbers
goal: Turn raw rows into numbers a model can use, without inventing meaning.
min: 30
---
@quiz A table of flats has these columns. Which ones are **categories**, names for kinds of thing, even if they're typed as numbers? Pick all of them.
- Size in square metres | An amount: 60 is twice 30.
+ City | Names. There's no sense in which Delhi is more than Pune.
+ Postal code, such as 411001 | Digits, but 411002 isn't "one more flat" than 411001. A code is a name.
- Monthly rent in rupees | An amount, and it's what you'd predict.
+ Furnishing: none, part or full | Three kinds. They have an order, but nothing says "full" is exactly twice "part".
@end

A model does arithmetic on its input. So each example has to become a list of numbers, such as `[52.0, 2.0, 1.0]`. That list is called a **vector**, and each place in it is one feature, always the same one in every row.

The arithmetic takes the numbers at their word. If you write Pune as 1, Delhi as 2 and Goa as 3, the model is told that Goa is three Punes and that Delhi sits exactly between the other two. You invented that. This lesson is about writing numbers that only say what's true.

## Numbers of very different sizes

Take two features of a flat: size in square metres and number of rooms. Many methods compare rows by how far apart they are: take the difference in each place, square it, add the squares and take the square root.

Flat A is `[50, 1]`, B is `[52, 4]` and C is `[60, 1]`.

- A to B: √(2² + 3²) = √13, about 3.6
- A to C: √(10² + 0²) = 10

So B counts as much closer to A, although B has three extra rooms. Now measure size in square **centimetres**: the size gaps become 20,000 and 100,000, and rooms hardly count at all. The unit you happened to pick decided which feature matters. **Scaling** puts the columns on a similar footing.

### Min-max: squeeze into 0 to 1

Sizes are 30, 50 and 100. The smallest is 30 and the largest is 100, so the span is 70. For each size, ask how far along that span it is. 50 is 20 past the start, and 20 / 70 is about 0.29.

```math
x' = \frac{x - \min}{\max - \min}
```

Here \( x \) is the old value and \( x' \) the new one. 30 becomes 0, 50 becomes 0.29 and 100 becomes 1.

### Z-score: how unusual is it?

This one needs two numbers that describe a column. The **mean** is the sum divided by the count. The **standard deviation** says how far values typically are from the mean.

@walk py Standard deviation of 30, 50, 100
== code
import math
sizes = [30, 50, 100]
mean = sum(sizes) / len(sizes)
gaps = [x - mean for x in sizes]
squares = [g ** 2 for g in gaps]
variance = sum(squares) / len(squares)
std = math.sqrt(variance)
z = [round((x - mean) / std, 2) for x in sizes]
== step 3
| mean = 60.0
The sum is 180 and there are 3 values.
== step 4
| gaps = [-30.0, -10.0, 40.0]
How far each value is from the mean. Added up, these always give 0, because the minus and plus sides cancel.
== step 5
| squares = [900.0, 100.0, 1600.0]
Squaring removes the signs, so nothing cancels.
== step 6
| variance = 866.67
The average squared distance, 2600 / 3. It's in "square metres squared".
== step 7
| std = 29.44
The square root brings it back to the column's own unit. A typical flat here is about 29 square metres from the mean.
== step 8
| ask: The flat of 100 is 40 above the mean. About how many standard deviations is that? :: 1.36 | 40 | 0.71
| z = [-1.02, -0.34, 1.36]
The **z-score** is the gap divided by the standard deviation. 0 means average, and 1.36 means well above it.
@end

@rule Scaling a number column
| Method | New value | What it gives | Good when |
|---|---|---|---|
| min-max | `(x - min) / (max - min)` | 0 to 1 for the data it was built from | the ends are known and there are no wild values |
| z-score | `(x - mean) / std` | mean 0, standard deviation 1 | the values bunch around a middle |

If every value in a column is the same, `max - min` and `std` are 0. The column tells the model nothing, so drop it or set it to 0. Never divide by 0.
@end

## Long tails and wild values

Video views might be 100, 1,000 and 1,000,000. Min-max would squash the first two to almost 0. The **logarithm** (log) asks "10 to what power gives this number?", so those three become 2, 3 and 6. Equal steps now mean "times as many". Python's `math.log` uses a different base (about 2.718), which stretches all results by the same factor and changes nothing that matters here.

A **wild value** is different: a flat listed as 9,000 square metres. If it's a typing mistake, **clip** it, which means cap it at a limit such as 500. If it's a real mansion and your model should handle mansions, keep it.

## Categories

Give each city its own column, holding 1 if the row is that city and 0 if not. This is called **one-hot** encoding, because one place is on. Keep one more column for "something else", since a city you never saw will turn up.

| City | is Delhi | is Goa | is Pune | is unknown |
|---|---|---|---|---|
| Pune | 0 | 0 | 1 | 0 |
| Delhi | 1 | 0 | 0 | 0 |
| Surat (never seen) | 0 | 0 | 0 | 1 |

No city is bigger than another now, and every pair is equally far apart.

@code py One-hot with a slot for the unknown
`known` is the list of cities from the training data. Return a list with one place per known city, plus a last place for anything else.
== starter
def one_hot(value, known):
    return [known.index(value)]
== solution
def one_hot(value, known):
    row = [0] * (len(known) + 1)
    if value in known:
        row[known.index(value)] = 1
    else:
        row[-1] = 1
    return row
== tests
cities = ["Delhi", "Goa", "Pune"]
check("a known city", one_hot("Pune", cities), [0, 0, 1, 0])
check("the first city", one_hot("Delhi", cities), [1, 0, 0, 0])
check("a city never seen", one_hot("Surat", cities), [0, 0, 0, 1])
check("the known list is left alone", cities, ["Delhi", "Goa", "Pune"])
== wrong
def one_hot(value, known):
    return [1 if value == k else 0 for k in known]
== wrong
def one_hot(value, known):
    if value not in known:
        known.append(value)
    return [1 if value == k else 0 for k in known] + [0]
== hint
Start with all zeros: `[0] * (len(known) + 1)`.
== hint
If the value is in `known`, `known.index(value)` says which place to set. Otherwise set place `-1`.
== why
The row has the same length for every input, which a model needs. Adding new cities to the list at prediction time would change the length, and the model has no parameter for the new column.
@end

## Missing values

A blank "age of building" isn't 0: a 0 year old building is brand new. Fill the blank with a stand-in, usually the mean of the training data, and add a column `was_missing` holding 1. The model can then learn that blanks behave differently.

@quiz A sensor column holds temperatures. When the sensor fails, the row is empty. Why is writing 0 there a bad fix?
+ 0 is a real temperature, so the model can't tell a failure from a freezing day | Right. Use a stand-in **and** a `was_missing` column.
- Models can't multiply by 0 | They can. The trouble is what the 0 claims.
- It isn't bad, since 0 means nothing | It means "nothing" to you. To the arithmetic it's a reading of zero degrees.
@end

## Numbers you learn from the data

The min, max, mean, standard deviation, fill value and list of cities are all worked out from the **training** examples. Then they're saved and reused, unchanged, on every later input.

@why Why new data doesn't get its own min and max
The model's parameters were chosen to fit one particular translation from raw values to numbers. In that translation 0 meant 30 square metres and 1 meant 100. If tomorrow's batch is scaled by its own smallest and largest, 0 and 1 stand for different sizes, and the same flat gets a different prediction depending on which flats arrived with it. A batch of one flat couldn't be scaled at all.
@end

@predict py The training sizes went from 30 to 100. A flat of 170 arrives.
train = [30, 50, 100]
low, high = min(train), max(train)
print((170 - low) / (high - low))
== options
2.0
1.0
0.0
== output
2.0
== why
`(170 - 30) / 70` is 2. New values can fall below 0 or above 1, and that's correct: this flat really is far past the largest one seen. Forcing it into the range would hide that.
@end

@code py Fit once, apply many times
Write `fit(values)`, which returns the mean and standard deviation of training values, and `apply(x, mean, std)`, which returns a z-score. If `std` is 0, return 0.0.
== starter
import math

def fit(values):
    return 0, 1

def apply(x, mean, std):
    return x
== solution
import math

def fit(values):
    mean = sum(values) / len(values)
    variance = sum((v - mean) ** 2 for v in values) / len(values)
    return mean, math.sqrt(variance)

def apply(x, mean, std):
    if std == 0:
        return 0.0
    return (x - mean) / std
== tests
mean, std = fit([2, 4, 4, 4, 5, 5, 7, 9])
check("mean", mean, 5.0)
check("standard deviation", std, 2.0)
check("a new value uses the training numbers", apply(11, mean, std), 3.0)
check("below the mean is negative", apply(1, mean, std), -2.0)
check("a column that never changes", apply(8, *fit([8, 8, 8])), 0.0)
== wrong
def fit(values):
    mean = sum(values) / len(values)
    return mean, sum((v - mean) ** 2 for v in values) / len(values)

def apply(x, mean, std):
    return 0.0 if std == 0 else (x - mean) / std
== wrong
import math

def fit(values):
    mean = sum(values) / len(values)
    return mean, math.sqrt(sum((v - mean) ** 2 for v in values) / len(values))

def apply(x, mean, std):
    return (x - mean) / std
== hint
`fit` is the walkthrough above: mean, gaps, squares, their average, then the square root.
== hint
`apply` never looks at other new values. It gets `mean` and `std` handed in, and checks for 0 before dividing.
== why
Two functions keep the two moments apart. `fit` runs once, on training data. `apply` runs on training rows and on every future row with the same two numbers.
@end

@code py Bike hire rows
Turn messy rows into vectors. The place order is: temperature z-score, temperature was missing (1 or 0), then one-hot weather (`clear`, `rain`, unknown). A missing temperature is `None`, and it's filled with the training mean. All statistics come from `train`.
== starter
import math

train = [(20, "clear"), (None, "rain"), (30, "clear"), (25, "rain")]

def build(rows):
    vectors = []
    for temp, weather in rows:
        vectors.append([temp, weather])
    return vectors
== solution
import math

train = [(20, "clear"), (None, "rain"), (30, "clear"), (25, "rain")]

def build(rows):
    seen = [t for t, w in train if t is not None]
    mean = sum(seen) / len(seen)
    std = math.sqrt(sum((t - mean) ** 2 for t in seen) / len(seen))
    kinds = ["clear", "rain"]
    vectors = []
    for temp, weather in rows:
        missing = 1 if temp is None else 0
        value = mean if temp is None else temp
        hot = [0, 0, 0]
        hot[kinds.index(weather) if weather in kinds else 2] = 1
        vectors.append([(value - mean) / std, missing] + hot)
    return vectors
== tests
def near(rows): return [[round(v, 3) for v in r] for r in build(rows)]
check("a plain row", near([(30, "clear")]), [[1.225, 0, 1, 0, 0]])
check("a missing temperature", near([(None, "rain")]), [[0.0, 1, 0, 1, 0]])
check("weather never seen", near([(25, "snow")]), [[0.0, 0, 0, 0, 1]])
check("zero degrees is a reading", near([(0, "rain")]), [[-6.124, 0, 0, 1, 0]])
check("many rows at once give the same answers", near([(30, "clear"), (0, "rain")]), [[1.225, 0, 1, 0, 0], [-6.124, 0, 0, 1, 0]])
== wrong
import math

train = [(20, "clear"), (None, "rain"), (30, "clear"), (25, "rain")]

def build(rows):
    seen = [t for t, w in rows if t]
    mean = sum(seen) / len(seen) if seen else 0
    std = math.sqrt(sum((t - mean) ** 2 for t in seen) / len(seen)) if seen else 1
    out = []
    for temp, w in rows:
        z = 0 if not temp or std == 0 else (temp - mean) / std
        out.append([z, 0 if temp else 1, int(w == "clear"), int(w == "rain"), int(w not in ["clear", "rain"])])
    return out
== hint
First take the known training temperatures: `[t for t, w in train if t is not None]`. Get mean and std from those, never from `rows`.
== hint
Test for a blank with `temp is None`. `if not temp` would also treat 0 degrees as blank.
== hint
Each vector is `[z, missing] + hot`, where `hot` has three places.
== why
The known training temperatures are 20, 30 and 25, with mean 25 and standard deviation about 4.08. A missing value filled with the mean has z-score 0, and the flag beside it keeps the fact that it was missing.
@end

@ask
? Which should I use, min-max or z-score?
Z-score is a sensible default. Use min-max when the ends are fixed by nature, such as a percentage. If it matters, try both and compare scores.
? Do I scale the 0 and 1 columns too?
Usually there's no need, because they're already small.
? What about text or images?
They become vectors too. An image is its pixel values, and text gets its own lessons in the Language unit.
@end

@card Why not number cities 1, 2, 3? :: The model does arithmetic, so it would treat city 3 as three times city 1. Use one-hot columns.
@card Where do scaling statistics come from? :: The training data only. They're saved and reused unchanged on new inputs.
@card What do you do with a missing value? :: Fill it from the training data and add a was_missing column.
