---
title: A whole day of interviews
goal: Get through five rounds in a row, score yourself honestly and pick what to practise.
min: 45
v: 2
capstone: yes
---
Brightwater makes the software that community sports halls use to book their courts. Today you're their candidate for a junior to mid job: five rounds, one after another, about 45 minutes in all.

@pic Your day
<svg viewBox="0 0 460 300">
  <rect class="box" x="10" y="10" width="330" height="44" rx="10"/>
  <text x="175" y="38">1. A story about your work</text>
  <text class="soft" x="400" y="38">5 min</text>
  <rect class="main" x="10" y="68" width="330" height="44" rx="10"/>
  <text x="175" y="96">2. A coding problem</text>
  <text class="soft" x="400" y="96">15 min</text>
  <rect class="main" x="10" y="126" width="330" height="44" rx="10"/>
  <text x="175" y="154">3. A small interface</text>
  <text class="soft" x="400" y="154">15 min</text>
  <rect class="box" x="10" y="184" width="330" height="44" rx="10"/>
  <text x="175" y="212">4. A design, aloud</text>
  <text class="soft" x="400" y="212">7 min</text>
  <rect class="box" x="10" y="242" width="330" height="44" rx="10"/>
  <text x="175" y="270">5. Your questions</text>
  <text class="soft" x="400" y="270">3 min</text>
</svg>
== alt
Five rounds in order: a story in 5 minutes, a coding problem in 15, a small interface in 15, a design in 7 and your questions in 3.
@end

Set a timer for each round and stop when it rings. Speak out loud, even alone. What you can't say now you won't say better with someone watching.

@quiz The timer for round 2 rings and two checks still fail. What do you do?
- Keep going until it passes, then start round 3 | The day loses its use as practice. A real round ends on time.
+ Say what's left and how you'd fix it, then move on | Right. It's what you'd do in the room, and it's worth something there.
- Start the whole day again tomorrow with the answers in mind | You'd be practising memory. Finish this one and learn where you are.

@end

## Round 1: a story

Lena leads the team. She opens with: "Tell me about a time you found out that something you'd built was wrong."

Take one minute to choose the story, then two to tell it. Situation, task, action, result, with most of the time on what you did.

@pic What Lena is listening for
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="22" width="126" height="56" rx="10"/>
  <text x="73" y="55">your part</text>
  <rect class="main" x="167" y="22" width="126" height="56" rx="10"/>
  <text x="230" y="55">your actions</text>
  <rect class="box" x="324" y="22" width="126" height="56" rx="10"/>
  <text x="387" y="55">what changed</text>
  <path d="M136 50h31M293 50h31"/>
</svg>
== alt
Three things in a row: your part, your actions and what changed afterwards.
@end

@open Say it aloud first, then write the few lines you said.
== model
"I built the rota page for a climbing wall where I volunteer. A week after launch, two people turned up for one shift. It was my code: the page showed times in the viewer's own time zone, and one volunteer was abroad. I rang both, apologised, fixed the page to show the wall's time and added a test with a second time zone. Now I ask who will use a thing, and from where, before I build it."
== rubric
- One real occasion, told in under two minutes
- Your own part in the fault is said plainly
- Says what you did, step by step, with "I"
- Ends with something that is different now
- Blames nobody
@end

## Round 2: a coding problem

Ravi shares an editor. "A court has a list of bookings for one day. A member wants to play for a while. What's the earliest time it can start?"

Before any code, ask him things. His answers: times are minutes after midnight, the list can be in any order, bookings can overlap when staff override, and one may start as another ends.

