// QA contact frames: node scripts/stills_multi.mjs "0.2,0.5,0.85" [ids...] -> stills/<id>_<pct>.jpg
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'fs';
const fracs = (process.argv[2] || '0.2,0.5,0.85').split(',').map(Number);
const only = process.argv.slice(3);
const timings = JSON.parse(fs.readFileSync('src/timings.json'));
const serveUrl = await bundle({ entryPoint: 'src/index.ts' });
const comp = await selectComposition({ serveUrl, id: process.env.COMP || 'Main', browserExecutable: process.env.CHROME });
const FPS = 30, LEAD = 4;
const EXTRA = Object.fromEntries(JSON.parse(fs.readFileSync('script.json')).map((x) => [x.id, x.extra ?? 0]));
let acc = 0;
fs.mkdirSync('stills', { recursive: true });
for (const t of timings) {
  const frames = Math.ceil((t.dur + 0.35 + (EXTRA[t.id] ?? 0)) * FPS) + LEAD;
  if (!only.length || only.includes(t.id)) {
    for (const fr of fracs) {
      const frame = acc + Math.floor(frames * fr);
      await renderStill({ composition: comp, serveUrl, output: `stills/${t.id}_${Math.round(fr * 100)}.jpg`, frame, imageFormat: 'jpeg', scale: Number(process.env.SCALE || 0.5), browserExecutable: process.env.CHROME });
    }
    console.log(t.id);
  }
  acc += frames;
}
