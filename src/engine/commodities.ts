// Commodities: sixteen critical commodities with capacity by region, demand from the model's own drivers (power build,
// fossil and nuclear generation, vehicles and EVs, batteries, data centres, robots), prices that clear against capacity,
// depletion, recycling, substitution, mine lead times, China's processing share and export controls, and gold as a haven.
// Starting values: 2026 averages and 2025 volumes, rounded (USGS MCS 2026, IEA GCMO 2026 and gas reports, OIES,
// World Bank CMO Oct 2026, WGC, Sprott, Benchmark, S&P Global, CRU); see DESIGN.md.
import { REGIONS, type Params, type Region } from './types';
import type { Units } from './units';

export const COMMODS = ['oil', 'gas', 'coal', 'uranium', 'copper', 'aluminium', 'iron', 'nickel', 'lithium', 'cobalt', 'graphite', 'ree', 'gallium', 'silver', 'gold', 'pgm'] as const;
export type Commod = (typeof COMMODS)[number];
export const NK = COMMODS.length;
export const KI = Object.fromEntries(COMMODS.map((k, i) => [k, i])) as Record<Commod, number>;

export type Group = 'Energy' | 'Industrial metals' | 'Battery and tech' | 'Precious';
export interface CommodSpec {
  name: string; group: Group;
  unit: string; priceUnit: string; priceNote?: string;
  q0: number; // 2026 gross use (primary + recycled), in `unit`
  p0: number; // 2026 average price
  pf: number; // normal-market (incentive) price at 2026 costs
  gamma: number; // price response to utilisation of primary capacity
  etaS: number; // short-run price elasticity of demand
  etaL: number; // long-run substitution and thrift per log-unit of price
  sci: number; // share of use that materials science can design out at ASI maturity
  lead: number; // years from investment decision to output
  decline: number; // yearly loss of existing capacity (field decline, mine closures)
  gMax: number; // largest capacity addition in one year (share of capacity)
  trend: number; // growth already in the 2026 project pipeline
  res: number; // remaining economic resource in years of 2026 primary output
  dep: number; // cost rise once that resource is used up (+100% = 1)
  rec0: number; recMax: number; // recycled share of use now and at most
  auto: number; // share of cost robots and AI can remove
  energy: number; // share of cost that is energy
  cnProc: number; // China's share of refining or processing
  ctrl: number; // West premium per unit of China's export controls × processing share
  value: number; // $T per (unit × price)
  backstop?: number; // price at which a backstop supplies without limit
  prod: Partial<Record<Region, number>>; // 2026 primary production shares
  cons: Partial<Record<Region, number>>; // 2026 use shares
}

