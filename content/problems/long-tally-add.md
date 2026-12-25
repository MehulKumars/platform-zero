---
title: Two long meter totals
pattern: Linked list
level: 2
core: yes
lesson: dsa/linked-lists
sig: add(a:List, b:List)->List
time: O(n + m)
space: O(1)
decoys: O(n · m), O((n + m)²), O(max(n, m) log(n + m))
limits: 1 to 2,000 digits in each total; no leading zeros, except the total zero itself, stored as [0]
---
A power company's old meters report totals far too big for its billing system's number type. Each total arrives as a linked list with one digit per node, lowest digit first, so 572 is stored as 2, 7, 5. Add two totals and return the sum as a new chain in the same order, without turning either total into a single number. Neither chain is empty.
== cases
[2, 7, 5], [9, 4] => [1, 2, 6]
[9, 9, 9], [1] => [0, 0, 0, 1]
[0], [0] => [0]
[5], [5]
[1], [9, 9, 9, 9]
[4, 3, 2, 1], [5, 6]
== notes
572 + 49 = 621, written lowest digit first.
999 + 1 = 1000. The carry runs through every digit and adds a new one.
Zero plus zero is the one total that is a single 0.
== hint
When you add two long numbers on paper, which column do you start with, and which end of these chains is that?
== hint
The heads are the ones column, so you can add in the order you read. Each column needs only its two digits and the carry from the column before.
== hint
Keep the carry and the last node of the answer. Keep looping while either chain has a digit or the carry isn't zero.
== solution
def add(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b or carry:
        total = carry
        if a:
            total += a.val
            a = a.next
        if b:
            total += b.val
            b = b.next
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
    return dummy.next
== brute
def add(a, b):
    def number(head):
        value, place = 0, 1
        while head:
            value += head.val * place
            place *= 10
            head = head.next
        return value
    result = None
    for ch in str(number(a) + number(b)):
        result = ListNode(int(ch), result)
    return result
== gen
def gen(rng, n):
    def total():
        size = rng.randint(1, n)
        digits = [rng.choice([0, 1, 5, 9, 9, 9]) for _ in range(size)]
        if size > 1 and digits[-1] == 0:
            digits[-1] = rng.randint(1, 9)
        return digits
    return [total(), total()]
def big(rng): return [[9] * 2000, [9] * 2000]
== approach
The tempting way is to build each number, `value += digit * 10**place`, add them, and split the result back into digits. In Python that gets slower with every digit, because each step works on a number that is already thousands of digits long. In most languages it fails outright, since 20 digits can overflow the number type. It also reads each digit, packs it away, and then has to dig it out again.

Nothing needs to be packed. In column addition, one column depends only on its two digits and on the carry from the column to its right. These chains start at the ones column, so reading order is adding order.

1. Start with `carry = 0` and an empty placeholder node for the answer.
2. Add the carry, the digit of `a` if any, and the digit of `b` if any.
3. The last digit of that sum becomes a new node. The rest, 0 or 1, is the new carry.
4. Repeat while there is a digit left or a carry to write.

The sum of one column is at most 9 + 9 + 1 = 19, so the carry is never more than 1. Each digit is handled once, giving O(n + m) time. Apart from the answer chain, which you have to produce, you hold only a few variables: O(1) extra space.
== pitfalls
- Looping only `while a or b`. The last carry is dropped, so `[5], [5]` gives `[0]` when the answer is `[0, 1]`.
- Looping `while a and b`. On `[1], [9, 9]` the longer total's remaining digits are never added.
- Reading `a.val` after `a` has run out. Unequal lengths, such as `[2, 7, 5], [9, 4]`, crash.
- Printing the digits in normal reading order. The answer stays lowest digit first: 621 is `[1, 2, 6]`.
== follow
The totals are stored highest digit first instead, and you may not change the input chains. How do you add them?
Push the digits of each chain onto its own stack, so the ones digits come off first. Pop, add with the carry, and put each new node in front of the answer, which also gives the required order. It takes O(n + m) time and O(n + m) space for the stacks.
== draw
a, b = [2, 7, 5, 9], [9, 4, 8]
i = carry = 0
result = []
def picture(hi=None):
    parts = [chain(a, name="total a", hi=hi if hi is not None and hi < len(a) else None), chain(b, name="total b", hi=hi if hi is not None and hi < len(b) else None)]
    parts.append(chain(result, name="sum") if result else vars("sum", nodes="none yet"))
    parts.append(vars(carry=carry))
    return parts
show(3, *picture(), note="Both chains start at the ones digit, so we add from the heads. There is no carry yet.")
while i < len(a) or i < len(b) or carry:
    x = a[i] if i < len(a) else 0
    y = b[i] if i < len(b) else 0
    total = carry + x + y
    missing = "" if i < len(a) and i < len(b) else " A chain that has ended adds nothing."
    show(5, *picture(i), vars(total=total), note=f"Column {i + 1}: carry {carry} plus {x} plus {y} is {total}.{missing}", **({"ask": ("Which digit goes into the new node?", [str(total % 10), str(total // 10), str(total)])} if i == 0 else {}))
    carry = total // 10
    result.append(total % 10)
    show(13, *picture(i), note=f"Write {total % 10} and carry {carry} to the next column.")
    i += 1
show(15, *picture(), note="No digits and no carry are left. Read from the far end, the sum is " + "".join(map(str, reversed(result))) + ".")
