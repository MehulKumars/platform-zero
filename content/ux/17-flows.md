---
title: "Flows: every screen, in order"
goal: Map a task from the first tap to the end, wrong turns included, and list every screen and state before you draw one.
min: 30
needs: ux/finding-the-way, ux/states
---
A friend shows you her design for a bike rental app. Four beautiful screens: map, bike, payment, "Enjoy your ride!".

@quiz You ask what happens if the card is refused. She says, "Oh, that hardly ever happens." What's missing?
- An error message | Part of it. But where does it appear, what does it offer, and is the bike still hers while she looks for another card?
+ The whole path from there: the message, the way to try again, another way to pay, and whether the bike is kept | Right. A refused card isn't a message. It's a person standing next to a locked bike, and she needs somewhere to go.
- Nothing, she can add it later | Later, a developer invents it on a Thursday evening. It'll say "Error 402".
@end

A **user flow** is a map of one task: every screen, every choice and every way it can go wrong. You make it before the screens, because it tells you which screens there are.

## Journey first, then flow

Two maps get mixed up all the time.

| | Journey | Flow |
|---|---|---|
| Shows | Everything around a goal, in any place | The steps of one task in one product |
| Lasts | Hours to months | Usually minutes |
| Contains | What people do, think and feel | What people do and what the system answers |
| Good for | Finding out which part hurts | Designing that part |

@sort Journey or flow?
== buckets
Belongs to the journey
Belongs to the flow
== items
1 She sees the bikes from the bus and wonders what they cost | It happens before she has touched your app.
2 She enters a code that has expired | One step, and the system has to answer.
1 She worries about being charged for a flat tyre | A feeling, over the whole ride.
2 The app asks whether to unlock bike 27 | A screen with a choice.
1 A week later she finds two payments on her bank statement | Days later, and in another company's app. It's still part of your product, for her.
2 No bikes are free within a kilometre | A possible answer to one search.
== why
Use the journey to choose what to work on, and the flow to work on it. The bank statement would never have shown up in a flow.
@end

## Draw the happy path, then break it

@rule How to make a flow
1. **Start and end.** Where do people really come from, and what tells them they're done?
2. **The happy path.** The shortest way through, when everything goes well. Boxes for screens, arrows for what the person does.
3. **Decisions.** Mark every place where it can go two ways: signed in or not, free or taken.
4. **What can fail**, at every arrow: nothing found, refused, timed out, no connection, no permission.
5. **Back and away.** What if she goes back? What if she closes the app and returns an hour later?
6. **Cut.** For every step ask whether it can be removed, answered for her, or left until afterwards.

There must be no dead ends. Every screen has a way on, even if it's only "Try again" or "Call us".
@end

@walk text Renting a bike, from four screens to the truth
== step
| row Flow: Map > Bike > Payment > Riding
The happy path. Four boxes. This is what your friend drew, and it's a good start.
== step
| row Flow: Map > Bike > Payment > Riding
| row From: the app | the code on the bike | a link from a friend
| ask: What does the code on the bike change? :: She's standing at the bike, so the map is in her way | Nothing, she arrives at the map | She has to have an account already
Someone who scans the code on bike 27 has already chosen. She should land on "Bike 27", not on a map of all bikes. The start isn't always the first screen.
== step
| row New: No bikes near you | This bike was just taken | Location is off
Break the first two steps. The map can be empty. The bike can go while she's reading about it. The phone may not say where it is.
== step
| row New: Card refused | Paid, but the lock won't open | No connection at the bike
Break the payment. The second one is the worst moment in the whole product: her money is gone and the bike is locked. It needs the best screen of all.
== step
| row New: Riding > Pause > End ride > Not in a parking zone > Finished, with the price
And the ride has an end, which the four screens forgot. Where may she leave it? What if she leaves it somewhere else?
== step
| row Cut: account before the first ride | choice of plan
| ask: The account is needed for the receipt. Where could it go? :: After the first ride, with the email already filled in from the payment | At the very start, so it's out of the way | Nowhere, receipts aren't needed
Fourteen screens now, and two steps fewer for the person. That's normal: the product gets larger and her way through it gets shorter.
@end

