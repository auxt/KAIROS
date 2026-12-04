// Left rail: scenario library, the ASI premise, physical limits, finance, society, politics and the policy editor.
import { useState, type ReactNode } from 'react';
import { CAL_BY, regionName, regionShort } from '../data';
import { LEVER_KEYS, REGIMES, REGIONS, type LeverKey, type Levers, type Params, type Region } from '../engine/types';
import { PRESETS, REGIME_NAME, TEMPLATES } from '../scenarios';
import { Seg, Slider, Toggle, pct } from './common';

export const LEVERS: Record<LeverKey, { name: string; min: number; max: number; step: number; fmt: (v: number) => string; desc: string }> = {
  ubi: { name: 'AI dividend (universal transfer)', min: 0, max: 0.5, step: 0.01, fmt: (v) => `${Math.round(100 * v)}% of income/head`, desc: 'Paid to every adult; reaches the full rate once AI and robot income is about a third of output.' },
  aiTax: { name: 'Tax on AI and robot income', min: 0, max: 0.7, step: 0.01, fmt: (v) => pct(v), desc: 'Applies to AI services, robot income and AI fees received.' },
  publicOwn: { name: 'Public AI fund (ownership share)', min: 0, max: 0.8, step: 0.01, fmt: (v) => pct(v), desc: 'Share of AI and robot capital income that flows to the state.' },
  hours: { name: 'Working hours', min: 0.5, max: 1.1, step: 0.01, fmt: (v) => `${Math.round(40 * v)} h/week`, desc: 'Index of hours per worker; 1 = 2026 hours (≈40 h).' },
  roles: { name: 'Civic roles and lifelong learning', min: 0, max: 1, step: 0.05, fmt: (v) => pct(v), desc: 'Programmes that give people roles outside paid work; costs up to 2% of GDP.' },
  retrain: { name: 'Retraining and job matching', min: 0, max: 1, step: 0.05, fmt: (v) => pct(v), desc: 'Speeds re-employment of displaced workers; costs up to 1% of GDP.' },
  tariff: { name: 'Trade friction', min: 0, max: 0.3, step: 0.01, fmt: (v) => pct(v), desc: 'Average effective tariff equivalent; lowers efficiency.' },
  regulate: { name: 'Brake on AI deployment', min: 0, max: 1, step: 0.05, fmt: (v) => pct(v), desc: 'Slows and caps adoption; at 1 adoption stops at 40%. Also lowers tail risk.' },
  exportCtrl: { name: 'Export controls', min: 0, max: 1, step: 0.05, fmt: (v) => pct(v), desc: 'US: chips to China. China: critical minerals to the West.' },
  powerBuild: { name: 'Power build speed', min: 0.6, max: 2.5, step: 0.05, fmt: (v) => `${v.toFixed(2)}×`, desc: 'Permitting and grid policy: multiplier on how fast capacity can be added.' }
};

interface Props {
  presetId: string;
  params: Params;
  onPreset: (id: string) => void;
  onParams: (p: Params) => void;
}

