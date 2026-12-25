---
title: Terminus: the interview itself
goal: Solve an unfamiliar problem out loud, in a way that shows how you think.
min: 75
capstone: yes
needs: dsa/dynamic-programming, dsa/graphs
---
Interviewers can't read minds. They score what they see and hear: do you ask, plan, test and recover? Code that appears without a word tells them little about how you got there, or what you'd do on a problem that goes wrong.

This lesson has no new algorithm. It puts the whole course into one sitting: a plan for the time, what to say at each point, and two full rounds.

@order py Put the steps of a strong interview in order. (It runs, so each step is a line of code.)
== lines
print("1 restate it and ask about edge cases")
print("2 work through a small example by hand")
print("3 say the brute force and its cost")
print("4 improve it, and explain why it is right")
print("5 write the code, talking as you go")
print("6 test it by hand, starting with edge cases")
== extra
print("start typing at once so no time is lost")
== output
1 restate it and ask about edge cases
2 work through a small example by hand
3 say the brute force and its cost
4 improve it, and explain why it is right
5 write the code, talking as you go
6 test it by hand, starting with edge cases
== why
The first four take 15 of your 45 minutes, and save more than that. Say the brute force even if it's obvious, because it's a safe place to return to.
@end

@rule A plan for 45 minutes
| Minutes | You do | You say |
|---|---|---|
| 0 to 5 | restate, ask about input, ties, empty input and **limits** | "How large can n be? Can values be negative?" |
| 5 to 10 | one small example by hand, then the brute force | "Trying every pair works and costs O(n²)." |
| 10 to 15 | find the waste, choose the better method | "I keep re-adding the same items. My invariant will be ..." |
| 15 to 30 | write the code | what each block is for |
| 30 to 38 | dry run, then edge cases | the values of your variables |
| 38 to 45 | follow-up questions | trade-offs |

The minutes are a guide to adjust. The order matters more: nothing gets optimised before something correct has been said.
@end

Limits decide the method, as in the first lesson. With n = 200, O(n³) is 8 million steps and fine. With n = 200,000, even O(n²) is out. Ask before you choose.

@chat The question is vague on purpose
*"Given a list of numbers, find the most frequent one."*
== goal
4
== script
[a] Interviewer: Given a list of numbers, find the most frequent one. Take your time.
> (start typing) counts = {} -> rush (-1) You may be right, but you haven't shown that you'd check.
> What should I return if two are equally frequent? And can the list be empty? -> ask (2) Two short questions, and both change the code.
> How many numbers? Are they sorted? Integers? Negative? Where do they come from? Who uses this? -> many (0) Asking is good. A flood of questions looks like stalling.
[ask] Interviewer: Good questions. On a tie, return the smallest. The list is never empty.
> Then I'll count with a dictionary, O(n), and pick by highest count, then smallest number. Shall I go on? -> plan (2) Plan, cost and a check-in, in one sentence.
> OK. (types for four minutes) -> silent (-1) They can't give you credit for thoughts they don't hear.
[many] Interviewer: Let's say plain integers, up to a million, in memory. On a tie, the smallest.
> Thanks. Counting in a dictionary is O(n). I'll go with that. -> plan (2) Back on track.
> And what about decimals? -> silent (-1) Time to commit.
[rush] Interviewer: What happens with a tie?
> Oh, good point. Which one do you want? -> ask (1) Taking a hint well is worth a lot.
> It won't come up. -> silent (-2) They've just told you that it will.
[plan] Interviewer: Sounds good. (You write it.) Are you done?
> Yes. -> done1 (0) Maybe. Did you check?
> Let me run through [2, 1, 2, 1] by hand. Counts are 2 and 2, so the smallest, 1. Good. -> done2 (2) You tested the tricky case without being asked.
[silent] Interviewer: ...Could you tell me what you're thinking?
END You might have solved it. But the interviewer has little to write down, and "hard to follow" is what they'll remember.
[done1] Interviewer: OK, let's move on.
END A pass, probably. Testing your own code unprompted is one of the cheapest ways to stand out.
[done2] Interviewer: Nice. Now what if the numbers arrive as a stream and don't fit in memory?
END You get the follow-up question. That's a good sign: they've ticked the first box and want to see how far you go.
== debrief
Ask the two or three questions that change your code. Say plan and cost before typing. Test an edge case before you're asked.
@end

