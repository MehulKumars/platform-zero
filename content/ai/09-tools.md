---
title: Tools and agents
goal: Let a model act through your code, inside a loop you control.
min: 16
needs: ai/prompting
---
A model can only write text. For it to look up an order, you describe your functions, it answers "please call `get_order` with id 7", **your code** runs that and sends back the result. Do that in a loop and you have an **agent**.

@order py Put the agent loop in order.
== lines
messages = ["user: where is order 7?"]
messages.append("model: call get_order(7)")
result = {"7": "out for delivery"}["7"]
messages.append(f"tool: {result}")
messages.append("model: It's out for delivery.")
print(len(messages), messages[-1])
== extra
result = messages.pop()
== output
4 model: It's out for delivery.
== why
The model never runs anything itself. It asks, and your code decides. Every safety measure belongs in that gap.
@end

@code py Write the loop
`model(messages)` returns either `{"text": ...}` (finished) or `{"call": name, "args": {...}}`. Run the tool, add the call and its result, and carry on. Unknown tools and errors go back to the model as `"error: ..."`. After `limit` model calls, return `"I couldn't finish this."`.
== starter
def run(model, tools, question, limit=5):
    messages = [{"role": "user", "content": question}]
    reply = model(messages)
    return reply.get("text")
== solution
def run(model, tools, question, limit=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(limit):
        reply = model(messages)
        if "call" not in reply:
            return reply["text"]
        name, args = reply["call"], reply.get("args", {})
        try:
            if name not in tools:
                raise KeyError(f"no tool called {name}; available: {', '.join(sorted(tools))}")
            result = str(tools[name](**args))
        except Exception as e:
            result = f"error: {e}"
        messages.append({"role": "assistant", "content": reply})
        messages.append({"role": "tool", "content": result})
    return "I couldn't finish this."
== tests
def play(*replies):
    seen = []; it = iter(replies)
    def model(messages): seen.append([m["content"] for m in messages]); return next(it)
    return model, seen
tools = {"get_order": lambda id: {"7": "out for delivery"}[id]}
m, seen = play({"call": "get_order", "args": {"id": "7"}}, {"text": "It's on its way."})
check("finishes", run(m, tools, "where is 7?"), "It's on its way.")
check("the model saw the result", seen[1][-1], "out for delivery")
m, seen = play({"call": "get_order", "args": {"id": "9"}}, {"text": "No such order."})
check("errors go back to the model", (run(m, tools, "q"), str(seen[1][-1]).startswith("error")), ("No such order.", True))
m, seen = play({"call": "delete_all"}, {"text": "ok"})
run(m, tools, "q"); check("an unknown tool names the real ones", "get_order" in seen[1][-1], True)
m, seen = play({"call": "get_order", "args": {"wrong": 1}}, {"text": "ok"})
check("wrong arguments don't crash", run(m, tools, "q"), "ok")
m, seen = play(*[{"call": "get_order", "args": {"id": "7"}}] * 9)
check("gives up", run(m, tools, "q", 3), "I couldn't finish this.")
check("after exactly three calls", len(seen), 3)
== hint
A `for` loop with a limit. Return as soon as there's text.
== hint
Put the tool call in a `try`, and turn any error into a message instead of crashing.
== why
A clear error message is a second chance: "no tool called X; available: …" is usually enough for the model to correct itself.
@end

@quiz Which tool description helps the model most?
- `search(q)`: "Searches." | Searches what? When should it be used?
+ `search_orders(customer_email, since)`: "Finds a customer's orders, newest first, at most 20. Use it before answering any question about an order. `since` is a date like 2026-01-31." | Right. What, when, limits, format. A tool description is a prompt.
- One tool `do(action, data)` for everything | Then it has to guess what's possible.

@end

@quiz An agent may send refunds. Where do you put the limit of ₹5,000?
- In the prompt: "Never refund more than ₹5,000" | A prompt is a request, and a cleverly worded message can talk it out of that.
+ In the tool's code, which refuses anything above it and asks a person | Right. What **must not** happen belongs in code. The prompt is for what **should** happen.

@end

@quiz When is an agent the wrong choice?
+ When the steps are always the same | Right. Then write ordinary code, and use the model only for the step that needs it. It's cheaper, faster and easier to test.
- When it needs more than one tool | That's what it's good at.

@end

@ask
? How does an agent remember things from last week?
It doesn't, unless you save them. Memory is a file or a table, plus tools to read and write it.
? What do I do when the conversation gets too long?
Shorten old tool results, summarise what's been done, or start a second agent with its own context for a subtask, which returns only its result.
? Do I need a framework?
You've just written the loop in 20 lines. Frameworks help with saving, tracing and parallel work. Know the loop before you hide it.
@end

@card Who runs the tool, the model or your code? :: Your code. The model only asks, and your code decides, so limits belong there.
@card Where do hard limits belong? :: In the tool's code, not in the prompt.
