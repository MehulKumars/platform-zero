---
title: Deploying inside their walls
goal: Plan how your software runs in a customer's environment and gets fixed when it breaks.
min: 30
needs: fde/integrations
---
Your prototype works on your laptop. The customer is a hospital, and their IT lead says patient data doesn't leave the building, and the server it runs on can't reach the internet. Much of what your laptop did without asking now fails.

## Where it runs

@rule Deployment options, from least to most isolated
| Option | Where it runs | Who installs and updates |
|---|---|---|
| Your shared service (SaaS) | your cloud, next to other customers | you |
| Dedicated instance | your cloud, only for them | you |
| Their cloud account | a private network they control | you or them, with access they grant |
| On their own servers | their building or data centre | usually them, or you as a guest |
| **Air-gapped** | a network with no link to the internet | them, from files carried in |

Further down the table they control more. You see fewer logs, updates are slower and each fix costs more.
@end

@quiz A bank requires that data stays in its own cloud account, but it will let your team in through its access system. Which fits?
- Your shared service, with a promise to keep their data separate | The data would still sit in your account.
+ Their cloud account, in a private network | Right. It meets the rule, and you can still help run it.
- Air-gapped | Nothing asks for that much isolation, and it would make every update slow.
@end

@why Why buyers insist
Hospitals, banks and governments answer to law and auditors for where data goes and who changed what. A service they can't inspect or freeze makes that hard to show. Running it inside their walls gives them that control, and the price is paid in slower updates and harder support, often by you.
@end

## Ask before you build

Ask these in the first week, because each answer can change the design:

- Which **region** may data be stored and processed in? (This is **data residency**.)
- What may the server call out to (**egress** rules), and through which **proxy**, a middle server that all outside traffic passes through?
- Do their internal services use private **certificates**? Your software has to be told to trust them.
- Which **identity provider** do users sign in with?
- Which software images and packages are approved?
- When may changes be made (**change windows**), and how will you get access?

If it needs a language model, check whether it can be reached through their cloud platform, and which models that platform offers in their region this month. Don't go from memory.

@sort When should you settle each of these?
== buckets
Before designing
Before installing
During support
== items
1 Whether data may leave the country | It decides where everything can run.
1 Whether the server can reach the internet at all | A design that calls outside services may be impossible.
2 Who creates the account you'll sign in with | Nothing gets installed until it exists, so ask early enough for their process.
2 Which change window the first install goes in | You need a date, after the design is fixed.
3 Which version a site is running when a bug is reported | Sites update at different times, so check for each report.
== why
The earlier an answer can change the design, the earlier you need it.
@end

## A hospital with no way out

@walk text What breaks, and the answer to each
You try your usual install on a server with no internet.
== step
| row problems: package install
The install downloads libraries, and nothing answers. **Build** elsewhere and ship one image that contains everything.
== step
| row problems: package install | model API
The app calls a model on the internet. It needs a model that runs inside their network, or a private route that IT approves. This changes the design and the cost.
== step
| row problems: package install | model API | telemetry
**Telemetry**, the measurements your app sends you, goes nowhere.
| ask: How will you find out why it failed last night? :: logs kept on their server, which they can export to you | connect to the server from home | the app emails you the logs
== step
Keep logs, metrics and traces on their side, where you're allowed to read them. Add a **support bundle**: one command that collects versions, settings and recent logs into a file, with personal data and secrets removed.
== step
| row problems: package install | model API | telemetry | updates
An update arrives as a file. Keep the previous version, and test going back to it (**rollback**) before you need to.
@end

Make the install one repeatable command. Keep **configuration** (addresses, limits, switches) apart from code, so the same build runs everywhere. Add a **health check**, a request that says whether the app and the things it needs are working.

@code py Report every configuration problem
Installing at a customer's site is slow, so report **all** problems at once. `check_config(cfg)` returns a list of messages, in this order:
1. `"missing: region"`, `"missing: db_url"`, `"missing: model_url"` for each that's absent or an empty string.
2. `"region not allowed"` if a region is given and it isn't in `cfg.get("allowed_regions", [])`.
3. `"model_url must use https"` if a model URL is given and doesn't start with `https://`.
== starter
def check_config(cfg):
    if not cfg.get("region"):
        return ["missing: region"]
    return []
== solution
def check_config(cfg):
    problems = [f"missing: {k}" for k in ["region", "db_url", "model_url"] if not cfg.get(k)]
    region = cfg.get("region")
    if region and region not in cfg.get("allowed_regions", []):
        problems.append("region not allowed")
    url = cfg.get("model_url")
    if url and not url.startswith("https://"):
        problems.append("model_url must use https")
    return problems
