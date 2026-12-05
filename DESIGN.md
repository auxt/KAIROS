# KAIROS: model design

KAIROS turns the blueprint from the research write-up *ASI world model 50 year scenarios* into a working first version. It keeps ORBIS's
architecture: the browser runs the model, with no server, and the whole app ships as a single file that works offline. ORBIS's
charts, hex world and TEMPEST/POLIS snapshots are reused.

## 1. Shape

| | |
| --- | --- |
| Units | 178 countries by default (every country with a population figure; see §1a), or the 11 regions as units (version 0.1) |
| Regions | 11: US, EU-27, China, India, Japan–Korea–Taiwan, other advanced, Russia & wider Eurasia, MENA, Sub-Saharan Africa, Latin America, rest of developing Asia (179 countries mapped); country results add up to them |
| Time | annual, 2026–2076 |
| World markets | AI services (West pool and China pool), chips, robots, critical minerals; one climate |
| Units | $ trillion (2025 prices); millions of people and workers; millions of H100-equivalents (H100e); millions of robots; TWh; Gt CO₂ |
| Speed | regions: about 15–40 ms per world, an ensemble of 200 worlds in about 3 s; countries: about 300–450 ms per world, 200 worlds in 15–45 s across worker threads |

### 1a. Countries as units (v0.2)

- **Data.** `scripts/build-countries.mjs` writes `src/data/countries.json` from keyless public sources: IMF WEO (GDP at market rates and PPP for 2025, population, unemployment, debt, primary balance, investment, mean growth 2028–2031), World Bank WDI (age shares, fertility, life expectancy, participation, net migration, oil/gas/coal/mineral rents), Our World in Data (electricity, low-carbon share, fossil CO₂; V-Dem regime), and TEMPEST's world table (real policy rate where the BIS reports one).
- **Calibration** (`src/engine/units.ts`). Each country takes its region's calibration and overrides what it has data for, within plausible bounds. Regime: liberal and electoral democracies start as market status quo, closed autocracies as state-directed, electoral autocracies as their region. The real rate is half the region's and half the country's. Cognitive task share and adoption lag follow income relative to the region (`phic ∝ rel^0.12`, `lag += 1.5·ln(1/rel)`). Regional holdings without country data (compute, data centres, robots, chip output, offshore and space programmes) are shared by GDP; chip rents go to the US, Taiwan, Korea and Japan; commodity capacity is shared within each region by resource rents. Net migration per head is capped to −0.6%…+0.8% a year (the latest year can be a refugee flow or return) and shifted per head so the region's total matches its calibration. No GDP figure (North Korea): 30% of the region's income per head.
- **Aggregation** (`src/engine/aggregate.ts`). Every regional series the views read is rebuilt from the countries: totals are summed; rates are averaged with the weight that makes them add up (population for fertility and life expectancy, workers for unemployment and wages, electricity for power shares, GDP otherwise); per-head figures and growth are recomputed from the sums; a region's regime is the GDP-weighted mode. World series are computed over countries directly.
- **Draw order.** Random draws follow the unit order, with AI-bust owners in 0.1's order (US, China, EU, Japan–Korea–Taiwan, other advanced, MENA) so that region mode reproduces 0.1 bit for bit; `npm test` checks this against figures from 0.1.
- **Outputs.** `RunOutput.u` carries 14 series per country; ensembles keep fans of 6 of them and regime shares per country.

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
- **Population.** Three age groups, calibrated to UN WPP 2024; fertility falls a little faster than the UN medium variant by default.
  - *Fertility.* Regions above the long-run level (default 1.45) decline toward it with a ~35-year transition. Regions already below it recover a set share of the gap (default 40%). ASI can shift the long-run level either way, and births still respond to wellbeing.
  - *Longevity.* Life expectancy follows the frontier trend (+0.12 a year, slowing past 84), with catch-up by lagging regions. AI-accelerated medicine adds up to `leAsi` years a year (default 0.3), starting `medLag` years after ASI (default 8) and ramping over 15 years. It reaches poorer regions later and slows near a soft ceiling (default 105). It also lowers child and working-age mortality.
  - *Healthspan.* A share `health` of the extra years at 65 (default 60%) is lived in midlife health. Those people participate at `oldWork` × the prime-age rate, and `pensionIdx` of the gain pushes back the pension age, so pension costs follow the retired, not everyone over 65. Healthier, longer lives add a little to wellbeing.
  - *Migration.* Destination countries under populists admit fewer migrants.

**Commodities** (`src/engine/commodities.ts`; 2026 prices are 2026 averages, volumes 2025; sources: USGS MCS 2026, IEA Global Critical Minerals Outlook 2026 and gas market reports, OIES, World Bank CMO Oct 2026, WGC, Sprott, Benchmark, S&P Global, CRU).