export function Rail({ presetId, params: P, onPreset, onParams }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({ asi: true, policy: true });
  const [reg, setReg] = useState<Region>('US');
  const groups = [...new Set(PRESETS.map((x) => x.group))];
  const preset = PRESETS.find((x) => x.id === presetId);
  const set = <K extends keyof Params>(k: K, v: Params[K]) => onParams({ ...P, [k]: v });
  const sub = <K extends 'asi' | 'ai' | 'compute' | 'robots' | 'power' | 'minerals' | 'finance' | 'society' | 'politics' | 'climate' | 'tail'>(k: K, patch: Partial<Params[K]>) => onParams({ ...P, [k]: { ...(P[k] as object), ...patch } });
  const tog = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  // policy editor state
  const emergent = P.politics.mode === 'emergent';
  const table = emergent ? P.politics.pins : P.politics.decisions;
  const row: Partial<Levers> = table[reg] ?? {};
  const base = CAL_BY[reg].levers;
  const setLever = (k: LeverKey, v: number | null) => {
    const next = { ...row };
    if (v === null) delete next[k]; else next[k] = v;
    const t = { ...table, [reg]: next };
    sub('politics', emergent ? { pins: t } : { decisions: t });
  };
  const fill = (tpl: Partial<Levers>, regions: Region[]) => {
    const t = { ...table };
    for (const r of regions) t[r] = { ...(t[r] ?? {}), ...tpl };
    sub('politics', emergent ? { pins: t } : { decisions: t });
  };
  const nPinned = Object.values(table).reduce((a, x) => a + Object.keys(x ?? {}).length, 0);

  return (
    <aside className="rail">
      <section className="rail-sec">
        <label className="eyebrow" htmlFor="preset">Scenario</label>
        <select id="preset" className="select" value={presetId} onChange={(e) => onPreset(e.target.value)}>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {PRESETS.filter((x) => x.group === g).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </optgroup>
          ))}
          {presetId === 'custom' && <option value="custom">Custom settings</option>}
        </select>
        <p className="rail-desc">{presetId === 'custom' ? 'Your own settings. Pick a scenario to start again from a preset.' : preset?.description}</p>
      </section>

      <Section id="asi" open={!!open.asi} onToggle={() => tog('asi')} title="Superintelligence">
        <Toggle label="ASI arrives" sub="Off = AI improves at today’s pace, then plateaus" checked={P.asi.on} onChange={(v) => sub('asi', { on: v })} />
        <div className={P.asi.on ? '' : 'disabled'}>
          <Slider label="Arrival year" value={P.asi.year} min={2026} max={2045} step={1} onChange={(v) => sub('asi', { year: v })} />
          <Slider label="Cognitive takeoff" value={P.asi.takeoff} min={2} max={20} step={1} fmt={(v) => `${v} years`} onChange={(v) => sub('asi', { takeoff: v })} hint="Years from arrival until AI can do ~90% of its eventual share of thinking tasks" />
          <Slider label="Thinking tasks AI can do" value={P.asi.cogCeil} min={0.8} max={0.998} step={0.002} fmt={(v) => pct(v, 1)} onChange={(v) => sub('asi', { cogCeil: v })} hint="Above ~98%, humans stop being the bottleneck and wages fall" />
          <Slider label="Physical tasks robots can do" value={P.asi.physCeil} min={0.5} max={0.98} step={0.01} fmt={(v) => pct(v)} onChange={(v) => sub('asi', { physCeil: v })} />
          <Slider label="Robotics lag" value={P.asi.physLag} min={0} max={10} step={1} fmt={(v) => `${v} years`} onChange={(v) => sub('asi', { physLag: v })} />
          <Slider label="Robotics takeoff" value={P.asi.physTakeoff} min={3} max={25} step={1} fmt={(v) => `${v} years`} onChange={(v) => sub('asi', { physTakeoff: v })} />
          <Slider label="AI worker-equivalents per chip" value={P.asi.fte} min={1} max={50} step={1} fmt={(v) => `${v} per H100e`} onChange={(v) => sub('asi', { fte: v })} hint="Full-time workers one H100-equivalent replaces at maturity (2026: 0.3)" />
          <Slider label="AI-accelerated science" value={P.asi.sci} min={0} max={0.04} step={0.001} fmt={(v) => `+${(100 * v).toFixed(1)}% TFP/yr`} onChange={(v) => sub('asi', { sci: v })} />
        </div>
        <Slider label="Task substitutability σ" value={P.sigma} min={0.3} max={0.95} step={0.01} fmt={(v) => v.toFixed(2)} onChange={(v) => set('sigma', v)} hint="Below 1: the tasks humans keep become the bottleneck (Baumol)" />
        <Slider label="Thinking vs doing σ" value={P.sigmaB} min={0.25} max={0.9} step={0.01} fmt={(v) => v.toFixed(2)} onChange={(v) => set('sigmaB', v)} hint="Low: cheap thinking cannot replace physical work" />
      </Section>

      <Section id="limits" open={!!open.limits} onToggle={() => tog('limits')} title="Physical limits">
        <Slider label="Chip fab expansion (max)" value={P.compute.fabMax} min={0.2} max={1} step={0.05} fmt={(v) => `${Math.round(100 * v)}%/yr`} onChange={(v) => sub('compute', { fabMax: v })} />
        <Slider label="Chip energy efficiency" value={P.compute.effGain} min={0.1} max={0.5} step={0.01} fmt={(v) => `${Math.round(100 * v)}%/yr`} onChange={(v) => sub('compute', { effGain: v })} hint="Annual gain in 2026, slowing over time" />
        <Slider label="GPU service life" value={P.compute.life} min={2} max={8} step={0.5} fmt={(v) => `${v} years`} onChange={(v) => sub('compute', { life: v })} />
        <Slider label="Robot scale-up (max)" value={P.robots.prodGrowthMax} min={0.15} max={1} step={0.05} fmt={(v) => `${Math.round(100 * v)}%/yr`} onChange={(v) => sub('robots', { prodGrowthMax: v })} />
        <Slider label="Robots building robots" value={P.robots.selfRep} min={0} max={3} step={0.1} fmt={(v) => v.toFixed(1)} onChange={(v) => sub('robots', { selfRep: v })} />
        <Slider label="Power build speed" value={P.power.build} min={0.4} max={2.5} step={0.05} fmt={(v) => `${v.toFixed(2)}×`} onChange={(v) => sub('power', { build: v })} />
        <Slider label="AI-accelerated construction" value={P.power.asiBoost} min={0} max={2} step={0.05} fmt={(v) => `+${Math.round(100 * v)}%`} onChange={(v) => sub('power', { asiBoost: v })} />
        <Slider label="Grid shortfall borne by AI" value={P.power.aiPriority} min={0.3} max={1} step={0.05} fmt={(v) => pct(v)} onChange={(v) => sub('power', { aiPriority: v })} />
        <Slider label="Mineral supply response" value={P.minerals.elasticity} min={0.01} max={0.3} step={0.01} fmt={(v) => v.toFixed(2)} onChange={(v) => sub('minerals', { elasticity: v })} />
      </Section>

      <Section id="finance" open={!!open.finance} onToggle={() => tog('finance')} title="Finance">
        <Slider label="AI credit-bust sensitivity" value={P.finance.bustSens} min={0} max={4} step={0.1} fmt={(v) => `${v.toFixed(1)}×`} onChange={(v) => sub('finance', { bustSens: v })} />
        <Slider label="Forced AI bust" value={P.finance.forcedBust} min={0} max={2040} step={1} fmt={(v) => (v < 2026 ? 'none' : String(v))} onChange={(v) => sub('finance', { forcedBust: v < 2026 ? 0 : v })} />
        <Slider label="Debt-financed share of AI capex" value={P.finance.debtShare} min={0.1} max={0.8} step={0.05} fmt={(v) => pct(v)} onChange={(v) => sub('finance', { debtShare: v })} />
        <Slider label="Sovereign debt tolerance" value={P.finance.sovTol} min={0.5} max={2} step={0.05} fmt={(v) => `${v.toFixed(2)}×`} onChange={(v) => sub('finance', { sovTol: v })} />
      </Section>

      <Section id="society" open={!!open.society} onToggle={() => tog('society')} title="Society">
        <Slider label="Meaning lost with jobs" value={P.society.meaning} min={0} max={3} step={0.1} fmt={(v) => `${v.toFixed(1)}×`} onChange={(v) => sub('society', { meaning: v })} />
        <Slider label="Pull of passive AI leisure" value={P.society.passivity} min={0} max={1} step={0.05} fmt={(v) => pct(v)} onChange={(v) => sub('society', { passivity: v })} hint="AI companions and entertainment crowding out roles" />
        <Slider label="Work motivation response" value={P.society.motivation} min={0} max={3} step={0.1} fmt={(v) => `${v.toFixed(1)}×`} onChange={(v) => sub('society', { motivation: v })} hint="How strongly transfers and lost meaning pull people out of work" />
        <Slider label="Fertility response to wellbeing" value={P.society.fertility} min={-1} max={1} step={0.1} fmt={(v) => v.toFixed(1)} onChange={(v) => sub('society', { fertility: v })} />
      </Section>

      <Section id="policy" open={!!open.policy} onToggle={() => tog('policy')} title={`Politics and policy${nPinned ? ` · ${nPinned} set` : ''}`}>
        <Seg label="Who sets policy" value={P.politics.mode} options={[['emergent', 'Emergent politics'], ['decide', 'You decide']]} onChange={(v) => sub('politics', { mode: v })} />
        <p className="rail-desc small">{emergent
          ? 'Governments change when stress, joblessness and inequality build up, and each regime brings its own policy bundle. Pin any lever to override it.'
          : 'Policy is fixed: 2026 settings until the year below, then yours. Regimes do not change.'}</p>
        {emergent && <Slider label="Political volatility" value={P.politics.volatility} min={0.2} max={3} step={0.1} fmt={(v) => `${v.toFixed(1)}×`} onChange={(v) => sub('politics', { volatility: v })} />}
        <Slider label={emergent ? 'Pins take effect from' : 'Your policy starts'} value={P.politics.decideYear} min={2026} max={2045} step={1} onChange={(v) => sub('politics', { decideYear: v })} />
        <div className="chips region-chips" role="group" aria-label="Region">
          {REGIONS.map((r) => {
            const n = Object.keys(table[r] ?? {}).length;
            return <button key={r} className={`chip ${reg === r ? 'on' : ''}`} onClick={() => setReg(r)}>{regionShort(r)}{n ? ` · ${n}` : ''}</button>;
          })}
        </div>
        <div className="policy-head"><b>{regionName(reg)}</b><span className="dim"> starts {REGIME_NAME[CAL_BY[reg].regime].toLowerCase()}</span></div>
        <div className="fill-row">
          <span className="dim">Fill with</span>
          {REGIMES.map((g) => <button key={g} className="text-btn" onClick={() => fill({ ...base, ...TEMPLATES[g], ...(g === 'POP' ? { tariff: base.tariff + 0.08 } : {}) }, [reg])}>{REGIME_NAME[g].split(/[ -]/)[0]}</button>)}
          <button className="text-btn" onClick={() => fill(row, REGIONS.filter((r) => r !== reg))} disabled={!Object.keys(row).length}>Copy to all</button>
          <button className="text-btn" onClick={() => sub('politics', emergent ? { pins: { ...table, [reg]: {} } } : { decisions: { ...table, [reg]: {} } })}>Clear</button>
        </div>
        <div className="levers">
          {LEVER_KEYS.map((k) => {
            const L = LEVERS[k];
            const pinned = row[k] !== undefined;
            const v = row[k] ?? base[k];
            return (
              <div key={k} className={`lever ${emergent && !pinned ? 'auto' : ''}`}>
                <div className="lever-top">
                  <span>{L.name}</span>
                  {emergent ? (
                    <button className={`pin ${pinned ? 'on' : ''}`} onClick={() => setLever(k, pinned ? null : v)} aria-pressed={pinned}>{pinned ? 'Pinned' : 'Auto'}</button>
                  ) : pinned ? <button className="pin" onClick={() => setLever(k, null)}>Reset</button> : null}
                </div>
                <input type="range" min={L.min} max={L.max} step={L.step} value={v} aria-label={L.name}
                  onChange={(e) => setLever(k, +e.target.value)} disabled={emergent && !pinned} />
                <div className="lever-foot"><span className="num">{emergent && !pinned ? 'set by politics' : L.fmt(v)}</span><small>{L.desc}</small></div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="climate" open={!!open.climate} onToggle={() => tog('climate')} title="Climate and tail risk">
        <Slider label="Warming per 1,000 Gt CO₂ (TCRE)" value={P.climate.tcre} min={0.27} max={0.63} step={0.01} fmt={(v) => `${v.toFixed(2)} °C`} onChange={(v) => sub('climate', { tcre: v })} />
        <Seg label="Climate damages" value={P.climate.damage} options={[['moderate', 'Moderate'], ['high', 'High'], ['threshold', 'Tipping']]} onChange={(v) => sub('climate', { damage: v })} />
        <Toggle label="Discontinuity hazard" sub="Loss of control or great-power war over compute; stops the projection" checked={P.tail.on} onChange={(v) => sub('tail', { on: v })} />
        <div className={P.tail.on ? '' : 'disabled'}>
          <Slider label="Cumulative risk 2027–2039" value={P.tail.cumRisk} min={0.005} max={0.2} step={0.005} fmt={(v) => pct(v, 1)} onChange={(v) => sub('tail', { cumRisk: v })} />
        </div>
      </Section>
    </aside>
  );
}

function Section({ title, open, onToggle, children }: { id: string; title: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section className="rail-sec">
      <button className="rail-head toggle" onClick={onToggle} aria-expanded={open}>
        <span className="eyebrow">{title}</span><span className="caret">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="assume">{children}</div>}
    </section>
  );
}
