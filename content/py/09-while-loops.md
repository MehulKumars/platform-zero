---
title: While loops
goal: Repeat until something changes, and be sure the loop will end.
min: 28
needs: py/loops
---
@predict py Halve until you can't
n = 20
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps)
== output
4
== why
The values of `n` are 20, 10, 5, 2 and then 1. That's four halvings. Nobody told the loop to run four times. It ran until `n > 1` stopped being true.
@end

A `for` loop goes through items you already have. Sometimes you don't know how many rounds you need: keep asking until the password is right, keep halving until you reach 1. A `while` loop repeats **as long as a condition holds**.

@rule How a while loop runs
1. Test the condition.
2. If it's falsy, skip the block. The loop is over.
3. If it's truthy, run the whole block, then go back to step 1.

The test comes **before** every round, so a condition that's false at the start gives zero rounds. The condition is not watched while the block runs: changing `n` halfway through doesn't stop the block there.
@end

@walk py Halving 20, round by round
== code
n = 20
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps)
== step 1 2
| n = 20
| steps = 0
Both names get their starting values before the loop.
== step 3
`20 > 1`, so the block runs.
== step 4 5
| n = 10
| steps = 1
`n` is halved and one step is counted. `10 > 1`, so go round again.
== step 4 5
| n = 5
| steps = 2
`10 // 2` is 5, which is still more than 1.
== step 4 5
| n = 2
| steps = 3
`5 // 2` is 2, because `//` rounds down.
== step 4 5
| n = 1
| steps = 4
| ask: The loop goes back to test 1 > 1. What happens? :: it stops, because 1 is not greater than 1 | it runs once more and n becomes 0 | it runs for ever
`2 // 2` is 1. The block is finished, so the test comes next.
== step 6
| out: 4
`1 > 1` is false. Python moves on to the line after the block.
@end

## Will it end?

Nothing makes a `while` loop finish except its own block. Something in the block has to move the condition towards false, on **every** path through it. If it doesn't, the loop runs until you press Stop.

To check a loop, ask three questions:

1. Which names does the condition read?
2. Does every round change at least one of them?
3. Does the change head towards making the condition false, and not jump past it?

The third one matters with `!=`. Starting at 1 and adding 2 while `n != 10` goes 1, 3, 5, 7, 9, 11 and never equals 10. `while n < 10` stops.

@quiz Which of these loops can run for ever? `n` starts as a positive whole number. Pick all that can.
- `while n > 0:` with `n = n - 3` | It may go below zero, but then `n > 0` is false, so it stops.
+ `while n != 0:` with `n = n - 2` | With an odd `n`, such as 5, it goes 3, 1, -1, -3 and steps over 0.
+ `while n < 100:` with `n = n * 1` | `n` is "changed" to the same value, so the condition never moves.
- `while n > 0:` with `n = n // 2` | Halving with `//` reaches 0 from any positive number: 5, 2, 1, 0.
@end

## break and continue

Two words change the normal order, in both `for` and `while` loops.

@rule Leaving early
- `break` ends the loop at once. Python carries on after the whole loop.
- `continue` ends **this round** at once. A `while` goes back to test its condition, and a `for` takes its next item.
- Both affect only the **nearest** loop around them. In nested loops, the outer one keeps going.
@end

@predict py
for word in ["ox", "", "yak", "stop", "eel"]:
    if word == "":
        continue
    if word == "stop":
        break
    print(word)
print("end")
== output
ox
yak
end
== why
The empty string hits `continue`, so nothing prints for it. At `"stop"` the loop ends altogether, and `"eel"` is never looked at.
@end

@spot py This should add up the odd numbers below 10, but it never finishes. Which line is to blame?
== code
n = 0
total = 0  ~~ set once before the loop, which is right
while n < 10:  ~~ a fine condition, as long as n keeps growing
    if n % 2 == 0:  ~~ this correctly picks out the even numbers
        continue  #!!
    total += n  ~~ adds the odd ones
    n += 1  ~~ the update is correct, but is it reached every round?
print(total)  ~~ never reached, though it isn't the cause
== why
`n` starts at 0, which is even, so `continue` jumps straight back to the test and skips `n += 1`. `n` stays 0 for ever. In a `while` loop, make sure the update happens **before** any `continue`, or use a `for` loop, which moves on by itself.
@end

