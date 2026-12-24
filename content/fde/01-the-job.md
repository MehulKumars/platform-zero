---
title: What a forward deployed engineer does
goal: Tell the job apart from consulting and sales, and know what it's judged by.
min: 9
---
A forward deployed engineer (FDE) works **inside a customer's world** and makes the product solve a real problem there. You write production code, and you're the person the customer calls.

@quiz Three months in, which result counts as success?
- The project was delivered on time and on budget | That's how consultants are measured.
- The customer signed | That's how sales is measured.
+ Forty people at the customer use it every day, and would complain if it disappeared | Right. The measure is **use**. Working software that nobody opens is a failure.

@end

A small review of 14 job posts from August 2026 shows the mix: 13 asked for communicating with stakeholders, 12 for production code, 12 for building with language models or agents, 11 for finding out what customers need, and 10 for making sure the thing gets used.

@quiz The customer asks for a dashboard with 14 charts. What do you ask first?
- "Which colours would you like?" | You're already building something that may help nobody.
+ "Who will look at it, when, and what will they do differently because of it?" | Right. Often the answer is a single number, sent every morning at seven.
- "By when?" | Useful, but only once you know what.

@end

@quiz You could solve the customer's problem with a one-off script in a day, or with a change to the product in three weeks. What do you do?
- Always the script | Ten customers later, you maintain ten scripts.
- Always the product | The customer waits three weeks, and perhaps you've misunderstood the problem.
+ The script now, to learn whether it's the right solution, and a note to the product team: what was needed, how often you've seen it | Right. You're also the company's best source for what to build next.

@end

@open Describe a time when you built something for someone that they didn't use (or imagine one). What would you do differently in the first hour?
== model
I built my aunt's shop a stock app with barcode scanning. She used it for two days. In the first hour I'd now watch instead of asking: she writes on a slip of paper with her hands full. The app needed four taps for that. I'd have proposed a photo of the slip in the evening. The lesson: I solved the problem I found interesting, not the one that cost her time.
== rubric
- Says honestly why it wasn't used
- Names something you'd observe rather than ask
- The first hour contains no code
@end

@ask
? Do I have to be able to sell?
Not contracts. But you must be able to explain what you're doing and why, to an engineer and to a managing director.
? How does it differ from a solutions engineer?
It varies by company. As a rule, solutions engineers work mostly **before** the contract, with demos. FDEs work mostly **after** it, with production code.
? Is there a lot of travel?
Often. In that small review, 6 of 14 posts mentioned it. Ask in the interview how many days a month.
@end

@card What is a forward deployed engineer's success measured by? :: Use: real people at the customer rely on it.
