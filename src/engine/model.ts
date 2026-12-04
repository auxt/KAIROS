// KAIROS engine: one simulated world, annual steps from 2026.
//
// Eleven regions share four global markets (AI services, chips, robots, critical minerals) and one climate.
// Inside each region: demography → labour → task-based production with AI and robots → incomes and the
// government → demand → investment (compute, robots, power, conventional capital) → finance → wellbeing,
// meaning, trust and political stress → politics, which sets the policy levers for the next year.
//
// Units: money in $ trillion (2025 prices), people and workers in millions, compute in millions of
// H100-equivalents (H100e), robots in millions, electricity in TWh, CO2 in Gt, prices per worker-equivalent
// (FTE) in $ million a year (so a marginal product in $T per million FTE needs no conversion).
import { Rng } from './rng';
import { EXPOSE, KI, makeCommodities, nuclear0, nuclearNew, stepCommodities } from './commodities';
import { CAL } from './regions';
import { TEMPLATES } from '../scenarios';
import {
  GVARS, LEVER_KEYS, NR, REGIMES, REGIONS, RVARS,
  type GVar, type Levers, type ModelEvent, type Outcome, type Params, type RVar, type Region, type Regime, type RunOutput
} from './types';

const PHI = 0.15; // land, space and natural resources: share of physical-bundle income that is not labour or robots
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const logistic = (x: number) => 1 / (1 + Math.exp(-x));
/** S-curve that is 0.1 at `start` and 0.9 at `start + dur`. */
const scurve = (t: number, start: number, dur: number) => logistic((4.394 / Math.max(0.5, dur)) * (t - start - dur / 2));
const IDX = Object.fromEntries(REGIONS.map((r, i) => [r, i])) as Record<Region, number>;

// AI compute pools: West (most regions) and China (China, Russia & Eurasia)
const POOL = CAL.map((c) => (c.bloc === 'C' ? 1 : 0));
// where US owners place compute abroad when power is short at home
const OFFSHORE: [Region, number][] = [['MENA', 0.45], ['SEA', 0.2], ['OAE', 0.15], ['EU', 0.1], ['LAM', 0.1]];
// low-carbon share of new power capacity in 2026
const CLEAN_NEW: Record<Region, number> = { US: 0.75, EU: 0.92, CN: 0.82, IN: 0.7, EAA: 0.7, OAE: 0.85, REU: 0.5, MENA: 0.55, SSA: 0.6, LAM: 0.8, SEA: 0.6 };
const BUILD_MAX: Record<Region, number> = { US: 0.05, EU: 0.045, CN: 0.08, IN: 0.07, EAA: 0.04, OAE: 0.05, REU: 0.04, MENA: 0.06, SSA: 0.06, LAM: 0.05, SEA: 0.065 };

const KW0 = 1.4; // kW per H100e incl. cooling, 2026
const HW0 = 0.025; // $M per H100e of hardware, 2026
const INFRA_PER_KW = 0.01; // $M per kW of data-centre capacity
const ROBOT_PRICE0 = 0.05; // $M per robot, 2026
const ROBOT_MWH = 2.5; // MWh per robot-year
const ROBOT_UPKEEP = 0.003; // $M a year of maintenance, space and supervision per robot
const POWER_COST = 0.001; // $T per TWh/yr of new capacity incl. grid
const ELEC_PRICE0 = 0.00008; // $M per MWh (≈ $80)
const S0 = 28; // chip output 2026, M H100e a year
const C0 = 15; // installed AI compute, start of 2026, M H100e
const RP0 = 0.15; // general-purpose robot output 2026, M a year

// ---- space economy (sources: Space economy scenario assumptions report, Dec 2026)
const SPACE_ECON0 = 0.74; // $T, 2026 (Space Foundation: $686B in 2025, +8%)
const CUM_MASS0 = 25000; // t launched to orbit since 1957, start of 2026
const LAUNCH_CAP0 = 3200; // t a year of launch capacity, 2026 (≈2,700 t flown in 2025)
const BASE_MASS0 = 2800; // t a year launched for today's satellite economy
const LEO_MASS0 = 12000; // t of hardware in low orbit, 2026
const ODC_LIFE = 5; // years: orbital hardware is not repaired
const SAT_HW0 = 12000; // $/kW for solar arrays, radiators, bus and links at first commercial use; −15% per doubling
const SBSP_HW0 = 8000; // $/kW for a first space-solar plant, excluding launch; −15% per doubling
const RECTENNA = 1000; // $/kW for the ground receiver and grid connection
const MARS_PERIOD = 2.135; // years between Earth–Mars launch windows (780 days)
// who builds launchers and space hardware, by bloc; who funds lunar and Mars programmes; where space-solar receivers go
const SPACE_PROV_W: [Region, number][] = [['US', 0.85], ['EU', 0.06], ['EAA', 0.04], ['IN', 0.03], ['OAE', 0.02]];
const SPACE_PROV_C: [Region, number][] = [['CN', 0.92], ['REU', 0.08]];
const MOON_FUND: [Region, number][] = [['US', 0.5], ['CN', 0.3], ['EU', 0.07], ['EAA', 0.05], ['IN', 0.04], ['REU', 0.02], ['MENA', 0.02]];
const MARS_FUND: [Region, number][] = [['US', 0.7], ['CN', 0.25], ['MENA', 0.03], ['EU', 0.02]];
const SBSP_SITE: Record<Region, number> = { US: 0.08, EU: 0.1, CN: 0.6, IN: 0.03, EAA: 0.1, OAE: 0.06, REU: 0, MENA: 0.03, SSA: 0, LAM: 0, SEA: 0 };

export interface EngineHooks { onYear?: (t: number, H: number) => void }

