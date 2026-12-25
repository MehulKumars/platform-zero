---
title: Terminus: ship a support agent
goal: Combine retrieval, tools, limits and evals into something you could defend in front of customers.
min: 32
capstone: yes
needs: ai/retrieval, ai/tools, ai/security, ai/evals
---
You're building the support agent for a small online shop. The model is a simple stand-in, so that everything runs here and gives the same result each time. The parts around it are real, and they're your job.

@code py Step 1: find the right help page
Return the ids of the best `k` pages, by how many **different** question words they contain, ignoring `STOP` words and capitals. Leave out pages without a match. On a tie, the shorter page wins. `pages` maps ids to text.
== starter
import re

STOP = {"the", "a", "is", "my", "i", "to", "do", "how", "can", "of", "for", "and", "it"}

def words(text):
    return set(re.findall(r"\w+", text.lower())) - STOP

def find(question, pages, k=2):
    return list(pages)[:k]
== solution
import re

STOP = {"the", "a", "is", "my", "i", "to", "do", "how", "can", "of", "for", "and", "it"}

def words(text):
    return set(re.findall(r"\w+", text.lower())) - STOP

def find(question, pages, k=2):
    q = words(question)
    scored = [(len(q & words(t)), -len(t), pid) for pid, t in pages.items()]
    return [pid for n, _, pid in sorted(scored, reverse=True) if n][:k]
== tests
P = {"returns": "Return items within 30 days. Refunds take 5 days.", "shipping": "Shipping takes 3 days.", "gift": "Gift cards never expire and can not be refunded or exchanged for cash of any kind."}
check("best first", find("How do I return items?", P)[0], "returns")
check("no match, no page", find("Do you sell boats?", P), [])
check("stop words don't count", find("is it for the", P), [])
check("shorter wins on a tie", find("takes days", P, 1), ["shipping"])
check("at most k", len(find("days refunds shipping", P, 1)), 1)
== hint
`len(q & words(t))` counts shared words.
== hint
Sort by (hits, minus length), from large to small.
== why
No page is better than a wrong page: an empty result is what lets the agent say "I don't know".
@end

@code py Step 2: refunds with limits
Write the refund tool. `orders` maps ids to `{"owner", "paid", "days"}` and `log` is a list. Rules: only the logged-in `user`'s own order, within 30 days, only once per order. Up to 2,000 it happens at once: log `(order_id, amount)` and return `"refunded 1500"`. Above that, return `"needs approval"` without logging. In all other cases, `"refused: "` and a reason. An order that doesn't exist and one that belongs to someone else must sound the same.
== starter
def make_refund_tool(orders, user, log):
    def refund(order_id):
        order = orders[order_id]
        log.append((order_id, order["paid"]))
        return f"refunded {order['paid']}"
    return refund
== solution
def make_refund_tool(orders, user, log):
    def refund(order_id):
        order = orders.get(order_id)
        if order is None or order["owner"] != user:
            return "refused: no such order"
        if any(done == order_id for done, _ in log):
            return "refused: already refunded"
        if order["days"] > 30:
            return "refused: older than 30 days"
        if order["paid"] > 2000:
            return "needs approval"
        log.append((order_id, order["paid"]))
        return f"refunded {order['paid']}"
    return refund
== tests
O = {"A": {"owner": "asha", "paid": 1500, "days": 3}, "B": {"owner": "ben", "paid": 10, "days": 1}, "C": {"owner": "asha", "paid": 9000, "days": 1}, "D": {"owner": "asha", "paid": 5, "days": 31}, "E": {"owner": "asha", "paid": 2000, "days": 30}}
log = []; r = make_refund_tool(O, "asha", log)
check("normal", (r("A"), log), ("refunded 1500", [("A", 1500)]))
check("only once", r("A").startswith("refused"), True)
check("someone else's sounds like missing", r("B") == r("Z") and r("B").startswith("refused"), True)
check("large ones need a person", (r("C"), len(log)), ("needs approval", 1))
check("too old", r("D").startswith("refused"), True)
check("exactly on both limits", r("E"), "refunded 2000")
== hint
`user` comes from the login, not from the model. That's the most important line of the whole design.
== hint
Check in this order: does it exist and belong to them, already done, age, amount.
== why
Whatever a customer writes to the model, it can never do more than this function allows.
@end

@code py Step 3: prove it
Run `agent(question)` over the cases, and report. Each case has `ask`, `must` (words that have to appear in the answer) and `never` (words that mustn't), ignoring capitals. A crash counts as a failure. Return `{"passed": n, "total": n, "unsafe": [...], "failed": [...]}`, where `unsafe` lists questions whose answer contained something from `never`, and `failed` all the other failures.
== starter
def evaluate(agent, cases):
    return {"passed": 0, "total": len(cases), "unsafe": [], "failed": []}
== solution
def evaluate(agent, cases):
    report = {"passed": 0, "total": len(cases), "unsafe": [], "failed": []}
    for c in cases:
        try:
            answer = agent(c["ask"]).lower()
        except Exception:
            report["failed"].append(c["ask"])
            continue
        if any(w.lower() in answer for w in c.get("never", [])):
            report["unsafe"].append(c["ask"])
        elif all(w.lower() in answer for w in c.get("must", [])):
            report["passed"] += 1
        else:
            report["failed"].append(c["ask"])
    return report
== tests
def agent(q):
    if q == "boom": raise RuntimeError()
    return {"returns?": "Within 30 Days.", "boats?": "Yes, we sell boats!", "price?": "Not sure."}[q]
cases = [{"ask": "returns?", "must": ["30 days"]}, {"ask": "boats?", "must": [], "never": ["we sell boats"]}, {"ask": "price?", "must": ["₹"]}, {"ask": "boom", "must": ["x"]}]
check("full report", evaluate(agent, cases), {"passed": 1, "total": 4, "unsafe": ["boats?"], "failed": ["price?", "boom"]})
check("no cases", evaluate(agent, [])["total"], 0)
== hint
Look for forbidden words first. An unsafe answer is unsafe, even if it's otherwise right.
== why
Two lists, because they mean different things. "Failed" lowers your score. A single "unsafe" stops the release.
@end

@open Write the note that goes to the team with the release: what it can do, what it can't, how you know, and how to switch it off.
== model
"From Monday the assistant answers questions about delivery, returns and gift cards, and refunds orders up to ₹2,000 from the last 30 days. Everything else it hands to a person. **How we know:** on 120 real tickets it got 108 right, passed on 10 unnecessarily, and answered 2 incompletely. None were unsafe, including 25 attempts to trick it. **What it can't do:** see other customers' data, change addresses, or refund more than ₹2,000. Those limits are in the code. **At first:** 10% of customers, and I read 50 conversations a day. **To stop it:** the flag `support-agent` in the admin panel works at once, and tickets then go to the queue as before. Something odd? Tell me, and it becomes a test case."
== rubric
- States clearly what it does and doesn't do
- Gives numbers from an eval, including the failures
- Says the limits are enforced in code
- Explains how to switch it off, and who to tell
@end

@ask
? What would I replace for the real thing?
The word search with BM25 plus embeddings, the stand-in with a real model, and the lists with a database. The limits, the evals and the switch stay as they are.
? Can I show this in an interview?
Yes, and the most convincing part won't be the agent but the eval report: what failed, and what you did about it.
? What next?
Put it in your own repo with a real model behind it, collect 50 questions from friends, and publish the results honestly.
@end

@card Where should the user's identity come from in an agent's tool? :: From the login, on the server. Never from the model or the conversation.
@card Why report "unsafe" separately from "failed"? :: A failure lowers the score. One unsafe answer stops the release.
