---
title: Forms
goal: Build a form with labelled boxes that sends its answers.
min: 15
v: 2
---
The community garden on Alder Road has twelve plots and more neighbours than that who want one. Until now the waiting list was a sheet of paper in the shed. The gardeners want people to join it from the web page instead.

That takes a **form**, written `<form>`: the part of a page where the visitor types something and sends it. Here is theirs. Type in both boxes, press the button, and then look at the address bar above the page.

@demo html The waiting list
Fill it in and press **Join the list**. Watch the address change.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Plot waiting list</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Join the waiting list</h1>
    <form>
      <label for="who">Your name</label>
      <input id="who" name="who">
      <label for="street">Your street</label>
      <input id="street" name="street">
      <button>Join the list</button>
    </form>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #24301f; background-color: #f4f7ee; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d8e0cc; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; border: 1px solid #76846c; border-radius: 8px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #2f5d34; border: 0; border-radius: 8px; }
== tests
test('the answers go into the address', async () => {
  await user.type(screen.getByLabelText('Your name'), 'Ana');
  await user.type(screen.getByLabelText('Your street'), 'Alder Road');
  await user.click(screen.getByRole('button'));
  expect(submits[0].url).toContain('who=Ana&street=Alder+Road');
});
== why
Your answers are now at the end of the address. By the end of this lesson you'll know which line of the HTML put each part there.
@end

@word ~form, forms :: A part of a page that asks the visitor for something and sends the answers, such as a sign-up or a search.

## A box to type in

A box to type in is an `<input>`. Like `img`, it has no closing tag, because nothing goes inside it. The visitor's typing does.

Put your inputs inside a `<form>` element. The form is the envelope: everything inside it gets sent together.

@pic A form holds its boxes and its button
<svg viewBox="0 0 440 210">
  <rect class="dash" x="20" y="30" width="300" height="170" rx="12"/>
  <text class="code start" x="20" y="20">&lt;form&gt;</text>
  <rect class="box" x="44" y="50" width="252" height="38" rx="6"/>
  <text class="code" x="170" y="74">&lt;input&gt;</text>
  <rect class="box" x="44" y="100" width="252" height="38" rx="6"/>
  <text class="code" x="170" y="124">&lt;input&gt;</text>
  <rect class="main" x="44" y="150" width="252" height="34" rx="6"/>
  <text class="code" x="170" y="172">&lt;button&gt;</text>
  <path d="M334 115h40"/>
  <path class="solid" d="M374 107l12 8-12 8z"/>
  <text x="412" y="121">sent</text>
</svg>
== alt
A form drawn as a dashed frame around two inputs and a button, with an arrow leaving it that says sent.
@end

@web html One box for the seed swap
Under the question, add a `form` with one `input` inside it. Then type something in your new box.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Seed swap</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Seed swap</h1>
    <p>What seeds are you bringing?</p>

  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #24301f; background-color: #f4f7ee; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d8e0cc; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; border: 1px solid #76846c; border-radius: 8px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #2f5d34; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Seed swap</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Seed swap</h1>
    <p>What seeds are you bringing?</p>
    <form>
      <input>
    </form>
  </body>
</html>
== wrong index.html | the input on its own, with no form around it
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Seed swap</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Seed swap</h1>
    <p>What seeds are you bringing?</p>
    <input>
  </body>
</html>
== tests
test('there is a box to type in', () => {
  expect($('input'), 'Add an <input>').toBeTruthy();
});
test('the box is inside a form', () => {
  expect($('form input'), 'Put the <input> between <form> and </form>').toBeTruthy();
});
== hint
Three lines: `<form>`, `<input>`, `</form>`.
== why
A box on its own lets people type, and then nothing can happen to what they typed. The form is what will send it.
@end

## Give every box a label

An empty box doesn't say what it wants. Words next to it help, and the words should be a `<label>`: an element that belongs to one box.

You tie the two together with a pair of attributes. The box gets an `id`, a name that only one element on the page may have. The label gets `for`, with the same name.

