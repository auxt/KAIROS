// Ensembles: many worlds around the user's settings, with parameter uncertainty and different random draws.
// Outputs fan charts (5/16/50/84/95), the share of runs in each branch, and which assumptions drive the results.
import { Rng } from './rng';
import { metricsOf, simulate } from './model';
import { GVARS, NR, RVARS, type EnsembleOutput, type GVar, type Outcome, type Params, type RVar, type RunOutput, type UVar } from './types';

/** Region series kept for ensemble fans (all regions). */
export const ENS_R: RVar[] = ['gdpPc', 'growth', 'laborShare', 'unemp', 'particip', 'wellbeing', 'meaning', 'trust', 'psi', 'govDebt', 'aiFteRatio', 'robots', 'computeHost', 'dcShare', 'b90Share', 'top10', 'b90Inc', 'wageIdx', 'aiCapex', 'rate', 'unrest', 'regime', 'commodToT'];
export const ENS_G: GVar[] = GVARS.slice() as GVar[];
/** Country series kept for ensemble fans in country mode (a subset of UVARS, to keep 200 runs × 179 countries light). */
export const ENS_U: UVar[] = ['gdpPc', 'growth', 'unemp', 'wellbeing', 'unrest', 'govDebt', 'regime'];

type Path = [string, string?, string?];
export interface Uncertain { key: string; name: string; path: Path; kind: 'mul' | 'add'; sd: number; lo: number; hi: number }
/** Assumptions sampled in an ensemble, around the values set in the panel. */
export const UNCERTAIN: Uncertain[] = [
  { key: 'takeoff', name: 'Takeoff length', path: ['asi', 'takeoff'], kind: 'mul', sd: 0.35, lo: 2, hi: 20 },
  { key: 'cogCeil', name: 'Cognitive automation ceiling', path: ['asi', 'cogCeil'], kind: 'add', sd: 0.025, lo: 0.85, hi: 0.998 },
  { key: 'physCeil', name: 'Physical automation ceiling', path: ['asi', 'physCeil'], kind: 'add', sd: 0.06, lo: 0.5, hi: 0.98 },
  { key: 'physLag', name: 'Robotics lag', path: ['asi', 'physLag'], kind: 'add', sd: 1.5, lo: 0, hi: 10 },
  { key: 'fte', name: 'AI productivity per chip', path: ['asi', 'fte'], kind: 'mul', sd: 0.6, lo: 1, hi: 100 },
  { key: 'sci', name: 'AI-accelerated science', path: ['asi', 'sci'], kind: 'add', sd: 0.006, lo: 0, hi: 0.04 },
  { key: 'sigma', name: 'Task substitutability (σ)', path: ['sigma'], kind: 'add', sd: 0.1, lo: 0.3, hi: 0.95 },
  { key: 'sigmaB', name: 'Thinking vs doing substitutability', path: ['sigmaB'], kind: 'add', sd: 0.08, lo: 0.25, hi: 0.9 },
  { key: 'fabMax', name: 'Chip fab expansion', path: ['compute', 'fabMax'], kind: 'mul', sd: 0.2, lo: 0.2, hi: 1 },
  { key: 'effGain', name: 'Chip energy efficiency', path: ['compute', 'effGain'], kind: 'mul', sd: 0.2, lo: 0.1, hi: 0.5 },
  { key: 'robotGrowth', name: 'Robot scale-up speed', path: ['robots', 'prodGrowthMax'], kind: 'mul', sd: 0.25, lo: 0.15, hi: 1 },
  { key: 'selfRep', name: 'Robots building robots', path: ['robots', 'selfRep'], kind: 'mul', sd: 0.5, lo: 0, hi: 3 },
  { key: 'powerBuild', name: 'Power build speed', path: ['power', 'build'], kind: 'mul', sd: 0.25, lo: 0.4, hi: 2.5 },
  { key: 'powerAsi', name: 'AI-accelerated construction', path: ['power', 'asiBoost'], kind: 'mul', sd: 0.5, lo: 0, hi: 2 },
  { key: 'minerals', name: 'Mineral supply response', path: ['minerals', 'elasticity'], kind: 'mul', sd: 0.4, lo: 0.01, hi: 0.3 },
  { key: 'bust', name: 'AI credit-bust sensitivity', path: ['finance', 'bustSens'], kind: 'mul', sd: 0.4, lo: 0, hi: 4 },
  { key: 'meaning', name: 'Meaning lost with jobs', path: ['society', 'meaning'], kind: 'mul', sd: 0.3, lo: 0.1, hi: 3 },
  { key: 'passivity', name: 'Pull of passive AI leisure', path: ['society', 'passivity'], kind: 'mul', sd: 0.4, lo: 0, hi: 1 },
  { key: 'motivation', name: 'Work motivation response', path: ['society', 'motivation'], kind: 'mul', sd: 0.3, lo: 0.1, hi: 3 },
  { key: 'volatility', name: 'Political volatility', path: ['politics', 'volatility'], kind: 'mul', sd: 0.35, lo: 0.2, hi: 3 },
  { key: 'tfrLong', name: 'Long-run fertility', path: ['demo', 'tfrLong'], kind: 'add', sd: 0.15, lo: 0.9, hi: 2.2 },
  { key: 'leAsi', name: 'Longevity gain from AI medicine', path: ['demo', 'leAsi'], kind: 'mul', sd: 0.5, lo: 0, hi: 1.2 },
  { key: 'health', name: 'Healthy share of extra years', path: ['demo', 'health'], kind: 'add', sd: 0.15, lo: 0, hi: 1 },
  { key: 'evSpeed', name: 'EV adoption speed', path: ['commod', 'evSpeed'], kind: 'mul', sd: 0.3, lo: 0.3, hi: 2.5 },
  { key: 'recycle', name: 'Recycling ambition', path: ['commod', 'recycle'], kind: 'mul', sd: 0.25, lo: 0.3, hi: 2 },
  { key: 'mineLag', name: 'Mine lead times', path: ['minerals', 'lag'], kind: 'mul', sd: 0.2, lo: 4, hi: 16 },
  { key: 'launchLearn', name: 'Launch learning rate', path: ['space', 'learn'], kind: 'add', sd: 0.04, lo: 0.05, hi: 0.35 },
  { key: 'odcKg', name: 'Orbital compute mass per kW', path: ['space', 'odc', 'kgPerKw'], kind: 'mul', sd: 0.35, lo: 8, hi: 80 },
  { key: 'tcre', name: 'Climate sensitivity (TCRE)', path: ['climate', 'tcre'], kind: 'add', sd: 0.07, lo: 0.27, hi: 0.63 }
];

