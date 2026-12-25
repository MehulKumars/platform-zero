---
title: Make a market
goal: Quote two prices, update them after trades and control what you're holding.
min: 28
needs: quant/orderbook, quant/bayes
---
A **market maker** offers both sides at once: "I buy at 98 and sell at 102." If one person sells to you and another buys, you've made 4 without any opinion about the thing traded. The trouble is that the two don't arrive in pairs.

@sim market
Ten rounds on the sum of three hidden dice. You quote a bid and an ask. Some traders guess, and some have seen a die.
== why
If you quote too wide, few trade. If you quote too narrow, the ones who know more cost you more than the others pay.
@end

The usual quote is a **fair value**, your estimate of what the thing is worth, plus and minus a **half width**. With fair value 100 and half width 2, you quote 98 to 102. Each fill then earns an expected 2, *if* your fair value is right and the trader knows nothing you don't.

Two things eat that. **Inventory risk**: after several one-sided trades you're holding a pile, and the price can move against it. **Adverse selection**: the people who choose to trade with you are sometimes the ones who know your price is wrong.

@rule The ask and bid that break even
When some traders know the value and you can't tell who:

1. **ask** = your expected value **given that the next trader buys**.
2. **bid** = your expected value **given that the next trader sells**.
3. After the trade, that conditional value becomes your new fair value.
@end

## Why a trade is news

A made-up token is worth 80 or 120, equally likely to you. One trader in five knows which: they buy if it's 120 and sell if it's 80. The other four buy or sell by coin flip.

@walk py Setting the first quotes
== code
p = 0.5
informed = 0.2
buy_if_high = informed + (1 - informed) / 2
buy_if_low = (1 - informed) / 2
q = p * buy_if_high / (p * buy_if_high + (1 - p) * buy_if_low)
ask = 80 + q * 40
print(round(ask, 2))
== step 3
| buy_if_high = 0.6
If the value is 120, all informed traders buy (0.2) and half of the rest (0.4).
== step 4
| buy_if_low = 0.4
If it's 80, only the uninformed buy. Informed ones sell.
== step 5
| q = 0.6
| ask: Someone buys. What's your belief now that it's worth 120? :: 0.6 | 0.5 | 1.0
Bayes: the two ways to see a buy weigh 0.5 × 0.6 = 0.3 and 0.5 × 0.4 = 0.2. So q = 0.3 / 0.5. One buy isn't proof.
== step 6 7
| ask = 104.0
| out: 104.0
Selling at less than 104 would lose money on average against whoever buys. The same steps for a sell give a belief of 0.4 and a bid of 96.
@end

So there's a spread of 8 even with no costs and no profit. The money lost to informed traders is exactly what the spread collects from the others. This is the model of Glosten and Milgrom.

@code py Learn from the trade
Write `after_buy(p, informed)`, your belief in the high value after a buy, and `fair_ask(p, informed, low, high)`.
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
    return low + after_buy(p, informed) * (high - low)
== tests
check("nobody informed: nothing learned", after_buy(0.5, 0.0), 0.5)
check("half are informed", after_buy(0.5, 0.5), 0.75)
check("the walk's ask", round(fair_ask(0.5, 0.2, 80, 120), 6), 104.0)
check("after one buy, the next ask is higher", round(fair_ask(0.6, 0.2, 80, 120), 2), 107.69)
check("no informed traders, no spread", fair_ask(0.5, 0.0, 90, 110), 100.0)
== hint
How likely is a buy if the value is high? All informed traders, plus half of the others.
== hint
Then divide the "high and buy" weight by the total weight of a buy.
== why
Each buy raises your belief, so the next ask is higher. Not moving after a trade means selling again at a price you now know is too low.
@end

@quiz You quote 10 to 11. Someone buys at 11, then again, then again. What now?
- Keep the quote, three sales is good business | You're 3 short and the buyer keeps wanting more.
+ Raise both prices | Right. The buys are evidence of a higher value, and higher prices also draw sellers to you.
- Lower the ask to sell more | That hands more to the trader who seems to know something.
@end

## What you're holding

Your **inventory** is what you've bought minus what you've sold. Holding 5, you'd like the next trade to be a sale. So you move both quotes **down**: your ask gets more attractive and your bid less. This is called **skewing**.

