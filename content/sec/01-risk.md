---
title: Risk before rules
goal: Rank what could go wrong by what it would cost.
min: 20
v: 2
needs: api/express
---
Toolshed is a neighbourhood tool library. Members borrow drills and ladders, pay a deposit and get it back when the tool returns. You'll look after it for this whole course, and on your first morning three problems are waiting.

@quiz You have time to fix one of these today. Which one?
- The footer shows the wrong year | It looks careless, but nobody loses money, privacy or access to anything.
+ Any signed-in member can open the list of all members with their home addresses | Strangers learning where people live can't be taken back, and it takes no skill to do.
- A clever attacker who controlled a member's home router could, on a lucky day, see which tool page they opened | It's possible on paper. It needs a lot of work and luck, and the person learns very little.
@end

You probably chose without any theory. You weighed how **likely** each thing was against how much **harm** it would do.

@pic Your three problems, placed by eye
<svg viewBox="0 0 460 300">
  <rect class="box" x="70" y="20" width="180" height="110" rx="8"/>
  <rect class="bad" x="262" y="20" width="180" height="110" rx="8"/>
  <rect class="box" x="70" y="142" width="180" height="110" rx="8"/>
  <rect class="box" x="262" y="142" width="180" height="110" rx="8"/>
  <text x="352" y="70">address list</text>
  <text class="soft" x="352" y="94">do this first</text>
  <text x="160" y="202">router trick</text>
  <text x="352" y="202">footer year</text>
  <text class="soft" x="40" y="70">more</text>
  <text class="soft" x="40" y="90">harm</text>
  <text class="soft" x="40" y="202">less</text>
  <text class="soft" x="160" y="278">less likely</text>
  <text class="soft" x="352" y="278">more likely</text>
</svg>
== alt
A grid of four squares. Likely and harmful holds the address list. Likely but hardly harmful holds the footer year. Unlikely and hardly harmful holds the router trick.
@end

Security work is that same judgement, made carefully and written down. There's always more to fix than time to fix it.

## What you're protecting

An **asset** is anything worth protecting. Addresses and deposit records are assets. So are the money, the site being open on Saturday morning, and members' trust.

@word ~asset, assets :: Something worth protecting, such as members' addresses, the deposit money or the site staying up.

### Three ways to harm it

@pic One asset, three things it can lose
<svg viewBox="0 0 460 250">
  <rect class="main" x="135" y="12" width="190" height="50" rx="10"/>
  <text x="230" y="43">the loan records</text>
  <path d="M230 62v40M230 82H80v20M230 82h150v20"/>
  <rect class="box" x="10" y="102" width="140" height="130" rx="10"/>
  <text x="80" y="132">confidential</text>
  <text class="soft" x="80" y="172">only the right</text>
  <text class="soft" x="80" y="192">people read</text>
  <rect class="box" x="160" y="102" width="140" height="130" rx="10"/>
  <text x="230" y="132">integrity</text>
  <text class="soft" x="230" y="172">only the right</text>
  <text class="soft" x="230" y="192">people change</text>
  <rect class="box" x="310" y="102" width="140" height="130" rx="10"/>
  <text x="380" y="132">available</text>
  <text class="soft" x="380" y="172">it works when</text>
  <text class="soft" x="380" y="192">it's needed</text>
</svg>
== alt
The loan records can lose confidentiality, when the wrong people read them, integrity, when the wrong people change them, and availability, when they can't be used.
@end

The three have proper names: **confidentiality**, **integrity** and **availability**. Ask about each one separately, because a fix for one often does nothing for the others.

@sort Which property did each of these break?
== buckets
Confidentiality
Integrity
Availability
== items
1 A volunteer emails the member spreadsheet to the wrong list | People who shouldn't read it now can.
2 A member edits a page address and changes another member's phone number | Someone changed what they had no right to change.
3 A script sends so many searches that the desk computer can't load a loan | The data is safe and unchanged, but nobody can use it.
2 A typing mistake in a maintenance script sets every deposit to zero | Nobody attacked. The data is still wrong, so integrity was lost.
1 An error page shows a member's email address to whoever triggered it | A reader who shouldn't see it did.
3 The only copy of the loan records is on a laptop that stops working | When you can't get at your own data, availability is gone.
== why
Several of these had no attacker at all. Harm is harm whoever causes it, and the same defences often cover mistakes and attacks.
@end

## How big is a risk?

Three words get mixed up. Keeping them apart makes the rest of the course clearer.

