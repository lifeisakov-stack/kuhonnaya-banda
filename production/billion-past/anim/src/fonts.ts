import { continueRender, delayRender, staticFile } from "remotion";
const CYR = "U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
const faces: [string, string, string, string?][] = [
  ["Oswald", "700", "oswald-latin-700.ttf"], ["Oswald", "700", "oswald-700.ttf", CYR], ["Oswald", "600", "oswald-latin-600.ttf"], ["Oswald", "600", "oswald-600.ttf", CYR],
  ["RC", "700", "roboto-condensed-latin-700.ttf"], ["RC", "700", "roboto-condensed-700.ttf", CYR], ["RC", "600", "roboto-condensed-latin-600.ttf"], ["RC", "600", "roboto-condensed-600.ttf", CYR],
];
if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(faces.map(([fam, w, fn, ur]) => new FontFace(fam, `url(${staticFile("fonts/" + fn)})`, { weight: w, ...(ur ? { unicodeRange: ur } : {}) }).load().then((l) => { document.fonts.add(l); })))
    .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
