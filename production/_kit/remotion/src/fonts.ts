import { continueRender, delayRender, staticFile } from "remotion";
const faces: [string, string, string, string][] = [["Anton", "normal", "400", "Anton-normal-400.ttf"], ["Fraunces", "italic", "700", "Fraunces-italic-700.ttf"], ["Fraunces", "italic", "900", "Fraunces-italic-900.ttf"], ["Fraunces", "normal", "700", "Fraunces-normal-700.ttf"], ["Fraunces", "normal", "900", "Fraunces-normal-900.ttf"]];
if (typeof document !== "undefined") {
  const h = delayRender("local fonts");
  Promise.all(faces.map(([fam, style, weight, fn]) => {
    const ff = new FontFace(fam, `url(${staticFile("fonts/" + fn)})`, { style, weight });
    return ff.load().then((l) => { document.fonts.add(l); });
  })).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