@code py Skew your quotes
You quote `width` apart around `fair - skew * inventory`. At `limit` units or more, stop buying (bid `None`). At `-limit` or less, stop selling. Return `(bid, ask)`.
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
check("holding: both lower", quote(100, 2, 4, 0.5, 10), (97.0, 99.0))
check("short: both higher", quote(100, 2, -4, 0.5, 10), (101.0, 103.0))
check("full: no more buying", quote(100, 2, 10, 0.5, 10), (None, 96.0))
check("short limit: no more selling", quote(100, 2, -12, 0.5, 10), (105.0, None))
== hint
Holding too much means you want to sell, so lower both prices.
== why
You give up a little expected profit for less risk. A limit caps the damage when your fair value is badly wrong.
@end

## How far to skew

Avellaneda and Stoikov (2008) worked out a skew from a model. They call the price you should centre on the **reservation price**.

@rule Reservation price
```math
r = s - q\,\gamma\,\sigma^2\,(T - t)
```

- \( s \): the current mid price.
- \( q \): your inventory, negative if you're short.
- \( \gamma \) (gamma): how much you dislike risk. You choose it.
- \( \sigma \): how much the price jumps about, so \( \sigma^2 \) is its variance per unit of time.
- \( T - t \): the time left until you stop.
@end

With s = 100, q = 5, γ = 0.1, σ = 2 and half the day left, r = 100 − 5 × 0.1 × 4 × 0.5 = 99.

@code py Centre your quotes
Write `reservation(s, q, gamma, sigma, left)`.
== starter
def reservation(s, q, gamma, sigma, left):
    return s
== solution
def reservation(s, q, gamma, sigma, left):
    return s - q * gamma * sigma ** 2 * left
== tests
check("the example", round(reservation(100, 5, 0.1, 2, 0.5), 6), 99.0)
check("flat: the mid itself", reservation(100, 0, 0.1, 2, 1), 100)
check("short: above the mid", round(reservation(100, -5, 0.1, 2, 0.5), 6), 101.0)
check("no time left", reservation(100, 5, 0.1, 2, 0), 100)
== wrong
def reservation(s, q, gamma, sigma, left):
    return s - q * gamma * sigma * left
== hint
The formula uses the variance, which is `sigma ** 2`.
== why
More inventory, more volatility and more time to be hurt all push the centre further from the mid. The model assumes a particular random price and order flow, so treat its number as a guide.
@end

## Width is not a shield

Wider quotes help when you're less sure of the value or when more traders may be informed. They also mean fewer trades. And if only the informed find your price worth taking, a wide quote still loses on each of those.

@chat An interview: quote me the number of floors
Priya, the interviewer, asks you to make a market on the number of floors in a made-up tower she has in mind.
== goal
4
== script
[a] Priya: Make me a market.
> My fair value is about 40, and I'm very unsure. I'll quote 30 at 50, one unit. -> first (2) Estimate, confidence, two prices and a size.
> It's 37. -> bad (-2) One number isn't a market, and it claims a certainty you don't have.
[first] Priya: I buy at 50.
> So I'm short 1 and you may know more. I move up: 45 at 60. -> up (2) You said your position and updated towards the trade.
> Fine, still 30 at 50. -> stuck (-2) You ignored what the trade told you.
[up] Priya: I buy again at 60.
> Two buys. I'm short 2, so I raise to 58 at 75, and I'd like to buy some back. -> good (2) Position, direction and reason, out loud.
> I refuse to quote more. -> quit (-1) Widening or a smaller size keeps you in the conversation.
[bad] Priya: Interesting. So you'd bet anything on 37?
END She moves on. A quote needs a range that reflects what you don't know.
[stuck] Priya: I buy at 50 again. And again.
END You're deep short at a price she clearly thinks is too low.
[quit] Priya: That's a shame.
END You protected yourself, but showed no way of managing the risk.
[good] Priya: The answer was 70. Nicely followed.
END Your quotes walked towards the value without needing to know it.
== debrief
Say your fair value, how sure you are and your position. After each trade, move and explain why.
@end

@ask
? Do real market makers earn the whole spread?
No. Fees, price moves and informed flow take part of it, sometimes more than all of it.
? How do I make a first quote with no idea?
Break the question into parts you can estimate, then quote wide around the result and narrow as you learn.
@end

@card Someone buys from you. What happens to your quotes? :: They move up: the buyer may know something, and you now hold less.
@card Why is there a spread even with no costs? :: Some traders know more, and the loss to them has to be covered by the others.
@card How do you skew when holding too much? :: Lower both prices, so a sale is more likely than another purchase.
