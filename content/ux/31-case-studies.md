---
title: A portfolio that gets read
goal: Turn a project into a case study that a busy person understands in one minute and believes in ten.
min: 28
needs: ux/measuring, ux/handoff-critique
---
A hiring manager has 60 applications and an hour before lunch. She opens your portfolio. That's one minute for you, if she's kind.

@quiz What should be on the screen when she arrives?
- "Hi! I'm a passionate designer who loves solving problems." | So say most of the other 59. She still doesn't know what you can do.
- An animation of your logo | It takes four of her sixty seconds.
+ Your best project: a large picture, one line about the problem, one line about what came of it | Right. She sees what you make and how you think, before she has scrolled.
- A list of the tools you know | It's in your CV. Anyone can write "Figma" on a list.
@end

## Three to five, and only the good ones

Nielsen Norman Group recommends **three to five projects** as full case studies. People remember the weakest one, so a sixth that's only fair makes the other five worse. Put the best one first and the second best last.

Choose for the job you want. If you apply to a bank, the dashboard comes first. If it's a studio that makes websites, it's the landing page.

@rule What a case study has to answer
1. **What was wrong**, and for whom?
2. **What was your part?** Who did the rest?
3. **What did you find out** that you hadn't expected?
4. **Which other ideas** did you have, and why did they lose?
5. **What did you make?** Show it large, with real content.
6. **What came of it**, in counts, and what isn't known?
7. **What would you do differently?**

A reader who only looks at the headings, the pictures and the captions should still get the story.
@end

@inspect A case study that loses people
Read it at the speed of someone with 59 more to go. Click what makes you leave.
== html
<main>
  <h3 class="title">Project 3: App redesign (UX/UI)</h3>
  <p class="method">I followed the Design Thinking process: Empathise, Define, Ideate, Prototype, Test.</p>
  <div class="stickies"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <p class="wall">First of all, I began the process by conducting extensive research into the wider market in order to better understand the overall landscape and the various needs of different users, who I then grouped into several personas representing the target audience, after which I started to think about ideas.</p>
  <p class="result">The result: user satisfaction increased by 87%.</p>
  <p class="we">We designed the whole experience.</p>
  <p class="good">4 of 6 parents couldn't find the pick-up time. In the new version, all 6 found it.</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1d2632; }
