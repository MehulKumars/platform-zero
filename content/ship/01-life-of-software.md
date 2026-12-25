---
title: The life of a product
goal: Name the stages a product goes through, and choose how a team should work through them.
min: 25
---
A gym pays to have a class booking app built. It opens in March, and members use it for the next five years.

@quiz Over those five years, where does most of the money usually go?
- Writing the first version | It's the part people picture and budget for, but it ends in a few months. The app lives for years.
+ Changing and looking after it once it's in use | Right. New rules, new phones, a new payment provider, bugs, hosting. It adds up for as long as anyone uses it.
- Testing it before launch | Testing matters, but it's a slice of building, and building isn't the biggest slice.
@end

The work after release is called **maintenance**. Robert Glass, who spent decades writing about what goes wrong in software projects, put it at 40 to 80 percent of what software costs. By his figures, most of that is adding and changing things, with bug fixes the smaller part. So a choice that saves a week now and makes every later change slower is rarely a saving.

## Eight stages, and what each one leaves behind

A stage is finished when it leaves something another person can read or run. That written or working thing is its **output**.

| Stage | The question | What comes out |
|---|---|---|
| 1. Discover | What hurts, and for whom? | a **brief**, one page about the problem |
| 2. Define | What must be true when it works? | **acceptance criteria**, checks that give a yes or a no |
| 3. Design | What do people see, and how do the parts fit? | screens and a **decision record**, which says what was chosen and why |
| 4. Build | Write it | code |
| 5. Test | Does it do what was agreed? | a **tested build**, a runnable version that passed its checks |
| 6. Release | How do people get it? | the running product and a **release note**, which says what changed |
| 7. Run | Is it still working? | fixes, changes and a **runbook**, the steps for when something breaks |
| 8. Retire | How does it end without harming anyone? | a **retirement plan** |

The whole loop is called the **software development life cycle**, or SDLC. A team of two blurs the stages, but somebody still has to answer each question. Later lessons take them one at a time.

Release is near the middle of the story. The app's longest stage is the one after it.

Retiring has its own steps, in this order: tell people the date, give them a way to **export** their data (download it in a form something else can read), move whatever must be kept, delete the rest, then switch off servers and paid services. Data you no longer need can still leak, and a forgotten server still sends bills.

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
3 Write down what to do when reminders stop arriving | A runbook. It's written for the person who gets the message at 7 am.
4 Email members a file of their booking history before the old app closes | Retiring includes letting people take their data with them.
4 Delete stored card references and cancel the server | Data you no longer need is only a risk, and unused servers still cost money.
== why
The last bucket is the one plans forget. Every product ends, and ending it well is work that needs a date and an owner.
@end

## What ways of working really differ in

Every method goes through these questions. They differ most in **feedback time**: how long passes between deciding something and finding out whether it was right.

**Waterfall** finishes each stage before starting the next, so users may see nothing for months. **Agile** is a set of values, not a schedule: build in small pieces, show working software often, and change the plan when you learn something.

Agile teams still plan. They plan the next two weeks in detail and next year loosely, because they expect to learn things that change next year.

@why Why short loops
Suppose you assume members book a week ahead, and in fact they book on the way to the gym. Found on day three, that costs you one screen. Found in month eight, it has reminders, the waiting list and the refund rules built on top of it, and all of them need changing.

The cost of a wrong assumption grows with what's been built on it. So the less sure you are about what's needed, the shorter the loop you want. Winston Royce's 1970 paper is often credited with inventing waterfall. It called the plain version, with testing left to the end, "risky and invites failure".
@end

Waterfall still has a place. When the rules are fixed and a late change is very expensive, such as software certified for a medical device, careful work up front is sensible.

## Scrum and Kanban

**Scrum** is one way to be agile. Its official guide is short and names three roles, five events and three artifacts.

