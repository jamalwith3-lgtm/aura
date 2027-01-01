window.CARDS = [
 {
  "id": "d01q0",
  "front": "Who usually takes the other side of a small market order in a busy ETF?",
  "back": "A market maker or another liquidity provider. Market makers post buy and sell prices all day and earn the spread between them.",
  "week": 1,
  "day": 1,
  "source": "Course, day 1 quiz"
 },
 {
  "id": "d01q1",
  "front": "In this project's tests, what happened to the price edge after very large trades?",
  "back": "It faded to almost zero within about a second. The edge halved within a tenth of a second, faster than a home connection can act.",
  "week": 1,
  "day": 1,
  "source": "Course, day 1 quiz"
 },
 {
  "id": "d02q0",
  "front": "What does a central counterparty (clearing house) do?",
  "back": "Stands between buyer and seller so one failure does not hit the other. It guarantees both sides of each trade until settlement.",
  "week": 1,
  "day": 2,
  "source": "Course, day 2 quiz"
 },
 {
  "id": "d02q1",
  "front": "Which regulator supervises firms in the DIFC?",
  "back": "DFSA. FSRA covers ADGM in Abu Dhabi and VARA covers virtual assets in Dubai.",
  "week": 1,
  "day": 2,
  "source": "Course, day 2 quiz"
 },
 {
  "id": "d03q0",
  "front": "Bid 100.00, ask 100.02. What is the spread in basis points?",
  "back": "About 2 bp. 0.02 / 100.01 × 10,000 ≈ 2 bp.",
  "week": 1,
  "day": 3,
  "source": "Course, day 3 quiz"
 },
 {
  "id": "d03q1",
  "front": "How does a market maker mainly earn money?",
  "back": "By buying near the bid and selling near the ask. It earns the spread while managing inventory risk.",
  "week": 1,
  "day": 3,
  "source": "Course, day 3 quiz"
 },
 {
  "id": "d04q0",
  "front": "You must be sure to get out today, whatever the price. Which order fits?",
  "back": "Market order. A market order trades certainty of a fill for less price control.",
  "week": 1,
  "day": 4,
  "source": "Course, day 4 quiz"
 },
 {
  "id": "d04q1",
  "front": "A stock with your stop at $95 opens at $90 after bad news. Roughly where does a plain stop order fill?",
  "back": "Near $90. A stop turns into a market order and fills at the next available price.",
  "week": 1,
  "day": 4,
  "source": "Course, day 4 quiz"
 },
 {
  "id": "d05q0",
  "front": "A $2,000 Bitcoin round trip at 0.60% per side costs about:",
  "back": "$24. 0.60% × $2,000 = $12 per side, so $24 for buy plus sell.",
  "week": 1,
  "day": 5,
  "source": "Course, day 5 quiz"
 },
 {
  "id": "d05q1",
  "front": "Why does a $200 CNDX order cost 85 bp at IBKR Tiered?",
  "back": "The $1.70 minimum fee is large relative to $200. $1.70 / $200 = 0.85%.",
  "week": 1,
  "day": 5,
  "source": "Course, day 5 quiz"
 },
 {
  "id": "d06q0",
  "front": "You trade 250 round trips a year at 0.20% each. Rough yearly drag?",
  "back": "About 50%. 250 × 0.20% = 50% of capital per year before any edge.",
  "week": 1,
  "day": 6,
  "source": "Course, day 6 quiz"
 },
 {
  "id": "d06q3",
  "front": "What is a no-trade band?",
  "back": "A rule to skip rebalances that are too small to justify the fee. It stops minimum fees from eating a small account. The AED 1,000 backtest used a 10-point band: trade only when a part is more than 10 percentage points from its target, or a signal flips.",
  "week": 1,
  "day": 6,
  "source": "Course, day 6 quiz"
 },
 {
  "id": "d07q0",
  "front": "In an IBKR margin account under $25k still on the old rule, how many day trades are allowed in 5 business days?",
  "back": "3. The pattern-day-trader rule allows 3; IBKR applies it to non-US residents.",
  "week": 1,
  "day": 7,
  "source": "Course, day 7 quiz"
 },
 {
  "id": "d07q1",
  "front": "Which account type avoids the pattern-day-trader rule?",
  "back": "A cash account. The rule is a margin-account rule; cash accounts trade only settled cash.",
  "week": 1,
  "day": 7,
  "source": "Course, day 7 quiz"
 },
 {
  "id": "d08q0",
  "front": "$10,000 account, 1% risk, entry $50, stop $48. How many shares?",
  "back": "50. $100 risk / $2 per share = 50 shares.",
  "week": 2,
  "day": 8,
  "source": "Course, day 8 quiz"
 },
 {
  "id": "d08q1",
  "front": "After 100 straight losses at 1% of current equity, roughly what is left?",
  "back": "About 37%. 0.99^100 ≈ 0.366; the video's 'lose 100 times' claim only holds for 1% of starting capital.",
  "week": 2,
  "day": 8,
  "source": "Course, day 8 quiz"
 },
 {
  "id": "d09q0",
  "front": "After a −50% loss, what gain gets you back to even?",
  "back": "+100%. 1 / 0.5 − 1 = 1, so you must double.",
  "week": 2,
  "day": 9,
  "source": "Course, day 9 quiz"
 },
 {
  "id": "d09q3",
  "front": "What was the Nasdaq-100's fall from 2000 to 2002 (QQQ, adjusted)?",
  "back": "About −83%. This crash is outside the plan's 2011-2026 test period.",
  "week": 2,
  "day": 9,
  "source": "Course, day 9 quiz"
 },
 {
  "id": "d10q0",
  "front": "How do you turn daily stock volatility into yearly volatility?",
  "back": "Multiply by the square root of about 252. Volatility grows with the square root of time.",
  "week": 2,
  "day": 10,
  "source": "Course, day 10 quiz"
 },
 {
  "id": "d10q1",
  "front": "Bitcoin's yearly volatility was about 67% and QQQ's about 21%. Roughly how do their swings compare?",
  "back": "Bitcoin swings about three times as much. 67 / 21 ≈ 3.2.",
  "week": 2,
  "day": 10,
  "source": "Course, day 10 quiz"
 },
 {
  "id": "d11q0",
  "front": "A rule wins 40% at +2R and loses 60% at −1R. EV before costs?",
  "back": "+0.2R. 0.4 × 2 − 0.6 × 1 = 0.2.",
  "week": 2,
  "day": 11,
  "source": "Course, day 11 quiz"
 },
 {
  "id": "d11q1",
  "front": "A rule wins 80% of trades. Can it still lose money?",
  "back": "Yes, if the losses are large enough. 80% × 0.5R − 20% × 3R = −0.2R.",
  "week": 2,
  "day": 11,
  "source": "Course, day 11 quiz"
 },
 {
  "id": "d12q0",
  "front": "What share of Taiwanese day traders were predictably profitable after fees?",
  "back": "Fewer than 1%. Barber, Lee, Liu and Odean (2014).",
  "week": 2,
  "day": 12,
  "source": "Course, day 12 quiz"
 },
 {
  "id": "d12q1",
  "front": "ESMA found what share of EU retail CFD accounts lose money?",
  "back": "74-89%. This led to EU leverage limits in 2018.",
  "week": 2,
  "day": 12,
  "source": "Course, day 12 quiz"
 },
 {
  "id": "d13q0",
  "front": "At 5:1 leverage, what adverse move wipes out your margin?",
  "back": "About 20%. 1 / 5 = 20%.",
  "week": 2,
  "day": 13,
  "source": "Course, day 13 quiz"
 },
 {
  "id": "d13q1",
  "front": "With a 50% win rate over 100 trades, what is a typical longest losing streak (own simulation)?",
  "back": "About 6. Streaks of 6 or more happen in most runs.",
  "week": 2,
  "day": 13,
  "source": "Course, day 13 quiz"
 },
 {
  "id": "d14q0",
  "front": "Which habit has the strongest evidence in the research?",
  "back": "Trading less. The heaviest-trading US households lagged the market by 6.5 points a year in 1991-96 (Barber and Odean).",
  "week": 2,
  "day": 14,
  "source": "Course, day 14 quiz"
 },
 {
  "id": "d14q2",
  "front": "Is there direct evidence that daily loss limits improve results?",
  "back": "No direct study was found. They are measurement tools, not proven edges.",
  "week": 2,
  "day": 14,
  "source": "Course, day 14 quiz"
 },
 {
  "id": "d15q0",
  "front": "How is the Nasdaq-100 weighted?",
  "back": "By market value, with caps on the largest names. Bigger companies count more.",
  "week": 3,
  "day": 15,
  "source": "Course, day 15 quiz"
 },
 {
  "id": "d15q1",
  "front": "In Buffett's 2008-2017 bet, how did the S&P 500 index fund do against five funds of hedge funds?",
  "back": "+125.8% vs +2.8% to +87.7%. Low fees and no manager risk helped the index fund.",
  "week": 3,
  "day": 15,
  "source": "Course, day 15 quiz"
 },
 {
  "id": "d16q0",
  "front": "What is the TER?",
  "back": "The fund's yearly running cost, taken inside the fund. It reduces the fund's return every year.",
  "week": 3,
  "day": 16,
  "source": "Course, day 16 quiz"
 },
 {
  "id": "d16q1",
  "front": "Why might a non-US person prefer an Irish UCITS fund to a US-listed ETF?",
  "back": "To avoid US estate tax exposure and reduce dividend withholding. US-listed ETFs are US assets for estate tax.",
  "week": 3,
  "day": 16,
  "source": "Course, day 16 quiz"
 },
 {
  "id": "d17q0",
  "front": "What does a correlation of about 0.29 between QQQ and Bitcoin mean?",
  "back": "They move together only loosely. Low correlation is what makes mixing help.",
  "week": 3,
  "day": 17,
  "source": "Course, day 17 quiz"
 },
 {
  "id": "d17q1",
  "front": "What happened when gold and Treasuries were added to the plan in the tests?",
  "back": "Worst drop fell to −14.4% and return fell to 13.7% a year. Lower risk came with lower return; Sharpe stayed similar.",
  "week": 3,
  "day": 17,
  "source": "Course, day 17 quiz"
 },
 {
  "id": "d18q0",
  "front": "What was the 3-month T-bill rate on 28 Dec 2026 (FRED DTB3)?",
  "back": "4.36%. It changes with US policy rates.",
  "week": 3,
  "day": 18,
  "source": "Course, day 18 quiz"
 },
 {
  "id": "d18q1",
  "front": "In the backtest code, when is an asset held?",
  "back": "When its 12-month return beats the T-bill return over the same 12 months. T-bills act as the hurdle.",
  "week": 3,
  "day": 18,
  "source": "Course, day 18 quiz"
 },
 {
  "id": "d19q0",
  "front": "Who controls a Bitcoin balance?",
  "back": "Whoever holds the private key. Lost or stolen keys usually mean lost coins.",
  "week": 3,
  "day": 19,
  "source": "Course, day 19 quiz"
 },
 {
  "id": "d19q1",
  "front": "Bitcoin's yearly volatility was about 67%. How does that compare with the Nasdaq-100?",
  "back": "About three times higher. 67% vs 21%.",
  "week": 3,
  "day": 19,
  "source": "Course, day 19 quiz"
 },
 {
  "id": "d20q1",
  "front": "Why can cash-and-carry lose money despite being hedged?",
  "back": "An exchange failure can wipe out both legs. The hedge removes price risk, not venue risk.",
  "week": 3,
  "day": 20,
  "source": "Course, day 20 quiz"
 },
 {
  "id": "d20q2",
  "front": "Can a lost private key be rebuilt from your public address?",
  "back": "No. That is why key loss is final.",
  "week": 3,
  "day": 20,
  "source": "Course, day 20 quiz"
 },
 {
  "id": "d21q0",
  "front": "What does the T-bill leg add to the plan?",
  "back": "Interest and a safe place when trends turn down. Unused weight goes to T-bills.",
  "week": 3,
  "day": 21,
  "source": "Course, day 21 quiz"
 },
 {
  "id": "d21q1",
  "front": "What did adding gold and Treasuries do in the deep-check tests?",
  "back": "Cut the worst drop to −14.4% and the return to 13.7% a year. Lower risk, lower return.",
  "week": 3,
  "day": 21,
  "source": "Course, day 21 quiz"
 },
 {
  "id": "d22q0",
  "front": "Your plan holds the Nasdaq-100 based on its own 12-month return. Which kind of momentum is that?",
  "back": "Absolute (time-series) momentum. Each asset is judged on its own trend.",
  "week": 4,
  "day": 22,
  "source": "Course, day 22 quiz"
 },
 {
  "id": "d22q2",
  "front": "What happened to trend following in 2010-2016 in that study?",
  "back": "It earned only about 3.3% a year above cash. Weak stretches can last years.",
  "week": 4,
  "day": 22,
  "source": "Course, day 22 quiz"
 },
 {
  "id": "d23q0",
  "front": "What is a whipsaw?",
  "back": "Getting in and out of a choppy market at bad prices. Trend rules pay for whipsaws in sideways markets.",
  "week": 4,
  "day": 23,
  "source": "Course, day 23 quiz"
 },
 {
  "id": "d23q1",
  "front": "In how many of the 15 full years did the plan make 16% or less (backtest)?",
  "back": "7. The average hides many ordinary years.",
  "week": 4,
  "day": 23,
  "source": "Course, day 23 quiz"
 },
 {
  "id": "d24q0",
  "front": "If Bitcoin fails its trend test, where does its weight go?",
  "back": "To T-bills. Unused weight is parked in T-bills.",
  "week": 4,
  "day": 24,
  "source": "Course, day 24 quiz"
 },
 {
  "id": "d24q1",
  "front": "Nasdaq volatility 20%, Bitcoin 60%, both pass. Nasdaq weight?",
  "back": "75%. Weights follow 1/volatility: (1/20) / (1/20 + 1/60) = 0.75, so 75% Nasdaq-100 and 25% Bitcoin.",
  "week": 4,
  "day": 24,
  "source": "Course, day 24 quiz"
 },
 {
  "id": "d25q0",
  "front": "What should you do before placing any month-end order?",
  "back": "Record the signal in a timestamped log. Recording first proves you followed the rules.",
  "week": 4,
  "day": 25,
  "source": "Course, day 25 quiz"
 },
 {
  "id": "d25q2",
  "front": "Why use a no-trade band at $2k?",
  "back": "Minimum fees would otherwise cost about 1% a year. $1.70 per order is large on small top-ups.",
  "week": 4,
  "day": 25,
  "source": "Course, day 25 quiz"
 },
 {
  "id": "d26q0",
  "front": "Of 8,080 trend rules in the video, how many survived a correction for the number of tries?",
  "back": "10. Most good-looking results were luck.",
  "week": 4,
  "day": 26,
  "source": "Course, day 26 quiz"
 },
 {
  "id": "d26q3",
  "front": "Why can't the resampled history show a worse crash than the sample?",
  "back": "It only reshuffles past months. Hence the −40% to −50% allowance.",
  "week": 4,
  "day": 26,
  "source": "Course, day 26 quiz"
 },
 {
  "id": "d27q0",
  "front": "On a $10,000 account, what does a −34% drop leave?",
  "back": "$6,600. 10,000 × 0.66 = 6,600.",
  "week": 4,
  "day": 27,
  "source": "Course, day 27 quiz"
 },
 {
  "id": "d27q2",
  "front": "Why does the forward guess allow for −40% to −50%?",
  "back": "The test period lacks a dot-com-style crash. The Nasdaq-100 fell about 83% in 2000-2002.",
  "week": 4,
  "day": 27,
  "source": "Course, day 27 quiz"
 },
 {
  "id": "d28q3",
  "front": "What did the research say about paying for signal groups or order-flow software?",
  "back": "Nothing in it supports paying for them. Order-flow and volume rules all failed after costs in the tests.",
  "week": 4,
  "day": 28,
  "source": "Course, day 28 quiz"
 },
 {
  "id": "d28q0",
  "front": "Why does a withdrawal during a drawdown hurt more than the same withdrawal at a peak?",
  "back": "It sells near the bottom, so less money is left to recover. With withdrawals, the order of returns matters as well as the average (sequence risk).",
  "week": 4,
  "day": 28,
  "source": "Course, day 28 quiz"
 },
 {
  "id": "d29q0",
  "front": "Why do you shift the signal by one period?",
  "back": "So each decision uses only prices known at the time. Without the shift the test trades on a price it could not have known (look-ahead bias).",
  "week": 5,
  "day": 29,
  "source": "Course, day 29 quiz"
 },
 {
  "id": "d29q2",
  "front": "When should you write down the rules?",
  "back": "Before running the test. Changing rules after seeing results fits the past instead of testing an idea.",
  "week": 5,
  "day": 29,
  "source": "Course, day 29 quiz"
 },
 {
  "id": "d30q0",
  "front": "At 0.60% per side, how far must a round-trip crypto trade move to break even?",
  "back": "1.2%. You pay 0.60% to enter and 0.60% to exit, so 1.2% in total.",
  "week": 5,
  "day": 30,
  "source": "Course, day 30 quiz"
 },
 {
  "id": "d30q2",
  "front": "A strategy earns +8 bp gross per trade and costs 15 bp per trade. Its net result per trade is:",
  "back": "−7 bp. Net equals gross minus costs: 8 − 15 = −7 bp.",
  "week": 5,
  "day": 30,
  "source": "Course, day 30 quiz"
 },
 {
  "id": "d31q1",
  "front": "You re-tune your rules after seeing the out-of-sample result. That period is now:",
  "back": "In-sample. Once results shaped the rules, the data is no longer unseen.",
  "week": 5,
  "day": 31,
  "source": "Course, day 31 quiz"
 },
 {
  "id": "d31q2",
  "front": "Why is the plan's May 2022-Dec 2026 result not a true out-of-sample test?",
  "back": "The rules were known when the test was run. A true OOS test needs rules fixed before the period is seen.",
  "week": 5,
  "day": 31,
  "source": "Course, day 31 quiz"
 },
 {
  "id": "d32q0",
  "front": "You test 100 random rules at the usual significance bar. About how many look significant by chance?",
  "back": "About 5. At a 5% false-positive rate, about 5 of 100 pass by luck.",
  "week": 5,
  "day": 32,
  "source": "Course, day 32 quiz"
 },
 {
  "id": "d32q1",
  "front": "McLean and Pontiff found published anomaly returns fell by about how much after publication?",
  "back": "58%. They reported a 58% decline after publication.",
  "week": 5,
  "day": 32,
  "source": "Course, day 32 quiz"
 },
 {
  "id": "d33q0",
  "front": "A rule earns +24 bp per trade with a 95% CI of −12 to +57 bp. What can you say?",
  "back": "It cannot be told apart from luck yet. A CI that includes zero means chance is a plausible explanation.",
  "week": 5,
  "day": 33,
  "source": "Course, day 33 quiz"
 },
 {
  "id": "d33q1",
  "front": "What narrows a confidence interval most reliably?",
  "back": "More trades. The width shrinks with the square root of the number of trades.",
  "week": 5,
  "day": 33,
  "source": "Course, day 33 quiz"
 },
 {
  "id": "d34q0",
  "front": "You try 1,000 zero-skill strategies over 15 years. The best Sharpe from luck alone is about:",
  "back": "0.84. Own simulation: the expected best of 1,000 is about 0.84.",
  "week": 5,
  "day": 34,
  "source": "Course, day 34 quiz"
 },
 {
  "id": "d34q1",
  "front": "What does the deflated Sharpe ratio adjust for?",
  "back": "The number of variants tried, test length and fat tails. It corrects the Sharpe for selection, sample length and non-normal returns.",
  "week": 5,
  "day": 34,
  "source": "Course, day 34 quiz"
 },
 {
  "id": "d35q0",
  "front": "Equal weights made 48.9%/yr but the plan keeps inverse volatility. Why?",
  "back": "Equal weights had a −55.6% worst drop and a lower Sharpe. The higher return came with a much deeper drop and worse risk-adjusted result.",
  "week": 5,
  "day": 35,
  "source": "Course, day 35 quiz"
 },
 {
  "id": "d35q1",
  "front": "Of the many add-on ideas tested in the own research, how many were adopted into the plan?",
  "back": "None. None earned a place; two SPY ideas reached paper-test only.",
  "week": 5,
  "day": 35,
  "source": "Course, day 35 quiz"
 },
 {
  "id": "d36q0",
  "front": "Nasdaq volatility is 20% and Bitcoin's is 60%. Inverse-volatility weights are:",
  "back": "75% / 25%. Raw scores 1/0.20 = 5 and 1/0.60 = 1.67; 5 / 6.67 = 75% and 1.67 / 6.67 = 25%.",
  "week": 6,
  "day": 36,
  "source": "Course, day 36 quiz"
 },
 {
  "id": "d36q1",
  "front": "What does volatility tell you?",
  "back": "The typical size of moves. It measures size of swings, not direction.",
  "week": 6,
  "day": 36,
  "source": "Course, day 36 quiz"
 },
 {
  "id": "d37q1",
  "front": "The VIX/VIX3M filter's Sharpe moved from 1.27 to 1.41 when timing shifted one day. This means:",
  "back": "It is fragile. Results that depend on one day's timing are not reliable.",
  "week": 6,
  "day": 37,
  "source": "Course, day 37 quiz"
 },
 {
  "id": "d38q0",
  "front": "A call buyer paid $2. What is the most they can lose?",
  "back": "$2. The buyer's loss is capped at the premium.",
  "week": 6,
  "day": 38,
  "source": "Course, day 38 quiz"
 },
 {
  "id": "d38q3",
  "front": "A $105 call costs $2 and the stock ends at $130. The buyer's profit is:",
  "back": "$23. Intrinsic value $25 minus the $2 premium equals $23.",
  "week": 6,
  "day": 38,
  "source": "Course, day 38 quiz"
 },
 {
  "id": "d39q0",
  "front": "What happened to XIV on 5 Feb 2018?",
  "back": "It lost 96.3% and was shut down. The issuer's notice records the 96.3% loss and the shutdown.",
  "week": 6,
  "day": 39,
  "source": "Course, day 39 quiz"
 },
 {
  "id": "d39q1",
  "front": "Put-writing (Cboe PUT, gross) from 2007-2026 compared with SPY:",
  "back": "Lower return and lower Sharpe, smaller worst drop. 7.1%/yr and Sharpe 0.45 versus 10.6% and 0.53; worst drop −37% versus −55%.",
  "week": 6,
  "day": 39,
  "source": "Course, day 39 quiz"
 },
 {
  "id": "d40q0",
  "front": "One MNQ is about $55.5k notional. On a $10k account that is about:",
  "back": "5.6x. 55.5 divided by 10 is about 5.6x.",
  "week": 6,
  "day": 40,
  "source": "Course, day 40 quiz"
 },
 {
  "id": "d40q1",
  "front": "Why do futures carry leverage?",
  "back": "You post only margin and settle daily. A small deposit controls the full notional value.",
  "week": 6,
  "day": 40,
  "source": "Course, day 40 quiz"
 },
 {
  "id": "d41q1",
  "front": "VARA's cap on retail crypto derivatives leverage is:",
  "back": "5:1. The VARA rulebook caps retail at 5:1 (at least 20% initial margin).",
  "week": 6,
  "day": 41,
  "source": "Course, day 41 quiz"
 },
 {
  "id": "d41q3",
  "front": "Cash-and-carry earned 2.6%/yr in Nov 2024-Nov 2026. Compared with T-bills:",
  "back": "Lower (about 4%). It earned less than T-bills while taking venue risk.",
  "week": 6,
  "day": 41,
  "source": "Course, day 41 quiz"
 },
 {
  "id": "d42q0",
  "front": "At 5x leverage, roughly what adverse move erases your margin?",
  "back": "20%. 100% divided by 5 is 20%, before fees and early liquidation.",
  "week": 6,
  "day": 42,
  "source": "Course, day 42 quiz"
 },
 {
  "id": "d42q1",
  "front": "The DFSA retail CFD cap for crypto is:",
  "back": "2:1. DFSA and FSRA cap retail crypto CFDs at 2:1.",
  "week": 6,
  "day": 42,
  "source": "Course, day 42 quiz"
 },
 {
  "id": "d43q0",
  "front": "Why do footprint charts look convincing in hindsight?",
  "back": "Buying pressure and price move in the same moment. Flow and price are correlated at the same time (0.42-0.69), not ahead of time.",
  "week": 7,
  "day": 43,
  "source": "Course, day 43 quiz"
 },
 {
  "id": "d43q1",
  "front": "The edge after following large trades is about how big at a 1-second delay?",
  "back": "+0.07 bp. It falls from +1.14 bp with no delay to +0.07 bp at 1 second, gross.",
  "week": 7,
  "day": 43,
  "source": "Course, day 43 quiz"
 },
 {
  "id": "d44q0",
  "front": "How did the 8 volume-profile rules on BTC 5-minute data do?",
  "back": "All lost. All eight lost after costs.",
  "week": 7,
  "day": 44,
  "source": "Course, day 44 quiz"
 },
 {
  "id": "d44q1",
  "front": "The VWAP-cross strategy with realistic costs:",
  "back": "Lost in every free-data version except a too-short 18-day sample. Only an 18-day sample was positive, too short to judge.",
  "week": 7,
  "day": 44,
  "source": "Course, day 44 quiz"
 },
 {
  "id": "d45q0",
  "front": "The BTC opening-range breakout earned +7 to +10 bp gross. Costs were 10-22 bp. Net it:",
  "back": "Lost money. Costs were larger than the gross edge.",
  "week": 7,
  "day": 45,
  "source": "Course, day 45 quiz"
 },
 {
  "id": "d45q1",
  "front": "In the US summer, the US cash session in Dubai time is:",
  "back": "17:30-00:00. 17:30-00:00 in US summer; 18:30-01:00 in US winter.",
  "week": 7,
  "day": 45,
  "source": "Course, day 45 quiz"
 },
 {
  "id": "d46q0",
  "front": "Of Brazilians who day traded mini-index futures on 300+ days, about how many lost money?",
  "back": "97%. Chague, De-Losso and Giovannetti found 97% lost.",
  "week": 7,
  "day": 46,
  "source": "Course, day 46 quiz"
 },
 {
  "id": "d46q1",
  "front": "SEBI found what share of Indian individual F&O traders lost over FY22-FY24?",
  "back": "93%. SEBI's 2024 study reported 93%.",
  "week": 7,
  "day": 46,
  "source": "Course, day 46 quiz"
 },
 {
  "id": "d47q0",
  "front": "Which record is the most checkable?",
  "back": "Berkshire's SEC-filed annual report. Regulator filings are tier A evidence.",
  "week": 7,
  "day": 47,
  "source": "Course, day 47 quiz"
 },
 {
  "id": "d47q1",
  "front": "A contest has 338 entrants. The winner's one-year return mainly shows:",
  "back": "The best of many one-year draws. One year among hundreds of entrants can't separate skill from luck.",
  "week": 7,
  "day": 47,
  "source": "Course, day 47 quiz"
 },
 {
  "id": "d48q0",
  "front": "In 2025, about what share of Topstep participants were ever paid?",
  "back": "About 17%. 51.8% reached Funded and 33.3% of those were paid: about 17%.",
  "week": 7,
  "day": 48,
  "source": "Course, day 48 quiz"
 },
 {
  "id": "d48q2",
  "front": "A YouTuber shows $1.3M in payouts. What is missing to judge it?",
  "back": "Fees spent on evaluations, so the net result. Payouts are gross; net needs the evaluation costs subtracted.",
  "week": 7,
  "day": 48,
  "source": "Course, day 48 quiz"
 },
 {
  "id": "d49q0",
  "front": "The viral AI Bitcoin strategy, rebuilt with a train/test split, did what out-of-sample?",
  "back": "−60% while buy-and-hold made +41%. It lost 60% on unseen data (Sharpe −2.64).",
  "week": 7,
  "day": 49,
  "source": "Course, day 49 quiz"
 },
 {
  "id": "d49q1",
  "front": "The independent Kronos test found a Bitcoin direction hit rate of:",
  "back": "50.0%. 50.0% is no better than a coin flip, on a small sample.",
  "week": 7,
  "day": 49,
  "source": "Course, day 49 quiz"
 },
 {
  "id": "d50q0",
  "front": "Why hide dates in the simulator?",
  "back": "So memory of what happened next can't guide decisions. Hindsight makes any rule look easy; hidden dates remove it.",
  "week": 8,
  "day": 50,
  "source": "Course, day 50 quiz"
 },
 {
  "id": "d50q1",
  "front": "A drill ends with a profit and three rule breaks. It is:",
  "back": "A fail. Drills score rule-following, not profit.",
  "week": 8,
  "day": 50,
  "source": "Course, day 50 quiz"
 },
 {
  "id": "d51q0",
  "front": "Slippage in your log means:",
  "back": "Fill price minus the model price. It measures how far your real fill was from the price the backtest used.",
  "week": 8,
  "day": 51,
  "source": "Course, day 51 quiz"
 },
 {
  "id": "d51q1",
  "front": "Why record the signal before trading it?",
  "back": "It proves the rule was followed, not adjusted afterwards. A timestamp before the trade keeps you honest with yourself.",
  "week": 8,
  "day": 51,
  "source": "Course, day 51 quiz"
 },
 {
  "id": "d52q0",
  "front": "About how much time does the plan need each month?",
  "back": "One hour. Monthly signals, a few orders and a log take about an hour.",
  "week": 8,
  "day": 52,
  "source": "Course, day 52 quiz"
 },
 {
  "id": "d52q1",
  "front": "In the US winter, the US cash session in Dubai time is:",
  "back": "18:30-01:00. It shifts an hour later when the US leaves daylight saving time.",
  "week": 8,
  "day": 52,
  "source": "Course, day 52 quiz"
 },
 {
  "id": "d53q0",
  "front": "A losing month while following the rules is:",
  "back": "Normal information about the market. Losses happen in every strategy; rule breaks are the thing to fix.",
  "week": 8,
  "day": 53,
  "source": "Course, day 53 quiz"
 },
 {
  "id": "d53q1",
  "front": "Which counter-rule fits revenge trading?",
  "back": "Size is set by the formula, not the last result. Fixed sizing removes the urge to win back losses quickly.",
  "week": 8,
  "day": 53,
  "source": "Course, day 53 quiz"
 },
 {
  "id": "d54q0",
  "front": "After a −50% drop, what gain do you need to get back to even?",
  "back": "+100%. Half the money must double: 1/(1 − 0.5) − 1 = 100%.",
  "week": 8,
  "day": 54,
  "source": "Course, day 54 quiz"
 },
 {
  "id": "d54q1",
  "front": "A −34% drop on a $10k account is:",
  "back": "−$3,400. 34% of $10,000 is $3,400.",
  "week": 8,
  "day": 54,
  "source": "Course, day 54 quiz"
 },
 {
  "id": "d55q0",
  "front": "Tracking difference is:",
  "back": "Your return minus the model's return for the same month. It measures how far your account drifted from the model.",
  "week": 8,
  "day": 55,
  "source": "Course, day 55 quiz"
 },
 {
  "id": "d55q1",
  "front": "Your costs are higher than the backtest assumed. What follows?",
  "back": "The backtest's net return is too high for you. Re-run the test at your real costs and reduce small orders.",
  "week": 8,
  "day": 55,
  "source": "Course, day 55 quiz"
 },
 {
  "id": "d56q0",
  "front": "What is the first step of the practice month?",
  "back": "Write the signal and weights. Signals and weights come first, then the private log.",
  "week": 8,
  "day": 56,
  "source": "Course, day 56 quiz"
 },
 {
  "id": "d56q1",
  "front": "A good practice month is judged mainly by:",
  "back": "Zero rule breaks and a complete log. Today tests process, not results.",
  "week": 8,
  "day": 56,
  "source": "Course, day 56 quiz"
 },
 {
  "id": "d57q0",
  "front": "Which regulator covers the DIFC?",
  "back": "DFSA. The DFSA regulates firms in the Dubai International Financial Centre.",
  "week": 9,
  "day": 57,
  "source": "Course, day 57 quiz"
 },
 {
  "id": "d57q1",
  "front": "In an IBKR margin account under $25k still on the old PDT rule, how many day trades are allowed in 5 business days?",
  "back": "3. The old rule allows at most 3 day trades in 5 business days.",
  "week": 9,
  "day": 57,
  "source": "Course, day 57 quiz"
 },
 {
  "id": "d58q0",
  "front": "Which is the strongest evidence of a trader's results?",
  "back": "A broker statement with net results. Statements show real, complete, net numbers; screenshots are selected.",
  "week": 9,
  "day": 58,
  "source": "Course, day 58 quiz"
 },
 {
  "id": "d58q1",
  "front": "Someone offers to trade your account if you share your login. This is:",
  "back": "A red flag. Never share logins or let unlicensed people trade your money.",
  "week": 9,
  "day": 58,
  "source": "Course, day 58 quiz"
 },
 {
  "id": "d59q0",
  "front": "Why make the first rebalance at half size?",
  "back": "To test routine, fees and fills with less money at risk. Real money behaves differently from simulation; half size limits the cost of mistakes. With about AED 1,000, buy in one order instead: two small orders pay the $1.70 minimum twice.",
  "week": 9,
  "day": 59,
  "source": "Course, day 59 quiz"
 },
 {
  "id": "d59q1",
  "front": "The turn-of-the-month and RSI(2) ideas should be:",
  "back": "Kept on paper. Their out-of-sample confidence intervals include zero.",
  "week": 9,
  "day": 59,
  "source": "Course, day 59 quiz"
 },
 {
  "id": "d60q3",
  "front": "A rule's out-of-sample result is +24 bp per trade with a CI of −12 to +57 bp. Verdict:",
  "back": "Paper-test only; can't rule out luck. Day 33: a CI that includes zero leaves luck as an explanation.",
  "week": 9,
  "day": 60,
  "source": "Course, day 60 quiz"
 },
 {
  "id": "d60q0",
  "front": "A backtest uses this month's close to decide this month's position. What is wrong?",
  "back": "Look-ahead bias: the signal needs a one-period shift. Day 29: decisions must use only information available at the time.",
  "week": 9,
  "day": 60,
  "source": "Course, day 60 quiz"
 },
 {
  "id": "g-basis-point-bp",
  "front": "What does \"Basis point (bp)\" mean?",
  "back": "One hundredth of 1%: 10 bp = 0.10%.",
  "week": 1,
  "day": 3,
  "source": "Glossary"
 },
 {
  "id": "g-bar",
  "front": "What does \"Bar\" mean?",
  "back": "One row of price data for a fixed period, e.g., a 1-minute or 1-day bar.",
  "week": 1,
  "day": 3,
  "source": "Glossary"
 },
 {
  "id": "g-backtest",
  "front": "What does \"Backtest\" mean?",
  "back": "Running fixed rules on past prices to see what would have happened.",
  "week": 1,
  "day": 1,
  "source": "Glossary"
 },
 {
  "id": "g-in-sample-out-of-sample",
  "front": "What does \"In sample / out of sample\" mean?",
  "back": "The part of history used to pick settings, and the later part kept aside to check them honestly.",
  "week": 4,
  "day": 26,
  "source": "Glossary"
 },
 {
  "id": "g-gross-net",
  "front": "What does \"Gross / net\" mean?",
  "back": "Before / after trading costs.",
  "week": 1,
  "day": 3,
  "source": "Glossary"
 },
 {
  "id": "g-worst-drop-max-drawdown",
  "front": "What does \"Worst drop (max drawdown)\" mean?",
  "back": "The largest fall from a peak before a new peak.",
  "week": 1,
  "day": 1,
  "source": "Glossary"
 },
 {
  "id": "g-volatility",
  "front": "What does \"Volatility\" mean?",
  "back": "How much a price swings, usually as a yearly percentage.",
  "week": 1,
  "day": 1,
  "source": "Glossary"
 },
 {
  "id": "g-inverse-volatility-weighting",
  "front": "What does \"Inverse-volatility weighting\" mean?",
  "back": "Putting less money in the jumpier asset, so each asset carries similar risk.",
  "week": 2,
  "day": 10,
  "source": "Glossary"
 },
 {
  "id": "g-volatility-targeting",
  "front": "What does \"Volatility targeting\" mean?",
  "back": "Scaling the whole position up or down to keep risk at a set level.",
  "week": 5,
  "day": 31,
  "source": "Glossary"
 },
 {
  "id": "g-term-structure-contango",
  "front": "What does \"Term structure / contango\" mean?",
  "back": "Comparing VIX with VIX3M; \"contango\" is the normal state where VIX is lower.",
  "week": null,
  "day": null,
  "source": "Glossary"
 },
 {
  "id": "g-order-book",
  "front": "What does \"Order book\" mean?",
  "back": "The list of buy and sell orders waiting at each price.",
  "week": 1,
  "day": 3,
  "source": "Glossary"
 },
 {
  "id": "g-order-flow",
  "front": "What does \"Order flow\" mean?",
  "back": "The orders actually trading, split into buyer-initiated and seller-initiated.",
  "week": 1,
  "day": 1,
  "source": "Glossary"
 },
 {
  "id": "g-taker-maker",
  "front": "What does \"Taker / maker\" mean?",
  "back": "A taker trades against waiting orders (pays more); a maker's order waits in the book (pays less).",
  "week": 1,
  "day": 5,
  "source": "Glossary"
 },
 {
  "id": "g-spread-slippage",
  "front": "What does \"Spread / slippage\" mean?",
  "back": "The gap between best buy and sell prices / the extra cost when your fill is worse than expected.",
  "week": 1,
  "day": 3,
  "source": "Glossary"
 },
 {
  "id": "g-signed-volume-imbalance",
  "front": "What does \"Signed volume, imbalance\" mean?",
  "back": "Buyer-initiated minus seller-initiated volume.",
  "week": null,
  "day": null,
  "source": "Glossary"
 },
 {
  "id": "g-cumulative-delta",
  "front": "What does \"Cumulative delta\" mean?",
  "back": "A running total of signed volume.",
  "week": null,
  "day": null,
  "source": "Glossary"
 },
 {
  "id": "g-information-coefficient-ic",
  "front": "What does \"Information coefficient (IC)\" mean?",
  "back": "Correlation between a signal and the next return; 0 means no prediction.",
  "week": 7,
  "day": 43,
  "source": "Glossary"
 },
 {
  "id": "g-latency",
  "front": "What does \"Latency\" mean?",
  "back": "Delay between seeing data and your order reaching the exchange.",
  "week": null,
  "day": null,
  "source": "Glossary"
 },
 {
  "id": "g-perpetual-future-perp",
  "front": "What does \"Perpetual future (perp)\" mean?",
  "back": "A crypto futures contract with no expiry; longs and shorts swap \"funding\" payments.",
  "week": 1,
  "day": 5,
  "source": "Glossary"
 },
 {
  "id": "g-funding-rate",
  "front": "What does \"Funding rate\" mean?",
  "back": "The periodic payment between perp longs and shorts that keeps the perp near the spot price.",
  "week": 1,
  "day": 5,
  "source": "Glossary"
 },
 {
  "id": "g-open-interest",
  "front": "What does \"Open interest\" mean?",
  "back": "The number of futures contracts open.",
  "week": 6,
  "day": 41,
  "source": "Glossary"
 },
 {
  "id": "g-cash-and-carry",
  "front": "What does \"Cash-and-carry\" mean?",
  "back": "Buying spot and shorting the future or perp to collect the price gap or funding.",
  "week": 3,
  "day": 18,
  "source": "Glossary"
 },
 {
  "id": "g-relative-volume",
  "front": "What does \"Relative volume\" mean?",
  "back": "Today's volume divided by its recent average.",
  "week": 4,
  "day": 22,
  "source": "Glossary"
 },
 {
  "id": "g-volume-profile-point-of-control-value-area",
  "front": "What does \"Volume profile, point of control, value area\" mean?",
  "back": "Volume traded at each price; the busiest price; the band holding 70% of volume.",
  "week": 5,
  "day": 32,
  "source": "Glossary"
 },
 {
  "id": "g-opening-range-breakout",
  "front": "What does \"Opening-range breakout\" mean?",
  "back": "Trading in the direction price leaves the first 5-30 minutes' range.",
  "week": 1,
  "day": 6,
  "source": "Glossary"
 },
 {
  "id": "g-internal-bar-strength",
  "front": "What does \"Internal bar strength\" mean?",
  "back": "Where the close sits in the day's range (0 = at the low).",
  "week": 8,
  "day": 55,
  "source": "Glossary"
 },
 {
  "id": "g-turn-of-the-month",
  "front": "What does \"Turn of the month\" mean?",
  "back": "The last trading day plus the first few days of a month.",
  "week": 5,
  "day": 33,
  "source": "Glossary"
 },
 {
  "id": "g-deflated-sharpe",
  "front": "What does \"Deflated Sharpe\" mean?",
  "back": "A Sharpe ratio adjusted for how many variants you tried.",
  "week": 5,
  "day": 34,
  "source": "Glossary"
 },
 {
  "id": "g-confidence-interval-95",
  "front": "What does \"Confidence interval (95%)\" mean?",
  "back": "The range the true value is likely in; if it includes zero, the edge isn't proven.",
  "week": 5,
  "day": 32,
  "source": "Glossary"
 },
 {
  "id": "g-survivorship-bias",
  "front": "What does \"Survivorship bias\" mean?",
  "back": "Testing only on things that still exist today, which flatters results.",
  "week": 2,
  "day": 12,
  "source": "Glossary"
 },
 {
  "id": "g-look-ahead-bias",
  "front": "What does \"Look-ahead bias\" mean?",
  "back": "Using information in a backtest that you wouldn't have had at the time.",
  "week": 5,
  "day": 29,
  "source": "Glossary"
 },
 {
  "id": "g-micro-futures-mnq-mes-mbt",
  "front": "What does \"Micro futures (MNQ, MES, MBT)\" mean?",
  "back": "Small CME contracts on the Nasdaq-100, S&P 500 and Bitcoin.",
  "week": 6,
  "day": 40,
  "source": "Glossary"
 },
 {
  "id": "g-pattern-day-trader-pdt-rule",
  "front": "What does \"Pattern-day-trader (PDT) rule\" mean?",
  "back": "A US rule limiting day trades in margin accounts under $25k.",
  "week": 1,
  "day": 7,
  "source": "Glossary"
 },
 {
  "id": "g-ucits-etf-e-g-cndx",
  "front": "What does \"UCITS ETF (e.g., CNDX)\" mean?",
  "back": "A European-regulated fund; the non-US version of a fund like QQQ.",
  "week": 1,
  "day": 5,
  "source": "Glossary"
 },
 {
  "id": "g-vara",
  "front": "What does \"VARA\" mean?",
  "back": "Dubai's Virtual Assets Regulatory Authority, which licenses crypto firms.",
  "week": 1,
  "day": 2,
  "source": "Glossary"
 }
];
