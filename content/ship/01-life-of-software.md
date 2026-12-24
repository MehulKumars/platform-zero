---
title: The life of a product
goal: Name the stages a product goes through, and choose how a team should work through them.
min: 14
---
A gym pays to have a class booking app built. It opens in March, and members use it for the next five years.

@quiz Over those five years, where does most of the money usually go?
- Writing the first version | It's the part people picture and budget for, but it ends in a few months. The app lives for years.
+ Changing and looking after it once it's in use | Right. New rules, new phones, new payment provider, bugs, hosting. It adds up for as long as anyone uses it.
- Testing it before launch | Testing matters, but it's a slice of building, and building isn't the biggest slice.
@end

Robert Glass's often-quoted estimate is that maintenance takes 40 to 80 percent of what software costs, and that most of that is changes and additions rather than bug fixes. So a choice that saves a week now and makes every later change slower is rarely a saving.

## Eight stages

1. **Discover**: find the problem worth solving.
2. **Define**: agree what will be built, and how you'll know it works.
3. **Design**: decide what people see and how the parts fit.
4. **Build**: write it.
5. **Test**: check it does what you agreed, and doesn't break.
6. **Release**: put it in front of people.
7. **Run**: watch it, fix it, change it.
8. **Retire**: move people and data elsewhere, then switch it off.

This loop is called the **software development life cycle**, or SDLC. Small teams blur the stages, but someone still has to do each one.

@sort The gym's app, five years in one list. Where does each job belong?
== buckets
Decide what to make
Make it
Ship and look after it
End it
== items
1 Watch how the front desk handles a full class today | Discovery. You learn the problem before naming a solution.
1 Agree that a member can't book two classes at the same time | Definition. It's a rule to settle before anyone codes it.
2 Write the code for the waiting list | Building.
2 Try booking the last place from two phones at once | Testing, aimed at the spot where it's likely to break.
3 Turn booking on for one studio first | A careful release.
3 Get a message at 7 am because reminders stopped | Running it. This is where most of the years are spent.
4 Email members their booking history before the old app closes | Retiring includes giving people their data.
4 Delete stored card references and cancel the server | Data you no longer need is only a risk, and unused servers still send bills.
== why
The last bucket is the one plans forget. Every product ends, and ending it well is work.
@end

## Three ways through

**Waterfall** finishes each stage before starting the next. It fits when the rules are fixed and late changes are very expensive, such as software certified for a medical device. The risk is that users see nothing until the end. Even the 1970 paper usually credited with it, by Winston Royce, called the straight-line version risky.

**Agile** is a set of values, not a schedule: build in small pieces, show real software often, change the plan when you learn something.

**Scrum** is one way to be agile. Work happens in **sprints** of a fixed length, one month at most. The team picks a goal, builds, shows the result, and asks what to improve.

**Kanban** has no sprints. Work sits on a board in columns, and each column has a **work in progress limit**. When a column is full, you help finish something before starting something new.

@sort Which way of working fits each team best?
== buckets
Waterfall
Scrum
Kanban
== items
1 Firmware for an infusion pump, where the regulator approves a fixed specification | Changes after approval are slow and costly, so settle them first.
2 A new tutoring product, where the team learns what parents want as it goes | Regular short goals and reviews with real software suit discovery.
3 A support team fixing whatever customers report today | Priorities change daily. A sprint plan would be wrong by Tuesday.
3 Two people keeping a shop's website updated | A board and a limit is all the process they need.
2 Five developers who want a fixed rhythm for planning and showing the owner progress | The sprint gives that rhythm.
== why
These aren't rival religions. Many teams mix them: sprints for new features, a Kanban lane for urgent fixes.
@end

The limit sounds like a small rule. Try enforcing it.

