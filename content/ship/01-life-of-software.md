---
title: The life of a product
goal: Name the stages a product goes through, and choose how a team should work through them.
min: 18
v: 2
---
A gym pays to have a class booking app built. It opens in March, and members use it for the next five years.

@pic Building is the short part
<svg viewBox="0 0 460 150">
  <rect class="main" x="10" y="45" width="90" height="56" rx="8"/>
  <text x="55" y="79">build</text>
  <rect class="box" x="100" y="45" width="350" height="56" rx="8"/>
  <text x="275" y="79">in use, and being changed</text>
  <text class="soft" x="55" y="128">months</text>
  <text class="soft" x="275" y="128">years</text>
  <text class="soft" x="100" y="28">March: it opens</text>
</svg>
== alt
A short bar for building, a few months, followed by a long bar for using and changing the app, several years.
@end

@quiz Over those five years, where does most of the money usually go?
- Writing the first version | It's the part people picture and budget for, but it ends in a few months. The app lives for years.
+ Changing and looking after it once it's in use | Right. New rules, new phones, a new payment provider, bugs, hosting. It adds up for as long as anyone uses it.
- Testing it before launch | Testing matters, but it's a slice of building, and building isn't the biggest slice.
@end

The work after release is called **maintenance**. Robert Glass, who spent decades writing about what goes wrong in software projects, put it at 40 to 80 percent of what software costs.

By his figures, most of that is adding and changing things, with bug fixes the smaller part. So a choice that saves a week now and slows every later change is rarely a saving.

@word maintenance :: Everything done to a product after it's released: fixes, changes and keeping it running.

## Each stage leaves something behind

A stage is finished when it leaves something another person can read or run. That written or working thing is its **output**.

@pic The life of a product
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="15" width="100" height="44" rx="8"/>
  <text x="60" y="43">Discover</text>
  <rect class="box" x="126" y="15" width="100" height="44" rx="8"/>
  <text x="176" y="43">Define</text>
  <rect class="box" x="242" y="15" width="100" height="44" rx="8"/>
  <text x="292" y="43">Design</text>
  <rect class="box" x="358" y="15" width="92" height="44" rx="8"/>
  <text x="404" y="43">Build</text>
  <rect class="box" x="358" y="105" width="92" height="44" rx="8"/>
  <text x="404" y="133">Test</text>
  <rect class="mark" x="242" y="105" width="100" height="44" rx="8"/>
  <text x="292" y="133">Release</text>
  <rect class="main" x="126" y="105" width="100" height="44" rx="8"/>
  <text x="176" y="133">Run</text>
  <rect class="box" x="10" y="105" width="100" height="44" rx="8"/>
  <text x="60" y="133">Retire</text>
  <path d="M110 37h16M226 37h16M342 37h16M404 59v46M358 127h-16M242 127h-16M126 127h-16"/>
  <path class="dash" d="M176 149v40h116v-40"/>
  <text class="soft" x="230" y="215">while it runs, it keeps changing</text>
</svg>
== alt
Eight stages in order: discover, define, design, build, test, release, run and retire. A dashed line from run back to release shows that changes keep being released while the product runs.
@end

| Stage | The question | What comes out |
|---|---|---|
| Discover | What hurts, and for whom? | a **brief**, one page about the problem |
| Define | What must be true when it works? | **acceptance criteria**, checks with a yes or no answer |
| Design | What do people see, and how do the parts fit? | screens, and a **decision record** of what was chosen and why |
| Build | Can we make it? | code |
| Test | Does it do what was agreed? | a **tested build**, a runnable version that passed |
| Release | How do people get it? | the running product and a **release note** of what changed |
| Run | Is it still working? | fixes, and a **runbook**: steps for when something breaks |
| Retire | How does it end without harm? | a **retirement plan** |

The whole journey is called the **software development life cycle**, or SDLC. A team of two blurs the stages, but somebody still has to answer each question.

### Retiring has steps too

Tell people the date. Let them **export** their data, which means download it in a form something else can read. Move whatever must be kept, delete the rest, then switch off servers and paid services. Data you no longer need can still leak, and a forgotten server still sends bills.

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
4 Delete stored card details and cancel the server | Data you no longer need is only a risk, and unused servers still cost money.
== why
The last bucket is the one plans forget. Every product ends, and ending it well is work that needs a date and an owner.
@end

## Find out sooner

Every way of working goes through those questions. They differ most in **feedback time**: how long passes between deciding something and finding out whether it was right.

@pic When do users first see it?
<svg viewBox="0 0 460 190">
  <text class="start" x="10" y="24">Waterfall</text>
  <rect class="box" x="10" y="36" width="380" height="34" rx="6"/>
  <text class="soft" x="200" y="58">define, design, build, test</text>
  <circle class="solid" cx="420" cy="53" r="9"/>
  <text class="start" x="10" y="108">Agile</text>
  <rect class="main" x="10" y="120" width="92" height="34" rx="6"/>
  <rect class="main" x="126" y="120" width="92" height="34" rx="6"/>
  <rect class="main" x="242" y="120" width="92" height="34" rx="6"/>
  <circle class="solid" cx="114" cy="137" r="9"/>
  <circle class="solid" cx="230" cy="137" r="9"/>
  <circle class="solid" cx="346" cy="137" r="9"/>
  <text class="soft" x="230" y="180">a dot is a moment users see working software</text>
</svg>
== alt
Waterfall is one long bar with a single dot at the end. Agile is several short bars, each followed by a dot, so users see working software many times.
@end

**Waterfall** finishes each stage before starting the next, so users may see nothing for months. **Agile** is a set of values: build in small pieces, show working software often, and change the plan when you learn something.