## What a good answer sounds like

Here is one problem from start to near the end. Notice that the invariant and the cost are said **before** the code.

@walk text "The longest run of days with at most two different dishes"
== step
| row Said: restate
"So I have a list of dish names, one per day, and I want the length of the longest run of neighbouring days using at most two names. An empty list gives 0?" Yes. "How many days?" Up to 100,000.
== step
| row Said: restate | brute force
"The direct way checks every run and counts its names, at least O(n²). At 100,000 that's billions of steps."
== step
| ask: Which sentence should come next? :: what repeats, and the fact that lets you skip it | the name of a pattern, then silence while typing
| row Said: restate | brute force | the waste
"A run and the run one day longer share almost everything. And if a run already has three names, every longer run from the same start has them too. So I can use a sliding window."
== step
| row Said: restate | brute force | the waste | invariant and cost
"My invariant: after each step, the window is the longest one ending today with at most two names. Each day enters once and leaves at most once, so O(n) time, with O(1) extra space, since I count at most three names."
@end

"It's a sliding window" on its own is a guess. The sentence that earns credit is the reason: here, that adding days can never remove a name.

@quiz Which claim would hold up if the interviewer asked "why"?
+ "Two pointers work because moving the right end can only raise the sum, as all values are positive." | It names the fact about the data that the method depends on.
- "It says contiguous, so it's a sliding window." | A keyword suggests an idea to check. With negative numbers, contiguous sums don't behave like that.
- "I've seen this one, it uses a heap." | Memory isn't a reason, and a small change to the statement can break it.
- "DP should work, it's an optimisation problem." | Which state, and what is the choice? Without those it can't be checked.
@end

## Testing: run it by hand

After writing, don't reread the code and nod. Take a small input and write down each variable after each step. Here is a function for the best total of `k` neighbouring days, with a mistake in it.

@viz A dry run finds the slip
Compare `s` with the true sum of the window.
== code
def best_k(a, k):
    s = sum(a[:k])
    best = s
    for r in range(k, len(a)):
        s += a[r] - a[r - k + 1]
        best = max(best, s)
    return best
== draw
a, k = [4, 1, 3, 6, 2], 3
s = sum(a[:k]); best = s
show(2, array(a, name="a", window=(0, k - 1)), vars(s=s, true_sum=sum(a[:k]), best=best), note="The first window is right.", ask=("The window moves to positions 1 to 3. What should s become?", ["10", "13", "14"]))
for r in range(k, len(a)):
    s += a[r] - a[r - k + 1]
    best = max(best, s)
    true = sum(a[r - k + 1:r + 1])
    show(5, array(a, name="a", window=(r - k + 1, r), hi=r, bad=r - k + 1), vars(r=r, subtracted=a[r - k + 1], s=s, true_sum=true, best=best), note=f"`s` is {s} and the window really sums to {true}. The line subtracted position {r - k + 1}, which is **inside** the window. The one that left is position {r - k}.")
    break
@end

One step was enough, because you compared with a value worked out another way. Choose inputs that reach the edges: empty, one item, all equal, negatives, and a case where the answer sits at the very end.

@predict py With the slip left in, what comes out?
def best_k(a, k):
    s = sum(a[:k])
    best = s
    for r in range(k, len(a)):
        s += a[r] - a[r - k + 1]
        best = max(best, s)
    return best

print(best_k([9, 0, 0, 0], 1), best_k([1, 2, 3], 3))
== options
9 6
0 6
9 0
== output
9 6
== why
Both look right. With `k = 1` the wrong item is the new one, so `s` never changes, and the best is at the start. With `k = len(a)` the loop never runs. A test can pass without ever checking the broken line, so pick inputs where the answer comes **after** the first window.
@end

## When you're stuck

Say where you are, then try these in order.

