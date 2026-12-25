---
title: Predicting what someone likes
goal: Build a small recommender and judge it fairly.
min: 30
needs: ml/gradient-descent, ml/regularisation, ml/metrics
---
A streaming service has a table with one row per viewer and one column per film. A cell holds the rating that viewer gave that film. With 100,000 viewers and 20,000 films that's two billion cells, and a typical viewer has rated a few dozen films, so well over 99% of the table is blank.

| | Heist | Romance | Space | Farm |
|---|---|---|---|---|
| Asha | 5 | | 4 | 1 |
| Ben | 4 | 1 | | |
| Chitra | | 5 | | 4 |
| Dev | 5 | | ? | |

A **recommender** guesses the blanks, or at least ranks them, so it can show Dev something he's likely to enjoy.

## Start with something dumb

Before any model, build a **baseline**, as always. The first is **most popular**: show everyone the films most people watched, minus the ones they've already seen. It's hard to beat.

For predicting ratings there's a second one. Start with the average of all ratings. Add how much higher or lower this film is rated than average, and how much higher or lower this viewer tends to rate. These two corrections are called **biases**. Suppose the overall mean is 3.5, Heist averages 4.5 (+1) and Dev rates half a star above average (+0.5). Then the guess is 3.5 + 1 + 0.5 = 5.

@code py Most popular, not yet seen
`seen` maps each user to the set of items they've watched. Return the `k` most watched items that this user hasn't seen, most watched first. Break ties alphabetically. A user who isn't in `seen` has watched nothing.
== starter
def popular(seen, user, k):
    pass
== solution
def popular(seen, user, k):
    count = {}
    for items in seen.values():
        for item in items:
            count[item] = count.get(item, 0) + 1
    mine = seen.get(user, set())
    ranked = sorted(count, key=lambda item: (-count[item], item))
    return [item for item in ranked if item not in mine][:k]
== tests
seen = {"asha": {"heist", "space", "farm"}, "ben": {"heist", "romance"}, "chitra": {"romance", "farm"}, "dev": {"heist"}}
check("most watched first, without what was seen", popular(seen, "dev", 2), ["farm", "romance"])
check("asha gets the one thing left", popular(seen, "asha", 3), ["romance"])
check("a brand new user gets the favourites", popular(seen, "nobody", 1), ["heist"])
== wrong
def popular(seen, user, k):
    count = {}
    for items in seen.values():
        for item in items:
            count[item] = count.get(item, 0) + 1
    ranked = sorted(count, key=lambda item: (-count[item], item))[:k]
    return [item for item in ranked if item not in seen.get(user, set())]
== hint
Count how many users watched each item with a dictionary.
== hint
`sorted(count, key=lambda item: (-count[item], item))` puts the biggest counts first and ties in alphabetical order.
== hint
Remove what the user has seen **before** you cut the list to `k`.
== why
Cutting to `k` first and filtering afterwards gives short or empty lists to your keenest viewers, who have already seen the favourites.
@end

## Two ways to be personal

**Content-based** recommending uses facts about the items. If Dev liked two heist films, recommend more films tagged heist. It works for a film released this morning, and it rarely surprises anyone.

**Collaborative filtering** uses only the table. People who rated things the way Dev did also loved Space, so suggest Space. It can link films that share no tag at all, and it needs a history to work from.

The most common way to do collaborative filtering with a small model is **matrix factorisation**. Give every user a short list of numbers, a vector, and every film a vector of the same length. The predicted rating is their dot product.

With two numbers you might find, after training, that the first behaves something like "likes action" and the second "likes romance". Nobody chooses these meanings. The numbers are whatever makes the known ratings come out right, and often they have no name.

@predict py Which film should this user see first?
user = [2.0, 0.5]
films = {"Heist": [2.0, 0.2], "Romance": [0.1, 2.0], "Space": [1.5, 1.0]}

for name, vector in films.items():
    score = user[0] * vector[0] + user[1] * vector[1]
    print(name, round(score, 2))
== output
Heist 4.1
Romance 1.2
Space 3.5
== why
The user's first number is large, so films with a large first number score highly. Heist gets 2 × 2.0 + 0.5 × 0.2 = 4.1. Ranking is sorting by these numbers.
@end

## Learning the vectors

The vectors start as small random numbers. Training is gradient descent on the squared error, over the **filled cells only**. For one rating, let `error = prediction - rating`. The slope of `error²` for each number in the user's vector is `2 × error ×` the matching number in the film's vector, and the other way round for the film.

