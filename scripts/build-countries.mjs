// Builds src/data/countries.json: the public figures KAIROS needs to model each of its 179 countries as its own unit.
//
//   node scripts/build-countries.mjs [--tempest path/to/tempest-world.json]
//
// Sources (all public and keyless; one request each, cached in scripts/.cache for a day):
//   IMF World Economic Outlook (SDMX API): GDP at market rates and PPP, population, unemployment, government debt,
//     primary balance, investment, growth to 2031
//   World Bank World Development Indicators (CC BY 4.0): age structure, fertility, life expectancy, net migration,
//     labour-force participation, resource rents (oil, gas, coal, minerals) as weights for commodity production
//   Our World in Data (CC BY 4.0): electricity generation and its low-carbon share (Ember, Energy Institute), fossil CO2
//     (Global Carbon Project); political regime (V-Dem Regimes of the World, CC BY-SA 4.0)
//   TEMPEST 0.2 world table (optional): real policy rates where the BIS reports a policy rate
// The file keeps raw figures only; src/engine/units.ts turns them into country units, filling gaps from the region.
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, 'scripts', '.cache');
mkdirSync(CACHE, { recursive: true });
const ISO_REGION = JSON.parse(readFileSync(join(ROOT, 'src/data/iso_region.json'), 'utf8'));
const ISOS = Object.keys(ISO_REGION).sort();
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

async function get(url, name, headers = {}) {
  const f = join(CACHE, name);
  if (existsSync(f) && Date.now() - statSync(f).mtimeMs < 86400e3) return readFileSync(f, 'utf8');
  const r = await fetch(url, { headers: { 'user-agent': 'KAIROS data build (github.com/auxt/KAIROS)', ...headers } });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  const t = await r.text();
  writeFileSync(f, t);
  return t;
}
/** a CSV line splitter that respects quotes */
function cells(line) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}
function csv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean), head = cells(lines[0]);
  return lines.slice(1).map((l) => { const c = cells(l), o = {}; head.forEach((h, i) => { o[h] = c[i]; }); return o; });
}
const num = (v) => (v === undefined || v === null || v === '' || !Number.isFinite(+v) ? null : +v);
const IMF_ALIAS = { KOS: 'XKX' }, WB_ALIAS = { XKX: 'XKX' };

const out = Object.fromEntries(ISOS.map((iso) => [iso, { region: ISO_REGION[iso] }]));
const put = (iso, k, v) => { if (out[iso] && v !== null && Number.isFinite(v)) out[iso][k] = v; };

// ---- IMF WEO
{
  const inds = ['NGDPD', 'PPPGDP', 'LP', 'LUR', 'GGXWDG_NGDP', 'GGXONLB_NGDP', 'NID_NGDP', 'NGDP_RPCH'];
  const url = `https://api.imf.org/external/sdmx/2.1/data/IMF.RES,WEO/.${inds.join('+')}.A?startPeriod=2025&endPeriod=2031`;
  const rows = csv(await get(url, 'weo.csv', { accept: 'application/vnd.sdmx.data+csv;version=1.0.0' }));
  const v = {};
  for (const r of rows) {
    const iso = IMF_ALIAS[r.COUNTRY] || r.COUNTRY, x = num(r.OBS_VALUE);
    if (!out[iso] || x === null) continue;
    ((v[iso] ??= {})[r.INDICATOR] ??= {})[+r.TIME_PERIOD] = x;
  }
  for (const [iso, d] of Object.entries(v)) {
    const at = (k, y) => d[k]?.[y] ?? null;
    put(iso, 'gdp', at('NGDPD', 2025) !== null ? at('NGDPD', 2025) / 1e12 : null);                       // US$ -> $T
    if (at('PPPGDP', 2025) && at('NGDPD', 2025)) put(iso, 'ppp', at('PPPGDP', 2025) / at('NGDPD', 2025));
    put(iso, 'popWeo', at('LP', 2026) !== null ? at('LP', 2026) / 1e6 : null);                             // persons -> millions
    put(iso, 'u0', at('LUR', 2025) !== null ? at('LUR', 2025) / 100 : null);
    put(iso, 'debt', at('GGXWDG_NGDP', 2025) !== null ? at('GGXWDG_NGDP', 2025) / 100 : null);
    put(iso, 'pb', at('GGXONLB_NGDP', 2025) !== null ? at('GGXONLB_NGDP', 2025) / 100 : null);
    put(iso, 'sinv', at('NID_NGDP', 2025) !== null ? at('NID_NGDP', 2025) / 100 : null);
    const gs = [2028, 2029, 2030, 2031].map((y) => at('NGDP_RPCH', y)).filter((x) => x !== null);
    if (gs.length) put(iso, 'gTrend', gs.reduce((a, b) => a + b, 0) / gs.length / 100);
  }
}

