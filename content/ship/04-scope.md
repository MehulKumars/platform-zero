---
title: Scope, slices and estimates
goal: Cut work into thin useful pieces, estimate in ranges and protect the date.
min: 30
needs: ship/stories
---
A food bank wants volunteers to sign up for shifts online. It opens in six weeks, and you're the only developer.

@quiz Which plan is safest?
- Weeks 1 and 2 the database, 3 and 4 the server, 5 and 6 the screens | Nothing can be tried until week five. If you run late, there's nothing to use.
+ Week 1, a volunteer can sign up for one shift, saved and live. Then add to it each week | Right. You have something real from the start, and running late only means fewer extras.
- Build every screen first with fake data, then connect them | It looks finished long before it works, and that misleads everyone.
@end

**Scope** is the list of what you've agreed to build. A **vertical slice** goes through screen, server and data, and does one small useful thing. A **layer** builds one of those across the whole product, and helps nobody until the others exist.

@sort Slice or layer?
== buckets
Vertical slice
Layer
== items
1 A volunteer picks Saturday morning and sees it confirmed | A person gets something done.
2 Design all the database tables | Necessary work, but nobody can use a table.
1 A coordinator sees who's coming on Saturday | Small, and useful the day it ships.
2 Write every API endpoint | All middle, no ends.
1 A volunteer cancels, and the place opens up again | One whole action.
2 Style every page | There's nothing to judge until the pages do something.
== why
Ask of each piece: could someone use it on Friday? If so, you can show it, learn from it and stop there if you must.
@end

## Must, should, could, won't

**MoSCoW** sorts work into four piles. **Must**: without it, there's no point releasing. **Should**: important, but there's a painful workaround. **Could**: nice if there's time. **Won't this time**: agreed as out, and written down so it doesn't creep back. The method's own guidance is that musts should typically take no more than 60 percent of the effort, so a surprise eats a "could" and not your deadline.

@sort Six weeks, one developer. Sort the wishes.
== buckets
Must
Should
Could
Won't this time
== items
1 Sign up for a shift | The whole point.
1 Refuse sign-ups when a shift is full | Without it, twenty people arrive for six places and trust is gone.
2 A reminder the day before | It matters, and the coordinator can send messages by hand for now.
3 A badge after ten shifts | Pleasant. Nothing breaks without it.
4 A phone app in the app stores | A web page does the job. Say so now, in writing.
2 Volunteers can cancel online | They can ring or message instead, but the coordinator will feel it.
== why
If everything is a must, you haven't prioritised. Ask: "Would you delay the opening for this?"
@end

An **MVP**, minimum viable product, is the smallest thing you can release that tests whether your idea works for real people. It does a little, properly: it keeps data safe and works on people's phones.

## Estimate in ranges

An **estimate** is a forecast of how long something will take, made before you know. "Three days" sounds like a promise. "Probably three, could be two, could be eight if the old volunteer list is a mess" is the truth, and it names the **risk**: the thing that could go wrong.

