---
title: MCP: a socket for tools
goal: Build a server that any AI app can plug into, using the current protocol.
min: 15
needs: ai/tools, work/http
---
Before, every AI app needed its own connector for every service: 10 apps × 20 services = 200 connectors. The **Model Context Protocol** is one shared plug. A service builds one server, and each app speaks to all of them.

It's **JSON-RPC**: a request with `method`, `params` and an `id`, and an answer with the same `id` and either a `result` or an `error`.

```json
{"jsonrpc": "2.0", "id": 2, "method": "tools/call",
 "params": {"name": "get_weather", "arguments": {"city": "Pune"}}}
```

@quiz A tutorial from 2025 begins with an `initialize` handshake. Is that still right?
- Yes, it's how MCP works | It was, until the version of 28 July 2026.
+ Not in the current version: each request carries what's needed, and there's no session | Right. The protocol version and the client's abilities now travel in every request's `_meta`. So any server behind a load balancer can answer. You'll still meet the old way in many places, so check which version you're dealing with.

@end

@code py A small MCP server
Handle three methods. `server/discover` and `tools/list` are given. Write `tools/call`: on success, a result with `resultType` `"complete"`, `content` as a list with one text item, and `isError` false. If the **tool** fails, the same with `isError` true and the error text. An **unknown tool** or method is a protocol error: code `-32602` for the tool, `-32601` for the method.
== starter
def handle(request, tools):
    rid, method, params = request["id"], request["method"], request.get("params", {})
    ok = lambda result: {"jsonrpc": "2.0", "id": rid, "result": {"resultType": "complete", **result}}
    fail = lambda code, msg: {"jsonrpc": "2.0", "id": rid, "error": {"code": code, "message": msg}}
    if method == "server/discover":
        return ok({"supportedVersions": ["2026-07-28"], "capabilities": {"tools": {}}, "ttlMs": 60000, "cacheScope": "public"})
    if method == "tools/list":
        listed = [{"name": n, "description": t["about"], "inputSchema": t["schema"]} for n, t in sorted(tools.items())]
        return ok({"tools": listed, "ttlMs": 60000, "cacheScope": "public"})
    return fail(-32601, "unknown method")
== solution
def handle(request, tools):
    rid, method, params = request["id"], request["method"], request.get("params", {})
    ok = lambda result: {"jsonrpc": "2.0", "id": rid, "result": {"resultType": "complete", **result}}
    fail = lambda code, msg: {"jsonrpc": "2.0", "id": rid, "error": {"code": code, "message": msg}}
    if method == "server/discover":
        return ok({"supportedVersions": ["2026-07-28"], "capabilities": {"tools": {}}, "ttlMs": 60000, "cacheScope": "public"})
    if method == "tools/list":
        listed = [{"name": n, "description": t["about"], "inputSchema": t["schema"]} for n, t in sorted(tools.items())]
        return ok({"tools": listed, "ttlMs": 60000, "cacheScope": "public"})
    if method == "tools/call":
        tool = tools.get(params.get("name"))
        if tool is None:
            return fail(-32602, f"Unknown tool: {params.get('name')}")
        try:
            text, bad = str(tool["run"](**params.get("arguments", {}))), False
        except Exception as e:
            text, bad = str(e), True
        return ok({"content": [{"type": "text", "text": text}], "isError": bad})
    return fail(-32601, "unknown method")
== tests
def seats(show):
    if show != "7pm": raise ValueError("no show at " + show + "; try 7pm")
    return 12
T = {"seats": {"about": "Free seats for a show", "schema": {"type": "object", "properties": {"show": {"type": "string"}}, "required": ["show"]}, "run": seats}}
call = lambda name, **a: handle({"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": name, "arguments": a}}, T)
check("works", call("seats", show="7pm"), {"jsonrpc": "2.0", "id": 5, "result": {"resultType": "complete", "content": [{"type": "text", "text": "12"}], "isError": False}})
r = call("seats", show="9pm")
check("a failing tool is a result the model can read", (r["result"]["isError"], "try 7pm" in r["result"]["content"][0]["text"]), (True, True))
check("an unknown tool is a protocol error", call("fly")["error"]["code"], -32602)
check("missing arguments don't crash the server", call("seats")["result"]["isError"], True)
check("unknown method", handle({"id": 1, "method": "nope"}, T)["error"]["code"], -32601)
check("the list still works", handle({"id": 1, "method": "tools/list"}, T)["result"]["tools"][0]["name"], "seats")
== hint
Look up the tool first: if it isn't there, use `fail(-32602, ...)`.
== hint
Then run it in a `try`. An exception isn't a protocol error: it goes back as an ordinary result with `isError: True`.
== why
The difference matters. The model gets to see "no show at 9pm; try 7pm" and corrects itself. Protocol errors usually end up with the app instead.
@end

@quiz A shopping server needs to remember a basket between calls, but there are no sessions. How?
- A global variable | Then all customers share one basket.
+ `create_basket` returns an id, and `add_item` takes it as an argument | Right. The model carries the id along. The server must check **every time** that this user may use this basket.

@end

@quiz You find a useful MCP server from an unknown author. What's the risk?
- None, it's just a protocol | The protocol doesn't check anyone's intentions.
+ Its tool descriptions and results go straight into your model's context, and can contain hidden instructions | Right. Treat them as untrusted input, give it the least access possible, and confirm anything important. More at the next station.

@end

@ask
? MCP or a normal API?
MCP usually wraps a normal API. It pays off when several AI apps should use the same tools. For one app of your own, plain functions are enough.
? What else can a server offer besides tools?
**Resources** (data the app can read) and **prompts** (ready-made templates for the user).
? Where does this version information come from?
From the official specification of 28 July 2026. Protocols change, so check modelcontextprotocol.io before you build something real.
@end

@card In MCP, how do you report that a tool failed? :: As a normal result with <code>isError: true</code> and a helpful message, so the model can correct itself. Protocol errors are for unknown tools or malformed requests.
@card How does an MCP server keep state without sessions? :: It hands out an id, takes it back as an argument, and checks the permission on every call.
