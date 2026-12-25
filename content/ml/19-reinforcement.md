---
title: Learning from rewards
goal: Explain the reinforcement loop and train a tiny agent with a table.
min: 30
needs: ml/gradient-descent
---
A warehouse robot has to get from the door to a shelf. You can't give it labelled examples, because nobody knows the best move from every square on every day. You can tell it when it arrived, and you can charge it for bumping into things.

**Reinforcement learning** learns from that kind of signal. The words are few:

- The **agent** is the thing that decides.
- The **state** is the situation it's in, here the square it stands on.
- An **action** is something it can do, such as move left or right.
- A **reward** is a number it receives after acting. It can be 0 or negative.
- A **policy** is the agent's rule for which action to take in each state.

The loop is always the same. The agent sees a state, picks an action, and gets back a reward and a new state. One run from start to finish is an **episode**, and the state where it ends is **terminal**.

## Counting rewards that come later

A good action often pays nothing now. So the agent tries to make the **return** large: all the rewards from now to the end, with later ones counted for less. A number called the **discount**, written \( \gamma \) (gamma), between 0 and 1, says how much less.

```math
\text{return} = r_1 + \gamma r_2 + \gamma^2 r_3 + \dots
```

Here \( r_1 \) is the next reward, \( r_2 \) the one after, and so on. With \( \gamma = 0.9 \), a reward of 10 is worth 10 now, 9 one step later and 8.1 two steps later. A smaller gamma makes an agent that cares mostly about what happens soon, and a gamma below 1 also stops the sum from growing without end when an episode never finishes.

@predict py Which path has the larger return?
def give_back(rewards, gamma):
    total = 0
    for step, r in enumerate(rewards):
        total += gamma ** step * r
    return total

short = [4]
long = [0, 0, 10]

for gamma in [0.9, 0.5]:
    print(round(give_back(short, gamma), 2), round(give_back(long, gamma), 2))
== options
4.0 8.1\n4.0 2.5
4.0 10.0\n4.0 10.0
4.0 8.1\n4.0 5.0
== output
4.0 8.1
4.0 2.5
== why
The 10 arrives two steps late, so it's multiplied by gamma twice. At 0.9 that leaves 8.1, which beats 4. At 0.5 it leaves 2.5, which doesn't. The same world gives different best behaviour for different gammas.
@end

## Value: how good is it to be here

The **value** of a state, V(s), is the return you can expect from that state if you act well from there on. Take a corridor with three squares: A, then B, then the goal. Stepping into the goal pays 10, every other step pays 0, and gamma is 0.9.

From B, one step right earns 10 and the episode ends, so V(B) = 10. From A, one step right earns 0 and puts you in B, which is worth 10, one step later: V(A) = 0 + 0.9 × 10 = 9.

@rule The Bellman idea
The value of acting is the reward you get now, plus gamma times the value of where you land.

\( \text{value} = r + \gamma \times \text{value of the next state} \)

A terminal state has no future, so its value counts as 0: stepping into it is worth the reward and nothing more.
@end

@predict py A longer corridor: A, B, C, then the goal. What are the three values?
gamma = 0.5
value_c = 10
value_b = 0 + gamma * value_c
value_a = 0 + gamma * value_b
print(value_a, value_b, value_c)
== options
2.5 5.0 10
5.0 5.0 10
10 10 10
== output
2.5 5.0 10
== why
C is next to the goal, so it's worth the whole 10. Each square further back is one more step of waiting, so it's multiplied by gamma once more. You can work backwards from the end like this when you know the whole map.
@end

This ties each state's value to its neighbour's, so knowledge about the goal can spread backwards one step at a time.

The agent needs to choose actions, so it stores a number for each **pair** of state and action. **Q(s, a)** is the return to expect if you take action `a` in state `s` and act well afterwards. With a Q value for every action, choosing is reading a table: take the largest. The table is called a **Q table**.

## Q-learning

The agent doesn't know the table at the start, so it fills it with zeros and corrects one entry after every move. It has just taken action `a` in state `s`, received `r` and landed in `s2`.

@rule The Q-learning update
1. Work out the **target**: `r + gamma * (largest Q value in s2)`. If `s2` is terminal, the target is `r`.
2. Move the old entry part of the way to the target: `Q[s][a] += alpha * (target - Q[s][a])`.

`alpha` is the learning rate, between 0 and 1. It plays the part it played in gradient descent: how far to move on one piece of evidence.
@end

