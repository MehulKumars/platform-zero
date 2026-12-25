---
title: What a model reads
goal: Explain tokens, build a tokenizer, and budget for them.
min: 28
needs: py/dicts
---
A language model is a program that reads some text and writes more of it. You've probably used one in a chat window. Start with something it can find surprisingly hard.

@quiz You ask a model how many times the letter "r" appears in "strawberry", and it answers 2. Which explanation fits how it reads text?
- It can't count at all | It often counts items in a list correctly, so counting by itself isn't the trouble.
+ It receives the word as a few chunks, such as `str` `aw` `berry`, and no single letters | Right. To count letters it has to remember how each chunk is spelled, which it only learned indirectly.
- The question is too short for it to understand | Length isn't the problem. The question is perfectly clear.
== why
The chunks are called **tokens**. Where exactly the cuts fall depends on the model, so `str` `aw` `berry` is one possible cut. A wrong letter count says little about how clever the model is: it was never shown the letters one by one.
@end

## Text goes in as numbers

A model can only calculate with numbers. So before it sees anything, a separate program called a **tokenizer** cuts your text into tokens and swaps each token for a number.

The tokenizer has a fixed list of every token it knows, called its **vocabulary**. A token's number, its **ID**, is its position in that list. With a tiny vocabulary it looks like this:

```py
vocabulary = ["the", " cat", " sat", "s", "."]
ids = {token: number for number, token in enumerate(vocabulary)}
[ids[t] for t in ["the", " cat", "s", " sat", "."]]   # [0, 1, 3, 2, 4]
```

Real vocabularies hold tens or hundreds of thousands of tokens. The model reads the IDs, and what it writes back is IDs too, which the tokenizer turns into text again.

## How the vocabulary is chosen

Someone has to decide what goes in the list. The usual method is to build it from a large pile of text, and you can watch it happen.

@sim bpe
The `·` stands for a space. Press the button to glue the most frequent neighbouring pair, and keep pressing. Then type your own words and watch which letters stick together first.
== why
Letters that often appear side by side get glued early. After a few rounds, a frequent chunk such as `low` is one token, while the rest of a rarer word is still in small pieces.
@end

The method is called **byte pair encoding**, or BPE.

@rule How BPE learns its merges
1. Start with every text cut into its smallest units.
2. Count every pair of units that stand next to each other.
3. Take the most frequent pair and glue it into one new unit, everywhere. Write this **merge** down.
4. Go back to 2, until you have as many tokens as you wanted.

The vocabulary is the starting units plus one new token for each merge. The list of merges is kept **in order**, because it's needed to cut new text later.
@end

Real tokenizers usually start from **bytes**, not letters. A byte is a number from 0 to 255, and computers store all text as bytes: a plain English letter takes one, `é` takes two and many emoji take four. With all 256 bytes in the vocabulary, there's no text the tokenizer can't cut.

@walk text Two merges on "low low lot", then a word it has never seen
We use letters instead of bytes, so you can read the units.
== step
| row low: l | o | w
| row low again: l | o | w
| row lot: l | o | t
Everything starts as single units.
== step
| pairs = l o: 3, o w: 2, o t: 1
Count the neighbouring pairs in all three words (rule 2). `l o` appears in every word.
== step
| merge 1 = l + o
| row low: lo | w
| row low again: lo | w
| row lot: lo | t
| pairs = lo w: 2, lo t: 1
The most frequent pair becomes the unit `lo` everywhere (rule 3). Then count again, because the old pairs with `l` and `o` are gone.
== step
| ask: Which pair is glued next? :: lo and w | lo and t | o and w
| merge 2 = lo + w
| row low: low
| row low again: low
| row lot: lo | t
`lo w` appears twice and `lo t` once. The second merge builds on the first one.
== step
| pairs gone
| row low gone
| row low again gone
| row lot gone
| row slow: s | l | o | w
Now new text arrives: `slow`, which wasn't in the pile. Cut it into single units, then replay the merges in the order they were learned.
== step
| row slow: s | lo | w
Merge 1 first: `l` and `o` are neighbours, so glue them.
== step
| row slow: s | low
Then merge 2. `slow` is two tokens, `s` and `low`, although the tokenizer never saw the word.
@end

@code py Learn the merges
`words` is a list of words. Start with single letters. Do `n` rounds: find the most frequent neighbouring pair over all words, and glue it together everywhere. On a tie, take the alphabetically first pair. Return the list of merged pairs, in order.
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
check("ties go alphabetically", learn(["cd", "ab"], 1), [("a", "b")])
== hint
`zip(w, w[1:])` gives all the neighbouring pairs of one word, and `Counter.update` adds them to the count.
== hint
To choose with the tie rule: `min(pairs, key=lambda p: (-pairs[p], p))`. The smallest negative count is the largest count, and `p` settles ties.
== hint
Glue by walking along each word with an index. On a match, add the joined unit and move two steps. Otherwise add one unit and move one step.
== wrong
from collections import Counter

def learn(words, n):
    words = [list(w) for w in words]
    pairs = Counter()
    for w in words:
        pairs.update(zip(w, w[1:]))
    return sorted(pairs, key=lambda p: (-pairs[p], p))[:n]
