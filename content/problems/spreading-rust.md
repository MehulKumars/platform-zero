---
title: Spreading rust
pattern: Breadth-first search
level: 2
core: yes
lesson: dsa/bfs
sig: rust(plate:int[][])->int
time: O(rows · cols)
space: O(rows · cols)
decoys: O((rows · cols)²), O(rows + cols), O(rows · cols · log n)
limits: from 1 × 1 up to 200 × 200
---
A workshop records a metal plate as a grid. Each square is a hole (0), clean metal (1) or rusty (2). Every day, each clean square that shares a side with a rusty square turns rusty. Rust doesn't cross holes or move diagonally.

Return the number of days until no clean metal is left. Return 0 if there's none to begin with, and -1 if some clean square will never rust.
== cases
[[2, 1, 1, 1], [0, 0, 1, 0], [1, 1, 1, 2]] => 3
[[2, 1, 0, 1]] => -1
[[0, 2], [2, 0]] => 0
[[1]] => -1
[[2, 1, 1, 1, 1, 1]] => 5
[[2, 1, 1, 1, 2]] => 2
[[0]] => 0
== notes
The two rusty squares work at the same time, and the last clean squares turn on day 3.
A hole cuts off the clean square on the right.
There is no clean metal at all, so no days pass.
== hint
All the rusty squares spread on the same day. Which squares turn on day 1, and which of them depend on a particular rusty square?
== hint
The day a square turns is its distance to the **nearest** rusty square. One breadth-first search can start from all of them at once.
== hint
Put every rusty square in the queue with day 0 before the search starts, and count the clean squares so you know whether any are left.
== solution
from collections import deque

def rust(plate):
    rows, cols = len(plate), len(plate[0])
    queue = deque()
    clean = 0
    for r in range(rows):
        for c in range(cols):
            if plate[r][c] == 2:
                queue.append((r, c, 0))
            elif plate[r][c] == 1:
                clean += 1
    days = 0
    while queue:
        r, c, days = queue.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and plate[nr][nc] == 1:
                plate[nr][nc] = 2
                clean -= 1
                queue.append((nr, nc, days + 1))
    return days if clean == 0 else -1
== brute
def rust(plate):
    d = 0
    while True:
        new = [(r, c) for r in range(len(plate)) for c in range(len(plate[0])) if plate[r][c] == 1 and any(0 <= y < len(plate) and 0 <= x < len(plate[0]) and plate[y][x] == 2 for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))]
        if not new: return -1 if any(1 in row for row in plate) else d
        for r, c in new: plate[r][c] = 2
        d += 1
== gen
def gen(rng, n):
    C = rng.randint(1, 4)
    return [[[rng.choice([0, 1, 1, 1, 2]) for _ in range(C)] for _ in range(rng.randint(1, 4))]]

def big(rng):
    plate = []
    for r in range(199):
        if r % 2 == 0:
            plate.append([1] * 200)
        else:
            row = [0] * 200
            row[199 if r % 4 == 1 else 0] = 1
            plate.append(row)
    plate[0][0] = 2
    return [plate]
== slow
def rust(plate):
    rows, cols = len(plate), len(plate[0])
    d = 0
    while True:
        new = []
        for r in range(rows):
            for c in range(cols):
                if plate[r][c] == 1:
                    for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= y < rows and 0 <= x < cols and plate[y][x] == 2:
                            new.append((r, c))
                            break
        if not new:
            return -1 if any(1 in row for row in plate) else d
        for r, c in new:
            plate[r][c] = 2
        d += 1
== approach
The first program most people write copies the story: scan the whole plate, turn every clean square next to rust, and repeat until a day changes nothing. Each day it rereads every square, including holes and squares that rusted long ago. A long winding strip takes thousands of days, so that's O((rows · cols)²).

Only squares that turned **yesterday** can turn a new square today. Any older rust already had its chance at all its neighbours.

So keep those squares in a queue:

1. Put all the rusty squares in the queue with day 0, and count the clean ones.
2. Take a square. Turn each clean neighbour rusty, lower the count, and queue it with the next day.
3. Stop when the queue is empty. If the count is 0, the last day taken is the answer, otherwise -1.

The queue hands out all day 0 squares, then all day 1, and so on. So the first time a square is reached is on the earliest possible day. Marking it rusty right then stops it from being queued twice.

Each square enters the queue at most once and has four neighbours, which gives O(rows · cols) time. The queue can hold that many squares.
== pitfalls
Running one search from each rusty square in turn, or starting from only one of them, gives the wrong day or repeats work. `[[2, 1, 1, 1, 2]]` takes 2 days, not the 3 that the left end alone would need.
Returning the last day without checking for clean squares gives 1 for `[[2, 1, 0, 1]]`, when the answer is -1.
In a day by day scan, changing squares while still scanning lets rust cross several squares in one day: `[[2, 1, 1, 1, 1, 1]]` would take 1 day instead of 5.
== follow
For every square, how far is the nearest rust?
Run the same search but write each square's day into a second grid when you queue it. Rusty squares hold 0, and squares never reached stay at -1.
== follow
Crossing a rust-resistant coating takes rust 3 days instead of 1.
Steps now have different costs, so a plain queue no longer hands out squares in day order. Use a priority queue keyed by the day, which is Dijkstra's algorithm.
== draw
plate = [[2, 1, 1], [0, 0, 1], [1, 1, 1]]
rows = cols = 3
q, clean = [], 0
for r in range(rows):
    for c in range(cols):
        if plate[r][c] == 2:
            q.append((r, c, 0))
        elif plate[r][c] == 1:
            clean += 1
def pic(days, hi=None):
    return (grid(plate, hi=hi, ok=[(r, c) for r in range(rows) for c in range(cols) if plate[r][c] == 2]), queue([f"({r},{c}) day {d}" for r, c, d in q], "queue"), vars(days=days, clean=clean))
show(13, *pic(0), note=f"0 is a hole, 1 is clean, 2 is rust. Every rusty square goes into the queue with day 0, and {clean} clean squares are counted.")
days = 0
while q:
    r, c, days = q.pop(0)
    new = []
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < rows and 0 <= nc < cols and plate[nr][nc] == 1:
            plate[nr][nc] = 2
            clean -= 1
            q.append((nr, nc, days + 1))
            new.append((nr, nc))
    show(19 if new else 15, *pic(days, hi=new or (r, c)), note=(f"({r},{c}) turned on day {days}, so its clean neighbour {new[0]} turns on day {days + 1}. It's marked now so nobody queues it again." if new else f"({r},{c}) has no clean neighbour left, so there's nothing to add."), **({"ask": ("On which day does the last square turn?", ["day 6", "day 2", "day 9"])} if (r, c) == (0, 0) else {}))
show(21, *pic(days), note=f"The queue is empty and no clean square is left, so the answer is the last day taken: {days}.")
