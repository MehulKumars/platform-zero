---
title: The raffle drum
pattern: Design
level: 2
core: yes
lesson: dsa/design
sig: class Drum(); add(ticket:int)->bool; remove(ticket:int)->bool; draw(spin:int)->int
time: O(1)
space: O(n)
decoys: O(n), O(log n), O(n log n)
limits: up to 20,000 calls; ticket numbers and spins are from 0 to 1,000,000,000
---
A raffle drum holds numbered tickets in slots 0, 1, 2 and so on, with no gaps. `add` puts a ticket in the next slot, and returns false, changing nothing, if it's already inside. `remove` takes a ticket out and moves the ticket from the **last** slot into its place. It returns false if the ticket isn't there.

`draw(spin)` returns the ticket in slot `spin % count`, where `count` is the number of tickets, or -1 for an empty drum. It removes nothing. Every call must take O(1) on average.
== cases
["Drum"], ["add", 7], ["add", 3], ["add", 9], ["remove", 7], ["draw", 0], ["draw", 1], ["draw", 2] => [true, true, true, true, 9, 3, 9]
["Drum"], ["draw", 5], ["remove", 1], ["add", 1], ["add", 1] => [-1, false, true, false]
["Drum"] => []
["Drum"], ["add", 4], ["remove", 4], ["add", 4], ["draw", 8] => [true, true, true, 4]
["Drum"], ["add", 1], ["add", 2], ["add", 3], ["remove", 3], ["remove", 1], ["draw", 0], ["remove", 2], ["draw", 0] => [true, true, true, true, true, 2, true, -1]
["Drum"], ["add", 0], ["add", 5], ["add", 6], ["remove", 0], ["remove", 6], ["draw", 0], ["add", 0], ["draw", 1] => [true, true, true, true, true, 5, true, 0]
["Drum"], ["add", 1], ["add", 2], ["add", 3], ["remove", 1], ["add", 4], ["remove", 3], ["draw", 0], ["draw", 1] => [true, true, true, true, true, true, 4, 2]
== notes
Removing 7 from slot 0 brings 9, the last ticket, into slot 0. The drum is then 9, 3.
An empty drum draws -1, and a ticket can be added only once.
Nothing is called, so nothing is returned.
== hint
Drawing a slot by number is quick in a list. What makes removing from the middle of a list slow, and does the drum care about the order?
== hint
Removing the last item costs nothing extra. So fill the hole with the last ticket, and finding the hole is all that's left.
== hint
Keep the list of tickets and a dictionary from ticket to its slot. On removal, update the slot of the ticket that moved, then delete the removed one.
== solution
class Drum:
    def __init__(self):
        self.tickets = []
        self.slot = {}

    def add(self, ticket):
        if ticket in self.slot:
            return False
        self.slot[ticket] = len(self.tickets)
        self.tickets.append(ticket)
        return True

    def remove(self, ticket):
        if ticket not in self.slot:
            return False
        hole = self.slot[ticket]
        last = self.tickets.pop()
        if last != ticket:
            self.tickets[hole] = last
            self.slot[last] = hole
        del self.slot[ticket]
        return True

    def draw(self, spin):
        if not self.tickets:
            return -1
        return self.tickets[spin % len(self.tickets)]
== brute
class Drum:
    def __init__(self): self.t = []
    def add(self, x):
        if x in self.t: return False
        self.t.append(x); return True
    def remove(self, x):
        if x not in self.t: return False
        i = self.t.index(x); self.t[i] = self.t[-1]; self.t.pop(); return True
    def draw(self, s): return self.t[s % len(self.t)] if self.t else -1
== gen
def gen(rng, n):
    ops = [["Drum"]]
    for _ in range(n * 4):
        c = rng.choice(["add", "add", "remove", "draw"])
        ops.append([c, rng.randint(0, 20) if c == "draw" else rng.randint(0, 5)])
    return ops
def big(rng):
    return [["Drum"]] + [["add", k] for k in range(15000)] + [["remove", k] for k in range(14999, 10000, -1)]
== slow
class Drum:
    def __init__(self):
        self.tickets = []
    def find(self, ticket):
        for i in range(len(self.tickets)):
            if self.tickets[i] == ticket:
                return i
        return -1
    def add(self, ticket):
        if self.find(ticket) >= 0:
            return False
        self.tickets.append(ticket)
        return True
    def remove(self, ticket):
        i = self.find(ticket)
        if i < 0:
            return False
        self.tickets[i] = self.tickets[-1]
        self.tickets.pop()
        return True
    def draw(self, spin):
        return self.tickets[spin % len(self.tickets)] if self.tickets else -1
