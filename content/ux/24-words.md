---
title: Words in the interface
goal: Write buttons, errors and messages that are understood at a glance and can be translated.
min: 18
v: 2
needs: ux/states, ux/how-people-see
---
Two words on a button can cost someone a year of photos. A photo site shows this box, and someone in a hurry reads only the buttons.

@see html The same question, two pairs of buttons
<section><h2>Are you sure you want to delete?</h2><button>OK</button> <button>Cancel</button></section>
<section><h2>Delete the Wedding album?</h2><button class="danger">Delete album</button> <button>Keep album</button></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { border: 1px solid #ccd4dd; border-radius: 10px; padding: 12px; margin-bottom: 10px; }
h2 { margin: 0 0 10px; font-size: 15px; }
button { font: inherit; padding: 8px 14px; border: 1px solid #7b8794; border-radius: 8px; background: white; color: #1f2933; }
.danger { background: #ac312c; border-color: #ac312c; color: white; }
@end

@quiz A photo site asks "Are you sure you want to delete?" with two buttons. Which pair lets someone answer without reading the question?
- "Yes" and "No" | Yes to what? People who skim press first and read later.
- "OK" and "Cancel" | OK to what? Neither button says that anything will be deleted.
+ "Delete album" and "Keep album" | Right. Each button says what it does, on its own.
- "Confirm" and "Back" | "Confirm" doesn't say what's being confirmed.
== why
People scan. They read buttons, headings and the first few words of a line, so the important word has to be where they look.
@end

## Put the telling word first

People don't read a screen from top to bottom. They're busy paying or booking, so they look for the next thing to press. Every extra word competes with the one that matters.

So **front-load**: put the word that tells things apart at the start.

@word front-load :: Put the most telling word first, as in "Delete account" instead of "If you'd like to close your account".

@see html Read only the first two words of each line
<h2>Buried</h2>
<ul><li>If you would like to change your address</li><li>If you would like to see your orders</li><li>If you would like to close your account</li></ul>
<h2>Front-loaded</h2>
<ul><li>Change address</li><li>See orders</li><li>Close account</li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
h2 { margin: 6px 0 4px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0; padding: 0; }
li { padding: 4px 0; border-bottom: 1px solid #e2e6ec; }
@end

@rule Writing interface text
1. **Buttons are verb plus thing:** "Send invoice", "Save draft".
2. **One word for one thing.** If it's a "basket" here, it isn't a "cart" there.
3. **Plain words**, sentence case, numbers as digits.
4. **Dates with the month as a word:** "3 April". "03/04" means two different days to two readers.
5. The **voice** of your product stays the same. The **tone** changes: relaxed on an empty screen, calm and plain when money is lost.
@end

@quiz A help page lists four links. Which one is found fastest by someone scanning for it?
+ Reset your password | Right. The first words already say what it is.
- How to go about resetting a password | The telling words come fifth and sixth.
- Information regarding passwords | "Information regarding" says nothing, and it's what the eye meets first.
- Click here if you forgot | "Click here" is the same on every link.

@end

## Buttons that say what happens

Before you draw any boxes, write the words. If you can't say what a screen is for in one sentence, a layout won't rescue it. Watch one question get rewritten.

@walk text A phone asks where you are, in three passes
A parking app is about to ask a phone for the driver's location, with its own screen first.
== step
| row Draft: "This application requires access to location services in order to provide an enhanced experience." | OK | Cancel
It's about the application, it offers nothing you could name, and neither button says what happens.
== step
| row Pass 1, plain words: "We need your location to make the app better." | Allow | Don't allow
Shorter, and the buttons say what they do. "Better" still gives no reason to agree.
== step
| row Pass 2, the reason: "We use your location to find car parks near you." | Allow | Don't allow
Now there's a real benefit, and it names one use.
== step
| ask: What should pass 3 add? :: what happens if they say no | a friendly greeting | the legal basis in full
| row Pass 3: "Find car parks near you?" | "We use your location only while the app is open. You can also type a street." | Use my location | Type a street
The heading is the question itself. The line under it answers the worry, and the second button offers a way on instead of a dead end.
@end

Now you rewrite one. This time the action destroys something.

@studio Rewrite a dangerous dialog
This dialog will delete the "Wedding" album and its 48 photos for good. Rewrite it so that someone who reads only the buttons is safe. Say what will be lost and whether it can be undone, and mark the risky button as **Danger**.
== start
main width=form padding=5
  heading "Warning" level=1 size=4
  text "Are you sure you want to proceed?"
  box
    button "OK"
    button "Cancel" look=second
== solution
main width=form padding=5
  heading "Delete the Wedding album?" level=1 size=4
  text "Its 48 photos will be deleted for good. You can't undo this."
  box
    button "Delete 48 photos" look=danger
    button "Keep album" look=second
== tests
const main = () => $('main').textContent;
test('the question names what is being deleted', () => {
  expect($('h1')).toHaveTextContent(/delete/i);
  expect($('h1')).toHaveTextContent(/wedding|album/i);
});
test('the message says what is lost and whether it can come back', () => {
  const said = $$('main p').map((p) => p.textContent).join(' ');
  expect(said).toMatch(/48/);
  expect(said).toMatch(/undo|undone|(get|bring|brought|got) (them |it )?back|revers|recover|restore|for good|permanent|forever/i);
});
test('each button says what it does', () => {
  const [a, b] = $$('main button').map((x) => x.textContent.trim());
  expect($$('main button')).toHaveLength(2);
  for (const t of [a, b]) expect(t).not.toMatch(/^(ok|yes|no|cancel|confirm|submit|continue|proceed)$/i);
  expect(main()).not.toMatch(/are you sure you want to proceed/i);
});
test('only the delete button is marked as dangerous', () => {
  expect($$('button.danger')).toHaveLength(1);
  expect($('button.danger')).toHaveTextContent(/delete|remove/i);
});
== hint
Start with the heading: ask the question with the name in it.
== hint
Name the buttons after their results, such as "Delete 48 photos" and "Keep album", then set **Importance**.
== why
When the action can be undone, a better fix is not to ask at all: delete, then offer **Undo**.
@end

## Errors that help

An error message has two jobs: say what happened and say how to fix it. The UK government's design system also advises against "please", "sorry", "invalid" and "you forgot". They add nothing or point the finger.

@see html Three tries at one message
<h2>Code talk</h2><h1>Error 422: invalid input</h1>
<h2>Plain, but no help</h2><h1>The date is wrong.</h1>
<h2>Says what to do</h2><h1>Add the year, for example 14/03/2027.</h1>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
h2 { margin: 8px 0 2px; font-size: 13px; color: #556070; }
h1 { margin: 0; font-size: 15px; font-weight: 400; color: #ac312c; }
@end

@open A bank transfer form shows **"Error 422: invalid input in field IBAN"** when the account number is one character short. Rewrite it.
== model
"This IBAN is one character short. A German IBAN has 22 characters, and you've entered 21. Check it against the one you were sent."
== rubric
- Says what is wrong in words the customer uses
- Says how to fix it
- Has no code numbers or blame
- Stays short enough to sit beside the field
@end

Long, official words cause the same trouble as error codes. A link's words matter too, because people jump from link to link and read nothing in between.

@inspect Jargon at the library
A notice to members. Click the wording that gets in their way.
== html
<main>
  <h3>Patron account status notification</h3>
  <p class="a">Your borrowing privileges have been temporarily suspended due to the non-remittance of outstanding charges.</p>
  <p class="b">Do not fail to remit payment prior to the 14th.</p>
  <p>You owe €6.40.</p>
  <p class="c">For further information, click <span class="d">here</span>.</p>
</main>
== css
:host { font: 15px/1.6 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 24rem; }
h3 { margin: 0 0 10px; font-size: 18px; }
p { margin: 0 0 10px; }
.d { color: #1f5fbf; text-decoration: underline; }
== issues
h3 :: A heading in office language | Nobody calls themselves a patron. "You can't borrow books until you pay €6.40" says it all.
.a :: Long words hiding a short fact | "You can't borrow right now because you owe money." Put what it means for the reader first.
.b :: Two negatives to untangle | "Do not fail to" makes people stop and reverse it. "Pay by the 14th."
.d :: A link called "here" | Read on its own it says nothing. "See what you were charged for".
== why
A screen reader can list a page's links by themselves, and a sighted reader's eye jumps to them. In both cases "here" is all they get.
@end

## Words for pictures

**Alt text** is a picture's stand-in in words. Software that reads pages aloud says it, and it shows if the picture fails to load. Ask what the picture **does on this page**.

@word alt text :: The words that stand in for a picture, read aloud or shown when the picture can't be.

@pic Which words does this picture need?
<svg viewBox="0 0 460 210">
  <rect class="main" x="10" y="10" width="200" height="42" rx="8"/>
  <text x="110" y="37">Is it a link or button?</text>
  <rect class="box" x="260" y="10" width="190" height="42" rx="8"/>
  <text x="355" y="37">say what it does</text>
  <rect class="main" x="10" y="84" width="200" height="42" rx="8"/>
  <text x="110" y="111">Does it tell something?</text>
  <rect class="box" x="260" y="84" width="190" height="42" rx="8"/>
  <text x="355" y="111">say what it tells</text>
  <rect class="main" x="10" y="158" width="200" height="42" rx="8"/>
  <text x="110" y="185">Only decoration?</text>
  <rect class="box" x="260" y="158" width="190" height="42" rx="8"/>
  <text class="code" x="355" y="185">alt=""</text>
  <path d="M210 31h50M210 105h50M210 179h50M110 52v32M110 126v32"/>
</svg>
== alt
Three questions in order. A link or button says what it does. A picture that carries facts says them. Decoration gets an empty alt text.
@end

An empty `alt=""` tells the software to skip the picture. Leaving `alt` out altogether is different, since some of it then reads the file name.

@sort What should each image's alt text be?
== buckets
Say what it does
Say what it tells
Empty: alt=""
== items
1 A magnifying glass that is the only thing on the search button | "Search". Describing a magnifying glass wouldn't help anyone.
3 A wavy line between two sections | Decoration. Announcing it interrupts.
2 A photo of the only door with step-free access, on a "Getting here" page | The reader needs what it shows: "The step-free entrance is the blue door on Mill Lane".
3 A small envelope beside the visible word "Email" | The word already says it. Alt text would make it "Email Email".
1 The company logo that links to the home page | "Longshore Ferries, home", or similar.
2 A chart showing that Saturday sailings sell out first | Say the point, and give the figures nearby if people need them.
== why
The same photo can need different words on different pages. A picture of a harbour is decoration behind a heading and information in a guide to where to board.
@end

## Words that travel

Translated text is often longer. In IBM's figures, quoted by the W3C, short English texts of up to 10 characters grow to two to three times their length on average in European languages.

@see html One button, three languages
<button>Save</button>
<button>Speichern</button>
<button>Enregistrer</button>
<h2>A button sized for "Save"</h2>
<button class="fixed">Enregistrer</button>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
button { font: inherit; padding: 8px 14px; margin: 0 8px 8px 0; }
h2 { margin: 8px 0 6px; font-size: 13px; color: #556070; }
.fixed { width: 4.2rem; overflow: hidden; white-space: nowrap; padding-inline: 8px; text-align: left; }
@end

So never size a button around one English word. And don't glue sentences together from pieces: other languages order words differently and count differently.

@quiz A developer builds "You have 3 new messages" by joining "You have ", the number, and " new messages". What breaks in translation?
+ Other languages need the words in another order, and have other plural forms | Right. Give translators the whole sentence with a gap for the number. Polish, for one, has more plural forms than English.
- Numbers can't be shown in other languages | They can. Only some are written differently.
- Nothing, if each piece is translated well | A translator who sees "new messages" alone can't know what number comes before it.
@end

@ask
? Can the interface be funny?
A light line on a quiet screen can be nice. Never joke in errors, payments or anything that frightens people, and remember the joke is read every single day.
? "Sign in" or "Log in"?
Either. Pick one, use it everywhere, and pair it with a matching "Sign out" or "Log out".
? An interviewer asks you to improve an error message. How do you answer?
Say what happened, then how to fix it, in the person's words. Drop codes and blame, and put it next to the thing that's wrong.
@end

@card What should a button's label say? :: What pressing it does, in words that make sense on their own.
@card When is <code>alt=""</code> right? :: When the picture is decoration or the text beside it already says the same thing.
@card Why not build sentences from pieces? :: Other languages order words and form plurals differently, so translators need the whole sentence.
@card What are the two jobs of an error message? :: Say what happened and how to fix it.