@walk text Two episodes in the corridor
The agent happens to move right both times. Gamma is 0.9 and alpha is 0.5. All entries start at 0.
== step
| Q(A, right) = 0
| Q(B, right) = 0
It knows nothing yet.
== step
Episode 1, first move: A to B, reward 0. The best entry in B is 0, so the target is 0 + 0.9 × 0 = 0. Nothing changes.
== step
| Q(B, right) = 5
| ask: In episode 2, what will Q(A, right) become? :: 2.25 | 4.5 | 9
Second move: B to goal, reward 10. The goal is terminal, so the target is 10. Halfway from 0 to 10 is 5.
== step
| Q(A, right) = 2.25
Episode 2, first move: A to B, reward 0. The best entry in B is now 5, so the target is 0 + 0.9 × 5 = 4.5. Halfway from 0 is 2.25.
== step
| Q(B, right) = 7.5
Second move: the target is 10 again. Halfway from 5 is 7.5.
== step
| Q(A, right) = 9
| Q(B, right) = 10
After many more episodes the entries settle at 9 and 10, the values worked out above.
@end

@code py One update
The table `q` maps a state to a list of values, one per action. Change it in place. `done` is true when `s2` is terminal.
== starter
def q_update(q, s, a, r, s2, done, alpha, gamma):
    pass
== solution
def q_update(q, s, a, r, s2, done, alpha, gamma):
    future = 0 if done else max(q[s2])
    target = r + gamma * future
    q[s][a] += alpha * (target - q[s][a])
== tests
q = {"A": [0, 0], "B": [0, 8]}
q_update(q, "A", 1, 0, "B", False, 0.5, 0.9)
check("passes value back from the next state", q["A"], [0, 3.6])
q = {"A": [6, 0], "B": [0, 0]}
q_update(q, "A", 0, 2, "B", False, 0.5, 0.9)
check("moves down when the target is lower", q["A"], [4.0, 0])
q = {"B": [0, 0], "goal": [50, 50]}
q_update(q, "B", 1, 10, "goal", True, 1.0, 0.9)
check("a terminal state has no future", q["B"], [0, 10.0])
== wrong
def q_update(q, s, a, r, s2, done, alpha, gamma):
    target = r + gamma * max(q[s2])
    q[s][a] += alpha * (target - q[s][a])
== wrong
def q_update(q, s, a, r, s2, done, alpha, gamma):
    future = 0 if done else max(q[s2])
    q[s][a] += alpha * (r + gamma * future)
== hint
Find the future part first: 0 if `done`, else `max(q[s2])`.
== hint
The update moves towards the target: add `alpha * (target - q[s][a])`.
== why
`target - q[s][a]` is how surprised the agent is. When the table is right, the surprise is 0 and nothing moves. Adding the target itself would make the numbers climb for ever.
@end

## Exploring

Suppose the agent always takes the action with the largest entry. The first action that ever pays something gets a positive entry, and the others stay at 0, so they're never tried again. A much better action can sit next to it unnoticed.

The usual fix is **epsilon-greedy**: with a small probability \( \varepsilon \) (epsilon), such as 0.1, take a random action, and otherwise take the best known one. Choosing what you know is **exploiting**, and trying something else is **exploring**.

The smallest test of this is a **bandit**: one state, several slot machine arms, each paying differently, and you don't know which pays most.

@code py A bandit that explores
`pays` lists what each arm gives. The agent keeps an estimate and a count per arm. Each round it picks an arm with epsilon-greedy, using `rng.random()` to decide whether to explore and `rng.randrange(n)` to pick a random arm. Return the counts. The estimate is the average reward seen from that arm.
== starter
import random

def bandit(pays, rounds, epsilon, rng):
    n = len(pays)
    estimate = [0.0] * n
    count = [0] * n
    for _ in range(rounds):
        arm = 0
        reward = pays[arm]
        count[arm] += 1
    return count
== solution
import random

def bandit(pays, rounds, epsilon, rng):
    n = len(pays)
    estimate = [0.0] * n
    count = [0] * n
    for _ in range(rounds):
        if rng.random() < epsilon:
            arm = rng.randrange(n)
        else:
            arm = estimate.index(max(estimate))
        reward = pays[arm]
        count[arm] += 1
        estimate[arm] += (reward - estimate[arm]) / count[arm]
    return count
