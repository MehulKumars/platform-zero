---
title: From one vague line to a release
goal: Take a vague request all the way to a release and its review.
min: 45
v: 2
capstone: yes
---
Hana owns a plant nursery that takes orders online. The spring fair, her busiest day, is four weeks away. You lead the work. Leo, a junior developer, works with you.

Her whole request is one line in a message.

@pic The request, as it arrived
<svg viewBox="0 0 460 110">
  <rect class="mark" x="10" y="10" width="440" height="90" rx="16"/>
  <text x="230" y="48">"Customers say checkout is confusing.</text>
  <text x="230" y="76">Can we fix it by the fair?"</text>
</svg>
== alt
Hana's message: customers say checkout is confusing, can we fix it by the fair?
@end

@quiz What do you know after reading that?
- The checkout needs a new design | She didn't say design. She said what customers say.
+ There's a date, a complaint and not much else | Right. What confuses them, and what fixed means, are still unknown.
- Customers can't pay | Nothing says so. That would be a much more urgent message.
@end

You'll take it through six steps. At each one, decide before you read on.

@pic The road to the fair
<svg viewBox="0 0 460 160">
  <rect class="main" x="10" y="10" width="140" height="56" rx="8"/>
  <text x="80" y="43">1 ask</text>
  <rect class="box" x="160" y="10" width="140" height="56" rx="8"/>
  <text x="230" y="43">2 plan</text>
  <rect class="box" x="310" y="10" width="140" height="56" rx="8"/>
  <text x="380" y="43">3 choose</text>
  <rect class="box" x="310" y="94" width="140" height="56" rx="8"/>
  <text x="380" y="127">4 change</text>
  <rect class="box" x="160" y="94" width="140" height="56" rx="8"/>
  <text x="230" y="127">5 fair day</text>
  <rect class="box" x="10" y="94" width="140" height="56" rx="8"/>
  <text x="80" y="127">6 review</text>
  <path d="M150 38h10M300 38h10M380 66v28M310 122h-10M160 122h-10"/>
</svg>
== alt
Six boxes in order: ask, plan, choose, change, fair day and review.
@end

## Ask before you plan

"Confusing" could mean ten things, and "fix it" has no edges. You have twenty minutes with Hana. Spend them on what happens to customers, not on screens you'd like to build.

@chat Twenty minutes with Hana
Leave knowing what hurts, what the date is for and what "done" means.
== goal
7
== script
[a] Hana: So, can you do it? New checkout, nice and modern.
> "Sure. What colours would you like?" -> looks (-2) You've agreed to a redesign that nobody has shown to be the problem.
> "What have customers said? Could we read the messages together?" -> msgs (3) Real words from real people, before any idea of a fix.
> "Four weeks is very tight for a new checkout." -> tight (-1) Perhaps. You don't yet know what she needs.
[msgs] Hana: Mostly "why is it more at the end?" Some ask if they can collect at the fair.
> "What has to be true on fair day for you to be happy?" -> done (3) This gives you the edges of the work.
> "Great, I know exactly what to do." -> looks (-1) You have a lead, not a finish line.
[done] Hana: Nobody surprised by the price. And people can choose to collect at our stall.
> "So two things: the full price earlier, and collect at the fair. A nicer look can wait until after. Is that right?" -> agreed (3) Said back, with what's left out, and checked.
> "I'll add a new look too, if there's time." -> looks (-1) An open promise that will be remembered as a promise.
[looks] Hana: Lovely. I'll tell everyone there's a new checkout coming.
END The work is now "a new checkout", and the price surprise may still be in it.
[tight] Hana: Then what can you do?
END A fair question, and you can't answer it yet. Ask what customers are saying first.
[agreed] Hana: Yes. Those two. The rest after the fair.
END Two goals, one thing left out, and her own words for "done".
== debrief
Read what customers said, ask what done looks like, say it back with what you're leaving out.
@end

## A plan that can slip

You read the last month's messages together and count them. Then you list everything anybody has suggested.

