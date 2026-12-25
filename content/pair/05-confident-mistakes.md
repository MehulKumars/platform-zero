---
title: Right looking, wrong
goal: Catch invented and outdated things before they ship.
min: 30
needs: pair/give-it-a-check
---
@predict js An assistant says this "sorts the scores from lowest to highest". What prints?
const scores = [9, 30, 4, 100];
scores.sort();
console.log(scores.join(" "));
== options
4 9 30 100
100 30 4 9
100 30 9 4
== output
100 30 4 9
== why
With nothing in the brackets, `sort` turns each item into text and compares the text. As text, `"100"` comes before `"30"` because `1` comes before `3`. The fix is to say how to compare numbers: `scores.sort((a, b) => a - b)`.
== step 1
| scores = [9, 30, 4, 100]
Four numbers.
== step 2
| compared as = "9", "30", "4", "100"
`sort` has no instructions, so it compares them as text, character by character.
== step 2
| scores = [100, 30, 4, 9]
`"100"` starts with `1`, then come `3`, `4` and `9`.
== step 3
| out: 100 30 4 9
No error appears. With scores such as 5, 2 and 8 the result would even be right.
@end

The line is real JavaScript, uses a real method and matches the sentence beside it. It's wrong for some inputs. That's the pattern to learn to see: the parts that make code **look** right are the parts a language model is best at.

@rule Six kinds of confident mistake
| Kind | Example | What gives it away |
|---|---|---|
| an invented function, option or flag | `prices.last()` | running it, or the docs |
| an invented package name | installing a library that isn't there | the package registry |
| an old way, gone or discouraged in your version | `ReactDOM.render`, removed in React 19 | the docs for your version |
| subtle logic | off by one, wrong default, an error swallowed | a test on the edge |
| a plausible, false explanation | "it's slow because the list isn't sorted" | measuring, or an experiment |
| a claim of having done something | "I ran the tests" | the tool output, or running it yourself |

A **flag** is an option typed after a command, such as `--force`. A **package** is code that someone published for others to install, and a **registry** is the site they install it from, such as npm or PyPI.
@end

## A method that reads well

@walk js Chasing down prices.last()
== code
const prices = [3, 8, 5];
try {
  console.log(prices.last());
} catch (error) {
  console.log(error.message);
}
console.log(prices.at(-1));
== step 1
| prices = [3, 8, 5]
You asked for the last price. The assistant wrote `prices.last()`, which reads like good English, and some other languages do have it.
== step 3
| ask: What happens on this line? :: an error, because arrays have no last method | it prints 5 | it prints undefined
Run it before you believe it. That costs seconds.
== step 5
| out: prices.last is not a function
The name doesn't exist on this array. The message says so exactly.
== step 7
| looked up = the array documentation
The documentation lists what an array can do. There's no `last`. There is `at`, which counts from the end when given a negative number.
== step 7
| out: 5
`at(-1)` is the last item. You know it from two places now: the docs and the run.
@end

An invented method is the friendly case, because it fails loudly. An error that's been caught and ignored doesn't fail at all.

@spot js A shop's generated function sends an order to the server. `catch` runs when anything inside `try` fails. Customers are told their order was saved when it wasn't. Which line does that?
== code
async function saveOrder(order) {
  try {
    const res = await fetch("/orders", { method: "POST", body: JSON.stringify(order) });
    if (!res.ok) throw new Error("save failed");  ~~ this correctly treats a refusal from the server as a failure
    return { saved: true };  ~~ right here: we only get this far if the server accepted it
  } catch (error) {
    return { saved: true };  //!!
  }
}
== why
Every failure lands in `catch`, including the one the code throws on purpose, and `catch` reports success. It looks like tidy error handling. Whenever you see `catch` or `except`, ask what the caller is told.
@end

@rule Checks, cheapest first
1. **Run it**, with an input that could break it.
2. Open the **official documentation for the version you have**. Your project's package file says which.
3. Before installing a package, read its **registry page**: how old it is, who publishes it, where its source code is, how many people download it.
4. Write a **second small test** with a different kind of input.
5. Ask for a **source**, then open it and see that it says what was claimed. Links can be invented too.

Asking "are you sure?" isn't on the list. It gets you more text from the same place.
@end

## Packages that don't exist

An assistant can suggest installing a package that was never published. The worse case is that someone notices the name it tends to invent, publishes a package with that name, and puts hostile code in it. This is called **slopsquatting**.

Installing can run code: an npm package may carry a `postinstall` script. npm 11 and older run it on your machine right after download, unless told not to. npm 12 waits for you to allow it. So the registry page has to be read **before** the install command.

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
.b-age :: Nine days old | Code that nobody has had time to look at. New honest packages exist, so weigh it with the rest.
.b-dl :: Hardly anyone uses it | A well known job like this usually has a well used library.
.b-repo :: No source to read | You can't see what you'd be running, or who else has.
.b-owner :: A brand new publisher | There's no history to trust.
.b-script :: Code that runs on install | Making web addresses needs no setup step. Allowed to run, it would do so before you'd used a single function.
== why
One sign alone proves little. Together they say: don't install this. A matching description is the cheapest thing on the page to fake.
@end

@why Why names get invented
A package name is text that follows patterns: a task, a dash, a word like `utils`. A model can produce a likely name whether or not anyone published it.