1. Solve a smaller case by hand, and watch what you do.
2. Go back to the brute force. It's a correct answer, and it shows which line is slow.
3. Ask: **which structure would make that line fast?** "Find the smallest" suggests a heap, "have I seen it" a set, "sum of a range" prefix sums.
4. Sort the input, or work from the other end, and see what becomes true.

@open You're stuck, 15 minutes in, with 20 to go. Write down what you'd say out loud.
== model
"Let me step back. My current approach checks every split, which is exponential. I notice that the rest of the string after position 5 gets solved again and again, so I could store those answers. Before I rewrite it, let me check that on 'abcd'. If it works, it's O(n²) instead. Does that direction sound reasonable to you?"
== rubric
- Says where you are and what's wrong, instead of going quiet
- Names something you've noticed about the problem
- Falls back on a small example
- Invites a hint without asking for the answer
@end

@chat A hint arrives
*You're checking every pair of meetings for overlaps. n can be 100,000.*
== goal
3
== script
[a] Interviewer: Your pair check is correct. It won't be fast enough here. Any ideas?
> (keep typing the pair version) -> ignore (-2) They asked for something else, and you didn't answer.
> Let me think aloud: I compare meetings that are hours apart and can't overlap. Putting them in order of start would keep the near ones together. -> idea (2) You named the waste and a way to remove it.
> Is it a heap? -> guess (-1) A guess at a structure, with no reason attached.
[idea] Interviewer: Good. After sorting, what do you need to remember while you walk through them?
> The latest end so far: a meeting overlaps an earlier one exactly when it starts before that. -> done (2) The invariant, stated in one line.
> All the earlier meetings. -> all (0) That gives the quadratic walk again.
[all] Interviewer: That would be checking every pair again. Which single fact about them would do?
> The latest end among them, because a new meeting only has to start before one of them finishes. -> done (1) You recovered and gave the reason.
> I think a list is fine. -> ignore (-1) The hint went past you.
[guess] Interviewer: Maybe. Why would that help?
> I'm not sure yet. Let me draw three meetings on a line and see which comparisons matter. -> idea (1) Going back to a small case is the right move.
> It usually does for intervals. -> ignore (-1) "Usually" is not a reason.
[ignore] Interviewer: ...All right. We're nearly out of time.
END The hint was there to help you. Taking it well counts in your favour, and arguing past it doesn't.
[done] Interviewer: Exactly. Code it.
END Sorting, then one pass: O(n log n).
== debrief
Treat a hint as information. Repeat it in your own words, connect it to your example, then act on it.
@end

## Round one, medium

Set a timer for 20 minutes. Go through the whole plan aloud: questions, example, brute force, invariant, code, dry run. The function below receives a string `s` of lowercase letters and a list of known words.

@code py The sign with no spaces
A scanned sign has lost its spaces. Return the **fewest** known words that `s` can be split into, or -1 if it can't be done. Words may repeat.
== starter
def fewest_words(s, words):
    pass
== solution
def fewest_words(s, words):
    known = set(words)
    longest = max(map(len, known), default=0)
    INF = float("inf")
    best = [0] + [INF] * len(s)
    for end in range(1, len(s) + 1):
        for start in range(max(0, end - longest), end):
            if best[start] + 1 < best[end] and s[start:end] in known:
                best[end] = best[start] + 1
    return best[-1] if best[-1] != INF else -1
== tests
check("simple", fewest_words("redbus", ["red", "bus"]), 2)
check("prefer fewer", fewest_words("carpet", ["car", "pet", "carpet"]), 1)
check("greedy gets stuck", fewest_words("abcd", ["abc", "ab", "cd"]), 2)
check("impossible", fewest_words("abx", ["ab"]), -1)
check("empty string", fewest_words("", ["a"]), 0)
check("repeats", fewest_words("aaaa", ["a", "aa"]), 2)
check("long input finishes", fewest_words("a" * 1500 + "b", ["a", "aa", "aaa"]), -1)
== wrong
def fewest_words(s, words):
    n = i = 0
    while i < len(s):
        w = max((w for w in words if s.startswith(w, i)), key=len, default=None)
        if not w: return -1
        i += len(w); n += 1
    return n
