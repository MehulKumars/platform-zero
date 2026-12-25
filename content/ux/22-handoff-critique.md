---
title: Handoff and critique
goal: Tell a developer everything the picture can't, check what gets built, and give and take feedback that improves the work.
min: 30
needs: ux/states, ux/design-systems
---
You've drawn a card for a physiotherapy clinic: a photo, a name, two free times. The developer builds exactly that. Then the real data arrives.

@demo html The picture and the data
The first view matches the drawing. Tick the boxes one at a time and note what nobody decided.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <fieldset>
    <legend>Real life</legend>
    <label><input type="checkbox" id="long"> A long name</label>
    <label><input type="checkbox" id="nophoto"> No photo yet</label>
    <label><input type="checkbox" id="full"> No free times</label>
    <label><input type="checkbox" id="many"> Twelve free times</label>
  </fieldset>
  <article>
    <span id="photo"></span>
    <h2 id="name"></h2>
    <div id="times"></div>
  </article>
  <script src="app.js"></script>
</body>
</html>
== file app.js
const on = (id) => document.getElementById(id).checked;

function draw() {
  document.getElementById('name').textContent = on('long')
    ? 'Dr Anantharamakrishnan-Featherstonehaugh'
    : 'Dr Lee';
  document.getElementById('photo').className = on('nophoto') ? 'missing' : '';
  let times = ['09:00', '10:30'];
  if (on('many')) times = ['09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40', '12:00', '12:20', '12:40'];
  if (on('full')) times = [];
  const box = document.getElementById('times');
  box.textContent = '';
  for (const time of times) {
    const button = document.createElement('button');
    button.textContent = time;
    box.append(button);
  }
}

document.querySelector('fieldset').addEventListener('change', draw);
draw();
== file style.css
body { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; padding: 12px; margin: 0; }
fieldset { border: 1px solid #ccd4dd; border-radius: 8px; margin: 0 0 16px; display: flex; flex-wrap: wrap; gap: 4px 16px; }
article { width: 15rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; }
#photo { display: block; width: 56px; height: 56px; border-radius: 50%; background: #9db1c7; }
#photo.missing { background: none; }
h2 { font-size: 18px; margin: 8px 0; white-space: nowrap; }
#times { display: flex; flex-wrap: wrap; gap: 8px; }
button { font: inherit; padding: 6px 10px; }
== tests
test('each box changes the card', async () => {
  expect($$('#times button')).toHaveLength(2);
  await user.click(screen.getByLabelText('No free times'));
  expect($$('#times button')).toHaveLength(0);
  await user.click(screen.getByLabelText('No free times'));
  await user.click(screen.getByLabelText('Twelve free times'));
  expect($$('#times button')).toHaveLength(12);
  await user.click(screen.getByLabelText('A long name'));
  expect($('h2').scrollWidth).toBeGreaterThan($('h2').clientWidth);
});
== why
A name runs out of the card, a missing photo leaves a hole, a full day shows nothing at all, and twelve times make one card far taller than its neighbours. Each of these gets decided by someone. If you don't decide, the developer guesses, or the browser does.
@end

## What handoff is

**Handoff** is passing a design to the people who build it. It works badly as a moment at the end, when a file is thrown over and questions arrive a week later. It works as a conversation that starts while the design is still cheap to change, because a developer can tell you early that the data you drew doesn't exist.

@rule What a developer needs
1. **The flow**: which screen leads to which, including what happens when something fails.
2. **Every state**: empty, loading, error, success, disabled, plus hover and focus.
3. **Narrow and wide**: what moves, stacks or hides between a phone and a desktop.
4. **Content limits**: the longest name, the most items, what a missing value shows.
5. **Tokens**: `--colour-action`, never a bare hex value, so a theme still works.
6. **Names and keyboard**: what each control is called, the focus order, what Enter and Escape do.
7. **Data**: what each piece of the screen needs and where it might come from.
8. **Open questions and out of scope**: what's undecided, and what you're deliberately not doing.
@end

@why Why a picture isn't a specification
A picture shows one moment with one set of content at one width. The finished screen has all the others too. Whatever you don't specify still gets built some way, only now it was decided by accident, late at night, by whoever hit it first. Writing it down costs an hour. Finding it after release costs a fix, another test and another release.
@end

@walk text A spec for one card, from the drawing outwards
== step
| row Spec: name, photo, free times
Start with what's on the drawing. The data: a name, an optional photo, and a list of free times for this week.
== step
| row Spec: name wraps, never cut | no photo: initials in a circle | 0 times: say so, link next week | over 6 times: first 6, then "All times"
Stretch each piece of content: longest, missing, none, too many. Each gets a sentence.
== step
| row States: loading | failed to load | booking in progress | time just taken
| ask: Why must "time just taken" be listed? :: Someone else can book it while this page is open | It can't happen, times are loaded from the server | It's the same as the empty state
The list was right when it loaded and can be wrong a minute later. The card needs words for that and a way to pick again.
== step
| row Keyboard: each time is a button named "Book 09:00 with Dr Lee" | Tab order: left to right, top to bottom
A screen reader user hearing a list of bare times needs to know what pressing one does.
== step
| row Open: do we show the clinic room? | Out of scope: rescheduling
Say what isn't settled, with a name against it. An honest gap gets answered. A hidden one gets invented.
@end

@inspect A handoff note with holes
This is everything a developer received. Click the parts that will force a guess.
== html
<main>
  <h3>Class booking: handoff</h3>
  <p class="pic">See picture. Build it exactly like this.</p>
  <p class="col">Button colour: #1f5fbf</p>
  <p class="phone">Phone: same, but smaller.</p>
  <p class="err">Errors: show a message.</p>
  <p class="list">Class list: design shows 3 classes.</p>
  <p class="ok">Button text: "Book class". Disabled when the class is full, with "Full" beside it.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 24rem; display: grid; gap: 10px; }
