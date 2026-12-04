// Starting state of the 11 KAIROS regions (2026). Figures are rounded 2025/26 values from public sources
// (UN WPP 2024, IMF WEO, Ember/IEA electricity, Global Carbon Budget, Epoch AI compute, IFR robots,
// World Inequality Database, ILO, OECD). Fiscal and financial starting points come from the TEMPEST
// snapshot that ORBIS ships (BIS, IMF, FRED; aggregated by GDP weight where TEMPEST covers the region).
// They are calibration priors for a scenario model, not a statistical database.
import type { Levers, Regime, Region } from './types';

export interface RegionCal {
  key: Region;
  name: string;
  short: string;
  members: string;
  pop: number; // millions
  s014: number; // share aged 0–14
  s65: number; // share aged 65+
  tfr: number;
  le: number; // life expectancy at birth
  gdp: number; // $ trillion (2025 prices, market rates)
  ppp: number; // GDP at purchasing-power parity ÷ GDP at market rates, 2025 (IMF WEO, summed over member countries)
  ls: number; // labour share of GDP
  ky: number; // capital–output ratio
  sinv: number; // investment rate
  p1: number; // participation, 15–64
  p2: number; // participation, 65+
  phic: number; // cognitive share of employment
  prem: number; // cognitive wage premium
  u0: number; // unemployment rate
  elec: number; // electricity generation, TWh
  clean: number; // low-carbon share of generation
  ef: number; // tCO2 per MWh of fossil generation
  elas: number; // electricity demand elasticity to output
  dc: number; // data-centre electricity 2025, TWh
  co2: number; // fossil CO2, Gt
  debt: number; // general government debt / GDP
  pb: number; // primary balance / GDP
  rate: number; // real interest rate (policy minus inflation, smoothed)
  tauL: number;
  tauK: number;
  gserv: number; // public services / GDP
  pens: number; // pensions / GDP
  ben: number; // unemployment benefit replacement rate
  wtop: number; // top-10% share of the wage bill
  bown: number; // share of private capital income reaching the bottom 90%
  dmg: number; // climate damage multiplier
  computeOwn: number; // share of world AI compute owned (early 2026)
  robots: number; // stock of AI-capable general-purpose robots, millions
  robotProd: number; // share of world robot production
  chipProd: number; // share of chip-maker rents (West pool) / China pool
  trust: number; // institutional trust, 0–1
  psi: number; // political stress, 1 = typical
  pAcute: number; // POLIS acute-instability probability (12 months), mean of member countries
  regime: Regime;
  bloc: 'W' | 'C'; // which AI-compute pool serves the region
  gTrend: number; // trend real growth before AI effects
  mig: number; // net migration, millions a year
  ftol: number; // sovereign debt tolerance (debt / GDP)
  birthF: number; // fertile-age adjustment
  tr1: number; // share of 15–64 turning 65 each year
  m1: number; // mortality, 15–64
  adoptLag: number; // years behind the frontier in absorbing AI
  levers: Levers; // 2026 policy settings
}

const L = (p: Partial<Levers>): Levers => ({ ubi: 0, aiTax: 0, publicOwn: 0, hours: 1, roles: 0.1, retrain: 0.15, tariff: 0.03, regulate: 0.1, exportCtrl: 0, powerBuild: 1, ...p });