@walk text One rating, one update
The learning rate is 0.05. Asha's vector is (1, 2), the film's is (3, 1), and she rated it 3.
== step
| user = (1, 2)
| film = (3, 1)
| prediction = 5
1 × 3 + 2 × 1 = 5.
== step
| error = 2
| ask: Which way should the prediction move? :: down | up | it's already right
Prediction minus truth: 5 - 3.
== step
| user slopes = (12, 4)
| film slopes = (4, 8)
The user's slopes are 2 × 2 × the film's numbers. The film's slopes are 2 × 2 × the user's numbers. Both use the values from **before** this update.
== step
| user = (0.4, 1.8)
| film = (2.8, 0.6)
Subtract 0.05 × each slope.
== step
| prediction = 2.2
0.4 × 2.8 + 1.8 × 0.6 = 2.2. It was 2 too high and is now 0.8 too low. Many small steps over many ratings settle this.
@end

Training goes through the ratings one at a time, in a shuffled order, many times over. That's stochastic gradient descent. Add an **L2 penalty** as you did for regression: each slope gets an extra `2 × lambda × w`, where `w` is the number being updated. Without it, a viewer with two ratings can get a wild vector that fits those two perfectly and guesses badly everywhere else.

@code py One training step
Return the new user and film vectors after one update. Include the L2 penalty with strength `lam`.
== starter
def step(user, film, rating, lr, lam):
    return user, film
== solution
def step(user, film, rating, lr, lam):
    error = sum(u * f for u, f in zip(user, film)) - rating
    new_user = [u - lr * (2 * error * f + 2 * lam * u) for u, f in zip(user, film)]
    new_film = [f - lr * (2 * error * u + 2 * lam * f) for u, f in zip(user, film)]
    return new_user, new_film
== tests
def clean(pair): return [[round(x, 4) for x in v] for v in pair]
check("the walkthrough's step", clean(step([1, 2], [3, 1], 3, 0.05, 0)), [[0.4, 1.8], [2.8, 0.6]])
check("a correct guess with no penalty changes nothing", clean(step([1, 2], [3, 1], 5, 0.05, 0)), [[1, 2], [3, 1]])
check("the penalty alone shrinks both", clean(step([1, 2], [3, 1], 5, 0.1, 0.5)), [[0.9, 1.8], [2.7, 0.9]])
== wrong
def step(user, film, rating, lr, lam):
    error = sum(u * f for u, f in zip(user, film)) - rating
    new_user = [u - lr * (2 * error * f + 2 * lam * u) for u, f in zip(user, film)]
    new_film = [f - lr * (2 * error * u + 2 * lam * f) for u, f in zip(new_user, film)]
    return new_user, new_film
== hint
Work out `error` once, from the old vectors.
== hint
Build both new lists from the old ones. Don't use the new user vector when updating the film.
== why
Updating the user and then using the new numbers for the film is the mistake you saw with `w` and `b` in gradient descent: the second slope belongs to a model that no longer exists.
@end

Here is the whole loop on the small table. Watch the blanks get values.

@viz A table filling in
Known ratings are marked. The other cells show what the dot products predict.
== draw
import random
users, films = ["Asha", "Ben", "Chitra", "Dev"], ["Heist", "Romance", "Space", "Farm"]
known = {(0,0): 5, (0,2): 4, (0,3): 1, (1,0): 4, (1,1): 1, (2,1): 5, (2,3): 4, (3,0): 5}
U = [[random.uniform(0.5, 1.5) for _ in range(2)] for _ in users]
F = [[random.uniform(0.5, 1.5) for _ in range(2)] for _ in films]
def pred(u, f): return sum(a * b for a, b in zip(U[u], F[f]))
def pic():
    return grid([[round(pred(u, f), 1) for f in range(4)] for u in range(4)], ok=list(known), row_names=users, col_names=films)
