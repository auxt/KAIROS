// Default parameters, policy templates and the scenario library.
import type { Levers, Params, PolicyTable, Regime } from './engine/types';

export const DEFAULT_PARAMS: Params = {
  seed: 20270101,
  start: 2026,
  years: 50,
  asi: { on: true, year: 2027, takeoff: 6, cogCeil: 0.98, physCeil: 0.9, physLag: 3, physTakeoff: 10, fte: 10, sci: 0.012, sciLag: 4 },
  ai: { fte0: 0.3, fteGrowth: 0.3, fteCapRef: 1, cog0: 0.3, cogRef: 0.4, phys0: 0.12, physRef: 0.3, robotFte0: 0.3, robotFteAsi: 1.5, adoptSpeed: 1 },
  sigma: 0.6,
  sigmaB: 0.5,
  compute: { fabGrowth: 0.4, fabMax: 0.6, perfGrowth: 0.3, effGain: 0.3, life: 4.5, markup: 0.3 },
  robots: { prodGrowthMax: 0.5, selfRep: 0.8, learn: 0.18, priceFloor: 0.008 },
  power: { build: 1, lag: 4, aiPriority: 0.7, asiBoost: 0.5 },
  minerals: { growth: 0.025, elasticity: 0.08, lag: 8, asiBoost: 0.015 },
  finance: { bustSens: 1, forcedBust: 0, debtShare: 0.35, sovTol: 1 },
  society: { meaning: 1, passivity: 0.3, motivation: 1, fertility: 0 },
  politics: { mode: 'emergent', volatility: 1, decideYear: 2028, decisions: {}, pins: {} },
  climate: { tcre: 0.45, damage: 'moderate' },
  tail: { on: false, cumRisk: 0.03 }
};

/** What each political regime does with the levers, once its reforms have phased in.
 *  'SQ' keeps the region's 2026 settings. Values are targets; state-contingent parts are applied in the model. */
export const TEMPLATES: Record<Regime, Partial<Levers>> = {
  SQ: {},
  POP: { ubi: 0.04, aiTax: 0.15, regulate: 0.5, roles: 0.2, retrain: 0.3, powerBuild: 1.1 },
  REF: { ubi: 0.22, aiTax: 0.35, publicOwn: 0.35, hours: 0.8, roles: 0.6, retrain: 0.6, regulate: 0.25, powerBuild: 1.5 },
  CTRL: { ubi: 0.06, aiTax: 0.3, publicOwn: 0.55, roles: 0.5, retrain: 0.5, regulate: 0.2, powerBuild: 1.8 }
};

export const REGIME_NAME: Record<Regime, string> = {
  SQ: 'Market status quo',
  POP: 'Protectionist-populist',
  REF: 'Redistributive reform',
  CTRL: 'State-directed'
};
export const REGIME_DESC: Record<Regime, string> = {
  SQ: 'Keeps 2026 policy: no broad transfers, light AI tax, private ownership of AI capital.',
  POP: 'Tariffs and an AI-deployment brake, small targeted transfers, deficit spending.',
  REF: 'AI-rent dividend (universal transfer), public AI fund, shorter hours, civic roles, faster power build.',
  CTRL: 'State steers investment and owns much of the AI capital; job and role programmes; very fast power build.'
};

