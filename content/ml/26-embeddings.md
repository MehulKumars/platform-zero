---
title: Vectors that carry meaning
goal: Learn word vectors from context and compare them.
min: 26
needs: ml/sequences, ml/neural-networks, ml/pca
---
Token ids are labels. If "tea" is 7, "coffee" is 912 and "car" is 8, the numbers say that tea is close to car, which is nonsense. A one-hot vector, all zeros with a single 1, avoids that, but makes every pair of words equally different.

What would help is a short list of numbers for each word, arranged so that words used alike get lists that are alike.

## Count the company a word keeps

Take a large text. For each word, count how often certain other words appear near it. Here are invented counts for the neighbours "drink", "hot" and "drive":

| | drink | hot | drive |
|---|---|---|---|
| tea | 4 | 3 | 0 |
| coffee | 5 | 3 | 1 |
| car | 0 | 1 | 5 |

Each row is a vector for its word. To compare two, use **cosine similarity**: the dot product, divided by both lengths. A vector's **length** is the square root of its dot product with itself. The result says how closely two vectors point the same way: 1 for the same direction, 0 for a right angle.

@walk py How alike are tea, coffee and car?
== code
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))

tea, coffee, car = [4, 3, 0], [5, 3, 1], [0, 1, 5]
print(round(cosine(tea, coffee), 2))
print(round(cosine(tea, car), 2))
== step 7
| tea = [4, 3, 0]
| coffee = [5, 3, 1]
| car = [0, 1, 5]
The three rows of the table. `math.hypot` gives a length: the square root of the sum of squares.
== step 4
| dot of tea and coffee = 29
4 × 5 + 3 × 3 + 0 × 1. Large where both vectors are large in the same places.
== step 5 8
| lengths = 5 and 5.92
| out: 0.98
29 / (5 × 5.92) is 0.98. Tea and coffee point almost the same way.
== step 9
| ask: Tea and car share only "hot". What will their cosine be? :: close to 0 | close to 1 | close to -1
| dot of tea and car = 3
| out: 0.12
3 / (5 × 5.10) is 0.12. Very little in common.
@end

Dividing by the lengths matters. A common word has large counts everywhere, and without dividing it would look similar to everything.

@predict py
import math

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))

print(round(cosine([1, 2], [10, 20]), 2))
print(round(cosine([3, 0], [0, 7]), 2))
print(round(cosine([1, 1], [-1, -1]), 2))
== options
1.0\n0.0\n-1.0
10.0\n0.0\n-1.0
0.1\n1.0\n0.0
== output
1.0
0.0
-1.0
== why
The first two point the same way, and ten times the size changes nothing. The second two share no place where both are non-zero. The third point in exactly opposite directions.
@end

@code py Vectors from a text
`vectors(sentences, window)` takes a list of sentences, each a list of words. Return `{word: [counts]}` for every word. The places in each list follow the sorted vocabulary, and count how often that other word appeared within `window` positions before or after, in the same sentence.
== starter
def vectors(sentences, window):
    vocab = sorted({w for s in sentences for w in s})
    table = {w: [0] * len(vocab) for w in vocab}
    return table
== solution
def vectors(sentences, window):
    vocab = sorted({w for s in sentences for w in s})
    index = {w: i for i, w in enumerate(vocab)}
    table = {w: [0] * len(vocab) for w in vocab}
    for s in sentences:
        for i, word in enumerate(s):
            for j in range(max(0, i - window), min(len(s), i + window + 1)):
                if j != i:
                    table[word][index[s[j]]] += 1
    return table
== tests
s = [["hot", "tea", "please"], ["hot", "coffee", "please"]]
check("tea's neighbours", vectors(s, 1)["tea"], [0, 1, 1, 0])
check("tea and coffee match", vectors(s, 1)["tea"] == vectors(s, 1)["coffee"], True)
check("a window of 1 stops there", vectors(s, 1)["hot"], [1, 0, 0, 1])
check("a wider window reaches further", vectors(s, 2)["hot"], [1, 0, 2, 1])
check("a repeated word counts itself", vectors([["no", "no"]], 1)["no"], [2])
== wrong
def vectors(sentences, window):
    vocab = sorted({w for s in sentences for w in s})
    table = {w: [0] * len(vocab) for w in vocab}
    for s in sentences:
        for i, word in enumerate(s):
            for j in range(max(0, i - window), min(len(s), i + window + 1)):
                if s[j] != word:
                    table[word][vocab.index(s[j])] += 1
    return table
== wrong
def vectors(sentences, window):
    vocab = sorted({w for s in sentences for w in s})
    table = {w: [0] * len(vocab) for w in vocab}
    for s in sentences:
        for i, word in enumerate(s):
            for j in range(i + 1, min(len(s), i + window + 1)):
                table[word][vocab.index(s[j])] += 1
    return table
