---
title: Every state of a screen
goal: Design what a control and a screen look like when waiting, empty, failed, finished and overfull.
min: 16
needs: ux/colour, ux/grouping
---
@quiz A ferry company's mock-up of "My bookings" shows three tidy trips. Which of these will real people also see? Choose all that apply.
+ No bookings at all | Everyone who has just signed up sees this first.
+ The list still arriving over a weak signal on the quay | Common exactly where the app gets used.
+ A message that the list couldn't be fetched | Networks and servers fail, and the screen has to say something.
+ A passenger name too long for its row | Real names run longer than the one in the mock-up.
+ A sailing that's been cancelled | The row needs another look, and probably an action.
- Only what the mock-up shows, if the code is written well | Good code can't prevent an empty account or a dead signal. Someone still has to decide what the screen says then.
@end

The mock-up showed the **happy case**: some data, neat lengths, nothing wrong. Each other look is called a **state**. If nobody designs a state, it still happens, and it looks like whatever the code did by accident: a blank page, a spinner that never stops, "Error 500".

So list the unhappy cases first. A screen that copes with them has room for the good day.

## A screen that's waiting, empty, broken or done

@sort Which state does each message belong to?
== buckets
Loading
Empty
Error
Success
== items
2 "No trips yet. Your tickets will appear here after you book." | It says what belongs here and how to get it.
1 Grey bars where the three trip cards will be | Holds the shape of the page while the data arrives.
3 "We couldn't load your trips. Check your connection and try again." | What happened and what to do, with no code numbers.
4 "Booked. Your ticket is in My bookings." | Confirms the result and says where it went.
1 "Uploading passport photo, 40%" | For a long wait, show how far along it is.
== why
Nielsen Norman Group's long-standing guide: answer within a tenth of a second and it feels instant. Past about a second, show that something is happening. Past about ten, show progress and offer a way to cancel.
@end

@studio Design the empty state
A new customer opens My bookings and gets two words from the database. Replace them: say what will be here, and give **one** obvious next step.
== start
main gap=3 padding=5
  heading "My bookings" level=1
  text "No data."
== solution
main gap=3 padding=5 width=read
  heading "My bookings" level=1
  text "You have no sailings booked."
  text "Book one and your ticket will appear here." tone=quiet
  button "Find a sailing"
== tests
const words = (el) => el.textContent.trim().split(/\s+/).length;
test('the page says in a full sentence what is going on', () => {
  expect(screen.queryByText(/^no data\.?$/i)).toBeNull();
  const said = $$('main p').reduce((n, p) => n + words(p), 0);
  expect(said).toBeGreaterThanOrEqual(6);
});
test('there is one next step, named by what it does', () => {
  const actions = [...$$('main button'), ...$$('main a')];
  expect(actions).toHaveLength(1);
  expect(words(actions[0])).toBeGreaterThanOrEqual(2);
  expect(actions[0].textContent).not.toMatch(/click here|read more|submit/i);
});
== hint
Click the text and rewrite it in the words you'd say to the customer. Then add a button.
== hint
Name the button after what happens next, such as "Find a sailing".
== why
An empty screen is often the first one a new person sees. It's a good place to show the way in.
@end

## Controls have states too

A button has at least five looks: at rest, **hover** (a mouse is over it), **focus** (the keyboard is on it), **pressed** and **disabled**. Touch screens have no hover, so never hide anything needed behind it.

