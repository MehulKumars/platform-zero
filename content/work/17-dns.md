---
title: "DNS: names to addresses"
goal: Trace how a name becomes an address, and diagnose a name problem.
min: 35
needs: work/http
---
You move your shop's website to a new server. On your phone the new site appears. A customer phones to say she still sees the old one. Both of you typed the same name.

To understand that, you need to know who gets asked when a name is typed, and who remembers the answer.

## Computers connect to numbers

Every computer reachable on a network has an **IP address**. The older kind, **IPv4**, looks like `203.0.113.20`: four numbers from 0 to 255. There are only about 4.3 billion of them, too few for the world, so the newer **IPv6** is much longer, such as `2001:db8::5`. The name `localhost` is special: it means "this computer", usually `127.0.0.1` in IPv4 and `::1` in IPv6.

The address picks the computer and the **port** picks the server program on it, so `localhost:3000` is port 3000 on your own machine. **DNS**, the Domain Name System, is the service that turns a name such as `www.lantern.example` into an address. (Names ending `.example` are reserved for explanations like this one.)

## Four kinds of server

No single machine holds every name. Names are read from right to left, and each step has its own keepers.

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

The resolver does the legwork. Root and TLD servers only point downwards, and the one that has the answer is the authoritative server.

@order js A resolver that knows nothing yet looks up `www.kite.example`. Put the events in order.
== lines
console.log("browser asks the resolver");
console.log("root names the .example servers");
console.log(".example server names kite's name servers");
console.log("kite's name server gives the address");
console.log("resolver answers the browser");
console.log("browser connects to the address");
== extra
console.log("root gives the address of www.kite.example");
== output
browser asks the resolver
root names the .example servers
.example server names kite's name servers
kite's name server gives the address
resolver answers the browser
browser connects to the address
== why
The resolver walks down the name from the right: root, then `.example`, then `kite`. The root never gives the address of a site, because it doesn't have it.
@end

@why Why it's a tree of servers
Before DNS, every computer on the early internet downloaded one file, `HOSTS.TXT`, listing all the names. As the number of machines grew, the copying grew much faster, and every change had to wait for one central office to update the file. DNS splits the job: whoever owns a part of the tree answers for it and changes it when they like. The price is that a lookup may take several questions, which is why answers are remembered.
@end

## Records

What an authoritative server holds is a list of **records**, each a name, a type and a value.

| Type | Says |
|---|---|
| `A` | this name has this IPv4 address |
| `AAAA` | this name has this IPv6 address |
| `CNAME` | this name is another name for that one: look that up instead |
| `MX` | mail for this domain goes to this server |
| `TXT` | some text, often used to prove you own the domain or to fight forged mail |
| `NS` | these are the name servers for this domain |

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

Two companies may be involved. A **registrar** is who you pay to hold the name. A **DNS host** runs the authoritative servers with your records. They're often the same firm, and needn't be: at the registrar you set the `NS` records that say which DNS host to ask.

@rule What a CNAME allows
1. A name with a `CNAME` can't have other records of yours.
2. A domain's bare name, such as `lantern.example`, already has `NS` records and often `MX`. So it can't be a `CNAME`.
3. A `CNAME` points to a **name**. It can't point to an address, a path or a port.
@end

The reason for the first line: an alias says "everything about me is over there". A second record on the same name could contradict it. Some DNS hosts offer a record called `ALIAS`, or "CNAME flattening", which looks up the target themselves and answers with its address, so a bare domain can follow another name.

@quiz You want `lantern.example/menu` to show the page at `menus.example/lantern`. What can DNS do?
- A CNAME from `lantern.example/menu` to `menus.example/lantern` | Records are about names only. There's no way to write a path in one.
+ Nothing with the path. Your web server must reply with a redirect, such as status 301 | Right. DNS finishes before the path is ever sent. The path travels in the HTTP request.
- An A record for `/menu` | An A record maps a name to an IPv4 address.

@end

