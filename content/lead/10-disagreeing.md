---
title: Disagree and still ship
goal: Settle a disagreement with evidence, and keep working well together.
min: 20
v: 2
needs: work/code-review
---
A theatre's ticket site must be ready for the season opening. Amara wants to store the seat map for a minute so the page loads fast. Felix says no. Their comment thread has 31 replies.

@pic Replies 29 to 31
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="340" height="36" rx="12"/>
  <text x="180" y="33">Amara: it'll be far too slow without it</text>
  <rect class="box" x="110" y="56" width="340" height="36" rx="12"/>
  <text x="280" y="79">Felix: people will see sold seats</text>
  <rect class="box" x="10" y="102" width="340" height="36" rx="12"/>
  <text x="180" y="125">Amara: it really will be too slow</text>
</svg>
== alt
Three replies going back and forth, each repeating the same point as before.
@end

@quiz What would move this forward?
- A vote | It picks a winner without anyone learning how slow or how stale.
- The more senior one decides now | It ends the thread. The facts that would make the decision good are still missing.
+ A call, to agree what each is worried about and what would settle it | Right. Both are predicting something that can be checked.
- Reply 32, with a longer explanation | Length hasn't helped yet. Neither is answering the other's worry.
@end

After a few rounds in writing with nothing new, talk. Afterwards, write down what you agreed, where the thread is.

## Find what they're protecting

A **position** is what someone wants to do: cache, or don't. Behind it is a **concern**, the bad thing they're trying to prevent. Positions clash. Concerns can often both be met.

@word ~concern, concerns :: The bad outcome a person is trying to prevent when they argue for something.

@pic Below the two positions
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="14" width="200" height="50" rx="8"/>
  <text x="110" y="45">store the map</text>
  <rect class="box" x="250" y="14" width="200" height="50" rx="8"/>
  <text x="360" y="45">don't store it</text>
  <path d="M110 64v34M360 64v34"/>
  <rect class="main" x="10" y="98" width="200" height="50" rx="8"/>
  <text x="110" y="129">page must be fast</text>
  <rect class="main" x="250" y="98" width="200" height="50" rx="8"/>
  <text x="360" y="129">no false free seats</text>
  <path d="M110 148L200 170M360 148L260 170"/>
  <rect class="good" x="100" y="170" width="260" height="34" rx="8"/>
  <text x="230" y="192">could one design do both?</text>
</svg>
== alt
Two opposite positions, the concern under each, and the question whether one design could meet both concerns.
@end

To find it, ask and then say it back: "What goes wrong if we store it?" and "So the fear is that someone pays for a seat that's gone. Is that it?" Carry on only when they say yes.

@quiz Felix says: "Caching always causes bugs." What's the best reply?
- "That's not true." | Now you're arguing about "always", which was never the point.
+ "Which bug are you picturing here?" | Right. It turns a general claim into one case that you can both look at.
- "Every big site caches." | What others do doesn't tell you whether a seat map may be a minute old.
- "OK, let's drop it." | His worry stays unknown, and so does your speed problem.
@end

His answer: "Two people buy seat C4 and one is turned away at the door." Now you know what a solution must never allow.

## Say your point with evidence

State your view so that it could be shown wrong. Say what you saw, what you think follows, and what would change your mind.

@rule A point someone can answer
1. **What I saw:** "At 200 people on the page, loading takes 4 seconds on my test run."
2. **What I think:** "On opening night people will give up."
3. **What would change my mind:** "If it stays under 1 second without storing anything."
@end

@sort Evidence or only confidence?
== buckets
Evidence
Confidence
== items
1 "I ran it with 200 visitors at once, and pages took 4 seconds." | Someone else can run it and check.
2 "I've done this for years, it'll be fine." | Experience is worth hearing. Ask what happened the last time, and what was alike.
1 "Last season's logs show 40 double sales when the map was stored." | A record of this system.
2 "It's best practice." | Ask: best for what, and what does it cost here?
2 "Everyone knows that query is slow." | If everyone knows, measuring it takes a minute.
== why
Confidence isn't worthless. It tells you where to look. It can't tell the other person what you found there.
@end

## Let a small test settle it

When the question is about what will happen, try it. Keep it small, and agree **before** you run it which result means what. Otherwise each of you will read the numbers your way.

@pic The rule comes first
<svg viewBox="0 0 460 190">
  <rect class="mark" x="90" y="10" width="280" height="46" rx="8"/>
  <text x="230" y="39">load test, map not stored</text>
  <path d="M170 56L120 104M290 56L340 104"/>
  <rect class="good" x="10" y="104" width="210" height="70" rx="8"/>
  <text x="115" y="134">under 1 second:</text>
  <text x="115" y="158">don't store it</text>
  <rect class="box" x="240" y="104" width="210" height="70" rx="8"/>
  <text x="345" y="134">slower:</text>
  <text x="345" y="158">store, check at payment</text>
