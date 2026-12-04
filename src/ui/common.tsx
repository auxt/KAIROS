// Shared UI pieces: controls, KPI tiles, region series builders and formatters.
import type { ReactNode } from 'react';
import { CONTEXT_COLOR, FOCUS_COLOR, REGION_COLOR, regionShort } from '../data';
import { REGIONS, type EnsembleOutput, type Region, type RunOutput, type RVar } from '../engine/types';
import type { Series } from './charts';

export const pct = (v: number, d = 0) => (Number.isFinite(v) ? `${(100 * v).toFixed(d)}%` : '–');
export const pp = (v: number, d = 1) => (Number.isFinite(v) ? `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(100 * v).toFixed(d)} pp` : '–');
export const mult = (v: number) => (Number.isFinite(v) ? (v >= 100 ? `${v.toFixed(0)}×` : v >= 10 ? `${v.toFixed(0)}×` : `${v.toFixed(1)}×`) : '–');
export const big = (v: number, d = 0) => {
  if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a >= 1e6) return `${(v / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e3) return `${(v / 1e3).toFixed(a >= 1e4 ? 0 : 1)}k`;
  return v.toFixed(d);
};
export const fmtNum = (d = 1) => (v: number) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−') : '–');
export const fmtPct = (d = 0) => (v: number) => pct(v, d);
export const fmtBig = (v: number) => big(v, v < 10 ? 1 : 0);
/** Trillions of dollars → '$4.3 tn', '$31 tn', '$1,240 tn'. */
export const usdT = (v: number) => (!Number.isFinite(v) ? '–' : `$${v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(0) : v.toFixed(1)} tn`);
/** Commodity price with its unit suffix: money(12500, '/t') → '$12.5k/t'. */
export const money = (v: number, unit: string) => {
  if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  const n = a >= 100000 ? `${(v / 1000).toFixed(0)}k` : a >= 10000 ? `${(v / 1000).toFixed(1)}k` : a >= 1000 ? Math.round(v).toLocaleString('en-US') : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2);
  return `$${n}${unit.replace(/^\$/, '')}`;
};
/** Quantity with unit: qty(33.4, 'Mt') → '33.4 Mt'. */
export const qty = (v: number, unit: string) => {
  if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  return `${a >= 1000 ? (v / 1000).toFixed(a >= 10000 ? 0 : 1) + 'k' : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2)} ${unit}`.trim();
};
export const usdk = (v: number) => (Number.isFinite(v) ? (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}k` : `$${v.toFixed(0)}`) : '–');

export function at(a: ArrayLike<number>, years: number[], y: number) {
  const t = years.indexOf(y);
  return t < 0 ? NaN : a[t];
}
export function lastFinite(a: ArrayLike<number>) {
  for (let t = a.length - 1; t >= 0; t--) if (Number.isFinite(a[t])) return a[t];
  return NaN;
}

/** Lines for every region: the big three in colour, a focus region in its own colour, the rest as context. */
export function regionLines(run: RunOutput, v: RVar, focus: Region | null, map: (x: number) => number = (x) => x, show: Region[] = []): Series[] {
  return REGIONS.map((reg, i) => {
    const values = Array.from(run.r[v][i], map);
    const col = REGION_COLOR[reg];
    const isFocus = reg === focus || show.includes(reg);
    if (col) return { key: reg, name: regionShort(reg), color: col, values, role: 'main' as const };
    if (isFocus) return { key: reg, name: regionShort(reg), color: FOCUS_COLOR, values, role: 'main' as const };
    return { key: reg, name: regionShort(reg), color: CONTEXT_COLOR, values, role: 'context' as const };
  });
}
/** Ensemble fan lines for the big three plus the focus region. */
export function regionFans(ens: EnsembleOutput, v: RVar, focus: Region | null, map: (x: number) => number = (x) => x): Series[] {
  const fans = ens.r[v];
  if (!fans) return [];
  const pick: Region[] = ['US', 'EU', 'CN'];
  if (focus && !pick.includes(focus)) pick.push(focus);
  return pick.map((reg) => {
    const i = REGIONS.indexOf(reg);
    const f = Float32Array.from(fans[i], map);
    return { key: reg, name: regionShort(reg), color: REGION_COLOR[reg] ?? FOCUS_COLOR, values: [], fan: f, role: 'main' as const };
  });
}

export function Slider({ label, value, min, max, step, onChange, fmt, hint }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string; hint?: string }) {
  const id = 'sl-' + label.replace(/\W+/g, '-').toLowerCase();
  return (
    <div className="slider" title={hint}>
      <label className="slider-top" htmlFor={id}><span>{label}</span><span className="num">{fmt ? fmt(value) : value}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      {hint && <small className="slider-hint">{hint}</small>}
    </div>
  );
}
export function Toggle({ label, sub, checked, onChange }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <span><span className="toggle-label">{label}</span>{sub && <small>{sub}</small>}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
/** How GDP levels are shown: market exchange rates or purchasing-power parity (international dollars). */
export type Basis = 'mer' | 'ppp';
interface GdpVars { gdp: 'gdp' | 'gdpPpp'; pc: 'gdpPc' | 'gdpPcPpp'; w: 'worldGdp' | 'worldGdpPpp'; wpc: 'worldGdpPc' | 'worldGdpPcPpp'; unit: string; pcUnit: string; tag: string }
export const GDPV: Record<Basis, GdpVars> = {
  mer: { gdp: 'gdp', pc: 'gdpPc', w: 'worldGdp', wpc: 'worldGdpPc', unit: '$ tn at market rates', pcUnit: '$ at market rates', tag: 'market rates' },
  ppp: { gdp: 'gdpPpp', pc: 'gdpPcPpp', w: 'worldGdpPpp', wpc: 'worldGdpPcPpp', unit: 'international $ tn at PPP', pcUnit: 'international $ at PPP', tag: 'PPP' }
};
export function BasisToggle({ basis, setBasis }: { basis: Basis; setBasis?: (b: Basis) => void }) {
  if (!setBasis) return null;
  return (
    <div className="seg basis" role="group" aria-label="GDP at market exchange rates or purchasing-power parity">
      {([['mer', 'Market rates'], ['ppp', 'PPP']] as [Basis, string][]).map(([v, l]) => <button key={v} className={basis === v ? 'on' : ''} aria-pressed={basis === v} onClick={() => setBasis(v)}>{l}</button>)}
    </div>
  );
}
export function Seg<T extends string>({ label, value, options, onChange }: { label?: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg-wrap">
      {label && <span className="seg-label">{label}</span>}
      <div className="seg" role="group" aria-label={label}>
        {options.map(([v, l]) => <button key={v} className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
      </div>
    </div>
  );
}
export function Kpi({ label, value, sub, hero, tone }: { label: string; value: ReactNode; sub?: ReactNode; hero?: boolean; tone?: 'worse' | 'better' }) {
  return (
    <div className={`kpi ${hero ? 'hero' : ''}`}>
      <span className="kpi-label">{label}</span>
      <span className={`kpi-value num ${tone ?? ''}`}>{value}</span>
      {sub && <span className="kpi-sub">{sub}</span>}
    </div>
  );
}
export function Panel({ title, sub, note, children, wide, actions }: { title: string; sub?: string; note?: ReactNode; children: ReactNode; wide?: boolean; actions?: ReactNode }) {
  return (
    <section className={`panel ${wide ? 'wide' : ''}`}>
      <div className="panel-head">
        <div>
          <h2>{title}{sub && <span className="h-sub"> · {sub}</span>}</h2>
          {note && <p className="panel-note">{note}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
