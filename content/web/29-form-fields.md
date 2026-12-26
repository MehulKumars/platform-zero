---
title: The right field
goal: Choose the right kind of field for each answer, and let the browser check it.
min: 15
v: 2
---
A hill walking club takes bookings for its Saturday walk. So far every box you've made takes any text at all, so people type their date of birth five different ways and leave the phone number out.

HTML has a field for each kind of answer. Try the ones below, on a phone if you have one near.

@demo html Four boxes that behave differently
Tap each box. One offers a calendar, one hides what you type.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form method="post">
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="phone">Phone</label>
      <input id="phone" name="phone" type="tel">
      <label for="day">Date of birth</label>
      <input id="day" name="born" type="date">
      <label for="code">Members' password</label>
      <input id="code" name="password" type="password">
      <button>Book my place</button>
    </form>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }
== tests
test('each box has its own type', () => {
  expect($$('input').map((x) => x.type)).toEqual(['text', 'tel', 'date', 'password']);
});
== why
All four are `input` elements. One attribute, `type`, changes what each one does.
@end

@word ~field, fields :: One place in a form where the visitor answers, such as a text box or a tick box.

## The type changes the box

Add `type` to an `input` and the browser helps: a fitting keyboard on a phone, a calendar, and for some types a check of what was typed.

| `type` | For | What you get |
|---|---|---|
| `text` | names, anything short | what you get with no `type` |
| `email` | email addresses | a keyboard with `@`, and a check for one |
| `tel` | phone numbers | a number pad, no check |
| `number` | counts, such as 2 friends | only numbers accepted |
| `date` | days | a calendar |
| `password` | passwords | dots in place of letters |

@pic A phone picks the keyboard from the type
<svg viewBox="0 0 440 180">
  <text class="code" x="115" y="24">type="email"</text>
  <rect class="box" x="20" y="36" width="190" height="130" rx="10"/>
  <text x="115" y="72">q w e r t y u i o p</text>
  <text x="115" y="104">a s d f g h j k l</text>
  <rect class="mark" x="90" y="120" width="50" height="34" rx="6"/>
  <text class="big" x="115" y="143">@</text>
  <text class="code" x="325" y="24">type="tel"</text>
  <rect class="box" x="230" y="36" width="190" height="130" rx="10"/>
  <text class="big" x="325" y="68">1  2  3</text>
  <text class="big" x="325" y="94">4  5  6</text>
  <text class="big" x="325" y="120">7  8  9</text>
  <text class="big" x="325" y="146">0</text>
</svg>
== alt
For an email field the phone shows letters with an at sign. For a phone number field it shows a number pad.
@end

A phone number stays `tel` even though it's made of digits. Nobody adds phone numbers up, and many start with 0 or `+`.

@web html Give each box its type
The club's join form uses four plain boxes. Give each the type that fits.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Join the club</h1>
    <form>
      <label for="email">Email</label>
      <input id="email" name="email">
      <label for="phone">Phone</label>
      <input id="phone" name="phone">
      <label for="born">Date of birth</label>
      <input id="born" name="born">
      <label for="guests">Friends coming with you</label>
      <input id="guests" name="guests">
      <button>Join</button>
    </form>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Join the club</h1>
    <form>
      <label for="email">Email</label>
      <input id="email" name="email" type="email">
      <label for="phone">Phone</label>
      <input id="phone" name="phone" type="tel">
      <label for="born">Date of birth</label>
      <input id="born" name="born" type="date">
      <label for="guests">Friends coming with you</label>
      <input id="guests" name="guests" type="number">
      <button>Join</button>
    </form>
  </body>
</html>
== wrong index.html | a number box for the phone, which loses the leading zero's meaning
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Join the club</h1>
    <form>
      <label for="email">Email</label>
      <input id="email" name="email" type="email">
      <label for="phone">Phone</label>
      <input id="phone" name="phone" type="number">
      <label for="born">Date of birth</label>
      <input id="born" name="born" type="date">
      <label for="guests">Friends coming with you</label>
      <input id="guests" name="guests" type="number">
      <button>Join</button>
    </form>
  </body>
</html>
== wrong index.html | only the email box changed
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Join the club</h1>
    <form>
      <label for="email">Email</label>
      <input id="email" name="email" type="email">
      <label for="phone">Phone</label>
      <input id="phone" name="phone">
      <label for="born">Date of birth</label>
      <input id="born" name="born">
      <label for="guests">Friends coming with you</label>
      <input id="guests" name="guests">
      <button>Join</button>
    </form>
  </body>
