---
title: "Quantitative trading: from CTA to multi-asset portfolios"
summary: Daily and weekly CTA on bond and gold futures, then cross-market allocation, live risk and attribution
lede: I started with daily and weekly CTA on government bond and gold futures, then expanded the research and live trading to a cross-market multi-asset portfolio. Returns, parameters and specific factors stay private.
order: 3
cover: ../../../assets/img/quant-pipeline.svg
coverPaper: true
figs:
  - { value: "3+ years", label: live trading }
  - { value: "3 classes", label: "rates, gold, equity indices" }
tags: [CTA, Multi-asset, Backtesting, Risk]
shots:
  - src: ../../../assets/img/quant-pipeline.svg
    alt: Market data feeds factor and macro scenario backtests, followed by risk controls, live execution, and post-trade checks and attribution.
    caption: The workflow from data ingestion to post-trade attribution.
    wide: true
    paper: true
partsLabel: Scope
parts:
  - { name: CTA and research pipeline, desc: "Daily and weekly strategies on T, TL and AU, with data ingestion, factor computation and backtesting" }
  - { name: Multi-asset portfolio, desc: "Cross-market allocation across equity indices, long-duration U.S. Treasuries and gold" }
  - { name: Live trading and attribution, desc: "Exposure monitoring, trade reconciliation, execution quality and P&L attribution" }
  - { name: Credit analytics, desc: G-spread models for LGFV bonds and a regional spread dashboard }
role: I owned the CTA lifecycle from factor research to live monitoring, developed and managed the cross-market portfolio, and worked with data engineering, quant research and fixed-income research teams.
decisions:
  - Used macro indicators and cross-market correlations in scenario backtests to guide allocation across regimes.
  - Checked execution quality with slippage and fill rates, and used attribution to flag signal decay and guide recalibration.
results: I built a research pipeline covering data ingestion, factor computation and backtesting, and delivered a reusable dashboard for regional credit spreads.
stack: Python (vn.py, pandas, numba) · SQL · Wind · iFind · Bloomberg API · MySQL · MongoDB · Redis · LLM-assisted research tooling
---

## CTA and research infrastructure · Apr 2022–Nov 2024

I owned daily and weekly CTA strategies on Chinese government bond futures (`T` and `TL`) and gold futures (`AU`), from factor research and signal generation to risk controls, deployment, live monitoring and attribution.

I connected market data ingestion, factor computation and backtesting in an internal research pipeline and used LLM-assisted tools for repetitive coding and documentation.

## Cross-market multi-asset portfolio · Dec 2024–Jul 2025

I developed and managed a quantitative portfolio across Chinese and U.S. markets covering equity indices, long-duration U.S. Treasury bonds and futures, and gold futures. The aim was to diversify risk and improve risk-adjusted returns. I used scenario analysis and backtesting to evaluate macro regime shifts and fed macro indicators and cross-market correlation models into allocation decisions.

## Live monitoring and post-trade attribution

For the multi-asset portfolio, I worked with data engineering and research teams to maintain low-latency pricing, risk and attribution pipelines. I tracked duration risk, beta drift and currency exposure in real time against internal limits and benchmarks.

For the CTA strategies, I reconciled trade logs daily and tracked slippage, fill rates and P&L attribution. I used post-trade analysis to identify signal decay and inform recalibration.

## Fixed-income credit spreads

I worked with fixed-income researchers to improve G-spread credit models for local government financing vehicle (LGFV) bonds. We used robust statistical methods to handle outliers, and I built a reusable interactive dashboard to track regional spreads and how they change.
