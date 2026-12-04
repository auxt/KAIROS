// The dashboard views for a single simulated world.
import { useMemo, useState } from 'react';
import { CAL, CAL_BY, FOCUS_COLOR, ISO_REGION, REGION_COLOR, regionName, regionShort } from '../data';
import { OUTCOME_NAME } from '../engine/model';
import { REGIMES, REGIONS, type ModelEvent, type Region, type RunOutput, type RVar } from '../engine/types';
import { REGIME_DESC, REGIME_NAME } from '../scenarios';
import { BarRows, HeatGrid, LineChart, Spark, divColor, seqColor, GradientLegend, type Series, type Theme } from './charts';
import { HexMap } from './HexMap';
import { BasisToggle, GDPV, Kpi, Panel, at, big, fmtBig, fmtNum, fmtPct, lastFinite, money, mult, pct, pp, regionLines, usdT, usdk, type Basis } from './common';
import { COMMODS, KI, SPEC, type Commod } from '../engine/commodities';

export interface ViewProps {
  run: RunOutput;
  base: RunOutput | null; // reference run (no ASI, same assumptions)
  pinned: { name: string; run: RunOutput } | null;
  theme: Theme;
  focus: Region | null;
  onRegion: (r: Region) => void;
  /** the commodity shown on the Commodities tab; onCommodity(k) selects it and, unless open = false, opens that tab */
  comSel?: Commod;
  onCommodity?: (k: Commod, open?: boolean) => void;
  /** GDP levels at market exchange rates or at purchasing-power parity */
  basis?: Basis;
  setBasis?: (b: Basis) => void;
}

export const REGIME_COLOR = ['var(--reg-sq)', 'var(--reg-pop)', 'var(--reg-ref)', 'var(--reg-ctrl)'];
const OUTCOME_TEXT: Record<string, string> = {
  REF: 'No superintelligence: AI keeps improving and then plateaus.',
  A: 'Physical and organisational limits hold growth back: a long, gated boom.',
  B: 'Fast growth, but the gains go mostly to the owners of AI and robots.',
  C: 'Fast growth with the gains broadly shared through dividends, public ownership and shorter hours.',
  D: 'An early AI credit bust and a political backlash slow the transition.',
  E: 'A discontinuity (loss of control or war over compute) ends the projection.'
};

function worldIndex(run: RunOutput) {
  const g0 = run.g.worldGdp[0];
  return Array.from(run.g.worldGdp, (v) => v / g0);
}
const withBase = (main: Series[], base: RunOutput | null, pinned: ViewProps['pinned'], get: (r: RunOutput) => number[], name = 'Reference (no ASI)'): Series[] => [
  ...(base ? [{ key: 'base', name, color: 'var(--base)', values: get(base), role: 'base' as const }] : []),
  ...(pinned ? [{ key: 'pin', name: pinned.name, color: 'var(--pin)', values: get(pinned.run), role: 'base' as const }] : []),
  ...main
];

// ---------------------------------------------------------------- overview