== hint
"Fewest" plus "the same rest of the string comes back again and again". Which pattern?
== hint
State: `best[i]` is the fewest words for the first i letters. Choice: which word came last?
@end

Now compare your reasoning with this. The brute force tries each word at the front and recurses on the rest, and the same rest is solved again and again. So `best[end]`, the fewest words for the first `end` letters, is worth storing. It is correct because every split has a **last** word, `s[start:end]`, and what stands before it must itself be split as well as possible.

@viz The table for "abcd"
Words: abc, ab, cd.
== draw
s, words = "abcd", {"abc", "ab", "cd"}
best = [0] + [math.inf] * len(s)
def pic(**kw): return array(best, name="best[end]", **kw)
show(array(s), pic(ok=0), note="No letters need no words.")
for end in range(1, len(s) + 1):
    for start in range(end):
        if s[start:end] in words and best[start] + 1 < best[end]:
            best[end] = best[start] + 1
    extra = {"ask": ("best[3] is 1, from abc. What is best[4]?", ["2, from best[2] plus cd", "not possible, since abc leaves only d"])} if end == 3 else {}
    show(array(s, window=(0, end - 1)), pic(hi=end), note=f"`best[{end}]` = {'∞, no split ends here' if best[end] == math.inf else best[end]}.", **extra)
@end

## Round two, hard

Set 30 minutes. This one needs two ideas from the course together. If you stall, use the steps for being stuck, and open the hints one at a time.

@code py The quickest recovery
A stall records each day's gain or loss. Given that list and a `goal` of at least 1, return the length of the **shortest** run of neighbouring days whose total is at least `goal`, or -1. There can be 100,000 days.
== starter
def quickest(days, goal):
    pass
== solution
from collections import deque

def quickest(days, goal):
    total = [0]
    for x in days:
        total.append(total[-1] + x)
    starts = deque()
    best = len(days) + 1
    for end, t in enumerate(total):
        while starts and t - total[starts[0]] >= goal:
            best = min(best, end - starts.popleft())
        while starts and total[starts[-1]] >= t:
            starts.pop()
        starts.append(end)
    return best if best <= len(days) else -1
== tests
check("all gains", quickest([2, 3, 1, 4], 5), 2)
check("a loss in the way", quickest([3, -2, 5], 5), 1)
check("needs the loss inside", quickest([4, -1, 4], 7), 3)
check("never", quickest([1, -1, 1], 3), -1)
check("no days", quickest([], 1), -1)
check("later start is better", quickest([84, -37, 32, 40, 95], 167), 3)
check("long record finishes", quickest([1, -1] * 50000, 2), -1)
== wrong
def quickest(days, goal):
    left = total = 0
    best = len(days) + 1
    for right, x in enumerate(days):
        total += x
        while total >= goal and left <= right:
            best = min(best, right - left + 1)
            total -= days[left]
            left += 1
    return best if best <= len(days) else -1
== hint
A run's total is a difference of two prefix totals. Which pair of positions are you looking for?
== hint
For an end `j`, a start `i` with a larger or equal prefix total than a later start is never worth keeping. Why?
== hint
Keep possible starts in a deque with increasing prefix totals. Take from the front while the goal is reached.
== why
The sliding window fails because a loss means a longer run can have a smaller total, so shrinking can't be decided by the sum. Prefix totals turn the question into "the closest earlier total that is at least `goal` below this one". A start is dropped from the front once used, since any later end would give a longer run. A start is dropped from the back when a later one has no larger total, since the later one is shorter and at least as good. Each position enters and leaves once: O(n).
@end