type Obj = Record<string, unknown>;
const get = (P: Params, path: Path): number => path.filter(Boolean).reduce<unknown>((o, k) => (o as Obj)[k as string], P) as number;
function set(P: Params, path: Path, v: number) {
  const keys = path.filter(Boolean) as string[];
  const parent = keys.slice(0, -1).reduce<unknown>((o, k) => (o as Obj)[k], P) as Obj;
  parent[keys[keys.length - 1]] = v;
}

/** Draw one world's parameters around the base; returns the params and the standard-normal draws. */
export function drawParams(base: Params, k: number): { P: Params; z: number[] } {
  const P = JSON.parse(JSON.stringify(base)) as Params;
  const rng = new Rng(base.seed + 7919 * (k + 1), 11);
  const z = UNCERTAIN.map((u) => {
    const zz = Math.max(-2.5, Math.min(2.5, rng.normal()));
    const c = get(base, u.path);
    const v = u.kind === 'mul' ? c * Math.exp(u.sd * zz) : c + u.sd * zz;
    set(P, u.path, Math.max(u.lo, Math.min(u.hi, v)));
    return zz;
  });
  P.seed = base.seed + 104729 * (k + 1);
  return { P, z };
}

/** A compact record of one run for the ensemble merge (kept series only, Float32). */
export interface Slim {
  r: Float32Array; g: Float32Array; outcome: Outcome; z: number[]; m: Record<string, number>; stopped: number | null;
  /** country mode: ENS_U × units × T, with the unit keys and region indices */
  u?: Float32Array; uk?: string[]; ur?: number[];
}

