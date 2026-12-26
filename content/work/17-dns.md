---
title: "DNS: names to addresses"
goal: Trace how a name becomes an address, and find what's wrong when it doesn't.
min: 20
v: 2
needs: work/http
---
You move your shop's website to a new server. On your phone the new site appears. A customer calls to say she still sees the old one. You both typed the same name.

@pic Same name, two answers
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="20" width="180" height="52" rx="10"/>
<text x="100" y="52">Your phone</text>
<rect class="box" x="10" y="116" width="180" height="52" rx="10"/>
<text x="100" y="148">A customer's phone</text>
<rect class="good" x="290" y="20" width="160" height="52" rx="10"/>
<text x="370" y="52">New server</text>
<rect class="bad" x="290" y="116" width="160" height="52" rx="10"/>
<text x="370" y="148">Old server</text>
<path d="M190 46h89"/><path class="solid" d="M279 39l11 7-11 7z"/>
<path d="M190 142h89"/><path class="solid" d="M279 135l11 7-11 7z"/>
<text class="soft" x="240" y="100">same name typed</text>
</svg>
== alt
Your phone reaches the new server. The customer's phone still reaches the old one.
@end

@quiz What's the most likely reason for the difference?
- Her phone is broken | Both phones work. They were given different answers to the same question.
+ Something still remembers the old address for the name | Right. The rest of this lesson shows who remembers, and for how long.
- The new server only accepts your phone | A server doesn't usually pick visitors by phone.
@end

## Computers connect to numbers

@pic Address and port
<svg viewBox="0 0 460 150">
<rect class="main" x="10" y="30" width="250" height="56" rx="10"/>
<text class="code big" x="135" y="66">203.0.113.20</text>
<rect class="mark" x="300" y="30" width="150" height="56" rx="10"/>
<text class="code big" x="375" y="66">443</text>
<text x="135" y="116">IP address</text>
<text class="soft" x="135" y="138">which computer</text>
<text x="375" y="116">port</text>
<text class="soft" x="375" y="138">which program</text>
<text class="big" x="280" y="66">:</text>
</svg>
== alt
An IP address picks the computer and the port picks the server program on it.
@end

Every computer on a network has an **IP address**. The older kind, **IPv4**, is four numbers from 0 to 255. There are only about 4.3 billion of them, too few for the world, so **IPv6** is much longer, such as `2001:db8::5`.

The name `localhost` means "this computer". It's usually `127.0.0.1`, or `::1` in IPv6.

The **Domain Name System**, or **DNS**, turns a name such as `www.lantern.example` into an address. Names ending `.example` are set aside for explanations like this.

@word IP address, IP addresses :: The number that picks one computer on a network, such as `203.0.113.20`.
@word DNS :: The system that turns a name, such as `www.lantern.example`, into an address.

@quiz Your program says it's running at `localhost:3000`. A friend types that into her own browser. What does she reach?
- Your program | `localhost` always means the computer you're sitting at.
+ Port 3000 on her own computer | Right. To reach yours, she'd need your computer's address on a network you share.
- A server for the whole internet called localhost | There's no such server.
@end

## No one machine knows every name

A **domain name**, or **domain**, is a name you can own, such as `lantern.example`. The names form a tree, and each step of the tree has its own keepers.

@pic The tree of names
<svg viewBox="0 0 460 250">
<rect class="box" x="160" y="10" width="140" height="40" rx="8"/><text x="230" y="36">root</text>
<rect class="box" x="70" y="100" width="120" height="40" rx="8"/><text class="code" x="130" y="126">.com</text>
<rect class="main" x="270" y="100" width="120" height="40" rx="8"/><text class="code" x="330" y="126">.example</text>
<rect class="main" x="240" y="190" width="180" height="40" rx="8"/><text class="code" x="330" y="216">lantern.example</text>
<path d="M200 50L130 100"/><path d="M260 50L330 100"/><path d="M330 140v50"/>
<text class="soft" x="100" y="216">read a name</text>
<text class="soft" x="100" y="238">from the right</text>
</svg>
== alt
The root sits at the top. Under it are .com and .example, and under .example is lantern.example.
@end

@viz Looking up www.lantern.example
Nobody has asked for this name lately, so nothing is remembered.
== code
ask the resolver for www.lantern.example
resolver asks a root server
resolver asks a server for .example
resolver asks the server for lantern.example
resolver gives you the answer
== draw
edges = [("you", "resolver"), ("resolver", "root"), ("resolver", ".example"), ("resolver", "lantern")]
at = {"you": (0, 1), "resolver": (1.5, 1), "root": (3.5, 0), ".example": (3.5, 1), "lantern": (3.5, 2)}
def pic(link=None, hi=()): return graph(edges, at=at, hi=list(hi), path=[link] if link else [], sub={"lantern": "authoritative"})
show(1, pic(("you", "resolver"), ["resolver"]), note="Your computer asks a **recursive resolver**, a server whose job is to go and find out. It's usually run by your internet provider or a public service.")
show(2, pic(("resolver", "root"), ["root"]), out("root: ask the .example servers"), note="The resolver starts at the top. A **root server** doesn't know the address. It knows who looks after each ending.", ask=("What can a root server tell the resolver?", ["which servers look after .example", "the address of www.lantern.example"]))
show(3, pic(("resolver", ".example"), [".example"]), out(".example: ask lantern's name servers"), note="The **TLD** server (top-level domain, the last part of a name) doesn't know the address either. It knows which servers each domain under `.example` has chosen.")
show(4, pic(("resolver", "lantern"), ["lantern"]), out("lantern: 203.0.113.20"), note="The **authoritative** server holds the domain's own records. This is the first machine that knows the address.")
show(5, pic(("you", "resolver"), ["you"]), out("you: 203.0.113.20"), note="The resolver hands the address back and remembers it. Only now can your browser connect.")
@end

