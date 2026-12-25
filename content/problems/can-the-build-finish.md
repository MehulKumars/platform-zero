---
title: Can the shed be built?
pattern: Topological order
level: 2
core: yes
lesson: dsa/ordering-routes
sig: can_finish(n:int, needs:int[][])->bool
time: O(V + E)
space: O(V + E)
decoys: O(V · E), O(V²), O((V + E) log V)
limits: up to 20,000 steps (V) and 40,000 rules (E); steps are numbered 0 to n - 1
---
A shed kit has `n` assembly steps. Each rule `[a, b]` says step `a` must be finished before step `b` can start. The instructions were typed by hand, and you suspect some of them contradict each other.

Return `true` if there's an order that does every step once and obeys every rule, otherwise `false`. With no rules, or no steps, the answer is `true`. A rule may be repeated, and a faulty one may name the same step twice.
== cases
3, [[0, 1], [1, 2]] => true
3, [[0, 1], [1, 2], [2, 0]] => false
4, [] => true
0, [] => true
1, [[0, 0]] => false
4, [[1, 2], [2, 1]] => false
3, [[0, 1], [0, 1]] => true
4, [[0, 1], [0, 2], [1, 3], [2, 3]] => true
4, [[3, 2], [2, 1], [1, 0]] => true
== notes
Do 0, then 1, then 2.
Each of the three steps waits for another, so none can go first.
Nothing depends on anything.
== hint
Which steps could you start on the first morning, and what changes once one of them is done?
== hint
A step is ready when nothing it needs is left. If steps remain and none is ready, they are waiting on each other in a circle.
== hint
Keep, for each step, how many rules are still unmet and which steps it unlocks. Collect the ready ones in a list and count how many you manage to do.
== solution
def can_finish(n, needs):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in needs:
        unlocks[a].append(b)
        waiting[b] += 1
    ready = [s for s in range(n) if waiting[s] == 0]
    for step in ready:
        for later in unlocks[step]:
            waiting[later] -= 1
            if waiting[later] == 0:
                ready.append(later)
    return len(ready) == n
== brute
def can_finish(n, needs):
    reach = [[False] * n for _ in range(n)]
    for a, b in needs: reach[a][b] = True
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if reach[i][k] and reach[k][j]: reach[i][j] = True
    return not any(reach[i][i] for i in range(n))
== gen
def gen(rng, n):
    order = list(range(n))
    rng.shuffle(order)
    needs = [[order[i], order[j]] for i in range(n) for j in range(i + 1, n) if rng.random() < 0.35]
    if rng.random() < 0.5:
        needs += [[rng.randrange(n), rng.randrange(n)]]
    rng.shuffle(needs)
    return [n, needs]

def big(rng):
    n = 20000
    return [n, [[i + 1, i] for i in range(n - 1)]]
== slow
def can_finish(n, needs):
    before = [[] for _ in range(n)]
    for a, b in needs:
        before[b].append(a)
    done = [False] * n
    changed = True
    while changed:
        changed = False
        for s in range(n):
            if not done[s] and all(done[a] for a in before[s]):
                done[s] = True
                changed = True
                break
    return all(done)
== wrong
def can_finish(n, needs):
    rules = {(a, b) for a, b in needs}
    return not any((b, a) in rules for a, b in rules)
== approach
The natural first program looks for any step whose needs are all done, does it, and looks again. It works, but every search starts from the top and rechecks steps that are still blocked, many times over. That's about V rounds of V + E work.

A blocked step can only become ready when one of the steps it needs gets done. So there's no reason to look at it at any other moment.

1. For each step, count the rules that hold it back, and list the steps it unlocks.
2. Put every step with a count of 0 in a list of ready steps.
3. Go through that list. For each step, lower the count of everything it unlocks. A count that hits 0 joins the end of the list.
4. The build is possible exactly when all n steps made it into the list.

Why is a short list proof of a problem? Every step left over still has a count above 0, so it needs another left-over step. Follow those needs backwards: there are finitely many steps, so you must come back to one you've visited. That's a circle, and no order can satisfy it. This method is Kahn's algorithm.

Each step is handled once and each rule lowers one count, giving O(V + E) time and space.
== pitfalls
Looking only for pairs that need each other misses longer circles such as `3, [[0, 1], [1, 2], [2, 0]]`.
Reading `[a, b]` backwards in one of the two places (the list of unlocked steps or the count) makes `4, [[0, 1], [0, 2], [1, 3], [2, 3]]` fail.
Storing needs in a set but counting every rule leaves `3, [[0, 1], [0, 1]]` with a count that never reaches 0. Count and list the same things.
A recursive cycle search can go 20,000 calls deep on a long chain.
== follow
Tell the author which steps are caught.
The steps that never reached the list are the ones in a circle or waiting on one. To print one circle, start at any of them and keep moving to a left-over step it needs until a step repeats. The part from that step onwards is the circle.
== follow
With several helpers, what's the fewest rounds if each round does every ready step?
Process the ready list one whole round at a time and count the rounds. That count equals the number of steps on the longest chain of rules, which no number of helpers can shorten.
== draw
n = 6
needs = [(0, 2), (1, 2), (2, 3), (3, 4), (4, 5), (5, 3)]
at = {0: (0, 0), 1: (0, 1.6), 2: (1.2, 0.8), 3: (2.4, 0.8), 4: (3.6, 0), 5: (3.6, 1.6)}
unlocks = [[] for _ in range(n)]
waiting = [0] * n
for a, b in needs:
    unlocks[a].append(b); waiting[b] += 1
ready = [s for s in range(n) if waiting[s] == 0]
done = []
def pic(hi=None, path=None, bad=None):
    return (graph(needs, nodes=range(n), at=at, directed=True, hi=hi, ok=done, bad=bad, path=path, sub={s: f"waits {waiting[s]}" for s in range(n)}), queue(ready[len(done):], "ready"))
show(7, *pic(), note="An arrow from a to b means a comes first. Steps 0 and 1 have no rule holding them back, so they start the ready list.")
for step in ready:
    done.append(step)
    show(8, *pic(hi=step), note=f"Do step {step}. It was ready because all it needed was finished.")
    for later in unlocks[step]:
        waiting[later] -= 1
        if waiting[later] == 0:
            ready.append(later)
        extra = {"ask": ("Is step 2 ready now?", ["no, it still waits for step 1", "yes, step 0 is done"])} if (step, later) == (0, 2) else {}
        show(12 if waiting[later] == 0 else 10, *pic(hi=step, path=[(step, later)]), note=(f"Step {later} has no unmet rule left, so it joins the ready list." if waiting[later] == 0 else f"Step {later} now waits for {waiting[later]} more, so it isn't ready yet."), **extra)
show(13, *pic(bad=[s for s in range(n) if s not in done]), note=f"The ready list is used up after {len(done)} of {n} steps. Steps 3, 4 and 5 wait on each other in a circle, so the answer is `false`.")
