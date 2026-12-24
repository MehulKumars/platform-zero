---
title: Architecture that fits
goal: Draw a system others can follow, choose a sensible stack, and record why.
min: 16
needs: ship/scope
---
A farmers' market wants customers to order vegetables during the week and collect them on Saturday. Before writing code, you draw it. Here's a first attempt.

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

The **C4 model** draws a system at four levels of zoom. The first two do most of the work. A **context** diagram shows your system as one box, with the people and outside services around it. A **container** diagram opens that box into the things that run separately: web app, database, background worker. Here "container" doesn't mean Docker.

@sort Which drawing does each thing belong in?
== buckets
Context
Container
Leave it out
== items
1 Stall holders, who list their produce | People who use the system.
1 The payment company's service | An outside system you depend on.
2 The PostgreSQL database | A separate running part inside your system.
2 A job that emails pickup lists on Friday night | A separate process.
3 The `formatPrice` function | Code detail that changes weekly. The code itself shows it.
3 Which CSS file styles the basket | Not architecture.
== why
Draw for a reader with a question. Context answers "what is this and who touches it?" Containers answer "what do we have to run?"
@end

## Start with the data

Screens get redesigned and frameworks get replaced. Data stays, and changing its shape once it's full of real orders is slow work. So name the things and how they relate first: stalls have products, customers place orders, orders contain items. Then ask what must never happen, such as selling the same last box of tomatoes twice, and decide which part of the system prevents it.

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

## Boring is a feature

Every new technology brings failures you haven't met and questions few people have answered. Spend that risk only where it buys something. And start with a **monolith**: one application, one deployment, tidy folders inside. Splitting it into **microservices** helps when separate teams must release on their own, and costs you network calls that fail.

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
> That's a good reason for a side project. Here, let's use what we both know, and keep orders in their own folder so they could be split out later. -> done (2) The wish is respected, and the door stays open.
> Fine, use it for the orders. -> big (-2) The most important data goes into the tool nobody knows.
[fight] Devon: Then you design it.
END Nobody's listening now, and the decision gets made by whoever types first.
[big] Devon: Great, I'll start the Kubernetes files.
END Week six, and there's a lot of infrastructure and no checkout.
[done] Devon: Deal. Can we write down why, so I don't reopen it next month?
END One app, one familiar database, and the reasons on record.
== debrief
Choose what your team can run at 2 am. Ask for the number, then for the problem the new tool would solve.
@end

An **architecture decision record**, or ADR, is a short file kept with the code, one per decision that's hard to reverse. It records the context, the decision and its consequences, including the bad ones. When a decision changes, write a new record and mark the old one as replaced.

@open Write the ADR for "one app and one PostgreSQL database" for the market. Use the headings Status, Context, Decision and Consequences.
== model
**ADR 1: One web app with one PostgreSQL database**

**Status:** accepted.

**Context:** two developers, eight weeks, about 300 orders a week. Both know TypeScript and SQL. An order must never sell more than a stall has.

**Decision:** one Next.js app, one managed PostgreSQL database. Orders, stock and accounts live in separate folders.

**Consequences:** one thing to deploy and watch, and stock can be checked in one transaction. All parts release together, and a fault in one can take down the rest. Revisit if a second team joins or one part needs far more capacity.
== rubric
- Context gives facts and limits, with numbers
- The decision is one clear sentence or two
- Names at least one downside honestly
- Says what would make you reconsider, or gives a status
@end

@ask
? How do I know which stack is "boring"?
It's been used in production for years, errors are searchable, your team knows it or can hire for it, and it gets security fixes.
? Should diagrams be exact?
They should be true. A rough drawing that's current beats a detailed one from last year, so keep it in the repository and update it with the code.
? When do I need system design ideas?
Caches, queues and replicas solve measured load problems. Add one when you can name the number that's too high.
@end

@card What does a context diagram show? :: Your system as one box, with the people and outside systems around it.
@card What goes in an ADR? :: Status, context, the decision and its consequences, including the downsides.
@card Why start with a monolith? :: One thing to build, deploy and debug. Split when separate teams or loads force it.