export function runSlim(base: Params, k: number): Slim {
  const { P, z } = drawParams(base, k);
  const o = simulate(P);
  return slim(o, z, P);
}

export function slim(o: RunOutput, z: number[], P: Params): Slim {
  const T = o.years.length;
  const r = new Float32Array(ENS_R.length * NR * T);
  ENS_R.forEach((v, a) => { for (let i = 0; i < NR; i++) r.set(o.r[v][i], (a * NR + i) * T); });
  const g = new Float32Array(ENS_G.length * T);
  ENS_G.forEach((v, a) => g.set(o.g[v], a * T));
  const out: Slim = { r, g, outcome: o.outcome, z, m: o.metrics ?? metricsOf(o, P), stopped: o.stopped };
  if (o.u) {
    const N = o.u.keys.length, u = new Float32Array(ENS_U.length * N * T);
    ENS_U.forEach((v, a) => { const s = o.u!.r[v]; if (s) for (let i = 0; i < N; i++) u.set(s[i], (a * N + i) * T); });
    Object.assign(out, { u, uk: o.u.keys, ur: o.u.region });
  }
  return out;
}

function quantiles(vals: Float32Array, n: number, out: Float32Array, off: number) {
  let m = 0;
  const tmp = vals.subarray(0, n);
  const fin = new Float32Array(n);
  for (let k = 0; k < n; k++) if (Number.isFinite(tmp[k])) fin[m++] = tmp[k];
  if (!m) { for (let j = 0; j < 5; j++) out[off + j] = NaN; return; }
  const s = fin.subarray(0, m).sort();
  const q = [0.05, 0.16, 0.5, 0.84, 0.95];
  for (let j = 0; j < 5; j++) {
    const x = q[j] * (m - 1), lo = Math.floor(x), hi = Math.min(m - 1, lo + 1);
    out[off + j] = s[lo] + (s[hi] - s[lo]) * (x - lo);
  }
}

