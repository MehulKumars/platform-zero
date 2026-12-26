---
title: Colour and contrast
goal: Measure whether colours can be read, explain the number, and never let colour carry a message alone.
min: 30
needs: ux/hierarchy
---
A volunteer prints the posters for a village fair. The pale yellow heading looked cheerful on her laptop. On paper, pinned up in the sun, nobody can find it. She judged the colour by how much she liked it, and the reader needed to tell it apart from the paper.

## What a screen mixes, and what eyes do with it

Your eye has three kinds of **cone**, the cells that see colour. Each responds most to a different range of light: long wavelengths (reddish), middle (greenish) and short (bluish). A screen exploits that. Every pixel is three tiny lights, red, green and blue, and a code such as `#1f5fbf` says how hard to drive each one, two characters apiece, from `00` to `ff`.

Designers usually describe a colour with three other words:

- **Hue**: which colour of the rainbow, such as red or blue.
- **Saturation** or **chroma**: how vivid, from grey to intense.
- **Lightness**: how close to white or black.

CSS lets you write them as `hsl(hue, saturation, lightness)`. There's a trap in it. Look at these two, which HSL calls equally light.

@demo html Both are 50% light
Tick Grey to take the hue away. You can also edit the two colours in `style.css`.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label><input type="checkbox" id="grey"> Grey</label>
  <div class="swatches">
    <p class="one">hsl(60, 100%, 50%)</p>
    <p class="two">hsl(240, 100%, 50%)</p>
  </div>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; padding: 20px; }
.swatches p { padding: 28px 16px; margin: 8px 0 0; }
.one { background: hsl(60, 100%, 50%); color: black; }
.two { background: hsl(240, 100%, 50%); color: white; }
body:has(#grey:checked) .swatches { filter: grayscale(1); }
== tests
test('ticking Grey removes the hue', async () => {
  await user.click(screen.getByLabelText('Grey'));
  expect(css('.swatches', 'filter')).toContain('grayscale');
  expect(css('.one', 'backgroundColor')).toBe('rgb(255, 255, 0)');
});
== why
The yellow turns into a pale grey and the blue into a dark one. HSL's "lightness" is arithmetic on the three channel numbers. It takes no account of the eye, which is far more sensitive to green light than to blue.
@end

## Luminance is the measurement that counts

**Relative luminance** is how much light a colour gives off, weighted for the eye, from 0 (black) to 1 (white). Pure yellow scores about 0.93 and pure blue about 0.07.

@rule Luminance, then contrast
1. Divide each of red, green and blue by 255, giving a value `v` from 0 to 1.
2. Undo the screen's curve. Colour codes are spaced to look even, so they aren't amounts of light. If `v` ≤ 0.04045 use `v / 12.92`, otherwise `((v + 0.055) / 1.055) ^ 2.4`.
3. Weigh and add: L = 0.2126 R + 0.7152 G + 0.0722 B.
4. **Contrast ratio** = (lighter L + 0.05) / (darker L + 0.05).

The result runs from 1 (the same colour) to 21 (black on white).
@end

The 0.05 stands for the light that bounces off a real screen, so even black isn't zero. You won't do this by hand often, but writing it once shows you why blue counts for so little.

@code js Luminance
Finish `luminance(hex)` for a colour such as `#1f5fbf`. Follow steps 1 to 3 and don't round.
== starter
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // your code
}
== solution
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * light(r) + 0.7152 * light(g) + 0.0722 * light(b);
}
== tests
const near = (x) => Math.round(x * 1000) / 1000;
check("white", near(luminance("#ffffff")), 1);
check("black", near(luminance("#000000")), 0);
check("pure yellow", near(luminance("#ffff00")), 0.928);
check("pure blue", near(luminance("#0000ff")), 0.072);
check("a middle grey is far below a half", near(luminance("#767676")), 0.181);
check("very dark colours use the straight part", near(luminance("#0a0a0a")), 0.003);
== hint
Write a small function for one channel: divide by 255, then pick one of the two formulas.
== hint
Return `0.2126 * light(r) + 0.7152 * light(g) + 0.0722 * light(b)`.
== wrong
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
== why
Skipping step 2 says the grey `#767676` gives off 0.46 of white's light. It gives off 0.18. Half way along the colour codes is much less than half the light.
@end

