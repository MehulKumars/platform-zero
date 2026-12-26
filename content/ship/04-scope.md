---
title: Scope, slices and estimates
goal: Cut work into thin useful pieces, estimate in ranges and protect the date.
min: 20
v: 2
needs: ship/stories
---
A food bank wants volunteers to sign up for shifts online. It opens in six weeks, and you're the only developer.

@quiz Which plan is safest?
- Weeks 1 and 2 the database, 3 and 4 the server, 5 and 6 the screens | Nothing can be tried until week five. If you run late, there's nothing to use.
+ Week 1, a volunteer can sign up for one shift, saved and live. Then add to it each week | Right. You have something real from the start, and running late only means fewer extras.
- Build every screen first with fake data, then connect them | It looks finished long before it works, and that misleads everyone.
@end

**Scope** is the list of what you've agreed to build. The safest plan cuts it into **vertical slices**: each goes through screen, server and data, and does one small useful thing.

@pic Slices and layers
<svg viewBox="0 0 460 230">
  <text class="soft" x="115" y="22">built in layers</text>
  <rect class="box" x="10" y="34" width="210" height="44" rx="6"/>
  <text x="115" y="61">screens: week 5</text>
  <rect class="box" x="10" y="86" width="210" height="44" rx="6"/>
  <text x="115" y="113">server: week 3</text>
  <rect class="box" x="10" y="138" width="210" height="44" rx="6"/>
  <text x="115" y="165">data: week 1</text>
  <text class="soft" x="345" y="22">built in slices</text>
  <rect class="main" x="240" y="34" width="66" height="148" rx="6"/>
  <text x="273" y="113">sign</text>
  <rect class="box" x="312" y="34" width="66" height="148" rx="6"/>
  <text x="345" y="113">full</text>
  <rect class="box" x="384" y="34" width="66" height="148" rx="6"/>
  <text x="417" y="113">list</text>
  <text class="soft" x="230" y="215">each slice can be used the week it's done</text>
</svg>
== alt
On the left, three stacked layers, none usable alone. On the right, three upright slices, each reaching from screen to data.
@end

## Cut the list

Even in slices, six weeks won't hold every wish. **MoSCoW** sorts them into four piles.

@rule The four piles
| Pile | Means |
|---|---|
| **Must** | without it, there's no point releasing |
| **Should** | important, but there's a painful way round it |
| **Could** | nice if there's time |
| **Won't this time** | agreed as out, and written down so it doesn't creep back |

The method's own guidance: musts should typically take no more than 60 percent of the effort. Then a surprise eats a "could" and not your date.
@end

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

The smallest thing you can release that tests whether your idea works for real people is the **MVP**, minimum viable product. It does a little, properly: it keeps data safe and works on people's phones.

## Estimate in ranges

An **estimate** is a forecast made before you know. "Three days" sounds like a date you've sworn to. "Probably three, could be two, could be eight if the old volunteer list is a mess" is the truth, and it names the **risk**: what could go wrong.

@pic Luck isn't even
<svg viewBox="0 0 460 130">
  <rect class="good" x="60" y="40" width="50" height="36" rx="4"/>
  <rect class="bad" x="110" y="40" width="250" height="36" rx="4"/>
  <circle class="solid" cx="110" cy="58" r="8"/>
  <text x="60" y="100">2 days</text>
  <text x="110" y="24">likely 3</text>
  <text x="360" y="100">8 days</text>
  <text class="soft" x="235" y="120">1 day of good luck, 5 of bad</text>
</svg>
== alt
A range from 2 to 8 days with the likely value at 3. There is far more room above the likely value than below it.
@end

So adding up six likely numbers comes out short: it assumes nothing overruns. Adding the high numbers assumes everything goes wrong at once. You want something between, with odds on it.

@rule How to estimate
1. **Break it down** into pieces of a few days at most.
2. Give three numbers: **low**, **likely** and **high**.
3. Compare with **actuals**, how long similar pieces really took. This is using a **reference class**.
4. Keep **effort** (hours of work) apart from **calendar time**: meetings, reviews and waiting sit between them.
5. Can't give a range? Run a **spike**: an investigation with a fixed time limit, whose code is thrown away.
6. **Re-estimate** whenever you learn something.
@end

Some teams use **story points**: a story's size compared with others, so a 4 is about twice a 2. **Velocity** is how many points a team finished in a recent Sprint, which helps it plan the next. Points aren't hours.

