# KAIROS: model design

KAIROS turns the blueprint from the research write-up *ASI world model 50 year scenarios* into a working first version. It keeps ORBIS's
architecture: the browser runs the model, with no server, and the whole app ships as a single file that works offline. ORBIS's
charts, hex world and TEMPEST/POLIS snapshots are reused.

## 1. Shape

| | |
| --- | --- |
| Regions | 11: US, EU-27, China, India, Japan–Korea–Taiwan, other advanced, Russia & wider Eurasia, MENA, Sub-Saharan Africa, Latin America, rest of developing Asia (179 countries mapped) |
| Time | annual, 2026–2076 |
| World markets | AI services (West pool and China pool), chips, robots, critical minerals; one climate |
| Units | $ trillion (2025 prices); millions of people and workers; millions of H100-equivalents (H100e); millions of robots; TWh; Gt CO₂ |
| Speed | about 15–40 ms per world; an ensemble of 200 worlds takes about 3 s across worker threads |

## 2. Modules and key equations

**Capability (the ASI premise).** For a year `t` after arrival year `Y`, cognitive progress is `a(t) = S(t; Y, takeoff)`, an S-curve that is 0.1 on arrival and 0.9 after the takeoff period. Physical progress follows a second S-curve, `ap(t)`, after the robotics lag.

- Share of thinking tasks AI can do: `θc = θref(t) + a·(ceiling − θref)`. The share of physical tasks robots can do, `θp`, follows the same form with `ap`.
- AI worker-equivalents per H100e: from 0.3 in 2026 to the ASI level (default 10), growing 3% a year after maturity.
- Each region absorbs these capabilities at its own speed, `adopt_r`, which a deployment brake (regulation lever) slows and caps.

**Tasks and production** (Acemoglu–Restrepo; Korinek–Suh; Epoch GATE). Within each bundle, humans (`L`) and machines (`Q`) share tasks:

```
X = L + Q                                          if Q ≤ θ/(1−θ)·L   (AI adds to human work)
X = [θ^{1/σ} Q^ρ + (1−θ)^{1/σ} L^ρ]^{1/ρ},  ρ=(σ−1)/σ   otherwise           (humans keep the remaining tasks)
```

Thinking (`Xc`) and doing (`Xp^{1−φ}`, where land and space take φ = 0.15) combine through a normalised CES with σB = 0.5, so the two are strong complements:

```
Y = Y0 · A · (K/K0)^α · [sc·xc^ρB + (1−sc)·xp^ρB]^{(1−α)/ρB} · (1 − climate damage) · energy availability · (1 − trade friction)
```

Factor shares follow from the CES: human wages, AI income, robot income, capital and land. The labour share is not set anywhere; it falls when machines take over tasks faster than the remaining human tasks become scarce. With σ < 1 and a ceiling below 100%, humans stay the bottleneck (Baumol). Pushing the ceiling toward 100% removes that protection.

**AI services and compute.** Each region's demand for AI is the quantity at which the marginal product of AI equals its price, found by bisection. The price is cost-based when chips are plentiful: `(hardware/perf + data-centre infrastructure × kW) × (r + 1/life + opex) + electricity`, plus a margin, all divided by worker-equivalents per chip. When demand outruns supply, the pool rations AI in proportion to demand and the price rises with the square root of excess demand.

- **Owners and fees.** Owners (initially 74% US, 12% China) target next year's demand and extrapolate recent growth, closing half the gap each year.
- **Chip supply.** Fab volume growth rises toward its ceiling when demand runs ahead. Performance per chip and energy efficiency improve, but more slowly over time.
- **Export controls.** US export controls cap China's imports while China's own share of chip output rises.
- **Rents.** AI fees and chip-maker rents flow to their owners' national income.

**Robots.** Demand is set where the marginal product of robot labour equals the user cost: price × (r + 1/7) + upkeep + electricity.

- **Production.** Capacity grows with excess demand. Once robots can build robots (physical progress), the ceiling on that growth rises.
- **Price.** It falls 18% per doubling of cumulative output, down to a floor set by materials.

**Power gates deployment.** Base electricity demand follows the physical side of output, with inertia and a price elasticity.

- **Gating.** New chips and robots are installed only up to next year's headroom (capacity, plus what is in the pipeline, minus existing load). What waits is added to the planners' target.
- **Building.** Capacity is planned a lag ahead (four years by default, less with fast-build policy or AI-built plants), and its growth is capped. The low-carbon share of new capacity rises over time and dips during build rushes.
- **Shortfalls.** A shortfall falls mainly on AI and robot loads. Part of that load can run on site (fossil), which shows up in emissions.

**Critical minerals.** One global index of demand ÷ capacity. Demand comes from the economy, power build, chips and robots. Capacity responds to scarcity after an eight-year lag, with growth capped at 6% a year. Scarcity raises build costs and slows fab, robot and power expansion.

**Labour, motivation and meaning.**

- **Displacement.** It is the fall in human work in automatable tasks. Half of it passes through unemployment, at most 5% of the labour force a year.
- **Re-employment.** The rate runs from 0.12 to 0.8, rising with retraining and with wage growth (when human work is scarce).
- **Discouragement.** The long-term jobless drop out at a rate that rises as meaning falls.
- **Participation.** It falls when transfers are large relative to net wages, when meaning is low, or when wages fall from their peak.
- **Meaning.** A stock that moves 20% a year toward a target. Engagement (paid work plus voluntary roles), civic-role programmes, trust and chosen free time raise the target. Involuntary job loss and passive AI leisure lower it.

**Incomes, government and demand.**

