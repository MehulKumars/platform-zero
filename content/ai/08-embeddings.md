---
title: Meaning as numbers
goal: Compare texts by meaning, and know when that fails.
min: 12
needs: ai/tokens
---
An **embedding** is a list of numbers that stands for a text, a few hundred to a few thousand of them. The model that makes them was trained so that texts with a similar meaning get similar lists.

@sim embed
Here's a flattened map of some words. Tap one to see its nearest neighbours.
== why
Real embeddings have hundreds of directions, not two, so this is only a shadow. But the idea holds: close together means used in similar ways.
@end

"Similar" is usually measured as the angle between two lists, **cosine similarity**: 1 means the same direction, 0 means unrelated.

@code py Cosine similarity and search
Write `cosine(a, b)`, then `nearest(query, items, k)`: the names of the `k` most similar items, best first. `items` maps names to vectors. A vector of zeros is similar to nothing (0).
== starter
import math

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))

def nearest(query, items, k):
    return []
== solution
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0.0

def nearest(query, items, k):
    return sorted(items, key=lambda name: cosine(query, items[name]), reverse=True)[:k]
== tests
check("same direction", round(cosine([1, 2], [2, 4]), 6), 1.0)
check("right angle", cosine([1, 0], [0, 5]), 0.0)
check("opposite", round(cosine([1, 1], [-1, -1]), 6), -1.0)
check("zeros", cosine([0, 0], [1, 2]), 0.0)
items = {"tea": [0.9, 0.1], "coffee": [0.8, 0.3], "car": [0.0, 1.0], "huge tea": [90, 11]}
check("nearest two", nearest([1, 0.1], items, 2), ["tea", "huge tea"])
== wrong
import math
def cosine(a, b): return sum(x * y for x, y in zip(a, b))
def nearest(query, items, k): return sorted(items, key=lambda n: cosine(query, items[n]), reverse=True)[:k]
== hint
Divide the product sum by the length of both vectors. The length is the square root of the sum of squares.
== why
Without dividing, a long vector wins just because it's long. If all vectors have length 1, as many models return them, the simple product is enough.
@end

@quiz Which pair will an embedding search most likely confuse?
- "How do I reset my password?" and "best pizza in Pune" | They're far apart in meaning.
+ "The refund was approved" and "The refund was not approved" | Right. Same topic, nearly the same words, opposite meaning. Embeddings capture what a text is **about**, and much less whether it's negated.
- "car" and "automobile" | They're close, and that's correct.

@end

@quiz And which search do embeddings handle badly?
- "my screen stays black" | That's exactly what they're good for: other words, same meaning.
+ "error E-4012" | Right. An exact code has no "meaning" to be near. Ordinary word search finds it at once. That's why good systems use both.

@end

@ask
? Do I need a vector database?
Not at first. Up to around 100,000 vectors, comparing with all of them takes milliseconds. PostgreSQL can do it too, with the pgvector extension.
? How does it work with a billion?
With approximate search (HNSW, for instance): a graph in which you hop from neighbour to neighbour. It misses a few results, and is thousands of times faster.
? Can I mix vectors from two models?
No. Each has its own space. If you change the model, embed everything again.
@end

@card What do embeddings capture badly? :: Exact codes and names, and negation ("approved" against "not approved").
@card What is cosine similarity? :: The dot product divided by both lengths: how much two vectors point the same way, regardless of size.
