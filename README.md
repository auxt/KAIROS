<p align="center"><img src="pwa/icons/icon.svg" width="96" height="96" alt=""></p>

<h1 align="center">KAIROS</h1>

<p align="center"><strong>A world model for the superintelligence transition.</strong><br>
Every country, fifty years: chips, power, commodities, finance, jobs, meaning, politics, population and space in one simulation that runs in your browser.<br>
Built on <a href="https://github.com/auxt/ORBIS">ORBIS</a>, with starting data from <a href="https://github.com/auxt/TEMPEST">TEMPEST</a> and <a href="https://github.com/auxt/POLIS">POLIS</a>.</p>

<p align="center"><a href="https://auxt.github.io/KAIROS/"><strong>Open the app</strong></a> · works offline · installs on iPad, Android and computers · no accounts or tracking</p>

![Overview: the branch the world takes, headline numbers, world output against the no-ASI reference, and which wall binds each year](media/screenshots/overview.png)

## What it does

Pick a premise, usually "superintelligence arrives in 2027", and KAIROS simulates one coherent history to 2076 for 178 countries, each started from its own public data and reported country by country and for eleven regions: the US, the EU, China, India, Japan–Korea–Taiwan, other advanced economies, Russia and wider Eurasia, the Middle East and North Africa, Sub-Saharan Africa, Latin America and the rest of developing Asia. One switch runs the eleven regions as units instead, which is about ten times faster and reproduces version 0.1 exactly.

- **Every country.** Each country starts from its own GDP, population, age structure, fertility, life expectancy, unemployment, public debt, budget, investment, trend growth, electricity, clean-power share, emissions and political regime. Gaps are filled from its region. Behavioural coefficients stay regional, and holdings the data do not split (AI compute, data centres, robots, fabs) are shared out by GDP. Countries add up to the regions on every chart.

- **AI and robots.** Inside each region, humans, AI and robots compete task by task. AI first adds to human work, then takes over the tasks it can do. The tasks only humans can do become the bottleneck, and the substitutability between tasks decides how much that bottleneck protects wages.
- **Physical limits.** Chips come from fabs that take years to expand. Data centres and robots need power that must be planned and built, and critical minerals answer scarcity only after a lag. What cannot be powered is not installed.
- **Money.** AI services are sold in a West pool and a China pool, so AI fees and chip rents flow to their owners. AI capex is partly debt-financed and can end in a credit bust. Governments tax, pay pensions, benefits and an optional AI dividend, tighten as debt rises and restructure when it runs away.
- **People.** Workers displaced by automation pass through unemployment, and long joblessness erodes motivation. Meaning is a stock that money cannot refill. Wellbeing, trust and Turchin-style political stress feed the politics.
- **Commodities.** Sixteen commodities, from oil, gas, coal and uranium through copper, aluminium, iron ore, nickel, lithium, cobalt, graphite, rare earths and gallium to silver, gold, platinum and palladium. Demand comes from the model's own build-out of power, EVs, batteries, data centres and robots. Prices clear against capacity by producing region, with mine lead times, depletion, recycling, substitution, China's processing grip and export controls. Gold is a haven tied to stress and world wealth. Winners and losers from commodity trade feed back into regional income and budgets.
- **Population and longevity.** Fertility keeps falling toward a long-run level you set. AI-accelerated medicine adds years of life after a lag and reaches poorer regions later. The healthy share of those years keeps more people over 65 active and pushes back the pension age.
- **Space.** Launch costs fall along Wright's law and with full reuse, down to a floor. Orbital data centres take AI demand that cannot get grid power when revenue covers their cost. Space solar feeds grids where governments back it. The Moon and Mars are funded programmes, asteroid metals reach Earth late, and mass in low orbit raises the risk of a Kessler cascade. Defaults sit at the conservative end of the December 2026 evidence (see `research/`).
- **Politics.** Policy is emergent by default: governments switch between four policy bundles (market status quo, protectionist-populist, redistributive reform, state-directed) as stress builds, and reforms phase in over about three years. Pin any lever to override it, or switch to **You decide** and set all ten levers for each region.
- **Many worlds.** The ensemble runs hundreds of histories with 29 uncertain assumptions drawn around your settings. It shows how likely each branch is and which assumptions decide it.

