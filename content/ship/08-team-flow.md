---
title: Working as a team
goal: Keep work visible, merge in small steps, and disagree without damage.
min: 16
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
A board is useful only when it's true. The other quiet problem here: six cards in progress for three people. Many teams set a **limit** on work in progress, so that finishing one thing comes before starting the next.
@end

## Small changes move faster

A **pull request** asks the team to check a change and merge it. A small one gets read carefully. A huge one gets a tired "looks good".

Small pull requests lead to **trunk-based development**: everyone merges into one main branch (the trunk) at least once a day, from branches that live hours. The DORA research programme, which studies how teams deliver software, links this habit to better delivery. The other style keeps a branch per feature for weeks. It feels safe, and then the merge arrives with weeks of everyone else's changes to fight.

@quiz Your feature needs two weeks. How do you work trunk-based?
- Keep one branch for two weeks and pull from main now and then | That's a long branch. You see their changes, but nobody sees yours until the end.
+ Merge small, working pieces every day or so, and hide the unfinished feature until it's ready | Right. The code is merged, the feature isn't visible yet. [Releasing without fear](#/learn/ship/releasing), later on this line, builds the switch that does this.
- Push half-written code straight to main and fix it tomorrow | Main has to keep working, because everyone builds on it.

@end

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
You merged the branch by name :: ran git merge show-deposit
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

## Agree what "done" means

Each piece of work has its own **acceptance criteria**, which you wrote as part of its story. A **definition of done** is the other list: what every change must pass before anyone calls it finished.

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

## Help each other while it's cheap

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

@ask
? Scrum or Kanban?
Scrum plans work in fixed stretches, often two weeks, with set meetings. Kanban pulls the next card when there's room. Both fail when the board isn't true, so fix that first.
? What if reviews take two days?
Small pull requests can't flow through a slow queue. Agree that reviewing comes before starting something new, and ask for review by name.
? Do I have to pair all day?
No. Many people find it tiring. Pair on the risky part, then split up.
@end

@card What does it mean for work to be "done"? :: It passes the team's shared definition of done and its own acceptance criteria, and users can reach it.
@card Why keep branches short? :: The longer a branch lives, the more the trunk changes under it, and the harder the merge and review become.
@card A team disagrees on how to build something. A good next step? :: Name the requirement, then agree on a cheap test and what result would change your mind.
