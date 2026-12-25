---
title: Fast and slow pointers
goal: Find middles, cycles and the k-th node from the end without extra memory.
min: 35
needs: dsa/linked-lists
---
A linked list doesn't know its own length, and you can't jump to its middle. You could walk it once to count and again to reach the middle. There's a way to do it in one walk: move **two** references along the chain, one twice as fast as the other.

@viz Where is the middle?
`slow` takes one step each round and `fast` takes two.
== code
slow = fast = head
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
return slow
== draw
for vals in [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6]]:
    n = len(vals)
    slow = fast = 0
    show(1, chain(vals, slow=slow, fast=fast), note=f"A list of {n} nodes. Both start on the head.")
    while fast is not None and fast + 1 < n:
        slow += 1
        fast = fast + 2 if fast + 2 < n else None
        show((3, 4), chain(vals, slow=slow, fast=fast), note=f"`slow` moves 1 and `fast` moves 2. `slow` has gone {slow} steps, `fast` {2 * slow}.", **({"ask": ("With 6 nodes, there are two middles, 3 and 4. Where will slow stop?", ["on 4, the second middle", "on 3, the first middle"])} if n == 6 and slow == 1 else {}))
    show(5, chain(vals, slow=slow, ok=slow), note=("`fast` is on the last node and can't take two more steps. `slow` is in the middle." if fast is not None else "`fast` has stepped off the end. With an even length, `slow` is on the second of the two middles."))
@end

The reason is arithmetic. After `t` rounds `slow` is `t` steps from the head and `fast` is `2t`. When `fast` reaches the end of the list, `slow` has done half the distance.

@rule Which middle you get
| Loop condition | With 6 nodes, `slow` ends on | Use it when |
|---|---|---|
| `while fast and fast.next:` | node 4, the second middle | you want the back half to start at `slow` |
| `while fast.next and fast.next.next:` | node 3, the first middle | you want to cut the list after `slow` |

With an odd length both give the one middle. The second condition reads `fast.next`, so it needs a list that isn't empty.
@end

@fill py Make this return the middle, the second one when there are two.
== code
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def middle(head):
    slow = fast = head
    while [[fast||fast is not None]] and [[fast.next||fast.next is not None]]:
        slow = slow.next
        fast = fast.next.next
    return slow

def make(n):
    head = None
    for x in range(n, 0, -1):
        head = ListNode(x, head)
    return head

print(middle(make(5)).val, middle(make(6)).val)
== output
3 4
== why
`fast.next.next` needs both `fast` and `fast.next` to be nodes. The test for `fast` has to come first, because `and` stops at the first false part and never evaluates the second.
@end

@quiz What happens with `while fast.next and fast:` on a list of 6 nodes?
+ It crashes when `fast` becomes `None`, because `fast.next` is read first | Yes. After three rounds `fast` is `None`, and `None.next` raises `AttributeError`.
- It works the same, since `and` checks both | `and` checks from left to right, so the order decides whether the guard guards anything.
- It runs for ever | The loop does move forward. It fails on the read of `None.next`.
- It returns the first middle | It never gets as far as returning.

@end

## The k-th node from the end

"Third from the end" is a distance from a place you can't see yet. Send one reference `k` steps ahead, then move both together. The gap stays `k`, so when the leader reaches the end, the follower is exactly `k` behind.

To **remove** that node you want the follower on the node before it. So start both on a dummy and stop when the leader is on the last node.

@viz Removing the 2nd from the end
The gap between the two names never changes.
== draw
vals = ["dummy", 1, 2, 3, 4, 5]
nx = [1, 2, 3, 4, 5, None]
k, ahead, behind = 2, 0, 0
show(chain(vals, next=nx, behind=behind, ahead=ahead), note="Both start on the dummy.")
for _ in range(k):
    ahead = nx[ahead]
    show(chain(vals, next=nx, behind=behind, ahead=ahead), note="`ahead` moves alone, to open a gap of 2.")