export function simulate(P: Params, hooks: EngineHooks = {}): RunOutput {
  const T0 = P.start;
  const H = P.years;
  const T = H + 1;
  const rng = new Rng(P.seed, 1);
  const rngPol = new Rng(P.seed, 2);
  const rngTail = new Rng(P.seed, 3);
  const sigma = Math.abs(P.sigma - 1) < 0.02 ? (P.sigma < 1 ? 0.98 : 1.02) : P.sigma;
  const rho = (sigma - 1) / sigma;
  const invSig = 1 / sigma;
  const sigB = Math.abs(P.sigmaB - 1) < 0.02 ? 0.98 : P.sigmaB;
  const rhoB = (sigB - 1) / sigB;

  // ------------------------------------------------------------ outputs
  const r = Object.fromEntries(RVARS.map((v) => [v, Array.from({ length: NR }, () => new Float64Array(T).fill(NaN))])) as Record<RVar, Float64Array[]>;
  const g = Object.fromEntries(GVARS.map((v) => [v, new Float64Array(T).fill(NaN)])) as Record<GVar, Float64Array>;
  const events: ModelEvent[] = [];
  const ev = (year: number, region: Region | 'World', kind: ModelEvent['kind'], text: string) => events.push({ year, region, kind, text });

  // ------------------------------------------------------------ state
  const f64 = () => new Float64Array(NR);
  const P0 = f64(), P1 = f64(), P2 = f64(), TFR = f64(), LE = f64();
  const A = f64(), K = f64(), Y0 = f64(), K0 = f64(), alpha = f64(), sC = f64(), Xc0 = f64(), Xp0 = f64(), gA0 = f64(), Z = f64();
  const phic = f64(), hours = f64(), hc = f64(), Ust = f64(), ucyc = f64(), motiv = f64(), adopt = f64();
  const Lca = f64(), Lpa = f64(); // human FTE working in automatable tasks (cognitive, physical)
  const Cown = f64(), Chost = f64(), R = f64(), Ecl = f64(), Efo = f64(), elecP = f64();
  const pipe: Float64Array[] = Array.from({ length: NR }, () => new Float64Array(12)); // power pipeline by years-to-arrival
  const Dg = f64(), Dai = f64(), bust = f64(), bustAge = f64().fill(99), sov = f64();
  const M = f64(), Tr = f64(), Wb = f64(), Wprev = f64(), Whist: number[][] = Array.from({ length: NR }, () => []);
  const regime: Regime[] = CAL.map((c) => c.regime);
  const tenure = f64().fill(2);
  const lev: Levers[] = CAL.map((c) => ({ ...c.levers }));
  const wcPeak = f64(), wageRef = f64(), b90pc0 = f64(), top0 = f64(), gservpc0 = f64(), engaged0 = f64(), ls0 = f64(), wcp0 = f64();
  const wHist: number[][] = Array.from({ length: NR }, () => []);
  const Disc = new Float64Array(NR); // discouraged: left the labour force after long joblessness
  const LE0 = f64(), yo = f64(), p2eff = f64(); // 2026 life expectancy; share of 65+ still in midlife health; their participation
  const physOut = f64(), physOut0 = f64();
  const cAdj = f64(), otherSpend = f64(), fiscAdj = f64(), debt0 = f64(), lastY = f64(), gYhist: number[][] = Array.from({ length: NR }, () => []);
  const aiDemPrev = [0, 0];
  const baseDemPrev = new Float64Array(NR);
  const pending = new Float64Array(NR); // AI and robot load waiting for power, TWh
  const gated = [0, 0]; // share of desired new compute held back by power, by pool
  const exPrev: number[][] = [[1, 1], [1, 1]]; // excess-demand ratio for chips, lagged two years, by pool
  let V = 1, Pf = 1, kw = KW0, cnShare = 0.08, Rprod = RP0, cumRobots = 0.3, cumCO2 = 0, temp = 1.4;
  let minScar = 1, westScar = 1;
  // commodity markets (oil to gold), nuclear fleet, and the year's power-sector flows they need
  const com = makeCommodities(P, T);
  let comS = com.state;
  const Enuc = nuclear0();
  const fossilGenR = new Float64Array(NR), onsiteR = new Float64Array(NR);
  let powerAddW = 0, cleanAddW = 0, chipGwY = 0;
  // space state
  const SP = P.space;
  const rngSpace = new Rng(P.seed, 4);
  let launchCost = SP.launch0, learnMult = 1, cumMass = CUM_MASS0, launchCap = LAUNCH_CAP0, orbitMass = LEO_MASS0, kessAge = 99;
  const Corb = [0, 0]; // AI compute in orbit by pool, M H100e
  let orbCumGw = 0.05, odcAddCap = 0.05, odcAvail = 0, sbspCumGw = 0.1, sbspAddCap = 0.1, sbspAvail = 0, sbspLcoe = NaN;
  let moonPop = 0, moonCumPY = 10, marsPop = 0, marsShips = 0, nextWindow = 2028.95, pgm = 0, lunarWater = 0, spaceMfg = 0, spaceEcon = SPACE_ECON0, launchMassY = 0;
  const sbspGw = new Float64Array(NR);
  const spaceRent = new Float64Array(NR), spaceGov = new Float64Array(NR);
  let Yw0all = 0;
  for (const c of CAL) Yw0all += c.gdp;
  let YwPrev = Yw0all;
  let stopped: number | null = null;
  const firsts: Record<string, boolean> = {};

  for (let i = 0; i < NR; i++) {
    const c = CAL[i];
    P0[i] = c.pop * c.s014; P2[i] = c.pop * c.s65; P1[i] = c.pop - P0[i] - P2[i];
    TFR[i] = c.tfr; LE[i] = c.le; LE0[i] = c.le; p2eff[i] = c.p2;
    Y0[i] = c.gdp; K0[i] = c.ky * c.gdp; K[i] = K0[i]; A[i] = 1;

    sC[i] = (c.phic * c.prem) / (c.phic * c.prem + 1 - c.phic);
    alpha[i] = 1 - c.ls / (1 - (1 - sC[i]) * PHI); // so that the 2026 labour share matches the data
    phic[i] = c.phic; hours[i] = 1; hc[i] = 1; motiv[i] = 1;
    adopt[i] = 0.3 / (1 + 0.2 * c.adoptLag);
    Cown[i] = C0 * c.computeOwn; Chost[i] = Cown[i];
    R[i] = c.robots;
    Ecl[i] = c.elec * 1.03 * c.clean; Efo[i] = c.elec * 1.03 * (1 - c.clean);
    // capacity already under construction: the recent pace of additions for each of the next lag years
    for (let k = 0; k < Math.round(P.power.lag); k++) pipe[i][k] = c.elec * Math.max(0.025, c.gTrend * c.elas + 0.015 + (c.key === 'US' ? 0.01 : 0));
    elecP[i] = 1;
    Dg[i] = c.debt * c.gdp;
    Dai[i] = c.key === 'US' ? 0.25 : c.computeOwn * 0.3; // AI-related corporate debt, $T
    M[i] = 0.62; Tr[i] = c.trust; Wb[i] = 1; Wprev[i] = 1;
  }
  // US owners already host part of their compute abroad
  {
    const us = IDX.US, off = 0.06 * Cown[us];
    Chost[us] -= off;
    for (const [reg, w] of OFFSHORE) Chost[IDX[reg]] += off * w;
  }

  // Trend TFP growth: a short demographic pre-run gives labour growth over the first decade.
  {
    const p0 = Float64Array.from(P0), p1 = Float64Array.from(P1), p2 = Float64Array.from(P2);
    const lf0 = CAL.map((c, i) => c.p1 * p1[i] + c.p2 * p2[i]);
    for (let y = 0; y < 10; y++) for (let i = 0; i < NR; i++) demoStep(i, p0, p1, p2, TFR[i], LE[i], CAL[i].mig, y);
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      const gL = Math.pow((c.p1 * p1[i] + c.p2 * p2[i]) / lf0[i], 0.1) - 1;
      gA0[i] = (1 - alpha[i]) * (c.gTrend - gL - 0.004); // 0.4% a year of human-capital growth
    }
  }
  const gFrontier = gA0[IDX.US];

  // ------------------------------------------------------------ helpers
  /** AI worker-equivalents per H100e in a given year: the pre-ASI trend, pulled up toward the ASI level. */
  function fteAt(year: number) {
    const t = year - T0;
    const fRef = Math.min(P.ai.fteCapRef, P.ai.fte0 * Math.pow(1 + P.ai.fteGrowth, t));
    if (!P.asi.on) return fRef;
    const fAsi = P.asi.fte * Math.pow(1.03, Math.max(0, year - P.asi.year - P.asi.takeoff));
    return year < P.asi.year ? fRef : fRef + scurve(year, P.asi.year, P.asi.takeoff) * Math.max(0, fAsi - fRef);
  }
  function demoStep(i: number, p0: Float64Array, p1: Float64Array, p2: Float64Array, tfr: number, le: number, mig: number, yr: number, med = 0) {
    const c = CAL[i];
    const births = tfr * p1[i] * 0.01 * c.birthF;
    const tr1 = c.tr1 + (1 / 50 - c.tr1) * (1 - Math.exp(-yr / 40));
    // child and working-age mortality fall with income convergence and, later, with AI-accelerated medicine
    const m0 = (c.key === 'SSA' ? 0.006 : c.key === 'IN' || c.key === 'SEA' || c.key === 'MENA' ? 0.003 : 0.001) * Math.pow(0.985, yr) * (1 - 0.6 * med);
    const d2 = 1 / Math.max(8, le - 52); // the 65+ group's death rate: one over remaining years at 65
    const a01 = p0[i] / 15, a12 = p1[i] * tr1;
    p0[i] += births - a01 - m0 * p0[i];
    p1[i] += a01 - a12 - c.m1 * (1 - 0.6 * med) * p1[i] + mig;
    p2[i] += a12 - d2 * p2[i];
  }

  // production scratch (filled by prod)
  let pY = 0, pSc = 0, pHc = 0, pHp = 0, pMPQc = 0, pMPQp = 0;
  function task(L: number, Q: number, th: number): [number, number, number] {
    // returns [X, dX/dQ, human share] for the task CES
    if (th < 1e-9 || Q <= 0) return [L + Math.max(0, th > 1e-9 ? Q : 0), th > 1e-9 ? 1 : 0, Q > 0 && th > 1e-9 ? L / (L + Q) : 1];
    const qStar = (th / (1 - th)) * L;
    if (Q <= qStar) return [L + Q, 1, L / (L + Q)];
    const a = Math.exp(invSig * Math.log(th) + rho * Math.log(Q)), b = Math.exp(invSig * Math.log(1 - th) + rho * Math.log(L));
    const X = Math.pow(a + b, 1 / rho);
    return [X, (a / (a + b)) * (X / Q), b / (a + b)];
  }
  function prod(i: number, Lc: number, Lp: number, thc: number, thp: number, Qc: number, Qp: number) {
    const [Xc, dQc, hsc] = task(Lc, Qc, thc);
    const [Xp, dQp, hsp] = task(Lp, Qp, thp);
    const xc = Xc / Xc0[i], xp = Math.pow(Xp / Xp0[i], 1 - PHI);
    const a = sC[i] * Math.pow(xc, rhoB), b = (1 - sC[i]) * Math.pow(xp, rhoB);
    const X = Math.pow(a + b, 1 / rhoB);
    const Sc = a / (a + b);
    const Y = Z[i] * Math.pow(X, 1 - alpha[i]);
    pY = Y; pSc = Sc; pHc = hsc; pHp = hsp;
    pMPQc = ((1 - alpha[i]) * Y * Sc / Xc) * dQc;
    pMPQp = ((1 - alpha[i]) * Y * (1 - Sc) * (1 - PHI) / Xp) * dQp;
  }
  /** Quantity (FTE) at which the marginal product of AI (which = 'c') or robots ('p') equals price. */
  const lastDem = [new Float64Array(NR), new Float64Array(NR)];
  function demand(i: number, which: 'c' | 'p', price: number, Lc: number, Lp: number, thc: number, thp: number, Qc: number, Qp: number, cap: number): number {
    const mp = (q: number) => { if (which === 'c') prod(i, Lc, Lp, thc, thp, q, Qp); else prod(i, Lc, Lp, thc, thp, Qc, q); return which === 'c' ? pMPQc : pMPQp; };
    const slot = which === 'c' ? 0 : 1;
    if (mp(1e-6) <= price) { lastDem[slot][i] = 0; return 0; }
    if (mp(cap) >= price) { lastDem[slot][i] = cap; return cap; }
    let lo = Math.log(1e-6), hi = Math.log(cap), it = 30;
    // warm start: last year's answer usually brackets this year's within a factor of 20
    const prev = lastDem[slot][i];
    if (prev > 1e-5 && prev < cap) {
      const a = Math.log(prev / 20), b = Math.log(Math.min(cap, prev * 20));
      if (mp(Math.exp(a)) > price && mp(Math.exp(b)) <= price) { lo = a; hi = b; it = 16; }
    }
    for (let k = 0; k < it; k++) { const m = 0.5 * (lo + hi); if (mp(Math.exp(m)) > price) lo = m; else hi = m; }
    const q = Math.exp(0.5 * (lo + hi));
    lastDem[slot][i] = q;
    return q;
  }

  // ------------------------------------------------------------ year loop
  const Lc = f64(), Lp = f64(), thc = f64(), thp = f64(), Qc = f64(), Qp = f64(), LF = f64(), E = f64();
  const Ypot = f64(), Yact = f64(), Efac = f64(), utilNew = f64(), dmg = f64();
  let aiPrice = [0, 0];
  const asiOn = P.asi.on;

  for (let t = 0; t < T; t++) {
    const year = T0 + t;
    // ---------------- capability path
    const aP = asiOn && year >= P.asi.year ? scurve(year, P.asi.year, P.asi.takeoff) : 0;
    const apP = asiOn && year >= P.asi.year ? scurve(year, P.asi.year + P.asi.physLag, P.asi.physTakeoff) : 0;
    const sciP = asiOn && year >= P.asi.year ? scurve(year, P.asi.year + P.asi.sciLag, 8) : 0;
    // medicine moves slower than science: discovery, trials, approval and roll-out
    const medP = asiOn && year >= P.asi.year ? scurve(year, P.asi.year + P.demo.medLag, 15) : 0;
    const fte = fteAt(year);
    const ramp = Math.min(1, t / 24);
    const cogRefP = P.ai.cog0 + (P.ai.cogRef - P.ai.cog0) * ramp;
    const physRefP = P.ai.phys0 + (P.ai.physRef - P.ai.phys0) * ramp;
    const cogT = cogRefP + aP * Math.max(0, P.asi.cogCeil - cogRefP);
    const physT = physRefP + apP * Math.max(0, P.asi.physCeil - physRefP);
    const rFte = Math.min(0.6, P.ai.robotFte0 + 0.01 * t) + apP * Math.max(0, P.ai.robotFteAsi - 0.6);

    // ---------------- space: launch price and the mass budget for this year
    const boostP = SP.asiBoost * apP; // ASI-era robotics speeds space hardware once physical automation matures
    const kessF = kessAge < 6 ? 1 + 0.4 * (1 - kessAge / 6) : 1; // a debris cascade raises costs for some years
    launchCost = Math.max(SP.floor, SP.launch0 * (1 - (1 - SP.reuseFactor) * scurve(year, SP.reuseYear, 6)) * learnMult) * kessF;
    const spaceGrow = Math.pow(YwPrev / Yw0all, 1) * Math.pow(1.02, Math.min(t, 14)); // satellite services: world output plus a digital-services catch-up to 2040
    const baseMass = BASE_MASS0 * spaceGrow * Math.pow(launchCost / SP.launch0, -0.4);
    // the Moon: crewed landings resume ~9 years before continuous presence; budget buys people as costs fall
    let moonMass = 0, marsMass = 0, moonSpend = 0, marsSpend = 0;
    if (SP.on && SP.moon.on) {
      if (year === SP.moon.base - 9) ev(year, 'World', 'space', 'First crewed lunar landing since 1972');
      moonSpend = SP.moon.budget * Yw0all * Math.pow(YwPrev / Yw0all, 0.7); // $T; programmes grow slower than the economy
      if (year >= SP.moon.base) {
        if (moonPop === 0) { moonPop = 4; ev(year, 'World', 'space', 'Continuous crew on the Moon'); }
        // cost per person-year: habitat, operations and lander amortisation (learning on person-years) plus resupply mass
        const cpp = 500 * Math.pow(moonCumPY / 10, -Math.log2(1 / 0.8)) + (4 * 6 * launchCost) / 1e3; // $M
        const target = (0.3 * moonSpend * 1e6) / Math.max(20, cpp);
        const up = Math.max(3, 0.15 * moonPop) * (1 + boostP);
        moonPop = clamp(moonPop + clamp(target - moonPop, -0.2 * moonPop, up), 2, 1e7);
        moonCumPY += moonPop;
        lunarWater = year >= SP.moon.base + 3 ? moonPop * 8 * (1 + 4 * boostP) : 0;
        moonMass = (moonPop * 14 + 50) * 6; // resupply and cargo to the surface, in low-orbit-equivalent tonnes
        if (moonPop >= 100 && !firsts.moon100) { firsts.moon100 = true; ev(year, 'World', 'space', '100 people living on the Moon'); }
      } else if (year >= SP.moon.base - 9) moonMass = 300;
    }
    // Mars: ships leave every launch window (~26 months); each lands ~100 t and needs ~13 launches' worth of propellant
    if (SP.on && SP.mars.on) {
      marsSpend = SP.mars.budget * Yw0all * Math.pow(YwPrev / Yw0all, 0.7);
      if (year === SP.mars.crew - 8) ev(year, 'World', 'space', 'First uncrewed Starship-class landing on Mars');
      marsPop *= Math.pow(0.97, 1); // deaths and returns
      if (year + 1 > nextWindow) {
        nextWindow += MARS_PERIOD;
        if (year >= SP.mars.crew) {
          const perShip = (1300 * launchCost) / 1e9 + 0.3; // $B: propellant launches + ship
          const affordable = (marsSpend * 1e3 * MARS_PERIOD) / perShip;
          marsShips = marsShips === 0 ? 2 : Math.min(affordable, marsShips * (1.35 + 0.4 * boostP));
          const arrive = marsShips * 4; // about one ship in five carries ~20 people
          if (marsPop < 1 && arrive > 0) ev(year, 'World', 'space', `First crew lands on Mars (${Math.round(arrive)} people)`);
          marsPop += arrive;
          marsMass = (marsShips * 1300) / MARS_PERIOD;
          if (marsPop >= 1000 && !firsts.mars1k) { firsts.mars1k = true; ev(year, 'World', 'space', '1,000 people on Mars'); }
        }
      } else if (marsShips > 0) marsMass = (marsShips * 1300) / MARS_PERIOD;
    }
    // what is left of this year's launch capacity for orbital data centres and space solar
    const freeMass = Math.max(0, launchCap - baseMass - moonMass - marsMass);
    odcAvail = 0.75 * freeMass; sbspAvail = freeMass - odcAvail;
    const cnLaunch = 0.15 + 0.2 * (1 - Math.exp(-t / 15)); // China's share of world launch capacity
    // materials made in space (lunar regolith and water, asteroid metal) replace part of what is launched from Earth
    const isf = SP.on && SP.mining.on ? (0.15 + 0.45 * boostP) * logistic((year - SP.mining.start - 10) / 4) : 0;

    // ---------------- policy levers for this year
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      let target: Levers;
      if (P.politics.mode === 'decide') {
        target = year >= P.politics.decideYear ? { ...c.levers, ...(P.politics.decisions[c.key] ?? {}) } : { ...c.levers };
      } else {
        const tpl = TEMPLATES[regime[i]];
        target = { ...c.levers };
        for (const k of LEVER_KEYS) if (tpl[k] !== undefined) target[k] = tpl[k]!;
        if (regime[i] === 'POP') target.tariff = c.levers.tariff + 0.08;
        if (regime[i] === 'CTRL') {
          // state-directed regimes widen transfers as joblessness and the labour share deteriorate
          const du = Math.max(0, (Ust[i] / Math.max(1, LF[i] || 1)) + ucyc[i]);
          target.ubi = clamp(0.04 + 1.2 * du + (t > 0 ? 0.4 * Math.max(0, ls0[i] - r.laborShare[i][t - 1]) : 0), 0.04, 0.3);
          target.publicOwn = Math.max(c.levers.publicOwn, target.publicOwn);
        }
        if (year >= P.politics.decideYear) Object.assign(target, P.politics.pins[c.key] ?? {});
      }
      if (sov[i] > 0) { target.ubi *= 0.7; }
      const speed = t === 0 ? 1 : 0.35; // reforms phase in over about three years
      for (const k of LEVER_KEYS) lev[i][k] += (target[k] - lev[i][k]) * (k === 'hours' ? 0.15 : speed);
    }
    const usX = lev[IDX.US].exportCtrl;

    // ---------------- demography, labour supply, adoption
    let leFront = 0;
    for (let i = 0; i < NR; i++) leFront = Math.max(leFront, LE[i]);
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      if (t > 0) {
        // migration: destinations restrict inflows under protectionist-populist governments
        const mig = c.mig > 0 && regime[i] === 'POP' ? c.mig * 0.4 : c.mig;
        const access = clamp(adopt[i] + 0.3, 0, 1); // new medicine reaches poorer regions later
        demoStep(i, P0, P1, P2, TFR[i], LE[i], mig, t, medP * access);
        // life expectancy: the frontier trend, catch-up by lagging regions, and AI-accelerated medicine near a soft ceiling
        const room = clamp(1 - (LE[i] - 80) / Math.max(5, P.demo.leMax - 80), 0, 1);
        LE[i] += P.demo.leTrend * clamp(1 - (LE[i] - 84) / 16, 0.3, 1.2) + 0.006 * Math.max(0, leFront - LE[i]) + P.demo.leAsi * medP * access * room;
        // fertility: regions above the long-run level decline toward it; very-low-fertility regions recover only part of the way
        const L = clamp(P.demo.tfrLong + P.demo.tfrAsi * aP, 0.6, 3);
        const tLong = c.tfr > L ? L : c.tfr + P.demo.rebound * (L - c.tfr);
        const tTarget = tLong + (c.tfr - tLong) * Math.exp(-t / Math.max(5, P.demo.tfrSpeed));
        TFR[i] += 0.15 * (clamp(tTarget + P.society.fertility * 0.4 * (Wb[i] - 1), 0.6, 6) - TFR[i]);
        hc[i] *= 1.004;
        hours[i] += 0.15 * (lev[i].hours - hours[i]);
      }
      // healthy longevity: extra healthy years at 65 keep a growing share of the 65+ group in midlife health and activity
      {
        const r65 = Math.max(8, LE[i] - 52), r650 = Math.max(8, LE0[i] - 52);
        yo[i] = clamp((P.demo.health * Math.max(0, r65 - r650)) / r65, 0, 0.85);
        p2eff[i] = c.p2 + yo[i] * Math.max(0, P.demo.oldWork * c.p1 - c.p2);
      }
      LF[i] = Math.max(0.2 * P1[i], (c.p1 * P1[i] + p2eff[i] * P2[i]) * motiv[i] - Disc[i]);
      const u = c.u0 + Ust[i] / Math.max(1, LF[i]) + ucyc[i];
      E[i] = LF[i] * (1 - clamp(u, 0, 0.6));
      Lc[i] = E[i] * phic[i] * hours[i] * hc[i];
      Lp[i] = E[i] * (1 - phic[i]) * hours[i] * hc[i];
      if (t === 0) { Xc0[i] = Lc[i]; Xp0[i] = Lp[i]; }
      const brake = (1 - 0.6 * lev[i].regulate) * (0.6 + 0.4 * aP); // without ASI, organisations absorb AI only so far
      const speed = P.ai.adoptSpeed * (0.06 + 0.22 * aP) / (1 + 0.15 * c.adoptLag);
      if (t > 0) adopt[i] += speed * (brake - adopt[i]);
      thc[i] = cogT * clamp(adopt[i], 0, 1);
      thp[i] = physT * clamp(adopt[i], 0, 1);
    }

    // ---------------- TFP, damages, productive capacity scale
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      if (t > 0) A[i] *= 1 + gFrontier + (gA0[i] - gFrontier) * Math.exp(-t / 35) + (1 - alpha[i]) * P.asi.sci * sciP * clamp(adopt[i] + 0.3, 0, 1);
      const d2 = P.climate.damage === 'moderate' ? 0.0023 : P.climate.damage === 'high' ? 0.008 : 0.0023;
      let D = d2 * (temp * temp - 1.96);
      if (P.climate.damage === 'threshold') D += 0.03 * Math.max(0, temp - 2) ** 2;
      dmg[i] = clamp(c.dmg * D, 0, 0.6);
      const tariffLoss = 0.35 * lev[i].tariff;
      Z[i] = (Y0[i] / (1 - 0.35 * c.levers.tariff)) * A[i] * Math.pow(K[i] / K0[i], alpha[i]) * (1 - dmg[i]) * (1 - tariffLoss);
    }

    // ---------------- electricity: demand, shortfall, utilisation
    const chipPerf = Pf;
    let powerShortWorld = 0, elecDemWorld = 0, dcWorld = 0;
    const baseDem = f64(), aiDem = f64(), robDem = f64(), onsite = f64();
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      // electricity for the rest of the economy follows its physical output (AI services are counted as data centres)
      const yRatio = t === 0 ? 1 : physOut[i] / physOut0[i];
      const baseTarget = (c.elec - c.dc * 0.35) * Math.pow(Math.max(0.2, yRatio), c.elas) * Math.pow(1.006, t) * (1 - 0.2 * sciP) * Math.pow(elecP[i], -0.3);
      // appliances, plants and vehicles change slowly: demand closes a third of the gap each year
      baseDem[i] = t === 0 ? baseTarget : baseDemPrev[i] + (baseTarget - baseDemPrev[i]) / 3;
      baseDemPrev[i] = baseDem[i];
      aiDem[i] = Chost[i] * kw * 8.76 * 0.8;
      robDem[i] = R[i] * ROBOT_MWH;
      const dem = baseDem[i] + aiDem[i] + robDem[i];
      const cap = Ecl[i] + Efo[i];
      const sf = Math.max(0, dem - cap);
      const newDem = aiDem[i] + robDem[i];
      const sfNew = Math.min(newDem, sf * P.power.aiPriority);
      const sfBase = sf - sfNew;
      // AI campuses and robots can always run part of their load on site (behind-the-meter gas, batteries)
      utilNew[i] = newDem > 0 ? Math.max(0.2, 1 - sfNew / newDem) : 1;
      onsite[i] = Math.max(0, (utilNew[i] - (1 - sfNew / Math.max(1e-9, newDem)))) * newDem;
      Efac[i] = Math.pow(clamp(1 - sfBase / baseDem[i], 0.3, 1), 0.6);
      // scarcity of capacity, plus fuel costs for the fossil share (gas and coal prices relative to 2026)
      elecP[i] += 0.3 * (1 + 3 * Math.max(0, dem / cap - 0.97) + 0.4 * (Efo[i] / cap) * (comS.fuelIdx[i] - 1) - elecP[i]);
      r.elecDemand[i][t] = dem; r.elecSupply[i][t] = cap; r.elecServed[i][t] = dem - sf; r.elecPrice[i][t] = elecP[i];
      r.dcShare[i][t] = (c.dc * 0.65 * Math.pow(1.03, t) + aiDem[i] * utilNew[i]) / Math.max(1, dem - sf);
      r.aiElecShare[i][t] = (aiDem[i] * utilNew[i]) / Math.max(1, dem - sf);
      powerShortWorld += sf; elecDemWorld += dem; dcWorld += aiDem[i] * utilNew[i] + c.dc * 0.65 * Math.pow(1.03, t);
      Z[i] *= Efac[i];
    }

    // ---------------- AI services market (two pools)
    const r_ = (i: number) => (t > 0 ? r.rate[i][t - 1] : CAL[i].rate + 0.02);
    const annualPerH100e = (i: number) => (HW0 / chipPerf + INFRA_PER_KW * kw) * (Math.max(0.02, r_(i)) + 1 / P.compute.life + 0.02) + kw * 8.76 * 0.8 * ELEC_PRICE0 * elecP[i];
    const supplyFte = [0, 0];
    for (let i = 0; i < NR; i++) supplyFte[POOL[i]] += Chost[i] * utilNew[i] * fte;
    for (let pool = 0; pool < 2; pool++) supplyFte[pool] += Corb[pool] * 0.95 * fte;
    const demCost = f64();
    const pCost = [0, 0];
    for (let pool = 0; pool < 2; pool++) {
      // cost-based price from the pool's largest owner
      const owner = pool === 0 ? IDX.US : IDX.CN;
      pCost[pool] = (annualPerH100e(owner) * (1 + P.compute.markup)) / fte;
    }
    for (let i = 0; i < NR; i++) {
      // AI demand at cost, holding robots at last year's level
      Qp[i] = R[i] * utilNew[i] * rFte;
      demCost[i] = demand(i, 'c', pCost[POOL[i]], Lc[i], Lp[i], thc[i], thp[i], 0, Qp[i], 400 * Math.max(1, Lc[i]));
    }
    const idle = [0, 0], scarcity = [1, 1], demPool = [0, 0];
    for (let i = 0; i < NR; i++) demPool[POOL[i]] += demCost[i];
    for (let pool = 0; pool < 2; pool++) {
      const S = supplyFte[pool], D = demPool[pool];
      if (D <= S || D === 0) { idle[pool] = S > 0 ? 1 - D / S : 0; aiPrice[pool] = pCost[pool]; scarcity[pool] = 1; }
      else { scarcity[pool] = D / Math.max(1e-9, S); aiPrice[pool] = pCost[pool] * Math.min(6, Math.pow(scarcity[pool], 0.5)); }
    }
    for (let i = 0; i < NR; i++) Qc[i] = demCost[i] / Math.max(1, scarcity[POOL[i]]);

    // ---------------- production at the market allocation
    const inc = { W: f64(), FA: f64(), FR: f64(), FK: f64(), fee: f64(), Hc: f64(), Hp: f64(), Sc: f64() };
    for (let i = 0; i < NR; i++) {
      prod(i, Lc[i], Lp[i], thc[i], thp[i], Qc[i], Qp[i]);
      Ypot[i] = pY;
      const lab = (1 - alpha[i]) * pY;
      inc.Hc[i] = lab * pSc * pHc; inc.Hp[i] = lab * (1 - pSc) * (1 - PHI) * pHp;
      inc.W[i] = inc.Hc[i] + inc.Hp[i];
      inc.FA[i] = lab * pSc * (1 - pHc);
      inc.FR[i] = lab * (1 - pSc) * (1 - PHI) * (1 - pHp);
      inc.FK[i] = alpha[i] * pY + lab * (1 - pSc) * PHI; // capital and land
      inc.fee[i] = Math.min(inc.FA[i], aiPrice[POOL[i]] * Qc[i]);
      inc.Sc[i] = pSc;
      physOut[i] = pY * (1 - pSc * (1 - pHc)); // output not attributable to AI services
      if (t === 0) physOut0[i] = physOut[i];
      // displacement: human FTE leaving automatable tasks
      const lca = Math.max(0, thc[i] * Lc[i] - (1 - thc[i]) * Qc[i]);
      const lpa = Math.max(0, thp[i] * Lp[i] - (1 - thp[i]) * Qp[i]);
      if (t > 0) {
        // Workers pushed out of automated tasks. About half move within their employer or retire;
        // the rest pass through unemployment, and firms cannot restructure faster than ~5% of jobs a year.
        const disp = Math.min(0.05 * LF[i], 0.5 * (Math.max(0, Lca[i] - lca) + Math.max(0, Lpa[i] - lpa)) / Math.max(0.3, hours[i] * hc[i]));
        // re-employment is fast when human work is scarce (wages rising) and slow when it is not
        const wNow = ((1 - alpha[i]) * pY * (pSc * pHc + (1 - pSc) * pHp)) / Math.max(1, E[i]);
        const wPast = wHist[i].length ? wHist[i][Math.max(0, wHist[i].length - 3)] : wNow;
        const lam = clamp(0.2 + 0.3 * lev[i].retrain + 0.35 * clamp(Math.log(wNow / wPast) + 0.3, 0, 1), 0.12, 0.8);
        // long spells without work wear down motivation: some of the jobless stop looking (more when meaning is low)
        const quit = Ust[i] * 0.12 * P.society.motivation * (1.6 - M[i]);
        Disc[i] = Disc[i] * 0.93 + quit;
        Ust[i] = Math.min(Ust[i] * (1 - lam) - quit + disp, 0.35 * LF[i]);
        r.engaged[i][t] = disp; // temporary: displacement flow, overwritten below
        wHist[i].push(wNow);
      } else { r.engaged[i][t] = 0; wHist[i].push(((1 - alpha[i]) * pY * (pSc * pHc + (1 - pSc) * pHp)) / Math.max(1, E[i])); }
      Lca[i] = lca; Lpa[i] = lpa;
    }
    // AI fee revenue to owners in each pool, by owned (powered) compute
    const ownPool = [0, 0];
    for (let i = 0; i < NR; i++) ownPool[POOL[i]] += Cown[i];
    const feePool = [0, 0];
    for (let i = 0; i < NR; i++) feePool[POOL[i]] += inc.fee[i];
    const feeRev = f64();
    for (let i = 0; i < NR; i++) feeRev[i] = ownPool[POOL[i]] > 0 ? feePool[POOL[i]] * (Cown[i] / ownPool[POOL[i]]) : 0;

    // ---------------- investment decisions
    // robots: demand at user cost (holding AI at its current level)
    // material costs: the world composite, and what Western-exposed buyers pay under China's export controls
    const msMix = 0.5 * (minScar + westScar);
    const scarR = (i: number) => minScar * (1 + EXPOSE[CAL[i].key] * (westScar / Math.max(1e-9, minScar) - 1));
    const robotPrice = Math.max(P.robots.priceFloor * (1 + 0.5 * Math.max(0, msMix - 1)), ROBOT_PRICE0 * Math.pow(cumRobots / 0.3, -Math.log2(1 / (1 - P.robots.learn))));
    const desR = f64();
    for (let i = 0; i < NR; i++) {
      const cost = (robotPrice * (Math.max(0.02, r_(i)) + 1 / 7) + ROBOT_UPKEEP + ROBOT_MWH * ELEC_PRICE0 * elecP[i]) / Math.max(0.05, rFte);
      const q = demand(i, 'p', cost, Lc[i], Lp[i], thc[i], thp[i], Qc[i], 0, 30 * Math.max(1, Lp[i]));
      const Rstar = q / Math.max(0.05, rFte);
      desR[i] = clamp(Rstar - R[i] * (1 - 1 / 7), 0, 2 * R[i] + 0.02) * (1 - 0.5 * bust[i]);
    }
    // compute: owners target next year's demand at cost, extrapolating recent growth
    const fNext = fteAt(year + 1);
    const desiredC = [0, 0], supplyC = [0, 0], purchC = [0, 0], markupC = [1, 1];
    const S = S0 * V * Pf;
    const cnDom = S * cnShare, west = S - cnDom;
    const hostPool = [0, 0];
    for (let i = 0; i < NR; i++) hostPool[POOL[i]] += Chost[i];
    for (let pool = 0; pool < 2; pool++) {
      const growth = aiDemPrev[pool] > 0 ? demPool[pool] / aiDemPrev[pool] - 1 : 0;
      const gExp = clamp(0.5 * growth, 0, 0.5) * (pool === 0 ? 1 - 0.8 * bust[IDX.US] : 1 - 0.8 * bust[IDX.CN]);
      const target = (demPool[pool] / Math.max(1e-6, fNext)) * (1 + gExp);
      // close half the gap to the target each year, always replacing at least half of retiring chips
      const keep = ownPool[pool] * (1 - 1 / P.compute.life);
      desiredC[pool] = Math.max(0.5 * ownPool[pool] / P.compute.life, 0.5 * (target - keep) + ownPool[pool] / P.compute.life * (target > keep ? 1 : 0.5));
      aiDemPrev[pool] = demPool[pool];
    }
    // Power gates deployment: new chips and robots are installed only where next year's grid (plus ~5% on-site
    // generation) can carry them. What cannot be powered waits, and tells the power planners what to build.
    const kwNext = kw * (1 - P.compute.effGain * Math.exp(-t / 15));
    const ratioP = f64();
    const wantC = [0, 0];
    for (let i = 0; i < NR; i++) {
      const capNext = Ecl[i] + Efo[i] + pipe[i][0] - 0.012 * Efo[i];
      const existing = Chost[i] * (1 - 1 / P.compute.life) * kwNext * 7.0 + R[i] * (1 - 1 / 7) * ROBOT_MWH;
      const headroom = capNext * 1.05 - baseDem[i] * 1.02 - existing;
      const hShare = hostPool[POOL[i]] > 0 ? Chost[i] / hostPool[POOL[i]] : 0;
      const wantAI = desiredC[POOL[i]] * hShare * kwNext * 7.0;
      const wantR = desR[i] * ROBOT_MWH;
      ratioP[i] = wantAI + wantR > 0 ? clamp(headroom / (wantAI + wantR), 0, 1) : 1;
      pending[i] = (wantAI + wantR) * (1 - ratioP[i]);
      desR[i] *= ratioP[i];
      wantC[POOL[i]] += desiredC[POOL[i]] * hShare * ratioP[i];
    }
    // Orbital data centres: chips in orbit need no grid. They take power-gated demand when AI revenue covers their cost,
    // and part of ordinary demand once they are cheaper than ground data centres. Launch mass and factory ramp cap them.
    const orbShare = [0, 0];
    let orbGwAdd = 0;
    const kgKw = SP.odc.kgPerKw * Math.pow(1 - 0.03 - 0.03 * boostP, Math.max(0, year - SP.odc.start)) * (1 - isf);
    const kgKwNow = Math.max(8 * (1 - isf), kgKw);
    const satHw = Math.max(2000, SAT_HW0 * Math.pow(orbCumGw / 0.05, -Math.log2(1 / 0.85)));
    const orbInfra = ((launchCost * kgKwNow + satHw) * (orbCumGw > 10 ? 1 + 0.6 * Math.log10(orbCumGw / 10) : 1)) / 1e6; // $M per kW; crowded orbits cost more
    const odcLive = SP.on && SP.odc.on && year >= SP.odc.start && kessAge >= 3;
    if (odcLive) odcAddCap *= 1 + SP.odc.ramp + 0.3 * boostP;
    const gwBudget = odcLive ? Math.min(odcAddCap, odcAvail / (kgKwNow * 1000)) : 0;
    let gwLeft = gwBudget;
    for (let pool = 0; pool < 2; pool++) {
      const pre = desiredC[pool];
      gated[pool] = pre > 0 ? 1 - wantC[pool] / pre : 0;
      desiredC[pool] = wantC[pool];
      if (!odcLive) continue;
      const owner = pool === 0 ? IDX.US : IDX.CN;
      const rP = Math.max(0.02, r_(owner));
      const orbAnnual = ((HW0 / Pf) * 1.1 + kwNext * orbInfra) * (rP + 1 / ODC_LIFE + 0.02);
      const terrAnnual = annualPerH100e(owner);
      const rev = aiPrice[pool] * fNext;
      const okGated = clamp((rev / orbAnnual - 1) / 0.5, 0, 1);
      // inference near users, data sovereignty and operations keep most compute on the ground: the cost-driven switch fades
      // as orbit approaches a third of the bloc's compute; power-gated demand can still go up, to half
      let ground = 0;
      for (let i = 0; i < NR; i++) if (POOL[i] === pool) ground += Chost[i];
      const inOrbit = Corb[pool] / Math.max(1e-9, Corb[pool] + ground);
      const cheap = (clamp(1.5 * (0.9 - orbAnnual / terrAnnual), 0, 0.2) + 0.01) * clamp((0.35 - inOrbit) / 0.1, 0, 1); // +1%: sovereign, edge and latency-tolerant uses
      const gatedChips = Math.max(0, pre - wantC[pool]);
      const maturity = scurve(year, SP.odc.start, 12);
      let want = maturity * (gatedChips * okGated * clamp((0.5 - inOrbit) / 0.1, 0, 1) + wantC[pool] * cheap);
      const poolCap = gwBudget * (pool === 0 ? 1 - cnLaunch : cnLaunch);
      want = Math.min(want, Math.min(poolCap, gwLeft) / Math.max(1e-6, kwNext));
      gwLeft -= want * kwNext;
      orbGwAdd += want * kwNext;
      const fromGated = Math.min(want, gatedChips * okGated * maturity * clamp((0.5 - inOrbit) / 0.1, 0, 1));
      desiredC[pool] = wantC[pool] + fromGated;
      orbShare[pool] = desiredC[pool] > 0 ? want / desiredC[pool] : 0;
    }
    const cnImports = Math.min(Math.max(0, desiredC[1] - cnDom), (1 - usX) * 0.3 * west);
    supplyC[0] = west - cnImports; supplyC[1] = cnDom + cnImports;
    for (let pool = 0; pool < 2; pool++) {
      const ratio = desiredC[pool] / Math.max(1e-6, supplyC[pool]);
      markupC[pool] = clamp(Math.pow(Math.max(1, ratio), 0.4), 1, 3);
      const finance = pool === 0 ? 1 - 0.6 * bust[IDX.US] : 1 - 0.6 * bust[IDX.CN];
      purchC[pool] = Math.min(desiredC[pool], supplyC[pool]) * finance;
      exPrev[pool].push(ratio); exPrev[pool].shift();
    }
    chipGwY = (purchC[0] + purchC[1]) * kw; // GW of AI chips installed this year
    const purchR = f64(), capexC = f64(), chipRent = f64();
    for (let i = 0; i < NR; i++) {
      const pool = POOL[i];
      purchR[i] = ownPool[pool] > 0 ? purchC[pool] * (Cown[i] / ownPool[pool]) : 0;
      const hw = (HW0 / Pf) * markupC[pool];
      capexC[i] = purchR[i] * (hw + kw * ((1 - orbShare[pool]) * INFRA_PER_KW + orbShare[pool] * orbInfra));
    }
    // chip-maker rents: West pool to US designers and East Asian fabs, China pool to China
    for (let pool = 0; pool < 2; pool++) {
      const rent = purchC[pool] * (HW0 / Pf) * (markupC[pool] - 1 + 0.3);
      if (pool === 0) { chipRent[IDX.US] += 0.6 * rent; chipRent[IDX.EAA] += 0.4 * rent; } else chipRent[IDX.CN] += rent;
    }
    // robots: global production capacity rations what can be powered
    let desRsum = 0;
    for (let i = 0; i < NR; i++) desRsum += desR[i];
    const robotRatio = desRsum / Math.max(1e-6, Rprod);
    const markupR = clamp(Math.pow(Math.max(1, robotRatio), 0.5), 1, 3);
    const robotScale = Math.min(1, Rprod / Math.max(1e-9, desRsum));
    const capexR = f64(), robotRent = f64();
    let robotsBuilt = 0;
    for (let i = 0; i < NR; i++) {
      const b = desR[i] * robotScale;
      robotsBuilt += b;
      capexR[i] = b * robotPrice * markupR;
      R[i] = R[i] * (1 - 1 / 7) + b;
    }
    for (let i = 0; i < NR; i++) robotRent[i] = robotsBuilt * robotPrice * (markupR - 1 + 0.15) * CAL[i].robotProd;

    // power: plan capacity so that demand is met after the build lag
    const capexE = f64();
    let builtWorld = 0;
    powerAddW = 0; cleanAddW = 0;
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      const cap = Ecl[i] + Efo[i];
      const dem = baseDem[i] + aiDem[i] + robDem[i];
      const lagYrs = clamp(Math.round(P.power.lag - (lev[i].powerBuild > 1.4 ? 1 : 0) - (aP > 0.5 ? P.power.asiBoost : 0)), 1, 8);
      const back = Math.min(3, t);
      const desiredGrowth = t > 0 ? clamp(Math.pow(dem / Math.max(1, r.elecDemand[i][t - back]), 1 / back) - 1, -0.02, 0.25) : 0.03;
      const future = (dem + pending[i]) * Math.pow(1 + desiredGrowth, lagYrs) * 1.05;
      let inPipe = 0;
      for (let k = 0; k < pipe[i].length; k++) inPipe += pipe[i][k];
      const maxBuild = BUILD_MAX[c.key] * P.power.build * lev[i].powerBuild * (1 + P.power.asiBoost * apP) * cap / (1 + 2 * Math.max(0, scarR(i) - 1));
      const retire = 0.012 * Efo[i];
      const add = clamp(future - cap - inPipe + retire, 0, maxBuild);
      pipe[i][Math.min(pipe[i].length - 1, lagYrs - 1)] += add;
      capexE[i] = add * POWER_COST * (1 + Math.max(0, scarR(i) - 1));
      builtWorld += add;
      // arrivals
      const arrive = pipe[i][0];
      for (let k = 0; k < pipe[i].length - 1; k++) pipe[i][k] = pipe[i][k + 1];
      pipe[i][pipe[i].length - 1] = 0;
      const rush = clamp((dem - cap) / cap * 5, 0, 1);
      const cleanNew = clamp(CLEAN_NEW[c.key] + 0.012 * t + 0.1 * sciP, 0, 0.98) * (1 - 0.25 * rush);
      Efo[i] = Efo[i] - retire + arrive * (1 - cleanNew);
      Ecl[i] += arrive * cleanNew;
      // part of new clean capacity is nuclear (more once AI campuses want firm power); old reactors retire slowly
      Enuc[i] = Math.min(Ecl[i], Enuc[i] * (1 - 0.012) + arrive * cleanNew * nuclearNew(c.key, aP));
      powerAddW += arrive; cleanAddW += arrive * cleanNew;
    }

    // Space solar: grid plants once the first one is built; programmes add capacity while the cost is within reach,
    // markets add more once it beats the value of firm clean power. Launch mass caps it.
    let sbspTWhAdd = 0;
    {
      const sbspLive = SP.on && SP.sbsp.on && year >= SP.sbsp.start && kessAge >= 2;
      const kgS = SP.sbsp.kgPerKw * Math.pow(0.98 - 0.02 * boostP, Math.max(0, year - SP.sbsp.start)) * (1 - isf);
      const hwS = Math.max(1500, SBSP_HW0 * Math.pow(sbspCumGw / 0.1, -Math.log2(1 / 0.85)));
      const capexKw = launchCost * Math.max(4, kgS) + hwS + RECTENNA; // $/kW
      sbspLcoe = (capexKw * (0.05 + 1 / 25 + 0.02)) / 7.9; // $/MWh at 90% capacity factor
      if (sbspLive) {
        sbspAddCap *= 1.2 + 0.06 * boostP; // industrial ramp of plants a year
        let wantGw = 0;
        const want = f64();
        for (let i = 0; i < NR; i++) {
          if (!SBSP_SITE[CAL[i].key]) continue;
          const value = 80 * elecP[i] * 1.5 * SP.sbsp.support; // $/MWh for firm clean power, with policy premium
          // programmes build while the cost is within 3× of value; markets take the full ramp once it is below value
          want[i] = SBSP_SITE[CAL[i].key] * sbspAddCap * (sbspLcoe < value ? 1 : sbspLcoe < 3 * value ? 0.4 : 0);
          // receivers need land and grids need firm-power balance: at most 15% of a region's electricity from space
          want[i] = Math.min(want[i], Math.max(0, 0.15 * r.elecDemand[i][t] - sbspGw[i] * 7.9) / 7.9);
          wantGw += want[i];
        }
        const scale = wantGw > 0 ? Math.min(1, sbspAvail / (Math.max(4, kgS) * 1000 * wantGw)) : 0;
        if (!firsts.sbsp && wantGw * scale > 0) {
          let lead = 0;
          for (let i = 1; i < NR; i++) if (want[i] > want[lead]) lead = i;
          firsts.sbsp = true; ev(year, CAL[lead].key, 'space', `First grid-scale space-solar plants (${CAL[lead].short} leads)`);
        }
        for (let i = 0; i < NR; i++) {
          const add = want[i] * scale;
          if (add <= 0) continue;
          sbspGw[i] += add; sbspCumGw += add; sbspTWhAdd += add * 7.9;
          Ecl[i] += add * 7.9;
          capexE[i] += add * capexKw * 1e-6; // $T
          // launch and hardware margins to the space industry
          for (const [reg, w] of SPACE_PROV_W) spaceRent[IDX[reg]] += 0.25 * add * capexKw * 1e-6 * w * (POOL[i] === 0 ? 1 : 0);
          for (const [reg, w] of SPACE_PROV_C) spaceRent[IDX[reg]] += 0.25 * add * capexKw * 1e-6 * w * (POOL[i] === 1 ? 1 : 0);
        }
        if (sbspCumGw >= 10 && !firsts.sbsp10) { firsts.sbsp10 = true; ev(year, 'World', 'space', '10 GW of space solar delivering to grids'); }
      }
    }
    // orbital data-centre hardware and launch margins
    for (let pool = 0; pool < 2; pool++) {
      const spend = purchC[pool] * orbShare[pool] * kw * orbInfra; // $T
      for (const [reg, w] of pool === 0 ? SPACE_PROV_W : SPACE_PROV_C) spaceRent[IDX[reg]] += 0.25 * spend * w;
    }
    // lunar and Mars programmes are government spending by the funders
    for (const [reg, w] of MOON_FUND) spaceGov[IDX[reg]] = w * moonSpend;
    for (const [reg, w] of MARS_FUND) spaceGov[IDX[reg]] += w * marsSpend;

    // ---------------- incomes, government, demand
    const capRent = f64();
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      const L_ = lev[i];
      const rr = t > 0 ? r.rate[i][t - 1] : c.rate + 0.02;
      // private capital-type income: conventional capital, AI surplus kept by users, robot income, fees and rents received
      const aiSurplus = inc.FA[i] - inc.fee[i];
      const aiRelated = aiSurplus + inc.FR[i] + feeRev[i] + chipRent[i] + robotRent[i];
      const publicAI = L_.publicOwn * aiRelated;
      const privK = inc.FK[i] + aiRelated - publicAI;
      capRent[i] = aiRelated;
      const gni = Ypot[i] - inc.fee[i] + feeRev[i] + chipRent[i] + robotRent[i] + spaceRent[i] + comS.tot[i];
      const adults = P1[i] + P2[i];
      const pop = P0[i] + P1[i] + P2[i];
      const uRate = c.u0 + Ust[i] / Math.max(1, LF[i]) + ucyc[i];
      const avgWage = inc.W[i] / Math.max(1, E[i]);
      // the universal transfer is an AI dividend: it reaches its full rate once AI and robot income is ~1/3 of output
      const aiShareNow = (inc.FA[i] + inc.FR[i]) / Ypot[i];
      const ubi = L_.ubi * Math.min(1, 0.15 + 2.5 * aiShareNow) * (gni / pop) * adults;
      const retired = P2[i] * (1 - yo[i] * P.demo.pensionIdx); // pension age rises with part of the healthy-life gain
      const pens = c.pens * Ypot[i] * ((retired / pop) / c.s65) * Math.sqrt(Math.max(0.05, inc.W[i] / Ypot[i]) / c.ls);
      const benefits = c.ben * avgWage * (LF[i] * uRate);
      const programs = (0.02 * L_.roles + 0.01 * L_.retrain) * Ypot[i];
      const gserv = c.gserv * Ypot[i] * (sov[i] > 0 ? 0.92 : 1);
      const taxL = c.tauL * inc.W[i];
      const aiTaxRate = Math.max(c.tauK, L_.aiTax);
      const taxK = c.tauK * inc.FK[i] + aiTaxRate * (aiRelated - publicAI);
      const interest = rr * Dg[i];
      if (t === 0) { otherSpend[i] = (-c.pb * Ypot[i] - (gserv + pens + benefits + programs + ubi - taxL - taxK - publicAI)) / Ypot[i]; debt0[i] = c.debt; }
      // fiscal reaction: each 10 pp of debt above the 2026 level tightens the primary balance by 0.6 pp (half under populists)
      if (t > 0) {
        const x = Dg[i] / Math.max(1e-9, lastY[i]) - debt0[i];
        const want = clamp((regime[i] === 'POP' ? 0.03 : 0.06) * x + 0.06 * Math.max(0, x - 0.6), -0.02, 0.12);
        fiscAdj[i] += 0.3 * (want - fiscAdj[i]);
      }
      const other = (otherSpend[i] - fiscAdj[i]) * Ypot[i] + spaceGov[i];
      const primary = taxL + taxK + publicAI + comS.totGov[i] - (gserv + pens + benefits + programs + ubi + other);
      // household disposable income: bottom 90% and top 10%
      const transfers = pens + benefits + ubi;
      const b90 = (1 - c.wtop) * inc.W[i] * (1 - c.tauL) + c.bown * (inc.FK[i] * (1 - c.tauK) + (aiRelated - publicAI) * (1 - aiTaxRate)) + 0.95 * transfers;
      const top = c.wtop * inc.W[i] * (1 - c.tauL) + (1 - c.bown) * (inc.FK[i] * (1 - c.tauK) + (aiRelated - publicAI) * (1 - aiTaxRate)) + 0.05 * transfers;
      // demand: consumption, investment, government, net exports of AI services, chips and robots
      const fin = 1 - 0.15 * bust[i] - (sov[i] > 0 ? 0.05 : 0);
      const aiCapexAdd = 0.5 * (capexC[i] + capexR[i]);
      const Itot = c.sinv * Ypot[i] * fin + aiCapexAdd;
      const IK = Math.max(0.02 * Ypot[i], Itot - capexC[i] - capexR[i] - capexE[i]);
      const Cons = 0.92 * b90 + (0.45 - 0.1 * bust[i]) * top;
      const robotImports = capexR[i] * (1 - c.robotProd), chipImports = capexC[i] * 0.6;
      const NX = feeRev[i] - inc.fee[i] + chipRent[i] + robotRent[i] + spaceRent[i] + comS.tot[i] + robotsBuilt * robotPrice * markupR * c.robotProd - robotImports - chipImports * (c.key === 'EAA' ? 0.5 : 1);
      const G = gserv + programs + other;
      if (t === 0) cAdj[i] = (Ypot[i] - (Cons + IK + capexC[i] + capexR[i] + capexE[i] + G + NX)) / Ypot[i];
      const AD = Cons + IK + capexC[i] + capexR[i] + capexE[i] + G + NX + cAdj[i] * Ypot[i];
      const rawGap = clamp(1 - AD / Ypot[i], -0.2, 0.5);
      const mpEff = rr > -0.005 ? 0.7 : 0.35; // monetary policy offsets most of a demand shortfall
      const gap = Math.max(0, rawGap) * (1 - mpEff);
      const gapS = t === 0 ? 0 : 0.5 * (r.gdpPot[i][t - 1] > 0 ? Math.max(0, 1 - r.gdp[i][t - 1] / r.gdpPot[i][t - 1]) : 0) + 0.5 * gap;
      Yact[i] = Ypot[i] * (1 - gapS);
      ucyc[i] = 0.5 * gapS;
      const overheat = Math.max(0, -rawGap);
      // capital, debt, rates
      K[i] = K[i] * 0.95 + IK;
      Dg[i] = Math.max(0, Dg[i] - primary * (1 - gapS) + interest + (bustAge[i] === 0 ? 0.3 * 0.25 * Dai[i] : 0));
      const aiRev = feeRev[i] + chipRent[i];
      const ds = clamp(P.finance.debtShare + 0.2 * (capexC[i] / Math.max(1e-6, aiRev) - 1), 0.1, 0.8);
      Dai[i] = Dai[i] * (bustAge[i] === 0 ? 0.75 : 1) * 0.88 + ds * capexC[i];
      gYhist[i].push(t > 0 ? Yact[i] / lastY[i] - 1 : c.gTrend);
      const g5 = gYhist[i].slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, gYhist[i].length);
      const debtY = Dg[i] / Yact[i];
      const tol = c.ftol * P.finance.sovTol;
      const rate = clamp(c.rate + 0.3 * clamp(g5 - c.gTrend, -0.03, 0.06) + 0.02 * Math.max(0, debtY - 0.8 * tol) + 0.025 * bust[i] + (sov[i] > 0 ? 0.03 : 0) + 0.5 * overheat, -0.02, 0.12);
      // sovereign stress when debt is above tolerance and the rate exceeds growth
      if (sov[i] > 0) sov[i]--;
      else if (t > 0 && debtY > 1.5 * tol) {
        // restructuring or inflation: a 30% haircut, three years of spreads and austerity
        Dg[i] *= 0.7; sov[i] = 3;
        ev(year, c.key, 'sovereign', `Sovereign debt crisis in ${c.short}: debt ${Math.round(debtY * 100)}% of GDP is restructured`);
      } else if (t > 0 && debtY > tol && rate > g5 && rng.uniform() < 0.15) { sov[i] = 3; ev(year, c.key, 'sovereign', `Sovereign stress in ${c.short}: debt ${Math.round(debtY * 100)}% of GDP`); }
      // records
      const shareTop = top / Math.max(1e-9, b90 + top);
      if (t === 0) { b90pc0[i] = b90 / pop; top0[i] = shareTop; gservpc0[i] = gserv / pop; ls0[i] = inc.W[i] / Ypot[i]; wcp0[i] = (inc.Hc[i] / Math.max(1, E[i] * phic[i])) / (inc.Hp[i] / Math.max(1, E[i] * (1 - phic[i]))); wageRef[i] = avgWage; }
      wcPeak[i] = Math.max(wcPeak[i], avgWage);
      r.gdp[i][t] = Yact[i]; r.gdpPot[i][t] = Ypot[i]; r.gni[i][t] = gni * (1 - gapS);
      r.gdpPc[i][t] = (Yact[i] / pop) * 1e6;
      r.growth[i][t] = t > 0 ? Yact[i] / lastY[i] - 1 : c.gTrend;
      r.laborShare[i][t] = inc.W[i] / Ypot[i];
      r.wageIdx[i][t] = avgWage / wageRef[i];
      r.b90Inc[i][t] = ((b90 / pop) / b90pc0[i]);
      r.top10[i][t] = shareTop; r.b90Share[i][t] = 1 - shareTop;
      r.aiIncomeShare[i][t] = (inc.FA[i] + inc.FR[i]) / Ypot[i];
      r.aiCapex[i][t] = capexC[i] / Yact[i]; r.robotCapex[i][t] = capexR[i] / Yact[i];
      r.investShare[i][t] = (IK + capexC[i] + capexR[i] + capexE[i]) / Yact[i];
      r.govDebt[i][t] = debtY; r.deficit[i][t] = (interest - primary) / Ypot[i];
      r.aiDebt[i][t] = Dai[i] / Yact[i]; r.rate[i][t] = rate; r.bust[i][t] = bust[i];
      r.unemp[i][t] = clamp(c.u0 + Ust[i] / Math.max(1, LF[i]) + ucyc[i], 0, 0.6);
      r.employment[i][t] = E[i];
      r.particip[i][t] = LF[i] / (P1[i] + 0.3 * P2[i]);
      r.hours[i][t] = hours[i];
      // motivation for next year: generous transfers relative to wages and lost meaning lower participation
      const netWage = avgWage * (1 - c.tauL);
      const RR = (ubi / Math.max(1, adults)) / Math.max(1e-9, netWage);
      motiv[i] = clamp((1 - 0.6 * P.society.motivation * Math.max(0, RR - 0.25) - 0.5 * P.society.motivation * Math.max(0, 0.62 - M[i])) * Math.pow(clamp(avgWage / wcPeak[i], 0.05, 1), 0.1 * P.society.motivation), 0.55, 1.05);
      // occupational mobility toward the relatively better-paid bundle
      const wc = inc.Hc[i] / Math.max(1, E[i] * phic[i]), wp = inc.Hp[i] / Math.max(1, E[i] * (1 - phic[i]));
      if (t > 0) phic[i] = clamp(phic[i] + 0.04 * phic[i] * (1 - phic[i]) * Math.log(Math.max(1e-6, wc / wp) / wcp0[i]), 0.05, 0.9);
      // ------------- social block
      const disp = r.engaged[i][t];
      const vol = Math.max(0, P1[i] + 0.3 * P2[i] - E[i]) * (0.08 + 0.35 * L_.roles) * clamp((ubi / adults + c.bown * privK / adults) / (0.25 * gni / pop), 0.3, 1);
      const engaged = (E[i] * hours[i] + vol) / (P1[i] + 0.3 * P2[i]);
      if (t === 0) engaged0[i] = engaged;
      const invol = (disp + 0.3 * Ust[i]) / Math.max(1, LF[i]);
      const passive = P.society.passivity * aP * (1 - L_.roles);
      const Mt = 0.62 + 0.5 * (engaged / engaged0[i] - 1) + 0.15 * (L_.roles - c.levers.roles) - 2.5 * P.society.meaning * invol - 0.2 * passive + 0.1 * (Tr[i] - c.trust) + 0.05 * (1 - hours[i]);
      if (t > 0) M[i] = clamp(M[i] + 0.2 * (Mt - M[i]), 0.05, 0.95);
      const uNow = r.unemp[i][t];
      const W =
        // income matters with strong satiation (log income through tanh); meaning and role matter at every income level
        1 + 0.3 * Math.tanh(Math.log(Math.max(0.05, r.b90Inc[i][t])) / Math.log(8)) + 0.8 * (M[i] - 0.62) - 0.6 * Math.max(-0.05, uNow - c.u0)
        - 0.3 * (shareTop - top0[i]) + 0.08 * Math.log(Math.max(0.1, (gserv / pop) / gservpc0[i])) / Math.log(4)
        - 0.05 * c.dmg * (temp - 1.4) - 0.04 * (elecP[i] - 1) + 0.08 * (1 - hours[i])
        + 0.1 * Math.tanh((P.demo.health * (LE[i] - LE0[i])) / 15); // longer healthy lives
      Whist[i].push(W);
      const W3 = Whist[i].length > 3 ? Whist[i][Whist[i].length - 4] : Whist[i][0];
      const tension = Math.max(0, (W3 - W) / 3) * 10;
      const TrT = c.trust + 0.4 * (W - 1) - 1.0 * (shareTop - top0[i]) - 0.08 * bust[i] - 0.2 * tension;
      if (t > 0) Tr[i] = clamp(Tr[i] + 0.12 * (TrT - Tr[i]), 0.05, 0.95);
      const immis = Math.pow(clamp((r.b90Inc[i][t] / (r.gdpPc[i][t] / (r.gdpPc[i][0] || r.gdpPc[i][t]))), 0.1, 5), -1); // relative deprivation (Turchin)
      const mmp = immis * (1 + 4 * Math.max(0, uNow - c.u0));
      const emp = (1 + 3 * (Ust[i] / Math.max(1, LF[i])) * (0.5 + phic[i])) * Math.pow(shareTop / top0[i], 1.5);
      const sfd = (1 + Math.max(0, debtY - 0.7 * tol)) * (1 + (c.trust - Tr[i]));
      const psi = clamp(c.psi * Math.pow(mmp * emp * sfd, 0.8), 0.3, 6);
      const unrest = clamp(c.pAcute * Math.exp(1.2 * (psi / c.psi - 1) + 2 * tension), 0, 0.6);
      Wprev[i] = Wb[i]; Wb[i] = W;
      r.meaning[i][t] = M[i]; r.wellbeing[i][t] = W; r.trust[i][t] = Tr[i]; r.psi[i][t] = psi; r.tension[i][t] = tension; r.unrest[i][t] = unrest; r.engaged[i][t] = engaged;
      // ------------- politics (emergent mode)
      if (P.politics.mode === 'emergent' && t > 0) {
        tenure[i]++;
        const vol_ = P.politics.volatility;
        const du = Math.max(0, uNow - c.u0), lsDrop = Math.max(0, ls0[i] - r.laborShare[i][t]);
        const fs = debtY / tol;
        const from = regime[i];
        let to: Regime | null = null;
        const u1 = rngPol.uniform(), u2 = rngPol.uniform();
        if (tenure[i] >= 4) {
          if (from === 'SQ') {
            const pPop = vol_ * logistic(-5.6 + 2.0 * (psi / c.psi - 1) + 4 * tension + 8 * du + 2 * (0.45 - Tr[i]) + 1.5 * (c.psi - 1));
            const pRef = vol_ * logistic(-6.0 + 1.5 * (psi / c.psi - 1) + 3 * tension + 8 * lsDrop + 3 * (Tr[i] - 0.35) + 6 * du);
            if (u1 < pPop) to = 'POP'; else if (u2 < pRef) to = 'REF';
          } else if (from === 'POP') {
            const pRef = vol_ * logistic(-3.5 + 2.5 * tension + 6 * du + 4 * lsDrop);
            const pSq = vol_ * logistic(-3.0 - 2 * (psi / c.psi - 1) - 4 * tension);
            if (u1 < pRef) to = 'REF'; else if (u2 < pSq) to = 'SQ';
          } else if (from === 'REF') {
            const pSq = vol_ * logistic(-3.5 + 3 * Math.max(0, fs - 1) - 3 * tension - 2 * (psi / c.psi - 1));
            const pPop = vol_ * logistic(-4.5 + 3 * Math.max(0, fs - 1) + 3 * tension + 2 * (psi / c.psi - 1));
            if (u1 < pPop) to = 'POP'; else if (u2 < pSq) to = 'SQ';
          } else if (from === 'CTRL') {
            const pBreak = vol_ * logistic(-6.5 + 2 * (psi / c.psi - 1) + 3 * tension);
            if (u1 < pBreak) to = 'POP';
          }
        }
        if (to && to !== from) { regime[i] = to; tenure[i] = 0; ev(year, c.key, 'regime', `${c.short}: ${REG_LABEL[from]} → ${REG_LABEL[to]}`); }
      }
      r.regime[i][t] = REGIMES.indexOf(regime[i]);
      r.ubi[i][t] = L_.ubi; r.aiTax[i][t] = L_.aiTax; r.publicOwn[i][t] = L_.publicOwn; r.hoursPol[i][t] = L_.hours; r.roles[i][t] = L_.roles; r.regulate[i][t] = L_.regulate; r.tariff[i][t] = L_.tariff; r.powerBuild[i][t] = L_.powerBuild;
      r.pop[i][t] = pop; r.pop1564[i][t] = P1[i]; r.pop65[i][t] = P2[i]; r.tfr[i][t] = TFR[i]; r.le[i][t] = LE[i];
      r.active65[i][t] = p2eff[i]; r.oldDep[i][t] = P2[i] / P1[i]; r.share65[i][t] = P2[i] / pop;
      r.hale[i][t] = 0.88 * LE0[i] + P.demo.health * (LE[i] - LE0[i]); // healthy life expectancy (≈88% of LE in 2026)
      r.autoCog[i][t] = thc[i]; r.autoPhys[i][t] = thp[i];
      r.aiFte[i][t] = Qc[i]; r.aiFteRatio[i][t] = Qc[i] / Math.max(1, Lc[i]);
      r.robots[i][t] = R[i]; r.computeHost[i][t] = Chost[i]; r.computeOwn[i][t] = Cown[i];
      r.cleanShare[i][t] = Ecl[i] / (Ecl[i] + Efo[i]);
      r.damage[i][t] = dmg[i];
      lastY[i] = Yact[i];
    }

    // ---------------- AI credit cycle
    for (const o of [IDX.US, IDX.CN, IDX.EU, IDX.EAA, IDX.OAE, IDX.MENA]) {
      if (bust[o] > 0) { bustAge[o]++; bust[o] = bustAge[o] <= 2 ? [1, 0.6, 0.3][bustAge[o]] : 0; continue; }
      const aiRev = feeRev[o] + chipRent[o];
      const ratio = capexC[o] / Math.max(1e-6, aiRev);
      const cover = aiRev / Math.max(1e-6, (r.rate[o][t] + 0.14) * Dai[o]);
      const lev_ = Dai[o] / Math.max(1e-6, Yact[o]);
      let hz = lev_ < 0.01 || capexC[o] < 0.002 * Yact[o] ? 0 : P.finance.bustSens * (0.003 + 0.3 * logistic(-4.5 + 1.0 * (ratio - 2) + 6 * Math.max(0, idle[POOL[o]] - 0.1) + 1.0 * Math.max(0, 2 - cover)));
      if (o !== IDX.US && bustAge[IDX.US] === 0) hz += 0.4 * Math.min(1, Cown[o] / (0.05 * Cown[IDX.US] + 1e-9)); // contagion from a US bust
      const forced = P.finance.forcedBust === year && (o === IDX.US || rng.uniform() < 0.6);
      if (forced || (t > 0 && rng.uniform() < hz)) {
        bust[o] = 1; bustAge[o] = 0;
        ev(year, CAL[o].key, 'bust', `AI credit bust in ${CAL[o].short}: AI capex ${(ratio).toFixed(1)}× AI revenue`);
      }
    }
    // bust effects next year spread through trade to every region a little
    let worldBust = 0;
    for (let i = 0; i < NR; i++) worldBust += bust[i] * Yact[i];

    // ---------------- stocks and global markets
    // compute stocks and hosting
    for (let i = 0; i < NR; i++) { Cown[i] *= 1 - 1 / P.compute.life; Chost[i] *= 1 - 1 / P.compute.life; }
    for (let pool = 0; pool < 2; pool++) { Corb[pool] = Corb[pool] * (1 - 1 / ODC_LIFE) + purchC[pool] * orbShare[pool]; }
    for (let i = 0; i < NR; i++) {
      Cown[i] += purchR[i];
      const ground = purchR[i] * (1 - orbShare[POOL[i]]);
      if (i === IDX.US) {
        const short = 1 - utilNew[i];
        const off = clamp(0.06 + 0.8 * short, 0, 0.6);
        Chost[i] += ground * (1 - off);
        for (const [reg, w] of OFFSHORE) Chost[IDX[reg]] += ground * off * w;
      } else Chost[i] += ground;
    }
    // chip supply: volume follows lagged excess demand; performance per chip and energy efficiency improve (decaying)
    const exW = exPrev[0][0];
    const gBase = P.compute.fabGrowth * Math.exp(-t / 12) + 0.03;
    const gVol = (gBase + (Math.max(gBase, P.compute.fabMax) - gBase) * clamp((exW - 1) / 2, 0, 1)) / (1 + 2 * Math.max(0, westScar - 1)) - 0.5 * (bust[IDX.US] > 0 ? 0.3 : 0);
    V *= 1 + gVol;
    Pf *= 1 + P.compute.perfGrowth * Math.exp(-t / 15);
    kw *= 1 - P.compute.effGain * Math.exp(-t / 15);
    cnShare = Math.min(0.45, cnShare + 0.012 * (1 + usX + 0.5 * aP));
    // robot production capacity: grows with excess demand, faster once robots can build robots
    const gR = clamp(0.15 + 0.5 * (robotRatio - 1), -0.1, (P.robots.prodGrowthMax * (1 + P.robots.selfRep * apP)) / (1 + Rprod / (60 * (1 + 4 * apP)))) / (1 + 2 * Math.max(0, 0.5 * (minScar + westScar) - 1));
    Rprod *= 1 + gR;
    cumRobots += robotsBuilt;
    // space mining: platinum-group metals first; they join PGM supply in the commodity block (~360 t a year are mined on Earth)
    if (SP.on && SP.mining.on && year >= SP.mining.start) {
      const pgmPrev = pgm;
      pgm = pgm === 0 ? 0.5 : Math.min(400, pgm * (1.15 + 0.1 * boostP));
      if (pgmPrev === 0) ev(year, 'World', 'space', 'First asteroid metals delivered to Earth');
    }
    // climate
    let co2 = 0;
    for (let i = 0; i < NR; i++) {
      const c = CAL[i];
      const served = r.elecServed[i][t];
      const cleanGen = Math.min(Ecl[i], served);
      const fossilGen = Math.max(0, served - cleanGen);
      const power0 = c.elec * (1 - c.clean) * c.ef / 1000;
      const nonPower = Math.max(0, c.co2 - power0) * Math.pow(Math.max(0.2, Yact[i] / Y0[i]), 0.45) * Math.pow(1 - (0.02 + 0.02 * sciP + (regime[i] === 'REF' ? 0.01 : 0)), t);
      const e = (fossilGen * c.ef * Math.pow(0.995, t) + onsite[i] * 0.45) / 1000 + nonPower;
      fossilGenR[i] = fossilGen; onsiteR[i] = onsite[i];
      r.co2[i][t] = e;
      co2 += e;
    }
    co2 += 1.3 * Math.pow(1.01, t) + 4.0 * Math.pow(0.97, t); // aviation and shipping bunkers; land use
    cumCO2 += co2;
    temp = 1.4 + P.climate.tcre * 1.15 * (cumCO2 / 1000);
    // food: yields, AI boost and heat
    for (let i = 0; i < NR; i++) {
      const pop = r.pop[i][t];
      r.food[i][t] = (Math.pow(1.009, t) * (1 + 0.15 * sciP) * (1 - 0.05 * CAL[i].dmg * (temp - 1.4))) / (pop / CAL[i].pop);
    }

    // ---------------- discontinuity hazard
    if (P.tail.on && asiOn && stopped === null) {
      const w = year >= P.asi.year && year < P.asi.year + 12 ? (2 * (P.asi.year + 12 - year)) / (12 * 13) : 0;
      const race = 1.3 - 0.6 * 0.5 * (lev[IDX.US].regulate + lev[IDX.CN].regulate) + 0.2 * usX;
      const h = -Math.log(1 - P.tail.cumRisk) * w * race;
      if (rngTail.uniform() < 1 - Math.exp(-h)) {
        stopped = year;
        ev(year, 'World', 'tail', rngTail.uniform() < 0.6 ? 'Discontinuity: loss of control over advanced AI' : 'Discontinuity: great-power war over compute');
      }
    }

    // ---------------- space: mass launched, learning, capacity, debris
    {
      const orbGwNow = (Corb[0] + Corb[1]) * kw;
      orbCumGw = Math.max(orbCumGw, 0.05) + orbGwAdd;
      if (orbGwNow >= 1 && !firsts.odc1) { firsts.odc1 = true; ev(year, 'World', 'space', '1 GW of AI compute in orbit'); }
      const sbspMass = sbspTWhAdd > 0 ? (sbspTWhAdd / 7.9) * Math.max(4, SP.sbsp.kgPerKw) * 1000 : 0;
      launchMassY = baseMass + moonMass + marsMass + orbGwAdd * kgKwNow * 1000 + sbspMass;
      const prevCum = cumMass;
      cumMass += launchMassY;
      learnMult *= Math.pow(cumMass / prevCum, -Math.log2(1 / (1 - (SP.learn + 0.06 * boostP))));
      const pull = launchMassY / Math.max(1, launchCap);
      launchCap *= 1 + clamp(1.2 * pull - 1 + 0.08, 0.03, 0.03 + (SP.capGrowth + 0.15 * boostP) * Math.exp(-t / 25));
      // hardware in low orbit: satellites deorbit after ~6 years; orbital data centres after their 5-year life
      orbitMass = orbitMass * (5 / 6) + baseMass * 0.8 + orbGwAdd * kgKwNow * 1000 + sbspMass * 0.3;
      const hz = SP.on ? Math.min(0.04, 0.001 * SP.debris * Math.pow(orbitMass / LEO_MASS0, 0.4)) : 0;
      kessAge++;
      if (SP.on && kessAge > 8 && rngSpace.uniform() < hz) {
        kessAge = 0;
        Corb[0] *= 0.6; Corb[1] *= 0.6; orbitMass *= 0.7;
        for (let i = 0; i < NR; i++) { const lost = sbspGw[i] * 0.2; sbspGw[i] -= lost; Ecl[i] = Math.max(0, Ecl[i] - lost * 7.9); }
        ev(year, 'World', 'space', 'Kessler cascade in low orbit: 40% of orbital compute lost, launches slowed');
      }
      g.debrisRisk[t] = hz;
      // the size of the space economy: today's satellite services plus the new lines
      let sbspAll = 0;
      for (let i = 0; i < NR; i++) sbspAll += sbspGw[i];
      const odcRev = (Corb[0] * aiPrice[0] + Corb[1] * aiPrice[1]) * fte; // $T
      spaceMfg = (70 / (1 + Math.exp(-(year - 2062) / 7))) * Math.pow(SP.launch0 / launchCost, 0.2) * (1 + 3 * boostP) * (SP.on ? 1 : 0.2); // $B
      spaceEcon = SPACE_ECON0 * spaceGrow * Math.pow(launchCost / SP.launch0, -0.1) + odcRev + (sbspAll * 7.9 * (Number.isFinite(sbspLcoe) ? sbspLcoe : 0)) / 1e6 + moonSpend + marsSpend + (pgm * 30) / 1e6 + spaceMfg / 1e3;
      g.launchCost[t] = launchCost; g.launchMass[t] = launchMassY; g.launchCap[t] = launchCap;
      g.orbitGw[t] = orbGwNow; g.orbitShare[t] = (Corb[0] + Corb[1]) / Math.max(1e-9, Corb[0] + Corb[1] + (() => { let c = 0; for (let i = 0; i < NR; i++) c += Chost[i]; return c; })());
      g.sbspGw[t] = sbspAll; g.sbspLcoe[t] = sbspLcoe;
      g.moonPop[t] = moonPop; g.marsPop[t] = marsPop; g.lunarWater[t] = lunarWater; g.pgmT[t] = pgm; g.spaceMfg[t] = spaceMfg;
      g.spaceEcon[t] = spaceEcon; g.orbitMass[t] = orbitMass;
      for (let i = 0; i < NR; i++) { r.sbspTwh[i][t] = sbspGw[i] * 7.9; spaceRent[i] = 0; spaceGov[i] = 0; }
    }

    // ---------------- global records
    let Ysum = 0, Wsum = 0, Lsum = 0, Usum = 0, LFsum = 0, popSum = 0, Wb_ = 0, psi_ = 0, capexW = 0, Rsum = 0, Csum = 0, Qsum = 0;
    for (let i = 0; i < NR; i++) {
      Ysum += Yact[i]; Wsum += r.laborShare[i][t] * Ypot[i]; Lsum += Ypot[i];
      Usum += r.unemp[i][t] * LF[i]; LFsum += LF[i]; popSum += r.pop[i][t];
      Wb_ += r.wellbeing[i][t] * r.pop[i][t]; psi_ += (r.psi[i][t] / CAL[i].psi) * r.pop[i][t];
      capexW += capexC[i] + capexR[i]; Rsum += R[i]; Csum += Cown[i]; Qsum += Qc[i];
    }
    g.worldGdp[t] = Ysum; YwPrev = Ysum;
    g.spaceShare[t] = g.spaceEcon[t] / Ysum;
    g.sbspShare[t] = (g.sbspGw[t] * 7.9) / Math.max(1, elecDemWorld - powerShortWorld); g.worldGrowth[t] = t > 0 ? Ysum / g.worldGdp[t - 1] - 1 : 0.03; g.worldPop[t] = popSum; g.worldGdpPc[t] = (Ysum / popSum) * 1e6;
    // Purchasing-power parity: each region's price level relative to the US moves with its relative
    // income (Penn / Balassa–Samuelson effect). b is the elasticity in PPP-income terms; in market-rate
    // income terms it is b/(1+b). US prices define the international dollar, so the US level stays 1.
    {
      const bm = P.ppp.catchUp / (1 + P.ppp.catchUp), us = IDX.US;
      let Yp = 0;
      for (let i = 0; i < NR; i++) {
        const rel = r.gdpPc[i][t] / r.gdpPc[us][t], rel0 = r.gdpPc[i][0] / r.gdpPc[us][0];
        const pli = i === us ? 1 : clamp((1 / CAL[i].ppp) * Math.pow(Math.max(1e-6, rel / rel0), bm), 0.1, 1.6);
        r.pli[i][t] = pli; r.gdpPpp[i][t] = r.gdp[i][t] / pli; r.gdpPcPpp[i][t] = r.gdpPc[i][t] / pli; Yp += r.gdpPpp[i][t];
      }
      g.worldGdpPpp[t] = Yp; g.worldGdpPcPpp[t] = (Yp / popSum) * 1e6;
    }
    g.temp[t] = temp; g.co2[t] = co2; g.cumCo2[t] = cumCO2;
    g.chipSupply[t] = S; g.chipMarkup[t] = markupC[0]; g.computeWorld[t] = Csum; g.aiFteWorld[t] = Qsum;
    g.aiPriceW[t] = aiPrice[0] * 1e6; g.aiPriceC[t] = aiPrice[1] * 1e6; g.idleW[t] = idle[0];
    g.robotsWorld[t] = Rsum; g.robotProd[t] = Rprod; g.robotPrice[t] = robotPrice * 1e6;
    g.powerShort[t] = powerShortWorld / Math.max(1, elecDemWorld);
    let gapW = 0;
    for (let i = 0; i < NR; i++) gapW += (Ypot[i] - Yact[i]);
    g.demandGap[t] = gapW / Lsum;
    g.asiProgress[t] = aP; g.physProgress[t] = apP; g.fte[t] = fte;
    g.laborShareWorld[t] = Wsum / Lsum; g.unempWorld[t] = Usum / LFsum; g.wellbeingWorld[t] = Wb_ / popSum; g.psiWorld[t] = psi_ / popSum;
    g.aiCapexWorld[t] = capexW / Ysum; g.elecWorld[t] = elecDemWorld; g.dcShareWorld[t] = dcWorld / Math.max(1, elecDemWorld - powerShortWorld);
    {
      let births = 0, w15 = 0, le = 0, p65 = 0, p1564 = 0, act = 0;
      for (let i = 0; i < NR; i++) { const p = r.pop[i][t]; w15 += P1[i]; births += TFR[i] * P1[i]; le += LE[i] * p; p65 += P2[i]; p1564 += P1[i]; act += p2eff[i] * P2[i]; }
      g.worldTfr[t] = births / w15; g.worldLe[t] = le / popSum; g.share65World[t] = p65 / popSum; g.oldDepWorld[t] = p65 / p1564; g.active65World[t] = act / p65;
    }
    void worldBust;

    // commodity markets: prices, capacity, trade gains and losses, and the material-cost composites for next year
    {
      let sovY = 0, bustY = 0, refY = 0, frag = 0, servedPhys = 0;
      const phys = new Float64Array(NR), nucGen = new Float64Array(NR);
      for (let i = 0; i < NR; i++) {
        const y_ = Yact[i];
        if (sov[i] > 0) sovY += y_;
        bustY += bust[i] * y_;
        if (regime[i] === 'REF') refY += y_;
        frag += (lev[i].tariff + 0.5 * lev[i].exportCtrl) * y_;
        phys[i] = physOut[i] / physOut0[i];
        nucGen[i] = Math.min(Enuc[i], r.elecServed[i][t]);
        servedPhys += y_;
      }
      comS = stepCommodities(com, {
        t, year, phys, fossilGen: fossilGenR, onsite: onsiteR, elecServed: Float64Array.from(REGIONS, (_, i) => r.elecServed[i][t]), nucGen,
        powerAdd: powerAddW, cleanAdd: cleanAddW, robotsBuilt, chipGw: chipGwY, apP, sciP, aP, ref: refY / servedPhys,
        cnX: lev[IDX.CN].exportCtrl, worldGdp: Ysum, worldGdp0: g.worldGdp[0], stress: g.psiWorld[t], sovShare: sovY / Ysum, bustShare: bustY / Ysum,
        frag: frag / Ysum, rUS: r.rate[IDX.US][t], pgmSpace: pgm
      }, P);
      minScar = comS.minScar; westScar = comS.westScar;
      for (const e of comS.events.splice(0)) ev(e.year, e.region, 'commodity', e.text);
      const cp = comS.p;
      g.oilPrice[t] = cp[KI.oil]; g.gasPrice[t] = cp[KI.gas]; g.coalPrice[t] = cp[KI.coal]; g.uraniumPrice[t] = cp[KI.uranium];
      g.copperPrice[t] = cp[KI.copper]; g.lithiumPrice[t] = cp[KI.lithium]; g.reePrice[t] = cp[KI.ree]; g.goldPrice[t] = cp[KI.gold]; g.silverPrice[t] = cp[KI.silver];
      g.energyIdx[t] = (0.6 * cp[KI.oil]) / 92 + (0.25 * cp[KI.gas]) / 9 + (0.15 * cp[KI.coal]) / 125;
      g.metalsIdx[t] = minScar;
      g.oilDemand[t] = com.out.gross[KI.oil][t]; g.evShare[t] = com.out.evShare[t];
      for (let i = 0; i < NR; i++) r.commodToT[i][t] = comS.tot[i] / Yact[i];
    }
    g.mineralScarcity[t] = Math.max(minScar, westScar * 0.5 + minScar * 0.5);

    // walls: first year each constraint binds
    const wall = (k: string, cond: boolean, text: string) => { if (cond && !firsts[k]) { firsts[k] = true; ev(year, 'World', 'wall', text); } };
    wall('compute', markupC[0] > 1.6 && t > 0, 'Compute wall: chip demand outruns fabs (markup > 60%)');
    wall('power', g.powerShort[t] > 0.02, `Power wall: ${Math.round(100 * g.powerShort[t])}% of electricity demand unserved`);
    wall('minerals', minScar > 1.1, 'Materials wall: critical-mineral demand 10% above supply');
    wall('labour', r.laborShare[IDX.US][t] < 0.4, 'US labour share falls below 40%');
    wall('robots', Rsum > 100, '100 million general-purpose robots in service');

    hooks.onYear?.(t, H);
    if (stopped !== null) break;
  }

  // if the projection stopped, the remaining years stay NaN
  const out: RunOutput = { years: Array.from({ length: T }, (_, t) => T0 + t), r, g, events, outcome: 'A', metrics: {}, stopped, com: com.out };
  out.metrics = metricsOf(out, P);
  out.outcome = classify(out, P);
  return out;
}

