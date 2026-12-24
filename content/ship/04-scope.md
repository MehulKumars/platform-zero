---
title: Scope and slices
goal: Cut a product into thin useful pieces, estimate them honestly, and say no without losing the client.
min: 16
needs: ship/stories
---
A food bank wants volunteers to sign up for shifts online. It opens in six weeks, and you're the only developer.

@quiz Which plan is safest?
- Weeks 1 and 2 the database, 3 and 4 the server, 5 and 6 the screens | Nothing can be tried until week five. If you run late, there's nothing to use.
+ Week 1, a volunteer can sign up for one shift, saved and live. Then add to it each week | Right. You have something real from the start, and running late only means fewer extras.
- Build every screen first with fake data, then connect them | It looks finished long before it works, and that misleads everyone.
@end

A **vertical slice** goes through screen, server and data, and does one small useful thing. A **layer** builds one of those across the whole product, and helps nobody until the others exist.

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

**MoSCoW** sorts work into four piles. **Must**: without it, there's no point releasing. **Should**: important, but there's a painful workaround. **Could**: nice if there's time. **Won't this time**: agreed as out, and written down so it doesn't creep back. The method's own guidance is to keep musts to no more than about 60 percent of the effort, so a surprise eats a "could" and not your deadline.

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

An **MVP**, minimum viable product, is the smallest thing you can release that tests whether your idea works for real people. It isn't a broken version of the big product, and it isn't a throwaway demo. It does a little, properly: it keeps data safe and works on people's phones.

## Estimate with ranges

"Three days" sounds like a promise. "Two to five days, depending on whether the old list imports cleanly" is the truth, and it names the **risk**: the thing that could go wrong. Tasks also have **dependencies**: some can't start until others finish.

@code js When could it be done?
Each task has a best and worst case in days, and `needs` lists the tasks that must finish first. Assume someone is free for every task, so unrelated ones run side by side. Return `[earliest, latest]` for the whole project: the longest chain in the best case, and in the worst.
== starter
function finish(tasks) {
  let low = 0, high = 0;
  for (const t of tasks) {
    low += t.low;
    high += t.high;
  }
  return [low, high];
}
== solution
function finish(tasks) {
  const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
  const end = (id, key) => {
    const t = byId[id];
    return t[key] + Math.max(0, ...t.needs.map((n) => end(n, key)));
  };
  return ["low", "high"].map((key) => Math.max(0, ...tasks.map((t) => end(t.id, key))));
}
== tests
const task = (id, low, high, needs = []) => ({ id, low, high, needs });
check("a chain adds up", finish([task("a", 1, 2), task("b", 2, 3, ["a"])]), [3, 5]);
check("side by side, the longer one counts", finish([task("a", 1, 2), task("b", 3, 4)]), [3, 4]);
check("waiting for two things means waiting for the slower", finish([task("form", 2, 3), task("import", 1, 8), task("launch", 1, 1, ["form", "import"])]), [3, 9]);
check("listed out of order", finish([task("b", 2, 2, ["a"]), task("a", 1, 1)]), [3, 3]);
check("no tasks", finish([]), [0, 0]);
== wrong
function finish(tasks) {
  return [Math.max(0, ...tasks.map((t) => t.low)), Math.max(0, ...tasks.map((t) => t.high))];
}
== hint
A task's end is its own length plus the latest end among the tasks it needs.
== hint
Write a small function `end(id, key)` that calls itself for each id in `needs`, then take the biggest end over all tasks.
== why
In the third test, the form leads in the best case and the import in the worst. The import is a small task on a good day and the whole schedule on a bad one, so try it in week one.
@end

That's the rule for risk: do the uncertain part early, while there's still time to change the plan.

Some dependencies are outside your hands, such as a payment provider approving your account, or someone else's export of the volunteer list. List each with who you're waiting for and the date you'll chase it. Start those waits on day one, because working harder won't shorten them.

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
> Yes. I'll add it to the list for after opening, and we'll look at it in the first week of real use. -> done (2) A clear not-now, with a date to revisit.
> Maybe. -> flat (-1) He'll hear yes.
[yes] Joseph: Wonderful! And mileage too?
END The form grows, testing gets squeezed, and the opening slips.
[flat] Joseph: Oh. All right.
END He stops bringing you ideas, including the ones you needed to hear.
[done] Joseph: Good. Reminders first.
END The plan holds, and Joseph made the call with the facts in front of him.
== debrief
Saying no rarely means the word. Give the cost, name what it would push out, and let the owner choose. Then write the choice down.
@end

@ask
? My estimates are always too low. What helps?
Split the work until each piece is a few days at most, list what you don't know, and compare with how long similar things really took last time.
? Should I add up all the worst cases and promise that?
Not everything goes wrong at once, so the sum of worst cases is very cautious. Give the range, and say which risks push it to the high end.
? What if the client needs a fixed date?
Then fix the date and let the scope move. Agree which pieces drop first before you're late, while everyone's calm.
@end

@card What makes a slice vertical? :: It goes through screen, server and data, and lets someone do one useful thing.
@card What's an MVP? :: The smallest real release that tests whether the idea works for people. Small, but not broken.
@card Which part of a plan should you do first? :: The most uncertain one, while there's still time to change course.