@web html Give the button its states
These ferry buttons never react, and someone removed the focus outline, so keyboard users can't see where they are. In `style.css`, add hover and pressed looks, restore a visible focus ring, and make the disabled button look unavailable.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:focus { outline: none; }
p { color: #556070; }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <button>Book 09:00</button>
  <button disabled aria-describedby="why">Book 10:15</button>
  <p id="why">The 10:15 is full. The 11:30 has space.</p>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:hover { background: #184c99; }
button:active { background: #123a75; transform: translateY(1px); }
button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
p { color: #556070; }
== wrong style.css | adding hover and leaving the focus outline switched off
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:focus { outline: none; }
button:hover { background: #184c99; }
button:active { background: #123a75; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
p { color: #556070; }
== tests
const styled = (state) => {
  const button = $('button');
  return [...document.styleSheets].flatMap((s) => [...s.cssRules]).some((rule) =>
    rule.selectorText && rule.style.length > 0 && rule.selectorText.split(',').some((sel) => {
      if (!sel.includes(state)) return false;
      const rest = sel.split(state).join('').trim();
      return button.matches(rest || '*');
    }));
};
test('the button changes under the mouse', () => {
  expect(styled(':hover')).toBe(true);
});
test('the button changes while pressed', () => {
  expect(styled(':active')).toBe(true);
});
test('tabbing to the button shows a ring', async () => {
  await user.tab();
  const b = $('button');
  expect(b).toHaveFocus();
  expect(css(b, 'outlineStyle') !== 'none' || css(b, 'boxShadow') !== 'none', 'The focused button has no ring').toBe(true);
});
test('the full sailing looks different and not clickable', () => {
  const [open, full] = $$('button');
  const look = (b) => ['backgroundColor', 'color', 'opacity'].map((p) => css(b, p)).join(' ');
  expect(look(full), 'It looks the same as the open sailing').not.toBe(look(open));
  expect(css(full, 'cursor')).not.toBe('pointer');
});
== hint
The selectors are `button:hover`, `button:active`, `button:focus-visible` and `button:disabled`.
== hint
Delete the `outline: none` line, then add `button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }`.
== why
`:focus-visible` lets the browser show the ring when it's useful, mainly for keyboard users, without flashing it on every mouse click. Notice the sentence under the buttons too: a greyed button alone never says why.
@end

## Too much is also a state

@web html Survive a long name
A booking card was designed for "Jo Li". On a phone, this passenger's email pushes it off the screen. Make the long text wrap inside the card. Don't cut it off, because staff need to read it.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <h2>Oluwaseun Adebayo-Christodoulopoulos</h2>
    <p>oluwaseun.adebayo.christodoulopoulos@longshore-fisheries.example</p>
    <p>09:00 to Skerry, 1 adult</p>
  </article>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; overflow-wrap: anywhere; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== wrong style.css | hiding whatever doesn't fit
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; overflow: hidden; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== tests
test('nothing sticks out on a narrow phone', async () => {
  await viewport(320);
  for (const el of $$('h2, p')) expect(el.scrollWidth, 'Text is wider than its box').toBeLessThanOrEqual(el.clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
test('the whole email can be read', async () => {
  await viewport(320);
  const email = $('p');
  expect(rect(email).right).toBeLessThanOrEqual(rect('article').right);
  expect(email.scrollWidth).toBeLessThanOrEqual(email.clientWidth);
});
== hint
The email has no spaces, so the browser finds nowhere to break it. Look for the CSS property `overflow-wrap`.
== hint
`overflow-wrap: anywhere;` on the card lets long words break.
== why
320px is the width WCAG uses to check that content reflows without sideways scrolling. Test with the longest names, the biggest numbers and a translated language, which often runs longer than English.
@end

@inspect Four states nobody designed
A clinic's upload screen, caught at a bad moment. Click what leaves the patient stuck.
== html
<main>
  <h3>Send your referral letter</h3>
  <div class="alert">Error 413</div>
  <p class="file">scan_0042.pdf</p>
  <p class="spin">Loading...</p>
  <button class="send" aria-disabled="true">Send</button>
  <h3>Sent letters</h3>
  <div class="list"></div>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 20rem; display: grid; gap: 10px; justify-items: start; }
h3 { margin: 8px 0 0; font-size: 17px; }
.alert { background: #fce9e6; color: #ac312c; padding: 10px 14px; border-radius: 8px; justify-self: stretch; }
.file, .spin { margin: 0; }
.spin { color: #556070; }
button { font: inherit; padding: 10px 18px; border: 0; border-radius: 8px; background: #e2e6ec; color: #8a93a0; }
.list { justify-self: stretch; height: 70px; border: 1px solid #ccd4dd; border-radius: 8px; }
== issues
.alert :: A number where a sentence is needed | "413" means the file was too big, but only to a developer. Say so, give the limit and how to get under it.
.spin :: Waiting with no sense of what or how long | Name what's happening and show progress: "Uploading letter, 40%". Offer Cancel.
.send :: Greyed out with no reason | Is it waiting, broken, or missing something? Say why, or leave it enabled and explain when pressed. The UK government's design system advises avoiding disabled buttons where you can.
.list :: An empty box | It looks broken. Write "You haven't sent any letters yet."
== why
Each of these is one sentence of work. Someone has to know the state exists before they can write it.
@end

@ask
? Skeleton bars or a spinner?
A spinner says "wait". Skeleton bars also show what's coming and stop the page jumping when it arrives. For a wait under a second, showing neither avoids a flicker.
? Who writes all these messages?
Whoever designs the screen, with the developer, who knows what can actually go wrong. If nobody is asked, the developer writes them at five on a Friday.
@end

@card Name the states a screen with data usually needs. :: Loading, empty, error, success and the full normal view, plus very long content.
@card What should an error message contain? :: What happened and what to do next, in the reader's words.
@card Why is `outline: none` dangerous? :: It hides where keyboard focus is, unless you give another visible indicator.
