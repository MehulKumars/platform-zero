---
title: From idea to prototype
goal: State the problem, compare several ideas and build the cheapest thing that can test one.
min: 24
needs: ux/people
---
@quiz A café's morning queue puts off people with a train to catch. Which problem statement gives a team the most room to do good work?
- "We need a mobile ordering app." | That's an answer. It rules out a second till, a shorter menu or a shelf of ready orders.
- "Make the morning experience better." | Nobody can tell whether it's been done.
+ "Commuters with under five minutes leave without coffee between 7:30 and 8:30, because they can't tell how long it'll take." | Right. It says who, when, what happens and why, and leaves the solution open.
- "The queue is too long and customers are unhappy." | True, but for whom, when and why? There's no cause to work on.
== why
Write the problem before the solution. A good statement can be checked later: are fewer commuters walking away?
@end

## From a problem to a question

A **problem statement** says who has trouble, when, what happens and why. It comes from your findings, so it can be traced back to something somebody did.

Teams then often turn it into a **"How might we"** question, which invites ideas. The width matters. Too wide and every idea qualifies. Too narrow and the answer is already inside.

@sort How wide is each question?
== buckets
Too wide
About right
Too narrow
== items
1 How might we make mornings better? | Better how, and for whom? Anything counts.
3 How might we add a countdown timer to the order screen? | The solution is written into it.
2 How might we let a commuter know, before queuing, whether they'll make their train? | It names the person and the trouble, and many answers fit.
3 How might we build a second till by the door? | One answer, phrased as a question.
2 How might we get a coffee into a hurried person's hand in under three minutes? | A clear target with many routes to it.
1 How might we delight our customers? | Nothing to aim at.
== why
Check a question by trying to think of three very different answers. If you can't, it's too narrow. If you can't tell whether an idea answers it, it's too wide.
@end

## Many ideas, then one

Your first idea is the one that was nearest. So work in two moves. First **diverge**: sketch 6 to 8 different answers as rough boxes, without judging them. Then **converge**: compare them and choose.

There's some evidence for this. In a 2010 Stanford study, 33 people designed web adverts. Those who made several before getting feedback ended up with ads that got more clicks and higher expert ratings than those who refined one at a time. It's one small study on banner ads, and it matches what designers have long practised.

Choose with criteria you write down first, so that the loudest voice doesn't decide. **Value**: how much does it help with the problem? **Effort**: what does it cost to build and run? **Risk**: what could make it fail?

Then find the **riskiest assumption**: the belief that's both shaky and fatal if false. Test that one first.

@walk text One finding, all the way to a test
== step
| row Finding: 6 of 8 commuters we watched looked at the queue and left
This is something that was seen, with a count.
== step
| row How might we: let a commuter know, before queuing, whether they'll make the train?
The question keeps the person and the trouble, and names no solution.
== step
| row Ideas: a sign showing the wait | order ahead by phone | a commuter-only till
Three of the sketches, chosen to be far apart. A sign costs little. Ordering ahead costs a lot and changes how the staff work.
== step
| row Riskiest assumption for the sign: people will trust the number on it
| ask: What's the cheapest way to test that? :: a hand-written sign, updated by a person for two mornings | build the sensor that counts the queue | survey customers about signs
If nobody believes the sign, the sensor behind it is wasted work.
== step
| row Test: a card reading "about 3 minutes", changed by hand | count who leaves
Two mornings and a marker pen. If people still leave, you've saved months.
@end

## Only as real as the question

A **prototype** is something you make to answer a question before building the real thing. People talk about "low" or "high" **fidelity**, meaning how close it is to the finished product. It's more useful to treat fidelity as separate dials:

| Dial | Low | High |
|---|---|---|
| Looks | pencil boxes | final colours and type |
| Interactivity | pages you swap by hand | taps that respond |
| Data | "Item 1, £0.00" | real names, long ones too |

@rule Choosing what to build for a test
1. Write the question the prototype has to answer, in one sentence.
2. Turn up only the fidelity dial that the question needs.
3. Decide before the test what result would change your plan.
4. Include one thing going wrong, such as a declined card.
@end

