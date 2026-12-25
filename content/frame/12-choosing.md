---
title: Choosing a framework
goal: Score the options on evidence, test how firm the winner is, and write a choice others can check.
min: 30
needs: frame/around-the-framework, frame/three-ways-to-update
---
Teams rarely regret a framework because it was slow at updating a list. They regret it because nobody could be hired to work on it, a library they needed didn't exist, or an upgrade ate a quarter of a year.

@sort Which of these would you let decide?
== buckets
A strong reason
A weak reason
== items
1 Five of the six developers already ship it every week | Skill in the team turns into working software soonest.
2 It won a benchmark that creates 10,000 rows | Your booking form doesn't create 10,000 rows.
1 The date picker and charts you need exist for it and are maintained | Missing pieces become your own code to keep.
2 A well-known engineer posted that it's the future | No facts about your product.
1 The agency taking over in a year works in it | The people who maintain it count.
2 It has the most stars this month | Attention now says little about five years from now.
== why
Ask who builds it, who maintains it, what it has to plug into and how long it has to live.
@end

An **ecosystem** is everything around the framework: component libraries, form and table tools, test helpers, answers to your error messages. List the three hardest things your product has to do and check that each has a maintained answer. Open that project's repository and see when it last released, and whether reported bugs get replies.

@why Why people and libraries outweigh speed
All four frameworks in this course draw an ordinary form or list quickly enough that a visitor can't tell them apart. What differs from team to team is the cost of the people. Someone who has to learn a framework works slowly for a while, and a missing date picker becomes code your team writes, tests and keeps fixing for years. Speed can matter, for a huge live table or a weak phone, and then you measure **your** screen on **that** device.
@end

## Score it, with care

When two options both look reasonable, a table stops the loudest voice from deciding.

@rule A weighted decision
1. **Must-haves first.** An option that fails one is out, whatever else it scores.
2. **Criteria and weights next**, written down before anyone scores. The weights add up to 100.
3. **Score** each option from 1 to 5 on each criterion, with one sentence of evidence per score.
4. **Total**: multiply each score by its weight and add.
5. **Shake it.** Move the weights to other values a sensible person might choose. If the winner changes, the table hasn't decided, and you say so.
@end

@walk js A museum's booking site, two options
The team's choice is between Vue and React. They have three criteria, weighted 60, 25 and 15.
== code
const weights = { skill: 60, libraries: 25, hiring: 15 };
const vue = { skill: 5, libraries: 3, hiring: 2 };
const react = { skill: 3, libraries: 5, hiring: 5 };

const total = (o) => o.skill * weights.skill + o.libraries * weights.libraries + o.hiring * weights.hiring;
console.log(total(vue), total(react));

weights.skill = 40; weights.libraries = 30; weights.hiring = 30;
console.log(total(vue), total(react));
== step 1
| weights = skill 60, libraries 25, hiring 15
The team knows Vue better and the museum wants the site in three months, so skill gets most of the weight.
== step 2 3
| vue = 5, 3, 2
| react = 3, 5, 5
Each number needs its sentence. Vue's 5 for skill is "three of our four ship it weekly".
== step 6
| out: 405 380
Vue: 300 + 75 + 30. React: 180 + 125 + 75. Vue is ahead by 25 points out of a possible 500.
== step 8
| weights = skill 40, libraries 30, hiring 30
| ask: The museum now says the site must live ten years, so hiring counts for more. Who wins? :: React | Vue still | it's a tie
The scores haven't changed. Only what the team cares about has.
== step 9
| out: 350 420
Vue: 200 + 90 + 60. React: 120 + 150 + 150. React wins by 70, so the real question is how long this site has to live and who will look after it.
@end

The trap is **false precision**. A score of 4 is a guess, and someone else would give 3. Totals of 405 and 380 look exact, but one changed score on the skill row moves the total by 60. Treat a small gap as a tie, and use the table to find **which disagreement matters**.

