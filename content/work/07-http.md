---
title: How the web talks
goal: Read a request and a response, and design an API people can guess.
min: 12
needs: py/dicts
---
Every click on the web is a short exchange of text:

```
POST /orders HTTP/1.1              HTTP/1.1 201 Created
Host: shop.example                 Location: /orders/42
Authorization: Bearer abc123       Content-Type: application/json
Content-Type: application/json
                                   {"id": 42, "status": "placed"}
{"sku": "tea", "qty": 2}
```

The **method** says what you want: `GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes part, `DELETE` removes. The **status** says how it went: 2xx it worked, 3xx look elsewhere, 4xx *you* made a mistake, 5xx *we* did.

@quiz A logged-in user asks for someone else's invoice. Which status?
- 401 Unauthorized | Badly named: it means "I don't know who you are".
+ 403 Forbidden, or 404 | Right. We know who you are, and you may not. Many APIs answer 404, so they don't even reveal that it exists.
- 500 Internal Server Error | Nothing broke on the server.

@end

@code py A tiny API
Handle requests for a list of notes. `GET /notes/3` returns `(200, note)` or `(404, {"error": ...})`. `POST /notes` needs a non-empty `text`: return `(201, note)` with a new id, or `(400, {"error": ...})`. A known path with another method gives 405.
== starter
def make_api():
    notes = {}

    def handle(method, path, body=None):
        parts = path.strip("/").split("/")
        return 404, {"error": "not found"}

    return handle
== solution
def make_api():
    notes = {}

    def handle(method, path, body=None):
        parts = path.strip("/").split("/")
        if parts == ["notes"]:
            if method != "POST":
                return 405, {"error": "use POST"}
            text = (body or {}).get("text")
            if not isinstance(text, str) or not text.strip():
                return 400, {"error": "text is required"}
            note = {"id": len(notes) + 1, "text": text}
            notes[note["id"]] = note
            return 201, note
        if len(parts) == 2 and parts[0] == "notes" and parts[1].isdigit():
            if method != "GET":
                return 405, {"error": "use GET"}
            note = notes.get(int(parts[1]))
            return (200, note) if note else (404, {"error": "no such note"})
        return 404, {"error": "not found"}

    return handle
== tests
api = make_api()
check("create", api("POST", "/notes", {"text": "milk"}), (201, {"id": 1, "text": "milk"}))
check("read it back", api("GET", "/notes/1"), (200, {"id": 1, "text": "milk"}))
check("missing note", api("GET", "/notes/9")[0], 404)
check("empty text", api("POST", "/notes", {"text": " "})[0], 400)
check("no body at all", api("POST", "/notes")[0], 400)
check("text of the wrong type", api("POST", "/notes", {"text": 5})[0], 400)
check("not a number", api("GET", "/notes/abc")[0], 404)
check("wrong method", api("DELETE", "/notes/1")[0], 405)
check("ids keep growing", api("POST", "/notes", {"text": "x"})[1]["id"], 2)
== hint
Decide by path first, then by method.
== hint
Never trust the body. It may be missing, or `text` may be a number.
== why
Notice how much of the code is about bad input. That's normal: the happy path is the small part of any real API.
@end

@quiz Which requests are safe to repeat if you're not sure they arrived?
- `POST /payments` | Repeating it may charge twice, unless the API supports idempotency keys.
+ `PUT /users/7` with the full user | Right. Doing it twice leaves the same result, so it's **idempotent**. GET and DELETE are too.

@end

@quiz A browser page on `a.com` calls an API on `b.com` and the browser blocks the answer. What's going on?
- The API is down | Then you'd see a network error, not a CORS message.
+ CORS: `b.com` hasn't said that pages from `a.com` may read its answers | Right. The fix goes on `b.com`. It's a browser rule, so the same call from a script works.
- The token is wrong | That gives a 401.

@end

@ask
? What's a REST API?
Loosely: addresses name things (`/orders/42`), and methods say what to do with them. People argue about the details. Being predictable matters more.
? Where do I put an API key?
In a header, sent from your **server**. Anything in a web page can be read by anyone who opens it.
? What's a webhook?
An API call in the other direction: they call you when something happens. Check the signature, answer quickly, and expect the same event twice.
@end

@card 401 or 403? :: 401: I don't know who you are. 403: I know, and you're not allowed.
@card What does idempotent mean? :: Doing it twice has the same effect as doing it once.
