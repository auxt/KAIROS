// Bundled data: the hex world (from ORBIS) and the country → region map.
import hexJson from './data/hexworld.json';
import isoRegion from './data/iso_region.json';
import { CAL, CAL_BY, TEMPEST_META } from './engine/regions';
import { countryName } from './engine/units';
import { REGIONS, type Region } from './engine/types';

export interface HexWorld {
  W: number;
  H: number;
  R: number;
  cols: number;
  rows: number;
  isos: string[];
  hexes: [number, number, number][];
  anchor: Record<string, [number, number, number]>;
  names: Record<string, string>;
}
export const HEX = hexJson as unknown as HexWorld;
export const ISO_REGION = isoRegion as Record<string, Region>;
export { CAL, CAL_BY, TEMPEST_META, REGIONS };

const NAME_FIX: Record<string, string> = { USA: 'United States', GBR: 'United Kingdom', KOR: 'South Korea', TUR: 'Türkiye', RUS: 'Russia', IRN: 'Iran', SYR: 'Syria', VEN: 'Venezuela', BOL: 'Bolivia', TZA: 'Tanzania', COD: 'DR Congo', COG: 'Congo', LAO: 'Laos', VNM: 'Vietnam', PRK: 'North Korea', MDA: 'Moldova', CZE: 'Czechia', XKX: 'Kosovo', PSE: 'Palestine', TWN: 'Taiwan' };
export const nameOf = (iso: string) => NAME_FIX[iso] ?? HEX.names[iso] ?? iso;
export const regionName = (r: Region) => CAL_BY[r].name;
/** a region's or a country's name (events name either) */
export const placeName = (k: string) => (k === 'World' ? 'World' : k in CAL_BY ? CAL_BY[k as Region].name : countryName(k));
export const regionShort = (r: Region) => CAL_BY[r].short;

/** Fixed colours by entity: the three largest economies get categorical slots; any other region shown
 *  on its own takes the focus colour; the rest stay grey context lines. */
export const REGION_COLOR: Partial<Record<Region, string>> = { US: 'var(--c1)', EU: 'var(--c2)', CN: 'var(--c3)' };
export const FOCUS_COLOR = 'var(--c4)';
export const CONTEXT_COLOR = 'var(--ctx)';
