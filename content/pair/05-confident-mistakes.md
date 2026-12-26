---
title: Right looking, wrong
goal: Catch invented and outdated things before they ship.
min: 18
v: 2
needs: pair/give-it-a-check
---
An assistant gives you a line and says it "sorts the scores from lowest to highest". The scores are 9, 30, 4 and 100. The line is real code and uses a real function.

@pic What came out
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="40" width="90" height="44" rx="8"/>
  <text class="big" x="55" y="69">100</text>
  <rect class="box" x="130" y="40" width="90" height="44" rx="8"/>
  <text class="big" x="175" y="69">30</text>
  <rect class="box" x="250" y="40" width="90" height="44" rx="8"/>
  <text class="big" x="295" y="69">4</text>
  <rect class="box" x="370" y="40" width="80" height="44" rx="8"/>
  <text class="big" x="410" y="69">9</text>
  <text class="soft" x="230" y="20">the result</text>
</svg>
== alt
The scores came out as 100, 30, 4, 9.
@end

@quiz What's the likeliest cause?
+ The scores were compared as text, where "1" comes before "3" | Right. It happens in JavaScript when `sort` isn't told how to compare. With scores of 5, 2 and 8 the result would even look right.
- The computer ran out of room for big numbers | 100 is tiny.
- The scores were sorted from highest to lowest | Then 9 would come before 4, and 100, 30, 9, 4 would be the order.
@end

The parts that make code **look** right are the parts a language model is best at.

@rule Six kinds of confident mistake
| Kind | Example | What gives it away |
|---|---|---|
| an invented function, option or flag | `prices.last()` | running it, or the docs |
| an invented package name | installing something that isn't there | the package registry |
| an old way, gone or discouraged in your version | `ReactDOM.render`, removed in React 19 | the docs for your version |
| subtle logic | off by one, an error swallowed | a test on the edge |
| a plausible, false explanation | "it's slow because the list isn't sorted" | measuring |
| a claim of having done something | "I ran the tests" | the tool's output |

A **flag** is an option typed after a command, such as `--force`. A **package** is code someone published for others to install, and a **registry** is the site it's installed from.
@end

## Run it before you believe it

@walk text Chasing down prices.last()
== step
| prices = 3, 8, 5
| code = prices.last()
You asked for the last price. The line reads like good English, and some languages do have it. This one is JavaScript.
== step
| ask: What happens when this runs in JavaScript? :: an error, because its lists have no "last" | it prints 5 | it prints nothing
Run it before you believe it. That costs seconds.
== step
| output = prices.last is not a function
The name doesn't exist. The message says so.
== step
| looked up = the list documentation
The documentation says what a list can do. There's no `last`. There is `at`, which counts from the end when given a negative number.
== step
| code = prices.at(-1)
| output = 5
You know it from two places now: the docs and the run.
@end

@rule Checks, cheapest first
1. **Run it**, with an input that could break it.
2. Open the **official documentation for the version you have**.
3. Before installing a package, read its **registry page**.
4. Write a **second small test** with a different kind of input.
5. Ask for a **source**, then open it and see that it says what was claimed. Links can be invented too.
@end

@sort What settles each claim?
== buckets
Run it
Read the docs for your version
Read the registry page
== items
1 "This pattern matches all your order codes." | Try real codes, and some that should be refused.
2 "In the version you use, the option is called `timeoutMs`." | The documentation for that version lists the option names. An ignored option may show no error when run.
3 "Install `tidy-dates`, it's the usual choice." | Whether it exists, and who publishes it, is on its page.
1 "This function copes with an empty list." | Call it with an empty list.
2 "That method is deprecated, meaning still there but due to be removed." | Running it works today either way. The docs say what's planned.
3 "That package is still maintained." | Release history and owner are on the page.
1 "I ran the tests and they pass." | Run them, or read the real output.
== why
Pick the cheapest check that could prove the claim wrong. Running code shows what it does today. It can't tell you what's planned, or who's behind a package.
@end

## The quiet ones

An invented function is the friendly case, because it fails loudly. An error that's caught and ignored doesn't fail at all.

@spot text A shop's generated code sends an order to the server. The part under "on any failure" runs when something above it fails. Customers are told their order was saved when it wasn't. Which line does that?
== code
save_order(order):
  try:
    reply = send order to the server
    if the reply is a refusal: fail  ~~ this correctly treats a refusal as a failure
    answer "saved"  ~~ right here: we only get this far if the server accepted it
  on any failure:
    answer "saved"  <!--!!-->
== why
Every failure lands there, including the one the code raises on purpose, and it reports success. It looks like tidy error handling. Whenever you see failures being caught, ask what the caller is told.
@end

