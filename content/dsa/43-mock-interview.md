---
title: Terminus: the interview itself
goal: Solve an unfamiliar problem out loud, in a way that shows how you think.
min: 22
capstone: yes
needs: dsa/dynamic-programming, dsa/graphs
---
Interviewers can't read minds. They score what they see: do you ask, plan, test and recover? Someone who explains clearly and finishes 90% often beats someone who finishes in silence.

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
The first four take 10 of your 45 minutes, and save more than that. Say the brute force even if it's obvious, because it's a safe place to return to.
@end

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

@code py Now for real: 20 minutes, out loud
Set a timer, and explain as if someone were listening. You're given a string of lowercase words without spaces, and a list of known words. Return the **fewest** known words it can be split into, or -1. Words may repeat.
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

@open You're stuck, 15 minutes in, with 20 to go. Write down what you'd say out loud.
== model
"Let me step back. My current approach checks every split, which is exponential. I notice that the rest of the string after position 5 gets solved again and again, so I could store those answers. Before I rewrite it, let me check that on 'abcd'. If it works, it's O(n²) instead. Does that direction sound reasonable to you?"
== rubric
- Says where you are and what's wrong, instead of going quiet
- Names something you've noticed about the problem
- Falls back on a small example
- Invites a hint without asking for the answer
@end

@ask
? What if I've seen the question before?
Say so. They'll respect it and pick another. Pretending usually shows.
? How many problems should I solve before an interview?
There's no magic number. Being able to solve **one of each pattern from memory a week later** says more than a count. That's what the review schedule here is for.
? What about behavioural questions?
Prepare five true stories: a conflict, a failure, something you're proud of, a time you led, a time you learned fast. Tell each as situation, task, action, result, in two minutes.
@end

@card First three steps in a coding interview? :: Restate and ask about edge cases, work a small example, say the brute force and its cost.
