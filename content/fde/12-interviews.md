---
title: The FDE interview
goal: Work through a vague case aloud, and prepare for the other rounds.
min: 35
needs: fde/handover
---
@quiz An interviewer says: "A city wants to reduce ambulance response times. How would you help?" What do you say first?
- "I'd build a model that predicts where calls will come from." | You've chosen a solution before knowing what takes the time.
- "I'd put location data into a streaming pipeline and a dashboard." | Architecture first. Nobody has said who would look at the dashboard or what they'd decide.
+ "Let me check I understand. From which moment to which moment do you measure a response, and who's asking?" | Right. The answer changes everything you'd do next.
@end

The interview samples the job. The work hands you vague problems, things you've never seen, code that has to run and people who disagree, so the rounds do the same.

## The rounds

No company publishes one fixed format for this role, and titles cover different jobs. These rounds are commonly reported by candidates and collected by sites that sell preparation, so treat the list as a likely menu and ask the recruiter what yours contains.

| Round | What happens | How to practise |
|---|---|---|
| Coding | Often practical: parse data, call an API, fix a bug | Small programs with messy input, against a clock |
| System design | Deploy a model-based system for a large customer | Data flow, permissions, evals, cost, failure |
| Decomposition | A vague real problem, talked through | The case method below, aloud |
| Learning | Something unfamiliar, used while they watch | Pick up a new library in 45 minutes |
| Project deep dive | One thing you built, in detail | Prepare two, down to the decisions |
| Behavioural | Conflict, failure, ownership | Stories with results |

Rules about using AI tools differ between companies and even between rounds. Ask before, and follow the answer.

Palantir's own advice to candidates, in its blog, is to treat the interview as working together: talk through your approach, and it matters more than remembering a particular algorithm.

## The case, in order

@rule Eight moves for a vague case
1. **Restate** the problem in one sentence and check it.
2. **Ask** who has the problem and what decision or action should change.
3. **State your assumptions** where nobody can tell you.
4. **Pick the measure**, with where it is now.
5. **Map the data** and steps you'd need.
6. **Cut the smallest slice** that could move the measure.
7. **Name the risks** and how you'd test the biggest.
8. **Plan the rollout**, and say what you'd do if you're wrong.
@end

You've done every one of these in this course. The interview compresses weeks into 45 minutes, so you make each move in a few sentences and let the interviewer steer you to the part they care about.

@why Why say it out loud
The interviewer can only grade what they hear. A silent minute followed by a good answer shows the answer and hides how you got there, and the job is mostly how you get there with a customer watching. It also lets them correct a wrong assumption at minute 3 instead of minute 30.

Thinking aloud doesn't mean talking without pause. "Give me thirty seconds to sketch the steps" is fine.
@end

@walk text "Reduce ambulance response times" in eight moves
Read it as something said aloud. The interviewer's answers are in the state lines.
== step
| row Said: "So calls take too long from ringing to arrival, and the city wants that shorter. Is that right?"
| row Learned: clock starts when the call is answered, stops on arrival
Move 1. The definition of the measure came out of the restating.
== step
| row Said: "Who would do something differently: dispatchers, crews, or whoever plans where ambulances wait?"
| row Learned: dispatchers choose the ambulance
Move 2. Now there's a person and a decision.
== step
| row Assume: location every 30 seconds | one dispatch system
Move 3. Said aloud as assumptions, so they can be challenged.
== step
| row Measure: 9 in 10 urgent calls reached within 12 minutes (assumed today: 7 in 10)
Move 4. A share within a time limit shows the slow cases, which an average would hide.
== step
| ask: What would you want to see before designing anything? :: Where the minutes go, step by step | The newest routing model | A diagram of the servers
Move 5: split one response into answering, choosing, getting the crew moving and driving, each with its timestamp.
== step
| row Slice: for one district, show the dispatcher the three nearest free ambulances by driving time
Move 6. It assumes the data showed that choosing is slow. If crews leaving the station were slow, you'd say so and pick another slice.
== step
| row Risks: positions are stale | dispatchers ignore suggestions
Move 7. Test the first by comparing reported positions with arrival records for a week, before building.
== step
| row Rollout: suggestions beside the current screen, one shift first | If wrong: switch off, nothing else changes
Move 8. A person still decides, and going back costs nothing.
@end

@order py These moves depend on each other. Put the program in the one order that runs
== lines
brief = "faster ambulances"
restated = f"{brief}: from call answered to arrival"
decision = f"{restated}; the dispatcher picks a vehicle"
measure = f"{decision}; share reached in 12 min"
data = f"{measure}; needs timestamps per step"
slice_ = f"{data}; one district first"
print(slice_)
== output
faster ambulances: from call answered to arrival; the dispatcher picks a vehicle; share reached in 12 min; needs timestamps per step; one district first
== why
Each line needs the one before, as each move does. You can't choose a measure before you know whose decision it describes, or list data before you know what you're measuring.
@end

