// Render code-drawn scenes (scenes.html with window.render(i, counter)) to PNG frames.
// Usage: node render_scenes.js <scenes.html> <lines.json> <out_dir> [only_indices_comma]
// Frames are 2560x1440 (deviceScaleFactor 2) so assemble.py zoompan stays sharp.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [html, linesPath, out, only] = process.argv.slice(2);
  const lines = JSON.parse(fs.readFileSync(linesPath, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(html));
  await p.waitForTimeout(2000); // fonts
  // counter state: YEAR / AGE / COINS accumulate across lines; one-off keys (VILLAGE...) are not carried
  const state = {}; const KEEP = ['YEAR', 'AGE', 'COINS'];
  const merge = c => { for (const seg of c.split('·')) { const m = seg.trim().match(/^([A-Z]+)\s+(.+)$/); if (!m || !KEEP.includes(m[1])) continue;
      state[m[1]] = m[2].includes('→') ? m[2].split('→').pop().trim() : m[2].trim(); }
    return KEEP.filter(k => state[k]).map(k => k + ' ' + state[k]).join(' · '); };
  let counter = '';
  const want = only ? new Set(only.split(',').map(Number)) : null;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].counter) counter = merge(lines[i].counter);
    if (want && !want.has(i)) continue;
    await p.evaluate(([i, c]) => window.render(i, c), [i, counter]);
    await p.waitForTimeout(60);
    await p.locator('#stage').screenshot({ path: path.join(out, String(i).padStart(3, '0') + '.png') });
  }
  await b.close();
  console.log('rendered', want ? want.size : lines.length);
})();