@why Why build so little
Changing a sketch takes a minute. Changing built software means code, data and tests, and people who've grown attached to it. So the cheaper the thing that shows you're wrong, the more willing you'll be to act on it.
@end

Turning up one dial is often enough. A test of whether people can find the oat milk needs a real menu and can be drawn in pencil.

In a **paper test**, the person taps a drawing and you play the computer, swapping in the next sheet. In a **Wizard of Oz** test, the screen looks real and a hidden person does the work behind it. That tests an AI or a back end before it exists. Tell people afterwards how it worked.

@sort Which is the cheapest thing that can answer each question?
== buckets
Paper sketch
Clickable screens
Working code
== items
1 Would commuters rather see a waiting time or order ahead? | It's about the idea. A drawing is enough to talk over.
2 Can a first-timer get from the menu to paid without help? | Needs screens that respond to taps, not real payment.
3 Does the page load fast enough on the train platform's weak signal? | Only real code on a real phone knows.
1 What should be on the order screen at all? | Move scraps of paper around until it makes sense.
2 Are the buttons where a thumb expects them when someone orders one-handed? | It needs screens on a real phone that move when tapped. The payment can be fake.
3 Can a screen reader user complete the order? | A drawing has no buttons to announce.
== why
Polish costs time and changes the conversation. Show a finished-looking screen and people discuss the colours. Show a scribble and they feel free to say the whole idea is wrong.
@end

AI tools can now draft a polished screen in seconds. Use them to get more options, and check each draft as you would a colleague's: are the empty and error states there, do fields have labels, is the contrast enough, and did it invent prices, reviews or features? A draft that looks finished can end the exploring too early.

## Follow the whole path

A **user flow** is every screen someone passes through to finish a job, including the ways it can go wrong. Drawing it first catches the screen nobody thought about.

@code js Find the holes in a flow
`flow` lists each screen and where it can lead. Finish two functions. `deadEnds` returns screens that lead nowhere, apart from the `finish` screen. `orphans` returns screens that no other screen leads to, apart from the `start` screen.
== starter
function deadEnds(flow, finish) {
  return [];
}

function orphans(flow, start) {
  return [];
}
== solution
function deadEnds(flow, finish) {
  return Object.keys(flow).filter((screen) => screen !== finish && flow[screen].length === 0);
}

function orphans(flow, start) {
  const reached = Object.values(flow).flat();
  return Object.keys(flow).filter((screen) => screen !== start && !reached.includes(screen));
}
== tests
const flow = { menu: ["basket"], basket: ["pay", "menu"], pay: ["done", "declined"], declined: [], done: [], allergens: ["menu"] };
check("a declined card leaves people stuck", deadEnds(flow, "done"), ["declined"]);
check("no screen leads to the allergen list", orphans(flow, "menu"), ["allergens"]);
const fixed = { menu: ["basket", "allergens"], basket: ["pay", "menu"], pay: ["done", "declined"], declined: ["pay", "basket"], done: [], allergens: ["menu"] };
check("a repaired flow has no dead ends", deadEnds(fixed, "done"), []);
check("and nothing unlinked", orphans(fixed, "menu"), []);
== hint
`Object.keys(flow)` gives the screen names. A dead end has `flow[screen].length === 0`.
== hint
`Object.values(flow).flat()` is every screen that something leads to.
== wrong
function deadEnds(flow, finish) {
  return Object.keys(flow).filter((screen) => flow[screen].length === 0);
}
function orphans(flow, start) {
  const reached = Object.values(flow).flat();
  return Object.keys(flow).filter((screen) => screen !== start && !reached.includes(screen));
}
== why
A declined payment with nowhere to go is a common real bug, and an allergen page nobody can reach is another. Both are cheaper to find in a diagram than after release.
@end

@studio Wireframe the order screen
A **wireframe** is a plain layout with no pictures or branding. Draw the last step of ordering ahead: a link back to the menu, a heading, a list of at least three lines (items and total), and **one** main button that says what happens.
== start
main
  heading "Order" level=1
