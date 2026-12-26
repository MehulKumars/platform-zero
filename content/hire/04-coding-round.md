---
title: A method for the coding round
goal: Get from a fresh question to tested code while saying your thinking aloud.
min: 20
v: 2
needs: js/maps-sets, js/scope
---
Farida is the interviewer. She shares an empty editor, smiles, and types two lines:

> A cinema scans seat numbers at the door. Sometimes a ticket is copied. Return the first seat that gets scanned a second time.

The clock shows 35 minutes. Your hands want to start typing.

@quiz What do you do in the first minute?
- Start writing a loop, so she sees you're quick | You'd be coding your first guess at the question. If the guess is wrong, you find out after ten minutes of work.
+ Say the question back in your own words and ask about it | Right. It costs a minute and catches a misunderstanding while it's still free.
- Think in silence until you're sure of the whole solution | She can't tell thinking from being lost, and she can't help you.
- Ask if you may skip to another question | Nothing is wrong with this one yet.

@end

She isn't only waiting for code that runs. The Tech Interview Handbook, an open source guide, lists what interviewers watch: how you communicate, how you handle getting blocked, how careful you are, and how you work with them. All four happen out loud.

@pic Six moves, in this order
<svg viewBox="0 0 460 386">
  <rect class="main" x="40" y="8" width="380" height="46" rx="10"/>
  <text x="230" y="37">1. Say the question back, and ask</text>
  <rect class="box" x="40" y="72" width="380" height="46" rx="10"/>
  <text x="230" y="101">2. Do one example by hand</text>
  <rect class="box" x="40" y="136" width="380" height="46" rx="10"/>
  <text x="230" y="165">3. Say the simple way and its cost</text>
  <rect class="box" x="40" y="200" width="380" height="46" rx="10"/>
  <text x="230" y="229">4. Improve it, and agree a plan</text>
  <rect class="box" x="40" y="264" width="380" height="46" rx="10"/>
  <text x="230" y="293">5. Write it, talking</text>
  <rect class="box" x="40" y="328" width="380" height="46" rx="10"/>
  <text x="230" y="357">6. Test, then say what's left</text>
  <path d="M230 54v18M230 118v18M230 182v18M230 246v18M230 310v18"/>
</svg>
== alt
Six boxes from top to bottom: say the question back and ask, do an example by hand, say the simple solution and its cost, improve it, write it, test it.
@end

## Ask before you type

A question like Farida's is short on purpose, or short because nobody thought of everything. Either way, the gaps are yours to find.

### Four places to look

| Look at | For the cinema, ask |
|---|---|
| The input | "Is it an array of strings like `\"C4\"`, in the order scanned?" |
| The output | "Do I return the seat, or its position in the list?" |
| The odd cases | "What if no seat repeats? What if the list is empty?" |
| The size | "How many scans can there be: a few hundred, or millions?" |

The size matters because it decides how fast your code has to be.

@quiz Farida answers. Which answers would change the code you write? Choose all.
+ "Return `null` if no seat repeats." | Yes. It's the last line of your function.
+ "The same seat may be typed `c4` or `C4`." | Yes. You'd have to treat both as one seat before comparing.
+ "There can be a million scans." | Yes. A solution that compares every scan with every other one is now too slow.
- "The cinema has two screens." | The function gets one list. Screens don't appear in it.

@end

### One example, by hand

Then write a tiny case in the editor as a comment and solve it yourself. Pick one that could fool a careless solution.

@walk text The example that catches a mistake
== step
| row Scans: A1 | B2 | B2 | A1
Two seats repeat here. That's on purpose.
== step
| row Scanned so far: A1
The first scan can't be a repeat.
== step
| row Scanned so far: A1 | B2
`B2` is new as well.
== step
| row Scanned so far: A1 | B2 | B2
| ask: The third scan is B2 again. What's the answer? :: B2, the first to appear twice | A1, because it appeared first
| answer = B2
The second `B2` arrives before the second `A1`. "First to be scanned a second time" and "first seat that has a twin" are different rules.
@end

Say it: "So for this list the answer is `B2`, even though `A1` came first. Is that right?" If you had the rule wrong, you've found out for free.

## Say the slow way, then improve

