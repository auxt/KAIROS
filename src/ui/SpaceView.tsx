// Space: launch costs, orbital data centres, space solar power, the Moon, Mars, space mining and orbital debris.
import { useState } from 'react';
import type { GVar, RunOutput } from '../engine/types';
import { LineChart, type Series } from './charts';
import { Kpi, Panel, at, big, fmtNum, fmtPct, pct, regionLines } from './common';
import type { ViewProps } from './views';
import { placeName } from '../data';

const cmp = (main: Series[], base: RunOutput | null, pinned: ViewProps['pinned'], k: GVar): Series[] => [
  ...(base ? [{ key: 'base', name: 'Reference (no ASI)', color: 'var(--base)', values: Array.from(base.g[k]), role: 'base' as const }] : []),
  ...(pinned ? [{ key: 'pin', name: pinned.name, color: 'var(--pin)', values: Array.from(pinned.run.g[k]), role: 'base' as const }] : []),
  ...main
];
const usdKg = (v: number) => (Number.isFinite(v) ? `$${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v.toFixed(0)}` : '–');
const tonnes = (v: number) => (!Number.isFinite(v) ? '–' : v >= 1e6 ? `${(v / 1e6).toFixed(1)} Mt` : v >= 1e3 ? `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)} kt` : `${v.toFixed(v < 10 ? 1 : 0)} t`);
const gw = (v: number) => (!Number.isFinite(v) ? '–' : v >= 1000 ? `${(v / 1000).toFixed(1)} TW` : v >= 10 ? `${v.toFixed(0)} GW` : v >= 0.1 ? `${v.toFixed(1)} GW` : `${(v * 1000).toFixed(0)} MW`);
const people = (v: number) => (!Number.isFinite(v) || v < 0.5 ? '0' : big(v));

