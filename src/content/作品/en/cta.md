---
title: Quantitative Trading — CTA & Multi-Asset Portfolios
summary: A bond and gold futures research pipeline extended to cross-market allocation, live exposure controls and post-trade attribution.
lede: The research grew from daily and weekly trend strategies into a portfolio across Chinese and U.S. markets. Before a strategy goes live, its signals have to survive execution friction and its exposures have to withstand changing market conditions.
order: 4
figs:
  - { value: '3+ years', label: 'Live trading experience' }
  - { value: '3 classes', label: 'Rates, gold and equity indices' }
tags: [CTA, Multi-Asset, Execution Simulation, Risk]
shots:
  - src: ../../../assets/img/quant-pipeline.svg
    alt: Five stages from Wind, iFind and Bloomberg data through features, portfolio rules and simulated fills to paper and live risk controls.
    caption: Rule signals pass through simulated execution. Risk checks and post-trade attribution feed back into research.
    wide: true
partsLabel: Data and trading pipeline
parts:
  - { name: Data ingestion, desc: 'Wind · iFind · Bloomberg supply market and macro series for factor calculation and scenario research.' }
  - { name: Futures research, desc: 'Daily and weekly signals on Chinese government bond futures T and TL and gold futures AU.' }
  - { name: Cross-market allocation, desc: 'Equity indices, long-duration U.S. Treasuries and their futures, and gold are measured at portfolio level.' }
role: Owned strategy research, deployment and live monitoring. Worked with data engineering, quant research and fixed-income teams.
decisions:
  - Use fewer than 5 parameters per strategy so out-of-sample checks can surface parameter sensitivity.
  - Share execution logic across backtests, paper trading and live trading with Python, pandas and vn.py. Include transaction costs, slippage and margin requirements in the simulation.
  - Use macro indicators and cross-market correlations in scenario tests to measure allocation sensitivity to regime shifts.
results: Delivered a reusable dashboard for regional G-spreads on LGFV bonds, using robust statistics to handle outliers.
stack: Python · pandas · vn.py · numba · SQL · MySQL · MongoDB · Redis
---

## What fills send back to research

Daily reconciliation checks trades, slippage and fill rates. P&L attribution helps locate discrepancies in execution costs or signal decay before recalibration. Portfolio monitoring tracks duration, beta drift and currency exposure against limits and benchmarks.