@pic One risk, taken apart
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="20" width="130" height="90" rx="10"/>
  <text class="big" x="75" y="52">threat</text>
  <text class="soft" x="75" y="78">an angry</text>
  <text class="soft" x="75" y="98">neighbour</text>
  <path d="M146 65h16"/>
  <path class="solid" d="M160 58l10 7-10 7z"/>
  <rect class="mark" x="170" y="20" width="130" height="90" rx="10"/>
  <text class="big" x="235" y="52">weakness</text>
  <text class="soft" x="235" y="78">no check on</text>
  <text class="soft" x="235" y="98">the member list</text>
  <path d="M306 65h16"/>
  <path class="solid" d="M320 58l10 7-10 7z"/>
  <rect class="bad" x="330" y="20" width="120" height="90" rx="10"/>
  <text class="big" x="390" y="52">harm</text>
  <text class="soft" x="390" y="78">addresses</text>
  <text class="soft" x="390" y="98">are copied</text>
  <path class="dash" d="M20 130v12h420v-12"/>
  <text x="230" y="170">risk: how likely, and how bad</text>
</svg>
== alt
A threat, an angry neighbour, uses a weakness, a member list with no check, and causes harm. The risk is how likely that whole chain is and how bad it would be.
@end

@word ~weakness, weaknesses :: A flaw that could be used, such as a member list that any member can open.
@word ~threat, threats :: Who or what could use a flaw, such as a member who is angry with a neighbour.
@word ~risk, risks :: How likely a threat is to use a flaw, combined with how bad that would be.

### Rate both halves

You can't usually count either half precisely, so rate each one **low**, **medium** or **high**.

| Rate it higher when | |
|---|---|
| Likelihood | it's found without effort, needs no special access, and someone would want to |
| Impact | more people are hurt, more badly, and it can't be undone |

@code js Put the risks in order
Each risk has a `name`, a `likelihood` and an `impact`, and both ratings are `'low'`, `'medium'` or `'high'`. Write `rank(risks)`. It returns the names with the biggest risk first. Count low as 1, medium as 2 and high as 3, and multiply the two. When two risks get the same number, the one with the higher impact goes first. Don't change the list you were given.
== starter
const POINTS = { low: 1, medium: 2, high: 3 };

function rank(risks) {
  return risks.map((risk) => risk.name);
}
== solution
const POINTS = { low: 1, medium: 2, high: 3 };

function rank(risks) {
  const score = (risk) => POINTS[risk.likelihood] * POINTS[risk.impact];
  return [...risks]
    .sort((a, b) => score(b) - score(a) || POINTS[b.impact] - POINTS[a.impact])
    .map((risk) => risk.name);
}
== tests
const risk = (name, likelihood, impact) => ({ name, likelihood, impact });
check("bigger product first", rank([risk("a", "low", "low"), risk("b", "high", "high"), risk("c", "medium", "medium")]), ["b", "c", "a"]);
check("a tie goes to the higher impact", rank([risk("typo", "high", "low"), risk("flood", "low", "high")]), ["flood", "typo"]);
check("a tie between medium and high", rank([risk("x", "high", "medium"), risk("y", "medium", "high")]), ["y", "x"]);
check("score beats impact", rank([risk("rare", "low", "high"), risk("often", "high", "medium")]), ["often", "rare"]);
const mine = [risk("first", "low", "low"), risk("second", "high", "high")];
rank(mine);
check("the list you were given is unchanged", mine.map((r) => r.name), ["first", "second"]);
== wrong
const POINTS = { low: 1, medium: 2, high: 3 };

function rank(risks) {
  const score = (risk) => POINTS[risk.likelihood] * POINTS[risk.impact];
  return [...risks].sort((a, b) => score(b) - score(a)).map((risk) => risk.name);
}
== wrong
const POINTS = { low: 1, medium: 2, high: 3 };

function rank(risks) {
  const score = (risk) => POINTS[risk.likelihood] * POINTS[risk.impact];
  return risks
    .sort((a, b) => score(b) - score(a) || POINTS[b.impact] - POINTS[a.impact])
    .map((risk) => risk.name);
}
== hint
Turn each rating into its number with `POINTS[risk.impact]`, and write a small `score(risk)` function.
== hint
In `sort`, `score(b) - score(a)` puts bigger scores first. When that is 0, `||` moves on to the next comparison.
== hint
`sort` changes the array it's called on. Sort a copy, `[...risks]`.
== why
The tie rule is a choice, and a sensible one: something rare and terrible usually deserves attention before something frequent and mild. The numbers aren't measurements. They're a way to make your judgement visible so someone can disagree with it.
@end

## Four answers to a risk

Once the risks are ranked, each one gets an answer. There are four.

| Answer | What you do | At Toolshed |
|---|---|---|
| Reduce | make it less likely or less harmful | add the missing permission check |
| Remove | stop doing the risky thing | stop collecting the data |
| Transfer | let someone better placed carry part | a payment company holds the card numbers |
| Accept | live with it, **written down**, with an owner | the server version stays visible, Priya decides |

