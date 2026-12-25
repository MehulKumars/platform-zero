---
title: Shipping and watching a model
goal: Release a model with checks that notice when it starts going wrong.
min: 30
needs: ml/splits, ml/decisions
---
@predict py A taxi fare model learned from distances in kilometres. A new app sends miles. What happens on a 10 km ride?
def model(distance):          # learned from kilometres
    return 2.0 + 1.5 * distance

km = 10
miles = 6.2
print(round(model(km), 2))
print(round(model(miles), 2))
== options
17.0\n17.0
17.0\n11.3
17.0\nan error, because the unit is wrong
== output
17.0
11.3
== why
The function receives a number and has no idea what it measures. 6.2 is a perfectly good distance, so it answers 11.3 for a ride that should cost 17. Nothing crashes, no log turns red, and every ride booked through the new app is undercharged.
@end

Ordinary code usually fails loudly: a missing key, a wrong type, a timeout. A model takes almost any numbers and gives an answer that looks normal. That's why putting a model into use needs checks of its own.

## What you're really shipping

A model on its own is a list of weights. To use it you also need the **preprocessing**: the fill values, the means and spreads for scaling, the category lists, and the code that applies them in the right order. Ship them together as one package with a version number, and record the version of the data and code that made it. Then "which model gave this answer?" has an answer.

There are two common ways to run it:

- **Batch**: score many rows on a schedule, such as every night, and store the results. It's simpler, and a failure can be fixed before anyone reads the results. The answers can be hours old.
- **Online**: answer each request as it arrives. You need this when the input only exists at that moment, such as a card payment. Now speed and uptime matter.

## The same feature, computed twice

In training, features often come from a big script over a database. In the live service they're computed again by different code, sometimes in a different language. When the two disagree, it's called **training-serving skew**, and the model is fed something it never learned from.

@walk py How the fare bug happens
The team writes the features once for training, and later again for the new app.
== code
def train_features(trip):
    return trip["metres"] / 1000

def serve_features(trip):
    return trip["miles"]

def fare(distance):
    return 2.0 + 1.5 * distance

print(fare(train_features({"metres": 10000})))
print(round(fare(serve_features({"miles": 6.2})), 2))
== step 1 2
| unit used in training = kilometres
The weights 2.0 and 1.5 were chosen to fit kilometres. That choice is now baked into the model.
== step 4 5
| unit used live = miles
A second person writes the live version from the app's data. It returns a number called distance, and it looks right.
== step 10
| out: 17.0
The test of the training path passes.
== step 11
| ask: The live path gets the same ride. Does anything stop it? :: no, it prints a lower fare | yes, Python raises a TypeError | yes, the model rejects unknown units
| out: 11.3
Both paths give a float to the same model. Only a check that compares the two paths, or compares live distances with training distances, would notice.
@end

@rule Avoiding skew
1. Compute each feature with **one function**, used by training and by serving.
2. Take fill values, scaling numbers and category lists **from the package**, never recompute them from live data.
3. **Log the features exactly as served.** Train on those logs later, or at least compare a sample with what the training code gives for the same case.
4. The same example should get the **same score** offline and live. If it doesn't, treat it as a bug.
@end

@spot py The model scores well in testing and badly in the live service. Which line causes it?
== code
def fit_fill(train_rows):
    known = [r["size"] for r in train_rows if r["size"] is not None]
    return sum(known) / len(known)  ~~ the fill value comes from training data, as it should

def train_features(row, fill):
    size = row["size"] if row["size"] is not None else fill
    return [size / 100, row["rooms"]]  ~~ the live version divides by 100 too

def serve_features(row, fill):
    size = row["size"] if row["size"] is not None else 0  #!!
    return [size / 100, row["rooms"]]  ~~ this matches training
== why
Training fills a missing size with the average. The live code fills it with 0, so every listing without a size looks like a flat with no floor area. It only hurts the rows with gaps, which makes it hard to spot in an overall score. One shared `features` function would have made the mistake impossible.
@end

## Release in steps, with a way back

