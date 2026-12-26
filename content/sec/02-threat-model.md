---
title: Drawing what can go wrong
goal: Draw a feature, mark where trust changes, and list its threats with STRIDE.
min: 20
v: 2
needs: sec/risk, api/express
---
Toolshed is adding online borrowing. A member picks a drill, pays a deposit through a payment company and collects it at their branch. Before anyone writes code, the team has an hour to ask what could go wrong.

The page sends this to the server:

```json
{ "toolId": 1, "memberId": 7, "deposit": 40 }
```

@quiz The member opens the browser's tools. Which of these values can they change before it's sent?
- Only `toolId`, since they pick the tool | They can change that one, and the others too.
- None, because your own JavaScript builds the request | Your code runs on their computer. They can edit it, or send a request without it.
+ All three | Right. Everything that leaves the browser is under its owner's control.
@end

"Think about security" isn't a plan for that hour. People find the one problem they already had in mind and stop. **Threat modelling** gives the hour an order.

@pic Four questions, in order
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="14" width="210" height="64" rx="10"/>
  <text x="115" y="42">1. What are we</text>
  <text x="115" y="64">working on?</text>
  <path d="M226 46h8"/>
  <path class="solid" d="M232 39l10 7-10 7z"/>
  <rect class="box" x="250" y="14" width="200" height="64" rx="10"/>
  <text x="350" y="42">2. What can</text>
  <text x="350" y="64">go wrong?</text>
  <path d="M350 82v20"/>
  <path class="solid" d="M343 100l7 10 7-10z"/>
  <rect class="box" x="250" y="112" width="200" height="64" rx="10"/>
  <text x="350" y="140">3. What will we</text>
  <text x="350" y="162">do about it?</text>
  <path d="M244 144h-8"/>
  <path class="solid" d="M238 137l-10 7 10 7z"/>
  <rect class="box" x="10" y="112" width="210" height="64" rx="10"/>
  <text x="115" y="140">4. Did we do a</text>
  <text x="115" y="162">good enough job?</text>
</svg>
== alt
Four boxes followed clockwise: what are we working on, what can go wrong, what will we do about it, and did we do a good enough job.
@end

## Draw the feature

Question one is answered with a **data flow diagram**. It shows where data goes, and no code.

| Part | What it is | In the borrow feature |
|---|---|---|
| Outside entity | a person or system you don't run | the browser, the payment company |
| Process | code of yours that does work | the server, a reminder worker |
| Data store | somewhere data waits | the database, a queue |
| Flow | data moving between parts | "borrow request" |

A **queue** is a list of jobs that one program adds to and another takes from later. The server drops "send a reminder" in, and the worker picks it up.

@word ~queue, queues :: A list of jobs that one program adds to and another takes from later, such as reminders waiting to be sent.

@viz The borrow feature, one flow at a time
Watch which parts you run yourself and which you don't.
== draw
at = {"Browser": (0, 0), "Server": (2, 0), "Payment": (4, 0), "Database": (2, 2), "Queue": (4, 2), "Worker": (6, 2)}
all_nodes = list(at)
def step(edges, note, hi=None):
    show(None, graph(edges, nodes=all_nodes, at=at, directed=True, hi=hi), note=note)
e = [("Browser", "Server")]
step(e, "The member's **browser** sends a borrow request: which tool, which day. The browser belongs to the member, not to you.", ["Browser"])
e += [("Server", "Database")]
step(e, "Your **server** reads whether the drill is free and records the loan in the **database**.", ["Database"])
e += [("Server", "Payment")]
step(e, "The server asks the **payment company** to take the deposit.", ["Payment"])
e += [("Payment", "Server")]
step(e, "Later the payment company calls your server back with the result. That is data coming **in** from a system you don't run.", ["Server"])
e += [("Server", "Queue"), ("Queue", "Worker")]
step(e, "The server leaves a job in the **queue**, and the **worker** takes it out to send the reminder. Now you have the whole picture to ask questions about.", ["Queue", "Worker"])
@end

## Where trust changes

A **trust boundary** is any line where data passes from something you control less to something you control more.

@pic The line between a browser and your server
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="50" width="140" height="80" rx="10"/>
  <text x="80" y="86">browser</text>
  <text class="soft" x="80" y="110">theirs</text>
  <path class="dash" d="M230 58v108"/>
  <path d="M158 90h144"/>
  <path class="solid" d="M300 82l12 8-12 8z"/>
  <rect class="main" x="320" y="50" width="130" height="80" rx="10"/>
  <text x="385" y="86">server</text>
  <text class="soft" x="385" y="110">yours</text>
  <text class="code" x="230" y="44">deposit: 40</text>
  <text class="soft" x="230" y="184">trust boundary: the server checks</text>
