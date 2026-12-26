---
title: Forms people finish
goal: Build short, labelled, one column forms that accept how people type and explain errors.
min: 20
v: 2
needs: ux/states
---
A café takes table bookings on a phone. Every **field**, each box to fill in, is work for a guest, and some cost doubt too. "Why do they want my date of birth?" is where people stop.

@see html The same booking, asked two ways
<section><h2>Before</h2><ul><li>Title</li><li>Full name</li><li>Home address</li><li>Date of birth</li><li>Phone</li><li>How did you hear of us?</li><li>Time</li><li>Guests</li></ul></section>
<section><h2>After</h2><ul><li>Guests</li><li>Time</li><li>Name</li><li>Phone</li></ul></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-start; }
section { flex: 1 1 10rem; }
h2 { margin: 0 0 6px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0; padding: 0; }
li { border: 1px solid #7b8794; border-radius: 6px; padding: 6px 10px; margin-bottom: 6px; font-size: 14px; }
@end

@sort A café takes table bookings for tonight. What should the form ask?
== buckets
Ask now
Ask later, or never
== items
1 How many people | The café can't pick a table without it.
1 What time | The core of a booking.
1 A name and a phone number | Someone to greet, and a way to say the kitchen is closing early.
2 Home address | Nothing is being delivered.
2 Date of birth | A birthday offer isn't why they came.
2 "How did you hear about us?" | Useful to the café, work for the guest. Ask after the booking is made, and make it optional.
== why
Every field needs someone who uses the answer. If you can't name them, or nothing breaks without it, cut the field.
@end

## Ask for less

The best box is one that isn't there. Before you design any box, ask who uses the answer.

@rule Does this field stay?
Keep a box only if all three are true:

1. You use the answer to do what the person came for, or a law makes you ask.
2. You can't find the answer yourself, from their account or an earlier step.
3. You need it now, not after they've booked.

If it's useful to some people and needed by none, it can stay, marked "(optional)".
@end

Watch the rule work on a real form. The person at the front desk knows who reads each answer, so ask them.

@walk text A dentist's booking form, from 12 fields to 5
The practice's old form asks: title, first name, last name, date of birth, home address, email, email again, phone, preferred day, reason for visit, insurer, and how they heard of the practice.
== step
| fields = 12
Start by writing, beside each field, who uses the answer and when. Do this with the person at the desk, who knows.
== step
| fields = 9
| cut = title, email again, heard of us
Nobody uses the title. Typing an email twice mostly gets the same typo pasted twice. "Heard of us" serves marketing, so it moves to after the booking.
== step
| fields = 7
| later = address, insurer
| ask: Where should the address and insurer go? :: to the first visit, or after booking | to the top of the form | into optional fields that stay
They're needed for treatment and billing, not for holding a time. An optional field still has to be read and decided about.
== step
| fields = 6
| merged = first name + last name -> full name
One "Full name" box fits people with one name or with four.
== step
| fields = 5
| kept = full name, date of birth, phone, preferred day, reason
Email goes, because this practice confirms by text. Date of birth **stays**: the desk uses it to find the right patient record. The test is who uses it, not how personal it feels, so say why next to the field.
@end

## One column, labels that stay

Put fields in **one column**, so there's only one way through. In tests by Baymard, a research firm, forms with several columns led to skipped and misread fields.

Every field needs a **label** that stays visible above the box. A **placeholder**, the grey words inside a box, vanishes on the first keystroke.

@see html Type a letter and only one still says what it asks
<section><h2>Placeholder only</h2><a class="box grey">Town</a><a class="box">Le</a></section>
<section><h2>Label above</h2><h1>Town</h1><a class="box">Le</a></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: flex; flex-wrap: wrap; gap: 14px; }
section { flex: 1 1 10rem; }
h2 { margin: 0 0 8px; font-size: 13px; color: #556070; }
h1 { margin: 0 0 4px; font-size: 14px; }
.box { display: block; border: 1px solid #7b8794; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; }
.grey { color: #8a93a0; }
@end

@word ~field, fields :: One box on a form, together with its label.
@word ~label, labels :: The words that say what a form box is for, shown outside the box and always visible.
@word ~placeholder, placeholders :: Grey text inside an empty box. It disappears as soon as someone types.

A short hint goes under the label, where it's read before typing. Let the width of a box suggest the length of the answer: narrow for a postcode, wide for an email address.

@studio Rebuild a booking form
This restaurant's form has two columns, no labels, the wrong kinds of field and two questions it doesn't need. Fix it.
== start
main
  heading "Book a table" level=1
  form layout=grid columns=2
    field "Title" labelled=no
    field "Name" labelled=no
    field "Home address" labelled=no
    field "Phone" labelled=no
    field "Date" labelled=no
    field "Time" labelled=no
    field "Number of guests" labelled=no
    button "Submit"
== solution
main width=form
  heading "Book a table" level=1
  form
    field "Name"
    field "Phone" type=tel hint="In case we need to change your booking"
    field "Date" type=date
    field "Time" hint="We serve from 17:00 to 21:30"
    field "Number of guests" type=number
    button "Book table"
== tests
const inputs = () => $$('form input');
test('only what the booking needs is asked', () => {
  expect(inputs().length).toBeLessThanOrEqual(5);
  expect(screen.queryByLabelText(/address|title/i)).toBeNull();
});
test('every field has a visible label', () => {
  expect(inputs().length).toBeGreaterThanOrEqual(3);
  for (const i of inputs()) expect(i.labels.length, `"${i.placeholder || i.name}" has no label`).toBeGreaterThan(0);
});
test('the fields run down one column', () => {
  const boxes = inputs().map((i) => i.getBoundingClientRect());
  boxes.slice(1).forEach((b, n) => expect(b.top).toBeGreaterThanOrEqual(boxes[n].bottom));
});
test('phone, date and guests use matching kinds of field', () => {
  expect(screen.getByLabelText(/phone|mobile/i)).toHaveAttribute('type', 'tel');
  expect(screen.getByLabelText(/date|day/i)).toHaveAttribute('type', 'date');
  expect(screen.getByLabelText(/guests|people|party/i)).toHaveAttribute('type', 'number');
});
test('the button says what will happen', () => {
  const b = screen.getByRole('button');
  expect(b.textContent).toMatch(/book|reserve/i);
});
== hint
Change the form's **Direction** to Down. Delete the two fields a restaurant doesn't need.
== hint
Click each remaining field: set **Label** to Visible and pick its **Kind**. Then rename the button.
== why
Seven questions in a grid became five in one column. On a phone, the Kind setting also decides which keyboard appears.
@end

## Tell the phone what it's asking

A phone can show a different keyboard for a number or an email, and fill in what it already knows. It can only do that if the form says what each box is.

@anatomy html One box, three instructions
<input type="tel" autocomplete="tel" inputmode="tel">
== part type="tel" :: Kind of value | A phone number. There's also `email`, `date` and `text`.
== part autocomplete="tel" :: What's asked | Lets the browser fill it in. Also `name`, `email` or `postal-code`.
== part inputmode="tel" :: Keyboard | Which keys to show, without changing the value. `numeric` shows digits.
@end

@pic The keyboard follows the box
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="10" width="140" height="90" rx="10"/>
  <text class="code" x="80" y="52">q w e r t y</text>
  <text class="code" x="80" y="76">a s d f g h</text>
  <rect class="box" x="160" y="10" width="140" height="90" rx="10"/>
  <text class="code" x="230" y="52">q w e r t y</text>
  <text class="code" x="230" y="76">@  .</text>
  <rect class="main" x="310" y="10" width="140" height="90" rx="10"/>
  <text class="code" x="380" y="40">1  2  3</text>
  <text class="code" x="380" y="62">4  5  6</text>
  <text class="code" x="380" y="84">7  8  9</text>
  <text x="80" y="128">text</text>
  <text x="230" y="128">email</text>
  <text x="380" y="128">digits</text>
</svg>
== alt
Three phone keyboards: letters for text, letters with an @ and a full stop for email, and a number pad for digits.
@end

A member number made of digits is a code, not an amount. Keep it as text, or a leading 0 can get lost. In the exercise, the whole thing is a `<form>`, and each `<label>` is tied to its box: its `for` matches the box's `id`. The first line, `<link rel="stylesheet">`, brings in the styling.

@web html Bring up the right keyboard
A gym's sign-in form treats every answer as ordinary text. In `index.html`, give each field what it's missing:

1. Email: `type="email"` and `autocomplete="email"`
2. Mobile number: `type="tel"` and `autocomplete="tel"`
3. Name: `autocomplete="name"`
4. Member number, six digits that may start with 0: `inputmode="numeric"`, and keep `type="text"`
== file index.html
<link rel="stylesheet" href="style.css">
<form>
  <label for="name">Name</label>
  <input id="name" type="text">

  <label for="email">Email</label>
  <input id="email" type="text">

  <label for="phone">Mobile number</label>
  <input id="phone" type="text">

  <label for="member">Member number</label>
  <input id="member" type="text">

  <button>Sign in to class</button>
</form>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
form { display: grid; gap: 4px; max-width: 20rem; }
input { font: inherit; padding: 10px; margin-bottom: 12px; border: 1px solid #7b8794; border-radius: 6px; }
button { font: inherit; padding: 12px; border: 0; border-radius: 8px; background: #233147; color: white; }
== solve index.html
<link rel="stylesheet" href="style.css">
<form>
  <label for="name">Name</label>
  <input id="name" type="text" autocomplete="name">

  <label for="email">Email</label>
  <input id="email" type="email" autocomplete="email">

  <label for="phone">Mobile number</label>
  <input id="phone" type="tel" autocomplete="tel">

  <label for="member">Member number</label>
  <input id="member" type="text" inputmode="numeric">

  <button>Sign in to class</button>
</form>
== wrong index.html | using type="number" for a code made of digits
<link rel="stylesheet" href="style.css">
<form>
  <label for="name">Name</label>
  <input id="name" type="text" autocomplete="name">

  <label for="email">Email</label>
  <input id="email" type="email" autocomplete="email">

  <label for="phone">Mobile number</label>
  <input id="phone" type="tel" autocomplete="tel">

  <label for="member">Member number</label>
  <input id="member" type="number">

  <button>Sign in to class</button>
</form>
== tests
test('email and phone ask for their own keyboards', () => {
  expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  expect(screen.getByLabelText('Mobile number')).toHaveAttribute('type', 'tel');
});
test('the browser knows what it can fill in', () => {
  expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name');
  expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email');
  expect(screen.getByLabelText('Mobile number').getAttribute('autocomplete')).toMatch(/^tel/);
});
test('the member number gets digit keys and keeps its leading zero', async () => {
  const box = screen.getByLabelText('Member number');
  expect(box).toHaveAttribute('inputmode', 'numeric');
  expect(box.type, 'A code is not a quantity. Keep it as text').toBe('text');
  await user.type(box, '004219');
  expect(box).toHaveValue('004219');
});
== hint
`type="email"` and `type="tel"` change the keyboard. `autocomplete` takes `name`, `email` or `tel`.
== hint
`type="number"` is for quantities. For a code, keep `type="text"` and add `inputmode="numeric"`.
== why
`autocomplete` saves typing, and WCAG, the standard for pages everyone can use, asks for it on fields about the user. A number field can add arrow controls, and code that reads it as a number turns `004219` into 4219.
@end

## Make it easy to answer

### Accept how people write

People type one phone number as `07700 900123` or `07700-900-123`. Accept the spaces and remove them yourself. Names vary even more: some people have one, some have four.

@quiz A booking form only accepts a name made of exactly two words with the letters a to z. Siân O'Connor tries to book. What should the form do?
+ Accept anything that isn't empty | Right. No pattern fits every name. Check only that something was typed.
- Allow the letter â and keep the rest of the rule | The apostrophe still fails, and so do one word and three word names.
- Ask her to type her name without special marks | It's her name. The form is wrong, not the person.

@end

### Say what to fix

Don't call an answer wrong while it's still being typed. Check when the person leaves the box, or when they press the button.

@see html One mistake, two messages
<section><h1>Date</h1><a class="box">14/03</a><h2>Invalid input</h2></section>
<section><h1>Date</h1><a class="box">14/03</a><h2>Add the year, for example 14/03/2027</h2></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: flex; flex-wrap: wrap; gap: 14px; }
section { flex: 1 1 11rem; }
h1 { margin: 0 0 4px; font-size: 14px; }
h2 { margin: 6px 0 0; font-size: 14px; font-weight: 400; color: #ac312c; }
.box { display: block; border: 2px solid #ac312c; border-radius: 6px; padding: 8px 10px; }
@end

A good message sits beside its box, says how to fix it and blames nobody. Keep what they typed, and clear the message once the answer is good.

## Long forms and a last check

Split a long form into steps by topic. Show which step this is, save each one, let people go back, and end with a page where they can check their answers.

@see html When the mistake is off the screen
<section class="summary"><h2>There are 2 problems</h2><ul><li><a href="#">Enter your full name</a></li><li><a href="#">Enter a phone number</a></li></ul></section>
<h1>Apply for an allotment</h1>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
.summary { border: 3px solid #ac312c; border-radius: 6px; padding: 8px 14px; }
h2 { font-size: 16px; margin: 0 0 4px; }
ul { margin: 0; padding-left: 18px; }
h1 { font-size: 20px; }
@end

This is an **error summary**: a box at the top that lists each problem as a link to its box. Move the keyboard's focus to it, so people who can't see the whole page hear it.

@quiz Step 1 of a holiday booking asked for the lead traveller's name and email. Step 3 needs contact details for the invoice. Under WCAG's rule on repeated entry, what should step 3 do?
+ Fill in the name and email already given, or offer them to select | Right. Information given once in a process shouldn't have to be typed again.
- Ask again, so the person can confirm their email is right | Confirming is for the review page. Retyping adds work and new typos.
- Leave the fields empty, because the browser's autocomplete will handle it | Not everyone has autocomplete set up. The form itself has to supply or offer the values.
== why
This is success criterion 3.3.7. There are exceptions, such as typing a new password twice for security, or when the earlier answer is no longer valid.
@end

@inspect A sign-up page that fights back
Click the four things that stop or slow people.
== html
<form>
  <h3>Create an account</h3>
  <label class="req">Email * <input value="ana@example.com"></label>
  <label>Password * <input type="password"></label>
  <p class="paste">For security, pasting is turned off.</p>
  <input class="ph" placeholder="Town">
  <button type="button" class="off" disabled>Create account</button>
</form>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; display: block; padding: 16px; }
form { display: grid; gap: 8px; max-width: 18rem; }
h3 { margin: 0; }
label { display: grid; gap: 2px; }
input { font: inherit; padding: 8px; border: 1px solid #7b8794; border-radius: 6px; }
.paste { margin: 0; font-size: 13px; color: #556070; }
button { font: inherit; padding: 10px; border: 0; border-radius: 8px; background: #e2e6ec; color: #8a93a0; }
== issues
.req :: An asterisk that nothing explains | Write what it means once, or drop it and mark the optional fields in words.
.paste :: Pasting is blocked | It stops password managers and pushes people to short passwords. WCAG's rules on signing in expect pasting and filling in to work.
.ph :: A placeholder instead of a label | As soon as someone types, the question is gone. Put "Town" above the box.
.off :: A submit button that's greyed out | Nobody can tell what's missing. Let them press it, then say what to fix.
== why
Each of these was added to prevent bad input. Each one also prevents good input.
@end

@ask
? Is it enough to let the browser check the answers?
The browser's built-in checks are a start. Its messages differ between browsers and you can't place them, so many teams write their own. The company's computer must check again, because checks on the page can be got around.
? Should every form ask one thing per page?
It suits people who are unsure or on a phone. For a form experts fill in all day, one dense page can be quicker. Test with the people who'll use it.
? An interviewer gives you a long form and says fix it. Where do you start?
With the questions, not the boxes. Ask who uses each answer and when, cut or move the rest, then fix labels, field kinds and error messages.
@end

@card Why not use placeholder text as the label? :: It vanishes when typing starts, so people can't check what the box was for.
@card Which box suits a six digit code? :: A text box with <code>inputmode="numeric"</code>, so leading zeros survive.
@card When should a form first show an error for a box? :: After the person has finished: on leaving the box or on pressing the button, never mid-word.
@card What should a form do with spaces and dashes in a phone number? :: Accept them and remove them itself.
