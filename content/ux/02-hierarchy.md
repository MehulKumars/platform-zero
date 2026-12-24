---
title: What people see first
goal: Decide what a screen is for, and make that the thing people see first.
min: 14
needs: ux/parts-of-a-page
---
People don't read a screen from top to bottom. They glance, catch whatever stands out, and decide where to look next. That order is called **visual hierarchy**, and you control it whether you mean to or not.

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

## One main thing

Before styling anything, finish this sentence: "Someone opens this screen to ___." Whatever fills the blank should win the squint test. You have five ways to make it win:

- **Size.** Bigger is seen sooner.
- **Weight.** Heavy letters stand out among light ones.
- **Colour and contrast.** A strong colour on a calm page pulls the eye.
- **Position.** In languages read left to right, the top left gets looked at early.
- **Space.** Something with room around it looks like it matters.

Each one works by **difference**. A bold word stands out because its neighbours aren't bold.

@quiz A clinic's appointment screen has a bold blue title, bold blue times, a bold blue address and two bold blue buttons. The team says people miss the time. What's the best first move?
- Make the time even bigger than everything else | It might win for a while, but it's still competing with four other loud things, and the next complaint will start another size race.
+ Make everything except the time quieter | Right. Taking emphasis away is what gives the time something to stand out against.
- Show the time in red | Red is read as a warning. It adds one more colour to a screen that already has too much going on.
- Put a box around the time | A box is one more shape to notice. Try removing noise before adding any.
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
.status :: The answer is the smallest, palest text | This is why the page exists. It should be the biggest thing here, with the time easy to pick out.
.row :: Three buttons that look equally urgent | "Rate us" is dressed like "Change delivery". Give one button the filled style and the others a quieter one.
== why
Every problem here is about order. The words are all correct.
@end

@sort Which lever is doing the work?
== buckets
Size
Weight
Colour
Space
== items
1 A price set at 31px among 16px text | Only the size differs.
2 One name in bold in a list of names | Same size and colour, heavier letters.
3 One green "Paid" among grey "Pending" labels | The hue is what catches you. The word still has to say "Paid", for people who can't tell the colours apart.
4 A sign-up button alone, with wide margins around it | Nothing about the button changed. The emptiness points at it.
== why
You can combine two, such as size and weight for a title. Using all five at once rarely helps.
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

## Now do it in CSS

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

@ask
? What if my boss says everything is important?
Ask which one thing they'd keep if the screen could only show one. That's the top of the order. The rest can stay on the page, ranked below it.
? Can a screen have two main buttons?
It's a convention more than a rule: one filled button per view. Two equal choices, such as "Accept" and "Decline", can share the same quiet style, which also avoids pushing people towards one.
? Is the squint test scientific?
No. It's a quick check designers use. To find out what people notice, watch someone use the page and ask what they saw.
@end

@card What does the squint test show you? :: What stands out when the words can't be read, so you can check it's the thing that should.
@card What's often the best way to make one thing stand out? :: Make the things around it quieter.
@card What's the difference between a heading's level and its size? :: The level is its place in the outline. The size is how much attention it gets.
