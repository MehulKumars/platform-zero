---
title: Picking tools you'll live with
goal: Judge a new tool by what it costs for years, and try it before you commit.
min: 20
v: 2
needs: ship/architecture
---
Three of you run an online shop for a bicycle repair co-op. In one week, two proposals arrive.

@flow Monday and Wednesday
== between Priya | You | Tom
== steps
1 > 2 Let's replace our state library. The new one is so much nicer.
3 > 2 Let's add a second database, for the parts catalogue.
== note
A state library is a package that holds data many screens share, such as what's in the basket.
@end

@quiz Both have a demo that works. What should each of them be able to tell you first?
- How popular the new tool has become this year | Popularity helps you find answers later. It doesn't say you need it.
+ Which problem we have today that it solves | Right. Without a named problem there's nothing to compare the cost against.
- How fast it is in the maker's own measurements | You don't yet know that speed is what's wrong.

@end

## The price arrives later

Adding a package takes a minute. Then you update it, learn its errors, teach the next person, and fix it at night. That goes on for as long as it stays.

@pic A small start and a long tail
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="30" width="70" height="50" rx="8"/>
  <text x="45" y="60">add it</text>
  <rect class="mark" x="90" y="30" width="85" height="50" rx="8"/>
  <text x="132" y="60">update</text>
  <rect class="mark" x="185" y="30" width="80" height="50" rx="8"/>
  <text x="225" y="60">teach</text>
  <rect class="mark" x="275" y="30" width="80" height="50" rx="8"/>
  <text x="315" y="60">debug</text>
  <rect class="mark" x="365" y="30" width="85" height="50" rx="8"/>
  <text x="407" y="60">replace</text>
  <path d="M10 110h440"/>
  <text class="soft start" x="10" y="140">first day</text>
  <text class="soft end" x="450" y="140">years later</text>
</svg>
== alt
A time line. Adding the tool is one small block at the start. Updating, teaching, debugging and replacing it follow over years.
@end

A second database costs more than a second package. It needs its own backups, its own updates and someone who can repair it. So spend new things sparingly. Pick the one that matters to your product, and keep the rest familiar.

### Make it or take it

The same sum applies to writing your own. The choice is called **build or buy**, though "buy" includes free packages and services you rent.

@word build or buy :: Whether to write a thing yourself or use one that somebody else looks after.

Build what makes your product yours. Take what thousands of others need in the same way, especially where a mistake is dangerous.

@sort Build it yourself, or use an existing one?
== buckets
Build
Use an existing one
== items
2 Storing card details and charging cards | Mistakes cost money and trust, and specialists do this all day.
1 The co-op's rule for which mechanic gets which repair | Nobody else has your rule. It's the point of your app.
2 Checking a password at sign-in | Security code that others have tested and attacked.
1 The page where a member sees their bike's repair history | Your data, your words, your screens.
2 Turning a time into each visitor's time zone | Full of odd cases that others have already met.
== why
Ask who else has this exact need. "Everyone" means somebody already maintains a good answer.
@end

## Try it with a question

"Let's try it and see" ends with a half-moved app and two people who like what they liked before. A useful trial has one question, a time limit and a rule for the answer, all written **before** you start.

@rule A two-day trial
| Line | Example |
|---|---|
| **Question** | Can staff search 8,000 parts by any field in under 1 second? |
| **Time** | two days, then stop |
| **Yes means** | under 1 second on a copy of the real list, and one of us can explain how |
| **No means** | anything else |
| **Afterwards** | the trial code is deleted |
@end

The odd part is the last line. Trial code is written to learn something quickly. It has no tests and skips the hard cases, so you build the real thing fresh.

@open Priya says the new state library will make the basket "cleaner". Write a two-day trial for it: question, time, what yes means and what happens to the code.
== model
**Question:** if we move only the basket screen, how many lines go, and does the saved basket survive a reload as it does today?

**Time:** two days, on a branch (a separate copy of the code).

