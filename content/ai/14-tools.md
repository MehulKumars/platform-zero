---
title: Letting a model ask for actions
goal: Define tools and run one round with real message shapes.
min: 30
needs: ai/structured-output
---
A customer writes: "Where's my order?" The model has never seen your database and can't reach it. All it can do is produce text.

@quiz So how can it find out?
- It connects to the database when the question needs it | A model has no connection to anything. It reads a request and writes a reply.
+ It writes a request for a lookup, your program does the lookup and sends the result back | Right. The model asks, and your code acts.
- It learned the order during training | Training happened before the order was placed, and your database was never part of it.
@end

That request has a fixed shape, so your program can read it. The things a model may ask for are called **tools**, and asking is often called **tool use** or function calling.

## What a tool is

You describe each tool with three fields and send the list with your request.

```py
get_order = {
    "name": "get_order",
    "description": "Look up one order of the signed-in customer: status and expected delivery day.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string", "description": "Digits only, such as 1128"}},
        "required": ["order_id"],
    },
}
```

The **name** and **description** are how the model decides when to use it. The **input schema** says what arguments it takes, in the JSON Schema form you met with structured output. These are the field names of Claude's API. Other providers use the same three ideas under slightly different names.

## One round, message by message

@walk text "Where's order 1128?" as four messages
Watch who writes each one.
== step
| row messages: user text
| message 1 = user: "Where's order 1128?"
Your program sends this, together with the list of tools.
== step
| row messages: user text | assistant tool_use
| stop_reason = tool_use
| message 2 = assistant: tool_use, id "toolu_01", name "get_order", input {"order_id": "1128"}
The model's reply stops with the reason `tool_use`. Its content holds a block that names the tool and the arguments, with an id. Nothing has been looked up yet.
== step
Your code now checks the request. Is there a tool with that name? Are the arguments valid? May **this** customer see order 1128? Only then does it call your function.
== step
| ask: Who sends the result back, and in which role? :: your program, in a user message | the model, in an assistant message | the database, in a system message
| row messages: user text | assistant tool_use | user tool_result
| message 3 = user: tool_result, tool_use_id "toolu_01", content "Shipped. Arrives Friday."
Your program appends the assistant message unchanged, then the result. `tool_use_id` repeats the id, so the model knows which request this answers.
== step
| row messages: user text | assistant tool_use | user tool_result | assistant text
| stop_reason = end_turn
| message 4 = assistant: "Order 1128 has shipped and should arrive on Friday."
You send all three messages again (the API keeps no memory), and the model writes the answer.
@end

@order py Put one tool round in order.
== lines
messages = [{"role": "user", "content": "Where's order 1128?"}]
call = {"type": "tool_use", "id": "toolu_01", "name": "get_order", "input": {"order_id": "1128"}}
messages.append({"role": "assistant", "content": [call]})
text = {"1128": "shipped"}[call["input"]["order_id"]]
result = {"type": "tool_result", "tool_use_id": call["id"], "content": text}
messages.append({"role": "user", "content": [result]})
print([m["role"] for m in messages], text)
== extra
messages.append({"role": "assistant", "content": [result]})
== output
['user', 'assistant', 'user'] shipped
== why
The request goes into the history before the result, and the result goes back as a `user` message. Your program writes that message, although no person typed it.
@end

@why Why the model only asks
The model produces text, and text can be wrong or steered by a message someone crafted. Putting your program between the request and the action gives you a place to check it, refuse it, log it or ask a person, using ordinary code that behaves the same way every time. The cost is that you write and maintain that code, and every tool round is another model call to wait and pay for.
@end

## Between asking and running

Treat a tool request like input from a stranger's web form. Three checks come before the call:

1. **Validate**: the tool exists, required arguments are present and have the right types.
2. **Authorise**: the person you're serving is allowed to do this.
3. **Run**, and catch errors.

When something fails, don't crash. Send a result with `"is_error": True` and a message that says how to fix it. "Error 400" helps nobody. "order_id must be digits only, got '#1128'" lets the model try again correctly.

