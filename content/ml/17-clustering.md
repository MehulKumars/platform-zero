---
title: Finding groups
goal: Run k-means by hand and in code, and judge whether its groups mean anything.
min: 26
needs: ml/features
---
A bakery has the visit times and bill sizes of 5,000 customers and wants to know what kinds of customers it has. Nobody has labelled anyone as a "morning regular" or a "weekend family". There's no right answer to learn from, so this is **unsupervised** learning: you give the program the features and ask it to find rows that sit near each other.

The most used method is called **k-means**. You choose a number of groups, `k`. Each group gets a **centre**, which is a point in the same space as the data. Then two small steps take turns.

@rule How k-means runs
1. Choose `k` and `k` starting centres, often `k` of the data points.
2. **Assign:** give every point to its nearest centre. On a tie, take the centre listed first.
3. **Update:** move each centre to the **mean** of the points assigned to it. The mean of points is the average of each column on its own.
4. Repeat 2 and 3 until no point changes group.
@end

The mean of the points (1, 4), (2, 6) and (6, 5) is \( ((1+2+6)/3, (4+6+5)/3) = (3, 5) \). Nearest means smallest distance. For two points with several columns, subtract column by column, square each difference and add them up. That total is the **squared distance**, and the centre with the smallest squared distance is also the nearest one, so there's no need for a square root.

@walk text Four numbers and two centres
The data is one column: 1, 2, 9 and 10. We ask for two groups and start the centres at 1 and 2, which is a poor start on purpose.
== step
| points = 1, 2, 9, 10
| centres = 1, 2
Both starting centres sit at the low end.
== step
| groups = [1] and [2, 9, 10]
**Assign.** 1 is nearest the first centre. 2, 9 and 10 are all nearer to 2 than to 1.
== step
| centres = 1, 7
| ask: Which point changes group in the next round? :: 2 | 9 | none of them
**Update.** The first centre stays at 1. The second moves to (2 + 9 + 10) / 3 = 7.
== step
| groups = [1, 2] and [9, 10]
**Assign** again. The point 2 is now 1 away from the first centre and 5 away from the second, so it switches.
== step
| centres = 1.5, 9.5
**Update.** Each centre is the mean of its two points.
== step
| groups = [1, 2] and [9, 10]
**Assign** once more. Nothing changes, so the run is over.
@end

@predict py What are the two centres after one full round?
points = [2, 4, 5, 11, 12]
centres = [2, 5]

groups = [[], []]
for p in points:
    nearest = min(range(2), key=lambda i: (p - centres[i]) ** 2)
    groups[nearest].append(p)

print([sum(g) / len(g) for g in groups])
== options
[2.0, 8.0]
[3.0, 9.333333333333334]
[3.6666666666666665, 11.5]
== output
[2.0, 8.0]
== why
Only 2 is nearest to the first centre. 4 is 2 away from centre 2 and 1 away from centre 5, so it goes to the second group, along with 5, 11 and 12. The new centres are 2 and (4 + 5 + 11 + 12) / 4 = 8. This isn't finished: in the next round, 4 moves to the first group, and so does 5, which is now exactly 3 from both centres and goes to the one listed first.
@end

## Watch it settle in two dimensions

With two columns you can see it. The crosses are centres. Points change colour as they're assigned.

@viz Three centres find three clumps
The starting centres are deliberately bunched together. Watch them spread out.
== draw
pts = [(1,1), (2,1), (1,2), (2,2.5), (7,2), (8,1.5), (8,3), (4,7), (5,8), (5,6.5), (3.8,8)]
cs = [(1,1), (2,1), (1,2)]
names = "abc"
def dist2(p, c): return (p[0]-c[0])**2 + (p[1]-c[1])**2
def cross(c): return [([(c[0]-.3, c[1]-.3), (c[0]+.3, c[1]+.3)], "", "hi"), ([(c[0]-.3, c[1]+.3), (c[0]+.3, c[1]-.3)], "", "hi")]
def pic(labels):
    dots = [(x, y, names[g]) if g is not None else (x, y) for (x, y), g in zip(pts, labels)]
    return plot(points=dots, lines=[l for c in cs for l in cross(c)], box=(0, 9, 0, 9), x="column 1", y="column 2")