@pic What the 20 messages were about
<svg viewBox="0 0 460 130">
  <text class="start" x="10" y="28">price went up at the end</text>
  <rect class="main" x="230" y="10" width="220" height="28" rx="6"/>
  <text x="340" y="29">12</text>
  <text class="start" x="10" y="70">can I collect?</text>
  <rect class="box" x="230" y="52" width="110" height="28" rx="6"/>
  <text x="285" y="71">6</text>
  <text class="start" x="10" y="112">looks old</text>
  <rect class="box" x="230" y="94" width="36" height="28" rx="6"/>
  <text x="248" y="113">2</text>
</svg>
== alt
Of 20 messages, 12 were about the price going up at the end, 6 asked about collecting and 2 said it looks old.
@end

@sort When does each piece happen?
== buckets
Week 1
Before the fair
After, or never
== items
1 Show the delivery fee and discount on the basket page | It answers most messages, and it can go live alone.
1 Try one test order with "collect at stall" through the payment company | You don't know whether a zero delivery fee is accepted. Find out while there's time to change the plan.
2 Add the "collect at the fair" choice | A goal she named, built once you know payment allows it.
3 A new visual design | Two messages, and she agreed it can wait.
3 Saved addresses for return visitors | Nobody asked for it, and it doesn't serve either goal.
2 A switch that turns the new checkout off | It's your way back if fair morning goes wrong.
== why
The most useful piece goes live first. The unknown piece is tried first, even though it's built later. That short try is a spike: you do it to learn an answer, and may throw the code away.
@end

@quiz The spike works. Hana asks, "When will it be ready?" Which answer is best?
- "Friday the 18th." | One date with no conditions becomes a promise, and you haven't built it yet.
- "When it's done." | Honest about nothing. She has a stall to organise.
+ "The price fix within a week. Collect in 2 to 3 weeks, if the payment setup stays as tested. I'll tell you every Friday where we are." | Right. A range, what it depends on, and when she'll hear.
- "Four weeks, to be safe." | It uses up all the room, so any slip lands on fair day.
@end

If it starts to slip, cut scope early and say so. The price fix is already live, which is why it went first.

## Choose, and write it down

The basket page must show the fee before the checkout does. Leo suggests copying the fee rules into the browser, so the page updates at once. The other way is to ask the server, which already has the rules.

@pic Where do the rules live?
<svg viewBox="0 0 460 170">
  <text x="115" y="22">copy to browser</text>
  <rect class="main" x="30" y="34" width="170" height="40" rx="8"/>
  <text x="115" y="59">browser: rules</text>
  <rect class="main" x="30" y="94" width="170" height="40" rx="8"/>
  <text x="115" y="119">server: rules</text>
  <text class="soft" x="115" y="160">two copies</text>
  <text x="345" y="22">ask the server</text>
  <rect class="box" x="260" y="34" width="170" height="40" rx="8"/>
  <text x="345" y="59">browser: shows</text>
  <rect class="main" x="260" y="94" width="170" height="40" rx="8"/>
  <text x="345" y="119">server: rules</text>
  <path d="M345 74v20"/>
  <text class="soft" x="345" y="160">one copy, a wait</text>
</svg>
== alt
Left, the fee rules exist both in the browser and on the server. Right, only the server has them and the browser asks.
@end

@open Write the decision record. Context, decision, what follows. About ten lines.
== model
**Context:** most complaints are that the price grows at the end. The basket page needs the same total as the charge. The fee rules live on the server. About four weeks.

**Decision:** we will have the basket page ask the server for the breakdown.

**Follows:** one set of rules, so the basket can't disagree with the charge. The page waits a moment after each change and needs a "working" state. We'll revisit if that wait is noticeable on the fair's weak signal.
== rubric
- Says what matters before naming the choice
- States the decision in one "we will" sentence
- Includes a cost of the chosen option
- Says when you'd look again
@end

## Change the old total safely