export function Overview({ run, base, pinned, theme, focus, onRegion, onCommodity, basis = 'mer', setBasis }: ViewProps) {
  const V = GDPV[basis];
  const y = run.years, g = run.g, m = run.metrics;
  const last = m.lastYear;
  const iUS = REGIONS.indexOf('US');
  const lsUS = at(run.r.laborShare[iUS], y, 2050);
  const peakU = Math.max(...Array.from(g.unempWorld).filter(Number.isFinite));
  const peakYearU = y[Array.from(g.unempWorld).indexOf(peakU)];
  const wellDelta = lastFinite(g.wellbeingWorld) - g.wellbeingWorld[0];
  const peakAI = Math.max(...REGIONS.map((_, i) => Math.max(...Array.from(run.r.aiElecShare[i]).filter(Number.isFinite))));
  const baseMult = base ? at(base.g.worldGdp, base.years, last) / base.g.worldGdp[0] : NaN;
  const walls = useMemo(() => wallRows(run), [run]);
  return (
    <div className="view">
      <div className={`outcome-banner o-${run.outcome}`}>
        <span className="outcome-badge">{run.outcome === 'REF' ? 'Ref' : run.outcome}</span>
        <div>
          <b>{OUTCOME_NAME[run.outcome]}</b>
          <p>{OUTCOME_TEXT[run.outcome]} {run.stopped ? `Stopped in ${run.stopped}.` : explain(run)}</p>
        </div>
      </div>
      <div className="kpis">
        <Kpi hero label={`World output, ${last} vs 2026`} value={mult(m.gdpMult)} sub={base ? <>reference {mult(baseMult)} · {pct(Math.pow(m.gdpMult, 1 / (last - 2026)) - 1, 1)} a year</> : undefined} />
        <Kpi label="Growth 2030–2050" value={pct(m.gMid, 1)} sub="world, a year" />
        <Kpi label="US labour share 2050" value={pct(lsUS)} sub={<>2026: {pct(run.r.laborShare[iUS][0])}</>} tone={lsUS < 0.4 ? 'worse' : undefined} />
        <Kpi label="Peak world unemployment" value={pct(peakU, 1)} sub={`in ${peakYearU}`} tone={peakU > 0.1 ? 'worse' : undefined} />
        <Kpi label={`Wellbeing ${last}`} value={(wellDelta >= 0 ? '+' : '−') + Math.abs(wellDelta).toFixed(2)} sub={`warming ${lastFinite(g.temp).toFixed(1)} °C · AI power ≤ ${pct(peakAI)}`} tone={wellDelta < 0 ? 'worse' : 'better'} />
      </div>
      <div className="grid2 wide-left">
        <Panel title="World output" sub="index, 2026 = 1, log scale" note="The reference run uses the same assumptions without superintelligence.">
          <LineChart years={y} log height={260} fmt={(v) => (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + '×'}
            series={withBase([{ key: 'w', name: 'This world', color: 'var(--c1)', values: worldIndex(run) }], base, pinned, worldIndex)}
            title="World GDP" marker={{ year: 2027, label: 'ASI' }} />
        </Panel>
        <Panel title="Which wall binds" note="Darker = tighter. The binding constraint moves from chips to power, materials, credit and politics.">
          <HeatGrid rows={walls.rows} years={y} value={(r, t) => walls.v[r][t]} rowH={24}
            color={(v) => (Number.isFinite(v) ? seqColor(theme, 0.08 + 0.92 * v) : 'var(--surface-2)')}
            fmt={(_, r, t) => walls.tip[r](t)} label="Binding constraints by year" />
          <div className="map-legend"><GradientLegend theme={theme} kind="seq" lo="slack" hi="binding" /></div>
        </Panel>
      </div>
      <div className="grid2">
        <Panel title="Total output by region" sub={`GDP, ${V.unit}, 2025 prices, log scale`} actions={<BasisToggle basis={basis} setBasis={setBasis} />}
          note={<>World {usdT(g[V.w][0])} in 2026 → {usdT(at(g[V.w], y, last))} in {last}. Hover or tap for every region.{basis === 'ppp' ? ' PPP values every region’s output at US prices, so lower-price regions count for more than at market rates.' : ''}</>}>
          <LineChart years={y} log tipAll series={regionLines(run, V.gdp, focus)} title={`GDP by region, ${V.tag}`} fmt={usdT} marker={{ year: 2027, label: 'ASI' }} />
        </Panel>
        <EconomySizes run={run} focus={focus} onRegion={onRegion} basis={basis} setBasis={setBasis} />
      </div>
      <div className="grid2">
        <Panel title="Output per person" sub={`${V.pcUnit}, 2025 prices, log scale`} actions={<BasisToggle basis={basis} setBasis={setBasis} />}>
          <LineChart years={y} log series={regionLines(run, V.pc, focus)} title={`GDP per person, ${V.tag}`} fmt={usdk} />
        </Panel>
        <Panel title="Labour share of income" sub="by region">
          <LineChart years={y} series={regionLines(run, 'laborShare', focus)} title="Labour share" fmt={fmtPct()} yMin={0} />
        </Panel>
      </div>
      <Panel title="Regions at a glance" sub={`output ${V.tag}`} actions={<BasisToggle basis={basis} setBasis={setBasis} />} note="Select a row for the full regional picture.">
        <RegionTable run={run} onRegion={onRegion} basis={basis} />
      </Panel>
      <CommodityBoard run={run} base={base} theme={theme} onCommodity={onCommodity} />
      <div className="grid2">
        <Panel title="Meaning and role" sub="0–1, by region" note="Drained by involuntary job loss and passive AI leisure; rebuilt by work, civic roles and chosen free time.">
          <LineChart years={y} series={regionLines(run, 'meaning', focus)} title="Meaning" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="What happened" sub={`${run.events.length} events`}>
          <EventList events={run.events} />
        </Panel>
      </div>
    </div>
  );
}

function explain(run: RunOutput) {
  const m = run.metrics;
  const bits: string[] = [];
  if (Number.isFinite(m.gMid)) bits.push(`World growth averages ${pct(m.gMid, 1)} a year in 2030–2050`);
  if (Number.isFinite(m.b90Delta2050)) bits.push(`the bottom 90%’s share of income ${m.b90Delta2050 >= 0 ? 'rises' : 'falls'} ${pp(Math.abs(m.b90Delta2050)).replace('+', '')} in the US, EU and China by 2050`);
  if (Number.isFinite(m.firstBust)) bits.push(`the first AI credit bust comes in ${m.firstBust}`);
  return bits.length ? bits.join('; ') + '.' : '';
}

function wallRows(run: RunOutput) {
  const g = run.g, T = run.years.length;
  const bustShare = Array.from({ length: T }, (_, t) => {
    let a = 0, b = 0;
    REGIONS.forEach((_, i) => { const y = run.r.gdp[i][t]; if (Number.isFinite(y)) { a += run.r.bust[i][t] * y; b += y; } });
    return b ? a / b : NaN;
  });
  const c01 = (x: number) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : NaN);
  const rows = [
    { key: 'chips', label: 'Chips', v: Array.from(g.chipMarkup, (x) => c01((x - 1) / 1.2)), tip: (t: number) => `Chip prices ${pct(g.chipMarkup[t] - 1)} above cost` },
    { key: 'power', label: 'Power', v: Array.from(g.powerShort, (x) => c01(x / 0.08)), tip: (t: number) => `${pct(g.powerShort[t], 1)} of electricity demand unserved` },
    { key: 'materials', label: 'Materials', v: Array.from(g.mineralScarcity, (x) => c01((x - 1) / 0.6)), tip: (t: number) => `Critical-mineral demand ${pct(g.mineralScarcity[t] - 1)} vs supply` },
    { key: 'credit', label: 'Credit', v: bustShare.map(c01), tip: (t: number) => `${pct(bustShare[t])} of world output in an AI credit bust` },
    { key: 'demand', label: 'Demand', v: Array.from(g.demandGap, (x) => c01(x / 0.04)), tip: (t: number) => `Output ${pct(g.demandGap[t], 1)} below capacity for lack of demand` },
    { key: 'politics', label: 'Politics', v: Array.from(g.psiWorld, (x) => c01((x - 1) / 0.8)), tip: (t: number) => `Political stress ${g.psiWorld[t].toFixed(2)}× its 2026 level` }
  ];
  return { rows: rows.map((r) => ({ key: r.key, label: r.label })), v: rows.map((r) => r.v), tip: rows.map((r) => r.tip) };
}

