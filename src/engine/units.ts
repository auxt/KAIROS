// The units KAIROS simulates. In country mode (the default) each of the 179 mapped countries is its own unit, with its
// own people, output, power, debt and politics; the eleven regions remain as blocs that group countries for the AI
// compute pools and the dashboard's region views (their figures are sums and averages of their countries). In region
// mode the eleven regions themselves are the units (KAIROS 0.1, and about twenty times faster).
//
// A country takes from public data (src/data/countries.json, built by scripts/build-countries.mjs): population and
// age structure, fertility, life expectancy, migration, GDP at market rates and PPP, unemployment, participation,
// investment, government debt and primary balance, trend growth, electricity and its low-carbon share, CO2, its
// political regime (V-Dem) and, where the BIS reports one, its real policy rate. Everything else (behaviour, policy
// levers, tax structure, inequality, trust and stress) comes from its region. Quantities the region holds as a whole
// (AI compute owned, robots, robot and chip making, data centres) are shared among its countries by GDP, with the
// chip makers named; commodity production is shared by resource rents (World Bank), use by GDP.
import countriesJson from '../data/countries.json';
import hexJson from '../data/hexworld.json';
import { CAL, CAL_BY, type RegionCal } from './regions';
import { REGIONS, type Region, type Regime } from './types';

export type UnitMode = 'countries' | 'regions';

export interface UnitCal extends Omit<RegionCal, 'key'> {
  key: string; // ISO3 in country mode, the region key in region mode
  region: Region; // the bloc it belongs to
  w: number; // share of its region's 2025 GDP
  fromData: string[]; // starting values taken from country data (the rest from the region)
}

export interface Units {
  mode: UnitMode;
  list: UnitCal[];
  N: number;
  reg: Int32Array; // unit -> region index
  idx: Record<string, number>;
  frontier: number; // the United States: the technology frontier, the price-level numeraire, the West pool's owner
  china: number; // the China pool's owner
  chipRent: [number, number][]; // West-pool chip-maker rents: designers and fabs
  chipHome: Float64Array; // share of a unit's chip purchases made at home (fabs)
  offshore: [number, number][]; // where US owners host compute abroad
  spaceW: [number, number][]; spaceC: [number, number][]; moon: [number, number][]; mars: [number, number][];
  sbspSite: Float64Array; // share of space-solar receivers
  bustOwners: number[]; // units whose AI credit can go bust
  major: Uint8Array; // big enough to name in the event log
  /** within-region weights: GDP, and resource rents for commodity production */
  wGdp: Float64Array; wOil: Float64Array; wGas: Float64Array; wCoal: Float64Array; wMin: Float64Array;
}

interface CountryData {
  region: Region; pop?: number; s014?: number; s65?: number; tfr?: number; le?: number; gdp?: number; ppp?: number; u0?: number;
  debt?: number; pb?: number; sinv?: number; gTrend?: number; p1?: number; mig?: number | null; elec?: number; clean?: number;
  co2?: number; vdem?: number; realRate?: number; rentOil?: number; rentGas?: number; rentCoal?: number; rentMin?: number;
}
const DATA = (countriesJson as unknown as { meta: { built: string; sources: string[] }; countries: Record<string, CountryData> });
export const COUNTRY_DATA_META = DATA.meta;

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const fin = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** where the region-level role lists send a region's share: to its countries by GDP */
function spread(list: [Region, number][], units: UnitCal[], idx: Record<string, number>, named?: Record<string, number>): [number, number][] {
  if (named) return Object.entries(named).filter(([k]) => k in idx).map(([k, w]) => [idx[k], w]);
  const out: [number, number][] = [];
  for (const [r, w] of list) units.forEach((u, i) => { if (u.region === r && u.w > 0) out.push([i, w * u.w]); });
  return out;
}

// region-level role lists (KAIROS 0.1)
const OFFSHORE: [Region, number][] = [['MENA', 0.45], ['SEA', 0.2], ['OAE', 0.15], ['EU', 0.1], ['LAM', 0.1]];
const SPACE_PROV_W: [Region, number][] = [['US', 0.85], ['EU', 0.06], ['EAA', 0.04], ['IN', 0.03], ['OAE', 0.02]];
const SPACE_PROV_C: [Region, number][] = [['CN', 0.92], ['REU', 0.08]];
const MOON_FUND: [Region, number][] = [['US', 0.5], ['CN', 0.3], ['EU', 0.07], ['EAA', 0.05], ['IN', 0.04], ['REU', 0.02], ['MENA', 0.02]];
const MARS_FUND: [Region, number][] = [['US', 0.7], ['CN', 0.25], ['MENA', 0.03], ['EU', 0.02]];
const SBSP_SITE: Record<Region, number> = { US: 0.08, EU: 0.1, CN: 0.6, IN: 0.03, EAA: 0.1, OAE: 0.06, REU: 0, MENA: 0.03, SSA: 0, LAM: 0, SEA: 0 };
// chip making: US designers and East Asian fabs share the West pool's rents; a fab country buys half its chips at home
const CHIP_RENT_R: [Region, number][] = [['US', 0.6], ['EAA', 0.4]];
const CHIP_RENT_C: Record<string, number> = { USA: 0.6, TWN: 0.24, KOR: 0.12, JPN: 0.04 };
const FAB_C = new Set(['TWN', 'KOR', 'JPN']);
const BUST_REGIONS: Region[] = ['US', 'CN', 'EU', 'EAA', 'OAE', 'MENA'];

