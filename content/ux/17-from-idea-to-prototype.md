---
title: From idea to prototype
goal: State the problem, sketch more than one answer and build only as much as your question needs.
min: 16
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

## More than one idea

Your first idea is the one that was nearest. Spend ten minutes drawing five or six quite different answers as rough boxes: a waiting time sign, order ahead, a commuter's till, a prepaid shelf. Then compare.

There's some evidence for this. In a 2010 Stanford study, 33 people designed web adverts. Those who made several before getting feedback ended up with ads that got more clicks and higher expert ratings than those who refined one at a time. It's one small study on banner ads, but it matches what designers have long practised.

## Only as real as the question

A **prototype** is something you make to answer a question before building the real thing. **Low fidelity** means rough, such as paper. **High fidelity** looks and behaves close to the finished product.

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
A declined payment with nowhere to go is a common real bug, and the allergen page nobody can reach is another. Both are cheaper to find in a diagram than after release.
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

A prototype is for learning, so expect to delete it. The longer you polish one, the harder it is to hear that it's wrong. That pull to keep what you've already paid for is called the **sunk cost** effect.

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

@ask
? Should I learn a design tool before I start?
No. Paper answers early questions faster. Learn a tool such as Figma when you need clickable screens or have to share and reuse parts.
? My client wants to see something polished.
Show the flow and the wireframe first and say what question each answers. Then dress one screen up to agree the look. Keep the two conversations apart.
? Can the prototype become the product?
Code written to answer a question usually skips errors, security and tests. Decide before you write it, and if it's throwaway, throw it away.
@end

@card What should a problem statement contain? :: Who, when, what happens and why, without naming the solution.
@card How finished should a prototype be? :: Only as finished as the question it has to answer.
@card Why sketch several ideas before refining one? :: The first idea is only the nearest one, and comparing options shows what matters.