== hint
For the word at position `i`, the neighbours are positions `i - window` to `i + window`, kept inside the sentence.
== hint
Skip position `i` itself. Compare positions, not words.
== why
In "drink hot tea" and "drink hot coffee", "tea" and "coffee" never appear together, yet get identical vectors, because they keep the same company.
@end

## Learn short vectors instead

Count vectors have one place per word in the vocabulary, so they're huge and mostly zeros. PCA could squash them. The other way is to **learn** short vectors directly.

An **embedding table** is a matrix with one row per token, often a few hundred numbers wide. The rows start random and are trained like any other weights. Looking up row 2 gives the same result as multiplying a one-hot vector with a 1 in place 2 by the matrix: every other row is multiplied by 0.

**Skip-gram with negative sampling**, from the word2vec papers of 2013, trains such a table with a small yes or no task: did these two words really appear near each other?

@rule One training step of skip-gram with negative sampling
Take a word with vector v, a real neighbour with vector c, and a few random words with vectors n. σ is the sigmoid, and · is the dot product.

1. For the real pair, push σ(v · c) towards 1.
2. For each random pair, push σ(v · n) towards 0.
3. The loss is -log σ(v · c), plus -log(1 - σ(v · n)) for each random word.
4. Step every vector involved down its slope. For v that is (σ(v·c) - 1) c, plus σ(v·n) n for each random word. For c it is (σ(v·c) - 1) v. For n it is σ(v·n) v.

The table keeps two vectors per word, one for when it's the centre word (v) and one for when it's the neighbour (c or n).
@end

@walk text One update, with lr = 1
== step
| v = (1, 0)
| c = (0, 1)
| n = (1, 0)
v is the word, c a real neighbour and n a random word. Right now v agrees with the random word and not with its neighbour.
== step
| v · c = 0, so σ = 0.5
| v · n = 1, so σ = 0.731
The real pair should be near 1 and the random pair near 0.
== step
| slope of v = -0.5 × (0, 1) + 0.731 × (1, 0) = (0.731, -0.5)
| slope of c = -0.5 × (1, 0) = (-0.5, 0)
| slope of n = 0.731 × (1, 0) = (0.731, 0)
Worked out from the old vectors, all three before anything moves.
== step
| ask: Subtract v's slope from v = (1, 0). Where does v go? :: (0.269, 0.5) | (1.731, -0.5) | (0.731, -0.5)
| v = (0.269, 0.5)
| c = (0.5, 1)
| n = (0.269, 0)
v moved towards its neighbour and away from the random word.
== step
| v · c = 0.63, was 0
| v · n = 0.07, was 1
Both pairs moved the right way.
@end

@code py Write the training step
`step(v, c, negatives, lr)` returns `(new_v, new_c, new_negatives)`. Work out every slope from the old vectors.
== starter
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def step(v, c, negatives, lr):
    return v, c, negatives
== solution
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def step(v, c, negatives, lr):
    pull = sigmoid(dot(v, c)) - 1
    slope_v = [pull * x for x in c]
    new_negatives = []
    for n in negatives:
        push = sigmoid(dot(v, n))
        slope_v = [s + push * x for s, x in zip(slope_v, n)]
        new_negatives.append([x - lr * push * y for x, y in zip(n, v)])
    new_c = [x - lr * pull * y for x, y in zip(c, v)]
    new_v = [x - lr * s for x, s in zip(v, slope_v)]
    return new_v, new_c, new_negatives
== tests
r = lambda xs: [round(x, 3) for x in xs]
v, c, ns = step([1, 0], [0, 1], [[1, 0]], 1)
check("the word moves", r(v), [0.269, 0.5])
check("the neighbour moves towards the word", r(c), [0.5, 1.0])
check("the random word moves away", r(ns[0]), [0.269, 0.0])
v2, c2, ns2 = step([0, 0], [2, 0], [[0, 2], [0, 4]], 1)
check("several random words all count", r(v2), [1.0, -3.0])
== wrong
import math
def sigmoid(z): return 1 / (1 + math.exp(-z))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def step(v, c, negatives, lr):
    pull = sigmoid(dot(v, c)) - 1
    slope_v = [pull * x for x in c]
    for n in negatives:
        slope_v = [s + sigmoid(dot(v, n)) * x for s, x in zip(slope_v, n)]
    v = [x - lr * s for x, s in zip(v, slope_v)]
    c = [x - lr * (sigmoid(dot(v, c)) - 1) * y for x, y in zip(c, v)]
    negatives = [[x - lr * sigmoid(dot(v, n)) * y for x, y in zip(n, v)] for n in negatives]
    return v, c, negatives
== hint
`pull = sigmoid(dot(v, c)) - 1` is negative, so subtracting its slope moves the two together.
== hint
Build v's slope as a list: start with `pull * c`, then add `sigmoid(dot(v, n)) * n` for each random word.
== hint
Don't overwrite `v` before you've used the old one for `c` and the random words.
== why
Updating `v` first and then using the new `v` for the others gives different numbers. The step is small and cheap: it touches a handful of rows, however large the vocabulary is. Without the random words, everything would drift into one heap, since "be similar" would be the only instruction.
@end

