// Many worlds: branch shares, fan charts and what drives the spread.
import { useState } from 'react';
import { regionName, regionShort } from '../data';
import { OUTCOME_NAME } from '../engine/model';
import { REGIMES, REGIONS, type EnsembleOutput, type Outcome, type Region } from '../engine/types';
import { REGIME_NAME } from '../scenarios';
import { BarRows, LineChart, Tornado, type Series } from './charts';
import { Panel, fmtNum, fmtPct, mult, pct, regionFans } from './common';
import { REGIME_COLOR } from './views';

const OUT_COLOR: Record<Outcome, string> = { REF: 'var(--base)', A: 'var(--c1)', B: 'var(--c2)', C: 'var(--c3)', D: 'var(--c4)', E: 'var(--worse)' };

interface Props {
  ens: EnsembleOutput | null;
  running: number | null;
  n: number;
  onN: (n: number) => void;
  onRun: () => void;
  focus: Region | null;
  stale: boolean;
}

export function EnsembleView({ ens, running, n, onN, onRun, focus, stale }: Props) {
  const [metric, setMetric] = useState<'corrGdp' | 'corrLabor' | 'corrWell'>('corrGdp');
  const [reg, setReg] = useState<Region>(focus ?? 'US');
  const head = (
    <div className="ens-bar">
      <div>
        <h2>Many worlds</h2>
        <p className="panel-note">Runs the current settings {n} times, drawing 21 uncertain assumptions around your values and a fresh history of busts, elections and accidents each time. Bands show the middle 68% and 90% of worlds.</p>
      </div>
      <div className="btn-row">
        <select className="select" value={n} onChange={(e) => onN(+e.target.value)} aria-label="Number of worlds">
          {[100, 200, 400, 800].map((k) => <option key={k} value={k}>{k} worlds</option>)}
        </select>
        <button className="btn primary" onClick={onRun} disabled={running !== null}>{running !== null ? `Running… ${Math.round(100 * running)}%` : ens ? 'Run again' : 'Run ensemble'}</button>
      </div>
    </div>
  );
  if (!ens) return <div className="view"><section className="panel">{head}{running !== null && <span className="progress static" style={{ ['--p' as string]: `${100 * running}%` }} />}</section></div>;
  const y = ens.years;
  const G = (k: keyof EnsembleOutput['g'], name: string, color = 'var(--c1)', map?: (x: number) => number): Series => {
    const f = ens.g[k]!;
    return { key: String(k), name, color, values: [], fan: map ? Float32Array.from(f, map) : f };
  };
  const order: Outcome[] = ['A', 'B', 'C', 'D', 'E', 'REF'];
  const g0 = ens.g.worldGdp![2];
  const ri = REGIONS.indexOf(reg);
  const rs = ens.regimeShare[ri];
  const regimeSeries: Series[] = REGIMES.map((k, j) => ({ key: k, name: REGIME_NAME[k], color: REGIME_COLOR[j], values: Array.from({ length: y.length }, (_, t) => rs[t * 4 + j]) }));
  return (
    <div className="view">
      <section className="panel">{head}{stale && <p className="stale-note">Settings have changed since this ensemble ran.</p>}</section>
      <div className="grid2">
        <Panel title="Which branch the world takes" sub={`${ens.n} worlds · ${ens.seconds.toFixed(1)} s`}>
          <BarRows fmt={(v) => pct(v)} max={1}
            items={order.filter((o) => ens.outcomes[o] > 0).map((o) => ({ key: o, label: `${o === 'REF' ? '' : o + '. '}${OUTCOME_NAME[o]}`, value: ens.outcomes[o], color: OUT_COLOR[o] }))} />
          <div className="class-drivers">
            {order.filter((o) => ens.classDrivers[o]?.length).map((o) => (
              <p key={o}><b>{OUTCOME_NAME[o]}</b> worlds have {ens.classDrivers[o].slice(0, 3).map((d) => `${d.z > 0 ? 'higher' : 'lower'} ${d.name.toLowerCase()}`).join(', ')}.</p>
            ))}
          </div>
        </Panel>
        <Panel title="World output" sub="index, 2026 = 1, log scale">
          <LineChart years={y} log series={[G('worldGdp', 'World output', 'var(--c1)', (v) => v / ens.g.worldGdp![2])]} title="World output" fmt={(v) => mult(v)} />
          <p className="chart-note">Median by {y[y.length - 1]}: {mult(ens.g.worldGdp![(y.length - 1) * 5 + 2] / g0)}; 90% of worlds between {mult(ens.g.worldGdp![(y.length - 1) * 5] / g0)} and {mult(ens.g.worldGdp![(y.length - 1) * 5 + 4] / g0)}.</p>
        </Panel>
        <Panel title="Labour share" sub="US, EU, China and your focus region">
          <LineChart years={y} series={regionFans(ens, 'laborShare', reg)} title="Labour share" fmt={fmtPct()} yMin={0} />
        </Panel>
        <Panel title="Unemployment" sub="world">
          <LineChart years={y} series={[G('unempWorld', 'World')]} title="Unemployment" fmt={fmtPct(1)} yMin={0} />
        </Panel>
        <Panel title="Wellbeing" sub="world, 2026 = 1">
          <LineChart years={y} series={[G('wellbeingWorld', 'World', 'var(--c3)')]} title="Wellbeing" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Meaning and role" sub="US, EU, China and your focus region">
          <LineChart years={y} series={regionFans(ens, 'meaning', reg)} title="Meaning" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Global warming" sub="°C">
          <LineChart years={y} series={[G('temp', 'Warming', 'var(--c2)')]} title="Warming" fmt={fmtNum(2)} />
        </Panel>
        <Panel title="Data-centre share of world electricity">
          <LineChart years={y} series={[G('dcShareWorld', 'World')]} title="Data-centre share" fmt={fmtPct(1)} yMin={0} />
        </Panel>
      </div>
      <div className="grid2">
        <Panel title="What drives the spread" note="Rank correlation between each assumption and the outcome across worlds. Longer bar = more decisive."
          actions={<select className="select small" value={metric} onChange={(e) => setMetric(e.target.value as typeof metric)} aria-label="Outcome">
            <option value="corrGdp">World output</option><option value="corrLabor">World labour share 2050</option><option value="corrWell">World wellbeing</option>
          </select>}>
          <Tornado fmt={(v) => v.toFixed(2)} items={ens.drivers.slice().sort((a, b) => Math.abs(b[metric]) - Math.abs(a[metric])).slice(0, 12).map((d) => ({ key: d.key, label: d.name, value: d[metric] }))} />
        </Panel>
        <Panel title={`Politics in ${regionName(reg)}`} sub="share of worlds under each regime"
          actions={<select className="select small" value={reg} onChange={(e) => setReg(e.target.value as Region)} aria-label="Region">{REGIONS.map((r) => <option key={r} value={r}>{regionShort(r)}</option>)}</select>}>
          <LineChart years={y} series={regimeSeries} title="Regimes" fmt={fmtPct()} yMin={0} yMax={1} />
          {ens.stopShare[ens.stopShare.length - 1] > 0 && <p className="chart-note">{pct(ens.stopShare[ens.stopShare.length - 1], 1)} of worlds hit a discontinuity; later bands describe the worlds that did not.</p>}
        </Panel>
      </div>
    </div>
  );
}
