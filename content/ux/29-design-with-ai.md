---
title: Designing with AI
goal: Brief an AI so that it designs for your users, work in steps you approve, and judge the result yourself.
min: 34
needs: ux/flows, ux/hierarchy, ux/design-systems
---
Kofi repairs bicycles in a yard behind the station. Two people asked an AI for his website. One wrote, "Make a modern landing page for a bike repair shop." The other sat in the yard for a morning first.

@demo html Same shop, two requests
Switch between the pages. Then imagine you're standing at the station at 8:10 with a flat tyre, and use each one.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <nav aria-label="Version"><button id="one" aria-pressed="true">"Make it modern"</button><button id="two" aria-pressed="false">After a morning in the yard</button></nav>
  <main id="generic">
    <p class="pill">Trusted by riders everywhere</p>
    <h1>Elevate your ride</h1>
    <p>Expert bike repair, reimagined for the modern cyclist.</p>
    <p><button>Get started</button> <button class="ghost">Learn more</button></p>
    <ul><li><b>Fast</b>Quick service you can count on.</li><li><b>Reliable</b>Quality you can trust.</li><li><b>Affordable</b>Prices that make sense.</li></ul>
  </main>
  <main id="briefed" hidden>
    <p class="open">Open now, until 18:30</p>
    <h1>Flat tyre? Fixed while you wait.</h1>
    <p class="price"><b>€14</b> with a new tube, about 15 minutes</p>
    <p class="act"><a href="#way">Behind platform 1, 2 minutes</a><a href="#call" class="second">Call Kofi</a></p>
    <dl><div><dt>Brakes</dt><dd>€22, same day</dd></div><div><dt>Gears</dt><dd>€25, same day</dd></div><div><dt>Full service</dt><dd>€70, two days</dd></div></dl>
    <p class="late">Train to catch? Leave the bike and the key. Kofi sends a message when it's ready.</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== file app.js
