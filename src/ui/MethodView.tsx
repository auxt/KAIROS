// How KAIROS works: architecture, modules, calibration and limits.
import { CAL, TEMPEST_META } from '../data';
import { TEMPEST_USED } from '../engine/regions';
import { pct } from './common';

const MODULES: [string, string][] = [
  ['Superintelligence (scenario input)', 'ASI arrives in a year you choose. From then on, the share of thinking tasks AI can do rises along an S-curve to a ceiling, robots follow after a lag, and each H100-equivalent chip does the work of more people (0.3 in 2026, 10 at maturity by default). AI also speeds up science, medicine, energy efficiency and mining after a lag.'],
  ['Every country or eleven regions', 'In country mode each of 178 countries starts from its own public data: GDP at market rates and PPP, population, unemployment, public debt, primary balance and investment (IMF World Economic Outlook, 2025), trend growth (the IMF’s 2028–2031 forecast), age structure, fertility, life expectancy, participation and net migration (World Bank WDI), electricity, its low-carbon share and fossil CO₂ (Our World in Data, from Ember, the Energy Institute and the Global Carbon Project), the political regime (V-Dem Regimes of the World), and the real policy rate where TEMPEST has one. What has no country figure comes from the country’s region. Behavioural coefficients stay regional; richer countries in a region have more cognitive work and adopt AI sooner. Holdings the data do not split (AI compute, data centres, robots, chip fabs) are shared out by GDP, chip rents go to the US, Taiwan, Korea and Japan, and commodity output is shared by oil, gas, coal and mineral rents. Net migration is capped at long-run rates (−0.6% to +0.8% a year) and rescaled so each region keeps its total. Countries add up to the regions for every chart; region mode reproduces version 0.1 exactly.'],
  ['Tasks and production', 'Each region produces with capital, land and a mix of thinking and physical tasks. Within each, humans and machines compete task by task (Acemoglu–Restrepo, as in Korinek–Suh and Epoch’s GATE): AI first adds to human work, then takes over the automatable tasks, and the tasks only humans can do become the bottleneck. How much that bottleneck protects wages depends on the substitutability σ and on how close automation gets to 100%. Thinking and doing are strong complements, so cheap thinking cannot replace robots.'],
  ['Compute, chips and AI services', 'Owners (mostly US firms, then China) buy chips to meet demand for AI at cost, extrapolating recent growth. Chip output grows faster when demand outruns fabs; export controls limit what China can import while its own production rises. AI is sold in two pools (West and China) at cost when chips are plentiful and with scarcity rents when they are not. Fees flow to owners, so the EU gets the services but not the rents.'],
  ['Robots', 'Robots are bought where their marginal product beats their user cost. Production capacity grows with excess demand and much faster once robots can build robots. Prices fall about 18% per doubling of cumulative output down to a floor set by materials.'],
  ['Power and materials', 'Electricity demand comes from the physical economy, data centres and robots. Capacity is planned a few years ahead and can only grow so fast; chips and robots are installed only where power will exist, and what cannot be powered waits. Both feed into prices, build costs and emissions.'],
  ['GDP at market rates and at PPP', 'The model runs in real dollars at market exchange rates (2025 prices). For reporting, each region also has GDP at purchasing-power parity, valued at US prices in international dollars. Starting ratios of PPP to market-rate GDP come from the IMF World Economic Outlook database for 2025, summed over each region’s member countries: US 1.00, EU 1.39, Other advanced 1.14, Japan–Korea–Taiwan 1.73, China 2.09, Latin America 2.12, Middle East and North Africa 2.69, Russia and Eurasia 2.86, Sub-Saharan Africa 3.45, rest of developing Asia 3.48, India 4.44; the regions sum to the IMF’s world total of about $211 trillion. Afterwards a region’s price level moves with its income relative to the US (the Penn or Balassa–Samuelson effect): by default prices rise 0.25% for each 1% gain in relative income measured at PPP. Across countries in the 2025 IMF data this elasticity is about 0.2 unweighted and 0.4 weighted by population; within countries since 2000 it has been nearer 0.1, because the dollar strengthened. PPP changes the reported levels and shares only, not what happens in the model; growth multiples in the headline figures stay at market rates.'],
  ['Commodities', 'Sixteen commodities from oil to gold: oil, gas, coal, uranium, copper, aluminium, iron ore, nickel, lithium, cobalt, graphite, rare earths, gallium, silver, gold, platinum and palladium. Use comes from the model itself: fossil and nuclear power, vehicles and EV adoption, batteries, power and data-centre build-out, robots (≈6 kg copper, 20 kg aluminium, 1.2 kg rare earths, 2.5 kWh each) and physical output. Prices clear against capacity by producing region; mines and wells take years to open, so high prices bring supply only after a lead time, and planners look about five years ahead. Depletion raises costs as the best deposits are used; discovery, automation, recycling and substitution push back. China processes most rare earths, gallium, graphite, cobalt and lithium: its export controls make Western buyers pay a premium (and raise their costs for robots, chips and power) until processing is built elsewhere. Gold is a share of world wealth that rises with stress, crises and fragmentation and falls with real rates. 2026 starts with the Hormuz outage (Brent ≈ $92, gas in Europe and Asia $26–30) and fades. Changes in net commodity exports move each region’s income, demand and budget.'],
  ['Labour, motivation and meaning', 'Workers pushed out of automated tasks pass through unemployment; re-employment is fast while human work is scarce and slow when it is not. Long joblessness wears down motivation, and generous transfers relative to shrinking wages pull people out of work. Meaning is a stock that involuntary job loss and passive AI leisure drain, and that work, civic roles and chosen free time rebuild.'],
  ['Incomes, government and demand', 'Wages, capital and land income, AI surplus, robot income, AI fees and chip rents are split between the bottom 90% and the top 10%. Governments tax, pay pensions, benefits, an optional AI dividend and programmes, and tighten as debt rises; far past tolerance, debt is restructured. Spending meets capacity, and a demand shortfall that monetary policy cannot offset leaves output idle.'],
  ['Finance', 'AI capex is partly debt-financed. When it runs far ahead of AI revenue, compute sits idle or debt service is poorly covered, an AI credit bust can start (a US bust spreads to other owners): capex collapses for about three years, spreads widen and banks need support. Real rates rise with growth and debt (TEMPEST’s starting points).'],
  ['Wellbeing, trust and political stress', 'Wellbeing combines income (with strong satiation), meaning, jobs, inequality, public services, warming, energy costs and free time. Political stress follows Turchin: relative deprivation × elite overproduction × state fiscal distress. Unrest starts from POLIS’s acute-instability risk for each region.'],
  ['Politics', 'In emergent mode, governments switch between four policy bundles (market status quo, protectionist-populist, redistributive reform, state-directed) as stress, joblessness, inequality, trust and debt change; reforms phase in over about three years. You can pin any lever, or switch to “You decide” and set every lever by region.'],
  ['Climate', 'Emissions from power, industry, transport and land use add up to warming (TCRE); damages cut output, more in hot and poor regions.'],
  ['Population and longevity', 'Three age groups (0–14, 15–64, 65+). Fertility above the long-run level falls toward it; very-low-fertility regions recover only part of the way, and ASI can push the long-run level either way. Life expectancy follows the frontier trend and catch-up; AI-accelerated medicine adds years after a lag (trials, approval, roll-out), reaching poorer regions later, with a soft ceiling. A chosen share of the extra years is lived in good health: those keep more people over 65 active and push back the pension age, so ageing costs less. Migration is restricted under protectionist governments.'],
  ['Space', 'Launch cost falls with each doubling of mass launched (Wright’s law, 21% a doubling in 1960–2025; 15% by default) and with full reuse, to a floor. Orbital data centres need no grid: they take power-gated AI demand when revenue covers their cost and part of ordinary demand once cheaper than ground, capped by launch mass, a factory ramp and a share of compute kept on Earth. Space solar adds clean power where governments back it; the Moon and Mars are budget-funded programmes; asteroid metals reach Earth late and ease the mineral index slightly; mass in low orbit raises the risk of a Kessler cascade. Defaults sit at the conservative end of the December 2026 evidence.']
];

