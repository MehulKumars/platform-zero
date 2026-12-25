---
title: From demo to daily habit
goal: Give a demo that convinces, and get people to keep using what you built.
min: 13
needs: fde/scoping
---
@quiz How do you begin a demo in front of the customer's managers?
- With the architecture | They have 20 minutes, and nobody asked.
- With the login page | The dullest screen there is.
+ With a moment from their day: "It's 7:40, City Hospital is on the phone. Look what happens now." | Right. Show the **after** first, with their data. Then explain, if someone asks.

@end

@quiz In the middle of the demo, an error appears. What do you do?
- Click on quickly and hope | Everyone saw it.
+ "That shouldn't happen. I'll note it down. Here's the same thing from this morning." Then carry on with the screenshot you prepared | Right. Calm, honest, prepared. How you handle errors is part of what they're buying.
- Explain for five minutes what caused it | Now the demo is about the error.

@end

Then the real work starts. People don't resist the software. They resist **more work, looking stupid, and being replaced**. Address those three.

@chat The one who doesn't want to
Tracking has been live for a week. Suresh, an experienced driver, doesn't tap. Without him, the numbers are worthless.
== goal
5
== script
[a] Suresh: I've been driving this route for 19 years. I don't need an app.
> The boss decided that everyone has to use it. -> force (-2) He'll tap. At the end of the day, all at once, somewhere.
> Nineteen years! What gets in the way of the app when you're at a stop? -> ask (2) You assume there's a good reason. There usually is.
> It's really very easy. Look. -> easy (-1) You're saying he's too slow to get it.
[force] Suresh: Then the boss can drive.
> Fair enough. What annoys you most about it? -> ask (1) Late, but the right question.
> I'll have to report that. -> end_bad (-2) Now you're an inspector.
[easy] Suresh: I know how a phone works.
> Sorry, that came out wrong. What's it like at a stop? -> ask (1) A quick apology works wonders.
> Then I don't see the problem. -> end_bad (-2) He does.
[ask] Suresh: I have a box in each arm. The phone's in my pocket. And in the basement there's no signal, so it just spins and spins.
> Then the app is wrong, not you. What if it could be done when you're back at the van, one tap for the whole stop, and it works without a signal? -> fix (3) You change the tool and not the person.
> Could you put the boxes down for a moment? -> end_bad (-1) Sixty stops a day. No.
[fix] Suresh: At the van would be fine. ... And could the hospital stop ringing me while I'm driving?
> That's exactly what it's for. If you tap, they can see it themselves. I'll count the calls you get this week and next. -> end_good (3) Now it has a benefit for **him**.
> I'll pass it on. -> end_ok (1) He's heard that before.
[end_bad] Suresh: Whatever you say.
END He taps now and then. The data is patchy, the hospitals don't trust it, and they ring again.
[end_ok] Suresh: OK. Let's see.
END He'll try it. You missed the chance to give him a reason of his own.
[end_good] Suresh: If that works, I'll tell the others myself.
END It dropped from eleven calls to two. The other drivers didn't learn it from you, but from Suresh.
== debrief
Someone who doesn't want to usually knows something you don't. Change the tool, find a benefit for that person, and let them tell the others.
@end

@code py Is it really being used?
`events` is a list of `(user, week)`. Return, for the given `week`: how many were active, and how many of those active the week before are gone. `(active, lost)`.
== starter
def usage(events, week):
    return 0, 0
== solution
def usage(events, week):
    now = {u for u, w in events if w == week}
    before = {u for u, w in events if w == week - 1}
    return len(now), len(before - now)
== tests
E = [("a", 1), ("a", 1), ("b", 1), ("c", 2), ("a", 2)]
check("week 2", usage(E, 2), (2, 1))
check("the first week has nobody to lose", usage(E, 1), (2, 0))
check("everyone gone", usage(E, 3), (0, 2))
== hint
Two sets: active this week, and active last week. Then subtract.
== why
Watch the ones who are **gone**. "Forty active users" sounds good, until you notice they're different people every week. Then ring the ones who've left.
@end

@open After four weeks, you hand over. Write what the customer's team needs so that you aren't called on Sunday.
== model
"**What it does**, in two sentences and a picture. **When something's wrong:** the three most common cases, each with how you notice it, what to do, and who to call. **Every week:** look at the reconciliation report, and if it's red, follow page 2. **Access:** who has which, and how a new person gets it. **Your contacts:** Priya for technical matters, me for the next four weeks. **Practised:** last Tuesday, Anil switched it off and on again by himself while I watched."
== rubric
- Describes the most common failures and what to do
- Names a responsible person on **their** side
- Was tried out by someone other than you
- Says until when, and how, you can be reached
@end

@ask
? How do I measure value without exaggerating?
One number from before, the same number after, and what else changed in that time. "Calls fell from 9 to 2 a day; that week was also a holiday" builds more trust than a glossy 78%.
? The customer's contact changes jobs. Now what?
It happens often. That's why you should know at least three people there from the start, and why the benefit should be written down in numbers.
@end

@card Why do people resist a new tool? :: Because of more work, fear of looking stupid, and fear of being replaced. Ask what gets in the way.
@card Which usage number tells you the most? :: How many who used it last week have stopped, and why.