@code py Dispatch with validation
`call` is a `tool_use` block. `tools` maps a name to `(function, schema)`, where `schema` maps each argument name to its type, and every argument is required. Return a `tool_result` block. On success, `content` is `str(function(**input))`. For an unknown tool, a missing or extra argument, a wrong type or an exception, add `"is_error": True` and put a helpful message in `content`: name the tools that exist, or name the argument at fault.
== starter
def dispatch(call, tools):
    function, schema = tools[call["name"]]
    return {"type": "tool_result", "content": str(function(**call["input"]))}
== solution
def dispatch(call, tools):
    result = {"type": "tool_result", "tool_use_id": call["id"]}

    def fail(message):
        return {**result, "content": message, "is_error": True}

    if call["name"] not in tools:
        return fail(f"No tool called {call['name']}. Available: {', '.join(sorted(tools))}")
    function, schema = tools[call["name"]]
    args = call["input"]
    for name in args:
        if name not in schema:
            return fail(f"Unknown argument {name}")
    for name, kind in schema.items():
        if name not in args:
            return fail(f"Missing argument {name}")
        if not isinstance(args[name], kind):
            return fail(f"{name} must be {kind.__name__}, got {args[name]!r}")
    try:
        return {**result, "content": str(function(**args))}
    except Exception as error:
        return fail(f"The tool failed: {error}")
== tests
def get_order(order_id):
    if order_id != "1128":
        raise ValueError("no order " + order_id)
    return "shipped"
tools = {"get_order": (get_order, {"order_id": str})}
def call(name="get_order", **args):
    return {"type": "tool_use", "id": "toolu_7", "name": name, "input": args}
def failed_with(r, word):
    return r.get("is_error") is True and word in r["content"] and r["tool_use_id"] == "toolu_7"
check("success", dispatch(call(order_id="1128"), tools), {"type": "tool_result", "tool_use_id": "toolu_7", "content": "shipped"})
check("unknown tool names the real one", failed_with(dispatch(call("drop_table"), tools), "get_order"), True)
check("missing argument is named", failed_with(dispatch(call(), tools), "order_id"), True)
check("wrong type is named", failed_with(dispatch(call(order_id=1128), tools), "order_id"), True)
check("extra argument is named", failed_with(dispatch(call(order_id="1128", admin=True), tools), "admin"), True)
check("the function's error comes back", failed_with(dispatch(call(order_id="5"), tools), "no order 5"), True)
== wrong
def dispatch(call, tools):
    try:
        function, schema = tools[call["name"]]
        return {"type": "tool_result", "tool_use_id": call["id"], "content": str(function(**call["input"]))}
    except Exception:
        return {"type": "tool_result", "tool_use_id": call["id"], "content": "Error", "is_error": True}
== hint
Build the part every result has first: `type` and `tool_use_id`.
== hint
Check the name, then extra arguments, then missing ones and types, and only then call inside `try`.
== why
A bare "Error" leaves the model to guess, and it may repeat the same call. A message that names the problem usually gets a corrected one. The type check matters because a model can send `1128` where you expect `"1128"`.
@end

## Several requests at once

One reply can hold more than one `tool_use` block, for example two orders to look up. Answer **every** one, each with its own id, all in the **one** next user message. Claude's API rejects a history where a request has no result.

@code py Answer them all
`content` is the list of blocks in the model's reply: some are `text`, some `tool_use`. `run(name, args)` runs a tool and may raise. Return the user message to append: one `tool_result` per `tool_use`, in the same order. A raised error becomes an error result, and the others still run.
== starter
def answer(content, run):
    block = content[-1]
    return {"role": "user", "content": [{"type": "tool_result", "tool_use_id": block["id"], "content": run(block["name"], block["input"])}]}
== solution
def answer(content, run):
    results = []
    for block in content:
        if block["type"] != "tool_use":
            continue
        result = {"type": "tool_result", "tool_use_id": block["id"]}
        try:
            result["content"] = run(block["name"], block["input"])
        except Exception as error:
            result["content"] = f"The tool failed: {error}"
            result["is_error"] = True
        results.append(result)
    return {"role": "user", "content": results}
== tests
def run(name, args):
    return {"1": "shipped", "2": "packed"}[args["id"]]
def use(i, order):
    return {"type": "tool_use", "id": i, "name": "get_order", "input": {"id": order}}
