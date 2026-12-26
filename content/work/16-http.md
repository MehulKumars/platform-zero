---
title: HTTP from the ground up
goal: Read any web request and its response, line by line.
min: 20
v: 2
---
A customer says the order page of your bakery's website "does nothing". Your browser can show you what really travelled between it and the website, and it's a few lines of plain text.

@pic One question, one answer, both in text
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="160" height="150" rx="12"/>
  <text x="90" y="86">Her browser</text>
  <text class="soft" x="90" y="112">on her phone</text>
  <rect class="main" x="290" y="20" width="160" height="150" rx="12"/>
  <text x="370" y="86">The bakery's</text>
  <text x="370" y="112">computer</text>
  <text class="code" x="230" y="60">request</text>
  <path d="M174 78h100"/>
  <path class="solid" d="M274 70l12 8-12 8z"/>
  <text class="code" x="230" y="124">response</text>
  <path d="M286 142h-100"/>
  <path class="solid" d="M186 134l-12 8 12 8z"/>
</svg>
== alt
The browser on the left sends a request to the bakery's computer on the right, which sends a response back.
@end

What the browser sends is the **request**. What comes back is the **response**. Here is a request.

```http
GET /loaves/7 HTTP/1.1
Host: api.bakery.example
Accept: application/json
```

@quiz What is this message asking for?
+ Send me loaf number 7 | Right. `GET` asks to read, and `/loaves/7` says what.
- Delete loaf number 7 | That would start with a different word, `DELETE`.
- Here is a new loaf, number 7 | It carries no loaf. It ends after its three lines.
@end

## Where a request goes

The program that asks is the **client**: a browser, a phone app or a command. The program that waits and answers is the **server**. A set of agreed rules for such an exchange is a **protocol**. The one here is **HTTP**, short for Hypertext Transfer Protocol.

### One computer, many servers

A computer can run several server programs at once. Each waits at its own numbered **port**, and a request is addressed to a computer and a port.

@pic The port picks the program
<svg viewBox="0 0 460 200">
  <rect class="box" x="170" y="10" width="280" height="180" rx="12"/>
  <text class="soft" x="310" y="36">one computer</text>
  <rect class="box" x="190" y="50" width="240" height="36" rx="8"/>
  <text class="code" x="310" y="73">:443  the website</text>
  <rect class="main" x="190" y="96" width="240" height="36" rx="8"/>
  <text class="code" x="310" y="119">:3000  order system</text>
  <rect class="box" x="190" y="142" width="240" height="36" rx="8"/>
  <text class="code" x="310" y="165">:5432  database</text>
  <rect class="mark" x="10" y="80" width="110" height="68" rx="8"/>
  <text x="65" y="109">request</text>
  <text class="code" x="65" y="133">to :3000</text>
  <path d="M120 114h58"/>
  <path class="solid" d="M178 106l12 8-12 8z"/>
</svg>
== alt
One computer runs three server programs on ports 443, 3000 and 5432. A request for port 3000 reaches the order system and no other.
@end

@word ~client, clients :: The program that sends a request and waits for the answer, such as your browser.
@word ~port, ports :: A number that picks which server program on a computer a message is for.

### The address, in pieces

A **URL**, a web address, packs where to go and what to ask for into one line.

@anatomy text A URL
https://shop.example:8443/loaves?grain=rye#reviews
== part https :: Scheme | How to talk.
== part shop.example :: Host | Which computer.
== part 8443 :: Port | Which program. Left out, it's 80 for `http` and 443 for `https`.
== part /loaves :: Path | Which thing on that server.
== part grain=rye :: Query | Extra details, as `name=value` pairs.
== part reviews :: Fragment | A spot in the page. The browser keeps it and never sends it.
@end

@sort Take `http://cafe.example:3000/menu?day=fri#cakes` apart. What is each piece?
== buckets
Host
Port
Path
Query
== items
3 `/menu` | The thing being asked for, starting with a slash.
1 `cafe.example` | The name of the computer.
4 `day=fri` | What follows the `?`, a name and a value.
2 `3000` | The number after the colon.
== why
The `#cakes` at the end is the fragment. It stays in the browser, so the server never learns of it.
@end

## The four parts of a message

A request and a response have the same shape. Once you see it, you can read either one.

@pic Top to bottom
<svg viewBox="0 0 460 250">
  <rect class="main" x="10" y="10" width="270" height="44" rx="6"/>
  <text class="code" x="145" y="37">POST /orders HTTP/1.1</text>
  <text class="start" x="300" y="37">first line</text>
  <rect class="box" x="10" y="62" width="270" height="68" rx="6"/>
  <text class="code" x="145" y="90">Host: bakery.example</text>
  <text class="code" x="145" y="115">Content-Length: 14</text>
  <text class="start" x="300" y="101">headers</text>
  <rect class="dash open" x="10" y="138" width="270" height="36" rx="6"/>
  <text class="start" x="300" y="161">blank line</text>
  <rect class="mark" x="10" y="182" width="270" height="56" rx="6"/>
  <text class="code" x="145" y="215">{"loaf":"rye"}</text>
  <text class="start" x="300" y="215">body</text>
