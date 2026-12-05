// Engine sanity check: run every preset once and print headline numbers. `npm test`
// Runs the default country mode (179 countries, outputs aggregated to the eleven regions); `npm test -- --regions` prints
// the presets in region mode (KAIROS 0.1). The assertions cover both.
import { simulate } from '../src/engine/model';
import { PRESETS, presetParams } from '../src/scenarios';
import { CAL, TEMPEST_USED } from '../src/engine/regions';
import { REGIONS } from '../src/engine/types';

console.log('TEMPEST economies used:', TEMPEST_USED.join(' '));
console.log(CAL.map((c) => `${c.key} debt ${(c.debt * 100).toFixed(0)}% pb ${(c.pb * 100).toFixed(1)} r ${(c.rate * 100).toFixed(1)}`).join(' | '));
const argv = process.argv.slice(2), modeArg = argv.includes('--regions') ? 'regions' : 'countries';
const only = argv.find((a) => !a.startsWith('--'));
const sim = (id: string, units: 'countries' | 'regions' = 'countries') => { const P_ = presetParams(id); P_.units = units; return simulate(P_); };
for (const p of PRESETS) {
  if (only && p.id !== only) continue;
  const t0 = performance.now();
  const o = sim(p.id, modeArg);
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
// population and longevity
for (const id of ['emergent', 'pop-dearth', 'pop-dividend', 'pop-radical', 'pop-frail', 'pop-rebound']) {
  const P_ = presetParams(id), o = simulate(P_);
  const pop = Array.from(o.g.worldPop), le = Array.from(o.g.worldLe);
  check(pop.every((x) => Number.isFinite(x) && x > 5000 && x < 20000), `${id}: world population stays between 5 and 20 bn`);
  check(le.every((x, t) => t === 0 || x >= le[t - 1] - 0.05), `${id}: world life expectancy never falls`);
  check(Math.max(...le) <= P_.demo.leMax + 2, `${id}: life expectancy stays under its ceiling (${Math.max(...le).toFixed(1)} vs ${P_.demo.leMax})`);
}
check(simulate(presetParams('pop-dearth')).g.worldPop[50] < simulate(presetParams('pop-rebound')).g.worldPop[50], 'birth dearth ends with fewer people than the baby boom');
// space
for (const id of ['emergent', 'ref', 'space-odc', 'space-sbsp', 'space-moonmars', 'space-industry', 'space-kessler', 'space-off']) {
  const P_ = presetParams(id), o = simulate(P_), g_ = o.g;
  check(Array.from(g_.launchCost).every((x) => Number.isFinite(x) && x >= P_.space.floor * 0.999), `${id}: launch cost finite and above its floor`);
  check(Array.from(g_.orbitShare).every((x) => x >= 0 && x <= 0.62), `${id}: orbital share of AI chips stays below ~60%`);
  check(Array.from(g_.sbspShare).every((x) => x >= 0 && x <= 0.16), `${id}: space solar stays under 16% of world power`);
  check(Array.from(g_.spaceShare).every((x) => x > 0.003 && x < 0.03), `${id}: space economy between 0.3% and 3% of world output`);
}
const off = simulate(presetParams('space-off'));
check(Math.max(...Array.from(off.g.orbitGw)) === 0 && Math.max(...Array.from(off.g.marsPop)) === 0, 'no build-out means nothing in orbit and nobody on Mars');
const refS = simulate(presetParams('ref'));
check(refS.g.launchCost[14] > 300 && refS.g.launchCost[14] < 1050, `reference launch cost 2040 between the evidence's Central and Low ($300–1,050/kg; got $${refS.g.launchCost[14].toFixed(0)}/kg)`);
check(refS.g.spaceEcon[9] > 1.0 && refS.g.spaceEcon[9] < 1.7, `space economy 2035 near $1.0–1.7T (got $${refS.g.spaceEcon[9].toFixed(2)}T)`);

// commodities
{
  const { KI, COMMODS } = await import('../src/engine/commodities');
  for (const id of ['ref', 'emergent', 'A', 'B', 'com-squeeze', 'com-ban', 'com-oilglut', 'com-oilshock', 'com-gold', 'com-abundance']) {
    const o = simulate(presetParams(id));
    const c = o.com!;
    for (const k of COMMODS) check(Array.from(c.price[KI[k]]).every((x) => Number.isFinite(x) && x > 0), `${id}: ${k} price finite and positive`);
  }
  const r = simulate(presetParams('ref')), c = r.com!;
  const at = (a: ArrayLike<number>, yr: number) => a[r.years.indexOf(yr)];
  check(Math.abs(c.price[KI.gold][0] - 4300) < 150, `gold starts near $4,300/oz (got ${c.price[KI.gold][0].toFixed(0)})`);
  check(c.price[KI.oil][0] > 80 && c.price[KI.oil][0] < 100, `oil starts near 2026’s ~$92 (got ${c.price[KI.oil][0].toFixed(0)})`);
  check(at(c.price[KI.oil], 2030) > 50 && at(c.price[KI.oil], 2030) < 90, `reference oil 2030 between $50 and $90 (got ${at(c.price[KI.oil], 2030).toFixed(0)})`);
  check(at(c.gross[KI.oil], 2050) > 80 && at(c.gross[KI.oil], 2050) < 112, `reference oil use 2050 near stated policies (got ${at(c.gross[KI.oil], 2050).toFixed(0)} mb/d)`);
  check(at(c.evShare, 2030) > 0.3 && at(c.evShare, 2030) < 0.5, `EV share of new cars 2030 near 40% (got ${(100 * at(c.evShare, 2030)).toFixed(0)}%)`);
  check(at(c.gross[KI.copper], 2040) > 36 && at(c.gross[KI.copper], 2040) < 52, `reference copper use 2040 +10–55% (got ${at(c.gross[KI.copper], 2040).toFixed(1)} Mt)`);
  const ban = simulate(presetParams('com-ban')), def = simulate(presetParams('emergent'));
  check(ban.com!.prem[KI.gallium][10] > 1.5 * def.com!.prem[KI.gallium][10], 'a Chinese export ban raises the Western gallium premium');
  check(ban.metrics.gdpMult < def.metrics.gdpMult, 'a Chinese export ban costs world output');
}

console.log('\nGDP at purchasing-power parity');
{
  // the identities hold unit by unit; in region mode each unit is a region, so they can be checked against CAL
  const o = sim('emergent', 'regions');
  const us = REGIONS.indexOf('US');
  check(Math.abs(o.g.worldGdpPpp[0] - 202) < 15, `world GDP at PPP starts near the IMF's ~$211 tn (got ${o.g.worldGdpPpp[0].toFixed(0)})`);
  check(REGIONS.every((_, i) => Math.abs(o.r.gdpPpp[i][0] / o.r.gdp[i][0] - CAL[i].ppp) < 1e-6), 'PPP ratios start at the IMF 2025 values');
  check(o.r.pli[us].every((v) => v === 1), 'US price level is 1 throughout (international dollars are US dollars)');
  const cn = REGIONS.indexOf('CN');
  check(o.r.pli[cn][o.years.length - 1] > o.r.pli[cn][0], 'China’s price level rises as it catches up with the US');
  const flat = presetParams('emergent'); flat.ppp = { catchUp: 0 }; flat.units = 'regions';
  const f = simulate(flat);
  check(REGIONS.every((_, i) => Math.abs(f.r.pli[i][f.years.length - 1] - f.r.pli[i][0]) < 1e-9), 'with no catch-up, price gaps stay fixed');
  check(f.g.worldGdp[60] === o.g.worldGdp[60], 'PPP reporting does not change the model’s path');
  const c = simulate(presetParams('emergent'));
  check(Math.abs(c.g.worldGdpPpp[0] / o.g.worldGdpPpp[0] - 1) < 0.08, `country mode: world GDP at PPP within 8% of the regions' (got ${c.g.worldGdpPpp[0].toFixed(0)})`);
  check(REGIONS.every((_, i) => Math.abs(c.r.gdpPpp[i][0] / c.r.gdp[i][0] / CAL[i].ppp - 1) < 0.2), 'country mode: each region’s PPP ratio within 20% of its calibration');
}

console.log('\nEvery country as its own unit');
{
  // region mode is KAIROS 0.1 exactly: figures from 0.1 (970deb0)
  const GOLD: [string, number, number, number][] = [['ref', 457.97858447438733, 2.269845463951578, 9485.540727658366], ['A', 1351.5590564148943, 2.2262338735447393, 9665.434835101445], ['D', 3280.0516256545516, 2.2743873913266244, 9664.30731031373]];
  for (const [id, gdp, temp, pop] of GOLD) {
    const o = sim(id, 'regions');
    check(o.g.worldGdp[50] === gdp && o.g.temp[50] === temp && o.g.worldPop[24] === pop, `region mode reproduces KAIROS 0.1 (${id}: GDP ${o.g.worldGdp[50].toFixed(3)} vs ${gdp.toFixed(3)})`);
    check(!o.u, `region mode carries no country series (${id})`);
  }
  const { units } = await import('../src/engine/units');
  const U = units('countries');
  check(U.N >= 170, `at least 170 countries (got ${U.N})`);
  check(REGIONS.every((r) => U.list.some((c) => c.region === r)), 'every region has countries');
  const R = sim('ref', 'regions');
  for (const id of ['ref', 'emergent', 'A', 'B', 'C', 'D']) {
    const o = sim(id), u = o.u!;
    check(!!u && u.keys.length === U.N, `${id}: a series for every country`);
    for (const [v, s] of Object.entries(u.r)) {
      const bad = s.findIndex((x) => !Array.from(x).slice(0, 51).every(Number.isFinite));
      check(bad < 0, `${id}: ${v} finite to 2076 in every country${bad >= 0 ? ` (not in ${u.keys[bad]})` : ''}`);
    }
    check(u.r.pop!.every((x) => Array.from(x).slice(0, 51).every((p) => p > 0)), `${id}: every country keeps a population`);
    for (let i = 0; i < REGIONS.length; i++) {
      let sum = 0;
      u.keys.forEach((_, j) => { if (u.region[j] === i) sum += u.r.gdp![j][0]; });
      check(Math.abs(sum / o.r.gdp[i][0] - 1) < 1e-9, `${id}: countries add up to ${REGIONS[i]}`);
    }
  }
  const C = sim('ref');
  // countries start from the IMF's 2025 GDP at market rates (world ~$118 tn); the regions keep 0.1's calibration (~$113 tn)
  check(Math.abs(C.g.worldGdp[0] / R.g.worldGdp[0] - 1) < 0.06, `country mode starts within 6% of the regions' world GDP (${C.g.worldGdp[0].toFixed(1)} vs ${R.g.worldGdp[0].toFixed(1)})`);
  check(Math.abs(C.g.worldPop[0] / R.g.worldPop[0] - 1) < 0.02, `country mode starts within 2% of the regions' population (${C.g.worldPop[0].toFixed(0)} vs ${R.g.worldPop[0].toFixed(0)})`);
  check(C.outcome === R.outcome, `the reference lands in the same branch in both modes (${C.outcome} vs ${R.outcome})`);
}

const P = presetParams('emergent');
const a = simulate(P), b = simulate(P);
check(a.g.worldGdp[50] === b.g.worldGdp[50], 'same seed, same history');
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
if (failed) process.exit(1);