export const SPEC: Record<Commod, CommodSpec> = {
  oil: {
    name: 'Oil', group: 'Energy', unit: 'mb/d', priceUnit: '$/bbl', priceNote: 'Brent',
    q0: 104, p0: 92, pf: 72, gamma: 7, etaS: 0.05, etaL: 0.25, sci: 0.15, lead: 5, decline: 0.045, gMax: 0.06, trend: 0.005, res: 45, dep: 0.8, rec0: 0, recMax: 0, auto: 0.25, energy: 0.1, cnProc: 0, ctrl: 0, value: 3.65e-4,
    prod: { US: 0.2, EU: 0.004, CN: 0.04, IN: 0.007, OAE: 0.085, REU: 0.135, MENA: 0.33, SSA: 0.035, LAM: 0.09, SEA: 0.02 },
    cons: { US: 0.195, EU: 0.095, CN: 0.16, IN: 0.055, EAA: 0.065, OAE: 0.045, REU: 0.05, MENA: 0.09, SSA: 0.04, LAM: 0.085, SEA: 0.09 }
  },
  gas: {
    name: 'Natural gas', group: 'Energy', unit: 'bcm', priceUnit: '$/MMBtu', priceNote: 'world average; Europe and Asia pay 2–3×',
    q0: 4200, p0: 9, pf: 6.5, gamma: 6, etaS: 0.08, etaL: 0.3, sci: 0.1, lead: 5, decline: 0.04, gMax: 0.06, trend: 0.015, res: 55, dep: 0.5, rec0: 0, recMax: 0, auto: 0.2, energy: 0.05, cnProc: 0, ctrl: 0, value: 3.57e-5,
    prod: { US: 0.25, EU: 0.01, CN: 0.06, IN: 0.008, OAE: 0.11, REU: 0.19, MENA: 0.2, SSA: 0.025, LAM: 0.05, SEA: 0.065 },
    cons: { US: 0.22, EU: 0.08, CN: 0.11, IN: 0.016, EAA: 0.06, OAE: 0.06, REU: 0.14, MENA: 0.17, SSA: 0.015, LAM: 0.045, SEA: 0.07 }
  },
  coal: {
    name: 'Coal', group: 'Energy', unit: 'Mt', priceUnit: '$/t', priceNote: 'Newcastle thermal',
    q0: 8900, p0: 125, pf: 100, gamma: 5, etaS: 0.05, etaL: 0.3, sci: 0.1, lead: 3, decline: 0.03, gMax: 0.05, trend: 0, res: 130, dep: 0.3, rec0: 0, recMax: 0, auto: 0.3, energy: 0.15, cnProc: 0, ctrl: 0, value: 1e-6,
    prod: { US: 0.055, EU: 0.035, CN: 0.51, IN: 0.12, OAE: 0.05, REU: 0.06, MENA: 0.002, SSA: 0.03, LAM: 0.008, SEA: 0.11 },
    cons: { US: 0.05, EU: 0.04, CN: 0.56, IN: 0.14, EAA: 0.05, OAE: 0.01, REU: 0.04, MENA: 0.004, SSA: 0.02, LAM: 0.006, SEA: 0.08 }
  },
  uranium: {
    name: 'Uranium', group: 'Energy', unit: 'kt U', priceUnit: '$/lb U₃O₈',
    q0: 68, p0: 90, pf: 85, backstop: 300, gamma: 5, etaS: 0.02, etaL: 0.05, sci: 0.1, lead: 9, decline: 0.03, gMax: 0.08, trend: 0.03, res: 90, dep: 0.6, rec0: 0.1, recMax: 0.2, auto: 0.3, energy: 0.1, cnProc: 0, ctrl: 0, value: 2.6e-6,
    prod: { US: 0.01, CN: 0.03, IN: 0.01, OAE: 0.32, REU: 0.5, MENA: 0.005, SSA: 0.12, LAM: 0.005 },
    cons: { US: 0.29, EU: 0.22, CN: 0.16, IN: 0.02, EAA: 0.12, OAE: 0.05, REU: 0.08, MENA: 0.02, SSA: 0.005, LAM: 0.015 }
  },
  copper: {
    name: 'Copper', group: 'Industrial metals', unit: 'Mt', priceUnit: '$/t', priceNote: 'LME',
    q0: 33, p0: 12500, pf: 11000, gamma: 6, etaS: 0.05, etaL: 0.25, sci: 0.15, lead: 12, decline: 0.025, gMax: 0.05, trend: 0.02, res: 90, dep: 0.9, rec0: 0.32, recMax: 0.5, auto: 0.3, energy: 0.2, cnProc: 0.45, ctrl: 0.05, value: 1e-6,
    prod: { US: 0.05, EU: 0.03, CN: 0.08, IN: 0.005, OAE: 0.055, REU: 0.09, MENA: 0.02, SSA: 0.18, LAM: 0.4, SEA: 0.065 },
    cons: { US: 0.07, EU: 0.1, CN: 0.57, IN: 0.04, EAA: 0.08, OAE: 0.01, REU: 0.02, MENA: 0.03, SSA: 0.01, LAM: 0.02, SEA: 0.045 }
  },
  aluminium: {
    name: 'Aluminium', group: 'Industrial metals', unit: 'Mt', priceUnit: '$/t', priceNote: 'LME',
    q0: 108, p0: 2800, pf: 2500, gamma: 5, etaS: 0.05, etaL: 0.2, sci: 0.1, lead: 4, decline: 0.02, gMax: 0.06, trend: 0.02, res: 200, dep: 0.25, rec0: 0.32, recMax: 0.55, auto: 0.25, energy: 0.4, cnProc: 0.59, ctrl: 0, value: 1e-6,
    prod: { US: 0.01, EU: 0.03, CN: 0.59, IN: 0.06, OAE: 0.08, REU: 0.06, MENA: 0.09, SSA: 0.02, LAM: 0.03, SEA: 0.03 },
    cons: { US: 0.07, EU: 0.1, CN: 0.6, IN: 0.06, EAA: 0.06, OAE: 0.01, REU: 0.02, MENA: 0.03, SSA: 0.01, LAM: 0.02, SEA: 0.04 }
  },
  iron: {
    name: 'Iron ore', group: 'Industrial metals', unit: 'Mt ore', priceUnit: '$/t',
    q0: 3570, p0: 100, pf: 90, gamma: 5, etaS: 0.05, etaL: 0.1, sci: 0.05, lead: 5, decline: 0.025, gMax: 0.05, trend: 0.005, res: 100, dep: 0.3, rec0: 0.3, recMax: 0.45, auto: 0.35, energy: 0.15, cnProc: 0, ctrl: 0, value: 1e-6,
    prod: { US: 0.02, EU: 0.015, CN: 0.1, IN: 0.11, OAE: 0.38, REU: 0.07, MENA: 0.03, SSA: 0.04, LAM: 0.2, SEA: 0.01 },
    cons: { US: 0.02, EU: 0.04, CN: 0.72, IN: 0.08, EAA: 0.08, OAE: 0.01, REU: 0.03, MENA: 0.02, SSA: 0.01, LAM: 0.03, SEA: 0.02 }
  },
  nickel: {
    name: 'Nickel', group: 'Battery and tech', unit: 'Mt', priceUnit: '$/t', priceNote: 'LME',
    q0: 4.6, p0: 15000, pf: 16000, gamma: 5, etaS: 0.05, etaL: 0.35, sci: 0.2, lead: 5, decline: 0.03, gMax: 0.08, trend: 0.04, res: 60, dep: 0.5, rec0: 0.2, recMax: 0.45, auto: 0.3, energy: 0.3, cnProc: 0.35, ctrl: 0.1, value: 1e-6,
    prod: { US: 0.005, EU: 0.01, CN: 0.03, OAE: 0.1, REU: 0.05, SSA: 0.03, LAM: 0.05, SEA: 0.68 },
    cons: { US: 0.04, EU: 0.08, CN: 0.6, IN: 0.04, EAA: 0.1, OAE: 0.01, REU: 0.01, MENA: 0.01, SSA: 0.005, LAM: 0.01, SEA: 0.1 }
  },
  lithium: {
    name: 'Lithium', group: 'Battery and tech', unit: 'Mt LCE', priceUnit: '$/t LCE', priceNote: 'carbonate',
    q0: 1.52, p0: 14000, pf: 15000, gamma: 5, etaS: 0.03, etaL: 0.35, sci: 0.25, lead: 5, decline: 0.03, gMax: 0.15, trend: 0.12, res: 150, dep: 0.4, rec0: 0.02, recMax: 0.35, auto: 0.3, energy: 0.2, cnProc: 0.65, ctrl: 0.2, value: 1e-6,
    prod: { US: 0.01, EU: 0.01, CN: 0.2, OAE: 0.33, SSA: 0.13, LAM: 0.31 },
    cons: { US: 0.05, EU: 0.05, CN: 0.7, IN: 0.01, EAA: 0.15, OAE: 0.005, REU: 0.005, MENA: 0.005, LAM: 0.005, SEA: 0.02 }
  },
  cobalt: {
    name: 'Cobalt', group: 'Battery and tech', unit: 'kt', priceUnit: '$/t',
    q0: 320, p0: 44000, pf: 35000, gamma: 5, etaS: 0.05, etaL: 0.5, sci: 0.3, lead: 5, decline: 0.03, gMax: 0.08, trend: 0.05, res: 60, dep: 0.5, rec0: 0.1, recMax: 0.45, auto: 0.3, energy: 0.15, cnProc: 0.75, ctrl: 0.33, value: 1e-9,
    prod: { US: 0.005, CN: 0.01, OAE: 0.04, REU: 0.03, SSA: 0.76, LAM: 0.02, SEA: 0.12 },
    cons: { US: 0.05, EU: 0.06, CN: 0.75, EAA: 0.1, IN: 0.01, SEA: 0.01, OAE: 0.005, REU: 0.005, MENA: 0.005, LAM: 0.005 }
  },
  graphite: {
    name: 'Graphite', group: 'Battery and tech', unit: 'Mt', priceUnit: '$/t', priceNote: 'natural flake',
    q0: 1.63, p0: 700, pf: 700, gamma: 4, etaS: 0.05, etaL: 0.3, sci: 0.2, lead: 4, decline: 0.03, gMax: 0.12, trend: 0.08, res: 150, dep: 0.3, rec0: 0.02, recMax: 0.2, auto: 0.3, energy: 0.2, cnProc: 0.9, ctrl: 0.7, value: 1e-6,
    prod: { CN: 0.78, SSA: 0.1, LAM: 0.05, IN: 0.02, REU: 0.01, EU: 0.005, OAE: 0.005, SEA: 0.01, EAA: 0.01 },
    cons: { CN: 0.8, EAA: 0.1, US: 0.03, EU: 0.03, IN: 0.02, SEA: 0.01, OAE: 0.005, REU: 0.005 }
  },
  ree: {
    name: 'Rare earths', group: 'Battery and tech', unit: 'kt REO', priceUnit: '$/kg', priceNote: 'NdPr oxide',
    q0: 394, p0: 75, pf: 70, gamma: 5, etaS: 0.03, etaL: 0.4, sci: 0.3, lead: 7, decline: 0.02, gMax: 0.1, trend: 0.06, res: 200, dep: 0.4, rec0: 0.01, recMax: 0.3, auto: 0.3, energy: 0.15, cnProc: 0.91, ctrl: 1.1, value: 0.4e-6,
    prod: { CN: 0.69, US: 0.115, SEA: 0.1, OAE: 0.035, SSA: 0.02, IN: 0.007, REU: 0.006, LAM: 0.005 },
    cons: { CN: 0.85, EAA: 0.08, EU: 0.03, US: 0.03, IN: 0.005, SEA: 0.005 }
  },
  gallium: {
    name: 'Gallium', group: 'Battery and tech', unit: 't', priceUnit: '$/kg', priceNote: 'China; the West pays a premium',
    q0: 894, p0: 300, pf: 280, gamma: 4, etaS: 0.05, etaL: 0.3, sci: 0.2, lead: 3, decline: 0.03, gMax: 0.12, trend: 0.04, res: 1000, dep: 0.2, rec0: 0.15, recMax: 0.3, auto: 0.3, energy: 0.3, cnProc: 0.98, ctrl: 13.5, value: 1e-9,
    prod: { CN: 0.97, REU: 0.01, EAA: 0.01, EU: 0.005, OAE: 0.005 },
    cons: { CN: 0.5, EAA: 0.25, US: 0.1, EU: 0.08, SEA: 0.04, IN: 0.01, OAE: 0.01, MENA: 0.005, REU: 0.005 }
  },
  silver: {
    name: 'Silver', group: 'Precious', unit: 'kt', priceUnit: '$/oz',
    q0: 32, p0: 60, pf: 45, gamma: 5, etaS: 0.15, etaL: 0.35, sci: 0.2, lead: 8, decline: 0.02, gMax: 0.04, trend: 0.015, res: 40, dep: 0.6, rec0: 0.18, recMax: 0.3, auto: 0.3, energy: 0.15, cnProc: 0, ctrl: 0, value: 3.215e-5,
    prod: { LAM: 0.5, CN: 0.13, REU: 0.08, OAE: 0.05, US: 0.04, EU: 0.06, SEA: 0.02, IN: 0.03, SSA: 0.01, MENA: 0.01 },
    cons: { CN: 0.25, IN: 0.18, US: 0.15, EU: 0.1, EAA: 0.1, SEA: 0.05, OAE: 0.03, MENA: 0.03, LAM: 0.03, REU: 0.03, SSA: 0.01 }
  },
  gold: {
    name: 'Gold', group: 'Precious', unit: 't', priceUnit: '$/oz',
    q0: 4600, p0: 4300, pf: 2100, gamma: 0, etaS: 0, etaL: 0, sci: 0, lead: 10, decline: 0.03, gMax: 0.04, trend: 0.01, res: 40, dep: 0.8, rec0: 0.28, recMax: 0.35, auto: 0.3, energy: 0.2, cnProc: 0, ctrl: 0, value: 3.215e-8,
    prod: { CN: 0.1, REU: 0.15, OAE: 0.15, US: 0.05, LAM: 0.15, SSA: 0.2, SEA: 0.06, MENA: 0.03, IN: 0.005, EU: 0.01 },
    cons: { CN: 0.25, IN: 0.2, US: 0.12, EU: 0.1, MENA: 0.08, REU: 0.07, EAA: 0.04, SEA: 0.06, OAE: 0.03, LAM: 0.03, SSA: 0.02 }
  },
  pgm: {
    name: 'Platinum & palladium', group: 'Precious', unit: 't', priceUnit: '$/oz', priceNote: 'basket',
    q0: 480, p0: 1800, pf: 1400, gamma: 5, etaS: 0.08, etaL: 0.4, sci: 0.2, lead: 8, decline: 0.025, gMax: 0.04, trend: 0, res: 150, dep: 0.5, rec0: 0.25, recMax: 0.5, auto: 0.3, energy: 0.3, cnProc: 0, ctrl: 0, value: 3.215e-8,
    prod: { SSA: 0.62, REU: 0.27, OAE: 0.05, US: 0.04, CN: 0.01, LAM: 0.01 },
    cons: { CN: 0.3, EU: 0.2, US: 0.18, EAA: 0.15, IN: 0.04, SEA: 0.04, OAE: 0.02, LAM: 0.03, MENA: 0.02, REU: 0.01, SSA: 0.01 }
  }
};

