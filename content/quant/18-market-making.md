---
title: Make a market
goal: Quote a buying and a selling price, earn the spread, and survive those who know more.
min: 14
needs: quant/orderbook, quant/bayes
---
A market maker always offers both sides: "I buy at 98 and sell at 102." If someone buys and someone else sells, you've earned 4 without holding any opinion. There are two dangers: you end up holding far too much of something, and some of your customers **know more than you**.

@sim market
Ten rounds. You're making a market in the sum of three hidden dice. Quote a bid and an ask. Some traders guess, and some have already seen a die.
== why
Three lessons in one game: too wide and nobody trades, too narrow and the informed ones eat you up, and after every trade your estimate should move **towards the trade**.
@end

@quiz You quote 10 to 11 and someone buys from you at 11 at once, then again, and again. What do you do?
- Celebrate, three sales | Who buys three times without hesitating?
+ Move both prices up | Right. The buyer probably knows something, and you've already sold three. Both speak for higher prices.
- Lower the price, so more buy | They're the people you least want to trade with.

@end

@code py Skew your quotes
Your estimate is `fair`. You quote `width` apart in total. If you're holding `inventory` units (negative if you owe some), move both prices by `-skew * inventory`, so that you attract the trades that bring you back to zero. At `limit` units or more, stop buying (bid `None`), and at `-limit` or less, stop selling. Return `(bid, ask)`.
== starter
def quote(fair, width, inventory, skew, limit):
    return fair - width / 2, fair + width / 2
== solution
def quote(fair, width, inventory, skew, limit):
    mid = fair - skew * inventory
    bid = None if inventory >= limit else mid - width / 2
    ask = None if inventory <= -limit else mid + width / 2
    return bid, ask
== tests
check("nothing held", quote(100, 2, 0, 0.5, 10), (99.0, 101.0))
check("holding too much: cheaper on both sides", quote(100, 2, 4, 0.5, 10), (97.0, 99.0))
check("owing some: dearer on both sides", quote(100, 2, -4, 0.5, 10), (101.0, 103.0))
check("full: no more buying", quote(100, 2, 10, 0.5, 10), (None, 96.0))
check("sold out: no more selling", quote(100, 2, -12, 0.5, 10), (105.0, None))
== hint
Holding too much? Then you want to sell, so lower both prices.
== why
You give away a little profit to have less risk. That's the central idea of most market making models.
@end

@code py Learn from the trade
A share of `informed` traders know the true value, which is either `high` or `low`. They buy if it's high, and sell if it's low. All others buy or sell at random, half and half. Your belief that it's `high` is `p`. What's your belief after someone **buys**? And what should the fair price be **for a buyer**: the expected value, given that they buy?
== starter
def after_buy(p, informed):
    return p

def fair_ask(p, informed, low, high):
    return low + p * (high - low)
== solution
def after_buy(p, informed):
    if_high = informed + (1 - informed) / 2
    if_low = (1 - informed) / 2
    return p * if_high / (p * if_high + (1 - p) * if_low)

def fair_ask(p, informed, low, high):
    q = after_buy(p, informed)
    return low + q * (high - low)
== tests
check("nobody informed: nothing learned", after_buy(0.5, 0.0), 0.5)
check("half are informed", after_buy(0.5, 0.5), 0.75)
check("the ask lies above your estimate", fair_ask(0.5, 0.2, 90, 110), 102.0)
check("no informed traders, no spread needed", fair_ask(0.5, 0.0, 90, 110), 100.0)
== hint
How likely is a purchase if the value is high? All the informed ones, plus half of the others.
== hint
Then use Bayes, as two stations ago.
== why
So a spread exists **even without costs or greed**, only because some know more. That's the Glosten–Milgrom model, in six lines.
@end

@ask
? What do they look for in the market making game in interviews?
Not perfect prices. They watch whether you update after a trade, whether you know your position, and whether you stay calm. Say aloud what you're thinking.
? How do I make a first quote with no idea?
Estimate a fair value and an honest uncertainty, and quote wide around it. "Between 300 and 700" is a better answer than a wrong 512.
@end

@card Someone buys from you at once. What do you do with your prices? :: Move them up: the buyer may know something, and you now hold less.
@card Why does a spread exist even without costs? :: Because some traders know more (adverse selection). What you lose to them must be earned from the others.
