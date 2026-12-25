---
title: Circles in the club
pattern: Union-find
level: 2
core: yes
lesson: dsa/union-find
sig: circles(n:int, pairs:int[][])->int[]
time: O(q · α(n))
space: O(n)
decoys: O(q · n), O(q²), O(q log q)
limits: up to 20,000 members (n) and 20,000 friendships (q); members are numbered 0 to n - 1
---
A new club has `n` members who don't know each other yet. A **circle** is a group of members linked by friendships, directly or through others, and someone with no friends is a circle of one.

The friendships in `pairs` form one after another. Return a list with the number of circles right after each one. A pair may already share a circle, or be repeated, and then the number doesn't change. With no friendships, return an empty list. The two members of a pair are always different.
== cases
4, [[0, 1], [2, 3], [1, 3]] => [3, 2, 1]
3, [[0, 1], [1, 0], [2, 0]] => [2, 2, 1]
5, [] => []
2, [[1, 0]] => [1]
6, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 1]] => [5, 4, 4, 3, 2]
5, [[0, 1], [2, 1], [3, 1], [0, 3]] => [4, 3, 2, 2]
0, [] => []
== notes
Two pairs form, then the third friendship joins the pairs.
The repeat changes nothing, and then member 2 joins.
Nothing happened, so there's nothing to report.
== hint
When two people become friends, what can happen to the number of circles?
== hint
It drops by exactly one if they were in different circles, and stays the same otherwise. So you never need to count the circles again.
== hint
Start the count at n. Keep a parent array with one leader per circle, and subtract one each time two different leaders are joined.
== solution
def circles(n, pairs):
    parent = list(range(n))
    size = [1] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    count = n
    result = []
    for a, b in pairs:
        ra, rb = find(a), find(b)
        if ra != rb:
            if size[ra] > size[rb]:
                ra, rb = rb, ra
            parent[ra] = rb
            size[rb] += size[ra]
            count -= 1
        result.append(count)
    return result
== brute
def circles(n, pairs):
    label = list(range(n))
    out = []
    for a, b in pairs:
        old, new = label[a], label[b]
        label = [new if x == old else x for x in label]
        out.append(len(set(label)))
    return out
== gen
def gen(rng, n):
    n += 1
    pairs = [rng.sample(range(n), 2) for _ in range(rng.randint(0, n + 2))] if n > 1 else []
    return [n, pairs]

def big(rng):
    n = 20000
    return [n, [[i, i + 1] for i in range(n - 1)]]
== slow
def circles(n, pairs):
    label = list(range(n))
    count, out = n, []
    for a, b in pairs:
        old, new = label[a], label[b]
        if old != new:
            count -= 1
        for i in range(n):
            if label[i] == old:
                label[i] = new
        out.append(count)
    return out
== wrong
def circles(n, pairs):
    count, out = n, []
    seen = set()
    for a, b in pairs:
        if a not in seen or b not in seen:
            count -= 1
        seen |= {a, b}
        out.append(count)
    return out
== approach
The first version rebuilds the answer after every friendship: search the whole club and count the groups. That's q searches of the same people, almost all of whom haven't changed.

One friendship touches at most two circles. If its members are in different circles, those two become one and the count drops by one. If not, nothing changes. So carry the count along and only answer "same circle?" each time.

A label on each member answers that at once, but merging means relabelling a whole circle, up to n members.

Union-find avoids the relabelling. Each member points to a parent, and the member at the top of the chain leads the circle.

1. Start with everyone as their own leader and `count = n`.
2. Find both leaders.
3. If they differ, hang the smaller circle's leader under the other, and subtract one.
4. Record the count.

Merging changes one pointer. Hanging small under large keeps chains short, and `find` shortens them further by pointing members to their grandparent as it passes.

Setting up costs O(n). After that each friendship costs α(n), which stays below 5 in practice, so the friendships cost O(q · α(n)) in all, with O(n) space.
== pitfalls
Subtracting one for every friendship ignores repeats and circles: `3, [[0, 1], [1, 0]]` stays at 2.
Deciding by whether the two were seen before fails on `4, [[0, 1], [2, 3], [1, 3]]`, where both members of the last pair are known but their circles are separate.
Writing `parent[a] = b` moves only `a` and leaves its friends behind. Join the leaders.
== follow
Also report the size of the largest circle each time.
The size array already holds each leader's circle size. After a merge, compare `size[rb]` with the best so far. Circles never shrink, so the best never goes down.
== follow
Friendships can also end.
Plain union-find can't split a group, because it forgets which friendships built it. If friendships only end and you know all the endings in advance, process them backwards, where each ending becomes a joining. A mix of new and ending friendships needs heavier dynamic connectivity structures.
== draw
n = 6
pairs = [(0, 1), (2, 3), (1, 3), (0, 2), (4, 5)]
parent = list(range(n))
size = [1] * n
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
count, result = n, []
def pic(i=None, hi=None):
    return (array([f"{a}-{b}" for a, b in pairs], name="friendships", index=False, hi=i), array(parent, name="parent", hi=hi), graph([(c, parent[c]) for c in range(n) if parent[c] != c], nodes=range(n), directed=True, hi=hi, name="who points to whom"), vars(count=count, result=result))
show(11, *pic(), note=f"Nobody has a friend yet, so there are {n} circles and each member leads their own.")
for i, (a, b) in enumerate(pairs):
    ra, rb = find(a), find(b)
    extra = {"ask": ("Members 0 and 2 become friends. What is the count?", ["it stays the same", "it drops by one"])} if (a, b) == (0, 2) else {}
    show(14, *pic(i, hi=[a, b]), note=f"Friendship {a}-{b}: find who leads each of them.", **extra)
    if ra != rb:
        if size[ra] > size[rb]:
            ra, rb = rb, ra
        parent[ra] = rb
        size[rb] += size[ra]
        count -= 1
        result.append(count)
        show(18, *pic(i, hi=[ra, rb]), note=f"The leaders differ, so two circles become one. Leader {ra} points to leader {rb} and the count drops to {count}.")
    else:
        result.append(count)
        show(21, *pic(i, hi=[ra]), note=f"Both lead to {ra}, so they were already in one circle. The count stays {count}.")