</html>
== tests
const type = (l) => screen.getByLabelText(l).getAttribute('type');
test('the email box checks for an email address', () => {
  expect(type(/email/i)).toBe('email');
});
test('the phone box brings up a number pad', () => {
  expect(type(/phone/i)).toBe('tel');
});
test('the date of birth has a calendar', () => {
  expect(type(/birth/i)).toBe('date');
});
test('friends are counted in a number box', () => {
  expect(type(/friends/i)).toBe('number');
});
== hint
Each `input` gets one more attribute, such as `type="email"`.
== hint
The four types are `email`, `tel`, `date` and `number`.
== why
Four words, and each person now gets the right keyboard. The email box will also refuse an answer with no `@`.
@end

## Long answers and lists

Some answers don't fit one line. A `<textarea>` is a box for several lines. Unlike `input`, it has a closing tag, and anything between the two tags starts out inside the box.

When there's a fixed list to choose from, use a `<select>`. Each choice in it is an `<option>`.

@anatomy html A list to choose from
<select name="start">
  <option value="mill">Old Mill</option>
</select>
== part <select :: The list | Shows one choice, and the others when opened.
== part name="start" :: Name | What the answer is called when sent.
== part value="mill" :: Value | What is sent if this one is chosen.
== part Old Mill :: The words | What the visitor reads.
@end

The `value` attribute is what travels. Choose Old Mill here and the server receives `start=mill`.

@word ~value, values :: What a field sends, such as `mill` in `start=mill`.

@web html Where do we meet?
Before the button, add two fields with labels:

1. **Meeting point**: a list named `start` with Station (value `station`) and Old Mill (value `mill`).
2. **Anything we should know?**: a `textarea` named `note`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">

      <button>Book my place</button>
    </form>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="start">Meeting point</label>
      <select id="start" name="start">
        <option value="station">Station</option>
        <option value="mill">Old Mill</option>
      </select>
      <label for="note">Anything we should know?</label>
      <textarea id="note" name="note"></textarea>
      <button>Book my place</button>
    </form>
  </body>
</html>
== wrong index.html | options with no value, so the words themselves are sent
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="start">Meeting point</label>
      <select id="start" name="start">
        <option>Station</option>
        <option>Old Mill</option>
      </select>
      <label for="note">Anything we should know?</label>
      <textarea id="note" name="note"></textarea>
      <button>Book my place</button>
    </form>
  </body>
</html>
== wrong index.html | an input for the long answer, which stays one line
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="start">Meeting point</label>
      <select id="start" name="start">
        <option value="station">Station</option>
        <option value="mill">Old Mill</option>
      </select>
      <label for="note">Anything we should know?</label>
      <input id="note" name="note">
      <button>Book my place</button>
    </form>
  </body>
</html>
== tests
test('the meeting point is a list with two choices', () => {
  const list = screen.getByLabelText(/meeting point/i);
  expect(list.tagName).toBe('SELECT');
  expect(within(list).getAllByRole('option')).toHaveLength(2);
});
test('the long answer has a box with several lines', () => {
  expect(screen.getByLabelText(/should know/i).tagName).toBe('TEXTAREA');
});
test('the chosen value and the note are sent', async () => {
  await user.selectOptions(screen.getByLabelText(/meeting point/i), screen.getByRole('option', { name: 'Old Mill' }));
  await user.type(screen.getByLabelText(/should know/i), 'I walk slowly');
  await user.click(screen.getByRole('button'));
  expect(submits[0].data).toMatchObject({ start: 'mill', note: 'I walk slowly' });
});
== hint
Each field needs a `label` with `for`, and the field needs the matching `id` and a `name`.
== hint
The list is `<select id="start" name="start">`, two `<option value="...">words</option>` lines, then `</select>`.
== why
A list saves typing, and you get one of two spellings, never a third.
@end

## Pick one, or pick several

For a few choices that should all be visible, use an `input` with `type="radio"` or `type="checkbox"`.

@pic Circle means one, square means any
<svg viewBox="0 0 440 170">
  <text class="start" x="30" y="30">Radio buttons</text>
  <circle class="open" cx="42" cy="70" r="12"/>
  <circle class="solid" cx="42" cy="70" r="6"/>
  <text class="start" x="66" y="76">Short route</text>
  <circle class="open" cx="42" cy="110" r="12"/>
  <text class="start" x="66" y="116">Long route</text>
  <text class="soft start" x="30" y="156">one of them</text>
  <text class="start" x="250" y="30">Checkboxes</text>
  <rect class="open" x="250" y="58" width="24" height="24" rx="4"/>
  <path d="M255 70l5 6 10-12"/>
  <text class="start" x="286" y="76">Need a lift</text>
  <rect class="open" x="250" y="98" width="24" height="24" rx="4"/>
  <path d="M255 110l5 6 10-12"/>
  <text class="start" x="286" y="116">Bring a dog</text>
  <text class="soft start" x="250" y="156">any number</text>