- **Sixteen markets:** oil, gas (world average price; Europe and Asia pay 2–3×), coal, uranium, copper, aluminium, iron ore, nickel, lithium, cobalt, graphite, rare earths (NdPr price), gallium, silver, gold, and platinum and palladium.
- **2026 start.** Each market has 2026 use, price, incentive price, production and use shares by region, China's processing share, recycled share, lead time, depletion and decline. Capacity is set so that 2026 utilisation reproduces the 2026 price. For oil and gas, the 2026 tightness is the Hormuz outage: about 4 mb/d and 6% of gas. It comes off Gulf output and fades with an e-folding time of `commod.shock` years (default 1.2).
- **Use.**
  - *Oil:* transport, by EV fleet share and the electrifiable share (rising with AI science), plus non-transport use following physical output and decarbonisation.
  - *Gas and coal:* fossil generation, with gas gaining share from coal, plus non-power use calibrated to 2026.
  - *Uranium:* the nuclear fleet. Nuclear's share of new clean capacity rises with AI.
  - *Metals:* physical output, power build, vehicles and EVs, batteries (EVs, storage, robots, data-centre backup), AI chips and robots. Per robot (CRU): 6 kg copper, 20 kg aluminium, 30 kg iron ore, 1.2 kg rare earths and 2.5 kWh of battery.
  - *Shared across all:* substitution follows the smoothed price; AI materials science designs out part of use; recycling grows toward a ceiling.
- **Prices** clear against primary capacity: price = incentive price × exp(0.7·γ·(u − 0.92)). Short-run demand is elastic, and inventories carry 40% of last year's log price. The incentive price rises with depletion (cumulative output ÷ a growing resource base), falls with automation and follows energy costs. Uranium has a seawater backstop at $300/lb.
- **Capacity.** Investment aims at use about five years ahead, at a smoothed growth rate of at most 8% a year, scaled by the smoothed price ÷ incentive price. It arrives after the lead time, spread over three years. Additions are capped per year, and new capacity goes where the resource is.
- **China.** Its export controls (the China lever) give Western buyers a premium of 1 + κ · control · processing share. κ is set so that 2026 reproduces gallium at about 6× and rare earths at about 1.4×. China's processing share falls toward 25% as others build, faster when the premium is high.
- **Gold.** Value = 2026 value × (world output ratio)^β × e^fear. Fear rises with political stress, sovereign crises, AI busts and fragmentation, and falls with US real rates. Price = value ÷ above-ground stock.
- **Feedbacks.**
  - *Materials:* a composite of material prices (×1.5 elasticity) raises robot prices, power-build costs and limits, and chip and robot capacity growth. A Western composite including export-control premiums applies to exposed regions.
  - *Fuel:* gas and coal prices move electricity prices.
  - *Trade:* changes in each region's net commodity exports since 2026 enter its income, demand and, through a government rent share, its budget.

**Space** (evidence: `research/Space economy scenario assumptions.md`).

- **Launch.** Price to low orbit starts at $3,000/kg. It falls 15% per doubling of cumulative mass (1960–2025 history: 21%), multiplies by 0.6 once full reuse matures (from 2030, over six years), and never goes below $150/kg. Launch capacity (3,200 t in 2026) grows when demand presses on it; the ceiling on its growth tapers with an e-folding time of 25 years.
- **Orbital data centres** start commercially in 2030. All-in cost per chip covers launch × kg/kW (30, falling 3% a year) plus solar, radiator and bus hardware ($12,000/kW, −15% per doubling). Orbits cost more past 10 GW, and hardware lives five years. Orbit takes power-gated demand where AI revenue covers this cost, and part of ordinary demand once it is cheaper than ground. Ground latency and sovereignty limit the cost-driven switch to about a third of a bloc's compute (half including gated demand). Chips still come from the same fabs. Launch mass, a factory ramp and China's share of launch capacity cap additions.
- **Space solar** starts with a first grid plant in 2046. Its cost is launch × 25 kg/kW plus hardware ($8,000/kW, −15% per doubling) plus $1,000/kW for the receiver. Programmes build while that cost is within three times the value of firm clean power; markets take the full ramp once it is cheaper. The ramp is 20% a year, and space solar supplies at most 15% of any region's electricity. Receivers are sited where governments back the technology (China 40%).
- **Moon and Mars** are budget-funded programmes (0.008‱ and 0.006‱ of 2026 world output, growing with output^0.7):
  - *Moon:* landings resume ~9 years before continuous crew (default 2038). Cost per person-year starts at $500M and falls 20% per doubling of person-years. Lunar water production follows.
  - *Mars:* the first crew lands in 2040. Ship numbers per 26-month window are limited by budget and a 1.35× ramp. About four people arrive per ship, and 3% leave or die each year.
