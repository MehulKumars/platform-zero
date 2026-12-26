---
title: What a designer does
goal: Follow one problem from a complaint to proof that the fix works, and tell UX, UI and product design apart.
min: 24
---
A launderette owner says: "Our app looks old. Can you make it modern?" You ask what goes wrong today. She thinks for a moment. "People keep phoning to ask whether their wash is done."

@quiz What do you do first?
- Collect screenshots of beautiful laundry apps. | You'd end up with something nicer to look at, and the phone would still ring.
- Pick new colours and a better typeface. | The complaint wasn't about colour. She said "modern" because that's a word people have for "something is wrong with it".
+ Find out who phones, when, and what they were doing at that moment. | Right. "Modern" is a guess at the answer. The phone calls are the problem, and you can watch those.
- Ask her which features she wants. | She knows her business well. She's never watched someone stand outside in the rain with a phone, wondering whether to walk back.
@end

Everything in this course hangs on that difference. **A designer finds out what's really going wrong, decides what would make it better, draws and builds it, and checks that it did.** The pretty part is one step out of six.

## The loop

@rule Six steps, and you go round more than once
1. **Understand.** Watch and ask. Who has the problem, when, and what do they do about it now?
2. **Decide.** Write the problem in one sentence, and how you'll know it's solved.
3. **Explore.** Draw several different answers, badly and quickly.
4. **Design.** Take one through every step and every screen, with real words and real content.
5. **Test.** Give it to people who have the problem. Watch. Say nothing.
6. **Ship and measure.** Help it get built, then look at the number you chose in step 2.

A failed test sends you back to 3 or 4. A surprise in step 5 can send you back to 1. Plan for it.
@end

@walk text The launderette, all the way round
== step
| row Understand: 9 phone calls in two days | 8 were "is it done yet?" | most from the café next door
You sit in the launderette for two afternoons. The people who phone are waiting next door. The machine shows its time left, but only to someone standing in front of it.
== step
| row Decide: people waiting nearby can't tell when to come back | success: fewer than 2 such calls in two days
| ask: Why write down the number before drawing anything? :: So you can't move the target later to suit your design | So the client has to pay | Because every project needs five numbers
After you've fallen in love with a design, every result looks like success. The number is chosen while you still don't care.
== step
| row Explore: a text message when it's done | a big screen in the window | a time on the paper receipt
Three answers, ten minutes. One of them isn't an app at all. The receipt costs almost nothing, but washes run late, so it would often be wrong.
== step
| row Design: scan the machine | leave a number | "Your wash is done. Machine 6 is free to empty." | what if the number is wrong? | what if it breaks down?
You choose the message, and then follow it everywhere: the sign on the machine, the first screen, the message itself, and what happens when something fails.
== step
| row Test: 5 customers | 4 got it unaided | 1 thought scanning would start the machine
You printed the sign and tried it with a phone and a fake message. One person was about to scan and walk away with the machine still off.
== step
| row Design again: "Machine started? Scan to be told when it's done." | tested with 3 more | all 3 right
Nine words fixed it. Finding that out on paper cost an hour.
== step
| row Measured: 1 call in two days, down from 8 | one customer has no mobile phone and still asks at the desk
It worked, and you know for whom it didn't. That honest last line belongs in the story too.
@end

@why Why so much happens before the drawing
A drawing is the cheapest thing in the world to change, and a built product is one of the dearest. Every hour spent finding the right problem is an hour not spent building a beautiful answer to the wrong one. The old screen in the launderette could have been redrawn ten times, and the phone would have kept ringing, because the trouble was that people weren't looking at any screen at all.
@end

## UX, UI, product

The words on job adverts overlap, and companies use them differently.

| Word | The question it answers | What you'd be shown |
|---|---|---|
| **User experience (UX)** | Does the whole thing work for the person, from first hearing of it to getting help? | Interviews, flows, prototypes, test results |
| **User interface (UI)** | Is each screen clear, consistent and good to use? | Finished screens, components, type and colour |
| **Product design** | Is this the right thing to build, for people and for the business? | All of the above, and the reasons for the choices |