def mse(): return round(sum((pred(u, f) - r) ** 2 for (u, f), r in known.items()) / len(known), 3)
show(pic(), vars(error=mse()), note="Random vectors, so every guess is low and about the same.")
done = 0
for stop, note in [(5, "After 5 passes the guesses are moving towards the known ratings."), (30, "After 30, high and low ratings have separated."), (300, "After 300, the marked cells are close to the true ratings. Dev rated only Heist, yet Space is his highest unseen guess, because Asha liked both. Chitra's 9.4 for Heist is nonsense on a 5 point scale: an unmarked cell is a guess, and with this little data it can be a wild one.")]:
    while done < stop:
        order = list(known); random.shuffle(order)
        for u, f in order:
            e = pred(u, f) - known[(u, f)]
            U[u], F[f] = ([a - 0.02 * (2*e*b + 0.1*a) for a, b in zip(U[u], F[f])], [b - 0.02 * (2*e*a + 0.1*b) for a, b in zip(U[u], F[f])])
        done += 1
    show(pic(), vars(passes=done, error=mse()), note=note)
@end

@why Why small vectors
A model with a separate number for every cell could copy the known ratings exactly and would have nothing to say about blanks. Forcing each user and film into a few numbers makes them share. To fit Asha's and Dev's ratings of Heist, their vectors have to be alike, and then what Asha liked spills over to Dev.

The vector length is a setting. Too short and tastes get blurred, too long and it memorises. Choose it on validation data.
@end

## Blanks aren't zeros

A blank means "we don't know". If you fill the blanks with 0 and train on everything, more than 99% of your data says that people hate nearly all films, and the model learns that.

Many services have no ratings at all, only clicks, plays or purchases. This is **implicit feedback**. You see what people did, and a blank still isn't a dislike: most people never saw the item. But if you train only on the 1s, a model that predicts 1 for every cell has no error at all. So you take a random sample of blank cells as weak 0s, called **negative sampling**, often with less weight than the real 1s.

@quiz A shop trains only on purchases, every one stored as 1, with no sampled negatives. What can the model learn?
- Which products each person dislikes | There's nothing in the data about dislike.
+ Nothing useful, since predicting 1 for everything is already perfect | With no 0 anywhere, the loss gives no reason to score one item above another.
- Which products are popular | Popular items appear more often in training, but predicting 1 everywhere still has zero loss.
@end

@code py Train the factorisation
`ratings` is a list of `(user, film, rating)` with users and films numbered from 0. `U` and `F` are lists of starting vectors. Update them for `epochs` passes, in the order given, with no penalty. Return `U` and `F`.
== starter
def train(ratings, U, F, lr, epochs):
    return U, F
== solution
def train(ratings, U, F, lr, epochs):
    for _ in range(epochs):
        for u, f, rating in ratings:
            error = sum(a * b for a, b in zip(U[u], F[f])) - rating
            old_user = U[u]
            U[u] = [a - lr * 2 * error * b for a, b in zip(old_user, F[f])]
            F[f] = [b - lr * 2 * error * a for a, b in zip(old_user, F[f])]
    return U, F
== tests
data = [(0, 0, 5), (0, 1, 1), (1, 0, 5), (2, 1, 5), (2, 0, 1), (1, 1, 1)]
U, F = train(data, [[1, 0.9], [0.8, 1], [1.1, 1]], [[1, 1.2], [1.2, 1]], 0.02, 500)
def pred(u, f): return sum(a * b for a, b in zip(U[u], F[f]))
check("fits the known ratings", all(abs(pred(u, f) - r) < 0.2 for u, f, r in data), True)
check("similar users get similar guesses", abs(pred(0, 0) - pred(1, 0)) < 0.3, True)
one = train([(0, 0, 3)], [[1, 2]], [[3, 1], [1, 1]], 0.05, 1)
check("one pass over one rating is one step", [[round(x, 4) for x in v] for v in one[0] + one[1][:1]], [[0.4, 1.8], [2.8, 0.6]])
check("a film nobody rated is left alone", one[1][1], [1, 1])
== wrong
def train(ratings, U, F, lr, epochs):
    for _ in range(epochs):
        table = {(u, f): r for u, f, r in ratings}
        for u in range(len(U)):
            for f in range(len(F)):
                error = sum(a * b for a, b in zip(U[u], F[f])) - table.get((u, f), 0)
                old = U[u]
                U[u] = [a - lr * 2 * error * b for a, b in zip(old, F[f])]
                F[f] = [b - lr * 2 * error * a for a, b in zip(old, F[f])]
    return U, F
== hint
Two loops: over epochs, then over the ratings.
== hint
Inside, work out the error, remember the old user vector, then update both.
== why
The loop only ever visits ratings that exist. A version that walks the whole table and treats gaps as 0 drags the guesses for unseen films to zero.
@end

