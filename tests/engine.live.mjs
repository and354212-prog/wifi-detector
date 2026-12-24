import { probe, spot, walk } from '../src/assets/engine.js';
const a = await probe(250e3); console.log('probe 250KB', a.mbps.toFixed(1), 'Mbps', Math.round(a.ms), 'ms', a.rough ? 'rough' : '');
const b = await probe(4e6); console.log('probe 4MB', b.mbps.toFixed(1), 'Mbps', Math.round(b.ms), 'ms');
const t = Date.now(); const c = await spot({ onProgress: () => {} }); console.log('spot', c.mbps.toFixed(1), 'Mbps', (c.bytes / 1e6).toFixed(1), 'MB', Date.now() - t, 'ms', c.rough ? 'rough' : '');
const got = []; const w = walk({ onSample: (x) => got.push(x.mbps), onError: (e) => console.log('walk error', e.code) });
await new Promise((ok) => setTimeout(ok, 4000)); w.stop(); console.log('walk samples', got.length, got.map((x) => Math.round(x)).join(' '), 'total MB', (w.total / 1e6).toFixed(1));