Don't replace the old system in one move. In **shadow mode** the new model receives real requests and its answers are logged, while users still get the old answers. You learn whether it crashes, how slow it is and how often it disagrees, at no risk. Then give it a small share of traffic, such as 5%, compare, and grow the share. This small first group is often called a **canary**.

Keep the previous model ready, with a switch that goes back to it in minutes. Also keep a **fallback** that uses no model at all, such as a fixed price list or "send it to a person", for the day the model or its data source is down.

## Check what goes in

A **schema** is a written list of what each input may be: its type, its range, the allowed values. You make it from the training data and your knowledge of the field, and the service checks every row against it.

@code py A schema check
`SCHEMA` maps a column to `("number", lowest, highest)` or `("one of", values)`. Write `problems(row, schema)`: the list of columns that break the rules, in the schema's order. A missing column or a `None` breaks the rules. Text such as `"12"` is not a number.
== starter
SCHEMA = {
    "km": ("number", 0, 200),
    "hour": ("number", 0, 23),
    "zone": ("one of", ["centre", "airport", "suburb"]),
}

def problems(row, schema):
    return []
== solution
SCHEMA = {
    "km": ("number", 0, 200),
    "hour": ("number", 0, 23),
    "zone": ("one of", ["centre", "airport", "suburb"]),
}

def problems(row, schema):
    bad = []
    for column, rule in schema.items():
        value = row.get(column)
        if rule[0] == "number":
            ok = isinstance(value, (int, float)) and rule[1] <= value <= rule[2]
        else:
            ok = value in rule[1]
        if not ok:
            bad.append(column)
    return bad
== tests
check("a good row", problems({"km": 4.2, "hour": 0, "zone": "airport"}, SCHEMA), [])
check("limits are allowed", problems({"km": 200, "hour": 23, "zone": "centre"}, SCHEMA), [])
check("out of range", problems({"km": -1, "hour": 24, "zone": "suburb"}, SCHEMA), ["km", "hour"])
check("missing and None", problems({"km": None, "zone": "centre"}, SCHEMA), ["km", "hour"])
check("text is not a number, and a new zone is flagged", problems({"km": "12", "hour": 9, "zone": "harbour"}, SCHEMA), ["km", "zone"])
== wrong
SCHEMA = {"km": ("number", 0, 200), "hour": ("number", 0, 23), "zone": ("one of", ["centre", "airport", "suburb"])}
def problems(row, schema):
    bad = []
    for column, rule in schema.items():
        value = row.get(column)
        if not value:
            bad.append(column)
        elif rule[0] == "number" and not (isinstance(value, (int, float)) and rule[1] <= value <= rule[2]):
            bad.append(column)
        elif rule[0] == "one of" and value not in rule[1]:
            bad.append(column)
    return bad
== hint
`row.get(column)` gives `None` for a missing column, so both cases can be handled together.
== hint
Check the type before comparing: `isinstance(value, (int, float))`. Python stops at the first false part of an `and`.
== why
`if not value` looks like a test for "missing", but an hour of 0 is midnight and a real value. Notice also what a schema can't catch: 6.2 miles is inside the range for kilometres. For that you need to watch the shape of the values.
@end

## Check how the values are spread

One row in miles looks fine. Ten thousand rows in miles don't, because the whole pile of distances moves towards zero. To measure such a move, cut the range into **bins**, find the share of rows in each bin for the training data and for this week, and add up how far the shares moved.

For two bins: training had shares 0.5 and 0.5, this week has 0.8 and 0.2. The differences, ignoring the sign, are 0.3 and 0.3. Add them and halve: 0.3. Halving is there because every row that left one bin arrived in another and got counted twice. So the score reads as "30% of the rows would have to change bin to look like training".

@viz Watching one feature drift
Ride distances in four bins. Watch the score as miles creep in with the new app.
== code
def shares(values, edges):
    counts = [0] * (len(edges) + 1)
    for v in values:
        counts[sum(v >= e for e in edges)] += 1
    return [c / len(values) for c in counts]

def drift(old, new, edges):
    a, b = shares(old, edges), shares(new, edges)
    return sum(abs(x - y) for x, y in zip(a, b)) / 2
== draw
def shares(values, edges):
    counts = [0] * (len(edges) + 1)
    for v in values:
        counts[sum(v >= e for e in edges)] += 1
    return [c / len(values) for c in counts]

train = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 19, 21, 24, 26, 30]
edges = [5, 10, 20]
names = ["under 5", "5 to 10", "10 to 20", "20 up"]
base = shares(train, edges)
def bars(s, mark=None):
    return plot(bars=[(n, v, mark) if mark else (n, v) for n, v in zip(names, s)], box=(0, 4, 0, 1), y="share of rides")
show(2, bars(base), note="The training data. These shares are saved in the model package, so they can be compared with later.")
for label, part in [("Week 1", 0), ("Week 2", 0.25), ("Week 3", 0.6), ("Week 4", 1.0)]:
    switched = int(part * len(train))
    live = [round(v * 0.62, 1) if (i * 7) % 20 < switched else v for i, v in enumerate(train)]
    s = shares(live, edges)
    score = sum(abs(x - y) for x, y in zip(base, s)) / 2
    show(10, bars(s, "hi" if score >= 0.01 else None), vars(app_users=f"{part:.0%}", drift=round(score, 2)), note=f"{label}: {part:.0%} of rides come from the app that sends miles. The score is {score:.2f}." + (" Nothing has moved yet." if score < 0.01 else " The short bins are filling up and the long ones are emptying."))
@end

@code py A drift score
Write `shares(values, edges)`: the share of values in each bin. `edges` is sorted, and three edges make four bins. A value equal to an edge goes in the bin above it. Then write `drift(old, new, edges)`.
== starter
def shares(values, edges):
    pass

def drift(old, new, edges):
    pass
== solution
def shares(values, edges):
    counts = [0] * (len(edges) + 1)
    for v in values:
        counts[sum(v >= e for e in edges)] += 1
    return [c / len(values) for c in counts]

def drift(old, new, edges):
    a, b = shares(old, edges), shares(new, edges)
    return sum(abs(x - y) for x, y in zip(a, b)) / 2
== tests
check("four bins", shares([1, 6, 12, 30], [5, 10, 20]), [0.25, 0.25, 0.25, 0.25])
check("a value on an edge goes up", shares([5, 5], [5]), [0.0, 1.0])
check("an empty bin stays in the list", shares([1, 2], [5, 10]), [1.0, 0.0, 0.0])
check("no change scores 0", drift([1, 8, 9], [2, 6, 7], [5]), 0.0)
check("everything moved scores 1", drift([1, 2], [8, 9], [5]), 1.0)
check("sizes may differ", round(drift([1, 8], [1, 1, 1, 1, 8], [5]), 3), 0.3)
== wrong
def shares(values, edges):
    counts = [0] * (len(edges) + 1)
    for v in values:
        counts[sum(v >= e for e in edges)] += 1
    return counts

def drift(old, new, edges):
    a, b = shares(old, edges), shares(new, edges)
    return sum(abs(x - y) for x, y in zip(a, b)) / 2
== wrong
def shares(values, edges):
    counts = [0] * (len(edges) + 1)
    for v in values:
        counts[sum(v > e for e in edges)] += 1
    return [c / len(values) for c in counts]

def drift(old, new, edges):
    a, b = shares(old, edges), shares(new, edges)
    return sum(abs(x - y) for x, y in zip(a, b)) / 2
== hint
The bin number of `v` is how many edges are less than or equal to it.
== hint
Compare **shares**, so that a busy week and a quiet week can be compared.
== why
Comparing counts would report drift every time traffic grew. The level that deserves an alert isn't a law of nature: watch how much the score wobbles in normal weeks and set the alarm above that.
@end

## Two ways the world moves

**Data drift** is a change in the inputs: more airport rides, a new phone camera, a new unit. **Concept drift** is a change in the link between input and answer: fuel gets dearer, so the same ride should now cost more. A drift score on inputs sees the first and can miss the second completely.

To catch concept drift you need the truth: what the ride cost, whether the loan was repaid. It often arrives days or months late, so meanwhile you watch what you can see now: the inputs, the share of each prediction, response time, errors, and all of these for important slices (one city, one device) as well as overall. Also watch how old the data is. A table that stopped updating raises no error and slowly makes every answer staler.