Each history ends in one of five branches: **A. Gated boom**, **B. Concentrated abundance**, **C. Shared abundance**, **D. Bust and backlash** and **E. Discontinuity**. The branch is an outcome of the run, not an input.

## Views

| View | What you see |
| --- | --- |
| **Overview** | The branch and why, five headline numbers, world output against the no-ASI reference, which wall binds each year, total output (GDP) by region and the size of each economy in a chosen year (switch between market exchange rates and purchasing-power parity), output per person and labour share by region, a regional table with total output and share of the world, a board of all sixteen commodity prices (2026, 2030, 2040, 2050 and the last year, trend, use and the no-ASI price), meaning, and a timeline of busts, crises and changes of government. |
| **Regions** | A hex map of any of 25 metrics, including total output (GDP) at market rates and at PPP and each region's price level, with a year scrubber, and small multiples for all eleven regions on one scale. Select a region for its drawer. |
| **Countries** | A hex map of any of 14 metrics country by country (output per person, growth, unemployment, labour share, bottom-90 income, wellbeing, meaning, automation, political stress, unrest, public debt, regime, population, GDP) with a year scrubber; the selected country's paths against its region, with the range across worlds once the ensemble has run; and a sortable, searchable table of all 178. |
| **Population** | World and regional population with a 2026/2050/2076 table, fertility, life expectancy and healthy life expectancy, the share over 65, old-age dependency, activity after 65 and the working-age population. |
| **AI & economy** | AI workers per knowledge worker, robots, the share of tasks automated, compute by host region, AI and robot capex, the price of AI labour, and income earned by AI and robots. |
| **Work & society** | Labour share, unemployment, participation, bottom-90 incomes, top-10 shares, meaning, wellbeing, political stress, unrest and hours. |
| **Finance** | Public debt, deficits, real rates, AI-related debt, investment, and the AI credit cycle by owner region. |
| **Energy & climate** | Electricity demand against capacity, data-centre shares, unserved demand, clean power, critical minerals, warming and emissions. |
| **Commodities** | Which commodities are tight each year, the price, use, capacity and producers of any commodity, China's processing share and the Western premium, all sixteen prices at a glance, oil and EVs, gas, coal and uranium, batteries, and winners and losers from commodity trade. |
| **Space** | Launch cost and mass to orbit, AI compute in orbit and its share, space solar capacity, cost and regional output, people on the Moon and Mars, lunar water and asteroid metals, the size of the space economy, mass in low orbit, cascade hazard and milestones. |
| **Politics** | Who governs each region each year, and the policy levers they pull. |
| **Many worlds** | Branch probabilities, fan charts, the drivers of the spread, and regime shares by region (and, in country mode, fans and regime shares for every country). |
| **How it works** | Modules, starting data, what to trust and what not to. |

