---
title: Forms
goal: Build a form that's clear to fill in, checks itself and sends the right data.
min: 30
needs: web/how-the-web, web/first-page, web/meaning
---
Booking a table, signing in, reporting a broken streetlight: when a site needs something from you, it uses a form.

This one looks finished. Press Send and see what arrives.

@demo html A form that loses an answer
Type both answers, press Send and look at the address bar. Then add `name="phone"` to the second field and send again.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Callback</title>
    <style>
      body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
      label, input, button { display: block; font: inherit; }
      input { margin-bottom: 0.75rem; padding: 0.4rem 0.6rem; }
    </style>
  </head>
  <body>
    <form>
      <label for="who">Name</label>
      <input id="who" name="who">
      <label for="phone">Phone</label>
      <input id="phone" type="tel">
      <button>Send</button>
    </form>
  </body>
</html>
== tests
test('only the field with a name is sent', async () => {
  await user.type(screen.getByLabelText('Name'), 'Ines');
  await user.type(screen.getByLabelText('Phone'), '5550100');
  await user.click(screen.getByRole('button'));
  expect(submits[0].data).toEqual({ who: 'Ines' });
});
== why
A `form` element holds the fields, and `input` is one field. When you press the button, the browser makes a request with the answers in it. `id` connects a field to its `label`. `name` is what the answer is called when it's sent. A field without a `name` is left out, with no warning.
@end

## Labels and types

Every field needs a visible **label**. Clicking it puts the cursor in the field, and screen readers read it out. Grey `placeholder` text isn't a label: it vanishes as soon as someone types.

You connect a label in one of two ways. Give the label `for="phone"` and the field `id="phone"`, or put the field inside the label element.

The `type` picks the phone keyboard and switches on checks. `email` demands something shaped like an address. `tel` shows number keys and checks nothing, because phone numbers vary so much. `required` blocks an empty field. `autocomplete` tells the browser what the field holds, so it can fill it in.

`pattern` is a rule that the whole value must match. It's written as a **regular expression**, a short code for describing text. `[0-9]` is one digit, `[A-Z]` is one capital letter, and `{3}` after either means three of them in a row.

@web html Build the bike booking form
A bike rental needs a form with three required fields: **Name**, **Email** and **Booking code**. The code is two capital letters and four digits, such as `BX4071`. Let browsers fill in the name and email.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Change a bike booking</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Change your booking</h1>
      <form>
        <input placeholder="Name">
        <input placeholder="Email">
        <input placeholder="Booking code">
        <button>Find booking</button>
      </form>
    </main>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 24rem; margin: 0 auto; padding: 1rem; }