labels = [None] * len(pts)
show(pic(labels), note="Eleven points and three starting centres, all in the lower left corner.")
for round_ in range(1, 10):
    new = [min(range(3), key=lambda i: dist2(p, cs[i])) for p in pts]
    if new == labels:
        show(pic(labels), vars(round=round_), note="No point changed group, so k-means stops. Each cross is the mean of its own colour.")
        break
    labels = new
    inertia = sum(dist2(p, cs[g]) for p, g in zip(pts, labels))
    show(pic(labels), vars(round=round_, inertia=round(inertia, 2)), note="**Assign.** Every point takes the colour of its nearest cross.")
    cs = [tuple(sum(p[d] for p, g in zip(pts, labels) if g == i) / labels.count(i) for d in (0, 1)) for i in range(3)]
    inertia = sum(dist2(p, cs[g]) for p, g in zip(pts, labels))
    show(pic(labels), vars(round=round_, inertia=round(inertia, 2)), note="**Update.** Each cross jumps to the middle of its colour. The inertia, explained below, went down.")
@end

The number in the picture, **inertia**, is the sum over all points of the squared distance from each point to its own centre. A small inertia means the groups are tight. In the walkthrough above, every final point is 0.5 from its centre, so the inertia is \( 4 \times 0.5^2 = 1 \).

@why Why it always stops
Each step can only lower the inertia or leave it alone. Assigning moves a point to a centre that's nearer, so its squared distance drops. Updating moves a centre to the mean, and you saw with loss functions that the mean is the single value with the smallest total squared distance to a set of numbers.

There are only so many ways to split the points into `k` groups, and the inertia never goes back up, so the run has to end. It ends somewhere that neither step can improve. That doesn't make it the best split there is.
@end

One case needs a decision from you: a centre can end up with no points. Its mean would be a division by zero. A common fix is to leave that centre where it was, and another is to move it to a point far from every centre.

@code py Assign and update
Write the two steps. Points and centres are lists of tuples with the same number of columns. `assign` returns one group number per point. `update` returns the new centres, and a centre with no points stays where it is.
== starter
def assign(points, centres):
    pass

def update(points, labels, centres):
    pass
== solution
def squared(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))

def assign(points, centres):
    return [min(range(len(centres)), key=lambda i: squared(p, centres[i])) for p in points]

def update(points, labels, centres):
    new = []
    for i, old in enumerate(centres):
        mine = [p for p, g in zip(points, labels) if g == i]
        if mine:
            new.append(tuple(sum(column) / len(mine) for column in zip(*mine)))
        else:
            new.append(old)
    return new
== tests
pts = [(0, 0), (2, 0), (10, 10), (12, 14)]
check("each point gets the nearest centre", assign(pts, [(0, 0), (10, 10)]), [0, 0, 1, 1])
check("a tie goes to the first centre", assign([(5,)], [(3,), (7,)]), [0])
check("both columns count", assign([(0, 9)], [(1, 0), (6, 8)]), [1])
check("centres move to the mean", update(pts, [0, 0, 1, 1], [(0, 0), (10, 10)]), [(1.0, 0.0), (11.0, 12.0)])
check("an empty group keeps its centre", update([(1,), (3,)], [0, 0], [(0,), (99,)]), [(2.0,), (99,)])
== wrong
def assign(points, centres):
    return [min(range(len(centres)), key=lambda i: abs(p[0] - centres[i][0])) for p in points]

def update(points, labels, centres):
    new = []
    for i, old in enumerate(centres):
        mine = [p for p, g in zip(points, labels) if g == i]
        new.append(tuple(sum(c) / len(mine) for c in zip(*mine)) if mine else old)
    return new
== hint
The squared distance between `p` and `q` is `sum((a - b) ** 2 for a, b in zip(p, q))`.
== hint
`min(range(len(centres)), key=...)` gives the number of the best centre, and keeps the first one on a tie.
== hint
`zip(*mine)` turns a list of points into a list of columns. Average each column. Check that `mine` isn't empty first.
== why
The distance has to use every column. A version that looks only at the first column works on tidy data and fails as soon as two groups differ in the second.
@end

## Where you start changes where you end

Because each step only goes downhill, k-means can get stuck in a split that's poor but that neither step can improve. Two centres can share one clump while a third covers two clumps. Two habits deal with this:

- **Run it several times** from different starts and keep the run with the lowest inertia.
- **Spread the starts out.** A method called **k-means++** picks the first centre at random, then picks each next one at random with a much higher chance for points that are far from the centres chosen so far (the chance grows with the squared distance).

