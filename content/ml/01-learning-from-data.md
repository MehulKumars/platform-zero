---
title: Rules you write, rules you fit
goal: Decide whether a problem wants a learned model, written rules or neither.
min: 25
needs: py/functions
---
@predict py A library charges late fees. What does this print?
def late_fee(days_late):
    if days_late <= 0:
        return 0
    return min(days_late * 2, 50)

print(late_fee(-1), late_fee(4), late_fee(40))
== options
0 8 50
-2 8 80
0 8 80
== output
0 8 50
== why
A book returned early costs nothing. 4 days cost 4 times 2. 40 days would be 80, and `min` keeps the smaller of 80 and 50.
@end

A program takes an **input** and gives an **output**. Here the input is a number of days and the output is a fee. Somebody at the library decided how one turns into the other, and you typed that decision in as `if` and `min`.

Now the same library has a second job. A returned book gets photographed, and the program should say whether it's damaged. The input is a photo, which to a program is a few million numbers, one for the colour of each dot. Try to write the `if` for that. A torn cover, a coffee ring and a bent corner share no number you can test.

People can still **show** you damaged and undamaged books all day. **Machine learning** (ML) starts from those examples: you give a program many inputs with the right outputs, and a procedure works out how to get from one to the other.

@walk text Three jobs at one library
== step
| job = late fee
| answer = a written rule
The fee is a decision the library made. It's exact, so write it down as code. Learning it from old receipts would give you an approximate copy of something you already know exactly.
== step
| job = is this returned book damaged?
| answer = learn it from examples
Staff can say "damaged" or "fine" for any photo, but can't state the rule. Thousands of photos that staff have already marked are something a procedure can learn from.
== step
| job = how many visitors next week?
| ask: What would you try before anything clever? :: use last week's number | train a large model | ask visitors to fill in a survey
| answer = try a simple guess first
Say "the same as last week" and see how far off it is over a few months. If that's close enough to plan the staff rota, you're done. If it isn't, you now have a score that anything cleverer has to beat.
@end

## The words, on one small case

Suppose you want to guess how many minutes a member will take to read a book, from its number of pages. You have three finished loans:

| Pages | Minutes it took |
|---|---|
| 100 | 150 |
| 200 | 290 |
| 300 | 460 |

You decide on the **shape** of the answer: minutes = pages × some number. You don't decide the number. A procedure picks it by trying 1, 1.5 and 2, and seeing which lands closest to the three rows.

| Number tried | It predicts | Total distance from the real times |
|---|---|---|
| 1 | 100, 200, 300 | 50 + 90 + 160 = 300 |
| 1.5 | 150, 300, 450 | 0 + 10 + 10 = 20 |
| 2 | 200, 400, 600 | 50 + 110 + 140 = 300 |

1.5 wins. A new 400 page book gets the guess 400 × 1.5 = 600 minutes.

@rule The words for the parts
| Word | Meaning | In the reading case |
|---|---|---|
| **example** | one case you have data about | one finished loan |
| **feature** | a piece of input | the number of pages |
| **label** | the output you want | the minutes it took |
| **model** | a function with adjustable numbers in it | `minutes = pages * p` |
| **parameter** | one of those adjustable numbers | `p` |
| **training** | choosing the parameters using examples | trying 1, 1.5 and 2 |
| **inference** | using the finished model on a new input | 400 pages gives 600 |
@end

Real models have more features and far more parameters, and they search more cleverly than by trying three values. The parts are the same.

## Kinds of learning

@rule Which kind is it?
1. **Supervised**: each example comes with a label. If the label is a number on a scale, such as minutes, the job is **regression**. If it's one of a fixed set of classes, such as "damaged" or "fine", the job is **classification**.
2. **Unsupervised**: there are no labels. The program looks for structure in the inputs, such as groups of members who borrow similar books.
3. **Reinforcement**: the program takes actions and gets a reward afterwards, such as a game player that learns from winning and losing.
@end

@quiz A model looks at a returned book's age and number of loans. Which of these jobs are **regression**? Pick all of them.
+ Predict what it will cost to repair, in rupees | The answer is an amount on a scale, and being 5 rupees off is better than being 500 off.
- Predict whether it needs repair, written as 1 for yes and 0 for no | The answer is written with numbers, but there are only two classes. This is classification.
+ Predict how many more loans it will last | A count on a scale: guessing 40 when the truth is 42 is nearly right.
- Predict which of shelves 1, 2 or 3 it belongs on | Shelf 2 isn't "between" 1 and 3 in any useful way. The numbers are names, so this is classification.
@end