@code js A board that says no
`move(board, card, to, limits)` returns a new board with the card moved to column `to`. If that column already holds its limit, return the board unchanged. A column without a limit takes any number. Don't change the board you were given.
== starter
function move(board, card, to, limits) {
  const next = {};
  for (const [name, cards] of Object.entries(board)) {
    next[name] = cards.filter((c) => c !== card);
  }
  next[to].push(card);
  return next;
}
== solution
function move(board, card, to, limits) {
  const limit = limits[to];
  if (limit !== undefined && board[to].length >= limit) return board;
  const next = {};
  for (const [name, cards] of Object.entries(board)) {
    next[name] = cards.filter((c) => c !== card);
  }
  next[to].push(card);
  return next;
}
== tests
const limits = { doing: 2 };
const fresh = () => ({ todo: ["waitlist", "refunds"], doing: ["reminders"], done: [] });
check("there's room, so it moves", move(fresh(), "waitlist", "doing", limits).doing, ["reminders", "waitlist"]);
check("and leaves its old column", move(fresh(), "waitlist", "doing", limits).todo, ["refunds"]);
const full = { todo: ["refunds"], doing: ["reminders", "waitlist"], done: [] };
check("a full column takes nothing more", move(full, "refunds", "doing", limits), full);
const finished = move(full, "reminders", "done", limits);
check("done has no limit", finished.done, ["reminders"]);
check("finishing makes room", move(finished, "refunds", "doing", limits).doing, ["waitlist", "refunds"]);
const before = fresh();
move(before, "waitlist", "doing", limits);
check("the old board is untouched", before, fresh());
== wrong
function move(board, card, to, limits) {
  if (board[to].length > limits[to]) return board;
  const next = {};
  for (const [name, cards] of Object.entries(board)) {
    next[name] = cards.filter((c) => c !== card);
  }
  next[to].push(card);
  return next;
}
== hint
`limits[to]` is `undefined` when the column has no limit.
== hint
Full means the number of cards is already **equal to** the limit, so compare with `>=` before moving anything.
== why
A full column is a signal. If "doing" holds two cards and both are stuck, the useful move is to unstick one, not to start a third.
@end

@chat The gym owner wants the whole plan
Farah owns the gym. She wants every feature listed, dated and priced for the next twelve months before you start.
== goal
4
== script
[a] Farah: I've been burned before. Give me the full list with dates, and build exactly that.
> Agile teams don't do plans. You'll have to trust us. -> no (-2) That isn't true, and it asks her to pay for something she can't see.
> What went wrong last time? -> past (2) Her demand comes from somewhere. Find out where.
> Sure, I'll write all twelve months. -> fixed (-1) You've promised detail that neither of you can know yet.
[past] Farah: We paid up front, heard nothing for eight months, and got something the front desk refused to use.
> Then let's not go months without you seeing it. A working booking screen in three weeks, tried by your front desk, and we plan the next piece together. -> plan (2) You answer her actual fear with something she can check.
> We're much better than them. -> no (-1) She has heard that before.
[plan] Farah: And the price? I can't sign a blank cheque.
> Fixed budget, flexible list. We build the most important things first, and you can stop after any three weeks with something that works. -> deal (2) The money is certain, and the scope is what moves.
> It'll cost whatever it costs. -> no (-2) Nobody can accept that.
[no] Farah: I'll ask someone else.
END No deal. She needed a way to stay in control, and didn't get one.
[fixed] Farah: Excellent. Month nine says "loyalty points". I'll hold you to it.
END You're now building guesses to a deadline, and the front desk still won't see anything for months.
[deal] Farah: Stop whenever I like, and keep what's built? I can live with that.
END You start with one booking screen, and a date to look at it together.
== debrief
A year-long detailed plan feels safe to the person paying. Early working software and a fixed budget give them more control than the plan would.
@end

@ask
? Is waterfall always wrong?
No. When requirements are stable and mistakes late on are dangerous or very costly, careful up-front work is sensible. Most web products aren't like that, because you learn what's needed by watching people use it.
? Do I need daily standups and story points to be agile?
No. Those are habits some teams find useful. The core is short loops: build something small, show it, adjust.
? We're two people. Do we need any of this?
A list, a limit of one or two things in progress each, and a weekly look at what you shipped. Add more only when something hurts.
@end

@card Where does most of a software product's cost usually fall? :: After release, in changing and running it.
@card What does a work in progress limit make a team do? :: Finish something before starting something new.
@card What's the difference between Scrum and Kanban? :: Scrum works in fixed-length sprints with a goal. Kanban is a continuous flow with limits on each column.