/** Millions of people → '1.42 bn' or '347 M'. */
export const popFmt = (m: number) => (!Number.isFinite(m) ? '–' : m >= 1000 ? `${(m / 1000).toFixed(2)} bn` : `${m.toFixed(0)} M`);

function RegionTable({ run, onRegion, basis }: { run: RunOutput; onRegion: (r: Region) => void; basis: Basis }) {
  const y = run.years, L = run.metrics.lastYear, g = run.g, V = GDPV[basis];
  const gdp = run.r[V.gdp], pc = run.r[V.pc];
  const wL = at(g[V.w], y, L);
  return (
    <div className="table-wrap">
      <table className="tbl compact">
        <thead><tr><th>Region</th><th className="r">Output 2026</th><th className="r">{L}</th><th className="r">Share {L}</th><th className="r">Per person {L}</th><th className="r">People {L}</th><th className="r">Labour 2050</th><th className="r">Jobless peak</th><th className="r">Meaning {L}</th><th>Politics {L}</th></tr></thead>
        <tbody>
          {REGIONS.map((reg, i) => {
            const u = Math.max(...Array.from(run.r.unemp[i]).filter(Number.isFinite));
            const rg = at(run.r.regime[i], y, L);
            const gL = at(gdp[i], y, L);
            return (
              <tr key={reg} className="clickable" onClick={() => onRegion(reg)}>
                <th scope="row"><i className="sw" style={{ background: REGION_COLOR[reg] ?? 'var(--ctx)' }} />{regionName(reg)}</th>
                <td className="num">{usdT(gdp[i][0])}</td>
                <td className="num">{usdT(gL)}</td>
                <td className="num">{pct(gL / wL)}</td>
                <td className="num">{usdk(at(pc[i], y, L))}</td>
                <td className="num">{popFmt(at(run.r.pop[i], y, L))}</td>
                <td className="num">{pct(at(run.r.laborShare[i], y, 2050))}</td>
                <td className={`num ${u > 0.1 ? 'neg' : ''}`}>{pct(u, 1)}</td>
                <td className="num">{at(run.r.meaning[i], y, L).toFixed(2)}</td>
                <td><span className="regime-chip" style={{ ['--rc' as string]: REGIME_COLOR[rg] }}>{Number.isFinite(rg) ? REGIME_NAME[REGIMES[rg]] : '–'}</span></td>
              </tr>
            );
          })}
          <tr className="total">
            <th scope="row">World</th>
            <td className="num">{usdT(g[V.w][0])}</td>
            <td className="num">{usdT(wL)}</td>
            <td className="num">100%</td>
            <td className="num">{usdk(at(g[V.wpc], y, L))}</td>
            <td className="num">{popFmt(at(g.worldPop, y, L))}</td>
            <td className="num">{pct(at(g.laborShareWorld, y, 2050))}</td>
            <td className="num">{pct(Math.max(...Array.from(g.unempWorld).filter(Number.isFinite)), 1)}</td>
            <td className="num" /><td />
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Bars: each region's total output in a chosen year, largest first. */
function EconomySizes({ run, focus, onRegion, basis, setBasis }: { run: RunOutput; focus: Region | null; onRegion: (r: Region) => void; basis: Basis; setBasis?: (b: Basis) => void }) {
  const y = run.years, L = run.metrics.lastYear, V = GDPV[basis];
  const years = [...new Set([2026, 2030, 2040, 2050, L].filter((v) => v <= L))];
  const [yr, setYr] = useState(years[years.length - 1]);
  const year = years.includes(yr) ? yr : years[years.length - 1];
  const w = at(run.g[V.w], y, year);
  const items = REGIONS.map((reg, i) => ({ reg, v: at(run.r[V.gdp][i], y, year) })).filter((d) => Number.isFinite(d.v)).sort((a, b) => b.v - a.v);
  return (
    <Panel title="Size of each economy" sub={`${year} · world ${usdT(w)} · ${V.tag}`} note="Total output and share of the world. Select a region for its detail."
      actions={<><BasisToggle basis={basis} setBasis={setBasis} /><select className="select small" value={year} onChange={(e) => setYr(+e.target.value)} aria-label="Year">{years.map((v) => <option key={v} value={v}>{v}</option>)}</select></>}>
      <div className="bar-click">
        <BarRows fmt={(v) => `${usdT(v)} · ${pct(v / w)}`} items={items.map(({ reg, v }) => ({
          key: reg,
          label: <button className="linkish" onClick={() => onRegion(reg)}>{regionName(reg)}</button>,
          value: v,
          color: REGION_COLOR[reg] ?? (reg === focus ? FOCUS_COLOR : 'var(--base)')
        }))} />
      </div>
    </Panel>
  );
}

/** Every commodity's price path on one board; select a row to open it on the Commodities tab. */
function CommodityBoard({ run, base, theme, onCommodity }: { run: RunOutput; base: RunOutput | null; theme: Theme; onCommodity?: (k: Commod, open?: boolean) => void }) {
  const c = run.com;
  if (!c) return null;
  const y = run.years, L = run.metrics.lastYear;
  const cols = [...new Set([2026, 2030, 2040, 2050, L])].filter((v) => v <= L || v === 2050);
  const refYear = Math.min(2050, L);
  const xfmt = (r: number) => (Number.isFinite(r) ? `${r.toFixed(r >= 10 ? 0 : r >= 2 ? 1 : 2)}×` : '–');
  const groups = ['Energy', 'Industrial metals', 'Battery and tech', 'Precious'] as const;
  const nCol = 4 + cols.length + (base?.com ? 1 : 0);
  return (
    <Panel title="Commodity prices" sub="all sixteen, 2025 prices" note={<>Colour square: price in {L} against 2026, red dearer and blue cheaper (same scale as the Commodities tab). Trend line: dashed = the 2026 price, log scale. {onCommodity ? 'Select a row for its detail.' : ''}</>}>
      <div className="table-wrap">
        <table className="tbl compact com-board">
          <thead>
            <tr>
              <th>Commodity</th>
              {cols.map((v) => <th key={v} className="r">{v}</th>)}
              <th className="r">{L} vs 2026</th>
              <th>Trend</th>
              <th className="r">Use {L} vs 2026</th>
              {base?.com && <th className="r">No ASI, {refYear}</th>}
            </tr>
          </thead>
          <tbody>
            {groups.map((grp) => [
              <tr key={grp} className="group"><th colSpan={nCol}>{grp}</th></tr>,
              ...COMMODS.filter((k) => SPEC[k].group === grp).map((k) => {
                const j = KI[k], s = SPEC[k], unit = s.priceUnit.replace('$', '');
                const p = c.price[j];
                const ratio = at(p, y, L) / p[0];
                const use = at(c.gross[j], y, L) / c.gross[j][0];
                const open = onCommodity ? () => onCommodity(k) : undefined;
                return (
                  <tr key={k} className={open ? 'clickable' : ''} onClick={open} tabIndex={open ? 0 : undefined} onKeyDown={open ? (e) => { if (e.key === 'Enter') open(); } : undefined}>
                    <th scope="row">{s.name}<span className="dim unit">{s.priceUnit}</span></th>
                    {cols.map((v) => <td key={v} className="num">{money(at(p, y, v), '')}</td>)}
                    <td className="num"><i className="sw" style={{ background: Number.isFinite(ratio) ? divColor(theme, Math.log(ratio), Math.log(3), true) : 'var(--surface-2)' }} />{xfmt(ratio)}</td>
                    <td><Spark values={p} label={`${s.name}: ${money(p[0], unit)} in 2026, ${money(at(p, y, L), unit)} in ${L}`} /></td>
                    <td className="num">{xfmt(use)}</td>
                    {base?.com && <td className="num dim">{money(at(base.com.price[j], base.years, refYear), '')}</td>}
                  </tr>
                );
              })
            ])}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const KIND_LABEL: Record<ModelEvent['kind'], string> = { wall: 'Limits', bust: 'Credit', regime: 'Politics', sovereign: 'Debt', tail: 'Discontinuity', policy: 'Policy', space: 'Space', commodity: 'Commodities' };
function EventList({ events }: { events: ModelEvent[] }) {
  const [kind, setKind] = useState<string>('all');
  const kinds = [...new Set(events.map((e) => e.kind))];
  const list = events.filter((e) => kind === 'all' || e.kind === kind).sort((a, b) => a.year - b.year);
  return (
    <div className="events">
      <div className="chips">
        <button className={`chip ${kind === 'all' ? 'on' : ''}`} onClick={() => setKind('all')}>All</button>
        {kinds.map((k) => <button key={k} className={`chip ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
      </div>
      {list.length === 0 ? <p className="rail-empty">Nothing notable: no busts, crises or changes of regime.</p> : (
        <ol className="event-list">
          {list.slice(0, 40).map((e, k) => (
            <li key={k} className={`ev ev-${e.kind}`}><span className="num ev-year">{e.year}</span><span className="ev-kind">{KIND_LABEL[e.kind]}</span><span>{e.text}</span></li>
          ))}
        </ol>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- regions (map + small multiples)

export const METRICS: { v: RVar; name: string; fmt: (x: number) => string; kind: 'seq' | 'div' | 'divHigh'; log?: boolean; rel?: boolean; unit?: string }[] = [
  { v: 'gdp', name: 'Total output (GDP)', fmt: usdT, kind: 'seq', log: true, unit: '$ trillions (2025 prices)' },
  { v: 'gdpPpp', name: 'Total output at PPP', fmt: usdT, kind: 'seq', log: true, unit: 'international $ trillions (2025 prices)' },
  { v: 'gdpPc', name: 'Output per person', fmt: usdk, kind: 'seq', log: true, unit: '$ (2025 prices)' },
  { v: 'gdpPcPpp', name: 'Output per person at PPP', fmt: usdk, kind: 'seq', log: true, unit: 'international $ (2025 prices)' },
  { v: 'pli', name: 'Price level (US = 100)', fmt: (x) => (Number.isFinite(x) ? (x * 100).toFixed(0) : '–'), kind: 'seq', unit: 'market-rate GDP ÷ PPP GDP' },
  { v: 'growth', name: 'Real growth', fmt: fmtPct(1), kind: 'div' },
  { v: 'laborShare', name: 'Labour share', fmt: fmtPct(), kind: 'seq' },
  { v: 'unemp', name: 'Unemployment', fmt: fmtPct(1), kind: 'seq' },
  { v: 'particip', name: 'Labour-force participation', fmt: fmtPct(), kind: 'seq' },
  { v: 'b90Share', name: 'Income share of the bottom 90%', fmt: fmtPct(), kind: 'seq' },
  { v: 'wellbeing', name: 'Wellbeing index', fmt: fmtNum(2), kind: 'seq', unit: '2026 = 1' },
  { v: 'meaning', name: 'Meaning and role', fmt: fmtNum(2), kind: 'seq', unit: '0–1' },
  { v: 'trust', name: 'Institutional trust', fmt: fmtNum(2), kind: 'seq', unit: '0–1' },
  { v: 'psi', name: 'Political stress', fmt: fmtNum(2), kind: 'seq', unit: 'typical = 1' },
  { v: 'unrest', name: 'Unrest probability', fmt: fmtPct(1), kind: 'seq', unit: 'a year' },
  { v: 'aiFteRatio', name: 'AI workers per human knowledge worker', fmt: fmtBig, kind: 'seq', log: true },
  { v: 'robots', name: 'General-purpose robots', fmt: (x) => big(x * 1e6), kind: 'seq', log: true },
  { v: 'dcShare', name: 'Data-centre share of electricity', fmt: fmtPct(1), kind: 'seq' },
  { v: 'govDebt', name: 'Public debt', fmt: fmtPct(), kind: 'seq', unit: '% of GDP' },
  { v: 'rate', name: 'Real interest rate', fmt: fmtPct(1), kind: 'div' },
  { v: 'co2', name: 'CO₂ emissions', fmt: fmtNum(1), kind: 'seq', unit: 'Gt' },
  { v: 'pop', name: 'Population', fmt: (x) => popFmt(x), kind: 'seq', log: true, unit: 'people' },
  { v: 'tfr', name: 'Fertility rate', fmt: fmtNum(2), kind: 'seq', unit: 'children per woman' },
  { v: 'le', name: 'Life expectancy', fmt: fmtNum(1), kind: 'seq', unit: 'years at birth' },
  { v: 'share65', name: 'Share aged 65+', fmt: fmtPct(), kind: 'seq' }
];

export function RegionsView({ run, theme, focus, onRegion }: ViewProps) {
  const [mi, setMi] = useState(0);
  const [year, setYear] = useState(2050);
  const M = METRICS[mi];
  const y = run.years;
  const t = Math.max(0, y.indexOf(year));
  const vals = REGIONS.map((_, i) => run.r[M.v][i][t]);
  const fin = vals.filter(Number.isFinite);
  let lo = Math.min(...fin), hi = Math.max(...fin);
  if (M.log) { lo = Math.log(Math.max(1e-9, lo)); hi = Math.log(Math.max(1e-9, hi)); }
  const norm = (v: number) => (M.log ? (Math.log(Math.max(1e-9, v)) - lo) / (hi - lo || 1) : (v - lo) / (hi - lo || 1));
  const maxAbs = Math.max(...fin.map(Math.abs));
  const every = REGIONS.flatMap((_, i) => Array.from(run.r[M.v][i]).filter((v) => Number.isFinite(v) && (!M.log || v > 0)));
  const allMin = Math.min(...every), allMax = Math.max(...every);
  const color = (iso: string) => {
    const reg = ISO_REGION[iso];
    if (!reg) return null;
    const v = vals[REGIONS.indexOf(reg)];
    if (!Number.isFinite(v)) return null;
    return M.kind === 'seq' ? seqColor(theme, 0.1 + 0.85 * norm(v)) : divColor(theme, v, maxAbs);
  };
  const tooltip = (iso: string) => {
    const reg = ISO_REGION[iso];
    if (!reg) return null;
    return (
      <>
        <div className="tip-small">{regionName(reg)}</div>
        <div className="tip-row"><span>{M.name}</span><span className="num">{M.fmt(vals[REGIONS.indexOf(reg)])}</span></div>
        <div className="tip-hint">Select for the region’s detail</div>
      </>
    );
  };
  const labels = CAL.map((c) => ({ US: 'USA', EU: 'DEU', CN: 'CHN', IN: 'IND', EAA: 'JPN', OAE: 'GBR', REU: 'RUS', MENA: 'SAU', SSA: 'NGA', LAM: 'BRA', SEA: 'IDN' } as Record<string, string>)[c.key]);
  return (
    <div className="view">
      <Panel title={M.name} sub={`${year}${M.unit ? ' · ' + M.unit : ''}`}
        actions={<select className="select small" value={mi} onChange={(e) => setMi(+e.target.value)} aria-label="Metric">{METRICS.map((m, k) => <option key={m.v} value={k}>{m.name}</option>)}</select>}>
        <HexMap color={color} neutral={theme === 'dark' ? '#253033' : '#e4e8e9'} tooltip={tooltip} labels={labels}
          onSelect={(iso) => ISO_REGION[iso] && onRegion(ISO_REGION[iso])}
          legend={<GradientLegend theme={theme} kind={M.kind === 'seq' ? 'seq' : 'div'} lo={M.kind === 'seq' ? M.fmt(Math.min(...fin)) : M.fmt(-maxAbs)} hi={M.kind === 'seq' ? M.fmt(Math.max(...fin)) : M.fmt(maxAbs)} mid={M.kind === 'seq' ? undefined : M.fmt(0)} />} />
        <div className="scrub">
          <input type="range" min={y[0]} max={y[y.length - 1]} value={year} onChange={(e) => setYear(+e.target.value)} aria-label="Year" />
          <span className="scrub-label num">{year}</span>
        </div>
      </Panel>
      <Panel title={`${M.name} by region`} note="Same scale in every panel. Select a panel for the region’s detail.">
        <div className="multiples">
          {REGIONS.map((reg, i) => (
            <button key={reg} className={`multiple ${focus === reg ? 'on' : ''}`} onClick={() => onRegion(reg)}>
              <LineChart years={y} height={120} log={M.log} legend={false} fmt={M.fmt} title={regionName(reg)}
                yMin={M.log ? allMin : Math.min(0, allMin)} yMax={allMax}
                series={[{ key: reg, name: regionShort(reg), color: REGION_COLOR[reg] ?? FOCUS_COLOR, values: run.r[M.v][i], endLabel: false }]} />
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------- economy & AI

export function EconomyView({ run, base, pinned, focus }: ViewProps) {
  const y = run.years, g = run.g;
  const share = (k: RVar) => regionLines(run, k, focus);
  return (
    <div className="view">
      <div className="grid2">
        <Panel title="AI workforce" sub="AI worker-equivalents per human knowledge worker, log scale" note="Above 1, AI does more thinking work than all of a region’s knowledge workers combined.">
          <LineChart years={y} log series={share('aiFteRatio')} title="AI per knowledge worker" fmt={fmtBig} marker={{ year: 2027, label: 'ASI' }} />
        </Panel>
        <Panel title="Robots in service" sub="general-purpose robots, log scale">
          <LineChart years={y} log series={regionLines(run, 'robots', focus, (x) => x * 1e6)} title="Robots" fmt={(v) => big(v)} />
        </Panel>
        <Panel title="Thinking tasks AI does" sub="share of cognitive tasks automated in practice">
          <LineChart years={y} series={share('autoCog')} title="Cognitive automation" fmt={fmtPct()} yMin={0} yMax={1} />
        </Panel>
        <Panel title="Physical tasks robots do" sub="share of physical tasks automated in practice">
          <LineChart years={y} series={share('autoPhys')} title="Physical automation" fmt={fmtPct()} yMin={0} yMax={1} />
        </Panel>
        <Panel title="AI compute hosted" sub="millions of H100-equivalents, log scale" note="US owners place compute abroad (mostly the Gulf) when power at home runs short.">
          <LineChart years={y} log series={share('computeHost')} title="Compute" fmt={fmtBig} />
        </Panel>
        <Panel title="Spending on compute and robots" sub="% of GDP">
          <LineChart years={y} series={regionLines(run, 'aiCapex', focus, (x) => x).map((s, i) => ({ ...s, values: Array.from(s.values as ArrayLike<number>, (v, t) => v + run.r.robotCapex[i][t]) }))} title="AI and robot capex" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Price of AI labour" sub="$ per worker-equivalent per year, log scale" note="Cost-based when chips are plentiful; scarcity rents when demand outruns supply.">
          <LineChart years={y} log series={withBase([{ key: 'w', name: 'West pool', color: 'var(--c1)', values: g.aiPriceW }, { key: 'c', name: 'China pool', color: 'var(--c3)', values: g.aiPriceC }], base, pinned, (r) => Array.from(r.g.aiPriceW))} title="AI price" fmt={usdk} />
        </Panel>
        <Panel title="Income earned by AI and robots" sub="% of GDP">
          <LineChart years={y} series={share('aiIncomeShare')} title="AI and robot income" fmt={fmtPct()} yMin={0} />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- work & society

export function SocietyView({ run, base, pinned, focus }: ViewProps) {
  const y = run.years;
  const L = (k: RVar, map?: (x: number) => number) => regionLines(run, k, focus, map);
  return (
    <div className="view">
      <div className="grid2">
        <Panel title="Labour share of income" note="Wages and salaries as a share of output. Falls when AI and robots take over the tasks that were the bottleneck.">
          <LineChart years={y} series={L('laborShare')} title="Labour share" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Unemployment" note="Displaced workers pass through unemployment; re-employment is fast while human work stays scarce.">
          <LineChart years={y} series={L('unemp')} title="Unemployment" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Labour-force participation" note="Falls when transfers outweigh shrinking wages or when long joblessness wears down motivation.">
          <LineChart years={y} series={L('particip')} title="Participation" fmt={fmtPct()} />
        </Panel>
        <Panel title="Income of the bottom 90%" sub="per person, 2026 = 1, log scale">
          <LineChart years={y} log series={L('b90Inc')} title="Bottom-90 income" fmt={(v) => v.toFixed(v < 10 ? 1 : 0) + '×'} />
        </Panel>
        <Panel title="Top 10% income share" sub="after taxes and transfers">
          <LineChart years={y} series={L('top10')} title="Top 10% share" fmt={fmtPct()} />
        </Panel>
        <Panel title="Meaning and role" sub="0–1" note="A stock that money cannot refill: drained by involuntary job loss and passive AI leisure, rebuilt by work, civic roles and chosen free time.">
          <LineChart years={y} series={L('meaning')} title="Meaning" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Wellbeing" sub="2026 = 1" note="Income with strong satiation, meaning, jobs, inequality, public services, warming, energy costs and free time.">
          <LineChart years={y} series={withBase(L('wellbeing'), base, pinned, (r) => Array.from(r.g.wellbeingWorld), 'World, reference')} title="Wellbeing" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Political stress" sub="2026 regional level ≈ 1–1.5" note="Turchin-style: relative deprivation × elite overproduction (displaced graduates, top shares) × state fiscal distress and lost trust.">
          <LineChart years={y} series={L('psi')} title="Stress" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Unrest probability" sub="a year" note="Starts from POLIS’s acute-instability risk for each region and rises with stress and falling wellbeing.">
          <LineChart years={y} series={L('unrest')} title="Unrest" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Working hours" sub="index, 2026 = 1">
          <LineChart years={y} series={L('hours')} title="Hours" fmt={fmtNum(2)} />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- finance

export function FinanceView({ run, theme, focus }: ViewProps) {
  const y = run.years;
  const L = (k: RVar) => regionLines(run, k, focus);
  const owners: Region[] = ['US', 'CN', 'EU', 'EAA', 'OAE', 'MENA'];
  return (
    <div className="view">
      <div className="grid2">
        <Panel title="Public debt" sub="% of GDP" note="Each government tightens as debt rises (half as much under protectionist-populists). Far past tolerance, debt is restructured.">
          <LineChart years={y} series={L('govDebt')} title="Public debt" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Budget deficit" sub="% of GDP, interest included">
          <LineChart years={y} series={L('deficit')} title="Deficit" fmt={fmtPct(1)} zero />
        </Panel>
        <Panel title="Real interest rates" note="Rise with growth (productive AI raises r*), with debt above tolerance, in busts and in sovereign stress.">
          <LineChart years={y} series={L('rate')} title="Real rate" fmt={fmtPct(1)} zero />
        </Panel>
        <Panel title="AI-related corporate debt" sub="% of GDP">
          <LineChart years={y} series={L('aiDebt')} title="AI debt" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Investment" sub="% of GDP: capital, compute, robots and power">
          <LineChart years={y} series={L('investShare')} title="Investment" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="AI credit cycle" note="Busts start when AI capex runs far ahead of AI revenue, compute sits idle or debt service is poorly covered; a US bust spreads to other owners.">
          <HeatGrid rows={owners.map((r) => ({ key: r, label: regionShort(r) }))} years={y} value={(r, t) => run.r.bust[REGIONS.indexOf(owners[r])][t]}
            color={(v) => (v > 0 ? divColor(theme, v, 1, true) : 'var(--surface-2)')} fmt={(v) => (v > 0 ? `Bust, intensity ${pct(v)}` : 'No bust')} label="AI credit busts by owner region" />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- energy, resources & climate

export function EnergyView({ run, base, pinned, focus }: ViewProps) {
  const y = run.years, g = run.g;
  const L = (k: RVar) => regionLines(run, k, focus);
  const supply = Array.from({ length: y.length }, (_, t) => REGIONS.reduce((a, _, i) => a + run.r.elecSupply[i][t], 0));
  return (
    <div className="view">
      <div className="grid2">
        <Panel title="World electricity" sub="TWh a year, log scale" note="Capacity is planned four years ahead (less with fast-build policy and AI-built plants). Chips and robots are installed only where power exists.">
          <LineChart years={y} log series={[{ key: 'd', name: 'Demand', color: 'var(--c2)', values: g.elecWorld }, { key: 's', name: 'Capacity', color: 'var(--c1)', values: supply }]} title="Electricity" fmt={fmtBig} />
        </Panel>
        <Panel title="Data centres’ share of electricity">
          <LineChart years={y} series={L('dcShare')} title="Data-centre share" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Unserved electricity demand" sub="world">
          <LineChart years={y} series={withBase([{ key: 'p', name: 'This world', color: 'var(--c1)', values: g.powerShort }], base, pinned, (r) => Array.from(r.g.powerShort))} title="Power shortfall" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Low-carbon share of power">
          <LineChart years={y} series={L('cleanShare')} title="Clean share" fmt={fmtPct()} />
        </Panel>
        <Panel title="Critical minerals" sub="demand ÷ supply capacity" note="Copper, rare earths, gallium and others for chips, robots and grids; supply answers scarcity after about eight years.">
          <LineChart years={y} series={withBase([{ key: 'm', name: 'This world', color: 'var(--c2)', values: g.mineralScarcity }], base, pinned, (r) => Array.from(r.g.mineralScarcity))} title="Mineral scarcity" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Global warming" sub="°C above pre-industrial">
          <LineChart years={y} series={withBase([{ key: 't', name: 'This world', color: 'var(--c2)', values: g.temp }], base, pinned, (r) => Array.from(r.g.temp))} title="Warming" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="CO₂ emissions" sub="Gt a year, by region">
          <LineChart years={y} series={L('co2')} title="CO₂" fmt={fmtNum(1)} yMin={0} />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- politics & policy

export function PoliticsView({ run, focus }: ViewProps) {
  const y = run.years;
  const L = (k: RVar) => regionLines(run, k, focus);
  return (
    <div className="view">
      <Panel title="Who governs" note="The policy bundle in force each year. In emergent mode it changes with stress, joblessness, inequality, trust and debt; reforms phase in over about three years.">
        <HeatGrid rows={REGIONS.map((r) => ({ key: r, label: regionShort(r) }))} years={y} value={(r, t) => run.r.regime[r][t]}
          color={(v) => (Number.isFinite(v) ? REGIME_COLOR[v] : 'var(--surface-2)')} fmt={(v) => (Number.isFinite(v) ? REGIME_NAME[REGIMES[v]] : 'Projection stopped')} label="Regimes by region and year" />
        <div className="slegend">{REGIMES.map((k, i) => <span key={k} title={REGIME_DESC[k]}><i style={{ background: REGIME_COLOR[i] }} />{REGIME_NAME[k]}</span>)}</div>
      </Panel>
      <div className="grid2">
        <Panel title="AI dividend" sub="universal transfer, share of income per head">
          <LineChart years={y} series={L('ubi')} title="AI dividend" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Tax on AI and robot income">
          <LineChart years={y} series={L('aiTax')} title="AI tax" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Public AI fund" sub="state share of AI and robot capital income">
          <LineChart years={y} series={L('publicOwn')} title="Public ownership" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Brake on AI deployment">
          <LineChart years={y} series={L('regulate')} title="Deployment brake" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Civic roles and learning programmes">
          <LineChart years={y} series={L('roles')} title="Roles" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Power build policy" sub="multiplier on build speed">
          <LineChart years={y} series={L('powerBuild')} title="Power build" fmt={fmtNum(2)} />
        </Panel>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- region drawer

export function RegionDrawer({ reg, run, base, onClose }: { reg: Region; run: RunOutput; base: RunOutput | null; onClose: () => void }) {
  const i = REGIONS.indexOf(reg);
  const c = CAL_BY[reg];
  const y = run.years, L = run.metrics.lastYear;
  const col = REGION_COLOR[reg] ?? FOCUS_COLOR;
  const one = (k: RVar, name: string, color = col): Series => ({ key: k, name, color, values: run.r[k][i] });
  const ref = (k: RVar): Series[] => (base ? [{ key: 'ref' + k, name: 'Reference', color: 'var(--base)', values: base.r[k][i], role: 'base' }] : []);
  const rg = at(run.r.regime[i], y, L);
  return (
    <aside className="drawer" role="dialog" aria-label={regionName(reg)}>
      <div className="drawer-head">
        <div>
          <span className="eyebrow">Region</span>
          <h2>{regionName(reg)}</h2>
          <p className="dim">{c.members}</p>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
      </div>
      <div className="drawer-body">
        <div className="mini-kpis">
          <div><span>Output {L}</span><b className="num">{usdT(at(run.r.gdp[i], y, L))}</b><small>2026 {usdT(run.r.gdp[i][0])} · {pct(at(run.r.gdp[i], y, L) / at(run.g.worldGdp, y, L))} of world</small></div>
          <div><span>Output at PPP {L}</span><b className="num">{usdT(at(run.r.gdpPpp[i], y, L))}</b><small>2026 {usdT(run.r.gdpPpp[i][0])} · {pct(at(run.r.gdpPpp[i], y, L) / at(run.g.worldGdpPpp, y, L))} of world</small></div>
          <div><span>Output/person {L}</span><b className="num">{usdk(at(run.r.gdpPc[i], y, L))}</b><small>at PPP {usdk(at(run.r.gdpPcPpp[i], y, L))} · price level {Math.round(100 * at(run.r.pli[i], y, L))} (US = 100)</small></div>
          <div><span>Labour share 2050</span><b className="num">{pct(at(run.r.laborShare[i], y, 2050))}</b><small>2026 {pct(run.r.laborShare[i][0])}</small></div>
          <div><span>Meaning {L}</span><b className="num">{at(run.r.meaning[i], y, L).toFixed(2)}</b><small>2026 {run.r.meaning[i][0].toFixed(2)}</small></div>
          <div><span>Politics {L}</span><b>{Number.isFinite(rg) ? REGIME_NAME[REGIMES[rg]] : '–'}</b><small>2026 {REGIME_NAME[c.regime].toLowerCase()}</small></div>
        </div>
        <div className="small-multiples">
          <LineChart years={y} height={150} log title="Total output, $ tn" fmt={usdT} series={[...ref('gdp').map((x) => ({ ...x, name: 'Reference, market rates' })), one('gdp', 'Market rates'), one('gdpPpp', 'PPP', 'var(--c2)')]} />
          <LineChart years={y} height={150} log title="Output per person" fmt={usdk} series={[...ref('gdpPc'), one('gdpPc', regionShort(reg))]} />
          <LineChart years={y} height={150} title="Labour share" fmt={fmtPct()} series={[...ref('laborShare'), one('laborShare', regionShort(reg))]} yMin={0} />
          <LineChart years={y} height={150} title="Unemployment and participation" fmt={fmtPct()} series={[one('unemp', 'Unemployment'), one('particip', 'Participation', 'var(--c2)')]} yMin={0} />
          <LineChart years={y} height={150} title="Meaning and wellbeing" fmt={fmtNum(2)} series={[one('meaning', 'Meaning'), one('wellbeing', 'Wellbeing', 'var(--c2)')]} />
          <LineChart years={y} height={150} log title="AI per knowledge worker" fmt={fmtBig} series={[one('aiFteRatio', regionShort(reg))]} />
          <LineChart years={y} height={150} title="Public debt" fmt={fmtPct()} series={[...ref('govDebt'), one('govDebt', regionShort(reg))]} yMin={0} />
          <LineChart years={y} height={150} title="Political stress" fmt={fmtNum(2)} series={[...ref('psi'), one('psi', regionShort(reg))]} />
          <LineChart years={y} height={150} title="Data-centre share of power" fmt={fmtPct(1)} series={[one('dcShare', regionShort(reg))]} yMin={0} />
          <LineChart years={y} height={150} title="Population (millions)" fmt={fmtBig} series={[...ref('pop'), one('pop', regionShort(reg))]} />
          <LineChart years={y} height={150} title="Life expectancy and healthy years" fmt={fmtNum(0)} series={[...ref('le'), one('le', 'Life expectancy'), one('hale', 'Healthy life expectancy', 'var(--c3)')]} />
        </div>
        <section className="drawer-sec">
          <h3>Starting point (2026)</h3>
          <dl className="facts cols">
            <div><dt>Population</dt><dd className="num">{c.pop.toLocaleString('en-GB')} M</dd></div>
            <div><dt>GDP</dt><dd className="num">${c.gdp.toFixed(1)} T</dd></div>
            <div><dt>Labour share</dt><dd className="num">{pct(c.ls)}</dd></div>
            <div><dt>Knowledge-work share of jobs</dt><dd className="num">{pct(c.phic)}</dd></div>
            <div><dt>Electricity</dt><dd className="num">{c.elec.toLocaleString('en-GB')} TWh · {pct(c.clean)} clean</dd></div>
            <div><dt>Share of world AI compute</dt><dd className="num">{pct(c.computeOwn, 1)}</dd></div>
            <div><dt>Public debt · primary balance</dt><dd className="num">{pct(c.debt)} · {pp(c.pb)}</dd></div>
            <div><dt>Real rate</dt><dd className="num">{pct(c.rate, 1)}</dd></div>
            <div><dt>Fertility · life expectancy</dt><dd className="num">{c.tfr.toFixed(2)} · {c.le.toFixed(1)}</dd></div>
            <div><dt>Acute-instability risk (POLIS)</dt><dd className="num">{pct(c.pAcute, 1)}</dd></div>
          </dl>
        </section>
      </div>
    </aside>
  );
}