@viz Words drifting into groups
A tiny table trained with the rule above. The grid shows the cosine between word vectors. tea and coffee appear with "cup" and "hot", car and bus with "road" and "fast".
== draw
import math, random
rng = random.Random(26)
words = ["tea", "coffee", "car", "bus"]
near = {"tea": ["cup", "hot"], "coffee": ["cup", "hot"], "car": ["road", "fast"], "bus": ["road", "fast"]}
ctx = ["cup", "hot", "road", "fast"]
V = {w: [rng.uniform(-.5, .5) for _ in range(3)] for w in words}
C = {w: [rng.uniform(-.5, .5) for _ in range(3)] for w in ctx}
sig = lambda z: 1 / (1 + math.exp(-z))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
def cos(a, b): return dot(a, b) / (math.hypot(*a) * math.hypot(*b))
def frame(note):
    rows = [[f"{cos(V[a], V[b]):.2f}" for b in words] for a in words]
    show(grid(rows, hi=[(0, 1), (2, 3)], row_names=words, col_names=words), note=note)
frame("Before training the vectors are random, so these similarities mean nothing.")
done = 0
for target in (20, 60, 300):
    while done < target:
        w = words[done % 4]
        c = rng.choice(near[w])
        n = rng.choice([x for x in ctx if x not in near[w]])
        pull, push = sig(dot(V[w], C[c])) - 1, sig(dot(V[w], C[n]))
        old = V[w]
        V[w] = [x - .2 * (pull * y + push * z) for x, y, z in zip(old, C[c], C[n])]
        C[c] = [y - .2 * pull * x for x, y in zip(old, C[c])]
        C[n] = [z - .2 * push * x for x, z in zip(old, C[n])]
        done += 1
    frame(f"After {done} small updates. Words that share neighbours are being pulled to the same place, and the two groups apart.")
@end

Nobody told it that tea and coffee are drinks. They ended up together because both were pulled towards the same neighbour vectors.

@sim embed
A hand drawn map of what a trained space looks like. Tap a few words to see their nearest neighbours.
== why
These positions were placed by hand. Real vectors have hundreds of numbers, and a flat picture of them loses a lot.
@end

@why Why a fake task works
The yes or no question is of no use by itself. It's there because answering it well forces the vectors to record which words appear together, and any large text supplies billions of examples with no one labelling anything. word2vec showed that such a cheap task, on enough text, gives vectors in which related words sit close. The cost is that you get whatever the text contains, good and bad.
@end

## What these vectors can't do

@quiz In a trained space, "hot" and "cold" often have a high cosine similarity. Why?
- The training went wrong | It's doing what it was asked: match words by their company.
+ They appear in the same kinds of sentences | Right. "The soup is hot" and "the soup is cold". Similar use isn't the same as similar meaning, and opposites are very much related.
- Cosine can't be negative for words | It can, but a negative value doesn't mean "opposite in meaning" either.
@end

A table gives **one vector per word**, so "bank" is a single point for the river bank and the money bank, somewhere in between. These are **static** embeddings. The transformers in the next lessons start from such a table and then adjust each vector using the sentence around it.

Vectors from two separately trained models aren't comparable. Each space has its own directions, so if you change models, you have to embed everything again. And a single number in a vector usually means nothing on its own, because training only cares about dot products.

@open A recruiting tool ranks CVs by how close their word vectors are to the job advert. You find that "engineer" sits much closer to "he" than to "she" in your space. What do you do?
== model
This is bias learned from the text, and here it can change who gets an interview. First measure it on the real task: take CVs that differ only in names, pronouns or clubs, and compare their ranks. Don't assume that editing the word vectors fixes it, since related words carry the same pattern. Consider removing names and gendered words from the input, using a method that's judged on outcomes by group, and keeping a person making the decision. If you can't show that the ranking treats matched CVs alike, don't ship it, and say why.
== rubric
- Says the bias comes from the text the vectors were trained on
- Tests the effect on rankings, with CVs that differ only in the sensitive detail
- Notes that removing a few words or directions may leave proxies
- Is willing to not ship the ranking
@end

@ask
? Do large language models use word2vec?
No. They have their own embedding table, trained along with the rest of the model to predict the next token.
? Is king minus man plus woman really queen?
Some such sums land near the expected word in word2vec spaces, usually with the input words excluded from the answer. It's a real pattern and a less exact one than the famous example suggests.
? How are whole sentences embedded?
By a model trained for it, which reads the sentence and returns one vector. Averaging word vectors is a rough baseline that ignores order.
@end

@card What does an embedding lookup equal in matrix terms? :: A one-hot vector multiplied by the embedding table, which picks out one row.
@card What does skip-gram with negative sampling push apart? :: A word and randomly chosen words. Real neighbours are pulled together.
@card What is the limit of a static embedding? :: One vector per word, whatever the sentence, so "bank" has a single point.