The server's `total` function has no tests, and every charge goes through it. It returns one number. The basket needs the parts.

Before you touch it, you've pinned what it charges for real orders from last month. One oddity showed up: free delivery is judged **before** the discount. Hana confirms that's how she wants it.

@code js Split the total into parts
Write `breakdown(order)`. It returns `{ items, delivery, discount, total }`, where `items + delivery - discount` equals `total`. `total` must be exactly what `total(order)` charges today. `discount` is what was really taken off.
== starter
function total(order) {
  let sum = 0;
  for (const line of order.lines) sum += line.price * line.qty;
  if (order.delivery === 'post') sum += sum >= 30 ? 0 : 5;
  if (order.code === 'FERN') sum -= 3;
  return Math.max(sum, 0);
}

function breakdown(order) {
  return { items: 0, delivery: 0, discount: 0, total: total(order) };
}
== solution
function breakdown(order) {
  let items = 0;
  for (const line of order.lines) items += line.price * line.qty;
  const delivery = order.delivery === 'post' && items < 30 ? 5 : 0;
  const discount = order.code === 'FERN' ? Math.min(3, items + delivery) : 0;
  return { items, delivery, discount, total: items + delivery - discount };
}

function total(order) {
  return breakdown(order).total;
}
== tests
const order = (price, qty, delivery, code) => ({ lines: [{ price, qty }], delivery, code });
check("a small posted order", breakdown(order(4, 2, "post")), { items: 8, delivery: 5, discount: 0, total: 13 });
check("post is free from 30", breakdown(order(10, 3, "post")), { items: 30, delivery: 0, discount: 0, total: 30 });
check("free delivery is judged before the discount", breakdown(order(10, 3, "post", "FERN")), { items: 30, delivery: 0, discount: 3, total: 27 });
check("collecting costs nothing", breakdown(order(4, 2, "collect")), { items: 8, delivery: 0, discount: 0, total: 8 });
check("never below zero, and the parts still add up", breakdown(order(2, 1, "collect", "FERN")), { items: 2, delivery: 0, discount: 2, total: 0 });
check("the old function still charges the same", total(order(4, 2, "post", "FERN")), 10);
== wrong
function total(order) {
  return breakdown(order).total;
}
function breakdown(order) {
  let items = 0;
  for (const line of order.lines) items += line.price * line.qty;
  const discount = order.code === 'FERN' ? Math.min(3, items) : 0;
  const delivery = order.delivery === 'post' && items - discount < 30 ? 5 : 0;
  return { items, delivery, discount, total: items - discount + delivery };
}
== wrong
function total(order) {
  return breakdown(order).total;
}
function breakdown(order) {
  let items = 0;
  for (const line of order.lines) items += line.price * line.qty;
  const delivery = order.delivery === 'post' && items < 30 ? 5 : 0;
  const discount = order.code === 'FERN' ? 3 : 0;
  return { items, delivery, discount, total: Math.max(items + delivery - discount, 0) };
}
== hint
Work out `items` first, then `delivery` from `items`, and only then the discount.
== hint
The discount can't be more than there is to pay: `Math.min(3, items + delivery)`.
== why
Now one function holds the rules, `total` uses it, and the basket and the charge can't drift apart.
@end

### Leo is quiet

Leo took "collect at the stall" on Monday. It's Wednesday, and he's said "nearly there" twice.

@quiz What do you do?
- Take it over, the fair is close | You may have to later. First find out what's in the way, which may take five minutes.
+ Ask him to show you what he tried, and help him find the next step | Right. You see where he is, and the work stays his.
- Wait until Friday's meeting | Two more days gone, on work the date depends on.
@end

## The morning of the fair

The new checkout went live last week, behind a switch. It's 09:15 on fair day. The stall is open and Hana is on the phone.

@flow The path an order takes
== between Customer | Shop server | Payment company
== steps
1 > 2 order, collect at stall
2 > 3 take this amount
3 > 2 accepted or refused
2 > 1 your order number
@end

