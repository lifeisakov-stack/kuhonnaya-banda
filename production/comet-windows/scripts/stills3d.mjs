// QA stills for the vertical 3D short: node scripts/stills3d.mjs [stepFrames=45] [from=0] [to=end]
// -> stills/fNNNNN.png + stills/sheet.jpg (contact sheet with frame numbers)
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer';
import { execSync } from 'child_process';
import fs from 'fs';
const step = +(process.argv[2] || 45), from = +(process.argv[3] || 0);
fs.rmSync('stills', { recursive: true, force: true }); fs.mkdirSync('stills');
const serveUrl = await bundle({ entryPoint: 'src/index.ts' });
const browser = await openBrowser('chrome', { browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: { gl: 'swangle' } });
const comp = await selectComposition({ serveUrl, id: 'Short', puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' } });
const to = +(process.argv[4] || comp.durationInFrames - 1);
const list = process.env.FRAMES ? process.env.FRAMES.split(',').map(Number) : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
for (const f of list) {
  const out = `stills/f${String(f).padStart(5, '0')}.png`;
  await renderStill({ serveUrl, composition: comp, frame: f, output: out, puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' }, scale: 0.5 });
  process.stdout.write(`${f} `);
}
await browser.close({ silent: true });
execSync(`ffmpeg -loglevel error -y -pattern_type glob -i 'stills/f*.png' -vf "scale=270:-1,drawtext=text='%{metadata\\:lavf.image2dec.source_basename}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=8x3" stills/sheet_%d.jpg`);
console.log('\nSTILLS_OK');
