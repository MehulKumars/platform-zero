---
title: Questions, offers and a no
goal: Ask what you need to know, compare offers fairly, ask for more politely and use a no.
min: 20
v: 2
---
Five weeks after his first call, Kwame's phone rings. It's Hanna, the recruiter at a company that plans delivery routes. "Good news. We'd like to offer you the job, at 42,000 a year. What do you think?"

@quiz What should Kwame say?
- "Yes, absolutely, thank you!" | He may well say that next week. Now he doesn't know the hours, the start date or what else is in it.
+ "Thank you, I'm really pleased. Could you send it in writing, and when do you need my answer?" | Right. Warm, commits to nothing and gets the two things he needs.
- "Hm, I was hoping for more." | He may ask for more. Starting with disappointment, before seeing the offer, leaves him nothing to build on.

@end

Until it's written down, treat it as a conversation. A written offer names the job, the pay, the start date, the place and the notice period.

@pic From a phone call to a yes
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="30" width="96" height="56" rx="10"/>
  <text x="58" y="63">call</text>
  <rect class="main" x="128" y="30" width="96" height="56" rx="10"/>
  <text x="176" y="63">written</text>
  <rect class="box" x="246" y="30" width="96" height="56" rx="10"/>
  <text x="294" y="63">questions</text>
  <rect class="good" x="364" y="30" width="86" height="56" rx="10"/>
  <text x="407" y="63">answer</text>
  <path d="M106 58h22M224 58h22M342 58h22"/>
</svg>
== alt
Four steps in a row: the phone call, the written offer, your questions and then your answer.
@end

## Ask before you decide

Your questions are how you find out what the days will be like. The best ones ask for something that happened, because it's harder to polish than an opinion.

| Ask | You're finding out |
|---|---|
| "What did the last new developer do in their first month?" | Whether anyone teaches newcomers |
| "Who reviews my code, and how soon?" | Whether you'll get better |
| "What happened the last time a release went wrong?" | Blame or repair |
| "How often did people work evenings last month?" | The real hours |

Ask the people you'd work with, and ask two of them the same question.

@sort Is the answer reassuring, or a reason to ask more?
== buckets
Reassuring
Ask more
== items
2 "We're like a family here." | It could mean kindness or late nights. Ask for an example.
1 "Lucia fixed a typo on the live site in her first week, with Jo beside her." | A real person, a real task and help.
2 "Code review? We're all senior, we trust each other." | As a junior, how would you learn?
1 "A release broke logins in May. We rolled back, then added a check." | They say what happened and what changed, with no one blamed.
2 "Hours are flexible, we all muck in when it matters." | How often does it matter? Ask about last month.
== why
None of these decides alone. A vague answer is an invitation to ask "for example?".
@end

## Compare more than the salary

An offer has parts. Some are certain and some depend on things nobody knows yet.

@pic How sure is each part?
<svg viewBox="0 0 460 230">
  <rect class="good" x="10" y="10" width="300" height="44" rx="8"/>
  <text x="160" y="38">salary, paid holiday</text>
  <rect class="box" x="10" y="66" width="300" height="44" rx="8"/>
  <text x="160" y="94">bonus</text>
  <rect class="dash" x="10" y="122" width="300" height="44" rx="8"/>
  <text x="160" y="150">shares in the company</text>
  <text class="soft start" x="330" y="38">certain</text>
  <text class="soft start" x="330" y="94">it depends</text>
  <text class="soft start" x="330" y="150">may be nothing</text>
  <rect class="main" x="10" y="178" width="440" height="44" rx="8"/>
  <text x="230" y="206">who you learn from, hours, travel</text>
</svg>
== alt
Salary and paid holiday are certain. A bonus depends. Shares may be worth nothing. Below, the things that are not money: who you learn from, hours and travel.
@end

Shares often reach you bit by bit, which is called **vesting**. A common form has a **cliff**: nothing is yours until a set time has passed.

@word vesting, vest, vests :: Getting something, such as shares, bit by bit as you stay at a company.
@word ~cliff :: The time you must stay before any of it becomes yours.

@predict js Shares worth 8000, over 48 months, with a 12 month cliff
function vested(months) {
  if (months < 12) return 0;
  return (8000 * months) / 48;
}
console.log(vested(11), vested(12), vested(24));
== options
0 2000 4000
1833 2000 4000
0 0 2000
== output
0 2000 4000
== why
Leave after 11 months and you get none. At 12 months, a year's worth arrives at once. And the 8000 is a guess about the future: shares in a company that isn't traded may never be sellable.
== step 2
| months = 11
| out: 0 2000 4000
11 is under the cliff, so the first answer is 0. 12 gives 8000 × 12 / 48, which is 2000. 24 gives 4000.
@end

## Ask for more

Asking politely, once, with a reason, is an ordinary part of hiring. Not every company can move, and some have fixed pay for a level. Decide first which part matters most to you, and what you'd accept.

