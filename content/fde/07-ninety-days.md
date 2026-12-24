---
title: Terminus: ninety days at a customer
goal: Lead a whole deployment, from the first day to the decision about what's next.
min: 30
capstone: yes
needs: fde/messy-data, fde/integrations, fde/adoption
---
The customer: **Lakeside Clinics**, 12 clinics. The order: "use AI to shorten waiting times". You have 90 days and one colleague.

@open **Day 3.** You've sat in two waiting rooms. Patients wait 50 minutes on average. You noticed: 1 in 5 doesn't turn up, reception spends the morning on the phone moving appointments, and the doctors start late because files are missing. Which problem do you tackle first, and what do you measure?
== model
No-shows. Reason: the clinics book extra patients to make up for them, so when everyone does come, the waits get long. It touches all 12 clinics, and it's easy to measure. First I'd check whether the numbers bear that out: are waits longer on days when everyone turns up? I'd measure the share of no-shows and the average wait, per clinic and per week, for the four weeks before we change anything. The missing files are real too, but they concern three clinics, and I'd pass that on as a separate matter. And I'd say plainly: the first version may well be reminders by text, with no AI at all.
== rubric
- Chooses **one** problem and gives a reason
- Checks the connection with data before building
- Measures the situation beforehand
- Is ready to solve it without AI
@end

@code py Day 20: the data check
You have the appointments: `(patient, clinic, weekday, days_ahead, came)`. Before anyone trains a model, find out how far a simple rule gets you. Return the no-show rate for each value of `field` (its position in the tuple), as a list of `(value, rate, count)`, sorted by rate from high to low. Leave out values with fewer than `least` appointments.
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
Two counters per value: all appointments, and the missed ones.
== why
If "booked more than a month ahead" explains nearly everything, the solution is a reminder, and not a model. And always show the number of cases next to a rate: 100% of 2 means nothing.
@end

@chat Day 45: the tense meeting
Reminders have been running for three weeks in four clinics. No-shows fell from 21% to 13%. Dr Mehta, the medical director, isn't happy.
== goal
5
== script
[a] Dr Mehta: We paid for AI. I see text messages. My nephew could have done that.
> The AI comes in phase two. -> promise (-2) Now you owe him AI, whether it helps or not.
> You're right, it's simple. In four clinics, 13% now miss their appointment instead of 21%. That's about 60 more patients seen each week. -> result (2) You agree, and bring it back to what he wanted.
> With all due respect, that's harder than it looks. -> hurt (-1) Defending yourself makes it about you.
[hurt] Dr Mehta: I'm sure it is. What does it do for my patients?
> Sixty more a week get their appointment. Would you like to see the figures by clinic? -> result (1) Back to the subject.
> We used the latest technology. -> promise (-2) He's just told you that this isn't what matters to him.
[result] Dr Mehta: And the waiting time? That's why you're here.
> It's only gone from 50 to 46 minutes. That's less than I'd hoped. I think it's because the clinics still overbook as they did before. -> honest (3) You name the bad number yourself, and have an explanation that can be checked.
> That will follow. -> vague (-2) When? Why? He's heard that often.
> No-shows are the more important figure. -> vague (-1) To you, perhaps.
[honest] Dr Mehta: So the rule for overbooking has to go. The clinic managers won't like it.
> Could we try it in one clinic for two weeks? If the wait drops, they'll see it for themselves. If not, we'll know that too. -> end_good (2) Small, limited, and it can fail without embarrassing anyone.
> You're the director, you can order it. -> end_ok (0) He can. The managers would find ways round it.
[promise] Dr Mehta: I look forward to it. By when?
END You've sold yourself something you don't believe in. The next six weeks go into that promise.
[vague] Dr Mehta: I see. Send me a report.
END He's no longer convinced. The extension isn't mentioned again.
[end_ok] Dr Mehta: Hm. I'll think about it.
END Your numbers were honest, and he appreciated it. But nothing changes in the clinics.
[end_good] Dr Mehta: Take Lakeside North. Dr Iyer is curious. And, by the way, thank you for telling me about the 46.
END The wait at North drops to 31 minutes. Afterwards, three managers ask when it will be their turn.
== debrief
You gained the most from the number that didn't look good. If you name bad news yourself, people believe your good news too.
@end

@open **Day 88.** Write the final page for management: what was achieved, what wasn't, and what you recommend. The honest recommendation might be not to continue.
== model
"**Achieved:** no-shows down from 21% to 12% in all 12 clinics. Average wait down from 50 to 34 minutes, once the overbooking rule went too. About 180 more patients seen per week. **Not achieved:** the three clinics with missing files are still above 45 minutes. That isn't an appointment problem. **What worked was simple:** reminders and a changed rule. We also tested a model that predicts no-shows. It was barely better than "booked more than 30 days ahead", so we left it out. **Recommendation:** keep the reminders, which cost little, and Anil's team can run them without us. As a next step, not more AI for appointments, but the missing files. We'd suggest two weeks to find out why, before anyone decides on a solution."
== rubric
- Gives before and after numbers for the original goal
- Openly names what didn't work
- Says what was unnecessary (such as the model)
- The recommendation serves the customer, not your next contract
@end

@ask
? What if I'm asked to exaggerate?
Don't. You're the person they trust. Once a customer notices a single dressed-up number, they check every number you give them.
? What do I bring back to my own company?
Three things: what you had to build around the product, which questions came up at every customer, and what they loved that you'd thought was minor.
? How do I prepare for FDE interviews?
Expect coding, a customer case with a vague brief, and questions about how you've handled people. Practise the case out loud: ask, cut a slice, name the risk, say how you'd measure it.
@end

@card You must report a bad number. How? :: Say it yourself, early, with an explanation that can be tested and a next step.
@card What do you compare every model with? :: The simplest rule that could work. If the model barely beats it, leave the model out.
