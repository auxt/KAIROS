import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import EngineWorker from './engine/worker?worker&inline';
import { REGION_COLOR, regionName, regionShort, TEMPEST_META } from './data';
import { simulate } from './engine/model';
import { merge, runSlim, type Slim } from './engine/run';
import { REGIONS, RVARS, type EnsembleOutput, type Params, type Region, type RunOutput } from './engine/types';
import { DEFAULT_PARAMS, PRESETS, presetParams } from './scenarios';
import type { Theme } from './ui/charts';
import type { Basis } from './ui/common';
import { EnsembleView } from './ui/EnsembleView';
import { MethodView } from './ui/MethodView';
import { PopulationView } from './ui/PopulationView';
import { SpaceView } from './ui/SpaceView';
import { CountriesView } from './ui/CountriesView';
import { units as unitsOf } from './engine/units';
import { CommoditiesView } from './ui/CommoditiesView';
import { COMMODS, KI, type Commod } from './engine/commodities';
import { Rail } from './ui/Rail';
import { EconomyView, EnergyView, FinanceView, Overview, PoliticsView, RegionDrawer, RegionsView, SocietyView } from './ui/views';

type Tab = 'overview' | 'regions' | 'countries' | 'population' | 'economy' | 'society' | 'finance' | 'energy' | 'commodities' | 'space' | 'politics' | 'ensemble' | 'method';
const TABS: [Tab, string][] = [['overview', 'Overview'], ['regions', 'Regions'], ['countries', 'Countries'], ['population', 'Population'], ['economy', 'AI & economy'], ['society', 'Work & society'], ['finance', 'Finance'], ['energy', 'Energy & climate'], ['commodities', 'Commodities'], ['space', 'Space'], ['politics', 'Politics'], ['ensemble', 'Many worlds'], ['method', 'How it works']];
const START = 'emergent';

interface Saved { p: string; params: Params }
const encode = (s: Saved) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function readSaved(): Saved | null {
  try {
    const m = location.hash.match(/^#k=([\w-]+)/);
    if (m) return JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
  } catch { /* ignore a malformed link */ }
  try { const v = localStorage.getItem('kairos:last'); if (v) return JSON.parse(v); } catch { /* storage unavailable */ }
  return null;
}
/** Fill any fields a saved state lacks (older versions) from the defaults. */
function complete(p: Params): Params {
  const d = DEFAULT_PARAMS as unknown as Record<string, unknown>;
  const out = { ...d, ...p } as unknown as Record<string, unknown>;
  for (const k of Object.keys(d)) if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) out[k] = { ...(d[k] as object), ...((p as unknown as Record<string, object>)[k] ?? {}) };
  return out as unknown as Params;
}

function useTheme(): [Theme, 'system' | Theme, () => void] {
  const [pref, setPref] = useState<'system' | Theme>(() => { try { return (localStorage.getItem('kairos:theme') as 'system' | Theme) || 'system'; } catch { return 'system'; } });
  const [sys, setSys] = useState<Theme>(() => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const on = () => setSys(mq.matches ? 'dark' : 'light');
    mq?.addEventListener('change', on);
    return () => mq?.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    if (pref === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = pref;
    try { localStorage.setItem('kairos:theme', pref); } catch { /* ignore */ }
  }, [pref]);
  const cycle = () => setPref((p) => (p === 'system' ? (sys === 'dark' ? 'light' : 'dark') : p === 'dark' ? 'light' : 'system'));
  return [pref === 'system' ? sys : pref, pref, cycle];
}

const newWorker = (): Worker | null => { try { return new EngineWorker(); } catch { return null; } };

