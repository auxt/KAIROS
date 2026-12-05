// KAIROS shared types: parameters, policy levers, run outputs and ensemble statistics.
import type { ComOut } from './commodities';

export const REGIONS = ['US', 'EU', 'CN', 'IN', 'EAA', 'OAE', 'REU', 'MENA', 'SSA', 'LAM', 'SEA'] as const;
export type Region = (typeof REGIONS)[number];
export const NR = REGIONS.length;

/** Political regimes. Labels describe a policy bundle, not any party or government. */
export const REGIMES = ['SQ', 'POP', 'REF', 'CTRL'] as const;
export type Regime = (typeof REGIMES)[number];

/** Policy levers. Every one can be left to the politics module or set by the user. */
export interface Levers {
  ubi: number; // universal transfer per adult, share of national income per head (0–0.5)
  aiTax: number; // tax rate on AI and robot income (0–0.7)
  publicOwn: number; // public share of AI and robot capital income (sovereign AI fund) (0–0.8)
  hours: number; // working-time index, 1 = 2026 hours (0.5–1.1)
  roles: number; // civic roles, care and lifelong-education programmes (0–1)
  retrain: number; // retraining and job matching (0–1)
  tariff: number; // trade friction (0–0.3)
  regulate: number; // brake on AI deployment (0–1)
  exportCtrl: number; // export controls: chips (US bloc) or critical minerals (China) (0–1)
  powerBuild: number; // multiplier on how fast power capacity can be built (0.6–2.5)
}
export type LeverKey = keyof Levers;
export const LEVER_KEYS: LeverKey[] = ['ubi', 'aiTax', 'publicOwn', 'hours', 'roles', 'retrain', 'tariff', 'regulate', 'exportCtrl', 'powerBuild'];

/** Lever settings by region (applies to every country in it) or by country (ISO3, overrides its region). */
export type PolicyTable = Partial<Record<string, Partial<Levers>>>;