@code js Follow the aliases
`records` maps each name to `{type: "A", value: address}` or `{type: "CNAME", value: otherName}`. Write `resolve(records, name)`: return the address, or `null` if a name is missing or the aliases go round in a circle.
== starter
function resolve(records, name) {
  const record = records[name];
  return record ? record.value : null;
}
== solution
function resolve(records, name) {
  const seen = new Set();
  while (!seen.has(name)) {
    seen.add(name);
    const record = records[name];
    if (!record) return null;
    if (record.type === "A") return record.value;
    name = record.value;
  }
  return null;
}
== tests
const records = {
  "kite.example": { type: "A", value: "192.0.2.10" },
  "www.kite.example": { type: "CNAME", value: "kite.example" },
  "shop.kite.example": { type: "CNAME", value: "www.kite.example" },
  "old.kite.example": { type: "CNAME", value: "gone.kite.example" },
  "a.kite.example": { type: "CNAME", value: "b.kite.example" },
  "b.kite.example": { type: "CNAME", value: "a.kite.example" },
};
check("an address directly", resolve(records, "kite.example"), "192.0.2.10");
check("one alias", resolve(records, "www.kite.example"), "192.0.2.10");
check("two aliases in a row", resolve(records, "shop.kite.example"), "192.0.2.10");
check("an alias to a name that is gone", resolve(records, "old.kite.example"), null);
check("an unknown name", resolve(records, "nope.example"), null);
check("a circle of aliases", resolve(records, "a.kite.example"), null);
== wrong
function resolve(records, name) {
  let record = records[name];
  if (record && record.type === "CNAME") record = records[record.value];
  return record && record.type === "A" ? record.value : null;
}
== hint
Keep replacing `name` with the alias's target until you reach an `A` record.
== hint
Remember the names you've visited in a `Set`. Meeting one again means a circle.
== why
Real resolvers also follow a chain one link at a time, and give up after a limit so that a circle can't keep them busy forever. An alias left pointing at a name that no longer exists is a common real fault.
@end

## Remembering answers

Your browser, your operating system and the resolver each keep answers for a while. This store is a **cache**. Every record carries a **TTL**, time to live, a number of seconds: how long a copy may be used before asking again.

Nothing tells a cache that you've changed a record. It goes on using its copy until the time runs out. That's the customer from the start: her resolver still holds the old address.

@quiz A record has a TTL of 86400 seconds (24 hours). A resolver fetched it at 09:00 on Monday. You change the address at 10:00. Until when can that resolver still hand out the old one?
- Until 10:00 on Monday, since the change is published then | Publishing changes your authoritative server. Nothing is sent to the resolvers.
+ Until 09:00 on Tuesday | Right. Its copy is good for 24 hours from when it was fetched.
- Until 10:00 on Tuesday | The clock started when the resolver fetched the copy, and not when you made the change.

@end

So before a planned move, lower the TTL to a few minutes, **wait for the old TTL to pass**, then change the address. Keep the old server running until the old copies have expired. "This name doesn't exist" is cached too, so visiting a new name before creating its record can leave you waiting.