@why Why the unhappy paths come before the pictures
Whether money comes back, whether a booking is held for ten minutes, who a stranded rider can call: these are decisions about the business, and they take days to settle. Discovered on the flow, they're a question on a Tuesday. Discovered after launch, they're an angry person beside a locked bike. The drawing is a cheap way to find out which questions nobody has asked.
@end

@web html Write the flow, and let the page find the dead ends
The rental flow is written as a list in `flow.js`: each screen, and where each action leads. The page draws it and shows what's wrong. Two screens are dead ends, one is never reached, and paying can't fail. Repair it so that:

- no screen is a dead end, apart from the one named in `ends`
- every screen can be reached from the start
- on `Payment`, the card can be refused, and from there she can use another card
- on `Lock won't open`, she can get help **and** her money back (two ways on)
== file flow.js
const flow = {
  start: 'Bike 27',
  ends: ['Finished'],
  screens: {
    'Bike 27': {
      'Rent this bike': 'Payment',
      'It was just taken': 'Bike was taken',
    },
    'Bike was taken': {
    },
    'Map of free bikes': {
      'Choose one': 'Bike 27',
    },
    'Payment': {
      'Paid': 'Unlocking',
    },
    'Unlocking': {
      'The lock opens': 'Riding',
      'Nothing happens': "Lock won't open",
    },
    "Lock won't open": {
    },
    'Riding': {
      'End the ride': 'Finished',
    },
    'Finished': {
    },
  },
};
== lock check.js
function problems(flow) {
  const names = Object.keys(flow.screens), found = [];
  const seen = new Set([flow.start]), list = [flow.start];
  while (list.length) {
    for (const next of Object.values(flow.screens[list.pop()] ?? {})) if (!seen.has(next)) { seen.add(next); list.push(next); }
  }
  for (const name of names) {
    const ways = Object.values(flow.screens[name]);
    if (!ways.length && !flow.ends.includes(name)) found.push([name, 'Dead end: no way on']);
    if (!seen.has(name)) found.push([name, 'Nobody can get here']);
    for (const next of ways) if (!names.includes(next)) found.push([name, `Leads to "${next}", which isn't in the list`]);
  }
  return found;
}
== lock app.js
const list = document.getElementById('flow'), bad = problems(flow);
for (const [name, ways] of Object.entries(flow.screens)) {
  const li = document.createElement('li'), h = document.createElement('h2'), wrong = bad.filter((b) => b[0] === name);
  h.textContent = name;
  li.append(h);
  if (name === flow.start) li.className = 'start';
  if (flow.ends.includes(name)) li.className = 'end';
  for (const [action, next] of Object.entries(ways)) {
    const p = document.createElement('p');
    p.innerHTML = '<span></span> <b></b>';
    p.children[0].textContent = `${action}:`;
    p.children[1].textContent = next;
    li.append(p);
  }
  for (const [, why] of wrong) { const p = document.createElement('p'); p.className = 'bad'; p.textContent = why; li.append(p); }
  list.append(li);
}
document.getElementById('sum').textContent = bad.length ? `${bad.length} to repair` : 'Every screen has a way in and a way on.';
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Rent a bike</h1>
  <p id="sum" role="status"></p>
  <ol id="flow"></ol>
  <script src="flow.js"></script>
  <script src="check.js"></script>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
