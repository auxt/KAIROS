// Population and longevity: world and regional population, fertility, life expectancy, ageing and activity in old age.
import { REGION_COLOR, regionName } from '../data';
import { REGIONS, type RunOutput, type RVar } from '../engine/types';
import { LineChart, type Series } from './charts';
import { Kpi, Panel, at, fmtNum, fmtPct, lastFinite, pct, regionLines } from './common';
import { popFmt, type ViewProps } from './views';

const cmp = (main: Series[], base: RunOutput | null, pinned: ViewProps['pinned'], get: (r: RunOutput) => ArrayLike<number>): Series[] => [
  ...(base ? [{ key: 'base', name: 'Reference (no ASI)', color: 'var(--base)', values: Array.from(get(base)), role: 'base' as const }] : []),
  ...(pinned ? [{ key: 'pin', name: pinned.name, color: 'var(--pin)', values: Array.from(get(pinned.run)), role: 'base' as const }] : []),
  ...main
];

export function PopulationView({ run, base, pinned, focus }: ViewProps) {
  const y = run.years, g = run.g, L = run.metrics.lastYear;
  const popB = Array.from(g.worldPop, (v) => v / 1000);
  let peak = -1, peakYear = y[0];
  popB.forEach((v, t) => { if (Number.isFinite(v) && v > peak) { peak = v; peakYear = y[t]; } });
  const peaked = peakYear < L;
  const R = (k: RVar, map?: (x: number) => number) => regionLines(run, k, focus, map);
  const haleW = Array.from({ length: y.length }, (_, t) => {
    let a = 0, b = 0;
    REGIONS.forEach((_, i) => { const p = run.r.pop[i][t]; if (Number.isFinite(p)) { a += run.r.hale[i][t] * p; b += p; } });
    return b ? a / b : NaN;
  });
  const le0 = g.worldLe[0], leL = at(g.worldLe, y, L);
  return (
    <div className="view">
      <div className="kpis">
        <Kpi hero label={`World population ${L}`} value={popFmt(at(g.worldPop, y, L))} sub={<>2050: {popFmt(at(g.worldPop, y, 2050))} · {peaked ? `peaks at ${peak.toFixed(2)} bn in ${peakYear}` : 'still growing'}</>} />
        <Kpi label={`Life expectancy ${L}`} value={`${leL.toFixed(1)} y`} sub={<>world · 2026 {le0.toFixed(1)} · healthy {lastFinite(haleW).toFixed(0)} y</>} tone={leL > le0 ? 'better' : undefined} />
        <Kpi label={`Fertility ${L}`} value={at(g.worldTfr, y, L).toFixed(2)} sub={<>children per woman · 2026 {g.worldTfr[0].toFixed(2)}</>} />
        <Kpi label={`Aged 65+ in ${L}`} value={pct(at(g.share65World, y, L))} sub={<>2026 {pct(g.share65World[0])} · {at(g.oldDepWorld, y, L).toFixed(2)} per working-age adult</>} />
        <Kpi label={`Active at 65+ in ${L}`} value={pct(at(g.active65World, y, L))} sub={<>in work or active roles · 2026 {pct(g.active65World[0])}</>} tone={at(g.active65World, y, L) > g.active65World[0] + 0.02 ? 'better' : undefined} />
      </div>
      <div className="grid2 wide-left">
        <Panel title="World population" sub="billions" note="Fertility falls toward the long-run level you set; AI-accelerated medicine lowers death rates with a lag. The reference run has no superintelligence.">
          <LineChart years={y} height={260} fmt={fmtNum(1)} title="World population" marker={run.years.includes(2027) ? { year: 2027, label: 'ASI' } : undefined}
            series={cmp([{ key: 'w', name: 'This world', color: 'var(--c1)', values: popB }], base, pinned, (r) => Array.from(r.g.worldPop, (v) => v / 1000))} />
        </Panel>
        <Panel title="Life expectancy" sub="world, years at birth" note="Healthy life expectancy counts only the share of extra years lived in good health.">
          <LineChart years={y} height={260} fmt={fmtNum(0)} title="Life expectancy"
            series={cmp([{ key: 'le', name: 'Life expectancy', color: 'var(--c1)', values: Array.from(g.worldLe) }, { key: 'hale', name: 'Healthy life expectancy', color: 'var(--c3)', values: haleW }], base, pinned, (r) => r.g.worldLe)} />
        </Panel>
      </div>
      <Panel title="Population by region" sub={`2026, 2050 and ${L}`}>
        <div className="table-wrap">
          <table className="tbl compact">
            <thead><tr><th>Region</th><th className="r">2026</th><th className="r">2050</th><th className="r">{L}</th><th className="r">Change</th><th className="r">Fertility {L}</th><th className="r">Life exp. {L}</th><th className="r">65+ {L}</th><th className="r">Active 65+</th></tr></thead>
            <tbody>
              {REGIONS.map((reg, i) => {
                const p0 = run.r.pop[i][0], pL = at(run.r.pop[i], y, L), ch = pL / p0 - 1;
                return (
                  <tr key={reg}>
                    <th scope="row"><i className="sw" style={{ background: REGION_COLOR[reg] ?? 'var(--ctx)' }} />{regionName(reg)}</th>
                    <td className="num">{popFmt(p0)}</td>
                    <td className="num">{popFmt(at(run.r.pop[i], y, 2050))}</td>
                    <td className="num">{popFmt(pL)}</td>
                    <td className={`num ${ch < -0.1 ? 'neg' : ''}`}>{(ch >= 0 ? '+' : '−') + pct(Math.abs(ch))}</td>
                    <td className="num">{at(run.r.tfr[i], y, L).toFixed(2)}</td>
                    <td className="num">{at(run.r.le[i], y, L).toFixed(1)}</td>
                    <td className="num">{pct(at(run.r.share65[i], y, L))}</td>
                    <td className="num">{pct(at(run.r.active65[i], y, L))}</td>
                  </tr>
                );
              })}
              <tr className="total">
                <th scope="row">World</th>
                <td className="num">{popFmt(g.worldPop[0])}</td>
                <td className="num">{popFmt(at(g.worldPop, y, 2050))}</td>
                <td className="num">{popFmt(at(g.worldPop, y, L))}</td>
                <td className="num">{(at(g.worldPop, y, L) >= g.worldPop[0] ? '+' : '−') + pct(Math.abs(at(g.worldPop, y, L) / g.worldPop[0] - 1))}</td>
                <td className="num">{at(g.worldTfr, y, L).toFixed(2)}</td>
                <td className="num">{at(g.worldLe, y, L).toFixed(1)}</td>
                <td className="num">{pct(at(g.share65World, y, L))}</td>
                <td className="num">{pct(at(g.active65World, y, L))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="grid2">
        <Panel title="Population by region" sub="millions, log scale">
          <LineChart years={y} log series={R('pop')} title="Population" fmt={(v) => popFmt(v)} />
        </Panel>
        <Panel title="Fertility" sub="children per woman" note="Regions above the long-run level decline toward it; very-low-fertility regions recover only partly.">
          <LineChart years={y} series={R('tfr')} title="Fertility" fmt={fmtNum(2)} yMin={0} />
        </Panel>
        <Panel title="Life expectancy at birth" sub="years">
          <LineChart years={y} series={R('le')} title="Life expectancy" fmt={fmtNum(0)} />
        </Panel>
        <Panel title="Healthy life expectancy" sub="years">
          <LineChart years={y} series={R('hale')} title="Healthy life expectancy" fmt={fmtNum(0)} />
        </Panel>
        <Panel title="Share aged 65 and over">
          <LineChart years={y} series={R('share65')} title="Aged 65+" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Older people per working-age adult" sub="65+ ÷ 15–64" note="Pension costs follow the retired, not everyone over 65: part of each healthy year gained pushes back the pension age.">
          <LineChart years={y} series={R('oldDep')} title="Old-age dependency" fmt={fmtNum(2)} yMin={0} />
        </Panel>
        <Panel title="Active after 65" sub="share of people 65+ in work or active roles" note="Grows with healthy years gained and how much of that time older people spend active.">
          <LineChart years={y} series={R('active65')} title="Active 65+" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Working-age population" sub="15–64, millions, log scale">
          <LineChart years={y} log series={R('pop1564')} title="Working age" fmt={(v) => popFmt(v)} />
        </Panel>
      </div>
    </div>
  );
}
