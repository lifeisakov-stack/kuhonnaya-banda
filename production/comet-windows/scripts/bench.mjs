import { bundle } from '@remotion/bundler';
import { selectComposition, renderFrames, openBrowser } from '@remotion/renderer';
const serveUrl = await bundle({ entryPoint: process.cwd() + '/src/index.ts', webpackOverride: (c) => c });
const browser = await openBrowser('chrome', { browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: { gl: 'swangle' } });
const comp = await selectComposition({ serveUrl, id: 'Short', puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' } });
for (const range of (process.env.R || '300-305').split(',')) {
  const [a, b] = range.split('-').map(Number);
  const t0 = Date.now();
  await renderFrames({ serveUrl, composition: comp, frameRange: [a, b], outputDir: '/tmp/claude-0/-home-user-kuhonnaya-banda/789a80be-3bdb-5900-83bb-25aa75c648ad/scratchpad/bf', puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' }, scale: Number(process.env.SCALE || 1), concurrency: 1, imageFormat: 'jpeg', envVariables: Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('REMOTION_'))), onStart: () => {}, onFrameUpdate: () => {}, timeoutInMilliseconds: 240000 });
  console.log(range, ((Date.now() - t0) / 1000 / (b - a + 1)).toFixed(1), 's/frame');
}
await browser.close({ silent: true });