Transfer doesn't make your part disappear: you still decide who can press **Refund**. Accept isn't ignoring, because someone has looked and signed their name.

### One entry, start to finish

@walk text One entry, from asset to answer
== step
| asset = the member list, with home addresses
Start with what's worth protecting. The addresses are the sensitive part, since a name alone tells little.
== step
| property = confidentiality, and integrity
The wrong reader is the main worry. A wrong change matters too, because reminder letters would go to the wrong house.
== step
| weakness = the list page only checks that you're signed in
Every member passes that check, so every member can read every address.
== step
| likelihood = high
| ask: How bad is it if a stranger copies the list? :: high, it can't be taken back | low, it's only addresses | medium, you can change the password
Anyone can join a library, and the page has a link in the menu. Nobody needs to be clever.
== step
| impact = high
A copied list stays copied. It can't be reset the way a password can.
== step
| answer = reduce: only staff of the member's branch may see it
Deleting addresses would break deposits and reminders, so removing them isn't open to you here.
== step
| asset = the date of birth field
The same form asks for a date of birth. You ask who uses it, and the answer is nobody.
== step
| answer = remove: delete the column and stop asking
Data you don't hold can't leak, and there's no permission check to get wrong. When removing is possible, it beats guarding.
@end

@quiz Toolshed stores a photo of each member's identity card, "in case". Nobody has ever looked at one. What's the best answer to the risk?
- Reduce it by putting a longer password on the folder | This guards the photos better, but they still exist and can still leak.
- Accept it, since nothing has happened yet | Nothing having happened says little about next year, and the harm would be serious.
+ Remove it: delete the photos and stop collecting them | Nothing depends on them. No data means nothing to protect.
- Transfer it by moving the photos to a cloud storage company | The company keeps the disks safe. Who may open the files is still your decision and your mistake to make.
@end

## Habits that catch unknown flaws

Some rules apply before you've ranked anything. They make the flaws you haven't found less harmful.

| Habit | What it means |
|---|---|
| Least privilege | each person and program gets only the access its job needs |
| Deny by default | refuse unless a rule says yes |
| Fail closed | when a check can't run, the answer is no |
| Several layers | one mistake isn't enough to cause harm |
| Keep it small | a feature you didn't build has no holes |
| Don't trust the client | whoever owns the browser can change what it sends |
| No secret designs | only keys and passwords are secret |

@pic When the check itself breaks
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="62" width="150" height="66" rx="10"/>
  <text x="85" y="100">check fails</text>
  <path d="M164 95h50M214 95V45h60M214 95v50h60"/>
  <path d="M262 45H276"/>
  <path class="solid" d="M274 38l12 7-12 7z"/>
  <path d="M262 145H276"/>
  <path class="solid" d="M274 138l12 7-12 7z"/>
  <rect class="bad" x="292" y="14" width="158" height="62" rx="10"/>
  <text x="371" y="40">let through</text>
  <text class="soft" x="371" y="62">fails open</text>
  <rect class="good" x="292" y="114" width="158" height="62" rx="10"/>
  <text x="371" y="140">refuse</text>
  <text class="soft" x="371" y="162">fails closed</text>
</svg>
== alt
A check that fails can let the request through, which is failing open, or refuse it, which is failing closed.
@end

### Deny by default, in code

@code js Who may see an address?
Write `canSeeAddress(viewer, member)`. A member may see their own address (same `id`). A viewer whose `role` is `'staff'` may see members of their own `branch`. Everyone else gets `false`, and so does a visitor who isn't signed in, when `viewer` is `null`. Deny by default.
== starter
function canSeeAddress(viewer, member) {
  if (viewer.role === 'member' && viewer.id !== member.id) return false;
  return true;
}
== solution
function canSeeAddress(viewer, member) {
  if (!viewer) return false;
  if (viewer.id === member.id) return true;
  return viewer.role === 'staff' && viewer.branch === member.branch;
}
== tests
const lena = { id: 1, role: 'member', branch: 'north' };
check("your own address", canSeeAddress(lena, lena), true);
check("staff at the same branch", canSeeAddress({ id: 2, role: 'staff', branch: 'north' }, lena), true);
check("staff at another branch", canSeeAddress({ id: 3, role: 'staff', branch: 'south' }, lena), false);
check("another member", canSeeAddress({ id: 4, role: 'member', branch: 'north' }, lena), false);
check("a role nobody has thought about yet", canSeeAddress({ id: 5, role: 'delivery', branch: 'north' }, lena), false);
check("nobody signed in", canSeeAddress(null, lena), false);
== wrong
function canSeeAddress(viewer, member) {
  if (!viewer) return false;
  if (viewer.role === 'member') return viewer.id === member.id;
  return viewer.branch === member.branch;
}
== hint
Start from "no". Which two sentences in the task say "yes"? Write only those.
== hint
Handle `null` first, then your own address, then finish with one `return` that is true only for staff of that branch.
== why
The starter lists who is refused and lets the rest through. The day someone adds a `delivery` role, it walks straight in. When you list who is allowed, a forgotten case fails safely.
@end

