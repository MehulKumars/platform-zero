---
title: "Terminus: redesign a clinic"
goal: Take a failing booking site from research findings to a redrawn page, a working time picker and form, and a plan to prove it.
min: 45
needs: ux/testing, ux/for-everyone, ux/design-systems, ux/handoff-critique
capstone: yes
---
Marigold Family Clinic's receptionists spend the first hour of every day on the phone to people who tried to book online and couldn't. You watched five patients try, and have a week of the site's numbers. There's time to fix only some of it properly.

@rule The order to work in
1. **Problem**: who's failing, at what, and what it costs.
2. **Rank**: blockers, then confusion, then polish.
3. **Flow**: the steps, including what happens when one fails.
4. **Layout**: what each screen is for, and what's seen first.
5. **States**: empty, wrong, waiting, done.
6. **Words**: the user's, with every control named.
7. **Checks**: keyboard, 320 px, screen reader names.
8. **Measure**: the number that would show it worked.
@end

@walk text One finding, all the way through
== step
| row Finding: 4 of 5 couldn't tell whether the booking went through
It starts as something you saw, with a count.
== step
| row Change: a confirmation naming the date and time, in place of the form
The design change answers that exact failure. A green tick alone wouldn't say what was booked.
== step
| row Check: the form is gone | the message has the time | a screen reader announces it
Before testing with people, check that it does what you meant, including for someone who can't see it appear.
== step
| row Measure: phone calls asking "did it book?" | 5 new patients asked "what happens now?"
| ask: Which would NOT show that this finding is fixed? :: More visits to the home page | Fewer calls asking whether a booking exists | All five testers can say when their appointment is
Visits can rise for any reason, a flu season for one. Pick a number that moves only if the problem does.
@end

## Rank what you found

@sort Sort the findings from your five sessions.
== buckets
Stops people: fix first
Slows or confuses: fix this round
Polish: later
== items
1 4 of 5 couldn't tell whether their booking had gone through, and one phoned to check | The job may or may not be done, and people turn up without appointments.
1 A patient who uses only the keyboard couldn't choose a time at all | A whole group is shut out, however few were in your sample.
1 After one mistake, the whole form empties | Two people gave up and phoned.
2 Appointment types are labelled "GP-R" and "NUR-V" | Three guessed wrong. They finished, with the wrong visit.
2 The form asks for fax number and marital status | Extra work and a reason to distrust, though people got through.
2 A large building photo delays everything by 6 seconds on a weak signal | Slow for everyone on a phone, but the page does arrive.
3 The logo sits slightly left of centre on phones | Nobody noticed.
3 One patient would like a darker blue | A preference, from one person.
== why
The first group is where a booking fails or can't be trusted. Start there, then take the confusing labels, which are cheap to fix.
@end

## Redraw the first screen

@studio Redraw step 1: choose a visit
Today the page opens with a welcome, a photo and two codes. Draw the first step of booking: the clinic's name linking home, a heading that says what this page is for, "Step 1 of 3", a list of at least three visit types as links in plain words (give each its own address, such as `/doctor`), and a phone number for urgent cases **above** that list.
== start
header
  text "MFC" weight=bold
main
  image alt="" ratio=wide
  heading "Welcome to Marigold Family Clinic" level=1
  text "We are committed to delivering excellence in patient-centred care for every member of our community."
  link "GP-R" to=/gp
  link "NUR-V" to=/nurse
== solution
header
  link "Marigold Family Clinic" to=/
main width=read
  text "Step 1 of 3" tone=quiet
  heading "Book an appointment" level=1
  text "Very unwell today? Don't book online. Phone 020 7946 0123." weight=bold
  list
    link "See a doctor, 15 minutes" to=/doctor
    link "See a nurse, 15 minutes" to=/nurse
    link "Vaccination, 10 minutes" to=/vaccine
