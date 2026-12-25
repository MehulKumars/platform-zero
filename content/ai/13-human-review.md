---
title: Where a person decides
goal: Design review that catches what matters and doesn't become rubber stamping.
min: 30
needs: ai/judges
---
A clinic's assistant drafts 300 messages a day to patients. Nobody wants a wrong one to go out, so the rule is: a nurse approves every message. In the first week she reads each one. By the fourth she's clicking "Approve" while on the phone.

The button is still there and the log says a person checked. A message with the wrong dose goes out with her name on it.

@quiz What failed here?
- The nurse, who should have concentrated harder | Few people can read 300 near-identical, nearly always correct drafts with full attention. A design that needs that will fail with anyone.
+ The design, which spread a small amount of attention over everything | Right. Her attention was the scarce thing, and most of it went on messages that carried no risk.
- Nothing, because every message was approved by a person | An approval that nobody read doesn't check anything. It only moves the blame.
@end

## Four levels, chosen by what a mistake costs

For each **action** your system can take, ask two things. How bad is a wrong one (the **stakes**)? Can it be undone (**reversibility**)?

@rule Four levels of review
| Level | What happens | Fits an action that is |
|---|---|---|
| Automatic | It runs, and is logged | low in cost when wrong, and undone in a moment |
| Review after | It runs, and a person checks a sample later | mildly costly, and can still be put right |
| Approve before | It waits for a person's yes | expensive or hard to undo |
| Never automate | A person does it, and the system may only prepare material | grave for someone if wrong, or a decision a person has to answer for |
@end

The level belongs to the action, not to the whole product. One assistant can tag messages automatically, send routine replies with later sampling, and wait for approval before it moves money.

@sort A school's office assistant can do these. Which level does each need?
== buckets
Automatic
Review after
Approve before
Never automate
== items
1 Tag an incoming email as "fees", "bus" or "other" | A wrong tag is seen and changed in seconds.
2 Answer "when does term start?" from the published calendar | Low harm and correctable, though a sample should be read to catch a stale calendar.
3 Send a message to every parent that school is closed tomorrow | Hundreds of families act on it at once, and a correction arrives too late for some.
3 Refund a term's fee to a bank account | Money that has left is hard to get back.
4 Decide whether a pupil is expelled | It changes a child's life, and a person has to answer for it.
2 Draft the weekly newsletter into a shared folder, unpublished | Nothing reaches anyone yet. Spot checks are enough for drafts.
== why
Ask what happens to a real person if this one is wrong and nobody looks. The answer sets the level.
@end

## Send the right cases to a person

Within one action, some cases are riskier than others. You pick them out with **routing** rules: tests in code that send a case to a person.

Good signals are ones you can **check**:

- the amount is above a limit,
- the reply cites no source, or a quote that isn't in the source,
- the output failed validation or a grader,
- it's a kind of case the system hasn't handled before,
- the customer asked for a person.

A tempting signal is to ask the model how sure it is. That number is more output from the same model. It can be 95 on an invented fact, so measure it against real outcomes before you give it any weight, and never let it be the only signal.

@walk text A shop sends 1,000 replies a day. Which 60 does a person see?
The team can read about 60 carefully.
== step
| all = 1000
| sent to a person = 0
Start with nothing routed. Each rule below takes some of what's left.
== step
| refund above the limit = 12
| sent to a person = 12
These wait for approval before anything happens, because money is hard to get back.
== step
| no source found = 9
| quote not in the source = 4
| sent to a person = 25
A reply that can't point to where its facts came from waits too.
== step
| asked for a person = 8
| new kind of question = 7
| sent to a person = 40
The first is a promise to the customer. The second is where you know least about how the system behaves.
== step
| ask: 960 replies matched no rule. Where should the other 20 of the team's 60 come from? :: a random pick from those 960 | the 20 longest of those 960 | nowhere, 40 is enough
| random sample = 20
| sent to a person = 60
The random sample is the only way to learn about failures your rules don't know about. Its failure rate also estimates the rate in everything you didn't read.
@end

@code py Route a reply
Return `"approve_first"`, `"sample"` or `"send"` for a reply. It's `approve_first` if the refund is above 2000, or there are no sources, or it failed validation, or the kind isn't in `KNOWN`. Otherwise `sample` if `rng.random() < rate`, else `send`. The model's `confidence` must not let a risky reply skip review.
== starter
KNOWN = {"delivery", "returns", "refund"}

def route(reply, rng, rate=0.02):
    if reply["confidence"] > 0.9:
        return "send"
    return "approve_first"
== solution
KNOWN = {"delivery", "returns", "refund"}

def route(reply, rng, rate=0.02):
    risky = (
        reply.get("refund", 0) > 2000
        or not reply["sources"]
        or not reply["valid"]
        or reply["kind"] not in KNOWN
    )
    if risky:
        return "approve_first"
    return "sample" if rng.random() < rate else "send"