* { box-sizing: border-box; margin: 0; }
body { font: 15px/1.45 system-ui, sans-serif; color: #1b2430; background: #edf1f4; padding: 16px; }
h1 { font-size: 20px; }
ol { list-style: none; padding: 0; margin-top: 12px; display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
li { background: white; border: 1.5px solid #cdd6de; border-radius: 12px; padding: 12px; }
li.start { border-color: #17705c; }
li.end { background: #e3f2ec; }
h2 { font-size: 16px; margin-bottom: 4px; }
span { color: #56636f; }
.bad { color: #a3231a; font-weight: 600; }
== solve flow.js
const flow = {
  start: 'Bike 27',
  ends: ['Finished'],
  screens: {
    'Bike 27': {
      'Rent this bike': 'Payment',
      'It was just taken': 'Bike was taken',
    },
    'Bike was taken': {
      'Show others nearby': 'Map of free bikes',
    },
    'Map of free bikes': {
      'Choose one': 'Bike 27',
    },
    'Payment': {
      'Paid': 'Unlocking',
      'The card is refused': 'Card refused',
    },
    'Card refused': {
      'Use another card': 'Payment',
      'Give up': 'Bike 27',
    },
    'Unlocking': {
      'The lock opens': 'Riding',
      'Nothing happens': "Lock won't open",
    },
    "Lock won't open": {
      'Try again': 'Unlocking',
      'Call us': 'Help on the phone',
      'Money back, choose another': 'Map of free bikes',
    },
    'Help on the phone': {
      'It opens now': 'Riding',
      'Money back': 'Finished',
    },
    'Riding': {
      'End the ride': 'Finished',
    },
    'Finished': {
    },
  },
};
== wrong flow.js | sending every problem straight to the end so the list looks clean
const flow = {
  start: 'Bike 27',
  ends: ['Finished', 'Bike was taken', "Lock won't open"],
  screens: {
    'Bike 27': { 'Rent this bike': 'Payment', 'It was just taken': 'Bike was taken', 'Look around': 'Map of free bikes' },
    'Bike was taken': {},
    'Map of free bikes': { 'Choose one': 'Bike 27' },
    'Payment': { 'Paid': 'Unlocking' },
    'Unlocking': { 'The lock opens': 'Riding', 'Nothing happens': "Lock won't open" },
    "Lock won't open": {},
    'Riding': { 'End the ride': 'Finished' },
    'Finished': {},
  },
};
== tests
test('no dead ends, and every screen can be reached', () => {
  expect(flow.ends, 'Only the finished ride may be an end').toEqual(['Finished']);
  expect(problems(flow)).toEqual([]);
});
test('someone whose bike was taken gets to other bikes', () => {
  expect(Object.values(flow.screens['Bike was taken'])).toContain('Map of free bikes');
});
test('a refused card leads somewhere, and back to paying', () => {
  const ways = Object.values(flow.screens['Payment']);
  expect(ways.length, 'Payment can still only go well').toBeGreaterThanOrEqual(2);
  const refused = ways.filter((w) => w !== 'Unlocking');
  expect(refused.some((w) => Object.values(flow.screens[w] ?? {}).includes('Payment')), 'After a refused card there is no way back to Payment').toBeTruthy();
});
test("a lock that won't open offers at least two ways on", () => {
  expect(Object.keys(flow.screens["Lock won't open"]).length).toBeGreaterThanOrEqual(2);
});
== hint
"Map of free bikes" is never reached and "Bike was taken" has no way on. One line repairs both.
== hint
Add an action to `Payment` such as `'The card is refused': 'Card refused'`, and then a new screen called `'Card refused'` with `'Use another card': 'Payment'`.
== why
You found four missing decisions without drawing anything. On a wall with sticky notes it works the same way: put a red dot on every screen that has no arrow leading out.
@end

## From the map to a list

The flow gives you a **screen list**: every screen, with the states each one needs. It's the plan for your Figma file and the first thing a developer will ask for.

| Screen | States |
|---|---|
| Map of free bikes | loading, bikes, none nearby, location off, no connection |
| Bike 27 | free, just taken, out of order |
| Payment | empty, wrong number, sending, refused |
| Unlocking | waiting, slow (after 5 seconds), won't open |

Four screens became fifteen drawings. You don't have to make all of them beautiful, but you do have to decide what each one says.

@open Take an app you know well and one task in it, such as sending money to a friend. Write the screen list, with states, for three of its screens.
== model
**Choose a person:** loading, a list, nobody yet, no permission to read contacts.
**Amount:** empty, too much for the balance, a note added, the currency differs from the friend's.
**Confirm:** ready, sending, sent, failed and nothing was taken, unclear because the connection dropped.
The last one worries me most: the person doesn't know whether to try again. It should say "We're checking. Please don't send it twice."
== rubric
- Three screens, each with at least three states
- Includes empty, waiting and failure
- Includes a case where the person can't tell what happened
- Says what one of the difficult states should tell them
@end

@chat Too many steps
The owner of a cooking school wants more bookings. You've drawn the flow: choose a class, create an account, confirm the email, choose a menu, pay.
== goal
6
== script
[a] Rosa: People start and then disappear. Can you make the pages nicer?
> Do we know on which page they leave? -> where (3) A flow plus one number for each step shows where to look.
> Sure, I'll polish all five. -> polish (-2) Five nicer pages, and the same people leaving.
> People are impatient these days. -> blame (-1) That may be so, and it gives you nothing to change.
[blame] Rosa: My customers cook for four hours. They're not impatient.
> Fair. On which page do they leave? -> where (2) She was right, and you moved on to facts.
> Then it must be the design. -> polish (-1) Still a guess.
[polish] Rosa: Wonderful. When can I see them?
> Before that, one question: where do people leave? -> where (2) Late, and still worth asking.
> Next week. -> end_polish (-2) You'll be redrawing the page that nobody reaches.
[where] Rosa: Let me look. 200 choose a class, 190 see the account page, 80 confirm the email, 78 choose a menu, 74 pay.
> 110 people stop between the account and the email. Why do we need an account before paying? -> why (3) You found the hole and asked whether the step should exist.
> The email should be written better. -> email (-1) It's possible. First ask whether the email has to be there.
> 74 out of 200 isn't bad. -> end_polish (-2) More than half of the interested people stopped at one single step.
[email] Rosa: Maybe. It does end up in spam now and then.
> Do we need it before they've paid? -> why (3) Now you're asking about the step and not about the words.
> I'll change the subject line. -> end_polish (-2) A better email in the same spam folder.
[why] Rosa: So that they can cancel later. And the web shop does it that way.
> We could take the email address with the payment, and send a link for cancelling. No account needed. -> end_good (3) Her real need is met, and two steps are gone.
> All shops do it, so let's keep it. -> end_keep (-2) Half the people who wanted to come don't cook with Rosa.
[end_polish] Rosa: Thank you, they look lovely.
END Next month 200 people choose a class, and 75 pay.
[end_keep] Rosa: All right, then.
END Everyone agrees, and the numbers stay the same.
[end_good] Rosa: You can do that? Then why did I have accounts?
END Five steps became three. In a month you'll compare the numbers, step by step.
== debrief
Put a number on each arrow of the flow. The biggest drop shows where to look. Then ask whether the step is needed, before you ask how to improve it.
@end

@ask
? What do I draw flows with?
Paper and sticky notes at first, because they're easy to throw away. For your case study, tidy it up in FigJam or Figma: boxes for screens, diamonds for decisions, arrows with a verb on them.
? How detailed should the boxes be?
A name and one line for what the person does there. When you add small sketches of the screens, it's called a wireflow, and it's a good second round.
? What if there are hundreds of paths?
One flow for each task. Start with the task that most people do, or the one that hurts most when it fails.
@end

@card What's the difference between a journey and a flow? :: A journey covers everything around a goal, over time and in many places. A flow covers the steps of one task in one product.
@card What three questions cut a step from a flow? :: Can it be removed, can it be answered for the person, can it wait until afterwards?
@card What is a dead end? :: A screen without a way on. Every screen needs one, even if it's only "Try again".