== tests
import random
check("never exploring stays on the first arm that pays", bandit([0.2, 0.5, 0.9], 100, 0, random.Random(1)), [100, 0, 0])
c = bandit([0.2, 0.5, 0.9], 500, 0.1, random.Random(1))
check("plays every round once", sum(c), 500)
check("a little exploring finds the best arm", c[2] > 350, True)
c = bandit([0.2, 0.5, 0.9], 3000, 1, random.Random(2))
check("epsilon 1 is pure chance", min(c) > 800, True)
== wrong
import random
def bandit(pays, rounds, epsilon, rng):
    n = len(pays)
    estimate = [0.0] * n
    count = [0] * n
    for _ in range(rounds):
        if rng.random() < epsilon:
            arm = rng.randrange(n)
        else:
            arm = estimate.index(max(estimate))
        count[arm] += 1
        estimate[arm] += pays[arm]
    return count
== hint
If `rng.random() < epsilon`, explore. Otherwise take the arm whose estimate is largest.
== hint
You can update an average without keeping old rewards: `estimate[arm] += (reward - estimate[arm]) / count[arm]`.
== why
With epsilon 0 the agent can stay on a poor arm for ever and never learn that a better one was there. A running **total** instead of an average is wrong in another way: the most played arm looks best because it was played most.
@end

## A grid

Here is Q-learning on a small map. Each cell shows the largest Q value in that square. Watch the values spread out from the goal.

@viz Value flowing back from the goal
`G` pays 10, `X` costs 10, `#` is a wall. Both `G` and `X` end the episode. The agent moves at random while learning.
== draw
import random
rows, cols = 3, 4
goal, pit, wall = (0, 3), (1, 3), (1, 1)
moves = [(-1, 0), (1, 0), (0, -1), (0, 1)]
q = {(r, c): [0.0] * 4 for r in range(rows) for c in range(cols)}
def step(s, a):
    n = (s[0] + moves[a][0], s[1] + moves[a][1])
    if not (0 <= n[0] < rows and 0 <= n[1] < cols) or n == wall: n = s
    return n, (10 if n == goal else -10 if n == pit else 0), n in (goal, pit)
def pic():
    cells = [["G" if (r, c) == goal else "X" if (r, c) == pit else "#" if (r, c) == wall else round(max(q[(r, c)]), 1) for c in range(cols)] for r in range(rows)]
    return grid(cells, ok=[goal], bad=[pit], dim=[wall], hi=(2, 0))
show(pic(), note="The agent starts at the lower left. Every entry is 0.")
episodes = 0
for stop, note in [(3, "After 3 episodes only two squares near G know anything."), (10, "After 10, the value of the goal has reached every square."), (30, "After 30 the numbers have grown, and most are smaller the further they are from G."), (300, "After 300 the numbers have settled: 10 next to G, then 9, 8.1 and so on, each step multiplied by 0.9. From any square, move to the neighbour with the largest number.")]:
    while episodes < stop:
        s, done = (2, 0), False
        while not done:
            a = random.randrange(4)
            s2, r, done = step(s, a)
            q[s][a] += 0.5 * (r + (0 if done else 0.9 * max(q[s2])) - q[s][a])
            s = s2
        episodes += 1
    show(pic(), vars(episodes=episodes), note=note)
@end

The agent moved at random the whole time, yet the table describes the **best** behaviour. That's because the target uses the largest value in the next square, whatever the agent then does there. In a big world random moves would rarely reach the goal, so epsilon-greedy is the usual choice, often with epsilon shrinking over time.

@code py Learn the corridor
Squares 0 to 4 in a row. Action 0 moves left (staying put at square 0), action 1 moves right. Entering square 4 pays 10 and ends the episode. Train for the given number of episodes, each starting at square 0, with epsilon-greedy. When the two entries are equal, pick at random. Return the table as a list of 5 pairs.
== starter
import random

def train(episodes, alpha, gamma, epsilon, rng):
    q = [[0.0, 0.0] for _ in range(5)]
    return q
== solution
import random

def train(episodes, alpha, gamma, epsilon, rng):
    q = [[0.0, 0.0] for _ in range(5)]
    for _ in range(episodes):
        s = 0
        while s != 4:
            if rng.random() < epsilon or q[s][0] == q[s][1]:
                a = rng.randrange(2)
            else:
                a = 0 if q[s][0] > q[s][1] else 1
            s2 = max(0, s - 1) if a == 0 else s + 1
            r = 10 if s2 == 4 else 0
            future = 0 if s2 == 4 else max(q[s2])
            q[s][a] += alpha * (r + gamma * future - q[s][a])
            s = s2
    return q
