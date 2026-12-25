---
title: What it knows and what it sees
goal: Manage a conversation that has to fit inside a context window.
min: 30
needs: ai/tokens, ai/sampling
---
@quiz You tell a chat model on Monday: "Our office is closed on Fridays." On Thursday you open a new chat through the API and ask whether the office is open tomorrow. What can it go on?
- What you said on Monday, because it learns from every conversation | Using a model doesn't change it. Monday's sentence was part of Monday's requests and went nowhere else.
+ Only what it learned in training and what this request contains | Right. If the fact isn't in the request, the model doesn't have it.
- It can look up your earlier chat by itself | A plain API call has no store of old chats to search. Chat apps that seem to remember put saved notes into the request for you.
== why
Everything in this lesson follows from that answer.
@end

## Two places an answer can come from

A model's **weights** are the billions of numbers that decide its scores for the next token. **Training** is the process that set them. **Pretraining** adjusts them to predict the next token over a huge amount of text, and **post-training** then adjusts them so the model follows instructions and behaves like an assistant.

So a model has two kinds of knowledge:

| | In the weights | In the request |
|---|---|---|
| Comes from | training | what you send now |
| How current | stops at a **knowledge cutoff** date | as current as you make it |
| Your private data | not there | there if you put it there |
| Reliability | recalled from patterns, may be wrong | can be quoted and checked |

Anything after the cutoff, and anything about your company, has to arrive in the request.

## The model keeps nothing between requests

You reach a model over HTTP. Your program sends a **request** and gets a **response**. The request carries a list of **messages**, each with a **role** saying who it's from: `user` for the person or your program, `assistant` for the model. Standing instructions go in a separate **system** text.

The API is **stateless**: the server keeps no memory of your conversation between requests. For the model to see the earlier turns, you send them all again, every time.

@rule What goes into each request
1. The system text, again.
2. Every earlier message you want the model to know about, in order, `user` and `assistant` taking turns.
3. The new `user` message, last.
4. When a response comes back, append its `content` as an `assistant` message **unchanged**.
@end

The `content` of a response is a **list of blocks**. A `text` block holds words for the reader. Other blocks can hold the model's thinking or a request to use a tool, and the API expects those back the way it sent them.

@code py Carry the conversation yourself
`call(request)` stands in for the API: it takes `{"system": ..., "messages": [...]}` and returns `{"content": [blocks]}`. Make `send(text)` send the whole conversation, store the reply unchanged, and return the reply's text.
== starter
class Chat:
    def __init__(self, system, call):
        self.system = system
        self.call = call
        self.messages = []

    def send(self, text):
        message = {"role": "user", "content": text}
        reply = self.call({"system": self.system, "messages": [message]})
        return reply["content"][0]["text"]
== solution
class Chat:
    def __init__(self, system, call):
        self.system = system
        self.call = call
        self.messages = []

    def send(self, text):
        self.messages.append({"role": "user", "content": text})
        reply = self.call({"system": self.system, "messages": list(self.messages)})
        self.messages.append({"role": "assistant", "content": reply["content"]})
        return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
== tests
seen = []
def fake(request):
    seen.append(request)
    return {"content": [{"type": "thinking", "thinking": "", "signature": "s1"}, {"type": "text", "text": f"reply {len(seen)}"}]}
chat = Chat("Be brief.", fake)
check("returns the text, not the thinking", chat.send("one"), "reply 1")
chat.send("two")
check("sends the system text every time", [r["system"] for r in seen], ["Be brief.", "Be brief."])
check("sends the whole history", [m["role"] for m in seen[1]["messages"]], ["user", "assistant", "user"])
check("keeps every block of a reply", [b["type"] for b in seen[1]["messages"][1]["content"]], ["thinking", "text"])
check("a request stays as it was sent", len(seen[0]["messages"]), 1)
check("two turns make four messages", len(chat.messages), 4)
== hint
Three things happen around the call: add the user message, send everything, add the assistant message.
== hint
Store `reply["content"]`, the whole list. Build the string you return separately, from the blocks of type `text`.
== wrong
class Chat:
    def __init__(self, system, call):
        self.system = system
        self.call = call
        self.messages = []

    def send(self, text):
        self.messages.append({"role": "user", "content": text})
        reply = self.call({"system": self.system, "messages": list(self.messages)})
        answer = "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        self.messages.append({"role": "assistant", "content": answer})
        return answer
== wrong
class Chat:
    def __init__(self, system, call):
        self.system = system
        self.call = call
        self.messages = []

    def send(self, text):
        self.messages.append({"role": "user", "content": text})
        reply = self.call({"system": self.system, "messages": self.messages})
        self.messages.append({"role": "assistant", "content": reply["content"]})
        return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
== why
Storing only the text throws away blocks the next request may need. Handing over your own list, and not a copy, means the request you logged changes after you sent it, which makes a bug very hard to trace.
@end