You've done the example. Now describe the most direct solution, even if you can already see a better one. It proves you understand the task, and it's something to fall back on.

"For every scan, I look back through all the earlier ones. The first time I find a match, I return it."

@walk js Looking back, scan by scan
== code
const scans = ["A1", "B2", "C3", "B2"];
let answer = null;
for (let i = 0; i < scans.length && answer === null; i++) {
  for (let j = 0; j < i; j++) {
    if (scans[j] === scans[i]) answer = scans[i];
  }
}
console.log(answer);
== step 3
| i = 0
There's nothing before the first scan, so the inner loop doesn't run.
== step 4 5
| i = 1
`B2` is compared with `A1`. That's 1 comparison so far.
== step 4 5
| i = 2
`C3` is compared with `A1` and `B2`. That's 3 comparisons.
== step 4 5
| i = 3
| answer = "B2"
`B2` is compared with all three before it, and one matches. That's 6.
== step 7
| out: B2
The answer is right. The question is what happens when the list is long.
@end

@predict js Nobody repeats. How many comparisons does that loop make for 1,000 scans?
let comparisons = 0;
for (let i = 0; i < 1000; i++) {
  for (let j = 0; j < i; j++) comparisons += 1;
}
console.log(comparisons);
== options
1000
499500
1000000
== output
499500
== why
The scan at position `i` is compared with `i` earlier ones: 0 + 1 + 2 and so on up to 999. That's about half of 1,000 times 1,000. Ten times more scans would mean about a hundred times more work.
@end

### Improve the part that hurts

Say what's wasteful: "I keep reading the same old scans again. I only need to know whether I've **seen** a seat." A `Set` answers that without looking through everything.

@flow The new plan, said aloud
== between You | Farida
== steps
1 > 2 I'll keep a set of seats seen so far.
1 > 2 For each scan: in the set? Return it. If not, add it.
1 > 2 One pass through the list, and the set can grow as big as the list.
2 > 1 Sounds good. Go ahead.
== note
Wait for that last line before you type.
@end

## Write it, then try to break it

While you type, narrate the decisions, not the punctuation. "I'll call it `seen`" is useful. "Now a bracket" isn't.

@pic The order inside the loop
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="72" width="100" height="46" rx="8"/>
  <text x="60" y="101">next seat</text>
  <rect class="main" x="160" y="72" width="130" height="46" rx="8"/>
  <text class="code" x="225" y="101">seen.has?</text>
  <rect class="good" x="340" y="16" width="110" height="46" rx="8"/>
  <text x="395" y="45">return it</text>
  <rect class="box" x="340" y="128" width="110" height="46" rx="8"/>
  <text class="code" x="395" y="157">seen.add</text>
  <path d="M110 95h50M290 85l50-40M290 105l50 40"/>
  <text class="soft" x="300" y="45">yes</text>
  <text class="soft" x="300" y="156">no</text>
</svg>
== alt
Each seat is first checked against the set. If it's there, it's returned. If not, it's added.
@end

@code js The first seat scanned twice
Write `firstRepeat(scans)`. It returns the first seat that gets scanned a second time, or `null` if none does. Lists can be long, so go through the list once.
== starter
function firstRepeat(scans) {

}
== solution
function firstRepeat(scans) {
  const seen = new Set();
  for (const seat of scans) {
    if (seen.has(seat)) return seat;
    seen.add(seat);
  }
  return null;
}
== tests
check("finds a repeat", firstRepeat(["A1", "B2", "A1"]), "A1");
check("the second sighting decides, not the first", firstRepeat(["A1", "B2", "B2", "A1"]), "B2");
check("no repeat gives null", firstRepeat(["A1", "B2", "C3"]), null);
check("an empty list gives null", firstRepeat([]), null);
let looks = 0;
const long = Array.from({ length: 2000 }, (_, n) => "S" + n);
long.push("S1999");
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
check("a long list: still right", firstRepeat(watched), "S1999");
check("a long list: each scan is read about once", looks < 6000, true);
== wrong
function firstRepeat(scans) {
  for (let i = 0; i < scans.length; i++) {
    for (let j = i + 1; j < scans.length; j++) {
      if (scans[i] === scans[j]) return scans[i];
    }
  }
  return null;
}
== wrong
function firstRepeat(scans) {
  for (let i = 0; i < scans.length; i++) {
    for (let j = 0; j < i; j++) {
      if (scans[j] === scans[i]) return scans[i];
    }
  }
  return null;
}
== hint
What do you need to remember about the scans you've already passed? Only which seats they were.
== hint
Make `const seen = new Set();` before the loop. Inside it, ask `seen.has(seat)` first and `seen.add(seat)` after.
== why
The order inside the loop matters. Ask first and add second. If you add first, every seat looks like a repeat.