main { padding: 18px; max-width: 26rem; display: grid; gap: 12px; }
h3, p { margin: 0; }
.stickies { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
.stickies i { height: 26px; background: #f3dd74; border-radius: 2px; }
.stickies i:nth-child(even) { background: #f0a9bf; }
.wall { font-size: 13px; }
== issues
.title :: It names a file, not a problem | "Parents couldn't find the pick-up time" makes me want to read on.
.method :: A recipe everybody knows | It describes the course you took. Tell me what you found out.
.stickies :: Sticky notes nobody can read | They prove that notes existed. Show one sentence somebody said, in large letters.
.wall :: Forty-nine words, no fact | Who, how many, what did they say? "I sat in the hall for two afternoons and talked to six parents."
.result :: Where does 87% come from? | Of how many, asked when, by whom? One number like this and she doubts the others too.
.we :: Who is "we"? | Say what you did and name what others did. Interviewers always ask.
== why
The last line is the whole case study: a problem, a count, and proof. Put it on top.
@end

@walk text From notes to a paragraph
== step
| row Notes: school app | parents annoyed | pick-up time in the PDF | 6 interviews | new home screen | works better
Your notes at the end of a project. It's all in there, and nobody would read it.
== step
| row What was wrong: 4 of 6 parents couldn't find today's pick-up time. It was on page 3 of a PDF.
| ask: Why begin with the parents and not with the app? :: The reader sees a person with a problem at once | Because the app has no name | Parents are the client
A person, a number and a detail you can picture. That's a first sentence.
== step
| row What I found out: they look for it in the car, one minute before
The surprise. It explains everything that follows, and it could only have come from asking.
== step
| row What lost: a calendar. It showed every day beautifully and today badly.
Now the reader has watched you think. One idea that failed, with the reason, is worth more than ten that didn't.
== step
| row What came of it: all 6 found the time in under 5 seconds. Not known: how it works for parents who don't read English well.
Counts, and an honest gap. The gap makes the count believable.
@end

@why Why the losing ideas belong in there
Whoever hires you isn't buying the screen in the picture. They'll give you a different problem next month and want to know what you'll do with it. The finished screen could have been luck, or somebody else's idea. A decision between two options, with a reason, shows what will happen when you work for them.
@end

## Make it look like your work

@rule Pictures in a case study
1. **Large, few, real content.** One screen at a readable size beats twelve tiny ones at an angle.
2. **A caption under each one** that says what to look at: "The time moved to the top, because parents check it in the car."
3. **Before and after side by side**, at the same size.
4. **Steps**: sketch, grey, final. Three pictures tell the story without words.
5. **Mock-ups are for the cover.** A phone on a marble table shows nothing.
@end

For places where people browse, such as **Dribbble** and **Behance**, make a cover: one strong detail, large, on a calm background. Dribbble asks for pictures at least 1600 pixels wide and up to 10 MB, or a video up to 20 MB. Let the post point to the case study. The picture brings them in, and the story gets you the interview.

@web html Turn it round
The case study on the right starts with the method and hides the result. Edit `index.html`:

1. The heading should say what was wrong, with the word `parents` in it.
2. The first paragraph after the heading is the result, with its counts.
3. The picture gets an alternative text and a caption (`figcaption`), each at least five words long.
4. The paragraph with "Design Thinking" goes.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>School app redesign</h1>
    <p>I followed the Design Thinking process, which has five phases.</p>
    <figure>
      <img src="screen.svg" alt="" width="640" height="400">
    </figure>
    <h2>What I found out</h2>
    <p>Parents look for the pick-up time in the car, a minute before they need it.</p>
    <h2>Result</h2>
    <p>4 of 6 parents couldn't find the pick-up time before. Now all 6 find it.</p>
  </main>
</body>
</html>
== lock style.css
* { box-sizing: border-box; margin: 0; }
body { font: 18px/1.55 system-ui, sans-serif; color: #1d2632; background: white; }
main { max-width: 40rem; padding: 32px 20px; margin: 0 auto; }
h1 { font-size: clamp(32px, 7vw, 48px); line-height: 1.05; letter-spacing: -0.03em; margin-bottom: 14px; text-wrap: balance; }
h1 + p { font-size: 22px; line-height: 1.4; margin-bottom: 24px; }
h2 { font-size: 22px; margin: 28px 0 6px; }
figure { margin: 24px 0; }
img { width: 100%; height: auto; display: block; border-radius: 14px; }
figcaption { font-size: 15px; color: #56626f; margin-top: 8px; }
== lock screen.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
  <rect width="640" height="400" fill="#dfe8f2"/>
  <rect x="70" y="50" width="220" height="350" rx="26" fill="#fff"/>
  <g fill="#c3cfdc"><rect x="94" y="84" width="172" height="10" rx="5"/><rect x="94" y="106" width="150" height="10" rx="5"/><rect x="94" y="128" width="164" height="10" rx="5"/><rect x="94" y="150" width="140" height="10" rx="5"/><rect x="94" y="172" width="168" height="10" rx="5"/></g>
  <rect x="94" y="194" width="86" height="10" rx="5" fill="#d9574a"/>
  <rect x="350" y="50" width="220" height="350" rx="26" fill="#fff"/>
  <text x="374" y="100" font-family="sans-serif" font-size="15" fill="#56626f">Pick-up today</text>
  <text x="374" y="152" font-family="sans-serif" font-size="50" font-weight="700" fill="#1d2632">15:10</text>
  <text x="374" y="182" font-family="sans-serif" font-size="15" fill="#1d2632">Gate B, with her coat</text>
</svg>
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Parents couldn't find out when to pick up their children</h1>
    <p>Before, 4 of 6 parents couldn't find the pick-up time. Now all 6 find it.</p>
    <figure>
      <img src="screen.svg" alt="Two phone screens: a long text on the left, a large time on the right" width="640" height="400">
      <figcaption>Before, the time was in the sixth line. Now it's the first thing you see.</figcaption>
    </figure>
    <h2>What I found out</h2>
    <p>Parents look for the pick-up time in the car, a minute before they need it.</p>
  </main>
</body>
</html>
== wrong index.html | improving the heading and leaving the result at the bottom
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Parents couldn't find the pick-up time</h1>
    <p>This is a redesign of a school app for a primary school.</p>
    <figure>
      <img src="screen.svg" alt="The old and the new home screen side by side" width="640" height="400">
      <figcaption>The old and the new home screen, side by side.</figcaption>
    </figure>
    <h2>What I found out</h2>
    <p>Parents look for the pick-up time in the car, a minute before they need it.</p>
    <h2>Result</h2>
    <p>4 of 6 parents couldn't find the pick-up time before. Now all 6 find it.</p>
  </main>
</body>
</html>
== tests
const words = (s) => (s ?? '').trim().split(/\s+/).filter(Boolean).length;
test('the heading says what was wrong, and for whom', () => {
  expect($('h1').textContent).toMatch(/parents/i);
  expect(words($('h1').textContent)).toBeGreaterThanOrEqual(4);
});
test('the result follows right after it, with counts', () => {
  const first = $('h1').nextElementSibling;
  expect(first.tagName).toBe('P');
  expect(first.textContent).toMatch(/4 of (the )?6/);
  expect(first.textContent).toMatch(/all (6|six)|6 of (the )?6/i);
});
test('the picture is described, and its caption says what to look at', () => {
  expect(words($('img').getAttribute('alt'))).toBeGreaterThanOrEqual(5);
  expect($('figcaption'), 'There is no figcaption').toBeTruthy();
  expect(words($('figcaption').textContent)).toBeGreaterThanOrEqual(5);
});
test('the method is gone and the finding is still there', () => {
  expect(document.body.textContent).not.toMatch(/Design Thinking/i);
  expect(document.body.textContent).toMatch(/in the car/);
});
== hint
Start by moving the result paragraph up, right under the `h1`, in place of the one about the method.
== hint
`<figcaption>` goes inside `<figure>`, after the image. Say what changed and why.
== why
Someone who reads only the heading, the first line and the caption now knows the problem, the result and the change. If that interests them, they'll read the rest.
@end

@sort Would it go into the portfolio?
== buckets
Yes
Only if you say what it is
No
== items
1 A booking page for your aunt's guest house, used by real guests | Small and real. You know what came of it.
2 A concept for a famous music app | Say that it's a concept, and that you talked to five listeners but had no data.
2 A project from this course on a subject you chose | Say so. It's your work, and "my own project" is a perfectly good label.
3 Terminus, the clinic at the end of this course | Everyone who finishes the course has it.
3 A screen you rebuilt for practice | It shows somebody else's decisions.
1 A project that failed, with what you learned | It's rare, honest, and people remember it.
3 Work under a secrecy agreement | Ask first. If you may only tell the story, tell it without names or pictures.
@end

@open Write the first screen of your best project so far: a heading, two sentences and the caption of the main picture.
== model
**People were phoning from next door to ask whether their wash was done**
The machine showed the time, but only to someone standing in front of it. With a sign and one message, calls fell from 8 in two days to 1.
*Caption:* "Machine started? Scan to be told when it's done." The first version said only "Scan me", and one of five people walked off without starting the wash.
== rubric
- The heading is a problem, and has people in it
- Two sentences contain the change and the result
- The numbers come from counting
- The caption says what to look at
@end

@ask
? Do I need my own website?
A page of your own shows that you can finish something, and you decide what comes first. It's one of the six [portfolio pieces](#/build). Until then, a well-made PDF or a Behance page will do.
? I've only got projects I invented myself.
Then make the constraints real: a real shop, real people to test with, real opening hours. Say openly that nobody hired you. Interviewers mind when they discover it by themselves.
? How long should a case study be?
Three to five minutes of reading, for those who want all of it, and one minute for those who only look at headings and pictures. If you have more, put it behind a link.
@end

@card How many case studies belong in a portfolio? :: Three to five. The weakest one is remembered, so leave out anything that's only fair.
@card What belongs under each picture in a case study? :: A caption that says what to look at and why it's that way.
@card What makes a result believable? :: Counts you made yourself, how many people they come from, and what isn't known.
