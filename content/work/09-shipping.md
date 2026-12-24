---
title: Containers, CI and releases
goal: Follow a change from your laptop to users, and back again when it goes wrong.
min: 14
needs: work/git-teams, work/testing
---
**The container.** It packs your program with everything it needs, so it runs the same anywhere. A `Dockerfile` is the recipe, an **image** is the packed result, and a **container** is one running copy.

```
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
USER nobody
CMD ["python", "server.py"]
```

@quiz Why copy `requirements.txt` first, and the rest of the code later?
- Docker needs them in that order | Any order works.
+ Each line is cached, so while the requirements don't change, the slow install is skipped | Right. Put what changes least at the top.
- It makes the image smaller | The size is the same.

@end

@quiz Where does the database password go?
- In the Dockerfile | Everyone who has the image can read it.
- In the code, but the repo is private | Private today. And now every developer and every backup has it.
+ Passed in when the container starts, from a secret store | Right. The same image then works in test and in production.

@end

**CI** (continuous integration) runs your checks on every push. **CD** (continuous delivery) then ships what passed.

@code py Write the pipeline's brain
Steps run in order. If one fails, later steps are skipped, except those marked `always` (such as cleanup). Return a list of `(name, status)` with `"ok"`, `"failed"` or `"skipped"`.
== starter
def run_pipeline(steps):
    # each step: {"name": ..., "run": function returning True/False, "always": optional}
    results = []
    for step in steps:
        ok = step["run"]()
        results.append((step["name"], "ok" if ok else "failed"))
    return results
== solution
def run_pipeline(steps):
    results = []
    failed = False
    for step in steps:
        if failed and not step.get("always"):
            results.append((step["name"], "skipped"))
            continue
        try:
            ok = step["run"]()
        except Exception:
            ok = False
        if not ok:
            failed = True
        results.append((step["name"], "ok" if ok else "failed"))
    return results
== tests
log = []
def s(name, ok, **k): return {"name": name, "run": lambda: (log.append(name), ok)[1], **k}
r = run_pipeline([s("lint", True), s("test", False), s("deploy", True), s("cleanup", True, always=True)])
check("stops after a failure", r, [("lint", "ok"), ("test", "failed"), ("deploy", "skipped"), ("cleanup", "ok")])
check("deploy never ran", "deploy" in log, False)
def boom(): raise RuntimeError("no disk")
r = run_pipeline([{"name": "build", "run": boom}, s("deploy", True)])
check("a crash counts as a failure", r, [("build", "failed"), ("deploy", "skipped")])
== wrong
def run_pipeline(steps):
    results = []
    for step in steps:
        ok = step["run"]()
        results.append((step["name"], "ok" if ok else "failed"))
        if not ok: break
    return results
== hint
Remember whether anything has failed so far. Decide whether to run a step **before** running it.
== hint
A step might raise an error instead of returning False. Treat that as a failure.
@end

**Releasing** is separate from deploying. With a **feature flag** the code is live but switched off, and you turn it on for 1% of users, then 10%, then everyone. That's a **canary**.

@code py Choose who gets the new feature
`enabled(flag, user_id, percent)` decides whether a user is in the rollout. The same user must always get the same answer, raising the percentage must never remove someone, and different flags must choose different people.
== starter
import random

def enabled(flag, user_id, percent):
    return random.random() * 100 < percent
== solution
import hashlib

def enabled(flag, user_id, percent):
    digest = hashlib.sha256(f"{flag}:{user_id}".encode()).hexdigest()
    return int(digest, 16) % 100 < percent
== tests
users = range(2000)
check("stable", all(enabled("a", u, 30) == enabled("a", u, 30) for u in users), True)
check("0% is nobody", any(enabled("a", u, 0) for u in users), False)
check("100% is everybody", all(enabled("a", u, 100) for u in users), True)
share = sum(enabled("a", u, 30) for u in users) / 2000
check("about 30%", 0.26 < share < 0.34, True)
check("raising it keeps everyone who had it", all(enabled("a", u, 60) for u in users if enabled("a", u, 30)), True)
both = sum(enabled("a", u, 50) and enabled("b", u, 50) for u in users) / 2000
check("another flag picks other people", 0.2 < both < 0.3, True)
== wrong
def enabled(flag, user_id, percent):
    return user_id % 100 < percent
== hint
Turn the flag and user into a number from 0 to 99 that never changes. A hash does that.
== hint
Python's built-in `hash()` of text changes between runs. Use `hashlib`.
== why
Without the flag in the hash, the same unlucky 1% of users would test every new feature you ever make.
@end

@quiz Errors jump right after a release. What do you do first?
- Find the bug | Users are hurting while you read code.
+ Roll back, then look for the cause | Right. Stop the harm first. If rolling back is scary, that's the next thing to fix.
- Wait to see whether it settles | It rarely does.

@end

@ask
? Container or virtual machine?
A virtual machine simulates a whole computer with its own operating system. Containers share the host's, so they start in under a second and use less memory, with a thinner wall between them.
? Do I need Kubernetes?
Not to begin with. It manages many containers on many machines. For one service, a managed platform is far less work.
? What's a database migration?
A change to the tables, stored as code. Make it work with both the old and the new version of the app, because during a release both are running.
@end

@card Deploying or releasing? :: Deploying puts code on servers. Releasing turns it on for people. Feature flags separate the two.
@card Errors rise after a deploy. First move? :: Roll back. Find the cause afterwards.
