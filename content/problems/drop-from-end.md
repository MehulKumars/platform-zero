---
title: Remove the k-th from the end
pattern: Linked list
level: 1
core: yes
lesson: dsa/fast-slow
sig: drop(head:List, k:int)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(k)
limits: 1 to 2,000 nodes; 1 ≤ k ≤ length
---
A freight train is stored as a linked list, one node per wagon, holding the wagon's number. Remove the k-th node counted from the end, in one pass, and return the head. `k = 1` means the last wagon. The train has at least one wagon and `k` is never more than its length, so the result is empty only when you remove the only wagon.
== cases
[1, 2, 3, 4, 5], 2 => [1, 2, 3, 5]
[1], 1 => []
[1, 2], 2 => [2]
[1, 2, 3], 1
[7, 7, 8], 3
== notes
Counting from the back, 5 is first and 4 is second, so 4 goes.
The only wagon is removed and nothing is left.
The second from the end of two wagons is the head.
== hint
You can't count backwards in this chain. When you're standing at the very end, how far behind you is the wagon you want?
== hint
The distance from that wagon to the end is always the same. Two walkers that stay that far apart can find it: when the front one finishes, the back one is there.
== hint
To unlink a wagon you must stop on the one before it. Start both pointers on an extra node in front of the head, and give the front one a lead of `k` steps.
== solution
def drop(head, k):
    dummy = ListNode(0, head)
    ahead = behind = dummy
    for _ in range(k):
        ahead = ahead.next
    while ahead.next:
        ahead = ahead.next
        behind = behind.next
    behind.next = behind.next.next
    return dummy.next
== brute
def drop(head, k):
    v = []
    while head: v.append(head.val); head = head.next
    del v[-k]; h = None
    for x in reversed(v): h = ListNode(x, h)
    return h
== gen
def gen(rng, n): return [[rng.randint(0, 9) for _ in range(n)], rng.randint(1, n)]
def big(rng): return [[rng.randint(0, 9) for _ in range(2000)], 1]
== cpp
ListNode* drop(ListNode* head, int k) {
    ListNode dummy(0, head);
    ListNode *ahead = &dummy, *behind = &dummy;
    while (k--) ahead = ahead->next;
    while (ahead->next) { ahead = ahead->next; behind = behind->next; }
    behind->next = behind->next->next;
    return dummy.next;
}
== go
package main

func drop(head *ListNode, k int) *ListNode {
	dummy := &ListNode{Next: head}
	ahead, behind := dummy, dummy
	for ; k > 0; k-- {
		ahead = ahead.Next
	}
	for ahead.Next != nil {
		ahead, behind = ahead.Next, behind.Next
	}
	behind.Next = behind.Next.Next
	return dummy.Next
}
== approach
The usual first solution walks the train once to count the wagons, then walks it again to the wagon just before position `length - k`. That is correct and O(n), but it goes over the same links twice, and it isn't possible if the wagons arrive one at a time and can't be revisited from the start.

The count is only there to measure a distance from the end. The wagon before the one to remove is always exactly `k` links behind the last wagon. So carry that distance with you instead of computing it.

1. Put a placeholder node in front of the head and start `ahead` and `behind` there.
2. Move `ahead` forward `k` links.
3. Move both together until `ahead` is on the last wagon.
4. `behind` is now `k` links before it, which is just before the wagon to remove. Point it past that wagon.
5. Return the node after the placeholder, which may no longer be the old head.

The gap is made in step 2 and never changes in step 3, because both move by one. That's why `behind` must be in the right place. `ahead` crosses the train once and `behind` follows, so it's O(n) time with two references, O(1) space.
== pitfalls
- No placeholder node. When `k` equals the length, as in `[1, 2], 2`, there is no wagon before the one to remove and the code crashes or removes the wrong one.
- Walking until `ahead` is empty instead of until it's on the last wagon. `behind` ends one link too far, so `[1, 2, 3], 1` crashes and `[1, 2, 3], 2` removes 3.
- Returning `head`. For `[1], 1` the head is the removed wagon, so you must return what follows the placeholder.
== follow
Find the middle wagon in one pass.
Start two pointers at the head and move one by a single link and the other by two. When the fast one can't move any further, the slow one is halfway. Here the gap between them grows steadily, where in this problem it stayed fixed.
== draw
train = [11, 12, 13, 14, 15, 16]
k = 2
v = ["start"] + train
nxt = [i + 1 for i in range(len(train))] + [None]
ahead = behind = 0
show(3, chain(v, next=nxt, behind=behind, ahead=ahead), vars(k=k), note="Both pointers start on the placeholder in front of the first wagon. We want to remove the 2nd wagon from the end.")
for s in range(k):
    ahead = nxt[ahead]
    show(5, chain(v, next=nxt, behind=behind, ahead=ahead), vars(k=k, lead=s + 1), note=f"Give `ahead` a head start: {s + 1} of {k} steps.")
while nxt[ahead] is not None:
    ahead, behind = nxt[ahead], nxt[behind]
    show(8, chain(v, next=nxt, behind=behind, ahead=ahead), vars(k=k, lead=ahead - behind), note="Move both by one, so the lead stays " + str(k) + ".", **({"ask": ("Where will `behind` be when `ahead` reaches the last wagon?", ["just before the wagon to remove", "on the wagon to remove", "on the placeholder"])} if behind == 1 else {}))
gone = nxt[behind]
show(9, chain(v, next=nxt, bad=gone, behind=behind, ahead=ahead), note=f"`ahead` is on the last wagon. The wagon after `behind`, {v[gone]}, is 2nd from the end.")
nxt[behind] = nxt[gone]
show(9, chain(v, next=nxt, dim=gone, behind=behind), note=f"Point {v[behind]} straight at {v[nxt[behind]]}. Nothing leads to {v[gone]} now.")
show(10, chain([x for x in train if x != v[gone]]), note="Return what follows the placeholder.")