### Fail closed

@spot js The staff list comes from another service, which is sometimes down. Which line lets anyone refund a deposit on a bad day?
== code
async function mayRefund(person) {
  let allowed = true; //!!
  try {
    const staff = await staffList();  ~~ Asking the service is the job of this function.
    if (!staff.includes(person.id)) allowed = false;  ~~ This correctly refuses people who aren't listed.
  } catch (error) {
    console.error('staff list unavailable', error);  ~~ Recording the failure is right.
  }
  return allowed;  ~~ It returns whatever was decided. The trouble is the starting answer.
}
== why
When `staffList()` throws, nothing changes `allowed`, so it's still `true`. This check **fails open**. Start with `false` and set `true` only when the list says so.
@end

@why Why effort follows risk
Nothing is completely safe, and every defence costs time, money or convenience. Spending a week on the router scenario would leave the address list open for that week. Ranking puts the hours where the loss would be largest.

The last habit in the list comes from a practical problem too. If your safety depends on nobody knowing how the system works, then one leaked document ends it, and you can't change a whole design overnight. A leaked key or password can be replaced in minutes, so that's where the secret should live.
@end

## Write your own list

Each line of a risk list holds the same five things.

@pic One line of the list
<svg viewBox="0 0 460 200">
  <rect class="main" x="10" y="14" width="440" height="40" rx="10"/>
  <text x="230" y="40">any member can read all addresses</text>
  <rect class="box" x="10" y="66" width="215" height="56" rx="10"/>
  <text x="117" y="90">likelihood</text>
  <text class="soft" x="117" y="112">high</text>
  <rect class="box" x="235" y="66" width="215" height="56" rx="10"/>
  <text x="342" y="90">impact</text>
  <text class="soft" x="342" y="112">high</text>
  <rect class="good" x="10" y="134" width="215" height="56" rx="10"/>
  <text x="117" y="158">answer</text>
  <text class="soft" x="117" y="180">reduce</text>
  <rect class="box" x="235" y="134" width="215" height="56" rx="10"/>
  <text x="342" y="158">reason</text>
  <text class="soft" x="342" y="180">can’t be undone</text>
</svg>
== alt
One entry: the risk, its likelihood, its impact, the answer chosen and the reason.
@end

Three things people say get in the way of writing one.

| People say | Why it's wrong |
|---|---|
| "We're too small to be attacked." | Much abuse is automatic. Programs try one site after another. |
| "We use HTTPS, so we're secure." | **HTTPS** only protects data on the way. A missing permission check works fine over it. |
| "Security comes before launch." | By then what you store and who may do what is built into every page. |

@open Write Toolshed's first risk list. Name its assets, then your top three risks, each with likelihood, impact, an answer and one sentence of reasoning.
== model
**Assets:** member accounts and passwords, home addresses and phone numbers, deposit money and its records, loan records, the tools themselves, the service being available on opening days, and members' trust.

1. **Someone takes over a staff account** by guessing a reused password, then changes loans or refunds deposits. Likelihood medium, impact high. Reduce: limit sign-in attempts, require a second step for staff, give staff only their branch.
2. **Any member reads all addresses** through the member list. Likelihood high, impact high. Reduce with a permission check on the server, and remove fields nobody uses.
3. **Loan records are lost** when the one server fails. Likelihood low to medium, impact high. Reduce with daily backups kept elsewhere, and practise restoring one.

Accepted for now: a public catalogue shows what the library owns. Owner: the committee.
== rubric
- Lists assets that aren't data, such as money, availability or trust
- Gives each risk a likelihood and an impact, separately
- Each answer is one of reduce, remove, transfer or accept, and says what will be done
- At least one risk has no clever attacker in it, or covers availability
- The order follows the ratings, not how dramatic the story sounds
@end

@ask
? Is there a formula for the right rating?
No. Larger organisations use longer scales, and the numbers are still estimates. What matters is that two people can look at your rating and argue about the reason behind it.
? Do I need permission to look for flaws like these?
Yes. Test only systems you own or have written permission to test, even when your intentions are good. Everything in this course runs in your own preview.
? Where do I write the list?
Somewhere the team reads and updates, such as a file in the repository or the issue tracker. A list nobody opens again stops being true within weeks.
@end

@card What are the three properties an asset can lose? :: Confidentiality (wrong people read), integrity (wrong people change) and availability (it doesn't work when needed).
@card What are the four answers to a risk? :: Reduce, remove, transfer, or accept in writing with a named owner.
@card What does it mean to fail closed? :: When a check can't run, the answer is no.
