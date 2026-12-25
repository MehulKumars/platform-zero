---
title: Loops that finish
goal: Run a bounded agent, and know when a fixed workflow is better.
min: 30
needs: ai/tools, ai/evals
---
You've run one tool round. Now picture a harder request: "The export has been failing since Tuesday, find out why." Nobody knows in advance how many lookups that takes. It might be two, or fifteen, and each depends on what the last one showed.

## Who decides the next step

There are two ways to arrange several model calls.

In a **workflow**, your code fixes the steps. The model does the work inside each step, and code decides what comes next.

In an **agent**, the model decides what to do next, again and again, looking at each tool result, until it says it's finished. Your code runs the loop and sets the limits.

@quiz Every night, a job must read each new invoice, pull out the total and date, check them against the order, and file the invoice. What should you build?
+ A workflow: ordinary code with a model call for the reading step | Right. The steps are the same every time. Code is cheaper, faster and easier to test for them.
- An agent with tools for reading, checking and filing | It would choose the steps afresh each time, and could skip the check. There's nothing here to choose.
- Several agents, one for each step, that talk to each other | That adds cost and places to fail to a job with a fixed order.
@end

## The common workflow shapes

| Shape | What happens | Use it when |
|---|---|---|
| Chain | one call's output feeds the next | the job splits into stages in a fixed order |
| Route | a first call picks which path to take | kinds of input need different handling |
| Parallel | several calls run at once, then results are combined | parts don't depend on each other, or you want several votes |
| Orchestrator and workers | one model splits the job, others do the parts | you can't list the parts before seeing the input |
| Generate and check | one call produces, another judges, and it loops | you have clear criteria and a second try helps |

They can be combined. Each step stays something you can test on its own.

@sort Which shape fits each job?
== buckets
Chain
Route
Parallel
Generate and check
== items
1 Write a product description, then translate the finished text | The second stage needs the first one's output.
2 Billing questions get one prompt and tools, bug reports get another | Pick the path first, then handle it.
3 Ask separately whether a post contains spam, abuse and personal data | Three independent questions, answered at the same time.
4 Write SQL, run it against test data, and send errors back until it passes | There's a clear check, and each failure says what to fix.
1 Pull the facts from a contract, then draft a summary from those facts only | A fixed order, with something you can inspect in the middle.
== why
In all of these you could draw the path before the input arrives. That's the sign that code can own it.
@end

@code py A router
`classify(text)` stands for a model call and returns a label. `handlers` maps labels to functions. Call the handler for the label, with the label's spaces and case cleaned up. For a label with no handler, call `handlers["other"]`. Return the handler's result.
== starter
def route(classify, handlers, text):
    return handlers[classify(text)](text)
== solution
def route(classify, handlers, text):
    label = classify(text).strip().lower()
    handler = handlers.get(label, handlers["other"])
    return handler(text)
== tests
handlers = {
    "billing": lambda t: "billing desk: " + t,
    "bug": lambda t: "bug tracker: " + t,
    "other": lambda t: "a person: " + t,
}
check("a known label", route(lambda t: "billing", handlers, "charged twice"), "billing desk: charged twice")
check("tidies the label", route(lambda t: " Bug\n", handlers, "crash"), "bug tracker: crash")
check("an invented label goes to other", route(lambda t: "complaint", handlers, "hmm"), "a person: hmm")
check("a whole sentence goes to other", route(lambda t: "I think it is billing", handlers, "x"), "a person: x")
== wrong
def route(classify, handlers, text):
    label = classify(text).strip().lower()
    for name, handler in handlers.items():
        if name in label:
            return handler(text)
    return handlers["other"](text)
== hint
`.strip().lower()` cleans the label.
== hint
`handlers.get(label, handlers["other"])` covers any label you didn't plan for.
== why
The model can return something you never listed, so a route needs a path for that. Searching for a name inside the reply looks forgiving, but "not billing" contains "billing".
@end

## Why not always an agent

An agent can handle what you didn't foresee. You pay for that with more calls, more delay, less predictable behaviour, and mistakes that build on each other: a wrong turn early is read back as fact later.

@walk text Ten steps that each succeed 95% of the time
Assume every step must succeed, and the steps don't affect each other.
== step
| one step = 0.95
| steps = 1
One step goes wrong one time in twenty.
== step
| steps = 2
| chance all succeed = 0.95 × 0.95 = 0.90
Both must succeed, so the chances multiply.
== step
| steps = 5
| chance all succeed = 0.77
Each step takes a share of what was left.
== step
| ask: And after ten steps? :: about 60% | about 95% | about 50%
| steps = 10
| chance all succeed = 0.60
Two runs in five hit at least one bad step. Real steps aren't fully independent, and an agent can notice and repair some errors, so treat this as a warning about length and not as a forecast.
@end

@predict py Each step succeeds 99% of the time. What do 10 and 50 steps give?
for steps in (10, 50):
    print(round(0.99 ** steps * 100))
== options
90\n61
99\n99
90\n50
== output
90
61
== why
Even at 99% a step, a run of 50 steps goes wrong somewhere about four times in ten. Shorter runs and checks along the way beat hoping for better steps.
@end