@why Why the server keeps no state
If a server held your conversation in its memory, your next request would have to reach that same machine, and would be lost if it restarted. With everything in the request, any free server can answer it. The provider can add machines without moving conversations around, and you can edit, shorten or replay a history, since it's your data.

The price is that memory is your program's job, and you send the same early messages over and over. Providers soften the cost by **caching** repeated beginnings, which a later lesson covers.
@end

@walk text Four turns, counted
Say the system text is 200 tokens, each question 50 and each reply 150.
== step
| row turn 1 sends: system 200 | question 1
| input this turn = 250
| input so far = 250
The first request holds the system text and one question.
== step
| row turn 2 sends: system 200 | question 1 | reply 1 | question 2
| input this turn = 450
| input so far = 700
The first question goes again, and now the first reply is input too.
== step
| ask: How many input tokens does turn 3 send? :: 650 | 250 | 500
| row turn 3 sends: system 200 | question 1 | reply 1 | question 2 | reply 2 | question 3
| input this turn = 650
| input so far = 1350
Each turn adds the last reply and the new question, 200 tokens.
== step
| row turn 4 sends: system 200 | question 1 | reply 1 | question 2 | reply 2 | question 3 | reply 3 | question 4
| input this turn = 850
| input so far = 2200
You typed four questions, 200 tokens in all, and have paid for 2,200 input tokens.
@end

@predict py Now ten turns
system, question, reply = 200, 50, 150
history = 0
total = 0
for turn in range(10):
    history += question
    total += system + history
    history += reply
print(total)
== options
2500
11500
20500
== output
11500
== why
Turn 1 sends 250 and each later turn sends 200 more than the one before, so turn 10 sends 2,050. The ten add up to 11,500. Ten times as many turns as one would cost 2,500 if nothing were repeated: a long conversation grows much faster than its number of turns.
@end

## The window

The most tokens a model can handle in one go is its **context window**. The system text, all the messages, any tool descriptions and the reply being written have to fit in it together. A second, smaller limit caps the output alone.

In December 2026, Anthropic's current models list a window of 1 million tokens and at most 128,000 tokens of output. Other models and older ones differ, so look up yours. If the input alone is too long, the request is rejected. If the reply runs into the edge while being written, it stops with `model_context_window_exceeded`.

Inside the model, each token is worked out by looking back at the earlier tokens and weighing how much each one matters. That weighing is called **attention**. It's why a longer input takes more time and money, and servers save work by keeping intermediate results for tokens they've already processed, called the **KV cache**.

Fitting isn't the same as being used well. A 2023 study by Liu and others, *Lost in the Middle*, found that models answered best when the needed fact sat near the start or end of a long input, and much worse when it sat in the middle. Newer models have improved, but the habit stays: send what the task needs, and test with your own long inputs.

@quiz Your model has a huge window, and your support bot has a 600-page manual. A customer asks one question about returns. What's a good plan?
- Send all 600 pages with every question, since they fit | You'd pay for all of them on every turn, wait longer, and give the model far more places to pick up something irrelevant.
+ Find the pages about returns and send those with the question | Right. Less to read, lower cost, and an answer you can check against a few pages. Finding the right pages is what the retrieval lessons are about.
- Send the manual once, then ask later questions without it | The server keeps nothing. In the next request the manual is gone unless you send it again.
== why
The window is a ceiling. What to put under it is your decision.
@end

## When the history gets too long

You have three choices:

- **Drop** old turns. Cheap, and whatever they held is gone.
- **Summarise** them into a short note. Keeps the gist and loses detail.
- **Retrieve**: store the old material and fetch only the parts that matter for the current question.

Some providers can do the summarising on the server, which Anthropic calls **compaction** (in beta in December 2026).

A reply also needs room. If you allow 1,000 output tokens, the input has to be at most the window minus 1,000.

@code py Drop the oldest turns
`messages` alternates `user` and `assistant`, ending with the new `user` message. Return a new list without as many of the **oldest turns** as needed, so that the system text, the messages and `max_tokens` fit in `window`. A turn is a question **with** its reply, and the system text always stays. If even the newest message doesn't fit, raise `ValueError`.
== starter
def fit(system, messages, window, max_tokens, count):
    return messages
== solution
def fit(system, messages, window, max_tokens, count):
    kept = list(messages)
    def size():
        return count(system) + sum(count(m["content"]) for m in kept)
    while size() + max_tokens > window:
        if len(kept) == 1:
            raise ValueError("the newest message doesn't fit")
        del kept[:2]
    return kept