export function SpaceView({ run, base, pinned, focus }: ViewProps) {
  const y = run.years, g = run.g, L = run.metrics.lastYear;
  const [evAll, setEvAll] = useState(false);
  const evs = run.events.filter((e) => e.kind === 'space').sort((a, b) => a.year - b.year);
  const firstSbsp = evs.find((e) => e.text.startsWith('First grid-scale'));
  const sbspTwh = Array.from(g.sbspGw, (v) => v * 7.9);
  return (
    <div className="view">
      <div className="kpis">
        <Kpi hero label={`Launch cost ${L}`} value={`${usdKg(at(g.launchCost, y, L))}/kg`} sub={<>to low orbit · 2026 {usdKg(g.launchCost[0])} · 2040 {usdKg(at(g.launchCost, y, 2040))}</>} />
        <Kpi label="AI compute in orbit, 2050" value={gw(at(g.orbitGw, y, 2050))} sub={<>{pct(at(g.orbitShare, y, 2050), 1)} of AI chips · {L}: {pct(at(g.orbitShare, y, L))}</>} />
        <Kpi label={`Space solar ${L}`} value={gw(at(g.sbspGw, y, L))} sub={<>{pct(at(g.sbspShare, y, L), 2)} of world power · {firstSbsp ? `first plant ${firstSbsp.year}` : 'no grid plant yet'}</>} />
        <Kpi label={`People off Earth, ${L}`} value={people(at(g.moonPop, y, L) + at(g.marsPop, y, L))} sub={<>Moon {people(at(g.moonPop, y, L))} · Mars {people(at(g.marsPop, y, L))}</>} />
        <Kpi label={`Space economy ${L}`} value={`$${at(g.spaceEcon, y, L).toFixed(1)}T`} sub={<>{pct(at(g.spaceShare, y, L), 2)} of world output · 2026 ${g.spaceEcon[0].toFixed(2)}T</>} />
      </div>
      <div className="grid2">
        <Panel title="Launch cost to low orbit" sub="$ per kg (2025 prices), log scale" note="Falls with each doubling of mass launched (Wright’s law) and with full reuse; never below the floor. A debris cascade raises it for some years.">
          <LineChart years={y} log title="Launch cost" fmt={usdKg} series={cmp([{ key: 'c', name: 'This world', color: 'var(--c1)', values: Array.from(g.launchCost) }], base, pinned, 'launchCost')} />
        </Panel>
        <Panel title="Mass launched to orbit" sub="tonnes a year, log scale" note="2025: about 2,700 t. Capacity grows when demand presses on it; the ceiling on its growth tapers over time.">
          <LineChart years={y} log title="Mass to orbit" fmt={tonnes} series={[{ key: 'm', name: 'Launched', color: 'var(--c1)', values: Array.from(g.launchMass) }, { key: 'k', name: 'Capacity', color: 'var(--c2)', values: Array.from(g.launchCap) }]} />
        </Panel>
        <Panel title="AI compute in orbit" sub="GW of chips, log scale" note="Orbital data centres need no grid: they take power-gated demand when AI revenue covers their cost, and part of ordinary demand once cheaper than ground. Ground latency and sovereignty keep most compute on Earth.">
          <LineChart years={y} log title="Orbital compute" fmt={gw} series={cmp([{ key: 'o', name: 'This world', color: 'var(--c1)', values: Array.from(g.orbitGw) }], base, pinned, 'orbitGw')} />
        </Panel>
        <Panel title="Share of AI chips in orbit">
          <LineChart years={y} title="Orbital share" fmt={fmtPct(1)} yMin={0} series={cmp([{ key: 's', name: 'This world', color: 'var(--c1)', values: Array.from(g.orbitShare) }], base, pinned, 'orbitShare')} />
        </Panel>
        <Panel title="Space solar power" sub="GW delivered to grids, log scale" note="Programmes build while the cost is within three times the value of firm clean power; markets follow once it is cheaper. Launch mass and an industrial ramp cap the build-out.">
          <LineChart years={y} log title="Space solar" fmt={gw} series={cmp([{ key: 'p', name: 'This world', color: 'var(--c1)', values: Array.from(g.sbspGw) }], base, pinned, 'sbspGw')} />
        </Panel>
        <Panel title="Cost of space solar electricity" sub="$ per MWh, log scale" note="Launch, hardware and receiver, over 25 years at 90% availability. For comparison: utility solar $40–98, nuclear $175–255 (Lazard 2026, US).">
          <LineChart years={y} log title="Space solar cost" fmt={(v) => `$${v.toFixed(0)}`} series={cmp([{ key: 'l', name: 'This world', color: 'var(--c2)', values: Array.from(g.sbspLcoe) }], base, pinned, 'sbspLcoe')} />
        </Panel>
        <Panel title="Space solar by region" sub="TWh a year" note="Receivers go where governments back the technology: China first, then Europe, Japan and Korea, the US.">
          <LineChart years={y} title="Space solar" fmt={fmtNum(0)} yMin={0} series={regionLines(run, 'sbspTwh', focus)} />
        </Panel>
        <Panel title="People on the Moon and Mars" sub="log scale" note="Programme budgets grow slower than the economy; cheaper launches buy more people. Mars ships leave every 26 months.">
          <LineChart years={y} log title="People off Earth" fmt={people} series={[{ key: 'moon', name: 'Moon', color: 'var(--c4)', values: Array.from(g.moonPop) }, { key: 'mars', name: 'Mars', color: 'var(--c2)', values: Array.from(g.marsPop) }]} />
        </Panel>
        <Panel title="Resources from space" sub="tonnes a year, log scale" note="Lunar water for propellant comes first; asteroid platinum-group metals reach Earth late and small (Earth mines ≈360 t a year).">
          <LineChart years={y} log title="Space resources" fmt={tonnes} series={[{ key: 'w', name: 'Lunar water', color: 'var(--c3)', values: Array.from(g.lunarWater) }, { key: 'pgm', name: 'Asteroid PGMs to Earth', color: 'var(--c2)', values: Array.from(g.pgmT) }]} />
        </Panel>
        <Panel title="Space economy" sub="share of world output" note="Satellite services (≈$0.7T in 2026) plus orbital compute, space solar, lunar and Mars programmes, mining and in-space manufacturing.">
          <LineChart years={y} title="Space economy" fmt={fmtPct(2)} yMin={0} series={cmp([{ key: 'e', name: 'This world', color: 'var(--c1)', values: Array.from(g.spaceShare) }], base, pinned, 'spaceShare')} />
        </Panel>
        <Panel title="Hardware in low orbit" sub="tonnes, log scale" note="Satellites and orbital data centres; old hardware deorbits after 5–6 years.">
          <LineChart years={y} log title="Mass in low orbit" fmt={tonnes} series={cmp([{ key: 'o', name: 'This world', color: 'var(--c1)', values: Array.from(g.orbitMass) }], base, pinned, 'orbitMass')} />
        </Panel>
        <Panel title="Debris cascade hazard" sub="chance a year" note="A Kessler cascade becomes likelier as mass in low orbit grows; one destroys 40% of orbital compute and slows launches.">
          <LineChart years={y} title="Cascade hazard" fmt={fmtPct(2)} yMin={0} series={cmp([{ key: 'h', name: 'This world', color: 'var(--c2)', values: Array.from(g.debrisRisk) }], base, pinned, 'debrisRisk')} />
        </Panel>
      </div>
      <Panel title="Milestones" sub={`${evs.length} in this world`} note={sbspTwh.some((v) => v > 0) ? `Space solar delivers ${at(sbspTwh, y, 2050).toFixed(0)} TWh in 2050 and ${at(sbspTwh, y, L).toFixed(0)} TWh in ${L}.` : undefined}>
        {evs.length === 0 ? <p className="rail-empty">No space milestones: the build-out is switched off.</p> : (
          <ol className="event-list">
            {(evAll ? evs : evs.slice(0, 12)).map((e, k) => (
              <li key={k} className="ev ev-space"><span className="num ev-year">{e.year}</span><span className="ev-kind">{placeName(e.region)}</span><span>{e.text}</span></li>
            ))}
          </ol>
        )}
        {evs.length > 12 && <button className="text-btn" onClick={() => setEvAll(!evAll)}>{evAll ? 'Show fewer' : `Show all ${evs.length}`}</button>}
      </Panel>
    </div>
  );
}