first = True
while nx[ahead] is not None:
    ahead, behind = nx[ahead], nx[behind]
    show(chain(vals, next=nx, behind=behind, ahead=ahead), note="Both move one step.", **({"ask": ("Where will behind be when ahead reaches the last node, 5?", ["on 3, just before the node to remove", "on 4, the node to remove", "on 2"])} if first else {}))
    first = False
gone = nx[behind]
show(chain(vals, next=nx, behind=behind, ahead=ahead, bad=gone), note=f"`ahead` is on the last node, so the node after `behind` is 2nd from the end.")
nx[behind] = nx[gone]
show(chain(vals, next=list(nx), behind=behind, dim=gone), note="Point past it. One walk, two references.")
@end

@code py Remove the k-th from the end
`k` is 1 for the last node and at most the length of the list. Remove that node and return the head. Walk the list once.
== starter
def remove_from_end(head, k):
    dummy = ListNode(0, head)
    ahead = behind = dummy
    return dummy.next
== solution
def remove_from_end(head, k):
    dummy = ListNode(0, head)
    ahead = behind = dummy
    for _ in range(k):
        ahead = ahead.next
    while ahead.next:
        ahead = ahead.next
        behind = behind.next
    behind.next = behind.next.next
    return dummy.next
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
check("second from the end", read(remove_from_end(make([1, 2, 3, 4, 5]), 2)), [1, 2, 3, 5])
check("the last", read(remove_from_end(make([1, 2]), 1)), [1])
check("the head", read(remove_from_end(make([1, 2, 3]), 3)), [2, 3])
check("the only node", remove_from_end(make([9]), 1), None)
== wrong
def remove_from_end(head, k):
    ahead = behind = head
    for _ in range(k):
        ahead = ahead.next
    while ahead and ahead.next:
        ahead = ahead.next
        behind = behind.next
    behind.next = behind.next.next
    return head
== hint
Move `ahead` forward `k` times first. Then move both while `ahead.next` exists.
== hint
When the loop ends, `behind.next` is the node to remove.
== why
The dummy covers removing the head: the gap leaves `behind` on the dummy, and `dummy.next` changes like any other link.
@end

## Is there a loop?

If some node's `next` points back to an earlier node, walking the list never ends. You could remember every node in a set and stop when you see one twice. That works, and uses O(n) memory.

Two speeds need no memory. If the list has an end, `fast` reaches it. If it has a loop, both references end up going round inside it, and `fast` catches `slow`.

Why must it catch it, instead of jumping over it for ever? Once both are in the loop, count the steps from `fast` forward to `slow`. Each round `slow` moves 1 away and `fast` moves 2 closer, so that count drops by exactly 1. A number that drops by 1 each time reaches 0.

@viz Two speeds in a loop
`next=` arrows that point back make the loop. Watch the gap once both are inside.
== code
slow = fast = head
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        return True
return False
== draw
for vals, nx in [([5, 8, 1, 6, 2, 9], [1, 2, 3, 4, 5, 1]), ([5, 8, 1, 6, 2, 9, 4], [1, 2, 3, 4, 5, 6, 3])]:
    start = nx[-1]
    size = len(vals) - start
    slow = fast = 0
    show(1, chain(vals, next=nx, slow=slow, fast=fast), note=f"A tail of {start} and a loop of {size} nodes.")
    first = True
    while True:
        slow = nx[slow]
        fast = nx[nx[fast]]
        inside = slow >= start and fast >= start
        gap = (slow - fast) % size if inside else None
        extra = {}
        if inside and gap and first and start == 1:
            first = False
            extra = {"ask": (f"fast is {gap} steps behind slow, going round. What is that number after one more round?", [str(gap - 1), str(gap - 2), str(gap)])}
        show((3, 4), chain(vals, next=nx, slow=slow, fast=fast, **({"ok": slow} if slow == fast else {})), note=("They're on the same node. There is a loop." if slow == fast else f"Both are inside the loop. From `fast` forward to `slow`: {gap} step{'s' if gap > 1 else ''}." if inside else "`slow` is still on the tail."), **extra)
        if slow == fast:
            break
