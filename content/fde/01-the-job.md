---
title: What a forward deployed engineer does
goal: Explain the role, how an engagement runs and what it's judged by.
min: 25
---
An insurance company buys software that reads claim forms. In the demo it read 20 forms perfectly. In the company's own office it meets forms photographed on a desk, handwriting in the margins, and a rule that claims from one region go to a different team, which nobody wrote down.

Someone has to make the product work **there**. A **forward deployed engineer** (FDE) is an engineer who works closely with one customer, writes code that runs in real use, and stays responsible until the customer's problem is solved.

@quiz Three months in, which result shows that an FDE has succeeded?
- The project was delivered on the agreed date, with every item on the list | You can tick every item and still have built something nobody opens. Delivery to a list is how many consulting contracts are judged.
+ The claims team uses it for most new claims, and a claim now takes them less time | Right. Two things: people use it, and something the customer cares about has changed.
- The customer signed a bigger contract | Welcome news for your company, and it can happen before anything works. It's how sales is measured.
@end

## Where the job comes from

The data company Palantir made the role well known. It created it in the early 2010s and called these engineers **Deltas**. Until about 2016 it had more of them than regular software engineers.

Palantir put the difference in one line each. A regular product engineer (a "Dev") builds **one capability for many customers**. A Delta builds **many capabilities for one customer**. A capability is one thing the software can do, such as searching claims.

AI companies now hire for the same role. When these job posts were read in late 2026:

| Post | What it asked for |
|---|---|
| OpenAI | own discovery, technical scoping, system design, build and production rollout; travel up to 50% |
| Anthropic | production experience with large language models, strong Python; build inside customers' systems, including MCP servers and sub-agents; feed repeatable patterns back to product teams; about 25% travel |

**Discovery** means finding out what the problem really is. **Scoping** means deciding what you'll build first. **Production** means real people relying on it, as opposed to a demo. An MCP server, from the lesson on MCP, is a program that offers tools to a model.

## Four jobs that look alike

Titles differ from company to company, so read what the person actually does. These are the usual shapes.

| Role | Mainly does | Judged by |
|---|---|---|
| Solutions architect | advises, designs, builds proofs of concept, often around the sale | the customer chooses the product and has a sound design |
| Consultant | delivers what a specification says, agreed in advance | the deliverable matches the agreement |
| Product engineer | builds one capability that every customer gets | the product works and is used across customers |
| Forward deployed engineer | builds and runs whatever this customer needs to get the result | use at this customer, and the business result |

A **proof of concept** is a small build that shows something is possible. A **specification** is a written description of what to build.

@sort Who would usually do each task?
== buckets
Solutions architect
Consultant
Product engineer
Forward deployed engineer
== items
1 Before the contract, sketch how the product would connect to the buyer's login system and answer their architect's questions | Advice and design around the sale.
2 Deliver a 60-page process report and the migration script listed in the signed statement of work | The work is defined by a document agreed beforehand.
3 Add scanned-page support to the product, for all 300 customers | One capability, many customers.
4 Sit with the claims team, find that the region rule is missing, write the code for it and watch it run on Monday's claims | Found on site, built and owned until it works.
4 Get paged because last night's import for this customer failed, fix it, and tell their manager what happened | The one who built it for this customer owns it in production.
1 Build a two-day proof of concept so the buyer can see that their file format can be read | A proof of concept, to help a decision.
== why
The difference is mostly **what you own**. An FDE writes production code like a product engineer, talks to the customer like an architect or consultant, and is still there when it breaks.
@end

@why Why someone has to be there
Some products only work after they've been fitted to local data and local habits. The claim forms, the region rule and the old system that exports dates in an odd format can't be guessed from your own office.

People also can't list everything they do. The claims handler doesn't mention the region rule in a meeting, because to her it's not a rule, it's how Tuesdays go. You find it by watching her. The price of this way of working is that engineers are expensive, and one customer at a time doesn't grow the way a product does.
@end

## How an engagement runs

An **engagement** is the whole piece of work with one customer. OpenAI's head of FDE has described three phases, and they're a useful map anywhere:

1. **Scope.** A few days on site. Watch the work, map it, pick what's worth doing, and try ideas quickly.
2. **Validate.** Agree what "good enough" means, in numbers, and test against it. With AI this means **evals**, the fixed sets of test cases from the evals lesson.
3. **Deliver.** Build it on the customer's data and systems, show it, and get it used.