</svg>
== alt
Two round radio buttons with only one filled, and two square checkboxes that are both ticked.
@end

Radio buttons that share a `name` form a group, and choosing one clears the others. Each needs its own `value`, or the server only receives the word `on`.

### A question around the group

The words beside one radio button don't say what's being asked. Put the group in a `<fieldset>`, and write the question in a `<legend>`, its first child.

```html
<fieldset>
  <legend>Which route?</legend>
  <label><input type="radio" name="route" value="short"> Short, 8 km</label>
  <label><input type="radio" name="route" value="long"> Long, 16 km</label>
</fieldset>
```

Here each `input` sits inside its label. That ties them together with no `for` or `id`.

@word ~radio button, radio buttons :: One of a group of small circular buttons where only one can be chosen.
@word ~checkbox, checkboxes :: A square box that is ticked or not.

### Styling one kind of input

A rule for `input` hits every kind, so a tick box gets as wide as the form. A selector with square brackets picks by attribute: `input[type="radio"]` means inputs whose `type` is `radio`. `margin-right` then leaves a gap before the words.

@web html Which route?
Add the route group from the example above, then a checkbox named `lift` with the value `yes` and the words **I need a lift**. In `style.css`, complete the two selectors so the radio buttons and the checkbox stop stretching.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">

      <button>Book my place</button>
    </form>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