@end

The argument depends on the speeds differing by exactly 1. With speeds 1 and 3 the gap changes by 2 each round, so it can step over 0, and whether it ever lands on 0 depends on where the two were when they entered. You'd need a new proof. With 1 and 2 no value can be skipped, wherever they are, so use 1 and 2.

Compare the **nodes**, with `is`. Two different nodes may hold the same value.

## Where the loop begins

Name three lengths: `a` steps from the head to the entrance, `b` steps from the entrance to the meeting node, and `c` nodes round the loop. In the second picture `a = 3`, `c = 4`, and they met 4 rounds in, at `b = 1`.

`slow` walked `a + b` steps. `fast` walked twice that, and ended on the same node, so its extra distance is a whole number of laps, say `k`:

```math
2(a + b) = a + b + kc \quad\Rightarrow\quad a = kc - b
```

Read the right side: starting at the meeting node, which is `b` past the entrance, and walking `a = kc - b` steps puts you `kc` past the entrance. That is the entrance. Walking `a` steps from the head also arrives there. So move one reference from each place, one step at a time, and they meet at the entrance. With the numbers: `3 = 1 × 4 - 1`.

@viz The second walk
`a` starts at the head and `b` where the two speeds met.
== draw
vals, nx = [5, 8, 1, 6, 2, 9, 4], [1, 2, 3, 4, 5, 6, 3]
slow = fast = 0
while True:
    slow, fast = nx[slow], nx[nx[fast]]
    if slow == fast:
        break
a, b = 0, slow
show(chain(vals, next=nx, a=a, b=b), note="One reference goes back to the head. The other stays on the meeting node. Both now move 1 step at a time.", ask=("Where will they meet?", ["on the node where the loop begins, 6", "on the meeting node again, 2", "on the last node, 4"]))
while a != b:
    a, b = nx[a], nx[b]
    show(chain(vals, next=nx, a=a, b=b, **({"ok": a} if a == b else {})), note="They meet on the entrance." if a == b else "One step each. `a` is still on the tail, so they can't have met.")
@end

@code py Entrance in an array
A list is stored as an array: `after[i]` is the position that follows position `i`, or -1 at the end. Start at position 0. Return the position where the loop begins, or -1 if the walk ends. Use O(1) extra memory.
== starter
def loop_start(after):
    slow = fast = 0
    return -1
== solution
def loop_start(after):
    slow = fast = 0
    while fast != -1 and after[fast] != -1:
        slow = after[slow]
        fast = after[after[fast]]
        if slow == fast:
            a = 0
            while a != slow:
                a = after[a]
                slow = after[slow]
            return a
    return -1
== tests
check("tail and loop", loop_start([1, 2, 3, 4, 5, 6, 3]), 3)
check("loop from the start", loop_start([1, 2, 0]), 0)
check("self loop at the end", loop_start([1, 2, 2]), 2)
check("no loop", loop_start([1, 2, 3, -1]), -1)
check("one item", loop_start([-1]), -1)
check("long tail", loop_start([1, 2, 3, 4, 5, 6, 7, 8, 9, 8]), 8)
check("no set or list of visited places", "set(" in src or "visited" in src or "append" in src, False)
== wrong
def loop_start(after):
    slow = fast = 0
    while fast != -1 and after[fast] != -1:
        slow = after[slow]
        fast = after[after[fast]]
        if slow == fast:
            return slow
    return -1
== hint
First find any meeting point, with speeds 1 and 2.
== hint
Then walk from 0 and from the meeting point, one step each, until they're equal.
== why
The meeting node is somewhere in the loop, usually not at its start. The second walk turns it into the entrance.
@end