So use the simplest thing that does the job: one call, then a workflow, and an agent only when the number and order of steps can't be known in advance.

## The loop, with limits

An agent is the tool round from the last lesson in a `for` loop. Each pass calls the model. If the stop reason is `tool_use`, run the requested tools, append the results and go round again. Otherwise, stop.

@code py Write the loop
`model(messages)` returns `{"stop_reason": ..., "content": [blocks]}`. `run_tool(name, args)` runs a tool and may raise. Start with the user's question. While the stop reason is `"tool_use"`: append the assistant content, then one user message with a result for every `tool_use` block (errors with `"is_error": True`). On `"end_turn"`, return the text of the text blocks joined together. Any other stop reason returns `"stopped: <reason>"`. After `limit` model calls, return `"gave up"`.
== starter
def agent(model, run_tool, question, limit=5):
    messages = [{"role": "user", "content": question}]
    reply = model(messages)
    return reply["content"][0]["text"]
== solution
def agent(model, run_tool, question, limit=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(limit):
        reply = model(messages)
        if reply["stop_reason"] == "end_turn":
            return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        if reply["stop_reason"] != "tool_use":
            return f"stopped: {reply['stop_reason']}"
        results = []
        for block in reply["content"]:
            if block["type"] != "tool_use":
                continue
            result = {"type": "tool_result", "tool_use_id": block["id"]}
            try:
                result["content"] = str(run_tool(block["name"], block["input"]))
            except Exception as error:
                result["content"] = f"error: {error}"
                result["is_error"] = True
            results.append(result)
        messages.append({"role": "assistant", "content": reply["content"]})
        messages.append({"role": "user", "content": results})
    return "gave up"
== tests
def scripted(*replies):
    seen = []
    it = iter(replies)
    def model(messages):
        seen.append(list(messages))
        return next(it)
    return model, seen
def use(i, path):
    return {"type": "tool_use", "id": i, "name": "read", "input": {"path": path}}
def asks(*blocks):
    return {"stop_reason": "tool_use", "content": list(blocks)}
def says(text, reason="end_turn"):
    return {"stop_reason": reason, "content": [{"type": "text", "text": text}]}
def run_tool(name, args):
    return {"log": "disk full"}[args["path"]]
m, seen = scripted(asks(use("a", "log")), says("The disk is full."))
check("finishes with the answer", agent(m, run_tool, "why?"), "The disk is full.")
check("history has request then result", [x["role"] for x in seen[1]], ["user", "assistant", "user"])
check("the model sees the result", seen[1][2]["content"][0]["content"], "disk full")
m, seen = scripted(asks(use("a", "log"), use("b", "nope")), says("ok"))
agent(m, run_tool, "q")
check("answers every request, marking errors", [r.get("is_error", False) for r in seen[1][2]["content"]], [False, True])
m, seen = scripted(says("The answer is", "max_tokens"))
check("a cut-off reply isn't an answer", agent(m, run_tool, "q"), "stopped: max_tokens")
m, seen = scripted(*[asks(use(str(i), "log")) for i in range(9)])
check("gives up", agent(m, run_tool, "q", 3), "gave up")
check("after exactly three model calls", len(seen), 3)
== wrong
def agent(model, run_tool, question, limit=5):
    messages = [{"role": "user", "content": question}]
    while True:
        reply = model(messages)
        if reply["stop_reason"] != "tool_use":
            return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        messages.append({"role": "assistant", "content": reply["content"]})
        results = [{"type": "tool_result", "tool_use_id": b["id"], "content": str(run_tool(b["name"], b["input"]))} for b in reply["content"] if b["type"] == "tool_use"]
        messages.append({"role": "user", "content": results})
== hint
`for _ in range(limit):` is the whole bound on model calls. Return from inside the loop when it's finished.
== hint
Handle `end_turn` first, then any reason that isn't `tool_use`, and only then run tools.
== why
The `while True` version runs for as long as the model keeps asking, and each pass costs money. It also hands a truncated reply to the user as if it were complete.
@end

## More than a turn limit

A turn limit stops a run eventually. Real agents also limit **time** and **money**, and watch for **repeats**: the same call with the same arguments, again and again, means the model is stuck and another turn won't help. When a run hits a limit or lacks something it needs, such as a password or a decision, it should stop and **say so**, with what it has found, so a person can take over.

@code py Should the run go on?
`history` is a list of `(tool_name, args, cost)` for the calls made so far, where `args` is a dict and cost is in rupees. Return `"repeat"` if the last three calls have the same name and the same args, else `"budget"` if the total cost is at least `budget`, else `"time"` if `seconds >= max_seconds`, else `None`.
== starter
def stop_reason(history, seconds, budget=50, max_seconds=120):
    return None
== solution
def stop_reason(history, seconds, budget=50, max_seconds=120):
    last = [(name, args) for name, args, _ in history[-3:]]
    if len(last) == 3 and last[0] == last[1] == last[2]:
        return "repeat"
    if sum(cost for _, _, cost in history) >= budget:
        return "budget"
    if seconds >= max_seconds:
        return "time"
    return None
== tests
def call(path, cost=1):
    return ("read", {"path": path}, cost)
check("nothing yet", stop_reason([], 0), None)
check("three identical calls", stop_reason([call("a")] * 3, 5), "repeat")
check("two are allowed", stop_reason([call("a")] * 2, 5), None)
check("same tool, new arguments", stop_reason([call("a"), call("b"), call("c")], 5), None)
check("an old repeat doesn't count", stop_reason([call("a")] * 3 + [call("b")], 5), None)
check("cost can differ and still be a repeat", stop_reason([call("a", 1), call("a", 2), call("a", 3)], 5), "repeat")
check("money", stop_reason([call("a", 30), call("b", 20)], 5), "budget")
check("time", stop_reason([call("a")], 120), "time")
== wrong
def stop_reason(history, seconds, budget=50, max_seconds=120):
    names = [name for name, _, _ in history[-3:]]
    if len(names) == 3 and len(set(names)) == 1:
        return "repeat"
    if sum(cost for _, _, cost in history) >= budget:
        return "budget"
    return "time" if seconds >= max_seconds else None
== hint
`history[-3:]` is the last three calls, or fewer if there aren't three.
== hint
Compare name and args together, and leave the cost out.
== why
Reading three different files is normal work, so the tool's name alone isn't a repeat. This catches only the plainest loop: an agent can also go back and forth between two calls, and the turn limit is what catches the rest.
@end

A long run can also die halfway: a crash, a deploy, a limit. Save a **checkpoint** after each step (the messages so far, or notes on what's done), so a new run can resume without repeating work. Repeating a write is where the idempotency keys from the last lesson earn their place.

## Done means checked

"I fixed the export" is a claim. Check the **end state** with code: run the export, count the rows, run the tests. If the check fails, give the failure back to the agent or hand it to a person.

@quiz A coding agent replies: "All tests pass now." What should your program do?
- Report success, since it has the tool output in front of it | It may have misread the output, run only some tests, or changed a test so that it passes.
+ Run the tests itself and look at which files changed | Right. Your check doesn't depend on what the agent says, and the file list shows whether a test was edited.
- Ask the agent "are you sure?" | That gets another sentence from the same source, and no new evidence.
@end

## Sub-agents

An agent can hand a subtask to another agent with its **own context**: a fresh conversation that reads twenty files and returns five lines. The main conversation stays small.

It isn't free. Anthropic reported that in its own data, agents used about 4 times the tokens of a chat, and systems of several agents about 15 times. They suit parts that are independent, such as researching four suppliers. They suit poorly work where every part depends on the others' decisions, because each sub-agent sees only what you passed it.

Libraries called agent **frameworks** wrap this loop and add saving, tracing and handover. The loop underneath is the one you wrote. Know it first, so that when a run misbehaves you can ask what was sent, what came back and what stopped it.

@why Why freedom is rationed
Fixed code does the same thing every time, so you can test each path. A model that chooses its own path covers cases nobody listed, and gives up that predictability: cost and time vary by run, and one early mistake shapes everything after it. That trade is worth making when the path can't be written down beforehand. Limits and end-state checks win back some control in code, where it doesn't depend on the model behaving.
@end

@open Design the handling of a refund dispute: a customer says a parcel marked "delivered" never arrived. Your system can read the order, the courier's tracking and past disputes, ask the customer questions, and refund. Would you use a workflow or an agent, what are the limits, and how do you know it did its job?
== model
Mostly a workflow. The steps are known: fetch order and tracking, fetch past disputes, ask the customer a fixed set of questions, apply the refund rules in code. Model calls read the customer's free text and draft replies. An agent is justified only for the odd case, such as tracking that contradicts itself, and then with read-only tools.

The refund itself is not the model's decision: code checks the rules, anything above the limit or with earlier disputes waits for a person, the approval is bound to order and amount, and the call is idempotent. Limits on turns, time and cost, and a handover with the facts gathered when one is hit.

Done means the end state: either exactly one refund of the right amount exists, or a ticket with the evidence sits in a person's queue, and the customer was told which. Evals cover both, including cases where refusing is right.
== rubric
- Uses fixed steps where the path is known
- Keeps the refund rules and limits in code
- Sends risky cases to a person
- Bounds the run and says what happens at the bound
- Checks the outcome rather than the agent's message
@end

@ask
? Is a chatbot with one tool an agent?
People use the word loosely. What matters is whether the model chooses how many steps to take. If it does, you need the limits, whatever you call it.
? What turn limit should I pick?
Look at the records of runs that succeeded and set the limit somewhat above what they need. Revisit it when tasks change.
? Should the agent plan first?
For long tasks, a written plan helps you review it before anything happens, and helps the agent stay on course. Short tasks don't need one.
@end

@card Workflow or agent? :: Workflow when your code can fix the steps. Agent when the model must choose them as it goes.
@card What bounds an agent run? :: Limits on turns, time and money, repeat detection, and stopping to ask when blocked.
@card How do you know an agent finished its task? :: Check the end state yourself. Its message is a claim.