</svg>
== alt
Data goes from the browser, which the member controls, across a dashed line to your server. The server checks it on arrival.
@end

@word trust boundary, trust boundaries :: A line where data passes from something you control less to something you control more, such as browser to server.

A price or a "deposit paid" flag arriving from the browser is only what somebody says. Check it on the **receiving side**. A check in the page helps honest users and stops nobody else.

### The boundaries that hide

The browser is the obvious one. A payment company's callback, an uploaded file, a job read from a queue or a row another program wrote also cross a boundary.

@inspect Click every flow that crosses a trust boundary inwards
Here is the same feature with two extra flows. Click each arrow where the receiving side has to check what arrives.
== html
<div class="board">
  <div class="row"><span class="box out">Member's browser</span><span class="flow borrow">borrow request: tool, day, price →</span><span class="box">Toolshed server</span></div>
  <div class="row"><span class="box">Toolshed server</span><span class="flow page">tool page →</span><span class="box out">Member's browser</span></div>
  <div class="row"><span class="box out">Payment company</span><span class="flow paid">"deposit paid" callback →</span><span class="box">Toolshed server</span></div>
  <div class="row"><span class="box">Toolshed server</span><span class="flow save">new loan row →</span><span class="box">Database</span></div>
  <div class="row"><span class="box out">Volunteer's laptop</span><span class="flow import">spreadsheet of donated tools →</span><span class="box">Toolshed server</span></div>
  <div class="row"><span class="box">Shared queue (other apps can write to it)</span><span class="flow job">reminder job →</span><span class="box">Reminder worker</span></div>