== why
The tempting shortcut counts once and takes the `n` best pairs. That can never produce `("lo", "w")`, because `lo` doesn't exist until the first merge is done. Counting again after every merge is what lets long tokens grow out of short ones.
@end

@why Why pieces, and not words or letters
Suppose each **word** were a token. The list would need every name, typo, product code and word form in every language, and the first one missing would be unreadable to the model.

Suppose each **letter** were a token. Nothing would be missing, but texts would become several times longer, and a model does work for every token it reads and writes.

Pieces of words sit between. Common words stay whole, and rare ones are spelled out of parts. Sennrich, Haddow and Birch showed in 2015 that this handles rare words in machine translation, using BPE, which began as a way to compress files.
@end

## Cutting new text

Learning happens once, when the tokenizer is made. After that it only **encodes**: it takes new text and replays the saved merges, exactly as you saw with `slow`.

@code py Encode with the merges
Write `encode(text, merges)`. Start with the single characters of `text`, then apply each merge, in the order given, everywhere it fits. Spaces are characters like any other.
== starter
def encode(text, merges):
    tokens = list(text)
    return tokens
== solution
def encode(text, merges):
    tokens = list(text)
    for left, right in merges:
        out = []
        i = 0
        while i < len(tokens):
            if i + 1 < len(tokens) and tokens[i] == left and tokens[i + 1] == right:
                out.append(left + right)
                i += 2
            else:
                out.append(tokens[i])
                i += 1
        tokens = out
    return tokens
== tests
ms = [("l", "o"), ("lo", "w")]
check("a word it never saw", encode("slow", ms), ["s", "low"])
check("every place, not only the first", encode("low low", ms), ["low", " ", "low"])
check("no merge fits", encode("cat", ms), ["c", "a", "t"])
check("the earlier merge wins", encode("abc", [("b", "c"), ("a", "b")]), ["a", "bc"])
check("a merge that needs an earlier one", encode("aaaa", [("a", "a"), ("aa", "aa")]), ["aaaa"])
check("empty text", encode("", ms), [])
== hint
Loop over `merges` on the outside. For each one, build a new list of tokens.
== hint
Compare two neighbouring tokens with the merge's two parts. Comparing joined strings isn't enough: `"a" + "bc"` and `"ab" + "c"` look the same.
== wrong
def encode(text, merges):
    tokens = list(text)
    known = {left + right for left, right in merges}
    i = 0
    while i + 1 < len(tokens):
        if tokens[i] + tokens[i + 1] in known:
            tokens[i:i + 2] = [tokens[i] + tokens[i + 1]]
        else:
            i += 1
    return tokens
== why
A tempting mistake is to read left to right and glue anything that matches a merge. On `abc` with the merges `b c` then `a b`, that glues `ab` first, though `b c` was learned earlier. The order of the merges decides the cut, so it's part of the tokenizer.
@end

## Spaces and capitals are part of the token

Nothing strips spaces or lowercases the text first. A space is a character, and in many tokenizers the space **before** a word is glued onto it. `T` and `t` are different characters.

@predict py How many tokens is each?
merges = [("t", "e"), ("te", "a"), (" ", "tea")]

def encode(text):
    tokens = list(text)
    for left, right in merges:
        i = 0
        while i + 1 < len(tokens):
            if (tokens[i], tokens[i + 1]) == (left, right):
                tokens[i:i + 2] = [left + right]
            i += 1
    return tokens

for text in ["tea", " tea", "Tea", "tea "]:
    print(len(encode(text)), encode(text))
== options
1 ['tea']\n1 [' tea']\n3 ['T', 'e', 'a']\n2 ['tea', ' ']
1 ['tea']\n2 [' ', 'tea']\n1 ['Tea']\n1 ['tea ']
1 ['tea']\n1 ['tea']\n1 ['tea']\n1 ['tea']
== output
1 ['tea']
1 [' tea']
3 ['T', 'e', 'a']
2 ['tea', ' ']
== why
`" tea"` is one token, and a different one from `"tea"`, so it has a different ID. `"Tea"` never matches, because no merge mentions `T`, so it falls apart into three. A space at the **end** has nothing to join and costs a token of its own.
== step 14
| out: 1 ['tea']
`t e` becomes `te`, then `te a` becomes `tea`.
== step 14
| out: 1 [' tea']
The same two merges run, and then the third glues the space in front.
== step 14
| out: 3 ['T', 'e', 'a']
`T` isn't `t`. A real tokenizer saw enough capitals to have merges for common capitalised words, but rarer spellings still split more.
== step 14
| out: 2 ['tea', ' ']
The third merge wants a space followed by `tea`, and here the order is the other way round.
@end

The same effect shows up at a larger scale. Text that was common in the training pile gets long tokens. Rare words, other writing systems and much program code split into more of them, so the same meaning can cost several times as much in one language as in another.

## Counting for real

Each model family has **its own tokenizer**, with its own vocabulary, and a company can change tokenizer between one model and the next. A count is only true for the model it was made for. Anthropic's newer tokenizer, used by Claude 4.7 and later, turns the same text into about 30 percent more tokens than the one before it (checked December 2026).

