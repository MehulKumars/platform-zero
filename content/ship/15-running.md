---
title: Keeping it running
goal: Notice harm early, lead an incident and write it up.
min: 30
needs: ship/releasing, api/errors-logs
---
A ticket shop's server is up. Its status page is green. For three hours, nobody has managed to buy a ticket, and the first anyone hears of it is an angry phone call.

@quiz Which check would have caught this?
- Is the server process running? | It was running the whole time.
- Is the processor below 80 percent? | A broken payment call uses hardly any.
+ Are purchases succeeding at the usual rate? | Right. Watch what people came to do.
@end

## What to watch

In [Errors and logs](#/learn/api/errors-logs) you met three kinds of signal. **Logs** record single events, **metrics** are numbers counted over time, and **traces** follow one request through every service it touches.

Write logs as **structured** lines, one JSON object each, so a program can filter them. Give every request an id, put it in every line that request produces, and show it in the error the customer sees. Then "it failed at ten past nine" becomes one search.

@rule The four golden signals
Google's book on running services says that if you can measure only four things about a service people use, measure these.

| Signal | Question | Ticket shop |
|---|---|---|
| Latency | How long does a request take? | time to confirm a purchase |
| Traffic | How much is being asked of it? | purchases attempted per minute |
| Errors | What share of requests fail? | failed or wrong purchases |
| Saturation | How full is it? | database connections in use, disk space |

Time failed requests separately from successful ones. A fast error can make the average look better while things get worse.
@end

@sort Which signal is each one?
== buckets
Latency
Traffic
Errors
Saturation
== items
3 One in twenty purchases ends in "something went wrong" | A share of requests failing.
4 The database allows 100 connections and 97 are taken | It's nearly full, though nothing has failed yet.
1 Buying a ticket now takes 6 seconds instead of 1 | Time taken.
2 Ten times the usual number of people opened the seat map | Demand.
3 The page answers "200 OK" with an empty list of events | A wrong answer is a failure, even with a success code. Only a check of the content sees it.
== why
Saturation is the early one: it can warn you before anyone is hurt. The other three describe what people are getting now.
@end

@code js Find the failing route
Each log line should be JSON like `{"route":"/buy","status":502}`, but some lines are plain text. Return the route with the biggest **share** of server failures (status 500 and up), as `{ route, failed, total }`. There is always at least one request.
== starter
function worstRoute(lines) {
  const count = {};
  for (const line of lines) {
    const { route, status } = JSON.parse(line);
    if (status >= 400) count[route] = (count[route] || 0) + 1;
  }
  return count;
}
== solution
function worstRoute(lines) {
  const routes = {};
  for (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const r = (routes[entry.route] ??= { route: entry.route, failed: 0, total: 0 });
    r.total++;
    if (entry.status >= 500) r.failed++;
  }
  return Object.values(routes).sort((a, b) => b.failed / b.total - a.failed / a.total)[0];
}
== tests
const line = (route, status) => JSON.stringify({ route, status });
const lines = ["Server started", ...Array(8).fill(line("/events", 200)), line("/events", 500), line("/events", 500), line("/buy", 200), line("/buy", 502), line("/seat", 404), line("/seat", 404), line("/seat", 200)];
check("the worst share wins, not the most failures", worstRoute(lines), { route: "/buy", failed: 1, total: 2 });
check("a 404 isn't a server failure", worstRoute([line("/a", 404), line("/a", 404), line("/b", 500), line("/b", 200)]).route, "/b");
== wrong
function worstRoute(lines) {
  const routes = {};
  for (const line of lines) {
    if (!line.startsWith('{')) continue;
    const e = JSON.parse(line);
    const r = (routes[e.route] ??= { route: e.route, failed: 0, total: 0 });
    r.total++;
    if (e.status >= 500) r.failed++;
  }
  return Object.values(routes).sort((a, b) => b.failed - a.failed)[0];
}
== hint
Skip lines that aren't JSON: `try` to parse, and `continue` in the `catch`.
== hint
Keep two counts for each route, all requests and failed ones, then compare `failed / total`.
== why
A 404 usually means someone asked for something that isn't there. Counting it as your failure buries the real ones.
@end

## Alerts

A **symptom** is something a user can feel, such as purchases failing. A **cause** is what's behind it, such as a full disk. Send urgent alerts for symptoms. There are many causes, including ones you haven't imagined, and all of those that matter show up as a symptom.

An alert that interrupts someone should be **urgent**, **something a person can act on**, and about harm that's happening or about to. A dashboard is for looking at when you already have a question. Nobody watches one at 3 a.m., so it can't replace an alert.

@sort What should each one do?
== buckets
Wake someone
Open a ticket
No alert
== items
1 Half of all purchases have failed for five minutes | Customers are hurt now, and waiting costs money.
2 The disk will be full in about ten days at this rate | It needs doing, in working hours.
3 Processor use touched 90 percent for a minute, and nobody noticed | Nothing was harmed. It can stay on a graph.
2 One nightly report failed and will be retried tonight | Someone should look, but not at 3 a.m.
1 No ticket has sold for twenty minutes on a sale morning | No sales on a sale morning means something is wrong, even if no error shows.
== why
Alerts that need no action teach people to ignore the phone. Delete them or demote them.
@end

Each alert that wakes someone should link to a **runbook**: a short page saying what the alert means, how to confirm it, the first things to try, and who to ask. It's written on a calm day for a tired reader.

## How much failure is acceptable

A team might promise that 99.9 percent of purchases succeed over 30 days. The other 0.1 percent is the **error budget**: with a million purchases, 1,000 may fail. Plenty left means you can ship boldly. Nearly spent means slow down and fix reliability.

The **burn rate** says how fast you're spending it. It's the share of requests failing now, divided by the share you're allowed. At burn rate 1 the budget lasts exactly the 30 days. At burn rate 10 it's gone in 3.

@code js How fast is the budget going?
`burn(target, requests, failures)` takes a target such as `99.9` (percent that must succeed) and what happened in the last hour. Return `{ rate, daysToEmpty }`: the burn rate, and how many days a full 30 day budget would last at that rate. Round both to 1 decimal. With no failures, `daysToEmpty` is `null`.
== starter
function burn(target, requests, failures) {
  return { rate: failures / requests, daysToEmpty: 30 };
}
== solution
function burn(target, requests, failures) {
  const allowed = (100 - target) / 100;
  const rate = failures / requests / allowed;
  const round = (n) => Math.round(n * 10) / 10;
  return { rate: round(rate), daysToEmpty: rate === 0 ? null : round(30 / rate) };
}
== tests
check("exactly on the limit", burn(99.9, 10000, 10), { rate: 1, daysToEmpty: 30 });
check("one percent failing against 99.9", burn(99.9, 2000, 20), { rate: 10, daysToEmpty: 3 });
check("a looser target burns more slowly", burn(99, 2000, 20), { rate: 1, daysToEmpty: 30 });
check("half the allowance", burn(99.5, 4000, 10), { rate: 0.5, daysToEmpty: 60 });
check("nothing failed", burn(99.9, 500, 0), { rate: 0, daysToEmpty: null });
== wrong
function burn(target, requests, failures) {
  const rate = failures / requests / (1 - target);
  return { rate, daysToEmpty: 30 / rate };
}
== wrong
function burn(target, requests, failures) {
  const rate = failures / requests / ((100 - target) / 100);
  return { rate: Math.round(rate * 10) / 10, daysToEmpty: Math.round((30 / rate) * 10) / 10 };
}
== hint
The allowed share of failures for a target of `99.9` is `(100 - 99.9) / 100`.
== hint
`Math.round(n * 10) / 10` rounds to 1 decimal. Dividing by a rate of 0 gives `Infinity`, so handle that case yourself.
== why
The rate tells you how to react. A burn rate of 10 has days to spare only if it stops soon, so it wakes someone. A rate of 1.2 will overspend by the end of the month, and can be a ticket.
@end

## When it goes wrong

An **incident** is trouble serious enough to need an organised response. Declare one early. Google's guidance is to declare if any of these is true: a second team is needed, customers can see the problem, or an hour of concentrated work hasn't solved it.

@rule Roles in an incident
| Role | Does |
|---|---|
| Incident commander | keeps the overall picture, hands out work, decides. Holds every role not handed to someone else |
| Operations | looks at the system and changes it. **Only** this role changes it |
| Communications | sends regular updates to the team, support and customers |
| Planning | handles what comes later: bugs to file, relief for tired people, a note of what was changed so it can be put back |

To hand over command, brief the new commander, say "you're now in command", wait for a clear yes, and tell everyone.

**Mitigate before you diagnose.** Stop the harm (switch off a flag, roll back, turn a feature away), keep the evidence, then look for the cause.
@end

@why Why roles, for three people in a chat window
Without them, two people fix the same thing in opposite ways. One restarts the server while another is reading its memory, and neither knows why the graphs moved. Support hears nothing, because everyone assumed someone else was telling them. Giving one person the picture and one the controls costs a moment at the start and saves those collisions. In a team of one you hold every role, and the list still reminds you to send the update.
@end

@quiz Twenty minutes into an incident, Ravi, who isn't in any role, sees what he thinks is the problem. What should he do?
- Fix it quickly and mention it afterwards | If it isn't the problem, the others now see changes they can't explain, and may undo each other's work.
+ Tell the commander or the operations lead, and let operations make the change | Right. One pair of hands on the system, and the idea still arrives.
- Keep quiet so he doesn't add noise | The idea may be the right one. It needs a route, not silence.
@end

@chat Saturday, 10:02. An alert says purchases are failing
You're on call. A big concert went on sale two minutes ago.
== goal
8
== script
[a] Alert: 40% of purchases are failing.
> Acknowledge it, and post in the team channel: "I'm on it. Purchases failing since 10:00. Next update 10:15." -> changed (2) Others know it's handled, and when they'll hear more.
> Start reading the payment code to find the bug. -> read (-1) People are failing to buy while you read.
[read] Priya: Support here. Phones are ringing. Is anyone looking?
> Yes. I'm checking what changed, and I'll update you at 10:15. -> changed (1) Late, but now they can tell callers something.
> Give me an hour. -> end_long (-2) Support has nothing to say, and you have no plan.
[changed] You: The deploy log shows a release at 09:50 that switched on a new seat map.
> Switch the seat map's flag off now. -> off (3) You stop the harm with the smallest, quickest change, before you know why.
> Work out why the seat map would break payments first. -> read2 (-1) A fine question for 11 o'clock.
[read2] Priya: Failures are at 70% now.
> Switching the flag off now. -> off (1) Yes. Do this sooner next time.
> Nearly understand it. -> end_long (-2) You're trading customers for curiosity.
[off] Alert: Failures have dropped to 1%.
> Buy a test ticket, watch for ten minutes, then post: "Mitigated at 10:09. Seat map is off. Cause not yet known." -> end_good (3) You checked it yourself and said what's known and what isn't.
> Post "Fixed!" and go back to bed. -> end_early (-1) Nothing is fixed yet, and you haven't checked.
[end_long] Priya: We're telling people to try again tomorrow.
END The sale is lost. Mitigate first, diagnose afterwards, and keep saying what you know.
[end_early] Priya: Um, some people were charged and got no ticket?
END The alert stopped, but the damage from those nine minutes is still there, waiting for someone to look.
[end_good] Priya: Thank you. I'll find anyone who was charged without a ticket.
END Seven minutes from alert to mitigation. Now the cause can be found without a clock running.
== debrief
The order: say you have it, stop the harm, check that it stopped, then find the cause. On a bigger team, one person leads, one fixes and one keeps everyone informed, so nobody does all three.
@end

## Afterwards

A **postmortem** is the written record of an incident: the impact, the timeline, what triggered it, the causes that let it happen, what went well, and actions that each have an owner and a date. Teams agree in advance what needs one, for example any lost data, anything customers saw, or any release that had to be rolled back.

It's **blameless**: it assumes people acted sensibly on what they knew, and asks why the system let a sensible action cause harm. Look for **several** causes. An outage almost always needs more than one thing to go wrong, and fixing any of them helps.

@walk text From alert to review
The same Saturday, written up on Monday.
== code
09:50  seat map switched on
10:00  sale opens, purchases start failing
10:02  alert, on-call acknowledges, incident declared
10:09  seat map switched off, failures stop
10:30  unpaid and double orders counted
Mon    postmortem, actions assigned
== step 1
| row Causes:
The **trigger** is the change that set things off. It's one item on the list, and it isn't the whole explanation.
== step 2
| row Causes: tested with 20 seats, not 2000
Harm begins. The first cause: the tests didn't look like a sale.
== step 3
| row Causes: tested with 20 seats, not 2000
| detected = 2 minutes after harm began
The timeline records how long detection took. If a customer had noticed first, that would be a finding of its own.
== step 4
| mitigated = 9 minutes after harm began
| row Causes: tested with 20 seats, not 2000 | changes allowed just before a sale
| ask: The team now knows the seat map broke it. Is the postmortem's "why" finished? :: No. Also ask why a change could go live ten minutes before a sale | Yes. The seat map was the root cause | Yes, once the person who switched it on is named
Turning the flag off worked. A second cause: nothing stopped a risky change at the worst moment.
== step 5
| row To do: refund double charges | contact buyers without tickets
Mitigated isn't the end. People were hurt during those nine minutes, and someone has to find them.
== step 6
| row Actions: load test a full venue (Asha, Fri) | freeze flags before sales (Ben, today)
Each action changes the system, names one person and has a date. "Be more careful" changes nothing.
@end

@order js Put the response to a new incident in order
== lines
console.log("the on-call person acknowledges the alert");
console.log("they see customers are affected and declare an incident");
console.log("the commander asks operations to switch off the new feature");
console.log("operations confirms that purchases succeed again");
console.log("communications reports that the harm has stopped");
console.log("the team works out why it broke");
console.log("the team writes the postmortem and assigns actions");
== extra
console.log("everyone tries their own fix at once");
console.log("find the root cause before changing anything");
== output
the on-call person acknowledges the alert
they see customers are affected and declare an incident
the commander asks operations to switch off the new feature
operations confirms that purchases succeed again
communications reports that the harm has stopped
the team works out why it broke
the team writes the postmortem and assigns actions
== why
Harm is stopped, and checked to be stopped, before anyone says so. The cause is studied once nobody is being hurt by the delay.
@end

@open Rewrite this write-up: *"Outage caused by Sam, who turned on the seat map without testing it properly. Sam will be more careful."*
== model
**Impact:** 40 to 70 percent of purchases failed from 10:00 to 10:09. **What happened:** the new seat map was switched on at 09:50, minutes before a big sale, and it failed under load. **Why it could:** tests used 20 seats, not 2,000, and nothing stops a release just before a sale. **What helped:** the flag turned it off in seconds. **Actions:** load test with a full venue (Asha, by Friday). No flag changes in the two hours before a sale (Ben, today). Refund anyone charged without a ticket (Priya, today).
== rubric
- Says what customers experienced, and for how long
- Names more than one contributing cause, in the process and the system, not a person's carelessness
- Records what went well
- Gives each action an owner and a date
- "Be more careful" isn't one of the actions
@end

@ask
? I'm one person with a small app. Do I need all this?
Start with error tracking, an outside check that tries your main action every few minutes, and logs you can search. Add more when a question can't be answered.
? What mustn't go into logs?
Passwords, tokens, card numbers, and personal details you don't need. Logs are copied to many places and kept a long time.
? Who should be on call?
People who can fix things, on a fair rota, with time off after a bad night. An alert nobody is responsible for won't be answered.
@end

@card What are the four golden signals? :: Latency, traffic, errors and saturation.
@card What is an error budget? :: The amount of failure your target allows. When it's nearly spent, work on reliability before new features.
@card An incident starts. What comes before finding the cause? :: Say you're handling it, then stop the harm.
@card Who changes the system during an incident? :: Only the operations role, so changes don't collide.