== tests
words = lambda t: len(t.split())
def msgs(*texts): return [{"role": "user" if i % 2 == 0 else "assistant", "content": t} for i, t in enumerate(texts)]
h = msgs("a b c d", "e f g h", "i j", "k l", "m n")
get = lambda out: [m["content"] for m in out]
check("everything fits", get(fit("s s", h, 100, 10, words)), get(h))
check("drops a whole turn", get(fit("s s", h, 20, 10, words)), ["i j", "k l", "m n"])
check("never starts with a reply", fit("s s", h, 24, 10, words)[0]["role"], "user")
check("leaves room for the reply", get(fit("s s", h, 20, 15, words)), ["m n"])
check("counts the system text", get(fit("s s s s s s", h, 20, 10, words)), ["m n"])
check("can't fit", raises(ValueError, fit, "s s", h, 11, 10, words), True)
check("your list isn't changed", len(h), 5)
== hint
What must be added up? The system text, every kept message, and the room for the reply.
== hint
Work on a copy. While it's too big, remove the first **two** messages with `del kept[:2]`.
== hint
If only one message is left and it's still too big, there's nothing more to drop.
== wrong
def fit(system, messages, window, max_tokens, count):
    kept = list(messages)
    while kept and count(system) + sum(count(m["content"]) for m in kept) + max_tokens > window:
        kept.pop(0)
    if not kept:
        raise ValueError("too big")
    return kept
== wrong
def fit(system, messages, window, max_tokens, count):
    kept = list(messages)
    while count(system) + sum(count(m["content"]) for m in kept) > window:
        if len(kept) == 1:
            raise ValueError("too big")
        del kept[:2]
    return kept
== why
Removing one message at a time can leave a reply whose question is gone, at the front of the list. Forgetting `max_tokens` gives a request that is accepted and then cut off partway through the answer.
@end

## Thinking costs output tokens

Many current models can **think** before they answer: they write out reasoning first, as more tokens. Those tokens are billed as output and count against `max_tokens`, even when you're shown none of the text. A small limit can be used up by thinking and stop before the first word of the answer.

A setting usually controls how much. Anthropic calls it **effort**, with levels from `low` to `max`. More effort helps on hard problems and costs time and money, so choose the level by testing on your task.

@spot py After a few turns, the API rejects this request or the model loses track of what it was doing. Which line is to blame?
== code
reply = call(system=SYSTEM, messages=messages)  ~~ sends the system text and the whole history, as it should
text = "".join(b["text"] for b in reply["content"] if b["type"] == "text")  ~~ fine for showing the reply to a person
print(text)  ~~ showing only the words is what the user wants
messages.append({"role": "assistant", "content": text})  #!!
messages.append({"role": "user", "content": input("> ")})  ~~ the new question goes last, which is right
== why
The history gets the text alone, so any `thinking` or `tool_use` blocks are lost. Append `reply["content"]` as it came. What you show a person and what you send back are two different things.
@end

@quiz A user corrects your assistant: "No, our fiscal year starts in April." It apologises and gets it right for the rest of the chat. Tomorrow, in a new chat, it says January again. Why?
- The model forgot because it was busy with other users | Other people's requests don't touch yours, and nothing about your correction was stored in the model.
+ The correction lived only in that conversation's messages, which the new request doesn't include | Right. If it should hold tomorrow, your program has to save it and put it in tomorrow's request.
- The correction needed to be said three times to stick | Repetition in a chat doesn't change the weights either.
@end

## A conversation that never outgrows its budget

Now combine dropping and summarising. The old turns are replaced by a running summary that travels in the system text, while your program keeps the full log for itself.

@code py Summarise what you drop
Here `call(system, messages)` returns the reply's content. Before each call, while the request is bigger than `budget` and there's more than one message, remove the oldest turn (two messages) and update `self.summary` with `summarise(old_summary, removed)`. Once there's a summary, `system_text()` adds it in `<summary>` tags. If it's still too big, raise `ValueError` without calling. `self.log` keeps every message ever.
== starter
def words(content):
    if isinstance(content, str):
        return len(content.split())
    return sum(len(b.get("text", "").split()) for b in content)

class Conversation:
    def __init__(self, system, call, summarise, budget):
        self.system, self.call, self.summarise, self.budget = system, call, summarise, budget
        self.summary = ""
        self.messages = []
        self.log = []

    def system_text(self):
        if not self.summary:
            return self.system
        return f"{self.system}\n<summary>{self.summary}</summary>"

    def size(self):
        return words(self.system_text()) + sum(words(m["content"]) for m in self.messages)

    def add(self, role, content):
        self.messages.append({"role": role, "content": content})
        self.log.append({"role": role, "content": content})

    def send(self, text):
        self.add("user", text)
        reply = self.call(self.system_text(), list(self.messages))
        self.add("assistant", reply)
        return reply
== solution
def words(content):
    if isinstance(content, str):
        return len(content.split())
    return sum(len(b.get("text", "").split()) for b in content)