== solution
header
  link "Back to the menu" to=/menu
main width=form
  heading "Your order" level=1
  list
    text "1 flat white, €3.20"
    text "1 cheese toastie, €5.50"
    text "Total €8.70" weight=bold
  field "Pick-up time" hint="Earliest is 08:15"
  button "Pay €8.70"
== tests
test('there is a way back to the menu', () => {
  const back = $$('a').find((a) => /back|menu/i.test(a.textContent));
  expect(back, 'No link back').toBeTruthy();
});
test('the order is a list of at least three lines, under a heading', () => {
  expect($$('h1')).toHaveLength(1);
  expect($$('main ul li').length).toBeGreaterThanOrEqual(3);
});
test('one main button, named by what it does', () => {
  const main = $$('button.main');
  expect(main).toHaveLength(1);
  expect(main[0].textContent.trim().split(/\s+/).length).toBeGreaterThanOrEqual(2);
  expect(main[0].textContent).not.toMatch(/^(click here|submit|ok)/i);
});
test('it is a wireframe, with no pictures', () => {
  expect($$('img')).toHaveLength(0);
});
== hint
Add a **Link** above Main. Inside Main, add a **List** and put a **Text** in it for each line.
== hint
Add one **Button** at the end. Leave its importance as Main and name it, for example "Pay €8.70".
== why
Now it can be shown to a commuter in two minutes. If they're puzzled, you've lost ten minutes of work and you've learned something.
@end

A prototype is for learning, so expect to delete it. The longer you polish one, the harder it is to hear that it's wrong, because you don't want to waste what you've already spent. That pull is called the **sunk cost** effect.

Accessibility starts here, while change is free. On a sketch you can already decide the reading order, what each control is called, and what happens without colour or a mouse.

@open For the order screen above, write the accessibility notes you'd put beside the sketch for the developer.
== model
"Reading order: back link, heading, items, total, pick-up time, pay button. The items are a list. The time field has a visible label and the earliest time as a hint. The button says the amount. Errors such as a declined card appear as text above the button, focus moves to them, and the order is kept. Everything works with a keyboard, targets are at least 44px tall on the phone, and nothing is shown by colour alone."
== rubric
- States the order things are read and focused in
- Names the controls in words
- Covers what happens when something fails
- Covers use without colour or without a mouse
@end

@open A team wants a voice assistant that takes café orders by speech: "a large oat latte, no, make it medium". Speech recognition would take three months to build. Which prototype would you make first, what does it test, and what would make you drop the idea?
== model
"The riskiest assumption is that people will say their order out loud in a noisy queue, and that they can correct it. A Wizard of Oz test covers both: a tablet with a microphone picture on the counter, and a colleague with headphones behind a door who types what they hear onto the screen and reads back the order. Run it for two busy mornings. Screen drawings would miss the noise and the self-consciousness. I'd drop or change the idea if most people walk past it to the till, or if corrections take longer than telling a person. Afterwards I'd tell people a human was listening, and not keep recordings."
== rubric
- Names the assumption being tested
- Picks a prototype that fits speech, such as a hidden person playing the system, or a person reading replies aloud
- Tests in conditions like the real ones
- Says in advance what result would change the plan
@end

@ask
? Should I learn a design tool before I start?
No. Paper answers early questions faster. Learn a tool such as Figma when you need clickable screens or have to share and reuse parts.
? My client wants to see something polished.
Show the flow and the wireframe first and say what question each answers. Then dress one screen up to agree the look. Keep the two conversations apart.
? Can the prototype become the product?
Code written to answer a question usually skips errors, security and tests. Decide before you write it, and if it's throwaway, throw it away.
@end

@card What should a problem statement contain? :: Who, when, what happens and why, without naming the solution.
@card Which assumption do you test first? :: The one that's both uncertain and fatal to the idea if it's false.
@card How finished should a prototype be? :: Only as finished as the question it has to answer.
@card What is a Wizard of Oz test? :: A person secretly does what the system would do, so you can test it before building it.
