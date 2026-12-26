---
title: The design interview
goal: Present a project, take an app apart and solve a whiteboard problem aloud, calmly and in a good order.
min: 30
needs: ux/case-studies, ux/flows
---
"Here's a pen. Design a lift control panel for a building with a thousand floors. You have 45 minutes."

@quiz What do they want to see?
- A clever panel | They have a thousand of those. Your panel will be in the bin before you're home.
- That you're quick and don't need to ask | That's how people build the wrong thing at great speed.
+ How you think when you don't know the answer | Right. Who's in this building? Do they all go to the same floor in the morning? What happens in a fire? Your questions are the test.
- That you know the standard for lift buttons | Useful, and they'd tell you if you asked.
@end

## What usually happens

Companies differ, but most use the same parts, spread over a few weeks and often more than five hours in all.

| Part | How long | What they're finding out |
|---|---|---|
| First call | Short | Does the basic picture fit, and are you pleasant to talk to? |
| Talk with a designer or manager | 45 to 60 minutes | How you've worked, with whom, and what was hard |
| **Portfolio presentation** | 45 to 60 minutes | Two projects: can you explain decisions? |
| **A design exercise** | 45 minutes, or at home | How you go about a problem |
| Meeting the team | Several short talks | Will developers and product people enjoy working with you? |

The exercise comes in three kinds. In a **whiteboard challenge** you design something new, aloud. In an **app critique** you judge something that exists. A **take-home task** gives you a few hours or days.

@sort What's being judged?
== buckets
Counts for a lot
Hardly matters
== items
1 You ask who it's for before you draw | Interviewers name this first.
2 Your boxes on the whiteboard are crooked | It's a whiteboard.
1 You say, "I'm assuming most people travel alone. If that's wrong, tell me" | You decide, and you say that it's a guess.
2 You didn't finish all the screens | Nobody does in 45 minutes.
1 You point out a weakness in your own idea | They're thinking about how you'll take feedback.
1 You think beyond the screen: the queue, the person at the desk | Experience is larger than the interface.
2 You haven't heard of their favourite tool | You can learn a tool in a week.
@end

## The whiteboard

@rule Forty-five minutes, divided up
1. **Ask (5 to 8 minutes).** Who, where, why now, what counts as success, what can't be changed?
2. **Choose (3 minutes).** One person, one situation, one job. Say what you're leaving out.
3. **Path (7 minutes).** The steps, with what can go wrong. Draw it as a flow.
4. **Ideas (7 minutes).** Two or three really different ones. Choose one, and say why.
5. **Screens (12 minutes).** The two or three that matter. Real words in them.
6. **Look back (5 minutes).** What's weak? How would you test it? What would you do with another week?

Talk while you think. Silence tells them nothing. If you need a moment, say, "Let me think for thirty seconds", and take it.
@end

@walk text A thousand floors, out loud
== step
| row Asked: offices or homes? | does everyone arrive at nine? | may I change the lift, or only the panel?
"It's mixed: offices below, flats on top. You may change anything." That last answer matters. It opens the whole problem.
== step
| row Chosen: someone who works on floor 612, at 8:55, coat on, coffee in one hand
| ask: Why one person, when thousands use the building? :: You can check every idea against her | The others don't matter | It saves you from drawing
"I'll start with her. Visitors and wheelchair users come next, and I'll test my idea against them at the end." You've drawn a line round the problem and said so.
== step
| row Path: enters > gets to a lift > says where she's going > waits > rides > gets out | what if she gets in the wrong lift?
You notice something while drawing. By the time she's in the lift and sees a panel, it's too late to group people who are going the same way.
== step
| row Ideas: number pad inside | choose the floor in the hall, and it tells you which lift | the badge knows your floor
Three ideas of different kinds. "The first is familiar, and slow at nine o'clock. The third is quickest for her and useless for visitors. I'll take the second, and let the badge fill in her floor."
== step
| row Screen: "612, Maya? Lift D, 20 seconds" | another floor | large, at a height a wheelchair user can reach
Real words, a real name, a real time. One screen says more than six empty boxes.
== step
| row Weak: blind visitors need speech | a full hall blocks the screen | test: tape on the floor, ten people, a sign for each lift
"What worries me is the crowd in front of the screen. I'd try it with tape on the floor and paper signs before anyone builds it." That's the sentence they'll remember.
@end