/** Weights of the composite that feeds robot, chip and power-build costs. */
const TECH_W: Partial<Record<Commod, number>> = { copper: 0.3, aluminium: 0.08, iron: 0.05, nickel: 0.06, lithium: 0.1, cobalt: 0.05, graphite: 0.05, ree: 0.14, gallium: 0.07, silver: 0.05, pgm: 0.02, uranium: 0.03 };
/** Where regions sit for China's export controls: full exposure for the US and allies, partial for others. */
export const EXPOSE: Record<Region, number> = { US: 1, EU: 1, EAA: 1, OAE: 1, IN: 0.4, LAM: 0.3, SEA: 0.3, MENA: 0.3, SSA: 0.3, CN: 0, REU: 0 };
/** Government share of resource rents. */
const GOV_RENT: Record<Region, number> = { US: 0.1, EU: 0.15, CN: 0.15, IN: 0.15, EAA: 0.1, OAE: 0.15, REU: 0.35, MENA: 0.6, SSA: 0.25, LAM: 0.2, SEA: 0.15 };
/** Power-sector fuel mix: gas share of fossil generation now and in the long run; nuclear share of electricity; nuclear share of new clean capacity. */
const GAS_F0: Record<Region, number> = { US: 0.72, EU: 0.55, CN: 0.08, IN: 0.06, EAA: 0.5, OAE: 0.6, REU: 0.7, MENA: 0.92, SSA: 0.45, LAM: 0.6, SEA: 0.45 };
const GAS_F1: Record<Region, number> = { US: 0.85, EU: 0.85, CN: 0.3, IN: 0.25, EAA: 0.75, OAE: 0.85, REU: 0.8, MENA: 0.95, SSA: 0.6, LAM: 0.75, SEA: 0.55 };
const NUC0: Record<Region, number> = { US: 0.18, EU: 0.23, CN: 0.045, IN: 0.03, EAA: 0.16, OAE: 0.12, REU: 0.17, MENA: 0.03, SSA: 0.01, LAM: 0.02, SEA: 0 };
const NUC_NEW: Record<Region, number> = { US: 0.08, EU: 0.12, CN: 0.1, IN: 0.08, EAA: 0.25, OAE: 0.12, REU: 0.35, MENA: 0.1, SSA: 0.02, LAM: 0.03, SEA: 0.03 };
const AI_NUC: Record<Region, number> = { US: 1, EU: 0.6, CN: 1, IN: 0.3, EAA: 1, OAE: 0.6, REU: 0.3, MENA: 0.5, SSA: 0, LAM: 0, SEA: 0.2 };