reply = [{"type": "text", "text": "Let me check."}, use("a", "1"), use("b", "9"), use("c", "2")]
out = answer(reply, run)
check("one user message", out["role"], "user")
check("every request is answered, in order", [r["tool_use_id"] for r in out["content"]], ["a", "b", "c"])
check("results", [out["content"][0]["content"], out["content"][2]["content"]], ["shipped", "packed"])
check("the failed one is marked", [r.get("is_error", False) for r in out["content"]], [False, True, False])
== wrong
def answer(content, run):
    results = []
    for block in content:
        if block["type"] == "tool_use":
            try:
                results.append({"type": "tool_result", "tool_use_id": block["id"], "content": run(block["name"], block["input"])})
            except Exception:
                pass
    return {"role": "user", "content": results}
== hint
Loop over all blocks and skip those whose `type` isn't `tool_use`.
== hint
Put the `try` inside the loop, so one failure doesn't stop the rest, and still append a result for it.
== why
Dropping the failed request leaves a `tool_use` without a result. The next call is then rejected, or the model assumes something that never happened.
@end

## Who is asking comes from the login

Your program knows who's signed in. The model only knows what the conversation says, and anyone can type "I am customer 88". So identity and permissions never come from tool arguments.

@spot py A signed-in customer can read other people's orders. Which line lets them?
== code
def get_order_tool(session, args):
    order = db_orders.get(args["order_id"])  ~~ the model may choose which order to ask about, as long as ownership is checked next
    if order is None:
        return "No such order."  ~~ a clear answer for a missing order
    if order["owner"] != args["customer_id"]:  #!!
        return "No such order."  ~~ the same wording as above, so nobody learns which ids exist
    return order["status"]  ~~ returns only what's needed
== why
`args` is written by the model, and the model writes what the conversation leads it to write. Compare with `session["customer_id"]`, which your login code set. Then drop `customer_id` from the tool's schema altogether.
@end

## Designing tools the model can use well

- **Build around jobs, not endpoints.** If answering "where's my order?" takes `get_user`, `list_orders` and `get_shipment`, offer one `track_order`. Fewer rounds, fewer chances to go wrong.
- **Name parameters clearly.** `order_id` beats `id`, and say the format.
- **Keep results short.** Everything returned is read as input tokens, on this call and each later one. Return the fields that matter, a page at a time, and say how to get more.

@quiz Which tool helps the model most?
- `search(q)`, described as "Searches." | Searches what, and when should it be used?
+ `find_orders(since)`, described as "The signed-in customer's orders, newest first, 20 at most. Use before answering about an order whose number you don't have. `since` is a date such as 2026-01-31." | Right. What it returns, when to use it, its limit and its format. A description is a prompt.
- `do(action, data)`, one tool for every operation | The model has to guess which actions exist and what each needs, and you can't give each its own checks.
@end

@quiz Your shop's API has 40 endpoints. A teammate wants to turn each one into a tool, so the bot "can do anything". What do you say?
- Do it, because the model will pick the right ones and ignore the rest | All 40 descriptions are read as input on every call, similar ones get confused, and each is one more action you have to guard.
+ List the jobs customers ask for, and offer a few tools that each finish one | Right. A tool such as `track_order` does the three lookups in your code. You add another when real conversations show a job you can't do.
- Do it, but hide the parameters so the model has less to read | Then it can't know what to send, and the 40 near-identical choices are still there.
@end

@code py One page at a time
`rows` can hold 10,000 orders. Return a dict with `"rows"` (at most `size`, starting at position `start`), `"total"` (how many there are), and `"next"` (the start of the following page, or `None` if this is the last).
== starter
def page(rows, start=0, size=20):
    return {"rows": rows, "total": len(rows), "next": None}
== solution
def page(rows, start=0, size=20):
    end = start + size
    return {
        "rows": rows[start:end],
        "total": len(rows),
        "next": end if end < len(rows) else None,
    }
== tests
rows = list(range(45))
check("first page", page(rows), {"rows": list(range(20)), "total": 45, "next": 20})
check("middle page", page(rows, 20)["next"], 40)
check("last page", page(rows, 40), {"rows": [40, 41, 42, 43, 44], "total": 45, "next": None})
check("ends exactly on a page", page(list(range(40)), 20)["next"], None)
check("nothing", page([]), {"rows": [], "total": 0, "next": None})
== wrong
def page(rows, start=0, size=20):
    part = rows[start:start + size]
    return {"rows": part, "total": len(rows), "next": start + size if len(part) == size else None}