@chat The interviewer has a vague brief
"A supermarket chain throws away too much fresh food. What would you do?"
== goal
7
== script
[a] Interviewer: Go ahead.
> I'd train a demand forecasting model on their sales history. -> model (-2) A solution in your first sentence.
> Can I check what "too much" means? Is it by weight, by money, or compared with something? -> measure (2) You define the problem before solving it.
> (You think silently for two minutes.) -> silent (-1) They have nothing to go on.
[model] Interviewer: And if the waste comes from somewhere else?
> Good point, I jumped. Who decides how much gets ordered? -> who (1) Admitting it and returning to people is a fine recovery.
> Forecasting nearly always helps. -> end_weak (-2) You defend the answer instead of testing it.
[silent] Interviewer: Tell me what you're thinking.
> I'm separating where food is lost: ordering, storage, shelf. First, how is waste measured today? -> measure (1) Now they can follow you.
> Nearly there. -> end_weak (-1) Still nothing to follow.
[measure] Interviewer: By value. About 6% of fresh food is written off.
> Who decides the order quantity, and when? -> who (2) From a number to a decision someone makes.
> 6% of what revenue? Let me estimate the whole market. -> end_weak (-1) The question is about this chain's waste.
[who] Interviewer: Each department manager, every evening, from memory and a printout.
> I'd watch two of them do it, and take write-offs by product for one store. My guess is that a few products cause most of the loss. -> slice (3) You'd check, and you say it's a guess.
> So we replace the managers with automatic ordering. -> end_weak (-2) The people who make it work are now against you.
[slice] Interviewer: Say 20 products cause half of it. What now?
> A suggested quantity for those 20 in one store, the manager can change it, compared with a similar store for four weeks. Risk: fewer write-offs but empty shelves, so I'd track both. -> end_good (3) Small slice, a comparison, and a measure that guards against cheating.
> Roll out a model to all stores. -> end_ok (0) Big, and with no way to tell whether it worked.
[end_weak] Interviewer: Let's move on.
END The case ran out before reaching anything that could be tried.
[end_ok] Interviewer: How would you know it helped?
END A reasonable start. Your plan needed its own measure.
[end_good] Interviewer: Good. Now let's talk about how the suggestion gets its data.
END They're working on your design with you, which is what a good round feels like.
== debrief
Ask for the measure, find the person who decides, propose a check, and keep the slice small enough to fail safely.
@end

## The coding round

Practical rounds reward habits: read the input before assuming its shape, say what you'll do with bad rows, run early, test the edge you're worried about.