function ranks(a: number[]): number[] {
  const idx = a.map((v, i) => [v, i] as [number, number]).sort((x, y) => x[0] - y[0]);
  const r = new Array(a.length);
  idx.forEach(([, i], k) => (r[i] = k));
  return r;
}
function spearman(x: number[], y: number[]): number {
  const ok = x.map((_, i) => Number.isFinite(x[i]) && Number.isFinite(y[i]));
  const xs = x.filter((_, i) => ok[i]), ys = y.filter((_, i) => ok[i]);
  const n = xs.length;
  if (n < 8) return 0;
  const rx = ranks(xs), ry = ranks(ys);
  const mx = (n - 1) / 2;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (rx[i] - mx) * (ry[i] - mx); sxx += (rx[i] - mx) ** 2; syy += (ry[i] - mx) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

/** Merge slim runs into fans, branch shares and drivers. */
export function merge(runs: Slim[], years: number[], seconds: number): EnsembleOutput {
  const n = runs.length, T = years.length;
  const buf = new Float32Array(n);
  const r: Partial<Record<RVar, Float32Array[]>> = {};
  const regimeShare: Float32Array[] = [];
  const ra = ENS_R.indexOf('regime');
  for (let i = 0; i < NR; i++) {
    const out = new Float32Array(T * 4);
    for (let t = 0; t < T; t++) {
      let live = 0;
      for (let k = 0; k < n; k++) { const v = runs[k].r[(ra * NR + i) * T + t]; if (Number.isFinite(v)) { out[t * 4 + v]++; live++; } }
      for (let j = 0; j < 4; j++) out[t * 4 + j] /= live || 1;
    }
    regimeShare.push(out);
  }
  ENS_R.forEach((v, a) => {
    if (v === 'regime') return;
    r[v] = Array.from({ length: NR }, (_, i) => {
      const out = new Float32Array(T * 5);
      for (let t = 0; t < T; t++) {
        for (let k = 0; k < n; k++) buf[k] = runs[k].r[(a * NR + i) * T + t];
        quantiles(buf, n, out, t * 5);
      }
      return out;
    });
  });
  const g: Partial<Record<GVar, Float32Array>> = {};
  ENS_G.forEach((v, a) => {
    const out = new Float32Array(T * 5);
    for (let t = 0; t < T; t++) {
      for (let k = 0; k < n; k++) buf[k] = runs[k].g[a * T + t];
      quantiles(buf, n, out, t * 5);
    }
    g[v] = out;
  });
  // country fans (country mode): the same quantiles, unit by unit
  let u: EnsembleOutput['u'];
  const first = runs[0];
  if (first?.u && first.uk && runs.every((x) => x.u && x.u.length === first.u!.length)) {
    const N = first.uk.length, ua = ENS_U.indexOf('regime');
    const fans: Partial<Record<UVar, Float32Array[]>> = {};
    ENS_U.forEach((v, a) => {
      if (v === 'regime') return;
      fans[v] = Array.from({ length: N }, (_, i) => {
        const out = new Float32Array(T * 5);
        for (let t = 0; t < T; t++) {
          for (let k = 0; k < n; k++) buf[k] = runs[k].u![(a * N + i) * T + t];
          quantiles(buf, n, out, t * 5);
        }
        return out;
      });
    });
    const uShare = Array.from({ length: N }, (_, i) => {
      const out = new Float32Array(T * 4);
      for (let t = 0; t < T; t++) {
        let live = 0;
        for (let k = 0; k < n; k++) { const v = runs[k].u![(ua * N + i) * T + t]; if (Number.isFinite(v)) { out[t * 4 + v]++; live++; } }
        for (let j = 0; j < 4; j++) out[t * 4 + j] /= live || 1;
      }
      return out;
    });
    u = { keys: first.uk, region: first.ur!, fans, regimeShare: uShare };
  }
  const outcomes = { REF: 0, A: 0, B: 0, C: 0, D: 0, E: 0 } as Record<Outcome, number>;
  for (const x of runs) outcomes[x.outcome]++;
  for (const k of Object.keys(outcomes) as Outcome[]) outcomes[k] /= n || 1;
  const gdp = runs.map((x) => (x.stopped !== null ? NaN : Math.log(x.m.gdpMult)));
  const ls = runs.map((x) => x.m.lsWorld2050);
  const well = runs.map((x) => (x.stopped !== null ? NaN : x.m.wellbeing));
  const drivers = UNCERTAIN.map((u, j) => {
    const zj = runs.map((x) => x.z[j]);
    return { name: u.name, key: u.key, corrGdp: spearman(zj, gdp), corrLabor: spearman(zj, ls), corrWell: spearman(zj, well) };
  });
  const classDrivers = {} as EnsembleOutput['classDrivers'];
  for (const c of Object.keys(outcomes) as Outcome[]) {
    const inC = runs.filter((x) => x.outcome === c);
    classDrivers[c] = inC.length < 3 ? [] : UNCERTAIN.map((u, j) => ({ key: u.key, name: u.name, z: inC.reduce((a, x) => a + x.z[j], 0) / inC.length }))
      .sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 5);
  }
  const stopShare = years.map((y) => runs.filter((x) => x.stopped !== null && x.stopped <= y).length / (n || 1));
  return { n, years, r: r as EnsembleOutput['r'], g: g as EnsembleOutput['g'], outcomes, drivers, classDrivers, stopShare, regimeShare, seconds, u };
}

export const KEPT = { r: ENS_R, g: ENS_G, u: ENS_U, all: RVARS };