For English, one token per **four characters** is a rough first guess and no more. When the number matters, ask the provider's token counter for the exact model you'll call. Anthropic describes even its own counter's result as an estimate, and every reply reports how many tokens were really used.

A provider bills **input tokens** (what you send) and **output tokens** (what the model writes) at separate prices, and output is usually the dearer of the two. Your input also contains a few things you never typed. **Special tokens**, which aren't ordinary text, mark where each message starts and ends and who wrote it.

@quiz Your app counts 8,000 tokens for a document with one model's counter. Next week you switch to another model. What do you do with the number?
- Keep it: the document hasn't changed | The text is the same, but the cuts aren't. Another tokenizer has another vocabulary.
- Divide the number of characters by four instead, which works for every model | Four is a rough guess for English. It can be far off for code or other languages, with any model.
+ Count again with the new model's counter, and check any limits you set from the old number | Right. A budget that fitted before may not fit now, and the price per request changes too.
- Add the word count, as a safety margin | A margin helps, but its size would be a guess. Counting costs little.
== why
Treat a token count like a measurement with a label on it: this text, **for this model**.
@end

## Keeping inside a budget

A model takes only so many tokens at once, and you pay for each one. So programs that chat with a model often have to drop old messages. Here the counting function is handed in, because it differs from model to model.

@code py Trim a history to fit
`history` is a list of texts, oldest first. Each costs `count(text)` tokens plus 4 for its boundary markers. Return the **newest** messages that fit within `budget` together, still oldest first. Don't leave holes: once a message doesn't fit, nothing older goes in. If even the newest one doesn't fit, raise `ValueError`.
== starter
def trim(history, budget, count):
    return history
== solution
def trim(history, budget, count):
    kept = []
    used = 0
    for text in reversed(history):
        cost = count(text) + 4
        if used + cost > budget:
            break
        kept.append(text)
        used += cost
    if history and not kept:
        raise ValueError("the newest message doesn't fit")
    kept.reverse()
    return kept
== tests
words = lambda t: len(t.split())
h = ["one two three", "four", "five six seven eight nine ten", "eleven twelve"]
check("everything fits", trim(h, 100, words), h)
check("only the newest ones", trim(h, 16, words), h[2:])
check("an exact fit counts", trim(h, 6, words), h[3:])
check("no holes", trim(h, 15, words), h[3:])
check("uses the counter it's given", trim(h, 20, len), h[3:])
check("newest too big", raises(ValueError, trim, h, 5, words), True)
check("empty history", trim([], 10, words), [])
== hint
Which end of the list should you start from, if the newest messages matter most?
== hint
Loop over `reversed(history)`, keep a running total, and `break` at the first message that would go over.
== hint
You collected them newest first. Turn the list round before returning it, and raise if you kept nothing from a history that wasn't empty.
== wrong
def trim(history, budget, count):
    kept = []
    used = 0
    for text in reversed(history):
        cost = count(text) + 4
        if used + cost <= budget:
            kept.insert(0, text)
            used += cost
    if history and not kept:
        raise ValueError("the newest message doesn't fit")
    return kept
== wrong
def trim(history, budget, count):
    kept = list(history)
    while kept and sum(count(t) for t in kept) > budget:
        kept.pop(0)
    if history and not kept:
        raise ValueError("the newest message doesn't fit")
    return kept
== why
Skipping a big message and keeping older ones leaves a conversation with a hole, where an answer may refer to a question that's gone. Forgetting the 4 markers per message is the other common slip: the total looks fine in your program and is too big for the model.
@end

@deep What real tokenizers do differently
GPT-2's tokenizer, and many after it, works on bytes and first splits text roughly into words with a pattern, so that no token spans two words. Some other families use different methods, such as WordPiece or Unigram, which choose pieces by other scores than raw pair counts. The result is the same kind of thing: a fixed vocabulary and a way to cut any text into it.

Because tokens are made of bytes, one token can hold half a character. A program that shows a reply as it arrives has to wait until a character is complete before printing it.
@end

@ask
? How many tokens is a page of text?
Measure one. As a first guess for English, divide the characters by four, so a page of 2,000 characters is around 500 tokens. For other languages and for code the guess can be far too low.
? Can models never spell, then?
They often can, because training text includes spellings, lists and dictionaries. It's learned knowledge about each token, though, and it's patchier than reading letters. For exact work on characters, have your own code do it.
? Should I shorten words to save tokens?
Usually not. Abbreviations the tokenizer rarely saw split into more pieces than you'd expect, and they're harder to understand. Cut whole paragraphs you don't need instead.
@end

@card Why are letter-counting questions hard for a language model? :: It receives tokens (chunks of characters) as numbers, and never sees the letters one by one.
@card How does BPE build its vocabulary? :: Start with small units (bytes in real ones), merge the most frequent neighbouring pair, and repeat. New text replays the merges in the learned order.
@card When is a token count valid? :: Only for the model whose tokenizer made it. Four characters per token is a rough guess for English.
