/* Research pages (academy run 2, S5). Built from the research files named in each section's sources; plain HTML only.
   Every return says gross or net, backtest or live, period and costs. No current signal, no creator-by-creator verdicts. */
window.RESEARCH = {
 "sections": [
  {
   "id": "plan-backtest",
   "title": "The plan backtest at a glance",
   "visuals": [
    "plan-equity",
    "underwater",
    "rolling-12m",
    "plan-flowchart"
   ],
   "callouts": [
    {
     "value": "31.6%/yr",
     "label": "Plan, Aug 2011-Dec 2026, net of modelled costs, own backtest",
     "source": "quant/report/report.md"
    },
    {
     "value": "1.32",
     "label": "Sharpe ratio, same period and basis",
     "source": "quant/report/report.md"
    },
    {
     "value": "\u221234.0%",
     "label": "Worst drop from a peak, same period and basis",
     "source": "quant/report/report.md"
    },
    {
     "value": "21.7%/yr",
     "label": "Recent period, May 2022-Dec 2026, net, own backtest (Sharpe 0.95)",
     "source": "quant/report/report.md"
    }
   ],
   "html": "<p>The plan is checked once a month. It holds a Nasdaq-100 fund (CNDX; QQQ for US persons) and Bitcoin, each only while its price is above its price 12 months earlier. The two are weighted by inverse 60-day volatility, so the calmer asset gets more money. Whatever is not invested sits in T-bills.<\/p><h3>What the numbers mean<\/h3><ul><li>All figures are from our own backtest, net of the modelled trading costs. They are not live results.<\/li><li>The recent period (May 2022-Dec 2026) is weaker than the full period. Expect the future to look more like a range than a single number.<\/li><li>The charts here use the public backtest file, which ends in Dec 2025; the figures above run to Dec 2026.<\/li><li>Forward guess (judgment, not a measurement): 10-25% a year, with a drop of 40-50% possible.<\/li><\/ul><p>The full method, costs and robustness checks are in the course (week 4) and the guide section on the plan.<\/p>",
   "sources": [
    "Own backtest: quant/report/report.md (net of modelled costs, Aug 2011-Dec 2026)"
   ]
  },
  {
   "id": "which-strategy",
   "title": "Which strategy we picked and why",
   "visuals": [
    "plan-flowchart",
    "inverse-vol-weights"
   ],
   "callouts": [
    {
     "value": "31.6%/yr",
     "label": "Plan, Aug 2011-Dec 2026, net of 3 bp (ETF) and 10 bp (BTC) per side, own backtest; Sharpe 1.32, worst \u221234.0%",
     "source": "academy/research/notes/B5.md"
    },
    {
     "value": "25.5%/yr",
     "label": "80% plan + 20% T-bills, same period and basis; Sharpe 1.32, worst \u221227.8%",
     "source": "academy/research/notes/B5.md"
    },
    {
     "value": "18.9%/yr",
     "label": "Plan + gold, same period and basis; Sharpe 1.25, worst \u221220.0%",
     "source": "academy/research/notes/B5.md"
    },
    {
     "value": "22.9%/yr",
     "label": "Plan with its best year (2013) removed, same basis; Sharpe 1.00",
     "source": "academy/research/notes/B5.md"
    }
   ],
   "html": "<p>We re-ran the plan and two milder versions on the same engine and data: Aug 2011-Dec 2026, own backtest, net of 3 bp per ETF trade and 10 bp per Bitcoin trade, filled at the next close. QQQ prices stand in for CNDX. None of this is a live result. The charts use the public backtest file, which ends in Dec 2025.<\/p><h3>What the checks say<\/h3><ul><li><strong>Costs decide nothing.<\/strong> Doubling costs, or paying 61 bp per side on Bitcoin (OKX Middle East retail), cost 0.1-0.3 points a year.<\/li><li><strong>One year matters most.<\/strong> Bitcoin\u2019s 2013 gave the plan +254.7%. Without that year the plan made 22.9%/yr, Sharpe 1.00.<\/li><li><strong>Settings barely move the risk-adjusted result.<\/strong> Across 12 settings (lookback 9, 10, 12 or 15 months; volatility window 40, 60 or 90 days) the Sharpe ratio stayed between 1.19 and 1.40. Single years did move: a 10-month lookback lost 28.1% in 2022, the 12-month version 12.5%.<\/li><li><strong>80/20 is the plan turned down.<\/strong> Same Sharpe (1.31, data to 31 Dec 2026), about 6 points less return a year and a smaller worst drop (\u221227.8%).<\/li><li><strong>Gold cuts the drop, not clearly the risk per unit of return.<\/strong> Plan + gold: worst drop \u221220.0%, 18.9%/yr, Sharpe 1.25 (plan 1.32 in that run, on data to 29 Dec 2026).<\/li><\/ul><h3>Which version for which account (judgment)<\/h3><table><thead><tr><th>Capital<\/th><th>Pick<\/th><th>Backup<\/th><th>Why<\/th><\/tr><\/thead><tbody><tr><td>$2k<\/td><td>Plan<\/td><td>80/20<\/td><td>Fewest orders. The $1.70 minimum fee per LSE ETF order costs about 0.95%/yr at this size; adding gold would cost 1.62%/yr.<\/td><\/tr><tr><td>$10k<\/td><td>Plan<\/td><td>Plan + gold<\/td><td>Fees about 0.19%/yr. Gold cuts the worst drop to \u221220.0% for 0.32%/yr in fees.<\/td><\/tr><tr><td>$50k<\/td><td>80/20<\/td><td>Plan + gold<\/td><td>A \u221234% drop is about \u2212$17,000. 80/20 keeps Sharpe 1.31 with a \u221227.8% worst drop (about \u2212$13,900).<\/td><\/tr><\/tbody><\/table><h3>What would change the pick<\/h3><ul><li>If a 15% drop, on paper or live, makes you want to stop, move to the backup before the next fall.<\/li><li>Reassess if the plan falls more than 40% from a peak, or its rolling 3-year Sharpe drops below 0.49 (the backtest\u2019s worst, 3 years to Apr 2024).<\/li><li>With Bitcoin\u2019s average return halved, the plan still made 24.8%/yr (Sharpe 1.10); with both legs halved, 14.0%/yr (Sharpe 0.69). Own backtest, net.<\/li><\/ul><p>Forward guess (judgment, not a backtest): 10-25%/yr, with a \u221240% to \u221250% drop possible. A US person would use QQQ instead of CNDX; nothing else changes.<\/p>",
   "sources": [
    "academy/research/notes/B5.md",
    "academy/bt/B5_robust.py",
    "academy/bt/B5_fee_drag.csv",
    "quant/report/report.md"
   ]
  },
  {
   "id": "tested-and-rejected",
   "title": "What we tested and rejected",
   "visuals": [
    "in-out-sample",
    "overfitting"
   ],
   "callouts": [
    {
     "value": "48.9%/yr",
     "label": "Equal weights instead of inverse volatility, Aug 2011-Dec 2026, net, own backtest; worst \u221255.6%, Sharpe 1.20 (plan 1.32)",
     "source": "quant/report/report.md, section 4"
    },
    {
     "value": "0.88",
     "label": "Recent-period Sharpe of the best volatility-targeting setting (best of 48 in sample), vs 0.95 for 1.2x the plan; net, own backtest",
     "source": "quant/report/report.md, section 4"
    },
    {
     "value": "\u221283%",
     "label": "Short-VIX fund (SVXY), live, one day: 6 Feb 2018 (\u221293% over the episode)",
     "source": "quant/report/report.md, section 4"
    },
    {
     "value": "0.03",
     "label": "Largest Sharpe gain from any 20% add-on sleeve in tests T2-T5 (own backtests, net)",
     "source": "quant/report/report.md, section 4"
    }
   ],
   "html": "<p>Every idea below ran on our own data with the same cost rules: own backtests, net of default costs unless marked gross. <strong>In sample<\/strong> is the period used to choose the settings. <strong>Out of sample<\/strong> is data the choice never saw. An idea that only works in sample is usually a fitted accident.<\/p><table><thead><tr><th>Idea<\/th><th>What happened<\/th><th>Verdict<\/th><\/tr><\/thead><tbody><tr><td>Volatility targeting on the plan (best of 48 settings)<\/td><td>In sample 39.2%/yr, Sharpe 1.35, worst \u221230.2%. Recent period: Sharpe 0.88 vs 0.95 for 1.2x the plan<\/td><td>Skip<\/td><\/tr><tr><td>VIX filters for the Nasdaq leg<\/td><td>\"VIX below 15\", chosen in sample, made 12.8%/yr, Sharpe 0.75 out of sample. A VIX/VIX3M filter swung from Sharpe 1.27 to 1.41 when the timing moved one day<\/td><td>Skip (fragile)<\/td><\/tr><tr><td>Equal weights instead of inverse volatility<\/td><td>48.9%/yr but a \u221255.6% worst drop; recent period Sharpe 0.89 vs 0.95<\/td><td>Keep inverse volatility<\/td><\/tr><tr><td>Volatility breakout, BTC daily<\/td><td>+28.8 bp a trade in sample, \u22126.5 bp out of sample<\/td><td>Skip<\/td><\/tr><tr><td>Put-writing (Cboe PUT index, gross, no costs, 2007-2026)<\/td><td>7.1%/yr, Sharpe 0.45, worst \u221237% (SPY: 10.6%, 0.53, \u221255%)<\/td><td>Skip<\/td><\/tr><tr><td>Short-VIX fund (SVXY, live)<\/td><td>\u221283% on 6 Feb 2018<\/td><td>Skip<\/td><\/tr><tr><td>Opening-range breakout, BTC 2017-2026<\/td><td>+7 to +10 bp gross a trade vs 10-22 bp of costs; negative out of sample<\/td><td>Skip<\/td><\/tr><tr><td>Cash-and-carry, BTC on Binance, 2020-2026, net of 15 bp a side<\/td><td>5.9%/yr on capital; 2.6%/yr Nov 2024-Nov 2026, below T-bills (about 4%)<\/td><td>Skip for now<\/td><\/tr><tr><td>Turn of the month, SPY 1993-2026 (408 trades)<\/td><td>+25.7 bp a trade (95% range +6 to +45); out of sample +24.4 bp (range \u221212 to +57)<\/td><td>Paper-test only<\/td><\/tr><tr><td>RSI(2) dip-buy, SPY 1993-2026 (419 trades)<\/td><td>+46 bp a trade (range +24 to +66); out of sample +23 bp (range \u221219 to +65)<\/td><td>Paper-test only<\/td><\/tr><\/tbody><\/table><h3>What to take from it<\/h3><ul><li>No add-on earned a place: a 20% sleeve raised the plan\u2019s Sharpe by 0.03 at most.<\/li><li>The two paper-test ideas have out-of-sample ranges that include zero, so they are not yet evidence of an edge.<\/li><li>Since 2010, 65-75% of SPY and QQQ buy-and-hold (log) returns came between the close and the next open, but trading that pattern costs more than it earns.<\/li><li>Volume and order-flow rules are covered in their own section below: none beat costs.<\/li><\/ul>",
   "sources": [
    "quant/report/report.md (section 4)"
   ]
  },
  {
   "id": "best-traders",
   "title": "Best traders: verified vs reported",
   "visuals": [
    "trader-base-rates",
    "expected-value"
   ],
   "callouts": [
    {
     "value": "<1%",
     "label": "Taiwan day traders who were predictably profitable net of fees (Barber, Lee, Liu and Odean 2014; tier A)",
     "source": "academy/research/notes/R1_traders.md"
    },
    {
     "value": "97%",
     "label": "Brazil: people who day traded mini-index futures on 300+ days and lost money (Chague, De-Losso and Giovannetti, working paper; tier B)",
     "source": "academy/research/notes/R1_traders.md"
    },
    {
     "value": "74-89%",
     "label": "EU retail CFD accounts that lose money (ESMA 2018; tier A)",
     "source": "academy/research/notes/R1_traders.md"
    },
    {
     "value": "0 of 8",
     "label": "Return or risk claims in 16 trader videos backed by an audited record or a contest standing",
     "source": "academy/research/videos/V10.md"
    }
   ],
   "html": "<p>Famous traders are worth studying for how they work. Their returns are a different matter: most published figures cannot be checked from public material.<\/p><h3>Which records can be checked<\/h3><ul><li><strong>Checkable:<\/strong> results filed with a regulator (a company\u2019s SEC-filed annual report, SEC-registered fund filings) and contest standings published by the organiser, one year each.<\/li><li><strong>Not checkable:<\/strong> figures from books, press interviews or the managers themselves. Several of the best-known fund records are in this group.<\/li><li><strong>Often misread:<\/strong> SEC 13F filings list quarterly US long holdings. They do not show returns, shorts, futures or leverage.<\/li><\/ul><p>In the 16 trader interviews and talks reviewed this run, we logged 8 specific return or risk claims. Seven were self-reported, second-hand or host framing (tier C); one came from official testimony with unaudited figures. None was backed by an audited record or a contest standing. That does not make the claims false. It means a reader cannot check them.<\/p><h3>Base rates: what happens to most traders<\/h3><ul><li>Taiwan: fewer than 1% of day traders were predictably profitable net of fees, and more than 75% quit within two years (tier A).<\/li><li>Brazil: of people who day traded mini-index futures on 300+ days, 97% lost money and 0.4% earned more than a bank teller\u2019s pay (working paper, tier B).<\/li><li>EU: 74-89% of retail CFD accounts lose (ESMA 2018). India: 93% of individual F&amp;O traders lost over FY22-FY24 (SEBI 2024). Both tier A.<\/li><li>US households: the most active fifth earned 11.4%/yr vs 17.9% for the market, 1991-96 (Barber and Odean 2000, tier A).<\/li><li>Published edges shrink 58% on average after publication (McLean and Pontiff 2016, tier A).<\/li><\/ul><h3>What you can copy<\/h3><p>The process, not the returns: small risk per bet, written rules, diversification and low turnover. A contest winner is the best of hundreds of one-year draws (338 entrants in the 2021 US Investing Championship), so one great year says little about skill.<\/p>",
   "sources": [
    "academy/research/notes/R1_traders.md",
    "academy/research/videos/V10.md",
    "quant/notes/L1.md"
   ]
  },
  {
   "id": "prop-firms",
   "title": "Prop firms: published numbers and expected value",
   "visuals": [
    "propfirm-funnel",
    "expected-value"
   ],
   "callouts": [
    {
     "value": "16.8%",
     "label": "Topstep 2025: share of evaluations (Combines) passed; firm disclosure, tier B",
     "source": "academy/research/notes/R1_propfirms.md"
    },
    {
     "value": "7.8%",
     "label": "MyFundedFutures: share of all participants ever paid (19.97% passed; 39.2% of those were paid); firm disclaimer, tier B",
     "source": "academy/research/videos/V13.md"
    },
    {
     "value": "\u2212$43",
     "label": "Expected value of one 50K futures attempt, middle case (\u221233% of the fee); range \u2212$158 to +$135; own calculation",
     "source": "academy/research/notes/R1_propfirms.md"
    },
    {
     "value": "4-10%",
     "label": "Typical prop-account loss limits, vs the plan\u2019s \u221234.0% worst backtest drop",
     "source": "academy/research/notes/R1_propfirms.md"
    }
   ],
   "html": "<p>A prop firm sells an evaluation, often called a challenge. If you pass, you trade a funded account, which is mostly simulated, and the firm shares the profits. Evaluation fees are these firms\u2019 main income (R1_propfirms.md; one firm\u2019s founders described the same model in an interview reviewed in V13).<\/p><h3>Published numbers<\/h3><table><thead><tr><th>Statistic<\/th><th>Value<\/th><th>Basis<\/th><\/tr><\/thead><tbody><tr><td>Evaluations passed<\/td><td>16.8% (Topstep, 2025) to 20% (MyFundedFutures)<\/td><td>Firm disclosures, tier B<\/td><\/tr><tr><td>Funded traders ever paid<\/td><td>33.3% to 39.2%<\/td><td>Firm disclosures, tier B<\/td><\/tr><tr><td>Reached a live account<\/td><td>4.2% of participants (MyFundedFutures)<\/td><td>Firm disclaimer, tier B<\/td><\/tr><tr><td>Paid out vs revenue<\/td><td>About $200M paid vs $427M revenue, year to Sep 2026, so roughly 47 cents back per fee dollar (FTMO; our estimate)<\/td><td>Tier B inputs<\/td><\/tr><tr><td>Average paid per trader<\/td><td>About $2,145 ($25.4M+ to 11,840 traders, Nov 2026; FundedNext blog)<\/td><td>Tier B<\/td><\/tr><\/tbody><\/table><p>For several other large firms we found no published pass or payout rates. That is not evidence against them. Payout and win-rate claims in the 12 prop-firm videos reviewed were self-reported, with no statement or firm confirmation in the transcripts, and some videos carried paid firm ads or discount codes.<\/p><h3>Expected value of one attempt<\/h3><p><code>EV = p \u00d7 (q \u00d7 P \u2212 a) \u2212 c<\/code>: p is the pass rate, q the chance a funded trader is ever paid, P the lifetime payout per paid trader (not published; we used $1,200-$3,000), a the activation fee ($0-149) and c the cost of the attempt ($100-200).<\/p><table><thead><tr><th>Case<\/th><th>EV per attempt<\/th><th>Share of fee<\/th><\/tr><\/thead><tbody><tr><td>Low<\/td><td>\u2212$158<\/td><td>\u221279%<\/td><\/tr><tr><td>Middle<\/td><td>\u2212$43<\/td><td>\u221233%<\/td><\/tr><tr><td>High<\/td><td>+$135<\/td><td>+135%<\/td><\/tr><tr><td>Skilled (pass and payout odds doubled)<\/td><td>+$267<\/td><td>+206%<\/td><\/tr><\/tbody><\/table><p>With average beginner odds, a $600 yearly fee budget (4-6 attempts) has a central expected value of about \u2212$318 (range \u2212$474 to +$810). Own calculation; skill is unknown in advance.<\/p><h3>Why the plan cannot run inside a prop account<\/h3><p>Loss limits are 4-10% while the plan\u2019s worst backtest drop was \u221234.0%, and futures firms make you close every position each day. Evaluations need intraday trading in the US session (17:30-00:00 Dubai in US summer); the plan needs about an hour a month. Judgment: at $2k, $10k and $50k, the evidence favours the monthly plan over evaluations. Treat an evaluation only as a capped-cost ($100-200) test of intraday discipline, never as income.<\/p><p>US persons: payouts are US-taxable and reported on 1099 forms; see the guide section \"If you are a US person\".<\/p>",
   "sources": [
    "academy/research/notes/R1_propfirms.md",
    "academy/research/videos/V13.md"
   ]
  },
  {
   "id": "quant-tools-ai",
   "title": "Quant tools and the AI-model test",
   "visuals": [
    "overfitting",
    "in-out-sample"
   ],
   "callouts": [
    {
     "value": "1.04-1.23",
     "label": "Chronos models\u2019 daily price error vs \"tomorrow = today\" (ratio above 1 = worse; Kronos 1.43-1.61); BTC and QQQ, 2026",
     "source": "academy/research/notes/R2.md"
    },
    {
     "value": "1 of 8",
     "label": "250-day blocks where Chronos-2 beat buy-and-hold on QQQ (BTC: 4 of 8), 2019-2026, backtest, net of 3 bp (QQQ) / 10 bp (BTC) a side",
     "source": "academy/research/notes/R2.md"
    },
    {
     "value": "78%",
     "label": "Median share of LLM trading agents\u2019 returns explained by plain market and style exposure, 91 runs, six models (arXiv 2611.19530, tier B)",
     "source": "academy/research/notes/R2.md"
    },
    {
     "value": "$0",
     "label": "Tool budget suggested at $2k; later at most about 1% of capital a year, and only for a tool that changes a decision (judgment)",
     "source": "academy/research/notes/R2.md"
    }
   ],
   "html": "<h3>Tools<\/h3><p>Free tools cover everything this course asks: pandas and numpy for your own backtests, the free tiers of TradingView and Portfolio Visualizer for charts and no-code checks, and OpenBB to pull data into Python. A subscription is a certain loss: TradingView Essential ($155/yr) is 7.8% a year of a $2k account, 1.6% of $10k and 0.3% of $50k (vendor pricing pages, tier B).<\/p><h3>What published studies say about AI forecasts<\/h3><ul><li>Off-the-shelf time-series models do poorly on daily excess returns; finance-specific pre-training helps (arXiv 2511.18578, tier B).<\/li><li>A preregistered index-futures test found that benchmark wins do not carry over to low-signal returns (arXiv 2611.12141, tier B).<\/li><li>LLM trading agents: 91 runs with six models showed no significant alpha (arXiv 2611.19530, tier B). Chatbot ranking scores did not predict 50-day live trading results of 21 LLMs (LiveTradeBench, tier B).<\/li><li>One model\u2019s authors report large gains on their own benchmarks (tier B); an independent check (tier C) found no edge over a random walk on BTC and SPY.<\/li><\/ul><h3>Our own test<\/h3><p>We ran Chronos and Kronos zero-shot (no extra training) on a CPU. Rule: hold tomorrow if the median forecast is above today\u2019s close, else cash. Costs: 3 bp a side on QQQ, 10 bp on BTC. Test windows came after the models\u2019 training data (BTC Mar-Nov 2026, QQQ Dec 2025-Dec 2026).<\/p><ul><li>Every model\u2019s price error was worse than simply assuming tomorrow equals today, and no hit rate differed from 50% (all p-values 0.34 or more).<\/li><li>The best single result, Chronos-2 on QQQ at +31.2%/yr net (backtest, one year), was the best of 8 tries. Across 8 non-overlapping 250-day blocks (QQQ 2019-2026) it beat buy-and-hold only once (median +10.9%/yr vs +27.8%).<\/li><\/ul><p>Verdict: no evidence that these models call daily direction. They are a fine Python exercise, not a reason to trade. Limits: zero-shot, daily bars, no fine-tuning.<\/p><p>Professional voices in the V11 videos agree as a group: AI improves existing methods a little, real alpha is rare and often hidden factor exposure, and absolute trend-following helped in past crises. Retail videos claiming returns such as 1,000% showed no out-of-sample record (tier D).<\/p>",
   "sources": [
    "academy/research/notes/R2.md",
    "academy/bt/R2_chronos.py",
    "academy/bt/R2_kronos.py",
    "academy/bt/R2_results.json",
    "academy/research/videos/V11.md"
   ]
  },
  {
   "id": "order-flow",
   "title": "Order flow: what educators teach vs what tests showed",
   "visuals": [
    "order-book",
    "spread-cost"
   ],
   "callouts": [
    {
     "value": "0 of 25",
     "label": "Order-flow and microstructure videos reviewed (V12) with a verified track record",
     "source": "academy/research/videos/V12.md"
    },
    {
     "value": "0.42-0.69",
     "label": "Correlation of buying pressure and price in the same interval, BTC/ETH 2017-2026 (own test): it explains the past, not the next move",
     "source": "quant/report/report.md, section 5"
    },
    {
     "value": "~1 bp",
     "label": "What the order book predicts per trade, against 4-22 bp of costs (own tests, gross)",
     "source": "academy/research/videos/V12.md"
    },
    {
     "value": "282 of 313",
     "label": "Intraday NQ rules that failed at discovery in one educator\u2019s own published test",
     "source": "academy/research/videos/V12.md"
    }
   ],
   "html": "<h3>What educators teach<\/h3><p>The 25 videos reviewed teach volume-profile levels, VWAP bands, Level 2 tape reading, absorption, dealer-gamma levels and \"stop-hunt\" liquidity stories. They show these on hand-picked winning examples, with no trade counts, net win rates or records.<\/p><h3>What tests showed<\/h3><p>The four videos that tested something agree with our results:<\/p><ul><li>A VWAP flip rule (about 16 trades a day) went from +184% before fees to about +33% after fees on Nasdaq futures; on S&amp;P futures the best size after fees was zero.<\/li><li>Fading gamma \"walls\" with 3 years of 0DTE (same-day expiry) options data lost $39.82 a trade. One rule survived $19 of costs, but 20 of about 1,500 trades made 90% of its profit.<\/li><li>Of 313 intraday NQ rules, 282 failed at discovery; one went from +$44,055 gross to \u2212$855 net, and the survivor\u2019s sealed-test range crosses zero.<\/li><li>An AI bot\u2019s +1,968% backtest was the best of about 130 tries, with no out-of-sample test.<\/li><\/ul><h3>Our own tests (quant report, section 5)<\/h3><ul><li>Buying pressure and price move together in the same moment, which is why footprint charts look convincing in hindsight. The next interval is nearly unpredictable beyond 10 seconds.<\/li><li>The edge after large trades halves within a tenth of a second and is almost gone by one second (BTC perpetual, 8 days, gross).<\/li><li>Order-flow imbalance, volume spikes, volume-profile levels and cumulative-delta divergence: every rule tested was below costs, or its range included zero.<\/li><\/ul><h3>What a home trader in Dubai cannot easily match<\/h3><p>Level 2 small-cap scalping, full-depth futures data and minute-level 0DTE options data need speed and paid feeds. Volume profile and VWAP need only a charting site, which makes them easy to learn and hard to profit from. Stops do cluster at obvious levels, but no video showed anyone deliberately targeting them.<\/p>",
   "sources": [
    "academy/research/videos/V12.md",
    "quant/report/report.md (sections 4 and 5)"
   ]
  },
  {
   "id": "market-history",
   "title": "Market history and crashes",
   "visuals": [
    "crash-history",
    "drawdown-recovery"
   ],
   "callouts": [
    {
     "value": "\u221289%",
     "label": "Dow, Sep 1929-Jul 1932; back to its peak in Nov 1954, about 25 years (Federal Reserve History, tier A)",
     "source": "academy/research/videos/V16.md"
    },
    {
     "value": "\u221283.0%",
     "label": "QQQ, Mar 2000-Oct 2002, price; back in Feb 2015, about 15 years (own calculation)",
     "source": "academy/research/videos/V16.md"
    },
    {
     "value": "\u221276.6%",
     "label": "Bitcoin, Nov 2021-Nov 2022; back in Mar 2024 (own calculation, Binance data)",
     "source": "academy/research/videos/V16.md"
    },
    {
     "value": "\u221234.0%",
     "label": "The plan\u2019s worst drop, Aug 2011-Dec 2026, net, own backtest",
     "source": "quant/report/report.md"
    }
   ],
   "html": "<p>Crashes are normal. The table shows how deep past falls went and how long recovery took. \"Own\" means our own calculation from daily closes; QQQ stands in for the Nasdaq-100.<\/p><table><thead><tr><th>Event<\/th><th>Peak to trough<\/th><th>Recovery<\/th><th>Source<\/th><\/tr><\/thead><tbody><tr><td>1929-32<\/td><td>Dow \u221289%<\/td><td>Nov 1954, about 25 years<\/td><td>Federal Reserve History (A)<\/td><\/tr><tr><td>1987 Black Monday<\/td><td>Dow \u221222.6% in one day (19 Oct 1987)<\/td><td>unknown<\/td><td>Federal Reserve History (A)<\/td><\/tr><tr><td>2000-02 dot-com<\/td><td>QQQ \u221283.0%<\/td><td>Feb 2015, about 15 years<\/td><td>own<\/td><\/tr><tr><td>2007-09 crisis<\/td><td>QQQ \u221253.4%; SPY \u221255.2%<\/td><td>QQQ Dec 2010; SPY Aug 2012<\/td><td>own<\/td><\/tr><tr><td>2010 flash crash<\/td><td>Dow about \u22121,000 points in minutes<\/td><td>mostly the same afternoon<\/td><td>V16-16, official statements (A)<\/td><\/tr><tr><td>2020 COVID<\/td><td>QQQ \u221228.6%; SPY \u221233.7%<\/td><td>QQQ Jun 2020; SPY Aug 2020<\/td><td>own<\/td><\/tr><tr><td>2022 rate shock<\/td><td>QQQ \u221235.1%; long Treasuries (TLT) \u221248.4%; gold (GLD) \u221221.0%<\/td><td>QQQ and GLD Dec 2023; TLT not by Dec 2026<\/td><td>own<\/td><\/tr><tr><td>2021-22 crypto (Terra, Celsius, FTX)<\/td><td>BTC \u221276.6%<\/td><td>Mar 2024<\/td><td>own<\/td><\/tr><\/tbody><\/table><h3>Lessons for a monthly trend follower<\/h3><ul><li><strong>Deep busts can last years.<\/strong> The 12-month filter exists for slow declines like 1929-32 and 2000-02.<\/li><li><strong>Fast crashes are too quick for a monthly rule.<\/strong> At month-end closes the QQQ test stayed \"in\" through all of 2020, so a holder sat through the \u221228.6% fall.<\/li><li><strong>Rate shocks hit stocks, long bonds and Bitcoin together.<\/strong> In 2022 only T-bills held value. The filter left Bitcoin from end-February 2022 and QQQ from end-April 2022 (own calculation, historical).<\/li><li><strong>Leverage and custody turn drops into ruin:<\/strong> 1929 margin calls, the LTCM fund and an exchange lending out customer coins in 2022.<\/li><li>In March 2020 even the US Treasury market seized up for a time.<\/li><\/ul><p>The crash chart uses the public backtest file, which ends in Dec 2025; the plan figures in the callouts run to Dec 2026.<\/p>",
   "sources": [
    "academy/research/videos/V16.md",
    "https://www.federalreservehistory.org/essays/stock-market-crash-of-1929",
    "https://www.federalreservehistory.org/essays/stock-market-crash-of-1987",
    "quant/report/report.md"
   ]
  },
  {
   "id": "market-map",
   "title": "Market map and the dated snapshot",
   "visuals": [
    "market-sparklines",
    "session-clock"
   ],
   "callouts": [
    {
     "value": "29 Dec 2026",
     "label": "Date of the snapshot (latest complete daily close); historical description, not advice",
     "source": "site/content/market.js"
    },
    {
     "value": "4.36%",
     "label": "3-month US T-bill yield on 28 Dec 2026 (FRED DTB3)",
     "source": "academy/research/notes/M1.md"
    },
    {
     "value": "$0.62",
     "label": "Fees per side for one Micro Nasdaq (MNQ) or Micro S&P (MES) futures contract at IBKR; one MNQ is about $55.5k of exposure",
     "source": "quant/notes/K1.md"
    },
    {
     "value": "0.40% / 0.60%",
     "label": "OKX Middle East retail spot fees, maker / taker",
     "source": "quant/notes/K1.md"
    }
   ],
   "html": "<p>The Markets page has two parts. This is a <strong>historical description, not advice<\/strong>: it says what prices did up to a fixed date and what each market costs to trade. It never says what to buy.<\/p><h3>The map<\/h3><p>Ten rows: US ETFs, London-listed UCITS ETFs, CME micro futures, crypto spot, crypto derivatives, FX and CFDs, gold, bonds and T-bills, options, and UAE stocks. For each it gives how a Dubai resident gets access, trading hours in Dubai time, cost per side, contract size compared with $2k, $10k and $50k, the retail leverage cap, data sources and an evidence tier.<\/p><ul><li>Contract size matters more than fees for small accounts: one MNQ is about 27.8x a $2k account.<\/li><li>LSE UCITS ETFs such as CNDX cost 0.05% with a $1.70 minimum per order at IBKR (Tiered), so a $200 rebalance costs 85 bp.<\/li><li>IBKR US options cost $0.65 a contract; IBKR Treasuries cost 0.2 bp of face value.<\/li><li>The US cash session runs 17:30-00:00 Dubai time in US summer and 18:30-01:00 in US winter.<\/li><\/ul><h3>The dated snapshot<\/h3><p>The snapshot is fixed at the 29 Dec 2026 close (gross, price only). It lists, per asset, the distance from its all-time high and its 60-day volatility, plus the VIX and the T-bill yield. Examples: QQQ was 10.7% below its high, and its 60-day volatility was raised by moves of \u22126.5% on 5 Nov and +7.0% on 23 Nov 2026 (checked: real moves, not data errors). Bitcoin was 61.4% below its high. The VIX was 15.55, its 35th percentile since 1990.<\/p><p>Old snapshots go stale quickly; check the date before reading anything into them. This research page does not show the plan\u2019s current position.<\/p>",
   "sources": [
    "academy/research/notes/M1.md",
    "site/content/market.js",
    "quant/notes/K1.md",
    "FRED DTB3"
   ]
  },
  {
   "id": "uae-rules",
   "title": "UAE rules for a self-directed trader",
   "visuals": [
    "leverage-caps",
    "fees-by-venue"
   ],
   "callouts": [
    {
     "value": "5:1",
     "label": "VARA cap on retail crypto derivatives (at least 20% initial margin), rulebook effective 31 Mar 2026 (tier B relay)",
     "source": "academy/research/videos/V17.md"
    },
    {
     "value": "30:1",
     "label": "DFSA and FSRA retail CFD cap on major FX (20:1 indices and gold, 5:1 single stocks, 2:1 crypto)",
     "source": "quant/notes/K1.md"
    },
    {
     "value": "AED 1M",
     "label": "Yearly business turnover above which an individual falls under corporate tax; wages and personal investment income do not count (FTA, tier A)",
     "source": "academy/research/notes/G1.md"
    },
    {
     "value": "1 Jan 2026",
     "label": "The federal Capital Market Authority (CMA) replaced the SCA (Federal Decree-Laws 32 and 33 of 2025, tier A)",
     "source": "academy/research/videos/V17.md"
    }
   ],
   "html": "<p>Rules change. Dates are as published, and this is a summary for learning, not legal or tax advice. Check the regulator\u2019s own site before acting.<\/p><table><thead><tr><th>Rule<\/th><th>Regulator<\/th><th>Tier<\/th><\/tr><\/thead><tbody><tr><td>Crypto activity in or from Dubai (outside DIFC) needs a VARA licence (Law No. 4 of 2022)<\/td><td>VARA<\/td><td>A<\/td><\/tr><tr><td>Retail crypto derivatives capped at 5:1 (20% initial margin) from 31 Mar 2026<\/td><td>VARA<\/td><td>B<\/td><\/tr><tr><td>DIFC and ADGM retail CFD caps: 30:1 major FX, 20:1 indices and gold, 5:1 single stocks, 2:1 crypto<\/td><td>DFSA, FSRA<\/td><td>A<\/td><\/tr><tr><td>Mainland: no number found in the CMA rulebook\u2019s Business Practice section; brokers must publish tiered margin lists, so the cap is the one in your broker\u2019s filed list. A \"200:1\" claim in one video is unverified<\/td><td>CMA<\/td><td>A (rulebook)<\/td><\/tr><tr><td>Margin trading in listed UAE shares on ADX: at most 2:1 (initial margin at least 50%, maintenance 25%); short-term trading accounts 5:1 (20% initial, AED 100,000 minimum trade). DFM's rules give no number<\/td><td>ADX, DFM (under CMA approval)<\/td><td>B<\/td><\/tr><tr><td>People who give financial recommendations online must register with the CMA as finfluencers (Decision 10/R.M./2025); the decision has no clear education carve-out, so ask the CMA in writing<\/td><td>SCA, now CMA<\/td><td>A/B<\/td><\/tr><tr><td>Brokers must not use unlicensed individuals to solicit clients (2024 circular)<\/td><td>SCA, now CMA<\/td><td>A<\/td><\/tr><tr><td>No personal income tax on wages or personal investment income; an individual\u2019s business counts only above AED 1M turnover a year (Cabinet Decision 49/2023)<\/td><td>FTA<\/td><td>A<\/td><\/tr><tr><td>Selling a course from Dubai: KHDA says every training course needs a KHDA licence, ads included. No KHDA document on online-only courses was found, so ask KHDA in writing<\/td><td>KHDA<\/td><td>C (news quoting KHDA); A (permit page)<\/td><\/tr><tr><td>VAT on private training is 5%. Registration is mandatory once taxable supplies and imports exceed AED 375,000, voluntary above AED 187,500<\/td><td>FTA<\/td><td>A<\/td><\/tr><\/tbody><\/table><h3>Practical points<\/h3><ul><li>A UAE-licensed broker may still open your account through an offshore entity. Read the entity name on your contract.<\/li><li>The US pattern day trader rule applies to IBKR accounts of non-US residents carried by IB UK or IB LLC, which includes the DIFC branch. Confirm the carrying entity on your statement.<\/li><li>Among the VARA venues checked, OKX Middle East and Deribit may serve retail with derivatives; Binance FZE offers retail clients spot trading, lending and borrowing, and staking, and derivatives only to qualified and institutional clients (Binance pages via search extracts, tier B). Its UAE fee page could not be read.<\/li><li>OKX Middle East retail fees (0.40% maker, 0.60% taker on spot) are several times the 10 bp default used in some tests.<\/li><\/ul><p>US persons: the plan uses QQQ instead of CNDX, and VARA venues are out of reach. The guide section \"If you are a US person\" lists what changes.<\/p>",
   "sources": [
    "academy/research/videos/V17.md",
    "quant/notes/K1.md",
    "academy/research/notes/G1.md",
    "https://www.vara.ae/en/about-vara/",
    "https://tax.gov.ae/en/taxes/corporate.tax/corporate.tax.topics/basis.of.taxation.natural.person.aspx",
    "academy/research/notes/G2.md"
   ]
  }
 ]
};