@code js A cache with an expiry time
`lookup(name)` asks the real servers and returns `{address, ttl}`. It's slow. Write `makeCache(lookup)`, returning a function `get(name, now)` that gives the address. Reuse an answer while `now` is less than the fetch time plus its `ttl`, and ask again from that moment on. Times are in seconds.
== starter
function makeCache(lookup) {
  return function get(name, now) {
    return lookup(name).address;
  };
}
== solution
function makeCache(lookup) {
  const saved = new Map();
  return function get(name, now) {
    const entry = saved.get(name);
    if (entry && now < entry.until) return entry.address;
    const answer = lookup(name);
    saved.set(name, { address: answer.address, until: now + answer.ttl });
    return answer.address;
  };
}
== tests
let calls = 0;
let address = "192.0.2.1";
const get = makeCache(() => { calls += 1; return { address, ttl: 60 }; });
check("the first question is looked up", get("kite.example", 0), "192.0.2.1");
address = "192.0.2.2";
check("the old answer is reused in time", get("kite.example", 30), "192.0.2.1");
check("still reused just before expiry", get("kite.example", 59), "192.0.2.1");
check("only one lookup so far", calls, 1);
check("asked again when the time is up", get("kite.example", 60), "192.0.2.2");
check("another name has its own entry", [get("shop.example", 61), calls], ["192.0.2.2", 3]);
== wrong
function makeCache(lookup) {
  const saved = new Map();
  return function get(name, now) {
    const entry = saved.get(name);
    if (entry && now < entry.until) {
      entry.until = now + entry.ttl;
      return entry.address;
    }
    const answer = lookup(name);
    saved.set(name, { address: answer.address, ttl: answer.ttl, until: now + answer.ttl });
    return answer.address;
  };
}
== hint
Keep a `Map` from each name to its address and the time it stops being valid.
== hint
Work out that time once, when you fetch: `now + answer.ttl`. Using the answer again mustn't move it.
== why
The expiry is fixed when the answer is fetched. If every use pushed it back, a busy name would never be asked for again, and a change would never arrive.
@end

## When a site is down

On your own machine, `dig` shows what DNS says (`nslookup` is an older tool that's also on Windows):

```
$ dig www.lantern.example
;; ANSWER SECTION:
www.lantern.example.     300  IN  CNAME  lantern.hosting.example.
lantern.hosting.example.  60  IN  A      203.0.113.20
```

Each line is a name, the seconds left on the TTL, `IN` (for internet), the type and the value. `dig @1.1.1.1 www.lantern.example` asks one particular resolver, here a public one, so you can compare its answer with yours.

@rule Check a dead site in this order
1. **Name:** does it resolve, and to the address you expect?
2. **Connection:** can you reach that address on port 443?
3. **Certificate:** is it valid for this name and not expired?
4. **HTTP:** what status and body come back?

Each step needs the one before, so the first failure is where to work.
@end

@open A café moved `cafe.example` to a new host this morning. The owner sees the new site. A customer sees the old one, and the owner's new `shop.cafe.example` shows "server not found" on her laptop. What do you check, and what would explain both?
== model
For the old site: run `dig cafe.example` on both machines, or ask the customer's resolver directly. If she gets the old address with seconds still left on the TTL, it's a cached copy and will expire by itself. Meanwhile the old server should stay up. For the shop: ask the authoritative server for `shop.cafe.example`. If it has no record, add one. If it has one, her laptop or resolver probably looked the name up before the record existed and cached "no such name", which will also expire. Comparing her answer with a different resolver's would confirm it.
== rubric
- Separates the two symptoms and checks DNS for each
- Compares an authoritative or second resolver's answer with the one the user gets
- Explains the old site by a cached record and its TTL
- Considers both a missing record and a cached "doesn't exist"
@end

@deep The root servers, and private answers
There are 13 root server names, `a` to `m`, but many more than 13 machines: each address is served from many places, well over a thousand in all, and the network takes you to a near one. Your computer also has a `hosts` file that's checked for names such as `localhost`, the small descendant of `HOSTS.TXT`. Ordinary DNS questions travel unencrypted, so the network can see which names you ask for. DNS over HTTPS and DNS over TLS encrypt the trip to the resolver, which still sees them.
@end

@ask
? Why do people say changes take up to 48 hours?
It's a cautious rule of thumb covering long TTLs and changes of name servers, whose TTLs you don't control. A single record with a short TTL usually updates in minutes.
? Can one name have several addresses?
Yes, several `A` records. Clients get the list and pick one, which spreads load or gives a spare.
? The name resolves but the site still fails. Is DNS fine?
For that lookup, yes, if the address is the right one. Go to step 2: the connection, then the certificate, then HTTP.
@end

@card Which server actually holds a domain's address record? :: The domain's authoritative server. Root and TLD servers only point towards it.
@card You changed a record and someone still gets the old value. Why? :: A cache is still using its copy until the TTL it was given runs out.
@card In what order do you check a dead site? :: Name, connection, certificate, HTTP.