Your computer asks one server, the **resolver**, to find out. The resolver does the legwork. Root and ending servers only point downwards, and the **authoritative** server has the answer.

@word resolver, resolvers :: The server that goes and finds an address for you, usually run by your internet provider or a public service.
@word authoritative server, authoritative servers :: The server that holds a domain's own records, so its answer counts.

@order text A resolver that knows nothing yet looks up `www.kite.example`. Put the events in order.
== lines
The browser asks the resolver.
A root server names the servers for .example.
An .example server names kite's name servers.
Kite's name server gives the address.
The resolver answers the browser.
The browser connects to the address.
== why
The resolver reads the name from the right: root, then `.example`, then `kite`. The root never has a site's address.
@end

## What a domain tells

The authoritative server holds **records**, each with a name, a type and a value.

| Type | Says |
|---|---|
| `A` | this name has this IPv4 address |
| `AAAA` | this name has this IPv6 address |
| `CNAME` | this name is another name for that one |
| `MX` | mail for this domain goes to this server |
| `TXT` | some text, often to prove you own the domain |
| `NS` | these are the name servers for this domain |

@word ~record, records :: One line in a domain's settings, such as "this name has this address".

@pic A CNAME leads to another name
<svg viewBox="0 0 460 170">
<rect class="box" x="10" y="20" width="230" height="40" rx="8"/><text class="code" x="125" y="46">www.lantern.example</text>
<rect class="box" x="10" y="110" width="230" height="40" rx="8"/><text class="code" x="125" y="136">lantern.hosting.example</text>
<rect class="good" x="300" y="110" width="150" height="40" rx="8"/><text class="code" x="375" y="136">203.0.113.20</text>
<path d="M125 60v39"/><path class="solid" d="M118 99l7 11 7-11z"/>
<text class="start code" x="140" y="90">CNAME</text>
<path d="M240 130h49"/><path class="solid" d="M289 123l11 7-11 7z"/>
<text class="code" x="270" y="112">A</text>
</svg>
== alt
www.lantern.example is a CNAME for lantern.hosting.example, which has an A record with the address.
== note
If the provider changes its address, you change nothing.
@end

@sort Which record do you need?
== buckets
A or AAAA
CNAME
MX
TXT
== items
1 `lantern.example` should reach your server at `198.51.100.7` | A name to a number.
2 `shop.lantern.example` should go wherever `lantern.shops.example` goes | An alias to another name. If that provider changes its address, you change nothing.
3 Email for `@lantern.example` should reach your mail provider | Mail servers look for MX.
4 A service asks you to publish `verify=8c1f` to show the domain is yours | Only the owner can add records, so finding the text proves control.
1 The same site should answer at `2001:db8::7` | IPv6 addresses go in AAAA.
== why
A and AAAA end the search with a number. CNAME sends it to another name. MX and TXT answer different questions about the domain and don't affect where the website is.
@end

### What a CNAME can't do

A name with a `CNAME` can't have other records of yours, because an alias says "everything about me is over there". Your bare domain, `lantern.example`, already has `NS` records, so it can't be a `CNAME`. Some DNS companies offer an `ALIAS` record to get around that.

@quiz You want `lantern.example/menu` to show the page at `menus.example/lantern`. What can DNS do?
- A CNAME from `lantern.example/menu` to `menus.example/lantern` | Records are about names only. There's no way to write a path in one.
+ Nothing with the path. Your web server must reply with a redirect, such as status 301 | Right. DNS finishes before the path is ever sent. The path travels in the HTTP request.
- An A record for `/menu` | An A record maps a name to an IPv4 address.

@end

## Answers are remembered

Your browser, your computer and the resolver each keep answers for a while. That store is a **cache**. Each record carries a **TTL**, its **time to live**: the number of seconds a copy may be used before asking again.

@word ~cache, caches :: A store of answers kept for a while so they needn't be asked for again.
@word TTL :: The number of seconds a cached answer may be used.