## Loops where there's no list

Take any rule that turns a value into the next one, `x` into `f(x)`, on a finite set of values. Following it must repeat a value sooner or later, and from then on it goes round. That's a linked list with a loop, even though no nodes exist. The same two speeds answer questions about number games, such as replacing a number by the sum of the squares of its digits.

Here is a less obvious case. A box holds `n + 1` badges numbered from 1 to `n`, so at least one number appears twice. Read the array as arrows: from position `i`, go to position `badges[i]`. No badge is 0, so nothing points back to position 0. It's on a tail, and the entrance of the loop is a position that **two** arrows point at: one from the tail and one from the loop. Two arrows into position `v` means `v` is written twice.

@viz Badges as arrows
The boxes are positions 0 to 4. The array is `[3, 1, 4, 2, 3]`.
== draw
badges = [3, 1, 4, 2, 3]
pos = list(range(len(badges)))
show(array(badges, name="badges"), chain(pos, next=badges, name="position i points at badges[i]"), note="Position 0 points at 3, position 3 at 2, position 2 at 4, and position 4 at 3 again.", ask=("Which position is the entrance of the loop?", ["3", "4", "2"]))
show(array(badges, name="badges", hi=[0, 4]), chain(pos, next=badges, ok=3, name="position i points at badges[i]"), note="Positions 0 and 4 both point at 3, because both hold a 3. The entrance, 3, is the repeated badge.")
@end

@code py The repeated badge
`badges` has `n + 1` numbers, each from 1 to `n`, with exactly one number repeated (it may appear more than twice). Return it. Don't change the array, and use O(1) extra memory.
== starter
def repeated(badges):
    slow = fast = 0
    return 0
== solution
def repeated(badges):
    slow = fast = 0
    while True:
        slow = badges[slow]
        fast = badges[badges[fast]]
        if slow == fast:
            break
    a = 0
    while a != slow:
        a = badges[a]
        slow = badges[slow]
    return a
== tests
check("example", repeated([3, 1, 4, 2, 3]), 3)
check("two badges", repeated([1, 1]), 1)
check("many copies", repeated([2, 2, 2, 2]), 2)
check("larger", repeated([1, 4, 4, 2, 3]), 4)
xs = [3, 1, 3, 4, 2]
repeated(xs)
check("the array is unchanged", xs, [3, 1, 3, 4, 2])
check("no set, sort or count", any(w in src for w in ("set(", "sorted(", "sort(", "count(", "{}")), False)
== wrong
def repeated(badges):
    slow = fast = 0
    while True:
        slow = badges[slow]
        fast = badges[badges[fast]]
        if slow == fast:
            return slow
== hint
Treat `badges[i]` as "the next position after `i`", and start at 0.
== hint
The repeated number is the loop's entrance, so use both walks.
== why
O(n) time, O(1) memory, and the input is only read. Sorting would change the array, and a set would need O(n) memory.
@end

## Reading a list backwards

Is a list the same forwards and backwards? You can't walk backwards. But you can find the middle, **reverse the back half** with the loop from the last lesson, and walk both halves towards each other. Then reverse the back half again, because the caller didn't ask you to change their list.

@viz Checking a palindrome
The back half is turned round, compared, and turned back.
== draw
vals = [1, 2, 3, 2, 1]
nx = [1, 2, 3, 4, None]
def turn(start):
    prev, node = None, start
    while node is not None:
        after = nx[node]
        nx[node] = prev
        prev, node = node, after
    return prev
slow = fast = 0
while nx[fast] is not None and nx[nx[fast]] is not None:
    slow, fast = nx[slow], nx[nx[fast]]