@chat "Design an app for lost umbrellas"
You're at the whiteboard. Tomas, the interviewer, works for a railway company.
== goal
7
== script
[a] Tomas: People leave umbrellas on our trains. Design an app for that.
> Great! I'd start with a home screen with a map. -> draw (-2) You're drawing the answer before you know the question.
> Can I ask a few things first? Who has the problem today, the travellers or the staff? -> who (3) An app was his idea. You're looking for the problem.
> Why an app? Nobody would install it. -> why (0) A fair doubt, but it sounds like a verdict before you've understood.
[draw] Tomas: OK. Who's looking at that map?
> Good question, I should have started there. Who has the problem today? -> who (2) You turned round without fuss. They like to see that.
> Everybody who's lost an umbrella. -> end_map (-2) "Everybody" can't be designed for.
[why] Tomas: That may be true. What would you do instead?
> I don't know yet. First, who's suffering most today? -> who (3) "I don't know yet", followed by a good question.
> A poster. -> end_map (-2) One quick answer replaced by another.
[who] Tomas: Honestly? The staff. 200 umbrellas a week in a back room, and four people a day at the desk describing "a black one".
> So the hard part is matching a black umbrella with its owner. I'll take the person at the desk as my user. Is that all right? -> focus (3) You heard the real problem, narrowed it down and checked.
> So we need photos of all the umbrellas in the app. -> photos (-1) It might work. Now somebody has to photograph 200 a week.
[photos] Tomas: Who takes the photos?
> The same staff who are already overloaded, so that's worse. Let me start with the person at the desk. -> focus (2) You tested your own idea and let it go.
> The cleaners could. -> end_map (-1) You've given people work without asking them.
[focus] Tomas: All right, go on.
> One idea is a tag with the train and seat, put on when it's found. Then the desk asks "which train?" and not "what colour?". It isn't an app at all. Shall I show the steps? -> end_good (3) You changed the question, and said openly that it leaves the brief.
> I'll draw the desk screen: a search field and filters for the colour. -> end_filter (-1) It fits the user. 180 of the umbrellas are black.
[end_map] Tomas: Mm. Thank you.
END A tidy drawing. Tomas writes down: "Did not ask."
[end_filter] Tomas: And if it's black?
END A decent answer with a hole in it. If you'd tried it with a real example, you'd have found it before he did.
[end_good] Tomas: Huh. We've never written down the train.
END You used what he told you, and he's now thinking about your idea instead of your drawing.
== debrief
The task is often phrased as a solution. Go one step back, politely: who has the problem, and what's the hard part? If your answer leaves the brief, say so and ask.
@end

## Taking an app apart

@rule A critique with an order
1. **Who is it for, and what's its job?** Say it before you judge anything.
2. **First look**: what do you see first, and is it the right thing?
3. **One task, all the way through.** Think aloud.
4. **Two things that work, and why.** Somebody decided them on purpose.
5. **The one problem that matters most**, for whom, and how you'd find out if you're right.
6. **What might be the reason?** You don't know their constraints.
@end

@open Do a critique of an app on your phone, aloud, with a timer set to 10 minutes. Then write down the short version.
== model
**App:** my city's parking app. **Job:** pay for a parking space before the warden comes.
**First look:** a map, though I'm standing beside the car and know where I am. The zone number is what I need.
**Task:** four taps, and the time I'd used last time wasn't remembered.
**Good:** the price changes while I turn the dial, so I understand what I'm buying. It also warns me ten minutes before the end.
**Main problem:** entering the zone. The number is on a sign across the street, and the app asks for it after I've walked back. I'd let people scan the sign, and watch ten drivers first to see if that's really where it goes wrong.
**Possible reason:** the city may not be allowed to use the exact position.
== rubric
- Starts with the user and the job
- Praises something and gives the reason
- Chooses one main problem and doesn't list twelve
- Mentions a possible constraint
@end

## Presenting a project

Take two projects, about 15 to 20 minutes each, and leave room for questions. For each one: what was wrong, the surprise, the decision that was hardest, the result, what you'd do differently. Put a picture on every slide and hardly any text. They should be listening to you, not reading.

