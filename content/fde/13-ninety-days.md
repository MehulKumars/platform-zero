---
title: Terminus: ninety days at a customer
goal: Lead a whole deployment, from the first day to the decision about what's next.
min: 50
capstone: yes
needs: fde/messy-data, fde/integrations, fde/adoption, fde/handover
---
The customer is **Lakeside Clinics**, 12 clinics. The order: "use AI to shorten waiting times". You have 90 days and one colleague, and everything from this course.

## A shape for ninety days

| Days | What happens | What exists at the end |
|---|---|---|
| 1 to 30 | Learn, get access, take the baseline, deliver one small win | A scope, a number from before, something that helps someone |
| 31 to 60 | The first slice in real use | Real users, real data, a first measurement |
| 61 to 90 | Harden, measure, hand over | An owner who can run it, and a decision: expand, keep or stop |

The small early win is there because people judge you before they have much to judge from. Michael Watkins, writing for new leaders, warns that early impressions stick, right or wrong, and advises securing early wins to build credibility. We borrow the idea: you're also new, and trusted on approval.

@walk text A one-page plan, and what would change it
== step
| row Goal: shorter waits | today: about 50 minutes, seen in two waiting rooms only
The goal is theirs. The number is marked as what it is, a first look.
== step
| row Days 1-30: access to bookings | 4 weeks of baseline | win: a daily list of tomorrow's missing files
Access is asked for on day 1, since it often takes longest. The win needs no model and helps reception next week.
== step
| row Days 31-60: one slice in 4 clinics, chosen after the baseline
The plan doesn't name the solution yet, because you haven't seen the data.
== step
| ask: Access to bookings arrives on day 20 instead of day 5. What happens to the plan? :: Tell the sponsor now, with new dates and options | Keep the dates and work faster | Skip the baseline
A dependency slipped, so you report it. Skipping the baseline would leave you unable to show anything on day 90.
== step
| row Days 61-90: harden | measure against 4 other clinics | Anil's team takes over
| row Would change it: no link between no-shows and waits | IT forbids outside services | sponsor leaves
| row Stop if: day 45 shows no movement and no testable reason
Writing down what would change the plan, and when you'd stop, makes changing it later an ordinary act.
@end

## Day 3

@open You've sat in two waiting rooms. Patients wait about 50 minutes. You noticed: 1 in 5 doesn't turn up, reception spends the morning on the phone moving appointments, and doctors start late because files are missing. Which problem do you tackle first, and what do you measure?
== model
No-shows. The clinics book extra patients to make up for them, so when everyone does come, the waits get long. It touches all 12 clinics and it can be counted. First I'd check that the numbers bear it out: are waits longer on days when nearly everyone turns up? I'd measure the share of no-shows and the average wait, per clinic and week, for four weeks before we change anything. Missing files are real too, but I've heard of them in few places, so I'd note them as a separate matter. And I'd say now that the first version may be text reminders, with no AI at all.
== rubric
- Chooses one problem and gives a reason
- Checks the link between it and waiting time before building
- Measures the situation beforehand, with a definition
- Is ready to solve it without AI
@end

## Day 15: the export arrives

