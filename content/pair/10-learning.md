---
title: Learn with it, not instead of it
goal: Use an assistant in a way that leaves you able to do the work yourself.
min: 25
---
Two students get the same exercise: find the most common word in a list. Priti asks the assistant for the answer, reads it, sees that it works and moves on. Marek writes a bad first try, asks why it gives the wrong word, and fixes it himself.

Both now have working code.

@quiz A week later, both get a similar exercise with no assistant. Who is more likely to manage it?
- Priti, because she saw a clean, correct solution | Seeing a good answer helps a little. Reading something and being able to produce it are different skills.
+ Marek, because he had to produce the code and repair his own mistake | Right. What you practise is what you get better at, and he practised writing and debugging.
- No difference, since both ended with working code | The code is the same. What happened in their heads isn't.
- Priti, because she finished sooner and could do more exercises | More exercises read this way are more reading practice.

@end

The catch is that reading a good solution **feels** like understanding. Each line makes sense as your eye passes over it. You only find the gap when the screen is empty and you have to choose the first line yourself.

@walk py The same task, asked two ways
== step
Priti writes: "Write a function that returns the most common word." She receives this.
```py
from collections import Counter

def most_common(words):
    return Counter(words).most_common(1)[0][0]
```
It's correct and short. To use it again, she needs to know `Counter` exists and what the two `[0]` do. She hasn't had to find out.
== step
Marek writes: "Don't give me code. I want to count words. What should I keep track of while I loop?" The answer: "For each word, how many times you've seen it so far. Which type maps a word to a number?"
== step
He writes this and runs it.
```py
def most_common(words):
    counts = {}
    for word in words:
        counts[word] = 1
    return max(counts, key=counts.get)
```
== step
| ask: What has gone wrong in Marek's loop? :: every count is set back to 1 | max cannot work on a dictionary | the loop skips repeated words
It returns the first word every time. He prints `counts` and sees that every number is 1.
== step
He changes one line to `counts[word] = counts.get(word, 0) + 1`. He now knows why the `0` is there, because he has seen what happens without it.
@end

@rule Using help while you're learning
1. **Try first**, even for five minutes. Write what you can, however rough.
2. **Ask for the smallest help that unblocks you**: a question back, then a hint, then the idea, then code.
3. **If you take code**, explain each line in your own words, change something and predict the result, then close it and write it again.
4. **Debug your own errors first.** Read the message, guess a cause, test the guess.
5. **Check yourself later without help.** If you can't do it then, you haven't learned it yet, and that's useful to know.
@end

Helpful questions to ask are "why this and not a loop?", "what else would work?" and "what input would break it?". They make you compare and predict.

Asking for explanations helps, and it isn't enough by itself. An explanation you only read fades like a solution you only read. Follow it by doing something the explanation didn't show.

@why Why struggling a little matters
You remember what you had to retrieve or work out, far more than what passed in front of you. An assistant is very good at removing that work, which is what you want when you're delivering and what you don't want when you're learning.

Two studies show the size of it. In a 2026 trial by Anthropic, 52 developers, mostly junior, used a library that was new to them. Those with an assistant scored 50% on a quiz afterwards against 67% for those without, and weren't significantly faster. Within the assistant group, people who asked about concepts or followed up to understand did better, though those groups were small.

In a study of nearly 1,000 school students practising maths (2025), ordinary chat access raised practice scores by 48% and lowered scores on a later exam without it by 17%. A version set up to give hints largely avoided the drop.
@end

Neither study says to stay away. Both say that **how** you ask changes what you keep.

When your goal is to ship something and you already know the material, handing it over is reasonable. You could write that date formatter, you've written ten. The thing to avoid is telling yourself you're learning while you're delegating.

@sort Which of these builds the skill, and which replaces it?
== buckets
Builds skill
Replaces it
== items
1 "Here's my loop. It skips the last item. Don't fix it, ask me a question that helps me see why." | You still do the finding and the fixing.
2 "Fix this error." followed by pasting the fix in | The error taught you nothing, and next time it looks new.
1 Predicting what a suggested function returns before you run it | A wrong prediction shows you exactly what you misunderstood.
2 Reading a generated solution and thinking "yes, that makes sense" | It feels like learning. Try writing it from nothing to find out.
1 Rewriting yesterday's solution today without looking | Retrieval, and an honest test.
2 Asking for a longer explanation each time you're stuck, then copying the code | More reading, and still no practice at producing it.
== why
The test is simple to state: after this, can you do more without help than before?
@end