@anatomy html A label and its box
<label for="street">Your street</label>
<input id="street">
== part for="street" :: Points at | Which box these words belong to.
== part Your street :: The words | What the visitor reads.
== part id="street" :: The box's id | The same word as in `for`, letter for letter.
@end

@word ~label, labels :: The words that belong to one box in a form, such as "Your street".

Once they're tied, two good things happen. Clicking the words puts the cursor in the box. And a screen reader says "Your street" when somebody lands on the box, instead of only "edit text".

@web html Label the tool shed
These two boxes have loose words over them. Turn each `p` into a label for its box: **Your name** and **Tool**.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Borrow a tool</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Borrow a tool</h1>
    <form>
      <p>Your name</p>
      <input>
      <p>Tool</p>
      <input>
      <button>Ask for it</button>
    </form>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #24301f; background-color: #f4f7ee; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d8e0cc; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; border: 1px solid #76846c; border-radius: 8px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #2f5d34; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Borrow a tool</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Borrow a tool</h1>
    <form>
      <label for="name">Your name</label>
      <input id="name">
      <label for="tool">Tool</label>
      <input id="tool">
      <button>Ask for it</button>
    </form>
  </body>
</html>
== wrong index.html | labels with no for, so they belong to no box
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Borrow a tool</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Borrow a tool</h1>
    <form>
      <label>Your name</label>
      <input id="name">
      <label>Tool</label>
      <input id="tool">
      <button>Ask for it</button>
    </form>
  </body>
</html>
== wrong index.html | the same id on both boxes
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Borrow a tool</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Borrow a tool</h1>
    <form>
      <label for="box">Your name</label>
      <input id="box">
      <label for="box">Tool</label>
      <input id="box">
      <button>Ask for it</button>
    </form>
  </body>
</html>
== tests
test('each box has a label of its own', () => {
  const [a, b] = $$('input');
  expect(screen.getByLabelText(/your name/i), 'The words "Your name" should belong to the first box').toBe(a);
  expect(screen.getByLabelText(/tool/i), 'The word "Tool" should belong to the second box').toBe(b);
});
test('clicking the words puts the cursor in the box', async () => {
  await user.click(screen.getByText(/^tool$/i));
  expect($$('input')[1]).toHaveFocus();
});
== hint
`<label for="name">Your name</label>` and then `<input id="name">`.
== hint
The second pair needs a different word, such as `tool`, in both `for` and `id`.
== why
Each label now points at exactly one box. Click the words and see.
@end

### A hint isn't a label

An input can show grey words inside itself, with the attribute `placeholder`. It's meant for an example of an answer, such as `placeholder="12 Alder Road"`.

@pic What's left once you start typing
<svg viewBox="0 0 440 170">
  <text class="soft start" x="20" y="26">Only a placeholder</text>
  <rect class="box" x="20" y="40" width="180" height="40" rx="8"/>
  <text class="start" x="34" y="66">Maya</text>
  <text class="soft start" x="20" y="120">What was this box for?</text>
  <text class="start" x="240" y="26">Your name</text>
  <rect class="good" x="240" y="40" width="180" height="40" rx="8"/>
  <text class="start" x="254" y="66">Maya</text>
  <text class="soft start" x="240" y="120">The label stays.</text>
</svg>
== alt
Two filled boxes. The one with only a placeholder has no words left around it. The one with a label still says Your name.
@end

The grey words vanish with the first letter typed. So use a placeholder for an extra hint, and always keep the label.

## What happens on sending

A `<button>` inside a form sends it. So does pressing Enter in one of its boxes.

The browser then collects each answer with the name of its box. You give that name with the attribute `name`. It's what the answer is called once it leaves the page.

@anatomy text The address after sending
list.html?who=Ana&street=Alder+Road
== part ? :: Start of the answers | Everything after it was typed or chosen.
== part who=Ana :: One answer | The box's `name`, an equals sign and what was typed.
== part & :: And | Comes between one answer and the next.
== part Alder+Road :: A space | Spaces can't be in an address, so each becomes `+`.
@end

