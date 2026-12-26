---
title: Every state of a screen
goal: Choose the right control, then design how it and the screen look when waiting, empty, failed and full.
min: 20
v: 2
needs: ux/colour, ux/grouping
---
A ferry company shows you its new "My bookings" screen. Three trips, neatly lined up. Then you open the real app at the harbour, with a weak signal, and see something else.

@see html One screen, four moments
<section><h2>A good day</h2><ul><li>Skerry, 09:00</li><li>Holm, 16:30</li></ul></section>
<section><h2>First visit</h2></section>
<section><h2>Still arriving</h2><ul><li class="bar"></li><li class="bar"></li></ul></section>
<section><h2>Failed</h2><ul><li class="bad">Error 500</li></ul></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 10px; }
section { border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px; min-height: 100px; }
h2 { margin: 0 0 8px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0; padding: 0; }
li { margin-bottom: 6px; }
.bar { height: 16px; background: #e2e6ec; border-radius: 6px; }
.bad { color: #ac312c; }
@end

@quiz A ferry company's mock-up of "My bookings" shows three tidy trips. Which of these will real people also see? Choose all that apply.
+ No bookings at all | Everyone who has just signed up sees this first.
+ The list still arriving over a weak signal on the quay | Common exactly where the app gets used.
+ A message that the list couldn't be fetched | Signals and computers fail, and the screen has to say something.
+ A passenger name too long for its row | Real names run longer than the one in the mock-up.
+ A sailing that's been cancelled | The row needs another look, and probably an action.
- Only what the mock-up shows, if the code is written well | Good code can't prevent an empty account or a dead signal. Someone still has to decide what the screen says then.
@end

The mock-up showed the **happy case**: some data, neat lengths, nothing wrong. Each other look is called a **state**, and this lesson is about designing all of them.

@word ~state, states :: One of the ways a screen or a button can look, such as empty, loading or failed.

## The screen has more than one look

If nobody designs a state, it still happens. It looks like whatever the program did by accident: a blank page, a waiting circle that never stops, "Error 500".

@pic Eight states to ask about on every screen
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="10" width="215" height="46" rx="8"/>
  <text x="117" y="39">first run</text>
  <rect class="box" x="235" y="10" width="215" height="46" rx="8"/>
  <text x="342" y="39">no results</text>
  <rect class="box" x="10" y="66" width="215" height="46" rx="8"/>
  <text x="117" y="95">loading</text>
  <rect class="box" x="235" y="66" width="215" height="46" rx="8"/>
  <text x="342" y="95">partial</text>
  <rect class="box" x="10" y="122" width="215" height="46" rx="8"/>
  <text x="117" y="151">error</text>
  <rect class="box" x="235" y="122" width="215" height="46" rx="8"/>
  <text x="342" y="151">offline</text>
  <rect class="box" x="10" y="178" width="215" height="46" rx="8"/>
  <text x="117" y="207">success</text>
  <rect class="box" x="235" y="178" width="215" height="46" rx="8"/>
  <text x="342" y="207">too much</text>
</svg>
== alt
Eight boxes: first run, no results, loading, partial, error, offline, success and too much.
@end

"First run" means nothing has been made yet. "Partial" means only some of it arrived. "No results" means a search matched nothing. Each needs its own words, because the person has to do something different.

@sort Which state does each message belong to?
== buckets
First run
No results
Loading
Error
== items
1 "No trips yet. Your tickets will appear here after you book." | It says what belongs here and how to get it.
3 Grey bars where the three trip cards will be | They hold the shape of the page while the data arrives.
4 "We couldn't load your trips. Check your connection and try again." | What happened and what to do, with no code numbers.
2 "No sailings on 14 March. Try another date." | The person asked for something specific, so say what matched nothing.
3 "Uploading passport photo, 40%" | For a long wait, show how far along it is.
== why
"No trips yet" and "No sailings on 14 March" are both empty lists, and they need different words. One person hasn't started. The other has to change something.
@end

### Too much is a state as well

Mock-ups are filled with short names. Real ones are long, and a long one with no spaces can push right out of its box.

@see html A long email address, before and after
<section class="cut"><h2>Before</h2><h1>oluwaseun.adebayo@longshore-fisheries.example</h1></section>
<section class="wrap"><h2>After</h2><h1>oluwaseun.adebayo@longshore-fisheries.example</h1></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { width: 14rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px; margin-bottom: 10px; }
h2 { margin: 0 0 6px; font-size: 13px; color: #556070; }
h1 { margin: 0; font-size: 15px; font-weight: 400; }
.cut { overflow: hidden; }
.cut h1 { white-space: nowrap; }
.wrap h1 { overflow-wrap: anywhere; }
== note
Cutting it off hides what staff need to read. Let it wrap.
@end

## Show the way in

The first screen a new customer sees is often an empty one. So it has two jobs: say what will be here, and offer **one** obvious next step.

@see html The same empty screen
<section><h1>My bookings</h1><h2>No data.</h2></section>
<section><h1>My bookings</h1><h2>You have no parcels on the way.</h2><h2>When you send one, you can follow it here.</h2><button>Send a parcel</button></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: flex; flex-wrap: wrap; gap: 12px; }
section { flex: 1 1 12rem; border: 1px solid #ccd4dd; border-radius: 10px; padding: 14px; }
h1 { font-size: 18px; margin: 0 0 8px; }
h2 { font-size: 14px; font-weight: 400; color: #3d4752; margin: 0 0 8px; }
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
@end

That's a parcel company. Now do the same for the ferry. In the editor, click a piece to rewrite it, and drag in what's missing.

@studio Design the first run
A new customer opens My bookings and gets two words from the app. Replace them: say what will be here, and give **one** obvious next step.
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
An empty screen is often the first one a new person sees, so it's where you show the way in.
@end

## How long is a wait?

Jakob Nielsen, a usability researcher, describes three limits that come from how people feel time.

@pic Three limits
<svg viewBox="0 0 460 150">
  <path d="M10 70h440"/>
  <circle class="solid" cx="60" cy="70" r="6"/>
  <circle class="solid" cx="200" cy="70" r="6"/>
  <circle class="solid" cx="350" cy="70" r="6"/>
  <text class="big" x="60" y="45">0.1 s</text>
  <text class="big" x="200" y="45">1 s</text>
  <text class="big" x="350" y="45">10 s</text>
  <text x="60" y="103">feels</text>
  <text x="60" y="124">instant</text>
  <text x="200" y="103">thought</text>
  <text x="200" y="124">holds</text>
  <text x="350" y="103">attention</text>
  <text x="350" y="124">runs out</text>
</svg>
== alt
A time line with three points: up to 0.1 seconds feels instant, up to 1 second the train of thought holds, and about 10 seconds is the limit of attention.
@end

Near 1 second, show a small sign that it's working. Up to 10, show a clear busy sign. Past 10, show how far along it is, and offer a way to cancel.

### Pretending it's already done

To make a "like" feel instant, an app can change the screen first and send the news to the company afterwards. That's an **optimistic update**. It's honest only if the screen steps back when sending fails.

@walk text A like, on a train going into a tunnel
== step
| heart = empty
You tap the heart.
== step
| heart = filled
The app fills it at once, without waiting. Under 0.1 seconds, so it feels like you did it yourself.
== step
| sending = no signal
| ask: The message never reaches the server. What should the screen do? :: empty the heart and say it wasn't saved | keep the heart filled | freeze until the signal returns
The company has no record of the like.
== step
| heart = empty
| says = "Couldn't save your like. Try again."
This stepping back is called a **rollback**. Without it, the screen shows something that never happened. Don't pretend with payments, where a false "done" does harm.
@end

## Choose the control first

A **control** is anything a person operates. The wrong one causes trouble that no styling repairs.

@see html Four that get mixed up
<section><h2>Checkbox: waits for a button</h2><ul><li>&#9745; Email me the receipt</li></ul></section>
<section><h2>Switch: acts at once</h2><ul><li>Dark mode <a class="on"></a></li></ul></section>
<section><h2>Radio buttons: one of a few</h2><ul><li>&#9673; Collect</li><li>&#9675; Deliver</li></ul></section>
<section><h2>Dialog: decide before going on</h2><ul><li>Delete 212 photos?</li></ul><button>Keep</button> <button>Delete</button></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 10px; }
section { border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px; }
h2 { margin: 0 0 8px; font-size: 13px; color: #556070; }
ul { list-style: none; margin: 0 0 6px; padding: 0; }
.on { display: inline-block; width: 36px; height: 20px; margin-left: 8px; vertical-align: middle; border-radius: 10px; background: #1f5fbf; position: relative; }
.on::after { content: ""; position: absolute; top: 2px; right: 2px; width: 16px; height: 16px; border-radius: 50%; background: white; }
button { font: inherit; padding: 4px 10px; }
@end

A **select** (a drop-down list) fits one of many, such as a month. **Tabs** switch between views of the same thing.

@sort Pick the control
== buckets
Checkbox
Switch
Radio buttons
Dialog
== items
2 Turn Wi-Fi on | It acts the moment you touch it.
1 "Email me the receipt", on a checkout form | Nothing happens until the form is sent.
3 Collect or deliver | One of two, both worth seeing.
4 "Delete this album and its 212 photos?" | It can't be undone, so stop and ask.
3 Ticket type: adult, child or concession | One of three, all visible.
2 Dark mode, in a settings list | The screen changes at once.
1 Choosing extra toppings, then pressing Order | Each one is independent, and the button applies them.
== why
A switch next to a Save button confuses people, because they can't tell whether it has already happened.
@end

### Two that are often misused

A **toast** is a small message that goes away by itself. It must never be the only record of an error, or the only way to Undo. A **tooltip** is a few extra words beside a control. It must also appear for keyboard users, and close with Escape.

A **dialog** takes over the screen, so it has duties.

@pic Where the keyboard is, step by step
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="30" width="130" height="60" rx="8"/>
  <text x="75" y="58">Delete album</text>
  <text class="soft" x="75" y="78">pressed</text>
  <rect class="main" x="170" y="30" width="130" height="60" rx="8"/>
  <text x="235" y="58">Keep album</text>
  <text class="soft" x="235" y="78">in the dialog</text>
  <rect class="box" x="330" y="30" width="120" height="60" rx="8"/>
  <text x="390" y="58">Delete album</text>
  <text class="soft" x="390" y="78">again</text>
  <path d="M140 60h30M300 60h30"/>
  <text class="soft" x="155" y="18">opens</text>
  <text class="soft" x="315" y="18">Escape</text>
</svg>
== alt
The keyboard starts on the Delete album button, moves to the safe button inside the dialog when it opens, and returns to Delete album when Escape closes it.
== note
It moves in, stays in, closes on Escape and goes back. Start on the safe choice.
@end

## A button has states too

The same idea works for one button. Each look tells the person something.

@see html One button, five looks
<button class="rest">Save</button>
<button class="hover">Save</button>
<button class="focus">Save</button>
<button class="active">Save</button>
<button class="loading">Saving...</button>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 14px; display: flex; flex-wrap: wrap; gap: 22px; }
button { font: inherit; min-width: 6rem; padding: 10px 14px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; position: relative; margin-bottom: 18px; }
button::after { position: absolute; left: 0; right: 0; top: 100%; padding-top: 6px; color: #3d4752; font-size: 12px; }
.rest::after { content: "rest"; }
.hover { background: #184c99; } .hover::after { content: "hover"; }
.focus { outline: 3px solid #1f5fbf; outline-offset: 3px; } .focus::after { content: "focus"; }
.active { background: #123a75; transform: translateY(2px); } .active::after { content: "active"; }
.loading { background: #556070; } .loading::after { content: "loading"; }
@end

**Hover** is a mouse over it. Touch screens have no hover, so nothing needed may depend on it. **Focus** means the keyboard is on it, and the ring must be visible. **Active** is the moment it's pressed. **Loading** keeps words and stops a second send.

What about **disabled**, the greyed out look? It doesn't say why, and the keyboard skips it. Often it's better to leave the button working and explain when it's pressed. If you do grey it out, put the reason in text beside it.

@web html Give the button its states
These ferry buttons never change, and someone switched off the focus ring. The buttons' basic look is done. `style.css` holds one line, `button:focus { outline: none; }`. Delete it. Then add four rules:

- `button:hover`: a darker `background`
- `button:active`: darker still, and moved down with `transform: translateY(1px)`
- `button:focus-visible`: an `outline` such as `3px solid #1f5fbf`, with `outline-offset: 2px`
- `button:disabled`: a grey `background`, a dark grey `color` and `cursor: not-allowed`
== file style.css
button:focus { outline: none; }
== lock base.css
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
p { color: #556070; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <link rel="stylesheet" href="base.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <button>Book 09:00</button>
  <button disabled aria-describedby="why">Book 10:15</button>
  <p id="why">The 10:15 is full. The 11:30 has space.</p>
</body>
</html>
== solve style.css
button:hover { background: #184c99; }
button:active { background: #123a75; transform: translateY(1px); }
button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
== wrong style.css | adding hover and leaving the focus ring switched off
button:focus { outline: none; }
button:hover { background: #184c99; }
button:active { background: #123a75; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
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
Delete the line in `style.css`, then add `button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }`.
== why
`:focus-visible` lets the browser show the ring when it's useful, mainly for keyboard users, without flashing it on every mouse click.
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
.send :: Greyed out with no reason | Is it waiting, broken, or missing something? Say why, or leave it working and explain when it's pressed.
.list :: An empty box | It looks broken. Write "You haven't sent any letters yet."
== why
Each of these is one sentence of work. Someone has to know the state exists before they can write it.
@end

@ask
? Skeleton bars or a spinning circle?
A spinner says "wait". Skeleton bars also show the shape of what's coming and stop the page jumping when it arrives. For a wait under a second, showing neither avoids a flicker.
? Who writes all these messages?
Whoever designs the screen, with the developer, who knows what can go wrong. If nobody is asked, the developer writes them on a Friday afternoon.
? An interviewer asks what you check in a mock-up. What do I say?
Name the states: first run, no results, loading, partial, error, offline, success and too much. Then say which of them this mock-up is missing.
@end

@card Name the states a screen with data usually needs. :: First run, no results, loading, partial, error, offline, success and too much, besides the normal view.
@card Switch or checkbox? :: A switch acts at once. A checkbox takes effect when the form is sent.
@card What must a dialog do with the keyboard's focus? :: Move it inside, keep it there, close on Escape and return it to what opened the dialog.
@card What are the three response time limits? :: 0.1 s feels instant, 1 s keeps the flow of thought, 10 s is about the limit of attention.