@viz Starts waiting in the deque
days = [3, -2, 5], goal 5. The deque holds positions in the prefix totals.
== draw
from collections import deque
days, goal = [3, -2, 5], 5
total = [0]
for x in days: total.append(total[-1] + x)
starts, best = deque(), ""
def pic(**kw): return (array(total, name="prefix totals", **kw), queue([f"{i} (total {total[i]})" for i in starts], name="possible starts"), vars(best=best if best != "" else "none"))
for end, t in enumerate(total):
    while starts and t - total[starts[0]] >= goal:
        i = starts.popleft()
        best = end - i if best == "" else min(best, end - i)
        show(*pic(hi=end, ok=i), note=f"{t} - {total[i]} reaches the goal with {end - i} day{'s' if end - i > 1 else ''}. Position {i} can't do better later, so it leaves the front.")
    while starts and total[starts[-1]] >= t:
        i = starts[-1]
        show(*pic(hi=end, bad=i), note=f"Position {i} has total {total[i]}, not below {t}, and is earlier. It can never be the better start.")
        starts.pop()
    starts.append(end)
    extra = {"ask": ("The next prefix total is 1, and the start at position 1 has total 3. Will position 1 be kept?", ["no, the new one is later and lower", "yes, it was there first"])} if end == 1 else {}
    show(*pic(hi=end), note=f"Position {end} joins as a possible start.", **extra)
@end

@open Say out loud, in under a minute, why round two may drop a start from the back of the deque. Then write what you said.
== model
"Say a later start has a prefix total no larger than an earlier one. For any end after both, if the earlier start reaches the goal, the later one reaches it too, because subtracting a smaller total leaves at least as much. And the later one gives a shorter run. So the earlier one can never be the only best answer, and I can drop it."
== rubric
- Compares two particular starts, an earlier and a later one
- Argues for every future end, not only the current one
- Uses both facts: the later total is no larger, and the later run is shorter
- Ends with what the code may therefore do
@end

## The follow-ups

A follow-up changes one assumption. Say which part of your solution depended on it.

- **"The data arrives as a stream."** What must you keep? For the most frequent item, the counts, which grow with the number of distinct values. For the best `k` days, only the last `k`.
- **"It doesn't fit in memory."** Split by a hash of the key so that equal keys land in the same file, then solve each file and combine. Or accept an approximate answer and say what error you'd allow.
- **"Several threads call it."** Name the data they share and the steps that must not be interrupted. One lock around the whole update is a correct first answer.

@open The interviewer asks of "The quickest recovery": "Days now arrive one at a time, for ever. Report the shortest run so far." What changes?
== model
"The loop already reads prefix totals in order and never looks back except through the deque, so it works on a stream: keep the running total, a day counter, the best length, and the deque with each entry's position and total. The deque can grow without limit if totals keep rising slowly. But once I have a best of length L, a start L or more days old can't improve it, so I drop it from the front. That bounds the deque by the best length."
== rubric
- Says what the algorithm needs to remember
- Notices what can grow without limit
- Offers a bound and explains why it doesn't change the answer
- Stores positions and totals, since the full list is gone
@end

@open Score your round two, 0 to 2 on each line, and write the one thing to practise next.
== model
"Questions 2: I asked about negatives and the size. Brute force 1: I said it but not its cost. Invariant 0: I coded before saying why dropping from the back is safe. Testing 1: I ran the example but no empty list. Communication 2. Next: say the invariant in one sentence before typing, on the next three problems."
== rubric
- Asked about input, edges and limits before choosing
- Said a brute force and its cost
- Stated the invariant and the final cost
- Dry ran with real values, including an edge case
- Kept talking, and used hints
@end

@ask
? What if I've seen the question before?
Say so. They'll respect it and pick another. Pretending usually shows.
? How many problems should I solve before an interview?
There's no magic number. Being able to solve **one of each pattern from memory a week later** says more than a count. That's what the review schedule here is for.
? What about behavioural questions?
Prepare five true stories: a conflict, a failure, something you're proud of, a time you led, a time you learned fast. Tell each as situation, task, action, result, in two minutes.
@end

@card First three steps in a coding interview? :: Restate and ask about edge cases and limits, work a small example, say the brute force and its cost.
@card What do you say before writing the code? :: The method, the invariant that makes it correct, and its time and space cost.
@card Stuck on a slow line. What question helps? :: Which structure would make exactly that operation fast?