== tests
test('the clinic is named and links home', () => {
  const home = $$('header a').find((a) => a.getAttribute('href') === '/');
  expect(home, 'No home link in the header').toBeTruthy();
  expect(home).toHaveTextContent(/marigold/i);
});
test('the heading says what the page is for, and where you are in booking', () => {
  expect($$('h1')).toHaveLength(1);
  expect($('h1')).toHaveTextContent(/book|appointment|visit/i);
  expect($('main')).toHaveTextContent(/step 1 of 3/i);
});
test('at least three visit types, in a list, in plain words', () => {
  const links = $$('main ul a');
  expect(links.length).toBeGreaterThanOrEqual(3);
  for (const a of links) {
    expect(a.textContent).not.toMatch(/GP-R|NUR-V|click here/i);
    expect(a.getAttribute('href')).not.toBe('#');
  }
});
test('the urgent phone number comes before the list', () => {
  const number = [...$$('main p, main a')].find((p) => /\d[\d\s()-]{7,}\d/.test(p.textContent));
  const list = $('main ul');
  expect(number, 'No phone number in the page text').toBeTruthy();
  expect(Boolean(list && number.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING), 'The number should be above the list').toBe(true);
});
test('nothing heavy stands in the way', () => {
  expect($$('img')).toHaveLength(0);
});
== hint
Delete the photo, the slogan and the loose links. Add a **List** and drop each visit **Link** inside it.
== hint
Above the list, add a **Text** with a phone number such as 020 7946 0123, and another saying "Step 1 of 3".
== why
Someone very unwell needs to know in two seconds that this is the wrong place for them. Everyone else needs three clear choices. A real clinic would also say when to call the emergency number instead.
@end

## Fix the time picker and the form