Be careful with truth that the model caused. If a fraud model blocks a payment, you never find out whether it was fraud. If you record every blocked payment as fraud and retrain on that, the model teaches itself that it was right.

@quiz A shop's sales forecast was good for a year. A rival opens next door and sales fall, although the model's inputs (weekday, weather, price) look the same as always. What happened?
- Data drift, so a drift score on the inputs will show it | The inputs haven't changed, so their shares haven't moved.
+ Concept drift: the same inputs now lead to different sales | Right. Only comparing forecasts with real sales shows it.
- Training-serving skew | The features are computed the same way as before. It worked for a year.
- Overfitting | An overfitted model does badly on fresh data from the start, not after a good year.
@end

## Retraining needs a gate

New data can be broken, so a retrained model must not replace the old one by itself. A **promotion gate** is a fixed test it has to pass: beat the current model on the same trusted set of cases, and don't get much worse for any important slice.

@code py Build the gate
Each row is `(slice, truth, old_guess, new_guess)` for a fare. Write `gate(rows, min_gain, max_loss)`. It returns the list of reasons to refuse the new model. Add `"overall"` if the mean absolute error didn't fall by at least `min_gain`. Then add, in alphabetical order, each slice whose error rose by more than `max_loss`. An empty list means promote.
== starter
def mae(pairs):
    return sum(abs(truth - guess) for truth, guess in pairs) / len(pairs)

def gate(rows, min_gain, max_loss):
    pass
== solution
def mae(pairs):
    return sum(abs(truth - guess) for truth, guess in pairs) / len(pairs)

def change(rows):
    old = mae([(t, o) for _, t, o, _ in rows])
    new = mae([(t, n) for _, t, _, n in rows])
    return new - old

def gate(rows, min_gain, max_loss):
    reasons = []
    if -change(rows) < min_gain:
        reasons.append("overall")
    for name in sorted({r[0] for r in rows}):
        if change([r for r in rows if r[0] == name]) > max_loss:
            reasons.append(name)
    return reasons
== tests
city = [("city", 10, 13, 10)] * 8
air = [("airport", 30, 30, 34)] * 2
check("better overall but the airport got worse", gate(city + air, 0.5, 1), ["airport"])
check("a clear win passes", gate(city, 0.5, 1), [])
check("a tiny gain isn't enough", gate([("city", 10, 12, 11.9)], 0.5, 1), ["overall"])
check("both can fail, overall first", gate(air + [("city", 10, 10, 15)], 0.5, 1), ["overall", "airport", "city"])
== wrong
def mae(pairs):
    return sum(abs(truth - guess) for truth, guess in pairs) / len(pairs)

def gate(rows, min_gain, max_loss):
    old = mae([(t, o) for _, t, o, _ in rows])
    new = mae([(t, n) for _, t, _, n in rows])
    return [] if old - new >= min_gain else ["overall"]
== hint
Write a helper that takes some rows and returns the new error minus the old error.
== hint
A gain is the old error minus the new one. Use the same helper on all rows, then on each slice.
== why
Say eight city rides go from 3 out to spot on, while two airport rides go from perfect to 4 out. The average error falls from 2.4 to 0.8, a large win, and every airport ride got worse. An average is mostly the biggest slice. The gate makes someone look before that ships.
@end

