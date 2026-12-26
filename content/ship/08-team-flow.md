---
title: Working as a team
goal: Keep work visible, merge in small steps, and disagree without damage.
min: 20
v: 2
needs: work/git-teams, work/code-review
---
A bike rental company has three developers and a board that's supposed to show what they're doing. The owner looks at it and asks, "So when can customers book a helmet?" Nobody can say.

@inspect This board is lying. Find where.
== html
<div class="board">
  <section><h3>To do</h3><p class="vague">Fix stuff</p><p>Email a receipt</p></section>
  <section><h3>In progress (3 people)</h3><p class="old">Payments · started 19 days ago</p><p>Helmet option</p><p>New logo</p><p class="wait">Map of stations · waiting for the map key since Monday</p><p>Search</p><p>Refunds</p></section>
  <section><h3>Done</h3><p class="ghost">Late fees · merged, not deployed</p><p>Opening hours</p></section>
</div>
== css
:host { font: 13px/1.4 system-ui; color: #1f2933; }
.board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 10px; background: #eef1f4; }
h3 { font-size: 12px; margin: 0 0 8px; }
p { background: white; border: 1px solid #ccd4dd; border-radius: 6px; padding: 8px; margin: 0 0 6px; }
== issues
.wait :: Blocked, but filed as "in progress" | Nobody can work on it, and nothing on the board asks for help. Mark it blocked and name who can unblock it.
.old :: One card, nineteen days | A card that big hides its own progress. Split it into pieces that each finish in a day or two.
.ghost :: "Done" that no customer has | If it isn't running, it isn't done. Either deploy it or leave it in progress.
.vague :: A card nobody can start | "Fix stuff" doesn't say what's wrong or how you'd know it's fixed.
== why
A board is useful only when it's true. The other problem here: six cards in progress for three people. Many teams set a **limit** on work in progress, so that finishing one thing comes before starting the next.
@end
## Merge small, merge often

You know the pull request from git. How big it is decides how well it gets checked. A change of 40 lines is read line by line. A change of 2,000 lines gets a tired "looks good", because nobody can hold that much in their head.

### Short branches, one trunk

Working in small changes leads to **trunk-based development**. Everyone works towards one main branch, the **trunk**, and merges into it often.

@pic Two ways to spend two weeks
<svg viewBox="0 0 460 270">
  <text class="start" x="10" y="22">One long branch</text>
  <path d="M20 100h420"/>
  <path class="open" d="M60 100C90 45 120 45 150 45h180c40 0 50 20 70 55"/>
  <circle class="solid" cx="400" cy="100" r="7"/>
  <text class="soft" x="230" y="34">2 weeks apart</text>
  <text class="soft" x="400" y="128">one huge merge</text>
  <text class="start" x="10" y="172">Trunk-based</text>
  <path d="M20 240h420"/>
  <path class="open" d="M50 240q20-40 50-40t50 40M170 240q20-40 50-40t50 40M290 240q20-40 50-40t50 40"/>
  <circle class="solid" cx="150" cy="240" r="7"/><circle class="solid" cx="270" cy="240" r="7"/><circle class="solid" cx="390" cy="240" r="7"/>
  <text class="soft" x="230" y="264">three small merges</text>
</svg>
== alt
Above, a branch leaves the trunk for two weeks and comes back in one huge merge. Below, three short branches each leave and return quickly.
@end

DORA, a research programme that studies how teams deliver software, suggests three or fewer active branches, and merging to the trunk at least once a day. In its data, teams that did both delivered better.

@word ~trunk :: The one main branch that everyone merges into often, usually called `main`.

@quiz Your feature needs two weeks. How do you work trunk-based?
- Keep one branch for two weeks and pull from main now and then | That's a long branch. You see their changes, but nobody sees yours until the end.
+ Merge small, working pieces every day or so, and hide the unfinished feature until it's ready | Right. The code is merged, and users don't see it yet. The next part shows how.
- Push half-written code straight to main and fix it tomorrow | Main has to keep working, because everyone builds on it.
@end
## Ship it switched off

A daily merge means merging things that aren't finished. That's fine, as long as customers don't see them. Merged and visible are different things.

### A switch in the code

@anatomy js A feature flag
if (flags.halfDays) return <HalfDayPicker />;
return <WholeDayPicker />;
== part flags.halfDays :: Flag | A setting the code reads. It's off until you turn it on.
== part <HalfDayPicker /> :: New | Built and tested on main with everything else.
== part <WholeDayPicker /> :: Old | What customers still get.
@end

@word ~flag, feature flag, feature flags :: A setting the code reads to decide whether to show something, so unfinished work can be merged while users don't see it.

The bike company's two-week job is letting customers book half days. Here it is as six merges.

@walk text Six merges instead of one
Each one leaves main working, and each is small enough to review in minutes.
== step
| main = whole-day booking, live
| merge 1 = a flag `halfDays`, off, and nothing else
The switch goes in first, so everything after it has somewhere to hide.
== step
| merge 2 = price rule for half days, with its tests
It only calculates, and nothing calls it yet. It can be reviewed on its own, and the reviewer only has to think about money.
== step
| merge 3 = a database column for the half, allowed to be empty
Old code doesn't know the column exists and carries on. Had the column been required, saving an old-style booking would now fail.
== step
| merge 4 = the picker shows morning and afternoon when the flag is on
| ask: A colleague changes the old picker the same week. When do you find out it clashes? :: within a day, at the next merge | after two weeks, at the final merge | never, the flag keeps the two apart
The clash is small, because only a day of work can have piled up on each side.
== step
| merge 5 = saving and emailing a half-day booking, behind the flag
| flag = on for the team
Staff book half days on the real system while customers still see whole days.
== step
| merge 6 = flag removed, old picker deleted
| main = half-day booking, live
After the flag has been on for everyone and nothing has gone wrong, the switch and the dead code go. A flag left in forever is a second path someone has to keep testing.
@end
### When there's no screen to hide

Sometimes the unfinished thing is a replacement deep inside, such as a new payment provider. **Branch by abstraction** handles that without a long branch.

@pic One front door, two things behind it
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="65" width="120" height="60" rx="10"/>
  <text x="70" y="100">callers</text>
  <path d="M130 95h40"/>
  <rect class="main" x="170" y="65" width="120" height="60" rx="10"/>
  <text class="code" x="230" y="100">charge()</text>
  <path d="M290 95l40-50M290 95l40 50"/>
  <rect class="box" x="330" y="15" width="120" height="60" rx="10"/>
  <text x="390" y="50">old provider</text>
  <rect class="dash" x="330" y="115" width="120" height="60" rx="10"/>
  <text x="390" y="150">new one</text>
</svg>
== alt
Every caller goes to one function, charge. Behind it is the old provider, and beside it the new one being written.
@end

You put one function in front of the old code, move every caller to it, write the new version behind it, switch, and delete the old one. Each step is its own small merge.

@order js Put the steps of branch by abstraction in order. The old provider must keep charging customers the whole way.
== lines
console.log('add charge() that calls the old provider');
console.log('move every caller to charge()');
console.log('write the new provider behind charge(), switched off');
console.log('switch charge() to the new provider');
console.log('delete the old provider code');
== extra
console.log('make a branch and replace the old provider on it');
console.log('delete the old provider, then write the new one');
== output
add charge() that calls the old provider
move every caller to charge()
write the new provider behind charge(), switched off
switch charge() to the new provider
delete the old provider code
== why
Callers move first, while `charge()` still does what it always did, so that step can't change behaviour. The switch is then one line, and switching back is one line too. Deleting comes last, once nothing depends on the old code.
@end
## Protect main

Everyone builds on main, so a broken main stops everyone. "We review everything" is a rule that gets forgotten at 6 pm on a Friday. GitHub can enforce it.

@flow How a change gets into main
== between Your branch | Pull request | main
== steps
1 > 2 here's my change
2 . automatic tests run
2 . a teammate reviews it
2 > 3 merge, only if both passed
== note
A protected branch refuses anything that skips this road.
@end

A **protected branch** can require an approving review and passing **required checks**, which are automatic tests a change must pass before it merges.

@rule What protecting main should give you
1. Every change arrives through a pull request.
2. Someone other than the author approves it.
3. The automatic checks pass on it.
4. Nobody force-pushes it, which would rewrite history others have built on.
5. The rules apply to administrators too. On GitHub they don't by default, so you have to tick that box.
@end

### Don't let reviews wait

If a pull request waits two days, people make bigger ones so they can wait less often. Many teams agree that reviewing a waiting change comes before starting something new.

The exercise has no teammate to approve you, so you'll do the git steps of a short branch by hand.

@term A branch that lives for an afternoon
Customers should see the deposit before they pay. On a branch called `show-deposit`, create `deposit.txt` and commit it with a message starting "Show the deposit". Then bring `main` up to date, put your commit on top, merge, push, and delete the branch.
== setup
git init
mate Asha main "Start rental app" app.txt "v1"
git clone origin rentals
cd rentals
later "git commit" "mate Asha main 'Add helmet option' helmet.txt yes"
== goals
Your commit is on the shared main :: remotelog main has Show the deposit
Asha's commit is still there :: remotelog main has Add helmet option
The history is a straight line :: linear main
Your main matches the shared one :: synced main
The finished branch is gone :: not exists show-deposit
You merged your branch into main :: ran git merge
== solution
git switch -c show-deposit
write deposit.txt "Deposit: 500"
git add deposit.txt
git commit -m "Show the deposit before payment"
git switch main
git pull
git switch show-deposit
git rebase main
git switch main
git merge show-deposit
git push
git branch -d show-deposit
== hint
`git switch -c show-deposit` makes the branch. Asha pushes while you work, so `git pull` on `main` before merging.
== hint
On the branch, `git rebase main` replays your commit on top of hers. Then switch to `main` and merge.
== why
The branch lived minutes, so the worst possible conflict was tiny. On a real team a pull request and its checks sit between the rebase and the merge.
@end
## Say what done means

"I finished it" can mean "it works on my laptop". Each story has its own **acceptance criteria**. A **definition of done** is the other list: what every change must pass before anyone calls it finished.

@pic Two lists, and a change has to pass both
<svg viewBox="0 0 460 180">
  <rect class="main" x="10" y="10" width="215" height="160" rx="12"/>
  <text x="117" y="40">Definition of done</text>
  <text class="soft" x="117" y="76">every change</text>
  <text x="117" y="112">reviewed</text>
  <text x="117" y="140">running for users</text>
  <rect class="box" x="235" y="10" width="215" height="160" rx="12"/>
  <text x="342" y="40">Acceptance criteria</text>
  <text class="soft" x="342" y="76">this story only</text>
  <text x="342" y="112">deposit is shown</text>
  <text x="342" y="140">students pay half</text>
</svg>
== alt
On the left the definition of done, for every change. On the right the acceptance criteria of one story.
@end

@sort A promise for every change, or only for this story?
== buckets
Definition of done
This story's acceptance criteria
== items
1 Another person has reviewed it | True for any change.
2 The deposit is shown before the card form | Only this feature has a deposit.
1 Automated checks pass on main | Every change needs this.
2 Students see half the deposit | A rule of this one feature.
1 It's running where users can reach it | Nothing is finished until it is.
1 Docs and setup notes changed if behaviour did | A habit for all work.
== why
Writing the shared list once stops the same argument every Friday.
@end
## Help each other, and decide

### While it's cheap

**Pairing** is two people on one problem: one types, the other thinks ahead, and they swap often. It costs two people's time, so spend it where a mistake is expensive or someone needs to learn the code.

A **standup** is a short daily check. It isn't a status report to a manager. Walk the board from the card closest to done, and ask what would get it there.

@open Rewrite this standup update: *"Yesterday I worked on payments. Today I'll continue on payments. No blockers."* In fact, the card provider's test account stopped working at noon, and you've been trying to fix it alone.
== model
"Payments: the card form is finished and merged. Since noon yesterday the provider's test account rejects every request, so I can't test the charge step. I've checked our keys and their status page. Has anyone set up that account before? If not I'll email their support this morning and pick up refunds while I wait."
== rubric
- Says what is finished, not only what was "worked on"
- Names the blocker and what you already tried
- Asks for specific help
- Says what you'll do in the meantime
@end
### When you disagree

Agree **who decides** before you need to. Once it's decided, the people who argued against it help make it work.

@pic Who settles it depends on what it touches
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="200" height="46" rx="8"/>
  <text x="110" y="39">only your part</text>
  <rect class="box" x="10" y="72" width="200" height="46" rx="8"/>
  <text x="110" y="101">shared by everyone</text>
  <rect class="box" x="10" y="134" width="200" height="46" rx="8"/>
  <text x="110" y="163">hard to undo</text>
  <path d="M210 33h40M210 95h40M210 157h40"/>
  <rect class="main" x="250" y="10" width="200" height="46" rx="8"/>
  <text x="350" y="39">you decide</text>
  <rect class="main" x="250" y="72" width="200" height="46" rx="8"/>
  <text x="350" y="101">one named person</text>
  <rect class="main" x="250" y="134" width="200" height="46" rx="8"/>
  <text x="350" y="163">write a record</text>
</svg>
== alt
A choice about your own part is yours. A shared one belongs to one named person. One that's hard to undo gets a written decision record.
@end

A written record says what was known at the time, so changing course later isn't anybody's defeat.

@chat Ira wants to rewrite it
You disagree about how to build the booking calendar. Ira wants to write one from scratch. You'd use an existing component.
== goal
5
== script
[a] Ira: I'll build the calendar myself. Libraries are always bloated.
> That's a bad idea. -> wall (-2) A verdict with no reason. There's nothing to discuss, only to win.
> What do you need it to do that a ready-made one can't? -> need (2) You ask for the requirement behind the opinion.
> Sure, whatever you think. -> silent (-2) The disagreement didn't go away. You only stopped saying it.
[wall] Ira: You never like my ideas.
> I put that badly. What does the calendar need to do? -> need (1) Repairing takes one sentence.
> Because your last one broke. -> end_bad (-2) Now it's about the person.
[need] Ira: Half-day rentals. I haven't seen a picker that shows them.
> Good point, that matters. My worry is keyboard and screen reader support, which takes weeks to get right. Could we try a library for two hours and see whether it can show half days? -> test (3) You grant what's true, name your own concern and propose a cheap test.
> Libraries can do anything. -> stuck (-1) A claim you haven't checked.
[test] Ira: Two hours is fine. And if it can't do it?
> Then we write ours, and I'll take the keyboard handling. -> agreed (2) You agreed in advance what evidence would change your mind.
> It will. -> agreed (0) Perhaps. You've left no plan for being wrong.
[stuck] Ira: And mine can do exactly what I need. So we're stuck.
END Two opinions and no evidence. The loudest or most stubborn person will win.
[silent] Ira: Great, starting now.
END Three weeks later the calendar still can't be used with a keyboard, and you say "I did wonder".
[end_bad] Ira: Fine. Build it yourself.
END You've got the calendar, and lost a teammate's goodwill.
[agreed] Ira: Deal. I'll post what we find in the channel.
END Whichever way the test goes, the team gets a decision with a reason, and nobody has to lose.
== debrief
Disagree about the problem, out loud and early. Then look for the cheapest way to find out. Once the team decides, help it work, even if it wasn't your choice.
@end
### Look back, change one thing

A **retrospective** is a meeting every week or two about how the team works. A useful one ends with one change, one owner and a date to check it. "Communicate better" changes nothing. "Sam adds a blocked column by Tuesday" can be checked.

@ask
? Scrum or Kanban?
Scrum plans work in fixed stretches, often two weeks, with set meetings. Kanban pulls the next card when there's room. Both fail when the board isn't true, so fix that first.
? An interviewer asks how you handle a disagreement in a team. What do I say?
Tell one real case: what you each wanted, the requirement behind it, the cheap test you agreed on, and what you did once it was decided, even if it went against you.
? Do I have to pair all day?
No. Many people find it tiring. Pair on the risky part, then split up.
@end

@card What does it mean for work to be "done"? :: It passes the team's shared definition of done and its own acceptance criteria, and users can reach it.
@card Why keep branches short? :: The longer a branch lives, the more the trunk changes under it, and the harder the merge and review become.
@card What does a feature flag let you do with unfinished work? :: Merge it to main while users don't see it, so branches stay short.
@card A team disagrees on how to build something. A good next step? :: Name the requirement, then agree on a cheap test and what result would change your mind.
