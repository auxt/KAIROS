// Hand-built SVG charts (from ORBIS, extended for annual series): lines with optional uncertainty bands,
// direct end labels, crosshair tooltips, heatmaps, strips and bar rows.
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { num } from '../format';

export function useWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(Math.max(200, Math.floor(e[0].contentRect.width))));
    ro.observe(ref.current);
    setW(Math.max(200, Math.floor(ref.current.getBoundingClientRect().width)));
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export function niceTicks(lo: number, hi: number, n = 5): number[] {
  if (!(hi > lo)) { hi = lo + 1; lo = lo - 1; }
  const raw = (hi - lo) / Math.max(1, n - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const steps = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10].map((m) => m * mag);
  let i = steps.findIndex((s) => s >= raw);
  if (i < 0) i = steps.length - 1;
  const make = (step: number) => {
    const out: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  };
  let out = make(steps[i]);
  while (out.length < 3 && i > 0) out = make(steps[--i]);
  return out;
}
function logTicks(lo: number, hi: number, maxN = 6): number[] {
  const decades = Math.log10(hi / lo);
  const mults = decades <= 1.2 ? [1, 2, 5] : decades <= 2.5 ? [1, 3] : [1];
  const step = Math.max(1, Math.ceil(decades / maxN));
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    if (mults.length === 1 && e % step !== 0) continue;
    for (const m of mults) { const v = m * 10 ** e; if (v >= lo * 0.999 && v <= hi * 1.001) out.push(v); }
  }
  return out.length >= 2 ? out : [lo, hi];
}

export interface Series {
  key: string;
  name: string;
  color: string;
  values: ArrayLike<number>;
  /** quantile fan: 5 values per year (5, 16, 50, 84, 95); the median replaces `values` if given */
  fan?: ArrayLike<number>;
  role?: 'main' | 'context' | 'base';
  endLabel?: boolean;
}

interface LineProps {
  years: number[];
  series: Series[];
  title: string;
  unit?: string;
  height?: number;
  fmt?: (v: number) => string;
  zero?: boolean;
  log?: boolean;
  marker?: { year: number; label: string };
  note?: ReactNode;
  legend?: boolean;
  yMin?: number;
  yMax?: number;
  /** list every series (grey context lines too) in the hover tooltip */
  tipAll?: boolean;
}

