// exports camera cut/transition/shake data to src/cuts.json for scripts/music.py
import { build } from 'esbuild';
import fs from 'fs';
const out = 'node_modules/.cache/camera.mjs';
fs.mkdirSync('node_modules/.cache', { recursive: true });
await build({ entryPoints: ['src/camera.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
const m = await import(process.cwd() + '/' + out + '?' + Date.now());
const res = {};
for (const id of new Set([...Object.keys(m.CAM), ...Object.keys(m.TRANS), ...Object.keys(m.SHAKE)])) res[id] = { trans: m.TRANS[id] ?? 'whip', cuts: m.cutTimes(id), shakes: m.SHAKE[id] ?? [] };
fs.writeFileSync('src/cuts.json', JSON.stringify(res, null, 1));
console.log('cuts', Object.keys(res).length);
