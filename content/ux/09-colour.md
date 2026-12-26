---
title: Colour and contrast
goal: Measure whether colours can be read, and never let colour carry a message alone.
min: 20
v: 2
needs: ux/hierarchy
---
A volunteer makes the poster for a village fair. On her laptop, the pale yellow heading looked cheerful. Pinned up outside in the sun, nobody can find it.

@see html The same words, twice
<section class="two">
  <section class="poster pale">
    <h2>Village fair</h2>
    <section>Saturday, from 10</section>
  </section>
  <section class="poster dark">
    <h2>Village fair</h2>
    <section>Saturday, from 10</section>
  </section>
</section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.poster { flex: 1 1 10rem; padding: 16px; border: 1px solid #ccd4dd; border-radius: 10px; background: white; }
h2 { margin: 0; font-size: 24px; }
section section { margin: 4px 0 0; }
.pale { color: #ffe066; }
.dark { color: #5c3b00; }
@end

@quiz What did she judge the yellow by, and what should she have judged it by?
+ By how much she liked it. It needed judging by how far it stands out from the paper | Right. A colour can be lovely and still be invisible on white.
- By its name. She should have picked a warmer yellow | A warmer yellow is still very light. On white paper it stays faint.
- By its size. A bigger heading would have solved it | Bigger helps a little. A shape that barely differs from the paper stays hard to find.
@end

By the end you'll be able to put a number on "can this be read?", and give the reason for it.

## Three words for a colour

### What the screen does

Your eye has three kinds of **cone**, the cells that see colour. A screen makes use of that: every dot on it is three tiny lights, red, green and blue. A colour code such as `#1f5fbf` says how strongly to drive each of the three.

### What designers say

Nobody thinks in three lights. To describe a colour, people use three other words.

@see html One word changes in each row
<section>Hue</section>
<ul><li class="a1"></li><li class="a2"></li><li class="a3"></li><li class="a4"></li></ul>
<section>Saturation</section>
<ul><li class="b1"></li><li class="b2"></li><li class="b3"></li><li class="b4"></li></ul>
<section>Lightness</section>
<ul><li class="c1"></li><li class="c2"></li><li class="c3"></li><li class="c4"></li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { margin: 0 0 4px; font-size: 14px; font-weight: 700; }
ul { list-style: none; display: flex; gap: 6px; padding: 0; margin: 0 0 10px; }
li { width: 3rem; height: 2.4rem; border-radius: 8px; }
.a1 { background: #c0392b; } .a2 { background: #b98a00; } .a3 { background: #2e8b47; } .a4 { background: #1f5fbf; }
.b1 { background: #7a7a7a; } .b2 { background: #66799b; } .b3 { background: #4477c4; } .b4 { background: #0a66e0; }
.c1 { background: #0b2346; } .c2 { background: #1f5fbf; } .c3 { background: #7ea9e8; } .c4 { background: #d6e5fb; }
@end

@word hue, hues :: Which colour of the rainbow something is, such as red or blue.
@word ~saturation :: How vivid a colour is, from dull grey to intense.
@word ~lightness :: How close a colour is to white or to black.

### A trap in one of them

Many tools let you set a colour by those three words, under the name **HSL**. Its "lightness" can't be trusted. HSL says this yellow and this blue are equally light, both 50%. Look at them with the hue taken away.

@see html Equally light, says HSL
<ul class="pair"><li class="yellow">Yellow, 50%</li><li class="blue">Blue, 50%</li></ul>
<ul class="pair grey"><li class="yellow">Without hue</li><li class="blue">Without hue</li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
.pair { list-style: none; display: flex; gap: 8px; margin: 0 0 8px; padding: 0; }
li { flex: 1; padding: 22px 8px; text-align: center; border-radius: 8px; }
.yellow { background: hsl(60, 100%, 50%); color: black; }
.blue { background: hsl(240, 100%, 50%); color: white; }
.grey { filter: grayscale(1); }
@end

@quiz Why does the yellow turn into a pale grey and the blue into a dark one?
+ The eye is far more sensitive to some light than to other light, and HSL ignores that | Right. Green light counts for a lot to your eye and blue for very little. Yellow has green in it.
- The blue was set darker than the yellow | Both were set to 50%. That's the surprise.
- Grey always makes blue darker than it really is | The grey version is close to how much light each one gives your eye. The colour version hid it.
@end

## Contrast is a number

### How much light

**Luminance** is how much light a colour gives off, counted the way your eye counts it. It runs from 0 for black to 1 for white. Pure yellow scores about 0.93 and pure blue about 0.07.

### Comparing two colours

The **contrast ratio** compares the lighter colour with the darker one. It's written like "4.5 to 1". The same colour twice gives 1 to 1, and black on white gives 21 to 1.

@see html Five greys on white, each with its number
<ul>
  <li class="g1">1.6 to 1. Opening hours</li>
  <li class="g2">3.0 to 1. Opening hours</li>
  <li class="g3">4.5 to 1. Opening hours</li>
  <li class="g4">7 to 1. Opening hours</li>
  <li class="g5">21 to 1. Opening hours</li>
</ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; background: white; }
ul { list-style: none; margin: 0; padding: 0; }
li { margin: 4px 0; }
.g1 { color: #cccccc; } .g2 { color: #949494; } .g3 { color: #767676; } .g4 { color: #595959; } .g5 { color: #000000; }
@end

@word luminance :: How much light a colour gives off, as the eye counts it, from 0 (black) to 1 (white).
@word contrast ratio :: A number from 1 to 21 that says how far apart two colours are in luminance.

### One sum, once

You'll let a tool do this. Doing it once shows why your eyes can't be the judge.

@walk text A grey that passes and one that fails
The grey `#767676` as text on a white page. Contrast is (lighter + 0.05) ÷ (darker + 0.05).
== step
| grey = 0.181
| white = 1
Luminance first. This grey gives off 0.181 of what white does.
== step
| expr~: (1 + 0.05) ÷ (0.181 + 0.05)
White is the lighter one, so it goes on top. The 0.05 stands for light that bounces off a real screen.
== step
| expr~: 1.05 ÷ 0.231 = 4.54
| ask: One step lighter, `#777777`, gives 4.48. Can you see the difference? :: No, but one passes and one fails | Yes, clearly | No, so both pass
The line you have to reach for ordinary text is 4.5. So 4.54 passes and 4.48 doesn't, and the two greys look the same. Measure.
@end

## Which number do you need?

**WCAG**, the standard for web pages that everyone can use, sets the lowest ratio that's allowed. It has levels. **AA** is the one most teams and many laws aim for, and AAA is stricter.

@rule WCAG 2.2 contrast minimums
| What you're looking at | AA | AAA |
|---|---|---|
| normal text | 4.5 | 7 |
| large text: 24px or more, or bold from about 19px | 3 | 4.5 |
| what you must see to use a control, such as the edge of a text box | 3 | no rule |

Disabled controls, decoration and logos are exempt. **Never round up.** 4.48 fails 4.5.
@end

@see html One grey at 3.45 to 1
<h2>Ferry times</h2>
<section class="line">The last boat leaves at 21:40.</section>
<button>Your name</button>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; background: white; }
h2 { margin: 0; font-size: 24px; color: #8a8a8a; }
.line { color: #8a8a8a; margin: 4px 0 8px; }
button { font: inherit; width: 12rem; text-align: left; padding: 8px; background: white; color: #1f2933; border: 1px solid #8a8a8a; border-radius: 6px; }
== note
The heading and the border of the box are allowed. The sentence under the heading isn't.
@end

@quiz That grey measures 3.45 to 1 on white. Where may it be used under AA? Choose all that apply.
+ A 24px regular heading | 24px counts as large, which needs 3.
+ A 19px bold subheading | Bold text counts as large from about 19px.
+ The border of a text box | A part you need to see to use the box needs 3.
+ The label of a disabled button | Disabled controls are exempt. People still have to make it out, so don't go much fainter.
- A 16px paragraph | Normal text needs 4.5.
- A 19px regular line | Without bold, large starts at 24px.
== why
"Does this colour pass?" has no answer on its own. It passes or fails for a background, a size, a weight and a job.
@end

### Words on a photo

A photo is light in one spot and dark in another, so the text has to pass against the worst spot behind it. The usual fix is a **scrim**, a see-through dark layer between the photo and the words.

@see html Without and with a scrim
<section class="two">
  <section class="photo"><h2>Sunrise swim</h2></section>
  <section class="photo"><h2 class="scrim">Sunrise swim</h2></section>
</section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.photo { flex: 1 1 10rem; height: 130px; display: flex; flex-direction: column; justify-content: flex-end; border-radius: 10px; overflow: hidden; background: radial-gradient(circle at 30% 85%, white 0 30%, #ffe9b0 45%, #87ceeb 75%); }
h2 { margin: 0; padding: 14px; color: white; font-size: 20px; }
.scrim { background: rgb(0 0 0 / 0.55); }
== note
The words are in both. A black layer at 55% keeps white text readable even over pure white.
@end

## Never by colour alone

About 1 in 12 men and 1 in 200 women of Northern European ancestry find red and green hard to tell apart. Bright sun and black and white printing take colour from everyone.

@see html A ferry board, then printed without colour
<ul><li class="ok">08:00 to Skerry</li><li class="no">09:15 to Skerry</li></ul>
<ul class="grey"><li class="ok">08:00 to Skerry</li><li class="no">09:15 to Skerry</li></ul>
<ul class="grey"><li class="ok">08:00 to Skerry, on time</li><li class="no">09:15 to Skerry, cancelled</li></ul>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
ul { list-style: none; border: 1px solid #ccd4dd; border-radius: 8px; padding: 4px 12px; margin: 0 0 10px; }
li { margin: 6px 0; }
li::before { content: ""; display: inline-block; width: 12px; height: 12px; margin-right: 8px; border-radius: 50%; }
.ok::before { background: #2e8b47; }
.no::before { background: #c0392b; }
.grey { filter: grayscale(1); }
@end

So say it a second way: a word, an underline, a shape or an icon with a name.

@inspect What disappears without colour?
Imagine this ferry board printed in black and white. Click the three places where the meaning is lost.
== html
<h3>Departures</h3>
<ul>
  <li><span class="dot d1"></span>08:00 to Skerry</li>
  <li><span class="dot d2"></span>09:15 to Skerry</li>
</ul>
<p class="legend">Green means on time, red means cancelled.</p>
<p>Cancelled tickets can be <a class="link" href="#">changed online</a> at any time.</p>
<label>Booking code <input value="QX7"></label>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; padding: 14px; display: block; }
h3 { margin: 0 0 8px; }
ul { list-style: none; padding: 0; margin: 0 0 8px; }
li { display: flex; gap: 10px; align-items: center; padding: 6px 0; border-bottom: 1px solid #d9dce2; }
.dot { width: 12px; height: 12px; border-radius: 50%; }
.d1 { background: #2e8b47; }
.d2 { background: #c0392b; }
.legend { color: #556070; font-size: 13px; }
.link { color: #1f5fbf; text-decoration: none; }
input { font: inherit; padding: 8px; border: 2px solid #c0392b; border-radius: 6px; }
== issues
.dot, .legend :: On time and cancelled differ only by a dot's colour | Without colour the two dots look alike, and a key that says "green" and "red" can't help. Write "On time" and "Cancelled" next to each sailing.
.link :: A link that is only a different colour | Inside a paragraph, underline it. Then it's recognisable without colour.
label :: An error that is only a red border | Nothing says what's wrong. Add a message under the field.
== why
Keep the colours, because they're quick for people who see them. Add the words for everyone else.
@end

### Give each colour one job

**Neutrals**, the whites and greys, carry most of the screen. One **accent** colour means "you can act on this". **Status** colours mean success, warning or error, and always come with a word.

@word ~accent :: The one strong colour that marks what you can press or follow.

@sort Which role should each one take?
== buckets
Neutral
Accent
Status
== items
1 The background behind the whole app | It should recede.
2 The "Book a slot" button | The one thing to press. The accent points at it.
3 "Payment failed" | A meaning that must not be confused with anything else.
1 The thin line between two rows | Structure, with no message.
2 A link inside a paragraph | It can be acted on, so it shares the accent.
3 "Saved" after a form is sent | Success.
== why
If the accent also decorates headings and icons, it stops meaning "you can press this".
@end

## Repair a screen

Now use both ideas at once: every line must reach its number, and red must mean bad news. In the editor, click a piece of the page and change its **Colour** setting.

@pic Check in this order
<svg viewBox="0 0 440 170">
  <rect class="main" x="10" y="10" width="420" height="42" rx="8"/>
  <text x="220" y="37">1. What is behind each line?</text>
  <rect class="box" x="10" y="64" width="420" height="42" rx="8"/>
  <text x="220" y="91">2. Which number does it need?</text>
  <rect class="box" x="10" y="118" width="420" height="42" rx="8"/>
  <text x="220" y="145">3. Does colour say anything by itself?</text>
</svg>
== alt
Three checks from top to bottom: what is behind each line, which ratio it needs, and whether colour carries a message alone.
@end

@studio Repair a library screen
Some text here can't be read, and the red is on the wrong line. Change the **Colour** settings so everything is readable and red marks only the problem.
== start
main gap=3 padding=4
  heading "Your membership" level=1
  text "Your card expired on 3 January." tone=faint
  text "Opening hours are unchanged." tone=bad
  section fill=dark padding=4 corner=medium
    heading "Renew online" level=2 size=3
    text "It takes about two minutes." tone=quiet
  button "Renew membership"
== solution
main gap=3 padding=4
  heading "Your membership" level=1
  text "Your card expired on 3 January." tone=bad
  text "Opening hours are unchanged."
  section fill=dark padding=4 corner=medium
    heading "Renew online" level=2 size=3
    text "It takes about two minutes." tone=light
  button "Renew membership"
== tests
const lum = (rgb) => {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const behind = (el) => {
  for (let x = el; x; x = x.parentElement) {
    const c = css(x, 'backgroundColor');
    if (c !== 'rgba(0, 0, 0, 0)') return c;
  }
  return 'rgb(255, 255, 255)';
};
test('every line of text reaches 4.5 to 1', () => {
  for (const el of $$('h1, h2, p')) {
    const [hi, lo] = [lum(css(el, 'color')), lum(behind(el))].sort((a, b) => b - a);
    expect((hi + 0.05) / (lo + 0.05), `"${el.textContent}" is hard to read`).toBeGreaterThanOrEqual(4.5);
  }
});
test('the expired card is marked in red, and says so in words', () => {
  const line = screen.getByText(/expired/i);
  expect(css(line, 'color')).toBe('rgb(179, 38, 30)');
});
test('ordinary news is not red', () => {
  expect(css(screen.getByText(/opening hours/i), 'color')).not.toBe('rgb(179, 38, 30)');
});
== hint
Red means "Bad" in the Colour setting. Which line is bad news?
== hint
On the dark section, choose Light. Quiet is a grey made for white backgrounds.
== why
A colour that passes on white can vanish on a dark fill, so check each pair you use.
@end

@deep How luminance is worked out
Divide red, green and blue by 255, giving a value v from 0 to 1. Colour codes are spaced to look even, so they aren't amounts of light: if v is 0.04045 or less use v ÷ 12.92, otherwise ((v + 0.055) ÷ 1.055) to the power 2.4. Then weigh and add: 0.2126 red + 0.7152 green + 0.0722 blue.

The 4.5 comes from older screen standards that asked for at least 3 to 1. WCAG's authors multiplied by about 1.5 to make up for the sight lost at 20/40 vision, which is common with age.

WCAG 3, its successor, had not chosen a way to measure contrast as of April 2026. You may hear of one called APCA. It isn't part of any WCAG standard, so test against 2.2.
@end

@ask
? How do I check contrast in real work?
Design tools show the ratio beside a colour, and so does your browser. Check each pair of text and background you use, in every state.
? My brand colour fails on white. Now what?
Keep it for large shapes and logos, and make a darker version of the same hue for text and buttons.
? An interviewer asks how you choose colours. What do I say?
Say that neutrals carry the screen, one accent marks actions, status colours come with words, and you measure every pair against 4.5 or 3.
@end

@card What contrast does WCAG AA ask for? :: 4.5 to 1 for normal text, 3 to 1 for large text and for the parts needed to see a control.
@card Why can't you judge contrast from HSL lightness? :: It ignores how sensitive the eye is to each colour. Pure yellow and pure blue are both 50% but differ hugely in luminance.
@card How do you stop colour from being the only signal? :: Add a word, a labelled icon, an underline or a shape.