</div>
== css
:host { font: 14px/1.4 system-ui; color: #1f2933; }
.board { display: grid; gap: 10px; padding: 14px; max-width: 640px; }
.row { display: grid; grid-template-columns: 1fr 1.6fr 1fr; gap: 8px; align-items: center; }
.box { border: 2px solid #52606d; border-radius: 6px; padding: 8px; text-align: center; background: #f5f7fa; }
.out { border-style: dashed; }
.flow { border-bottom: 2px solid #3b6ea8; text-align: center; padding: 6px 4px; }
== issues
.borrow :: Browser to server | The member controls the browser. The server must check the tool, the day and above all the price, which it should look up itself.
.paid :: Payment company to server | Anyone who knows the address could send a callback. Verify that it really came from the payment company before marking a deposit paid.
.import :: Volunteer's file to server | A file is input, whoever brought it. Check every row's type and length.
.job :: Shared queue to worker | Other programs can write to this queue, so the worker checks the job's shape and looks up the loan before emailing anyone.
== why
The tool page and the new loan row travel from the side you control to a side you control less, or one you've already checked for. They still matter, for example the page mustn't include another member's address, but that's a question of what you send, answered before sending.
@end

The reminder worker takes jobs from a queue that other programs can write to. Its `findLoan()`, `findMember()` and `sendMail()` are Toolshed's own functions.

@spot js The reminder worker reads jobs from that shared queue. Which line trusts the queue too much?
== code
async function sendReminder(job) {
  const loan = await findLoan(job.loanId);  ~~ Looking the loan up in your own records is the right move.
  if (!loan || loan.returned) return;  ~~ Jobs for missing or finished loans are dropped.
  const member = await findMember(loan.memberId);  ~~ The member id comes from your own loan record, not from the job.
  await sendMail(job.email, `Your ${loan.toolName} is due back`); //!!
}
== why
The address to write to is taken from the job. Whoever can write to the queue can send Toolshed's mail anywhere. Use `member.email`: take as little as possible from the message, here only `loanId`, and look up the rest.
@end

## Six questions for every part

**STRIDE** is a checklist for question two: six kinds of threat, named by their first letters. Each takes away a property you want.

@rule STRIDE
| Threat | It means | What you lose |
|---|---|---|
| **S**poofing | pretending to be someone else | knowing who it is (**authentication**) |
| **T**ampering | changing what you shouldn't | integrity |
| **R**epudiation | doing it and denying it | proof of who did what |
| **I**nformation disclosure | reading what you shouldn't | confidentiality |
| **D**enial of service | stopping others using it | availability |
| **E**levation of privilege | gaining powers you weren't given | control of who may do what (authorisation) |
@end

@pic Every part, six times
<svg viewBox="0 0 460 210">
  <rect class="main" x="10" y="75" width="160" height="60" rx="10"/>
  <text x="90" y="111">one flow</text>
  <path d="M176 105H214"/>
  <path class="solid" d="M212 98l12 7-12 7z"/>
  <rect class="box" x="232" y="14" width="106" height="54" rx="10"/>
  <text x="285" y="47">S?</text>
  <rect class="box" x="344" y="14" width="106" height="54" rx="10"/>
  <text x="397" y="47">T?</text>
  <rect class="box" x="232" y="78" width="106" height="54" rx="10"/>
  <text x="285" y="111">R?</text>
  <rect class="box" x="344" y="78" width="106" height="54" rx="10"/>
  <text x="397" y="111">I?</text>
  <rect class="box" x="232" y="142" width="106" height="54" rx="10"/>
  <text x="285" y="175">D?</text>
  <rect class="box" x="344" y="142" width="106" height="54" rx="10"/>
  <text x="397" y="175">E?</text>
</svg>
== alt
Take one flow and ask about it six times, once for each letter of STRIDE.
@end

Go through each part and flow of the drawing and ask all six. "Not here" is a fine answer.

@sort Which STRIDE letter is each threat?
== buckets
Spoofing
Tampering
Repudiation
Elevation of privilege
== items
1 Someone sends a fake "deposit paid" callback that claims to be from the payment company | A system is being impersonated.
2 A member changes the price in the borrow request from 40 to 1 | Data was changed on its way to you.
3 A volunteer refunds a deposit in cash, and nothing records which volunteer did it | Nobody can show who did it, so anyone can deny it.
4 A member finds the staff page and uses it to waive their own late fee | They've gained a power that only staff should have.
1 A person signs in with a neighbour's guessed password | The server now believes it's dealing with the neighbour.
2 Someone with database access edits a loan's return date | Stored data was changed.
== why
One story can carry several letters: the guessed password is spoofing, and what the intruder does next may be tampering or disclosure. File it under the first thing that goes wrong, and keep walking.
@end

The two letters missing from that sort are **information disclosure** and **denial of service**.

## Turn threats into tests

A threat on a list changes nothing. Give each one an answer and a way to check it.

@walk text The borrow flow, one threat per letter
== step
| threat = S: a fake payment callback arrives
| answer = check the company's signature on it, test that an unsigned one is refused
A signature here is a value computed from the message that only someone holding the right key can make. You'll build one later in the course.
== step
| threat = T: the request carries a price of 1
| answer = the server takes the price from its own catalogue, test sends a false price
The safest fix is to stop reading the value at all.
== step
| threat = R: a member says they never borrowed the drill
| answer = record who, what and when for every loan
Without a record it's one person's word against another's.
== step
| ask: "Member 12 can see member 30's loans by changing a number in the address." Which letter? :: Information disclosure | Tampering | Denial of service
| threat = I: one member reads another's loans
| answer = the server checks the loan belongs to the signed-in member, test asks as the wrong member
Nothing was changed, so it isn't tampering. Something was read.
== step
| threat = D: one person reserves every drill for a year
| answer = limit open loans per member, test the limit
Availability can be lost with polite, valid requests. No flood of traffic is needed.
== step
| threat = E: a member calls the "mark as returned" route meant for staff
| answer = check the role on the server, test with a member's session
A button hidden from members doesn't hide the route behind it.
@end

### Now build two of them

@web api Turn two threats into checks
The borrow route believes the browser about **who** is borrowing and **how big** the deposit is. Fix both. A real app knows who is signed in from a **session**, the server's own record of your sign-in. In this exercise the `x-user` header stands in for it, and you can trust it. The deposit comes from the tool's own record. A tool that doesn't exist gets `404`, and nobody signed in gets `401`.
== file server.js
import express from 'express';
import { tools, loans } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans', (req, res) => {
  const { toolId, memberId, deposit } = req.body;
  const loan = { id: loans.length + 1, toolId, memberId, deposit };
  loans.push(loan);
  res.status(201).json(loan);
});

app.listen(3000);
== lock data.js
export const tools = [
  { id: 1, name: 'Drill', deposit: 40 },
  { id: 2, name: 'Ladder', deposit: 25 },
];
export const loans = [];
== solve server.js
import express from 'express';
import { tools, loans } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans', (req, res) => {
  const memberId = Number(req.get('x-user'));
  if (!memberId) return res.status(401).json({ error: 'Sign in first' });
  const tool = tools.find((t) => t.id === req.body?.toolId);
  if (!tool) return res.status(404).json({ error: 'No such tool' });
  const loan = { id: loans.length + 1, toolId: tool.id, memberId, deposit: tool.deposit };
  loans.push(loan);
  res.status(201).json(loan);
});