export function LineChart({ years, series, title, unit, height = 220, fmt = (v) => num(v, 1), zero = false, log = false, marker, note, legend = true, yMin, yMax, tipAll = false }: LineProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const T = years.length;
  const labelled = series.filter((s) => s.role !== 'context' && s.endLabel !== false);
  const narrow = width < 520;
  const pad = { l: 44, r: narrow || !labelled.length ? 12 : 64, t: 10, b: 22 };
  const w = width, h = height;
  const val = (s: Series, t: number, j = 2) => (s.fan ? s.fan[t * 5 + j] : j === 2 ? s.values[t] : NaN);
  const [lo, hi] = useMemo(() => {
    let a = Infinity, b = -Infinity;
    for (const s of series) for (let t = 0; t < T; t++) for (const j of s.fan ? [0, 2, 4] : [2]) {
      const v = val(s, t, j);
      if (Number.isFinite(v) && (!log || v > 0)) { a = Math.min(a, v); b = Math.max(b, v); }
    }
    if (!Number.isFinite(a)) { a = 0; b = 1; }
    if (zero && !log) { a = Math.min(a, 0); b = Math.max(b, 0); }
    if (yMin !== undefined) a = Math.min(a, yMin);
    if (yMax !== undefined) b = Math.max(b, yMax);
    if (log) return [Math.max(a, b * 1e-6), b];
    const span = b - a || Math.abs(b) || 1;
    return [a - 0.04 * span, b + 0.06 * span];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, T, zero, log, yMin, yMax]);
  const ticks = log ? logTicks(lo, hi) : niceTicks(lo, hi, h > 170 ? 5 : 4);
  const y0 = log ? Math.min(lo, ticks[0]) : Math.min(lo, ticks[0]), y1 = log ? Math.max(hi, ticks[ticks.length - 1]) : Math.max(hi, ticks[ticks.length - 1]);
  const X = (t: number) => pad.l + (t / Math.max(1, T - 1)) * (w - pad.l - pad.r);
  const Y = (v: number) => {
    const f = log ? (Math.log(Math.max(v, y0)) - Math.log(y0)) / (Math.log(y1) - Math.log(y0)) : (v - y0) / (y1 - y0);
    return pad.t + (1 - f) * (h - pad.t - pad.b);
  };
  const path = (s: Series, j = 2) => {
    let d = '', pen = false;
    for (let t = 0; t < T; t++) {
      const v = val(s, t, j);
      if (!Number.isFinite(v) || (log && v <= 0)) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const band = (s: Series, a: number, b: number) => {
    const ts = Array.from({ length: T }, (_, t) => t).filter((t) => Number.isFinite(val(s, t, a)) && Number.isFinite(val(s, t, b)));
    if (!ts.length) return '';
    return ts.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(val(s, t, a)).toFixed(1)}`).join('') + ts.slice().reverse().map((t) => `L${X(t).toFixed(1)},${Y(val(s, t, b)).toFixed(1)}`).join('') + 'Z';
  };
  const every = w < 380 ? 20 : w < 640 ? 10 : 5;
  const xt = years.map((y, t) => [y, t]).filter(([y]) => y % every === 0 || y === years[0]);
  // end labels: last finite value, nudged apart vertically
  const ends = labelled.map((s) => {
    let t = T - 1;
    while (t > 0 && !Number.isFinite(val(s, t))) t--;
    return { s, y: Y(val(s, t)), t };
  }).filter((e) => Number.isFinite(e.y)).sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 12) ends[k].y = ends[k - 1].y + 12;
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const t = Math.round(((e.clientX - r.left) / r.width) * (T - 1));
    setHover(Math.max(0, Math.min(T - 1, t)));
  };
  const tipSeries = series.filter((s) => tipAll || s.role !== 'context' || series.length <= 4);
  const tipMax = tipAll ? 12 : 8;
  const sorted = order(series);
  return (
    <figure className="chart" ref={ref}>
      <figcaption>
        <span className="chart-title">{title}</span>
        {unit && <span className="chart-unit">{unit}</span>}
        {legend && series.filter((s) => s.role !== 'context').length > 1 && (
          <span className="legend">
            {series.filter((s) => s.role !== 'context').map((s) => <span key={s.key} className="legend-item"><i style={{ background: s.color }} />{s.name}</span>)}
            {series.some((s) => s.role === 'context') && <span className="legend-item"><i style={{ background: 'var(--ctx)' }} />other regions</span>}
          </span>
        )}
      </figcaption>
      <div className="chart-body">
        <svg width={w} height={h} role="img" aria-label={title}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={w - pad.r} y1={Y(v)} y2={Y(v)} className={v === 0 && !log ? 'axis-zero' : 'grid'} />
              <text x={pad.l - 6} y={Y(v) + 3.5} className="tick" textAnchor="end">{fmt(v)}</text>
            </g>
          ))}
          {xt.map(([y, t]) => <text key={y} x={X(t)} y={h - 6} className="tick" textAnchor="middle">{y}</text>)}
          {marker && years.includes(marker.year) && (
            <g>
              <line x1={X(years.indexOf(marker.year))} x2={X(years.indexOf(marker.year))} y1={pad.t} y2={h - pad.b} className="marker" />
              <text x={X(years.indexOf(marker.year)) + 4} y={pad.t + 9} className="tick">{marker.label}</text>
            </g>
          )}
          {sorted.map((s) => s.fan && (
            <g key={'b' + s.key}>
              <path d={band(s, 0, 4)} style={{ fill: s.color, opacity: 0.12 }} />
              <path d={band(s, 1, 3)} style={{ fill: s.color, opacity: 0.2 }} />
            </g>
          ))}
          {sorted.map((s) => <path key={s.key} d={path(s)} style={{ stroke: s.color }} className={`line ${s.role ?? 'main'}`} />)}
          {!narrow && ends.map((e) => (
            <text key={'e' + e.s.key} x={w - pad.r + 6} y={e.y + 3.5} className="end-label">{e.s.name.length > 9 ? e.s.name.slice(0, 8) + '…' : e.s.name}</text>
          ))}
          {hover !== null && (
            <g>
              <line x1={X(hover)} x2={X(hover)} y1={pad.t} y2={h - pad.b} className="crosshair" />
              {tipSeries.map((s) => Number.isFinite(val(s, hover)) && <circle key={s.key} cx={X(hover)} cy={Y(val(s, hover))} r={s.role === 'context' ? 3 : 4} style={{ fill: s.color }} className="dot" />)}
            </g>
          )}
          <rect x={pad.l} y={pad.t} width={Math.max(0, w - pad.l - pad.r)} height={h - pad.t - pad.b} fill="transparent"
            onPointerMove={onMove} onPointerLeave={() => setHover(null)} onPointerDown={onMove} />
        </svg>
        {hover !== null && (
          <div className="tip" style={{ left: Math.min(Math.max(X(hover) + 12, 0), w - 200), top: 6 }}>
            <b>{years[hover]}</b>
            {tipSeries.slice().sort((a, b) => (val(b, hover) || -Infinity) - (val(a, hover) || -Infinity)).slice(0, tipMax).map((s) => (
              <div key={s.key} className="tip-row">
                <i style={{ background: s.color }} />
                <span>{s.name}</span>
                <span className="num">{Number.isFinite(val(s, hover)) ? fmt(val(s, hover)) : '–'}</span>
                {s.fan && Number.isFinite(val(s, hover, 0)) && <span className="num dim">{fmt(val(s, hover, 0))} to {fmt(val(s, hover, 4))}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      {note && <div className="chart-note">{note}</div>}
    </figure>
  );
}
const order = (s: Series[]) => [...s.filter((x) => x.role === 'context'), ...s.filter((x) => x.role === 'base'), ...s.filter((x) => !x.role || x.role === 'main')];

// ---------------------------------------------------------------- heat grid (rows × years)

interface HeatProps {
  rows: { key: string; label: string }[];
  years: number[];
  value: (r: number, t: number) => number;
  color: (v: number, r: number, t: number) => string;
  fmt: (v: number, r: number, t: number) => string;
  onRow?: (key: string) => void;
  label?: string;
  rowH?: number;
}
export function HeatGrid({ rows, years, value, color, fmt, onRow, label = 'Grid', rowH = 20 }: HeatProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<{ r: number; t: number; x: number; y: number } | null>(null);
  const lw = width < 480 ? 64 : 120, top = 16;
  const T = years.length;
  const cw = Math.max(2, (width - lw - 4) / T);
  const h = top + rows.length * rowH + 4;
  const every = width < 480 ? 20 : 10;
  return (
    <div className="heat" ref={ref}>
      <svg width={width} height={h} role="img" aria-label={label}>
        {years.map((y, t) => y % every === 0 && <text key={y} x={lw + t * cw} y={11} className="tick">{y}</text>)}
        {rows.map((row, i) => (
          <g key={row.key} onClick={() => onRow?.(row.key)} className={onRow ? 'clickable' : ''}>
            <text x={lw - 8} y={top + i * rowH + rowH / 2 + 4} className="row-label" textAnchor="end">{row.label}</text>
            {years.map((_, t) => (
              <rect key={t} x={lw + t * cw} y={top + i * rowH} width={Math.max(1, cw - (cw > 6 ? 1 : 0))} height={rowH - 2} rx={1.5}
                style={{ fill: color(value(i, t), i, t) }}
                onPointerEnter={(e) => setTip({ r: i, t, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY })}
                onPointerLeave={() => setTip(null)} />
            ))}
          </g>
        ))}
      </svg>
      {tip && (
        <div className="tip" style={{ left: Math.min(tip.x + 12, width - 190), top: tip.y + 10 }}>
          <b>{rows[tip.r].label} · {years[tip.t]}</b>
          <div className="tip-small">{fmt(value(tip.r, tip.t), tip.r, tip.t)}</div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- sparkline (table cell)

/** A small trend line for a table row; dashed line = the first value, dot = the last. */
export function Spark({ values, label, log = true, width = 116, height = 26, color = 'var(--c1)' }: { values: ArrayLike<number>; label: string; log?: boolean; width?: number; height?: number; color?: string }) {
  const v = Array.from(values);
  const ok = (x: number) => Number.isFinite(x) && (!log || x > 0);
  const fin = v.filter(ok);
  if (fin.length < 2) return <svg className="spark" width={width} height={height} />;
  const f = (x: number) => (log ? Math.log(x) : x);
  let lo = Math.min(...fin.map(f)), hi = Math.max(...fin.map(f));
  if (hi - lo < 1e-9) { lo -= 0.5; hi += 0.5; }
  const T = v.length, p = 3;
  const X = (t: number) => p + (t / Math.max(1, T - 1)) * (width - 2 * p);
  const Y = (x: number) => p + (1 - (f(x) - lo) / (hi - lo)) * (height - 2 * p);
  let d = '', pen = false, lastT = -1;
  v.forEach((x, t) => { if (!ok(x)) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(t).toFixed(1)},${Y(x).toFixed(1)}`; pen = true; lastT = t; });
  const first = fin[0];
  return (
    <svg className="spark" width={width} height={height} role="img" aria-label={label}>
      <title>{label}</title>
      <line x1={p} x2={width - p} y1={Y(first)} y2={Y(first)} className="spark-base" />
      <path d={d} style={{ stroke: color }} className="spark-line" />
      {lastT >= 0 && <circle cx={X(lastT)} cy={Y(v[lastT])} r={2.5} style={{ fill: color }} />}
    </svg>
  );
}