@code py Reconcile two systems (set a timer: 20 minutes)
The dispatch system and the billing system both list ambulance runs as `(run_id, minutes)`. Ids are typed by hand on one side, so `" a-102 "` and `"A102"` are the same run: ignore case, spaces and hyphens. Return a dictionary with four sorted lists of cleaned ids: `only_dispatch`, `only_billing`, `differ` (in both, with different minutes) and `duplicate` (appears more than once in either list; don't compare these further, and leave them out of the other three lists).
== starter
def reconcile(dispatch, billing):
    return {"only_dispatch": [], "only_billing": [], "differ": [], "duplicate": []}
== solution
def reconcile(dispatch, billing):
    def clean(run_id):
        return run_id.strip().upper().replace("-", "").replace(" ", "")

    def index(rows):
        seen, repeated = {}, set()
        for run_id, minutes in rows:
            key = clean(run_id)
            if key in seen:
                repeated.add(key)
            seen[key] = minutes
        return seen, repeated

    d, d_rep = index(dispatch)
    b, b_rep = index(billing)
    dup = d_rep | b_rep
    d_ids, b_ids = set(d) - dup, set(b) - dup
    return {
        "only_dispatch": sorted(d_ids - b_ids),
        "only_billing": sorted(b_ids - d_ids),
        "differ": sorted(k for k in d_ids & b_ids if d[k] != b[k]),
        "duplicate": sorted(dup),
    }
== tests
D = [("A101", 12), ("A102", 8), ("A103", 20), ("A104", 5), ("A105", 9)]
B = [(" a-102 ", 8), ("a101", 15), ("A105", 9), ("A 105", 9), ("A200", 3)]
r = reconcile(D, B)
check("only in dispatch", r["only_dispatch"], ["A103", "A104"])
check("only in billing", r["only_billing"], ["A200"])
check("different minutes", r["differ"], ["A101"])
check("duplicates are set aside", r["duplicate"], ["A105"])
check("a repeat found on one side stays out of the other lists", reconcile([("x1", 1), ("X-1", 2)], []), {"only_dispatch": [], "only_billing": [], "differ": [], "duplicate": ["X1"]})
check("empty", reconcile([], []), {"only_dispatch": [], "only_billing": [], "differ": [], "duplicate": []})
== wrong
def reconcile(dispatch, billing):
    clean = lambda s: s.strip().upper().replace("-", "").replace(" ", "")
    d = {clean(i): m for i, m in dispatch}
    b = {clean(i): m for i, m in billing}
    return {"only_dispatch": sorted(set(d) - set(b)), "only_billing": sorted(set(b) - set(d)), "differ": sorted(k for k in set(d) & set(b) if d[k] != b[k]), "duplicate": []}
== hint
Write `clean(run_id)` first and test it on `" a-102 "`.
== hint
Build one dictionary per system, and while building it note every key you've seen before.
== hint
Remove the duplicate keys from both sets of ids before you take differences.
== why
Turning a list into a dictionary drops repeats without a word. An interviewer is likely to ask what happens to them, so decide, and say it before they do. A good next remark: "I'd ask which system is right when minutes differ. The code can't know."
@end

@quiz In a learning round you get documentation for an API you've never seen and 45 minutes to fetch all of a customer's open invoices. What do you do first?
- Read the whole documentation | Time goes on features you won't use.
- Write the full client with retries and classes, then run it | The first run comes at minute 30, with every mistake at once.
+ Get one authenticated request to answer, and look at what comes back | Right. It tests access and shows the real shape. Then find paging and errors in the docs, saying what you're looking for.
@end

## Your stories

For behavioural and project rounds, prepare a few true stories in four parts: the **situation** in two sentences, what **you** did, the **result** with a number, and what you'd **change**. Say "we" for the team and "I" for your part. A story told entirely in "we" leaves the interviewer unable to tell whether you led the work or watched it.

No professional experience? A project for a club, a shop or a relative counts, if real people used it and you can say what happened.

@open Write one story about a time something you built or ran went wrong. Aim for under two minutes spoken.
== model
"I built a booking form for my climbing club, about 80 members. In the second week two people got the same slot. I had checked for a free slot and saved the booking as two separate steps, and two requests arrived together. I moved the rule into the database as a unique constraint, showed the second person a message with the next free slot, and told the committee what had happened the same evening. No double bookings in the eight months since. I'd now write the test for two requests at once before launch, and I'd agree who members contact when it breaks."
== rubric
- The situation takes two sentences
- Says clearly what **I** did
- Has a number in the result
- Admits your own part in the problem
- Says what you'd do differently
@end

@open The full case. Set 15 minutes and speak before you write. "A university's help desk is drowning in student emails. They'd like AI. Help."
== model
"**Restate:** students wait too long for answers and staff can't keep up; is it waiting time you care about, or hours spent? **Who:** five help desk staff; the action is answering. **Assume:** about 300 mails a day, much higher at term start. **Measure:** median hours to first useful reply, and share reopened. Baseline: two weeks from the mail system. **Data:** label 100 recent mails by type; find where answers live and who keeps them current. **Slice:** for the commonest type, say deadline questions, draft a reply with a link to the source page; staff approve and send. A template may do as well as a model, and I'd compare. **Risks:** wrong or outdated deadlines (test on 50 real mails with staff marking), private data in mails, injection, staff not using it. **Rollout:** one person for a week, then the desk. **If wrong:** turn drafts off; nothing else changes. If most mails turn out to be one confusing web page, fix the page."
== rubric
- Restates and asks before proposing
- Names a user and the action that changes
- Has a measure with a way to get the baseline
- The slice is small and a person stays in charge
- Names at least two risks and how to test one
- Considers that AI may not be needed
@end

@ask
? What if I don't know something they ask?
Say so, then say how you'd find out. "I haven't used SCIM. I'd read how the customer's provider sends a deactivation and test it." That is the job.
? Should I mention the eight moves by name?
No. Make the moves. A recited framework with nothing particular to the case sounds like every other candidate.
? What should I ask them?
How an engagement starts and ends, how much of the week is code, how much travel there is, and what happens to the things you build for one customer.
@end

@card The first move on a vague case? :: Restate the problem and check it, including how it's measured.
@card The four parts of an interview story? :: Situation, what I did, result with a number, what I'd change.
@card Why think aloud? :: The interviewer grades what they hear, and can correct a wrong assumption early.
