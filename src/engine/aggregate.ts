// Region figures from country units: sums for quantities, weighted means for rates and shares, the GDP-weighted
// most common regime. The dashboard's region views read these, so they show the regions as blocs of countries.
import { NR, RVARS, type RVar } from './types';
import type { Units } from './units';

const SUM = new Set<RVar>(['pop', 'pop1564', 'pop65', 'gdp', 'gdpPot', 'gni', 'employment', 'aiFte', 'robots', 'computeHost', 'computeOwn',
  'elecDemand', 'elecSupply', 'elecServed', 'co2', 'sbspTwh', 'gdpPpp']);
const BY_POP = new Set<RVar>(['le', 'hale', 'meaning', 'wellbeing', 'trust', 'psi', 'tension', 'unrest', 'engaged', 'food', 'b90Inc']);
const BY_ELEC = new Set<RVar>(['dcShare', 'aiElecShare', 'cleanShare', 'elecPrice']);
const BY_WORK = new Set<RVar>(['unemp', 'hours', 'wageIdx', 'aiFteRatio']);

export function aggregate(r: Record<RVar, Float64Array[]>, U: Units, T: number): Record<RVar, Float64Array[]> {
  const out = Object.fromEntries(RVARS.map((v) => [v, Array.from({ length: NR }, () => new Float64Array(T).fill(NaN))])) as Record<RVar, Float64Array[]>;
  const reg = U.reg, N = U.N;
  for (let t = 0; t < T; t++) {
    if (!Number.isFinite(r.gdp[U.frontier][t])) break; // the projection stopped
    const w = (v: RVar, weight: (i: number) => number) => {
      const num = new Float64Array(NR), den = new Float64Array(NR);
      for (let i = 0; i < N; i++) {
        const x = r[v][i][t], k = weight(i);
        if (!Number.isFinite(x) || !(k > 0)) continue;
        num[reg[i]] += x * k; den[reg[i]] += k;
      }
      for (let g = 0; g < NR; g++) out[v][g][t] = den[g] > 0 ? num[g] / den[g] : NaN;
    };
    for (const v of RVARS) {
      if (SUM.has(v)) {
        const s = new Float64Array(NR);
        for (let i = 0; i < N; i++) { const x = r[v][i][t]; if (Number.isFinite(x)) s[reg[i]] += x; }
        for (let g = 0; g < NR; g++) out[v][g][t] = s[g];
      } else if (BY_POP.has(v)) w(v, (i) => r.pop[i][t]);
      else if (BY_ELEC.has(v)) w(v, (i) => r.elecServed[i][t]);
      else if (BY_WORK.has(v)) w(v, (i) => r.employment[i][t]);
      else if (v === 'tfr' || v === 'particip') w(v, (i) => r.pop1564[i][t]);
      else if (v === 'active65') w(v, (i) => r.pop65[i][t]);
      else if (v !== 'regime') w(v, (i) => r.gdp[i][t]);
    }
    // ratios of sums
    for (let g = 0; g < NR; g++) {
      out.gdpPc[g][t] = (out.gdp[g][t] / out.pop[g][t]) * 1e6;
      out.gdpPcPpp[g][t] = (out.gdpPpp[g][t] / out.pop[g][t]) * 1e6;
      out.pli[g][t] = out.gdp[g][t] / out.gdpPpp[g][t];
      out.share65[g][t] = out.pop65[g][t] / out.pop[g][t];
      out.oldDep[g][t] = out.pop65[g][t] / out.pop1564[g][t];
      out.growth[g][t] = t > 0 ? out.gdp[g][t] / out.gdp[g][t - 1] - 1 : out.growth[g][t];
    }
    // regime: the one governing the largest share of the region's output
    const by = Array.from({ length: NR }, () => new Float64Array(4));
    for (let i = 0; i < N; i++) { const k = r.regime[i][t]; if (k >= 0 && k < 4) by[reg[i]][k] += r.gdp[i][t]; }
    for (let g = 0; g < NR; g++) { let best = 0; for (let k = 1; k < 4; k++) if (by[g][k] > by[g][best]) best = k; out.regime[g][t] = best; }
  }
  return out;
}