**Yes means:** the basket behaves the same, the code is clearly shorter, and Tom can change it after reading it once. Then we plan the move of everything, with its cost. Otherwise we stay.

**The code:** thrown away either way.
== rubric
- The question can come out as no
- Something is measured or checked, not only felt
- Has a time limit
- Includes somebody other than the person who proposed it
- Says what happens to the trial code
@end

## Read the project's health

A package is a relationship with the people who look after it, its **maintainers**. Spend ten minutes on the project's page before you depend on it.

@word ~maintainer, maintainers :: A person who looks after a project: fixes bugs, reviews changes and publishes new versions.
@word ~licence, license :: The text that says what you're allowed to do with somebody else's code.

The Open Source Security Foundation, a group that works on the safety of shared code, suggests looking for recent commits and a release within the last year, more than one maintainer, and a clear licence. A version starting with 0 is a sign it may still change under you.

@inspect Which of these should worry you?
The page of a package Priya found, seen in December 2026. Click each warning sign.
== html
<main>
  <h3>snap-basket</h3>
  <p class="stars">4,100 stars</p>
  <p class="ver">Version 0.4.0</p>
  <p class="rel">Last release: March 2024</p>
  <p class="who">Maintainers: 1</p>
  <p class="lic">Licence: none stated</p>
  <p class="docs">Docs: guide and examples</p>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 16px; max-width: 20rem; display: grid; gap: 6px; }