export function MethodView() {
  return (
    <div className="view method">
      <section className="panel prose">
        <h2>How KAIROS works</h2>
        <p>
          KAIROS is a world model for the superintelligence transition, built on ORBIS. It joins a task-based model of AI and robots to the physical
          limits a Limits-to-Growth model cares about (power, minerals, climate) and to the finance, labour markets, meaning and politics that decide
          who gets the abundance. By default every country with a population figure (178) is its own unit; the eleven regions of version 0.1 are one
          switch away. They run year by year from 2026 to 2076 and share four world markets: AI services, chips, robots and critical minerals.
        </p>
        <Diagram />
        <p>
          Every run is one coherent history. The <b>branch</b> it takes is an outcome: <b>A. Gated boom</b> (growth held below 7% a year in
          2030–2050), <b>B. Concentrated abundance</b> (faster growth, the bottom 90%’s income share falls), <b>C. Shared abundance</b> (faster growth,
          that share holds), <b>D. Bust and backlash</b> (an AI credit bust by 2032 followed by a deployment brake, populism or slower growth) and
          <b> E. Discontinuity</b> (loss of control or war over compute, which stops the projection). The ensemble tab runs hundreds of worlds to show
          how likely each branch is and which assumptions decide it.
        </p>
      </section>
      <section className="panel prose">
        <h2>Modules</h2>
        <dl className="modules">
          {MODULES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
        </dl>
      </section>
      <section className="panel prose">
        <h2>Starting point, 2026</h2>
        <p>
          Rounded 2025/26 values from UN World Population Prospects 2024, IMF, USGS Mineral Commodity Summaries 2026, IEA (critical minerals, gas), World Bank and OIES (commodity prices), the World Gold Council, the Space Foundation and BryceTech (space), Ember and the IEA, the Global Carbon Budget, Epoch AI, IFR, the World
          Inequality Database, the ILO and the OECD. Public debt, primary balances and real rates come from ORBIS’s TEMPEST snapshot
          ({TEMPEST_META.exported.slice(0, 10)}: {TEMPEST_USED.length} economies, aggregated by GDP weight); unrest starts from POLIS’s acute-instability
          probabilities.
        </p>
        <div className="table-wrap">
          <table className="tbl compact">
            <thead><tr><th>Region</th><th className="r">People (M)</th><th className="r">GDP ($T)</th><th className="r">at PPP</th><th className="r">Labour share</th><th className="r">Electricity (TWh)</th><th className="r">AI compute</th><th className="r">Debt</th><th className="r">Fertility</th></tr></thead>
            <tbody>
              {CAL.map((c) => (
                <tr key={c.key}><th scope="row" title={c.members}>{c.name}</th><td className="num">{c.pop.toLocaleString('en-GB')}</td><td className="num">{c.gdp.toFixed(1)}</td><td className="num">{(c.gdp * c.ppp).toFixed(1)}</td><td className="num">{pct(c.ls)}</td>
                  <td className="num">{c.elec.toLocaleString('en-GB')}</td><td className="num">{pct(c.computeOwn, 1)}</td><td className="num">{pct(c.debt)}</td><td className="num">{c.tfr.toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="grid2">
        <section className="panel prose">
          <h3>What to trust, and what not to</h3>
          <ul>
            <li><b>Shapes and orders, not numbers.</b> Which limit binds first, how labour share and meaning move, and how politics answers are the model’s product. Point values for 2050 and later are not forecasts.</li>
            <li><b>Behavioural coefficients are calibrated priors.</b> They are set so that the reference run and today’s data look right, not estimated. Every one that matters can be moved in the panel and is sampled in the ensemble.</li>
            <li><b>GDP stops measuring welfare</b> once AI makes services nearly free. Look at bottom-90 incomes, meaning and wellbeing alongside output.</li>
            <li><b>No model of conflict or alignment.</b> The discontinuity hazard is a stated probability, not a simulation.</li>
          </ul>
        </section>
        <section className="panel prose">
          <h3>Lineage and next steps</h3>
          <p>KAIROS follows the blueprint in the companion research: WILIAM-style physical accounts, Epoch’s GATE and Korinek–Suh for AI and wages, Earth4All’s wellbeing and reform delays, and Turchin’s political stress. It reuses ORBIS’s app, charts, hex world and TEMPEST/POLIS starting data.</p>
          <p>Next: a quarterly finance layer driven by the TEMPEST engine itself; WILIAM energy and materials modules; country-level politics from POLIS Layer 3; backtests against 2015–2026 compute, capex and labour data.</p>
          <p className="dim">Source: <a href="https://github.com/auxt/ORBIS" target="_blank" rel="noreferrer">ORBIS</a> · <a href="https://github.com/auxt/TEMPEST" target="_blank" rel="noreferrer">TEMPEST</a></p>
        </section>
      </div>
    </div>
  );
}

function Diagram() {
  const box = (x: number, y: number, w: number, t: string, s: string) => (
    <g key={t}>
      <rect x={x} y={y} width={w} height={46} rx={8} className="dg-box" />
      <text x={x + 10} y={y + 19} className="dg-lbl">{t}</text>
      <text x={x + 10} y={y + 35} className="dg-sub">{s}</text>
    </g>
  );
  const arrow = (x1: number, y1: number, x2: number, y2: number, faint = false) => (
    <path key={`${x1}${y1}${x2}${y2}`} d={`M${x1},${y1} L${x2},${y2}`} className={`dg-arrow ${faint ? 'faint' : ''}`} markerEnd="url(#ah)" />
  );
  return (
    <div className="diagram-wrap">
      <svg viewBox="0 0 760 300" className="diagram" role="img" aria-label="KAIROS module diagram">
        <defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" className="dg-arrowhead" /></marker></defs>
        {box(10, 10, 170, 'Superintelligence', 'scenario: year, ceilings')}
        {box(10, 92, 170, 'Compute & robots', 'chips, fabs, prices, rents')}
        {box(10, 174, 170, 'Power & minerals', 'build queues, scarcity')}
        {box(10, 248, 170, 'Climate & people', 'CO₂, warming, ageing')}
        {box(290, 92, 180, 'Tasks & production', 'humans vs AI vs robots')}
        {box(290, 174, 180, 'Incomes & government', 'top 10%, dividend, debt')}
        {box(290, 10, 180, 'Finance', 'AI credit cycle, rates')}
        {box(570, 92, 180, 'Work, meaning, wellbeing', 'jobs, motivation, roles')}
        {box(570, 174, 180, 'Stress & politics', 'regimes set policy')}
        {box(570, 10, 180, 'Policy levers', 'yours or emergent')}
        {arrow(180, 33, 290, 108)}
        {arrow(180, 115, 290, 115)}
        {arrow(180, 197, 290, 125, true)}
        {arrow(380, 138, 380, 174)}
        {arrow(470, 115, 570, 115)}
        {arrow(470, 197, 570, 197)}
        {arrow(660, 138, 660, 174)}
        {arrow(660, 174, 660, 56)}
        {arrow(570, 33, 470, 190, true)}
        {arrow(380, 56, 380, 92)}
        {arrow(290, 40, 180, 105, true)}
        {arrow(180, 270, 290, 110, true)}
      </svg>
    </div>
  );
}