export const OZ_PER_T = 32150.75;

export interface ComOut {
  price: Float32Array[]; // [k][t]
  cost: Float32Array[]; // normal-market price at that year's costs
  gross: Float32Array[]; // gross use
  primary: Float32Array[]; // primary use (= production)
  cap: Float32Array[]; // primary capacity
  util: Float32Array[];
  rec: Float32Array[]; // recycled share
  cnProc: Float32Array[]; // China's processing share
  prem: Float32Array[]; // West premium (× China price)
  prod: Float32Array[][]; // [k][region][t] production share
  cons: Float32Array[][]; // [k][region][t] use share
  evShare: Float32Array; // EV share of new vehicles
  batteryGwh: Float32Array;
  goldStock: Float32Array; // t above ground
}

/** What the rest of the model tells the commodity block each year. */
export interface ComDrivers {
  t: number; year: number;
  phys: Float64Array; // physical (non-AI) output by region, index 2026 = 1
  fossilGen: Float64Array; onsite: Float64Array; elecServed: Float64Array; // TWh by region
  nucGen: Float64Array; // TWh by region
  powerAdd: number; cleanAdd: number; // TWh a year of new capacity arriving (world)
  robotsBuilt: number; // M a year
  chipGw: number; // GW of AI chips installed this year
  apP: number; sciP: number; aP: number; // physical automation, science, cognitive progress
  ref: number; // share of world output under redistributive-reform governments (faster transition)
  cnX: number; // China's export-control lever
  worldGdp: number; worldGdp0: number;
  stress: number; // world political stress, 2026 = 1
  sovShare: number; bustShare: number; // share of world output in sovereign stress or an AI credit bust
  frag: number; // average trade friction + export controls
  rUS: number; // US real rate
  pgmSpace: number; // t a year of asteroid PGMs delivered
}

export interface ComState {
  k: ComOut;
  p: Float64Array; prem: Float64Array; cnProc: Float64Array;
  minScar: number; westScar: number; // composites for robots, chips and power build (2026 = 1)
  fuelIdx: Float64Array; // fuel-cost index for power by region (2026 = 1)
  tot: Float64Array; // change in commodity net exports vs 2026, $T
  totGov: Float64Array; // part of it that reaches governments
  oilPeak: number;
  events: { year: number; region: Region | 'World'; text: string }[];
}