A small company wants one person who can do all three. A large one splits them. This course teaches all three, because you can't do one well while guessing at the others.

@sort Whose question is it, mostly?
== buckets
The experience
The interface
The product
== items
1 People leave after the shop asks them to create an account | Nothing is wrong with the look of the screen. The step itself is the trouble.
2 The two buttons look the same, so people press the wrong one | The step is right and the screen doesn't make the difference visible.
3 Should we build a delivery service, or fix the one we have? | It weighs what people need against what the business can do.
2 Grey text on a photo can't be read outdoors | A decision about one screen's colours.
1 The parcel arrives and nobody knows how to send it back | It happens in a kitchen, not on a screen, and it's still the experience.
3 Half our users only ever use one of the nine features | Before improving nine screens, somebody should ask whether nine should exist.
== why
Real problems usually touch all three. What matters is asking the widest question first. A better button doesn't help on a step that shouldn't be there.
@end

@inspect A lovely screen that fails
The launderette's first redesign. It won a compliment from everyone in the office. The person using it is next door with a coffee, asking one thing: **is my wash done?** Click what stands in the way.
== html
<main>
  <img class="hero" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 130'%3E%3Crect width='300' height='130' fill='%23cfe0f5'/%3E%3Ccircle cx='70' cy='70' r='34' fill='%23fff' opacity='.7'/%3E%3Ccircle cx='150' cy='52' r='24' fill='%23fff' opacity='.6'/%3E%3Ccircle cx='226' cy='84' r='42' fill='%23fff' opacity='.7'/%3E%3C/svg%3E">
  <h3 class="slogan">Freshness, reimagined.</h3>
  <p class="mood">Discover a cleaner way to live.</p>
  <button class="cta">Get started</button>
  <p class="status">Cycle 3: phase 4/7</p>
  <p class="help">Something wrong with a machine? Call 0131 555 0188.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1c2a3a; }