@walk text A week for Nadia, an imaginary FDE at the insurer
Watch how little of the week is typing code, and what each other part is for.
== step
| phase = scope
| Monday 09:00 = sits next to Irina, a claims handler
Irina processes 6 claims while Nadia watches. Nadia writes down each step and each program opened.
== step
| Monday 14:00 = notes: 2 of 6 claims needed a phone call for a missing policy number
This is a fact she saw, with a count. It beats "we often have missing data" from a meeting.
== step
| Tuesday = asks IT for read access to last month's claims
She asks early, because access can take weeks in a large company.
== step
| Wednesday = a script that pulls the policy number out of 50 real forms
| result = 41 right, 9 wrong
The script is rough on purpose. It answers one question: can this be done on their forms at all?
== step
| ask: 9 of 50 are wrong. What should Nadia do next? :: look at the 9 with Irina and sort them by cause | rewrite the script as a proper service first | report that it works 82% of the time and move on
| Thursday = 6 of the 9 are photos taken at an angle
Looking at the failures tells her what to fix. One cause explains most of them.
== step
| Friday 11:00 = tells the claims manager what works, what doesn't and what's next
| phase = validate
She reports the 9 failures along with the 41 successes. Next week they agree on how good it must be before anyone relies on it.
@end

## The script and the product

Sooner or later you'll see two ways to solve a customer's problem: a quick piece of code for them, or a change to your company's product that takes much longer.

@rule Choosing between a one-off and a product change
1. Do you know that this solves the problem? If not, build the cheapest thing that finds out. That's usually a one-off.
2. Have other customers needed it too? If several have, it belongs in the product.
3. Either way, tell the product team what was needed, who needed it and what you built.
4. Give every one-off an owner and a date to look at it again.
@end

@quiz A customer needs claims grouped by region. A script takes you one day, a product feature three weeks. You haven't seen this need before. What do you do?
- Wait for the product feature, so that no custom code exists | The customer waits three weeks to find out whether grouping is even what they needed.
- Write the script and keep it to yourself, since it's only one customer | If the next five customers need it, five FDEs write five scripts, and somebody maintains all of them.
+ Write the script, watch whether they use it, and send the product team a short note about the need | Right. You learn in a day whether it helps, and the need is on record in case it comes back.
@end

That note is the loop back to the product, and it's what stops every customer from becoming a separate pile of code. Palantir's platform teams turned what FDEs learned on site into features for everyone.

Practice varies. The newsletter The Pragmatic Engineer reported that by 2026 many FDE teams at most companies didn't seem to contribute code to the core product. Ask in an interview how a lesson from one customer reaches the product.

@code py Which needs should go back to the product?
Each request is a pair `(customer, need)`. Return the needs asked for by **at least 2 different customers**. Order them by number of customers, most first, and alphabetically when equal.
== starter
def to_product(requests):
    counts = {}
    for customer, need in requests:
        counts[need] = counts.get(need, 0) + 1
    return [need for need, n in counts.items() if n >= 2]
== solution
def to_product(requests):
    who = {}
    for customer, need in requests:
        who.setdefault(need, set()).add(customer)
    shared = [need for need in who if len(who[need]) >= 2]
    return sorted(shared, key=lambda need: (-len(who[need]), need))
== tests
R = [("Acme", "regions"), ("Acme", "regions"), ("Acme", "regions"), ("Birch", "photos"), ("Cedar", "photos"), ("Birch", "sso"), ("Cedar", "sso"), ("Dune", "sso"), ("Dune", "export"), ("Acme", "audit"), ("Birch", "audit")]
check("one loud customer isn't many", "regions" in to_product(R), False)
check("shared needs, biggest first, then by name", to_product(R), ["sso", "audit", "photos"])
check("nothing shared", to_product([("Acme", "a"), ("Acme", "b")]), [])
check("no requests", to_product([]), [])
== wrong
def to_product(requests):
    who = {}
    for customer, need in requests:
        who.setdefault(need, set()).add(customer)
    return [need for need in who if len(who[need]) >= 2]
== hint
The starter counts requests. Acme asked for regions three times. How many customers is that?
== hint
Keep a set of customer names for each need: `who.setdefault(need, set()).add(customer)`.
== hint
To sort by size downwards and then by name upwards, use the key `(-len(who[need]), need)`.
== why
A **set** holds each customer once, however often they ask. In real life the loudest customer can feel like the whole market, so count who, not how often.
@end

## What people get wrong about the job

"It's sales support." Some FDEs help win deals, but the defining part is owning working software after the customer has it. "The customer is always right." A customer can ask for ten things, and building all ten badly helps nobody. "We wrote lots of code for them, so we did well." Code that only one customer uses has to be maintained for as long as they use it.

