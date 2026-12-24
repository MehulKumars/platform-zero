---
title: Remove the k-th from the end
pattern: Linked list
level: 1
core: yes
lesson: dsa/linked-lists
sig: drop(head:List, k:int)->List
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(k)
limits: 1 ≤ k ≤ length
---
Remove the k-th node counted from the end, in one pass, and return the head.
== cases
[1, 2, 3, 4, 5], 2 => [1, 2, 3, 5]
[1], 1 => []
[1, 2], 2 => [2]
== hint
If one pointer is k nodes ahead of another, where's the second when the first reaches the end?
== hint
A dummy node in front handles removing the head.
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
A fixed gap of k between two pointers. When the front one stands on the last node, the back one stands just before the one to remove.
== pitfalls
Removing the head is the special case that catches people. The dummy makes it ordinary.
== follow
Find the middle in one pass.
Slow and fast pointers: fast moves two nodes at a time.