@sort What does each job need?
== buckets
Written rules
Supervised learning
Unsupervised learning
== items
1 Work out income tax from the published tax slabs | The slabs are the exact rule. A learned copy would sometimes be wrong, for no gain.
2 Flag spam, using 50,000 messages people marked as spam or not | The pattern is real and hard to state, and every example has a label.
3 Split shoppers into groups with similar habits, with no groups named in advance | Nobody has said what the right group is for anyone, so there are no labels.
2 Guess a flat's rent from 8,000 past listings with their rents | The past rent is the label. It's a number, so this is regression.
1 Refuse a password shorter than 12 characters | One comparison does it, exactly.
3 Find which news articles are about the same event, when none are tagged | Grouping untagged things is unsupervised.
== why
Ask two things in order. Can you state the rule exactly? If so, write it. If not, do you have the right answers for past cases? With answers it's supervised, and without them you can only look for structure.
@end

## When to leave ML alone

Don't reach for a model when:

- the rule is already exact, such as tax or fees
- you have no examples, or only a handful, so there's nothing to choose the parameters with
- nobody can say what a right answer is, so there are no labels and no way to check
- a wrong answer can't be tolerated and nobody can check it before it does harm

In every other case, first try a **heuristic**: a quick rule of thumb that's often right, like "next week equals last week". Keep its score. That score is your **baseline**, the number a model has to beat to be worth its trouble.

@why Why people try rules first, and why they give up on them
A rule you write can be read, tested and fixed on one line. A model needs examples, a training step and checking, and its behaviour changes when the data does. Google's published rules for ML start with "don't be afraid to launch a product without machine learning."

Rules stop paying off when the pattern is real but hard to state. A spam filter written by hand grows an `if` for every new trick, until nobody can say what the whole pile does. Retraining a model on fresh examples is less work than that.
@end

@code py Score a rule of thumb
Write `is_spam(text)`, a heuristic that returns `True` or `False`, and `correct(rule)`, which returns how many of the messages a rule gets right. Your rule needs at least 10 of the 12. `never` is the laziest rule there is, and it's your baseline.
== starter
messages = [
    ("WIN a free phone now", True),
    ("Are we still meeting at 5?", False),
    ("Claim your PRIZE today", True),
    ("Your book is due on Friday", False),
    ("Free entry, reply YES", True),
    ("Can you send me the notes?", False),
    ("Cheap loans, no checks", True),
    ("Lunch is free in the office today", False),
    ("You have won 50000, click here", True),
    ("Call me when you get home", False),
    ("The library opens at 9", False),
    ("Dinner on Sunday?", False),
]

def never(text):
    return False

def is_spam(text):
    return False

def correct(rule):
    return 0

print("baseline:", correct(never))
print("mine:", correct(is_spam))
== solution
messages = [
    ("WIN a free phone now", True),
    ("Are we still meeting at 5?", False),
    ("Claim your PRIZE today", True),
    ("Your book is due on Friday", False),
    ("Free entry, reply YES", True),
    ("Can you send me the notes?", False),
    ("Cheap loans, no checks", True),
    ("Lunch is free in the office today", False),
    ("You have won 50000, click here", True),
    ("Call me when you get home", False),
    ("The library opens at 9", False),
    ("Dinner on Sunday?", False),
]

def never(text):
    return False

def is_spam(text):
    low = text.lower()
    for word in ["win", "won", "prize", "free", "cheap"]:
        if word in low:
            return True
    return False

def correct(rule):
    count = 0
    for text, spam in messages:
        if rule(text) == spam:
            count += 1
    return count

print("baseline:", correct(never))
print("mine:", correct(is_spam))
== tests
check("the baseline gets 7", correct(never), 7)
check("a rule that says spam to everything gets 5", correct(lambda text: True), 5)
check("your rule gets at least 10", correct(is_spam) >= 10, True)
check("your rule answers True for a spammy one", is_spam("WIN a free prize"), True)
check("your rule answers False for a plain one", is_spam("See you at the station"), False)
== wrong
messages = [("WIN a free phone now", True), ("See you", False)]

def never(text):
    return False

def is_spam(text):
    return "free" in text.lower()

