// Countries: every country as its own unit (country mode). A map coloured country by country, the selected country's
// paths against its region (with the ensemble's fan when one has been run), and a sortable table.
import { useMemo, useState } from 'react';
import { FOCUS_COLOR, HEX, nameOf, regionName, regionShort } from '../data';
import { REGIMES, REGIONS, type EnsembleOutput, type Region, type UVar } from '../engine/types';
import { REGIME_NAME } from '../scenarios';
import { GradientLegend, HeatGrid, LineChart, divColor, seqColor, type Series } from './charts';
import { HexMap } from './HexMap';
import { Kpi, Panel, at, fmtNum, fmtPct, pct, usdk } from './common';
import { REGIME_COLOR, type ViewProps } from './views';

interface M { v: UVar; name: string; fmt: (x: number) => string; kind: 'seq' | 'div' | 'reg'; log?: boolean; unit?: string; badHigh?: boolean; pp?: boolean }
const popFmt = (x: number) => (!Number.isFinite(x) ? '–' : x >= 1000 ? `${(x / 1000).toFixed(2)} bn` : x >= 10 ? `${x.toFixed(0)} M` : `${x.toFixed(1)} M`);
export const COUNTRY_METRICS: M[] = [
  { v: 'gdpPc', name: 'Output per person', fmt: usdk, kind: 'seq', log: true, unit: 'US$ at market rates (2025 prices)' },
  { v: 'growth', pp: true, name: 'Real growth', fmt: fmtPct(1), kind: 'div' },
  { v: 'unemp', pp: true, name: 'Unemployment', fmt: fmtPct(1), kind: 'seq', badHigh: true },
  { v: 'laborShare', pp: true, name: 'Labour share', fmt: fmtPct(), kind: 'seq' },
  { v: 'b90Inc', name: 'Income per person, bottom 90%', fmt: usdk, kind: 'seq', log: true, unit: 'US$ a year' },
  { v: 'wellbeing', name: 'Wellbeing index', fmt: fmtNum(2), kind: 'seq', unit: '2026 = 1' },
  { v: 'meaning', name: 'Meaning and role', fmt: fmtNum(2), kind: 'seq', unit: '0–1' },
  { v: 'autoCog', pp: true, name: 'Thinking tasks AI does', fmt: fmtPct(), kind: 'seq' },
  { v: 'psi', name: 'Political stress', fmt: fmtNum(2), kind: 'seq', unit: 'typical = 1', badHigh: true },
  { v: 'unrest', pp: true, name: 'Unrest probability', fmt: fmtPct(1), kind: 'seq', unit: 'a year', badHigh: true },
  { v: 'govDebt', pp: true, name: 'Public debt', fmt: fmtPct(), kind: 'seq', unit: '% of GDP', badHigh: true },
  { v: 'regime', name: 'Governing regime', fmt: (x) => (Number.isFinite(x) ? REGIME_NAME[REGIMES[x]] : '–'), kind: 'reg' },
  { v: 'pop', name: 'Population', fmt: popFmt, kind: 'seq', log: true, unit: 'people' },
  { v: 'gdp', name: 'GDP', fmt: (x) => (Number.isFinite(x) ? (x >= 1 ? `$${x.toFixed(1)} tn` : `$${(x * 1000).toFixed(0)} bn`) : '–'), kind: 'seq', log: true, unit: 'US$ at market rates (2025 prices)' }
];
/** the charts in a country's detail */
const DETAIL: UVar[] = ['gdpPc', 'growth', 'unemp', 'wellbeing', 'unrest', 'govDebt'];

interface Props extends ViewProps {
  ens: EnsembleOutput | null;
  ensStale: boolean;
  onUnits: () => void;
}

