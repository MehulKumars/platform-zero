---
title: Architecture and decision records
goal: Draw the system, choose a stack and record why.
min: 30
needs: ship/scope
---
A farmers' market wants customers to order vegetables during the week and collect them on Saturday. **Architecture** is the set of choices about the parts of a system and how they talk, the ones that are expensive to change later. Before writing code, you draw it. Here's a first attempt.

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
.vague :: A box that names nothing | Say what it is and what it does: "Web app (Next.js): orders, stock, accounts".
.direct :: The browser talks to the database | Whatever runs in a browser can be changed by the person using it, so something you control has to check each request. Here that's your server.
.lonely :: A box nothing connects to | Who sends email, and when? Draw the arrow or remove the box.
== why
A useful diagram names each box, says what it's for, and labels each arrow. It also includes the people.
@end

## Two levels are usually enough

The **C4 model** draws a system at four levels of zoom, and its own guide says the first two are enough for most teams. A **context** diagram shows your system as one box, with the people and outside services around it. A **container** diagram opens that box into the applications and data stores that run: web app, database, background worker. Here "container" doesn't mean Docker.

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
3 The `formatPrice` function | Code detail that changes weekly. The code itself shows it.
3 Which CSS file styles the basket | Not architecture.
== why
Draw for a reader with a question. Context answers "what is this and who touches it?" Containers answer "what do we have to run?"
@end

## Start with the data and the demands

Screens get redesigned and frameworks get replaced. Data stays, and changing its shape once it's full of real orders is slow work. So name the things and how they relate first: stalls have products, customers place orders, orders contain items.

Then ask what must never happen, such as selling the same last box of tomatoes twice. These demands on how well the system behaves are **quality requirements**, and they drive the big choices. "Never oversell" points to one database that can check stock and save an order in a single step. "Works with a weak signal in the market hall" points to small pages.

@spot sql Which line will cause trouble?
== code
create table products (
  id integer primary key,
  stall_id integer not null references stalls(id),  ~~ Each product points at one stall.
  name text not null,
  price_paise integer not null  ~~ Money as whole paise avoids rounding errors.
);
create table orders (
  id integer primary key,
  customer_id integer not null references customers(id),
  items text, --!!
  pickup_date date not null  ~~ One order, one collection day.
);
== why
`items` will hold text such as `"3,7,7,12"`. The database can't check those products exist, count them or join to them. Use an `order_items` table with one row per product, a quantity, and the price **at the time of the order**. That price only looks like a copy: the product's price will change, and the receipt mustn't.
@end

## Cut it into modules

A **module** is a part of the code with a small front door: a few functions others may call, with everything else private. Two words judge where the walls go.

- **Cohesion** is how much the things inside one module belong together. An `orders` module with order rules has high cohesion. A `utils` folder with dates, tax and email has low cohesion.
- **Coupling** is how much one module depends on the insides of another. If the email code reads the orders tables directly, changing a column breaks email.

Aim for high cohesion and low coupling, so that one change lands in one place.

The next choice is how parts wait for each other. A **synchronous** call makes the caller wait for the answer: the customer must know now whether the order was accepted. **Queued** work is written to a list that a background worker handles later, so a slow or broken service doesn't hold up the customer.

@quiz The order page saves the order, then sends a confirmation email, then answers the browser. The email service sometimes takes 30 seconds. What would you change?
- Send the email before saving the order | The customer still waits, and now can get a confirmation for an order that failed to save.
+ Save the order, record that an email is due, answer the browser, and let a worker send it | Right. The customer needs to know the order is saved. The email can arrive a minute later and be retried if it fails.
- Queue the saving of the order too, and answer at once | Then you'd tell the customer "done" before you know whether the last box was still there.
@end

The queue costs something: a second program to run, and you must notice when it stops. For 300 orders a week it can be a table in your database that the worker reads.

You also choose whether to **build or buy**. Buy, or use a ready service, for what's hard and the same everywhere, such as taking card payments. Build what makes this product itself, such as how stalls set stock.

## Boring is a feature

Every new technology brings failures you haven't met and questions few people have answered. Spend that risk only where it buys something. Start with a **monolith**: one application, deployed as one thing, with tidy modules inside. Splitting it into **microservices**, small applications that call each other over the network, helps when separate teams must release on their own. It isn't a way to tidy code, and it adds network calls that fail.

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
END Week six, and there's a lot of infrastructure and no checkout.
[done] Devon: Deal. Can we write down why, so I don't reopen it next month?
END One app, one familiar database, and the reasons on record.
== debrief
Choose what your team can run at 2 am. Ask for the number, then for the problem the new tool would solve.
@end

## How much care a decision needs

Jeff Bezos wrote of **two-way doors** and one-way doors. A reversible decision can be undone cheaply, so make it quickly. One that's close to irreversible deserves a slow look.

@sort Can it be undone cheaply?
== buckets
Easy to reverse
Hard to reverse
== items
1 Which library draws the pickup-day calendar | It sits behind one screen. Swapping it takes a day.
2 Which database holds two years of orders | All the data and much of the code would have to move.
1 The wording of the confirmation email | Change it and deploy.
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
| **Title** | a number and the decision: "3. Send email from a worker". Numbers are never reused. |
| **Status** | proposed, accepted, deprecated (no longer applies) or superseded (replaced by a later record) |
| **Context** | the forces at work: facts and limits, stated neutrally |
| **Decision** | a full sentence starting "We will" |
| **Consequences** | what follows, good **and** bad |

Keep it to one or two pages, in the repository beside the code. When a decision changes, leave the old record, mark it superseded and link to the new one.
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
The bad part is as important as the good. A record with only good news was written to win an argument, and the reader learns nothing about when to revisit it.
== step
| Status = accepted
The team agrees. From now on the record isn't rewritten, only superseded.
@end

For a big change, teams write a longer **design document** before deciding: goals, non-goals (what it won't try to do), the options considered, risks, and how it'll be rolled out to users.

@open Write the ADR for "one app and one PostgreSQL database" for the market. Use the headings Status, Context, Decision and Consequences.
== model
**1. One web app with one PostgreSQL database**

**Status:** accepted.

**Context:** two developers, eight weeks, about 300 orders a week. Both know TypeScript and SQL. A stall must never sell more than it has.

**Decision:** we will build one web app with one managed PostgreSQL database, with orders, stock and accounts in separate modules.

**Consequences:** one thing to deploy and watch, and stock can be checked in one transaction (a group of database changes that all happen or none). All parts release together, and a fault in one can take down the rest. We'll revisit if a second team joins or one part needs far more capacity.
== rubric
- Context gives facts and limits, with numbers, without arguing
- The decision is a clear "We will" sentence
- Names at least one downside honestly
- Says what would make you reconsider
@end

@ask
? How do I know which stack is "boring"?
It's been used in production for years, its errors turn up in searches, your team knows it or can hire for it, and it gets security fixes.
? Should diagrams be exact?
They should be true. A rough drawing that's current beats a detailed one from last year, so keep it in the repository and update it with the code.
? When do I need caches, queues and replicas?
When you've measured a load problem that one of them solves. Add one when you can name the number that's too high.
@end

@card What does a context diagram show? :: Your system as one box, with the people and outside systems around it.
@card What goes in an ADR? :: Title, status, context, decision and consequences, including the downsides.
@card What do cohesion and coupling measure? :: Cohesion: how well the things inside a module belong together. Coupling: how much modules depend on each other's insides.
@card What happens to an ADR when the decision changes? :: It stays, marked superseded, and a new one records the new decision.