== wrong
class Drum:
    def __init__(self):
        self.tickets, self.slot = [], {}
    def add(self, ticket):
        if ticket in self.slot:
            return False
        self.slot[ticket] = len(self.tickets)
        self.tickets.append(ticket)
        return True
    def remove(self, ticket):
        if ticket not in self.slot:
            return False
        hole = self.slot.pop(ticket)
        last = self.tickets.pop()
        if hole < len(self.tickets):
            self.tickets[hole] = last
        return True
    def draw(self, spin):
        return self.tickets[spin % len(self.tickets)] if self.tickets else -1
== wrong
class Drum:
    def __init__(self):
        self.tickets, self.slot = [], {}
    def add(self, ticket):
        if ticket in self.slot:
            return False
        self.slot[ticket] = len(self.tickets)
        self.tickets.append(ticket)
        return True
    def remove(self, ticket):
        if ticket not in self.slot:
            return False
        hole = self.slot.pop(ticket)
        last = self.tickets.pop()
        self.tickets[hole] = last
        self.slot[last] = hole
        return True
    def draw(self, spin):
        return self.tickets[spin % len(self.tickets)] if self.tickets else -1
== approach
A plain list draws a slot instantly, but `add` has to search the whole list for a duplicate and `remove` has to search for the ticket. A set finds tickets instantly, but has no slot number to draw. Each does one half.

So keep both: a list of tickets for drawing, and a dictionary from ticket to slot for finding.

The remaining cost is the hole a removal leaves. Closing it by shifting every later ticket down moves many tickets and changes all their slots. The drum doesn't need any particular order, so move only the **last** ticket into the hole. One ticket moves, and one entry of the dictionary changes.

1. `add`: if the ticket is in the dictionary, refuse. Otherwise record its slot and append it.
2. `remove`: look up the hole, pop the last ticket, put it in the hole and record its new slot.
3. `draw`: index the list with `spin % count`.

This also keeps the draw fair: the slots are 0 to count − 1 with no gaps, so a random spin picks every ticket equally often (as long as the spin's range is far larger than the count).

Each call is a few list and dictionary steps, O(1) on average, and both structures hold one entry per ticket: O(n) space.
== pitfalls
Forgetting to update the moved ticket's slot. After adding 1, 2, 3 and removing 1, ticket 3 still claims slot 2, and removing 3 then writes outside the list.

Removing the ticket that is in the last slot. After popping it there's no hole, and writing it back raises an error: add 4, then remove 4.

Delete the removed ticket from the dictionary **after** updating the moved one. When they're the same ticket and you update last, it comes back to life.
== follow
The same number may be in the drum several times, and `draw` should weight it by its copies.
Keep every copy in its own slot, and map each number to a set of its slots. Removal takes any slot from the set, moves the last ticket there and updates that ticket's set, all in O(1) on average.
== follow
Tickets have different weights, such as 1 to 100 chances each.
Slots no longer work with one entry per ticket. Keep the weights in a Fenwick tree and find the slot where the running total passes the spin, which costs O(log n) per call.
== draw
tickets, slot = [], {}
def pic(line, note, hi=None, ask=None, bad=None):
    show(line, array(tickets, name="tickets", hi=hi, bad=bad), table(slot, name="slot"), note=note, ask=ask)
pic(3, "An empty drum: a list for drawing by slot, a dictionary for finding a ticket.")
for t in [7, 3, 9, 5]:
    slot[t] = len(tickets); tickets.append(t)
    pic(10, f"`add({t})`: it isn't in the dictionary, so it goes in slot {slot[t]}.", hi=slot[t])
pic(16, "`remove(3)`. The dictionary says it sits in slot 1, with no searching.", bad=slot[3], ask=("Which ticket will move into slot 1?", ["5, the last one", "9, the next one", "none"]))
hole = slot[3]; last = tickets.pop()
pic(17, f"Pop the last ticket, {last}. Removing from the end moves nothing else.", bad=hole)
tickets[hole] = last; slot[last] = hole
pic(19, f"Put {last} in the hole and record its new slot, {hole}.", hi=hole)
del slot[3]
pic(21, "Forget ticket 3. The slots are 0, 1, 2 again with no gap.")
pic(27, "`draw(7)`: 7 % 3 is 1, so slot 1 holds the winner, ticket 5.", hi=1, ask=("What would draw(3) return?", ["7", "5", "9"]))
hole = slot[9]; last = tickets.pop()
del slot[9]
pic(18, "`remove(9)`: 9 was in the last slot, so popping it is all there is to do. No ticket moves.")