</svg>
== alt
A message from top to bottom: a first line, then headers, then a blank line, then the body.
@end

A **header** is one `Name: value` line that describes the message. The **body** is the data itself, and many messages have none.

@walk http Watch one exchange being written
You open `https://api.bakery.example/loaves/7`.
== code
GET /loaves/7 HTTP/1.1
Host: api.bakery.example
Accept: application/json
Authorization: Bearer k3y-91ab

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 25

{"id":7,"name":"Rye tin"}
== step 1
| method = GET
| path = /loaves/7
The first line starts with the **method**, the word for what you want done. Then comes the path, and the version of HTTP.
== step 2
| Host = api.bakery.example
The name is repeated here, because one computer can serve many sites and must know which you meant.
== step 3 4
`Accept` says which format the client would like back. `Authorization` carries proof of who is asking, here a long secret key.
== step 5
| ask: What tells the server that the headers are over? :: the blank line | the word END | the last header's name
A blank line ends the headers. A `GET` normally has no body, so the request is complete.
== step 6
| status = 200
The response's first line holds a **status**, a number saying how it went.
== step 7 8
`Content-Type` says how to read the body. `Content-Length` counts its bytes, so the reader knows where it ends.
== step 10
| body = {"id":7,"name":"Rye tin"}
After another blank line comes the data. This format is **JSON**: names and values written as text.
@end

@word ~header, headers :: One `Name: value` line near the top of a message, such as `Content-Type: text/html`.

@quiz A response has the body `<h1>Sold out</h1>` and the header `Content-Type: text/plain`. What will a browser show?
+ The angle brackets and all, as text | Right. The header says how to read the body, and it says plain text.
- A large heading reading "Sold out" | It would with `text/html`. The browser goes by the label.
- Nothing, because the status is missing | Every response has a status on its first line.
@end

### Seeing it for yourself

`curl` is a command that sends a request and prints the reply. With `-v` it also shows the request it sent. Try it in your own terminal.

```sh
curl -v https://example.com
```

Lines starting with `>` went out, and lines starting with `<` came back. You may see `HTTP/2` on the first line. The parts are the same.

## Methods say what you want

| Method | Asks the server to | Safe | Idempotent |
|---|---|---|---|
| `GET` | send a thing | yes | yes |
| `HEAD` | send only the headers of a `GET` | yes | yes |
| `POST` | take this data, often to create something | no | no |
| `PUT` | store this whole thing at this address | no | yes |
| `PATCH` | change part of a thing | no | not always |
| `DELETE` | remove the thing at this address | no | yes |

**Safe** means the client isn't asking for any change. **Idempotent** means that sending the same request twice is meant to leave the server as sending it once would.

### Why it matters on the day

The response can get lost on the way back. Then the client doesn't know whether the work was done.

@flow The answer never arrives
== between Her phone | Bakery server
== steps
1 > 2 POST /orders (one cake)
2 . saves order 41
1 . the train enters a tunnel
1 > 2 POST /orders (one cake)
2 . saves order 42
== note
Two cakes. Sending `PUT /orders/41` twice would have left one.
@end

@word idempotent :: Sending it twice leaves things as sending it once would, as with "set the count to 3".

@why Why methods have fixed meanings
Software that knows nothing about your site can act on them. A browser may keep a copy of a `GET` reply, and a search engine follows links, trusting `GET` to change nothing. Keeping to them is your job: nothing stops a programmer writing a `GET` that deletes, and something will eventually visit it.
@end

@sort The response was lost. Is it safe to send the same request again?
== buckets
Safe to repeat
Might do it twice
== items
1 GET /menu | Reading changes nothing.
2 POST /orders | Each one makes another order.
1 PUT /members/3 with all their details | It stores the same values again.
1 DELETE /orders/41 | Deleting twice leaves the same thing: no order 41.
2 PATCH /card/3 with "add 10 points" | Two of these add 20.
== why
`GET`, `PUT` and `DELETE` mean this by definition. For `POST` and `PATCH` you have to know what this server does, and when in doubt, don't repeat.
@end

## The status says how it went

The first digit is the class. A program that has never seen a number can still act on the class.

@pic Five classes
<svg viewBox="0 0 460 240">
  <rect class="box" x="10" y="8" width="440" height="40" rx="8"/>
  <text class="start big" x="26" y="34">1xx</text>
  <text class="start" x="100" y="33">still going, you rarely see these</text>
  <rect class="good" x="10" y="54" width="440" height="40" rx="8"/>
  <text class="start big" x="26" y="80">2xx</text>
  <text class="start" x="100" y="79">it worked</text>
  <rect class="box" x="10" y="100" width="440" height="40" rx="8"/>
  <text class="start big" x="26" y="126">3xx</text>
  <text class="start" x="100" y="125">look somewhere else</text>
  <rect class="mark" x="10" y="146" width="440" height="40" rx="8"/>
  <text class="start big" x="26" y="172">4xx</text>
  <text class="start" x="100" y="171">the request has a problem</text>
  <rect class="bad" x="10" y="192" width="440" height="40" rx="8"/>
  <text class="start big" x="26" y="218">5xx</text>
  <text class="start" x="100" y="217">the server failed</text>