Agile teams still plan. They plan the next two weeks in detail and next year loosely, because they expect to learn things that change next year.

@why Why short rounds
Suppose you assume members book a week ahead, and in fact they book on the way to the gym. Found on day three, that costs you one screen. Found in month eight, it has reminders, the waiting list and the refund rules built on top of it, and all of them need changing.

Winston Royce's 1970 paper is often credited with inventing waterfall. It called the plain version, with testing left to the end, "risky and invites failure".
@end

Waterfall still has a place. When the rules are fixed and a late change is very expensive, such as software certified for a medical device, careful work up front is sensible.

@quiz You're building something new, and nobody knows yet how members will book. Which plan finds a wrong guess soonest?
- Write a detailed specification of every screen, then build it all | The wrong guess is in the specification, and it surfaces after everything is built on it.
+ Put a one-screen booking page in front of a few members in week two | Right. They use it, you watch, and the guess is tested while it's still cheap to change.
- Test everything thoroughly before anyone sees it | Testing checks that it does what you decided. It can't tell you the decision was wrong.
@end

## Scrum and Kanban

**Scrum** is one way to be agile. Work happens in **Sprints**: fixed periods of a month or less, each with a goal and something usable at the end.

| | What Scrum's official guide names |
|---|---|
| Roles (it says *accountabilities*) | the **Product Owner** orders the work by value, the **Scrum Master** helps the team use Scrum well, the **Developers** build |
| Events | the Sprint, holding Sprint Planning, a short Daily Scrum, a Sprint Review (show the result) and a Retrospective (improve how you work) |
| Artifacts, the things it keeps | the **Product Backlog** (everything wanted, in order), the **Sprint Backlog** (this Sprint's goal and work), the **Increment** (the usable result) |

**Kanban** has no Sprints. Cards move across a board, and the team limits how many may be started and unfinished at once. That's the **work in progress limit**, or WIP limit.

@pic A Kanban board with a limit
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="136" height="180" rx="10"/>
  <text x="78" y="36">to do</text>
  <rect class="mark" x="162" y="10" width="136" height="180" rx="10"/>
  <text x="230" y="36">doing, max 2</text>
  <rect class="box" x="314" y="10" width="136" height="180" rx="10"/>
  <text x="382" y="36">done</text>
  <rect class="box" x="24" y="52" width="108" height="34" rx="6"/>
  <text x="78" y="74">search</text>
  <rect class="box" x="24" y="96" width="108" height="34" rx="6"/>
  <text x="78" y="118">export</text>
  <rect class="main" x="176" y="52" width="108" height="34" rx="6"/>
  <text x="230" y="74">refunds</text>
  <rect class="main" x="176" y="96" width="108" height="34" rx="6"/>
  <text x="230" y="118">reminders</text>
  <rect class="good" x="328" y="52" width="108" height="34" rx="6"/>
  <text x="382" y="74">waitlist</text>
</svg>
== alt
Three columns. Doing holds two cards, which is its limit, so search and export wait in to do. Waitlist is done.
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
Teams mix them too: Sprints for new features, with a separate row on the board for urgent fixes. Pick by how fast you need to learn and how often priorities change.
@end

## Start less, finish sooner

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

### Three numbers describe a board

- **Work in progress**: cards started and not finished.
- **Throughput**: cards finished per unit of time, such as 5 a week.
- **Cycle time**: how long one card takes from started to finished.

@word throughput :: How many pieces of work get finished in a given time, such as 5 cards a week.
@word cycle time :: How long one piece of work takes from being started to being finished.

@rule Little's law, for a board
Over a long stretch in which cards arrive and finish at a steady rate:

**average cycle time = average work in progress ÷ average throughput**

With no limit, 5 cards were in progress and throughput was 1 a day, so 5 ÷ 1 = 5 days. With the limit, 1 ÷ 1 = 1 day. To make cards finish sooner, you either finish more per day or have fewer started.
@end

@quiz The gym's team keeps 6 cards in progress and finishes 2 a day. They cut the limit to 4 and still finish 2 a day. What's the average cycle time now?
+ 2 days, down from 3 | Right. 4 ÷ 2 is 2, and before it was 6 ÷ 2, which is 3.
- 3 days, because they finish just as many | They finish as many per day, but each card now waits behind fewer others.
- 8 days | That multiplies the two. Cycle time is work in progress divided by throughput.
@end

## The owner wants a plan

Farah owns the gym. She has paid for software before and was let down. Now she wants every feature listed, dated and priced for twelve months before you start.

@flow Why she asks
== between Farah | Her last supplier
== steps
1 > 2 pays up front
2 . builds for eight months
2 > 1 something the front desk refuses to use
@end

@chat The gym owner wants the whole plan
Answer her so that she keeps control, without guessing at what neither of you can know.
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
No. Those are habits some teams find useful. The core is short rounds: build something small, show it, adjust.
? We're two people. Do we need any of this?
A list, a limit of one or two things in progress each, and a weekly look at what you shipped. Add more when something hurts.
? How do teams know whether their way of working is any good?
They measure it. How long a change takes to reach users and how often releases go wrong are two common measures.
@end

@card Where does most of a software product's cost usually fall? :: After release, in changing and running it.
@card What do ways of working mainly differ in? :: Feedback time: how long until you learn whether a decision was right.
@card Little's law for a team's board? :: Average cycle time = average work in progress ÷ average throughput.
@card What's the difference between Scrum and Kanban? :: Scrum works in fixed Sprints with a goal. Kanban is a continuous flow with limits on work in progress.
