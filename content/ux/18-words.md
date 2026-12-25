---
title: Words in the interface
goal: Write buttons, errors and messages that are understood at a glance and can be translated.
min: 25
needs: ux/states, ux/how-people-see
---
Two words on a button can cost someone a year of photos.

@quiz A photo site asks "Are you sure you want to delete?" with two buttons. Which pair lets someone answer without reading the question?
- "Yes" and "No" | Yes to what? People who skim press first and read later.
- "OK" and "Cancel" | OK to what? Neither button says that anything will be deleted.
+ "Delete album" and "Keep album" | Right. Each button says what it does, on its own.
- "Confirm" and "Back" | "Confirm" doesn't say what's being confirmed.
== why
People scan. They read buttons, headings and the first few words of a line, so the important word has to be where they look.
@end

Words are part of the design. Write them before you draw boxes: if you can't say what a screen is for in a sentence, a layout won't rescue it.

@why Why so few words get read
Someone using your screen is in the middle of something else: paying, booking, leaving for a train. They came to act, so they look for the next thing to press and take the words that seem to lead there.

Every extra word competes with the one that matters. Plain words help experts too: in Nielsen Norman Group's study of specialists, they also wanted text that was short and quick to scan.
@end

@rule Writing interface text
1. **Front-load.** Put the word that tells them apart first: "Delete account", not "If you would like to close your account".
2. **Buttons are verb plus thing:** "Send invoice", "Save draft".
3. **One word for one thing**, everywhere. If it's a "basket" here, it isn't a "cart" there.
4. **Sentence case**, plain words, numbers as digits.
5. **Write dates with the month as a word:** "3 April". "03/04" is March to one reader and April to another.
6. The **voice** (how your product sounds) stays the same. The **tone** changes with the moment: relaxed on an empty screen, plain and calm when money is lost.
@end

@walk text A permission request in three passes
A parking app is about to ask a phone for the driver's location, with its own screen first.
== step
| row Draft: "This application requires access to location services in order to provide an enhanced experience." | OK | Cancel
It's about the application, it promises nothing you could name, and neither button says what happens.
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

## Errors

An error message has two jobs: say what happened and say how to fix it. The UK government's design system also advises against "please", "sorry", "invalid" and "you forgot", which add nothing or point the finger.

@open A bank transfer form shows **"Error 422: invalid input in field IBAN"** when the account number is one character short. Rewrite it.
== model
"This IBAN is one character short. A German IBAN has 22 characters, and you've entered 21. Check it against the one you were sent."
== rubric
- Says what is wrong in words the customer uses
- Says how to fix it
- Has no code numbers or blame
- Stays short enough to sit beside the field
@end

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

**Alt text** is the text in an image's `alt` attribute. A screen reader says it, and it shows if the image fails to load. Ask what the image **does on this page**.

1. It's a link or button: say where it goes or what it does.
2. It carries information: say that information.
3. It's decoration, or the text beside it already says it: `alt=""`, so screen readers skip it. Leaving the attribute out is different, since some then read the file name.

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

Translated text is often longer. In IBM's figures, quoted by the W3C, English strings of up to 10 characters grow to **two to three times** their length on average in European languages, so never size a button around one English word. And don't glue sentences together from pieces: other languages order words differently and have other plural rules.

JavaScript's `Intl` tools know the rules for each language, called a **locale**, such as `en-GB` or `pl`.

@predict js One date, two readers
const day = new Date(Date.UTC(2027, 2, 4));
const options = { day: "numeric", month: "long", timeZone: "UTC" };
console.log(new Intl.DateTimeFormat("en-GB", options).format(day));
console.log(new Intl.DateTimeFormat("en-US", options).format(day));
== options
4 March\nMarch 4
2 April\nApril 2
4 March\n4 March
3 April\nApril 3
== output
4 March
March 4
== why
Months count from 0 in JavaScript's `Date`, so 2 is March. The locale decides the order. Because the month is a word, neither reader can mistake which number is which.
@end

@code js Count in two languages
English has two plural forms. Polish has more. `Intl.PluralRules` knows which to use: `new Intl.PluralRules('pl').select(5)` returns `'many'`. Finish `say` so that it picks the right whole sentence from `messages` and puts the number where `{n}` is.
== starter
const messages = {
  en: { one: "{n} seat left", other: "{n} seats left" },
  pl: { one: "Zostało {n} miejsce", few: "Zostały {n} miejsca", many: "Zostało {n} miejsc", other: "Zostało {n} miejsca" },
};

function say(locale, n) {
  return n + " seat" + (n === 1 ? "" : "s") + " left";
}
== solution
const messages = {
  en: { one: "{n} seat left", other: "{n} seats left" },
  pl: { one: "Zostało {n} miejsce", few: "Zostały {n} miejsca", many: "Zostało {n} miejsc", other: "Zostało {n} miejsca" },
};

function say(locale, n) {
  const form = new Intl.PluralRules(locale).select(n);
  return messages[locale][form].replace("{n}", n);
}
== tests
check("one, in English", say("en", 1), "1 seat left");
check("zero, in English", say("en", 0), "0 seats left");
check("one, in Polish", say("pl", 1), "Zostało 1 miejsce");
check("two, in Polish", say("pl", 2), "Zostały 2 miejsca");
check("five, in Polish", say("pl", 5), "Zostało 5 miejsc");
check("22 goes like 2", say("pl", 22), "Zostały 22 miejsca");
check("12 does not", say("pl", 12), "Zostało 12 miejsc");
== hint
First get the form: `new Intl.PluralRules(locale).select(n)`.
== hint
Look up `messages[locale][form]`, then `.replace("{n}", n)`.
== wrong
const messages = {
  en: { one: "{n} seat left", other: "{n} seats left" },
  pl: { one: "Zostało {n} miejsce", few: "Zostały {n} miejsca", many: "Zostało {n} miejsc", other: "Zostało {n} miejsca" },
};
function say(locale, n) {
  return messages[locale][n === 1 ? "one" : "other"].replace("{n}", n);
}
== why
Keep every sentence whole, with named gaps, so a translator can move the gap. Dates, numbers and money have their own `Intl` tools for the same reason.
@end

@ask
? Can the interface be funny?
A light line on a quiet screen can be nice. Never joke in errors, payments or anything that frightens people, and remember the joke is read every single day.
? "Sign in" or "Log in"?
Either. Pick one, use it everywhere, and pair it with a matching "Sign out" or "Log out". Mixing them makes people wonder if they differ.
? Should labels end with a colon or a full stop?
Buttons, labels and headings usually take neither. Full sentences take a full stop. Choose a rule and write it down, because this is house style and not evidence.
@end

@card What should a button's label say? :: What pressing it does, in words that make sense on their own.
@card When is <code>alt=""</code> right? :: When the image is decoration or the text beside it already says the same thing.
@card Why not build sentences from pieces in code? :: Other languages order words and form plurals differently, so translators need the whole sentence.
@card What are the two jobs of an error message? :: Say what happened and how to fix it.