</svg>
== alt
One test with two outcomes agreed beforehand. Under a second, nothing is stored. Slower, the map is stored and the seat is checked again at payment.
@end

@order text Settle it in one afternoon
== lines
Agree what each person is worried about.
Write down which result would lead to which choice.
Run the test with traffic like opening night.
Do what the written rule says.
Note the result and the choice where the thread was.
== why
The rule has to be written before the result exists, or it gets bent to fit.
@end

Some things a test can't settle, such as which code is nicer to read. There, the team's style guide decides, or else the person who'll look after it.

## Say no with another way

Rafa, the product manager, wants discount codes by Friday. You think that's two weeks of work. A bare "no" leaves him with his problem.

@chat Rafa wants discount codes by Friday
Find out what Friday is for, and offer something that can be true.
== goal
6
== script
[a] Rafa: I need discount codes live on Friday. Can you do it?
> "No. That's two weeks." -> wall (-2) True, and he has nothing to work with except pushing.
> "Sure, we'll manage." -> promise (-3) You don't believe it, and he'll plan on it.
> "What happens on Friday?" -> need (3) The date stands for something. Find out what.
[need] Rafa: A school group of 60 books on Friday. I promised them a lower price.
> "I can set a special price for that one booking by Thursday. General codes would be about two weeks, if you still want them." -> offer (3) His promise is kept, and the bigger thing gets an honest size.
> "You shouldn't promise things before asking us." -> wall (-2) Maybe so. Say it next week, not while he needs help.
> "Then codes it is, we'll work late." -> promise (-2) You found a smaller problem and built the big one anyway.
[offer] Rafa: And if the director insists on codes by Friday?
> "Then something else moves, or we ship without limits on reuse, and a code could be shared by anyone. I'd advise against it. The choice should be hers, knowing that." -> good (2) You name the price of yes and who decides.
> "Then tell her it's impossible." -> wall (-1) It probably isn't. It's costly or risky, so say which.
[wall] Rafa: I'll ask someone who can.
END The pressure moves to a colleague, or comes back through your manager.
[promise] Rafa: Brilliant. I'll confirm with them.
END On Thursday night you tell him it isn't ready.
[good] Rafa: The special price is all I need. I'll put codes in next month's list.
END Friday is safe, and nobody was told anything untrue.
== debrief
Ask what the date is for, offer what you can stand behind, and name the price of the rest.
@end

## Give way, then help

You argued, the team chose the other way. If the choice can be undone and nobody gets hurt, say "I'd have done it differently, I'm in" and then make it work. Half hearted help proves nothing except that you're hard to work with.

@rule When not to give way quietly
Keep pressing, and take it higher in the open, when the choice could **lose or expose people's data**, **take money wrongly**, **break the law** or **hurt someone**. Tell the person you disagree with that you're going to, and who you'll ask.
@end

### Write down where you ended

@pic A summary has four lines
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="34">decided: what we'll do</text>
  <rect class="box" x="10" y="56" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="80">why: the deciding reason</text>
  <rect class="box" x="10" y="102" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="126">not agreed: what's still doubted</text>
  <rect class="main" x="10" y="148" width="440" height="38" rx="8"/>
  <text class="start" x="24" y="172">look again: when, or on what sign</text>
</svg>
== alt
Four lines: the decision, the reason, the remaining doubt, and when to look again.
@end

@open Write the summary. The test showed 4 seconds, so the map will be stored for 30 seconds and each seat checked again at payment. Felix still dislikes it, because some people will pick a seat and then lose it.
== model
"**Decided:** store the seat map for 30 seconds, and check the seat again before taking money. **Why:** without it the page took 4 seconds in a test like opening night. **Still a worry (Felix):** some people will choose a seat that's gone and have to pick again. No money is taken in that case. **We'll look again** after opening week: if more than 1 in 100 purchases hit this, we revisit."
== rubric
- States the decision so that someone absent could act on it
- Gives the reason with the measured fact
- Records the doubt fairly, in words its owner would accept
- Says when or on what sign to look again
@end

@ask
? What if the other person won't talk about concerns, only repeats the position?
Guess theirs aloud and let them correct you. If that fails, ask who can decide, tell them both sides fairly, and accept the answer.
? My lead is wrong. Do I say so?
Yes, once, clearly and early, in private if it's awkward. Bring what you saw. Then the rules above apply: give way on what can be undone.
? Isn't "I told you so" fair when I was right?
It makes the next person hide their mistake from you. Go to the "look again" line and fix the problem together.
@end

@card What's the difference between a position and a concern? :: A position is what someone wants to do. A concern is what they're trying to prevent.
@card What do you agree before running a test to settle an argument? :: Which result leads to which choice.
@card How do you say no to a date? :: Ask what the date is for, offer what you can stand behind, and name the price of the rest.