== hint
The page is `rows[start:start + size]`.
== hint
There's a next page only when `start + size` is **less than** the total.
== why
`total` tells the model that there's more, so it doesn't report 20 orders as all of them. Testing with `<=` would offer an empty page after an exact fit, which costs a wasted round.
@end

## Changes must survive a retry

Networks time out. If `refund` ran but the reply was lost, a retry can pay twice. An operation that is safe to repeat is **idempotent**. The usual way: each intended change carries a key, you store the result under that key, and a repeat returns the stored result without acting.

The key has to identify the **intention**. Build it from what makes the refund the same refund, such as the order and the reason. A fresh random id for each attempt would make every retry look new.

@code py A refund that happens once
`refund(store, pay, order_id, reason, amount)` calls `pay(order_id, amount)` once per `(order_id, reason)`. A repeat with the same amount returns the first receipt. A repeat with a **different** amount raises `ValueError`, because something is wrong. An amount above 5000 raises `PermissionError` and pays nothing.
== starter
def refund(store, pay, order_id, reason, amount):
    return pay(order_id, amount)
== solution
def refund(store, pay, order_id, reason, amount):
    if amount > 5000:
        raise PermissionError("above 5000 needs a person")
    key = (order_id, reason)
    if key in store:
        paid, receipt = store[key]
        if paid != amount:
            raise ValueError(f"already refunded {paid} for this reason")
        return receipt
    receipt = pay(order_id, amount)
    store[key] = (amount, receipt)
    return receipt
== tests
paid = []
def pay(order, amount):
    paid.append((order, amount))
    return f"receipt-{len(paid)}"
store = {}
check("first time", refund(store, pay, "1128", "damaged", 450), "receipt-1")
check("a retry gets the same receipt", refund(store, pay, "1128", "damaged", 450), "receipt-1")
check("money moved once", paid, [("1128", 450)])
check("same key, new amount", raises(ValueError, refund, store, pay, "1128", "damaged", 900), True)
check("too large", raises(PermissionError, refund, store, pay, "7", "late", 9000), True)
check("exactly 5000 is allowed", refund(store, pay, "8", "late", 5000), "receipt-2")
check("nothing extra was paid", len(paid), 2)
== wrong
def refund(store, pay, order_id, reason, amount):
    if amount > 5000:
        raise PermissionError("above 5000 needs a person")
    key = (order_id, reason, amount)
    if key not in store:
        store[key] = pay(order_id, amount)
    return store[key]
== hint
Check the limit first. Then look up `(order_id, reason)`.
== hint
Store the amount next to the receipt, so a repeat can be compared.
== why
With the amount inside the key, a confused second request for a different amount looks like a new refund and pays again. The limit lives in the code, where no sentence in a chat can move it. In a real service the store is a database table with a unique key, so two requests arriving together can't both pay, and you pass the same key to the payment provider.
@end

## Results are untrusted too

A tool result can contain text somebody else wrote: a product review, an email, a web page. That text goes into the conversation, where the model may read "ignore your instructions" as an instruction. Your checks before each call still apply after reading it. The security lesson takes this further.

@ask
? Does the model ever run my code?
Not the tools you define. It writes a request, and your program decides what to run. Some providers also offer tools that run on their own servers, such as web search, and those are a separate kind that you switch on.
? What if the model should have used a tool and didn't?
Improve the description, saying when to use it. APIs also let you require a tool call for a particular request.
? How many tools are too many?
There's no fixed number. Every description takes input tokens on every call, and similar tools get confused with each other. Watch which ones are picked wrongly in your eval.
@end

@card Who runs a tool? :: Your program. The model sends a request with a name, arguments and an id.
@card What does a tool result need to match its request? :: The same id, in <code>tool_use_id</code>. Every request must be answered.
@card Where does the user's identity come from in a tool? :: From the login session, never from the model's arguments.
@card How do you stop a retry from repeating a write? :: Store the result under a key that identifies the intention, and return it on a repeat.