== tests
import random
class Fixed:
    def __init__(self, x): self.x = x
    def random(self): return self.x
def reply(**changes):
    return {"kind": "delivery", "sources": ["p1"], "valid": True, "confidence": 0.5, **changes}
check("ordinary and not picked", route(reply(), Fixed(0.5)), "send")
check("ordinary and picked", route(reply(), Fixed(0.001)), "sample")
check("big refund, very sure", route(reply(kind="refund", refund=9000, confidence=0.99), Fixed(0.5)), "approve_first")
check("refund at the limit", route(reply(kind="refund", refund=2000), Fixed(0.5)), "send")
check("no source", route(reply(sources=[]), Fixed(0.5)), "approve_first")
check("failed validation", route(reply(valid=False), Fixed(0.5)), "approve_first")
check("new kind", route(reply(kind="legal"), Fixed(0.001)), "approve_first")
check("about 2% sampled", 100 < sum(route(reply(), r) == "sample" for r in [random.Random(1)] for _ in range(10000)) < 300, True)
== wrong
KNOWN = {"delivery", "returns", "refund"}

def route(reply, rng, rate=0.02):
    if reply["confidence"] > 0.9:
        return "send"
    if reply.get("refund", 0) > 2000 or not reply["sources"] or not reply["valid"] or reply["kind"] not in KNOWN:
        return "approve_first"
    return "sample" if rng.random() < rate else "send"
== hint
Put the four risk tests together with `or`. Only replies that pass all of them reach the random pick.
== hint
`reply.get("refund", 0)` gives 0 when there's no refund.
== why
The confidence shortcut in the wrong version sends a ₹9,000 refund without anyone looking, because the model said it was sure. Checkable rules come first and nothing overrides them.
@end

## Show the reviewer the real thing

A reviewer can only judge what's on the screen. Show three things: the **action**, the **evidence** it rests on, and the **exact change** that approval will make. A summary written by the model can leave out the very detail that's wrong.

@inspect The approval screen for a refund
Click everything that stops the reviewer from making a real decision.
== html
<div class="card">
  <b class="title">The assistant wants to help a customer</b>
  <p class="summary">Summary: customer unhappy, refund seems fair.</p>
  <p class="conf">AI confidence: 97%</p>
  <p class="ok">Order 1128 · delivered 3 December</p>
  <button class="yes">Approve</button>
  <button class="all">Approve all 41 waiting</button>
