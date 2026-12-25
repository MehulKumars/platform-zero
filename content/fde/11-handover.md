---
title: Handing over
goal: Leave something the customer's team can run, and bring back what your own team can reuse.
min: 28
needs: fde/adoption
---
@quiz You've written a 30-page document and sent it to the customer's IT team. Is the system handed over?
- Yes, everything is written down | A document that nobody has used is a guess about what they need.
- Yes, once they've confirmed they received it | Receiving isn't reading, and reading isn't doing.
+ No. It's handed over when their people can run it without you | Right. The test is what happens at 7 on a Monday when it breaks and you're elsewhere.
@end

A **handover** moves a running system, and the responsibility for it, from you to someone else. The document is one part. The rest is a named person, their access, and practice.

@why Why it takes weeks
What you know about the system is mostly in your head: which warning can wait, which one means trouble, why the import runs at 6 and not at midnight. You can't list it on request, because you don't notice that you know it. It comes out when someone else tries the task and gets stuck.

If you skip this, you become the support desk for as long as the system lives, and your company gathers code that only one person understands.
@end

## Name their owner early

The **owner** is one person on the customer's side who's answerable for the system: they decide changes, get the alerts or know who does, and can pay for what it needs. Ask who that is in the first weeks, while the project can still be shaped around them. An owner found in the last week inherits choices they'd have refused.

## What goes in the pack

@rule The handover pack
1. **Purpose** and a diagram: what it does, for whom, and what it talks to.
2. **Access:** every account and secret, who holds it, how a new person gets it.
3. **Deploy and roll back:** the exact steps.
4. **Alerts:** each one with what it means and what to do.
5. **Known limits:** what it can't do, and what's broken but accepted.
6. **Costs:** what's billed, to whom, and what makes it grow.
7. **Contacts**, on both sides.
8. **Support end date:** until when you help, and how.
@end

The part used under stress is the **runbook**: the instructions for particular jobs and failures, written so that someone who didn't build the system can follow them at night. Each entry says how you notice the problem, what to run, what you should then see, and who to call if you don't.

@walk text A thin runbook entry, made usable
The first version was written by the person who built the system.
== step
| row Entry: "If the sync fails, restart it."
Which sync, how do you know it failed, and how do you restart it?
== step
| row Entry: "Order sync" | "You notice: alert SYNC_LATE, or the dashboard's 'last updated' is over 30 minutes old"
First, how someone finds this entry. They start from what they see.
== step
| row Do: "Open the jobs page, choose order-sync, press Run now"
An exact action. "Restart it" assumed they knew where.
== step
| ask: What's still missing? :: How to tell that it worked | A description of the sync's code | The history of the design
Without a check, they can't tell a fixed system from a quiet one.
== step
| row Check: "Within 5 minutes 'last updated' shows the current time"
Now they know when to stop.
== step
| row If not: "Read the last 20 log lines. 'auth failed' means the password expired: entry 4" | "Anything else: call Meera (owner), then our support until 30 June"
Every entry ends with a way out.
@end

@sort Does it belong in the runbook?
== buckets
In the runbook
Elsewhere in the pack
Leave it out
== items
1 What to do when the alert "queue over 500" fires | a task someone does under pressure
1 The commands to roll back to the previous version | needed in the worst moment
2 Why you chose a queue instead of calling the other system directly | useful to the next developer, in the design notes
2 What the model provider bills per month and who pays | the owner needs it, not the person on call
3 The password of the database, written out | secrets live in a secret manager; the document says where
3 A diary of the project's meetings | nobody can act on it
== why
A runbook is for doing. Everything else that's true and useful goes in another part of the pack, where it doesn't slow down the person who's looking for a step.
@end