function finish(mode: UnitMode, list: UnitCal[]): Units {
  const N = list.length;
  const idx = Object.fromEntries(list.map((u, i) => [u.key, i]));
  const reg = Int32Array.from(list, (u) => REGIONS.indexOf(u.region));
  const isC = mode === 'countries';
  const frontier = idx[isC ? 'USA' : 'US'], china = idx[isC ? 'CHN' : 'CN'];
  const wGdp = Float64Array.from(list, (u) => u.w);
  // commodity production weights inside each region: resource rents × GDP (GDP where the region reports no rents)
  const rentW = (k: 'rentOil' | 'rentGas' | 'rentCoal' | 'rentMin') => {
    if (!isC) return Float64Array.from(list, () => 1);
    const raw = list.map((u) => (DATA.countries[u.key]?.[k] ?? 0) * u.gdp);
    const out = new Float64Array(N);
    for (const r of REGIONS) {
      const members = list.map((u, i) => (u.region === r ? i : -1)).filter((i) => i >= 0);
      const s = members.reduce((a, i) => a + raw[i], 0);
      for (const i of members) out[i] = s > 0 ? raw[i] / s : list[i].w;
    }
    return out;
  };
  let world = 0;
  for (const u of list) world += u.gdp;
  return {
    mode, list, N, reg, idx, frontier, china,
    chipRent: isC ? spread([], list, idx, CHIP_RENT_C) : CHIP_RENT_R.map(([r, w]) => [idx[r], w]),
    chipHome: Float64Array.from(list, (u) => ((isC ? FAB_C.has(u.key) : u.key === 'EAA') ? 0.5 : 0)),
    offshore: spread(OFFSHORE, list, idx), spaceW: spread(SPACE_PROV_W, list, idx), spaceC: spread(SPACE_PROV_C, list, idx),
    moon: spread(MOON_FUND, list, idx), mars: spread(MARS_FUND, list, idx),
    sbspSite: Float64Array.from(list, (u) => SBSP_SITE[u.region] * u.w),
    // in the order of BUST_REGIONS (the order of the random draws in KAIROS 0.1), then the countries within each region
    bustOwners: BUST_REGIONS.flatMap((r) => list.map((u, i) => (u.region === r && (!isC || u.computeOwn >= 0.0015) ? i : -1)).filter((i) => i >= 0)),
    major: Uint8Array.from(list, (u) => (!isC || u.gdp / world >= 0.003 ? 1 : 0)),
    wGdp, wOil: rentW('rentOil'), wGas: rentW('rentGas'), wCoal: rentW('rentCoal'), wMin: rentW('rentMin')
  };
}

/** The eleven regions as units (KAIROS 0.1). */
function regionUnits(): Units {
  return finish('regions', CAL.map((c) => ({ ...c, region: c.key, w: 1, fromData: [] })));
}

