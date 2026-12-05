// Web worker: single runs (with their no-ASI reference) and slices of an ensemble, off the main thread.
import { simulate } from './model';
import { runSlim } from './run';
import type { Params } from './types';

self.onmessage = (ev: MessageEvent) => {
  const msg = ev.data as { type: string; id: number; params: Params; from?: number; to?: number; withRef?: boolean };
  const post = (m: unknown, transfer: Transferable[] = []) => (self as unknown as Worker).postMessage(m, transfer);
  try {
    if (msg.type === 'ping') { post({ type: 'ready' }); return; }
    if (msg.type === 'run') {
      const res = simulate(msg.params);
      const ref = msg.withRef && msg.params.asi.on ? simulate({ ...msg.params, asi: { ...msg.params.asi, on: false }, tail: { ...msg.params.tail, on: false } }) : null;
      post({ type: 'result', id: msg.id, res, ref });
      return;
    }
    if (msg.type === 'slice') {
      const out = [];
      let last = performance.now();
      for (let k = msg.from!; k < msg.to!; k++) {
        out.push(runSlim(msg.params, k));
        const now = performance.now();
        if (now - last > 150) { last = now; post({ type: 'progress', id: msg.id, done: k + 1 - msg.from! }); }
      }
      post({ type: 'slice', id: msg.id, runs: out }, out.flatMap((x) => (x.u ? [x.r.buffer, x.g.buffer, x.u.buffer] : [x.r.buffer, x.g.buffer])));
    }
  } catch (e) {
    post({ type: 'error', id: msg.id, error: String((e as Error)?.stack ?? e) });
  }
};
