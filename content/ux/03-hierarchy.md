---
title: What people see first
goal: Rank a screen's content and make that order visible.
min: 28
needs: ux/parts-of-a-page, ux/how-people-see
---
You know that eyes jump around a screen and land on strong differences first. That means a screen already has an order of reading before anyone reads a word. The order is called **visual hierarchy**, and you control it whether you mean to or not.

Try it. Read the page below, then tick **Squint**, which blurs it the way half-closed eyes would.

@demo html The squint test
Which things are still there when you can't read the words?
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <input type="checkbox" id="squint"> <label for="squint">Squint</label>
  <main>
    <p class="quiet">Ticket 4 of 5 in your queue</p>
    <h1>Refund not received</h1>
    <p class="quiet">Priya Nair · opened 2 days ago</p>
    <p>I cancelled on Monday and the money still isn't back in my account.</p>
    <p class="row"><button class="main">Reply</button> <button>Close ticket</button></p>
  </main>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
main { max-width: 26rem; }
h1 { font-size: 30px; line-height: 1.2; margin: 4px 0; }
p { margin: 0 0 12px; }
.quiet { color: #556070; font-size: 14px; }
.row { display: flex; gap: 12px; }
button { font: inherit; padding: 10px 18px; border: 1px solid #1f5fbf; border-radius: 8px; background: white; color: #1f5fbf; }
.main { background: #1f5fbf; color: white; }
label { font-size: 14px; }
main { margin-top: 20px; }
#squint:checked ~ main { filter: blur(5px); }
== tests
test('ticking Squint blurs the page', async () => {
  expect(css('main', 'filter')).toBe('none');
  await user.click(screen.getByLabelText('Squint'));
  expect(css('main', 'filter')).toContain('blur');
});
== why
The title and the filled button survive. The dates and the queue number fade into the background, which is right: they're there when you want them. This is the **squint test**, and it works on any design, including a sketch.
@end

## Rank the content before you style it

Start by finishing this sentence: "Someone opens this screen to ___." Then sort everything on the screen into three ranks: **first** (the answer or the main action), **second** (what they need next), and **the rest**. The squint test should show your first rank, then your second.

You have these **levers** to show the ranks:

- **Size.** Bigger is seen sooner.
- **Weight.** Heavy letters stand out among light ones.
- **Colour and contrast.** A dark or strong colour on a calm page pulls the eye.
- **Position.** In languages read left to right, the top left gets looked at early.
- **Space.** Something with room around it looks like it matters.
- **Depth.** A shadow lifts something above the page, as a menu or dialog does.

@rule How the levers work
1. A lever works only as a **difference** from what's around it. One bold line among plain ones stands out. Ten bold lines don't.
2. Give the first rank **two** levers, such as size and weight, so it wins without doubt.
3. To push something down, soften its colour or weight **before** you shrink it. Tiny text becomes unreadable, while grey-blue text of the same size stays readable and steps back.
4. A button's look shows its rank: **one filled** (primary) button per view, **outlined** for the second choice, a **link** look for the third.
@end

@why Why difference is the whole trick
Attention is limited, and your peripheral vision can't read. What it can do is detect contrast: something darker, bigger or more colourful than its neighbours. A lever that's applied everywhere removes the contrast it depends on, so the eye has nowhere to start and goes through things one by one.

The idea that the one different item is remembered has a name, the **Von Restorff effect**. It's also why you get to use it about once per screen.
@end

@quiz A clinic's appointment screen has a bold blue title, bold blue times, a bold blue address and two bold blue buttons. The team says people miss the time. What's the best first move?
- Make the time even bigger than everything else | It might win for a while, but it's still competing with four other loud things, and the next complaint will start another size race.
+ Make everything except the time quieter | Right. Taking emphasis away is what gives the time something to stand out against.
- Show the time in red | Red is read as a warning. It adds one more colour to a screen that already has too much going on.
- Put a box around the time | A box is one more shape to notice. Try removing noise before adding any.
@end

## One parcel screen, one lever at a time

@walk text Someone wants to know when a parcel will arrive
== step
| row Facts: arriving today 13:00 to 15:00 | out for delivery | address | tracking number | change delivery | rate us
Write down everything the screen holds, all equally styled. Squinting at this shows six grey bars.
== step
| row First: arriving today 13:00 to 15:00
| row Second: out for delivery | change delivery
| row Rest: address | tracking number | rate us
Rank them. The person opened the screen to ask **when**, so the time is first. What they might do about it is second.
== step
| row Levers on the time: size, weight
| ask: After the time gets size and weight, what's the cheapest next step? :: quieten the tracking number and the rest | make the status just as big | turn the time red
Make the time large and bold. Squint: it survives, but the tracking number still competes.
== step
| row Levers on the rest: quieter colour, smaller but readable
The tracking number and address turn grey-blue at 14px. They're still there, and the time now stands alone.
== step
| row Buttons: Change delivery filled | Rate us as a link
One button is filled. Squint again: the time first, then the button. That matches the ranks you wrote down.
@end

Try the same moves yourself, one at a time.

@demo html Add one lever at a time
Tick the boxes from the top, squinting after each one. Which one changes the most? Then untick all but **Size** and see what still competes.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p class="tools">
    <label><input type="checkbox" id="size"> Size</label>
    <label><input type="checkbox" id="weight"> Weight</label>
    <label><input type="checkbox" id="quiet"> Quieten the rest</label>
    <label><input type="checkbox" id="space"> Space</label>
    <label><input type="checkbox" id="fill"> One filled button</label>
    <label><input type="checkbox" id="squint"> Squint</label>
  </p>
  <main>
    <p>Out for delivery</p>
    <p class="when">Arriving today, 13:00 to 15:00</p>
    <p class="rest">14 Juniper Close</p>
    <p class="rest">Tracking number PP-4471-9920</p>
    <p><button class="change">Change delivery</button> <button>Rate us</button></p>
  </main>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; }
.tools { display: flex; flex-wrap: wrap; gap: 12px; font-size: 14px; }
main { max-width: 22rem; }
main p { margin: 0 0 4px; }
button { font: inherit; padding: 8px 14px; border: 1px solid #1f5fbf; border-radius: 8px; background: white; color: #1f5fbf; }
body:has(#size:checked) .when { font-size: 28px; line-height: 1.2; }
body:has(#weight:checked) .when { font-weight: 700; }
body:has(#quiet:checked) .rest { font-size: 14px; color: #556070; }
body:has(#space:checked) .when { margin: 8px 0 24px; }
body:has(#fill:checked) .change { background: #1f5fbf; color: white; }
body:has(#squint:checked) main { filter: blur(4px); }
== tests
test('each box applies one lever', async () => {
  const size = () => parseFloat(css('.when', 'fontSize'));
  expect(size()).toBe(16);
  await user.click(screen.getByLabelText('Size'));
  expect(size()).toBe(28);
  await user.click(screen.getByLabelText('Weight'));
  expect(css('.when', 'fontWeight')).toBe('700');
  await user.click(screen.getByLabelText('Quieten the rest'));
  expect(css('.rest', 'color')).toBe('rgb(85, 96, 112)');
  await user.click(screen.getByLabelText('One filled button'));
  expect(css('.change', 'backgroundColor')).toBe('rgb(31, 95, 191)');
});
== why
No single box does the whole job. Size and weight raise the answer, and quieting the rest removes the competition.
@end

## Labels usually matter less than values

A form or summary often shows a **label** and a **value**: "Date:" and "4 March". People want the value. Often the value says what it is, so "Due 4 March" needs no separate "Date:". Where a label must stay, make it the quieter of the two.

@spot css In this order summary, people's eyes stick on the words "Order", "Total" and "Arrives". Which line causes it?
== code
dl { display: grid; gap: 4px 12px; grid-template-columns: auto 1fr; }  ~~ Two columns keep each label next to its value.
dt { font-weight: 800; color: #1f2933; } /*!!*/
dd { margin: 0; font-size: 16px; color: #1f2933; }  ~~ The values are readable. They stay as strong as the body text.
.total { font-size: 20px; font-weight: 700; }  ~~ The total is the one value that ranks above the others, so it gets two levers.
== why
`dt` holds the labels, and this line makes them the heaviest words on the card. Give them a normal weight and a quieter colour, such as `#556070`, and the values come forward with no change to them.
@end

@inspect Where did your eye go first?
Someone opens this to answer one question: **when will my parcel arrive?** Click the four things that get in the way.
== html
<header><b>ParcelPoint</b><span>Help</span></header>
<main>
  <div class="promo">SEND A PARCEL THIS WEEK AND SAVE 20%</div>
  <p class="ref">TRACKING NUMBER PP-4471-9920-GB</p>
  <p class="status">Out for delivery. Arriving today between 13:00 and 15:00.</p>
  <p class="row"><button>Change delivery</button><button>Rate us</button><button>Share</button></p>
  <p class="legal">Terms of carriage apply. See our <u>conditions</u>.</p>
</main>
== css
:host { font: 15px/1.45 system-ui, sans-serif; color: #1f2933; background: #fbfaf8; }
header { display: flex; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #d9dce2; }
main { display: grid; gap: 14px; padding: 16px; }
.promo { background: #c2185b; color: white; font-weight: 800; font-size: 22px; line-height: 1.2; padding: 18px; border-radius: 10px; }
.ref { margin: 0; font-size: 20px; font-weight: 800; }
.status { margin: 0; font-size: 13px; color: #556070; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; }
button { font: inherit; font-weight: 700; padding: 10px 14px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
.legal { margin: 0; font-size: 12px; color: #646b75; }
== issues
.promo :: An advert is the loudest thing | It's large, saturated and first, so it wins every glance. Move it below the answer and calm it down.
.ref :: A code that outranks the answer | Nobody opens the page to read this number. Keep it, small and quiet, for the day they need to quote it.
.status :: The answer is small, pale text | This is why the page exists. It should be the biggest thing here, with the time easy to pick out.
.row :: Three buttons that look equally urgent | "Rate us" is dressed like "Change delivery". Give one button the filled style and the others a quieter one.
== why
Every problem here is about order. The words are all correct.
@end

## Level and size are two decisions

A heading's **level** (`h1`, `h2`) says where it sits in the page's outline. Its **size** says how loud it is. Choose the level by structure, then set the size by importance. In the page builder, those are two separate settings.

@studio Put this loan page in order
A borrower opens this to find out **when the book is due** and to **renew it**. Right now the loan number shouts and three buttons compete. Fix it with the settings. You don't need to add anything.
== start
page padding=4 gap=4
header
  text "Northside Library" weight=bold
main gap=3
  heading "The Glass Garden" level=1 size=2
  text "Due back Friday 8 January" tone=quiet size=1
  text "Loan number 88213-B" size=4 weight=bold
  box
    button "Renew for 3 weeks"
    button "Report as lost"
    button "Borrowing history"
== solution
page padding=4 gap=4
header
  text "Northside Library" weight=bold
main gap=3
  heading "The Glass Garden" level=1
  text "Due back Friday 8 January" size=3 weight=bold
  text "Loan number 88213-B" tone=quiet size=1
  box
    button "Renew for 3 weeks"
    button "Report as lost" look=plain
    button "Borrowing history" look=plain
== tests
const size = (el) => parseFloat(css(el, 'fontSize'));
const line = (words) => screen.getByText(words);
test('the book title is the largest text on the page', () => {
  const h1 = screen.getByRole('heading', { level: 1 });
  for (const p of $$('p')) expect(size(h1), 'The title should be bigger than every paragraph').toBeGreaterThan(size(p));
});
test('the due date is larger than ordinary text and in full-strength colour', () => {
  const due = line(/8 January/);
  expect(size(due)).toBeGreaterThanOrEqual(20);
  expect(css(due, 'color')).toBe('rgb(31, 41, 51)');
});
test('the loan number is small and quiet, but still readable', () => {
  const ref = line(/88213/);
  expect(size(ref)).toBeLessThanOrEqual(16);
  expect(Number(css(ref, 'fontWeight'))).toBeLessThanOrEqual(500);
  expect(css(ref, 'color'), 'Use the Quiet colour. Faint is too pale to read').toBe('rgb(85, 96, 112)');
});
test('one filled button, and it renews the loan', () => {
  const filled = $$('button').filter((b) => css(b, 'backgroundColor') === 'rgb(31, 95, 191)');
  expect(filled).toHaveLength(1);
  expect(filled[0]).toHaveTextContent(/renew/i);
});
== hint
Click the heading. Its size is set to 16, smaller than the loan number. Raise it to 31 or more, and leave the level at 1.
== hint
The due date is the second thing people need: size 20 or 25, colour Normal. The loan number is the opposite: size 14, colour Quiet, weight Normal.
== hint
Under **Importance**, leave one button as Main and set the other two to Plain or Second.
== why
The content didn't change. The order of reading did: title, due date, renew. The other details are still on the page for anyone who looks.
@end

@quiz A page has an `h1`, then a sidebar title the designer wants to look small. A developer writes it as `h5`, because `h5` is small by default. What should happen instead?
- Keep `h5`, since it looks right | The outline now jumps from 1 to 5, and someone moving by headings thinks parts are missing.
+ Use `h2`, the next level in the outline, and set its size in CSS | Right. The level records structure and the CSS records how loud it is.
- Use a bold `div` so no heading level is involved | It's a title, so screen reader users should be able to find it as one.
- Use a second `h1` with a small size | It isn't the subject of the page. It's a part of it.
@end

## Red and filled are not the same as important

Red reads as a warning or an error. Using it to say "look here" makes people worry. A **destructive** action, one that deletes something, also shouldn't be the filled button by default, because the filled button is the one people press with the least thought.

@quiz An account page has **Save changes** and **Delete account**. Which styling fits?
- Delete filled in red and large, because it's the most serious | Serious isn't the same as wanted. A big filled button invites a press.
+ Save filled. Delete set apart and quiet, with a confirming step before it acts | Right. The common action leads, and the dangerous one is findable but hard to hit by accident.
- Both filled, one blue and one red, side by side | Two equal buttons make people stop and compare, and put the dangerous one next to the common one.
- Both as plain links, so neither pushes anyone | Then nothing leads, and someone who came to save has to search for how.
@end

@web html Quieten a booking confirmation
A theatre's confirmation page shouts everything at once. Change `style.css` so the **show and time** lead, the booking code is small, and only **Add to calendar** is a filled button.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
main { max-width: 24rem; display: grid; gap: 12px; justify-items: start; }
h1, p { margin: 0; }

h1 { font-size: 18px; }
.when { font-size: 14px; color: #556070; }
.code { font-size: 28px; font-weight: 800; }
.note { font-weight: 700; }
.actions { display: flex; gap: 8px; }

button {
  font: inherit;
  padding: 10px 16px;
  border: 2px solid #1f5fbf;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
}
.secondary { }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>The Seagull, Saturday 19:30</h1>
    <p class="when">Seats F12 and F13. Doors open at 19:00.</p>
    <p class="code">Booking code QX7-42K</p>
    <p class="note">Bags larger than a backpack go in the cloakroom.</p>
    <div class="actions">
      <button>Add to calendar</button>
      <button class="secondary">Cancel booking</button>
    </div>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
main { max-width: 24rem; display: grid; gap: 12px; justify-items: start; }
h1, p { margin: 0; }

h1 { font-size: 31px; line-height: 1.2; }
.when { font-size: 18px; }
.code { font-size: 14px; color: #556070; }
.note { font-size: 14px; color: #556070; }
.actions { display: flex; gap: 8px; }

button {
  font: inherit;
  padding: 10px 16px;
  border: 2px solid #1f5fbf;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
}
.secondary { background: white; color: #1f5fbf; }
== wrong style.css | making the title bigger while leaving everything else just as loud
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
main { max-width: 24rem; display: grid; gap: 12px; justify-items: start; }
h1, p { margin: 0; }

h1 { font-size: 36px; line-height: 1.2; }
.when { font-size: 14px; color: #556070; }
.code { font-size: 28px; font-weight: 800; }
.note { font-weight: 700; }
.actions { display: flex; gap: 8px; }

button {
  font: inherit;
  padding: 10px 16px;
  border: 2px solid #1f5fbf;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
}
.secondary { }
== goal
== tests
const size = (s) => parseFloat(css(s, 'fontSize'));
test('the show and time are clearly the largest text', () => {
  for (const s of ['.when', '.code', '.note']) expect(size('h1')).toBeGreaterThanOrEqual(size(s) * 1.5);
});
test('the booking code and the bag note are quiet', () => {
  for (const s of ['.code', '.note']) {
    expect(size(s)).toBeLessThanOrEqual(16);
    expect(Number(css(s, 'fontWeight'))).toBeLessThanOrEqual(500);
  }
});
test('only Add to calendar is filled', () => {
  expect(css(screen.getByRole('button', { name: /calendar/i }), 'backgroundColor')).toBe('rgb(31, 95, 191)');
  expect(css(screen.getByRole('button', { name: /cancel/i }), 'backgroundColor')).not.toBe('rgb(31, 95, 191)');
});
test('the cancel button can still be read', () => {
  const b = screen.getByRole('button', { name: /cancel/i });
  expect(css(b, 'color')).not.toBe(css(b, 'backgroundColor'));
  expect(css(b, 'color')).not.toBe('rgb(255, 255, 255)');
});
== hint
Start by turning things down: `.code` and `.note` don't need to be big or bold.
== hint
Give `h1` around 31px, and `.secondary` a white background with blue text.
== why
Most of the fix was removing emphasis. Once the code and the note were quiet, the title didn't have to be huge to win.
@end

@open A boarding pass shows: passenger name, flight number, from and to, departure time, boarding time, gate, seat, booking code, airline logo, baggage rules and a barcode. Rank them for a traveller walking through the airport, and say how you'd show the ranks.
== model
The traveller's question while walking is "where do I go, and by when?". First: gate and boarding time, large and bold, with space around them. Second: seat (needed at the door of the plane), flight number and destination, to match against the departure screens. The rest: name, departure time, booking code and baggage rules, small and in a quieter colour but readable. The barcode needs room and contrast for the scanner, and no visual emphasis for the person. The logo is small.

Departure time is quiet on purpose: shown as loudly as boarding time, people confuse the two and arrive late. Labels such as "Gate" stay small above large values. I'd test it by showing the pass for a few seconds and asking "where do you go, and when must you be there?".
== rubric
- Starts from what the traveller is doing and asking
- Puts gate and boarding time first, or argues clearly for another choice
- Names the levers used, including quietening the rest
- Keeps labels quieter than values
- Says how to check it, such as a squint or a few-seconds test
@end

@deep The first-glance test
The squint test is one check. Another is to show someone the screen for about five seconds, hide it, and ask what it was for and what they remember. If they name your second rank and miss your first, the levers are pointing the wrong way. Ask a person who hasn't seen the design, because you already know where to look.
@end

@ask
? What if my boss says everything is important?
Ask which one thing they'd keep if the screen could only show one. That's the top of the order. The rest can stay on the page, ranked below it.
? Can a screen have two main buttons?
It's a convention, and one filled button per view is the usual habit. Two equal choices, such as "Accept" and "Decline", can share the same quiet style, which also avoids pushing people towards one.
? Does position beat size?
Neither always wins. A large item low on the page can be noticed before a small one top left. Use two levers for what must win, then check with a squint.
@end

@card What does the squint test show you? :: What stands out when the words can't be read, so you can check it's the thing that should.
@card What's often the best way to make one thing stand out? :: Make the things around it quieter.
@card What's the difference between a heading's level and its size? :: The level is its place in the outline. The size is how much attention it gets.
@card To push text down a rank, what do you change first? :: Its colour or weight, before its size, so it stays readable.
