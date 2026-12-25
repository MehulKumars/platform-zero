---
title: Choosing a framework
goal: Weigh people, ecosystem, lifetime and evidence, and write down a choice others can check.
min: 15
needs: frame/around-the-framework, frame/three-ways-to-update
---
Teams rarely regret a framework because it was slow at updating a list. They regret it because nobody could be hired to work on it, a library they needed didn't exist, or an upgrade ate a quarter.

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

An **ecosystem** is everything around the framework: component libraries, form and table tools, test helpers, answers to your error messages. Before you decide, list the three hardest things your product has to do and check that each has a maintained answer. Open the project's repository and see when it last released, and whether reported bugs get replies.

## Read a claim before you repeat it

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

## Lifetime

Ask how old versions end. AngularJS, the first Angular, stopped getting support in January 2022, and Vue 2 at the end of 2023. Teams on them had to move or carry the risk. Look for a published release schedule, an upgrade guide for each major version and tools that rewrite old code.

@quiz A council service will run for ten years with a small team that changes often. Which matters most?
- The newest features | New things change fastest, which is the opposite of what a long life needs.
+ Clear conventions, a published upgrade path and a large hiring pool | Right. New people can find their way, and upgrades have a route.
- The smallest download | Worth measuring, but it won't decide whether the service can be maintained.

@end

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

@ask
? Which framework gets the most jobs?
React. A 2026 Huntr count of "web developer" adverts named it in 33% and Angular in 15%. In the 2026 Stack Overflow survey, React was used by more than twice as many people as Vue or Angular. Your city or field may differ, so search current adverts before you choose what to study.
? Should I learn all four?
Learn one well. The ideas in this line, state, derived values, components, routing and rendering, transfer to the others in days or weeks.
? When is a rewrite right?
When the old stack is unsupported, or blocks things the product must do, and you can move piece by piece while still shipping.
@end

@card What should a framework decision record besides the choice? :: The reasons for this team, the option rejected, the risk accepted and what would change your mind.
@card What do you check before trusting a speed claim? :: What was measured, on what device, with which versions, and whether you can run the code.