@rule How to estimate a piece of work
1. **Break it down** until each piece is a few days at most. A piece you can't break down is one you don't understand yet.
2. Give three numbers: **low**, **likely** and **high**.
3. Compare with the **actuals**, how long similar pieces really took. This is called using a **reference class**.
4. Separate **effort** (hours of work) from **calendar time** (when it's done). Meetings, reviews, interruptions and waiting for answers all sit between them.
5. When you can't give a range at all, run a **spike**: a short investigation with a fixed time limit, such as one day trying to import the old list. Its result is knowledge, and the code is thrown away.
6. **Re-estimate** whenever you learn something.
@end

A review of industry surveys found that 60 to 80 percent of software projects ran over their effort or time estimates, by about 30 to 40 percent on average. So your own past actuals are worth more than your optimism today.

@why Why adding the likely numbers comes out short
Take a task that is likely 3 days, at best 2 and at worst 8. It can finish 1 day early or 5 days late. The good luck is small and the bad luck is big, so over many such tasks the average is well above 3.

Add up six likely numbers and you've assumed that nothing overruns. Unknown work doesn't shrink because somebody promised it would.

The opposite mistake is adding all the high numbers. That assumes everything goes wrong at once, and you'd never be given the job. A range with a stated confidence sits between the two, and you'll compute one below.
@end

Some teams estimate in **story points**: a number for how big a story is compared with others, so a 4 is about twice a 2. **Velocity** is how many points the team finished in a recent Sprint. It helps a team plan its next one. Points aren't hours, and neither idea is part of the official Scrum Guide.

@quiz A manager says: "Team A finishes 30 points a Sprint and team B finishes 45. Team A needs to work harder." What's wrong?
- Nothing, as long as both teams use the same kind of numbers | Each team decides for itself what a point is. The same numbers don't mean the same sizes.
+ Points are each team's own relative sizes, and once velocity is a target, the estimates grow | Right. Team A can "reach 45" tomorrow by calling every 2 a 3, without building anything more.
- The manager should convert points to hours first | There's no fixed rate. Points were chosen to avoid claiming that precision.
@end

## Order and the longest path

Some pieces can't start until others finish. That's a **dependency**. The longest chain of dependent pieces is the **critical path**: it decides the earliest finish, however many tasks run beside it. Here assume someone is free for each task, so unrelated ones run side by side.

@viz Six tasks, one finish date
The number under each task is the day it can finish. Watch which chain sets the last one.
== draw
days = {"database": 2, "signup": 4, "import": 5, "rota": 3, "reminders": 2, "launch": 1}
needs = {"database": [], "signup": ["database"], "import": [], "rota": ["signup"], "reminders": ["signup", "import"], "launch": ["rota", "reminders"]}
at = {"database": (0, 0), "signup": (1, 0), "rota": (2, 0), "import": (1, 1.4), "reminders": (2, 1.4), "launch": (3, 0.7)}
edges = [(n, t) for t in days for n in needs[t]]
def finish():
    end = {}
    for t in days:
        end[t] = days[t] + max([end[n] for n in needs[t]], default=0)
    return end
end = finish()
def draw(known, **kw):
    sub = {t: (f"{days[t]}d, done day {end[t]}" if t in known else f"{days[t]}d") for t in days}
    return graph(edges, nodes=list(days), at=at, sub=sub, directed=True, **kw)
show(draw([]), vars(total_work=sum(days.values())), note="Six tasks with their lengths in days. An arrow means the first must finish before the second starts. Added up, the work is 17 days.")
show(draw(["database", "import"], hi=["database", "import"]), note="**database** and **import** need nothing, so both start on day 0 and run side by side.")
show(draw(["database", "import", "signup"], hi=["signup"]), note="**signup** waits for the database: 2 + 4 = day 6.")
show(draw(["database", "import", "signup", "rota", "reminders"], hi=["reminders"]), note="**reminders** needs both signup (day 6) and import (day 5). It waits for the later one: 6 + 2 = day 8.")
path = [("database", "signup"), ("signup", "rota"), ("rota", "launch")]
show(draw(list(days), path=path, ok=["database", "signup", "rota", "launch"]), note="**launch** waits for rota (day 9) and reminders (day 8), so it's done on day 10. Follow the later one backwards: database, signup, rota, launch. That's the critical path.", ask=("The import turns out to take 8 days, not 5. When is launch done?", ["day 11", "day 13", "day 10"]))
days["import"] = 8
end = finish()
path = [("import", "reminders"), ("reminders", "launch")]
show(draw(list(days), path=path, ok=["import", "reminders", "launch"]), note="Three extra days on import cost the launch only one. It had 2 spare days before it mattered. Now import, reminders, launch is the longest chain: the critical path has **moved**.")
@end

A day lost on the critical path is a day lost at the end. A task off the path has spare time, called **slack**, until it uses it all up.

Some waits are outside your hands, such as a payment provider approving your account. List who you're waiting for and when you'll chase them, and start those waits on day one, because working harder won't shorten them.

@code js Find the critical path
Each task is `{ id, days, needs }`, where `needs` lists the ids that must finish first. Return `{ days, path }`: the day the whole project can finish, and the ids on the critical path in the order they're done. There are no circles, and no ties in the tests.
== starter
function criticalPath(tasks) {
  let days = 0;
  for (const t of tasks) days += t.days;
  return { days, path: tasks.map((t) => t.id) };
}
== solution
function criticalPath(tasks) {
  const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
  const longest = (id) => {
    const task = byId[id];
    let before = { days: 0, path: [] };
    for (const need of task.needs) {
      const chain = longest(need);
      if (chain.days > before.days) before = chain;
    }
    return { days: before.days + task.days, path: [...before.path, id] };
  };
  let best = { days: 0, path: [] };
  for (const t of tasks) {
    const chain = longest(t.id);
    if (chain.days > best.days) best = chain;
  }
  return best;
}
== tests
const task = (id, days, needs = []) => ({ id, days, needs });
check("a chain adds up", criticalPath([task("a", 1), task("b", 3, ["a"])]), { days: 4, path: ["a", "b"] });
check("side by side, the longer one counts", criticalPath([task("a", 2), task("b", 4)]), { days: 4, path: ["b"] });
check("waits for the slower of two", criticalPath([task("form", 2), task("list", 8), task("launch", 1, ["form", "list"])]), { days: 9, path: ["list", "launch"] });
check("tasks listed out of order", criticalPath([task("b", 2, ["a"]), task("a", 1)]), { days: 3, path: ["a", "b"] });
check("a long task with nothing around it can be the path", criticalPath([task("a", 1), task("b", 1, ["a"]), task("audit", 7)]), { days: 7, path: ["audit"] });
check("no tasks", criticalPath([]), { days: 0, path: [] });
== wrong
function criticalPath(tasks) {
  const last = [...tasks].sort((a, b) => b.days - a.days);
  return last.length ? { days: last[0].days, path: [last[0].id] } : { days: 0, path: [] };
}
== hint
The longest chain ending at a task is the longest chain ending at any of its needs, plus the task itself.
== hint
Write `longest(id)` that returns `{ days, path }` and calls itself for each need. Keep the one with most days.
== why
The finish is set by one chain. To finish sooner you have to shorten something on it, and after shortening it you look again, because another chain may now be the longest. Do the uncertain tasks on or near that chain first.
@end

## A date with odds on it

With a range for each task, you can let the computer play the project thousands of times, drawing a random length for each task every time. Then sort the totals. The **50th percentile** is the total that half the runs beat. The **85th** is one that 85 in 100 runs stay within.

@code js Forecast the finish
One developer does the tasks one after another. `draw(task, r)`, already written, turns a random number `r` from 0 to 1 into a length between `task.low` and `task.high`, with lengths near `task.likely` coming up most.

Write `forecast(tasks, runs, random)`. In each run, add up one drawn length per task, calling `random()` once for each. Return `{ p50, p85 }`, where the percentile `p` is the total at position `Math.ceil(p * runs / 100)`, counting from 1, in the sorted totals.
== starter
function draw({ low, likely, high }, r) {
  if (high === low) return low;
  const split = (likely - low) / (high - low);
  return r < split
    ? low + Math.sqrt(r * (high - low) * (likely - low))
    : high - Math.sqrt((1 - r) * (high - low) * (high - likely));
}

function forecast(tasks, runs, random) {
  const total = tasks.reduce((sum, t) => sum + t.likely, 0);
  return { p50: total, p85: total };
}
== solution
function draw({ low, likely, high }, r) {
  if (high === low) return low;
  const split = (likely - low) / (high - low);
  return r < split
    ? low + Math.sqrt(r * (high - low) * (likely - low))
    : high - Math.sqrt((1 - r) * (high - low) * (high - likely));
}

function forecast(tasks, runs, random) {
  const totals = [];
  for (let run = 0; run < runs; run++) {
    totals.push(tasks.reduce((sum, t) => sum + draw(t, random()), 0));
  }
  totals.sort((a, b) => a - b);
  const at = (p) => totals[Math.ceil((p * runs) / 100) - 1];
  return { p50: at(50), p85: at(85) };
}
== tests
const fixed = (n) => ({ low: n, likely: n, high: n });
check("no uncertainty, one answer", forecast([fixed(2), fixed(3)], 10, Math.random), { p50: 5, p85: 5 });
const steps = () => { let i = 0; return () => (((i++ * 37) % 100) + 0.5) / 100; };
const one = forecast([{ low: 0, likely: 0, high: 10 }], 100, steps());
check("p50 of one task", Math.round(one.p50 * 10) / 10, 2.9);
check("p85 of one task", Math.round(one.p85 * 10) / 10, 6.1);
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const five = forecast(Array(5).fill({ low: 2, likely: 3, high: 8 }), 4000, random);
check("half the runs take more than the likely days added up (15)", five.p50 > 20 && five.p50 < 23, true);
check("p85 is later, and far below the worst case (40)", five.p85 > five.p50 && five.p85 < 27, true);
== wrong
function draw({ low, likely, high }, r) {
  return low + r * (high - low);
}

function forecast(tasks, runs, random) {
  const totals = [];
  for (let run = 0; run < runs; run++) {
    totals.push(tasks.reduce((sum, t) => sum + draw(t, random()), 0));
  }
  totals.sort((a, b) => a - b);
  const at = (p) => totals[Math.ceil((p * runs) / 100) - 1];
  return { p50: at(50), p85: at(85) };
}
== wrong
function draw({ likely }) {
  return likely;
}

function forecast(tasks, runs, random) {
  const totals = [];
  for (let run = 0; run < runs; run++) {
    totals.push(tasks.reduce((sum, t) => sum + draw(t, random()), 0));
  }
  return { p50: totals[0], p85: totals[0] };
}
== hint
One run is a `reduce` over the tasks that adds `draw(task, random())`. Do that `runs` times and keep every total.
== hint
Sort numbers with `(a, b) => a - b`. Position `k` counting from 1 is index `k - 1`.
== why
Take five tasks, each likely 3 days, at best 2 and at worst 8. Half the runs finish within about 21 or 22 days, and you need about 25 to be right 85 times in 100. Now you can say which promise you're making: "I'd bet evens on the 22nd and I'm fairly sure of the 25th".
@end

## When the date is at risk

Say so as soon as your forecast moves past the date, not in the last week. Early, the owner can still cut a "should", move the date or bring help. Late, the only choices left are bad ones.

@chat "One small thing"
It's week four. Joseph, who runs the food bank, has an idea.
== goal
4
== script
[a] Joseph: Could volunteers also log their travel costs? It's only one little form.
> No. It's not in the plan. -> flat (-1) True, but he learns nothing, and the need doesn't go away.
> Sure, no problem. -> yes (-3) The date and the quality now pay for it, and he doesn't know.
> What's happening with travel costs today? -> why (2) Find out how much it matters first.
[why] Joseph: People hand in bus tickets and Ana types them up monthly. It's dull, but it works.
> We can do it. It's about three to five days, which would push out reminders. Which matters more for opening day? -> trade (3) You show the price and leave the choice with him.
> It can wait, it works already. -> flat (0) Likely right, but you decided for him.
[trade] Joseph: Reminders, easily. Can travel costs come later?
> Yes. I'll add it to the list for after opening, and we'll look at it in the first week of real use. -> done (2) A clear not-now, with a date to look again.
> Maybe. -> flat (-1) He'll hear yes.
[yes] Joseph: Wonderful! And mileage too?
END The form grows, testing gets squeezed, and the opening slips.
[flat] Joseph: Oh. All right.
END He stops bringing you ideas, including the ones you needed to hear.
[done] Joseph: Good. Reminders first.
END The plan holds, and Joseph made the call with the facts in front of him.
== debrief
Saying no rarely means using the word. Give the cost, name what it would push out, and let the owner choose. Then write the choice down.
@end

@open It's week three of six. The volunteer list is a mess, and your forecast for all musts and shoulds now ends ten days after opening. Write the message to Joseph.
== model
Joseph, I want to tell you now, while there's still room to choose. The old volunteer list needs far more cleaning than I expected, and with everything we agreed, I now expect to finish about ten days after opening.

Signing up and the limit on each shift will be ready on time. My suggestion: open with those, send reminders by hand for two weeks, and let people cancel by message. The alternative is to move the opening by two weeks.

Which do you prefer? I'd like to decide by Friday. I'll update you every Friday until we open.
== rubric
- Says early and plainly that the date is at risk, with the size of the slip
- Gives the reason without blame or long apology
- Says what will still be ready on time
- Offers choices with their costs, and asks for a decision by a date
@end

@ask
? My estimates are always too low. What helps?
Split the work smaller, list what you don't know, and write down how long each piece really took. After a month you have your own reference class.
? What if the client needs a fixed date?
Then fix the date and let the scope move. Agree which pieces drop first before you're late, while everyone's calm.
? Do I need thousands of simulated runs for a small job?
No. For a week of work, a range and the biggest risk in words is enough. The simulation shows why the range has to reach further up than down.
@end

@card What makes a slice vertical? :: It goes through screen, server and data, and lets someone do one useful thing.
@card What is the critical path? :: The longest chain of dependent tasks. It sets the earliest finish.
@card Why does adding up likely estimates come out short? :: Tasks overrun by more than they underrun, so the average is above the likely value.
@card Which part of a plan should you do first? :: The most uncertain one, while there's still time to change course.