h3 { margin: 0; font-size: 18px; }
p { margin: 0; padding: 8px 12px; border: 1px solid #ccd4dd; border-radius: 8px; }
== issues
.ver :: Still at version 0 | The makers haven't promised to keep things as they are. An update may break your code.
.rel :: No release for over two years | Bugs and security holes may be sitting there unfixed. Check the recent commits too.
.who :: One person | If they stop, the project stops. Many good projects are like this, so weigh it with the rest.
.lic :: No licence | Without one you have no clear permission to use the code at all. This one alone rules it out.
== why
A big number beside the name shows that people noticed the package once. It doesn't say that anyone looks after it now.
@end

## Leave a way out

**Exit cost** is the work of getting off a tool later. It's high when the tool's names and shapes are spread across your whole code, and when your data can't leave it.

@word exit cost :: The work of getting off a tool once you depend on it.

@pic One door to the outside service
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="10" width="120" height="44" rx="8"/>
  <text x="70" y="38">checkout</text>
  <rect class="box" x="10" y="68" width="120" height="44" rx="8"/>
  <text x="70" y="96">repairs</text>
  <rect class="box" x="10" y="126" width="120" height="44" rx="8"/>
  <text x="70" y="154">accounts</text>
  <rect class="main" x="180" y="62" width="110" height="56" rx="8"/>
  <text x="235" y="95">mail.js</text>
  <rect class="box" x="340" y="62" width="110" height="56" rx="8"/>
  <text x="395" y="95">mail firm</text>
  <path d="M130 32l50 45M130 90h50M130 148l50-45M290 90h50"/>
</svg>
== alt
Checkout, repairs and accounts all call one file, mail.js. Only that file talks to the outside mail company.
@end

One file talks to the outside service, and the rest of your code talks to that file. Changing firms then means changing one file. Do this for services likely to change, not for every package, because each wrapper is also code to keep.

@code js Keep the mail firm behind one function
The firm's package wants `send({ to, subject, text })`, where `to` is a list. It answers `{ status: "queued" }` when it accepted the mail, and throws when its service is down.

Write `sendReceipt(mailFirm, order)`. An order looks like `{ id: 7, email: "ama@example.org", total: 40 }`. Send to that address, with the subject `Receipt 7` and the text `Total: 40`. Return `true` if the mail was queued, and `false` for any other answer or an error.
== starter
function sendReceipt(mailFirm, order) {
  return mailFirm.send(order);
}
== solution
function sendReceipt(mailFirm, order) {
  try {
    const answer = mailFirm.send({
      to: [order.email],
      subject: "Receipt " + order.id,
      text: "Total: " + order.total,
    });
    return answer.status === "queued";
  } catch {
    return false;
  }
}
== tests
const order = { id: 7, email: "ama@example.org", total: 40 };
let got;
const good = { send: (m) => { got = m; return { status: "queued" }; } };
check("a queued mail is true", sendReceipt(good, order), true);
check("the firm gets the shape it wants", got, { to: ["ama@example.org"], subject: "Receipt 7", text: "Total: 40" });
check("a rejected mail is false", sendReceipt({ send: () => ({ status: "rejected" }) }, order), false);
check("an error from the firm is false", sendReceipt({ send: () => { throw new Error("down"); } }, order), false);
== wrong
function sendReceipt(mailFirm, order) {
  const answer = mailFirm.send({ to: [order.email], subject: "Receipt " + order.id, text: "Total: " + order.total });
  return answer.status === "queued";
}
== wrong
function sendReceipt(mailFirm, order) {
  try {
    return mailFirm.send({ to: [order.email], subject: "Receipt " + order.id, text: "Total: " + order.total });
  } catch {
    return false;
  }
}
== hint
Build the message from the order, then look at `status` in the answer. The rest of the app should only ever see `true` or `false`.
== hint
Put the call inside `try`, and return `false` from `catch`.
== why
The firm's words, `queued` and `to` as a list, now appear in one function. The checkout only knows "sent or not".
@end

## Answer your colleague

Saying no to a tool can sound like saying no to the person. Keep them on the problem, where the two of you can agree.

@chat Tom and the second database
The catalogue has 8,000 parts, and each kind has different details. Tom wants a second database for it.
== goal
4
== script
[a] Tom: A tyre has a width, a chain has a link count. Our tables can't cope with that. We need a document database.
> We're not adding another database. -> shut (-2) You may be right, and he's learned that ideas aren't welcome.
> The differing details are a real problem. What can't you do today? -> today (2) You accept the problem before judging the answer.
> Sure, if you look after it. -> yes (-3) At three in the morning, it's everyone's.
[today] Tom: Adding a new kind of part means a new column, and a change to the live database.
> Our database can hold a free-form field as JSON. Could we try that for two days, with your tyre and chain searches? -> trial (3) You offer a cheaper answer to the same problem, and a way to test it.
> That's not such a big job. Just add the columns. -> shut (-1) It's his time you're calling small.
[trial] Tom: And if the searches are too slow?
> Then we've learned it in two days, and your idea goes on the table with a plan for backups and who's on call. -> done (2) The trial can really go either way.
> They won't be. -> sure (-1) Then why run a trial?
[shut] Tom: Fine. Forget it.
END The awkward column changes go on, and he stops proposing things.
[yes] Tom: Great, I'll set it up tonight.
END Two databases, two sets of backups, and one of them only Tom understands.
[sure] Tom: So the trial is only for show.
END He expects the answer to be fixed, and won't try hard.
[done] Tom: Deal. I'll write down the two searches and the time limit.
END One question, two days, and both of you will accept the answer.
== debrief
Agree on the problem first. Try what you already run before adding something new.
@end

@ask
? Aren't you just against new things?
No. Teams that never try anything get stuck with tools nobody supports. Try new things one at a time, where you can afford to be wrong.
? "I want to learn it." Is that a bad reason?
It's an honest one. Give it a place where failure is cheap, such as an internal tool or a day of study. Don't hand it the orders.
? We already chose badly. Now what?
Work out what staying costs per month and what leaving costs once. Often you stop adding to it and move pieces as you touch them.
@end

@card What do you ask before a new tool is compared with anything? :: Which problem we have today that it solves.
@card What does a trial need before it starts? :: A question that can come out as no, a time limit, and what yes means.
@card What is a tool's exit cost? :: The work of getting off it later, high when its shapes and your data are tied up in it.