export function makeCommodities(P: Params, T: number, U: Units) {
  const C = P.commod, M = P.minerals;
  const N = U.N;
  const f32 = () => new Float32Array(T).fill(NaN);
  const out: ComOut = {
    price: COMMODS.map(f32), cost: COMMODS.map(f32), gross: COMMODS.map(f32), primary: COMMODS.map(f32), cap: COMMODS.map(f32), util: COMMODS.map(f32),
    rec: COMMODS.map(f32), cnProc: COMMODS.map(f32), prem: COMMODS.map(f32),
    prod: COMMODS.map(() => REGIONS.map(f32)), cons: COMMODS.map(() => REGIONS.map(f32)),
    evShare: f32(), batteryGwh: f32(), goldStock: f32()
  };
  // regional shares (2026), shared among a region's countries: production by resource rents, use by GDP
  const norm = (o: Partial<Record<Region, number>>, within: Float64Array) => {
    const v = REGIONS.map((r) => o[r] ?? 0);
    const s = v.reduce((a, b) => a + b, 0) || 1;
    return Float64Array.from(U.list, (u, i) => (v[U.reg[i]] / s) * within[i]);
  };
  const rentsOf = (k: Commod) => (k === 'oil' ? U.wOil : k === 'gas' ? U.wGas : k === 'coal' ? U.wCoal : U.wMin);
  const prod0 = COMMODS.map((k) => norm(SPEC[k].prod, rentsOf(k)));
  const cons0 = COMMODS.map((k) => norm(SPEC[k].cons, U.wGdp));
  // capacity by region, set so that 2026 utilisation reproduces the 2026 price. For oil and gas the 2026 tightness is
  // the Hormuz disruption: capacity is normal and a temporary outage (which fades) does the work.
  const outage0 = new Float64Array(NK);
  const capR = COMMODS.map((k, j) => {
    const s = SPEC[k];
    const u0 = s.gamma > 0 ? 0.92 + Math.log(s.p0 / s.pf) / s.gamma : 0.92;
    const primary0 = s.q0 * (1 - s.rec0);
    if (k === 'oil' || k === 'gas') { outage0[j] = primary0 / 0.92 - primary0 / u0; return Float64Array.from(prod0[j], (x) => (x * primary0) / 0.92); }
    return Float64Array.from(prod0[j], (x) => (x * primary0) / u0);
  });
  const pipe = COMMODS.map((k, j) => {
    const s = SPEC[k];
    const cap = capR[j].reduce((a, b) => a + b, 0);
    return new Float64Array(30).fill(0).map((_, y) => (y < leadOf(s, M.lag, 0, P.space.asiBoost) ? cap * (s.decline + s.trend) : 0));
  });
  const st = {
    out, prod0, cons0, capR, pipe, outage0, uF: 0,
    p: Float64Array.from(COMMODS, (k) => SPEC[k].p0),
    pAvg: Float64Array.from(COMMODS, (k) => SPEC[k].p0), // smoothed price for substitution and investment
    cum: new Float64Array(NK), // primary output since 2026
    res: Float64Array.from(COMMODS, (k) => SPEC[k].res * SPEC[k].q0 * (1 - SPEC[k].rec0)),
    subst: new Float64Array(NK), // log-change in intensity from substitution and thrift
    cnProc: Float64Array.from(COMMODS, (k) => SPEC[k].cnProc),
    prem: new Float64Array(NK).fill(1), prem0: new Float64Array(NK).fill(1),
    gHist: COMMODS.map(() => [] as number[]),
    gExp: Float64Array.from(COMMODS, (k) => SPEC[k].trend), // expected growth of use, smoothed
    ev: 0.25, evFleet: 0.05, vehicles0: 90, bat0: 0, gw: 1,
    smooth: { power: 0, clean: 0, chip: 0 },
    gold: { stock: 216000, fear: 0, mineCap: 3300 },
    U, N,
    gas: Float64Array.from(U.list, (u) => GAS_F0[u.region]),
    nonPower: { gas: new Float64Array(N), coal: new Float64Array(N) },
    drivers0: null as null | { powerAdd: number; cleanAdd: number; chipGw: number; stress: number; frag: number; rUS: number; ev: number },
    tot0: new Float64Array(N),
    state: {
      k: out, p: new Float64Array(NK), prem: new Float64Array(NK), cnProc: new Float64Array(NK), minScar: 1, westScar: 1,
      fuelIdx: new Float64Array(N).fill(1), tot: new Float64Array(N), totGov: new Float64Array(N), oilPeak: 0, events: []
    } as ComState,
    firsts: {} as Record<string, boolean>
  };
  void C;
  return st;
}
export type ComSim = ReturnType<typeof makeCommodities>;

function leadOf(s: CommodSpec, lag: number, apP: number, boost: number) {
  return Math.max(1, Math.round(s.lead * (lag / 8) * (1 - 0.4 * apP * Math.min(1.5, boost))));
}

/** Nuclear generation at the start, TWh by unit. */
export function nuclear0(U: Units): Float64Array { return Float64Array.from(U.list, (c) => c.elec * NUC0[c.region]); }
/** Nuclear share of new clean capacity this year. */
export function nuclearNew(r: Region, aP: number): number { return Math.min(0.6, NUC_NEW[r] + 0.1 * aP * AI_NUC[r]); }
/** Gas share of fossil generation this year. */
export function gasShare(sim: ComSim, i: number) { return sim.gas[i]; }

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);