@pic One court, one morning
<svg viewBox="0 0 460 140">
  <path d="M20 90h420"/>
  <text class="soft" x="28" y="116">9:00</text>
  <text class="soft" x="160" y="116">10:00</text>
  <text class="soft" x="300" y="116">11:00</text>
  <text class="soft" x="430" y="116">12:00</text>
  <rect class="main" x="20" y="46" width="94" height="36" rx="6"/>
  <text x="67" y="70">taken</text>
  <rect class="main" x="184" y="46" width="164" height="36" rx="6"/>
  <text x="266" y="70">taken</text>
  <rect class="dash" x="114" y="46" width="70" height="36" rx="6"/>
  <text class="soft" x="149" y="70">free</text>
  <text x="230" y="24">Is there room for 30 minutes?</text>
</svg>
== alt
A time line from 9 to 12 with two taken blocks and a half hour gap between them, from about 9:40 to 10:10.
@end

Say your plan, then its cost, then type. You have 15 minutes.

@code js The first free slot
Write `firstFree(bookings, open, close, minutes)`. Each booking is `[start, end]`. Return the earliest time at or after `open` when the court is free for `minutes` in a row, ending by `close`. Return `-1` if there is none. Leave `bookings` as you found it.
== starter
function firstFree(bookings, open, close, minutes) {
  return open;
}
== solution
function firstFree(bookings, open, close, minutes) {
  let free = open;
  for (const [start, end] of bookings.toSorted((a, b) => a[0] - b[0])) {
    if (Math.min(start, close) - free >= minutes) return free;
    free = Math.max(free, end);
  }
  return close - free >= minutes ? free : -1;
}
== tests
check("an empty day starts at opening", firstFree([], 540, 720, 60), 540);
check("a gap that fits", firstFree([[540, 580], [610, 700]], 540, 720, 30), 580);
check("a gap that's too small is skipped", firstFree([[540, 580], [600, 660]], 540, 720, 30), 660);
check("any order", firstFree([[600, 660], [540, 580]], 540, 720, 20), 580);
check("one booking inside another", firstFree([[540, 660], [560, 580]], 540, 720, 30), 660);
check("an exact fit at the end of the day", firstFree([[540, 690]], 540, 720, 30), 690);
check("no room", firstFree([[540, 700]], 540, 720, 30), -1);
check("a booking after closing changes nothing", firstFree([[540, 700], [800, 860]], 540, 720, 60), -1);
const day = [[600, 660], [540, 580]];
firstFree(day, 540, 720, 20);
check("the list is left as it was", day, [[600, 660], [540, 580]]);
== wrong
function firstFree(bookings, open, close, minutes) {
  let free = open;
  for (const [start, end] of bookings) {
    if (start - free >= minutes) return free;
    free = Math.max(free, end);
  }
  return close - free >= minutes ? free : -1;
}
== wrong
function firstFree(bookings, open, close, minutes) {
  let free = open;
  for (const [start, end] of bookings.toSorted((a, b) => a[0] - b[0])) {
    if (start - free >= minutes) return free;
    free = end;
  }
  return close - free >= minutes ? free : -1;
}
== hint
If the bookings were in order of start time, what single number would you need to remember as you walk through them?
== hint
Keep `free`, the earliest moment not yet taken. For each booking, check the gap before it.
== hint
`free` should only move forward: `Math.max(free, end)`. And a gap can't run past `close`.
== why
Sorting costs O(n log n) and the walk O(n). The slow way, trying every minute of the day against every booking, needs no sort and much more work. There are more problems like this under Practice.
@end

## Round 3: a small interface

Aiko opens a React project. "When every court is full, people join a waiting list at the desk. Build that."

@pic The screen she sketches
<svg viewBox="0 0 460 210">
  <rect class="box" x="60" y="8" width="340" height="194" rx="14"/>
  <text class="big start" x="80" y="42">Waiting list</text>
  <rect class="box" x="80" y="58" width="220" height="38" rx="8"/>
  <text class="soft start" x="92" y="82">Name</text>
  <rect class="main" x="310" y="58" width="70" height="38" rx="8"/>
  <text x="345" y="82">Join</text>
  <text class="start" x="92" y="134">Noor Haddad</text>
  <text class="soft" x="345" y="134">Remove</text>
  <path d="M80 150h300"/>
  <text class="start" x="92" y="178">Sam Okafor</text>
  <text class="soft" x="345" y="178">Remove</text>
