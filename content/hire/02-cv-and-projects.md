---
title: A CV and projects that get a call
goal: Make a one page CV whose claims you can defend, and two projects somebody can check.
min: 18
v: 2
---
Tomás has six weeks of evenings, one paid website for a bakery and a booking app he built to learn React. A garden centre chain is hiring a junior front-end developer. This is what he's about to send.

@inspect What would make a reader stop?
Read it as someone with a pile of these and a full day. Click every part that costs Tomás the call.
== html
<article>
  <h1>Tomás Ferreira</h1>
  <p class="contact">tomas@example.com</p>
  <h2>About me</h2>
  <p class="about">I am a passionate, hard working, detail oriented team player who loves technology and is always eager to learn new things in a dynamic environment.</p>
  <h2>Skills</h2>
  <p class="skills">HTML ★★★★★ CSS ★★★★☆ JavaScript ★★★★☆ React ★★★☆☆ Docker ★★☆☆☆ Kubernetes ★☆☆☆☆ Leadership ★★★★★</p>
  <h2>Projects</h2>
  <p class="work">Bakery website. Was responsible for the website. Worked with various technologies.</p>
  <p class="app">Booking app (code available on request)</p>
</article>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1c2a3a; }
article { max-width: 24rem; margin: 0 auto; padding: 16px; border: 1px solid #c8d2de; border-radius: 8px; }
h1 { font-size: 1.3rem; margin: 0; }
h2 { font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; margin: 16px 0 4px; }
p { margin: 0 0 6px; }
== issues
.about :: Words anyone could write | None of it can be checked, and the best space on the page is gone. Say what you've built and what you're looking for.
.skills :: Stars and far too much | Five stars out of what? Docker at one star invites a question he can't answer. List what you'd be happy to be asked about.
.work :: A duty, not a result | "Was responsible for" doesn't say what he did or what changed for the bakery.
.app :: A project nobody can see | Few readers will write to ask. Put the link there.
.contact :: Nowhere to look further | No link to code or to a live site, so there's nothing to check.
== why
Every fault is the same fault: the reader has to take his word for it, or can't even tell what the word is.
@end

## One page, in this order

For your first jobs, keep it to one page. A reader looks for a reason to say yes, so put your best reason highest.

@pic The order of a junior CV
<svg viewBox="0 0 460 340">
  <rect class="box" x="80" y="8" width="300" height="324" rx="12"/>
  <rect class="box" x="100" y="24" width="260" height="42" rx="6"/>
  <text x="230" y="50">Name, email, two links</text>
  <rect class="box" x="100" y="76" width="260" height="42" rx="6"/>
  <text x="230" y="102">Two lines: who and what</text>
  <rect class="main" x="100" y="128" width="260" height="90" rx="6"/>
  <text class="big" x="230" y="168">Your best evidence</text>
  <text class="soft" x="230" y="194">work or projects</text>
  <rect class="box" x="100" y="228" width="260" height="42" rx="6"/>
  <text x="230" y="254">Skills, as a plain list</text>
  <rect class="box" x="100" y="280" width="260" height="42" rx="6"/>
  <text x="230" y="306">Education and the rest</text>
</svg>
== alt
A page with five blocks from the top: name and links, a two line summary, the largest block for work or projects, a plain list of skills, then education and the rest.
@end

"Best evidence" means paid work if you have it. If you don't, it's projects, and they go above a job in another trade.

### Make it readable by a machine too

Many companies put CVs into software that pulls the text out before a person reads it. Use one column, ordinary headings such as "Projects", a common font and a PDF. Then paste your PDF's text into an empty note. What you see is roughly what the software gets.

@quiz Tomás designs a CV with two columns, icons for the headings and the text saved as one picture. What's the biggest risk?
- It looks too playful for a garden centre | Taste varies. There's a bigger problem.
+ Software may get no usable text out of it | Right. A picture of words holds no words, and columns can come out shuffled.
- A reader will think he copied a template | Templates are ordinary. Unreadable text isn't.

@end

## Lines that say what changed

A useful line has three pieces: what you did, how, and what was different afterwards.

@anatomy text One line, taken apart
Built the bakery's order form in HTML and JavaScript, so 30 weekly cake orders no longer arrive by phone.
== part Built the bakery's order form :: What you did | Starts with your verb.
== part in HTML and JavaScript :: How | Only the tools that matter here.
== part 30 weekly cake orders :: A number | Something you can explain.
== part no longer arrive by phone :: What changed | Why anyone should care.

@end

A number helps only if you can say where it came from. "About 30, the owner counted a normal week" is a fine answer. If you have no number, write the change in words.

@sort Could Tomás defend it when they ask "how do you know"?
== buckets
He can defend it
He can't
== items
2 "Increased the bakery's sales by 40%" | He never saw the sales, and a new form isn't the only thing that changes them.
1 "The order page went from 4 MB to 600 KB" | He can measure both in the browser's network panel.
1 "About 30 cake orders a week now come through the form" | The owner counts them, and he says "about".
2 "Made the site 3x faster" | Faster at what, measured how? Without a measurement it's a guess.
1 "Phone orders stopped on Saturdays, the owner's busiest day" | The owner told him, and no number is needed.
== why
An interviewer picks one line and asks three questions about it. Every line you write is a question you've offered to answer.
@end

@open Rewrite these two lines from his CV. He knows this: the booking app is for his five a side football group, 14 people use it, and it stops two people taking the last place. Lines: "Was responsible for a booking app." and "Used React and various technologies."
== model
Built a booking app in React for my five a side group, used by 14 players every week.
Stopped double booking of the last place by checking free places on the server before saving.
== rubric
- Each line starts with something he did
- Says who uses it, with a number he knows
- Names one problem solved and how
- Invents nothing that the facts above don't say
@end

## The advert's own words

The advert says what the reader will look for. Where one of its words is true for you, use that word. If it says "accessible forms" and you wrote "forms that work with a keyboard and a screen reader", add the word "accessible".

@pic Match what's true, leave the rest
<svg viewBox="0 0 460 220">
  <text class="soft" x="100" y="22">The advert asks for</text>
  <text class="soft" x="360" y="22">His CV says</text>
  <rect class="box" x="10" y="36" width="180" height="44" rx="8"/>
  <text x="100" y="64">React</text>
  <rect class="good" x="270" y="36" width="180" height="44" rx="8"/>
  <text x="360" y="64">React</text>
  <rect class="box" x="10" y="96" width="180" height="44" rx="8"/>
  <text x="100" y="124">accessible forms</text>
  <rect class="good" x="270" y="96" width="180" height="44" rx="8"/>
  <text x="360" y="124">accessible forms</text>
  <rect class="box" x="10" y="156" width="180" height="44" rx="8"/>
  <text x="100" y="184">GraphQL</text>
  <rect class="dash" x="270" y="156" width="180" height="44" rx="8"/>
  <text class="soft" x="360" y="184">nothing</text>
  <path d="M190 58h80M190 118h80"/>
</svg>
== alt
The advert asks for React, accessible forms and GraphQL. The CV repeats the first two because they are true, and leaves the third out.
@end

GraphQL, another way for a page to fetch data, isn't on his page, because he's never used it. A skill you list is a skill you can be tested on. Nothing invented: no project you didn't build, no date stretched, no team you didn't have.

@quiz The advert asks for "testing experience". Tomás has written a handful of tests for his booking app. What goes on the CV?
- Nothing, he isn't experienced | That throws away something true that they asked for.
+ "Wrote tests for the booking rules in my app" | Right. It's their subject, sized to what he did, and he can show the file.
- "Experienced in test driven development" | That says he works in a particular way, which he may never have tried. The first question would show it.

@end

## Two projects somebody can check

Two finished projects beat six half built ones. For each, give the reader three things: what it is in one sentence, a link that works, and one hard decision you made.

The written page at the front of a project's code is its **README**. It's often the first thing seen, so it should let a stranger use the project.

@pic The top of Tomás's README
<svg viewBox="0 0 460 290">
  <rect class="box" x="10" y="10" width="440" height="270" rx="14"/>
  <text class="big start" x="32" y="46">Kickabout</text>
  <text class="start" x="32" y="72">Booking for our Tuesday football.</text>
  <rect class="mark" x="24" y="90" width="412" height="62" rx="8"/>
  <text class="code start" x="36" y="115">Live: kickabout.example</text>
  <text class="code start" x="36" y="139">Run: npm install, npm run dev</text>
  <text class="start" x="32" y="184">One hard decision</text>
  <rect class="main" x="24" y="198" width="412" height="70" rx="8"/>
  <text class="start" x="36" y="226">Two people could take the last place.</text>
  <text class="start" x="36" y="252">The server now counts as it saves.</text>
</svg>
== alt
A README with the name, one sentence about what it is, a live link, how to run it, and one hard decision about two people taking the last place.
== note
What it is, where to try it, how to run it, and one thing you'd like to be asked about.
@end

@word README, READMEs :: The file at the front of a project that says what it is, how to run it and anything a newcomer needs.

@open Write the top of a README for a real project of yours, or for one you'd finish next. Five to ten lines, in the same four pieces.
== model
Shift Swap
Lets the eight people at our café trade shifts without a group chat.
Live: https://shiftswap.example
Run it: npm install, then npm run dev. Copy .env.example to .env first.
One hard decision: a swap needs both people to agree, so a shift stays with its owner until the second person accepts. It's slower, and nobody loses a shift by accident.
== rubric
- One sentence says what it does and for whom
- There's a link, or an honest "not online yet"
- Running it takes steps a stranger could follow
- One decision, with what it cost
@end

@ask
? I have no paid work at all. Is a CV worth sending?
Yes. Projects that real people use, even five of them, are evidence. So are a finished course project you extended, help you gave an open source project and work from another job that shows you're reliable.
? Should I write a cover letter?
If the form asks, or if something needs explaining, such as a change of trade. Three short paragraphs: why them, your one best piece of evidence, when you can start.
? May an AI write my CV?
It can tidy your sentences. It doesn't know what you did, and it tends to add things that sound good. Check every line against what's true, because you'll be the one asked.
@end

@card What three pieces make a useful CV line? :: What you did, how, and what was different afterwards.
@card When should a number go on your CV? :: When you can say where it came from.
@card What does each project need for a reader? :: One sentence on what it is, a working link, and one hard decision.