- **Space mining.** Asteroid platinum-group metals reach Earth from 2048 (0.5 t, then +15% a year). They ease the critical-mineral index by their share of the 360 t mined on Earth. Materials made in space replace part of the launch mass for orbital compute and space solar.
- **Space economy.** Satellite services ($0.74T in 2026) grow with world output, a digital-services catch-up and cheaper launch. Added to them are orbital compute revenue, space-solar sales, programme spending, mining and in-space manufacturing.
- **Debris.** The annual Kessler-cascade hazard is 0.1% × (mass in low orbit ÷ 2026 mass)^0.4, at most one cascade every eight years. A cascade destroys 40% of orbital compute and 20% of space solar, raises launch costs by up to 40% for six years and pauses orbital build-out.
- **Macro links.** Orbital infrastructure is AI capex and space solar is power capex. Launch and hardware margins (25%) go to the provider regions. Lunar and Mars programmes are government spending by their funders. Orbital compute adds AI supply that needs no grid. ASI-era robotics (`asiBoost`, default 0.5 × physical progress) speeds learning, launch build-up, orbital and solar ramps, programmes and mining.

**GDP at purchasing-power parity** (reporting only; the model runs at market exchange rates in 2025 dollars).

- **Starting ratios.** PPP GDP ÷ market-rate GDP for 2025, from the IMF World Economic Outlook database (accessed 4 December 2026), summed over each region's member countries: US 1.00, EU 1.39, OAE 1.14, JKT 1.73, CN 2.09, LATAM 2.12, MENA 2.69, EURASIA 2.86, SSA 3.45, ASIA+ 3.48, IN 4.44. The eleven regions add up to the IMF world total ($210.8 tn); Syria, Cuba and Eritrea have no 2025 values and are left out.
- **Price levels move with relative income** (Penn / Balassa–Samuelson effect). A region's price level relative to the US is PLI = PLI₀ × (y/y₀)^(b/(1+b)), where y is GDP per person at market rates relative to the US and b (`ppp.catchUp`, default 0.25) is the elasticity of the price level to relative income measured at PPP. In the 2025 IMF cross-section b is ≈0.2 unweighted (181 countries above one million people) and ≈0.4 population-weighted; within countries from 2000 to 2025 it was ≈0.08, held down by the strong dollar. The price level is kept between 0.1 and 1.6 of the US level.
- **Outputs.** `gdpPpp`, `gdpPcPpp` and `pli` by region; `worldGdpPpp` and `worldGdpPcPpp`. The dashboard switch changes levels and shares; the headline growth multiples stay at market rates.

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
- **Commodities** start at 2026 average prices and 2025 volumes. `npm test` checks oil near $92 in 2026 and $50–90 in 2030, oil use in 2050 near stated policies, EV sales near 40% in 2030, copper use in 2040 +10–55%, gold near $4,300, and that a Chinese export ban raises Western prices and costs output.
- **TEMPEST overlay.** Debt, primary balances and real rates come from TEMPEST for 17 economies, aggregated by GDP weight.
- **POLIS.** Acute-instability probabilities, averaged over the members of each region.
- **Targets the reference run is tuned to:**
  - world population ≈ 9.5 bn in 2050 and ≈ 10.1 bn in 2076 (a little below the UN medium variant, as fertility falls faster);
  - world growth ≈ 3.3% a year in 2030–2050;
  - warming ≈ 2.3 °C by 2076;
  - a stable labour share.
- **`npm test`** fails the build if:
  - the reference run drifts from these targets;
  - region mode stops reproducing 0.1, a country series goes non-finite or a country loses its population, or countries stop adding up to their regions;
  - any preset leaves its branch;
  - any key series goes non-finite or swings beyond −25%…+60% a year;
  - the same seed stops giving the same history.

## 5. Known limits (v0.2)

- **Coefficients are priors.** Behavioural and political coefficients are judgement calls, set so that 2026 and the reference run look right. None is estimated.
- **Finance is reduced form.** It is annual and has no full stock-flow balance sheets or exchange rates. TEMPEST's quarterly crisis engine is not yet coupled in.
- **Physical accounts are aggregated.** There is one mineral index rather than itemised metals (WORLD7). Energy is electricity plus a non-power emissions block rather than a full WILIAM energy module.
- **Trade is simplified.** Units trade only AI fees, chip rents, robots and commodities; there is no trade between countries of one region beyond that. Migration responds to policy but not to wage gaps.
- **Countries share their region's behaviour.** Coefficients for politics, adoption speed, institutions and climate damages are regional; small states and territories inherit their region's priors where data are thin.
- **No model of AI alignment or great-power conflict.** The discontinuity is a stated hazard.

## 6. Roadmap

| Phase | Scope |
| --- | --- |
| 1 | Backtest against 2015–2026 compute, capex, data-centre power and labour data. Calibrate adoption and the AI price. Add scenario comparison side by side and saved scenario files. |
| 2 | Couple TEMPEST's quarterly crisis-regime engine as the finance layer (rates, spreads, banks, sovereigns, contagion). Replace the mineral index with ten itemised materials. Import WILIAM/MEDEAS energy and land modules. |
| 3 | Done in 0.2: every country as its own unit. Next: bring in POLIS Layer 3 so that politics follows each country's own stress indicators, country-level coefficients where evidence allows, migration driven by wage gaps, scenario discovery (PRIM) and Sobol sensitivity. |
| 4 | A working paper with pre-registered signposts, re-scored quarterly. |