@code js Say when it's too close to call
`shortlist(options, weights, margin)` returns the names still in the running. Drop every option with `mustHaves: false`. Total the rest, and return the names whose total is within `margin` points of the best, best first.
== starter
function shortlist(options, weights, margin) {
  let best = options[0];
  return [best.name];
}
== solution
function shortlist(options, weights, margin) {
  const total = (option) =>
    Object.keys(weights).reduce((sum, key) => sum + weights[key] * option.scores[key], 0);
  const ranked = options
    .filter((option) => option.mustHaves)
    .map((option) => ({ name: option.name, total: total(option) }))
    .sort((a, b) => b.total - a.total);
  if (ranked.length === 0) return [];
  return ranked.filter((o) => ranked[0].total - o.total <= margin).map((o) => o.name);
}
== tests
const w = { skill: 60, libraries: 25, hiring: 15 };
const vue = { name: "Vue", mustHaves: true, scores: { skill: 5, libraries: 3, hiring: 2 } };
const react = { name: "React", mustHaves: true, scores: { skill: 3, libraries: 5, hiring: 5 } };
const svelte = { name: "Svelte", mustHaves: false, scores: { skill: 5, libraries: 5, hiring: 5 } };
check("a clear gap leaves one", shortlist([react, vue], w, 10), ["Vue"]);
check("a small gap leaves both, best first", shortlist([react, vue], w, 40), ["Vue", "React"]);
check("exactly on the margin counts", shortlist([vue, react], w, 25), ["Vue", "React"]);
check("a failed must-have is out, however high it scores", shortlist([svelte, vue, react], w, 10), ["Vue"]);
check("nothing passes", shortlist([svelte], w, 10), []);
check("other weights, other winner", shortlist([vue, react], { skill: 40, libraries: 30, hiring: 30 }, 10), ["React"]);
== wrong
function shortlist(options, weights, margin) {
  const total = (option) =>
    Object.keys(weights).reduce((sum, key) => sum + weights[key] * option.scores[key], 0);
  const ranked = [...options].sort((a, b) => total(b) - total(a));
  return ranked.filter((o) => total(ranked[0]) - total(o) <= margin && o.mustHaves).map((o) => o.name);
}
== hint
Filter out the failures **before** you look for the best total, or a failed option sets the bar.
== hint
`Object.keys(weights)` gives the criteria. Add up `weights[key] * option.scores[key]`.
== hint
Sort a list of `{ name, total }` from high to low. The first is the best. Keep those where `best - total <= margin`.
== why
A must-have isn't a criterion with a big weight. No amount of points elsewhere makes up for a failed one, such as "has to run inside the client's existing Angular portal".
@end

## Read a claim before you repeat it

A score needs evidence, and a lot of framework evidence arrives as a slide.

@inspect A slide in a pitch
Somebody wants you to switch. Click everything that weakens this claim.
== html
<article>
  <h2 class="head">Zipline is 4x faster</h2>
  <div class="chart">
    <div class="bar ours"><span>Ours</span></div>
    <div class="bar them"><span>Others</span></div>
  </div>
  <p class="axis">Time to update (scale starts at 90 ms)</p>
  <p class="machine">Measured on our development laptop</p>
  <p class="source">Source: internal tests</p>
