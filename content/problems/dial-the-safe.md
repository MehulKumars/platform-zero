---
title: Dial the safe
pattern: Breadth-first search
level: 2
core: yes
lesson: dsa/bfs
sig: turns(start:str, target:str, jammed:str[])->int
time: O(10^d · d)
space: O(10^d)
decoys: O(d), O(d!), O(10 · d²)
limits: d, the number of wheels, is 1 to 4; up to 5,000 jammed codes
---
An old safe has a row of digit wheels. One move turns one wheel one step up or down, and 9 and 0 are next to each other. Some codes jam the mechanism, so the dial must never show one of them, not even in passing.

Starting from the code `start`, return the fewest moves that show `target`. Return 0 if they're the same, and -1 if it can't be done, including when `start` itself is a jammed code. All codes have the same length.
== cases
"00", "22", [] => 4
"0", "5", ["3"] => 5
"00", "11", ["01", "10", "09", "90"] => -1
"7", "7", [] => 0
"7", "7", ["7"] => -1
"05", "95", [] => 1
"0", "4", ["4"] => -1
"19", "20", ["29", "10"] => 6
== notes
Each wheel goes up twice.
The way up is blocked at 3, so the wheel goes down: 9, 8, 7, 6, 5.
All four codes next to 00 jam, so no first move is possible.
== hint
From the code on the dial now, which codes can you have after exactly one move?
== hint
Treat every code as a node with up to 2d neighbours. Every move costs 1, and you want the shortest path to the target.
== hint
Use a queue of codes with their move counts, and one set of codes you've already queued. Jammed codes are never queued.
== solution
from collections import deque

def turns(start, target, jammed):
    blocked = set(jammed)
    if start in blocked:
        return -1
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        code, moves = queue.popleft()
        if code == target:
            return moves
        for i in range(len(code)):
            for step in (1, -1):
                digit = (int(code[i]) + step) % 10
                nxt = code[:i] + str(digit) + code[i + 1:]
                if nxt not in seen and nxt not in blocked:
                    seen.add(nxt)
                    queue.append((nxt, moves + 1))
    return -1
== brute
def turns(start, target, jammed):
    d = len(start)
    codes = [str(i).zfill(d) for i in range(10 ** d)]
    best = {c: 10**9 for c in codes}
    if start in jammed: return -1
    best[start] = 0
    changed = True
    while changed:
        changed = False
        for a in codes:
            if best[a] == 10**9: continue
            for i in range(d):
                for s in (1, 9):
                    b = a[:i] + str((int(a[i]) + s) % 10) + a[i + 1:]
                    if b not in jammed and best[a] + 1 < best[b]:
                        best[b] = best[a] + 1; changed = True
    return -1 if best[target] == 10**9 else best[target]
== gen
def gen(rng, n):
    d = 1 if n % 2 else 2
    codes = [str(i).zfill(d) for i in range(10 ** d)]
    start, target = rng.choice(codes), rng.choice(codes)
    jammed = rng.sample(codes, rng.randint(0, 4) if d == 1 else rng.randint(0, 45))
    return [start, target, jammed]

def big(rng):
    ring = ["0001", "0009", "0010", "0090", "0100", "0900", "1000", "9000"]
    return ["5555", "0000", ring]
== slow
def turns(start, target, jammed):
    if start in jammed:
        return -1
    queue = [(start, 0)]
    seen = [start]
    while queue:
        code, moves = queue.pop(0)
        if code == target:
            return moves
        for i in range(len(code)):
            for step in (1, -1):
                nxt = code[:i] + str((int(code[i]) + step) % 10) + code[i + 1:]
                if nxt not in seen and nxt not in jammed:
                    seen.append(nxt)
                    queue.append((nxt, moves + 1))
    return -1
== approach
Without jammed codes you could turn each wheel the shorter way round and add up the steps. With them, the short way may be closed, and a detour can involve any wheel in either direction.

A first attempt tries every sequence of moves and keeps the shortest that works. Sequences visit the same codes again and again: up on wheel 1 then wheel 2 ends where wheel 2 then wheel 1 does.

What can happen next depends only on the code showing now, not on how you got there. So each code needs to be explored once. The codes form a graph: at most 10^d nodes, each with 2d neighbours. Every move costs 1, so breadth-first search gives the fewest moves.

1. If `start` is jammed, stop with -1.
2. Put `start` in the queue with 0 moves.
3. Take a code. If it's the target, return its count.
4. Turn each wheel up and down. Queue every result that is neither jammed nor already seen.
5. An empty queue means the target is cut off.

Codes leave the queue in order of move count, so the first arrival is shortest. There are 10^d codes with 2d turns each: O(10^d · d) steps and O(10^d) space.
== pitfalls
Forgetting the wrap from 9 to 0 gives 9 moves for `"05", "95", []` instead of 1.
Not checking whether `start` is jammed returns 0 for `"7", "7", ["7"]`.
Checking `nxt in jammed` on the list itself rescans up to 5,000 codes at every turn. Make a set first.
Marking codes as seen when they leave the queue lets the same code be queued many times.
== follow
The safe has 8 wheels. Can you search less?
Search from the start and from the target at the same time, always growing the smaller frontier, and stop when they meet. Each search only needs about half the depth, so far fewer codes are visited. Moves can be undone, which is why searching backwards from the target works.
== follow
Print the moves, not only their number.
Store for each seen code the code it came from. After reaching the target, walk those links back to the start and reverse the list.
== draw
start, target, jammed = "0", "5", ["3"]
digits = [str(i) for i in range(10)]
q = [(start, 0)]
seen = {start}
def pic(hi=None):
    return (array(digits, name="wheel", index=False, hi=hi, ok=[int(x) for x in seen], bad=[int(x) for x in jammed]), queue([f"{c} ({m})" for c, m in q], "queue: code (moves)"))
show(7, *pic(0), note="One wheel, start 0, target 5, and code 3 jams. The queue begins with the start at 0 moves.")
while q:
    code, moves = q.pop(0)
    if code == target:
        show(12, *pic(int(code)), note=f"Code {code} comes out of the queue after {moves} moves. Codes leave in order of moves, so no shorter way exists.")
        break
    new = []
    for step in (1, -1):
        nxt = str((int(code) + step) % 10)
        if nxt not in seen and nxt not in jammed:
            seen.add(nxt); q.append((nxt, moves + 1)); new.append(nxt)
    extra = {"ask": ("Which two codes are one turn from 0?", ["1 and 9", "1 and 2"])} if code == "0" else {}
    if code == "0":
        show(10, array(digits, name="wheel", index=False, hi=0, bad=[3]), queue([], "queue: code (moves)"), note="Take code 0. Turning the wheel up or down decides what gets queued.", **extra)
    why = f"From {code}, turning gives {' and '.join(new)} as new, each with move count {moves + 1}." if new else f"From {code}, both turns lead to a jammed code or one already queued, so this branch stops."
    show(19 if new else 17, *pic([int(x) for x in new] or int(code)), note=why)