@web html Build step 2: choose a time
One patient couldn't choose a time by keyboard at all. In `#times`, replace the clickable `div`s with **radio buttons** inside a `fieldset` whose `legend` says the day. Keep all four times. The taken one (10:00) stays listed, is `disabled` and says "taken". Each label is at least 44 px tall. **Continue** with nothing chosen writes a message in `#error`. With a time chosen it writes `Tuesday 12 January at 10:20` (with that time) in `#chosen`. It must fit 320 px.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p>Step 2 of 3</p>
    <h1>Choose a time</h1>
    <form novalidate>
      <div id="times">
        <b>Tuesday 12 January</b>
        <div class="slot">09:40</div>
        <div class="slot off">10:00</div>
        <div class="slot">10:20</div>
        <div class="slot">11:00</div>
      </div>
      <p id="error" role="alert"></p>
      <button>Continue</button>
    </form>
    <p id="chosen" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { width: 420px; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend { font-weight: 700; margin-bottom: 8px; }
.slot { border: 1px solid #7b8794; border-radius: 8px; padding: 2px 8px; margin-bottom: 8px; cursor: pointer; }
.off { color: #556070; background: #eef0f3; }
.picked { border: 3px solid #1f5fbf; }
#error { color: #ac312c; }
button { font: inherit; padding: 12px 20px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== file app.js
document.getElementById('times').addEventListener('click', (event) => {
  if (!event.target.classList.contains('slot')) return;
  event.target.classList.add('picked');
});

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
});
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p>Step 2 of 3</p>
    <h1>Choose a time</h1>
    <form novalidate>
      <fieldset id="times">
        <legend>Tuesday 12 January</legend>
        <label class="slot"><input type="radio" name="time" value="09:40"> 09:40</label>
        <label class="slot off"><input type="radio" name="time" value="10:00" disabled> 10:00, taken</label>
        <label class="slot"><input type="radio" name="time" value="10:20"> 10:20</label>
        <label class="slot"><input type="radio" name="time" value="11:00"> 11:00</label>
      </fieldset>
      <p id="error" role="alert"></p>
      <button>Continue</button>
    </form>
    <p id="chosen" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { max-width: 420px; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend { font-weight: 700; margin-bottom: 8px; }
.slot { display: flex; align-items: center; gap: 10px; min-height: 44px; border: 1px solid #7b8794; border-radius: 8px; padding: 2px 8px; margin-bottom: 8px; cursor: pointer; }
.off { color: #556070; background: #eef0f3; cursor: default; }
#error { color: #ac312c; }
button { font: inherit; padding: 12px 20px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== solve app.js
document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const picked = document.querySelector('input[name="time"]:checked');
  document.getElementById('error').textContent = picked ? '' : 'Choose a time to continue';
  document.getElementById('chosen').textContent = picked ? `Tuesday 12 January at ${picked.value}` : '';
});
== wrong index.html | giving each radio its own name, so several can be chosen at once
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p>Step 2 of 3</p>
    <h1>Choose a time</h1>
    <form novalidate>
      <fieldset id="times">
        <legend>Tuesday 12 January</legend>
        <label class="slot"><input type="radio" name="a" value="09:40"> 09:40</label>
        <label class="slot off"><input type="radio" name="b" value="10:00" disabled> 10:00, taken</label>
        <label class="slot"><input type="radio" name="c" value="10:20"> 10:20</label>
        <label class="slot"><input type="radio" name="d" value="11:00"> 11:00</label>
      </fieldset>
      <p id="error" role="alert"></p>
      <button>Continue</button>
    </form>
    <p id="chosen" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== also app.js
document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const picked = document.querySelector('input[type="radio"]:checked');
  document.getElementById('error').textContent = picked ? '' : 'Choose a time to continue';
  document.getElementById('chosen').textContent = picked ? `Tuesday 12 January at ${picked.value}` : '';
});
== tests
const radio = (time) => screen.getByRole('radio', { name: new RegExp(time) });
const go = () => user.click(screen.getByRole('button', { name: /continue/i }));
test('the four times are radio buttons in a group named after the day', () => {
  expect(screen.getAllByRole('radio')).toHaveLength(4);
  expect(screen.getByRole('group', { name: /12 January/ })).toBeInTheDocument();
});
test('the taken time cannot be chosen and says why', () => {
  expect(radio('10:00')).toBeDisabled();
  expect(radio('10:00')).toHaveAccessibleName(/taken/i);
});
test('only one time is chosen at once', async () => {
  await user.click(radio('09:40'));
  await user.click(radio('11:00'));
  expect(radio('11:00')).toBeChecked();
  expect(radio('09:40')).not.toBeChecked();
});
test('Continue with nothing chosen explains what to do', async () => {
  await go();
  expect($('#error')).toHaveTextContent(/time/i);
});
test('a time can be chosen and confirmed with the keyboard alone', async () => {
  await user.tab();
  await user.keyboard(' ');
  expect(radio('09:40')).toBeChecked();
  await user.tab();
  await user.keyboard('{Enter}');
  expect($('#chosen')).toHaveTextContent('Tuesday 12 January at 09:40');
  expect($('#error').textContent.trim()).toBe('');
});
test('it fits 320px and each time is tall enough to tap', async () => {
  await viewport(320);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  for (const input of $$('input[type="radio"]')) {
    expect(input.labels[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  }
});
== hint
Each time becomes `<label class="slot"><input type="radio" name="time" value="09:40"> 09:40</label>`. The shared `name` is what makes them one group.
== hint
In the submit handler, `document.querySelector('input[name="time"]:checked')` gives the chosen radio, or `null`.
== hint
For the phone, use `max-width` for `main`. For the height, give `.slot` a `min-height` and `display: flex`.
== why
Radio buttons already give you one choice at a time, arrow keys between the options, one Tab stop for the group, and a state a screen reader reads out. The `div`s had none of it.
@end

@web html Make step 3 trustworthy
The patient has chosen Tuesday 12 January at 10:20. Keep only **name** (`id="name"`), **date of birth** (`id="dob"`, hint "For example, 3 4 1990") and **phone** (`id="phone"`), all with visible labels. On a bad submit: show each message in the field's `-error` paragraph, keep what was typed, and fill `#summary` with a link to each problem and move focus there. A phone number needs at least 10 digits. On success, hide the form and write a clear confirmation with the date and time in `#done`.
== file app.js
const form = document.querySelector('form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const empty = [...form.querySelectorAll('input')].some((input) => input.value.trim() === '');
  if (empty) {
    form.reset();
    document.getElementById('done').textContent = 'Error: invalid input';
    return;
  }
  document.getElementById('done').textContent = 'OK';
});
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p>Step 3 of 3 · Tuesday 12 January, 10:20</p>
    <h1>Your details</h1>
    <div id="summary" tabindex="-1" hidden></div>
    <form novalidate>
      <input id="name" placeholder="Name">
      <input id="dob" placeholder="DOB">
      <input id="phone" placeholder="Phone">
      <input id="fax" placeholder="Fax">
      <input id="marital" placeholder="Marital status">
      <button>Submit</button>
    </form>
    <p id="done" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
main { max-width: 24rem; }
form { display: grid; gap: 4px; }
form[hidden] { display: none; }
input { font: inherit; padding: 10px; border: 1px solid #7b8794; border-radius: 6px; margin-bottom: 4px; }
input[aria-invalid="true"] { border: 2px solid #ac312c; }
label { margin-top: 8px; }
small { color: #556070; }
.error { color: #ac312c; margin: 0; }
#summary { border: 2px solid #ac312c; border-radius: 8px; padding: 0 16px; }
#done { font-weight: 700; }
button { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; margin-top: 12px; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p>Step 3 of 3 · Tuesday 12 January, 10:20</p>
    <h1>Your details</h1>
    <div id="summary" tabindex="-1" hidden></div>
    <form novalidate>
      <label for="name">Full name</label>
      <input id="name" autocomplete="name" aria-describedby="name-error">
      <p class="error" id="name-error"></p>
      <label for="dob">Date of birth</label>
      <small id="dob-hint">For example, 3 4 1990</small>
      <input id="dob" autocomplete="bday" aria-describedby="dob-hint dob-error">
      <p class="error" id="dob-error"></p>
      <label for="phone">Mobile number</label>
      <input id="phone" type="tel" autocomplete="tel" aria-describedby="phone-error">
      <p class="error" id="phone-error"></p>
      <button>Confirm booking</button>
    </form>
    <p id="done" role="status"></p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== solve app.js
const form = document.querySelector('form');
const summary = document.getElementById('summary');
const rules = {
  name: (v) => (v ? '' : 'Enter your full name'),
  dob: (v) => (v ? '' : 'Enter your date of birth'),
  phone: (v) => {
    if (!v) return 'Enter your mobile number';
    return v.replace(/\D/g, '').length < 10 ? 'Enter a number with at least 10 digits' : '';
  },
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const problems = [];
  for (const [id, rule] of Object.entries(rules)) {
    const input = document.getElementById(id);
    const message = rule(input.value.trim());
    document.getElementById(id + '-error').textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) problems.push(`<li><a href="#${id}">${message}</a></li>`);
  }
  summary.hidden = problems.length === 0;
  if (problems.length) {
    summary.innerHTML = `<h2>Check your details</h2><ul>${problems.join('')}</ul>`;
    summary.focus();
    return;
  }
  form.hidden = true;
  document.getElementById('done').textContent = 'Booked for Tuesday 12 January at 10:20. Phone us if you need to change it.';
});
== wrong app.js | checking the fields but emptying the form after a mistake
const form = document.querySelector('form');
const summary = document.getElementById('summary');
const rules = {
  name: (v) => (v ? '' : 'Enter your full name'),
  dob: (v) => (v ? '' : 'Enter your date of birth'),
  phone: (v) => (v.replace(/\D/g, '').length < 10 ? 'Enter a number with at least 10 digits' : ''),
};
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const problems = [];
  for (const [id, rule] of Object.entries(rules)) {
    const input = document.getElementById(id);
    const message = rule(input.value.trim());
    document.getElementById(id + '-error').textContent = message;
    if (message) problems.push(`<li><a href="#${id}">${message}</a></li>`);
  }
  summary.hidden = problems.length === 0;
  if (problems.length) {
    summary.innerHTML = `<h2>Check your details</h2><ul>${problems.join('')}</ul>`;
    summary.focus();
    form.reset();
    return;
  }
  form.hidden = true;
  document.getElementById('done').textContent = 'Booked for Tuesday 12 January at 10:20.';
});
== tests
const press = () => user.click($('form button'));
const fill = async (name, dob, phone) => {
  if (name) await user.type($('#name'), name);
  if (dob) {
    if ($('#dob').type === 'date') fireEvent.change($('#dob'), { target: { value: '1990-04-03' } });
    else await user.type($('#dob'), dob);
  }
  if (phone) await user.type($('#phone'), phone);
};
const said = (id) => $('#' + id + '-error')?.textContent.trim() ?? '';
test('only three questions, each with a visible label', () => {
  const inputs = $$('form input');
  expect(inputs.map((i) => i.id)).toEqual(['name', 'dob', 'phone']);
  for (const i of inputs) expect(i.labels.length, `${i.id} has no label`).toBeGreaterThan(0);
});
test('the phone brings up a phone keypad and can be filled in for you', () => {
  expect($('#phone')).toHaveAttribute('type', 'tel');
  expect($('#phone').getAttribute('autocomplete')).toMatch(/^tel/);
});
test('an empty form gets a message per field and a summary with focus', async () => {
  await press();
  for (const id of ['name', 'dob', 'phone']) expect(said(id).split(/\s+/).length, `${id} needs a helpful message`).toBeGreaterThanOrEqual(3);
  expect($('#summary')).toBeVisible();
  expect($('#summary')).toHaveFocus();
  expect($$('#summary a').map((a) => a.getAttribute('href'))).toEqual(['#name', '#dob', '#phone']);
});
test('a short phone number is explained and nothing typed is lost', async () => {
  await fill('Sam Okoro', '3 4 1990', '12345');
  await press();
  expect(said('phone')).toMatch(/10|ten|digits|number/i);
  expect(said('name')).toBe('');
  expect($('#name')).toHaveValue('Sam Okoro');
  expect($('#phone')).toHaveValue('12345');
});
test('a good form ends with an unmistakable confirmation', async () => {
  await fill('Sam Okoro', '3 4 1990', '07700 900123');
  await press();
  expect($('#done')).toHaveTextContent(/booked|confirmed/i);
  expect($('#done')).toHaveTextContent('10:20');
  expect($('#done')).toHaveTextContent(/12 Jan/i);
  expect($('form')).not.toBeVisible();
});
== hint
Delete the fax and marital status inputs. Give each of the others a `label`, and after it a `<p class="error" id="name-error">`.
== hint
Loop over the three fields, collect the messages, then either fill `#summary` and call `summary.focus()`, or hide the form. Don't call `form.reset()`.
== why
You've fixed two of the three worst findings here. The third, a time picker that works by keyboard, is mostly a matter of using real radio buttons or buttons for the times.
@end

## Defend it, then prove it

@chat Review with the practice manager
Mr Adeyemi runs the clinic and likes the old site. Hold what matters and give way where it costs patients nothing.
== goal
7
== script
[a] Adeyemi: Where's our photo of the building? We paid a photographer for that.
> It delayed the page by six seconds on a phone. Could it go on the "Find us" page, smaller, where people want to recognise the door? -> marital (3) Evidence, and a good home for what he values.
> Photos are bad design. -> photo_no (-1) Not true, and it dismisses him.
> Sure, I'll put it back at the top. -> photo_yes (-2) The delay returns for every patient.
[photo_no] Adeyemi: Bad design? Our patients like to see the place.
> That came out wrong. At the top it costs six seconds on a phone. On "Find us" it helps them arrive. -> marital (2) You withdrew the slogan and gave the reason.
> Trust me, I'm the designer. -> stuck (-2) A title isn't evidence.
[photo_yes] Adeyemi: Good. That was painless.
> Before I do: on a phone it held the booking back six seconds. Let's put it on "Find us". -> marital (1) Better said late than not at all.
> Next item. -> marital (-1) You gave away the patients' time without mentioning it.
[marital] Adeyemi: And marital status? We've always asked.
> Who uses the answer, and what happens if it's blank? -> used (3) The question that decides every field.
> It's intrusive. It's gone. -> stuck (-1) Maybe someone needs it. You haven't asked.
[used] Adeyemi: ...I don't think anyone does. It was on the paper form.
> Then let's leave it off. If a nurse needs it, they can ask in the room. -> popup (2) Settled, with a fallback.
> We'll keep it, optional. -> popup (0) If nobody uses it, it's still work and a doubt for every patient.
[popup] Adeyemi: Last thing. Add a pop-up on arrival: "Book now!"
> They're already there to book, and it would cover the urgent phone number. Can I show you five patients using the new page first? -> end_good (3) You name the harm and offer proof.
> No. Pop-ups are annoying. -> end_flat (-2) An opinion against his opinion.
[stuck] Adeyemi: I think we'll keep the old site a while longer.
END The receptionists will be on the phone again tomorrow.
[end_good] Adeyemi: All right. Test it, and show me how many finish.
END He's agreed to judge the design by whether patients can book. That will outlast this meeting.
[end_flat] Adeyemi: Well, I like them. Put it in.
END The page ships with a pop-up over the urgent number. Test it anyway and bring him what you see.
== debrief
For each choice, say what you saw, what it costs patients and what you propose. Ask who uses a field before cutting it, and agree how you'll know the redesign worked: more bookings finished, fewer phone calls.
@end

@open Write the plan that will show whether the redesign worked: who you'll test, two tasks with their success rules, and the numbers you'll compare before and after.
== model
**Test:** five patients who book for themselves or a child, including one who uses only a keyboard or a screen reader and one on an older phone. Moderated, thinking aloud.
**Task 1:** "You've had a cough for two weeks. Get seen next week." Success: a doctor's time is booked and they can say when it is, without help.
**Task 2:** "Your child is due a vaccination." Success: the right visit type is chosen first time.
**Before and after:** bookings finished out of bookings started, and calls about online booking per week, counted by reception over the same number of weeks.
**Caveat:** flu season changes demand, so note it beside the numbers. Five people find problems and can't prove a percentage.
== rubric
- Tasks use the patient's words and state success in advance
- Includes someone who relies on a keyboard or screen reader
- Names a before and after number that's tied to the findings
- Says what the numbers can't show
@end

@ask
? Which fix would you ship first if you only had one day?
The confirmation. It's the most common blocker in the five sessions and the smallest change. The keyboard time picker comes right after, since without it some people can't book at all.
? What comes after these?
A text message confirmation, then reading every error and label with the receptionists. They hear every day what patients misunderstand.
@end

@card What decides whether a form field stays? :: Who uses the answer and what breaks without it.
@card How do you defend a design choice? :: Say what you observed, what it costs the user and what you propose.
@card How do you know a fix worked? :: Compare a number that moves only if the problem does, and test the same task again.