@chat "People at the stall can't pay"
Lead it. Stop the harm first.
== goal
7
== script
[a] Hana: Three people say the site shows an error when they press Pay!
> "I'm on it. Can you take card or cash at the stall meanwhile? Next call in ten minutes." -> looked (3) Customers have a way to buy now, and Hana knows when she'll hear.
> "Let me read the code and call you back." -> code (-2) She has nothing to tell the queue.
[looked] Leo: Failures only happen on orders with a discount code and "collect". There are 6 since 08:50.
> "Turn the new checkout off." -> off (3) The quickest step you can undo. You built it for this.
> "Push a fix now, I think I see it." -> rush (-2) A guess, unreviewed, on your busiest morning.
[off] Leo: Off. I tried an order with the old checkout and it went through.
> "Good. Note the time and the 6 orders. Hana, people can order again online, without stall collection for now." -> end_good (3) Checked, recorded, and told, including what's lost.
> "Great, all fixed!" -> end_early (-1) The new checkout is still broken, and 6 people never completed an order.
[code] Hana: The queue's leaving!
END Orders were lost while you read. Give people a way to buy, then stop the harm.
[rush] Leo: Now every order fails.
END The switch was there the whole time.
[end_early] Hana: And the people who couldn't pay?
END Nobody had written them down.
[end_good] Hana: Fine. They can collect the old way, I'll write names on a list.
END Trading again within minutes. The cause can wait for a quiet hour.
== debrief
Give people another way, turn off what's new, check it yourself, write down who was hit and tell the owner what changed.
@end

## Look back

On Monday you find the cause. The spike tested "collect" but never "collect" with a discount code. With a code and no delivery fee, the new checkout sent the payment company lines that didn't add up to the amount, and it refused.

@pic What the tests covered
<svg viewBox="0 0 460 150">
  <text x="225" y="22">no code</text>
  <text x="375" y="22">with a code</text>
  <text class="start" x="10" y="63">post</text>
  <text class="start" x="10" y="119">collect</text>
  <rect class="good" x="160" y="34" width="130" height="48" rx="8"/>
  <text x="225" y="63">tried</text>
  <rect class="good" x="310" y="34" width="130" height="48" rx="8"/>
  <text x="375" y="63">tried</text>
  <rect class="good" x="160" y="90" width="130" height="48" rx="8"/>
  <text x="225" y="119">tried</text>
  <rect class="bad" x="310" y="90" width="130" height="48" rx="8"/>
  <text x="375" y="119">never</text>
</svg>
== alt
A grid of delivery choice against discount code. Three combinations were tried. Collect with a code never was.
@end

@open Write the review for Hana and Leo: what happened, why it could, what helped and two or three actions.
== model
**What happened:** on fair morning, orders that combined "collect" with a discount code failed to pay, from 08:50 until we switched the new checkout off at about 09:25. Six orders were affected. **Why it could:** we tried each choice alone, never that pair, and nothing alerted us, a customer did. **What helped:** the switch, and Hana taking payment at the stall. **Actions:** a test for every mix of delivery and code (Leo, Friday). An alert on failed payments (me, the 14th). Email the six with an apology (Hana, today).
== rubric
- Says what customers experienced, with times and a count
- Looks for causes in the process and names no culprit
- Records what worked
- Gives each action one owner and a date
- Hana could read it without asking what a word means
@end

@ask
? The fair had a failure. Was this a success?
Mostly. Both goals were met in the end, the harm was short and there was a way back. Say both things plainly: what worked and what didn't.
? How would I tell this in an interview?
One minute: the vague line, the question that changed the work, one choice and its cost, what broke, what you changed. Say "I" for what you did and name what others did.
@end

@card A vague request arrives. What comes before a plan? :: What happens to people now, what the date is for and what done means, said back.
@card Why try the unknown piece first? :: So a nasty answer arrives while the plan can still change.
@card What made the fair morning recoverable? :: A switch, another way to pay, and someone told at once.