const REG_LABEL: Record<Regime, string> = { SQ: 'market status quo', POP: 'protectionist-populist', REF: 'redistributive reform', CTRL: 'state-directed' };

function at(a: Float64Array, years: number[], y: number) { const i = years.indexOf(y); return i < 0 ? NaN : a[i]; }

export function metricsOf(o: RunOutput, P: Params): Record<string, number> {
  const y = o.years, g = o.g, r = o.r;
  const last = o.stopped !== null ? Math.max(P.start, o.stopped - 1) : P.start + P.years;
  const gw = (a: number, b: number) => Math.pow(at(g.worldGdp, y, b) / at(g.worldGdp, y, a), 1 / (b - a)) - 1;
  const ix = (k: Region) => REGIONS.indexOf(k);
  const big = [ix('US'), ix('EU'), ix('CN')];
  let shareDelta = 0;
  for (const i of big) shareDelta += (at(r.b90Share[i], y, Math.min(2050, last)) - r.b90Share[i][0]) / 3;
  let peakDc = 0, peakU = 0, popYears = 0, refYears = 0, brake = 0, nb = 0;
  for (let t = 0; t < y.length; t++) {
    if (!Number.isFinite(g.dcShareWorld[t])) break;
    peakDc = Math.max(peakDc, g.dcShareWorld[t]);
    peakU = Math.max(peakU, g.unempWorld[t]);
    for (const i of [ix('US'), ix('EU')]) {
      if (r.regime[i][t] === 1) popYears++;
      if (r.regime[i][t] === 2) refYears++;
      if (y[t] >= 2030 && y[t] < 2040) { brake += r.regulate[i][t]; nb++; }
    }
  }
  const firstBust = o.events.find((e) => e.kind === 'bust');
  return {
    lastYear: last,
    gdpMult: at(g.worldGdp, y, last) / g.worldGdp[0],
    gMid: last >= 2050 ? gw(2030, 2050) : NaN,
    g2030s: last >= 2040 ? gw(2030, 2040) : NaN,
    lsUS2050: at(r.laborShare[ix('US')], y, Math.min(2050, last)),
    lsWorld2050: at(g.laborShareWorld, y, Math.min(2050, last)),
    b90Delta2050: shareDelta,
    peakDcShare: peakDc,
    peakUnemp: peakU,
    temp: at(g.temp, y, last),
    wellbeing: at(g.wellbeingWorld, y, last) - g.wellbeingWorld[0],
    firstBust: firstBust ? firstBust.year : NaN,
    popYears, refYears, brake: nb ? brake / nb : 0
  };
}

export function classify(o: RunOutput, P: Params): Outcome {
  if (o.stopped !== null) return 'E';
  if (!P.asi.on) return 'REF';
  const m = o.metrics;
  const early = Number.isFinite(m.firstBust) && m.firstBust <= 2032;
  const g = m.gMid;
  if (early && (m.popYears >= 4 || m.brake >= 0.4 || g < 0.07)) return 'D';
  if (g < 0.07) return 'A';
  return m.b90Delta2050 >= -0.012 ? 'C' : 'B';
}

export const OUTCOME_NAME: Record<Outcome, string> = {
  REF: 'Reference', A: 'Gated boom', B: 'Concentrated abundance', C: 'Shared abundance', D: 'Bust and backlash', E: 'Discontinuity'
};