const NAME_FIX: Record<string, string> = { USA: 'United States', GBR: 'United Kingdom', KOR: 'South Korea', TUR: 'Türkiye', RUS: 'Russia', IRN: 'Iran', SYR: 'Syria', VEN: 'Venezuela', BOL: 'Bolivia', TZA: 'Tanzania', COD: 'DR Congo', COG: 'Congo', LAO: 'Laos', VNM: 'Vietnam', PRK: 'North Korea', MDA: 'Moldova', CZE: 'Czechia', XKX: 'Kosovo', PSE: 'Palestine', TWN: 'Taiwan' };
const HEX_NAMES = (hexJson as unknown as { names: Record<string, string> }).names;
export const countryName = (iso: string) => NAME_FIX[iso] ?? HEX_NAMES[iso] ?? iso;
/** One unit per country: data where there is data, the region's calibration elsewhere. */
function countryUnits(): Units {
  const byRegion: Record<string, [string, CountryData][]> = {};
  for (const [iso, d] of Object.entries(DATA.countries)) {
    if (!fin(d.pop) || d.pop <= 0) continue; // no population figure (Western Sahara): left to the region map only
    (byRegion[d.region] ??= []).push([iso, d]);
  }
  const list: UnitCal[] = [];
  for (const r of REGIONS) {
    const R = CAL_BY[r], members = byRegion[r] ?? [];
    const pcR = R.gdp / R.pop;
    // GDP where the IMF has none: a third of the region's income per head (North Korea)
    const gdps = members.map(([, d]) => (fin(d.gdp) && d.gdp > 0 ? d.gdp : 0.3 * pcR * d.pop!));
    const gR = gdps.reduce((a, b) => a + b, 0);
    // net migration: the latest year is noisy (refugee flows and returns), so rates are capped at long-run levels and
    // shifted per head so the region's total matches its calibration
    const popM = members.reduce((a, [, d]) => a + d.pop!, 0);
    const migRate = members.map(([, d]) => (fin(d.mig) ? clamp(d.mig / d.pop!, -0.006, 0.008) : R.mig / R.pop));
    const migShift = popM > 0 ? (R.mig * (popM / R.pop) - members.reduce((a, [, d], k) => a + migRate[k] * d.pop!, 0)) / popM : 0;
    members.forEach(([iso, d], k) => {
      const gdp = gdps[k], w = gdp / gR, pc = gdp / d.pop!, rel = pc / pcR;
      const from: string[] = [];
      const take = (key: string, v: number | undefined | null, lo: number, hi: number, dflt: number) => {
        if (fin(v)) { from.push(key); return clamp(v, lo, hi); }
        return dflt;
      };
      // regime: democracies are market status quo; closed autocracies state-directed; electoral autocracies follow their region
      const regime: Regime = fin(d.vdem) ? (d.vdem >= 2 ? 'SQ' : d.vdem < 1 ? 'CTRL' : R.regime) : R.regime;
      const rateData = fin(d.realRate) ? 0.5 * R.rate + 0.5 * clamp(d.realRate, -0.02, 0.08) : null;
      list.push({
        ...R,
        key: iso, region: r, w, name: countryName(iso), short: countryName(iso), members: countryName(iso),
        pop: d.pop!, gdp, fromData: from,
        s014: take('s014', d.s014, 0.08, 0.52, R.s014), s65: take('s65', d.s65, 0.01, 0.4, R.s65),
        tfr: take('tfr', d.tfr, 0.7, 7, R.tfr), le: take('le', d.le, 45, 88, R.le),
        ppp: take('ppp', d.ppp, 0.7, 9, R.ppp),
        u0: take('u0', d.u0, 0.01, 0.35, R.u0), p1: take('p1', d.p1, 0.35, 0.92, R.p1),
        sinv: take('sinv', d.sinv, 0.08, 0.5, R.sinv),
        debt: take('debt', d.debt, 0.02, 2.6, R.debt), pb: take('pb', d.pb, -0.15, 0.1, R.pb),
        rate: rateData ?? R.rate,
        gTrend: take('gTrend', d.gTrend, -0.01, 0.09, R.gTrend),
        mig: (fin(d.mig) ? from.push('mig') : 0, (migRate[k] + migShift) * d.pop!),
        elec: fin(d.elec) && d.elec > 0 ? (from.push('elec'), d.elec) : R.elec * w,
        clean: take('clean', d.clean, 0, 1, R.clean),
        co2: fin(d.co2) ? (from.push('co2'), Math.max(0, d.co2)) : R.co2 * w,
        regime,
        // structure follows income within the region: richer economies have more cognitive work and absorb AI sooner
        phic: clamp(R.phic * Math.pow(rel, 0.12), 0.1, 0.75),
        adoptLag: clamp(R.adoptLag + 1.5 * Math.log(1 / Math.max(0.05, rel)), 0, 8),
        // region-held quantities shared by GDP
        dc: R.dc * w, computeOwn: R.computeOwn * w, robots: R.robots * w, robotProd: R.robotProd * w,
        chipProd: R.chipProd * w, pAcute: R.pAcute, levers: { ...R.levers }
      });
      if (rateData !== null) from.push('rate');
      if (regime !== R.regime || fin(d.vdem)) from.push('regime');
    });
  }
  return finish('countries', list);
}

let cache: Partial<Record<UnitMode, Units>> = {};
export function units(mode: UnitMode): Units {
  return (cache[mode] ??= mode === 'regions' ? regionUnits() : countryUnits());
}
/** clear after a live seed changes the regions (the units copy region values on build) */
export function resetUnits() { cache = {}; }
export const regionIndex = (r: Region) => REGIONS.indexOf(r);