/** One year of commodity markets. Call after the year's production, power and records are known. */
export function stepCommodities(sim: ComSim, D: ComDrivers, P: Params): ComState {
  const { out } = sim;
  const C = P.commod, M = P.minerals;
  const t = D.t;
  const U = sim.U, NR = sim.N, CAL = U.list;
  const boost = P.space.asiBoost; // ASI-era robotics strength, shared with the space module
  const Gw = (sim.gw = (() => { let a = 0, b = 0; for (let i = 0; i < NR; i++) { a += D.phys[i] * CAL[i].gdp; b += CAL[i].gdp; } return a / b; })());
  // metals are bought over the years a plant or data centre is built: smooth the lumpy arrivals; 2026 baselines are fixed
  if (!sim.drivers0) sim.drivers0 = { powerAdd: 1150, cleanAdd: 870, chipGw: 30, stress: D.stress, frag: D.frag, rUS: D.rUS, ev: 0.25 };
  const d0 = sim.drivers0;
  const sm = sim.smooth;
  if (t === 0) { sm.power = d0.powerAdd; sm.clean = d0.cleanAdd; sm.chip = d0.chipGw; }
  else { sm.power += 0.25 * (D.powerAdd - sm.power); sm.clean += 0.25 * (D.cleanAdd - sm.clean); sm.chip += 0.4 * (D.chipGw - sm.chip); }
  const powerIdx = sm.power / d0.powerAdd, cleanIdx = sm.clean / d0.cleanAdd, chipIdx = sm.chip / d0.chipGw;

  // ---- vehicles and EVs: sales share climbs toward 95%; ASI-era robotics and reform governments speed it
  if (t > 0) {
    const speed = C.evSpeed * (0.05 + 0.05 * D.apP + 0.03 * D.ref);
    sim.ev += (0.95 - sim.ev) * speed;
    sim.evFleet += (sim.ev - sim.evFleet) / 12;
  }
  const vehicles = sim.vehicles0 * Math.pow(Gw, 0.5); // M a year
  const evUnits = vehicles * sim.ev;
  const batGwh = evUnits * 60 + 0.45 * sim.smooth.clean + D.robotsBuilt * 2.5 + 0.3 * sim.smooth.chip;
  if (t === 0) sim.bat0 = batGwh;
  const batIdx = batGwh / sim.bat0;
  const vehIdx = vehicles / sim.vehicles0;
  out.evShare[t] = sim.ev; out.batteryGwh[t] = batGwh;

  // ---- gross use by region before price effects
  const decarb = Math.pow(1 - 0.012 - 0.01 * D.sciP, t);
  const elecShare = clamp(0.6 + 0.3 * D.sciP, 0, 0.95); // electrifiable share of transport oil (cars, vans, buses, then trucks)
  const iceIdx = (1 - elecShare) + elecShare * (1 - sim.evFleet) / (1 - 0.05);
  const regionUse = (j: number) => {
    const k = COMMODS[j], s = SPEC[k], q = s.q0;
    const u = new Float64Array(NR);
    if (k === 'oil') {
      for (let i = 0; i < NR; i++) u[i] = q * sim.cons0[j][i] * (0.62 * Math.pow(D.phys[i], 0.5) * iceIdx + 0.38 * Math.pow(D.phys[i], 0.45) * decarb);
      return u;
    }
    if (k === 'gas' || k === 'coal') {
      for (let i = 0; i < NR; i++) {
        const gs = sim.gas[i];
        const power = k === 'gas' ? (D.fossilGen[i] * gs + D.onsite[i]) / 5.0 : (D.fossilGen[i] * (1 - gs)) / 1.8;
        if (t === 0) sim.nonPower[k][i] = Math.max(0.1 * q * sim.cons0[j][i], q * sim.cons0[j][i] - power);
        u[i] = power + sim.nonPower[k][i] * Math.pow(D.phys[i], 0.4) * decarb * (k === 'coal' ? Math.pow(0.99, t) : 1);
      }
      return u;
    }
    if (k === 'uranium') {
      if (t === 0) { let n = 0; for (let i = 0; i < NR; i++) n += D.nucGen[i]; sim.uF = q / Math.max(1, n); } // ≈ 24 t U per TWh incl. inventory
      for (let i = 0; i < NR; i++) u[i] = D.nucGen[i] * sim.uF;
      return u;
    }
    // metals: world use from drivers, shared out by each region's physical output
    let g = 0;
    switch (k) {
      case 'copper': g = q * (0.55 * Math.pow(Gw, 0.6) + 0.22 * powerIdx + 0.08 * vehIdx * (1 + 2.5 * sim.ev) / 1.625 + 0.03 * chipIdx + 0.12 * Math.pow(Gw, 0.5)) + D.robotsBuilt * 0.006; break;
      case 'aluminium': g = q * (0.62 * Math.pow(Gw, 0.65) + 0.1 * powerIdx + 0.15 * vehIdx * (1 + 0.5 * sim.ev) / 1.125 + 0.02 * chipIdx + 0.11 * Math.pow(Gw, 0.5)) + D.robotsBuilt * 0.02; break;
      case 'iron': g = q * (0.88 * Math.pow(Gw, 0.6) * Math.pow(0.995, t) + 0.07 * powerIdx + 0.05 * vehIdx) + D.robotsBuilt * 0.03; break;
      case 'nickel': g = q * (0.68 * Math.pow(Gw, 0.6) + 0.24 * batIdx * Math.pow(0.97, t) + 0.08 * Math.pow(Gw, 0.5)); break;
      case 'lithium': g = q * (0.88 * batIdx * Math.pow(0.99, t) + 0.12 * Math.pow(Gw, 0.5)); break;
      case 'cobalt': g = q * (0.62 * batIdx * Math.pow(0.95, t) + 0.38 * Math.pow(Gw, 0.6)); break;
      case 'graphite': g = q * (0.7 * batIdx + 0.3 * Math.pow(Gw, 0.5)); break;
      case 'ree': g = q * (0.22 * (evUnits / (sim.vehicles0 * 0.25)) + 0.13 * cleanIdx + 0.45 * Math.pow(Gw, 0.4) + 0.05 * Math.pow(chipIdx, 0.5) + 0.15 * Math.pow(Gw, 0.3)) + D.robotsBuilt * 1.2; break;
      case 'gallium': g = q * (0.45 * Math.pow(chipIdx, 0.6) + 0.25 * powerIdx + 0.3 * Math.pow(Gw, 0.6)); break;
      case 'silver': {
        const goldIdx = sim.p[KI.gold] / SPEC.gold.p0;
        g = q * (0.17 * cleanIdx * Math.pow(0.97, t) + 0.3 * Math.pow(Gw, 0.7) + 0.05 * Math.pow(chipIdx, 0.5) + 0.2 * Math.pow(Gw, 0.5) + 0.28 * Math.pow(goldIdx, 0.8) * Math.pow(sim.p[j] / s.p0, -0.5));
        break;
      }
      case 'pgm': g = q * (0.55 * vehIdx * (1 - sim.ev) / 0.75 + 0.25 * Math.pow(Gw, 0.5) + 0.2 * (1 + 4 * D.sciP)); break;
      default: g = q;
    }
    let w = 0;
    for (let i = 0; i < NR; i++) { u[i] = sim.cons0[j][i] * Math.pow(D.phys[i], 0.8); w += u[i]; }
    for (let i = 0; i < NR; i++) u[i] = (u[i] / w) * g;
    return u;
  };

  // ---- prices, one commodity at a time
  const cnX = D.cnX;
  const totNow = new Float64Array(NR);
  let energyIdx = 1;
  {
    const e = 0.5 * sim.p[KI.oil] / SPEC.oil.pf + 0.3 * sim.p[KI.gas] / SPEC.gas.pf + 0.2 * sim.p[KI.coal] / SPEC.coal.pf;
    energyIdx = e;
  }
  const disc = 0.004 + 0.3 * M.growth + M.asiBoost * D.sciP; // resource discovery, share a year
  const autoCut = clamp(25 * M.asiBoost * D.apP, 0, 0.6);
  for (let j = 0; j < NK; j++) {
    const k = COMMODS[j], s = SPEC[k];
    const use = regionUse(j);
    if (k === 'gold') { const G = 4600 * Math.pow(Gw, 0.3); for (let i = 0; i < NR; i++) use[i] = (use[i] / s.q0) * G; }
    let gross = 0;
    for (let i = 0; i < NR; i++) gross += use[i];
    // substitution and thrift follow the smoothed price; materials science designs some uses out
    const targetSub = -C.subst * s.etaL * Math.log(sim.pAvg[j] / s.pf) + Math.log(1 - s.sci * D.sciP * Math.min(1, boost + 0.5));
    if (t > 0) sim.subst[j] += 0.15 * (targetSub - sim.subst[j]);
    gross *= Math.exp(sim.subst[j]);
    // recycling grows over time, faster with higher prices and AI sorting
    const rec = clamp((s.rec0 + (s.recMax * C.recycle * (1 + 0.3 * D.sciP) - s.rec0) * (1 - Math.exp(-t / 30))) * Math.pow(sim.pAvg[j] / s.pf, 0.15), 0, 0.85);
    // cost of new supply: depletion, automation, energy
    sim.res[j] *= 1 + disc;
    const depF = 1 + C.deplete * s.dep * (sim.cum[j] / sim.res[j]);
    const pf = s.pf * depF * (1 - s.auto * autoCut) * (1 + s.energy * (energyIdx - 1));
    // capacity this year (the 2026 Hormuz disruption hits oil and gas capacity, fading)
    let cap = 0;
    for (let i = 0; i < NR; i++) cap += sim.capR[j][i];
    if (k === 'pgm') cap += D.pgmSpace;
    if (k === 'oil' || k === 'gas') cap -= sim.outage0[j] * Math.exp(-t / Math.max(0.3, C.shock)); // the 2026 outage fades
    let price: number, primary: number;
    if (k === 'gold') {
      // gold: its value is a share of world wealth that rises with fear and falls with real rates; above-ground stock grows slowly
      const G = sim.gold;
      const fearT = C.goldFear * (1.0 * (D.stress - d0.stress) + 0.8 * D.sovShare + 0.6 * D.bustShare + 0.8 * (D.frag - d0.frag) - 6 * (D.rUS - d0.rUS));
      if (t > 0) G.fear += 0.4 * (fearT - G.fear);
      const V0 = (216000 * OZ_PER_T * s.p0) / 1e12;
      const V = V0 * Math.pow(D.worldGdp / D.worldGdp0, C.goldBeta) * Math.exp(G.fear);
      price = (V * 1e12) / (G.stock * OZ_PER_T);
      primary = Math.min(G.mineCap, G.mineCap * Math.pow(price / s.p0, 0.05));
      G.stock += primary;
      gross = primary / (1 - rec);
      out.goldStock[t] = G.stock;
      cap = G.mineCap;
    } else {
      // clear the market: primary use at price p must equal what capacity delivers at that utilisation
      const need = gross * (1 - rec);
      const f = (lp: number) => {
        const p = Math.exp(lp);
        const d = need * Math.pow(p / s.pf, -2 * s.etaS);
        const u = d / Math.max(1e-9, cap);
        return lp - Math.log(pf * clamp(Math.exp(0.7 * s.gamma * (u - 0.92)), 0.6, 10)); // below ~60% of the incentive price, mines idle
      };
      let lo = Math.log(pf * 0.3), hi = Math.log(pf * 12);
      for (let it = 0; it < 40; it++) { const m = 0.5 * (lo + hi); if (f(m) > 0) hi = m; else lo = m; }
      price = Math.exp(0.5 * (lo + hi));
      // inventories and term contracts carry part of last year's price into this year
      if (t > 0) price = Math.exp(0.6 * Math.log(price) + 0.4 * Math.log(sim.p[j]));
      if (s.backstop && price > s.backstop) price = s.backstop; // a backstop technology caps the price (supply at that price is unlimited)
      primary = s.backstop && price >= s.backstop ? need * Math.pow(price / s.pf, -2 * s.etaS) : Math.min(cap, need * Math.pow(price / s.pf, -2 * s.etaS));
      gross = primary / (1 - rec);
    }
    sim.p[j] = price;
    sim.pAvg[j] += 0.15 * (price - sim.pAvg[j]);
    sim.cum[j] += primary;
    // China's processing share falls when its controls make Western buyers pay a premium (diversification takes years)
    const premTarget = 1 + s.ctrl * cnX * sim.cnProc[j];
    if (t === 0) sim.prem0[j] = premTarget;
    sim.prem[j] = premTarget;
    if (t > 0 && s.cnProc > 0) {
      const floor = 0.25;
      const pull = C.diversify * (0.02 + 0.1 * (premTarget - 1) / premTarget) * (1 + D.apP * boost);
      sim.cnProc[j] = Math.max(floor, sim.cnProc[j] - pull * (sim.cnProc[j] - floor) * 0.3);
    }
    // investment: aim capacity at expected use after the lead time, more when prices are high
    const L = leadOf(s, M.lag, D.apP, boost);
    // planners extrapolate a smoothed growth of use (a single year's jump moves them little)
    const hist = sim.gHist[j];
    hist.push(gross);
    if (hist.length > 5) {
      const g5 = Math.pow(hist[hist.length - 1] / hist[hist.length - 6], 1 / 5) - 1;
      sim.gExp[j] += 0.2 * (clamp(g5, -0.06, 0.15) - sim.gExp[j]);
    }
    const gD = clamp(sim.gExp[j], -0.04, 0.08);
    const prof = k === 'gold' ? clamp(Math.pow(sim.pAvg[j] / pf, 0.3), 0.7, 1.3) : clamp(Math.pow(sim.pAvg[j] / pf, M.elasticity * 4), 0.7, 1.5);
    const capBase = k === 'gold' ? sim.gold.mineCap : sim.capR[j].reduce((a, b) => a + b, 0);
    let inPipe = 0;
    for (let y = 0; y < sim.pipe[j].length; y++) inPipe += sim.pipe[j][y];
    // planners look about five years ahead whatever the lead time; they do not bet on a decade of exponential growth
    const target = (k === 'gold' ? capBase * (1 + 0.005) ** L : (gross * (1 - rec) * Math.pow(1 + gD, Math.min(L, 5))) / 0.92) * prof;
    const gMax = (k === 'gold' ? 0.02 : s.gMax) * (1 + 0.5 * D.apP * Math.min(1.5, boost));
    const add = clamp(target - capBase * Math.pow(1 - s.decline, L) - inPipe, 0, gMax * capBase);
    // projects finish over a few years around the lead time
    const last = sim.pipe[j].length - 1;
    sim.pipe[j][Math.min(last, Math.max(0, L - 2))] += 0.25 * add;
    sim.pipe[j][Math.min(last, L - 1)] += 0.5 * add;
    sim.pipe[j][Math.min(last, L)] += 0.25 * add;
    const arrive = sim.pipe[j][0];
    for (let y = 0; y < sim.pipe[j].length - 1; y++) sim.pipe[j][y] = sim.pipe[j][y + 1];
    sim.pipe[j][sim.pipe[j].length - 1] = 0;
    if (k === 'gold') {
      sim.gold.mineCap = sim.gold.mineCap * (1 - s.decline) + arrive;
    } else {
      // new capacity goes where the resource is; Western buyers pay to build outside China when controls bite
      const w = new Float64Array(NR);
      let ws = 0;
      for (let i = 0; i < NR; i++) {
        const r = CAL[i].region;
        w[i] = sim.prod0[j][i] * (r === 'CN' && s.cnProc > 0 ? Math.max(0.3, sim.cnProc[j] / Math.max(1e-9, s.cnProc)) : 1) + (r !== 'CN' && s.cnProc > 0 ? 0.02 * (sim.prem[j] - 1) * EXPOSE[r] : 0);
        ws += w[i];
      }
      for (let i = 0; i < NR; i++) sim.capR[j][i] = sim.capR[j][i] * (1 - s.decline) + arrive * (w[i] / ws);
    }
    // records
    const capNow = k === 'gold' ? sim.gold.mineCap : cap;
    out.price[j][t] = price; out.cost[j][t] = pf; out.gross[j][t] = gross; out.primary[j][t] = primary; out.cap[j][t] = capNow;
    out.util[j][t] = primary / Math.max(1e-9, capNow); out.rec[j][t] = rec; out.cnProc[j][t] = sim.cnProc[j]; out.prem[j][t] = sim.prem[j];
    // the Hormuz outage removes Gulf output, so it comes off MENA's share (shared by its producers' capacity)
    const capEff = Float64Array.from(sim.capR[j]);
    if (k === 'oil' || k === 'gas') {
      const mena = REGIONS.indexOf('MENA');
      let mc = 0;
      for (let i = 0; i < NR; i++) if (U.reg[i] === mena) mc += capEff[i];
      const cut = Math.min(mc, sim.outage0[j] * Math.exp(-t / Math.max(0.3, C.shock)));
      for (let i = 0; i < NR; i++) if (U.reg[i] === mena && mc > 0) capEff[i] = Math.max(0, capEff[i] - (cut * capEff[i]) / mc);
    }
    let capSum = 0;
    for (let i = 0; i < NR; i++) capSum += capEff[i];
    let useSum = 0;
    for (let i = 0; i < NR; i++) useSum += use[i];
    for (let g = 0; g < REGIONS.length; g++) { out.prod[j][g][t] = 0; out.cons[j][g][t] = 0; }
    for (let i = 0; i < NR; i++) {
      const ps = k === 'gold' ? sim.prod0[j][i] : capEff[i] / Math.max(1e-9, capSum);
      const cs = use[i] / Math.max(1e-9, useSum);
      out.prod[j][U.reg[i]][t] += ps; out.cons[j][U.reg[i]][t] += cs;
      // net exports of primary material at this year's price
      totNow[i] += s.value * price * primary * (ps - cs);
    }
    // events
    const f = sim.firsts;
    if (!f['x' + k] && t > 2 && price > 2.5 * s.p0 && k !== 'gold') { f['x' + k] = true; sim.state.events.push({ year: D.year, region: 'World', text: `${s.name} price at ${(price / s.p0).toFixed(1)}× its 2026 level` }); }
  }
  // oil demand peak
  {
    const j = KI.oil;
    const g = out.gross[j][t];
    if (g > sim.state.oilPeak) sim.state.oilPeak = g;
    else if (!sim.firsts.oilPeak && t > 3 && g < 0.97 * sim.state.oilPeak) { sim.firsts.oilPeak = true; sim.state.events.push({ year: D.year, region: 'World', text: `Oil demand has peaked: ${g.toFixed(0)} mb/d, 3% below the high` }); }
  }
  if (!sim.firsts.gold10k && sim.p[KI.gold] > 10000) { sim.firsts.gold10k = true; sim.state.events.push({ year: D.year, region: 'World', text: `Gold above $10,000 an ounce (2025 prices)` }); }
  if (!sim.firsts.reeDiv && sim.cnProc[KI.ree] < 0.7) { sim.firsts.reeDiv = true; sim.state.events.push({ year: D.year, region: 'CN', text: 'China’s share of rare-earth processing falls below 70%' }); }

  // ---- fuel mix drifts toward gas (and away from coal) in power
  for (let i = 0; i < NR; i++) {
    const r = CAL[i].region;
    sim.gas[i] = GAS_F0[r] + (GAS_F1[r] - GAS_F0[r]) * (1 - Math.exp(-(t + 1) / 30));
  }
  // ---- composites for robots, chips and power build, and fuel costs for electricity
  let lnW = 0, lnWest = 0, wsum = 0;
  for (const [k, w] of Object.entries(TECH_W) as [Commod, number][]) {
    const j = KI[k];
    lnW += w * Math.log(sim.p[j] / SPEC[k].p0);
    lnWest += w * Math.log((sim.p[j] * sim.prem[j]) / (SPEC[k].p0 * sim.prem0[j]));
    wsum += w;
  }
  const S = sim.state;
  // build costs respond more than one-for-one to material prices: materials gate whole projects (a missing transformer or magnet stops the line)
  S.minScar = Math.exp(1.5 * lnW / wsum);
  S.westScar = Math.exp(1.5 * lnWest / wsum);
  for (let i = 0; i < NR; i++) {
    const gs = sim.gas[i];
    S.fuelIdx[i] = gs * (sim.p[KI.gas] / SPEC.gas.p0) + (1 - gs) * (sim.p[KI.coal] / SPEC.coal.p0);
  }
  if (t === 0) sim.tot0 = Float64Array.from(totNow);
  for (let i = 0; i < NR; i++) {
    S.tot[i] = totNow[i] - sim.tot0[i];
    S.totGov[i] = S.tot[i] * GOV_RENT[CAL[i].region];
  }
  S.p = sim.p; S.prem = sim.prem; S.cnProc = sim.cnProc;
  return S;
}