@chat The operations head has a list
Femi runs operations at the insurer. It's week two. Keep his trust **and** keep the work focused on something you can finish.
== goal
5
== script
[a] Femi: While you're here: the region rule, a dashboard, an app for the adjusters, and can you fix our email filter?
> Sure, I'll start on all of them. -> yes (-2) Four things for one person means four half-built things.
> Those aren't what I was hired for. -> flat (-1) He hears that his problems don't interest you.
> Happy to hear all four. Which one costs your team the most right now? -> cost (3) You take him seriously and ask him to rank.
[yes] Femi: Great. When do I get them?
> Actually, let's choose one to do first. What hurts most? -> cost (1) Better late than never.
> Friday. -> promise (-2) You can't keep that.
[flat] Femi: So what are you here for?
> To cut the time a claim takes. Do any of the four do that? -> cost (2) You tie the list back to the goal you share.
> Read the contract. -> promise (-2) The conversation is over.
[cost] Femi: The region rule. Claims land with the wrong team and sit for two days. The dashboard is mostly because my director likes charts.
> Then region routing first. The other three go on a written list, and we look at it when routing is live. -> good (3) One thing now, and nothing is thrown away.
> I'll do the dashboard first, to please your director. -> promise (-1) You've heard where the cost is and walked away from it.
[good] Femi: Fine by me. Put the email filter at the bottom. Honestly, that's for our IT.
END Routing ships in two weeks. The list still exists, and Femi trusts you to say what you're not doing.
[promise] Femi: I'll tell my director.
END The date passes, or the wrong thing ships. Next time Femi adds "when you say Friday, do you mean it?"
== debrief
Saying yes to everything is a promise you'll break. Asking which item costs most turns a list into an order, and writing the rest down shows you haven't dropped it.
@end

@inspect Read this job post before you apply
The post calls the role "forward deployed". Click the lines that should change what you ask in the interview.
== html
<article>
<h3>Forward Deployed Engineer</h3>
<p>Northwind Analytics</p>
<ul>
<li class="pre">Run product demos and answer security questionnaires for prospects</li>
<li class="code">Write Python for internal tools</li>
<li class="own">Hand each deployment to the support team at go-live</li>
<li class="travel">Must be available to travel as needed</li>
<li class="quota">Variable pay tied to your sales target</li>
<li class="team">Work beside one engineer from the customer's team</li>
</ul>
</article>
== css
:host { font: 15px/1.5 system-ui; color: #1f2933; }
article { padding: 16px; }
h3, p { margin: 0 0 8px; }
ul { padding-left: 20px; }
li { margin-bottom: 10px; }
== issues
.pre :: All the work is before the sale | Demos and questionnaires for prospects are pre-sales work. Ask how much of the week is spent with customers who have already bought.
.own :: You don't own what you build | Handing over at go-live means you never see whether it gets used. Ask who fixes it in month three.
.travel :: Travel with no number | "As needed" could mean one day a month or four days a week. Ask for a figure, as other posts give one (25%, up to 50%).
.quota :: Paid like sales | A sales target pulls you towards promising things. Ask what you're measured on day to day.
== why
The title tells you little. Look for who you build for, whether the code runs in production, what you still own after launch, and how much you travel. Working beside the customer's engineer is a good sign: someone there will be able to run it after you.
@end

@open The insurer's head of IT asks: "So what exactly are you going to be doing in our systems?" Answer in about five sentences.
== model
"I'm an engineer from the product's side, here to get it working on your claims and in use by Irina's team. For the first week I mostly watch the work and ask for read access to a sample of last month's claims, with personal details masked where I don't need them. Then I'll build a small version on that data, and we'll agree with your team how accurate it must be before anyone relies on it. Anything that changes data or connects to another system goes through your review first. I'd like a named person on your side, so that someone there knows how it works when I leave."
== rubric
- Says in plain words what outcome you're there for
- Says what access you need and limits it
- Mentions that they review or approve changes
- Looks past your departure: who will run it
- No jargon the IT head would have to ask about
@end

@ask
? Do I have to be able to sell?
You won't usually negotiate contracts. You do have to explain what you're doing and why, to an engineer and to a managing director, and notice when the two need different words.
? Is it a job for beginners?
Posts often ask for several years of engineering already. The Anthropic one asked for 4 or more years in a technical role that faces customers. The habits in this course are useful long before that, in any job where someone else uses what you build.
? How is it different from a solutions engineer?
It varies by company. As a rule a solutions engineer works mostly before the contract, with demos and proofs of concept, and an FDE works mostly after it, with production code.
@end

@card What is a forward deployed engineer's success judged by? :: Real people at the customer use what was built, and a result the customer cares about has changed.
@card How did Palantir contrast a product engineer and an FDE? :: One capability for many customers, against many capabilities for one customer.
@card What stops each customer becoming a separate pile of code? :: Sending what you learned back to the product, so repeated needs become features.
