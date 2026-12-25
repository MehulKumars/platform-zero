---
title: The loop in the trail
pattern: Linked list
level: 2
core: yes
lesson: dsa/fast-slow
sig: loop_start(nxt:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 50,000 signposts; every entry is -1 or a signpost number
---
A forest has signposts numbered from 0. Signpost `i` points to signpost `nxt[i]`, or `nxt[i]` is `-1`, meaning the trail ends there. A hiker starts at signpost 0 and obeys every sign. If she ends up going round in a loop, return the number of the first signpost on the loop that she reaches. If the trail ends, or there are no signposts, return `-1`. Use only a fixed amount of extra memory.
== cases
[1, 2, 3, 1] => 1
[1, 2, -1] => -1
[0] => 0
[] => -1
[1, 0]
[-1, 1]
[1, 2, 3, 4, 5, 6, 2]
[2, 2, 3, -1]
== notes
The walk is 0, 1, 2, 3, then 1 again, so the loop begins at signpost 1.
The trail stops after signpost 2.
The first sign points at itself, a loop of one.
== hint
If the hiker goes round in a loop, she never finds out by looking at one signpost. What would a second hiker, walking twice as fast, eventually do?
== hint
On a loop the faster walker catches the slower one. At that moment the number of steps the slow one has taken is a whole number of laps.
== hint
After they meet, put one walker back at signpost 0 and move both one sign at a time. Keep only the two positions.
== solution
def loop_start(nxt):
    if not nxt:
        return -1
    slow = fast = 0
    while True:
        if fast == -1 or nxt[fast] == -1:
            return -1
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow, fast = nxt[slow], nxt[fast]
    return slow
== brute
def loop_start(nxt):
    seen = set()
    post = 0 if nxt else -1
    while post != -1:
        if post in seen:
            return post
        seen.add(post)
        post = nxt[post]
    return -1
== gen
def gen(rng, n):
    size = rng.randint(0, n)
    nxt = [i + 1 for i in range(size)]
    if size:
        nxt[-1] = rng.randint(-1, size - 1)
        if rng.random() < 0.3:
            nxt = [rng.randint(-1, size - 1) for _ in range(size)]
    return [nxt]
def big(rng):
    n = 50000
    nxt = [i + 1 for i in range(n)]
    nxt[-1] = 40000
    return [nxt]
== slow
def loop_start(nxt):
    seen = []
    post = 0 if nxt else -1
    while post != -1:
        if post in seen:
            return post
        seen.append(post)
        post = nxt[post]
    return -1
== approach
The first solution most people write keeps a list of visited signposts and, at each new one, searches the list. The search rereads everything walked so far, so it costs O(n²). A set makes it O(n) time, but it still stores every signpost, and you're allowed only a fixed amount of memory.

Send two walkers from signpost 0, one moving a sign at a time and one moving two. If the trail ends, the fast one gets there. If there's a loop, both enter it, and the gap between them changes by one each turn, so they must land on the same signpost.

Say they meet after the slow one has made `s` steps. The fast one made `2s`. They're on the same post, so the extra `s` steps were whole laps: `s` is a multiple of the loop length.

Now let `t` be the number of steps from signpost 0 to the loop. The meeting post is `s` steps along the trail. Walk `t` more and you're at `s + t` steps, which is the loop entrance plus whole laps, so it's the entrance. A walker from signpost 0 also reaches the entrance after `t` steps. Move both one at a time and they first meet there.

Both phases take at most a few times n steps, with two positions stored: O(n) time, O(1) space.
== pitfalls
- Returning the post where the walkers first meet. On `[1, 2, 3, 4, 5, 6, 2]` they meet at 5, but the loop starts at 2.
- Comparing before the first move. Both start on 0, so `[1, 2, -1]` reports a loop.
- Checking only `fast == -1` and then reading `nxt[nxt[fast]]`. In Python `nxt[-1]` is the last entry, not an error, so on `[1, 2, -1, 0]` a walker who has run off the end comes back and a loop is reported.
- Forgetting `[]`, where there is no signpost 0 to read.
== follow
How long is the loop?
Once the walkers have met, you're on the loop. Keep one still and move the other a sign at a time, counting until it returns. The count is the loop length, found with O(1) extra memory.
== draw
nxt = [1, 2, 3, 4, 5, 6, 2]
posts = list(range(len(nxt)))
slow = fast = 0
show(4, chain(posts, next=nxt, slow=slow, fast=fast), note="Both walkers start at signpost 0. The last sign points back to signpost 2.")
turn = 0
while True:
    slow, fast = nxt[slow], nxt[nxt[fast]]
    turn += 1
    note = f"Turn {turn}: the slow walker moves one sign to {slow}, the fast one two signs to {fast}."
    if slow == fast:
        break
    show(9, chain(posts, next=nxt, slow=slow, fast=fast), note=note)
show(10, chain(posts, next=nxt, hi=slow, slow=slow, fast=fast), note=note + f" They meet after {turn} steps of the slow one, which is one full lap of the loop.", ask=("Is this the answer?", ["no, a meeting can be anywhere on the loop", "yes, they meet where the loop starts"]))
slow = 0
show(12, chain(posts, next=nxt, slow=slow, fast=fast), note="Put one walker back at signpost 0. The other stays on the meeting post. From now on both move one sign.")
while slow != fast:
    slow, fast = nxt[slow], nxt[fast]
    show(14, chain(posts, next=nxt, slow=slow, fast=fast), note=f"One sign each: {slow} and {fast}.")
show(15, chain(posts, next=nxt, ok=slow, slow=slow, fast=fast), note=f"They meet again at signpost {slow}, and that is where the loop begins.")