form { display: grid; gap: 1rem; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
input { font: inherit; min-height: 2.75rem; padding: 0 0.75rem; border: 1px solid #7b8794; border-radius: 8px; }
input:user-invalid { border-color: #b3261e; }
button { font: inherit; font-weight: 600; min-height: 2.75rem; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Change a bike booking</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Change your booking</h1>
      <form>
        <label>Name <input name="name" autocomplete="name" required></label>
        <label>Email <input type="email" name="email" autocomplete="email" required></label>
        <label>Booking code <input name="code" pattern="[A-Z]{2}[0-9]{4}" autocomplete="off" required></label>
        <button>Find booking</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | adding labels and types but no name, so nothing is sent
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Change a bike booking</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <h1>Change your booking</h1>
      <form>
        <label>Name <input autocomplete="name" required></label>
        <label>Email <input type="email" autocomplete="email" required></label>
        <label>Booking code <input pattern="[A-Z]{2}[0-9]{4}" required></label>
        <button>Find booking</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | a pattern that accepts any mix of letters and digits
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Change a bike booking</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <h1>Change your booking</h1>
      <form>
        <label>Name <input name="name" autocomplete="name" required></label>
        <label>Email <input type="email" name="email" autocomplete="email" required></label>
        <label>Booking code <input name="code" pattern="[A-Z0-9]+" required></label>
        <button>Find booking</button>
      </form>
    </main>
  </body>
</html>
== tests
const field = (label) => screen.getByLabelText(label);
const send = () => user.click(screen.getByRole('button', { name: 'Find booking' }));
const fill = async (code, email = 'mo@example.org') => {
  await user.type(field(/^name/i), 'Mo Reyes');
  await user.type(field(/^email/i), email);
  await user.type(field(/^booking code/i), code);
};
test('each field has a label and browsers can fill it in', () => {
  expect(field(/^name/i)).toHaveAttribute('autocomplete', /name/);
  expect(field(/^email/i)).toHaveAttribute('type', 'email');
  expect(field(/^email/i)).toHaveAttribute('autocomplete', /email/);
  expect(field(/^booking code/i)).toBeVisible();
});
test('an empty form is not sent', async () => {
  await send();
  expect(submits).toHaveLength(0);
  for (const label of [/^name/i, /^email/i, /^booking code/i]) expect(field(label)).toBeInvalid();
});
test('a badly shaped code is refused', async () => {
  await fill('12ABCD');
  await send();
  expect(submits).toHaveLength(0);
});
test('a good booking is sent with all three answers', async () => {
  await fill('BX4071');
  await send();
  expect(submits).toHaveLength(1);
  expect(Object.values(submits[0].data)).toEqual(['Mo Reyes', 'mo@example.org', 'BX4071']);
});
== hint
Wrap each input in a `label`, with the words first: `<label>Name <input></label>`.
== hint
Each input needs a `name` and `required`. Email also needs `type="email"`.
== hint
`[A-Z]{2}` means exactly two capital letters. Follow it with the same idea for four digits.
== why
The browser shows its own message, moves to the first bad field and sends nothing until all pass. You wrote no script.
@end

## More kinds of field

| You want | Write | Extra attributes |
|---|---|---|
| several lines of text | `<textarea name="note"></textarea>` | `minlength`, `maxlength`, `rows` |
| a count or amount | `<input type="number">` | `min`, `max`, `step` |
| a day | `<input type="date">` | `min`, `max`, written `2027-05-01` |
| digits that aren't an amount, such as a card number | `<input inputmode="numeric">` | `pattern` |
| free text with suggestions | `<input list="towns">` and a `<datalist id="towns">` of `option`s | |

`step="1"` is the default for numbers, so `2.5` is refused until you allow it with `step="0.5"`. `inputmode` only picks the keyboard and checks nothing. The browser runs its checks when the person submits the form, and `novalidate` on the `form` switches them off.

## Choosing from a list

@sort Which control fits each question?
== buckets
Radio buttons
Checkboxes
select
== items
1 Small, medium or large, exactly one | A few options, one answer. All are visible at once.
2 Add a helmet, a lock, a child seat | Each is its own yes or no.
3 Which of 30 pick-up stations | Too many to show as radios.
2 I accept the rental terms | A single yes or no is one checkbox.
1 Morning or afternoon | Two choices, one answer.
== why
Radios that share a `name` form a group where only one can be on. Put the group in a `fieldset`, whose `legend` asks the question.
@end

A checkbox is `<input type="checkbox">` and a radio is `<input type="radio">`, each with its own `value`. A drop-down is a `select` element with one `option` element per choice:

```html
<select name="size">
  <option value="s">Small</option>
  <option value="m">Medium</option>
</select>
```

The text between the `option` tags is what people read. The `value` is what's sent.

@web html Add the choices
Under the existing field, add a group asking **Bike type** with radios City and Electric, one of which must be chosen. Then a **Station** select whose first option is empty, "Choose a station", followed by Harbour and Old Town. It must be chosen too.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a bike</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Book a bike</h1>
      <form>
        <label class="stack">Name <input name="name" autocomplete="name" required></label>

        <button>Book</button>
      </form>
    </main>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 24rem; margin: 0 auto; padding: 1rem; }
form { display: grid; gap: 1rem; }
.stack { display: grid; gap: 0.25rem; font-weight: 600; }
fieldset { border: 1px solid #ccd4dd; border-radius: 8px; padding: 0.5rem 1rem; }
legend { font-weight: 600; padding: 0 0.25rem; }
fieldset label { display: flex; gap: 0.5rem; align-items: center; min-height: 2.75rem; }
input:not([type="radio"]), select { font: inherit; min-height: 2.75rem; padding: 0 0.75rem; border: 1px solid #7b8794; border-radius: 8px; background: white; }
button { font: inherit; font-weight: 600; min-height: 2.75rem; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Book a bike</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main>
      <h1>Book a bike</h1>
      <form>
        <label class="stack">Name <input name="name" autocomplete="name" required></label>
        <fieldset>
          <legend>Bike type</legend>
          <label><input type="radio" name="bike" value="city" required> City</label>
          <label><input type="radio" name="bike" value="electric"> Electric</label>
        </fieldset>
        <label class="stack">Station
          <select name="station" required>
            <option value="">Choose a station</option>
            <option value="harbour">Harbour</option>
            <option value="old-town">Old Town</option>
          </select>
        </label>
        <button>Book</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | giving each radio its own name, so both can be on
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Book a bike</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <form>
        <label class="stack">Name <input name="name" required></label>
        <fieldset>
          <legend>Bike type</legend>
          <label><input type="radio" name="city" value="city" required> City</label>
          <label><input type="radio" name="electric" value="electric"> Electric</label>
        </fieldset>
        <label class="stack">Station <select name="station" required><option value="">Choose a station</option><option value="harbour">Harbour</option><option value="old-town">Old Town</option></select></label>
        <button>Book</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | a first option with no empty value, so "Choose a station" counts as an answer
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Book a bike</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <main>
      <form>
        <label class="stack">Name <input name="name" required></label>
        <fieldset>
          <legend>Bike type</legend>
          <label><input type="radio" name="bike" value="city" required> City</label>
          <label><input type="radio" name="bike" value="electric"> Electric</label>
        </fieldset>
        <label class="stack">Station <select name="station" required><option>Choose a station</option><option>Harbour</option><option>Old Town</option></select></label>
        <button>Book</button>
      </form>
    </main>
  </body>
</html>
== tests
const radio = (name) => screen.getByRole('radio', { name });
const book = () => user.click(screen.getByRole('button', { name: 'Book' }));
test('the radios are a group that asks "Bike type"', () => {
  const group = screen.getByRole('group', { name: /bike type/i });
  expect(within(group).getAllByRole('radio')).toHaveLength(2);
});
test('only one bike type can be on', async () => {
  await user.click(radio('City'));
  await user.click(radio('Electric'));
  expect(radio('Electric')).toBeChecked();
  expect(radio('City')).not.toBeChecked();
});
test('nothing is sent until both choices are made', async () => {
  await user.type(screen.getByLabelText(/^name/i), 'Dee');
  await book();
  await user.click(radio('City'));
  await book();
  expect(submits).toHaveLength(0);
});
test('a full booking sends the choices', async () => {
  await user.type(screen.getByLabelText(/^name/i), 'Dee');
  await user.click(radio('Electric'));
  await user.selectOptions(screen.getByLabelText(/station/i), screen.getByRole('option', { name: 'Harbour' }));
  await book();
  expect(submits).toHaveLength(1);
  const sent = Object.values(submits[0].data);
  expect(sent).toHaveLength(3);
  expect(sent.join(' ')).toMatch(/electric/i);
  expect(sent.join(' ')).toMatch(/harbour/i);
});
== hint
`<fieldset>`, then `<legend>Bike type</legend>`, then a label around each radio. Both radios get the same `name` and their own `value`.
== hint
A required select is refused only while the chosen option has `value=""`.
== why
`required` on one radio covers its whole group. Without a `value`, a ticked radio would send the word `on`, which tells the server nothing.
@end

## Exactly what gets sent

@rule What goes into a submission
1. The browser takes the fields that belong to the form: those inside it, and any with `form="id-of-the-form"` elsewhere on the page.
2. A field is skipped if it has no `name`, or if it's `disabled`.
3. A checkbox or radio is skipped unless it's ticked. A ticked one sends its `value`, or the word `on` if it has none.
4. A `readonly` field **is** sent. The person can't change it, and it still counts.
5. Of the buttons, only the one that was used to submit is sent, and only if it has a `name`.
6. Each remaining field becomes `name=value`, in the order they appear on the page, joined with `&`. A space becomes `+`.
@end

A form is submitted by a button in it. Pressing Enter in a text field clicks the form's **first** submit button for you, so with two buttons, Enter sends the first one's name. A `button` inside a form submits unless you write `type="button"`, which is what you want for a button that does something else, such as "Show password".

`action` says where the request goes, and `method` says how. **GET**, the default, writes the answers into the query of the address, replacing any query that was there. **POST** puts them in the body of the request, which is the part that carries content. To send a file with `<input type="file">`, the form needs `method="post"` and `enctype="multipart/form-data"`, which packs the file's contents into that body.

@walk html What does this form send?
The person ticks nothing new, types nothing, and clicks **Reserve**.
== code
<form action="/book">
  <input name="film" value="Night Train" readonly>
  <input name="member" value="M-204" disabled>
  <input type="checkbox" name="popcorn">
  <input id="seats" value="2">
  <button name="do" value="reserve">Reserve</button>
  <button name="do" value="cancel">Cancel</button>
</form>
== step 2
| query = film=Night+Train
`readonly` fields are sent. The space becomes `+`.
== step 3
| query = film=Night+Train
`member` is `disabled`, so rule 2 skips it.
== step 4
| query = film=Night+Train
The box isn't ticked, so there's no `popcorn` at all. Not `popcorn=no`: nothing.
== step 5
| ask: What does the seats field add? :: nothing | seats=2 | 2
| query = film=Night+Train
It has an `id` and no `name`. The `id` is for the page. It's never sent.
== step 6 7
| query = film=Night+Train&do=reserve
Only the button that was clicked is sent. The form has no `method`, so this is a GET, and the address becomes `/book?film=Night+Train&do=reserve`.
@end

@quiz A search form has `action="/find?lang=en"`, no `method`, a text field named `q` holding `tea`, an unticked checkbox named `new`, and a ticked one named `organic` with no `value`. Which address is requested?
- `/find?lang=en&q=tea&organic=on` | With GET, the form's answers **replace** the query in `action`. `lang=en` is lost. To keep it, send it as a field.
+ `/find?q=tea&organic=on` | Right. The old query is replaced, the unticked box is missing, and a ticked box without a `value` sends `on`.
- `/find?q=tea&new=off&organic=on` | An unticked box sends nothing at all.

@end

@quiz A form changes a password. Which statement is right?
- Use GET, so the person can bookmark the result | The password would sit in the address, the history and the server's logs.
+ Use POST over HTTPS | Right. POST keeps it out of the address, and HTTPS encrypts the whole request on the way.
- Use POST, which encrypts the data | POST only moves the data into the body. Without HTTPS anyone on the way can read it.

@end

@demo html Watch both methods
Press each button and compare the address bar, the network panel and the console. `server.js` is a tiny server that prints what the POST form sends it. You don't need to understand its code yet.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>GET and POST</title>
    <style>body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; } form { margin-bottom: 1.5rem; } input, button { font: inherit; }</style>
  </head>
  <body>
    <form action="/search" method="get">
      <label>Search routes <input name="q" value="lake"></label>
      <button>Search with GET</button>
    </form>
    <form action="/bookings" method="post">
      <label>Name <input name="name" value="Dee"></label>
      <button>Book with POST</button>
    </form>
  </body>
</html>
== file server.js
import express from 'express';

const app = express();
app.use(express.urlencoded());
app.post('/bookings', (req, res) => {
  console.log('The server received:', req.body);
  res.send('Booked');
});
app.listen(3000);
== tests
test('GET puts the data in the address and POST does not', async () => {
  await user.click(screen.getByRole('button', { name: /get/i }));
  await user.click(screen.getByRole('button', { name: /post/i }));
  expect(submits[0].url).toBe('/search?q=lake');
  expect(submits[1].url).toBe('/bookings');
  expect(submits[1].data).toEqual({ name: 'Dee' });
});
== why
GET suits searches and filters, which you might share as a link. POST suits anything that changes something.
@end

## The server still has to check

`required` and `pattern` run in the visitor's browser, and the visitor controls that browser. They can edit the page in the developer tools, or send a request with another program that never loaded your page. The checks help honest people catch mistakes early. The server must check everything again.

@why Why HTML does so much by itself
Forms were sending data long before scripts were common on web pages, so the whole job was designed to work from HTML alone: fields, names, a method and an address. That still pays off. A plain form works while scripts are loading or broken, and every browser and screen reader already knows how to use it.
@end

@studio Lay out a sign-up form
A rowing club wants new members. Build a **main** area with a level 1 heading and a **form** holding two text fields, one for the name and one for an email, a checkbox and a button that says what it does. Set the second field to the Email kind.
== start
main
== solution
main
  heading "Join the rowing club" level=1
  form width=form
    field "Full name" required=yes
    field "Email" type=email required=yes hint="We send the training times here."
    choice "I can swim 50 metres"
    button "Send application"
== tests
test('a level 1 heading and a form inside main', () => {
  expect($$('main h1')).toHaveLength(1);
  expect($('main form')).toBeTruthy();
});
test('a labelled name field and email field', () => {
  expect(within($('form')).getByLabelText(/name/i)).toBeVisible();
  expect(within($('form')).getByLabelText(/e-?mail/i)).toHaveAttribute('type', 'email');
});
test('a labelled checkbox and a button', () => {
  expect(within($('form')).getByRole('checkbox')).toHaveAccessibleName(/\w+/);
  expect($('form button')).toBeVisible();
});
== hint
Put a **Form** in Main and drag each **Text field** into it. Change its words to set the label.
== hint
Select the second field and set its kind to Email.
== why
One column, a label above each field and one clear button is a layout people find easy to finish. Add a field only when you'll use the answer.
@end

## Put the pieces together

This last one uses the tags, the meaningful elements, the links, the pictures and the forms from the last four lessons. Nothing is filled in for you beyond the styles.

@web html A booking page from a brief
A pottery studio asks: "We need a page for our taster class. Our name is **Clay Room**, at the top, with a link home. A big heading, **Taster class**. A photo of the studio, `studio.svg`, 400 by 200. A form that asks for the person's name and email (we can't do without them), how many places (1 to 4), and whether they want an apron. The button says **Reserve**. It goes to `/reserve` and changes our bookings. We need the fields to arrive as `name`, `email`, `places` and `apron`."
== file index.html
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; max-width: 26rem; margin: 0 auto; padding: 1rem; }
img { max-width: 100%; height: auto; border-radius: 10px; }
form { display: grid; gap: 0.75rem; justify-items: start; }
input, button { font: inherit; padding: 0.4rem 0.6rem; }
== lock studio.svg
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect width="400" height="200" fill="#efe4d8"/><rect y="140" width="400" height="60" fill="#b08968"/><path d="M80 140 Q60 90 95 70 L125 70 Q160 90 140 140 Z" fill="#c8553d"/><path d="M220 140 L230 95 L290 95 L300 140 Z" fill="#6d8f8a"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Taster class, Clay Room</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header><a href="/">Clay Room</a></header>
    <main>
      <h1>Taster class</h1>
      <img src="studio.svg" alt="Two pots drying on the studio's wooden bench" width="400" height="200">
      <form action="/reserve" method="post">
        <label>Name <input name="name" autocomplete="name" required></label>
        <label>Email <input type="email" name="email" autocomplete="email" required></label>
        <label>Places <input type="number" name="places" min="1" max="4" value="1" required></label>
        <label><input type="checkbox" name="apron"> I need an apron</label>
        <button>Reserve</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | leaving out the method, so a booking goes into the address
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Taster class, Clay Room</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <header><a href="/">Clay Room</a></header>
    <main>
      <h1>Taster class</h1>
      <img src="studio.svg" alt="Pots on a bench" width="400" height="200">
      <form action="/reserve">
        <label>Name <input name="name" required></label>
        <label>Email <input type="email" name="email" required></label>
        <label>Places <input type="number" name="places" min="1" max="4" value="1" required></label>
        <label><input type="checkbox" name="apron"> I need an apron</label>
        <button>Reserve</button>
      </form>
    </main>
  </body>
</html>
== wrong index.html | a number field with no limits
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Taster class, Clay Room</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <header><a href="/">Clay Room</a></header>
    <main>
      <h1>Taster class</h1>
      <img src="studio.svg" alt="Pots on a bench" width="400" height="200">
      <form action="/reserve" method="post">
        <label>Name <input name="name" required></label>
        <label>Email <input type="email" name="email" required></label>
        <label>Places <input type="number" name="places" value="1"></label>
        <label><input type="checkbox" name="apron"> I need an apron</label>
        <button>Reserve</button>
      </form>
    </main>
  </body>
</html>
== tests
const field = (re) => screen.getByLabelText(re);
const reserve = () => user.click(screen.getByRole('button', { name: /reserve/i }));
test('a complete page with a title, a header link home and one main heading', () => {
  expect(document.compatMode).toBe('CSS1Compat');
  expect(document.documentElement.lang).toMatch(/^en/i);
  expect(document.title.trim().length).toBeGreaterThan(0);
  expect(within($('header')).getByRole('link', { name: /clay room/i })).toBeVisible();
  expect($$('main h1')).toHaveLength(1);
  expect($('main h1')).toHaveTextContent('Taster class');
});
test('the photo has words and its size', () => {
  const img = $('main img');
  expect(img.alt.trim().split(/\s+/).length).toBeGreaterThanOrEqual(2);
  expect(img).toHaveAttribute('width', '400');
  expect(img).toHaveAttribute('height', '200');
});
test('nothing is sent without a name and an email', async () => {
  await reserve();
  expect(submits).toHaveLength(0);
});
test('five places are refused', async () => {
  await user.type(field(/name/i), 'Sam Ode');
  await user.type(field(/e-?mail/i), 'sam@example.org');
  await user.clear(field(/places/i));
  await user.type(field(/places/i), '5');
  await reserve();
  expect(submits).toHaveLength(0);
});
test('a good booking is posted to /reserve with the four names', async () => {
  await user.type(field(/name/i), 'Sam Ode');
  await user.type(field(/e-?mail/i), 'sam@example.org');
  await user.clear(field(/places/i));
  await user.type(field(/places/i), '2');
  await user.click(screen.getByRole('checkbox'));
  await reserve();
  expect(submits).toHaveLength(1);
  expect(submits[0].method).toBe('POST');
  expect(submits[0].url).toBe('/reserve');
  expect(Object.keys(submits[0].data)).toEqual(['name', 'email', 'places', 'apron']);
});
== hint
Start with the skeleton from your first page. Then `header`, then `main` with the heading, the image and the form.
== hint
"It changes our bookings" decides the method. "1 to 4" is `min` and `max` on a number field.
== why
Every line of the brief became an element or an attribute, and you wrote no script. The server at the studio still has to check that `places` really is 1 to 4.
@end

@ask
? Can I style the browser's error message?
Not the bubble itself. You can style fields with `:user-invalid`, which applies after someone has tried. For your own messages, you need a little JavaScript.
? What happens to an unchecked checkbox?
Nothing is sent for it. The server has to treat "missing" as "no".
? Why did my `pattern` with a hyphen stop working?
Browsers read `pattern` with strict regular expression rules. Inside square brackets, write a literal hyphen as `\-`. A broken pattern is ignored, so test it with a bad value.
@end

@card What's the difference between a field's `id` and `name`? :: `id` connects it to its label. `name` is what the value is called when sent.
@card Where does GET put form data, and where does POST? :: GET in the address, POST in the request body.
@card How do radio buttons become one group? :: They share the same `name`. A `fieldset` with a `legend` asks the question.
@card Why check form data on the server if the browser already did? :: Anyone can send a request without using your page.
