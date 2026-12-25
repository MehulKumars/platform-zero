---
title: The nearest shared supervisor
pattern: Trees
level: 2
core: yes
lesson: dsa/trees
sig: supervisor(root:Tree, a:int, b:int)->int
time: O(n)
space: O(h)
decoys: O(n²), O(log n), O(n log n)
limits: up to 40,000 staff; height at most 1,000; staff numbers are all different; a and b are both in the chart
---
A company's chart is a binary tree of staff numbers: the director is at the top, and each person supervises at most two others. The numbers are in no particular order.

Two people, `a` and `b`, have a dispute. It goes to the **lowest** person in the chart who is above both of them, where a person also counts as being above themselves. So if `a` is one of `b`'s supervisors, the answer is `a`, and if `a` equals `b`, the answer is `a`. Both numbers are always somewhere in the chart, so it's never empty. Return the staff number. (`h` is the tree's height.)
== cases
[8, 3, 5, 9, 1, null, 7], 9, 1 => 3
[8, 3, 5, 9, 1, null, 7], 1, 7 => 8
[8, 3, 5, 9, 1, null, 7], 3, 1 => 3
[4], 4, 4 => 4
[2, 6, null, 1, null, 9], 9, 6 => 6
[1, 2, 3, null, null, 4, 5], 5, 4 => 3
[1, 2, 3], 3, 2 => 1
== notes
3 supervises both 9 and 1 directly.
1 and 7 are on different sides of the director.
3 supervises 1, and counts as being above themselves.
== hint
Stand at any person in the chart. What would you need to hear from their two teams to know the dispute belongs to you?
== hint
The answer is the one place where the two paths split: one of them is found on the left and the other on the right. Or you're one of the two yourself and the other is below you.
== hint
Let each call report one thing: the person it found in this team (a, b or the meeting point), or nothing. Two reports from below means this node is the answer. One report gets passed up unchanged.
== solution
def supervisor(root, a, b):
    def find(node):
        if node is None or node.val == a or node.val == b:
            return node
        left = find(node.left)
        right = find(node.right)
        if left and right:
            return node
        return left or right

    return find(root).val
== brute
def supervisor(root, a, b):
    boss = {root.val: None}
    todo = [root]
    while todo:
        n = todo.pop()
        for c in (n.left, n.right):
            if c:
                boss[c.val] = n.val
                todo.append(c)
    above = set()
    while a is not None:
        above.add(a)
        a = boss[a]
    while b not in above:
        b = boss[b]
    return b
== gen
def gen(rng, n):
    vals = rng.sample(range(1, 60), n)
    t = [vals[0]]
    used, open_slots = 1, 1
    while used < n:
        kids = []
        for _ in range(2):
            if used < n and rng.random() < 0.6:
                kids.append(vals[used]); used += 1
            else:
                kids.append(None)
        open_slots += sum(k is not None for k in kids) - 1
        if open_slots == 0:
            kids[1] = vals[used]; used += 1; open_slots = 1
        t += kids
    while t and t[-1] is None:
        t.pop()
    return [t, rng.choice(vals), rng.choice(vals)]
def big(rng):
    spine = [1]
    for i in range(2, 901):
        spine += [None, i]
    bushy = spine[-1:] + list(range(901, 901 + 32766))
    return [spine[:-1] + bushy, 33666, 33665]
== slow
def supervisor(root, a, b):
    def has(node, v):
        return node is not None and (node.val == v or has(node.left, v) or has(node.right, v))
    node = root
    while True:
        if node.val == a or node.val == b:
            return node.val
        if has(node.left, a) and has(node.left, b):
            node = node.left
        elif has(node.right, a) and has(node.right, b):
            node = node.right
        else:
            return node.val
== wrong
def supervisor(root, a, b):
    def find(node):
        if node is None:
            return None
        left, right = find(node.left), find(node.right)
        if left and right:
            return node
        if node.val == a or node.val == b:
            return node
        return left or right
    r = find(root)
    return r.val if a != b else root.val
== approach
The first idea is to start at the director and keep stepping into whichever team contains both people. To know which team that is, you search it. After stepping down, you search part of the same team again, and then again, once per level. On a tall chart that's O(n · h).

Turn it around: search once, and let each team **report upwards** what it found.

Think about where the two paths from the director to `a` and to `b` split. At that person, `a` is in one team and `b` in the other. Above them, everything found is in a single team. Below them, no team holds both. So the split point is the only node that hears a report from both sides.

1. An empty team reports nothing.
2. If this person is `a` or `b`, report them without looking further. If the other one is below, this person is the answer. If not, the other side will make that clear higher up.
3. Otherwise ask both teams.
4. Two reports: the paths split here, so report this person.
5. One report: pass it up unchanged. None: report nothing.

Each person is visited at most once, so the time is O(n), and the unfinished calls are one per level, so O(h).
== pitfalls
- Treating the chart like a search tree and going left for smaller numbers. The numbers are in no order: in `[8, 3, 5, 9, 1, null, 7]`, 9 is on the left of 3.
- Forgetting that a person counts as above themselves. For `3, 1` in the first chart the answer is 3, not 8.
- Returning the director when `a == b`. The answer is that person: `[4]` hides this, `[1, 2, 3]` with `2, 2` shows it.
- Stopping at `a` or `b` is only safe because both are promised to exist. If one could be missing, you'd have to keep searching and check.
== follow
The chart now answers thousands of disputes a day and rarely changes. What would you prepare?
Walk the chart once and record each person's direct supervisor and depth. Then each question walks the deeper person up to the same depth and moves both up together, in O(h). For very tall charts, also store the supervisor 2, 4, 8 and so on steps up, which brings each question down to O(log n).
== draw
T = [8, 3, 5, 9, 1, None, 7]
a, b = 9, 7
done = []
def find(i):
    if i >= len(T) or T[i] is None:
        return None
    v = T[i]
    if v in (a, b):
        done.append(v)
        show(4, tree(T, hi=v), vars(reports=v), note=f"This is {v}, one of the two. Report them upwards without searching below.")
        return v
    show(5, tree(T, hi=v), vars(a=a, b=b), note=f"{v} is neither {a} nor {b}, so ask the left team and then the right one.")
    l = find(2 * i + 1)
    r = find(2 * i + 2)
    got = v if l and r else l or r
    text = f"{v} hears from **both** sides ({l} and {r}), so the two paths split here." if l and r else (f"{v} hears from one side only, so it passes {got} up unchanged." if got else f"{v} found nobody in either team, so it reports nothing.")
    show(8 if l and r else 9, tree(T, hi=v, ok=[x for x in (l, r) if x]), vars(left=l or "nothing", right=r or "nothing"), note=text, ask=("What does this node report?", ["itself", "one child's report", "nothing"] if l and r else (["one child's report", "itself", "nothing"] if got else ["nothing", "itself", "one child's report"])) if v in (3, 8) else None)
    return got
show(11, tree(T, hi=[9, 7]), vars(a=a, b=b), note="The dispute is between 9 and 7. Each call will report what it found in its own team.")
ans = find(0)
show(11, tree(T, ok=ans), vars(answer=ans), note="The director's call returns itself, so the dispute goes to staff number 8.")