@code js Contrast
`luminance` is written. Finish `contrast(one, two)`, rounded to two decimals. The two colours can come in either order.
== starter
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one, two) {
  // your code
}
== solution
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one, two) {
  const a = luminance(one);
  const b = luminance(two);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return Math.round(ratio * 100) / 100;
}
== tests
check("black on white", contrast("#000000", "#ffffff"), 21);
check("the same colour twice", contrast("#1f5fbf", "#1f5fbf"), 1);
check("a grey on white", contrast("#767676", "#ffffff"), 4.54);
check("one step lighter", contrast("#777777", "#ffffff"), 4.48);
check("order does not matter", contrast("#ffffff", "#777777"), 4.48);
== hint
Get both luminances first. `Math.max` and `Math.min` tell you which is lighter.
== hint
`(lighter + 0.05) / (darker + 0.05)`, then `Math.round(x * 100) / 100`.
== wrong
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one, two) {
  return Math.round(((luminance(one) + 0.05) / (luminance(two) + 0.05)) * 100) / 100;
}
== why
Dividing in the order given turns black on white into 0.05. Contrast belongs to the pair, so the lighter one goes on top.
@end

## The thresholds

WCAG, the web accessibility standard, sets minimums. Level AA is the one most teams and many laws aim for. Level AAA is stricter.

@rule WCAG 2.2 contrast minimums
| What | AA | AAA |
|---|---|---|
| normal text | 4.5 | 7 |
| large text: 24px or more, or bold from about 18.66px | 3 | 4.5 |
| the parts you need to see to use a control or read a graphic, such as a field's border | 3 | no extra rule |

No requirement: disabled controls, pure decoration and logos. **Never round up.** 4.48 fails 4.5.
@end

@walk js Why #767676 passes and #777777 doesn't
== code
const channel = 118 / 255;
const light = ((channel + 0.055) / 1.055) ** 2.4;
console.log(light.toFixed(3));
console.log((1.05 / (light + 0.05)).toFixed(2));
== step 1
| channel = 0.463
`76` in a colour code is 118 out of 255. All three channels are the same in a grey.
== step 2
| light = 0.181
After undoing the curve, this grey gives 0.181 of white's light. The three weights add up to 1, so for a grey the luminance is this number.
== step 3
| out: 0.181
Rounded to three decimals, that's the luminance the next line uses.
== step 4
| ask: White's luminance is 1. What goes on top of the division? :: 1 + 0.05 | 0.181 + 0.05 | 1 - 0.181
| out: 4.54
White is lighter, so 1.05 goes on top: 1.05 ÷ 0.231 = 4.54. That passes. For `#777777`, one step lighter, the same sum gives 4.48, which fails, and your eyes can't see the difference. So measure.
@end

@quiz A grey, `#8a8a8a`, measures 3.45 to 1 on white. Where may it be used under AA? Choose all that apply.
+ A 24px regular heading | 24px counts as large, which needs 3.
+ A 19px bold subheading | Bold text counts as large from about 18.66px.
+ The border of a text field | A part needed to see the control needs 3.
+ The label of a disabled button | Disabled controls are exempt. People still have to work out what it says, so don't go much fainter.
- A 16px paragraph | Normal text needs 4.5.
- A 19px regular line | Without bold, large starts at 24px.
== why
"Does this colour pass?" has no answer. It passes or fails for a background, a size, a weight and a job.
@end

@why Why 4.5
The numbers come from older standards for screens (ISO 9241-3 and ANSI/HFES 100), which recommended at least 3 to 1 for ordinary reading. WCAG's authors multiplied by about 1.5 to make up for the contrast lost at 20/40 vision, a moderate loss of sharpness that's common with age. Large letters have thicker strokes and are easier to make out, so they can stay at 3.

The formula has known weak spots, especially with light text on dark colours. Its successor, WCAG 3, had not chosen a contrast method as of April 2026. You may hear of one called APCA. It isn't part of any WCAG standard, so test against 2.2.
@end

## Try pairs yourself

@demo html A contrast bench
Pick a text colour and a background. Find two colours that look different to you and still fail. Then tick Grey.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label>Text <input type="color" id="fg" value="#d9730d"></label>
  <label>Background <input type="color" id="bg" value="#ffffff"></label>
  <label><input type="checkbox" id="grey"> Grey</label>
  <p id="ratio" aria-live="polite"></p>
  <div id="sample">
    <p class="big">Large heading, 24px</p>
    <p>Ordinary text at 16px: the hall opens at seven.</p>
  </div>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