show(chain(vals, next=list(nx), slow=slow), note="Find the first middle. The back half starts after it.")
back = turn(nx[slow])
left, right = 0, back
show(chain(vals, next=list(nx), slow=slow, left=left, right=right), note="Reverse the back half. `left` starts at the head and `right` at the old last node.", ask=("How many comparisons are needed?", ["2, until right runs off the end", "5, one per node", "3"]))
while right is not None:
    show(chain(vals, next=list(nx), left=left, right=right, hi=[left, right]), note=f"Compare {vals[left]} with {vals[right]}. Equal.")
    left, right = nx[left], nx[right]
nx[slow] = turn(back)
show(chain(vals, next=list(nx), ok=[0, 1, 2, 3, 4]), note="Reverse the back half again and reattach it after the middle. The list is as it was.")
@end

The same three steps, middle, reverse, walk both, also solve "weave the list": first, last, second, second last, and so on.

@code py A palindrome list
Return whether the values read the same both ways. Use O(1) extra memory, and leave the list as you found it.
== starter
def is_palindrome(head):
    if head is None:
        return True
    return False
== solution
def is_palindrome(head):
    if head is None:
        return True

    def turn(node):
        prev = None
        while node:
            after = node.next
            node.next = prev
            prev = node
            node = after
        return prev

    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    back = turn(slow.next)
    left, right = head, back
    same = True
    while right:
        if left.val != right.val:
            same = False
            break
        left = left.next
        right = right.next
    slow.next = turn(back)
    return same
== tests
def make(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def read(n):
    out = []
    while n and len(out) < 50:
        out.append(n.val); n = n.next
    return out
for xs, want in [([1, 2, 3, 2, 1], True), ([1, 2, 2, 1], True), ([1, 2, 3], False), ([1, 2, 3, 4, 2, 1], False), ([7], True), ([], True)]:
    head = make(xs)
    check(f"{xs}", is_palindrome(head), want)
    check(f"{xs} is left unchanged", read(head), xs)
check("no copy of the values", "append" in src or "[::-1]" in src, False)
== wrong
def is_palindrome(head):
    if head is None:
        return True

    def turn(node):
        prev = None
        while node:
            after = node.next
            node.next = prev
            prev = node
            node = after
        return prev

    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    left, right = head, turn(slow.next)
    while right:
        if left.val != right.val:
            return False
        left = left.next
        right = right.next
    return True
== hint
Stop `slow` on the first middle, with `while fast.next and fast.next.next:`.
== hint
Reverse from `slow.next`. Don't return in the middle of the comparison: store the answer, repair the list, then return.
== why
An early `return False` is the natural way to write the comparison, and it leaves the caller's list cut in two. Restoring costs one more pass over half the list.
@end

@why Why two speeds rather than a set
A set of visited nodes is shorter to write, and it's the right choice when memory doesn't matter. It costs one entry per node. Two references cost the same small amount for ten nodes or ten million, and they work on a rule `f(x)` whose values you couldn't afford to store. The price is an argument you have to be able to repeat: the gap closes by 1, so they meet.
@end

@ask
? How many steps does cycle detection take?
At most about `n`. `slow` reaches the loop after `a` rounds, and then the gap, which is less than `c`, closes in fewer than `c` rounds. (With no tail, they start together and meet again after `c` rounds.)
? Do they always meet at the entrance?
Only when the tail length happens to be a whole number of laps. In general they meet somewhere in the loop, which is why the second walk is needed.
? What if `k` can be larger than the list?
Then the leader falls off while opening the gap. Check for `None` inside that first loop and decide with the caller what the answer should be.
@end

@card Why must a fast pointer (2 steps) catch a slow one (1 step) in a loop? :: The distance from fast to slow drops by exactly 1 each round, so it reaches 0.
@card How do you find where a loop begins? :: After they meet, walk one pointer from the head and one from the meeting node, one step each. They meet at the entrance.
@card How do you reach the k-th node from the end in one pass? :: Send one pointer k steps ahead, then move both until the leader reaches the end.
@card <code>while fast and fast.next</code>: which middle does slow get on an even length? :: The second one.