@code py The whole loop, with restarts
`assign` and `update` are written for you. `kmeans` runs from the given starting centres until the labels stop changing, and returns `(inertia, labels, centres)`. `best_of` takes several lists of starting centres and returns the result with the lowest inertia.
== starter
def squared(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))

def assign(points, centres):
    return [min(range(len(centres)), key=lambda i: squared(p, centres[i])) for p in points]

def update(points, labels, centres):
    new = []
    for i, old in enumerate(centres):
        mine = [p for p, g in zip(points, labels) if g == i]
        new.append(tuple(sum(c) / len(mine) for c in zip(*mine)) if mine else old)
    return new

def kmeans(points, centres):
    labels = assign(points, centres)
    return 0, labels, centres

def best_of(points, starts):
    pass
== solution
def squared(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))

def assign(points, centres):
    return [min(range(len(centres)), key=lambda i: squared(p, centres[i])) for p in points]

def update(points, labels, centres):
    new = []
    for i, old in enumerate(centres):
        mine = [p for p, g in zip(points, labels) if g == i]
        new.append(tuple(sum(c) / len(mine) for c in zip(*mine)) if mine else old)
    return new

def kmeans(points, centres):
    labels = assign(points, centres)
    while True:
        centres = update(points, labels, centres)
        again = assign(points, centres)
        if again == labels:
            break
        labels = again
    inertia = sum(squared(p, centres[g]) for p, g in zip(points, labels))
    return inertia, labels, centres

def best_of(points, starts):
    return min((kmeans(points, start) for start in starts), key=lambda result: result[0])
== tests
line = [(1,), (2,), (9,), (10,)]
check("the walkthrough's inertia", kmeans(line, [(1,), (2,)])[0], 1.0)
check("the walkthrough's centres", kmeans(line, [(1,), (2,)])[2], [(1.5,), (9.5,)])
box = [(0, 0), (0, 2), (10, 0), (10, 2)]
check("a bad start gets stuck", kmeans(box, [(0, 0), (0, 2)])[0], 100.0)
check("a second start rescues it", best_of(box, [[(0, 0), (0, 2)], [(0, 0), (10, 0)]])[0], 4.0)
check("labels of the best run", best_of(box, [[(0, 0), (0, 2)], [(0, 0), (10, 0)]])[1], [0, 0, 1, 1])
== wrong
def squared(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))
def assign(points, centres):
    return [min(range(len(centres)), key=lambda i: squared(p, centres[i])) for p in points]
def update(points, labels, centres):
    new = []
    for i, old in enumerate(centres):
        mine = [p for p, g in zip(points, labels) if g == i]
        new.append(tuple(sum(c) / len(mine) for c in zip(*mine)) if mine else old)
    return new
def kmeans(points, centres):
    labels = assign(points, centres)
    centres = update(points, labels, centres)
    labels = assign(points, centres)
    return sum(squared(p, centres[g]) for p, g in zip(points, labels)), labels, centres
def best_of(points, starts):
    return min((kmeans(points, s) for s in starts), key=lambda r: r[0])
== hint
Loop: update the centres, assign again, and stop when the new labels equal the old ones.
== hint
Work out the inertia after the loop: `sum(squared(p, centres[g]) for p, g in zip(points, labels))`.
== hint
`min` over the results with `key=lambda result: result[0]` picks the lowest inertia.
== why
Take the four corners of a box 10 wide and 2 tall. Starting both centres on the left side splits them into a bottom pair and a top pair, with inertia 100, and nothing in either step can fix it. A different start finds left and right, with inertia 4.
@end

## Choosing k

The algorithm doesn't find `k`. You give it. Inertia can't choose it for you either, because more centres always allow tighter groups, and with one centre per point the inertia is 0.

What people do is run k = 1, 2, 3 and so on, and plot the best inertia for each. It falls fast while each new centre separates a real clump, then slowly once centres are only cutting clumps in half. The bend between the two, often called the **elbow**, is a candidate. Real data often has no clear bend.

A second check is the **silhouette**. For one point, let `a` be its average distance to the others in its group, and `b` its average distance to the points of the nearest other group. Its score is \( (b - a) / \max(a, b) \), the gap divided by the bigger of the two. In the walkthrough, the point 1 has `a = 1` and `b = 8.5`, so it scores 0.88. Near 1 means well placed, near 0 means on a border, below 0 means probably in the wrong group. Average it over all points and compare values of `k`.