![Countries: unemployment in 2045 country by country, with each country's paths against its region below](media/screenshots/countries.png)

![Many worlds: branch shares, fan charts and the assumptions that drive the spread](media/screenshots/many-worlds.png)

![Commodities: which of sixteen commodities are tight each year, here with China cutting off critical minerals](media/screenshots/commodities.png)

![Space: launch costs, orbital compute, space solar, the Moon and Mars under the orbital data centres scenario](media/screenshots/space.png)

![Population: world and regional population, life expectancy and ageing under the longevity dividend scenario](media/screenshots/population.png)

## Scenarios

- **Superintelligence in 2027:**
  - Let the model decide
  - A. Gated boom
  - B. Concentrated abundance
  - C. Shared abundance
  - D. Bust and backlash
  - E. With tail risk
- **Population and longevity:**
  - Birth dearth, slow medicine
  - Longevity dividend
  - Radical life extension
  - Longer but frailer lives
  - Abundance baby boom
- **Commodities:**
  - Critical-mineral squeeze
  - China cuts off critical minerals
  - Fast EVs, oil glut
  - Long Hormuz crisis
  - Gold as the haven
  - AI mining abundance
- **Space:**
  - Orbital data centres
  - Space solar power push
  - Moon base and Mars settlement
  - Space industry takes off
  - Crowded orbits: Kessler cascade risk
  - No space build-out
- **Other paths:**
  - ASI arrives in 2035
  - Slow takeoff with human-complementary AI
  - Reference (AI plateau, no ASI)

Every assumption is editable in the left panel. **New history** redraws the random events (busts, elections, accidents) and keeps your settings. **Pin for comparison** keeps a run on the charts as a grey line. **Copy link** shares the exact settings, and **Download CSV** exports every variable, region and year.

## Run it

```bash
npm install
npm run dev     # local development
npm test        # sanity checks: population, reference growth, warming, every preset lands in its branch, countries add up, region mode = 0.1
npm run countries -- --tempest path/to/tempest-world.json   # rebuild src/data/countries.json from the IMF, World Bank and OWID
npm run site    # build the installable offline app into docs/ (what GitHub Pages serves)
```

## Repository layout

| Path | Role |
| --- | --- |
| `src/engine/model.ts` | The model: one simulated world, annual steps |
| `src/engine/regions.ts` | 2026 starting state of the eleven regions; overlay from the TEMPEST snapshot |
| `src/engine/units.ts` | The units a world runs on: 178 countries from `src/data/countries.json` (gaps from the region) or the eleven regions |
| `src/engine/aggregate.ts` | Adds country series up to the regions (sums, and averages weighted by GDP, population, electricity or workers) |
| `src/engine/commodities.ts` | Sixteen commodity markets: capacity, demand drivers, prices, depletion, export controls, gold |
| `src/engine/run.ts` | Ensembles: parameter draws, fan quantiles, branch shares, drivers |
| `src/engine/worker.ts` | Web worker for single runs and ensemble slices |
| `src/scenarios.ts` | Default assumptions, policy templates, scenario library |
| `src/ui/` | Panel, views, charts and hex map (charts and map from ORBIS) |
| `src/data/` | Hex world and TEMPEST snapshot (from ORBIS), country → region map, country starting data (`countries.json`) |
| `scripts/` | Checks, country data builder, PWA builder, single-page artifact builder |
| `DESIGN.md` | The model specification, coupling, calibration, limits and roadmap |
| `research/` | Evidence behind the space assumptions (December 2026) |

## Status and caveats

v0.2, research prototype.

- The behavioural coefficients are calibrated priors, not estimates, and they are regional: two countries in one region differ by their data, not by their behaviour. Starting data are 2025/26 public figures.
- Country mode starts from the IMF's 2025 GDP at market rates (world ≈ $118 tn); region mode keeps version 0.1's rounded calibration (≈ $113 tn). Countries with fast trend growth also gain weight over time, so world growth in country mode runs a little above region mode.
- Results illustrate mechanisms under stated assumptions. They are not forecasts, and they are not assessments of any government, party or person.
- GDP stops measuring welfare once AI makes services nearly free, so read bottom-90 incomes, meaning and wellbeing alongside output.
- Nothing here is investment, financial, legal or policy advice.

## Licence

Code: [MIT](LICENSE) © 2026 Robert Auxt. Starting data derived from ORBIS's TEMPEST and POLIS snapshots.

Country data in `src/data/countries.json`: IMF World Economic Outlook (IMF terms of use: free reuse with attribution); World Bank World Development Indicators (CC BY 4.0); Our World in Data energy and CO₂ data, from Ember, the Energy Institute and the Global Carbon Project (CC BY 4.0); V-Dem Regimes of the World via Our World in Data (CC BY-SA 4.0); real policy rates from TEMPEST (BIS data).

KAIROS was developed with substantial assistance from Claude (Anthropic); the author directed the work and is responsible for its content.
