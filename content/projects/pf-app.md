---
kind: portfolio
title: An app, from the first tap to the last
pitch: One task, done completely. Every screen, every state, and a prototype you can hand to a stranger.
line: ux
level: 2
hours: 30
skills: user flows, mobile design, components, states, prototyping
needs: ux/flows, ux/figma-components, ux/mobile
stretch: Design the same task for a watch or a lock screen; Hand the file to a developer and build one screen together
---
Anyone can draw four pretty phone screens. This piece shows the rest: what happens on the first day, when nothing is there, when something fails, and when a person comes back a week later.

You'll take **one task** and follow it all the way. Expect 12 to 20 screens. You'll build them from your own components and link them into a prototype that somebody can use without you in the room.
@subjects
- Share the car in a house of flats | Eight families, one car, and somebody always needs it at the same time.
- Water the plants while they're away | Neighbours with a key, forty plants, and one that mustn't get much.
- Medicine for grandfather | Three people look after him. Did he already have the evening tablet?
- The allotment waiting list | Four years of waiting, and nobody knows where they stand.
- Lost and found for a school | Forty-one gloves, one box, and a caretaker with no time.
- Food that would be thrown away | A canteen has 12 meals left at 14:00, and until 15:00 to give them away.
- Learning to swim as an adult | People who are ashamed, and want to see progress without an audience.
- Borrow a drill | Everybody in the street owns one and uses it for ten minutes a year.
@end

@milestone Watch first
Find three people who have this problem today. Watch or ask how they solve it now: a list on the fridge, a group chat, a phone call. The way they manage without your app tells you what it has to be better than.
== write problem:25 | What goes wrong today, and for whom? | What was wrong
== write now:15 | How do people manage at the moment, and what's good about that? | What I found out
The note on the fridge has one advantage: everybody sees it without doing anything. Can your app do that?
== write moment:12 | One person, one moment: where are they, and what's in their hands? | What was wrong
== write sign:8 | How will you know that it works? | What came of it
== check
- I spoke to three people who really have this problem
- I know what they use now, and what they like about it
- I've got one task, not a whole product | "Book the car for Saturday", not "a platform for sharing".
- I can say what my app will not do
== hint
Ask to see it: "Can you show me the chat?" People describe how it ought to be, and the chat shows how it is.
== why
An app is only used if it beats the note on the fridge. Knowing exactly why the note works saves you from building something worse.
@end

@milestone The whole path
Draw the flow for your task: the happy path first, then every way it can go wrong, and every place people can come from. Then write the screen list with the states of each screen.
== write path:10 | The happy path, step by step | What I made
== write breaks:15 | The three failures that matter most, and what happens then | What I made
== write removed:10 | A step you took out, and why it wasn't needed | Ideas that lost
== picture The flow, tidied up so that a stranger can read it | What I made
== check
- No screen is a dead end
- People can arrive in more than one way: a notification, a link, a second visit
- For each screen I've listed empty, loading, full and failed, where they exist
- Nobody has to make an account before they've got something out of it | Or I can say why that's impossible here.
- The list has between 12 and 20 screens | Fewer: look for failures. More: your task is too large.
== hint
For every arrow, ask: what if this takes ten seconds, says no, or never answers?
== why
This is the picture interviewers stay on longest. It shows in one glance whether you think in screens or in what happens to people.
@end

@milestone Grey, on a real phone
Draw every screen of the happy path in grey, 390 wide, with real words, names and times. Then look at them **on your phone**, in the place where they'll be used.

Try two different ideas for the most important screen.
== write key:12 | The most important screen, and the two ideas you had for it | Ideas that lost
== write phone:10 | What did you notice on the real phone that you hadn't seen on the computer? | What I found out
== picture The two ideas for the main screen side by side | Ideas that lost
== check
- The main action on each screen can be reached with one thumb
- I used it outdoors or one-handed
- Every screen says where I am and how I get back
- It uses the patterns of the phone, and where it doesn't, I have a reason | Back gestures, tab bars and sheets are learned already.
== hint
Figma's phone app shows your frames on the phone while you draw.
== why
On a large monitor, everything is readable and every button is a centimetre wide. The phone tells you the truth in five seconds.
@end

@milestone Your parts box
Build the components you need, no more: button, field, list row, card, bar, message, dialog. Give them variables for colour, type, spacing and corners, and all of their states.

Then dress the grey screens. Decide what the app should feel like, and take that from the people and the task, not from other apps.
== write feel:12 | What should it feel like, and which decision makes it so? | What I made
"Quiet, because it's opened at night beside somebody who's asleep. So: dark first, no sound, large targets."
== write parts:8 | Your components and their variants | What I made
== picture Your components on one page, in all their states | What I made
== check
- Every button, field and row on the screens is an instance
- Buttons have normal, pressed, focus, disabled and loading
- Fields have empty, filled, focus and error, and the error says what to do
- Colours are variables named for their job
- It has its own look | Cover the name. Could it be any other app?
- Text can grow to 200% without anything being cut off, on the two main screens
== hint
Start with the list row. It's on most screens, and it settles your type, spacing and corners.
== why
A parts box makes the fifteenth screen take ten minutes. It also shows that you can work in a team, where nobody draws the same button twice.
@end

@milestone The bad days
Now the screens that most portfolios leave out: the first day with nothing in it, no connection, permission refused, the action that failed, and coming back after a week.

Write each message as if you were standing next to the person.
== write empty:12 | The first screen on the first day: what does it say and offer? | What I made
== write worst:15 | The worst moment in the whole task, and what your app does | What I made
== picture Three difficult states next to each other | What I made
== check
- The empty screen helps people begin, and isn't only a drawing
- Every error says what happened, what's safe, and what to do next
- Something that takes long shows that it's working, and can be cancelled if possible
- Nothing important is said by colour alone
- Deleting or paying can be undone, or asks first
- Dark mode exists for the five main screens
== hint
Write the words first and draw around them.
== why
People forgive an ugly screen. They don't forgive losing their work or not knowing whether they've paid. This is where trust in a product comes from.
@end

@milestone Hand it to strangers
Link everything into a prototype: the happy path, and at least one failure. Test it with five people on a phone. Give them a task and a situation, then be silent.

Repair what you've seen, and test the repaired part with two or three more.
== link prototype | Link to the prototype | What I made
== write test:20 | Who managed what? Give counts. | What came of it
== write surprise:12 | What surprised you, and what did you change? | What came of it
== check
- Five people used it on a phone, without explanation
- One of them ran into the failure and got out again
- I've written down where each person hesitated
- I changed at least two things and tried them again
== hint
When somebody asks "Do I press here?", answer, "What would you expect?" It feels rude and it's the whole trick.
== why
A tested prototype is what employers mean by "experience". You've seen a stranger misunderstand your screen, and you've done something about it.
@end

@milestone Tell it
Look at your case study draft below. Shorten it, put the surprise near the top, and choose five pictures. Record your prototype for 20 to 30 seconds, the happy path and one failure.
== write part:5 | Your part, and who or what helped | My part
== write learned:12 | What would you do differently? | What I'd do differently
== link film | Link to the recording | What I made
== check
- Heading, first two sentences and captions tell the story by themselves
- One idea that lost is shown, with the reason
- The numbers are counts from my own tests
- The cover shows one screen or one detail, large | No fan of twelve tilted phones.
- Someone who doesn't know the project read it in three minutes and could retell it
== hint
Read it aloud. Where you get bored, cut.
== why
The work is done. An hour on the telling decides whether anybody sees it.
@end
