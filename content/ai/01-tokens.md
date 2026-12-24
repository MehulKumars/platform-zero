---
title: What a model reads
goal: Explain tokens, build a tokenizer, and predict where it causes trouble.
min: 13
needs: py/dicts
---
A language model never sees letters or words. Text is first cut into **tokens**: pieces from a fixed list of tens or hundreds of thousands. Common words are one token, and rare ones are cut into several.

@quiz A model is asked how many times the letter "r" appears in "strawberry", and gets it wrong. Why is this harder for it than for you?
- It can't count | It can count things it sees.
+ It sees something like `str` + `aw` + `berry`, not single letters | Right. It has to *remember* how each token is spelled.
- The question is too short | Length has nothing to do with it.

@end

@sim bpe
Tokenizers learn their list by gluing together the pair that appears most often, again and again. Type something and step through it.
== why
That's **byte pair encoding** (BPE). Frequent endings such as "ing" quickly become a single token. Text that was rare in training, including many languages, gets cut into more pieces, so it costs more and fills the context faster.
@end

@code py Learn the merges
`words` is a list of words. Start with single letters. Do `n` rounds: find the most frequent neighbouring pair over all words, and glue it together everywhere. On a tie, take the alphabetically first pair. Return the list of merged pairs.
== starter
from collections import Counter

def learn(words, n):
    words = [list(w) for w in words]
    merges = []
    for _ in range(n):
        pairs = Counter()
        # count neighbouring pairs, pick one, and glue it
        break
    return merges
== solution
from collections import Counter

def glue(tokens, pair):
    out = []
    i = 0
    while i < len(tokens):
        if i + 1 < len(tokens) and (tokens[i], tokens[i + 1]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

def learn(words, n):
    words = [list(w) for w in words]
    merges = []
    for _ in range(n):
        pairs = Counter()
        for w in words:
            pairs.update(zip(w, w[1:]))
        if not pairs:
            break
        best = min(pairs, key=lambda p: (-pairs[p], p))
        merges.append(best)
        words = [glue(w, best) for w in words]
    return merges
== tests
check("first merge", learn(["low", "low", "lot"], 1), [("l", "o")])
check("builds on earlier merges", learn(["low", "low", "lot"], 2), [("l", "o"), ("lo", "w")])
check("stops when nothing is left", learn(["ab"], 5), [("a", "b")])
check("overlaps are glued from the left", learn(["aaa", "aaa"], 2), [("a", "a"), ("aa", "a")])
check("ties go alphabetically", learn(["ab", "cd"], 1), [("a", "b")])
== hint
`zip(w, w[1:])` gives all the neighbouring pairs of one word.
== hint
Walk along with an index when gluing: on a match, move two steps, otherwise one.
== why
Real tokenizers do this on bytes, with a huge amount of text, tens of thousands of times. The idea is the same.
@end

@quiz Why do you pay per token, and not per word?
+ The model does its work once per token, going in and coming out | Right. Output usually costs several times more than input, because it's produced one token at a time.
- Tokens are easier to count | Counting words would be just as easy.
- It's tradition | It follows the actual work.

@end

@ask
? How many tokens is a page?
For English, roughly 4 letters or three quarters of a word per token, so a full page is around 600 to 800. For other languages it can be several times that. Measure with the provider's own counting tool.
? What's the context window?
The most tokens a model can take into account at once: your instructions, the documents, the conversation and its own answer together.
? Why does a leading space matter?
"tea" and " tea" are usually different tokens. So don't end your prompt with a stray space.
@end

@card Why is spelling hard for a language model? :: It sees tokens (chunks of letters), not single letters.
@card How does BPE build its vocabulary? :: Start with single characters, and repeatedly merge the most frequent neighbouring pair.