h3, p { margin: 0; }
p { padding: 8px 10px; border: 1px solid #d9dce2; border-radius: 6px; }
== issues
.pic :: A picture is one moment | It shows no empty, loading or error state and no long content. List them.
.col :: A raw value | Name the token, such as --colour-action. A hex value breaks the dark theme.
.phone :: "Smaller" isn't behaviour | Say what stacks, what wraps and what's hidden. Shrinking text makes it unreadable.
.err :: Which error, which words, where | Each failure needs its own sentence, its place on screen and a way forward.
.list :: Three is what you drew | What shows with none? With forty? Is there paging or a "show more"?
== why
The last line is good: it gives the words, the condition and what the person sees. Write the others like that.
@end

## Check what was built

**Design QA** (quality assurance) is going through the built screen against the spec, with real content, at narrow and wide widths, using the keyboard too. You report each difference so someone can act without asking you.

@quiz Which report will get fixed correctly?
- "The card looks off on mobile." | Which card, which phone, off in what way? The developer has to hunt for your problem.
- "Please make it match the design." | They believe it does. You haven't said where it differs.
+ "At 320 px the name runs past the card edge. Expected: it wraps onto a second line. Actual: one line, clipped after 'Featherst'." | Right. Where, what should happen and what does.
- "Add overflow-wrap: anywhere to the h2." | It might work, but it names a fix without the problem. If the fix is wrong, nobody knows what you were after.
== why
**Where, expected, actual.** Add a screenshot and the device if it matters.
@end

@web html Close the differences yourself
The spec for this list of physiotherapists: (1) the button colour comes from `--colour-action`, already defined at the top of the stylesheet. (2) Long names wrap inside the card at 320 px. (3) Each time button's accessible name is like `Book 09:00 with Dr Lee` (use `setAttribute('aria-label', ...)`, and keep the time as the visible text). (4) With no times, the card says `No times this week`. The build misses all four.
== file app.js
const list = document.getElementById('list');

for (const person of staff) {
  const card = document.createElement('article');
  const name = document.createElement('h2');
  name.textContent = person.name;
  card.append(name);

  for (const time of person.times) {
    const button = document.createElement('button');
    button.textContent = time;
    card.append(button);
  }

  list.append(card);
}
== file style.css
:root { --colour-action: #1f5fbf; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { max-width: 20rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
h2 { font-size: 20px; margin: 0 0 8px; white-space: nowrap; }
p { margin: 0; }
button { font: inherit; padding: 8px 14px; margin: 0 8px 8px 0; border: 0; border-radius: 8px; background: #2a72d4; color: white; }
== lock data.js
const staff = [
  { name: 'Dr Lee', times: ['09:00', '10:30'] },
  { name: 'Dr Anantharamakrishnan-Featherstonehaugh', times: ['14:00'] },
  { name: 'Sam Ortiz', times: [] },
];
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Book a physiotherapist</h1>
  <div id="list"></div>
  <script src="data.js"></script>
  <script src="app.js"></script>
</body>
</html>
== solve app.js
const list = document.getElementById('list');

for (const person of staff) {
  const card = document.createElement('article');
  const name = document.createElement('h2');
  name.textContent = person.name;
  card.append(name);

  for (const time of person.times) {
    const button = document.createElement('button');
    button.textContent = time;
    button.setAttribute('aria-label', `Book ${time} with ${person.name}`);
    card.append(button);
  }

  if (person.times.length === 0) {
    const none = document.createElement('p');
    none.textContent = 'No times this week';
    card.append(none);
  }

  list.append(card);
}
== solve style.css
:root { --colour-action: #1f5fbf; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { max-width: 20rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
h2 { font-size: 20px; margin: 0 0 8px; overflow-wrap: anywhere; }
p { margin: 0; }
button { font: inherit; padding: 8px 14px; margin: 0 8px 8px 0; border: 0; border-radius: 8px; background: var(--colour-action); color: white; }
== wrong style.css | hiding the long name instead of letting it wrap
:root { --colour-action: #1f5fbf; }
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { max-width: 20rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
h2 { font-size: 20px; margin: 0 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
p { margin: 0; }
button { font: inherit; padding: 8px 14px; margin: 0 8px 8px 0; border: 0; border-radius: 8px; background: var(--colour-action); color: white; }
== tests
test('the buttons follow the action token', () => {
  document.documentElement.style.setProperty('--colour-action', 'rgb(10, 120, 30)');
  expect(css('button', 'backgroundColor')).toBe('rgb(10, 120, 30)');
});
test('the long name wraps and stays whole at 320px', async () => {
  await viewport(320);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  const name = $$('h2')[1];
  expect(name.scrollWidth, 'Part of the name is cut off').toBeLessThanOrEqual(name.clientWidth + 1);
  expect(name.getBoundingClientRect().right).toBeLessThanOrEqual($$('article')[1].getBoundingClientRect().right);
});
test('each button says who and when', () => {
  expect(screen.getByRole('button', { name: 'Book 09:00 with Dr Lee' })).toHaveTextContent('09:00');
  expect(screen.getByRole('button', { name: /Book 14:00 with Dr Anant/ })).toBeVisible();
});
test('a full diary says so, and only that card does', () => {
  const cards = $$('article');
  expect(cards[2]).toHaveTextContent('No times this week');
  expect(cards[0]).not.toHaveTextContent('No times');
});
== hint
Two changes are in `style.css`: `var(--colour-action)` for the background, and replace `white-space: nowrap` with something that lets long words break.
== hint
In the loop, set the `aria-label` on each button. After it, check `person.times.length === 0` and append a paragraph.
== why
Each of the four was invisible in the drawing. Cutting the name off would pass a glance and fail the patient, who needs to know whom they're booking.
@end

@open A designer hands over a search box for a library catalogue, drawn once, at rest. Write the states and notes a developer needs.
== model
**At rest:** label "Search the catalogue", visible above the field.
**Typing:** suggestions after 2 characters, at most 8; arrow keys move, Enter chooses, Escape closes and keeps the text.
**Loading:** "Searching" near the results after a short delay.
**Results:** the number found and the words searched for.
**No results:** say so, keep the text, suggest checking the spelling or searching authors.
**Failed:** "Search isn't answering. Try again", with a button.
**Narrow:** field takes the full width, button below if needed.
**Announced:** the result count is in a status region.
**Open:** do suggestions include authors? (Ask the data team.)
== rubric
- Includes no results, loading and failure
- Says what the keyboard does
- Gives a content limit or a number
- Names at least one open question
@end

## Critique

A **critique** is a meeting where people examine a design against its goals so the author can improve it. It isn't approval, and it isn't a vote. The presenter states the goal, the stage and what feedback they want. A **facilitator** keeps it on that. A **recorder** writes down what's said.

A useful comment has three parts: what you **observe**, what it does to the **goal**, and a **question or suggestion**.

@walk text From "I don't like the blue" to something usable
== step
| row Comment: I don't like the blue
This is a preference. The designer can only agree or disagree, and neither helps a patient.
== step
| row Comment: the blue of "Cancel" and "Book" is the same
**Observation.** Ask "what about it?" until you reach something on the screen that others can see.
== step
| row Comment: both look like the main action | patients here want to book, not cancel
**Effect on the goal.** Now there's a reason that doesn't depend on anyone's taste.
== step
| row Comment: both look like the main action | could Cancel be a text link?
| ask: Why end with a question and not an order? :: The designer may know a constraint you don't | Orders are rude | So that nothing has to change
Maybe cancelling is what most visitors to this screen do. A question lets that come out, and the suggestion still gives somewhere to start.
@end

@sort Would the designer know what to do next?
== buckets
Useful
Not yet
== items
1 The date sits under three banners, and people came for the date. Could it go first? | Observation, goal and a question.
2 It feels a bit corporate | Ask what gives that feeling and who it would trouble.
2 Make the logo bigger | An instruction with no problem attached.
1 I expected "Save" to keep me on this page. It left. Is that intended? | Says what happened and asks.
2 Great work, love it | Kind, and there's nothing to act on. Say what works and why.
1 The error colour is the only sign of the mistake, so some people won't see it | A named problem and who it hits.
@end

When you're on the receiving end: thank the person, ask what they mean until you can repeat it back, and write it down. Decide afterwards, not in the room, and then tell people what you changed, what you didn't and why.

@chat Run a critique that drifts
You're facilitating. Noor is presenting a new sign-up form and asked for feedback on **the order of the questions**.
== goal
6
== script
[a] Dev: Honestly the green is horrible.
> Noted. Today Noor wants the question order. I'll put colour on the list for later. -> order (3) You keep the comment without letting it take the meeting.
> I quite like the green. -> colour (-2) Now two preferences are fighting.
[colour] Lina: If we're doing colour, I'd try purple.
> My fault. Let's park colour. What happens to someone filling these in, in this order? -> order (2) You admit it and return to the goal.
> Show of hands: green or purple? -> vote (-2) A vote on taste answers nothing Noor asked.
[order] Lina: I'd move the phone number to the end.
> What would that change for the person signing up? -> why (3) It turns a preference into an effect.
> Noor, just move it. -> vote (-1) A decision in the room, with no reason recorded.
[why] Lina: People distrust being asked for a number first. Some might leave. Noor, is it required?
> Noor, do you know who needs it? -> end_good (2) The question goes to the person who can find out.
> Noor, do you want to defend the current order? -> end_tense (-2) Critique isn't a trial.
[vote] Dev: Fine. Are we done?
END The hour went on taste, and Noor leaves not knowing whether the order works.
[end_tense] Noor: I had reasons! You're all picking on it.
END Noor stops listening, and the real question about the phone number is lost.
[end_good] Noor: I'm not sure anyone does. I'll ask, and test the form with the number last.
END Noor has one clear action, the reason for it, and a list with colour on it for another day.
== debrief
State the goal again when talk drifts, park other points where people can see them, and ask what a change would do for the user.
@end

@chat "I can't build that by Friday"
The developer, Arjun, has two days left. Your design has a drag and drop calendar for choosing a delivery day.
== goal
5
== script
[a] Arjun: The drag and drop calendar isn't happening by Friday.
> It's in the approved design. -> wall (-2) The approval doesn't add days.
> What's the expensive part? -> part (3) You can't trade until you know what costs what.
> OK, drop delivery dates from this release. -> drop (-2) You gave up the user's need along with your widget.
[wall] Arjun: Then it ships late, or broken.
> Sorry. Which part is costing the time? -> part (2) Back to the facts.
> Do your best. -> broke (-3) You've left the cuts to happen at random.
[part] Arjun: Dragging, and making it work by keyboard. A list of days as radio buttons is half a day.
> People need to pick one of the next seven days. The list does that. Let's ship it and see if anyone needs more. -> end_good (3) You kept the need and let the widget go.
> Could you drag but skip the keyboard part? -> broke (-3) That shuts some people out entirely.
[drop] Arjun: Done. Support will get the calls about delivery days.
END The feature people needed is gone, although a half day version existed.
[broke] Arjun: Right.
END Friday's release has a control that some people can't use at all.
[end_good] Arjun: Works for me. I'll show you a build tomorrow.
END A simpler control ships on time, everyone can use it, and you have a plan to check it.
== debrief
Ask what costs the time, restate what the person using it needs, and look for a cheaper way to meet that need. Keep the keyboard and error states: cut ambition first.
@end

## Showing your work later

A **portfolio case study** tells one project as a chain of decisions: the problem, your role (say what others did), the options you considered, the evidence that chose between them, the result, and the limits of what you know. Invented percentages are the fastest way to lose a reader who knows how testing works.

@open Outline a case study for a redesign of a gym's class booking. You did the research and design with one developer, and tested with five members.
== model
**Problem:** members phoned the desk because they couldn't tell whether a class had places.
**Role:** I interviewed, designed and tested. Asha built it and suggested the waiting list.
**Options:** a calendar grid and a day-by-day list. The grid didn't fit a phone with names readable.
**Evidence:** 4 of 5 booked a named class unaided with the list, 2 of 5 with the old page.
**Result:** shipped in May. Desk calls about places haven't been counted yet.
**Limits:** five members, all regular attendees. New members weren't tested.
== rubric
- Says what you did and what others did
- Shows at least one option that was rejected, and why
- Reports counts, not invented percentages
- States what isn't known
@end

@ask
? Doesn't the design tool already give developers all the values?
It gives sizes and colours for what you drew. It can't say what happens with no data, who can press what, or why.
? How long should a spec be?
As long as the undecided things. A familiar button from your design system needs one line. A new flow needs its states written out.
? What if the critique is from my manager and it's just taste?
Ask what outcome they want, and offer to test the two versions. If they still prefer theirs and it harms nobody, it may not be worth the fight.
@end

@card What three parts make a useful critique comment? :: An observation, its effect on the goal, and a question or suggestion.
@card How do you write a design QA bug? :: Where it happens, what was expected and what actually happens.
@card Which content cases should a spec cover for a list? :: None, one, many, the longest item, a missing value, loading and failure.