</div>
== css
:host { display: block; font: 15px/1.5 system-ui; color: #1f2933; }
.card { max-width: 340px; padding: 16px; border: 1px solid #cbd2d9; border-radius: 8px; }
button { display: block; margin-top: 8px; padding: 8px 12px; font: inherit; border-radius: 6px; border: 1px solid #52606d; background: #fff; color: #1f2933; }
.yes { background: #0b6e4f; border-color: #0b6e4f; color: #fff; }
== issues
.title :: The action isn't named | "Help a customer" could mean anything. Say what will happen: refund ₹4,500 to the card ending 0042 for order 1128.
.summary :: A summary in place of evidence | "Seems fair" is the model's opinion. Show the customer's message, the refund rule and the order, so the reviewer can reach their own view.
.conf :: A confidence score that invites a quick yes | It's the model's own number, and it nudges the reviewer to agree. Show what was checked instead.
.yes :: No way to say no or change it | With only "Approve", the choices are yes or ignoring it. Offer reject, edit and "ask a colleague".
.all :: Approving 41 unread actions | One click turns review into no review. Each money action needs its own look.
== why
The order and delivery date are useful evidence. What's missing is the amount, where it goes and why the rules allow it.
@end

## Approval covers exactly what was shown

Time passes between showing an action and carrying it out. If anything changes in between, the yes no longer applies: the reviewer agreed to ₹450, not to ₹4,500.

So tie the approval to the values. A **hash** does this: a short fingerprint computed from data, where any change to the data gives a different fingerprint. Python's `hashlib.sha256` makes one. When someone approves, store the fingerprint of what they saw. Before running, compute it again from what you're about to do, and compare.

@code py Approval that can't be reused
`fingerprint(action)` is given. `approve(approvals, action)` records an approval. `run(approvals, action, do)` calls `do(action)` only if exactly this action was approved, **uses up the approval**, and returns `"done"`. Otherwise it returns `"needs approval"`.
== starter
import hashlib
import json

def fingerprint(action):
    text = json.dumps(action, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()

def approve(approvals, action):
    approvals.add(action["type"])

def run(approvals, action, do):
    if action["type"] in approvals:
        do(action)
        return "done"
    return "needs approval"
== solution
import hashlib
import json

def fingerprint(action):
    text = json.dumps(action, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()

def approve(approvals, action):
    approvals.add(fingerprint(action))

def run(approvals, action, do):
    mark = fingerprint(action)
    if mark not in approvals:
        return "needs approval"
    approvals.remove(mark)
    do(action)
    return "done"
== tests
def fresh(amount=450, order="1128"):
    return {"type": "refund", "order": order, "amount": amount}
sent = []
approvals = set()
approve(approvals, fresh())
check("a changed amount is refused", run(approvals, fresh(amount=4500), sent.append), "needs approval")
check("another order is refused", run(approvals, fresh(order="9999"), sent.append), "needs approval")
check("the approved action runs", run(approvals, {"amount": 450, "order": "1128", "type": "refund"}, sent.append), "done")
check("only once", run(approvals, fresh(), sent.append), "needs approval")
check("exactly one refund happened", sent, [fresh()])
== wrong
import hashlib
import json

def fingerprint(action):
    text = json.dumps(action, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()

def approve(approvals, action):
    approvals.add(fingerprint(action))

def run(approvals, action, do):
    if fingerprint(action) in approvals:
        do(action)
        return "done"
    return "needs approval"
== hint
Store the fingerprint, not the type.
== hint
`approvals.remove(mark)` before you act, so a second call finds nothing.
== why
The starter lets one yes for a ₹450 refund authorise every refund. `sort_keys=True` matters too: the same values in a different order must give the same fingerprint.
@end

## The queue, and the people in it

Approvals wait in a **queue**. Decide what happens when nobody answers: after a set time, take the **safe default**, which is nearly always "don't do it, and tell the customer it's waiting". Silence must never count as a yes.

Then watch the review itself. Two numbers help: the **override rate** (how often the reviewer changes or rejects) and the **time spent** per item. An override rate near zero with three seconds per item can mean a very good system, or a reviewer who stopped reading. To tell which, **seed** the queue with a few items you know are wrong, caught before they can take effect, and count how many are rejected. Tell reviewers that you do this and why.

@quiz A queue's override rate fell from 8% to 0.3% over two months. The system didn't change. What's the sensible next step?
- Celebrate, and remove the review, since the model is proven | The fall may come from the reviewers. Removing the check on that evidence removes it just when nobody knows how well it works.
+ Look at time per item and add some known-wrong items to see if they're caught | Right. That separates "there's little to correct" from "nobody is looking".
- Tell the reviewers to reject at least 5% | They'll reject good items to meet the number, and the measure stops meaning anything.
@end

## The other person: your user

Tell users when they're talking to an AI, and give them a way to reach a person. Some laws require the telling, so check the ones that apply to you. A route to a person also catches failures that no rule of yours foresaw.

Each rejection or edit is a labelled example that cost you nothing extra to collect. Save the input, what the system proposed, what the person did and why, and add it to your eval tasks. A correction that's fixed and forgotten will need fixing again.

@why Why not ask a person every time
It sounds like the safest choice. But people are a limited resource that tires, and a long run of correct items teaches anyone to expect the next one to be correct. Asking about everything can leave you with nothing checked. Choosing what to ask about costs design work and accepts that some unreviewed mistakes will get through, which is why those must be the cheap and reversible kind.
@end

@open A food delivery company's assistant handles 4,000 complaints a day: apologies, coupons of up to ₹100, refunds of any size, and reports that someone felt ill after eating. Two people can review. Each can give careful attention to about 120 items a day. Write the review plan.
== model
Levels by action. Apologies go out automatically. Coupons run automatically under a limit per customer per month, with sampling. Refunds up to a small amount with a delivery record that supports them run, and are sampled; larger ones wait for approval, bound to the order and amount. Any report of illness goes straight to a person and the assistant only gathers facts, because someone's health is involved.

Capacity: 240 careful reviews a day. Count illness reports and large refunds first, then failed validations and new kinds of case, and give what's left (at least 30 or so) to a random sample. If the required items alone exceed 240, raise the refund limit only with evidence, or add a reviewer; don't let people skim.

Unanswered approvals expire to "not refunded yet" and the customer is told a person will reply. Track override rate and time per item, seed a few wrong items weekly, and turn corrections into eval cases.
== rubric
- Gives different actions different levels
- Illness reports reach a person and aren't decided by the assistant
- Checks the plan against the 240 reviews a day
- Keeps a random sample
- Says what happens when nobody answers
- Measures whether reviewers are really reviewing
@end

@ask
? Can a model judge be the reviewer?
It can filter and route, which saves people's attention. For an action that needs a person to answer for it, a second model isn't that person.
? Won't approvals make the product slow?
The ones that wait will. That's a reason to keep that level for the few actions that need it, and to let the user carry on meanwhile.
? How large should the random sample be?
As large as your reviewers can read with care. If it finds nothing for weeks, it still gives you a rough upper limit on the failure rate, and a bigger sample gives a tighter one.
@end

@card What decides an action's review level? :: How bad a wrong one is and whether it can be undone.
@card What must an approval be tied to? :: The exact values the reviewer saw, for one use. Any change needs a new approval.
@card Why keep a random sample next to the routing rules? :: Rules only catch failures you already expect.
