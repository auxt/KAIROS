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
  demo: { tfrLong: 1.45, rebound: 0.4, tfrSpeed: 35, tfrAsi: 0, leTrend: 0.12, leAsi: 0.3, medLag: 8, leMax: 105, health: 0.6, oldWork: 0.5, pensionIdx: 0.5 },
  ppp: { catchUp: 0.25 },
  commod: { evSpeed: 1, shock: 1.2, recycle: 1, subst: 1, deplete: 1, diversify: 1, goldFear: 1, goldBeta: 0.5 },
  space: {
    on: true, launch0: 3000, learn: 0.2, reuseYear: 2030, reuseFactor: 0.5, floor: 100, capGrowth: 0.22, asiBoost: 0.5,
    odc: { on: true, start: 2030, kgPerKw: 30, ramp: 0.5 },
    sbsp: { on: true, start: 2046, kgPerKw: 25, support: 1.5 },
    moon: { on: true, base: 2038, budget: 0.00008 },
    mars: { on: true, crew: 2040, budget: 0.00006 },
    mining: { on: true, start: 2048 },
    debris: 1
  },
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
    patch: (p) => ({ ...p, ai: { ...p.ai, adoptSpeed: 0.5 }, power: { ...p.power, build: 0.7, asiBoost: 0.1 }, robots: { ...p.robots, prodGrowthMax: 0.3, selfRep: 0.2 }, compute: { ...p.compute, fabMax: 0.4 }, minerals: { ...p.minerals, elasticity: 0.04, lag: 13, asiBoost: 0.005 }, commod: { ...p.commod, recycle: 0.6, subst: 0.6, deplete: 1.3 } })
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
    id: 'com-squeeze', name: 'Critical-mineral squeeze', group: 'Commodities',
    description: 'Mines take half as long again to open and respond weakly to prices; recycling, substitution and diversification away from China lag; depletion bites harder. Emergent ASI 2027 otherwise.',
    patch: (p) => ({ ...p, minerals: { ...p.minerals, lag: 12, elasticity: 0.04 }, commod: { ...p.commod, recycle: 0.6, subst: 0.5, diversify: 0.5, deplete: 1.5 } })
  },
  {
    id: 'com-ban', name: 'China cuts off critical minerals', group: 'Commodities',
    description: 'From 2027 China bans exports of rare earths, gallium, graphite and battery materials to the West (export controls pinned at maximum). Prices for Western buyers jump until processing is built elsewhere.',
    patch: (p) => ({ ...p, politics: { ...p.politics, mode: 'emergent', decideYear: 2027, pins: { ...p.politics.pins, CN: { ...(p.politics.pins.CN ?? {}), exportCtrl: 1 } } } })
  },
  {
    id: 'com-oilglut', name: 'Fast EVs, oil glut', group: 'Commodities',
    description: 'The Hormuz shock clears within months and electric vehicles spread twice as fast as stated policies (≈70% of new cars by 2032): oil demand peaks before 2030 and prices slide; petrostates lose.',
    patch: (p) => ({ ...p, commod: { ...p.commod, evSpeed: 2, shock: 0.5 } })
  },
  {
    id: 'com-oilshock', name: 'Long Hormuz crisis', group: 'Commodities',
    description: 'The 2026 oil and gas outage lasts years instead of months and EV adoption slows: high energy prices, dearer power for Europe and Asia, windfalls for exporters outside the Gulf.',
    patch: (p) => ({ ...p, commod: { ...p.commod, shock: 5, evSpeed: 0.7 } })
  },
  {
    id: 'com-gold', name: 'Gold as the haven', group: 'Commodities',
    description: 'Gold responds strongly to political stress, debt crises and bloc fragmentation and keeps more of its share of world wealth; politics is more volatile.',
    patch: (p) => ({ ...p, commod: { ...p.commod, goldFear: 2.5, goldBeta: 0.7 }, politics: { ...p.politics, volatility: 1.5 } })
  },
  {
    id: 'com-abundance', name: 'AI mining abundance', group: 'Commodities',
    description: 'ASI-era robots and science find, mine, recycle and substitute materials far faster: shorter lead times, strong price response, more discovery and automation, rapid diversification.',
    patch: (p) => ({ ...p, minerals: { ...p.minerals, lag: 5, elasticity: 0.12, asiBoost: 0.04 }, commod: { ...p.commod, recycle: 1.6, subst: 1.5, diversify: 2, deplete: 0.6 } })
  },
  {
    id: 'space-odc', name: 'Orbital data centres', group: 'Space',
    description: 'Launch costs fall faster than history (24% per doubling, full reuse cutting prices by 60%, $60/kg floor); orbital compute starts commercially in 2028 at 20 kg per kW and scales fast. Emergent ASI 2027 otherwise.',
    patch: (p) => ({ ...p, space: { ...p.space, learn: 0.24, reuseFactor: 0.4, floor: 60, capGrowth: 0.3, odc: { ...p.space.odc, start: 2028, kgPerKw: 20, ramp: 0.8 } } })
  },
  {
    id: 'space-sbsp', name: 'Space solar power push', group: 'Space',
    description: 'China, Europe and Japan back space solar: first grid plant in 2040, lighter designs (15 kg per kW launched) and a strong policy premium for firm clean power. Launch costs a little faster than the historical learning curve.',
    patch: (p) => ({ ...p, space: { ...p.space, learn: 0.22, reuseFactor: 0.45, floor: 80, sbsp: { ...p.space.sbsp, start: 2040, kgPerKw: 15, support: 2.5 } } })
  },
  {
    id: 'space-moonmars', name: 'Moon base and Mars settlement', group: 'Space',
    description: 'A lunar race: continuous crew from 2034 and 2.5× the lunar budget; first Mars crew in 2035 with 2.5× the Mars budget. Launch costs as in the default.',
    patch: (p) => ({ ...p, space: { ...p.space, moon: { ...p.space.moon, base: 2034, budget: 0.0002 }, mars: { ...p.space.mars, crew: 2035, budget: 0.00015 } } })
  },
  {
    id: 'space-industry', name: 'Space industry takes off', group: 'Space',
    description: 'ASI-era robotics builds in space: fast launch learning, a $30/kg floor, orbital compute from 2028, space solar from 2040, lunar base 2034, Mars crew 2036, asteroid metals from 2038 and materials made in space. The optimistic end of the evidence.',
    patch: (p) => ({ ...p, space: { ...p.space, asiBoost: 1.5, learn: 0.25, reuseFactor: 0.4, floor: 30, capGrowth: 0.35, odc: { on: true, start: 2028, kgPerKw: 20, ramp: 0.8 }, sbsp: { on: true, start: 2040, kgPerKw: 15, support: 2 }, moon: { on: true, base: 2034, budget: 0.00015 }, mars: { on: true, crew: 2036, budget: 0.0001 }, mining: { on: true, start: 2038 } } })
  },
  {
    id: 'space-kessler', name: 'Crowded orbits: Kessler cascade risk', group: 'Space',
    description: 'The orbital-compute build-out with eight times the debris hazard: a cascade in low orbit destroys 40% of orbital compute and raises launch costs for several years.',
    patch: (p) => ({ ...p, space: { ...p.space, learn: 0.24, reuseFactor: 0.4, floor: 60, capGrowth: 0.3, debris: 8, odc: { ...p.space.odc, start: 2028, kgPerKw: 20, ramp: 0.8 } } })
  },
  {
    id: 'space-off', name: 'No space build-out', group: 'Space',
    description: 'Only today’s satellite economy: no orbital compute, space solar, lunar base, Mars landings or space mining. The comparison for the space scenarios.',
    patch: (p) => ({ ...p, space: { ...p.space, on: false } })
  },
  {
    id: 'pop-dearth', name: 'Birth dearth, slow medicine', group: 'Population and longevity',
    description: 'Fertility keeps falling (long-run 1.2, little recovery in East Asia, AI companions pull it lower) and AI medicine adds only 0.1 years of life a year. Emergent ASI 2027 otherwise.',
    patch: (p) => ({ ...p, demo: { ...p.demo, tfrLong: 1.2, rebound: 0.1, tfrAsi: -0.15, leAsi: 0.1, medLag: 10, leMax: 95, health: 0.5 } })
  },
  {
    id: 'pop-dividend', name: 'Longevity dividend', group: 'Population and longevity',
    description: 'AI medicine adds 0.6 years of life a year from the mid-2030s, mostly in good health; older people stay active and pension ages follow health. Fertility declines as in the default.',
    patch: (p) => ({ ...p, demo: { ...p.demo, leAsi: 0.6, medLag: 6, leMax: 120, health: 0.8, oldWork: 0.6, pensionIdx: 0.7 } })
  },
  {
    id: 'pop-radical', name: 'Radical life extension', group: 'Population and longevity',
    description: 'Ageing itself becomes treatable: about a year of life expectancy gained per year at maturity (near “escape velocity”), ceiling 150, 90% healthy. Fertility settles at 1.3.',
    patch: (p) => ({ ...p, demo: { ...p.demo, tfrLong: 1.3, leAsi: 1.0, medLag: 6, leMax: 150, health: 0.9, oldWork: 0.6, pensionIdx: 0.8 } })
  },
  {
    id: 'pop-frail', name: 'Longer but frailer lives', group: 'Population and longevity',
    description: 'Medicine extends life (+0.5 years a year) but not health: only a quarter of extra years are healthy, few older people stay active and pension ages barely move.',
    patch: (p) => ({ ...p, demo: { ...p.demo, leAsi: 0.5, leMax: 115, health: 0.25, oldWork: 0.35, pensionIdx: 0.15 } })
  },
  {
    id: 'pop-rebound', name: 'Abundance baby boom', group: 'Population and longevity',
    description: 'With abundance, shorter hours and AI childcare, fertility recovers: long-run level +0.4 once ASI matures, low-fertility regions recover most of the gap, and births respond to wellbeing.',
    patch: (p) => ({ ...p, demo: { ...p.demo, tfrAsi: 0.4, rebound: 0.7 }, society: { ...p.society, fertility: 0.5 } })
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