@chat Stuck on recursion
You're learning, and your function to add up a nested list crashes. Choose what you say so that you end up able to do the next one alone.
== goal
6
== script
[a] Assistant: Happy to help. What would you like?
> Write the function for me. -> gave (-2) You'll have a working function and the same gap.
> Here's my code and the error. Don't give me the fix. Ask me something that helps me find it. -> question (3) You show your attempt and set the terms.
> Explain recursion. -> lecture (0) A general lecture, not tied to what you got wrong.
[gave] Assistant: Here's a complete solution with comments.
> Thanks, pasting it in. -> copied (-2) Nothing was practised.
> Wait. Take the code away and give me a hint about my version instead. -> question (2) You caught yourself, though you've now seen the answer.
[lecture] Assistant: Recursion is when a function calls itself. It needs a base case that stops, and a recursive case that moves towards it...
> Which of those two is missing in my code? Let me guess first: the base case. -> question (2) You tie the idea to your code and commit to a guess.
> Makes sense, now write it. -> copied (-1) Reading it made sense. You still haven't written it.
[question] Assistant: When your function meets an item that is itself a list, what does the line total += item try to do?
> It tries to add a list to a number. So there I need to call my function on the item, and add what it returns. -> solved (3) You said the idea in your own words before any code existed.
> I don't know. Just show me. -> copied (-1) One question short of getting it.
> Can you give me a smaller hint about what types are involved? -> smaller (1) Asking for a smaller step is a good move.
[smaller] Assistant: item can be two different kinds of thing. Which two, and can you add both to a number?
> A number or a list. Only the number adds. For a list I call the function again. -> solved (2) You got there.
> Still no idea, show me the code. -> copied (-1) You stop just before the step that would have taught you.
[solved] Assistant: That's it. Before you run it: what will an empty list return, and why?
> 0, because the loop never runs and total starts at 0. -> own (2) You predicted, so running it tests your understanding.
> I'll run it and see. -> fine (0) It works, and you skipped the chance to check your own model.
[copied] Assistant: Here you go.
END It runs. Tomorrow's version, counting items in nested lists, looks like a brand new problem.
[fine] Assistant: Looks right.
END You fixed your own bug. Predicting the edge case would have shown whether you know why it works.
[own] Assistant: Exactly. Now try counting the items in the same nested list, on your own.
END You found the fault, said the rule and predicted an edge case. The next exercise is yours.
== debrief
Three habits did it: showing your attempt, asking for a question or a hint instead of code, and saying what you expect before you run anything.
@end

@predict py You asked for code that gives every student an empty list of marks. Predict the output before running it.
marks = dict.fromkeys(["asha", "ben"], [])
marks["asha"].append(90)
print(marks["ben"])
== options
[]
[90]
error
== output
[90]
== why
It reads as "give each name an empty list". `fromkeys` puts **the same** list under every name, so a mark added for one shows up for all. If you had only read this line, you'd likely have nodded at it. A prediction turns a silent misunderstanding into a visible one.
== step
| row Names: asha | ben
One list is created, before `fromkeys` even starts: the `[]` is worked out once.
== step
| row Names: asha | ben
| row Lists: one shared list
Both keys point at it.
== step
| row Lists: [90]
`marks["asha"].append(90)` changes that one list, so `marks["ben"]` shows it too.
@end

## Change the requirement

The quickest way to find out whether you understood a solution is to change what it has to do. If you understood it, you know which line to touch.

@code py Rebuild it, with a twist
An assistant showed you this for finding the most common word:

`Counter(words).most_common(1)[0][0]`

Now write `top_words(words)` yourself, with a plain dictionary and no imports. The requirement has changed: ignore capitals, and if several words tie for first place, return **all** of them in alphabetical order. An empty list gives an empty list.
== starter
def top_words(words):
    return []
== solution
def top_words(words):
    counts = {}
    for word in words:
        key = word.lower()
        counts[key] = counts.get(key, 0) + 1
    if not counts:
        return []
    best = max(counts.values())
    return sorted(w for w, n in counts.items() if n == best)
== tests
check("one winner", top_words(["tea", "bun", "tea"]), ["tea"])
check("capitals don't matter", top_words(["Tea", "bun", "tea"]), ["tea"])
check("a tie gives all of them, in order", top_words(["jam", "bun", "jam", "bun", "tea"]), ["bun", "jam"])
check("every word once", top_words(["b", "a"]), ["a", "b"])
check("no words", top_words([]), [])
== wrong
def top_words(words):
    counts = {}
    for word in words:
        counts[word.lower()] = counts.get(word.lower(), 0) + 1
    if not counts:
        return []
    return [max(counts, key=counts.get)]
== hint
Two stages: first count every word, then decide which words to return.
== hint
`counts.get(key, 0) + 1` adds to a count that may not exist yet. Make the key lower case before you use it.
== hint
Find the highest count with `max(counts.values())`, then keep every word that has it.
== why
The shown line returns one word and can't express a tie. Changing the requirement forced you to know what the one-liner was doing: counting, then picking by count. That's what "I understand it" should mean.
@end

@open Explain it back. In your own words, to someone a week behind you: why did `dict.fromkeys(names, [])` give Ben the mark that was added for Asha, and how would you avoid it?
== model
"The `[]` is made once, before `fromkeys` runs, and every name is given that same list. So there's only one list with two labels on it. Adding through either name changes it. To give each name its own list, make a new one per name: `{name: [] for name in names}`. The `[]` is now run again for every name. You can check with `marks['asha'] is marks['ben']`, which should be False."
== rubric
- Says there is only one list, shared by all the keys
- Explains when the list is created
- Gives a fix and says why it works
- Offers a way to check
@end

If you can't write that paragraph, you've found the part to go back to. You can also give your explanation to an assistant and ask what's wrong or missing in it. Ask neutrally, and check what it says by running code.

@ask
? Should a beginner avoid assistants completely?
No. A patient answer to "why does this error happen?" at midnight is worth a lot. Keep the writing and the debugging for yourself, and use it for questions, hints and feedback on what you wrote.
? Trying first is slow. Is it worth it when I'm busy?
It depends what the task is for. If you need it done and know the material, delegate it. If it's the thing your job or course expects you to be able to do, the slow way is the learning, and skipping it only moves the cost to later.
? How do I know whether I've learned something?
Do it a few days later with the assistant closed, on a slightly different problem. Feeling that it's familiar doesn't count.
@end

@card While learning, what do you ask for before code? :: A question back, then a hint, then the idea. Code last.
@card You took code from an assistant. How do you make it yours? :: Explain each line, change something and predict the result, then write it again without looking.
@card Why is "I read it and it made sense" weak evidence? :: Following a solution and producing one are different skills. Only trying without help shows the second.