@chat The 2 am alert
You're on call for a model that blocks card payments it thinks are fraud. The alert says the share of blocked payments jumped from 2% to 31% an hour ago.
== goal
7
== script
[a] Pager: Blocked share is 31%. It's usually 2%. No errors, response time normal. Priya, the other person on call, asks: "What first?"
> Switch to the previous model, or the rule-based fallback, now. -> safe (3) Real customers are being refused this minute. Stop the harm, then investigate.
> Retrain on the last day of data so it adapts. -> retrain (-2) You'd be training on an hour you don't understand, with blocked payments marked as fraud.
> Wait until morning. Errors are normal, so the service is fine. -> wait (-2) A model can be badly wrong with no errors at all.
[retrain] Priya: "Half the last hour's labels are our own blocks. Are you sure?"
> No. Cancel that and switch to the fallback. -> safe (2) Good catch, and you took it.
> Yes, ship whatever comes out. -> bad (-2) The new model has learned that the blocked payments were fraud.
[wait] Priya: "Support has 200 calls about declined cards."
> Switch to the fallback now. -> safe (1) Late, and right.
> Tell support it's expected. -> bad (-2) It isn't, and you don't know that it is.
[safe] Priya: "Fallback is on. Blocks are back to 2%. Now what broke?"
> Compare the last two hours of logged features with last week's, one column at a time. -> look (3) The logged features show what the model really received.
> Lower the threshold so fewer get blocked. -> patch (-1) It hides the symptom and leaves a broken input in place.
[patch] Priya: "If the input is wrong, what does a different threshold buy us?"
> Nothing much. Let's compare the logged features. -> look (2) Back to the cause.
[look] Priya: "`amount` is 100 times bigger since 01:00. A partner's update sends cents."
> Add a range check on amount, get the unit fixed, replay the blocked payments, then switch back in stages. -> good (3) You fix the cause, the gap in the checks and the customers' problem.
> Divide amount by 100 in the model service and switch straight back. -> quick (0) It works until the partner fixes their side.
[good] Priya: "I'll write it up in the morning."
END Harm stopped in minutes, cause found from logs, and a check added so it can't slip through quietly again.
[quick] Priya: "And when they fix it, we'll divide a correct amount by 100?"
END The patch is a second skew waiting to happen. Put the conversion where the data comes in, keyed on something that says which unit it is.
[bad] Priya: "I'm calling the team lead."
END Stopping the damage comes before improving anything. With a fallback switch, that takes minutes.
== debrief
In order: stop the harm, find the cause in logged inputs, fix it, add the check that would have caught it, and only then think about retraining.
@end

@open Your team has a new model that estimates delivery times, to replace one that's been live for a year. Write the rollout plan.
== model
**Before:** package model and preprocessing as version 14, with the data and code versions. It must pass the gate on last month's deliveries, overall and for each city. Features come from the same function as training and are logged.

**Shadow, one week:** run beside version 13. Compare estimates, response time and failures. Arrival times arrive the same day, so compare both against truth.

**Canary:** 5% of orders in two cities for three days, then 25%, then all.

**Go back if:** mean error for any city is more than 2 minutes worse than version 13, late-delivery complaints rise, or responses take over 200 ms. One switch returns to 13. If both fail, show the old fixed estimate of distance times a rate.

**After:** daily schema checks, drift per feature, error against arrivals by city, and the age of the traffic table. A named person on call. Retraining monthly, only through the gate.
== rubric
- Starts without affecting users, then a small share
- Says in numbers or clear terms when to go back, and how
- Watches inputs as well as outcomes, and at least one slice
- Keeps a fallback that needs no model
- Names who responds
@end

@why Why a model needs watching when nobody touched it
A normal function that was right on Monday is right on Friday. A model is a summary of how the world looked in its training data, and prices, habits, devices and fraudsters keep changing after that. The code stands still while the thing it describes moves. Watching costs real effort, often more than training did, and it's the part that keeps the answers worth using. A model nobody has time to watch is a reason to prefer a rule.
@end

@deep Loops in production
A recommender shows some films, people click what they're shown, and the clicks become training data. Films never shown get no clicks and look unpopular. Keeping a small share of random or exploratory choices, and logging which choices were made by chance, gives you data the model didn't pick for itself.
@end

@ask
? How often should I retrain?
Measure it. Test last month's model on this week's data, then a three month old one. How fast the error grows tells you how often a new one pays for itself.
? Do I need a special platform for this?
No. A scheduled script that checks the schema, computes drift and sends a message is a good start. Tools help once you have several models.
? What if the truth never arrives?
Sample some cases and have a person label them. It costs time, and without it you're only hoping the model still works.
@end

@card What is training-serving skew? :: A feature is computed or filled differently in training and in the live service, so the model gets inputs it didn't learn from.
@card Data drift and concept drift: what changes in each? :: Data drift: the inputs. Concept drift: how inputs relate to the right answer.
@card What must a retrained model do before it replaces the old one? :: Pass a gate: beat the current model on fixed trusted data without getting much worse on any important slice.
