---
title: The call in the recording
pattern: Sliding window
level: 2
core: yes
lesson: dsa/sliding-window
sig: heard(recording:str, call:str)->bool
time: O(n)
space: O(1)
decoys: O(n · m), O(n · m log m), O(n²)
limits: up to 40,000 notes in the recording and in the call; notes are letters A to G
---
A birdwatcher writes down birdsong as note letters. One species always sings the same notes, the string `call`, but in **any order**, with nothing in between. Return `true` if `recording` has a stretch of neighbouring notes that uses exactly the notes of `call`, each the same number of times. An empty `call` is in every recording. A call longer than the recording can't be in it.
== cases
"GCEDAEGC", "GAE" => true
"CDCD", "CC" => false
"AB", "ABC" => false
"", "" => true
"ABC", "" => true
"", "A" => false
"BBA", "AB" => true
"FGFGG", "GGG" => false
"DDAB", "BA" => true
== notes
The stretch `AEG` has one A, one E and one G.
There are two Cs but never next to each other.
The recording is shorter than the call.
== hint
How long must a matching stretch be? And if the order of its notes doesn't matter, what about them does?
== hint
Only the counts matter. Two neighbouring stretches of the same length differ by one note going out and one coming in, so their counts differ in at most two places.
== hint
Keep the counts of the seven notes in the call and in a window of the same length. Slide the window, adjusting two counts, and compare.
== solution
def heard(recording, call):
    m = len(call)
    if m > len(recording):
        return False
    want = [0] * 7
    have = [0] * 7
    for i in range(m):
        want["ABCDEFG".index(call[i])] += 1
        have["ABCDEFG".index(recording[i])] += 1
    for i in range(m, len(recording)):
        if have == want:
            return True
        have["ABCDEFG".index(recording[i])] += 1
        have["ABCDEFG".index(recording[i - m])] -= 1
    return have == want
== brute
def heard(recording, call):
    m = len(call)
    return any(sorted(recording[i:i + m]) == sorted(call) for i in range(len(recording) - m + 1))
== slow
def heard(recording, call):
    m = len(call)
    target = sorted(call)
    return any(sorted(recording[i:i + m]) == target for i in range(len(recording) - m + 1))
== wrong
def heard(recording, call):
    m = len(call)
    return any(set(recording[i:i + m]) == set(call) for i in range(len(recording) - m + 1))
== wrong
def heard(recording, call):
    return all(recording.count(c) >= call.count(c) for c in "ABCDEFG")
== gen
def gen(rng, n): return ["".join(rng.choice("ABC") for _ in range(n + rng.randint(-1, 3))), "".join(rng.choice("ABC") for _ in range(rng.randint(0, 4)))]
def big(rng): return ["A" * 40000, "A" * 19999 + "B"]
== approach
A matching stretch has exactly as many notes as the call, `m`. The first idea is to take every stretch of that length, sort it and compare it with the sorted call. Each step sorts `m` notes again although only one differs from the last stretch, so it costs O(n · m log m).

Order doesn't matter, so two stretches match when their **counts** match. There are only seven notes, so the counts are seven numbers.

Now slide the stretch one note to the right. One note enters and one leaves. Add 1 to the count of the first, subtract 1 from the second, and the counts are right for the new stretch.

1. Count the call, and count the first `m` notes of the recording.
2. If the two lists of counts are equal, the answer is true.
3. Move the window one note, change two counts, and check again.
4. After the last window, answer false.

Every possible stretch is checked, so a match can't be skipped. Each move changes two numbers and compares seven, a fixed cost, which makes O(n + m) in total, or O(n) since a longer call is rejected at once. The space is two lists of seven: O(1).
== pitfalls
Comparing **sets** of notes ignores how often each occurs: `CDD` has the same set of notes as `CCD`, but not the same counts.
Counting over the whole recording ignores "side by side": `CDCD` has two Cs, but not together.
The last window is easy to miss when the check comes before the slide. In `DDAB` with call `BA`, the match is at the very end.
== follow
Return every position where the call starts.
Keep the same window and, instead of stopping at the first match, add `i - m` to a list each time the counts are equal, then check the last window too. The time stays O(n), and the list can hold up to n positions.
== draw
rec = "GCEDAEGC"; call = "GAE"; m = len(call); notes = "ABCDEFG"
want = {c: call.count(c) for c in notes}
have = {c: rec[:m].count(c) for c in notes}
show(9, array(rec, window=(0, m - 1)), table(want, name="want"), table(have, name="have"), note=f"The call is {m} notes long, so the window is too. Count the call and the first {m} notes. The order inside them is ignored from here on.")
for i in range(m, len(rec) + 1):
    start = i - m
    same = have == want
    if same:
        show(12, array(rec, window=(start, i - 1), ok=range(start, i)), table(want, name="want"), table(have, name="have"), note=f"All seven counts agree, so `{rec[start:i]}` is the call in another order. The answer is true.")
        break
    wrong = [c for c in notes if have[c] != want[c]]
    nxt = ("What changes when the window moves?", [f"{rec[i]} goes up by 1 and {rec[start]} goes down by 1", "all seven counts are counted again"]) if i == m + 1 else ("Will the next window match?", ["yes", "no"]) if i == 6 else None
    show(11, array(rec, window=(start, i - 1), hi=i, bad=start), table(have, name="have", hi=wrong[0]), vars(differ=" ".join(wrong)), note=f"The counts differ at {', '.join(wrong)}, so this window isn't the call. Next, {rec[i]} enters and {rec[start]} leaves.", ask=nxt)
    have[rec[i]] += 1; have[rec[start]] -= 1
    show(14, array(rec, window=(start + 1, i)), table(want, name="want"), table(have, name="have"), note=(f"{rec[i]} came in and {rec[start]} went out, so the counts end up as they were." if rec[i] == rec[start] else f"Only two counts were touched: {rec[i]} up and {rec[start]} down.") + f" The window is now `{rec[start + 1:i + 1]}`.")