export interface Preset {
  id: string;
  name: string;
  group: string;
  description: string;
  patch: (p: Params) => Params;
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const all = (v: Partial<Levers>, keys: string[]): PolicyTable => Object.fromEntries(keys.map((k) => [k, { ...v }]));
const WEST = ['US', 'EU', 'EAA', 'OAE'];

export const PRESETS: Preset[] = [
  {
    id: 'emergent', name: 'ASI 2027: let the model decide', group: 'Superintelligence in 2027',
    description: 'ASI-level AI arrives in 2027. Physical limits, finance, labour markets and politics respond on their own; the branch the world takes is an outcome, not an input.',
    patch: (p) => p
  },
  {
    id: 'A', name: 'A. Gated boom', group: 'Superintelligence in 2027',
    description: 'ASI arrives in 2027, but organisations, power, chips, robots and minerals throttle deployment: slower adoption, power build and robot scale-up. Politics emergent.',
    patch: (p) => ({ ...p, ai: { ...p.ai, adoptSpeed: 0.5 }, power: { ...p.power, build: 0.7, asiBoost: 0.1 }, robots: { ...p.robots, prodGrowthMax: 0.3, selfRep: 0.2 }, compute: { ...p.compute, fabMax: 0.4 }, minerals: { ...p.minerals, elasticity: 0.04, asiBoost: 0.005 } })
  },
  {
    id: 'B', name: 'B. Concentrated abundance', group: 'Superintelligence in 2027',
    description: 'Robots and power close the physical gap in the 2030s; ownership stays concentrated. Policy is held at 2026 settings everywhere (you decide mode).',
    patch: (p) => ({ ...p, power: { ...p.power, build: 1.4, asiBoost: 0.9 }, robots: { ...p.robots, prodGrowthMax: 0.65, selfRep: 1.2 }, compute: { ...p.compute, fabMax: 0.7 }, minerals: { ...p.minerals, elasticity: 0.12, asiBoost: 0.025 }, politics: { ...p.politics, mode: 'decide', decisions: {} } })
  },
  {
    id: 'C', name: 'C. Shared abundance', group: 'Superintelligence in 2027',
    description: 'Same technology as B, but advanced economies adopt AI-rent dividends, a public AI fund, shorter hours and civic roles from 2029; China expands its state dividend.',
    patch: (p) => ({
      ...p, power: { ...p.power, build: 1.4, asiBoost: 0.9 }, robots: { ...p.robots, prodGrowthMax: 0.65, selfRep: 1.2 }, compute: { ...p.compute, fabMax: 0.7 }, minerals: { ...p.minerals, elasticity: 0.12, asiBoost: 0.025 },
      politics: { ...p.politics, mode: 'decide', decideYear: 2029, decisions: { ...all({ ubi: 0.22, aiTax: 0.35, publicOwn: 0.35, hours: 0.8, roles: 0.6, retrain: 0.6, regulate: 0.2, powerBuild: 1.5 }, WEST), CN: { ubi: 0.15, aiTax: 0.3, publicOwn: 0.6, roles: 0.6, retrain: 0.5, powerBuild: 1.8 }, IN: { ubi: 0.1, aiTax: 0.25, publicOwn: 0.2, roles: 0.4, retrain: 0.4 }, LAM: { ubi: 0.1, aiTax: 0.25, publicOwn: 0.2, roles: 0.3 }, SEA: { ubi: 0.1, aiTax: 0.25, publicOwn: 0.2, roles: 0.3 } } }
    })
  },
  {
    id: 'D', name: 'D. Bust and backlash', group: 'Superintelligence in 2027',
    description: 'An AI credit bust hits in 2028 and politics turns on the technology: advanced economies brake AI deployment from 2029 (pinned), other policy emergent, higher political volatility.',
    patch: (p) => ({ ...p, finance: { ...p.finance, forcedBust: 2028, bustSens: 1.5 }, politics: { ...p.politics, mode: 'emergent', volatility: 1.6, decideYear: 2029, pins: all({ regulate: 0.6 }, ['US', 'EU', 'OAE', 'EAA']) }, power: { ...p.power, build: 0.9 }, compute: { ...p.compute, fabMax: 0.5 } })
  },
  {
    id: 'E', name: 'E. With tail risk', group: 'Superintelligence in 2027',
    description: 'Emergent ASI 2027 with the discontinuity hazard switched on (loss of control or great-power war over compute, 5% cumulative). If it fires, the projection stops.',
    patch: (p) => ({ ...p, tail: { on: true, cumRisk: 0.05 } })
  },
  {
    id: 'late', name: 'ASI arrives in 2035', group: 'Other paths',
    description: 'The same transition eight years later, after a longer run of ordinary AI progress. Politics emergent.',
    patch: (p) => ({ ...p, asi: { ...p.asi, year: 2035 } })
  },
  {
    id: 'slow', name: 'Slow takeoff, human-complementary AI', group: 'Other paths',
    description: 'ASI in 2027 but a 15-year takeoff, a lower ceiling on cognitive automation (90%) and stronger complementarity between tasks.',
    patch: (p) => ({ ...p, asi: { ...p.asi, takeoff: 15, cogCeil: 0.9, physCeil: 0.7, physTakeoff: 18 }, sigma: 0.45 })
  },
  {
    id: 'ref', name: 'Reference: AI plateau, no ASI', group: 'Other paths',
    description: 'AI keeps improving at today’s pace and then plateaus. No superintelligence. The comparison baseline for every other scenario.',
    patch: (p) => ({ ...p, asi: { ...p.asi, on: false } })
  }
];

export function presetParams(id: string): Params {
  const p = PRESETS.find((x) => x.id === id) ?? PRESETS[0];
  return p.patch(clone(DEFAULT_PARAMS));
}
