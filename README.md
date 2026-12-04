<p align="center"><img src="pwa/icons/icon.svg" width="96" height="96" alt=""></p>

<h1 align="center">KAIROS</h1>

<p align="center"><strong>A world model for the superintelligence transition.</strong><br>
Eleven regions, fifty years: chips, power, minerals, finance, jobs, meaning and politics in one simulation that runs in your browser.<br>
Built on <a href="https://github.com/auxt/ORBIS">ORBIS</a>, with starting data from <a href="https://github.com/auxt/TEMPEST">TEMPEST</a> and <a href="https://github.com/auxt/POLIS">POLIS</a>.</p>

<p align="center"><a href="https://auxt.github.io/KAIROS/"><strong>Open the app</strong></a> · works offline · installs on iPad, Android and computers · no accounts or tracking</p>

![Overview: the branch the world takes, headline numbers, world output against the no-ASI reference, and which wall binds each year](media/screenshots/overview.png)

## What it does

Pick a premise, usually "superintelligence arrives in 2027", and KAIROS simulates one coherent history to 2076 for eleven regions: the US, the EU, China, India, Japan–Korea–Taiwan, other advanced economies, Russia and wider Eurasia, the Middle East and North Africa, Sub-Saharan Africa, Latin America and the rest of developing Asia.

- **AI and robots.** Inside each region, humans, AI and robots compete task by task. AI first adds to human work, then takes over the tasks it can do. The tasks only humans can do become the bottleneck, and the substitutability between tasks decides how much that bottleneck protects wages.
- **Physical limits.** Chips come from fabs that take years to expand. Data centres and robots need power that must be planned and built, and critical minerals answer scarcity only after a lag. What cannot be powered is not installed.
- **Money.** AI services are sold in a West pool and a China pool, so AI fees and chip rents flow to their owners. AI capex is partly debt-financed and can end in a credit bust. Governments tax, pay pensions, benefits and an optional AI dividend, tighten as debt rises and restructure when it runs away.
- **People.** Workers displaced by automation pass through unemployment, and long joblessness erodes motivation. Meaning is a stock that money cannot refill. Wellbeing, trust and Turchin-style political stress feed the politics.
- **Politics.** Policy is emergent by default: governments switch between four policy bundles (market status quo, protectionist-populist, redistributive reform, state-directed) as stress builds, and reforms phase in over about three years. Pin any lever to override it, or switch to **You decide** and set all ten levers for each region.
- **Many worlds.** The ensemble runs hundreds of histories with 21 uncertain assumptions drawn around your settings. It shows how likely each branch is and which assumptions decide it.

Each history ends in one of five branches: **A. Gated boom**, **B. Concentrated abundance**, **C. Shared abundance**, **D. Bust and backlash** and **E. Discontinuity**. The branch is an outcome of the run, not an input.

## Views

| View | What you see |
| --- | --- |
| **Overview** | The branch and why, five headline numbers, world output against the no-ASI reference, which wall binds each year, output per person and labour share by region, a regional table, meaning, and a timeline of busts, crises and changes of government. |
| **Regions** | A hex map of any of 18 metrics with a year scrubber, and small multiples for all eleven regions on one scale. Select a region for its drawer. |
| **AI & economy** | AI workers per knowledge worker, robots, the share of tasks automated, compute by host region, AI and robot capex, the price of AI labour, and income earned by AI and robots. |
| **Work & society** | Labour share, unemployment, participation, bottom-90 incomes, top-10 shares, meaning, wellbeing, political stress, unrest and hours. |
| **Finance** | Public debt, deficits, real rates, AI-related debt, investment, and the AI credit cycle by owner region. |
| **Energy & climate** | Electricity demand against capacity, data-centre shares, unserved demand, clean power, critical minerals, warming, emissions and population. |
| **Politics** | Who governs each region each year, and the policy levers they pull. |
| **Many worlds** | Branch probabilities, fan charts, the drivers of the spread, and regime shares by region. |
| **How it works** | Modules, starting data, what to trust and what not to. |

![Many worlds: branch shares, fan charts and the assumptions that drive the spread](media/screenshots/many-worlds.png)

## Scenarios

- **Superintelligence in 2027:**
  - Let the model decide
  - A. Gated boom
  - B. Concentrated abundance
  - C. Shared abundance
  - D. Bust and backlash
  - E. With tail risk
- **Other paths:**
  - ASI arrives in 2035
  - Slow takeoff with human-complementary AI
  - Reference (AI plateau, no ASI)

Every assumption is editable in the left panel. **New history** redraws the random events (busts, elections, accidents) and keeps your settings. **Pin for comparison** keeps a run on the charts as a grey line. **Copy link** shares the exact settings, and **Download CSV** exports every variable, region and year.

## Run it

```bash
npm install
npm run dev     # local development
npm test        # sanity checks: population, reference growth, warming, every preset lands in its branch
npm run site    # build the installable offline app into docs/ (what GitHub Pages serves)
```

## Repository layout

| Path | Role |
| --- | --- |
| `src/engine/model.ts` | The model: one simulated world, annual steps |
| `src/engine/regions.ts` | 2026 starting state of the eleven regions; overlay from the TEMPEST snapshot |
| `src/engine/run.ts` | Ensembles: parameter draws, fan quantiles, branch shares, drivers |
| `src/engine/worker.ts` | Web worker for single runs and ensemble slices |
| `src/scenarios.ts` | Default assumptions, policy templates, scenario library |
| `src/ui/` | Panel, views, charts and hex map (charts and map from ORBIS) |
| `src/data/` | Hex world and TEMPEST snapshot (from ORBIS), country → region map |
| `scripts/` | Checks, PWA builder, single-page artifact builder |
| `DESIGN.md` | The model specification, coupling, calibration, limits and roadmap |

## Status and caveats

v0.1, research prototype.

- The behavioural coefficients are calibrated priors, not estimates. Starting data are rounded 2025/26 public figures.
- Results illustrate mechanisms under stated assumptions. They are not forecasts, and they are not assessments of any government, party or person.
- GDP stops measuring welfare once AI makes services nearly free, so read bottom-90 incomes, meaning and wellbeing alongside output.
- Nothing here is investment, financial, legal or policy advice.

## Licence

Code: [MIT](LICENSE) © 2026 Robert Auxt. Starting data derived from ORBIS's TEMPEST and POLIS snapshots.

KAIROS was developed with substantial assistance from Claude (Anthropic); the author directed the work and is responsible for its content.