The first wrong answer people write loops forward from each seat. It returns `A1` for `A1 B2 B2 A1`, and your own example from step 2 would have caught it.
@end

### Say how you'd test it

Don't say "I think that works". Walk your small example through the code, then name two odd inputs: an empty list and a list with no repeat. Finish with what you'd change with more time: "If seats can arrive in lower case, I'd call `toUpperCase()` on each one first."

@order text The same round, with a different question. Put the moves in order.
== lines
Say the question back and ask what happens with no result.
Work through a list of four items by hand.
Describe the look-everywhere solution and say what it costs.
Suggest keeping a set instead, and wait for a yes.
Write the function, naming your decisions.
Run the small example and the empty list through it.
== why
Each move protects the next one. An example checks your understanding, the slow version checks the example, and the plan is agreed before any time goes into code.
@end

## When you're stuck

Everyone gets stuck. A silent candidate looks far more stuck than a talking one. Say what you have, what you need, and what you're about to try.

@pic Three sentences that get you help
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="8" width="440" height="46" rx="10"/>
  <text x="230" y="37">"So far I have a set of seats seen."</text>
  <rect class="mark" x="10" y="66" width="440" height="46" rx="10"/>
  <text x="230" y="95">"I'm missing how often each one came."</text>
  <rect class="box" x="10" y="124" width="440" height="46" rx="10"/>
  <text x="230" y="153">"I'll try keeping a number per seat."</text>
</svg>
== alt
Three spoken sentences: what you have, what you're missing, and what you'll try.
@end

| Stuck on | What to say |
|---|---|
| No idea at all | "Let me solve a bigger example by hand and watch what I do." |
| Slow solution only | "This works but repeats work. The repeated part is…" |
| A bug | "I expected 2 and got 3. I'll follow `i` for this input." |
| A hint you don't follow | "Can you say more about that? Do you mean I could store them?" |

@chat Twelve minutes in, and you're stuck
The question now: find the first seat scanned **three** times. Your loop is half written and you've gone quiet.
== goal
4
== script
[a] Farida: You've been quiet for a bit. Where are you?
> Almost done. -> blind (-2) She can see the screen, and you're not. Now she can't help.
> My set only says seen or not seen. I need to know how often, and I'm working out how to store that. -> idea (2) You named the exact gap, which is something she can help with.
> I don't know. -> blank (-1) Honest, but it gives her nowhere to start.
[blind] Farida: OK. Tell me if you want to talk it through.
> Actually, yes. My set can't count, and I'm not sure what to use. -> idea (1) Asking late is much better than not asking.
> No, I'm fine. -> alone (-2) The time runs on.
[blank] Farida: What does your code know about a seat you've already passed?
> Only that I've seen it. I need the number of times. -> idea (2) Her question led you to the gap.
> Everything? -> alone (-2) Stop and look at what the set holds.
[idea] Farida: Right. What structure keeps something for each seat?
> A Map from seat to count. When a count reaches 3, I return that seat. -> done (3) That's the whole change, said in two sentences before typing it.
> I'd sort the list first. -> sorted (-1) Sorting loses the order of the scans, and the order is the question.
[sorted] Farida: And then how do you know which seat got to three first?
> You're right, I can't. A Map with counts keeps the order. -> done (2) Dropping a wrong idea quickly is a good sign.
> I could sort it back. -> alone (-2) Sorting can't be undone without the original.
[done] Farida: Good. Write that.
END You finished with time to test, and she saw how you get unstuck.
[alone] Farida: We're out of time, I'm afraid.
END The fix was a few lines. Saying where you were stuck would probably have got you there.
== debrief
Name the gap, out loud and exactly. "I need a count, and a set can't hold one" is a question someone can answer. A hint taken and used is normal in these rounds.
@end

