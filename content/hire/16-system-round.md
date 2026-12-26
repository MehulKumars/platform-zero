---
title: The system design round
goal: Run your half of a 45 minute design interview, and steer it.
min: 20
v: 2
needs: sys/method, sys/estimation, sys/storage-cdn, sys/queues, sys/observability
---
"People in our city photograph a broken streetlight or a pothole, send it in, and follow the repair," says Hana. "Design it. We have 45 minutes."

You know the [method](#/learn/sys/method). The round adds two things: a clock, and someone who interrupts. You're expected to lead, and to notice where she wants you to go.

@pic What the city wants
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="35" width="120" height="50" rx="8"/>
  <text x="70" y="66">resident</text>
  <rect class="main" x="170" y="35" width="120" height="50" rx="8"/>
  <text x="230" y="66">report</text>
  <rect class="box" x="330" y="35" width="120" height="50" rx="8"/>
  <text x="390" y="66">city crew</text>
  <path d="M130 60h40M290 60h40"/>
  <text class="soft" x="70" y="108">sends, follows</text>
  <text class="soft" x="390" y="108">sees, updates</text>
</svg>
== alt
A resident sends and follows a report, and a city crew sees and updates it.
@end

@quiz Hana has finished. What's your first sentence?
+ "I'll agree what it must do, size it, draw the simplest version, then go deep where you like. Sound good?" | Right. She knows your plan, can redirect you now, and you've started leading.
- "So we'd want microservices here." | An answer before the question is understood.
- "What would you like me to talk about?" | It hands her the lead. Propose a plan and let her change it.
- "Let me think quietly for a few minutes." | A short pause is fine. A long one gives her nothing to judge or help with.
@end

## Share the 45 minutes

Without a plan, the first part eats the time, and you're still listing features when the interesting half should begin.

@pic A plan for 45 minutes
<svg viewBox="0 0 460 264">
  <rect class="box" x="90" y="10" width="360" height="36" rx="8"/>
  <text x="270" y="34">what it does, how well</text>
  <text class="soft end" x="76" y="34">0 to 8</text>
  <rect class="box" x="90" y="54" width="360" height="30" rx="8"/>
  <text x="270" y="75">rough size</text>
  <text class="soft end" x="76" y="75">to 12</text>
  <rect class="box" x="90" y="92" width="360" height="54" rx="8"/>
  <text x="270" y="125">calls, data, first drawing</text>
  <text class="soft end" x="76" y="125">to 22</text>
  <rect class="main" x="90" y="154" width="360" height="62" rx="8"/>
  <text x="270" y="191">go deep, break it, fix it</text>
  <text class="soft end" x="76" y="191">to 40</text>
  <rect class="box" x="90" y="224" width="360" height="30" rx="8"/>
  <text x="270" y="245">wrap up</text>
  <text class="soft end" x="76" y="245">to 45</text>
</svg>
== alt
Minutes 0 to 8 for requirements, to 12 for size, to 22 for calls, data and a drawing, to 40 for going deep, and the last five for wrapping up.
== note
The last five: what you'd measure and what you left out. A plan, so bend it when she does.
@end

@order text Put Hana's round in the order you'd run it.
== lines
Agree that reporting and following are in, and payments are out
Estimate reports and photo storage per day
Draw app, server, database and photo storage
Walk one report from a phone to a crew
Go deep into what happens when a photo upload fails
Say what you'd measure and what you left out
== why
Each step uses the one before. Walking a request comes before going deep, because it shows where the weak place is.
@end

## Numbers that change the drawing

Estimate only what could change a decision. Here that's how often reports arrive, how often they're read, and how fast photos fill a disk. Say your assumptions, then round hard.

@anatomy text One estimate, said aloud
20000 reports a day x 2 MB = 40 GB a day
== part 20000 :: Assumption | Say it, so she can correct it.
== part 2 MB :: Assumption | One photo from a phone, after shrinking.
== part 40 GB :: Result | Too much to keep inside the database for years.
@end

@code js Size the city's service
Return `writes` and `reads` per second at the busiest time, and `terabytes` of photos a year, all rounded with `Math.round`. A day has 86,400 seconds, a terabyte is 1,000,000 MB, the busiest time is `peak` times the average, and each report is read `views` times.
== starter
function size(reports, views, photoMB, peak) {
  return { writes: 0, reads: 0, terabytes: 0 };
}
== solution
function size(reports, views, photoMB, peak) {
  const busy = (reports / 86400) * peak;
  return {
    writes: Math.round(busy),
    reads: Math.round(busy * views),
    terabytes: Math.round((reports * photoMB * 365) / 1000000),
  };
}
== tests
check("the city", size(20000, 50, 2, 10), { writes: 2, reads: 116, terabytes: 15 });
check("a whole country", size(864000, 20, 3, 5), { writes: 50, reads: 1000, terabytes: 946 });
== hint
Average writes per second are `reports / 86400`.
== hint
Reads are the busy write rate times `views`. Storage is for the whole year and has no peak in it.
== why
2 writes and about 100 reads a second are small: one database is plenty. 15 TB of photos a year is the real number, so photos go to file storage and the database keeps their address.
@end

## Draw, then walk one report

Draw few boxes, large, with arrows that have names. Every box should answer to something you agreed or counted.

@pic The first drawing
<svg viewBox="0 0 460 230">
  <rect class="box" x="10" y="90" width="90" height="50" rx="8"/>
  <text x="55" y="121">phone</text>
  <rect class="main" x="170" y="90" width="110" height="50" rx="8"/>
  <text x="225" y="121">server</text>
  <rect class="box" x="350" y="90" width="100" height="50" rx="8"/>
  <text x="400" y="121">database</text>
  <rect class="mark" x="145" y="10" width="160" height="46" rx="8"/>
  <text x="225" y="39">photo storage</text>
  <rect class="box" x="145" y="174" width="160" height="46" rx="8"/>
  <text x="225" y="203">notify worker</text>
  <path d="M100 115h70M280 115h70M55 90V33h90M225 140v34"/>
  <path class="solid" d="M170 115l-10-6v12zM350 115l-10-6v12zM145 33l-10-6v12zM225 174l-6-10h12z"/>
  <text class="soft" x="135" y="105">report</text>
  <text class="soft start" x="62" y="22">photo</text>
  <text class="soft start" x="232" y="162">queue</text>
</svg>
== alt
The phone sends the report to the server, which saves it in the database. The photo goes from the phone straight to photo storage. A worker behind a queue sends notifications.
@end

Then walk it, aloud: the phone asks the server for a place to upload, sends the photo there, and sends the report with the photo's address. The crew's page reads new reports. A status change puts a message on the queue, and the worker tells the resident.

@quiz Hana asks why the photo doesn't go through your server. What's the best answer?
+ Large, slow uploads would tie up the server, and storage is built to take them directly | Right, and name the price: a report can arrive without its photo, or a photo with no report.
- Servers can't accept files | They can. The question is whether they should here.
- It's how everyone does it | She asked why. That sentence gives no reason.
- It's more secure by itself | A direct upload needs a short-lived, limited permission. It isn't safer without one.
@end

## When they poke

An interruption is information. It's the part she wants to see, or a hole she's noticed. Stop, answer that, and then say where you're going back to.

@chat Hana pokes the drawing
You're at minute 25.
== goal
6
== script
[a] Hana: A resident's upload stops halfway, in a tunnel. What do they see, and what do you have?
> The app retries, so it works in the end. -> vague (-1) Retries what, and what if they close the app?
> The report stays on the phone as "not sent". The app retries the upload, then sends the report with the same key, so it can't be made twice. -> burst (3) You said what they see, what's stored and why repeats are safe.
> I'd add a load balancer. -> vague (-2) It answers a question she didn't ask.
[vague] Hana: They close the app. What's in your database?
> Nothing, or a photo with no report. The phone keeps a draft, and a nightly job deletes unused photos. -> burst (2) Recovered, with the leftover dealt with.
> I'm sure the storage service handles it. -> end2 (-1) It doesn't know what a report is.
[burst] Hana: A storm. Fifty times the usual reports in one hour.
> Fifty times 2 writes is about 100 a second. The database copes. I'd watch the queue of notifications, which may run late. -> dupes (3) You used your own numbers and named what slows down.
> We'd shard the database. -> end2 (-2) At 100 writes a second, that's months of work for nothing.
[dupes] Hana: Now 200 people report the same fallen tree.
> I don't know the crews' work yet. Would grouping reports by place and type help them, or could that hide a second problem? -> end1 (2) A product question first, with the risk in it.
> An AI model will merge duplicates. -> end2 (-1) Which ones, how sure, and what if it merges two different holes?
[end1] Hana: That's what we struggle with. Let's talk it through.
END You led, took each interruption, and used your numbers.
[end2] Hana: Right. Let's leave it there.
END Go again. Answer what was asked, with your own numbers, before adding anything.
== debrief
Answer the poke in three parts: what the person sees, what the system has stored, and what you'd change. Then go back to your plan out loud.
@end

## Say what you'd measure

Close before she has to. Name what tells you it's working, what you'd build next, and the weakest part of your own design.

@rule Three things to watch here
| Watch | Why |
|---|---|
| Reports that fail to send | The promise to residents |
| Time for the slowest 1% of report pages | An average hides bad minutes |
| Age of the oldest unsent notification | Shows the queue falling behind before people complain |
@end

The full designs on this site are good practice: try the [news feed](#/learn/sys/design-feed), [chat](#/learn/sys/design-chat) or [file storage](#/learn/sys/design-files) with a 45 minute timer before you read them.

@open Hana says: "Two minutes left. Anything else?" Answer for the streetlight service.
== model
"I'd watch failed reports, the slowest 1% of page loads and the age of the oldest unsent message.

The weakest part is the single database. If it fails, nobody can report until the standby takes over, so I'd practise that switch.

I left out duplicate reports and moderating photos. Duplicates I'd take next, after watching how the crews handle them today."
== rubric
- Names things to measure that match the promises
- Names one weak part of your own design and what you'd do
- Says what you left out and what comes next
- Fits in under a minute
@end

@ask
? What if she says nothing for twenty minutes?
Check in at each step: "I'd go to the data next, unless you want more on this." Silence may only mean you're doing fine.
? I don't know the technology she asks about.
Say what job you need done and what you'd require of it. "Something that holds messages until a worker takes them" is enough to carry on.
? Do juniors get this round?
It depends on the company, and it's asked more of experienced people. Ask the recruiter what yours includes.
@end

@card What do you say first in a design round? :: Your plan: agree what it does, size it, draw it simply, then go deep where they want.
@card How do you answer an interruption? :: What the person sees, what's stored, what you'd change, then back to your plan.
@card Which estimates are worth making? :: The ones that could change the drawing.