export interface Params {
  seed: number;
  /** what the model simulates: every country as its own unit (default) or the eleven regions (faster) */
  units?: 'countries' | 'regions';
  start: number; // first year
  years: number; // horizon in years after start
  asi: {
    on: boolean;
    year: number; // year ASI-level capability arrives
    takeoff: number; // years from arrival until cognitive automation is ~90% of its ceiling
    cogCeil: number; // share of cognitive tasks AI can do at maturity
    physCeil: number; // share of physical tasks robots can do at maturity
    physLag: number; // years after arrival before robotics capability ramps
    physTakeoff: number; // years for physical automation to reach ~90% of its ceiling
    fte: number; // worker-equivalents per H100-equivalent at maturity
    sci: number; // extra TFP growth from AI-accelerated science at maturity (per year)
    sciLag: number; // years before science gains arrive
  };
  ai: {
    fte0: number; // worker-equivalents per H100e in 2026
    fteGrowth: number; // pre-ASI annual growth of fte
    fteCapRef: number; // pre-ASI cap
    cog0: number; // cognitive tasks automatable in 2026
    cogRef: number; // without ASI, cognitive share automatable by 2050
    phys0: number;
    physRef: number;
    robotFte0: number; // worker-equivalents per robot in 2026
    robotFteAsi: number; // at physical maturity
    adoptSpeed: number; // multiplier on regional adoption speed
  };
  sigma: number; // substitution between tasks within a bundle
  sigmaB: number; // substitution between the cognitive and physical bundles
  compute: {
    fabGrowth: number; // annual growth of chip production volume in 2026
    fabMax: number; // ceiling on volume growth when demand outruns supply
    perfGrowth: number; // H100e per chip, annual growth in 2026 (decays)
    effGain: number; // energy-efficiency gain per year in 2026 (decays)
    life: number; // GPU service life, years
    markup: number; // base margin on AI services
  };
  robots: {
    prodGrowthMax: number; // ceiling on annual growth of robot production capacity
    selfRep: number; // extra capacity growth when robots can build robots
    learn: number; // cost decline per doubling of cumulative output
    priceFloor: number; // $M per robot
  };
  power: {
    build: number; // multiplier on maximum build rate
    lag: number; // years from decision to power
    aiPriority: number; // share of any shortfall borne by AI loads (rest by the economy)
    asiBoost: number; // extra build speed once AI and robots help construction
  };
  minerals: {
    growth: number; // base supply growth
    elasticity: number; // extra growth per unit of scarcity (after the lag)
    lag: number;
    asiBoost: number; // extra supply growth from AI discovery and recycling at maturity
  };
  finance: {
    bustSens: number; // multiplier on AI credit-bust hazard (0 = never)
    forcedBust: number; // year of a forced AI credit bust (0 = none)
    debtShare: number; // share of compute capex financed by debt
    sovTol: number; // multiplier on sovereign debt tolerance
  };
  society: {
    meaning: number; // sensitivity of meaning to involuntary job loss
    passivity: number; // pull of AI companions and passive leisure on engagement
    motivation: number; // sensitivity of labour participation to transfers and meaning
    fertility: number; // fertility response to wellbeing (−1 to +1)
  };
  politics: {
    mode: 'emergent' | 'decide';
    volatility: number; // multiplier on regime-switch hazards
    decideYear: number; // year user decisions take effect (decide mode)
    decisions: PolicyTable; // decide mode: full lever settings by region
    pins: PolicyTable; // emergent mode: levers pinned by the user
  };
  demo: {
    tfrLong: number; // long-run fertility that regions above it decline toward (births per woman)
    rebound: number; // share of the gap to tfrLong that very-low-fertility regions recover (0 = stay low)
    tfrSpeed: number; // years for about two-thirds of the fertility transition
    tfrAsi: number; // shift in long-run fertility once ASI is mature (− companions and opportunity cost, + abundance and AI childcare)
    leTrend: number; // life-expectancy gain at the frontier without ASI, years per year
    leAsi: number; // extra life-expectancy gain per year from AI-accelerated medicine at maturity
    medLag: number; // years from ASI arrival until medical gains start (trials, approval, roll-out)
    leMax: number; // soft ceiling on life expectancy at birth
    health: number; // share of extra years lived in good health (compression of morbidity)
    oldWork: number; // activity of healthy older people relative to prime-age participation
    pensionIdx: number; // share of healthy-life gains that push back the pension age
  };
  commod: {
    evSpeed: number; // speed of EV adoption (1 ≈ IEA stated policies: ~40% of new cars in 2030, ~50% in 2035)
    shock: number; // years for the 2026 Hormuz oil and gas outage to fade (e-folding)
    recycle: number; // recycling ambition (multiplier on the long-run recycled share)
    subst: number; // how strongly high prices drive substitution and thrift
    deplete: number; // how strongly using up resources raises costs
    diversify: number; // speed of building processing outside China when its controls bite
    goldFear: number; // sensitivity of gold to stress, crises, fragmentation and real rates
    goldBeta: number; // elasticity of gold's value to world output (wealth)
  };
  space: {
    on: boolean; // space build-out beyond today's satellite economy
    launch0: number; // $/kg to low Earth orbit, 2026 average price
    learn: number; // launch cost decline per doubling of cumulative mass launched
    reuseYear: number; // year fully reusable heavy lift enters routine service
    reuseFactor: number; // cost multiplier once full reuse matures
    floor: number; // $/kg floor (propellant, refurbishment, margins)
    capGrowth: number; // maximum annual growth of launch capacity
    asiBoost: number; // how strongly ASI-era robotics speeds the space industry (0–2)
    odc: { on: boolean; start: number; kgPerKw: number; ramp: number }; // orbital data centres: first commercial year, launch mass per kW, max growth of yearly additions
    sbsp: { on: boolean; start: number; kgPerKw: number; support: number }; // space solar: first grid plant, launch mass per kW delivered, policy premium on its value
    moon: { on: boolean; base: number; budget: number }; // year of continuous crew, spending as share of world GDP
    mars: { on: boolean; crew: number; budget: number }; // first crewed landing, spending as share of world GDP
    mining: { on: boolean; start: number }; // first asteroid metals delivered to Earth
    debris: number; // multiplier on the Kessler-cascade hazard
  };
  ppp: {
    catchUp: number; // Penn effect: % rise in a region's price level per 1% rise in its income relative to the US (PPP terms)
  };
  climate: { tcre: number; damage: 'moderate' | 'high' | 'threshold' };
  tail: { on: boolean; cumRisk: number };
}

