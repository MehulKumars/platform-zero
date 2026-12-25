---
title: Risk before rules
goal: Rank what could go wrong by what it would cost.
min: 24
---
Toolshed is a neighbourhood tool library. Members borrow drills and ladders, pay a deposit, and get it back when the tool returns. You'll look after it for this whole course, and on your first morning three problems are waiting.

@quiz You have time to fix one of these today. Which one?
- The footer shows the wrong year | It looks careless, but nobody loses money, privacy or access to anything.
+ Any signed-in member can open the list of all members with their home addresses | Strangers learning where people live can't be taken back, and it takes no skill to do.
- A clever attacker who controlled a member's home router could, on a lucky day, see which tool page they opened | It's possible on paper. It needs a lot of work and luck, and the person learns very little.
@end

You probably chose without any theory. You weighed how likely each thing was against how much harm it would do. Security work is that same judgement, made carefully and written down, because there's always more that could be fixed than time to fix it.

## What you're protecting

An **asset** is anything worth protecting. Some assets are data, such as accounts, addresses and records of deposits. Others aren't: the money itself, the service being open on Saturday morning, and members' trust that the library treats them properly.

An asset can be harmed in three ways, and it helps to ask about each one separately.

@rule Three properties an asset can lose
| Property | It means | Lost when, at Toolshed |
|---|---|---|
| Confidentiality | only the right people can **read** it | a member reads another member's address |
| Integrity | only the right people can **change** it | a member marks their own unreturned drill as returned |
| Availability | it **works** when it's needed | the site is down when the Saturday queue arrives |
@end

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
Two of these had no attacker at all. Harm is harm whoever causes it, and the same defences often cover mistakes and attacks.
@end

## Weakness, threat and risk

These three words get mixed up, and keeping them apart makes the rest of the course clearer.

- A **weakness** is a flaw: the member list has no permission check.
- A **threat** is who or what could use the flaw: a member who is angry with a neighbour.
- A **risk** is how likely that is to happen, combined with how bad it would be.

You can't usually count either half precisely, so rate each one **low**, **medium** or **high**. Likelihood goes up when a flaw can be found without effort, needs no special access and has someone who'd want to use it. Impact goes up with the number of people hurt, how badly, and whether it can be undone.

@sort High risk or low risk for Toolshed?
== buckets
High
Low
== items
1 The password reset page lets anyone set a new password for any email address | Anyone can find it, and it hands over whole accounts.
1 The list of members and addresses has no permission check | Any member can stumble on it, and addresses can't be taken back.
1 A member can type any amount into the refund form and the server pays it | Real money, and someone will try a bigger number sooner or later.
2 A visitor can find out which version of the web server you run | It helps an attacker a little. By itself it loses nothing.
2 The opening hours page could be changed by someone who breaks into the building and uses the desk computer while it's unlocked | It needs a break-in, and the harm is wrong opening hours.
2 A member can see how many hammers the library owns | Nobody is harmed by that being known.
== why
High risks are likely **and** harmful. Where one half is tiny, as with the hammers, the other half can't make much of it.
@end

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

Once you've ranked the risks, each one gets an answer. There are four.

| Answer | What you do | Toolshed example |
|---|---|---|
| Reduce | make it less likely or less harmful | add the missing permission check |
| Remove | stop doing the risky thing | stop collecting the data, drop the feature |
| Transfer | let someone better placed carry part of it | a payment company takes card numbers, so you never hold them |
| Accept | live with it, **written down**, with a named owner | the server version stays visible until the next upgrade, Priya decides |

Transfer doesn't make your part disappear. The payment company protects the card numbers, and you're still responsible for who can press **Refund**. Accept isn't the same as ignoring, because someone has looked, decided and signed their name.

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

## Habits used all course

Some rules apply before you've ranked anything, because they make unknown flaws less harmful.

- **Least privilege.** Give each person and program only the access its job needs. The page that shows tools connects with a database account that can't delete members.
- **Deny by default.** Refuse unless a rule says yes. A new kind of user gets nothing until someone decides otherwise.
- **Fail closed.** When a check can't run, the answer is no.
- **Several layers.** Don't let one mistake be enough. Check permission, and also keep logs and backups.
- **Keep it small.** A feature you didn't build and a package you didn't install can't have holes.
- **The server never trusts the client.** The client is the browser or app that sends requests, and its owner can change anything it sends.
- **Don't rely on the design being secret.** Assume people can learn how your system works, and keep only keys and passwords secret.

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
The starter and the common near miss both list who is refused and let the rest through. The day someone adds a `delivery` role, it walks straight in. When you list who is allowed, a forgotten case fails safely.
@end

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

## Three comforting beliefs

@quiz Members of the Toolshed committee say these things. Which are **wrong**? Choose all that are.
+ "We're a tiny library. Nobody would bother attacking us." | Wrong. Much abuse is automatic: programs try one address after another for known flaws and reused passwords, and they don't care how small you are.
+ "The site uses HTTPS, so it's secure." | Wrong. HTTPS protects data while it travels between browser and server. A missing permission check works perfectly well over HTTPS.
+ "Let's build it all first and do a security pass before launch." | Wrong. By then the choices about what to store and who may do what are built into every page, and changing them is expensive.
- "We can't fix everything, so we'll write down what we're leaving and who decided." | This is sound. It's the accept answer, done properly.
@end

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