</svg>
== alt
1xx still going, 2xx worked, 3xx look elsewhere, 4xx a problem with the request, 5xx the server failed.
@end

### The ones to know

| Status | Meaning |
|---|---|
| `200`, `201`, `204` | OK, created something, OK with no body |
| `301`, `302`, `304` | moved for good, moved for now, your saved copy is still right |
| `400`, `422` | garbled, or readable but not acceptable |
| `401`, `403` | I don't know who you are, or you're not allowed |
| `404`, `409`, `429` | no such thing, clashes with what's there, slow down |
| `500`, `502`, `503` | crashed inside, a server in between got a bad reply, unavailable now |

@sort Who has to act?
== buckets
The client changes its request
The server's owners look
== items
1 400 | The server couldn't make sense of what was sent.
2 500 | Something broke while handling it.
1 404 | The address asked for isn't there. If your own server should have it, it's your bug too.
2 502 | A server passing the request along got a broken answer from the one behind it.
1 429 | Send fewer requests.
1 401 | Sign in, or send the key.
== why
Repeating an unchanged request after a 4xx usually gets the same answer. A 5xx may pass, so trying again later makes sense.
@end

@quiz Meera is signed in and opens a page that is for staff only. Which status fits?
- 401 | Its official name is "Unauthorized", which misleads. It means the server doesn't know who you are, and signing in again won't make Meera staff.
+ 403 | Right. The server knows who she is and refuses.
- 500 | Nothing broke. The server did its job by refusing.
@end

@ask
? 401 or 403, if an interviewer asks?
Say what each tells the caller: 401 means "I don't know who you are, identify yourself", and 403 means "I won't do this for you". Then give one case of each.
@end

## Between the two ends

### The server forgets you

HTTP is **stateless**: the server isn't required to remember your last request. To keep you signed in, a response can set a **cookie**, a small value the browser stores and sends back.

@flow Being remembered
== between Browser | Server
== steps
1 > 2 POST /login
2 > 1 Set-Cookie: sid=8f2a
1 > 2 GET /orders + Cookie: sid=8f2a
2 . looks up 8f2a: it's Meera
== note
Whoever copies the cookie can act as Meera.
@end

@word ~cookie, cookies :: A small value a site stores in your browser, which the browser sends back with later requests.

### What the lock hides

**HTTPS** is HTTP inside an encrypted connection, made by **TLS**. Others on the same café network can't read or change the path, headers or body. They can still see which computer you connected to, and usually its name too.

### One rule of browsers

A page from one website can't read a response from another unless that server's headers allow it. The rule is called **CORS**, and browsers enforce it.

@quiz Your server sends no CORS headers. A stranger runs `curl` on their own computer and deletes orders. Does CORS stop them?
- Yes, because they aren't on your website | `curl` has no such rule. It sends what it likes and reads every reply.
+ No. The server has to check who is asking, itself | Right. CORS protects a browser's user from other web pages. It doesn't guard your server.
- Yes, as long as the site uses HTTPS | HTTPS keeps others from reading the connection. It doesn't decide who may call.
@end

@open Write both messages by hand. A phone app adds a loaf to the bakery at `api.bakery.example`: it sends the name "Seeded rye" to `/loaves`, and the server creates loaf 8.
== model
The request:

```http
POST /loaves HTTP/1.1
Host: api.bakery.example
Content-Type: application/json
Content-Length: 21

{"name":"Seeded rye"}
```

The response:

```http
HTTP/1.1 201 Created
Location: /loaves/8
Content-Type: application/json
Content-Length: 28

{"id":8,"name":"Seeded rye"}
```
== rubric
- The request's first line has a method that fits creating, and the path
- `Host` names the computer, and `Content-Type` says how to read the body
- A blank line separates the headers from the body, in both messages
- The status says something was created
@end

@deep HTTP/1.1, HTTP/2 and HTTP/3
Methods, statuses and headers are the same in all three. HTTP/1.1 sends them as text. HTTP/2 packs them into binary pieces, so many requests share one connection. That connection uses TCP, which delivers bytes strictly in order, so one lost piece holds up everything behind it.

HTTP/3 runs over a different transport, QUIC, where a loss only delays the request it belongs to. A newer part of TLS, Encrypted Client Hello, also hides the site's name when both ends support it.
@end

@ask
? Where can I see real messages without a terminal?
In your browser's developer tools, open the Network tab and reload a page. Click a line to see its method, status and headers.
? Is a `POST` body hidden, unlike a query in the address?
It doesn't show in the address bar or in most logs, which is why passwords go there. Over plain HTTP anyone on the way can still read it. HTTPS is what hides it.
@end

@card What are the four parts of an HTTP message? :: A first line, headers, a blank line, and an optional body.
@card What does idempotent mean, and which of POST and PUT is? :: Sending it twice leaves the server as sending it once would. PUT is, POST isn't.
@card 401 or 403? :: 401: the server doesn't know who you are. 403: you're not allowed.