</article>
== css
:host { font: 15px/1.5 system-ui; color: #1f2933; }
article { padding: 16px; max-width: 360px; }
.head { margin: 0 0 12px; font-size: 22px; }
.chart { display: flex; gap: 16px; align-items: flex-end; height: 120px; border-bottom: 1px solid #8a94a0; }
.bar { width: 90px; text-align: center; color: white; border-radius: 4px 4px 0 0; }
.ours { height: 24px; background: #1f5fbf; }
.them { height: 96px; background: #5f6b78; }
.axis, .machine, .source { margin: 8px 0 0; }
== issues
.head :: Faster at what? | "4x faster" names no task. Creating rows, updating one value and first load can each have a different winner.
.axis :: The axis doesn't start at zero | With a start at 90 ms, bars of 96 and 114 would look four times apart. The real gap is about a fifth.
.machine :: A fast laptop | Your visitors may be on an ordinary phone, many times slower.
.source :: Nobody can check it | No code, no versions, no settings. A fair test publishes all three.
.them :: "Others" hides the comparison | Which frameworks, which versions, and were they written well?
== why
A claim you can act on says what was measured, on what, with code you can run.
@end

## Can you change your mind?

Some choices are cheap to undo. A date formatting library used through one function of yours can be swapped in an afternoon. A framework is written into every component, so undoing it means rewriting the screens. Spend your care in proportion.

Ask too how old versions end. AngularJS, the first Angular, stopped getting support in January 2022, and Vue 2 at the end of 2023. Angular now publishes a schedule: from version 22, one major release a year, each supported for 24 months. Look for a release schedule, an upgrade guide for each major version and tools that rewrite old code.

@quiz A council service will run for ten years with a small team that changes often. Which matters most?
- The newest features | New things change fastest, which is the opposite of what a long life needs.
+ Clear conventions, a published upgrade path and a large hiring pool | Right. New people can find their way, and upgrades have a route.
- The smallest download | Worth measuring, but it won't decide whether the service can be maintained.

@end

Usage figures help with the hiring row, and they go stale. In the 2026 Stack Overflow survey of developers, 41.5% of those answering the web framework question used React, 17.2% Vue, 16.0% Angular and 7.8% Svelte. A July 2026 Huntr count of 20,415 "web developer" adverts found React in 33.2% and Angular in 14.9%. Both are samples, so before you quote one, open the current figure and search adverts where your team hires.

## Slow is not a reason to rewrite

@chat The rewrite proposal
Ana wants to rebuild the team's React booking app in another framework. The pages feel slow. Find out what's true before anyone rewrites anything.
== goal
4
== script
[a] Ana: The booking page is slow. I saw a benchmark. We should rewrite it in something faster.
> Fine, let's start a new repository on Monday. -> rushed (-3) You've agreed to months of work without knowing the cause.
> React is fine. Drop it. -> shut (-1) The page is still slow, and now Ana stops bringing you problems.
> The slowness is real and worth fixing. Do we know where the time goes? -> where (2) You take the problem seriously and ask for evidence.
[where] Ana: Not really. It takes about six seconds on my phone.
> Let's record it in the browser's performance tools on a slow connection before we pick a fix. -> found (2) Measure first, under conditions like a visitor's.
> Probably too many re-renders. Add useMemo everywhere. -> guess (-1) A guess, applied widely, adds code and may change nothing.
[found] Ana: Huh. Most of it is a 4 MB hero image and a chart library loaded on every page.
> Compress the image, load the chart only where it's used, then measure again. What's left decides the next step. -> done (2) Cheap fixes aimed at the measured cause, with a way to check.
> See, you were wrong about the framework. -> smug (-1) True or not, it makes the next conversation harder.
[done] Ana: Down to two seconds. I'll write up what we found.
END The page is fast after two days of work, and the team has a habit of measuring first.
[guess] Ana: I added them. It's still six seconds.
END Effort went into code that wasn't the problem.
[rushed] Ana: Great!
END Four months later the new app loads the same 4 MB image.
[shut] Ana: OK.
END The page stays slow, and customers keep leaving.
[smug] Ana: Sure. Whatever.
END The fix happens, and Ana hesitates to raise the next problem.
@end

Whatever you decide, write it down while you still remember why.

@open A physiotherapy clinic wants online booking. You have two developers who know Vue well and one who knows React. Write the decision, in five or six sentences.
== model
We'll build it with Vue and Nuxt. Two of our three developers already ship Vue, so we can start now and review each other's work. We need server rendering for the public pages, a date picker and form validation, and maintained options exist for each. React and Next.js would also work, but would slow two people down for no gain we can name. The risk is depending on a smaller hiring pool if someone leaves. We'll look again if we can't fill a role within three months or a needed library is abandoned.
== rubric
- States the choice plainly
- Gives reasons tied to this team and product
- Names an alternative and why not
- Admits a risk
- Says what would change the decision
@end

## Moving without stopping

If you do move, you rarely have to move everything at once. A server in front of the site can send some paths to the old app and others to the new one.

@rule Moving one route at a time
1. Put both apps behind one address, such as `shop.example`, and choose by path which one answers.
2. Move one small, quiet route first. Run the same behaviour checks against old and new.
3. Share what has to survive the jump through cookies or the server. Memory is lost.
4. Write the **stop conditions** before you start: what result would make you pause or go back.
5. Set a date to remove the old app. Until then you maintain two.
@end

@quiz `/help` has moved to the new app. The old app's client router catches every link on the site. A visitor in the old app clicks **Help**. What happens?
- The new app's help page appears, because the server knows the path | The server never hears of it. The old router stopped the browser from asking.
+ The old app draws whatever it has for `/help`, perhaps **Not found** | Right. Links that leave for the other app must be plain links the router leaves alone, so the browser loads a new document.
- Both apps draw the page | Only one app's scripts are on the page.
@end


@open A shop has 40 routes in AngularJS and wants to move to Vue. Payments go through the old checkout. Write a migration plan with its stop conditions.
== model
We'll run both apps under the same address and move by path. First the help and store-finder pages, which are simple and have nothing to do with payments, with checks written against the old pages before we touch them. Sign-in stays in a cookie both apps can read, and links between the two apps are full page loads. Product pages come next, and checkout last, after we've done a dozen routes. We'll pause and review if errors on a moved route stay above the old level for a week, if sales on moved product pages drop by more than 2%, or if a route takes more than twice its estimate three times running. Until checkout has moved we can send any path back to the old app by changing the server rule. The old app is deleted by 30 June, or we decide again in writing.
== rubric
- Moves a few routes at a time and starts with low-risk ones
- Says how old and new behaviour are compared
- Handles what must be shared, such as sign-in
- Gives stop conditions with something you can measure
- Says how to go back, and when the old app goes
@end

@ask
? Should I learn all four?
Learn one well. The ideas in this course, state, derived values, components, routing and rendering, transfer to the others in days or weeks.
? Which should I learn first for a job?
By the figures above, React appears in the most adverts. Your city or field may differ, so search current adverts before you choose.
? When is a rewrite right?
When the old stack is unsupported, or blocks things the product must do, and you can move piece by piece while still shipping.
@end

@card What should a framework decision record besides the choice? :: The reasons for this team, the option rejected, the risk accepted and what would change your mind.
@card In a weighted table, what do you do after finding the winner? :: Change the weights to other sensible values. If the winner changes, the table hasn't decided.
@card What do you check before trusting a speed claim? :: What was measured, on what device, with which versions, and whether you can run the code.