</svg>
== alt
A card titled Waiting list, with a name box and a Join button, then two names each with a Remove control.
@end

Say your order of work: the simple run first, then the keyboard, then the empty and wrong cases. You have 15 minutes.

@web react The waiting list
Build it in `src/App.jsx`.

- A field labelled `Name` and a button `Join`. Enter works too, and the field empties afterwards.
- Each name is a list item with a button labelled `Remove` and the name, such as `Remove Sam Okafor`.
- With nobody waiting, show `Nobody is waiting yet.`
- A blank name, or one already on the list in any capitals, isn't added. Say why in an element with `role="alert"`.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [people, setPeople] = useState([]);

  return (
    <main>
      <h1>Waiting list</h1>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [people, setPeople] = useState([]);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');

  function join(event) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return setProblem('Type a name first.');
    if (people.some((p) => p.toLowerCase() === clean.toLowerCase())) return setProblem(clean + ' is already waiting.');
    setPeople([...people, clean]);
    setName('');
    setProblem('');
  }

  return (
    <main>
      <h1>Waiting list</h1>
      <form onSubmit={join}>
        <label>
          Name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Join</button>
      </form>
      {problem && <p role="alert">{problem}</p>}
      {people.length === 0 ? (
        <p>Nobody is waiting yet.</p>
      ) : (
        <ol>
          {people.map((p) => (
            <li key={p}>
              {p} <button aria-label={'Remove ' + p} onClick={() => setPeople(people.filter((q) => q !== p))}>Remove</button>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
== wrong src/App.jsx | accepting the same person twice
import { useState } from 'react';

export default function App() {
  const [people, setPeople] = useState([]);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');

  function join(event) {
    event.preventDefault();
    if (!name.trim()) return setProblem('Type a name first.');
    setPeople([...people, name.trim()]);
    setName('');
    setProblem('');
  }

  return (
    <main>
      <h1>Waiting list</h1>
      <form onSubmit={join}>
        <label>
          Name <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button>Join</button>
      </form>
      {problem && <p role="alert">{problem}</p>}
      {people.length === 0 ? (
        <p>Nobody is waiting yet.</p>
      ) : (
        <ol>
          {people.map((p, i) => (
            <li key={i}>
              {p} <button aria-label={'Remove ' + p} onClick={() => setPeople(people.filter((q) => q !== p))}>Remove</button>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
== tests
const join = async (who) => {
  await user.clear(screen.getByRole('textbox', { name: 'Name' }));
  if (who) await user.type(screen.getByRole('textbox', { name: 'Name' }), who);
  await user.click(screen.getByRole('button', { name: 'Join' }));
};
test('an empty list says so', () => {
  expect(screen.getByText('Nobody is waiting yet.')).toBeVisible();
});
test('Join adds a name and empties the field', async () => {
  await join('Noor Haddad');
  expect(screen.getByRole('listitem')).toHaveTextContent('Noor Haddad');
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('');
  expect(screen.queryByText('Nobody is waiting yet.')).toBeNull();
});
test('Enter works as well as the button', async () => {
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Sam Okafor{Enter}');
  expect(screen.getByRole('listitem')).toHaveTextContent('Sam Okafor');
});
test('Remove takes out that person only', async () => {
  await join('Noor Haddad');
  await join('Sam Okafor');
  await user.click(screen.getByRole('button', { name: 'Remove Noor Haddad' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('listitem')).toHaveTextContent('Sam Okafor');
});
test('a blank name is refused, with a reason', async () => {
  await join('   ');
  expect(screen.queryByRole('listitem')).toBeNull();
  expect(screen.getByRole('alert')).toBeVisible();
});
test('the same person cannot join twice', async () => {
  await join('Sam Okafor');
  await join('sam okafor');
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByRole('alert')).toBeVisible();
});
== hint
Put the field and button in a `<form>`. Then Enter and the button both run `onSubmit`, and `event.preventDefault()` stops the page reloading.
== hint
Three pieces of state: the list, what's typed and the problem to show.
== hint
To spot a repeat, compare `toLowerCase()` of both names with `people.some(...)`.
== why
A form gives you the keyboard for free. Then say what you skipped: two people with the same name, keeping the list after a reload, and several desks at once.
@end

## Round 4: a design, aloud

Lena is back. "Each hall wants a screen by the door showing tonight's courts: who's on, what's free. Bookings change during the evening. How would you build the front end?"

@pic A way through it, in order
<svg viewBox="0 0 460 250">
  <rect class="main" x="80" y="8" width="300" height="36" rx="8"/>
  <text x="230" y="31">what it must do, for whom</text>
  <rect class="box" x="80" y="58" width="300" height="36" rx="8"/>
  <text x="230" y="81">pieces of the screen</text>
  <rect class="box" x="80" y="108" width="300" height="36" rx="8"/>
  <text x="230" y="131">data and where it lives</text>
  <rect class="box" x="80" y="158" width="300" height="36" rx="8"/>
  <text x="230" y="181">how it stays up to date</text>
  <rect class="box" x="80" y="208" width="300" height="36" rx="8"/>
  <text x="230" y="231">when things go wrong</text>
  <path d="M230 44v14M230 94v14M230 144v14M230 194v14"/>
</svg>
== alt
Five steps from top to bottom: what it must do and for whom, pieces of the screen, data and where it lives, how it stays up to date, and what happens when things go wrong.
@end

Start with two or three questions of your own. Then talk for five minutes and write your notes.

@open Your design notes, under the five headings in the picture.
== model
It's read only, seen from a few metres away by members coming in. It must be right within about a minute and survive a bad connection.
Pieces: a header with the time, one column per court, each with "now" and "next". State: the list of tonight's bookings, fetched once. "Now" and "free" are worked out from that list and the clock, so they aren't stored twice. Data: GET /halls/7/bookings?date=today gives id, court, start, end and a first name only, since the screen is public.
Updates: ask again every 30 seconds. It's one screen per hall, so that's cheap. If they need it faster, the server can push changes.
Failure: keep showing the last list, with "last updated 19:42". Start with "loading", and say "no bookings tonight" when the list is empty. Big text, and free is written as a word as well as shown by colour.
== rubric
- Asks or states who reads the screen and how fresh it must be
- Names the pieces and one place where the data lives
- Chooses a way to update and says what would change that choice
- Says what the screen shows offline, loading and empty
- Notices that a public screen shouldn't show everything about a member
@end

## Round 5: your questions, then the score

"What would you like to ask us?" You have three minutes. Choose questions whose answers could change whether you'd take the job.

@sort Which would you spend the three minutes on?
== buckets
Ask now
Ask later
Skip
== items
1 "What did your last new developer work on in the first month?" | A real event that shows how people start.
1 "When a release breaks booking on a Saturday, what happens?" | It shows how they treat mistakes and weekends.
2 "How many days of holiday are there?" | It matters, and it's in the written offer. The recruiter can tell you.
3 "What does Brightwater do?" | It's on their front page, and asking shows you didn't look.
1 "What would make you glad you'd hired me, six months in?" | You learn what the job is judged on.
== why
Interviewers know the work. Recruiters and offer letters know the terms.
@end

### Score the day

Go through your answers again and tick only what you did without help, inside the time. A tick you'd argue for is not a tick.

@pic From ticks to a plan
<svg viewBox="0 0 460 90">
  <rect class="box" x="10" y="20" width="120" height="50" rx="10"/>
  <text x="70" y="50">tick</text>
  <rect class="box" x="170" y="20" width="120" height="50" rx="10"/>
  <text x="230" y="50">lowest round</text>
  <rect class="main" x="330" y="20" width="120" height="50" rx="10"/>
  <text x="390" y="50">one drill</text>
  <path d="M130 45h40M290 45h40"/>
</svg>
== alt
Ticks show the lowest scoring round, which gives one thing to practise.
@end

@demo html Your scorecard
Tick what was true. The box at the bottom names what to practise first.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Scorecard</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <form>
      <fieldset data-next="Tell two stories a day, aloud, against a clock.">
        <legend>Story</legend>
        <label><input type="checkbox"> Under two minutes</label>
        <label><input type="checkbox"> Mostly what I did</label>
        <label><input type="checkbox"> Said what changed</label>
      </fieldset>
      <fieldset data-next="One problem every two days, saying the plan before typing.">
        <legend>Coding</legend>
        <label><input type="checkbox"> Asked before coding</label>
        <label><input type="checkbox"> All checks passed</label>
        <label><input type="checkbox"> Said the cost</label>
      </fieldset>
      <fieldset data-next="Build one small widget a week, keyboard and empty state included.">
        <legend>Interface</legend>
        <label><input type="checkbox"> Said my order of work</label>
        <label><input type="checkbox"> All checks passed</label>
        <label><input type="checkbox"> Said what I skipped</label>
      </fieldset>
      <fieldset data-next="Design one screen you use, aloud, under the five headings.">
        <legend>Design</legend>
        <label><input type="checkbox"> Asked about needs first</label>
        <label><input type="checkbox"> Covered failure</label>
        <label><input type="checkbox"> Gave reasons for choices</label>
      </fieldset>
      <fieldset data-next="Write four questions that ask for something that happened.">
        <legend>Questions</legend>
        <label><input type="checkbox"> Had them ready</label>
        <label><input type="checkbox"> Asked about real events</label>
        <label><input type="checkbox"> Followed up once</label>
      </fieldset>
    </form>
    <p role="status"></p>
  </body>
</html>
== file script.js
const rounds = [...document.querySelectorAll("fieldset")];
const status = document.querySelector("p");
const ticks = (round) => round.querySelectorAll(":checked").length;

function show() {
  const lowest = rounds.toSorted((a, b) => ticks(a) - ticks(b))[0];
  const total = rounds.reduce((sum, round) => sum + ticks(round), 0);
  status.textContent = total === 15
    ? "15 of 15. Run the day again with new stories and problems."
    : total + " of 15. First, " + lowest.querySelector("legend").textContent + ": " + lowest.dataset.next;
}

document.addEventListener("change", show);
show();
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 20px 16px; color: #10283b; background-color: #eef5f8; }
form, p { max-width: 22rem; margin: 0 auto 12px; }
fieldset { margin: 0 0 12px; padding: 8px 14px 12px; background-color: white; border: 1px solid #cddde5; border-radius: 12px; }
legend { font-weight: 700; }
label { display: flex; gap: 10px; align-items: center; padding: 6px 0; }
p { padding: 14px; font-weight: 700; color: white; background-color: #0e5a78; border-radius: 12px; }
== tests
test('it names the weakest round', async () => {
  expect($('p').textContent).toContain('0 of 15');
  for (const box of $$('fieldset:first-of-type input')) await user.click(box);
  expect($('p').textContent).toContain('3 of 15');
  expect($('p').textContent).toContain('Coding');
});
== why
Practise one thing at a time, the lowest first. When two rounds tie, take the one higher up the card. The story and the code usually come early, and you have to pass them to reach the rest.
@end

@ask
? I did badly in most rounds. Am I ready to apply?
Apply to a few places while you practise. Real rounds show what practice alone can't, and waiting to feel ready has no end. Keep the ones you care most about for a little later.
? Is a real day like this?
Often it's spread over days or weeks, with different rounds, and each company has its own. The recruiter can tell you which.
@end

@card After a practice round, what counts as a tick? :: What you did without help and inside the time.
@card What do you practise first after a mock day? :: The lowest scoring round, with one small drill.