export const CAL: RegionCal[] = [
  { key: 'US', name: 'United States', short: 'US', members: 'United States, Puerto Rico', pop: 347, s014: 0.175, s65: 0.18, tfr: 1.62, le: 79.3, gdp: 30.5, ppp: 1.00, ls: 0.54, ky: 3.0, sinv: 0.21, p1: 0.74, p2: 0.19, phic: 0.62, prem: 1.5, u0: 0.042,
    elec: 4300, clean: 0.41, ef: 0.58, elas: 0.6, dc: 200, co2: 4.9, debt: 1.22, pb: -0.045, rate: 0.012, tauL: 0.28, tauK: 0.22, gserv: 0.15, pens: 0.075, ben: 0.4, wtop: 0.33, bown: 0.30, dmg: 0.9,
    computeOwn: 0.74, robots: 0.045, robotProd: 0.12, chipProd: 0.6, trust: 0.35, psi: 1.35, pAcute: 0.035, regime: 'SQ', bloc: 'W', gTrend: 0.019, mig: 1.1, ftol: 2.0, birthF: 1.0, tr1: 0.018, m1: 0.0035, adoptLag: 0,
    levers: L({ tariff: 0.10, regulate: 0.05, exportCtrl: 0.7, retrain: 0.1 }) },
  { key: 'EU', name: 'European Union', short: 'EU', members: 'EU-27', pop: 450, s014: 0.15, s65: 0.215, tfr: 1.38, le: 81.5, gdp: 20.0, ppp: 1.39, ls: 0.57, ky: 3.5, sinv: 0.22, p1: 0.74, p2: 0.10, phic: 0.58, prem: 1.45, u0: 0.059,
    elec: 2700, clean: 0.72, ef: 0.62, elas: 0.55, dc: 70, co2: 2.5, debt: 0.88, pb: -0.02, rate: 0.003, tauL: 0.36, tauK: 0.25, gserv: 0.22, pens: 0.12, ben: 0.55, wtop: 0.26, bown: 0.40, dmg: 0.7,
    computeOwn: 0.05, robots: 0.035, robotProd: 0.10, chipProd: 0, trust: 0.45, psi: 1.0, pAcute: 0.011, regime: 'SQ', bloc: 'W', gTrend: 0.011, mig: 1.2, ftol: 1.4, birthF: 0.95, tr1: 0.021, m1: 0.0025, adoptLag: 1.5,
    levers: L({ regulate: 0.3, retrain: 0.25, roles: 0.15 }) },
  { key: 'CN', name: 'China', short: 'CN', members: 'China, Hong Kong', pop: 1416, s014: 0.16, s65: 0.15, tfr: 1.0, le: 79, gdp: 19.2, ppp: 2.09, ls: 0.52, ky: 3.2, sinv: 0.41, p1: 0.76, p2: 0.2, phic: 0.40, prem: 1.7, u0: 0.052,
    elec: 10000, clean: 0.40, ef: 0.85, elas: 0.75, dc: 120, co2: 12.0, debt: 1.04, pb: -0.069, rate: 0.015, tauL: 0.20, tauK: 0.20, gserv: 0.16, pens: 0.055, ben: 0.3, wtop: 0.30, bown: 0.35, dmg: 1.0,
    computeOwn: 0.12, robots: 0.13, robotProd: 0.55, chipProd: 1, trust: 0.6, psi: 0.95, pAcute: 0.026, regime: 'CTRL', bloc: 'C', gTrend: 0.035, mig: -0.2, ftol: 1.6, birthF: 0.9, tr1: 0.021, m1: 0.003, adoptLag: 0.5,
    levers: L({ publicOwn: 0.3, tariff: 0.04, regulate: 0.15, exportCtrl: 0.4, powerBuild: 1.3, roles: 0.2, retrain: 0.2 }) },
  { key: 'IN', name: 'India', short: 'IN', members: 'India', pop: 1464, s014: 0.245, s65: 0.07, tfr: 1.96, le: 72.5, gdp: 4.1, ppp: 4.44, ls: 0.46, ky: 3.0, sinv: 0.32, p1: 0.56, p2: 0.2, phic: 0.25, prem: 2.0, u0: 0.05,
    elec: 2000, clean: 0.25, ef: 0.92, elas: 0.9, dc: 12, co2: 3.2, debt: 0.83, pb: -0.022, rate: 0.003, tauL: 0.12, tauK: 0.18, gserv: 0.12, pens: 0.02, ben: 0.1, wtop: 0.38, bown: 0.30, dmg: 1.8,
    computeOwn: 0.006, robots: 0.004, robotProd: 0.02, chipProd: 0, trust: 0.5, psi: 1.1, pAcute: 0.054, regime: 'SQ', bloc: 'W', gTrend: 0.064, mig: -0.5, ftol: 1.0, birthF: 1.15, tr1: 0.013, m1: 0.004, adoptLag: 3,
    levers: L({ tariff: 0.06 }) },
  { key: 'EAA', name: 'Japan, Korea & Taiwan', short: 'JKT', members: 'Japan, South Korea, Taiwan', pop: 198, s014: 0.115, s65: 0.26, tfr: 1.03, le: 84, gdp: 6.8, ppp: 1.73, ls: 0.56, ky: 3.8, sinv: 0.26, p1: 0.78, p2: 0.25, phic: 0.58, prem: 1.4, u0: 0.03,
    elec: 1890, clean: 0.35, ef: 0.65, elas: 0.55, dc: 40, co2: 1.8, debt: 1.62, pb: -0.011, rate: -0.005, tauL: 0.30, tauK: 0.22, gserv: 0.19, pens: 0.10, ben: 0.5, wtop: 0.25, bown: 0.40, dmg: 0.8,
    computeOwn: 0.03, robots: 0.04, robotProd: 0.15, chipProd: 0.4, trust: 0.45, psi: 0.85, pAcute: 0.008, regime: 'SQ', bloc: 'W', gTrend: 0.009, mig: 0.3, ftol: 2.8, birthF: 0.9, tr1: 0.022, m1: 0.0025, adoptLag: 1,
    levers: L({ retrain: 0.2 }) },
  { key: 'OAE', name: 'Other advanced', short: 'OAE', members: 'UK, Canada, Australia, New Zealand, Norway, Switzerland, Iceland, Israel, Singapore', pop: 172, s014: 0.17, s65: 0.19, tfr: 1.5, le: 82.5, gdp: 10.6, ppp: 1.14, ls: 0.57, ky: 3.3, sinv: 0.22, p1: 0.76, p2: 0.15, phic: 0.62, prem: 1.45, u0: 0.045,
    elec: 1600, clean: 0.68, ef: 0.55, elas: 0.55, dc: 30, co2: 1.47, debt: 1.04, pb: -0.019, rate: 0.008, tauL: 0.30, tauK: 0.24, gserv: 0.20, pens: 0.07, ben: 0.45, wtop: 0.28, bown: 0.40, dmg: 0.6,
    computeOwn: 0.03, robots: 0.008, robotProd: 0.02, chipProd: 0, trust: 0.45, psi: 0.95, pAcute: 0.0096, regime: 'SQ', bloc: 'W', gTrend: 0.017, mig: 1.0, ftol: 1.4, birthF: 1.0, tr1: 0.018, m1: 0.0025, adoptLag: 0.5,
    levers: L({ retrain: 0.2 }) },
  { key: 'REU', name: 'Russia & wider Eurasia', short: 'EURASIA', members: 'Russia, Ukraine, Belarus, Caucasus, Central Asia, Western Balkans', pop: 310, s014: 0.18, s65: 0.16, tfr: 1.5, le: 72.5, gdp: 3.1, ppp: 2.86, ls: 0.48, ky: 2.8, sinv: 0.23, p1: 0.72, p2: 0.12, phic: 0.45, prem: 1.5, u0: 0.045,
    elec: 1580, clean: 0.45, ef: 0.55, elas: 0.75, dc: 10, co2: 2.4, debt: 0.25, pb: -0.02, rate: 0.04, tauL: 0.18, tauK: 0.18, gserv: 0.17, pens: 0.07, ben: 0.2, wtop: 0.32, bown: 0.25, dmg: 0.4,
    computeOwn: 0.005, robots: 0.002, robotProd: 0.01, chipProd: 0, trust: 0.4, psi: 1.15, pAcute: 0.043, regime: 'CTRL', bloc: 'C', gTrend: 0.016, mig: -0.2, ftol: 0.9, birthF: 1.0, tr1: 0.017, m1: 0.006, adoptLag: 2.5,
    levers: L({ publicOwn: 0.3, tariff: 0.08, powerBuild: 1.0 }) },
  { key: 'MENA', name: 'Middle East & North Africa', short: 'MENA', members: 'Gulf states, Türkiye, Iran, Egypt, Maghreb, Levant, Iraq, Yemen', pop: 615, s014: 0.28, s65: 0.065, tfr: 2.6, le: 74.5, gdp: 5.2, ppp: 2.69, ls: 0.40, ky: 2.8, sinv: 0.25, p1: 0.50, p2: 0.15, phic: 0.42, prem: 1.7, u0: 0.09,
    elec: 1900, clean: 0.10, ef: 0.58, elas: 0.85, dc: 15, co2: 3.2, debt: 0.55, pb: -0.01, rate: 0.02, tauL: 0.10, tauK: 0.15, gserv: 0.18, pens: 0.04, ben: 0.1, wtop: 0.38, bown: 0.25, dmg: 1.6,
    computeOwn: 0.015, robots: 0.003, robotProd: 0.0, chipProd: 0, trust: 0.4, psi: 1.4, pAcute: 0.04, regime: 'CTRL', bloc: 'W', gTrend: 0.03, mig: -0.3, ftol: 0.9, birthF: 1.1, tr1: 0.01, m1: 0.004, adoptLag: 2,
    levers: L({ publicOwn: 0.4, powerBuild: 1.2 }) },
  { key: 'SSA', name: 'Sub-Saharan Africa', short: 'SSA', members: '48 countries south of the Sahara', pop: 1290, s014: 0.42, s65: 0.03, tfr: 4.3, le: 63, gdp: 2.1, ppp: 3.45, ls: 0.45, ky: 2.2, sinv: 0.20, p1: 0.70, p2: 0.3, phic: 0.20, prem: 2.2, u0: 0.07,
    elec: 500, clean: 0.35, ef: 0.80, elas: 0.9, dc: 3, co2: 0.95, debt: 0.62, pb: -0.01, rate: 0.03, tauL: 0.10, tauK: 0.15, gserv: 0.13, pens: 0.01, ben: 0.05, wtop: 0.38, bown: 0.25, dmg: 2.0,
    computeOwn: 0.001, robots: 0.0005, robotProd: 0, chipProd: 0, trust: 0.4, psi: 1.55, pAcute: 0.058, regime: 'SQ', bloc: 'W', gTrend: 0.04, mig: -0.6, ftol: 0.7, birthF: 1.35, tr1: 0.008, m1: 0.007, adoptLag: 5,
    levers: L({ tariff: 0.05 }) },
  { key: 'LAM', name: 'Latin America & Caribbean', short: 'LATAM', members: 'South and Central America, Mexico, Caribbean', pop: 665, s014: 0.22, s65: 0.10, tfr: 1.8, le: 75.5, gdp: 7.0, ppp: 2.12, ls: 0.45, ky: 2.8, sinv: 0.19, p1: 0.68, p2: 0.2, phic: 0.40, prem: 1.8, u0: 0.065,
    elec: 1700, clean: 0.66, ef: 0.55, elas: 0.8, dc: 10, co2: 1.75, debt: 0.82, pb: 0.004, rate: 0.03, tauL: 0.18, tauK: 0.18, gserv: 0.18, pens: 0.06, ben: 0.25, wtop: 0.40, bown: 0.25, dmg: 1.2,
    computeOwn: 0.004, robots: 0.004, robotProd: 0.01, chipProd: 0, trust: 0.3, psi: 1.3, pAcute: 0.034, regime: 'SQ', bloc: 'W', gTrend: 0.023, mig: -0.4, ftol: 0.9, birthF: 1.0, tr1: 0.016, m1: 0.004, adoptLag: 2.5,
    levers: L({ tariff: 0.05 }) },
  { key: 'SEA', name: 'Rest of developing Asia', short: 'ASIA+', members: 'Indonesia, Pakistan, Bangladesh, Philippines, Vietnam, Thailand, Malaysia and others', pop: 1290, s014: 0.26, s65: 0.075, tfr: 2.2, le: 72.5, gdp: 4.7, ppp: 3.48, ls: 0.45, ky: 2.8, sinv: 0.30, p1: 0.70, p2: 0.2, phic: 0.30, prem: 1.9, u0: 0.04,
    elec: 1500, clean: 0.25, ef: 0.75, elas: 0.85, dc: 10, co2: 2.6, debt: 0.55, pb: -0.02, rate: 0.025, tauL: 0.12, tauK: 0.17, gserv: 0.13, pens: 0.02, ben: 0.1, wtop: 0.33, bown: 0.30, dmg: 1.6,
    computeOwn: 0.015, robots: 0.004, robotProd: 0.02, chipProd: 0, trust: 0.45, psi: 1.1, pAcute: 0.0425, regime: 'SQ', bloc: 'W', gTrend: 0.048, mig: -0.5, ftol: 0.9, birthF: 1.1, tr1: 0.012, m1: 0.004, adoptLag: 3,
    levers: L({ tariff: 0.05 }) }
];