// ---------------------------------------------------------------- bar rows

export function BarRows({ items, fmt, max }: { items: { key: string; label: ReactNode; value: number; color?: string; sub?: ReactNode }[]; fmt: (v: number) => string; max?: number }) {
  const m = max ?? Math.max(1e-9, ...items.map((i) => Math.abs(i.value)));
  return (
    <div className="barrows">
      {items.map((it) => (
        <div key={it.key} className="barrow">
          <span className="barrow-label">{it.label}{it.sub && <small>{it.sub}</small>}</span>
          <span className="barrow-track"><span className="barrow-bar" style={{ width: `${(100 * Math.max(0, it.value)) / m}%`, background: it.color ?? 'var(--c1)' }} /></span>
          <span className="num">{fmt(it.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** Diverging bars around zero (rank correlations, standardised means). */
export function Tornado({ items, fmt }: { items: { key: string; label: string; value: number }[]; fmt: (v: number) => string }) {
  const m = Math.max(0.05, ...items.map((i) => Math.abs(i.value)));
  return (
    <div className="tornado">
      {items.map((it) => (
        <div key={it.key} className="trow">
          <span className="trow-label">{it.label}</span>
          <span className="trow-track">
            <span className="trow-mid" />
            <span className={`trow-bar ${it.value >= 0 ? 'pos' : 'neg'}`} style={it.value >= 0 ? { left: '50%', width: `${(50 * it.value) / m}%` } : { right: '50%', width: `${(50 * -it.value) / m}%` }} />
          </span>
          <span className="num">{fmt(it.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- colour scales

type RGB = [number, number, number];
const hex2rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb2hex = (c: RGB) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
function interp(stops: string[], x: number): string {
  const v = Math.max(0, Math.min(1, x)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(v));
  const a = hex2rgb(stops[i]), b = hex2rgb(stops[i + 1]);
  const f = v - i;
  return rgb2hex([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
}
export type Theme = 'light' | 'dark';
export const RAMPS = {
  light: {
    seq: ['#eef3fb', '#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'],
    neg: ['#efefef', '#f6c9c4', '#ef8f86', '#e34948', '#b52e2e', '#7e1c1c'],
    pos: ['#efefef', '#cce3fd', '#84b9f3', '#338ced', '#1b64be', '#0e3d7e'],
    none: '#e4e8e9'
  },
  dark: {
    seq: ['#1d262b', '#1c3657', '#1757ac', '#1b64be', '#257de0', '#519ced', '#84b9f3', '#cce3fd'],
    neg: ['#383838', '#5c2b29', '#8f3533', '#c94342', '#e66767', '#f4a7a3'],
    pos: ['#383838', '#1c3657', '#1b64be', '#338ced', '#6aabf1', '#b6d5f8'],
    none: '#253033'
  }
};
export const seqColor = (theme: Theme, x: number) => interp(RAMPS[theme].seq, x);
export const divColor = (theme: Theme, v: number, max: number, badHigh = false) => {
  const x = Math.max(-1, Math.min(1, v / (max || 1)));
  const neg = badHigh ? RAMPS[theme].pos : RAMPS[theme].neg;
  const pos = badHigh ? RAMPS[theme].neg : RAMPS[theme].pos;
  return x < 0 ? interp(neg, -x) : interp(pos, x);
};
export function GradientLegend({ theme, kind, lo, hi, mid }: { theme: Theme; kind: 'seq' | 'div' | 'divHigh'; lo: string; hi: string; mid?: string }) {
  const stops = Array.from({ length: 11 }, (_, i) => i / 10);
  const bg = kind === 'seq'
    ? `linear-gradient(90deg, ${stops.map((s) => seqColor(theme, s)).join(',')})`
    : `linear-gradient(90deg, ${stops.map((s) => divColor(theme, s * 2 - 1, 1, kind === 'divHigh')).join(',')})`;
  return (
    <div className="glegend">
      <div className="glegend-bar" style={{ background: bg }} />
      <div className="glegend-ticks"><span>{lo}</span>{mid && <span>{mid}</span>}<span>{hi}</span></div>
    </div>
  );
}