== tests
import random
q = train(500, 0.5, 0.9, 0.2, random.Random(3))
check("values fall by gamma per step", [round(max(p), 2) for p in q[:4]], [7.29, 8.1, 9.0, 10.0])
check("right is better everywhere", [p[1] > p[0] for p in q[:4]], [True, True, True, True])
check("the goal row is never updated", q[4], [0.0, 0.0])
q = train(500, 0.5, 0.5, 0.2, random.Random(4))
check("uses the gamma it was given", round(max(q[0]), 2), 1.25)
q = train(1, 0.5, 0.9, 1.0, random.Random(5))
check("one episode teaches only the last step", [round(max(p), 2) for p in q[:3]], [0.0, 0.0, 0.0])
== wrong
import random
def train(episodes, alpha, gamma, epsilon, rng):
    q = [[0.0, 0.0] for _ in range(5)]
    for _ in range(episodes):
        s, path = 0, []
        while s != 4:
            a = rng.randrange(2)
            s2 = max(0, s - 1) if a == 0 else s + 1
            path.append((s, a, s2))
            s = s2
        for s, a, s2 in reversed(path):
            future = 0 if s2 == 4 else max(q[s2])
            q[s][a] += alpha * ((10 if s2 == 4 else 0) + gamma * future - q[s][a])
    return q
== hint
An outer loop over episodes, an inner `while s != 4`.
== hint
The new square is `max(0, s - 1)` for left and `s + 1` for right. Work out `r` from the new square.
== hint
Use the update rule from before, with `future = 0` when the new square is 4.
== why
After one episode only the square next to the goal has learned anything, because it's the only one that has seen a non-zero target. Each later episode carries the news at least one square further back. That's why long tasks with a single reward at the end are slow to learn.
@end

A table needs a row for every state. Chess or a camera image has far too many, so there a neural network takes the place of the table and estimates the values.

## Rewards are what you measure

No one tells the agent what you meant. It raises the number you gave it, by any route the world allows. Reward a cleaning robot for dirt collected and it can learn to tip the dirt out and collect it again. This is often called **reward hacking**, and it gets more likely the harder the agent can search.

@open A support chatbot is rewarded for short conversations, since customers like quick answers. Say what it might learn, and propose a better signal and one check.
== model
It can get short chats by giving up early: saying "please email us", giving a shallow answer, or being unpleasant enough that people leave. All score well and help nobody. A better signal is whether the problem got solved: no repeat contact about it within a week, plus the customer saying it was solved, with length only as a small cost. I'd read a random sample of conversations regularly, especially the very short ones, and track complaints and escalations as separate numbers that the bot isn't rewarded on.
== rubric
- Names at least one concrete way to get short chats without helping
- Proposes a signal closer to what's wanted, such as resolution or repeat contact
- Includes a check that the reward doesn't see, such as reading samples
- Accepts that the new signal can be gamed too
@end

@quiz How does this differ from the supervised learning you did earlier?
- It's the same thing, with rewards used as labels | A label says what the right answer was. A reward only says how well your chosen action went, and nothing about the actions you didn't take.
+ Nobody gives the right action, and the agent's own choices decide what data it sees | It only learns about actions it tries, and a reward may arrive many steps after the move that earned it.
- It doesn't use any data | It uses experience it generates itself: states, actions and rewards.
@end

You'll meet this again with chat assistants. A language model is first trained to predict text. The method described in OpenAI's InstructGPT paper then shaped it in two further steps: training on example answers written by people, and reinforcement learning from people's rankings of the model's answers. The rankings were turned into a reward, which means the warning above applies to them too.

@why Why learn a table of values at all
The difficulty is that rewards come late. When the robot reaches the shelf, which of its forty moves deserve credit? Waiting for the end and praising every move on the route would praise the detours too.

The update passes credit back one step at a time, from each state to the one before, using only what happened in a single move. It needs no map of the world. The price is many episodes, since news travels slowly and every state and action has to be visited often.
@end

@ask
? Is reinforcement learning used much at work?
Less than supervised learning. It needs many trials, which suits simulators, games and some ordering or ranking systems. If you have labelled examples, use them.
? What if the world is random?
Then the same action gives different results, and a smaller alpha averages over them instead of chasing the latest one.
? Why not set gamma to 1?
For tasks that always end it can be fine. Then a slow route to the goal is worth as much as a fast one, so the agent has no reason to hurry.
@end

@card What is the Q-learning update? :: Move Q(s, a) a step of size alpha towards r + gamma × the largest Q in the next state. A terminal next state adds nothing.
@card Why must an agent explore? :: It only learns about actions it tries. Always taking the best known one can lock in a poor choice.
@card What is reward hacking? :: The agent raises the measured reward in a way you didn't intend.
