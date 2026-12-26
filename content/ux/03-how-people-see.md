---
title: How people see and scan
goal: Predict what someone will notice on a screen and what they'll miss.
min: 20
v: 2
needs: ux/parts-of-a-page
---
You see your whole screen at once, sharp from corner to corner. That's how it feels. This picture of a museum's page shows you something closer to the truth. Point at a line, or tap it, to make it sharp.

@see css A small window of sharp text
p { filter: blur(5px); }
p:hover { filter: none; }
== quiet
yes
== html
<h1>Riverside Museum</h1>
<p>New this winter: the print workshop.</p>
<p><b>Tickets</b></p>
<p>Weekdays: adults £9, children £4.</p>
<p>Saturday: adults £11, children £5.</p>
<p>Sunday: adults £11, children free before noon, then £3.</p>
<p>The café closes at 16:30.</p>
== style
body { font: 14px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
h1 { font-size: 20px; margin: 0 0 6px; }
p { margin: 0 0 6px; cursor: crosshair; }
== note
`filter: blur()` smears each paragraph. `:hover` means "while the pointer is on it".
@end

@quiz What does a child's ticket cost on Sunday at two in the afternoon?
- £5 | That's Saturday's price. The lines look alike until one of them is sharp.
+ £3 | Right. Notice how you got there: you went line by line, looking for "Sunday", and never read the café's closing time.
- Nothing | Free is only before noon.

@end

Your real eyes do this too. They move so fast that you don't catch them at it.

## Only a small spot is sharp

### The eye takes samples

Only a small patch in the middle of your view is sharp. It covers 1 to 2 degrees of angle, about the width of one or two thumbnails held at arm's length. The part of the eye that does this is a tiny pit called the **fovea**.

@pic What's sharp while you look at one word
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="10" width="440" height="210" rx="12"/>
  <path d="M34 50h150M200 50h90M306 50h120M34 182h100M150 182h160M330 182h90"/>
  <circle class="open dash" cx="230" cy="115" r="92"/>
  <circle class="main" cx="230" cy="115" r="38"/>
  <text class="big" x="230" y="122">here</text>
  <text class="soft" x="78" y="112">blurred:</text>
  <text class="soft" x="78" y="132">peripheral</text>
  <text x="385" y="112">sharp:</text>
  <text x="385" y="132">the fovea</text>
  <path d="M270 115h76"/>
</svg>
== alt
A page with a small circle in the middle that is sharp, holding the word here. Everything outside it is blurred, peripheral vision.
@end

At a laptop's distance of 50 cm, that patch is about 0.9 to 1.7 cm wide: a word or two.

### Jumps and stops

So the eye jumps from place to place and stops briefly to take something in. The jump is a **saccade**. The stop is a **fixation**. Your brain stitches the stops together and fills the rest with a good guess.

@pic One visit to a page: four stops
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="10" width="440" height="190" rx="12"/>
  <path d="M40 45h200M40 80h370M40 100h340M40 135h120M40 165h360M40 180h220"/>
  <path class="dash" d="M70 45L260 80 90 135 330 165"/>
  <circle class="main" cx="70" cy="45" r="18"/>
  <text x="70" y="51">1</text>
  <circle class="main" cx="260" cy="80" r="18"/>
  <text x="260" y="86">2</text>
  <circle class="main" cx="90" cy="135" r="18"/>
  <text x="90" y="141">3</text>
  <circle class="main" cx="330" cy="165" r="18"/>
  <text x="330" y="171">4</text>
</svg>
== alt
A page of lines with four numbered circles joined by dashed lines, showing the eye jumping from one spot to the next.
== note
The circles are fixations. The dashed lines are saccades. Most of the page is never looked at directly.
@end

The blurry surround is **peripheral vision**. It can't read words. It does notice movement and strong differences, and it helps choose where to jump next.

@word fixation, fixations :: A brief stop of the eye, when it takes in one small spot.
@word peripheral vision :: Everything you see around the spot you're looking at: blurred, but quick to catch movement and strong differences.

@quiz You're reading a form, and a small warning appears far to the right. It doesn't move or flash. It's in pale grey. What happens?
+ You may well never notice it | Right. Away from the fovea you can't read it, and nothing about it is strong enough to pull your eye there.
- You read it out of the corner of your eye | Peripheral vision can't read words.
- You notice it at once, because it's new | New only catches the eye if something shows the change: movement, or a strong difference.

@end

### Why it works like this

The receptors that pick up fine detail are packed into the fovea and thin out quickly away from it. So you get a wide, rough view that says where to look, and a small, detailed one that can be aimed there. For design, position and contrast decide whether something gets looked at. Words only work after the eye has arrived.

## Some differences need no search

### Try three crowds

Find the odd one in each crowd and click it. Notice how hard you had to look in each.

@inspect Three crowds
**Top:** the red circle. **Middle:** the red circle again. **Bottom:** the dark square.
== html
<p>Crowd 1: find the red circle</p>
<div class="f"><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="r t1"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span><span class="g"></span></div>
<p>Crowd 2: find the red circle</p>
<div class="f"><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="r t2"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span><span class="r sq"></span><span class="b"></span></div>
<p>Crowd 3: find the dark square</p>
<div class="f"><span class="r"></span><span class="n"></span><span class="b sq"></span><span class="b"></span><span class="p sq"></span><span class="y"></span><span class="y sq"></span><span class="r sq"></span><span class="r"></span><span class="n"></span><span class="b sq"></span><span class="b"></span><span class="p sq"></span><span class="y"></span><span class="y sq"></span><span class="r sq"></span><span class="r"></span><span class="n"></span><span class="b sq"></span><span class="b"></span><span class="n sq t3"></span><span class="y"></span><span class="y sq"></span><span class="r sq"></span></div>
== css
:host { font: 600 14px/1.5 system-ui, sans-serif; color: #1f2933; padding: 8px 12px 14px; }
p { margin: 10px 0 6px; }
.f { display: grid; grid-template-columns: repeat(8, 26px); gap: 8px; }
span { width: 26px; height: 26px; border-radius: 50%; }
.sq { border-radius: 3px; }
.g { background: #9aa3ad; }
.r { background: #d32f2f; }
.b { background: #1f5fbf; }
.y { background: #e0a100; }
.p { background: #8e3fb8; }
.n { background: #233147; }
== issues
.t1 :: Found at once | It differs from every other circle in one thing, its colour. You didn't have to search.
.t2 :: Found by checking | Other items are red and other items are round. Only the pair of them is rare, so you had to check.
.t3 :: Lost in the noise | Every item is loud in its own way, so none of them stands out, the dark square included.
== why
The first is called **pop-out**: one item differs in one basic feature, and you find it at once, however big the crowd is. The other two make you search, and a bigger crowd takes longer.
@end

@word pop-out :: When one thing differs from everything around it in a single way, such as colour or size, and you find it without searching.

@rule What pops out
| What differs | What happens |
|---|---|
| one item, in **one** thing: colour, size, tilt or movement | found at once |
| one item, only in a **combination**: red and round | has to be searched for |
| many items, each loud in a different way | nothing stands out |
@end

## What people miss

### Boxes that look like adverts

Attention follows the goal. Someone hunting for a train time skips whatever looks unrelated, above all anything that looks like an advert. This is **banner blindness**. A bright box in capitals is often skipped even when it holds real news.

@pic The loudest box, and the one that gets skipped
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="10" width="440" height="210" rx="12"/>
  <text class="start big" x="34" y="46">Pottery classes</text>
  <rect class="mark dash" x="34" y="62" width="392" height="50" rx="8"/>
  <text x="230" y="93">!!! ENROL BY FRIDAY !!!</text>
  <path d="M34 140h300M34 162h340M34 184h260"/>
  <path class="open" d="M34 40c-20 40-6 90 14 100"/>
  <path class="solid" d="M44 133l12 9-14 4z"/>
  <text class="soft start" x="300" y="200">eye skips the box</text>
</svg>
== alt
A page with a title, a bright dashed box saying enrol by Friday, and text below. The path of the eye goes from the title past the box to the text.
@end

### A change you don't see

**Change blindness** is its partner. When something changes away from where a person is looking, and nothing moves to pull the eye there, they often don't see it.

@pic The message is up there. The eyes are down here
<svg viewBox="0 0 460 260">
  <rect class="box" x="10" y="10" width="300" height="240" rx="12"/>
  <rect class="good" x="24" y="24" width="272" height="34" rx="6"/>
  <text x="160" y="46">Your details were saved</text>
  <path d="M24 84h80M24 118h80M24 152h80"/>
  <rect class="box" x="24" y="90" width="272" height="18" rx="4"/>
  <rect class="box" x="24" y="124" width="272" height="18" rx="4"/>
  <rect class="box" x="24" y="158" width="272" height="18" rx="4"/>
  <rect class="main" x="24" y="200" width="100" height="36" rx="8"/>
  <text x="74" y="224">Save</text>
  <circle class="open dash" cx="74" cy="218" r="28"/>
  <text class="soft start" x="326" y="46">changes here</text>
  <text class="soft start" x="326" y="224">looking here</text>
</svg>
== alt
A form with a Save button at the bottom, where the person is looking. The saved message appears at the very top.
@end

@word banner blindness :: The habit of skipping anything that looks like an advert.
@word change blindness :: Missing a change because it happened away from where you were looking.

@quiz A long sign-up form has its **Save** button at the bottom. After saving, "Your details were saved" appears at the very top of the page. People keep pressing Save again. Why?
- The message should be in capital letters | Capitals don't help if the message is off screen or far from the eye. They can also make it look like an advert.
+ Their eyes are on the button, and the message changes somewhere else, perhaps off screen | Right. Show the result next to the button, or move the person to the message.
- People don't care whether it saved | They're pressing again because they care and can't tell.
- The form is too long to remember what Save does | They remember. What they lack is a sign, where they're looking, that it worked.
@end

### Things carried in your head

**Working memory**, the few things you can hold in mind right now, is small and easily wiped. Recognising something in front of you is much easier than recalling it. So show the choices, the price and the code on the screen where they're needed. Designers call this **recognition over recall**.

@pic Make them remember, or show them
<svg viewBox="0 0 460 190">
  <rect class="bad" x="10" y="10" width="215" height="170" rx="10"/>
  <rect class="good" x="235" y="10" width="215" height="170" rx="10"/>
  <text x="117" y="42">Type your code</text>
  <rect class="box" x="30" y="62" width="175" height="36" rx="6"/>
  <text class="soft" x="117" y="134">"What was it</text>
  <text class="soft" x="117" y="156">again?"</text>
  <text x="342" y="42">Your code</text>
  <rect class="box" x="255" y="62" width="175" height="36" rx="6"/>
  <text class="code" x="342" y="86">KQ-2291-7</text>
  <text class="soft" x="342" y="134">Already filled in</text>
</svg>
== alt
On the left an empty box asks for a code. On the right the code is already filled in.
@end

Here is a page that makes these mistakes all at once.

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

## People scan before they read

### Four ways an eye moves

Researchers at the Nielsen Norman Group (NN/g), a usability research firm, track where eyes go on web pages. Most visitors **scan**: they hunt for the part they need. Four patterns come up often. The marked bars are what gets looked at.

@pic Four scanning patterns
<svg viewBox="0 0 460 420">
  <rect class="box" x="10" y="10" width="215" height="170" rx="10"/>
  <rect class="box" x="235" y="10" width="215" height="170" rx="10"/>
  <rect class="box" x="10" y="220" width="215" height="170" rx="10"/>
  <rect class="box" x="235" y="220" width="215" height="170" rx="10"/>
  <rect class="main" x="24" y="24" width="180" height="14" rx="3"/>
  <rect class="main" x="24" y="46" width="160" height="14" rx="3"/>
  <rect class="main" x="24" y="68" width="100" height="14" rx="3"/>
  <rect class="main" x="24" y="90" width="120" height="14" rx="3"/>
  <rect class="main" x="24" y="112" width="30" height="14" rx="3"/>
  <rect class="main" x="24" y="134" width="30" height="14" rx="3"/>
  <rect class="main" x="24" y="156" width="20" height="14" rx="3"/>
  <path d="M62 119h140M62 141h130M52 163h140"/>
  <path d="M249 31h180M249 53h160M249 75h180M249 97h150M249 119h180M249 141h160M249 163h120"/>
  <rect class="main" x="340" y="46" width="44" height="14" rx="3"/>
  <rect class="main" x="262" y="90" width="50" height="14" rx="3"/>
  <rect class="main" x="370" y="134" width="44" height="14" rx="3"/>
  <rect class="main" x="24" y="234" width="120" height="16" rx="3"/>
  <path d="M24 268h180M24 286h150"/>
  <rect class="main" x="24" y="304" width="140" height="16" rx="3"/>
  <rect class="main" x="24" y="328" width="180" height="10" rx="3"/>
  <rect class="main" x="24" y="346" width="160" height="10" rx="3"/>
  <path d="M24 374h120"/>
  <rect class="main" x="249" y="234" width="185" height="14" rx="3"/>
  <rect class="main" x="249" y="256" width="170" height="14" rx="3"/>
  <rect class="main" x="249" y="278" width="185" height="14" rx="3"/>
  <rect class="main" x="249" y="300" width="160" height="14" rx="3"/>
  <rect class="main" x="249" y="322" width="185" height="14" rx="3"/>
  <rect class="main" x="249" y="344" width="175" height="14" rx="3"/>
  <rect class="main" x="249" y="366" width="130" height="14" rx="3"/>
  <text x="117" y="205">F-pattern</text>
  <text x="342" y="205">Spotted</text>
  <text x="117" y="413">Layer cake</text>
  <text x="342" y="413">Commitment</text>
</svg>
== alt
F-pattern: the top lines are read across, then less and less down the left edge. Spotted: a few separate words. Layer cake: the headings, then the text under one. Commitment: every line.
@end

| Pattern | When it happens |
|---|---|
| F-pattern | a wall of text with no headings or lists |
| Spotted | hunting for one thing, such as a number or a link |
| Layer cake | headings that say what's inside |
| Commitment | the reader cares a lot |

The F-pattern is what people fall back on when a page gives them nothing to hold, and they miss a lot that way. Don't design for it. In languages written right to left, it's mirrored.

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

## Write for the jump

### The same hours, written twice

A visitor wants to know if a pharmacy is open on Saturday afternoon. Compare what the eye has to do.

@see css A wall, and a list
h2 { font-size: 15px; font-weight: 700; }
== quiet
yes
== html
<div class="two">
<div><p>Welcome! We are delighted to share that our pharmacy is open on weekdays from 08:30 until 19:00, and on Saturdays we are open from 09:00 to 13:00, while on Sundays we are closed.</p></div>
<div><h2>Opening hours</h2><p><b>Weekdays:</b> 08:30 to 19:00<br><b>Saturday:</b> 09:00 to 13:00<br><b>Sunday:</b> closed</p></div>
</div>
== style
body { font: 14px/1.6 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 16px; }
.two > div { flex: 1 1 13rem; border: 1px solid #ccd4dd; border-radius: 8px; padding: 0 12px; }
h2 { margin: 12px 0 0; }
== note
A heading, then one line for each day, with the day first. `font-size` and `font-weight` set the heading's size and boldness.
@end

Write for the hop:

- Put the important word **first** in a line. "Saturday: 09:00 to 13:00" beats "We are also open on Saturday".
- Give each part a heading that says what's under it.
- Use a list for several things of one kind. Each entry is an `<li>`, short for list item.
- Make link words name where they go.

@web html Turn a wall of text into a layer cake
Restructure the page so a visitor can find one fact by reading headings. The first line loads the looks, so leave it.

- at least three `<h2>` headings that say what's under them
- a `<ul>` with one `<li>` for each material
- short paragraphs
- a link whose words say where it goes

Keep every fact. You may delete filler.
== file index.html
<link rel="stylesheet" href="style.css">
<main>
  <h1>Elm Street recycling centre</h1>
    <p>Welcome to the Elm Street recycling centre page. We are pleased to tell you that the centre is open from 09:00 to 17:00 on Tuesday to Sunday and is closed on Mondays. Please note that we are able to take glass, cardboard, small electrical items and garden waste, however we are unfortunately not able to take paint, tyres or gas bottles. Residents should bring along a proof of address such as a bill when visiting, and if you would like to see how to get here you can click <a href="map.html">here</a>.</p>
</main>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
main { max-width: 30rem; }
h1 { font-size: 25px; }
h2 { font-size: 18px; margin: 20px 0 4px; }
p, ul { margin: 4px 0; }
== solve index.html
<link rel="stylesheet" href="style.css">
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
== wrong index.html | adding headings above the same wall of text
<link rel="stylesheet" href="style.css">
<main>
  <h1>Elm Street recycling centre</h1>
    <h2>Opening times</h2>
    <h2>Materials</h2>
    <h2>Visiting</h2>
    <p>Welcome to the Elm Street recycling centre page. We are pleased to tell you that the centre is open from 09:00 to 17:00 on Tuesday to Sunday and is closed on Mondays. Please note that we are able to take glass, cardboard, small electrical items and garden waste, however we are unfortunately not able to take paint, tyres or gas bottles. Residents should bring along a proof of address such as a bill when visiting, and if you would like to see how to get here you can click <a href="map.html">here</a>.</p>
</main>
== wrong index.html | structuring the text but leaving a link that only says "here"
<link rel="stylesheet" href="style.css">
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

### Explain it to the owner

@open A gym owner says, "We announced the price change in the homepage carousel for a month. Customers claim they never saw it." Explain to the owner why that's believable, and what you'd do.
== model
A carousel is a box that shows one slide at a time and swaps them. Most visitors come with a task, such as logging in or finding a product, so their eyes go to that and not to a large rotating picture, which looks like promotion and gets skipped (banner blindness). If the price slide was third, someone who left after a few seconds never had it on screen, and a swap away from where they were looking is easy to miss (change blindness).

I'd put the change in plain text where it matters: next to the price, in the basket and at sign-in, with the date in the first words ("From 1 February, the monthly plan costs £12"). For people who already pay, I'd also email it. Then I'd ask a few customers to do a normal task and tell me what the price will be.
== rubric
- Says people look for their own task and skip things that look like promotion
- Says a slide may never be on screen, or changes without being noticed
- Puts the news where the person's eyes already are, such as beside the price
- Suggests a way to check that people saw it, without assuming
@end

@deep "Seven plus or minus two"
You may hear that people can hold "7 plus or minus 2" items. That's from George Miller's 1956 paper about short-term memory. A menu stays on screen, so nobody has to memorise it. A shop with 11 departments doesn't need to cut four. Group and order them well, then check that people can find things.
@end

@ask
? So do people never read?
They read when they care and trust that the words are worth it. Instructions, contracts and stories get read. Even then, headings and short parts help them find their place again.
? Can I use a bright box for something urgent?
Sometimes. Keep it for real warnings, make it look like part of the page and not like a promotion, and put it next to the thing it affects. A box used for offers teaches people to skip it.
? An interviewer asks how people read on the web. What do I say?
They mostly scan, and the pattern depends on their goal and what the page offers. Then say what you'd do: front-loaded headings, lists and links that name where they go.
@end

@card How much of your view is sharp at one moment? :: About 1 to 2 degrees, around a thumbnail or two at arm's length. The eye jumps to sample the rest.
@card When does something pop out without searching? :: When one item differs from all others in a single basic feature, such as colour or size.
@card What is the F-pattern a sign of? :: Text with no headings or lists to aim at. It's a fallback to prevent, not a layout to aim for.
@card Why can a success message go unseen? :: It changes away from where the person is looking (change blindness).