@chat Kwame calls Hanna back
He has read the offer. Similar jobs he found in his city pay around 45,000.
== goal
6
== script
[a] Hanna: Did you get the letter? Any thoughts?
> I did, thanks. I'm keen. I was hoping for 45,000: similar roles here seem to pay about that. -> ask (3) Keen, a number and a true reason.
> I have another offer at 50,000. -> bluff (-3) He has no other offer. She may ask to see it, or wish him well with it.
> Is there any flexibility, maybe, if it's not a problem? -> soft (0) She can say "not really" and that's that.
[soft] Hanna: A little, perhaps. What did you have in mind?
> 45,000, which is what similar roles here seem to pay. -> ask (2) Now there's something to take to her manager.
> Whatever you think is fair. -> flat (-1) She already offered what they thought.
[ask] Hanna: I can't do 45. Junior pay is banded, and 42 is near the top.
> I understand. Is there anything else that can move, such as a training budget or a review after six months? -> other (3) You gave ground on one thing and opened two others.
> Then I'm afraid it's 45 or nothing. -> hard (-2) Only say this if it's true and you're ready to lose the job.
[other] Hanna: A review at six months I can put in writing. Let me ask about training.
END He accepts a week later with a review date in the letter. He didn't get the number, and he lost nothing by asking.
[flat] Hanna: We'll leave it at 42, then.
END The offer stands as it was.
[hard] Hanna: I'm sorry to hear that. Let me check, but don't expect much.
END The mood has changed, and he would have taken 42.
[bluff] Hanna: Congratulations. 50 is more than we can do. Should we withdraw ours?
END Now he has to take it back, and she knows.
== debrief
Say you want the job, name one number with a true reason, then listen. If the number can't move, ask what can.
@end

@open Write the email that follows the call. Hanna promised a review after six months and to ask about a training budget.
== model
Hi Hanna, thanks for talking it through. I'm glad to be this close. To check I have it right: you'll add a pay review after six months to the offer, and ask about a training budget. Could you send the updated letter? I'll answer by Wednesday, as agreed. Kwame
== rubric
- Thanks her and stays warm
- Repeats what was agreed, exactly
- Asks for it in writing
- Names when he'll answer
@end

## Deadlines and saying yes

An offer usually comes with a date. You can ask for more time, with a reason: "Could I have until Monday? I have a last round elsewhere on Thursday." They may say no, and then you choose with what you have.

@pic Two dates that don't meet
<svg viewBox="0 0 460 150">
  <path d="M20 74h420"/>
  <circle class="solid" cx="50" cy="74" r="7"/>
  <text x="50" y="108">offer</text>
  <circle class="solid" cx="220" cy="74" r="7"/>
  <text x="220" y="108">answer due</text>
  <circle class="solid" cx="390" cy="74" r="7"/>
  <text x="390" y="108">other result</text>
  <path class="dash" d="M220 52q85 -40 170 0"/>
  <text class="soft" x="305" y="20">ask to move it here</text>
</svg>
== alt
A time line with the offer first, then the date an answer is due, then the result from another company later. An arc asks to move the answer date to after the other result.
@end

@quiz Kwame accepts in writing. A week later a company he likes more offers. What's true?
+ Backing out has a cost, so he shouldn't have accepted while he meant to keep looking | Right. An acceptance can bind him, and people remember. If he must withdraw, he should say so fast and honestly.
- An acceptance means nothing until the first day | A written yes to a written offer can be a contract. What it means depends on where he is.
- He can stay silent and not turn up | It leaves a team waiting and closes a door for good.

@end

## After a no

Most people hear no many times. Ask once, lightly: "Thanks for letting me know. If you can say one thing I should work on, I'd value it." Many companies won't say, so keep your own record the same day.

@pic One row per application
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="10" width="440" height="140" rx="10"/>
  <text class="soft start" x="26" y="40">company</text>
  <text class="soft start" x="150" y="40">got to</text>
  <text class="soft start" x="280" y="40">I'd do differently</text>
  <path d="M10 56h440"/>
  <text class="start" x="26" y="88">clinic app</text>
  <text class="start" x="150" y="88">coding</text>
  <text class="start" x="280" y="88">talk as I go</text>
  <text class="start" x="26" y="128">routes</text>
  <text class="start" x="150" y="128">offer</text>
  <text class="start" x="280" y="128">ask sooner</text>
</svg>
== alt
A small table with a row for each application: the company, how far you got and what you would do differently.
@end

Look for the round where you stop most often. That's the one to practise. One no alone says little, since someone else may have fitted better.

@quiz Ana's record shows nine applications. Six ended with no reply to her CV, two at a coding round and one at a people round. Where does her next week go?
+ Into her CV and projects, then more coding practice | Right. Most attempts stop before anyone meets her, so that's where a change can help most.
- Into ten more coding problems a day | Coding stopped her twice. Most of the time nobody got far enough to see her code.
- Into nothing, since nine is too few to mean anything | It isn't proof, but six in the same place is worth acting on.

@end

@ask
? Should I give a number if they ask what I expect, before any offer?
You can ask what the range for the role is. If they insist, give a range you've checked against local adverts, with a bottom you'd accept.
? Is it rude to negotiate a first job?
A polite question with a reason isn't. Room is often smaller at junior level, and customs differ between countries.
? What about contracts, tax or visas?
Those depend on the country. Read every line of the contract, and ask a local advice service about anything you don't understand.
@end

@card What do you say when an offer arrives by phone? :: Thank them, ask for it in writing and ask when they need an answer.
@card How do you ask for more? :: Say you're keen, name a number with a true reason, then ask what else can move.
@card What is a cliff in vesting? :: The time you must stay before any of the shares become yours.