app.listen(3000);
== wrong server.js | checking that the price looks sensible, when the server already knows the price
import express from 'express';
import { tools, loans } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans', (req, res) => {
  const memberId = Number(req.get('x-user'));
  if (!memberId) return res.status(401).json({ error: 'Sign in first' });
  const { toolId, deposit } = req.body;
  if (!tools.some((t) => t.id === toolId)) return res.status(404).json({ error: 'No such tool' });
  const loan = { id: loans.length + 1, toolId, memberId, deposit: Math.max(deposit, 1) };
  loans.push(loan);
  res.status(201).json(loan);
});

app.listen(3000);
== wrong server.js | preferring the member id in the body whenever there is one
import express from 'express';
import { tools, loans } from './data.js';

const app = express();
app.use(express.json());

app.post('/loans', (req, res) => {
  const signedIn = Number(req.get('x-user'));
  if (!signedIn) return res.status(401).json({ error: 'Sign in first' });
  const tool = tools.find((t) => t.id === req.body?.toolId);
  if (!tool) return res.status(404).json({ error: 'No such tool' });
  const loan = { id: loans.length + 1, toolId: tool.id, memberId: req.body.memberId ?? signedIn, deposit: tool.deposit };
  loans.push(loan);
  res.status(201).json(loan);
});

app.listen(3000);
== tests
const borrow = (body, user = '7') => api.post('/loans', body, user ? { 'x-user': user } : {});

test('an honest request records a loan with the real deposit', async () => {
  const r = await borrow({ toolId: 2 });
  expect(r.status).toBe(201);
  expect(r.data).toMatchObject({ toolId: 2, memberId: 7, deposit: 25 });
});
test('a deposit sent by the browser makes no difference', async () => {
  expect((await borrow({ toolId: 1, deposit: 1 })).data.deposit).toBe(40);
});
test('you cannot borrow in another member\'s name', async () => {
  await borrow({ toolId: 1, memberId: 30 });
  const { loans } = load('data.js');
  expect(loans.some((l) => l.memberId === 30)).toBe(false);
});
test('nobody signed in gets 401 and no loan is made', async () => {
  expect((await borrow({ toolId: 1 }, null)).status).toBe(401);
  expect(load('data.js').loans).toHaveLength(0);
});
test('an unknown tool gets 404', async () => {
  expect((await borrow({ toolId: 99 })).status).toBe(404);
});
== hint
Read only one thing from the body: which tool. Everything else the server knows already.
== hint
`Number(req.get('x-user'))` is `0` or `NaN` when nobody is signed in, and both count as false.
== hint
`tools.find((t) => t.id === req.body?.toolId)` gives you the record, and its `deposit` is the one to save.
== why
Both answers come from the drawing: the values crossed a trust boundary, so the receiving side decides. Notice that the tests are the threats written as code. If someone later "simplifies" the route and reads the price from the body again, a test fails.
@end

@why Why draw first, and why six
A flaw in the design, such as letting the browser decide the price, is cheap to change on a whiteboard. After launch it means changing the page, the server, the stored data and possibly refunding people.

The six letters are there to push you past your first idea. Someone worried about stolen passwords will find spoofing and stop. Being made to ask "could anyone deny doing this?" finds the missing record of cash refunds. The list doesn't guarantee you find everything.
@end

## A list that leads to work

A good session ends with owners and tests. A page that only says "fake callbacks, changed prices" records worries.

@pic What turns a worry into work
<svg viewBox="0 0 460 140">
  <rect class="mark" x="10" y="30" width="130" height="80" rx="10"/>
  <text x="75" y="66">threat</text>
  <text class="soft" x="75" y="92">price of 1</text>
  <path d="M144 70H156"/>
  <path class="solid" d="M154 63l12 7-12 7z"/>
  <rect class="box" x="170" y="30" width="130" height="80" rx="10"/>
  <text x="235" y="66">answer</text>
  <text class="soft" x="235" y="92">look it up</text>
  <path d="M304 70H316"/>
  <path class="solid" d="M314 63l12 7-12 7z"/>
  <rect class="good" x="330" y="30" width="120" height="80" rx="10"/>
  <text x="390" y="66">test</text>
  <text class="soft" x="390" y="92">send 1</text>
