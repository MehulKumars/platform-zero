---
title: The seed swap code words
pattern: Hashing
level: 2
core: yes
lesson: dsa/hashing
sig: translate(codes:str[], plants:str[], order:str[])->str[]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: 0 to 20,000 pairs; codes and plants have the same length; lowercase words
---
At a seed swap, gardeners label envelopes with code words. A notebook records sightings: `codes[i]` was used for `plants[i]`. The code is sound only if each code word always means one plant **and** each plant always has one code word. Repeated sightings are fine. If the notebook breaks that rule, return an empty list. Otherwise return the plant for each word in `order`, using `"?"` for a word never sighted. (`n` counts the pairs plus the order.)
== cases
["moth", "owl", "moth"], ["basil", "mint", "basil"], ["owl", "moth", "fox"] => ["mint", "basil", "?"]
["moth", "moth"], ["basil", "mint"], ["moth"] => []
["moth", "owl"], ["basil", "basil"], ["owl"] => []
[], [], ["fox"] => ["?"]
[], [], [] => []
["ant"], ["ant"], ["ant", "ant"] => ["ant", "ant"]
["a", "b"], ["b", "a"], ["b", "a"] => ["a", "b"]
["a", "b", "b"], ["x", "y", "x"], ["a"] => []
== notes
`owl` means mint, `moth` means basil, and `fox` was never sighted.
`moth` is used for two different plants.
Basil has two different code words.
== hint
A dictionary from code to plant catches one kind of broken notebook. Which kind slips past it?
== hint
"One to one" has two directions. Each direction is its own lookup question.
== hint
Keep two dictionaries, code to plant and plant to code. Before storing a sighting, check that neither already says something else.
== solution
def translate(codes, plants, order):
    plant_of = {}
    code_of = {}
    for code, plant in zip(codes, plants):
        if plant_of.get(code, plant) != plant or code_of.get(plant, code) != code:
            return []
        plant_of[code] = plant
        code_of[plant] = code
    return [plant_of.get(word, "?") for word in order]
== brute
def translate(codes, plants, order):
    for i in range(len(codes)):
        for j in range(i):
            if (codes[i] == codes[j]) != (plants[i] == plants[j]):
                return []
    result = []
    for word in order:
        matches = [plants[i] for i in range(len(codes)) if codes[i] == word]
        result.append(matches[0] if matches else "?")
    return result
== gen
def gen(rng, n):
    words = ["a", "b", "c", "d"]
    mapping = dict(zip(words, rng.sample(words, 4)))
    codes = [rng.choice(words) for _ in range(rng.randint(0, n))]
    plants = [mapping[c] for c in codes]
    if plants and rng.random() < 0.4:
        plants[rng.randrange(len(plants))] = rng.choice(words)
    return [codes, plants, [rng.choice(words + ["e"]) for _ in range(rng.randint(0, 4))]]
def big(rng):
    codes = [f"c{chr(97 + i // 676)}{chr(97 + i // 26 % 26)}{chr(97 + i % 26)}" for i in range(17000)]
    plants = ["p" + c[1:] for c in codes]
    return [codes, plants, codes[-20:]]
== slow
def translate(codes, plants, order):
    for i in range(len(codes)):
        for j in range(i):
            if (codes[i] == codes[j]) != (plants[i] == plants[j]):
                return []
    plant_of = dict(zip(codes, plants))
    return [plant_of.get(word, "?") for word in order]
== wrong
def translate(codes, plants, order):
    plant_of = {}
    for code, plant in zip(codes, plants):
        if plant_of.get(code, plant) != plant:
            return []
        plant_of[code] = plant
    return [plant_of.get(word, "?") for word in order]
== wrong
def translate(codes, plants, order):
    if len(set(codes)) != len(set(plants)):
        return []
    plant_of = dict(zip(codes, plants))
    return [plant_of.get(word, "?") for word in order]
== approach
A direct check compares every sighting with every earlier one. Two sightings clash if they share a code but not a plant, or share a plant but not a code. It's correct, but it rereads the whole notebook for each new line, which is O(n²).

All the earlier lines can be summarised. While the notebook is still sound, each code seen so far has exactly one plant, and each plant exactly one code. So a new line only has to agree with those two facts.

1. Keep `plant_of`, from code to plant, and `code_of`, from plant to code.
2. For each sighting, if the code is known with a different plant, return an empty list.
3. If the plant is known with a different code, return an empty list.
4. Otherwise store the pair in both dictionaries.
5. Translate `order` with `plant_of`, using `"?"` when a word is missing.

The second dictionary is needed because a dictionary only guarantees one value per key. It does nothing to stop two keys from having the same value.

Each sighting and each ordered word costs a constant number of lookups on average (words are short), so the time is O(n). The dictionaries and the result grow with the input: O(n) space.
== pitfalls
One dictionary misses two codes for one plant: `["moth", "owl"]` with `["basil", "basil"]` must give `[]`.

A repeated sighting isn't a clash. `["moth", "moth"]` with `["basil", "basil"]` is sound.

Comparing the number of different codes and plants isn't enough: codes `["a", "a", "b"]` with plants `["x", "y", "x"]` have two of each and are broken twice.

Codes and plant names are separate. A code `"a"` for plant `"b"` and code `"b"` for plant `"a"` is fine.
== follow
Can you check the rule with a set instead of the second dictionary?
Yes. When a code is new, its plant must not be in a set of plants already taken, and then you add it. When the code is known, its stored plant must equal the new one.
== follow
The same plant may have several code words, but a code word still means one plant. What changes?
Drop `code_of` and its test. `plant_of` alone enforces that rule, since each key holds one value.
== draw
codes = ["moth", "owl", "moth", "elk"]
plants = ["basil", "mint", "basil", "mint"]
plant_of, code_of = {}, {}
def view(i, hi_code=None, hi_plant=None, **kw):
    return (array(codes, name="codes", hi=i, **kw), array(plants, name="plants", hi=i, index=False), table(plant_of, name="plant_of", hi=hi_code), table(code_of, name="code_of", hi=hi_plant))
show(2, *view(None), note="Two dictionaries, one for each direction. Both start empty.")
for i, (code, plant) in enumerate(zip(codes, plants)):
    bad = plant_of.get(code, plant) != plant or code_of.get(plant, code) != code
    show(5, *view(i, code, plant), note=f"Sighting {i} says `{code}` means {plant}. Look up the code and the plant.", ask=("Does it agree with what we know?", ["no, it clashes", "yes, it agrees"] if bad else ["yes, it agrees", "no, it clashes"]) if i >= 2 else None)
    if bad:
        show(6, *view(i, None, plant), note=f"`code_of` says {plant} is `{code_of[plant]}`, not `{code}`. `plant_of` alone would have accepted this line. Return an empty list.")
        break
    plant_of[code] = plant
    code_of[plant] = code
    show([7, 8], *view(i, code, plant), note=f"No clash, so `{code}` and {plant} are recorded in both directions.")