const pages = { one: 'generic', two: 'briefed' };
for (const id of Object.keys(pages)) {
  document.getElementById(id).addEventListener('click', () => {
    for (const [button, page] of Object.entries(pages)) {
      document.getElementById(button).setAttribute('aria-pressed', button === id);
      document.getElementById(page).hidden = button !== id;
    }
  });
}
== file style.css
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
[hidden] { display: none !important; }
nav { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px; background: #eceef2; }
nav button { font: inherit; font-size: 14px; padding: 6px 12px; border: 1px solid #b9bfca; border-radius: 8px; background: white; color: #1d2430; }
nav button[aria-pressed='true'] { background: #1d2430; color: white; border-color: #1d2430; }
main { padding: 28px 20px; }
h1, p, ul, dl { margin: 0; }

#generic { text-align: center; color: #f2f3ff; background: linear-gradient(135deg, #1b1446, #4b2a9b); }
#generic h1 { font-size: 40px; line-height: 1.1; margin: 12px 0 8px; }
#generic .pill { display: inline-block; font-size: 13px; padding: 4px 12px; border-radius: 99px; background: rgb(255 255 255 / 0.14); }
#generic p button { font: inherit; padding: 10px 18px; margin: 18px 4px; border: 0; border-radius: 99px; background: #9b7bff; color: #140c36; }
#generic p .ghost { background: none; color: inherit; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.5); }
#generic ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
#generic li { padding: 16px; border-radius: 16px; background: rgb(255 255 255 / 0.1); font-size: 14px; }
#generic li b { display: block; font-size: 16px; }

#briefed { color: #14201a; background: #fff; max-width: 34rem; }
#briefed .open { color: #0c6b3d; font-weight: 650; }
#briefed .open::before { content: ''; display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: currentColor; margin-right: 8px; }
#briefed h1 { font-size: clamp(34px, 9vw, 52px); line-height: 1; letter-spacing: -0.035em; font-weight: 800; margin: 10px 0 16px; text-wrap: balance; }
#briefed .price b { font-size: 24px; }
#briefed .act { display: grid; gap: 8px; margin: 18px 0 26px; }
#briefed .act a { padding: 14px 18px; border-radius: 10px; background: #f2c21a; color: #14201a; font-weight: 700; text-decoration: none; }
#briefed .act .second { background: none; box-shadow: inset 0 0 0 1.5px #14201a; }
#briefed dl div { display: flex; justify-content: space-between; padding: 12px 0; border-top: 1px solid #d3dad6; }
#briefed dd { margin: 0; font-variant-numeric: tabular-nums; }
#briefed .late { margin-top: 18px; color: #45544c; }
== tests
test('the first page has no price, place or opening time', () => {
  expect($('#generic').textContent).not.toMatch(/€|\d{1,2}:\d\d|platform/);
});
test('the second answers all three', async () => {
  await user.click($('#two'));
  expect($('#generic')).not.toBeVisible();
  const text = $('#briefed').textContent;
  expect(text).toMatch(/until 18:30/);
  expect(text).toMatch(/€14/);
  expect(text).toMatch(/platform 1/);
});
== why
Swap "bike" for "dental" or "payroll" on the first page and it still works. That's the sign. It has no fact in it that belongs to Kofi. The second one answers three questions people ask at 8:10: is he open, what does it cost, where is he?
@end

## Why it comes out like that

An AI continues with what's likely. If you give it no facts, the likeliest page is the average of all the pages it has learned from. Nielsen Norman Group tried this with several tools. Short requests gave results that differed wildly, because each tool filled the holes with its own guesses. One request for a **profile page**, meant for people on a training course, came back as a social media profile. Detailed requests came close to what their designers had made. Even the good ones still had weak hierarchy, poor contrast and uneven spacing.

So your work moves to two places: **what you tell it before**, and **what you notice afterwards**. Both are what this course has been about.

@rule Six things to know before you ask
1. **Who**, and what were they doing the minute before?
2. **What one thing** did they come to do?
3. **What makes them leave?**
4. **What do they need to see first**, second and third?
5. **Where are they?** Phone or desk, in a hurry or relaxed, sunlight or a dark room.
6. **What should it be like?** Name two or three real products, and for each one, exactly what's good about it.

If you can't answer one, don't let the AI answer it. Go and find out.
@end

@sort Would this line help the AI design for Kofi's customers?
== buckets
It decides something
It could be about anyone
== items
1 Half of them are standing in the rain with a train to catch | It rules out long texts and tiny buttons.
2 Make it clean, modern and professional | Every page on earth was meant to be that.
1 First the price of a flat tyre, then where he is, then the phone number | An order for the eye, and it can be checked.
2 It should have a wow effect | On whom, and what for?
1 Like the departure board at the station: large times, one accent colour, no decoration | It names a thing, and what's good about it.
2 The users are 18 to 65 and like cycling | Nobody in particular. You can't leave anything out for them.
== why
A useful line lets you say, "Then this has to go" or "Then this goes on top". If nothing would change without it, delete it.
@end

## Work in steps, and look at each one

@rule Four rounds, and you say yes after each
1. **The path.** Ask for the steps someone takes, with everything that can go wrong. No screens yet.
2. **Grey.** Ask for a plain layout: real words, real prices, one font, no colour, no pictures. Judge order and size.
3. **Style.** Give it your tokens: type sizes, spacing, colours, corners. Or a design system with its rules.
4. **Trouble.** Ask for the longest name, the empty list, the error, 320 pixels, dark mode, keyboard only.

Never ask for all of it at once. When everything arrives together, you'll look at the colours and miss that the price is gone.
@end

@walk text Four rounds for Kofi
== step
| row Path: at the station > looks up "bike repair" > page > walks there or calls
You ask for the path. The AI suggests "create an account" as the second step. You cross it out: nobody signs up to have a tyre repaired.
== step
| row Path: at the station > looks up "bike repair" > page > walks there or calls
| row Grey: open until 18:30 | flat tyre €14, 15 minutes | way | call | other prices
| ask: Why ask for grey first? :: Colour hides a bad order | It's quicker to print | The AI can't do colours
In grey, the only thing to judge is whether the right thing leads. The first try had "About Kofi" on top. You move it down.
== step
| row Style: one typeface | 52, 24, 16 | yellow for the one thing to press | corners 10
Now the values. The yellow is the colour of his shop sign, so people recognise the door when they get there. No tool could have known that.
== step
| row Trouble: closed on Sunday | "Fixed while you wait" when three people are waiting | screen reader says "link, link"
You ask for the bad days. On Sunday the page still says "Fixed while you wait". That would have cost Kofi a very angry customer.
== step
| row Tested: 3 people at the station | all found the price | 1 looked for a map
And then you go to the station. The AI hasn't got a flat tyre.
@end

@why Why an AI can't be your test person
You can ask it to "act as a hurried commuter", and it will tell you nice, sensible things. It's a good way to find gaps before you bother real people. But it has read the whole page, understands every word and has two dry hands. It'll never do what the man at the station did, which was to press the yellow sign in the photo. Treat what it says as a list of guesses to check, and never report it as research.
@end

## Give it something to hold on to

If your project has a design system, let the AI read it. Atlassian's designers compared ways of doing that by having an AI build the same login screen again and again. They measured how much of their system it could draw on.

| What the AI was given | Share of the system it had | Text it used up |
|---|---|---|
| Nothing | about 5% | 4.2 million tokens |
| One file, `DESIGN.md`, with the rules | about 30% | 7.2 million |
| A connection to look things up when needed (MCP) | about 80% | 3.8 million |

They say themselves that this was a small test. The lesson is still sensible: a single file is good for the general look, and for exact components, let the AI look them up. For your own pieces a short file is enough: who it's for, the six answers, your tokens, and five things it must never do.

@inspect Read it like an editor
An AI made this for a **community choir**. Click everything you'd send back.
== html
<main>
  <p class="pill">Now accepting members</p>
  <h3 class="big">Where voices become one</h3>
  <p class="sub">Join a vibrant community of passionate singers and unlock your potential.</p>
  <button class="go">Start your journey</button>
  <div class="cards"><div><b>Community</b><span>Meet amazing people.</span></div><div><b>Growth</b><span>Develop your voice.</span></div><div><b>Joy</b><span>Feel the music.</span></div></div>
  <blockquote class="quote">"This choir changed my life!"<br><small>Sarah M., soprano</small></blockquote>
  <p class="fact">Tuesdays 19:30, St Mary's hall. No audition. First three evenings free.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #241a3d; }
main { padding: 20px; max-width: 25rem; text-align: center; background: linear-gradient(160deg, #f3ecff, #ffeef6); }
h3, p, blockquote { margin: 0 0 12px; }
.pill { display: inline-block; font-size: 12px; padding: 3px 12px; border-radius: 99px; background: #e2d3ff; }
.big { font-size: 28px; line-height: 1.1; }
.go { font: inherit; border: 0; border-radius: 99px; padding: 10px 20px; background: #7a3ff0; color: white; margin-bottom: 14px; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
.cards div { background: white; border-radius: 14px; padding: 10px; font-size: 13px; }
.cards b, .cards span { display: block; }
.fact { font-size: 12px; color: #9a8fb5; }
== issues
.big :: It fits any group of people | "Sing on Tuesdays, no audition" would tell a shy person that they may come.
.sub :: Empty words | "Vibrant", "passionate", "unlock your potential". Nobody at the choir talks like that.
.go :: Which journey? | Say what happens next: "Come to a free evening".
.cards :: Three cards because pages have three cards | Three boxes, no information. What are people really unsure about? Reading music, the cost, the age of the others.
.quote :: Did Sarah say that? | The AI invented her. A made-up customer is a lie, and on a real business's site it can be against the law.
.fact :: The only useful line is the smallest and the palest | When, where, no audition, free. That's the page.
== why
Read the words before the looks. Then look for decoration nobody decided on: a coloured strip down the left edge of a card, a blurred glow, a tiny label above every heading. We had all three on this site, until our first learner pointed at one and asked, "Doesn't this part scream AI?" It did. Then ask of every block: which question from which person does this answer? Whatever answers none goes, and what's left is usually good.
@end

@web html Edit it: put the choir first
Here's the choir's page after a first clean-up. The words are right, and the order and weight are still what the AI gave them. Change `index.html` and `style.css` so that:

1. The line with the day, the time and the place comes right under the heading.
2. That line has a contrast of at least 4.5 to 1 and is at least 18 pixels.
3. The invented quotation is gone.
4. The button says what happens: it starts with "Come".
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Sing with us. No audition.</h1>
    <p>We're 40 people between 17 and 81. Half of us can't read music.</p>
    <a class="button" href="#first">Start your journey</a>
    <blockquote>"This choir changed my life!" Sarah M., soprano</blockquote>
    <p class="when">Tuesdays 19:30, St Mary's hall. The first three evenings are free.</p>
  </main>
</body>
</html>
== file style.css
* { box-sizing: border-box; margin: 0; }
body { font: 17px/1.5 system-ui, sans-serif; color: #241a3d; background: white; }
main { max-width: 34rem; padding: 32px 20px; display: grid; gap: 16px; justify-items: start; }
h1 { font-size: 44px; line-height: 1.02; letter-spacing: -0.03em; }
.when { font-size: 13px; color: #a79fbd; }
.button { background: #5a2bc4; color: white; padding: 12px 20px; border-radius: 10px; font-weight: 650; text-decoration: none; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Sing with us. No audition.</h1>
    <p class="when">Tuesdays 19:30, St Mary's hall. The first three evenings are free.</p>
    <a class="button" href="#first">Come to a free evening</a>
    <p>We're 40 people between 17 and 81. Half of us can't read music.</p>
  </main>
</body>
</html>
== solve style.css
* { box-sizing: border-box; margin: 0; }
body { font: 17px/1.5 system-ui, sans-serif; color: #241a3d; background: white; }
main { max-width: 34rem; padding: 32px 20px; display: grid; gap: 16px; justify-items: start; }
h1 { font-size: 44px; line-height: 1.02; letter-spacing: -0.03em; }
.when { font-size: 21px; font-weight: 600; color: #241a3d; }
.button { background: #5a2bc4; color: white; padding: 12px 20px; border-radius: 10px; font-weight: 650; text-decoration: none; }
== wrong style.css | making the important line larger and leaving it too pale to read
* { box-sizing: border-box; margin: 0; }
body { font: 17px/1.5 system-ui, sans-serif; color: #241a3d; background: white; }
main { max-width: 34rem; padding: 32px 20px; display: grid; gap: 16px; justify-items: start; }
h1 { font-size: 44px; line-height: 1.02; letter-spacing: -0.03em; }
.when { font-size: 22px; color: #a79fbd; }
.button { background: #5a2bc4; color: white; padding: 12px 20px; border-radius: 10px; font-weight: 650; text-decoration: none; }
== tests
const light = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
test('day, time and place come right after the heading', () => {
  expect($('h1').nextElementSibling.textContent).toMatch(/Tuesdays 19:30/);
});
test('that line is large and dark enough', () => {
  const line = $('h1').nextElementSibling;
  expect(parseFloat(css(line, 'fontSize'))).toBeGreaterThanOrEqual(18);
  expect(1.05 / (light(css(line, 'color')) + 0.05), 'The contrast with white is too low').toBeGreaterThanOrEqual(4.5);
});
test('the invented quotation is gone, the true facts are not', () => {
  expect(document.body.textContent).not.toMatch(/Sarah|changed my life/);
  expect(document.body.textContent).toMatch(/40 people/);
});
test('the button says what happens', () => {
  expect($('.button').textContent.trim()).toMatch(/^Come /);
});
== hint
Move the whole line `<p class="when">` so that it follows the `h1`, and delete the `blockquote`.
== hint
In `.when`, raise `font-size` to 18 or more, and use the dark `#241a3d` for the colour.
== why
You added nothing. You cut one thing, moved one and made one readable. Most of what an AI gives you gets better in exactly this way.
@end

@chat Working with the machine
You're designing a page for a **hearing aid shop** with an AI. Lead it through the four rounds.
== goal
6
== script
[a] AI: Hi! What would you like to create today?
> A beautiful modern website for a hearing aid shop. -> generic (-2) You've asked for the average.
> People over 70 who were told last week that they hear badly. They want to know whether they can try one without buying. List the steps they'd take, no screens yet. -> path (3) Who, the moment, the one thing, and the first round only.
> Here's a page I like, copy it. -> copy (-2) Somebody else's answer to somebody else's question.
[generic] AI: Here's your page! "Hear the difference. Live the moment." With a purple gradient and three feature cards.
> Stop, let's start again. Here's who comes and what they want to know. List their steps first. -> path (2) Throwing it away cost ten seconds.
> Make the purple a bit warmer. -> end_paint (-3) You're choosing paint for a house nobody has planned.
[copy] AI: Done. I kept the layout and changed the words to match.
> Discard that. Who comes here, and what do they need? Let me tell you, then list the steps. -> path (2) Back to the person.
> Great, ship it. -> end_paint (-3) It's another company's design, and it answers their customers.
[path] AI: 1. Hears about the shop. 2. Creates an account. 3. Books a hearing test. 4. Tries a device for 14 days.
> No account, they'll want to phone. Now a plain grey layout with these real words, the free trial first, text at least 20 pixels. -> grey (3) You corrected the path and gave the next round clear limits.
> Good. Now design all the pages in full colour. -> rush (-2) The account step is still in there, and you've skipped a round.
[rush] AI: Here are nine pages in full colour, starting with "Create your account".
> Too much at once. Take out the account, go back to one grey page with the trial first. -> grey (2) You noticed. It's cheaper now than later.
> Nice colours! -> end_paint (-2) You've just approved an account that nobody wants.
[grey] AI: Done: "Try hearing aids at home for 14 days. Free." Then the phone number, then how it works.
> Good order. Now add our tokens, and then show me what happens when someone returns the device, and the page at 200% zoom. -> end_good (3) Style and trouble, for people who are likely to zoom.
> Perfect, publish it. -> end_early (-1) The best version so far. Nobody has looked at the bad days yet.
[end_paint] AI: Published!
END It looks like a thousand other pages. Someone of 74 reads "Live the moment" and still doesn't know whether they may try one.
[end_early] AI: Published!
END A good page. In its first week, three people call to ask how to send the device back.
[end_good] AI: Here's the return page, and one thing I noticed: at 200% the phone number breaks in two. Fixed.
END Now print it, take it to the shop, and ask three customers to find out whether trying one costs anything.
== debrief
You said who, you corrected the path, you looked at grey before colour, and you asked for trouble. The tool was fast, and every decision was yours.
@end

@open Choose a small business you know. Write the brief you'd give an AI: the six answers, plus three things it must not do.
== model
**Who:** parents at the school gate, one hand on a child, who've just been told about the swimming course.
**One thing:** is there a place for a six-year-old on Saturdays?
**They leave if** they have to download a PDF or make an account.
**First, second, third:** free places for each age, day and time, price.
**Where:** outdoors, on a phone, two minutes.
**Like** the pool's own timetable board: a table, large times. **Like** our bus app: what's full is grey and still visible.
**Must not:** invent reviews, use pictures of children, write "dive in".
== rubric
- The person is in a place and a moment, not in an age group
- Names one job and an order of three things
- Names a real example and what's good about it
- Forbids something specific
@end

@ask
? Do I tell people that I used AI?
Yes. Write it in your case study in one line: what it did and what you decided. Interviewers will ask, and "I let it draw twelve layouts, threw away eleven, and here's why" is a very good answer.
? May I paste my client's data into it?
Not names, addresses, interview notes or anything secret, unless the client agreed and the tool's terms allow it. Replace them with made-up ones that have the same length.
? Which tool should I use?
The one your team uses. They change every few months, and what you've learned here, the brief and the four rounds, works in all of them.
? Why does everything look like the same component library?
Many tools fall back on the same free one, because so many pages were built with it. Change the typeface, the corner radius, the spacing and the accent colour, and it stops looking like everybody else's. The [design systems](#/learn/ux/design-systems) lesson shows how.
@end

@card What six things should you know before asking an AI for a design? :: Who and in what moment, the one thing they came for, what makes them leave, what they see first, where they are, and which real products do it well.
@card What are the four rounds? :: Path, grey layout, style, trouble. Approve each one before the next.
@card Why can't an AI replace a test with people? :: It has read everything and understands every word. Its reactions are guesses, not observations.
