---
title: Choosing between two designs
goal: Compare designs against what matters, and write the choice down with its price.
min: 20
v: 2
needs: api/live, ship/architecture
---
A noodle shop takes orders on customers' phones. In the kitchen, a screen lists them, and Mei, the head cook, presses reload to see new ones. She forgets. On Saturday a table waited 40 minutes.

@flow Saturday night
== between Customer's phone | Your server | Kitchen screen
== steps
1 > 2 two bowls of ramen, table 6
2 . saves the order
3 . shows the old list until Mei reloads
@end

Your teammate Kofi has already decided: "WebSockets. It's what real-time apps use."

@quiz What do you want to know before you say yes or no?
+ How late may an order show up, and how many screens are there? | Right. Those two numbers can rule options in or out before anyone writes code.
- Which of the WebSocket packages is the most popular | That helps after you've chosen WebSockets. You haven't.
- Whether the kitchen screen will ever need a chat | You can imagine needs without end. Ask about the ones somebody has.

@end

## Write down what matters first

You ask Mei and the owner. Then you write their answers down, **before** you list any options.

@pic The order of work
<svg viewBox="0 0 460 100">
  <rect class="main" x="10" y="25" width="130" height="50" rx="8"/>
  <text x="75" y="55">what matters</text>
  <rect class="box" x="165" y="25" width="130" height="50" rx="8"/>
  <text x="230" y="55">the options</text>
  <rect class="box" x="320" y="25" width="130" height="50" rx="8"/>
  <text x="385" y="55">the choice</text>
  <path d="M140 50h25M295 50h25"/>
</svg>
== alt
Three boxes from left to right: what matters, then the options, then the choice.
@end

Do it the other way round and the list tends to favour whatever you already like. Nobody does that on purpose.

@sort Which of these belong on the list?
== buckets
What matters
A solution in disguise
== items
1 A new order shows within 10 seconds | Mei can check it with a clock, whatever you build.
2 "It should use WebSockets" | That's one of the options, written as if it were a need.
1 One developer can fix it on a Saturday night | A real limit: it's about who's there when it breaks.
1 If the Wi-Fi drops, missed orders appear when it returns | The kitchen Wi-Fi does drop, and a lost order is a hungry table.
2 "It should be event driven" | It describes a way of building. Ask what it's meant to achieve.
1 It's live before the festival in three weeks | A date is a limit like any other.
== why
A good line can be met by more than one design. If only one design can meet it, check whether you've written the answer into the question.
@end

For the shop, the list comes out short: within 10 seconds, four screens at most, nothing lost, one developer, three weeks.

## Compare them in a small table

You've met all three in the lesson on live updates. **Polling** means the screen asks "anything new?" every few seconds. With **server-sent events**, the server keeps one response open and pushes down it. A **WebSocket** is a connection where both ends can send at any time.

@flow Who speaks, and when
== between Kitchen screen | Server
== steps
1 > 2 polling: anything new? (again and again)
2 > 1 server-sent events: order 41 (when it happens)
1 > 2 WebSocket: either side, any time
@end

Polling sounds wasteful. Work it out before you believe that.

@predict js How many times a day do four screens ask, every 5 seconds, over a 12 hour day?
const screens = 4;
const everySeconds = 5;
const hours = 12;
const perDay = screens * (hours * 3600) / everySeconds;
console.log(perDay, screens / everySeconds);
== options
34560 0.8
2880 4
34560 4
== output
34560 0.8
== why
34,560 looks big. Per second it's less than one request, which a small server handles without noticing. A total for a whole day can frighten you into solving a problem you don't have.
@end

### Only the rows that matter

Put your list down the side and the options along the top. Leave out rows where all three are the same.

| What matters | Polling | Server-sent events | WebSocket |
|---|---|---|---|
| Within 10 s | yes, at 5 s | yes, at once | yes, at once |
| Nothing lost after a drop | next ask gets it | reconnects itself; you send what was missed | you reconnect and send what was missed |
| New things to run | none | a connection held open | a connection held open, plus its own messages |
| One person, Saturday night | reads like any page | some learning | more learning |

@quiz For this shop, which row of the table does the most to separate the options?
- "Within 10 s" | All three pass it. A row everyone passes can't help you choose.
+ How much there is to build and to fix | Right. All three meet the need, so what differs is what you carry afterwards.
- The speed of the fastest one | Faster than 10 seconds was never asked for.

@end

So you propose polling every 5 seconds. Ask for all orders still open, not "what's new since I last asked", and a dropped connection can't lose one.

## How much care does it deserve?

A **trade-off** is a choice where getting more of one good thing means getting less of another. You can't remove it. You can decide how long to spend on it.

@word ~trade-off, trade-offs :: A choice where more of one good thing means less of another, such as faster updates for more to maintain.
@word ~reversible :: Cheap to undo later, such as how often a screen asks.

Ask one thing: if this turns out wrong, what does undoing it cost? Swapping polling for server-sent events later touches one screen and one address. That's **reversible**, so an hour of thought is plenty.

@pic Time spent follows the cost of undoing
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="215" height="80" rx="10"/>
  <text x="117" y="45">cheap to undo</text>
  <text class="soft" x="117" y="68">try it, change later</text>
  <rect class="mark" x="235" y="10" width="215" height="80" rx="10"/>
  <text x="342" y="45">costly to undo</text>
  <text class="soft" x="342" y="68">slow down, ask others</text>
  <text class="soft" x="117" y="125">which way screens update</text>
  <text class="soft" x="342" y="125">what an order stores</text>
  <text class="soft" x="342" y="148">what partners connect to</text>