## Judging a recommender

People see a short list, so measure the list. **Precision at k** is the share of the `k` recommendations the user went on to like. **Recall at k** is the share of the things they liked that made it into the `k`.

Split **by time**: train on what happened before a date and test on what happened after. A random split lets the model train on next month's viewing to "predict" last month's.

@code py Top k and precision
`scores` maps item to predicted score for one user. `top_k` returns the `k` best items the user hasn't seen. `precision` is the share of a recommended list that's in `liked`, and 0 for an empty list.
== starter
def top_k(scores, seen, k):
    pass

def precision(recommended, liked):
    pass
== solution
def top_k(scores, seen, k):
    fresh = [item for item in scores if item not in seen]
    return sorted(fresh, key=lambda item: -scores[item])[:k]

def precision(recommended, liked):
    if not recommended:
        return 0
    return sum(item in liked for item in recommended) / len(recommended)
== tests
s = {"a": 4.9, "b": 2.0, "c": 4.5, "d": 3.1, "e": 4.0}
check("best unseen first", top_k(s, {"a"}, 3), ["c", "e", "d"])
check("fewer left than k", top_k(s, {"a", "b", "c", "d"}, 3), ["e"])
check("two of four were liked", precision(["c", "e", "d", "b"], {"e", "b", "z"}), 0.5)
check("nothing recommended", precision([], {"a"}), 0)
== wrong
def top_k(scores, seen, k):
    return sorted(scores, key=lambda item: -scores[item])[:k]
def precision(recommended, liked):
    return sum(i in liked for i in recommended) / len(recommended) if recommended else 0
== hint
Filter out seen items first, then sort by score, highest first.
== hint
`sum(item in liked for item in recommended)` counts the hits.
== why
Recommending what someone already watched scores well in careless tests and annoys real users. Whether to filter depends on the product: groceries are bought again, films mostly aren't.
@end

## What goes wrong in real life

**Cold start.** A new user or item has no history, so it has no useful vector. Fall back to popularity, to content features, or ask the new user to pick a few things they like.

**Scale.** Scoring a million items for every page view is too slow. Large systems work in two stages: a cheap step **retrieves** a few hundred candidates, then a slower, richer model **ranks** them.

**The feedback loop.** You only learn about what you showed. Items you never recommend get no clicks, so they look unpopular and stay hidden. Systems reserve a few slots for exploring, as your bandit did.

**The goal.** Clicks are easy to count. A title that tricks people into clicking scores well and leaves them annoyed. Watch a slower signal too, such as whether they finish, return or unsubscribe.

@open A shop selling handmade goods opens next week: 400 products, no customers yet. Plan its recommendations for week one, month three and year one.
== model
Week one: there's no history at all, so no collaborative filtering. Show hand-picked and newest items, and "more like this" from product facts such as category, material and price. Start logging views, baskets and purchases with timestamps, including what was shown. Month three: add most popular (overall and by category), still with content-based for new products, and keep a few random slots so new items get seen. Year one: if there's enough overlap between customers, train matrix factorisation on implicit feedback with sampled negatives, compare it with popularity using precision at k on a split by time, and keep it only if it wins. New customers and new products still use the fallbacks.
== rubric
- No collaborative model before there is data
- Uses product facts or hand picks at the start
- Logs what was shown as well as what was clicked
- Compares any model with a popularity baseline on a split by time
- Handles new users and items after launch too
@end

With real amounts of data you'd use NumPy or a recommender library on your own machine, where the dot products for every film at once are one line:

```py
scores = film_vectors @ user_vector   # not runnable on this site
```

@ask
? Is this related to PCA?
Yes. Both describe a big table with a few numbers per row and per column. PCA needs every cell filled, and matrix factorisation trains only on the cells you have.
? Where did the biases go?
Real systems usually predict mean + user bias + film bias + dot product, so the vectors only have to explain what the biases don't.
? Can one vector capture a person who likes both cartoons and war films?
Partly, with enough numbers. Shared accounts are a known headache, and recent activity is often used as an extra signal.
@end

@card How does matrix factorisation predict a rating? :: The dot product of the user's vector and the item's vector, both learned from the known ratings.
@card Why isn't a blank a 0? :: It means unknown. With clicks or purchases you sample some blanks as weak negatives instead.
@card How should you split data to test a recommender? :: By time: train on the past, test on what came after.