- **Distribution.** Wages, capital and land income, AI surplus, robot income, fees and rents are split between the bottom 90% and the top 10%. The split depends on each region's top share of wages and the share of capital income that reaches the bottom 90% (WID-based).
- **Government.** It pays public services, pensions (indexed to ageing and wages), benefits, programmes and the AI dividend. The dividend reaches its full rate once AI and robot income is a third of output.
- **Fiscal rule.** Each 10 pp of debt above the 2026 level tightens the primary balance by 0.6 pp, more sharply past +60 pp and by half under populists. Past 1.5× tolerance, debt is restructured with a 30% haircut.
- **Demand.** Consumption is 0.92 of bottom-90 income and 0.45 of top-10 income. Investment is the base rate plus half of AI and robot capex. Net exports cover AI fees, chip rents and robot trade. Monetary policy offsets 70% of any demand shortfall, or 35% near the lower bound.

**Finance.** The AI credit-bust hazard rises when AI capex is a large multiple of AI revenue, when compute sits idle, or when debt service is poorly covered. A US bust spreads to other owners.

- **During a bust** (three years, fading): compute purchases fall 60% and other investment 15%, consumption by the top 10% drops, and spreads widen by 2.5 pp.
- **At the start:** a 25% write-down of AI debt, of which the state absorbs 30%.
- **Real rates** = 2026 level (TEMPEST) + 0.3 × (5-year growth − trend), plus a premium for debt above tolerance, busts, sovereign stress and overheating.

**Wellbeing, trust, stress.**

- **Wellbeing** = 1 + 0.3·tanh(log bottom-90 income / log 8) + 0.8·(meaning − 0.62) − 0.6·(unemployment above 2026) − 0.3·(change in top-10 share) + public services + free time − warming − energy prices.
- **Social tension** is the fall in wellbeing over three years.
- **Political stress** = 2026 level × [relative deprivation × elite overproduction × fiscal distress and lost trust]^0.8.
- **Unrest** starts from POLIS's acute-instability probability for each region.

**Politics.** In emergent mode, democracies switch between four regimes on Markov hazards: populism follows stress, joblessness and low trust; reform follows stress, a falling labour share and higher trust. Each government stays at least four years. State-directed regimes adapt their transfers to joblessness and break down only under extreme stress. Each regime has a lever template, phased in at 35% a year. User pins override the template from a chosen year. In "You decide" mode the user's levers hold from that year and regimes do not change.

**Climate, food and population.**

- **Climate.** Emissions come from fossil generation, on-site power for AI, non-power sources (decarbonising 2–4% a year, faster with AI and reform), bunkers and land use. Warming = 1.4 °C + TCRE × 1.15 × cumulative CO₂. Damages are quadratic (moderate, high or with a tipping term) and scaled by region.
- **Population.** Three age groups, calibrated to UN WPP 2024. Fertility converges with a wellbeing response. Destination countries under populists admit fewer migrants. Life expectancy gains rise with AI-accelerated medicine.

## 3. Branches

| Branch | Rule (in order) |
| --- | --- |
| E. Discontinuity | the tail hazard fired |
| D. Bust and backlash | an AI credit bust by 2032, plus a deployment brake of 0.4 or more in the US/EU, populist years, or growth below 7% |
| A. Gated boom | world growth 2030–2050 below 7% a year |
| C. Shared abundance | the bottom 90%'s income share in the US, EU and China falls by less than 1.2 pp by 2050 |
| B. Concentrated abundance | otherwise |

## 4. Calibration and checks

- **Starting state.** Rounded 2025/26 public data: UN WPP 2024, IMF WEO, Ember/IEA, Global Carbon Budget, Epoch AI, IFR, WID, ILO, OECD.
- **TEMPEST overlay.** Debt, primary balances and real rates come from TEMPEST for 17 economies, aggregated by GDP weight.
- **POLIS.** Acute-instability probabilities, averaged over the members of each region.
- **Targets the reference run is tuned to:**
  - world population ≈ 9.6 bn in 2050 and ≈ 10.3 bn in 2076;
  - world growth ≈ 3.3% a year in 2030–2050;
  - warming ≈ 2.3 °C by 2076;
  - a stable labour share.
- **`npm test`** fails the build if:
  - the reference run drifts from these targets;
  - any preset leaves its branch;
  - any key series goes non-finite or swings beyond −25%…+60% a year;
  - the same seed stops giving the same history.

## 5. Known limits (v0.1)

- **Coefficients are priors.** Behavioural and political coefficients are judgement calls, set so that 2026 and the reference run look right. None is estimated.
- **Finance is reduced form.** It is annual and has no full stock-flow balance sheets or exchange rates. TEMPEST's quarterly crisis engine is not yet coupled in.
- **Physical accounts are aggregated.** There is one mineral index rather than itemised metals (WORLD7). Energy is electricity plus a non-power emissions block rather than a full WILIAM energy module.
- **Trade is simplified.** Regions trade only AI fees, chip rents and robots. Migration responds to policy but not to wage gaps.
- **No model of AI alignment or great-power conflict.** The discontinuity is a stated hazard.

## 6. Roadmap

| Phase | Scope |
| --- | --- |
| 1 | Backtest against 2015–2026 compute, capex, data-centre power and labour data. Calibrate adoption and the AI price. Add scenario comparison side by side and saved scenario files. |
| 2 | Couple TEMPEST's quarterly crisis-regime engine as the finance layer (rates, spreads, banks, sovereigns, contagion). Replace the mineral index with ten itemised materials. Import WILIAM/MEDEAS energy and land modules. |
| 3 | Bring in POLIS Layer 3 so that politics follows each country's own economy. Add the EU-27 at country level and migration driven by wage gaps. Add scenario discovery (PRIM) and Sobol sensitivity. |
| 4 | A working paper with pre-registered signposts, re-scored quarterly. |
