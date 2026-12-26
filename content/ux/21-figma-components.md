---
title: "Figma: components and prototypes"
goal: Make a button once and use it everywhere, give it the right settings, and link screens into something people can try.
min: 30
needs: ux/figma-layout, ux/states, ux/flows
---
Your bike app has 15 screens and 40 buttons. The client likes everything, only the buttons should be a little rounder.

If you copied each button, that's 40 changes, and you'll miss two of them. If all 40 come from one **component**, it's one change.

## One original, many copies

@rule Components
1. The original is the **main component**. Make one with `Ctrl` + `Alt` + `K` (Mac: `Cmd` + `Option` + `K`).
2. A copy of it is an **instance**. Change the main component and every instance follows.
3. What you change on an instance, such as its text, is an **override**. It stays when the main component changes.
4. **Detaching** cuts the tie. The copy becomes ordinary shapes and never follows again.
@end

@quiz The main button is blue with the text "Button". On one screen you changed the text to "Unlock". Now you make the main component green. What does that instance show?
+ Green, "Unlock" | Right. The colour comes from the original, and the text is yours. Overrides are kept.
- Green, "Button" | That would make instances useless. Every change would wipe out all your texts.
- Blue, "Unlock" | Only if you had also changed the colour by hand on that instance, or detached it.
@end

## Which settings does it need?

A real button has types, sizes and states, with an icon or without. You add those as **properties**, which show up as neat controls on the right.

| Property | What it changes | Example |
|---|---|---|
| **Variant** | Which drawn version you see | type: main, second. State: normal, hover, disabled |
| **Boolean** | Shows or hides one layer | icon: yes or no |
| **Text** | The words | label: "Unlock" |
| **Instance swap** | Which component sits in a place | icon: lock, bike, phone |
| **Slot** | A free area that you fill with anything | the content of a dialog |

@predict js Every variant is a separate drawing that you have to make and look after. How many are there?
const types = 3;   // main, second, danger
const sizes = 2;   // normal, small
const states = 5;  // normal, hover, pressed, focus, disabled
const icon = 2;    // with, without

console.log("Icon as a variant: " + types * sizes * states * icon);
console.log("Icon as a boolean: " + types * sizes * states);
== options
Icon as a variant: 60\nIcon as a boolean: 30
Icon as a variant: 12\nIcon as a boolean: 10
Icon as a variant: 60\nIcon as a boolean: 32
== output
Icon as a variant: 60
Icon as a boolean: 30
== why
Every new variant property **multiplies** the number of drawings. A boolean adds none, because the icon is one layer that's switched on or off. So use a variant only when the drawing really differs, and booleans, texts and swaps for the rest.
== step 1 2 3 4
| types = 3
| sizes = 2
| states = 5
| icon = 2
Four settings for one button. Each has a few values.
== step 6
| out: Icon as a variant: 60
Each type exists in each size, in each state, with and without an icon: 3 times 2 times 5 times 2.
== step 7
| out: Icon as a boolean: 30
With a boolean the icon doesn't need its own drawings, so the last factor disappears.
@end

@sort Which kind of property?
== buckets
Variant
Boolean
Text
Instance swap
== items
1 A field that's normal, focused or has an error | The border, the message and the colours all differ.
2 A card with or without a "New" badge | One layer, there or not.
3 The heading on a card | Only words change.
4 The icon at the start of a menu item | Same place, another component from the icon set.
1 A switch that's on or off | The knob moves and the colour changes, so these are two drawings.
2 A list row with an optional line of small text | Switch that layer off. With auto layout, the row closes up.
@end

@walk text The button, from a frame to a set
Follow along in the file from the last Figma lesson.
== step
| row Component: Button
Take the button with auto layout, padding 8 and 16, hugging. Make it a component. Add a text property called `label`.
== step
| row Component: Button | label
Put an icon in front of the text, 20 by 20. Add a boolean property called `icon` for its visibility, and an instance swap property for which icon it is.
== step
| row Component: Button | label | icon | which icon
| ask: You add a variant for the state "hover". What will you change in it? :: Only what differs, such as a darker background | Everything, it needs a new label too | Nothing, Figma does it
Choose **Add variant**. Name the property `state`, with the values `normal` and `hover`. Darken the background of the second one. Then add `pressed`, `focus` and `disabled`.
== step
| row Component: Button | label | icon | which icon | state | type
Now a second property, `type`, with `main` and `second`. The set grows to 2 times 5 drawings. Lay them out as a table: types down, states across. Gaps in it are states you've forgotten.
== step
| row Names: Button | not "btn_final2"
Name properties the way the developers do. If their code says `variant="secondary"`, then yours should say that too. Agree on it once and you'll never have to translate again.
@end

## Values with names

You know **tokens** from the colour lessons: `action` is better than `#1f5fbf`. In Figma they're called **variables**. They can hold colours, numbers, texts, and true or false. A **collection** groups them, and **modes** are different sets of values for the same names, such as light and dark.

