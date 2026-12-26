---
title: How people see and scan
goal: Predict what someone will notice on a screen and what they'll miss.
min: 25
needs: ux/parts-of-a-page
---
You see your whole screen at once, sharp from corner to corner. That's how it feels. Test it.

@demo html See through a small window
This page imitates how little of a screen is sharp at one moment. Move your pointer, or drag a finger, over it. Find **what a child's ticket costs on Sunday**, then tick the box to see how much you never looked at.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p class="tools"><label><input type="checkbox" id="all"> Show the whole page</label>
    <label>Window size <input type="range" id="size" min="20" max="110" value="34"></label></p>
  <div id="stage">
    <div class="page blurred" aria-hidden="true"></div>
    <div class="page sharp">
      <h1>Riverside Museum</h1>
      <p>New this winter: the print workshop, with talks on Wednesdays.</p>
      <h2>Tickets</h2>
      <p>Weekdays: adults £9, children £4.</p>
      <p>Saturday: adults £11, children £5.</p>
      <p>Sunday: adults £11, children free before noon, then £3.</p>
      <h2>Visiting</h2>
      <p>The lift is by the east door. The café closes at 16:30.</p>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.tools { display: flex; flex-wrap: wrap; gap: 16px; }
#stage { position: relative; max-width: 26rem; touch-action: none; overflow: hidden; cursor: crosshair; --x: 60px; --y: 30px; --r: 34px; }
.page { padding: 8px; }
h1 { font-size: 22px; margin: 0; }
h2 { font-size: 16px; margin: 12px 0 0; }
p { margin: 4px 0; }
.blurred { filter: blur(5px); user-select: none; }
.sharp { position: absolute; inset: 0; background: white; clip-path: circle(var(--r) at var(--x) var(--y)); }
body:has(#all:checked) .sharp { clip-path: none; }
body:has(#all:checked) .blurred { visibility: hidden; }
== file app.js
const stage = document.querySelector('#stage');
document.querySelector('.blurred').innerHTML = document.querySelector('.sharp').innerHTML;
function move(event) {
  const box = stage.getBoundingClientRect();
  stage.style.setProperty('--x', `${event.clientX - box.left}px`);
  stage.style.setProperty('--y', `${event.clientY - box.top}px`);
}
stage.addEventListener('pointermove', move);
stage.addEventListener('pointerdown', move);
document.querySelector('#size').addEventListener('input', (event) => {
  stage.style.setProperty('--r', `${event.target.value}px`);
});
== tests
test('the sharp window follows the pointer', () => {
  fireEvent.pointerMove($('#stage'), { clientX: 120, clientY: 150 });
  expect($('#stage').style.getPropertyValue('--x')).toContain('px');
  expect(css('.blurred', 'filter')).toContain('blur');
});
test('ticking the box shows everything', async () => {
  await user.click(screen.getByLabelText('Show the whole page'));
  expect(css('.sharp', 'clipPath')).toBe('none');
});
== why
You had to travel to the answer, and headings were where you landed to get your bearings. A real eye does the travelling so fast that you don't notice it.
@end

## The eye takes samples

Only a small patch in the middle of your view is sharp. It covers about 1 to 2 degrees of angle, around the width of one or two thumbnails held at arm's length. The part of the eye responsible is a tiny pit called the **fovea**.

You can turn that angle into a size. The width of the patch is `2 × distance × tan(angle / 2)`. At a laptop distance of 50 cm and 2 degrees, that comes to about 1.7 cm, roughly one or two short words of body text.

So the eye jumps from place to place (each jump is a **saccade**) and stops briefly to take something in (a **fixation**). Your brain stitches the stops together and fills the rest with a good guess. The blurry surround, called **peripheral vision**, can't read words, but it does notice movement and strong differences, and it helps pick where to jump next.

@why Why an eye would work this way
The receptors that pick up fine detail are packed densely into the fovea and thin out quickly away from it. Sharp vision everywhere would need far more wiring to the brain and far more brain to process it. Sampling is the compromise: a wide, rough view that says where to look, and a narrow, detailed one that can be aimed there.

For design this means position and contrast decide whether something gets a fixation at all. Words only work after the eye has arrived.
@end

## Some differences need no search

@demo html Find the red circle
Press **New screen** and tap the red circle. Try 12 items and 48 items with each kind of crowd, a few times, and compare your times.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <fieldset>
    <legend>The crowd is made of</legend>
    <label><input type="radio" name="crowd" id="plain" checked> grey circles</label>
    <label><input type="radio" name="crowd" id="mixed"> red squares and blue circles</label>
  </fieldset>
  <p><label>Items <select id="n"><option>12</option><option selected>48</option></select></label>
    <button type="button" id="go">New screen</button></p>
  <p role="status" id="msg">Press New screen.</p>
  <div id="field"></div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
#field { display: grid; grid-template-columns: repeat(8, 32px); gap: 6px; }
.item { width: 28px; height: 28px; padding: 0; border: 0; cursor: pointer; }
.circle { border-radius: 50%; }
.red { background: #d32f2f; }
.blue { background: #1f5fbf; }
.grey { background: #9aa3ad; }
== file app.js
const field = document.querySelector('#field');
const msg = document.querySelector('#msg');
function start() {
  const mixed = document.querySelector('#mixed').checked;
  const count = Number(document.querySelector('#n').value);
  const target = Math.floor(Math.random() * count);
  const began = performance.now();
  field.innerHTML = '';
  msg.textContent = 'Find the red circle.';
  for (let i = 0; i < count; i++) {
    let colour = 'grey';
    let shape = 'circle';
    if (i === target) colour = 'red';
    else if (mixed) {
      if (i % 2 === 0) { colour = 'red'; shape = 'square'; }
      else colour = 'blue';
    }
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `item ${colour} ${shape}`;
    item.setAttribute('aria-label', `${colour} ${shape}`);
    item.addEventListener('click', () => {
      const seconds = ((performance.now() - began) / 1000).toFixed(1);
      msg.textContent = i === target ? `Found in ${seconds} s among ${count} items.` : 'Not that one.';
    });
    field.append(item);
  }
}
document.querySelector('#go').addEventListener('click', start);
== tests
test('a plain crowd hides one red circle among grey ones', async () => {
  await user.click(screen.getByRole('button', { name: 'New screen' }));
  expect(screen.getAllByRole('button', { name: 'red circle' })).toHaveLength(1);
  expect(screen.getAllByRole('button', { name: 'grey circle' })).toHaveLength(47);
});
test('a mixed crowd shares the colour or the shape, and finding the target reports a time', async () => {
  await user.click(screen.getByLabelText('red squares and blue circles'));
  await user.click(screen.getByRole('button', { name: 'New screen' }));
  expect(screen.getAllByRole('button', { name: 'red square' }).length).toBeGreaterThan(10);
  expect(screen.getAllByRole('button', { name: 'blue circle' }).length).toBeGreaterThan(10);
  await user.click(screen.getByRole('button', { name: 'red circle' }));
  expect($('#msg')).toHaveTextContent('Found in');
});
== why
Among grey circles the red one jumps out, and 48 items are hardly slower than 12. This is **pop-out**. In the mixed crowd, red alone and round alone both match other items, so you have to check them one after another, and more items take longer.
@end

@rule What pops out
1. **One** item differs from all the others in a single basic feature: colour, size, direction of tilt or movement. It's found at once, however many others there are.
2. The target differs only by a **combination** (red **and** round). It has to be searched for, and the time grows with the number of items.
3. Several items are loud in different ways. None of them pops out, because each is competing with the rest.
@end

## Looking for one thing hides others

Attention follows the goal. Someone hunting for a train time skips whatever looks unrelated, above all anything that looks like an advert. This habit is called **banner blindness**: a bright box with big capitals at the top of a page is often skipped even when it holds real news.

**Change blindness** is its partner. When something changes away from where a person is looking, and nothing moves to pull the eye there, they often don't see it.

@quiz A long sign-up form has its **Save** button at the bottom. After saving, "Your details were saved" appears at the very top of the page. People keep pressing Save again. Why?
- The message should be in capital letters | Capitals don't help if the message is off screen or far from the eye. They can also make it look like an advert.
+ Their eyes are on the button, and the message changes somewhere else, perhaps off screen | Right. Show the result next to the button, or move the person to the message.
- People don't care whether it saved | They're pressing again because they care and can't tell.
- The form is too long to remember what Save does | They remember. What they lack is a sign, where they're looking, that it worked.
@end

## Don't make people carry things in their heads

**Working memory**, the few things you can hold in mind right now, is small and easily wiped. Recognising something in front of you is much easier than recalling it. So show the choices, the price and the code on the screen where they're needed. Designers call this **recognition over recall**.

You may hear that people can hold "7 plus or minus 2" items. That's from George Miller's 1956 paper about short-term memory. A menu stays on screen, so nobody has to memorise it.

@quiz A colleague says a menu must never have more than 7 items, "because of Miller's law". The shop has 11 departments. What do you say?
- Cut four departments to fit the rule | The limit is about holding things in memory. Removing real departments makes them harder to find.
+ A visible menu is read, so memory doesn't set its length. Group and order the 11 well, then check people can find things | Right. Scanning a clear list is a different job from remembering one.
- Hide four of them under "More" to stay at seven | "More" says nothing about what's inside, so those four become harder to find than in a list of 11.
- Seven is wrong, the true limit for menus is 4 | Swapping one memory number for another keeps the same mistake.
@end

## People scan before they read

Researchers at the Nielsen Norman Group (NN/g) track where eyes go on web pages. Most visitors **scan**: they hunt for the part they need. Four patterns come up often.

| Pattern | What the eye does | When |
|---|---|---|
| F-pattern | reads across the top, then less and less, running down the left edge | text with no headings or lists |
| Spotted | hops to things that stand out or match the goal, such as a number or a link | hunting for one fact |
| Layer cake | reads the headings, then the text under the right one | headings that say what's inside |
| Commitment | reads nearly every word | the reader cares a lot |

The F-pattern is what people fall back on when a page gives them nothing to hold, and they miss a lot that way. Don't design for it. In languages written right to left, it's mirrored.

@walk text The same opening hours, written twice
== code
Welcome! We are delighted to share that our pharmacy is open on
weekdays from 08:30 until 19:00, and on Saturdays we are open from
09:00 to 13:00, while on Sundays we are closed, although an
emergency pharmacy at 4 Lime Street is open on Sundays.

## Opening hours
- Weekdays: 08:30 to 19:00
- Saturday: 09:00 to 13:00
- Sunday: closed
## Sunday emergency
4 Lime Street
== step 1
| row Visitor's question: is it open on Saturday afternoon?
| row Eye has read: "Welcome! We are delighted"
In the wall of text, the eye starts top left and spends its first fixations on a greeting that answers nothing.
== step 2 3
| row Eye has read: "Welcome! We are delighted" | "weekdays from 08:30" | "09:00 to 13:00"
| ask: What helps the eye find "Saturday" inside this paragraph? :: very little, it has to read along the lines | it's in the middle, where eyes go first | the commas around it
"Saturdays" sits mid-line among words that look like it. The visitor reads along line after line, or gives up.
== step 6
| row Eye has read: "Opening hours"
In the second version, one heading says this is the right part. That's the layer cake: check the heading, then go in.
== step 7 8
| row Eye has read: "Opening hours" | "Saturday: 09:00 to 13:00"
Each line starts with the day, the word the visitor is looking for. The eye runs down the left edge, stops at "Saturday" and has the answer.
@end

So write for the hop. Put the important word **first** in a line ("Saturday: ..." beats "We are also open on Saturday"). Use headings that say what's under them, lists for several things of one kind, and links that name where they go.

@sort Which scanning pattern is this?
== buckets
F-pattern
Spotted
Layer cake
Commitment
== items
1 A long company announcement in unbroken paragraphs, read by someone mildly curious | No headings or lists to aim at, so the eye drifts down the left side.
2 Looking through a page only for a phone number | Digits have a shape the eye can hop to.
3 A help page where someone reads the headings until "Refunds", then reads that part | Headings first, then one section.
4 Following the steps to reset a locked account, word by word | Getting it wrong has a price, so they read it all.
2 Hunting down a page for the underlined "Download form" link | The link looks different from the text around it and matches the goal.
== why
The same person uses all four in a day. What changes is what they want and what the page offers.
@end

@inspect What will this student miss?
A student opens this to enrol on a pottery course. Click the four things they're likely to miss or lose.
== html
<main>
  <p class="saved">Your answers are saved.</p>
  <h1>Pottery for beginners</h1>
  <div class="ad">★ DON'T MISS OUT!!! ENROL BY FRIDAY 8 JANUARY ★</div>
  <p>Eight Tuesday evenings in the studio. Clay and firing are included.</p>
  <p class="code">Your reference is KQ-2291-7. You will need to type it on the next page.</p>
  <p>To read what to wear, <u class="here">click here</u>.</p>
  <p>Name</p><input>
  <p>Anything we should know?</p><textarea rows="4"></textarea>
  <p><button>Save answers</button></p>
</main>
== css
:host { font: 15px/1.45 system-ui, sans-serif; color: #1f2933; }
main { padding: 16px; max-width: 22rem; }
h1 { font-size: 24px; margin: 8px 0; }
p { margin: 8px 0; }
.saved { color: #1f6f43; font-size: 13px; }
.ad { background: #ffe600; color: #c2185b; font-weight: 900; text-align: center; padding: 12px; border: 3px dashed #c2185b; }
input, textarea { width: 100%; box-sizing: border-box; border: 1px solid #7b8794; border-radius: 6px; }
button { font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
u { color: #1f5fbf; }
== issues
.saved :: The confirmation is far from the button | They press "Save answers" at the bottom and this changes at the top. Put it beside the button.
.ad :: The deadline is dressed as an advert | Yellow, stars and capitals are what people have learned to skip. Write it as a plain, bold line near the title.
.code :: A code to carry in your head | Recall is fragile. Fill it in on the next page for them.
.here :: A link that doesn't say where it goes | Someone hopping between links sees only "click here". Make the link "What to wear".
== why
Each problem puts the information somewhere the eye won't go, or asks memory to do the screen's job.
@end

@web html Turn a wall of text into a layer cake
Restructure `index.html` so a visitor can find one fact by reading headings. Use at least three `<h2>` headings that say what's under them, a `<ul>` with one `<li>` per material, short paragraphs, and a link whose words say where it goes. Keep every fact. You may delete filler.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Elm Street recycling centre</h1>
    <p>Welcome to the Elm Street recycling centre page. We are pleased to tell you that the centre is open from 09:00 to 17:00 on Tuesday to Sunday and is closed on Mondays. Please note that we are able to take glass, cardboard, small electrical items and garden waste, however we are unfortunately not able to take paint, tyres or gas bottles. Residents should bring along a proof of address such as a bill when visiting, and if you would like to see how to get here you can click <a href="map.html">here</a>.</p>
  </main>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
main { max-width: 30rem; }
h1 { font-size: 25px; }
h2 { font-size: 18px; margin: 20px 0 4px; }
p, ul { margin: 4px 0; }
== solve index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Elm Street recycling centre</h1>
    <h2>Opening times</h2>
    <p>Tuesday to Sunday, 09:00 to 17:00. Closed Mondays.</p>
    <h2>What we take</h2>
    <ul>
      <li>Glass</li>
      <li>Cardboard</li>
      <li>Small electrical items</li>
      <li>Garden waste</li>
    </ul>
    <h2>What we can't take</h2>
    <p>Paint, tyres and gas bottles.</p>
    <h2>Before you come</h2>
    <p>Bring proof of address, such as a bill.</p>
    <p><a href="map.html">Map and directions to the centre</a></p>
  </main>
</body>
</html>
== wrong index.html | adding headings above the same wall of text
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Elm Street recycling centre</h1>
    <h2>Opening times</h2>
    <h2>Materials</h2>
    <h2>Visiting</h2>
    <p>Welcome to the Elm Street recycling centre page. We are pleased to tell you that the centre is open from 09:00 to 17:00 on Tuesday to Sunday and is closed on Mondays. Please note that we are able to take glass, cardboard, small electrical items and garden waste, however we are unfortunately not able to take paint, tyres or gas bottles. Residents should bring along a proof of address such as a bill when visiting, and if you would like to see how to get here you can click <a href="map.html">here</a>.</p>
  </main>
</body>
</html>
== wrong index.html | structuring the text but leaving a link that only says "here"
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Elm Street recycling centre</h1>
    <h2>Opening times</h2>
    <p>Tuesday to Sunday, 09:00 to 17:00. Closed Mondays.</p>
    <h2>What we take</h2>
    <ul>
      <li>Glass</li>
      <li>Cardboard</li>
      <li>Small electrical items and garden waste</li>
    </ul>
    <h2>What we can't take</h2>
    <p>Paint, tyres and gas bottles.</p>
    <h2>Before you come</h2>
    <p>Bring proof of address, such as a bill. For directions click <a href="map.html">here</a>.</p>
  </main>
</body>
</html>
== tests
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
test('at least three headings, each with something under it', () => {
  const heads = $$('main h2');
  expect(heads.length).toBeGreaterThanOrEqual(3);
  for (const h of heads) {
    expect(h.nextElementSibling, `Nothing follows "${text(h)}"`).toBeTruthy();
    expect(h.nextElementSibling.tagName, `Nothing follows "${text(h)}"`).not.toBe('H2');
  }
});
test('no heading is a vague word such as "Information"', () => {
  for (const h of $$('main h2')) expect(text(h)).not.toMatch(/^(information|info|details|introduction|welcome|more|other|general)$/i);
});
test('the materials are a list', () => {
  expect($$('main ul li').length).toBeGreaterThanOrEqual(3);
});
test('no paragraph or list item runs past 160 characters', () => {
  for (const el of $$('main p, main li')) expect(text(el).length).toBeLessThanOrEqual(160);
});
test('the link says where it goes', () => {
  const link = screen.getByRole('link');
  expect(text(link)).toMatch(/map|direction|get here|find us|how to get/i);
});
test('every fact is still there', () => {
  const all = text($('main'));
  for (const fact of [/09:00/, /17:00/, /monday/i, /glass/i, /cardboard/i, /electric/i, /garden/i, /paint/i, /tyres/i, /gas/i, /proof|bill/i]) expect(all).toMatch(fact);
});
== hint
List the questions a visitor has: when is it open, can they take my thing, what do I bring, where is it. Those are your headings.
== hint
Cut the sentences that only introduce other sentences ("We are pleased to tell you that"). Move the link's words inside the `<a>`, such as "Map and directions".
== why
Someone with an old tin of paint now reads two or three headings and one line. Before, they had to read the whole paragraph to learn they shouldn't come.
@end

@open A client says, "We announced the price change in the homepage carousel for a month. Customers claim they never saw it." Explain to the client why that's believable, and what you'd do.
== model
A carousel is a box that shows one slide at a time and swaps them. Most visitors come with a task, such as logging in or finding a product, so their eyes go to that and not to a large rotating picture, which looks like promotion and gets skipped (banner blindness). If the price slide was third, someone who left after a few seconds never had it on screen, and a swap away from where they were looking is easy to miss (change blindness).

I'd put the change in plain text where it matters: next to the price, in the basket and at sign-in, with the date in the first words ("From 1 February, the monthly plan costs £12"). For people who already pay, I'd also email it. Then I'd ask a few customers to do a normal task and tell me what the price will be.
== rubric
- Says people look for their own task and skip things that look like promotion
- Says a slide may never be on screen, or changes without being noticed
- Puts the news where the person's eyes already are, such as beside the price
- Suggests a way to check that people saw it, without assuming
@end

@ask
? So do people never read?
They read when they care and trust that the words are worth it. Instructions, contracts and stories get read. Even then, headings and short parts help them find their place again.
? Can I use a bright box for something urgent?
Sometimes. Keep it for real warnings, make it look like part of the page and not like a promotion, and put it next to the thing it affects. A box used for offers teaches people to skip it.
? Can I track where my own users look?
Eye tracking needs special equipment. You can learn a lot without it by asking someone to find a fact while you watch, then asking what they noticed.
@end

@card How much of your view is sharp at one moment? :: About 1 to 2 degrees, around a thumbnail or two at arm's length. The eye jumps to sample the rest.
@card When does something pop out without searching? :: When one item differs from all others in a single basic feature, such as colour or size.
@card What is the F-pattern a sign of? :: Text with no headings or lists to aim at. It's a fallback to prevent, not a layout to aim for.
@card Why can a success message go unseen? :: It changes away from where the person is looking (change blindness).