export function CountriesView({ run, theme, ens, ensStale, onUnits }: Props) {
  const u = run.u;
  const [mi, setMi] = useState(0);
  const [year, setYear] = useState(2050);
  const [sel, setSel0] = useState<string>('USA');
  const [picked, setPicked] = useState(false);
  const setSel = (k: string) => { setSel0(k); setPicked(true); };
  const [sort, setSort] = useState<'value' | 'change' | 'name'>('value');
  const [desc, setDesc] = useState(true);
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);
  const idx = useMemo(() => Object.fromEntries((u?.keys ?? []).map((k, i) => [k, i])), [u]);
  // the largest economies get labels
  const labels = useMemo(() => (u ? u.keys.map((k, i) => [k, u.r.gdp![i][0]] as const).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k]) => k).filter((k) => HEX.anchor[k]) : []), [u]);
  if (!u) {
    return (
      <div className="view">
        <Panel title="Countries" sub="Region mode">
          <p className="dim">This run models the eleven regions of KAIROS 0.1. Switch the model to every country to see each one on its own.</p>
          <button className="btn" onClick={onUnits}>Model every country</button>
        </Panel>
      </div>
    );
  }
  const M = COUNTRY_METRICS[mi];
  const y = run.years, T = y.length;
  const t = Math.max(0, y.indexOf(year));
  const S = u.r[M.v]!;
  const vals = u.keys.map((_, i) => S[i][t]);
  const fin = vals.filter((v) => Number.isFinite(v) && (!M.log || v > 0));
  const lo0 = Math.min(...fin), hi0 = Math.max(...fin);
  const lo = M.log ? Math.log(lo0) : lo0, hi = M.log ? Math.log(hi0) : hi0;
  const norm = (v: number) => ((M.log ? Math.log(Math.max(1e-12, v)) : v) - lo) / (hi - lo || 1);
  const maxAbs = Math.max(...fin.map(Math.abs));
  const color = (iso: string) => {
    const i = idx[iso];
    if (i === undefined) return null;
    const v = vals[i];
    if (!Number.isFinite(v)) return null;
    if (M.kind === 'reg') return REGIME_COLOR[v];
    if (M.kind === 'div') return divColor(theme, v, maxAbs);
    return seqColor(theme, 0.1 + 0.85 * norm(v));
  };
  const tooltip = (iso: string) => {
    const i = idx[iso];
    if (i === undefined) return <div className="tip-small">Not modelled (no population figure)</div>;
    return (
      <>
        <div className="tip-small">{regionName(REGIONS[u.region[i]])}</div>
        <div className="tip-row"><span>{M.name}</span><span className="num">{M.fmt(vals[i])}</span></div>
        <div className="tip-hint">Select for the country’s detail</div>
      </>
    );
  };
  // ---- table
  const rows = u.keys.map((k, i) => ({ k, i, name: nameOf(k), reg: REGIONS[u.region[i]], v: vals[i], d: M.kind === 'reg' ? NaN : vals[i] - S[i][0] }))
    .filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()) || r.k.toLowerCase() === q.toLowerCase());
  const key = (r: (typeof rows)[number]) => (sort === 'name' ? r.name : sort === 'change' ? r.d : r.v);
  rows.sort((a, b) => {
    const x = key(a), z = key(b);
    if (typeof x === 'string') return desc ? (z as string).localeCompare(x) : x.localeCompare(z as string);
    const fx = Number.isFinite(x), fz = Number.isFinite(z as number);
    if (!fx || !fz) return fx ? -1 : fz ? 1 : 0;
    return desc ? (z as number) - x : x - (z as number);
  });
  const shown = all || q ? rows : rows.slice(0, 25);
  const sign = (d: number) => (d > 0 ? '+' : d < 0 ? '−' : '');
  const chg = (d: number) => (!Number.isFinite(d) ? '–' : M.pp ? `${sign(d)}${Math.abs(100 * d).toFixed(1)} pp` : `${sign(d)}${M.fmt(Math.abs(d))}`);
  const head = (id: typeof sort, label: string, num = true) => (
    <th className={num ? 'num' : ''}><button className="th-btn" onClick={() => { if (sort === id) setDesc(!desc); else { setSort(id); setDesc(id !== 'name'); } }} aria-sort={sort === id ? (desc ? 'descending' : 'ascending') : 'none'}>{label}{sort === id ? (desc ? ' ↓' : ' ↑') : ''}</button></th>
  );

  // ---- detail of the selected country
  const si = idx[sel] ?? 0, sKey = u.keys[si], sReg = REGIONS[u.region[si]] as Region, ri = REGIONS.indexOf(sReg);
  const eu = ens && !ensStale && ens.u && ens.u.keys.length === u.keys.length ? ens.u : null;
  const line = (v: UVar, map = (x: number) => x): Series[] => {
    const regS = (run.r as Record<string, Float64Array[]>)[v]?.[ri];
    const fan = eu?.fans[v]?.[si];
    return [
      ...(regS ? [{ key: 'reg', name: regionShort(sReg), color: 'var(--ctx)', values: Array.from(regS, map), role: 'context' as const }] : []),
      { key: sKey, name: nameOf(sKey), color: FOCUS_COLOR, values: Array.from(u.r[v]![si], map), ...(fan ? { fan: Array.from(fan, map) } : {}) }
    ];
  };
  const MET = Object.fromEntries(COUNTRY_METRICS.map((m) => [m.v, m])) as Record<UVar, M>;
  const gdpPc = u.r.gdpPc![si], un = u.r.unemp![si], debt = u.r.govDebt![si], reg = u.r.regime![si];
  const avgG = (a: number, b: number) => { const ta = y.indexOf(a), tb = y.indexOf(b); return ta >= 0 && tb > ta && gdpPc[ta] > 0 && gdpPc[tb] > 0 ? Math.pow(u.r.gdp![si][tb] / u.r.gdp![si][ta], 1 / (tb - ta)) - 1 : NaN; };
  const peakU = Math.max(...Array.from(un).filter(Number.isFinite));
  const regNow = reg[Math.min(T - 1, y.indexOf(2050))];
  const share = eu?.regimeShare[si];
  const regRows = [{ key: sKey, label: nameOf(sKey) }];

  return (
    <div className="view">
      <Panel title={M.name} sub={`${year}${M.unit ? ' · ' + M.unit : ''} · ${u.keys.length} countries`}
        actions={<select className="select small" value={mi} onChange={(e) => setMi(+e.target.value)} aria-label="Metric">{COUNTRY_METRICS.map((m, k) => <option key={m.v} value={k}>{m.name}</option>)}</select>}>
        <HexMap color={color} neutral={theme === 'dark' ? '#253033' : '#e4e8e9'} tooltip={tooltip} labels={labels} selected={picked ? sel : null}
          onSelect={(iso) => { if (idx[iso] !== undefined) setSel(iso); }}
          legend={M.kind === 'reg'
            ? <div className="slegend">{REGIMES.map((r, k) => <span key={r}><i style={{ background: REGIME_COLOR[k] }} />{REGIME_NAME[r]}</span>)}</div>
            : <GradientLegend theme={theme} kind={M.kind === 'seq' ? 'seq' : 'div'} lo={M.kind === 'seq' ? M.fmt(lo0) : M.fmt(-maxAbs)} hi={M.kind === 'seq' ? M.fmt(hi0) : M.fmt(maxAbs)} mid={M.kind === 'seq' ? undefined : M.fmt(0)} />} />
        <div className="scrub">
          <input type="range" min={y[0]} max={y[y.length - 1]} value={year} onChange={(e) => setYear(+e.target.value)} aria-label="Year" />
          <span className="scrub-label num">{year}</span>
        </div>
      </Panel>

      <Panel title={nameOf(sKey)} sub={`${regionName(sReg)} · grey: the region${eu ? ` · band: ${ens!.n} worlds, 5–95%` : ''}`}
        note={eu ? undefined : 'Run “Many worlds” to add the range across worlds to these charts.'}
        actions={<select className="select small" value={sKey} onChange={(e) => setSel(e.target.value)} aria-label="Country">
          {[...u.keys].sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map((k) => <option key={k} value={k}>{nameOf(k)}</option>)}
        </select>}>
        <div className="kpis">
          <Kpi hero label="Output per person" value={`${usdk(at(gdpPc, y, 2026))} → ${usdk(at(gdpPc, y, 2050))}`} sub={`2026 → 2050 · region ${usdk(at(run.r.gdpPc[ri], y, 2050))} in 2050`} />
          <Kpi label="Growth 2030–2050" value={pct(avgG(2030, 2050), 1)} sub="a year, real" />
          <Kpi label="Peak unemployment" value={pct(peakU, 1)} sub={`${y[Array.from(un).indexOf(peakU)] ?? ''}`} tone={peakU > 0.12 ? 'worse' : undefined} />
          <Kpi label="Public debt 2050" value={pct(at(debt, y, 2050))} sub={`${pct(debt[0])} in 2026`} tone={at(debt, y, 2050) > 1.2 ? 'worse' : undefined} />
          <Kpi label="Regime 2050" value={Number.isFinite(regNow) ? REGIME_NAME[REGIMES[regNow]] : '–'}
            sub={share ? `${pct(share[y.indexOf(2050) * 4 + regNow])} of worlds` : `from ${REGIME_NAME[REGIMES[reg[0]]]}`} />
        </div>
        <HeatGrid rows={regRows} years={y} value={(_, k) => reg[k]} rowH={18}
          color={(v) => (Number.isFinite(v) ? REGIME_COLOR[v] : 'var(--surface-2)')} fmt={(v) => (Number.isFinite(v) ? REGIME_NAME[REGIMES[v]] : 'Stopped')} label={`Governing regime in ${nameOf(sKey)} by year`} />
        <div className="multiples">
          {DETAIL.map((v) => {
            const m = MET[v];
            return (
              <div key={v} className="multiple static">
                <LineChart years={y} height={140} log={m.log} legend={false} fmt={m.fmt} title={m.name} series={line(v)} zero={m.kind === 'div'} />
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title={`${M.name} by country`} sub={`${year}${M.kind === 'reg' ? '' : ' · change since 2026'}`}
        actions={<input className="input small" type="search" placeholder="Find a country" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a country" />}>
        <table className="tbl compact">
          <thead>
            <tr>
              <th className="num">#</th>
              {head('name', 'Country', false)}
              <th>Region</th>
              {head('value', String(year))}
              {M.kind !== 'reg' && head('change', 'Change')}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, k) => (
              <tr key={r.k} className={`clickable ${r.k === sKey ? 'on' : ''}`} onClick={() => { setSel(r.k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <td className="num dim">{k + 1}</td>
                <th>{r.name}</th>
                <td className="dim">{regionName(r.reg)}</td>
                <td className="num">{M.fmt(r.v)}</td>
                {M.kind !== 'reg' && <td className={`num ${(M.badHigh ? r.d > 0 : r.d < 0) ? 'neg' : ''}`}>{chg(r.d)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!q && rows.length > 25 && <button className="btn ghost" onClick={() => setAll(!all)}>{all ? 'Show the first 25' : `Show all ${rows.length}`}</button>}
      </Panel>
    </div>
  );
}
