---
title: Architecture and decision records
goal: Draw the system, choose a stack and record why.
min: 20
v: 2
needs: ship/scope
---
A farmers' market wants customers to order vegetables during the week and collect them on Saturday. **Architecture** is the set of choices about the parts of a system and how they talk, the ones that are expensive to change later.

Before writing code, you draw it. Here's a first attempt.

@inspect What would confuse a new teammate?
Click the parts of this drawing that tell them too little, or something dangerous.
== html
<div class="d">
  <div class="row"><div class="box who">Customer's browser</div></div>
  <div class="arrow bare">↓</div>
  <div class="row"><div class="box vague">Backend stuff</div></div>
  <div class="arrow ok">↓ reads and writes orders (SQL)</div>
  <div class="row"><div class="box">Database: PostgreSQL</div></div>
  <div class="arrow direct">↑ browser reads prices straight from the database</div>
  <div class="row"><div class="box lonely">Email service</div></div>
</div>
== css
:host { font: 15px/1.4 system-ui; color: #1f2933; }
.d { display: grid; gap: 8px; padding: 16px; justify-items: center; text-align: center; }
.box { border: 2px solid #52606d; border-radius: 8px; padding: 10px 16px; min-width: 200px; }
.arrow { padding: 4px 8px; min-width: 200px; color: #3e4c59; }
== issues
.bare :: An arrow with no words | Sends what, which way, how? Write it on the line, such as "places orders (HTTPS)".
.vague :: A box that names nothing | Say what it is and what it does: "Web app: orders, stock, accounts".
.direct :: The browser talks to the database | Whatever runs in a browser can be changed by the person using it, so something you control has to check each request. Here that's your server.
.lonely :: A box nothing connects to | Who sends email, and when? Draw the arrow or remove the box.
== why
A useful diagram names each box, says what it's for, and labels each arrow. It also includes the people.
@end

## Draw two levels

The **C4 model** draws a system at four levels of zoom, and its own guide says the first two are enough for most teams.

@pic First your system, then what's inside it
<svg viewBox="0 0 460 260">
  <text class="start soft" x="10" y="20">context</text>
  <rect class="box" x="10" y="32" width="110" height="46" rx="8"/>
  <text x="65" y="60">customers</text>
  <rect class="main" x="175" y="32" width="120" height="46" rx="8"/>
  <text x="235" y="60">the market</text>
  <rect class="box" x="350" y="32" width="100" height="46" rx="8"/>
  <text x="400" y="60">payments</text>
  <path d="M120 55h55M295 55h55"/>
  <text class="start soft" x="10" y="122">containers: inside "the market"</text>
  <rect class="dash" x="10" y="134" width="440" height="116" rx="10"/>
  <rect class="main" x="30" y="168" width="120" height="46" rx="8"/>
  <text x="90" y="196">web app</text>
  <rect class="main" x="190" y="168" width="100" height="46" rx="8"/>
  <text x="240" y="196">database</text>
  <rect class="main" x="330" y="168" width="100" height="46" rx="8"/>
  <text x="380" y="196">worker</text>
  <path d="M150 191h40M290 191h40"/>
</svg>
== alt
Above, a context drawing: customers, the market system and a payment company. Below, a container drawing of the inside of the market system: web app, database and worker.
@end

A **context** diagram shows your system as one box, with the people and outside services around it. A **container** diagram opens the box into the programs and data stores that run. A **database** is one such store. In C4, "container" means anything that runs code or stores data.

@sort Which drawing does each thing belong in?
== buckets
Context
Container
Leave it out
== items
1 Stall holders, who list their produce | People who use the system.
1 The payment company's service | An outside system you depend on.
2 The PostgreSQL database | A data store inside your system.
2 A program that emails pickup lists on Friday night | It runs on its own.
3 The function that formats a price | Code detail that changes weekly. The code itself shows it.
3 Which style file colours the basket | Not architecture.
== why
Draw for a reader with a question. Context answers "what is this and who touches it?" Containers answer "what do we have to run?"
@end

## Data first, then demands

Screens get redesigned and tools get replaced. Data stays, and changing its shape once it's full of real orders is slow work. So name the things first: stalls have products, customers place orders, orders contain items.

@pic The market's data
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="90" height="44" rx="8"/>
  <text x="55" y="48">stall</text>
  <rect class="box" x="190" y="20" width="100" height="44" rx="8"/>
  <text x="240" y="48">product</text>
  <rect class="box" x="10" y="92" width="90" height="44" rx="8"/>
  <text x="55" y="120">customer</text>
  <rect class="box" x="190" y="92" width="100" height="44" rx="8"/>
  <text x="240" y="120">order</text>
  <rect class="main" x="350" y="56" width="100" height="44" rx="8"/>
  <text x="400" y="84">item</text>
  <path d="M100 42h90M100 114h90M290 42l60 30M290 114l60-30"/>
</svg>
== alt
A stall has products and a customer has orders. An item joins one product to one order.
@end

Then ask what must never happen, such as selling the same last box of tomatoes twice. Demands on how well the system behaves are **quality requirements**, and they drive the big choices. "Never oversell" points to one database that can check stock and save an order in a single step.

@spot text Here's the plan for what the database keeps. Which line will cause trouble?
== code
product: id, stall, name
product: price, in whole paise  ~~ Whole numbers avoid rounding errors with money.
order: id, customer  ~~ Each order points at one customer.
order: items, as text such as "3,7,7,12"  <!--!!-->
order: pickup date  ~~ One order, one collection day.
== why
The database can't check that those products exist, count them or look them up. Keep one record per item instead: the order, the product, the quantity and the price **at the time**. That price only looks like a copy. The product's price will change, and the receipt mustn't.
@end

## Walls inside, waiting between

A **module** is a part of the code with a small front door: a few functions others may call, with everything else private.

@rule Two words for where the walls go
- **Cohesion** is how much the things inside one module belong together. An `orders` module of order rules has high cohesion. A `utils` folder of dates, tax and email has low cohesion.
- **Coupling** is how much one module depends on the insides of another. If the email code reads the order records directly, changing them breaks email.

Aim for high cohesion and low coupling, so that one change lands in one place.
@end

The next choice is who waits for whom. A **synchronous** call makes the caller wait for the answer. **Queued** work is written to a list that a background program, a **worker**, handles later.

@flow The email doesn't hold up the order
== between Customer | Web app | Worker
== steps
1 > 2 place my order
2 . saves it, and notes "email due"
2 > 1 done, your order is saved
3 . picks up the note
3 . sends the email, retries if it fails
@end

@quiz The order page saves the order, sends a confirmation email, then answers the browser. The email service sometimes takes 30 seconds. What would you change?
- Send the email before saving the order | The customer still waits, and can now get a confirmation for an order that failed to save.
+ Save the order, record that an email is due, answer, and let a worker send it | Right. The customer needs to know the order is saved. The email can arrive a minute later.
- Queue the saving of the order too, and answer at once | You'd say "done" before knowing whether the last box was still there.
@end

A **queue** like this costs something: a second program to run, and you must notice when it stops. For 300 orders a week it can be a table in your database.

## Keep it boring

Every new technology brings failures you haven't met. Start with a **monolith**: one application, released as one thing, with tidy modules inside. Splitting it into **microservices**, small applications that call each other over the network, helps when separate teams must release on their own.

You also choose to **build or buy**. Buy what's hard and the same everywhere, such as taking card payments. Build what makes this product itself.

@chat Choosing the stack
Devon, your teammate, is excited. There are two of you and eight weeks.
== goal
4
== script
[a] Devon: Five microservices, a new database I read about, and a queue between everything. It'll scale.
> That's silly. -> fight (-2) Now it's about pride rather than the product.
> How many orders do we expect on a busy week? -> load (2) A number turns an argument into a calculation.
> OK, sounds modern. -> big (-3) Two people now run five services before the first order.
[load] Devon: The market manager says around 300.
> One app and one PostgreSQL database will handle that with lots of room. What would the new database give us that it can't? -> need (2) You ask what problem the new thing solves.
> 300 is nothing, you're wrong about everything. -> fight (-2) Right about the number, wrong about the colleague.
[need] Devon: Honestly? I want to learn it.
> That's a good reason for a side project. Here, let's use what we both know, and keep orders in their own module so they could be split out later. -> done (2) The wish is respected, and the door stays open.
> Fine, use it for the orders. -> big (-2) The most important data goes into the tool nobody knows.
[fight] Devon: Then you design it.
END Nobody's listening now, and the decision gets made by whoever types first.
[big] Devon: Great, I'll start setting up the servers.
END Week six, and there are a lot of servers and no checkout.
[done] Devon: Deal. Can we write down why, so I don't reopen it next month?
END One app, one familiar database, and the reasons on record.
== debrief
Choose what your team can run at 2 am. Ask for the number, then for the problem the new tool would solve.
@end

Some choices deserve more care than others. Jeff Bezos wrote of **two-way doors** and one-way doors. What can be undone cheaply, decide quickly. What can't, look at slowly.

@sort Can it be undone cheaply?
== buckets
Easy to reverse
Hard to reverse
== items
1 Which library draws the pickup-day calendar | It sits behind one screen. Swapping it takes a day.
2 Which database holds two years of orders | All the data and much of the code would have to move.
1 The wording of the confirmation email | Change it and release.
2 The web address printed on every stall's sign | The signs and people's bookmarks are out of your hands.
1 Whether the worker checks its list every 10 or 60 seconds | One setting.
2 Deleting each order's price and reading the product's current price instead | The old prices are gone for good.
== why
Spend the meeting on the second bucket. For the first, try one and change your mind later.
@end

## Write down the reason

Months later, someone asks "why on earth one database?" With the reason lost, they can only accept the choice blindly or reverse it blindly. An **architecture decision record**, or ADR, prevents that. Michael Nygard described the format in 2011.

@rule What an ADR holds
| Heading | What goes in it |
|---|---|
| **Title** | a number and the decision. Numbers are never reused. |
| **Status** | proposed, accepted, deprecated (no longer applies) or superseded (replaced by a later one) |
| **Context** | the facts and limits, stated neutrally |
| **Decision** | a full sentence starting "We will" |
| **Consequences** | what follows, good **and** bad |

Keep it to a page or two, beside the code. When a decision changes, leave the old record, mark it superseded and link to the new one.
@end

@walk text From forces to consequences
== step
| Title = 2. Send order emails from a worker
The title states one decision.
== step
| Status = proposed
Nobody has agreed yet, and the record says so.
== step
| Context = The email service can take 30 s. Customers need to know at once that the order is saved. Two developers.
Facts only. A reader who disagrees with the decision should still agree with this part.
== step
| Decision = We will save each due email in a database table, and a worker will send it.
Active and specific. "We could consider queuing" would decide nothing.
== step
| ask: Which of these belongs under Consequences? :: The worker is a second thing to run and watch. | Queues are the modern way. | Devon prefers it.
| Consequences = Orders stay fast. Emails can be retried. The worker is a second thing to run and watch.
The bad part matters as much as the good. A record with only good news was written to win, and the reader learns nothing about when to revisit it.
== step
| Status = accepted
The team agrees. From now on the record isn't rewritten, only superseded.
@end

@open Write the ADR for "one app and one PostgreSQL database" for the market. Use the headings Status, Context, Decision and Consequences.
== model
**1. One web app with one PostgreSQL database**

**Status:** accepted.

**Context:** two developers, eight weeks, about 300 orders a week. Both know the language and the database. A stall must never sell more than it has.

**Decision:** we will build one web app with one managed PostgreSQL database, with orders, stock and accounts in separate modules.

**Consequences:** one thing to release and watch, and stock can be checked in one transaction (a group of database changes that all happen or none). All parts release together, and a fault in one can take down the rest. We'll revisit if a second team joins or one part needs far more capacity.
== rubric
- Context gives facts and limits, with numbers, without taking sides
- The decision is a clear "We will" sentence
- Names at least one downside
- Says what would make you reconsider
@end

@deep Design documents
For a big change, teams write a longer **design document** before deciding: goals, what it deliberately won't try to do, the options considered, the risks, and how it'll be brought to users.
@end

@ask
? How do I know which stack is "boring"?
It's been used in production for years, its errors turn up in searches, your team knows it or can hire for it, and it gets security fixes.
? Should diagrams be exact?
They should be true. A rough drawing that's current beats a detailed one from last year, so keep it beside the code and update both together.
? When do I need caches, queues and extra copies of the database?
When you've measured a load problem that one of them solves. Add one when you can name the number that's too high.
@end

@card What does a context diagram show? :: Your system as one box, with the people and outside systems around it.
@card What goes in an ADR? :: Title, status, context, decision and consequences, including the downsides.
@card What do cohesion and coupling measure? :: Cohesion: how well the things inside a module belong together. Coupling: how much modules depend on each other's insides.
@card What happens to an ADR when the decision changes? :: It stays, marked superseded, and a new one records the new decision.
