---
title: Colour with a job
goal: Give each colour a role, check that text can be read, and never let colour carry a message alone.
min: 16
needs: ux/hierarchy
---
"Let's use teal, I like teal" is how many screens start. A month later there are three teals, two greys that almost match, and nobody knows which one a new button should be.

The fix is to name colours by **role**, the job each one does:

- **Neutrals** for background, surfaces, borders and text. Most of the screen is these.
- One **accent** for the things you can act on, such as buttons and links.
- A few **status** colours: success, warning, error.

@sort Which role should each one take?
== buckets
Neutral
Accent
Status
== items
1 The background behind the whole app | It should recede.
2 The "Book a slot" button | The one thing to press. The accent points at it.
3 "Payment failed" | A meaning that must not be confused with anything else.
1 The thin line between two rows | Structure, not a message.
2 A link inside a paragraph | It can be acted on, so it shares the accent.
3 "Saved" after a form is sent | Success.
== why
If the accent also decorates headings and icons, it stops meaning "you can press this". One accent, used rarely, does more than five used everywhere.
@end

## Can it be read?

**Contrast ratio** compares how light two colours are. It runs from 1 (identical) to 21 (black on white). The accessibility standard WCAG asks for at least **4.5 to 1** for ordinary text, **3 to 1** for large text (24px, or about 19px bold), and 3 to 1 for the borders and icons you need in order to use a control. Grey `#767676` on white passes at 4.54. One step lighter, `#777777`, gets 4.48 and fails, and your eyes can't tell them apart. So measure.

@code js Measure the contrast yourself
Each colour has a **luminance** from 0 (black) to 1 (white). That part is written. Finish `contrast`: add 0.05 to both luminances, then divide the lighter one by the darker one. Return it rounded to two decimals.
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
check("grey that passes", contrast("#767676", "#ffffff"), 4.54);
check("grey that just fails", contrast("#777777", "#ffffff"), 4.48);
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
Dividing in the order given turns black on white into 0.05. Contrast is about the pair, so the lighter one always goes on top.
@end

## Colour never carries the message alone

About 1 in 12 men and 1 in 200 women of Northern European descent have a red-green colour vision deficiency. A screen in bright sun or a black and white printout loses colour for everyone. So say it a second way: a word, an icon with a label, an underline or a shape.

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
Keep the colours. They're quick for people who see them. Add the words for everyone else.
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
A colour that passes on white can vanish on a dark fill. Contrast belongs to a pair, so check each pair you actually use.
@end

## Themes are one set of names with two sets of values

If styles say `var(--text)` and not `#1f2933`, a dark theme is a second list of values. Browsers can tell you what the system prefers, with `@media (prefers-color-scheme: dark)`. In dark themes, a very dark grey with off-white text is usually calmer than pure black with pure white.

@web html Fix the light theme, then add a dark one
In a yoga studio's class card, the small text is too pale and the button's label is hard to read. Fix the values in `style.css`, then fill in the dark block so ticking **Dark** works.
== file style.css
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #a9b2bd;
  --accent: #f2b705;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <label><input type="checkbox" id="dark"> Dark</label>
  <h1>Morning stretch</h1>
  <p class="muted">Tuesdays 07:30, studio 2, 6 places left</p>
  <button>Book a place</button>
</body>
</html>
== solve style.css
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #556070;
  --accent: #233147;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
  --page: #14171d;
  --text: #dce0e5;
  --muted: #a2a8b2;
  --accent: #f4ca5d;
  --on-accent: #151d2b;
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== wrong style.css | swapping the background and text but keeping the light theme's grey and button
:root {
  --page: #ffffff;
  --text: #1f2933;
  --muted: #556070;
  --accent: #233147;
  --on-accent: #ffffff;
}

:root:has(#dark:checked) {
  --page: #14171d;
  --text: #dce0e5;
}

body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: var(--page); color: var(--text); }
.muted { color: var(--muted); }
button { font: inherit; font-weight: 600; padding: 10px 18px; border: 0; border-radius: 8px; background: var(--accent); color: var(--on-accent); }
== tests
const lum = (rgb) => {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const readable = () => {
  const page = css('body', 'backgroundColor');
  expect(ratio(css('h1', 'color'), page), 'The heading').toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('.muted', 'color'), page), 'The small grey text').toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('button', 'color'), css('button', 'backgroundColor')), 'The button label').toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('button', 'backgroundColor'), page), 'The button against the page').toBeGreaterThanOrEqual(3);
};
test('everything can be read in the light theme', () => {
  readable();
});
test('ticking Dark gives a dark page that can be read', async () => {
  await user.click(screen.getByLabelText('Dark'));
  expect(lum(css('body', 'backgroundColor'))).toBeLessThan(0.05);
  readable();
});
== hint
The button can be a deep colour with white text, or keep the yellow and use dark text.
== hint
In the dark block, give all five names new values. The grey needs to be lighter than in the light theme, and so does the button.
== why
You changed values and no rules. That's what names by role buy you.
@end

@ask
? Do I have to use one accent only?
It's a strong default, not a law. Brands with two can work if each has its own job. Trouble starts when a colour means "press me" in one place and decoration in another.
? Does disabled text need 4.5 to 1?
WCAG exempts disabled controls. People still need to work out what's there, so don't make them nearly invisible.
@end

@card What contrast does WCAG ask for ordinary text? :: At least 4.5 to 1. Large text needs 3 to 1.
@card Why name colours by role, such as `--muted`, instead of by hue? :: Each colour has one job, and a theme can change the values without touching the rules.
@card How do you stop colour from being the only signal? :: Add a word, a labelled icon, an underline or a shape.