@code py Import it, and account for every row
`lines` are rows of the booking export as text, without the header: `patient,clinic,booked,appointment,status`. Dates are `YYYY-MM-DD`, status is `came` or `missed` (any capitals, spaces around it allowed). Return `(good, bad)`. `good` holds tuples `(patient, clinic, days_ahead, came)`; `patient` stays text. `bad` holds `(line_number, reason)`, counting from 1, with the **first** reason that applies: `"columns"` (not 5 fields), `"date"` (either date isn't real), `"order"` (appointment before booking), `"status"`, `"duplicate"` (same patient, clinic and appointment date as an earlier good row). Fields may be quoted and hold commas, so use the `csv` module.
== starter
import csv
from datetime import date

def load(lines):
    good, bad = [], []
    for line in lines:
        patient, clinic, booked, appt, status = line.split(",")
        good.append((patient, clinic, 0, status == "came"))
    return good, bad
== solution
import csv
from datetime import date

def load(lines):
    good, bad, seen = [], [], set()
    for number, line in enumerate(lines, 1):
        row = next(csv.reader([line]), [])
        if len(row) != 5:
            bad.append((number, "columns"))
            continue
        patient, clinic, booked, appt, status = row
        try:
            start = date.fromisoformat(booked)
            end = date.fromisoformat(appt)
        except ValueError:
            bad.append((number, "date"))
            continue
        status = status.strip().lower()
        key = (patient, clinic, end)
        if end < start:
            bad.append((number, "order"))
        elif status not in ("came", "missed"):
            bad.append((number, "status"))
        elif key in seen:
            bad.append((number, "duplicate"))
        else:
            seen.add(key)
            good.append((patient, clinic, (end - start).days, status == "came"))
    return good, bad
== tests
L = ['007,North,2026-03-01,2026-03-11,came', '"Rao, A",North,2026-03-01,2026-03-02, Missed ', '008,East,2026-02-30,2026-03-02,came', '009,East,2026-03-09,2026-03-02,came', '010,East,2026-03-01,2026-03-02,cancelled?', '007,North,2026-03-05,2026-03-11,came', 'oops,East', '']
good, bad = load(L)
check("good rows, ids kept as text", good, [("007", "North", 10, True), ("Rao, A", "North", 1, False)])
check("each bad row has its reason", bad, [(3, "date"), (4, "order"), (5, "status"), (6, "duplicate"), (7, "columns"), (8, "columns")])
check("every row is accounted for", len(good) + len(bad), len(L))
check("an empty export", load([]), ([], []))
== wrong
import csv
from datetime import date
def load(lines):
    good, bad, seen = [], [], set()
    for number, line in enumerate(lines, 1):
        try:
            patient, clinic, booked, appt, status = next(csv.reader([line]))
            days = (date.fromisoformat(appt) - date.fromisoformat(booked)).days
        except Exception:
            continue
        good.append((patient, clinic, days, status.strip().lower() == "came"))
    return good, bad
== hint
`next(csv.reader([line]), [])` splits one line properly and gives an empty list for an empty line.
== hint
`date.fromisoformat` raises `ValueError` for a day that doesn't exist. Catch that and record the reason.
== hint
Keep a set of `(patient, clinic, appointment)` for the rows you've accepted.
== why
Now you can tell the clinic "of 8,000 rows, 7,790 loaded, and here are the 210 with reasons". The rejected rows are often a finding: a clinic that books everything on the day, or a status nobody told you about.
@end

## Day 20: the data check

@code py How far does a simple rule get you?
The good rows are now `(patient, clinic, weekday, days_ahead, came)`. Before anyone trains a model, return the no-show rate for each value of `field` (its position in the tuple), as a list of `(value, rate, count)`, highest rate first, ties by the value as text. Leave out values with fewer than `least` appointments.
== starter
def rates(rows, field, least=2):
    return []
== solution
def rates(rows, field, least=2):
    total, missed = {}, {}
    for row in rows:
        v = row[field]
        total[v] = total.get(v, 0) + 1
        missed[v] = missed.get(v, 0) + (not row[4])
    out = [(v, missed[v] / n, n) for v, n in total.items() if n >= least]
    return sorted(out, key=lambda x: (-x[1], str(x[0])))
== tests
D = [("p1", "A", "Mon", 40, False), ("p2", "A", "Tue", 2, True), ("p3", "B", "Mon", 40, False), ("p4", "B", "Tue", 2, True), ("p5", "A", "Mon", 2, True), ("p6", "C", "Wed", 40, False)]
check("by days ahead", rates(D, 3), [(40, 1.0, 3), (2, 0.0, 3)])
check("small groups are left out", [r[0] for r in rates(D, 1)], ["B", "A"])
check("by weekday", rates(D, 2)[0], ("Mon", 2 / 3, 3))
check("no data", rates([], 1), [])
== hint
Two counters per value: all appointments and missed ones.
== why
If "booked more than a month ahead" explains most of it, the answer may be a reminder. Show the count beside every rate: 100% of 2 means nothing. A later model has to beat this rule by enough to pay for itself.
@end

## Day 30: an objection

@chat The IT lead stops the reminders
You plan to send reminders through an outside text message service, with a model writing the wording. Ms Abara, who runs IT, has seen the plan.
== goal
6
== script
[a] Ms Abara: Patient data to two companies I've never reviewed. That isn't happening.
> The director has already approved the project. -> over (-2) She'll comply with nothing you can't force, and you can force little.
> Understood. May I show you which fields each one would get? Then you can say what's not acceptable. -> fields (2) You give her facts and a way to decide.
> It's only names and phone numbers. -> minimise (-1) In a clinic, that someone is a patient is already sensitive.
[over] Ms Abara: Then the director can sign the risk himself. I won't.
> I went about that wrongly. Can I walk you through the data, field by field? -> fields (1) A plain correction reopens the door.
> I'll ask him to. -> end_bad (-2) You've turned a reviewer into an opponent.
[minimise] Ms Abara: "Only". And the message says which clinic. Which clinic is the fertility clinic?
> You're right, I missed that. Could we go through the fields and the wording together? -> fields (1) You take the point.
> We could add a disclaimer. -> end_bad (-2) A disclaimer doesn't stop anyone reading the screen.
[fields] Ms Abara: Why does the model need any of it?
> It doesn't. We can write three fixed messages now and drop the model from this flow. -> drop (3) The smallest design answers the question.
> It makes the messages friendlier. -> keep (-1) A small gain for a second company holding patient data.
[keep] Ms Abara: Friendlier. You want a review of an AI provider for friendlier?
> No. Fixed wording will do. -> drop (2) You let go of the part that wasn't needed.
> The director wanted AI. -> end_bad (-2) Now it's about looking good, and she knows it.
[drop] Ms Abara: And the text company?
> It gets a number and a message with no clinic speciality. Here's the draft data page. I'd like your review before we send anything; what date can we plan on? -> end_good (2) Honest scope, a document and a date.
> They're a big firm, they'll be fine. -> end_ok (-1) Size isn't a review.
[end_bad] Ms Abara: Put it in writing. I'll answer next quarter.
END The slice can't start. Day 60 arrives with nothing in use.
[end_ok] Ms Abara: Send me their documents, and we'll see.
END The review starts from the beginning, with no date.
[end_good] Ms Abara: Two weeks. Send the page today.
END Reminders start on day 44 in four clinics. You tell the director the new date, and why the model is gone.
== debrief
A security objection is a design question. The answer here was less data and one company fewer.
@end

## Day 65: the tense meeting

@chat The medical director wants his AI
Reminders have run for three weeks in four clinics. No-shows fell there from 21% to 13%. Dr Mehta isn't happy.
== goal
5
== script
[a] Dr Mehta: We paid for AI. I see text messages. My nephew could have done that.
> The AI comes in phase two. -> promise (-2) Now you owe him AI, whether it helps or not.
> You're right, it's simple. In four clinics, 13% now miss their appointment instead of 21%. The other clinics haven't moved. -> result (2) You agree and bring it back to his goal, with a comparison.
> With respect, it's harder than it looks. -> hurt (-1) Defending yourself makes it about you.
[hurt] Dr Mehta: I'm sure. What does it do for my patients?
> Far fewer of them miss their appointments. Shall I show you by clinic? -> result (1) Back to the subject.
> We used the latest technology. -> promise (-2) He's told you that isn't what matters.
[result] Dr Mehta: And the waiting time? That's why you're here.
> It's only gone from 50 to 46 minutes. That's less than I hoped. I think it's because those clinics still overbook as before. -> honest (3) You name the weak number yourself, with a reason that can be tested.
> That will follow. -> vague (-2) When, and why? He's heard that before.
> No-shows are the more important figure. -> vague (-1) To you, perhaps.
[honest] Dr Mehta: So the overbooking rule has to go. The clinic managers won't like it.
> Could we try it in one clinic for two weeks? If the wait drops, they'll see it. If not, we'll know that too. -> end_good (2) Small, limited, and it can fail safely.
> You're the director, you can order it. -> end_ok (0) He can. Managers find ways round orders.
[promise] Dr Mehta: I look forward to it. By when?
END You've sold something you don't believe in, and the rest of your time goes into that promise.
[vague] Dr Mehta: I see. Send me a report.
END He's no longer convinced, and nobody mentions an extension again.
[end_ok] Dr Mehta: Hm. I'll think about it.
END Your numbers were honest and he noticed. Nothing changes in the clinics.
[end_good] Dr Mehta: Take Lakeside North. Dr Iyer is curious. And thank you for telling me about the 46.
END The wait at North falls to 31 minutes in two weeks. Three other managers ask when it's their turn.
== debrief
Name the number that didn't move before someone else does. It's why he believes the one that did.
@end

## Day 75: handing over

@quiz Anil will own the reminders. He has read your runbook and says it's clear. What's left? Choose all that fit.
+ He runs a deploy, a rollback and a failed-send drill while you watch | Right. Reading shows that the words make sense, not that the steps work.
+ Decide who checks the no-show rate each month, and what value makes them act | Right. A reminder that stops working fails quietly.
- Keep your admin account so you can help quickly | Set it to expire with your support.
+ Tell him when your support ends and how to ask until then | Right. Both sides need the same date.
@end

## Day 88

@open Write the final page for management: what was achieved, what wasn't, and what you recommend. By now the overbooking rule has been dropped in all 12 clinics. No-shows are 12% (were 21%), the average wait 34 minutes (was 50). The three clinics with missing files are still above 45. You tested a no-show model and it barely beat "booked more than 30 days ahead".
== model
"**Achieved:** no-shows down from 21% to 12% across 12 clinics, average wait down from 50 to 34 minutes, the larger part after the overbooking rule went. The four first clinics moved before the others, which suggests it was our change and not the season. **Not achieved:** three clinics with missing files are still above 45 minutes. That isn't an appointment problem. **What worked was simple:** reminders and a changed rule. We tested a prediction model; it barely beat 'booked more than 30 days ahead', so we left it out. **Running costs:** text messages and a few hours of Anil's time a month. **Recommendation:** keep the reminders, which Anil's team runs without us. Don't buy more AI for appointments. Spend two weeks finding out why files go missing before deciding on any solution."
== rubric
- Gives before and after for the original goal
- Says what didn't work
- Says what turned out unnecessary
- Includes what it costs to keep and who runs it
- Recommends what serves the customer, even if it's less work for you
@end

@ask
? What if nothing improved by day 90?
Say so, with what you tried and learned, and recommend stopping or a specific test. A clear stop on day 90 saves the customer a year of hoping.
? What if I'm asked to make the numbers look better?
Don't. Once a customer finds one dressed-up figure, they check every figure you give them.
? What do I bring back to my own company?
What you had to build around the product (here the import and its reasons list), questions that will recur, such as the data page for IT, and what users valued that you'd thought minor.
@end

@card What do days 1 to 30 need to leave behind? :: Access, a scope, a baseline and one small thing that already helps.
@card What do you compare every model with? :: The simplest rule that could work. If the model barely beats it, leave the model out.
@card What are the three possible decisions at day 90? :: Expand, keep or stop, each backed by what was measured.
