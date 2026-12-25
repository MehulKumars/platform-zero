---
title: Sorting with keys
goal: Order records by any rule, including several at once.
min: 28
needs: py/lists, py/scope
---
@predict py Two ways to sort
times = [31, 27, 45]
ordered = sorted(times)
print(times, ordered)

result = times.sort()
print(times, result)
== output
[31, 27, 45] [27, 31, 45]
[27, 31, 45] None
== why
`sorted` builds a new list and leaves the one you gave it alone. The method `sort` rearranges the list itself and, like other methods that change a list, returns `None`.
@end

`sorted` accepts anything you can loop over, such as a list, a tuple or a string, and always gives back a list. `sort` belongs to lists only. Use `sorted` unless you're sure nobody needs the old order.

Both put the smallest first. Numbers go by size and strings by the code of each character, so every capital from A to Z comes before every small letter from a to z.

## Tuples sort by their parts

@predict py Which comes first?
pairs = [(2, "pear"), (1, "plum"), (2, "fig")]
print(sorted(pairs))
== options
[(1, 'plum'), (2, 'fig'), (2, 'pear')]
[(1, 'plum'), (2, 'pear'), (2, 'fig')]
[(2, 'fig'), (2, 'pear'), (1, 'plum')]
== output
[(1, 'plum'), (2, 'fig'), (2, 'pear')]
== why
Tuples are compared position by position, and the first difference decides. `(1, 'plum')` wins on the number alone. The two with 2 tie there, so the words are compared, and `fig` comes before `pear`.
@end

## The key function

Often the values don't sort the way you want by themselves. Pass `key=` a function. It takes one item and returns the value to sort that item **by**.

@rule What sorting does with key and reverse
1. `key` is a function. You pass the function itself, without calling it: `key=len`, not `key=len()`.
2. It's called **once for each item**, and the results are remembered.
3. The items are put in order by those results, compared with `<`.
4. The list you get holds the **original items**, not the keys.
5. `reverse=True` puts the largest keys first.
6. Items with equal keys stay in the order they started in. This is called a **stable** sort, and it holds with `reverse=True` too.
@end

@predict py Sorting by length
words = ["banana", "fig", "apple", "kiwi"]
print(sorted(words, key=len))
print(words[0])
== output
['fig', 'kiwi', 'apple', 'banana']
banana
== why
The keys are 6, 3, 5 and 4. The words are arranged by those numbers, and the result still holds words. `words` itself is unchanged.
@end

A key can be a built-in function like `len`, a method named through its type such as `str.casefold` (which ignores capitals), or one you write. For a one-line rule, a `lambda` fits well.

@fill py Order the names ignoring capitals, then the prices from dearest to cheapest
== code
names = ["ben", "Zara", "Asha"]
print(sorted(names, key=[[str.casefold||str.lower]]))

prices = [("tea", 20), ("cake", 60), ("juice", 45)]
dear_first = sorted(prices, key=lambda item: [[item[1]]], [[reverse]]=True)
print(dear_first)
== output
['Asha', 'ben', 'Zara']
[('cake', 60), ('juice', 45), ('tea', 20)]
== why
Without a key, `"Zara"` would come before `"ben"`, because capitals have smaller codes. For the prices, `item` is one tuple and `item[1]` is its price.
@end

## Several rules at once

A scoreboard wants the highest score first, and players with the same score in alphabetical order. Those two rules point in opposite directions, so `reverse=True` can't express them: it would turn both around. Return a **tuple** as the key, and put a minus sign on the number that should go downwards.

@walk py Score down, then name up
== code
players = [("Mina", 70), ("Arun", 90), ("Tara", 70), ("Dev", 90)]

def by_rank(player):
    return (-player[1], player[0])

print(sorted(players, key=by_rank))
== step 6
| players = [('Mina', 70), ('Arun', 90), ('Tara', 70), ('Dev', 90)]
`sorted` is handed the function `by_rank` and calls it once per player.
== step 4
| row keys: (-70, 'Mina') | (-90, 'Arun') | (-70, 'Tara') | (-90, 'Dev')
Each key is the score made negative, then the name. A score of 90 becomes -90, which is **smaller** than -70, so high scores come first.
== step 6
| ask: Which key is smallest? :: (-90, 'Arun') | (-70, 'Mina') | (-90, 'Dev')
| row keys: (-90, 'Arun') | (-90, 'Dev') | (-70, 'Mina') | (-70, 'Tara')
The first parts are compared. Where they tie, at -90 and at -70, the names decide.
== step 6
| out: [('Arun', 90), ('Dev', 90), ('Mina', 70), ('Tara', 70)]
The players come out in the order of their keys. The minus signs live only in the keys.
@end

