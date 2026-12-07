// node tools/stills.mjs <outDir> [fractions=0.5] [lineIdx,...]  -> JPEG stills per line
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const [out, fr = "0.5", only] = process.argv.slice(2);
const fracs = fr.split(",").map(Number);
const tl = JSON.parse(fs.readFileSync("src/timeline.json", "utf8"));
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Short", inputProps: {} });
let start = 0; const want = only ? new Set(only.split(",").map(Number)) : null;
for (let k = 0; k < tl.lines.length; k++) {
  const b = tl.lines[k];
  if (!want || want.has(k)) for (const [j, f] of fracs.entries()) {
    await renderStill({ composition: comp, serveUrl, frame: start + Math.floor(b.frames * f), output: path.join(out, `${String(k).padStart(2, "0")}_${j}.jpg`), imageFormat: "jpeg", jpegQuality: 75, scale: 0.5 });
  }
  start += b.frames;
}
console.log("done");