So `surface` can be white in one mode and nearly black in the other. Switch a frame's mode and the whole screen changes, without a second drawing. Figma lists modes for its paid and Education plans. On the free plan, make the variables anyway and draw the dark theme for the two or three screens you want to show.

@why Why not simply use the colour picker?
Because a picked colour has no reason. When someone asks for a darker blue, you'd have to find out which of 200 blues were buttons and which were links that happened to match. With names, the reason was written down at the moment you made the choice. It's the same idea as the component: decide once, in one place, and let everything else point to it.
@end

## Make it something to try

A **prototype** connects your frames, so that somebody can tap through them. Open the **Prototype** tab, drag from a button to the next screen, and press play.

@rule A prototype for testing
1. Give it a **starting point** for each task.
2. Connect the **happy path and one failure**. The failure teaches you most.
3. Use **real content**: the names, prices and times that the tester could meet.
4. Things you haven't built should do **nothing**. Don't put up "coming soon" signs.
5. Try it on a **real phone**. A mouse hides targets that are too small.
6. Keep movement simple: the new screen comes from where you're heading. Anything fancy makes people talk about the animation.
@end

@sort Would you build it into the first prototype?
== buckets
Yes
Not yet
== items
1 Payment refused, then a second try | A moment when people get lost. Test it early.
2 A bouncing bike while the page loads | It takes an hour and answers no question.
1 The names of real streets near the tester | People behave as if it were real when it could be.
2 The settings page | Nobody needs it for this task.
2 All 60 states of the button | The normal and the disabled one are enough to try a flow.
1 The way back from every screen on the path | The first thing people do when they're unsure is to go back.
@end

@inspect The file that comes with the job
You've been hired, and this is the component page you inherit. Click what will cause trouble.
== html
<main>
  <h3>Components</h3>
  <div class="row"><span class="n1">Button</span><button class="p">Save</button><button class="s">Cancel</button></div>
  <div class="row"><span class="n2">Button copy 3</span><button class="q">Save</button></div>
  <div class="row"><span class="n3">Group 118</span><i class="field">Email</i></div>
  <div class="row"><span class="n4">Button with icon / Button without icon / Button with icon small</span></div>
  <p class="missing">States: normal</p>
</main>
== css
:host { font: 14px/1.5 system-ui, sans-serif; color: #1b2430; }
main { padding: 18px; max-width: 24rem; display: grid; gap: 12px; }
h3, p { margin: 0; }
.row { display: flex; align-items: center; gap: 10px; border: 1px solid #d5dbe2; border-radius: 10px; padding: 10px; }
button { font: inherit; border: 0; padding: 7px 14px; border-radius: 8px; background: #1f5fbf; color: white; }
.s { background: none; box-shadow: inset 0 0 0 1.5px #1f5fbf; color: #1f5fbf; }
.q { background: #2467c9; border-radius: 5px; }
.field { font-style: normal; border: 1px solid #8d99a6; border-radius: 6px; padding: 6px 30px 6px 10px; }
== issues
.q :: Almost the same button | A slightly different blue and rounder corners. Somebody detached a copy, and now two buttons live side by side.
.n3 :: A group, not a component | Every form has its own copy of this field. Find them all, or nobody can change it.
.n4 :: Three components for one button | With and without an icon is a boolean, small is a variant. One component would do.
.missing :: One state only | What do hover, focus, disabled and loading look like? The developers have invented them by now. Ask to see.
== why
The first row is right: one button, two types, a proper name. Tidying a file like this is a good first task in a job. You learn the product, and everybody will thank you.
@end

@open Link five of your own screens into a prototype and give it to one person, without explaining. What happened?
== model
I linked map, bike, payment, card refused and riding. I gave my flatmate the phone and said, "You're late, rent the red bike." He tapped the picture of the bike three times. Only the small button worked. On "card refused" he went back to the map instead of trying another card, because "Use another card" looked like a caption. Two changes: the whole card can be tapped, and the second card is now a real button.
== rubric
- Gave a task, and no instructions
- Tried it on a phone
- Says what the person did, not what they said they liked
- Names a change that follows from it
@end

@ask
? When should something become a component?
When you use it the third time, or when it has states. Too early is a nuisance, because you keep changing it. Too late means hunting for copies.
? Do I need 60 variants for my portfolio?
No. One button with its states, one field, one card and one dialog, done properly and shown on one tidy page, say more than a hundred half-finished ones.
? What does Smart animate do?
It looks for layers with the same name on two frames and moves them from the first place to the second. That's why names matter here too. Use it for things that really move, such as a card opening into a page.
@end

@card What happens to your text on an instance when the main component changes? :: It stays. Changes made on an instance are overrides, and they're kept.
@card Why should an optional icon be a boolean and not a variant? :: Every variant property multiplies the number of drawings. A boolean adds none.
@card What should things do that aren't built yet, in a test prototype? :: Nothing. People then go on looking for the right way, and that's what you want to see.
