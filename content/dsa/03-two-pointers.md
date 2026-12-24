---
title: Two pointers
goal: Use order to throw away many possibilities with each step.
min: 10
needs: dsa/hashing
---
**When to think of it:** the data is sorted (or can be), or you're comparing two ends.

@sim pointers {"mode":"two"}
The list is sorted. Move the left or right pointer until the two numbers add up to the target. Think about what each move rules out.
== why
If the sum is too small, the left number is too small **even with the largest partner still available**, so it can never work. Each move discards one number for good. That's why n steps are enough.
@end

@code py Water between walls
Walls of different heights stand at positions 0, 1, 2 and so on. Choose two so that the water between them is the most: distance × the lower wall. Return that amount.
== starter
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    return best
== solution
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(h[left], h[right]))
        if h[left] < h[right]:
            left += 1
        else:
            right -= 1
    return best
== tests
check("example", most_water([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49)
check("two walls", most_water([3, 5]), 3)
check("one wall", most_water([4]), 0)
check("tall in the middle", most_water([1, 2, 100, 100, 2, 1]), 100)
== wrong
def most_water(h):
    left, right = 0, len(h) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(h[left], h[right]))
        if h[left] > h[right]:
            left += 1
        else:
            right -= 1
    return best
== hint
Start with the widest pair. Which of the two walls limits the water?
== hint
Keeping the lower wall can never help: every other partner is closer and the height can't grow. Move that one.
== why
Being able to say **why a move is safe** is what interviewers want to hear. Without that argument it's only a guess.
@end

The second kind has both pointers going the same way: one reads, one writes.

@code py Move zeros to the end
Change the list in place so all zeros are at the end, and the others keep their order. Return the list.
== starter
def zeros_last(xs):
    write = 0
    for read in range(len(xs)):
        pass
    return xs
== solution
def zeros_last(xs):
    write = 0
    for read in range(len(xs)):
        if xs[read] != 0:
            xs[write], xs[read] = xs[read], xs[write]
            write += 1
    return xs
== tests
check("mixed", zeros_last([0, 1, 0, 3, 12]), [1, 3, 12, 0, 0])
check("no zeros", zeros_last([1, 2]), [1, 2])
check("all zeros", zeros_last([0, 0]), [0, 0])
a = [0, 5]; b = zeros_last(a)
check("in place", a is b and a == [5, 0], True)
== wrong
def zeros_last(xs):
    return [x for x in xs if x] + [0] * xs.count(0)
== hint
`write` marks where the next non-zero belongs. It moves only when you put something there.
@end

@quiz An unsorted list, and you need the **positions** of two numbers with a given sum. Two pointers?
- Yes, sort first | Sorting loses the original positions, unless you carry them along.
+ A dictionary is simpler here | Right: O(n), no sorting, and positions stay intact.

@end

@ask
? How do I decide which pointer to move?
Ask: "Which of these two can't be part of any better answer?" Move that one.
? What about three numbers with a given sum?
Sort, fix one, and use two pointers on the rest: O(n²). You'll practise it in "Three that cancel out".
@end

@card Sorted list, find a pair with a given sum. Which idea, and why is it safe? :: Two pointers from both ends. If the sum is too small, the left item fails even with the largest partner, so it can go.