/* put the two selectors in front of the brace */
input.choice { display: inline-block; width: auto; margin-right: 8px; }
fieldset label { font-weight: 400; margin-top: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <fieldset>
        <legend>Which route?</legend>
        <label><input type="radio" name="route" value="short"> Short, 8 km</label>
        <label><input type="radio" name="route" value="long"> Long, 16 km</label>
      </fieldset>
      <label><input type="checkbox" name="lift" value="yes"> I need a lift</label>
      <button>Book my place</button>
    </form>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

input[type="radio"], input[type="checkbox"] { display: inline-block; width: auto; margin-right: 8px; }
fieldset label { font-weight: 400; margin-top: 8px; }
== wrong index.html | each radio with a name of its own, so both can be chosen
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Saturday walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <fieldset>
        <legend>Which route?</legend>
        <label><input type="radio" name="route" value="short"> Short, 8 km</label>
        <label><input type="radio" name="long" value="long"> Long, 16 km</label>
      </fieldset>
      <label><input type="checkbox" name="lift" value="yes"> I need a lift</label>
      <button>Book my place</button>
    </form>
  </body>
</html>
== wrong style.css | only the radio buttons, so the checkbox still stretches
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

input[type="radio"] { display: inline-block; width: auto; margin-right: 8px; }
== tests
const radio = (n) => screen.getByRole('radio', { name: n });
test('the two routes are a group that asks "Which route?"', () => {
  const group = screen.getByRole('group', { name: /which route/i });
  expect(within(group).getAllByRole('radio')).toHaveLength(2);
});
test('only one route can be chosen', async () => {
  await user.click(radio(/short/i));
  await user.click(radio(/long/i));
  expect(radio(/long/i)).toBeChecked();
  expect(radio(/short/i)).not.toBeChecked();
});
test('the choices are sent', async () => {
  await user.click(radio(/long/i));
  await user.click(screen.getByRole('checkbox', { name: /lift/i }));
  await user.click(screen.getByRole('button'));
  expect(submits[0].data).toMatchObject({ route: 'long', lift: 'yes' });
});
test('the radio buttons and the checkbox stay small', () => {
  for (const x of $$('input[type="radio"], input[type="checkbox"]')) expect(rect(x).width).toBeLessThan(40);
  expect($$('input[type="radio"], input[type="checkbox"]')).toHaveLength(3);
});
== hint
The checkbox goes after `</fieldset>`: `<label><input type="checkbox" name="lift" value="yes"> I need a lift</label>`
== hint
In the CSS, replace `input.choice` with `input[type="radio"], input[type="checkbox"]`.
== why
A checkbox that isn't ticked sends nothing at all. There's no `lift=no`, so the server reads a missing answer as no.
@end

@sort Which control fits each question?
== buckets
Radio buttons
Checkboxes
A select list
== items
1 Short walk or long walk | Two choices, one answer, both worth seeing.
2 Bring a dog, need a lift, want lunch | Each is its own yes or no.
3 Which of 25 villages do you live in? | Too many to show all at once.
2 I've read the safety notes | A single yes or no is one checkbox.
== why
One answer from a few: radio buttons. Any number: checkboxes. One from a long list: a select.
@end

## Let the browser check

The browser can refuse to send a form until the answers make sense, and you write no program for it.

- `required`: this field may not be empty.
- `minlength="8"`: at least 8 characters.
- `type="email"`: must look like an address.

Another attribute, `autocomplete`, tells the browser what a field holds, so it can fill it in: `name`, `email`, `tel`, or `new-password` for a password being invented.

### Marking a wrong field

CSS can find a field that fails a check. `:invalid` matches from the moment the page opens, so an empty form is already red. `:user-invalid` waits until the visitor has had a go.

@pic The same empty form, just opened
<svg viewBox="0 0 440 150">
  <text class="code" x="115" y="28">:invalid</text>
  <rect class="bad" x="30" y="44" width="170" height="40" rx="8"/>
  <text class="soft" x="115" y="122">Red before you start</text>
  <text class="code" x="325" y="28">:user-invalid</text>
  <rect class="box" x="240" y="44" width="170" height="40" rx="8"/>
  <text class="soft" x="325" y="122">Quiet until you try</text>
</svg>
== alt
With invalid, an untouched required box is already red. With user-invalid it looks normal until the visitor has tried.
@end

@web html An account worth keeping
Make all three fields `required`, give each the right `autocomplete`, and ask for at least 8 characters in the password. Then, in `style.css`, give a field that fails the border colour `#b3261e`, but only after the visitor has tried.

This form has `method="post"`, which keeps the password out of the address.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Make an account</h1>
    <form method="post">
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="email">Email</label>
      <input id="email" name="email" type="email">
      <label for="pass">New password</label>
      <input id="pass" name="password" type="password">
      <button>Make my account</button>
    </form>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Make an account</h1>
    <form method="post">
      <label for="name">Name</label>
      <input id="name" name="name" autocomplete="name" required>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email" required>
      <label for="pass">New password</label>
      <input id="pass" name="password" type="password" autocomplete="new-password" minlength="8" required>
      <button>Make my account</button>
    </form>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

input:user-invalid { border: 2px solid #b3261e; }
== wrong index.html | required, and no autocomplete or length
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Make an account</h1>
    <form method="post">
      <label for="name">Name</label>
      <input id="name" name="name" required>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" required>
      <label for="pass">New password</label>
      <input id="pass" name="password" type="password" required>
      <button>Make my account</button>
    </form>
  </body>
</html>
== wrong style.css | :invalid, which paints the empty form red at once
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }

input:invalid { border: 2px solid #b3261e; }
== tests
const box = (l) => screen.getByLabelText(l);
const red = (x) => css(x, 'borderTopColor') === 'rgb(179, 38, 30)';
test('browsers can fill the fields in', () => {
  expect(box(/^name/i)).toHaveAttribute('autocomplete', 'name');
  expect(box(/email/i)).toHaveAttribute('autocomplete', 'email');
  expect(box(/password/i)).toHaveAttribute('autocomplete', 'new-password');
});
test('the password needs at least 8 characters', () => {
  expect(box(/password/i)).toHaveAttribute('minlength', '8');
});
test('nothing is red before you have tried', () => {
  expect($$('input').filter(red)).toHaveLength(0);
});
test('an empty form is stopped, and the empty fields turn red', async () => {
  await user.click(screen.getByRole('button'));
  expect(submits).toHaveLength(0);
  await waitFor(() => expect($$('input').filter(red)).toHaveLength(3));
});
== hint
`required` is written on its own, with no value: `<input ... required>`.
== hint
The password field needs `autocomplete="new-password"` and `minlength="8"`.
== hint
The rule is `input:user-invalid { border: 2px solid #b3261e; }`
== why
Press the button with the boxes empty. The browser stops the form, says what's wrong and jumps to the first bad field.
@end

### The server checks again

These checks help honest people who slip. They don't stop anyone else: a person can change the page in their own browser, or send a request without using your page at all. So the program on the server checks every answer again.

## On your own

@web html Sign up for the night walk
Build the form above the **Sign up** button:

1. **Name** and **Email**, both required, with `autocomplete`. Name them `name` and `email`.
2. A group asking **Do you have a head torch?** with two radio buttons named `torch`: **Yes, my own** (value `own`) and **No, lend me one** (value `borrow`). One must be chosen.
3. **Anything we should know?**, several lines, named `note`, not required.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Night walk</h1>
    <form>
      <!-- your fields go here -->
      <button>Sign up</button>
    </form>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #1f2a33; background-color: #f1f5f8; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d3dde5; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input, select, textarea { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; color: inherit; background-color: white; border: 1px solid #6b7c8c; border-radius: 8px; }
fieldset { margin: 16px 0 0; padding: 4px 16px 12px; border: 1px solid #d3dde5; border-radius: 8px; }
legend { font-weight: 600; padding: 0 4px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #1f5673; border: 0; border-radius: 8px; }
input[type="radio"], input[type="checkbox"] { display: inline-block; width: auto; margin-right: 8px; }
fieldset label { font-weight: 400; margin-top: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Night walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name" autocomplete="name" required>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email" required>
      <fieldset>
        <legend>Do you have a head torch?</legend>
        <label><input type="radio" name="torch" value="own" required> Yes, my own</label>
        <label><input type="radio" name="torch" value="borrow"> No, lend me one</label>
      </fieldset>
      <label for="note">Anything we should know?</label>
      <textarea id="note" name="note"></textarea>
      <button>Sign up</button>
    </form>
  </body>
</html>
== wrong index.html | the radios not required, so the question can be skipped
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Night walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name" autocomplete="name" required>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email" required>
      <fieldset>
        <legend>Do you have a head torch?</legend>
        <label><input type="radio" name="torch" value="own"> Yes, my own</label>
        <label><input type="radio" name="torch" value="borrow"> No, lend me one</label>
      </fieldset>
      <label for="note">Anything we should know?</label>
      <textarea id="note" name="note"></textarea>
      <button>Sign up</button>
    </form>
  </body>
</html>
== wrong index.html | a plain text box for the email
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hill walkers</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Night walk</h1>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name" autocomplete="name" required>
      <label for="email">Email</label>
      <input id="email" name="email" autocomplete="email" required>
      <fieldset>
        <legend>Do you have a head torch?</legend>
        <label><input type="radio" name="torch" value="own" required> Yes, my own</label>
        <label><input type="radio" name="torch" value="borrow"> No, lend me one</label>
      </fieldset>
      <label for="note">Anything we should know?</label>
      <textarea id="note" name="note"></textarea>
      <button>Sign up</button>
    </form>
  </body>
</html>
== tests
const box = (l) => screen.getByLabelText(l);
const radio = (n) => screen.getByRole('radio', { name: n });
const send = () => user.click(screen.getByRole('button', { name: /sign up/i }));
const fill = async (email) => {
  await user.type(box(/^name/i), 'Sefa');
  await user.type(box(/email/i), email);
};
test('the fields have labels and can be filled in by the browser', () => {
  expect(box(/^name/i)).toHaveAttribute('autocomplete', 'name');
  expect(box(/email/i)).toHaveAttribute('autocomplete', 'email');
  expect(screen.getByRole('group', { name: /head torch/i })).toBeTruthy();
  expect(box(/should know/i).tagName).toBe('TEXTAREA');
});
test('a form with no torch answer is not sent', async () => {
  await fill('sefa@example.org');
  await send();
  expect(submits).toHaveLength(0);
});
test('a form with a bad email is not sent', async () => {
  await fill('sefa');
  await user.click(radio(/my own/i));
  await send();
  expect(submits).toHaveLength(0);
});
test('a full form is sent, with the note left empty', async () => {
  await fill('sefa@example.org');
  await user.click(radio(/lend me/i));
  await send();
  expect(submits).toHaveLength(1);
  expect(submits[0].data).toEqual({ name: 'Sefa', email: 'sefa@example.org', torch: 'borrow', note: '' });
});
== hint
Take it one field at a time: two labelled inputs, then a `fieldset`, then a labelled `textarea`.
== hint
`required` on one radio button in a group covers the whole group.
== why
Each question got the field that suits its answer, and the browser checks the answers before anything is sent.
@end

@ask
? Can I change the words in the browser's error message?
Not with HTML or CSS. The browser writes them in the visitor's own language. Your own messages need programming, which is a later step.
? Is a `password` field secure?
It only hides the letters from someone looking at the screen. What protects the password on its way is an address that starts with `https`.
@end

@card Which <code>type</code> fits a phone number, and why not <code>number</code>? :: <code>tel</code>. A phone number isn't an amount, and it can start with 0 or +.
@card What makes radio buttons one group? :: The same <code>name</code>. A <code>fieldset</code> with a <code>legend</code> asks the question.
@card The browser checked the form. Why does the server check again? :: Anyone can send a request without using your page.
