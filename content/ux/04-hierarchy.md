---
title: What people see first
goal: Rank a screen's content and make that order visible.
min: 20
v: 2
needs: ux/parts-of-a-page, ux/how-people-see
---
You're waiting for a parcel and open its tracking page. There's one thing you want to know. Both cards below say the same words.

@see css The same words, twice
.z .when { font-size: 22px; font-weight: 700; }
== quiet
yes
== html
<div class="two"><div><small>Before</small><div class="card a"><p>Out for delivery</p><p class="when">Today, by 15:00</p><p>No. 4471-9920</p></div></div><div><small>After</small><div class="card z"><p>Out for delivery</p><p class="when">Today, by 15:00</p><p>No. 4471-9920</p></div></div></div>
== style
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.two > div { flex: 1 1 10rem; }
small { color: #556070; }
.card { border: 1px solid #ccd4dd; border-radius: 8px; padding: 12px; margin-top: 4px; }
p { margin: 0 0 4px; }
.when { line-height: 1.3; }
== note
The only change: the arrival time is larger (`font-size`) and heavier (`font-weight`).
@end

@quiz What did you read first in the card on the right?
+ The time | Right. Nothing told you to. It differs from its neighbours, so your eye landed there.
- "Out for delivery", because it's on top | On the left you probably did start at the top. On the right the difference wins.
- The tracking number, because it's the longest | Length isn't a strong signal. Size and weight are.

@end

That order of reading is called **visual hierarchy**. A screen has one whether you planned it or not.

## Rank it before you style it

### Three ranks

Start by finishing this sentence: "Someone opens this screen to ___." Then sort everything on it into three ranks.

@pic A parcel screen, sorted before it's styled
<svg viewBox="0 0 460 250">
  <rect class="main" x="130" y="10" width="200" height="60" rx="10"/>
  <text class="big" x="230" y="46">when it arrives</text>
  <rect class="box" x="80" y="82" width="300" height="60" rx="10"/>
  <text x="230" y="107">out for delivery</text>
  <text x="230" y="130">change delivery</text>
  <rect class="box dash" x="30" y="154" width="400" height="60" rx="10"/>
  <text class="soft" x="230" y="179">address · tracking number</text>
  <text class="soft" x="230" y="202">rate us</text>
  <text class="start soft" x="30" y="44">first</text>
  <text class="start soft" x="10" y="116">second</text>
  <text class="soft" x="230" y="238">the rest</text>
</svg>
== alt
Three stacked groups. First and smallest: when it arrives. Second: out for delivery and change delivery. The rest, the biggest group: address, tracking number and rate us.
== note
The first rank holds the least. That's what lets it stand out.
@end

- **First:** the answer, or the main action.
- **Second:** what they need next.
- **The rest:** everything else, kept but quiet.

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

## Five ways to show a rank

### The levers

A **lever** is a setting you turn to make one thing count for more or less. Here are five, each changing only the middle bar.

@pic One difference at a time
<svg viewBox="0 0 460 360">
  <rect class="box" x="10" y="10" width="215" height="100" rx="10"/>
  <rect class="box" x="235" y="10" width="215" height="100" rx="10"/>
  <rect class="box" x="10" y="130" width="215" height="100" rx="10"/>
  <rect class="box" x="235" y="130" width="215" height="100" rx="10"/>
  <rect class="box" x="10" y="250" width="215" height="100" rx="10"/>
  <text class="start" x="24" y="34">size</text>
  <path d="M40 52h150M40 96h150"/>
  <rect class="main" x="40" y="62" width="150" height="24" rx="4"/>
  <text class="start" x="249" y="34">weight</text>
  <path d="M265 52h150M265 96h150"/>
  <rect class="solid" x="265" y="68" width="150" height="12" rx="2"/>
  <text class="start" x="24" y="154">colour</text>
  <path d="M40 172h150M40 216h150"/>
  <rect class="mark" x="40" y="188" width="150" height="10" rx="3"/>
  <text class="start" x="249" y="154">space</text>
  <path d="M265 168h150M265 216h150"/>
  <path d="M265 192h150"/>
  <text class="start" x="24" y="274">position</text>
  <rect class="main" x="34" y="284" width="70" height="12" rx="3"/>
  <path d="M34 312h160M34 332h160M120 290h74"/>
</svg>
== alt
Five small panels. Size: one tall bar among thin lines. Weight: one thick grey bar. Colour: one coloured bar. Space: one line with wide gaps above and below it. Position: a short bar at the top left.
== note
There's a sixth, **depth**: a shadow that lifts a menu or dialog above the page.
@end

A lever works only as a **difference** from what's around it. One bold line among plain ones stands out. Ten bold lines don't.

### Check it with a squint

Half close your eyes so you can't read the words. What's still there is what your levers lifted. This is the **squint test**, and it works on any design, even a sketch.

@see css A squint, done with a blur
.card { filter: blur(4px); }
== quiet
yes
== html
<div class="two"><div><small>No levers</small><div class="card a"><p>Out for delivery</p><p class="when">Today, by 15:00</p><p>No. 4471-9920</p></div></div><div><small>Size and weight</small><div class="card z"><p>Out for delivery</p><p class="when">Today, by 15:00</p><p>No. 4471-9920</p></div></div></div>
== style
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.two > div { flex: 1 1 10rem; }
small { color: #556070; }
.card { border: 1px solid #ccd4dd; border-radius: 8px; padding: 12px; margin-top: 4px; }
p { margin: 0 0 4px; }
.z .when { font-size: 22px; font-weight: 700; line-height: 1.3; }
== note
On the left, three equal smudges. On the right, the time survives. `filter: blur()` does the squinting here.
@end

@quiz A clinic's appointment screen has a bold blue title, bold blue times, a bold blue address and two bold blue buttons. The team says people miss the time. What's the best first move?
- Make the time even bigger than everything else | It might win for a while, but it's still competing with four other loud things, and the next complaint will start another size race.
+ Make everything except the time quieter | Right. Taking emphasis away is what gives the time something to stand out against.
- Show the time in red | Red is read as a warning. It adds one more colour to a screen that already has too much going on.
- Put a box around the time | A box is one more shape to notice. Try removing noise before adding any.
@end

## Turn the rest down

### Labels and values

A summary often shows a **label** and a **value**, such as "Room" and "214". People want the value. So make the label the quieter of the two, or leave it out when the value explains itself: "Due 4 March" needs no "Date:".

@see css A hotel key card
.z span { color: #556070; }
== quiet
yes
== html
<div class="two"><div><small>Before</small><div class="card a"><p><b>Name:</b> Li Na</p><p><b>Room:</b> 214</p><p><b>Check out:</b> 11:00</p></div></div><div><small>After</small><div class="card z"><p><span>Name</span> Li Na</p><p><span>Room</span> 214</p><p><span>Check out</span> 11:00</p></div></div></div>
== style
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.two > div { flex: 1 1 10rem; }
small { color: #556070; }
.card { border: 1px solid #ccd4dd; border-radius: 8px; padding: 12px; margin-top: 4px; }
p { margin: 0 0 4px; }
b { font-weight: 800; }
.z span { display: inline-block; width: 5em; }
== note
On the left the labels are bold and win. On the right their `color` is a quiet grey-blue and the values come forward.
@end

### Quieten before you shrink

To push something down, soften its colour or weight **before** you shrink it. Tiny text becomes unreadable. Grey-blue text of the same size stays readable and steps back.

@spot css In an order summary, people's eyes stick on "Order", "Total" and "Arrives". Which line causes it?
== code
dt { font-weight: 800; color: #1f2933; } /*!!*/
dd { font-weight: 400; color: #1f2933; }  ~~ The values are in normal weight and full colour. That's what you want for them.
.total { font-size: 20px; font-weight: 700; }  ~~ The total is the one value that ranks above the others, so it gets two levers.
== why
`dt` is the style of the labels and `dd` of the values. The first line makes the labels the heaviest words on the card. Give them a normal weight and a quieter `color`, such as `#556070`.
@end

## Buttons have ranks too

### One main button

A button's look shows its rank. Use **one filled** button in a view for the main action, an **outlined** one for the second choice, and a plain link look for the third.

@pic Three ranks of button
<svg viewBox="0 0 460 140">
  <rect class="main" x="20" y="30" width="150" height="48" rx="10"/>
  <text class="big" x="95" y="61">Save</text>
  <rect class="open" x="190" y="30" width="130" height="48" rx="10"/>
  <text x="255" y="60">Preview</text>
  <text x="395" y="60">Cancel</text>
  <path d="M368 68h54"/>
  <text class="soft" x="95" y="112">filled: main</text>
  <text class="soft" x="255" y="112">outlined: second</text>
  <text class="soft" x="395" y="112">link: third</text>
</svg>
== alt
Three buttons. Save is filled. Preview has only an outline. Cancel looks like an underlined link.
@end

Red reads as a warning, so don't use it to say "look here". A **destructive** action, one that deletes something, shouldn't be the filled button, because people press that one with the least thought.

@quiz An account page has **Save changes** and **Delete account**. Which styling fits?
- Delete filled in red and large, because it's the most serious | Serious isn't the same as wanted. A big filled button invites a press.
+ Save filled. Delete set apart and quiet, with a confirming step before it acts | Right. The common action leads, and the dangerous one is findable but hard to hit by accident.
- Both filled, one blue and one red, side by side | Two equal buttons make people stop and compare, and put the dangerous one next to the common one.
- Both as plain links, so neither pushes anyone | Then nothing leads, and someone who came to save has to search for how.
@end

Now the parcel page again, done badly. Find what's in the way.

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

## Put a page in order

### Level and size are two choices

A heading's **level** (`<h1>`, `<h2>`) is its place in the page's outline. Its **size** is how loud it is. Pick the level by structure, then set the size by importance.

@pic Same outline, sizes chosen separately
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="440" height="150" rx="10"/>
  <text class="start big" x="30" y="50">The Glass Garden</text>
  <text class="end code" x="430" y="50">h1, large</text>
  <text class="start" x="30" y="94">Your other loans</text>
  <text class="end code" x="430" y="94">h2, small</text>
  <text class="start soft" x="30" y="134">and not an h5, which would skip levels</text>
</svg>
== alt
A large title marked h1, and below it a second heading in normal size marked h2.
@end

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

### The same job in code

`style.css` here holds only the settings you've seen. A rule names what it styles, then lists settings between braces.

@anatomy css One rule of CSS
.code { font-size: 14px; color: #556070; }
== part .code :: Which part | Here, whatever on the page is marked `code`. A plain `h1` means the main heading.
== part font-size :: Setting | What to change. `font-weight`, `color` and `background` work the same way.
== part 14px :: Value | What to change it to. `px` are screen units.
@end

@web html Quieten a booking confirmation
A theatre's confirmation shouts everything at once. Edit `style.css` so the **show** leads and the booking code and bag note step back. Only **Add to calendar** should be filled. `.secondary` is the second button: give it a white `background` and blue text.
== file style.css
h1 { font-size: 18px; }
.when { font-size: 14px; color: #556070; }
.code { font-size: 28px; font-weight: 800; }
.note { font-weight: 700; }
button { background: #1f5fbf; color: white; }
.secondary { }
== lock index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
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
== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.5; color: #1f2933; padding: 24px; }
main { max-width: 24rem; display: grid; gap: 12px; justify-items: start; }
h1, p { margin: 0; }
h1 { line-height: 1.2; }
.actions { display: flex; gap: 8px; }
button { font: inherit; padding: 10px 16px; border: 2px solid #1f5fbf; border-radius: 8px; }
== solve style.css
h1 { font-size: 31px; }
.when { font-size: 18px; }
.code { font-size: 14px; color: #556070; }
.note { font-size: 14px; color: #556070; }
button { background: #1f5fbf; color: white; }
.secondary { background: white; color: #1f5fbf; }
== wrong style.css | making the title bigger while leaving everything else just as loud
h1 { font-size: 36px; }
.when { font-size: 14px; color: #556070; }
.code { font-size: 28px; font-weight: 800; }
.note { font-weight: 700; }
button { background: #1f5fbf; color: white; }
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

@deep The first-glance test
The squint test is one check. Another is to show someone the screen for about five seconds, hide it, and ask what it was for and what they remember. If they name your second rank and miss your first, the levers are pointing the wrong way. Ask a person who hasn't seen the design, because you already know where to look.
@end

@ask
? What if my boss says everything is important?
Ask which one thing they'd keep if the screen could only show one. That's the top of the order. The rest can stay on the page, ranked below it.
? Can a screen have two main buttons?
One filled button per view is a convention, not a law. Two equal choices, such as "Accept" and "Decline", can share the same quiet style, which also avoids pushing people towards one.
? An interviewer asks how you'd build a hierarchy. What do I say?
Say what the screen is for, rank its content, then give the first rank two levers and quieten the rest. Mention how you'd check it: a squint, or showing someone for a few seconds.
@end

@card What does the squint test show you? :: What stands out when the words can't be read, so you can check it's the thing that should.
@card What's often the best way to make one thing stand out? :: Make the things around it quieter.
@card What's the difference between a heading's level and its size? :: The level is its place in the outline. The size is how much attention it gets.
@card To push text down a rank, what do you change first? :: Its colour or weight, before its size, so it stays readable.