@quiz A manager says: "Team A finishes 30 points a Sprint and team B finishes 45. Team A needs to work harder." What's wrong?
- Nothing, as long as both teams use the same kind of numbers | Each team decides for itself what a point is. The same numbers don't mean the same sizes.
+ Points are each team's own relative sizes, and once velocity is a target, the estimates grow | Right. Team A can "reach 45" tomorrow by calling every 2 a 3, without building anything more.
- The manager should convert points to hours first | There's no fixed rate. Points were chosen to avoid claiming that precision.
@end

@deep How often estimates miss
A review of industry surveys by Moløkken and Jørgensen found that 60 to 80 percent of software projects ran over their effort or time estimates, by about 30 to 40 percent on average. So your own past actuals are worth more than your optimism today.

Story points and velocity aren't part of the official Scrum Guide.
@end

## The longest chain

Some pieces can't start until others finish. That's a **dependency**. The longest chain of dependent pieces is the **critical path**, and it decides the earliest finish. Here, someone is free for each task, so unrelated ones run side by side.

@viz Six tasks, one finish date
The number under each task is its length, and then the day it can finish.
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

@quiz Your payment provider takes about 10 working days to approve an account. Nothing else is waiting yet. When do you apply?
+ On day one | Right. Working harder won't shorten a wait that's outside your hands, so start it first and note when you'll chase it.
- When the payment screen is built | Then the whole project sits still for two weeks at the end.
- When you have a quiet day | The wait runs on the calendar, whether you're busy or not.
@end

## A date with odds on it

With a range for each task, a computer can play the project thousands of times, drawing a random length for each task every time. Here are five tasks, each at best 2 days, likely 3, at worst 8, done one after another.

@viz 4,000 runs of the same five tasks
The height of each bar is how many runs ended at that total.
== draw
import math
def draw(low, likely, high, r):
    split = (likely - low) / (high - low)
    if r < split:
        return low + math.sqrt(r * (high - low) * (likely - low))
    return high - math.sqrt((1 - r) * (high - low) * (high - likely))
seed = 7
def rnd():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed / 2147483647
runs = 4000
totals = sorted(sum(draw(2, 3, 8, rnd()) for _ in range(5)) for _ in range(runs))
counts = {d: 0 for d in range(12, 36)}
for t in totals:
    counts[min(35, max(12, round(t)))] += 1
top = max(counts.values())
def chart(extra=()):
    return plot(bars=[(d, c) for d, c in counts.items()], lines=[([(x, 0), (x, top)], label) for x, label in extra], x="days", y="runs", box=(11, 36, 0, top + 40))
p50 = totals[math.ceil(0.50 * runs) - 1]
p85 = totals[math.ceil(0.85 * runs) - 1]
show(chart(), vars(runs=runs), note="Each run adds five random lengths. The totals pile up in a hill.", ask=("The likely values add up to 15 days. Where is the middle of the hill?", ["well above 15", "at 15", "below 15"]))
show(chart([(15, "likely: 15")]), note="15 days, the likely numbers added up, sits far to the left. Very few runs finish that fast.")
show(chart([(p50, "50th percentile")]), vars(p50=round(p50, 1)), note=f"Half the runs finish within about **{p50:.0f} days**. This is the **50th percentile**, an even bet.")
show(chart([(p85, "85th percentile")]), vars(p85=round(p85, 1)), note=f"85 runs in 100 finish within about **{p85:.0f} days**. This is the **85th percentile**, the date to give when you want to be fairly sure.")
@end

@quiz Joseph asks when those five tasks will be done. Which answer is the most honest?
- "15 days." | That's the likely values added up, and hardly any run finishes by then.
- "40 days, to be safe." | That's every task at its worst, all at once. He'd find another developer.
+ "I'd bet evens on 21 working days, and I'm fairly sure of 25." | Right. He can see how sure you are and plan around it.
@end

## Say it early

The moment your forecast moves past the date, say so. Early, the owner can still cut a "should", move the date or bring help. Late, only bad choices are left.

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

Signing up and the limit on each shift will be ready on time. My suggestion: open with those, send reminders by hand for two weeks, and let people cancel by message. The other choice is to move the opening by two weeks.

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
@card When do you say the date is at risk? :: As soon as your forecast moves past it, while there are still good choices.