== tests
good = {"region": "eu", "allowed_regions": ["eu"], "db_url": "db", "model_url": "https://m"}
check("a good config", check_config(good), [])
check("everything missing", check_config({}), ["missing: region", "missing: db_url", "missing: model_url"])
check("several at once", check_config({"region": "us", "allowed_regions": ["eu"], "model_url": "http://m"}), ["missing: db_url", "region not allowed", "model_url must use https"])
check("an empty value counts as missing", check_config({**good, "db_url": ""}), ["missing: db_url"])
== hint
Start with an empty list and add to it. Don't return until the end.
== hint
A missing region shouldn't also be reported as not allowed, so test that there is one first.
== why
Stopping at the first problem would cost one change request for each mistake.
@end

@code py Clean a support bundle
`redact(lines)` returns new lines where every email address is replaced by `[email]`, and the value after `password=` or `token=` is replaced by `[secret]`. A value ends at the next space.
== starter
import re

def redact(lines):
    return lines
== solution
import re

def redact(lines):
    out = []
    for line in lines:
        line = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[email]", line)
        line = re.sub(r"\b(password|token)=\S+", r"\1=[secret]", line)
        out.append(line)
    return out
== tests
check("emails", redact(["login by asha.rao@city.example failed"]), ["login by [email] failed"])
check("two in one line", redact(["a@b.co to c@d.org"]), ["[email] to [email]"])
check("secrets", redact(["db password=hunter2 host=db1", "token=abc.123"]), ["db password=[secret] host=db1", "token=[secret]"])
check("other lines unchanged", redact(["version 2.4.1 started"]), ["version 2.4.1 started"])
== hint
`re.sub(pattern, replacement, line)` replaces every match. Do one pass for emails and one for secrets.
== hint
`\S+` matches everything up to the next space. Put the word before `=` in brackets and write it back with `\1`.
== why
Patterns only catch what you thought of. Names and patient numbers would slip through, so let the customer read the bundle before it leaves, and log less personal data in the first place.
@end

@chat IT says no
You need your app to reach a model service on the internet. Meera runs network security at the hospital.
== goal
5
== script
[a] Meera: That server doesn't talk to the internet. That's the policy.
> Can you make an exception? It's one address. -> push (-1) You've asked her to break a rule before learning what it protects.
> What is the policy protecting against, here? -> why (2) You start from her worry.
> Then the product can't work. -> push (-1) That ends the talk and solves nothing.
[push] Meera: No exceptions without a reason I can defend.
> Fair. What would you have to be able to defend? -> why (1) Back on her side of the table.
> Our director will call your director. -> lost (-2) You may win once, and lose her for good.
[why] Meera: Patient data leaving. And traffic nobody can account for.
> Here's what would be sent, field by field. Could it go through your proxy, to one address, with logs you hold? -> route (3) You offer control she can check.
> Don't worry, it's all encrypted. -> vague (-1) Encryption hides the data on the way. It still arrives somewhere else.
[vague] Meera: Encrypted to whom?
> Let me write down exactly what's sent and where, for your review. -> route (2) Now she has something to assess.
> It's a well known provider. -> lost (-1) A name isn't an answer.
[route] Meera: Put that in writing and I'll take it to the review board. No patient names in what's sent.
> I will. And if they say no, can we look at a model that runs inside your network? -> yes (2) You have a second way.
> Great, so we can go live Monday? -> early (-1) The board hasn't met.
[yes] Meera: We can. Send me both.
END You leave with a route to approval and a fallback, and Meera is helping.
[early] Meera: I said I'd take it to the board.
END The request will go in, from someone who now trusts you a little less.
[lost] Meera: Submit a ticket.
END Your request joins a queue with no one arguing for it.
== debrief
Find out what the rule protects, then offer something that protects it and that she can verify. Keep a design that works if the answer stays no.
@end

@open Write the runbook (the written steps) for updating your app at the hospital, including how to go back. Assume their own admin runs it.
== model
1. Before: confirm the change window and who to phone. Note the running version.
2. Back up the database and check that the backup can be read.
3. Load the new image from the file you were given, and compare its checksum (a fingerprint of the file) with ours.
4. Check the configuration with the check command. Stop if it reports anything.
5. Start the new version. The health check must pass within 5 minutes.
6. Sign in as a test user and complete one real task.
7. If 5 or 6 fails: start the previous image, restore the backup only if the data format changed, run the health check, and send us a support bundle.
== rubric
- Says what to check before starting
- Has a backup before anything changes
- Each step has a way to tell it worked
- Says exactly when and how to roll back
- Someone who has never seen the app could follow it
@end

@ask
? Why not ask for SSH access and fix things myself?
Many sites won't give it, or only while someone watches. Plan so their admin can install and diagnose without you, and treat access as a bonus.
? Every customer is on a different version. Is that normal?
It happens when they choose when to update. Record who runs what, say how long old versions are supported, and keep changes to data formats compatible with the version before.
@end

@card What changes as a deployment gets more isolated? :: The customer controls more, and updates and support get slower and harder.
@card What does a support bundle need? :: Versions, settings and recent logs, with secrets and personal data removed.
@card Why test rollback before an update? :: If the new version fails inside their walls, going back is the fastest fix you control.