The minus trick works on numbers only, since `-"Mina"` is an error. For that case there's another way, which relies on rule 6: sort twice, by the **less** important rule first.

@order py Build the two-pass sort: highest score first, ties by name
== lines
players = [("Tara", 70), ("Dev", 90), ("Mina", 70)]
players.sort(key=lambda p: p[0])
players.sort(key=lambda p: p[1], reverse=True)
print(players)
== extra
players = players.sort()
== output
[('Dev', 90), ('Mina', 70), ('Tara', 70)]
== why
The first pass puts everyone in name order: Dev, Mina, Tara. The second pass orders by score and, being stable, leaves Mina ahead of Tara when they tie. Done the other way round, the name sort would scramble the scores.
@end

@predict py Does reverse turn ties around?
runs = [("x", 1), ("y", 2), ("z", 1)]
print(sorted(runs, key=lambda r: r[1], reverse=True))
== options
[('y', 2), ('x', 1), ('z', 1)]
[('y', 2), ('z', 1), ('x', 1)]
== output
[('y', 2), ('x', 1), ('z', 1)]
== why
`x` and `z` have equal keys. `reverse=True` orders the keys from large to small but keeps equal items in their **original** order, so `x` stays before `z`. It isn't the same as sorting upwards and then flipping the list.
@end

@why Why a key and not a comparison
Older versions of Python let you pass a function that took **two** items and said which came first. It ran every time the sort compared a pair, many times per item. A key function runs once per item, and it's usually easier to write: you say what matters about one item. Python 3 removed the two-item form.

Stability is a promise you can build on. Because ties never move, you can sort by one rule after another and each earlier result survives where the later rule doesn't care.
@end

`min` and `max` take the same `key`: `max(players, key=lambda p: p[1])` gives the whole player with the top score. If several tie, you get the first of them.

@code py Leaderboard
Each player is a tuple `(name, score)`. Return the **names**, highest score first, and alphabetically where scores are equal. Don't change the list you're given.
== starter
def leaderboard(players):
    pass
== solution
def leaderboard(players):
    ranked = sorted(players, key=lambda p: (-p[1], p[0]))
    names = []
    for name, score in ranked:
        names.append(name)
    return names
== tests
check("by score", leaderboard([("Zoe", 5), ("Al", 9)]), ["Al", "Zoe"])
check("ties go alphabetically", leaderboard([("Zoe", 5), ("Bo", 5), ("Al", 1)]), ["Bo", "Zoe", "Al"])
check("empty", leaderboard([]), [])
mine = [("B", 1), ("A", 2)]
leaderboard(mine)
check("the original order is kept", mine, [("B", 1), ("A", 2)])
== wrong
def leaderboard(players):
    names = []
    for name, score in sorted(players, key=lambda p: p[1], reverse=True):
        names.append(name)
    return names
== wrong
def leaderboard(players):
    names = []
    for name, score in sorted(players, key=lambda p: (p[1], p[0]), reverse=True):
        names.append(name)
    return names
== hint
The key can return a tuple with two parts.
== hint
To send the scores downwards while names go upwards, negate the score and leave `reverse` alone.
== why
`reverse=True` on a tuple key reverses both parts, which puts tied names from Z to A. Negating only the number gives each rule its own direction.
@end

## Version numbers

@code py Sort version numbers
Sort version strings such as `"1.10"` and `"1.9"` so that older versions come first. Version 1.10 is newer than 1.9: the parts between the dots are separate numbers. Every string is whole numbers joined by dots.
== starter
def sort_versions(versions):
    return sorted(versions)
== solution
def sort_versions(versions):
    def key(version):
        numbers = []
        for part in version.split("."):
            numbers.append(int(part))
        return numbers

    return sorted(versions, key=key)