</svg>
== alt
A threat, a price of 1 in the request, gets an answer, the server looks the price up, and a test that sends 1.
@end

Give each one an owner too, a person such as Arjun who will do it.

### When a colleague disagrees

@chat Arjun doesn't want to check anything in the reminder service
You've drawn the feature. Arjun, who wrote the reminder service, disagrees with one of your boundaries.
== goal
5
== script
[a] Arjun: You've drawn a boundary in front of my reminder service. It's internal. Only our own server calls it, so it's safe.
> Fair enough, we can leave internal services out of the model. -> gone (-2) Now nobody will ask what happens if something else reaches it.
> What can send it a request today? Can we list them? -> who (2) A question of fact that you can both check.
> Internal services get hacked all the time. -> vague (-1) He can't act on "all the time".
[vague] Arjun: That's scare talk. Which hack, exactly?
> I don't have one. Let's list what can actually send it requests. -> who (1) Back to something checkable.
> Trust me, it's best practice. -> gone (-2) The discussion ends without a reason.
[who] Arjun: The server. And, well, anything else on that network. The office printer, the volunteers' laptops.
> So if a laptop with something nasty on it joins the network, what could it make your service do? -> what (3) You follow the flow to its effect.
> Then we need a firewall, a filter on who may connect, before we discuss anything else. -> wall (1) Useful, but you've skipped what's at stake.
[wall] Arjun: A firewall rule, fine. Then it really is safe.
> It helps. If the rule is wrong one day, what would your service do with a bad request? -> what (2) A second layer, and a reason for it.
> Great, that settles it. -> gone (-1) One layer, and nobody will test it.
[what] Arjun: It sends whatever email address and text it's given. So... it could mail anyone as Toolshed.
> Let it accept only a loan id from a caller that proves it's our server, and look up the rest. -> good (3) Small, testable, and it keeps working if the network rule fails.
> You should have thought of that. -> sour (-2) True or not, he stops helping you find the next one.
[good] Arjun: That's half a day. I'll take the ticket.
END The threat has an owner and a change that can be tested.
[sour] Arjun: Next time review it yourself.
END The flaw is known, and nobody has agreed to fix it.
[gone] Arjun: Good. I've got work to do.
END The boundary came off the drawing. The service still sends any mail it's asked to.
== debrief
"Internal" describes who you **expect** to call. A boundary is about who **can**. Asking for the list of possible callers, then for the worst request among them, turned an opinion into a ticket.
@end

### One flow on your own

The model goes out of date. Redo the affected part when a flow, an outside system or a kind of data changes.

@open Model the return flow. A member brings a tool back, a volunteer marks it returned on the desk tablet, and the server asks the payment company to refund the deposit. Name the boundaries, then give one threat per STRIDE letter with an answer. Put the two most serious first, using likelihood and impact.
== model
**Parts:** volunteer's tablet, Toolshed server, database, payment company.
**Boundaries:** tablet to server, and payment company's reply to server.

1. **E (high):** a member sends the "returned" request themselves and gets a refund while keeping the drill. Check the staff role and branch on the server. Test as a member and as staff of another branch.
2. **T (high):** the request names the refund amount. The server takes it from the loan record and refunds at most once. Test a larger amount and a second refund.
3. **S:** someone uses a tablet left signed in. Short sessions on shared devices, sign out when idle.
4. **R:** a volunteer denies marking a tool returned. Record who, when and from which device.
5. **I:** the tablet's loan list shows addresses the desk doesn't need. Send only name and tool.
6. **D:** the payment company is down and returns can't be recorded. Record the return anyway and queue the refund.
== rubric
- Marks tablet to server and the payment reply as boundaries
- Has one threat for each of the six letters, about this flow
- The server decides the refund amount and whether the caller may mark a return
- Every threat has an action someone could test or ticket
- The first two are chosen by likelihood and impact
@end

@ask
? How long should this take?
For one feature, often under an hour. If it's taking days, the drawing is probably too detailed: show parts and flows, not functions.
? Do I need a special tool?
No. A whiteboard and a text file work. Keep the result where the team will find it when the feature changes.
? Is STRIDE the only method?
No, there are others. STRIDE is widely used and small enough to hold in your head, which is why this course uses it.
@end

@card What are the four threat modelling questions? :: What are we working on? What can go wrong? What will we do about it? Did we do a good enough job?
@card What is a trust boundary, and where is data checked? :: A line where data passes from something you control less to something you control more. The receiving side checks it.
@card What do the letters of STRIDE stand for? :: Spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