class Conversation:
    def __init__(self, system, call, summarise, budget):
        self.system, self.call, self.summarise, self.budget = system, call, summarise, budget
        self.summary = ""
        self.messages = []
        self.log = []

    def system_text(self):
        if not self.summary:
            return self.system
        return f"{self.system}\n<summary>{self.summary}</summary>"

    def size(self):
        return words(self.system_text()) + sum(words(m["content"]) for m in self.messages)

    def add(self, role, content):
        self.messages.append({"role": role, "content": content})
        self.log.append({"role": role, "content": content})

    def send(self, text):
        self.add("user", text)
        while self.size() > self.budget and len(self.messages) > 1:
            removed = self.messages[:2]
            del self.messages[:2]
            self.summary = self.summarise(self.summary, removed)
        if self.size() > self.budget:
            raise ValueError("over budget")
        reply = self.call(self.system_text(), list(self.messages))
        self.add("assistant", reply)
        return reply
== tests
calls = []
def call(system, messages):
    calls.append((system, messages))
    return "ok then"
def summarise(old, removed):
    firsts = [m["content"].split()[0] for m in removed if m["role"] == "user"]
    return " ".join(old.split() + firsts)
c = Conversation("be kind", call, summarise, 12)
c.send("apple is red")
c.send("banana is yellow")
check("nothing is summarised while it fits", c.summary, "")
c.send("cherry is dark")
check("the oldest turn becomes a summary", c.summary, "apple")
check("the model is told the summary", calls[-1][0], "be kind\n<summary>apple</summary>")
check("the request starts with a question", calls[-1][1][0]["content"], "banana is yellow")
c.send("damson is purple")
check("the summary builds on itself", c.summary, "apple banana")
check("every request is within budget", all(words(s) + sum(words(m["content"]) for m in ms) <= 12 for s, ms in calls), True)
check("the log keeps everything", len(c.log), 8)
n = len(calls)
check("one huge message is refused", raises(ValueError, c.send, "x " * 30), True)
check("without calling the model", len(calls), n)
== hint
All the new code goes in `send`, between adding the user message and calling.
== hint
Use a `while` loop: one removed turn may not be enough. Take `self.messages[:2]`, delete them, then pass them to `summarise` with the old summary.
== hint
Check the size again after the loop. A summary adds words too, which `size()` already counts.
== wrong
def words(content):
    if isinstance(content, str):
        return len(content.split())
    return sum(len(b.get("text", "").split()) for b in content)

class Conversation:
    def __init__(self, system, call, summarise, budget):
        self.system, self.call, self.summarise, self.budget = system, call, summarise, budget
        self.summary = ""
        self.messages = []
        self.log = []

    def system_text(self):
        if not self.summary:
            return self.system
        return f"{self.system}\n<summary>{self.summary}</summary>"

    def size(self):
        return words(self.system_text()) + sum(words(m["content"]) for m in self.messages)

    def add(self, role, content):
        self.messages.append({"role": role, "content": content})
        self.log.append({"role": role, "content": content})

    def send(self, text):
        self.add("user", text)
        if self.size() > self.budget and len(self.messages) > 1:
            removed = self.messages[:2]
            del self.messages[:2]
            self.summary = self.summarise("", removed)
        reply = self.call(self.system_text(), list(self.messages))
        self.add("assistant", reply)
        return reply
== why
The summary has to be built from the **previous** summary as well as the removed turn, or each compaction forgets the one before. And the check needs to repeat: removing one turn and adding a summary doesn't promise you're under the line.
@end

@deep Real counting, caching and mid-conversation system text
Counting words was a stand-in. In real code, use the provider's token counter, and remember that each response reports the input and output tokens it used. Some newer models also keep earlier thinking blocks in context, where they count as input on later turns.

Removing text from the middle or start of a history changes the beginning of the next request, which spoils any cache of it. That's a reason to drop or summarise in large, rare steps, and not a little on every turn.

Some APIs also accept a `system` message partway through a conversation, for an instruction that starts to apply later.
@end

@ask
? Then how do chat apps remember things about me across chats?
The app saves notes or searches your old chats, and pastes what it finds into the request. The model reads it like any other input. You can build the same.
? Can't the model be trained on our corrections?
Fine-tuning changes weights using prepared examples. It's a separate, deliberate job, covered much later, and a poor way to store facts that change.
? Who counts as the user when my program calls the API?
Whoever wrote the turn. In an automated job your program writes the `user` messages, and the roles work the same way.
@end

@card Why must you send the whole history each time? :: The API is stateless. The server keeps nothing between requests, so the model sees only what this request holds.
@card What has to fit in the context window? :: System text, tool descriptions, all messages and the reply being generated, including thinking.
@card What do you append after a reply? :: An assistant message with the response's content blocks, unchanged.
@card Name three ways to handle a history that is too long. :: Drop old turns, summarise them, or store them and retrieve what's relevant.