## Now one on your own

Set a timer for 15 minutes. Do all six moves, speaking, as if somebody were listening. The question looks different from the cinema, so find out what's the same.

@pic The path E E N W S
<svg viewBox="0 0 460 200">
  <circle class="box" cx="100" cy="140" r="26"/>
  <text class="code" x="100" y="145">0,0</text>
  <circle class="mark" cx="220" cy="140" r="26"/>
  <text class="code" x="220" y="145">1,0</text>
  <circle class="box" cx="340" cy="140" r="26"/>
  <text class="code" x="340" y="145">2,0</text>
  <circle class="box" cx="220" cy="48" r="26"/>
  <text class="code" x="220" y="53">1,1</text>
  <circle class="box" cx="340" cy="48" r="26"/>
  <text class="code" x="340" y="53">2,1</text>
  <path d="M126 140h68M246 140h68M340 114v-40M314 48h-68M220 74v40"/>
  <text class="soft" x="230" y="190">the last move lands on 1,0 again</text>
</svg>
== alt
The robot goes east twice, north, west and south, and ends on position 1,0, where it has been before.
@end

@code js The delivery robot
A robot starts on a floor of squares at position `0,0`. `moves` is a string of letters: `N` adds 1 to y, `S` takes 1 off, `E` adds 1 to x, `W` takes 1 off.

Write `firstRevisit(moves)`. It returns the first position the robot stands on for a second time, as a string such as `"0,1"`, or `null` if it never does. The starting position counts as visited.
== starter
function firstRevisit(moves) {

}
== solution
function firstRevisit(moves) {
  const steps = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
  let x = 0, y = 0;
  const seen = new Set(["0,0"]);
  for (const move of moves) {
    x += steps[move][0];
    y += steps[move][1];
    const here = `${x},${y}`;
    if (seen.has(here)) return here;
    seen.add(here);
  }
  return null;
}
== tests
check("going there and back", firstRevisit("NS"), "0,0");
check("a square returns to the start", firstRevisit("NESW"), "0,0");
check("a path that crosses itself later", firstRevisit("EENWS"), "1,0");
check("a straight line never does", firstRevisit("NNNN"), null);
check("no moves", firstRevisit(""), null);
check("it stops at the first one", firstRevisit("NSEW"), "0,0");
== wrong
function firstRevisit(moves) {
  const steps = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
  let x = 0, y = 0;
  const seen = new Set();
  for (const move of moves) {
    x += steps[move][0];
    y += steps[move][1];
    const here = `${x},${y}`;
    if (seen.has(here)) return here;
    seen.add(here);
  }
  return null;
}
== wrong
function firstRevisit(moves) {
  const steps = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
  let x = 0, y = 0;
  const seen = new Set([[0, 0]]);
  for (const move of moves) {
    x += steps[move][0];
    y += steps[move][1];
    if (seen.has([x, y])) return `${x},${y}`;
    seen.add([x, y]);
  }
  return null;
}
== hint
What's the thing that can repeat here? Not a letter. A place.
== hint
Turn each position into one string, such as `` `${x},${y}` ``, and keep those in a set. Put `"0,0"` in before the loop.
== why
It's the cinema question in other clothes: "have I seen this before". Two arrays with the same numbers are different objects, so a set of arrays never finds a match. That's why the position becomes a string.

More questions like these are under Practice, and they can be solved in JavaScript.
@end

@ask
? What if I've seen the question before?
Say so. "I've met something like this, so you may want another one." If they keep it, still do every move. A recited answer falls apart at the first follow-up.
? Do I have to finish?
Not always. It varies by company and interviewer. A clear plan with most of the code usually says more about you than code nobody can follow.
? May I look something up?
Ask. "I don't remember whether it's `has` or `includes` on a set, may I check?" is a fair thing to say, and you can also write it, say you're unsure, and move on.
@end

@card What do you do before writing code in a coding round? :: Say the question back, ask about input, output, odd cases and size, do an example by hand, say a solution and agree on it.
@card Why describe the slow solution first? :: It shows you understand the task, it's a fallback, and it shows you which work is repeated.
@card What do you say when you're stuck? :: What you have, the exact thing you're missing, and what you'll try next.
