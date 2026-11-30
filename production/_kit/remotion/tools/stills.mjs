// Render review stills: node tools/stills.mjs <outDir> [fractions=0.3,0.75] [beatIdx,...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const [out, fr = "0.3,0.75", only] = process.argv.slice(2);
const fracs = fr.split(",").map(Number);
const tl = JSON.parse(fs.readFileSync("src/timeline.json", "utf8"));
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Episode", inputProps: {} });
let start = 0; const want = only ? new Set(only.split(",").map(Number)) : null;
for (let k = 0; k < tl.beats.length; k++) {
  const b = tl.beats[k];
  if (!want || want.has(k)) for (const [j, f] of fracs.entries()) {
    const frame = start + Math.floor(b.frames * f);
    await renderStill({ composition: comp, serveUrl, frame, output: path.join(out, `${String(k).padStart(2, "0")}_${j}.jpg`), imageFormat: "jpeg", jpegQuality: 70, scale: 0.5 });
  }
  start += b.frames;
}
console.log("done");