@quiz Inertia was 900 for k=2, 310 for k=3, 270 for k=4 and 240 for k=5. A colleague says "k=5, it has the lowest inertia". What do you say?
- They're right, lower inertia means better groups | Inertia falls every time you add a centre, so this rule would push you to one group per customer.
+ k=3 is the better candidate, because the big gain stops there | Going from 2 to 3 saves 590. After that each new centre saves only 30 to 40, which looks like splitting clumps that were already there. Check the groups before believing it.
- k=2, because that step has the largest number | 900 is the inertia **with** two groups, and it's the worst of the four. The large drop is from 2 to 3.
@end

## What k-means assumes

A point goes to the nearest centre, full stop. So every group is a region around a centre, and the method works when the real clumps are roughly round, of similar spread and well apart. It cuts a long thin clump into pieces, and it can't separate a ring from a blob in the middle of the ring, since both have the same centre.

Columns on different scales break it too. Scale them first, as you did for features.

@predict py One column is visits per month, the other is rupees spent. Who ends up grouped with customer A?
def squared(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))

a = (20, 3000)
b = (19, 4000)
c = (1, 3100)

print("A is nearer to", "B" if squared(a, b) < squared(a, c) else "C")
== options
A is nearer to B
A is nearer to C
== output
A is nearer to C
== why
A and B both visit about 20 times a month, and C visits once. But the money differences (1,000 and 100) are far bigger numbers than the visit differences (1 and 19), so money decides everything. After scaling both columns, a gap of 19 visits counts for what it is.
@end

@quiz Which data sets will k-means handle badly? Choose all.
+ Two thin, parallel stripes of points, much longer than the gap between them | Points at one end of a stripe are nearer to a centre that also takes the other stripe's end. The cut goes across the stripes.
+ A ring of points with a small blob at its centre | Both shapes have the same middle, so no pair of centres can separate them.
- Three round clumps of about the same size, far apart | This is the case it's built for. A few restarts find them.
+ Ages in years next to incomes in rupees, unscaled | Income's numbers are so much larger that age is ignored.
@end

For shapes like these there are other methods. **Hierarchical clustering** starts with every point alone and keeps merging the two closest groups, which gives a tree you can cut at any level. **Density clustering**, such as DBSCAN, grows a group through places where points are packed together, so it can follow a ring, and it leaves loners out as noise instead of forcing them into a group.

k-means will return `k` groups from any data, even from points scattered evenly at random. So treat the groups as proposals. Look at members of each one, compare their averages with everyone's, and see whether a restart gives the same groups before you give them names.

@open The bakery ran k-means with k=3. Group 1: 600 people, about 18 visits a month, average bill 90, mostly before 9 am. Group 2: 2,900 people, 1.5 visits a month, average bill 260. Group 3: 1,500 people, 4 visits a month, average bill 640, mostly weekends. Name the groups for the owner, and say what you wouldn't claim.
== model
"Early regulars" (small bills, very often, before 9), "occasional visitors" (rare, medium bill) and "weekend big baskets" (about weekly, large bill). I'd call these working labels. I wouldn't say group 3 is families, because nothing in the data says who is in the household. I wouldn't say these are the only three kinds: I chose k=3, and the edges between groups are soft. Before the owner acts, I'd read a sample of each group, and check that other starts and k=4 don't tell a very different story.
== rubric
- The names describe what was measured: frequency, bill size, time
- No claim about things not in the data, such as age, family or motive
- Says that k was chosen by the analyst and the borders are not sharp
- Proposes a check: inspect members, rerun, or try another k
@end

@ask
? Is this the same as classification?
No. Classification learns from examples that already have labels, and you can count how often it's right. Clustering has no labels, so there's nothing to be right about. You judge the groups by whether they're stable and useful.
? Can I give a new customer a group later?
Yes. Keep the centres and the scaling numbers, scale the new row the same way, and assign it to the nearest centre.
? Why means and not medians?
The mean is what lowers the sum of squared distances, which keeps the two steps pulling the same way. Variants that use medians or actual data points exist, and they're less thrown by outliers.
@end

@card What are the two steps k-means repeats? :: Assign each point to its nearest centre, then move each centre to the mean of its points.
@card Why can't inertia alone choose k? :: It keeps falling as k grows, and reaches 0 with one centre per point.
@card Why run k-means more than once? :: The result depends on the starting centres, and a run can settle on a poor split.