// ---------------------------------------------------------------- TEMPEST overlay (from ORBIS)

interface TempestRow { iso3: string; gov_debt: number; primary_balance: number; policy_rate: number; inflation: number; trend_growth: number }
const TEMPEST_MAP: Partial<Record<Region, [string, number][]>> = {
  US: [['USA', 1]],
  EU: [['DEU', 4.7], ['FRA', 3.2], ['ITA', 2.4], ['ESP', 1.8], ['SVK', 0.14]],
  CN: [['CHN', 1]],
  IN: [['IND', 1]],
  EAA: [['JPN', 4.2], ['KOR', 1.8]],
  OAE: [['GBR', 3.8], ['CAN', 2.2], ['AUS', 1.8]],
  LAM: [['BRA', 2.3], ['MEX', 1.9]],
  MENA: [['TUR', 1]],
  SSA: [['ZAF', 1]]
};

/** Replace fiscal and rate priors with TEMPEST's latest values where TEMPEST covers the region.
 *  Debt and primary balance replace the prior (EU: the TEMPEST members stand for the EU);
 *  regions TEMPEST covers only partly (MENA, SSA, LATAM) blend half and half. */
export function applyTempest(rows: TempestRow[]): string[] {
  const by = new Map(rows.map((r) => [r.iso3, r]));
  const used: string[] = [];
  for (const c of CAL) {
    const m = TEMPEST_MAP[c.key];
    if (!m) continue;
    let w = 0, debt = 0, pb = 0, real = 0;
    for (const [iso, wt] of m) {
      const r = by.get(iso);
      if (!r) continue;
      w += wt;
      debt += wt * r.gov_debt / 100;
      pb += wt * r.primary_balance / 100;
      real += wt * (r.policy_rate - r.inflation) / 100;
      used.push(iso);
    }
    if (!w) continue;
    debt /= w; pb /= w; real /= w;
    // TEMPEST's four big euro economies carry more debt than the EU-27 average, so the EU blends 60/40
    const full = c.key === 'US' || c.key === 'CN' || c.key === 'IN' || c.key === 'EAA' || c.key === 'OAE';
    const k = full ? 1 : c.key === 'EU' ? 0.6 : 0.5;
    c.debt = (1 - k) * c.debt + k * debt;
    c.pb = (1 - k) * c.pb + k * pb;
    // a real policy rate is noisy over one quarter; blend it with the long-run prior
    c.rate = 0.5 * c.rate + 0.5 * Math.max(-0.02, Math.min(0.08, real));
  }
  return used;
}

export const CAL_BY = Object.fromEntries(CAL.map((c) => [c.key, c])) as Record<Region, RegionCal>;

// Apply the bundled TEMPEST snapshot once, at module load, so the app, the worker and tests agree.
import tempest from '../data/tempest_snapshot.json';
export const TEMPEST_META = (tempest as unknown as { meta: { exported: string; start_quarter: string } }).meta;
export const TEMPEST_USED = applyTempest((tempest as unknown as { init_table: TempestRow[] }).init_table);