@chat "Why didn't you just use a calendar?"
You've presented the school app. Ines, a senior designer, has a question.
== goal
5
== script
[a] Ines: Why not a normal calendar? Everybody knows those.
> A calendar is boring. -> taste (-2) Taste isn't a reason, and she suspects that now.
> We tried one. It showed the month well and today badly, and parents look at it in the car. 2 of 6 found the time in it. -> facts (3) The option, the reason and the count.
> Hm. You're right, I should have done that. -> fold (-1) She was asking, not deciding. You had a reason.
[taste] Ines: I like calendars.
> Let me give you the real reason: we tried it, and only 2 of 6 parents found today's time. -> facts (2) Better late than not at all.
> I think lists look more modern. -> end_taste (-2) Two people are now comparing what they like.
[fold] Ines: Should you? What made you decide against it?
> We tested one. 2 of 6 found the time. -> facts (2) She handed you a second chance, and you took it.
> I can't remember. -> end_taste (-2) Look through your own projects again before you go in.
[facts] Ines: And parents who want to plan next week?
> We left them out of the first version. It's the weakest spot. I'd add "tomorrow" next and see if they still ask. -> end_good (3) You know the limits of your own work, and you have a next step.
> They can scroll. -> end_scroll (-1) True, and it sounds as if you'd stopped thinking there.
[end_taste] Ines: OK. Next slide?
END She writes down: "Couldn't explain the main decision."
[end_scroll] Ines: Hm, all right.
END A good project, with one door closed that she had wanted to go through with you.
[end_good] Ines: Good. That's what I would've been worried about.
END For a moment it was a conversation between colleagues. That's the best thing an interview can be.
== debrief
A "why" is an invitation, not an attack. Give the option, the reason and what you saw. If they've found a real weakness, say so, and say what you'd do about it.
@end

@why Why honesty is the better tactic
The people on the other side do this work every day. They know that tests go wrong, that clients interfere, that nobody has time for everything. A project where everything went to plan sounds either invented or very small. "This part didn't work, and here's what I did then" is the story they know from their own lives, and it tells them how you'll be on a bad Thursday.
@end

@quiz A company sends you a take-home task: redesign our checkout page, in Figma, all states, plus a presentation. Allow about 25 hours. What do you do?
- Do all of it. You want the job. | Some people can afford a week of unpaid work, and many can't. It's also hard to tell apart from free work for their real page.
- Refuse and write an angry post. | You may be right, and you'll never find out whether they'd have listened.
+ Offer to do a part of it in 4 to 6 hours, or to show a similar project and talk it through. | Right. You stay friendly and show how you handle limits. Good companies agree, and one that doesn't has told you something too.
- Let an AI do it. | You'll have to explain every decision in the presentation.
@end

## Finding the jobs

In 2026, Nielsen Norman Group describes beginner jobs as scarce and hard-fought. So don't wait for the perfect advert.

- **Work for someone small first.** A sports club, a café, a charity. Real people and a real result beat an invented brand.
- **Apply to few places, carefully.** Write two sentences about something in **their** product, and what you'd look at first.
- **Look at jobs nearby**: support, content, front-end work, marketing at a company that has designers. Many people walk in through a side door.
- **Show unfinished work** to other designers and ask one specific question. People recommend those they've seen thinking.

## Keep learning

These are good, and most are free (prices as of December 2026).

| What | For | Price |
|---|---|---|
| [Laws of UX](https://lawsofux.com/) | The rules of thumb, one per page | Free |
| [Nielsen's ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | A checklist for your own work | Free |
| [Figma for beginners](https://help.figma.com/hc/en-us/articles/30848209492887-Course-overview-Figma-Design-for-beginners-2025) | Practising the tool | Free |
| [UX basics, a study guide](https://www.nngroup.com/articles/ux-basics-study-guide/) | Going deeper into any subject here | Free |
| [Refactoring UI](https://refactoringui.com/) | A book on looks, written for developers | Two free chapters, then $99 |

@open Plan the next four weeks: which portfolio piece, for whom, whom you'll test with, and who'll look at it.
== model
**Piece:** the landing page, for the bakery in my street. The owner said yes.
**Week 1:** two mornings in the shop, five conversations, the problem in one sentence.
**Week 2:** flow, three grey versions, shown to the owner.
**Week 3:** finished in Figma, tested with five people in the queue.
**Week 4:** published, case study written. I'll show it to a designer I met at the library evening and ask, "Is it clear why I dropped the shop system?"
== rubric
- Names a real person or place
- Says who you'll test with, and when
- Ends with something finished
- Has a specific question for someone experienced
@end

@ask
? What if my mind goes blank at the whiteboard?
Go back to the person. "Let me go through it from Maya's side again: she comes in, she's late." Telling the story gets you moving, and it sounds like method, because it is.
? How do I practise?
With a friend, a timer and silly tasks: a vending machine for books, a doorbell for a deaf person, a queue at the doctor's. Ten of those and 45 minutes will feel long.
? What do I ask them at the end?
"What did the last designer who joined struggle with?" and "How do you find out that something you built didn't work?" The answers tell you a lot about the place.
@end

@card What do interviewers mainly look at in a whiteboard challenge? :: How you go about it: the questions, the assumptions you state, the choice between ideas, and the weaknesses you find yourself.
@card How do you start an app critique? :: With who it's for and what its job is, before judging anything.
@card What makes a good answer to "Why did you do it that way?" :: The other option, the reason, and what you saw when you tried it.