A study published in 2025 generated 576,000 code samples with 16 models. About 5% of the packages recommended by the commercial models didn't exist, and about 22% for the open ones. Asked the same thing ten times, 43% of the invented names came back every time, which is what makes registering them worth an attacker's effort. Current models differ from those tested, so check the name, whatever the rate is now.
@end

@sort What settles each claim?
== buckets
Run it
Read the docs for your version
Read the registry page
== items
1 "This pattern matches all your order codes." | Try real codes, and some that should be refused.
2 "In the version you use, the option is called `timeoutMs`." | The documentation for that version lists the option names. An ignored option may not show any error when run.
3 "Install `tidy-dates`, it's the usual choice." | Whether it exists, and who publishes it, is on its page. Look before installing.
1 "This function copes with an empty list." | Call it with an empty list.
2 "That method is deprecated, meaning still there but due to be removed." | Running it works today either way. The docs say what's planned.
3 "That package is still maintained." | Release history and owner are on the page and its repository.
1 "I ran the tests and they pass." | Run them, or read the real output.
== why
Pick the cheapest check that could prove the claim wrong. Running code settles what it does today. It can't tell you what's planned, or who's behind a package.
@end

@quiz Which of these count as checks? Choose all that do.
- A second assistant agrees with the first | They may have learned from similar text and share the mistake. A second opinion can point you to something to check.
+ Calling the function with an input at the edge of the rule | Right. The result doesn't depend on anyone's opinion.
- The code compiles | That shows the names and types fit together, not that the answer is right.
+ Reading the documented default for your version | Right. That's the source that defines it.
- It apologised and sent a corrected version | The correction is new text, with the same need for a check as the first.

@end

@code py Four quiet bugs
This runs without any error and is wrong in four ways. The rules:

- Add up each customer's amounts. Amounts arrive as text such as `"12.50"`.
- Orders with status `"refunded"` don't count.
- An amount that isn't a number is bad data: let a `ValueError` happen, don't skip it.
- Return up to `n` names, **biggest total first**.
== starter
def top_customers(orders, n=3):
    totals = {}
    for order in orders[1:]:
        if order["status"] == "refund":
            continue
        try:
            amount = float(order["amount"])
        except ValueError:
            continue
        name = order["name"]
        totals[name] = totals.get(name, 0) + amount
    return sorted(totals, key=totals.get)[:n]
== solution
def top_customers(orders, n=3):
    totals = {}
    for order in orders:
        if order["status"] == "refunded":
            continue
        amount = float(order["amount"])
        name = order["name"]
        totals[name] = totals.get(name, 0) + amount
    return sorted(totals, key=totals.get, reverse=True)[:n]
== tests
def order(name, amount, status="paid"):
    return {"name": name, "amount": amount, "status": status}

def refused(orders):
    try:
        top_customers(orders)
    except ValueError:
        return True
    return False

check("the first order counts", top_customers([order("Ana", "5")]), ["Ana"])
check("biggest total first", top_customers([order("Ana", "5"), order("Bo", "20"), order("Cy", "9")]), ["Bo", "Cy", "Ana"])
check("amounts add up per customer", top_customers([order("Ana", "6.50"), order("Bo", "10"), order("Ana", "6.50")]), ["Ana", "Bo"])
check("refunded orders don't count", top_customers([order("Ana", "1"), order("Bo", "50", "refunded"), order("Cy", "2")]), ["Cy", "Ana"])
check("bad data isn't skipped", refused([order("Ana", "5"), order("Bo", "ten")]), True)
check("only n names", top_customers([order("Ana", "3"), order("Bo", "2"), order("Cy", "1")], 2), ["Ana", "Bo"])
== wrong
def top_customers(orders, n=3):
    totals = {}
    for order in orders:
        if order["status"] == "refunded":
            continue
        try:
            amount = float(order["amount"])
        except ValueError:
            continue
        totals[order["name"]] = totals.get(order["name"], 0) + amount
    return sorted(totals, key=totals.get, reverse=True)[:n]
== wrong
def top_customers(orders, n=3):
    totals = {}
    for order in orders:
        if order["status"] == "refund":
            continue
        totals[order["name"]] = totals.get(order["name"], 0) + float(order["amount"])
    return sorted(totals, key=totals.get, reverse=True)[:n]
== hint
Read each line against one rule. Which orders does the loop visit? Which status does it compare with?
== hint
What happens to `"ten"` at the moment? The rule says the error should reach the caller.
== hint
`sorted` goes from small to large unless you pass `reverse=True`.
== why
None of the four raises an error: a skipped first item, a status that's one word off, bad data silently dropped and a list in the wrong order. Small tests, one per rule, find all of them in less time than careful staring.
@end

@ask
? Do I need to check every line it writes?
No. Spend effort where a mistake costs most and where the model is weak: money, permissions, deleting things, new packages, unfamiliar libraries. Run everything.
? Can a tool check package names for me?
You can have CI look up new dependencies, and some security tools flag suspicious ones. They help. A person should still decide to add a dependency.
? Are invented things rarer in popular languages?
Invented method names tend to be rarer where there's lots of example code. The 2025 study still found plenty of invented package names for both Python and JavaScript.
@end

@card What is slopsquatting? :: Publishing a hostile package under a name that assistants tend to invent.
@card What do you look at before installing a suggested package? :: Its registry page: age, publisher, source code, downloads and install scripts.
@card Why isn't "are you sure?" a check? :: It produces more text from the same source. A check is something outside the model, such as a run or the docs.