## Loops that test in the middle

Sometimes the block has to run once before there's anything to test. Python's usual form is `while True` with a `break` inside.

```py
while True:
    answer = input("Type a number: ")   # on your own computer
    if answer.isdigit():
        break
    print("That wasn't a number.")
print("Thanks")
```

(`input` doesn't work in this browser, so this one is for reading.) Python has no "do ... while" loop, and this shape does the same job. The `break` is now the only way out, so check that it can be reached.

@order py Build a countdown that prints 3, 2, 1 and then "Go"
== lines
n = 3
while n > 0:
    print(n)
    n -= 1
print("Go")
== extra
    n += 1
while n < 0:
== output
3
2
1
Go
== why
Print before you take one away, or you'd start at 2. `print("Go")` isn't indented, so it runs once, after the loop.
@end

## else on a loop

A loop can have an `else` block. It runs when the loop **finishes without hitting `break`**. Read it as "no break". It's built for searching.

@walk py A search that fails
== code
for n in [3, 5, 9]:
    if n % 2 == 0:
        print("found", n)
        break
else:
    print("no even number")
print("done")
== step 1
| n = 3
The first item is 3.
== step 2
`3 % 2` is 1, so no `break`.
== step 1
| n = 5
`5 % 2` is 1 as well, so the loop goes on.
== step 1
| n = 9
| ask: No item was even. What happens after the last round? :: the else block runs | only "done" prints | Python raises an error
The last item, 9, is odd too.
== step 5 6
| out: no even number
The loop ran out of items and never broke, so `else` runs.
== step 7
| out: done
With an even number in the list, `break` would jump straight here and skip the `else`.
@end

@why Why a loop can have else
A search has two endings: found it, or looked everywhere and didn't. Without `else` you need an extra name such as `found = False`, set it before `break`, and test it after the loop. `else` says the same with less to get wrong. Its name is a weak spot: many people read it as "if the loop never ran", which is false. Pair it with `break` in your head.
@end

## Which loop, and why it's right

Use `for` when you know what you're going through: items, characters, a range. Use `while` when you only know when to stop.

For a `while` loop that does real work, say what's true **before every round**. In the halving loop: "`n` is what's left after `steps` halvings". This sentence is called an **invariant**. It's true before the first round, each round keeps it true, and when the loop stops it tells you what you've got.

@code py Add up the digits
Return the sum of the digits of a whole number that is 0 or more. 4072 gives 13. Use `%` and `//`, not `str`.

`n % 10` is the last digit, and `n // 10` is the number without it. The `def` line and `return` work as in the last lessons.
== starter
def digit_sum(n):
    total = 0
    return total
== solution
def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n = n // 10
    return total
== tests
check("4072", digit_sum(4072), 13)
check("a single digit", digit_sum(7), 7)
check("zero", digit_sum(0), 0)
check("ends in zeros", digit_sum(900), 9)
check("large", digit_sum(987654321), 45)
== wrong
def digit_sum(n):
    total = 0
    while n > 10:
        total += n % 10
        n = n // 10
    return total
== hint
Each round: add the last digit, then remove it.
== hint
Stop when no digits are left. What is `n` then?
== why
The invariant: `total` plus the digits still in `n` equals the answer. When `n` reaches 0 there are no digits left, so `total` is the answer. With `n > 10` the first digit is never added.
@end

@code py The next prime
A prime is a whole number above 1 that divides only by 1 and itself: 2, 3, 5, 7, 11. Return the first prime **bigger than** `n`.

You'll want one loop that tries candidates, and inside it one that looks for a divisor.
== starter
def next_prime(n):
    candidate = n + 1
    return candidate
== solution
def next_prime(n):
    candidate = n + 1
    while True:
        if candidate > 1:
            for d in range(2, candidate):
                if candidate % d == 0:
                    break
            else:
                return candidate
        candidate += 1
== tests
check("after 1", next_prime(1), 2)
check("after 2", next_prime(2), 3)
check("after 7 (not 7 itself)", next_prime(7), 11)
check("after 8 (9 is 3 times 3)", next_prime(8), 11)
check("after 24", next_prime(24), 29)
check("after 0", next_prime(0), 2)
== wrong
def next_prime(n):
    candidate = n + 1
    while True:
        for d in range(2, candidate):
            if candidate % d == 0:
                break
            else:
                return candidate
        candidate += 1
== wrong
def next_prime(n):
    candidate = n + 1
    while candidate % 2 == 0:
        candidate += 1
    return candidate
== hint
You don't know how many candidates you'll try, so the outer loop is a `while`. The possible divisors are known: 2 up to the candidate minus 1.
== hint
A candidate is prime if the divisor loop finishes **without** finding one. Which part of a loop runs in that case?
== hint
Put `else: return candidate` under the `for`, lined up with the word `for`, not with the `if`.
== why
The `else` belongs to the `for`, so it runs only after every divisor has failed. Indented under the `if` instead, it would declare a number prime after trying one divisor.
@end

@code py Guess the number in ten tries
Someone picks a number from 1 to 1000. You find it by calling `reply(guess)`, which answers `"low"` (your guess is too low), `"high"`, or `"yes"`. You call `reply` the way you call `print`, and it hands the answer back.

Return the number. You get **at most 10** guesses, so counting up from 1 won't do. Think about what each answer lets you rule out.
== starter
def find(reply):
    low = 1
    high = 1000
    # low and high are the smallest and largest numbers still possible
    return low
== solution
def find(reply):
    low = 1
    high = 1000
    while True:
        guess = (low + high) // 2
        answer = reply(guess)
        if answer == "yes":
            return guess
        if answer == "low":
            low = guess + 1
        else:
            high = guess - 1
== tests
def play(secret):
    calls = 0
    def reply(guess):
        nonlocal calls
        calls += 1
        if calls > 10:
            raise RuntimeError("more than 10 guesses")
        return "yes" if guess == secret else "low" if guess < secret else "high"
    return find(reply)
check("finds 500", play(500), 500)
check("finds 1", play(1), 1)
check("finds 1000", play(1000), 1000)
check("finds 737", play(737), 737)
check("finds every number", sum(play(s) == s for s in range(1, 1001)), 1000)
== wrong
def find(reply):
    for guess in range(1, 1001):
        if reply(guess) == "yes":
            return guess
== wrong
def find(reply):
    low = 1
    high = 1000
    while low < high:
        guess = (low + high) // 2
        answer = reply(guess)
        if answer == "low":
            low = guess
        else:
            high = guess
    return low
== hint
Guess in the middle. If the answer is `"low"`, which numbers are now impossible?
== hint
After `"low"`, the smallest possible number is `guess + 1`. After `"high"`, the largest possible is `guess - 1`. Include that `1`, or the range can stop shrinking.
== hint
The middle is `(low + high) // 2`. Loop until the answer is `"yes"`.
== why
The invariant is: the secret is between `low` and `high`. Each wrong guess removes the guess and everything on one side of it, so at least half of the range goes. 1000 halves away to nothing in 10 rounds. Without the `+ 1` and `- 1`, a range of two numbers can guess the same one for ever.
@end

@deep A loop nobody has proved ends
Take a whole number. If it's even, halve it. Otherwise triple it and add 1. Repeat until you reach 1.

```py
n = 6
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    print(n)          # 3 10 5 16 8 4 2 1
```

It has reached 1 for every starting number anyone has tried, and yet no one has proved that it always will. It's known as the Collatz conjecture. So "will this loop end?" can be a hard question, and it's worth writing loops where the answer is plain.
@end

@ask
? My program seems frozen. What now?
Press Stop. Then answer the three questions about your loop: what the condition reads, whether each round changes it, and whether it can jump past the stopping point.
? How do I break out of two loops at once?
`break` leaves only one. Put both loops in a function and `return`, which leaves everything.
? Is `while True` bad style?
No, when the block has a clear `break` or `return`. It's often easier to read than a condition that needs a made-up starting value.
@end

@card When is a <code>while</code> condition tested? :: Before every round, and only then. If it starts false, the block runs zero times.
@card What does <code>continue</code> risk in a <code>while</code> loop? :: Skipping the line that updates the condition, so the loop never ends.
@card When does a loop's <code>else</code> block run? :: When the loop ends without <code>break</code>.
@card <code>for</code> or <code>while</code>? :: <code>for</code> when you know the items, <code>while</code> when you only know when to stop.