main { max-width: 19rem; margin: 0 auto; padding-bottom: 16px; }
main > :not(img) { margin: 10px 16px 0; }
.hero { width: 100%; display: block; }
.slogan { font-size: 26px; line-height: 1.1; }
.mood { color: #5b6b7d; }
.cta { font: inherit; padding: 10px 16px; border: 0; border-radius: 99px; background: #1d5fb8; color: white; }
.status { font-size: 11px; color: #7f8b99; }
.help { font-size: 13px; }
== issues
.hero :: The best place is spent on decoration | A person with one question sees bubbles first. The answer should be here.
.slogan :: It says nothing about their wash | Someone who already has clothes in machine 6 doesn't need convincing.
.cta :: Get started with what? | They've started. There's no useful thing behind this button for them.
.status :: The answer is hidden and in machine language | "Phase 4/7" is how the machine counts. "Done in 12 minutes, at 15:40" is how a person does.
== why
The help line is good: it says when to use it and what to do. The rest is well made and answers a question nobody asked. That's why "is it beautiful?" comes after "does it do its job?".
@end

## What the job asks for

In late 2026 a training company counted what 88 adverts for design jobs mentioned. Most were for beginners. **Figma** was in 92%, prototypes and detailed screens in 82%, design systems in 78%, a **portfolio** with written case studies in 68%, testing with users in 67%, and research in 61%. Knowing how to work with AI tools was in 26%.

Two things follow. You need the tool, and you need proof that you can think. A certificate is neither. So this course gives you exercises for every skill, and six **portfolio pieces** you make yourself, on a subject you choose. You'll find them under [Build](#/build).

@chat "Make it pop"
The owner of a small theatre wants a new home page by next month. Find out what she actually needs.
== goal
6
== script
[a] Edith: Our site is so dull. I want it to pop!
> Sure. More colour, bigger pictures? -> pop (-1) You've agreed to a word that can mean anything.
> What made you decide to do it now? -> now (3) Something happened. That's where the problem is.
> What's your budget? -> money (0) You'll need to know, and she can't answer for a job nobody has described yet.
[pop] Edith: Yes! Like that festival site. With the video.
> Before we pick a style: what happened that made you call? -> now (2) You came back to the problem.
> I'll send three styles tomorrow. -> end_style (-3) Three answers, and still no question.
[money] Edith: It depends. What does a website cost?
> It depends on what it has to do. What made you call now? -> now (2) A fair answer, and a way back to the reason.
> Around four thousand. -> end_style (-3) A price for something neither of you can describe.
[now] Edith: Well, last Friday the hall was half empty, and on Saturday three people told me they never knew there was a show.
> Where do those people normally find out what's on? -> where (3) You're following the three real people.
> So we need better pictures of the shows. -> guess (-1) Perhaps. Nothing she said was about pictures.
[guess] Edith: Maybe. Although they said they had looked at the site.
> They looked and didn't find Friday's show? -> where (3) Listening rescued you. That's the whole problem in one line.
> Great, pictures it is. -> end_style (-2) She handed you the clue and you stepped over it.
[where] Edith: On the site, they said. On their phones. The calendar is a PDF, now that I think of it.
> So for someone on a phone, the job of the page is to show what's on this week. Shall we start by watching two of them look for it? -> end_good (3) One sentence with a person, a place and a job in it.
> I'll make the PDF look better. -> end_pdf (-2) A more beautiful PDF still can't be read on a phone.
[end_style] Edith: Lovely. Surprise me.
END You'll be surprised too, when she says "it still doesn't pop" and neither of you can say why.
[end_pdf] Edith: All right.
END The poster looks wonderful on your large screen. On Friday the hall is half empty.
[end_good] Edith: Oh. Yes, that's really it, isn't it?
END You have a problem worth solving, people to test with, and a client who saw it for herself.
== debrief
Clients come with answers, because that's polite. Ask what happened, to whom, and when it last happened. Then say it back in one sentence.
@end

@open Pick something near you that people get wrong: a door they push instead of pull, a ticket machine, a form at work. Go round the first two steps of the loop.
== model
**What I saw:** in ten minutes at the car park machine, 4 of 9 people put their card in the slot for tickets first.
**When:** always at the start, before they'd read anything.
**What they do now:** try the other slot, or ask the person behind them.
**The problem in one sentence:** someone arriving with a card in their hand can't tell which slot is for cards.
**How I'd know it's solved:** in another ten minutes, nobody uses the wrong slot first.
== rubric
- Says what people did, not what you think of the design
- Counts something, even if it's small
- States the problem without mentioning a solution
- Gives a sign of success you could check
@end

@ask
? Do I need to be able to draw?
No. Boxes, lines and words are enough to think with, and the tools make straight edges. Seeing what's wrong is a skill you train, like hearing that a note is out of tune.
? Do designers have to code?
Some adverts ask for a little HTML and CSS (23% of those 88), and it helps everyone, because you stop drawing things that can't exist. This course uses small bits of both and shows you what you need each time.
? Will AI take this job?
It already makes average-looking screens in seconds, so making average-looking screens isn't a job for long. Finding out that people were phoning from the café next door still takes a person who goes and looks. Later there's a whole lesson on working with AI.
? Will finishing this get me a job?
It can make you ready to apply, with real work to show. Beginner jobs are scarce at the moment and many people want them, so the quality of your six pieces matters more than finishing quickly.
@end

@card What are the six steps of the design loop? :: Understand, decide, explore, design, test, ship and measure. A failed test sends you back.
@card Why choose the measure of success before designing? :: Because afterwards you'd pick one that makes your design look good.
@card What's the difference between UX and UI? :: UX is whether the whole thing works for the person. UI is whether each screen is clear, consistent and good to use.
