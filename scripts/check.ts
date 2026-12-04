// Engine sanity check: run every preset once and print headline numbers. `npm test`
import { simulate } from '../src/engine/model';
import { PRESETS, presetParams } from '../src/scenarios';
import { CAL, TEMPEST_USED } from '../src/engine/regions';
import { REGIONS } from '../src/engine/types';

console.log('TEMPEST economies used:', TEMPEST_USED.join(' '));
console.log(CAL.map((c) => `${c.key} debt ${(c.debt * 100).toFixed(0)}% pb ${(c.pb * 100).toFixed(1)} r ${(c.rate * 100).toFixed(1)}`).join(' | '));
const only = process.argv[2];
for (const p of PRESETS) {
  if (only && p.id !== only) continue;
  const t0 = performance.now();
  const o = simulate(presetParams(p.id));
  const ms = performance.now() - t0;
  const y = o.years, g = o.g, r = o.r;
  const row = (yr: number) => {
    const t = y.indexOf(yr);
    if (!Number.isFinite(g.worldGdp[t])) return `${yr}: stopped`;
    const us = REGIONS.indexOf('US'), eu = REGIONS.indexOf('EU'), cn = REGIONS.indexOf('CN');
    return `${yr} GDP ${g.worldGdp[t].toFixed(0)}T g ${(100 * g.worldGrowth[t]).toFixed(1)}% pop ${(g.worldPop[t] / 1000).toFixed(2)}bn T ${g.temp[t].toFixed(2)} ` +
      `C ${g.computeWorld[t].toFixed(0)}M fte ${g.fte[t].toFixed(2)} AIfte ${(g.aiFteWorld[t]).toFixed(0)}M rob ${g.robotsWorld[t].toFixed(1)}M ` +
      `pw ${(100 * g.powerShort[t]).toFixed(1)}% dc ${(100 * g.dcShareWorld[t]).toFixed(1)}% min ${g.mineralScarcity[t].toFixed(2)} mk ${g.chipMarkup[t].toFixed(2)} ` +
      `LS us ${(100 * r.laborShare[us][t]).toFixed(0)} eu ${(100 * r.laborShare[eu][t]).toFixed(0)} cn ${(100 * r.laborShare[cn][t]).toFixed(0)} ` +
      `M ${r.meaning[us][t].toFixed(2)}/${r.meaning[eu][t].toFixed(2)} Wus ${r.wellbeing[us][t].toFixed(2)} wUS ${r.wageIdx[us][t].toFixed(2)} part ${(100*r.particip[us][t]).toFixed(0)} U ${(100 * g.unempWorld[t]).toFixed(1)}% uUS ${(100 * r.unemp[us][t]).toFixed(1)} W ${g.wellbeingWorld[t].toFixed(2)} psi ${g.psiWorld[t].toFixed(2)} capex ${(100 * g.aiCapexWorld[t]).toFixed(1)}% ` +
      `debtUS ${(100 * r.govDebt[us][t]).toFixed(0)} rUS ${(100 * r.rate[us][t]).toFixed(1)} reg ${REGIONS.map((_, i) => 'SPRC'[r.regime[i][t]]).join('')}`;
  };
  console.log(`\n== ${p.name} [${o.outcome}] ${ms.toFixed(0)} ms  mult ${o.metrics.gdpMult.toFixed(1)} gMid ${(100 * o.metrics.gMid).toFixed(1)} b90Δ ${o.metrics.b90Delta2050.toFixed(3)}`);
  for (const yr of [2026, 2027, 2028, 2030, 2033, 2036, 2040, 2045, 2050, 2060, 2076]) console.log(row(yr));
  console.log(o.events.slice(0, 14).map((e) => `${e.year} ${e.text}`).join('\n'));
}

// ---------------------------------------------------------------- assertions (fail the build if broken)
let failed = 0;
const check = (ok: boolean, what: string) => { if (!ok) { failed++; console.error('FAIL', what); } };
const ref = simulate(presetParams('ref'));
check(Math.abs(ref.g.worldPop[24] / 1000 - 9.66) < 0.35, `reference world population 2050 near UN WPP 2024 (got ${(ref.g.worldPop[24] / 1000).toFixed(2)} bn)`);
check(ref.metrics.gMid > 0.025 && ref.metrics.gMid < 0.042, `reference growth 2030–2050 between 2.5% and 4.2% (got ${(100 * ref.metrics.gMid).toFixed(1)}%)`);
check(ref.g.temp[50] > 1.9 && ref.g.temp[50] < 2.8, `reference warming 2076 in a current-policy range (got ${ref.g.temp[50].toFixed(2)} °C)`);
for (const id of ['A', 'B', 'C', 'D']) {
  const o = simulate(presetParams(id));
  check(o.outcome === id, `preset ${id} lands in branch ${id} (got ${o.outcome})`);
  for (const v of ['gdp', 'laborShare', 'unemp', 'wellbeing', 'govDebt'] as const)
    for (let i = 0; i < REGIONS.length; i++) check(Array.from(o.r[v][i]).every(Number.isFinite), `${id}: ${v} finite in ${REGIONS[i]}`);
  check(Array.from(o.g.worldGrowth).every((x) => x > -0.25 && x < 0.6), `${id}: world growth stays within −25%…+60% a year`);
}
const P = presetParams('emergent');
const a = simulate(P), b = simulate(P);
check(a.g.worldGdp[50] === b.g.worldGdp[50], 'same seed, same history');
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
if (failed) process.exit(1);