@walk text One record, one customer
The record for the shop has a TTL of 3600, which is one hour.
== step
| resolver = empty
| server = old address
Nobody has asked yet. At 09:00 a customer's resolver asks.
== step
| resolver = old address, until 10:00
The resolver stores the answer with its expiry time.
== step
| server = new address
At 09:20 you change the record. Nothing is sent to the resolver.
== step
| ask: At 09:30 the customer asks again. What does she get? :: the old address | the new address | an error
| out: 09:30 old address
The copy is still good, so the resolver doesn't ask anyone.
== step
| resolver = new address, until 11:05
| out: 10:05 new address
At 10:05 the copy has expired. The resolver asks again and gets the new address.
@end

@quiz A record has a TTL of 86400 seconds (24 hours). A resolver fetched it at 09:00 on Monday. You change the address at 10:00. Until when can that resolver still hand out the old one?
- Until 10:00 on Monday, since the change is published then | Publishing changes your authoritative server. Nothing is sent to the resolvers.
+ Until 09:00 on Tuesday | Right. Its copy is good for 24 hours from when it was fetched.
- Until 10:00 on Tuesday | The clock started when the resolver fetched the copy, and not when you made the change.

@end

So before a planned move, lower the TTL to a few minutes, **wait for the old TTL to pass**, then change the address. Keep the old server running until the old copies have expired. "No such name" is cached too, so visiting a name before you create it can leave you waiting.

## When a site is down

@pic Check in this order
<svg viewBox="0 0 460 260">
<rect class="main" x="20" y="10" width="420" height="48" rx="8"/><text class="start" x="36" y="40">1. Name</text><text class="end soft" x="424" y="40">right address?</text>
<rect class="box" x="20" y="74" width="420" height="48" rx="8"/><text class="start" x="36" y="104">2. Connection</text><text class="end soft" x="424" y="104">port 443 reachable?</text>
<rect class="box" x="20" y="138" width="420" height="48" rx="8"/><text class="start" x="36" y="168">3. Certificate</text><text class="end soft" x="424" y="168">valid and in date?</text>
<rect class="box" x="20" y="202" width="420" height="48" rx="8"/><text class="start" x="36" y="232">4. HTTP</text><text class="end soft" x="424" y="232">what status comes back?</text>
</svg>
== alt
Four checks from top to bottom: name, connection, certificate, HTTP.
== note
Each step needs the one above, so the first failure is where to work.
@end

A **certificate** is the proof a site shows so your browser can trust it's talking to that name. It has an end date.

`dig` shows what DNS says on your own computer. On Windows, `nslookup` does a similar job.

```
$ dig www.lantern.example
www.lantern.example.      300  IN  CNAME  lantern.hosting.example.
lantern.hosting.example.   60  IN  A      203.0.113.20
```

Each line is a name, the seconds left on the TTL, `IN` for internet, the type and the value. `dig @1.1.1.1` followed by a name asks a public resolver, so you can compare its answer with yours.

@open A café moved `cafe.example` to a new host this morning. The owner sees the new site. A customer sees the old one, and the owner's new `shop.cafe.example` shows "server not found" on her laptop. What do you check, and what would explain both?
== model
For the old site: run `dig cafe.example` on both machines, or ask the customer's resolver directly. If she gets the old address with seconds still left on the TTL, it's a cached copy and will expire by itself. Meanwhile the old server should stay up. For the shop: ask the authoritative server for `shop.cafe.example`. If it has no record, add one. If it has one, her laptop or resolver probably looked the name up before the record existed and cached "no such name", which will also expire. Comparing her answer with a different resolver's would confirm it.
== rubric
- Separates the two symptoms and checks DNS for each
- Compares an authoritative or second resolver's answer with the one the user gets
- Explains the old site by a cached record and its TTL
- Considers both a missing record and a cached "doesn't exist"
@end

@why Why it's a tree of servers
Before DNS, every computer on the early internet downloaded one file, `HOSTS.TXT`, listing all the names. As machines multiplied, the copying grew far faster, and every change waited for one central office. DNS splits the job: whoever owns a part of the tree answers for it. The price is that a lookup may take several questions, which is why answers are remembered.
@end

@deep Buying a name, root servers and privacy
A **registrar** is who you pay to hold a name. A **DNS host** runs the servers with your records. At the registrar, `NS` records say which host to ask.

There are 13 root server names, `a` to `m`, but well over a thousand machines answer for them. Your computer also has a `hosts` file, checked for names such as `localhost`. Ordinary DNS questions travel unencrypted. DNS over HTTPS and DNS over TLS encrypt the trip to the resolver, which still sees the names.
@end

@ask
? Why do people say changes take up to 48 hours?
It's a cautious rule of thumb that covers long TTLs and changes of name servers, whose TTLs you don't control. A single record with a short TTL usually updates in minutes.
? Can one name have several addresses?
Yes, several `A` records. A client picks one, which spreads load or gives a spare.
@end

@card Which server holds a domain's address record? :: The domain's authoritative server. Root and ending servers only point towards it.
@card You changed a record and someone still gets the old value. Why? :: A cache is using its copy until the TTL it was given runs out.
@card In what order do you check a dead site? :: Name, connection, certificate, HTTP.