| | What Scrum has |
|---|---|
| Roles (the guide says *accountabilities*) | the **Product Owner** orders the work by value, the **Scrum Master** helps the team use Scrum well, the **Developers** build |
| Events | the **Sprint**, a fixed period of one month or less, holding Sprint Planning, a short Daily Scrum, a Sprint Review (show the result) and a Retrospective (improve how you work) |
| Artifacts (the things it keeps) | the **Product Backlog** (everything wanted, in order), the **Sprint Backlog** (this Sprint's goal and work) and the **Increment** (the usable result) |

**Kanban** has no Sprints. Cards move across a board with columns such as "to do", "doing" and "done", and the team limits how many may be started and unfinished at once. That limit is the **work in progress limit**, or WIP limit.

A limit sounds like it would slow you down. Watch one developer spend a week on five cards, each needing one day of work, first with no limit and then with a limit of one.

@viz The same week, with and without a limit
Each cell is the share of one day spent on one card. Watch when cards get finished.
== draw
days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
cards = ["waitlist", "refunds", "reminders", "search", "export"]
def week(limit):
    left = {c: 5 for c in cards}
    table = [["" for _ in days] for _ in cards]
    finished = {}
    for d in range(5):
        energy = 5
        while energy:
            active = [c for c in cards if left[c]][:limit]
            for c in active:
                if energy and left[c]:
                    left[c] -= 1
                    energy -= 1
                    i = cards.index(c)
                    table[i][d] = (table[i][d] or 0) + 1
                    if left[c] == 0:
                        finished[c] = d
    shown = [[f"{v}/5" if v else "" for v in row] for row in table]
    return shown, finished
def part(shown, finished, upto):
    rows = [[shown[i][d] if d <= upto else "" for d in range(5)] for i in range(5)]
    ok = [(i, finished[c]) for i, c in enumerate(cards) if finished[c] <= upto]
    return grid(rows, ok=ok, row_names=cards, col_names=days)
s, f = week(5)
show(part(s, f, 0), vars(started=5, finished=0), note="**No limit.** All five cards are started on Monday, so each gets a fifth of the day. Nothing is finished.")
show(part(s, f, 3), vars(started=5, finished=0), note="Thursday night. Every card is four fifths done, and nobody at the gym can try any of them.")
done = sum(1 for c in cards if f[c] <= 4)
average = sum(f[c] + 1 for c in cards) / 5
show(part(s, f, 4), vars(finished=done, average_days=average), note="Friday. All five finish together. Each one was in progress for **5 days**.", ask=("With a limit of one card, when is the first card finished?", ["Monday", "Wednesday", "Friday"]))
s, f = week(1)
times = [1 for c in cards]
show(part(s, f, 0), vars(started=1, finished=1), note="**Limit of one.** The developer may not start a second card until the first is done. It's done on Monday, and the front desk can try it on Tuesday.")
show(part(s, f, 2), vars(started=3, finished=3), note="Wednesday night. Three cards are finished. Anything learned from the first can change the fourth before it's written.")
show(part(s, f, 4), vars(finished=5, average_days=sum(times) / 5), note="Friday. The same five cards are finished, but each spent **1 day** in progress. The work didn't shrink. The waiting inside it did.")
@end

Real life is worse for the first plan, because switching between five things costs time of its own.

Three **flow measures** describe a board:

- **Work in progress**: cards started and not finished.
- **Throughput**: cards finished per unit of time, such as 5 a week.
- **Cycle time**: how long one card takes from started to finished.

@rule Little's law, for a board
Over a long stretch in which cards arrive and finish at a steady rate:

**average cycle time = average work in progress ÷ average throughput**

With no limit above, 5 cards were in progress and throughput was 1 a day, so 5 ÷ 1 = 5 days. With the limit, 1 ÷ 1 = 1 day. To make cards finish sooner, you either finish more per day or have fewer started.
@end

@fill js Measure the gym team's board
`start` and `done` are dates. A card started on the 1st and finished on the 4th took 3 days. Fill the two blanks: the days one card took, then Little's law for a team that keeps 6 cards in progress and finishes 2 a day.
== code
const cards = [
  { start: "2027-03-01", done: "2027-03-04" },
  { start: "2027-03-02", done: "2027-03-09" },
  { start: "2027-03-30", done: "2027-04-01" },
];
const day = 24 * 60 * 60 * 1000;
const days = cards.map((c) => ([[Date.parse(c.done) - Date.parse(c.start)||Date.parse(c.done)-Date.parse(c.start)]]) / day);
console.log(days.join(" "));
console.log(days.reduce((sum, d) => sum + d, 0) / days.length);
console.log([[6 / 2]]);
== output
3 7 2
4
3
== why
`Date.parse` gives milliseconds since 1970, so the difference divided by the length of a day is a number of days, even across the end of March. The average of 3, 7 and 2 is 4. For the other team, 6 in progress ÷ 2 a day means a card takes 3 days on average.
@end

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

@sort Which way of working fits each team best?
== buckets
Waterfall
Scrum
Kanban
== items
1 Software for an infusion pump, where a regulator approves a fixed specification | Changes after approval are slow and costly, so settle them first.
2 A new tutoring product, where the team learns what parents want as it goes | Regular short goals, with a review of working software at the end of each, suit discovery.
3 A support team fixing whatever customers report today | Priorities change daily. A two week plan would be wrong by Tuesday.
3 Two people keeping a shop's website up to date | A board and a limit is all the process they need.
2 Five developers who want a fixed rhythm for planning and for showing the owner progress | The Sprint gives that rhythm.
== why
Teams mix them too: Sprints for new features, with a separate Kanban row for urgent fixes. Pick by how fast you need to learn and how often priorities change.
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
> Fixed budget, flexible list. We build the most important things first, and you can stop after any three weeks with something that works. -> deal (2) The money is certain, and the list of features is what moves.
> It'll cost whatever it costs. -> no (-2) Nobody can accept that.
[no] Farah: I'll ask someone else.
END No deal. She needed a way to stay in control, and didn't get one.
[fixed] Farah: Excellent. Month nine says "loyalty points". I'll hold you to it.
END You're now building guesses to a deadline, and the front desk still won't see anything for months.
[deal] Farah: Stop whenever I like, and keep what's built? I can live with that.
END You start with one booking screen, and a date to look at it together.
== debrief
A detailed year-long plan feels safe to the person paying. Early working software and a fixed budget give her more control than that plan would, because she can act on what she sees.
@end

@ask
? Do I need daily standups and story points to be agile?
No. Those are habits some teams find useful. The core is short loops: build something small, show it, adjust.
? We're two people. Do we need any of this?
A list, a limit of one or two things in progress each, and a weekly look at what you shipped. Add more when something hurts.
? How do teams know whether their way of working is any good?
They measure it. How long a change takes to reach users and how often releases go wrong are two common measures, and the pipelines lesson covers them.
@end

@card Where does most of a software product's cost usually fall? :: After release, in changing and running it.
@card What do ways of working mainly differ in? :: Feedback time: how long until you learn whether a decision was right.
@card Little's law for a team's board? :: Average cycle time = average work in progress ÷ average throughput.
@card What's the difference between Scrum and Kanban? :: Scrum works in fixed-length Sprints with a goal. Kanban is a continuous flow with limits on work in progress.
