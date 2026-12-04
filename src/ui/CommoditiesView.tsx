// Commodities: sixteen critical commodities from oil to gold — prices, use against capacity, who produces them,
// China's processing grip and the Western premium, the energy transition, and who wins or loses from trade.
import { useState } from 'react';
import { CONTEXT_COLOR, FOCUS_COLOR, REGION_COLOR, regionName, regionShort } from '../data';
import { COMMODS, KI, SPEC, type Commod } from '../engine/commodities';
import { REGIONS, type RunOutput } from '../engine/types';
import { GradientLegend, HeatGrid, LineChart, divColor, type Series } from './charts';
import { Kpi, Panel, at, fmtNum, fmtPct, money, pct, qty } from './common';
import type { ViewProps } from './views';

const series = (run: RunOutput | null, f: (r: RunOutput) => ArrayLike<number> | undefined) => (run ? Array.from(f(run) ?? []) : []);

export function CommoditiesView({ run, base, pinned, theme, focus, comSel, onCommodity }: ViewProps) {
  const [own, setOwn] = useState<Commod>('copper');
  const sel = comSel ?? own;
  const setSel = (k: Commod) => (onCommodity ? onCommodity(k, false) : setOwn(k));
  const c = run.com;
  if (!c) return <div className="view"><p className="rail-empty">No commodity data in this run.</p></div>;
  const y = run.years, L = run.metrics.lastYear;
  const j = KI[sel], s = SPEC[sel];
  const withRef = (_k: number, main: Series[], get: (r: RunOutput) => ArrayLike<number> | undefined): Series[] => [
    ...(base?.com ? [{ key: 'base', name: 'Reference (no ASI)', color: 'var(--base)', values: series(base, get), role: 'base' as const }] : []),
    ...(pinned?.run.com ? [{ key: 'pin', name: pinned.name, color: 'var(--pin)', values: series(pinned.run, get), role: 'base' as const }] : []),
    ...main
  ];
  // KPIs
  const oil = c.price[KI.oil], oilUse = c.gross[KI.oil];
  let oilPeakYear = y[0], oilPeak = -1;
  oilUse.forEach((v, t) => { if (Number.isFinite(v) && v > oilPeak) { oilPeak = v; oilPeakYear = y[t]; } });
  const tot2050 = REGIONS.map((r, i) => ({ r, v: at(run.r.commodToT[i], y, Math.min(2050, L)) })).sort((a, b) => b.v - a.v);
  const win = tot2050[0], lose = tot2050[tot2050.length - 1];
  const reeCn = c.cnProc[KI.ree];
  // heat grid: price against 2026, log scale (blue cheaper, red dearer)
  const order = COMMODS.slice();
  const heatV = (r: number, t: number) => Math.log(c.price[KI[order[r]]][t] / SPEC[order[r]].p0);
  return (
    <div className="view">
      <div className="kpis">
        <Kpi hero label="Oil, 2030 → 2050" value={`$${at(oil, y, 2030).toFixed(0)} → $${at(oil, y, Math.min(2050, L)).toFixed(0)}`} sub={<>a barrel, 2025 prices · 2026 ${oil[0].toFixed(0)} · use peaks {oilPeakYear < L ? `in ${oilPeakYear} at ${oilPeak.toFixed(0)} mb/d` : 'after ' + L}</>} />
        <Kpi label="Copper 2040" value={money(at(c.price[KI.copper], y, Math.min(2040, L)), '/t')} sub={<>use {qty(at(c.gross[KI.copper], y, Math.min(2040, L)), 'Mt')} · 2026 {qty(c.gross[KI.copper][0], 'Mt')}</>} />
        <Kpi label={`Gold ${L}`} value={money(at(c.price[KI.gold], y, L), '/oz')} sub={<>2026 {money(c.price[KI.gold][0], '/oz')} · above ground {qty(at(c.goldStock, y, L) / 1000, 'kt')}</>} />
        <Kpi label={`Rare earths ${L}`} value={money(at(c.price[KI.ree], y, L), '/kg')} sub={<>NdPr oxide · China processes {pct(at(reeCn, y, L))} (2026 {pct(reeCn[0])})</>} />
        <Kpi label="Commodity trade, 2050" value={`${regionShort(win.r)} ${win.v >= 0 ? '+' : '−'}${pct(Math.abs(win.v), 1)}`} sub={<>of GDP vs 2026 · biggest loser {regionShort(lose.r)} {lose.v >= 0 ? '+' : '−'}{pct(Math.abs(lose.v), 1)}</>} />
      </div>
      <Panel title="Which commodities are tight" sub="price against its 2026 level" note="Red: dearer than in 2026; blue: cheaper. Scarcity shows up as utilisation near capacity; depletion and energy costs raise the floor. Select a row for detail.">
        <HeatGrid rows={order.map((k) => ({ key: k, label: SPEC[k].name }))} years={y} value={heatV} rowH={20} onRow={(k) => setSel(k as Commod)}
          color={(v) => (Number.isFinite(v) ? divColor(theme, v, Math.log(3), true) : 'var(--surface-2)')}
          fmt={(_, r, t) => { const k = order[r], jj = KI[k]; return `${money(c.price[jj][t], SPEC[k].priceUnit.replace('$', ''))} · use ${pct(c.util[jj][t])} of capacity`; }} label="Commodity prices against 2026" />
        <div className="map-legend"><GradientLegend theme={theme} kind="divHigh" lo="⅓× the 2026 price" mid="same" hi="3×" /></div>
      </Panel>
      <div className="com-head">
        <label className="eyebrow" htmlFor="com-sel">Commodity</label>
        <select id="com-sel" className="select" value={sel} onChange={(e) => setSel(e.target.value as Commod)}>
          {(['Energy', 'Industrial metals', 'Battery and tech', 'Precious'] as const).map((g) => (
            <optgroup key={g} label={g}>{COMMODS.filter((k) => SPEC[k].group === g).map((k) => <option key={k} value={k}>{SPEC[k].name}</option>)}</optgroup>
          ))}
        </select>
        <span className="dim small">{s.priceUnit}{s.priceNote ? ` · ${s.priceNote}` : ''} · use in {s.unit}</span>
      </div>
      <div className="grid2">
        <Panel title={`${s.name} price`} sub={`${s.priceUnit}, 2025 prices, log scale`} note={sel === 'gold' ? 'Gold’s value is a share of world wealth that rises with political stress, crises and fragmentation and falls with real rates; above-ground stock grows ~1.5% a year.' : 'Clears against primary capacity. The green line is the incentive price new supply needs: it rises with depletion and energy costs and falls with automation.'}>
          <LineChart years={y} log title={`${s.name} price`} fmt={(v) => money(v, '')}
            series={withRef(j, [{ key: 'p', name: 'This world', color: 'var(--c1)', values: Array.from(c.price[j]) }, ...(sel !== 'gold' ? [{ key: 'pf', name: 'Incentive price', color: 'var(--c3)', values: Array.from(c.cost[j]) }] : [])], (r) => r.com?.price[j])} />
        </Panel>
        <Panel title={`${s.name}: use and capacity`} sub={s.unit} note={sel === 'gold' ? 'Mine output and recycled metal.' : 'Gross use includes recycled material; capacity is primary (mines, wells, refineries).'}>
          <LineChart years={y} title={`${s.name} use`} fmt={(v) => qty(v, '')} yMin={0}
            series={[{ key: 'g', name: 'Use', color: 'var(--c1)', values: Array.from(c.gross[j]) }, { key: 'pr', name: 'Primary', color: 'var(--c4)', values: Array.from(c.primary[j]) }, { key: 'cap', name: 'Capacity', color: 'var(--c2)', values: Array.from(c.cap[j]) }]} />
        </Panel>
        <Panel title={`Who produces ${s.name.toLowerCase()}`} sub="share of primary capacity" note="New capacity goes where the resource is; Western buyers pay to build outside China when its export controls bite.">
          <LineChart years={y} title="Production share" fmt={fmtPct()} yMin={0}
            series={REGIONS.map((r, i) => {
              const big = maxOf(c.prod[j][i]) > 0.12;
              const color = REGION_COLOR[r] ?? (r === focus || big ? FOCUS_COLOR : CONTEXT_COLOR);
              return { key: r, name: regionShort(r), color, values: Array.from(c.prod[j][i]), role: REGION_COLOR[r] || r === focus || big ? ('main' as const) : ('context' as const) };
            })} />
        </Panel>
        {s.ctrl >= 0.15 ? (
          <Panel title="China’s grip and the Western premium" note={`China refines or processes ${pct(s.cnProc)} of the world’s ${s.name.toLowerCase()} today. Its export controls (a policy lever for China) make Western buyers pay a premium; the share falls as others build processing, faster when the premium is high.`}>
            <LineChart years={y} title="China processing share" fmt={fmtPct()} yMin={0}
              series={[{ key: 'cn', name: 'China’s processing share', color: 'var(--c2)', values: Array.from(c.cnProc[j]) }]} />
            <LineChart years={y} height={140} title="Western price ÷ China price" fmt={(v) => `${v.toFixed(2)}×`}
              series={withRef(j, [{ key: 'pr', name: 'This world', color: 'var(--c1)', values: Array.from(c.prem[j]) }], (r) => r.com?.prem[j])} />
          </Panel>
        ) : (
          <Panel title="Recycled share of use" note="Rises over time, faster with high prices and AI-guided sorting.">
            <LineChart years={y} title="Recycled share" fmt={fmtPct()} yMin={0} series={withRef(j, [{ key: 'rec', name: 'This world', color: 'var(--c3)', values: Array.from(c.rec[j]) }], (r) => r.com?.rec[j])} />
          </Panel>
        )}
      </div>
      <Panel title="All sixteen prices" sub="2025 prices; grey: reference world without ASI">
        <div className="mini-grid">
          {COMMODS.map((k) => {
            const jj = KI[k];
            return (
              <button key={k} className={`mini ${k === sel ? 'on' : ''}`} onClick={() => setSel(k)}>
                <LineChart years={y} height={110} legend={false} title={`${SPEC[k].name} · ${SPEC[k].priceUnit}`} fmt={(v) => money(v, '')}
                  series={withRef(jj, [{ key: 'p', name: SPEC[k].name, color: 'var(--c1)', values: Array.from(c.price[jj]), endLabel: false }], (r) => r.com?.price[jj]).map((x) => ({ ...x, endLabel: false }))} />
              </button>
            );
          })}
        </div>
      </Panel>
      <div className="grid2">
        <Panel title="Oil and the electric car" sub="mb/d · EV share of new vehicles" note="EV sales follow IEA stated policies by default (≈40% in 2030); robots, reform governments and the slider speed them. Trucks, ships and planes electrify later, as AI-accelerated science matures.">
          <LineChart years={y} title="Oil use" fmt={fmtNum(0)} yMin={0} series={withRef(KI.oil, [{ key: 'o', name: 'This world', color: 'var(--c2)', values: Array.from(c.gross[KI.oil]) }], (r) => r.com?.gross[KI.oil])} />
          <LineChart years={y} height={140} title="EV share of new vehicles" fmt={fmtPct()} yMin={0} yMax={1} series={withRef(0, [{ key: 'ev', name: 'This world', color: 'var(--c3)', values: Array.from(c.evShare) }], (r) => r.com?.evShare)} />
        </Panel>
        <Panel title="Gas, coal and uranium" sub="index, 2026 = 1, log scale" note="Gas and coal follow fossil power (gas gains share from coal) and industry; uranium follows the nuclear fleet, which grows faster once AI campuses want firm power.">
          <LineChart years={y} log title="Fuel use" fmt={(v) => `${v.toFixed(v < 10 ? 2 : 0)}×`}
            series={(['gas', 'coal', 'uranium'] as Commod[]).map((k, n) => ({ key: k, name: SPEC[k].name, color: ['var(--c1)', 'var(--pin)', 'var(--c4)'][n], values: Array.from(c.gross[KI[k]], (v) => v / c.gross[KI[k]][0]) }))} />
        </Panel>
        <Panel title="Winners and losers from commodity trade" sub="change in net commodity exports since 2026, % of GDP" note="Oil exporters lose as the 2026 shock fades and EVs spread; metal producers in Africa and Latin America gain; China and India pay more for imported materials. Part of each change reaches the government.">
          <LineChart years={y} title="Commodity trade gain" fmt={fmtPct(1)}
            series={REGIONS.map((r, i) => {
              const col = TRADE_COLOR[r] ?? (r === focus ? FOCUS_COLOR : undefined);
              return { key: r, name: regionShort(r), color: col ?? CONTEXT_COLOR, values: Array.from(run.r.commodToT[i]), role: col ? ('main' as const) : ('context' as const) };
            })} />
        </Panel>
        <Panel title="Batteries" sub="GWh a year" note="Electric vehicles, grid storage for new solar and wind, robots (≈2.5 kWh each) and data-centre backup. Drives lithium, graphite, nickel and cobalt.">
          <LineChart years={y} log title="Battery demand" fmt={(v) => qty(v, '')} series={withRef(0, [{ key: 'b', name: 'This world', color: 'var(--c1)', values: Array.from(c.batteryGwh) }], (r) => r.com?.batteryGwh)} />
        </Panel>
      </div>
      <Panel title="Market events" sub={`${run.events.filter((e) => e.kind === 'commodity').length} in this world`}>
        <ol className="event-list">
          {run.events.filter((e) => e.kind === 'commodity').sort((a, b) => a.year - b.year).map((e, n) => (
            <li key={n} className="ev ev-commodity"><span className="num ev-year">{e.year}</span><span className="ev-kind">{e.region === 'World' ? 'World' : regionName(e.region)}</span><span>{e.text}</span></li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

/** Producer and importer regions that move most with commodity prices. */
const TRADE_COLOR: Partial<Record<(typeof REGIONS)[number], string>> = { MENA: 'var(--worse)', REU: 'var(--c2)', SSA: 'var(--better)', LAM: 'var(--c4)', CN: 'var(--c3)' };

function maxOf(a: ArrayLike<number>) { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
