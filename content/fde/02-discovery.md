---
title: Finding the real problem
goal: Lead a first conversation that uncovers what the customer needs instead of what they ask for.
min: 14
needs: fde/the-job
---
People describe **solutions**: "we need an AI chatbot". Your job is to find the problem underneath. The most useful questions are about the past, because the past really happened: *"Tell me about the last time."*

@quiz Which question gives you the most reliable answer?
- "Would you use a tool that does this?" | Nearly everyone says yes, to be kind.
- "How much would you pay for it?" | A guess about a guess.
+ "When did this last happen, and what did you do?" | Right. Real events have details: who, how long, which spreadsheet.

@end

@chat First meeting at a hospital supplier
Ravi runs the warehouse at a company that supplies hospitals. His boss bought your product. Find out what's really costing him.
== goal
6
== script
[a] Ravi: So, you're the AI people. My boss says we need a chatbot for the warehouse.
> Great, we have an excellent chatbot. Let me show you. -> demo (-2) You've stopped learning before you began.
> What happened that made your boss think of that? -> why (2) You look for the event behind the request.
> A chatbot won't help a warehouse. -> cold (-1) Possibly true. But you don't know that yet, and he feels foolish.
[demo] Ravi: Looks nice. (looks at his watch) I have a lorry at ten.
> Before you go: what cost you the most time this week? -> why (1) Saved, just about.
> I'll send you the slides. -> lost (-1) He won't read them.
[cold] Ravi: Fine. What do you suggest, then?
> I don't know yet. What went wrong last week? -> why (1) Honest, and back to the subject.
> A forecasting model. -> lost (-1) Another solution without a problem.
[why] Ravi: Hospitals call all day: "Where's my delivery?" We can't get anything done.
> How many calls a day? -> count (1) A number is a start.
> Could you tell me about the last call like that? What did you do, step by step? -> last (3) Now you'll get the real story.
[count] Ravi: Fifty? A hundred? It feels like a hundred.
> Take the last one. What did you do, step by step? -> last (2) From a feeling to a fact.
> So a chatbot would answer 100 calls. -> lost (-2) With which information? You've skipped the most important part.
[last] Ravi: This morning. City Hospital. I looked in the system: "shipped". That's no help, so I rang the driver. No answer. Then I looked at yesterday's delivery slip, and rang back after 20 minutes.
> So you didn't know where the delivery was either. If you'd known, would the call have been needed at all? -> root (3) That's the point. It isn't about answering calls. It's that nobody knows where the deliveries are.
> Twenty minutes, that's a lot. We can speed that up. -> partial (1) True, but you're speeding up a step that needn't exist.
[root] Ravi: ...No. If they could see it themselves, they wouldn't ring. The drivers do have phones.
> May I ride along with a driver tomorrow, and sit by the phone on Thursday? -> end1 (2) You check it with your own eyes before building anything.
> Perfect, we'll build live tracking. -> end2 (0) Perhaps the right idea. But have you asked the drivers?
[partial] Ravi: Sure. Faster is always good.
END You'll build something that finds answers faster. Useful. The calls will keep coming, though.
[lost] Ravi: Send me an email. I have to go.
END You leave with "wants a chatbot". That's exactly what you came with.
[end1] Ravi: You want to ride in the lorry? Nobody's ever asked that. Six o'clock, gate 3.
END In the lorry you learn that drivers have no hands free and no signal in the basement. You would never have heard that in a meeting room.
[end2] Ravi: Sounds good. The drivers will have to press something at every stop, I suppose?
END They won't. At least you've found the real problem. Now go and meet the people it depends on.
== debrief
From "we need a chatbot" to "nobody knows where the deliveries are", in four questions. What helped: asking for the event, for the **last time**, and for each step. And then going to see for yourself.
@end

@open Write the summary you send Ravi afterwards. He should be able to say "yes, that's it" or "no, that's wrong".
== model
"Hi Ravi, thanks for your time. What I understood: hospitals ring because they can't see where their delivery is. You can't see it either, so each call costs about 20 minutes and a call to the driver. You said it feels like 100 calls a day; on Thursday I'd like to count. **What we'd try first:** drivers confirm each stop with one tap, and the hospital gets a link. No chatbot yet. **How we'd know it works:** fewer "where is it?" calls. **Open:** will drivers have signal in the basements? I'm riding along tomorrow at six. Have I got anything wrong?"
== rubric
- States the problem in his words, not as a solution
- Separates what's known from what's a guess
- Says how you'd both know it worked
- Asks for correction
@end

@ask
? What if the boss insists on the chatbot?
Don't argue. Show what you found, with numbers from his own warehouse, and link it to his aim: "You want fewer calls. This is what causes them."
? How many people should I talk to?
At least one from each group: who pays, who uses it, whose work changes, and who runs the systems. The last two are the ones people forget.
@end

@card The best question to understand a problem? :: "Tell me about the last time that happened, step by step."
@card A customer asks for a solution. What do you do? :: Ask which event led to the request, and look for the problem underneath.
