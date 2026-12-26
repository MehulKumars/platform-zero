---
kind: portfolio
title: A dashboard and its design system
pitch: Dense, calm screens for people who use them all day, built from a small system you made yourself.
line: ux
level: 3
hours: 32
skills: data display, design systems, tokens, light and dark themes, tables
needs: ux/data-display, ux/design-systems, ux/figma-components
stretch: Export your tokens and build three components in code, using the Clinic component kit project as a guide; Write the page that explains to a colleague when not to use each component
---
Most design jobs aren't about landing pages. They're about the software somebody has open for eight hours: orders, patients, buses, stock. It has to be fast to read, hard to get wrong, and quiet.

You'll design three to five screens for one person at work, and the **design system** they're made from, in light and dark. The system is half of the piece. Show it with the same care as the screens.
@subjects
- The night shift in a bakery | 42 shops, 90 kinds of bread, one oven that's just gone out.
- A bus control room | Twelve lines, three delays, and one driver who doesn't answer.
- A vet's practice in the morning | Eleven animals, two emergencies, one free table.
- The food bank's store | What has to go out today, and to whom?
- A theatre's stage manager | Forty cues, a hundred seconds, and no light on the desk.
- A small wind farm | Seven turbines, and the question of whether somebody has to drive out.
- A school kitchen with allergies | 210 children, 31 with allergies, and a substitute cook.
- A community energy group | Who produced what, and who owes whom?
@end

@milestone One person, one shift
Talk to somebody who does this work, or one like it. If you can, sit beside them for an hour. Ask, "What do you look at first when you come in?" and "What must not happen?"

Write down the three questions they have to answer again and again.
== write person:15 | Who sits there, for how long, and what's around them? | What was wrong
== write questions:15 | Their three questions, in order of importance | What I found out
"Is anything about to go wrong? Whom do I have to call? What's next?"
== write mustnot:8 | What must never happen? | What was wrong
== check
- I've talked to somebody who does this or similar work
- I know their screens, distance, light and noise
- I have the three questions in their words
- I know what they do on paper, and why | The slip on the monitor is a feature request.
== hint
You can't find a bus controller? A doctor's receptionist, a warehouse worker or a head waiter has the same kind of day: many things at once, one of them urgent.
== why
A dashboard without questions becomes a wall of charts. With three questions, you know what belongs on top, and what you can leave out.
@end

@milestone Real data, ugly on purpose
Make a table with at least 40 rows of believable data, in a spreadsheet. Include the longest name, a missing value, a zero, a very large number, two entries that look alike and a problem that starts small.

For each of the three questions, decide what answers it: a number, a table, a chart, or a sentence.
== write data:12 | Which nasty cases are in your data? | What I made
== write form:20 | For each question: what answers it, and why that form? | What I made
== write nochart:8 | A chart you left out, and why | Ideas that lost
== check
- 40 rows or more, with at least five nasty cases
- Units, dates and rounding are decided and the same everywhere
- Every number has something to compare it with: yesterday, a target, a limit
- No chart is there because dashboards have charts
== hint
An AI is good at producing 60 rows of invented data. Check that the sums are right.
== why
With tidy data, every table looks good. The person at work gets the untidy kind, so design with that from the first hour.
@end

@milestone Grey, at full density
Draw the main screen in grey at 1440 by 900 with all the real rows. Try it at two densities. Decide what stays visible while scrolling, what can be sorted and filtered, and what happens when somebody clicks a row.

Print it, or stand two metres away. What do you see first?
== write first:10 | What do they see first, second and third, and does that match the three questions? | What I made
== write density:10 | Why this density? | Ideas that lost
== picture The two densities side by side | Ideas that lost
== check
- The most important question is answered without a click
- Numbers are right-aligned, with figures of equal width
- Headings stay visible while scrolling
- Problems stand out, and everything normal is quiet
- It works at 1280 and at 1920, and I've decided what happens on a tablet
== hint
Remove every line and every box. Put back only those you miss.
== why
A tool for eight hours a day can be dense, because its users become experts. Dense and calm go together if only one thing at a time is loud.
@end

@milestone The system
Now pull the system out of your grey screen. Three layers of tokens, a type scale, one spacing scale. Then the components you really use, with every state: button, field, select, table row, tag, message, dialog, tabs.

Design each token for **light and dark** from the start.
== write tokens:12 | Your layers, with one example that goes through all three | What I made
`blue-600` goes to `action`, which goes to `button-background`.
== write rules:15 | For two components: when to use them, and when not to | What I made
== picture One page of the system: colours, type, spacing and components in light and dark | What I made
== check
- No component uses a raw colour or a loose number
- Every text and icon colour passes in both themes: 4.5 to 1 for text, 3 to 1 for icons and borders that matter
- Dark isn't light turned round: surfaces get lighter the closer they are
- Status is shown with a word or a shape as well as a colour
- Each component has hover, focus, active, disabled, loading and error, where they exist
- Names match what a developer would write
== hint
Start with what's on the screen. If you design components for later, you'll be designing for nobody.
== hint
On the free Figma plan you have no modes. Make a second frame for dark and swap the variables by hand on the screens you'll show.
== why
Anyone can show a page of buttons. Show one component, its states, its rule and the place where it's used, and people see that you know what a system is for.
@end

@milestone The working screens
Dress the screens with your system: the overview, one detail, and the action that matters. Then the states: loading, nothing to do, connection lost, old data, and two people changing the same thing.

Design the way through by keyboard. People who do something 200 times a day don't use the mouse.
== write old:12 | What does the screen say when the data is ten minutes old? | What I made
== write keys:8 | The keyboard path for the most frequent action | What I made
== link figma | Link to the file | What I made
== picture The main screen in light and dark | What I made
== check
- The screens use only components from the system
- Stale data can never be mistaken for fresh data
- An alarm says what, where, since when and what to do
- The most frequent action needs no mouse
- "Nothing wrong today" is a designed state, and it's a pleasant one
- The dangerous action asks first, or can be undone
== hint
Take your nastiest row and follow it through all the screens.
== why
The interesting decisions are in the bad half hour, when the connection drops and two people are working on the same case. Put one of those in your case study.
@end

@milestone Ten seconds each
Test with five people, ideally from similar jobs. Show the screen and ask your three questions. Take the time until the right answer. Then break something in the data and see how long it takes them to notice.
== write test:20 | How many answered correctly, and how quickly? | What came of it
== write fix:12 | What did you change? | What came of it
== check
- Each question was put to five people
- I noted wrong answers as well as slow ones | A wrong answer given quickly is the worst result.
- Somebody noticed the problem without being told to look for it
- I changed something and tried it again
== hint
Ask, "What would you do next?" If they'd do the wrong thing, the screen has misled them.
== why
For a dashboard, "beautiful" can be measured: how fast does somebody get the right answer? Few portfolios try, so yours will be remembered.
@end

@milestone Tell it
Two stories in one piece: the person at work, and the system. Keep the first one short and vivid. Let the second one show how one decision reaches every screen.
== write part:5 | Your part, and who or what helped | My part
== write learned:12 | What would you do differently? | What I'd do differently
== check
- The first picture shows the main screen, large enough to read a row
- One token is followed all the way to a component in both themes
- A caption explains why the screen is as dense as it is
- The data is marked as invented
- The file opens, is tidy, and starts with a page that explains it
== hint
Record 20 seconds: change one token, and the whole screen follows.
== why
This is the piece for jobs in companies that make software. It says: this person can work on something large, together with others, for a long time.
@end