@inspect Four quiet bugs
The job: add up each customer's amounts, which arrive as text such as "12.50". Refunded orders don't count. Bad amounts must raise an error. Give the top names, biggest total first. Click each line that breaks a rule.
== html
<div class="code">
<div>top_customers(orders, n):</div>
<div>  totals = empty</div>
<div class="skip">  for each order except the first:</div>
<div class="word">    if status is "refund": skip it</div>
<div>    try:</div>
<div>      amount = number from the text</div>
<div class="hide">    if that fails: skip the order</div>
<div>    add amount to totals[name]</div>
<div class="way">  sort names by total, smallest first</div>
<div>  answer the first n names</div>
</div>
== css
:host { font: 14px/1.8 ui-monospace, monospace; color: #1f2933; }
.code { padding: 12px; white-space: pre-wrap; }
== issues
.skip :: The first order is lost | "Except the first" drops a real order. Nothing in the job asks for that.
.word :: The status is one word off | Refunded orders are marked "refunded", so checking for "refund" lets every one through.
.hide :: Bad data disappears | The job says a bad amount must raise an error. Skipping it gives a wrong total that nobody hears about.
.way :: The order is backwards | Biggest first was asked for, so the first names here are the smallest customers.
== why
None of the four raises an error. One small test per rule finds them all in less time than careful staring.
@end

## Packages that aren't there

An assistant can suggest installing a package that was never published. Worse, someone can notice a name it tends to invent, publish a package under it and put hostile code inside. This is called **slopsquatting**.

Installing can run code. An npm package may carry an install script, and npm 11 and older run it right after download unless told not to. npm 12 waits for you to allow it. So read the registry page **before** you install.

@inspect Which signs would stop you?
An assistant suggested `linkname-fast-utils` for turning titles into web addresses. A search also turns up `linkname`. Both are made up for this exercise. Click each warning sign.
== html
<div class="cards">
  <section class="card">
    <h3>linkname</h3>
    <p class="a-desc">Turn any title into a web address.</p>
    <p>First published 6 years ago</p>
    <p>Weekly downloads: 2,100,000</p>
    <p>Source: a repository with 40 contributors</p>
    <p>Publishers: 3 long-standing accounts</p>
    <p>Install scripts: none</p>
  </section>
  <section class="card">
    <h3>linkname-fast-utils</h3>
    <p class="b-desc">Turn any title into a web address.</p>
    <p class="b-age">First published 9 days ago</p>
    <p class="b-dl">Weekly downloads: 37</p>
    <p class="b-repo">Source: none listed</p>
    <p class="b-owner">Publisher: account created 10 days ago</p>
    <p class="b-script">Install scripts: postinstall</p>
  </section>
</div>
== css
:host { font: 14px/1.5 system-ui; color: #1f2933; }
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { border: 1px solid #ccd4dd; border-radius: 8px; padding: 12px; }
h3 { margin: 0 0 6px; font-size: 16px; }
p { margin: 4px 0; }
== issues
.b-age :: Nine days old | Nobody has had time to look at it. New honest packages exist, so weigh it with the rest.
.b-dl :: Hardly anyone uses it | A well known job like this usually has a well used library.
.b-repo :: No source to read | You can't see what you'd be running, or who else has.
.b-owner :: A brand new publisher | There's no history to trust.
.b-script :: Code that runs on install | Making web addresses needs no setup step.
== why
One sign alone proves little. Together they say: don't install this. A matching description is the cheapest thing on the page to fake.
@end

@why Why names get invented
A package name follows patterns: a task, a dash, a word like `utils`. A model can produce a likely name whether or not anyone published it.

A study published in 2025 generated 576,000 code samples with 16 models. About 5% of the packages the commercial models recommended didn't exist, and about 22% for the open ones. Asked the same thing ten times, 43% of the invented names came back every time, which is what makes registering them worth an attacker's effort.
@end

## Things that aren't checks

@flow Asking again
== between You | Assistant
== steps
1 > 2 are you sure?
2 > 1 sorry, here's the corrected version
1 . still hasn't run anything
@end

"Are you sure?" isn't on the list of checks. It gets you more text from the same place.

@quiz Which of these count as checks? Choose all that do.
- A second assistant agrees with the first | They may have learned from similar text and share the mistake.
+ Calling the function with an input at the edge of the rule | Right. The result doesn't depend on anyone's opinion.
- The code builds without errors | That shows the pieces fit together, not that the answer is right.
+ Reading the documented default for your version | Right. That's the source that defines it.
- It apologised and sent a corrected version | The correction is new text, with the same need for a check as the first.
@end

@open An assistant says: "Set `retry: true` on the upload, and it will try again if the network drops." You haven't used this library. Write how you'd find out whether that's true.
== model
1. Find which version of the library the project uses.
2. Open that version's documentation and look for the option and its default.
3. Run an upload, cut the network partway, bring it back and watch what happens.
4. Run it once more with the option removed. If nothing differs, the option may be ignored.
== rubric
- Looks at the documentation for the version in use
- Makes the failure happen on purpose and watches
- Compares with and without, so an ignored option can't look like it works
- Doesn't count asking the assistant again as a check
@end

@ask
? Do I need to check every line it writes?
No. Spend effort where a mistake costs most and where the model is weak: money, permissions, deleting things, new packages, unfamiliar libraries. Run everything.
? Can a tool check package names for me?
You can have each change checked for new dependencies, and some security tools flag suspicious ones. A person should still decide to add one.
? Are invented things rarer in popular languages?
Invented function names tend to be rarer where there's lots of example code. The 2025 study still found plenty of invented package names for both Python and JavaScript.
@end

@card What is slopsquatting? :: Publishing a hostile package under a name that assistants tend to invent.
@card What do you look at before installing a suggested package? :: Its registry page: age, publisher, source code, downloads and install scripts.
@card Why isn't "are you sure?" a check? :: It produces more text from the same source. A check is something outside the model, such as a run or the docs.
