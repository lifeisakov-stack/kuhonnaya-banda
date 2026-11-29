// usage: node stills.mjs <outdir> <frac=0.7> [scene indices comma]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "fs";
const [out, fracS = "0.7", only] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync("src/data/timeline.json", "utf8"));
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium" });
const comp = await selectComposition({ serveUrl, id: "Main", puppeteerInstance: browser });
const sel = only ? only.split(",").map(Number) : tl.lines.map((l) => l.i);
for (const i of sel) {
  const l = tl.lines[i];
  for (const fr of fracS.split("/")) {
    const frame = l.start + Math.min(l.dur - 1, Math.round(l.dur * Number(fr)));
    await renderStill({ composition: comp, serveUrl, output: `${out}/s${String(i).padStart(2, "0")}_${fr}.jpeg`, frame, imageFormat: "jpeg", jpegQuality: 70, puppeteerInstance: browser, scale: 0.5 });
  }
}
await browser.close({ silent: true });
console.log("ok", sel.length);