/** Region series recorded every year. */
export const RVARS = [
  'pop', 'pop1564', 'pop65', 'tfr', 'le', 'active65', 'oldDep', 'hale', 'share65',
  'gdp', 'gdpPot', 'gdpPc', 'gdpPpp', 'gdpPcPpp', 'pli', 'growth', 'gni',
  'laborShare', 'wageIdx', 'b90Inc', 'unemp', 'particip', 'hours', 'employment',
  'autoCog', 'autoPhys', 'aiFte', 'aiFteRatio', 'robots', 'computeHost', 'computeOwn',
  'aiCapex', 'robotCapex', 'investShare', 'aiIncomeShare',
  'elecDemand', 'elecSupply', 'elecServed', 'dcShare', 'aiElecShare', 'cleanShare', 'elecPrice', 'sbspTwh', 'commodToT',
  'co2', 'damage', 'food',
  'govDebt', 'deficit', 'aiDebt', 'rate', 'bust',
  'top10', 'b90Share', 'meaning', 'wellbeing', 'trust', 'psi', 'tension', 'unrest', 'engaged',
  'regime', 'ubi', 'aiTax', 'publicOwn', 'hoursPol', 'roles', 'regulate', 'tariff', 'powerBuild'
] as const;
export type RVar = (typeof RVARS)[number];

export const GVARS = [
  'worldGdp', 'worldGrowth', 'worldPop', 'worldGdpPc', 'worldGdpPpp', 'worldGdpPcPpp', 'temp', 'co2', 'cumCo2',
  'chipSupply', 'chipMarkup', 'computeWorld', 'aiFteWorld', 'aiPriceW', 'aiPriceC', 'idleW',
  'robotsWorld', 'robotProd', 'robotPrice', 'mineralScarcity', 'powerShort', 'demandGap',
  'asiProgress', 'physProgress', 'fte', 'laborShareWorld', 'unempWorld', 'wellbeingWorld', 'psiWorld', 'aiCapexWorld', 'elecWorld', 'dcShareWorld',
  'worldTfr', 'worldLe', 'share65World', 'oldDepWorld', 'active65World',
  'launchCost', 'launchMass', 'launchCap', 'orbitGw', 'orbitShare', 'sbspGw', 'sbspShare', 'sbspLcoe', 'moonPop', 'marsPop', 'lunarWater', 'pgmT', 'spaceMfg', 'spaceEcon', 'spaceShare', 'orbitMass', 'debrisRisk',
  'oilPrice', 'gasPrice', 'coalPrice', 'uraniumPrice', 'copperPrice', 'lithiumPrice', 'reePrice', 'goldPrice', 'silverPrice', 'energyIdx', 'metalsIdx', 'oilDemand', 'evShare'
] as const;
export type GVar = (typeof GVARS)[number];

export interface ModelEvent { year: number; region: Region | 'World' | string; kind: 'bust' | 'regime' | 'sovereign' | 'wall' | 'tail' | 'policy' | 'space' | 'commodity'; text: string }

export type Outcome = 'REF' | 'A' | 'B' | 'C' | 'D' | 'E';

export interface RunOutput {
  years: number[];
  r: Record<RVar, Float64Array[]>; // [var][region][t]
  g: Record<GVar, Float64Array>;
  events: ModelEvent[];
  outcome: Outcome;
  metrics: Record<string, number>;
  stopped: number | null; // year a discontinuity ended the projection
  com?: ComOut; // commodity markets in detail
  /** unit-level series in country mode: the countries behind the region figures in `r` */
  u?: UnitOutput;
}

/** Series for each unit (country), [var][unit][t]; `region` gives each unit's region index. */
export interface UnitOutput { keys: string[]; region: number[]; r: Partial<Record<RVar, Float64Array[]>> }
/** Unit series kept in run outputs and ensemble fans (country views and the SkyRED globe). */
export const UVARS = ['gdp', 'gdpPc', 'growth', 'unemp', 'laborShare', 'wellbeing', 'meaning', 'unrest', 'psi', 'govDebt', 'regime', 'autoCog', 'b90Inc', 'pop'] as const satisfies readonly RVar[];
export type UVar = (typeof UVARS)[number];

/** Five quantiles (5, 16, 50, 84, 95) per year. */
export type Fan = Float32Array; // length T * 5

export interface EnsembleOutput {
  n: number;
  years: number[];
  r: Partial<Record<RVar, Fan[]>>;
  g: Partial<Record<GVar, Fan>>;
  outcomes: Record<Outcome, number>;
  drivers: { name: string; key: string; corrGdp: number; corrLabor: number; corrWell: number }[];
  classDrivers: Record<Outcome, { key: string; name: string; z: number }[]>;
  stopShare: number[]; // share of runs stopped by each year
  regimeShare: Float32Array[]; // [region] T*4: share of runs in each regime
  seconds: number;
  /** country mode: fans of UVARS for every unit, and the share of runs in each regime */
  u?: { keys: string[]; region: number[]; fans: Partial<Record<UVar, Fan[]>>; regimeShare: Float32Array[] };
}