def correct(rule):
    return sum(1 for text, spam in messages if rule(text))
== hint
`correct` loops over `messages`. Each item is a pair, so `for text, spam in messages` gives you both halves. Count the times `rule(text) == spam`.
== hint
For the rule, read the spam messages and pick words they use. `text.lower()` makes `WIN` and `win` match.
== hint
Return `True` if any of `"win"`, `"won"`, `"prize"`, `"free"` or `"cheap"` is in the lowered text.
== why
The baseline already gets 7 of 12 by never saying spam, so "7 right" would have meant nothing. Your words were picked by reading these very messages, which makes the score look better than it will be on new ones.
@end

@predict py The same kind of rule meets four new messages. How many does it get right?
def is_spam(text):
    low = text.lower()
    return any(w in low for w in ["win", "won", "prize", "free", "cheap"])

new = [
    ("Winter timings start Monday", False),
    ("Are you free on Saturday?", False),
    ("Your parcel fee is unpaid, pay at this link", True),
    ("I won the chess match!", False),
]
print(sum(is_spam(text) == spam for text, spam in new))
== options
4
2
0
== output
0
== why
All four are wrong. `"win"` hides inside "Winter", friends use "free" and "won", and the new trick about a parcel uses none of the words. `any` is `True` if at least one word matches, and `sum` counts each `True` as 1.
@end

A learned model has the same weakness, because it only knows the examples it was given. That's why you always score on messages that weren't used to build the thing.

## What a model doesn't know

A model doesn't understand its job. It computes a function that matched the training examples. If every damaged book in your photos was shot on a red table, "red table means damaged" matches them perfectly, and nothing in training says that's silly.

It also copies its labels. And a feature can quietly contain the answer, which is called a **leak**.

@spot py This model should say, the moment a book comes back, whether it's damaged. It scores almost perfectly while training. Which line gives the answer away?
== code
def features(loan):
    days_out = loan["days_out"]  ~~ known as soon as the book is back
    times_borrowed = loan["times_borrowed"]  ~~ kept in the system before this return
    repair_cost = loan["repair_cost"]  #!!
    return [days_out, times_borrowed, repair_cost]  ~~ it only collects what the lines above read
== why
A repair cost is filled in **after** someone has inspected the book and found damage. A cost above 0 means "damaged", so the model reads the label off its input. When you use it, the cost isn't there yet, and the near perfect score disappears. For every feature ask: will I have this value at the moment I need the guess?
@end

@quiz A damage model keeps calling coffee-stained books "fine". You find that one helper marked every stained book as fine in the training data. What helps?
- Add many more examples marked by the same helper | More of the same mistake teaches the mistake more firmly.
+ Fix the wrong labels, then train again | The model learns what the labels say. Agree what counts as damaged, correct the rows and retrain.
- Nothing, a model that understands books will work it out | It has no idea what a stain is. It only matches inputs to the labels you gave.
- Train on the same data for longer | A closer match to wrong labels is a worse model.
@end

@open A clinic says: "We want AI to set how long each appointment should be." What do you ask before building anything?
== model
First, how is the length chosen now, and what goes wrong: do patients wait, or do doctors sit idle? Then what a right answer would be: is there a record of how long past visits actually took? That would be the label, and it's different from how long was booked. What is known at booking time (reason for visit, new or returning patient), since only that can be a feature? How many past visits are there? What happens when a guess is too short, and can a receptionist override it? Finally, a baseline: give every visit type its usual length from the records, and see whether that's already good enough.
== rubric
- Asks what goes wrong today, or how success would be measured
- Asks for the label: how long past visits really took
- Limits features to what's known when booking
- Proposes a simple baseline before a model
@end

@ask
? Is ML the same as AI?
AI is the wider name for programs that do things we'd call intelligent, including ones built from hand-written rules. ML is the part where behaviour comes from examples.
? Are chatbots supervised learning?
Mostly they're trained to predict the next piece of text, where the label is taken from the text itself, then adjusted with people's feedback. This course gets there in the last units.
@end

@card What is training, and what is inference? :: Training chooses a model's parameters using examples. Inference uses the finished model on a new input.
@card Regression or classification: how do you tell? :: Regression predicts an amount on a scale. Classification picks one of a fixed set of classes, even if they're written as numbers.
@card What do you do before building a model? :: Try a simple heuristic and keep its score as the baseline to beat.