@inspect Find the gaps in this runbook page
The customer's new administrator will have only this.
== html
<h3>Reminder service: when things go wrong</h3>
<p class="notice">Problem: reminders not going out.</p>
<p class="do">Fix: SSH to the server and restart the worker the usual way.</p>
<p class="db">If the queue is stuck, clear it.</p>
<p class="who">If still broken, message Alex.</p>
<p class="pw">Admin login: admin / Summer2026!</p>
<p>Logs are kept for 14 days under Jobs, then Reminders.</p>
== css
:host { display: block; font: 14px/1.55 system-ui; color: #1c2530; background: #fff; padding: 12px; }
h3 { margin: 0 0 8px; font-size: 16px; }
p { margin: 6px 0; padding: 4px 6px; border: 1px solid #dde3ea; border-radius: 4px; }
== issues
.notice :: No way to notice it | Which alert fires, or what does someone see? Without that, the clinic finds out from patients.
.do :: "The usual way" | It's usual to you. Write the command and what a successful restart prints.
.db :: A destructive step with no warning | Clearing the queue may lose reminders for good. Say what's lost, how to save the queue first and who decides.
.who :: One person, one channel | Alex may be on another project or on holiday. Name the customer's owner, a backup and your support route with its end date.
.pw :: A password in the document | Documents get forwarded. Say where the secret is kept and who can grant access.
== why
The log line is the only one a stranger could act on. Read your own runbook as someone who started yesterday.
@end

## Make the alerts say what to do

An alert that says "error rate high" leaves the reader to work out the rest. Tie each alert to a runbook entry, and make sure a failure you didn't foresee still reaches someone.

@code py Point each failure at its runbook step
`status` holds `minutes_since_sync`, `queue` (messages waiting), `failed` (messages refused today), `sent` (messages sent today) and `auth_ok`. Return the runbook entries that apply, in this order: `"R1 password"` if `auth_ok` is false; `"R2 sync late"` if more than 30 minutes; `"R3 queue"` if more than 500 waiting; `"R4 refused"` if more than 5% of `failed + sent` were refused. When the password is wrong, leave R2 out, because R1 fixes it. A value missing from `status` must produce `"R0 call owner"` at the end, once.
== starter
def alerts(status):
    out = []
    if status.get("minutes_since_sync", 0) > 30:
        out.append("R2 sync late")
    return out
== solution
def alerts(status):
    needed = ["auth_ok", "minutes_since_sync", "queue", "failed", "sent"]
    out = []
    auth_bad = status.get("auth_ok") is False
    if auth_bad:
        out.append("R1 password")
    if not auth_bad and status.get("minutes_since_sync", 0) > 30:
        out.append("R2 sync late")
    if status.get("queue", 0) > 500:
        out.append("R3 queue")
    failed, sent = status.get("failed", 0), status.get("sent", 0)
    if failed + sent and failed / (failed + sent) > 0.05:
        out.append("R4 refused")
    if any(name not in status for name in needed):
        out.append("R0 call owner")
    return out
== tests
ok = {"auth_ok": True, "minutes_since_sync": 5, "queue": 3, "failed": 1, "sent": 200}
check("all well", alerts(ok), [])
check("a late sync", alerts({**ok, "minutes_since_sync": 31}), ["R2 sync late"])
check("exactly 30 is fine", alerts({**ok, "minutes_since_sync": 30}), [])
check("a wrong password explains the lateness", alerts({**ok, "auth_ok": False, "minutes_since_sync": 90}), ["R1 password"])
check("queue and refusals together", alerts({**ok, "queue": 900, "failed": 20, "sent": 80}), ["R3 queue", "R4 refused"])
check("nothing sent yet", alerts({**ok, "failed": 0, "sent": 0}), [])
check("a missing reading is not a healthy one", alerts({"auth_ok": True, "queue": 3, "failed": 0, "sent": 9}), ["R0 call owner"])
check("nothing at all", alerts({}), ["R0 call owner"])
== hint
Test each rule on its own and append in the order given. Only R2 depends on another rule.
== hint
`status.get("queue", 0)` hides a missing reading. Check separately that all five names are there.
== hint
Guard the division: with nothing failed and nothing sent there's no rate.
== why
The last rule matters most after you've left. A monitor that reads a missing number as zero stays green while the thing that reports the number is dead.
@end

## Their hands, not yours

Then their person does every task in the pack while you watch and say nothing: a deploy, a rollback, a restart, a new user, a simulated failure. Each place where they stop to ask you is a hole in the document. Write it down, fix it, and let them try again.

At the end, remove your own access, or set the date it expires. An account nobody remembers is a way in.

## AI parts need one more thing

A model can change under you: the provider retires a version, someone edits the prompt, or the questions people ask slowly become different from the ones you tested (**drift**). Hand over the **eval set**, the real examples with right answers, with a command that runs it, a pass mark and a named person who runs it after each change.

@quiz The provider retires your model. The new one scores 91% on the eval set, the old one scored 89%. Can their team switch?
- Yes, it's better | Better on average can hide cases that used to work and now fail.
+ Not yet: first look at which cases changed, above all those that now fail | Right. If the 2 new points are formatting and one new failure sends a patient to the wrong clinic, that isn't better.
- No, only you can decide that | Then you haven't handed over. They need a rule they can apply themselves.
@end

@chat The owner is leaving
Meera, the owner you trained, tells you a week before the end that she's moving to another department.
== goal
5
== script
[a] Meera: I'm moving to finance on the 1st. You wrote everything down, so it'll be fine.
> Congratulations. Who takes over the system? -> who (2) The first thing to settle is the person.
> Fine, I'll add more detail to the document. -> doc (-1) A longer document with no reader.
> We'll look after it for you until someone's found. -> trap (-2) "Until someone's found" has no end.
[doc] Meera: If you like. Nobody's been told to read it, though.
> Then who will own it? Can we ask your manager today? -> who (1) Back to the person.
> I'll send it to your whole team. -> end_bad (-2) Sent to everyone means owned by nobody.
[trap] Meera: Great, then there's no hurry.
> Sorry, I need to correct that. Our support ends on the 30th. Who owns it after that? -> who (1) Awkward, and much cheaper now than later.
> Right. -> end_bad (-2) You're now their support desk.
[who] Meera: Nobody yet. My manager, Mr Costa, hasn't thought about it.
> Could the three of us meet this week? I'll bring what the job takes: about two hours a week, and what happens if nobody does it. -> cost (3) You give him what he needs to decide.
> Pick anyone, it's not much work. -> vague (-1) He can't assign work of unknown size.
[vague] Mr Costa: Not much work. So it can wait until someone has time.
> It can't. Without an owner the alerts go nowhere. Here's the weekly effort and the risk. -> cost (2) Now it's a decision with a price.
> All right. -> end_bad (-1) It waits.
[cost] Mr Costa: Jonah can take it. He starts after you've gone, though.
> Then let's ask for two sessions with him before, even short ones, and have him run a rollback himself. -> end_good (2) Practice before you leave.
> Meera can brief him. -> end_ok (0) Meera will be in finance, with a new job.
[end_bad] Meera: Good luck to all of us.
END Three months later the sync has been stopped for a fortnight, and nobody noticed.
[end_ok] Mr Costa: Good, that's settled.
END Jonah gets an hour with Meera. His first incident is also his first rollback.
[end_good] Mr Costa: He'll be there Thursday and Friday.
END Jonah breaks the rollback on Thursday, you fix the step together, and on Friday he does it alone.
== debrief
A handover needs a person with time for it. Say what the job costs, and ask someone who can assign it.
@end

## What goes home with you

Your company also gets something from this: whatever you had to build around its product, and whatever customers keep needing. Report it with evidence: who needed it, how often, what you built and what it cost. Then the product team can turn it into a feature or a template, and the next engineer doesn't start from nothing.

@quiz Which of these should you propose as a product feature? Choose all that fit.
+ An importer for a common accounting export that you've now rewritten for three customers | Right. Repeated need, the same shape each time.
- One customer's rule that orders from their Leeds site need a second signature | That's their policy. Keep it as configuration or their own code, unless others show the same need.
+ A screen for reviewing low-confidence answers, which both your customers asked for and one built in a spreadsheet | Right. People building their own workaround is strong evidence.
- A report in the colours of the customer's brand | A setting at most.
@end

@open Write the handover pack's first page, as a list with real contents, for the reminder service: it reads tomorrow's appointments each evening and sends texts. Owner: Jonah. You support it until 30 June.
== model
"**Purpose:** texts patients the day before; reads the booking system (read-only), sends through the text provider. **Owner:** Jonah; backup: Lena. **Normal day:** batch at 18:00, done by 18:15; dashboard shows sent, refused, skipped. **Alerts:** not started by 18:10 (entry 1), refused over 5% (entry 2), no heartbeat from the monitor (entry 3). **Deploy and rollback:** entry 4, practised by Jonah on 12 June. **Access:** in the clinic's secret manager; IT grants it. **Costs:** texts billed monthly to the clinic, grow with appointments. **Limits:** one language; no reply handling. **Eval:** 40 sample appointments checked for correct name, date and clinic after any change to the wording prompt, all must pass; Lena runs it. **Our support:** until 30 June, by email, next working day."
== rubric
- Names an owner and a backup on the customer's side
- Each alert leads to an action
- Says what has been practised, by whom
- Covers access, costs and known limits
- Gives the eval a pass mark and a person
- States when and how your support ends
@end

@ask
? Their team has no time for practice sessions. What then?
Tell the sponsor early, with the consequence: without it the system depends on you, and support ends on the date. That's bad news in the sense of the earlier lesson, so send it while something can still change.
? Should I stay reachable after the end date?
Agree on a route through your company, so requests are seen and paid for. Private favours hide from both companies that the system still needs help.
@end

@card When is a system handed over? :: When a named owner's people can run and recover it without you, and have done so.
@card What does each runbook entry need? :: How you notice it, what to do, how to check it worked, and who to call if it didn't.
@card What must be handed over for an AI part? :: The eval set, how to run it, the pass mark and who runs it after a change.