That's where this lesson's forms send answers: into the address. A real site has a program on its server that reads them, and here would add Ana to the waiting list.

### id and name do different jobs

@pic One box, two names
<svg viewBox="0 0 460 190">
  <rect class="box" x="20" y="70" width="110" height="44" rx="8"/>
  <text x="75" y="97">label</text>
  <rect class="main" x="190" y="70" width="110" height="44" rx="8"/>
  <text x="245" y="97">input</text>
  <path d="M130 92h60"/>
  <text class="code" x="160" y="58">id</text>
  <path d="M300 92h54"/>
  <path class="solid" d="M354 84l12 8-12 8z"/>
  <text class="code" x="330" y="58">name</text>
  <rect class="box" x="370" y="70" width="70" height="44" rx="8"/>
  <text x="405" y="97">server</text>
  <text class="soft" x="160" y="152">stays on the page</text>
  <text class="soft" x="355" y="152">travels with the answer</text>
</svg>
== alt
The id ties the label to the input and stays on the page. The name goes with the answer to the server.
@end

A box without a `name` is left out when the form is sent. There's no warning. The visitor types, presses the button, and that answer is gone.

@quiz A box is `<input id="phone">` with a label. The visitor types a number and sends. What arrives?
- `phone=5550142` | That would take `name="phone"`. The `id` is only for the page.
+ Nothing from this box | Right. No `name`, so the browser leaves it out without a word.
- `5550142` on its own | Answers always travel as a name and a value together.

@end

@web html The rota that forgets
The watering rota has two labelled boxes, and nothing arrives. Give the first box the name `person` and the second the name `day`, and add a button that says **Sign up**.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watering rota</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Water the beds</h1>
    <form>
      <label for="person">Your name</label>
      <input id="person">
      <label for="day">Day you can come</label>
      <input id="day">

    </form>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #24301f; background-color: #f4f7ee; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d8e0cc; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; border: 1px solid #76846c; border-radius: 8px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #2f5d34; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watering rota</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Water the beds</h1>
    <form>
      <label for="person">Your name</label>
      <input id="person" name="person">
      <label for="day">Day you can come</label>
      <input id="day" name="day">
      <button>Sign up</button>
    </form>
  </body>
</html>
== wrong index.html | a button, and still no names
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watering rota</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Water the beds</h1>
    <form>
      <label for="person">Your name</label>
      <input id="person">
      <label for="day">Day you can come</label>
      <input id="day">
      <button>Sign up</button>
    </form>
  </body>
</html>
== wrong index.html | the button outside the form, where it sends nothing
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watering rota</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Water the beds</h1>
    <form>
      <label for="person">Your name</label>
      <input id="person" name="person">
      <label for="day">Day you can come</label>
      <input id="day" name="day">
    </form>
    <button>Sign up</button>
  </body>
</html>
== tests
test('there is a Sign up button', () => {
  expect(screen.getByRole('button', { name: /sign up/i })).toBeTruthy();
});
test('both answers are sent with their names', async () => {
  await user.type(screen.getByLabelText(/your name/i), 'Kofi');
  await user.type(screen.getByLabelText(/day/i), 'Monday');
  await user.click(screen.getByRole('button', { name: /sign up/i }));
  expect(submits, 'Nothing was sent. Is the button inside the form?').toHaveLength(1);
  expect(submits[0].data).toEqual({ person: 'Kofi', day: 'Monday' });
});
== hint
`name="person"` goes inside the first `input` tag, next to the `id`.
== hint
The button is `<button>Sign up</button>`, on a line before `</form>`.
== why
Press your button and read the address: `person=` and `day=`, each with what you typed.
@end

## On your own

The gardeners have one more job for you: the open day. Everything you need is above.

@web html Who's coming on Sunday?
Under the two lines of text, build a form:

1. Three boxes with the labels **Name**, **Email** and **What you'll bring to share**.
2. Name the answers `name`, `email` and `bring`.
3. A button that says **Count me in**.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open day</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Come to the open day</h1>
    <p>Sunday at two. Tell us you're coming.</p>

  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 26rem; margin: 0 auto; padding: 24px 20px; color: #24301f; background-color: #f4f7ee; }
h1 { font-size: 1.75rem; line-height: 1.2; margin-top: 0; }
form { background-color: white; border: 1px solid #d8e0cc; border-radius: 16px; padding: 20px; }
label { display: block; font-weight: 600; margin-top: 16px; }
input { display: block; width: 100%; box-sizing: border-box; font-family: inherit; font-size: 1rem; padding: 10px 12px; margin-top: 4px; border: 1px solid #76846c; border-radius: 8px; }
button { display: block; width: 100%; margin-top: 20px; padding: 12px; font-family: inherit; font-size: 1rem; font-weight: 600; color: white; background-color: #2f5d34; border: 0; border-radius: 8px; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open day</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Come to the open day</h1>
    <p>Sunday at two. Tell us you're coming.</p>
    <form>
      <label for="name">Name</label>
      <input id="name" name="name">
      <label for="email">Email</label>
      <input id="email" name="email">
      <label for="bring">What you'll bring to share</label>
      <input id="bring" name="bring">
      <button>Count me in</button>
    </form>
  </body>
</html>
== wrong index.html | placeholders in place of labels
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open day</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Come to the open day</h1>
    <p>Sunday at two. Tell us you're coming.</p>
    <form>
      <input name="name" placeholder="Name">
      <input name="email" placeholder="Email">
      <input name="bring" placeholder="What you'll bring to share">
      <button>Count me in</button>
    </form>
  </body>
</html>
== wrong index.html | ids for the labels, and no names for the server
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Open day</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Come to the open day</h1>
    <p>Sunday at two. Tell us you're coming.</p>
    <form>
      <label for="name">Name</label>
      <input id="name">
      <label for="email">Email</label>
      <input id="email">
      <label for="bring">What you'll bring to share</label>
      <input id="bring">
      <button>Count me in</button>
    </form>
  </body>
</html>
== tests
const box = (l) => screen.getByLabelText(l);
test('three boxes, each with its label', () => {
  expect(box(/^name/i).tagName).toBe('INPUT');
  expect(box(/email/i).tagName).toBe('INPUT');
  expect(box(/bring/i).tagName).toBe('INPUT');
  expect($$('input')).toHaveLength(3);
});
test('Count me in sends all three answers', async () => {
  await user.type(box(/^name/i), 'Priya');
  await user.type(box(/email/i), 'priya@example.org');
  await user.type(box(/bring/i), 'Plum cake');
  await user.click(screen.getByRole('button', { name: /count me in/i }));
  expect(submits).toHaveLength(1);
  expect(submits[0].data).toEqual({ name: 'Priya', email: 'priya@example.org', bring: 'Plum cake' });
});
== hint
Start with `<form>` and `</form>`. Each question is then two lines: a `label` and an `input`.
== hint
The first pair is `<label for="name">Name</label>` and `<input id="name" name="name">`.
== why
That's a working form. Each box has words that belong to it and a name that travels with the answer.
@end

@ask
? Why are the answers visible in the address? What about passwords?
Putting them in the address is what a form does unless you tell it otherwise. It suits a search. For anything private, a form is set to send the answers out of sight instead, with `method="post"`, which needs a server to receive it.
? Why did the `@` in my email turn into `%40`?
Some characters have a special meaning in an address, so the browser writes them as a code. The server turns them back.
? Do the `id` and the `name` have to be the same word?
No. They're often the same because it's less to remember, and they're still used by different things.
@end

@card What does <code>for</code> on a label do? :: It ties the label to the box whose <code>id</code> is the same word.
@card A form is sent and one answer is missing. What do you check? :: Whether that box has a <code>name</code>.
@card Why isn't a placeholder enough? :: It disappears as soon as someone types, and it isn't a label.