export function App() {
  const saved = useMemo(readSaved, []);
  const [theme, themePref, cycleTheme] = useTheme();
  const [presetId, setPresetId] = useState(saved?.p ?? START);
  const [params, setParams] = useState<Params>(() => (saved ? complete(saved.params) : presetParams(START)));
  const [tab, setTab] = useState<Tab>('overview');
  const [comSel, setComSel] = useState<Commod>('copper');
  const [basis, setBasisS] = useState<Basis>(() => { try { return localStorage.getItem('kairos:basis') === 'ppp' ? 'ppp' : 'mer'; } catch { return 'mer'; } });
  const setBasis = (b: Basis) => { setBasisS(b); try { localStorage.setItem('kairos:basis', b); } catch { /* storage unavailable */ } };
  const [run, setRun] = useState<RunOutput | null>(null);
  const [base, setBase] = useState<RunOutput | null>(null);
  const [pinned, setPinned] = useState<{ name: string; run: RunOutput } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState<Region | null>(null);
  const [drawer, setDrawer] = useState<Region | null>(null);
  const [railOpen, setRailOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [ens, setEns] = useState<EnsembleOutput | null>(null);
  const [ensKey, setEnsKey] = useState('');
  const [ensProg, setEnsProg] = useState<number | null>(null);
  const [ensN, setEnsN] = useState(200);
  const worker = useRef<Worker | null>(null);
  const runId = useRef(0);
  const key = JSON.stringify(params);

  // ---------------- single run (debounced, with its no-ASI reference)
  useEffect(() => {
    const id = ++runId.current;
    setBusy(true);
    const t = setTimeout(() => {
      const fallback = () => {
        try {
          const res = simulate(params);
          const ref = params.asi.on ? simulate({ ...params, asi: { ...params.asi, on: false }, tail: { ...params.tail, on: false } }) : null;
          if (id === runId.current) { setRun(res); setBase(ref); setError(''); setBusy(false); }
        } catch (e) { setError(String((e as Error)?.message ?? e)); setBusy(false); }
      };
      if (!worker.current) worker.current = newWorker();
      const w = worker.current;
      if (!w) { fallback(); return; }
      let done = false;
      const timer = setTimeout(() => { if (!done) { worker.current?.terminate(); worker.current = null; fallback(); } }, 5000);
      w.onmessage = (ev: MessageEvent) => {
        const m = ev.data;
        if (m.id !== id) return;
        done = true; clearTimeout(timer);
        if (m.type === 'result') { setRun(m.res); setBase(m.ref); setError(''); }
        else if (m.type === 'error') setError(m.error.split('\n')[0]);
        setBusy(false);
      };
      w.onerror = () => { done = true; clearTimeout(timer); worker.current = null; fallback(); };
      w.postMessage({ type: 'run', id, params, withRef: true });
    }, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { try { localStorage.setItem('kairos:last', JSON.stringify({ p: presetId, params })); } catch { /* ignore */ } }, [presetId, key]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------- ensemble across a pool of workers
  const runEnsemble = useCallback(() => {
    const n = ensN, P = params, k0 = performance.now();
    const cores = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1));
    const pool = Array.from({ length: cores }, newWorker);
    setEnsProg(0);
    const years = Array.from({ length: P.years + 1 }, (_, t) => P.start + t);
    const finish = (runs: Slim[]) => { setEns(merge(runs, years, (performance.now() - k0) / 1000)); setEnsKey(JSON.stringify(P)); setEnsProg(null); };
    if (pool.some((w) => !w)) {
      pool.forEach((w) => w?.terminate());
      // no workers: run in chunks on the main thread so the progress bar can paint
      const runs: Slim[] = [];
      const step = () => {
        const end = Math.min(n, runs.length + 10);
        for (let k = runs.length; k < end; k++) runs.push(runSlim(P, k));
        setEnsProg(runs.length / n);
        if (runs.length < n) setTimeout(step, 0); else finish(runs);
      };
      setTimeout(step, 30);
      return;
    }
    const per = Math.ceil(n / cores);
    const parts: Slim[][] = [];
    const prog = new Array(cores).fill(0);
    let left = cores;
    pool.forEach((w, j) => {
      const from = j * per, to = Math.min(n, from + per);
      w!.onmessage = (ev: MessageEvent) => {
        const m = ev.data;
        if (m.type === 'progress') { prog[j] = m.done; setEnsProg(prog.reduce((a, b) => a + b, 0) / n); }
        else if (m.type === 'slice') { parts[j] = m.runs; w!.terminate(); if (--left === 0) finish(parts.flat()); }
        else if (m.type === 'error') { setError(m.error.split('\n')[0]); w!.terminate(); if (--left === 0) finish(parts.flat()); }
      };
      if (from >= to) { left--; w!.terminate(); return; }
      w!.postMessage({ type: 'slice', id: 1, params: P, from, to });
    });
  }, [ensN, params]);

  // ---------------- actions
  // the model's resolution (every country or eleven regions) is a view of the scenario, not a change to it
  const choosePreset = (id: string) => { setPresetId(id); setParams({ ...presetParams(id), units: params.units }); };
  const editParams = (p: Params) => {
    setParams(p);
    const same = presetId !== 'custom' && JSON.stringify({ ...presetParams(presetId), units: 0, seed: 0 }) === JSON.stringify({ ...p, units: 0, seed: 0 }) && p.seed === params.seed;
    if (!same) setPresetId('custom');
  };
  const flash = (s: string) => { setMsg(s); setTimeout(() => setMsg(''), 2200); };
  const share = async () => {
    const url = `${location.origin}${location.pathname}#k=${encode({ p: presetId, params })}`;
    try { await navigator.clipboard.writeText(url); flash('Link copied'); } catch { flash('Copy failed'); }
  };
  const csv = () => {
    if (!run) return '';
    const rows = ['year,region,variable,value'];
    for (const v of RVARS) REGIONS.forEach((reg, i) => run.years.forEach((y, t) => { const x = run.r[v][i][t]; if (Number.isFinite(x)) rows.push(`${y},${reg},${v},${+x.toPrecision(6)}`); }));
    if (run.u) for (const [v, S] of Object.entries(run.u.r)) run.u.keys.forEach((k, i) => run.years.forEach((y, t) => { const x = S![i][t]; if (Number.isFinite(x)) rows.push(`${y},${k},${v},${+x.toPrecision(6)}`); }));
    for (const [v, a] of Object.entries(run.g)) run.years.forEach((y, t) => { const x = a[t]; if (Number.isFinite(x)) rows.push(`${y},World,${v},${+x.toPrecision(6)}`); });
    if (run.com) for (const k of COMMODS) {
      const j = KI[k];
      for (const [v, a] of [['price', run.com.price[j]], ['use', run.com.gross[j]], ['capacity', run.com.cap[j]], ['chinaProcessing', run.com.cnProc[j]]] as const)
        run.years.forEach((y, t) => { const x = a[t]; if (Number.isFinite(x)) rows.push(`${y},World,${k}_${v},${+x.toPrecision(6)}`); });
    }
    return rows.join('\n');
  };
  // Inside a claude.ai artifact, files go through the host's downloads capability; elsewhere, a plain download.
  const host = useRef<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null>(null);
  useEffect(() => {
    const c = (window as unknown as { claude?: { use?: (n: string) => Promise<typeof host.current> } }).claude;
    c?.use?.('downloads').then((d) => { host.current = d; }).catch(() => { /* not available */ });
  }, []);
  const download = async () => {
    const filename = `kairos-${presetId}-${params.seed}.csv`;
    if (host.current) {
      try { await host.current.save({ filename, data: new Blob([csv()]) }); } catch (e) { if ((e as { code?: string })?.code !== 'declined') flash('Download unavailable here: use Copy CSV'); }
      return;
    }
    const blob = new Blob([csv()], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const copyCsv = async () => { try { await navigator.clipboard.writeText(csv()); flash('CSV copied'); } catch { flash('Copy failed'); } };
  const pin = () => { if (run) { setPinned(pinned ? null : { name: presetId === 'custom' ? 'Pinned run' : PRESETS.find((p) => p.id === presetId)?.name.split(':')[0].replace(/^\w\. /, '') ?? 'Pinned', run }); } };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const nUnits = (params.units ?? 'countries') === 'regions' ? 'eleven regions' : `${unitsOf('countries').N} countries`;
  const scenName = presetId === 'custom' ? 'Custom settings' : PRESETS.find((p) => p.id === presetId)?.name ?? '';
  const onRegion = (r: Region) => { setFocus(r); setDrawer(r); };
  const onCommodity = (k: Commod, open = true) => { setComSel(k); if (open) { setTab('commodities'); window.scrollTo({ top: 0 }); } };
  const vp = run ? { run, base, pinned, theme, focus, onRegion, comSel, onCommodity, basis, setBasis } : null;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo" aria-hidden="true"><Logo /></span>
          <span className="brand-name">KAIROS</span>
          <span className="brand-sub">World model for the superintelligence transition · built on ORBIS</span>
        </div>
        <div className="top-actions">
          <span className="vintage" title="Country data: IMF WEO, World Bank WDI, Our World in Data, V-Dem; fiscal starting data from ORBIS’s TEMPEST snapshot">Data {TEMPEST_META.exported.slice(0, 10)} · {nUnits} · 2026–{params.start + params.years}</span>
          <button className="btn" onClick={share}>{msg || 'Copy link'}</button>
          <button className="icon-btn" onClick={cycleTheme} aria-label={`Theme: ${themePref}. Change theme`} title={`Theme: ${themePref}`}><ThemeIcon mode={themePref} /></button>
        </div>
      </header>

      <div className="layout">
        <div className={`rail-wrap ${railOpen ? 'open' : ''}`}>
          <button className="rail-toggle" onClick={() => setRailOpen((v) => !v)} aria-expanded={railOpen}>
            <span><span className="eyebrow">Scenario</span> {scenName}</span><span className="caret">{railOpen ? '−' : '+'}</span>
          </button>
          <Rail presetId={presetId} params={params} onPreset={choosePreset} onParams={editParams} />
          <div className="run-bar">
            <div className="seed-row">
              <label htmlFor="seed" className="dim">History</label>
              <input id="seed" className="seed num" type="number" value={params.seed} onChange={(e) => editParams({ ...params, seed: +e.target.value || 1 })} />
              <button className="btn" onClick={() => editParams({ ...params, seed: Math.floor(Math.random() * 1e8) })} title="Draw another history of busts, elections and accidents">New history</button>
            </div>
            <span className="run-meta">{busy ? 'Simulating…' : run ? 'Updates as you change settings' : ''}</span>
            {busy && <span className="progress" style={{ ['--p' as string]: '70%' }} />}
          </div>
        </div>

        <main className="main">
          <div className="main-head">
            <div>
              <h1>{scenName}</h1>
              <p className="lede">{presetId === 'custom' ? 'Your own settings.' : PRESETS.find((p) => p.id === presetId)?.description}</p>
            </div>
            <div className="head-tools">
              <label className="dim" htmlFor="focus">Highlight</label>
              <select id="focus" className="select small" value={focus ?? ''} onChange={(e) => setFocus((e.target.value || null) as Region | null)}>
                <option value="">US, EU, China</option>
                {REGIONS.filter((r) => !REGION_COLOR[r]).map((r) => <option key={r} value={r}>+ {regionName(r)}</option>)}
              </select>
              <button className={`btn ${pinned ? 'on' : ''}`} onClick={pin} title="Keep this run on the charts as a grey comparison line">{pinned ? `Unpin “${pinned.name}”` : 'Pin for comparison'}</button>
              <button className="btn" onClick={download} title="Every variable, region and year">Download CSV</button>
              <button className="btn ghost" onClick={copyCsv}>Copy CSV</button>
            </div>
          </div>
          <nav className="tabs" aria-label="Views">
            {TABS.map(([id, l]) => <button key={id} className={tab === id ? 'on' : ''} aria-current={tab === id} onClick={() => setTab(id)}>{l}</button>)}
          </nav>
          {error && <div className="error"><b>The simulation stopped.</b> {error}</div>}
          {tab === 'method' ? <MethodView /> :
            tab === 'ensemble' ? <EnsembleView ens={ens} running={ensProg} n={ensN} onN={setEnsN} onRun={runEnsemble} focus={focus} stale={!!ens && ensKey !== key} /> :
            vp ? (
              <div className={busy ? 'dim-while-running' : ''}>
                {tab === 'overview' && <Overview {...vp} />}
                {tab === 'regions' && <RegionsView {...vp} />}
                {tab === 'countries' && <CountriesView {...vp} ens={ens} ensStale={!!ens && ensKey !== key} onUnits={() => editParams({ ...params, units: 'countries' })} />}
                {tab === 'population' && <PopulationView {...vp} />}
                {tab === 'economy' && <EconomyView {...vp} />}
                {tab === 'society' && <SocietyView {...vp} />}
                {tab === 'finance' && <FinanceView {...vp} />}
                {tab === 'energy' && <EnergyView {...vp} />}
                {tab === 'commodities' && <CommoditiesView {...vp} />}
                {tab === 'space' && <SpaceView {...vp} />}
                {tab === 'politics' && <PoliticsView {...vp} />}
              </div>
            ) : <div className="loading"><Logo spin /><p>Simulating {nUnits} to {params.start + params.years}…</p></div>}
        </main>
      </div>

      {drawer && run && (
        <>
          <div className="scrim" onClick={() => setDrawer(null)} />
          <RegionDrawer reg={drawer} run={run} base={base} onClose={() => setDrawer(null)} key={drawer} />
        </>
      )}
      <footer className="foot">
        Research prototype: scenario outputs under stated assumptions, not forecasts or advice. Built on <a href="https://github.com/auxt/ORBIS" target="_blank" rel="noreferrer">ORBIS</a> and <a href="https://github.com/auxt/TEMPEST" target="_blank" rel="noreferrer">TEMPEST</a>. {focus ? `Highlighting ${regionShort(focus)}.` : ''}
      </footer>
    </div>
  );
}

function Logo({ spin }: { spin?: boolean }) {
  // a clock face cut by a rising curve: the opportune moment
  return (
    <svg viewBox="0 0 32 32" width={spin ? 56 : 26} height={spin ? 56 : 26} className={spin ? 'logo-spin' : ''} aria-hidden="true">
      <circle cx="16" cy="16" r="13" className="lg-ring" />
      <path d="M5 23 C 12 22, 18 16, 27 6" className="lg-curve" />
      <circle cx="21.5" cy="11.6" r="2.6" className="lg-dot" />
    </svg>
  );
}
function ThemeIcon({ mode }: { mode: 'system' | Theme }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="theme-icon">
      <circle cx="8" cy="8" r="6" className="ti-ring" />
      {mode === 'system' && <path d="M8 2a6 6 0 0 1 0 12z" className="ti-fill" />}
      {mode === 'dark' && <path d="M10.5 3.2a5 5 0 1 0 2.3 6.9A4.2 4.2 0 0 1 10.5 3.2z" className="ti-fill" />}
      {mode === 'light' && <circle cx="8" cy="8" r="2.6" className="ti-fill" />}
    </svg>
  );
}