</svg>
== alt
Two boxes. Cheap to undo: try it and change later, such as how screens update. Costly to undo: slow down and ask others, such as what an order stores or what partners connect to.
@end

@sort Decide quickly, or take a day?
== buckets
An hour
A day or more
== items
1 Polling every 5 seconds or every 10 | One number. Change it on Monday.
2 Storing only the total of an order, not its lines | What you didn't save can't be worked out later.
2 The address and format a delivery company will connect to | Once their code depends on it, changing it needs them too.
1 Which icon marks a new order | Nothing depends on it.
2 The programming language the whole server is written in | Changing it means writing the server again.
1 Whether the screen sorts oldest first | Mei will tell you within an hour.
== why
Look for data you throw away and for people outside your team who'll depend on the choice. Both make a small decision a heavy one.
@end

## Say what you give up

Kofi isn't wrong that WebSockets would work. If you list only the good side of your choice, he'll list the bad side for you, and you'll argue. Say it first.

@rule Four sentences for proposing a choice
1. **What matters:** "Orders within 10 seconds, nothing lost, one of us can fix it."
2. **The choice:** "I'd poll every 5 seconds."
3. **The price:** "Updates are up to 5 seconds late, and most requests find nothing."
4. **What would change my mind:** "If cooks need it under a second, or we get a hundred screens."
@end

@chat Kofi wants WebSockets
Reach a choice you can both stand behind.
== goal
4
== script
[a] Kofi: Polling? That's what people did years ago. It looks amateur.
> Age isn't the problem. Which of our lines does polling fail? -> line (2) You bring the talk back to the shared list.
> WebSockets are over-engineering. -> heat (-2) A label for his idea. He'll defend it harder.
> Fine, WebSockets. -> drop (-3) You had a reason and dropped it at the first push.
[line] Kofi: None, I guess. But the owner said customers may track their order on their phone one day.
> Could be. Then we'd have many more screens. Let's write that down as the thing that reopens this. -> close (3) The future is taken seriously without being built today.
> That'll never happen. -> heat (-2) You can't know that, and it's the owner's idea.
[close] Kofi: And if I still think sockets are better?
> Then we differ on taste. It's cheap to swap, and you're welcome to show me a case it misses. -> deal (2) You name what's left of the disagreement and leave it open to evidence.
> Then we'll vote. -> heat (-1) With two of you, a vote settles nothing.
[heat] Kofi: You just don't want to learn anything new.
END It's about the two of you now, and the kitchen still presses reload.
[drop] Kofi: Great, give me two weeks.
END Two of your three weeks go on connections and reconnecting.
[deal] Kofi: All right. Polling, and we note the phone tracking.
END Agreed, with the reason and the reopening condition both on record.
== debrief
Argue from the list, not about the tools. Give the other person's worry a place in writing.
@end

## Ten lines that remember it

In six months somebody will ask why the screen polls. A **decision record** answers: what the situation was, what you decided and what follows. You've written the longer form with a title and a status. For a small choice, ten lines do.

@walk text The record for the kitchen screen
== step
| Title = 4. Kitchen screen polls every 5 s
The title says what was decided, so a reader can find it in a list.
== step
| Context = Cooks miss orders. Need: 10 s, nothing lost, 4 screens, 1 developer, 3 weeks.
The facts and limits. Someone who prefers another design should still agree with this.
== step
| Decision = We will ask for all open orders every 5 seconds.
One sentence, with no maybe in it.
== step
| ask: Which line is missing from a record that only says "simple and works well"? :: what we give up | who wrote it | the package version
| Consequences = Up to 5 s late. Most asks find nothing. Revisit for phone tracking or under 1 s.
The price and the trigger. A later reader learns when the choice stops being right.
@end

@open Another shop wants a screen that shows each customer's place in the queue for a haircut. One barber, about 20 customers a day, built by you in a week. Write the record: context, decision, consequences.
== model
**Context:** customers wait outside and ask "am I next?". About 20 a day, one barber, one developer, one week. A place that's a minute old is fine.

**Decision:** we will have the page ask for the queue every 30 seconds.

**Consequences:** nothing new to run. A place can be 30 seconds old. A phone left open keeps asking. We'll revisit if several barbers need alerts within seconds.
== rubric
- Context has numbers and limits, and no tool names
- The decision is one "We will" sentence
- Consequences include at least one bad one
- Says what would reopen the decision
- Ten lines or fewer
@end

@ask
? What if two options come out equal?
Take the one your team already knows, or the one that's cheaper to undo. Then stop discussing. The time is worth more than the difference.
? Should I score the options with numbers?
Scores look exact and are often guesses added together. Words in the cells show why. If you do score, check that you'd accept the winner before you trust it.
? An interviewer asks "polling or WebSockets?". What do I say?
Ask how late is too late, how many are connected, and whether the client needs to send. Then choose, and say what you'd give up.
@end

@card What do you write before listing the options? :: What matters: the needs and limits any design must meet.
@card What decides how long a choice deserves? :: What it costs to undo it.
@card What belongs in a short decision record? :: Context, decision and consequences, with the price and what would reopen it.