== tests
check("ten after nine", sort_versions(["1.10", "1.9"]), ["1.9", "1.10"])
check("the first part counts most", sort_versions(["2.0", "10.0", "1.5"]), ["1.5", "2.0", "10.0"])
check("shorter comes first", sort_versions(["1.0.1", "1.0"]), ["1.0", "1.0.1"])
check("three parts", sort_versions(["3.2.11", "3.2.2", "3.10.0"]), ["3.2.2", "3.2.11", "3.10.0"])
== wrong
def sort_versions(versions):
    return sorted(versions, key=float)
== wrong
def sort_versions(versions):
    return sorted(versions, key=len)
== hint
As strings, `"1.10"` comes before `"1.9"` because the character `1` comes before `9`. Sort by numbers instead.
== hint
Write a key function that splits the string at the dots and turns each piece into an `int`.
== hint
The key can return a list. Lists compare item by item, just as tuples do.
== why
`[1, 9] < [1, 10]` because 9 is less than 10. `float` can't work: it reads `"1.10"` as the number 1.1, which is less than 1.9. The key function is written inside `sort_versions` because nothing else needs it.
@end

## The top few

@code py The most frequent words
Write `top_words(words, k)`. Return the `k` different words that appear most often, most frequent first. Words that appear equally often go in alphabetical order. If there are fewer than `k` different words, return them all.

`words.count(w)` tells you how often `w` appears.
== starter
def top_words(words, k):
    pass
== solution
def top_words(words, k):
    different = []
    for w in words:
        if w not in different:
            different.append(w)
    different.sort(key=lambda w: (-words.count(w), w))
    return different[:k]
== tests
check("most frequent first", top_words(["b", "a", "b", "c", "b", "a"], 2), ["b", "a"])
check("ties go alphabetically", top_words(["pear", "fig", "pear", "fig", "kiwi"], 3), ["fig", "pear", "kiwi"])
check("a tie at the cut", top_words(["z", "y", "x"], 2), ["x", "y"])
check("fewer words than k", top_words(["hi", "hi"], 5), ["hi"])
check("no words", top_words([], 3), [])
== wrong
def top_words(words, k):
    ordered = sorted(words, key=lambda w: (-words.count(w), w))
    return ordered[:k]
== wrong
def top_words(words, k):
    different = []
    for w in words:
        if w not in different:
            different.append(w)
    different.sort(key=words.count, reverse=True)
    return different[:k]
== hint
Do it in three steps: collect each word once, sort that list, cut off the front.
== hint
The key needs two parts: the count, downwards, and the word, upwards. The lambda can use `words` from the function around it.
== hint
`different[:k]` is safe even when the list is shorter than `k`.
== why
The lambda is a closure over `words`. Calling `words.count` for every word reads the whole list each time, which is fine for hundreds of words and slow for millions. The next lesson's dictionaries count everything in one pass.
@end

## What can go wrong

Sorting needs `<` to work between the keys. A list that mixes numbers and strings, such as `[3, "a"]`, raises `TypeError`, because Python won't guess whether 3 comes before `"a"`. `None` can't be compared with numbers either, so give missing values a key that says where they belong:

```py
ages = [30, None, 8]
sorted(ages, key=lambda a: (a is None, a or 0))   # [8, 30, None]
```

The first part of each key is `False` for real ages and `True` for `None`, and `False` sorts before `True`.

@deep How fast it is
Sorting `n` items takes work in proportion to `n` times the number of times you can halve `n` (written n log n). For a million items that's about twenty million steps. Python's sort also notices stretches that are already in order, so data that's sorted or reverse sorted needs only about `n` comparisons.
@end

@ask
? How do I sort a list of dictionaries?
Give a key that reads the field: `sorted(people, key=lambda p: p["age"])`.
? Can I get the order of positions instead of the sorted values?
Sort the positions, with a key that looks each one up: `sorted(range(len(xs)), key=lambda i: xs[i])`.
? I only need the smallest. Should I sort?
No. `min` reads the list once, which is less work than putting everything in order.
@end

@card What does <code>key=</code> do in <code>sorted</code>? :: It's a function called once per item. The items are ordered by what it returns, and the items themselves are what you get back.
@card How do you sort by score descending, then name ascending? :: <code>sorted(ps, key=lambda p: (-p.score, p.name))</code>, or sort by name first and then by score with <code>reverse=True</code>, since the sort is stable.
@card What does <code>reverse=True</code> do to items with equal keys? :: Nothing. They stay in their original order.