label { margin-right: 14px; }
#sample { padding: 4px 16px; border: 1px solid #ccd4dd; }
.big { font-size: 24px; }
body:has(#grey:checked) #sample { filter: grayscale(1); }
== file app.js
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const show = () => {
  const fg = document.getElementById('fg').value;
  const bg = document.getElementById('bg').value;
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  const ratio = (hi + 0.05) / (lo + 0.05);
  const verdict = ratio >= 4.5 ? 'passes for all text' : ratio >= 3 ? 'passes for large text only' : 'fails';
  document.getElementById('ratio').textContent = `${Math.floor(ratio * 100) / 100} to 1: ${verdict}`;
  Object.assign(document.getElementById('sample').style, { color: fg, background: bg });
};
document.addEventListener('input', show);
show();
== tests
test('the ratio and verdict follow the colours', () => {
  fireEvent.input($('#fg'), { target: { value: '#777777' } });
  expect($('#ratio').textContent).toContain('4.47');
  expect($('#ratio').textContent).toContain('large text only');
  fireEvent.input($('#fg'), { target: { value: '#000000' } });
  expect($('#ratio').textContent).toContain('21');
});
== why
The bench cuts the ratio off after two decimals instead of rounding it, so 4.478 shows as 4.47 and can't be mistaken for a pass.
@end

@code js Black or white
A calendar lets each team pick any colour for its events. Finish `textOn(background)` so it returns `"#000000"` or `"#ffffff"`, whichever contrasts more. `contrast` is given.
== starter
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function textOn(background) {
  return "#ffffff";
}
== solution
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function textOn(background) {
  return contrast(background, "#000000") >= contrast(background, "#ffffff") ? "#000000" : "#ffffff";
}
== tests
check("on white", textOn("#ffffff"), "#000000");
check("on a deep blue", textOn("#1f5fbf"), "#ffffff");
check("on a bright yellow", textOn("#ffd400"), "#000000");
check("on pure red", textOn("#ff0000"), "#000000");
check("on a middle grey", textOn("#767676"), "#000000");
check("on a slightly darker grey", textOn("#707070"), "#ffffff");
== hint
You don't need a rule about "light" or "dark" backgrounds. Measure both choices.
== hint
Compare `contrast(background, "#000000")` with `contrast(background, "#ffffff")`.
== wrong
function textOn(background) {
  const sum = [1, 3, 5].reduce((n, i) => n + parseInt(background.slice(i, i + 2), 16), 0);
  return sum > 382 ? "#000000" : "#ffffff";
}
== why
White on pure red is 4.0 and black on it is 5.25, though most people would have guessed white. Averaging the channel numbers gets it wrong for the same reason HSL does.
@end

## Text on a photograph

A photo has no single luminance, so the text must pass against the lightest or darkest patch behind it. The usual fix is a **scrim**: a see-through dark layer between picture and text.

@code js How dark must the scrim be?
White text sits on a photo, under black with some opacity `a` from 0 to 1. `under(hex, a)` gives the colour that results. Return the smallest `a`, in steps of 0.01, at which white text reaches 4.5 to 1 over that photo colour.
== starter
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}
const under = (hex, a) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, "0")).join("");

function scrim(photo) {
  return 0.5;
}
== solution
function contrast(one, two) {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(one), lum(two)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}
const under = (hex, a) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, "0")).join("");

function scrim(photo) {
  for (let step = 0; step <= 100; step++) {
    if (contrast("#ffffff", under(photo, step / 100)) >= 4.5) return step / 100;
  }
  return 1;
}
== tests
check("a white patch, the worst case", scrim("#ffffff"), 0.54);
check("a sky", scrim("#87ceeb"), 0.4);
check("a grey wall", scrim("#999999"), 0.23);
check("a yellow flower", scrim("#ffff00"), 0.52);
check("an already dark patch needs none", scrim("#333333"), 0);
== hint
There are only 101 possible answers. Try them from the lightest scrim upwards.
== hint
Loop `step` from 0 to 100 and return `step / 100` the first time `contrast("#ffffff", under(photo, step / 100))` is at least 4.5.
== wrong
function scrim(photo) {
  return contrast("#ffffff", photo) >= 4.5 ? 0 : 0.5;
}
== why
A 0.54 scrim makes white text safe over any photo, because no patch is lighter than white. When you can't know what users will upload, design for that worst case.
@end

## Never by colour alone

About 1 in 12 men and 1 in 200 women of Northern European ancestry have a red-green colour vision deficiency. Sun on a screen and black and white printing remove colour for everyone. So say it a second way: a word, an icon with a name, an underline or a shape.

Colour also works best when each one has one job. **Neutrals** (white, greys, near black) carry most of the screen. One **accent** means "you can act on this". **Status** colours mean success, warning or error, and always come with a word.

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

@ask
? Do I have to use one accent only?
It's a strong default, not a law. Two can work if each has its own job. Trouble starts when a colour means "press me" in one place and decoration in another.
? My brand colour fails on white. Now what?
Keep it for large shapes and logos, and make a darker version of the same hue for text and buttons. The next lesson builds those versions.
@end

@card What contrast does WCAG AA ask for? :: 4.5 to 1 for normal text, 3 to 1 for large text and for the parts needed to see a control.
@card Why can't you judge contrast from HSL lightness? :: It ignores how sensitive the eye is to each channel. Pure yellow and pure blue are both 50% but differ hugely in luminance.
@card How do you stop colour from being the only signal? :: Add a word, a labelled icon, an underline or a shape.