// ---- World Bank WDI: latest value per country
const WDI = {
  popWb: 'SP.POP.TOTL', s014: 'SP.POP.0014.TO.ZS', s65: 'SP.POP.65UP.TO.ZS', tfr: 'SP.DYN.TFRT.IN', le: 'SP.DYN.LE00.IN',
  migWb: 'SM.POP.NETM', p1: 'SL.TLF.ACTI.ZS', uWb: 'SL.UEM.TOTL.ZS', gdpWb: 'NY.GDP.MKTP.CD',
  rentOil: 'NY.GDP.PETR.RT.ZS', rentGas: 'NY.GDP.NGAS.RT.ZS', rentCoal: 'NY.GDP.COAL.RT.ZS', rentMin: 'NY.GDP.MINR.RT.ZS'
};
for (const [k, code] of Object.entries(WDI)) {
  const body = JSON.parse(await get(`https://api.worldbank.org/v2/country/all/indicator/${code}?format=json&mrnev=1&per_page=20000`, `wdi_${code}.json`));
  for (const r of body[1] || []) {
    const iso = WB_ALIAS[r.countryiso3code] || r.countryiso3code;
    if (!out[iso] || r.value === null) continue;
    const v = +r.value;
    put(iso, k, ['s014', 's65', 'p1', 'uWb', 'rentOil', 'rentGas', 'rentCoal', 'rentMin'].includes(k) ? v / 100 : k === 'popWb' || k === 'migWb' ? v / 1e6 : k === 'gdpWb' ? v / 1e12 : v);
  }
}

// ---- Our World in Data: electricity, low-carbon share, fossil CO2 (latest year with a figure)
async function owidLatest(url, name, cols) {
  const rows = csv(await get(url, name));
  const best = {};
  for (const r of rows) {
    const iso = r.iso_code;
    if (!out[iso]) continue;
    for (const [k, col] of Object.entries(cols)) {
      const x = num(r[col]);
      if (x === null) continue;
      const y = +r.year;
      if (!best[iso + k] || y > best[iso + k]) { best[iso + k] = y; put(iso, k, x); }
    }
  }
}
await owidLatest('https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv', 'owid-energy.csv',
  { elec: 'electricity_generation', clean: 'low_carbon_share_elec' });
await owidLatest('https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv', 'owid-co2.csv', { co2: 'co2' });
for (const iso of ISOS) {
  if (out[iso].clean !== undefined) out[iso].clean /= 100;
  if (out[iso].co2 !== undefined) out[iso].co2 /= 1000;                                                   // Mt -> Gt
}
// ---- V-Dem Regimes of the World (through OWID): 0 closed autocracy … 3 liberal democracy
{
  const rows = csv(await get('https://ourworldindata.org/grapher/political-regime.csv?v=1&csvType=full&useColumnShortNames=true', 'regime.csv'));
  const col = Object.keys(rows[0] || {}).find((c) => /^regime/i.test(c)) || 'regime_row_owid';
  const LABEL = { 'closed autocracy': 0, 'electoral autocracy': 1, 'electoral democracy': 2, 'liberal democracy': 3 };
  const best = {};
  for (const r of rows) {
    const iso = r.code ?? r.Code, raw = (r[col] ?? '').trim(), x = num(raw) ?? LABEL[raw.toLowerCase()] ?? null;
    if (!out[iso] || x === null) continue;
    const y = +(r.year ?? r.Year);
    if (!best[iso] || y > best[iso]) { best[iso] = y; out[iso].vdem = x; }
  }
}
// ---- TEMPEST 0.2 world table (optional): real policy rate where the BIS reports the policy rate
const tp = arg('--tempest');
if (tp) {
  const t = JSON.parse(readFileSync(tp, 'utf8'));
  for (const [iso0, c] of Object.entries(t.countries || {})) {
    const iso = IMF_ALIAS[iso0] || iso0;
    if (!out[iso] || (c.defaulted_inputs || []).includes('i')) continue;
    if (c.start?.policy_rate != null && c.start?.inflation != null) put(iso, 'realRate', (c.start.policy_rate - c.start.inflation) / 100);
  }
}

// ---- tidy: population (WEO 2026, else the World Bank), net migration, unemployment fallback
for (const iso of ISOS) {
  const c = out[iso];
  c.pop = c.popWeo ?? c.popWb ?? null;
  if (c.gdp === undefined && c.gdpWb !== undefined) c.gdpFromWb = true;
  c.gdp = c.gdp ?? c.gdpWb ?? null;
  c.mig = c.migWb ?? null;
  c.u0 = c.u0 ?? c.uWb ?? null;
  for (const k of ['popWeo', 'popWb', 'gdpWb', 'migWb', 'uWb']) delete c[k];
  for (const k of Object.keys(c)) if (typeof c[k] === 'number') c[k] = +c[k].toPrecision(5);
}
const missing = (k) => ISOS.filter((i) => out[i][k] === null || out[i][k] === undefined);
const meta = {
  built: new Date().toISOString().slice(0, 10),
  sources: ['IMF World Economic Outlook (SDMX API)', 'World Bank WDI (CC BY 4.0)', 'Our World in Data: energy and CO2 (CC BY 4.0), V-Dem regimes (CC BY-SA 4.0)', ...(tp ? ['TEMPEST 0.2 world table (real policy rates, BIS)'] : [])],
  missing: Object.fromEntries(['pop', 'gdp', 'ppp', 'tfr', 'le', 'u0', 'debt', 'pb', 'elec', 'clean', 'co2', 'vdem', 'gTrend'].map((k) => [k, missing(k)]))
};
writeFileSync(join(ROOT, 'src/data/countries.json'), JSON.stringify({ meta, countries: out }));
console.log(`countries.json: ${ISOS.length} countries`);
for (const [k, v] of Object.entries(meta.missing)) if (v.length) console.log(`  no ${k}: ${v.join(' ')}`);
