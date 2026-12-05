import { continueRender, delayRender, staticFile } from "remotion";
// [family, weight, file, unicodeRange]
const CYR = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const faces: [string, string, string, string][] = [
  ["Montserrat", "800", "montserrat-cyrillic-800-normal.woff2", CYR], ["Montserrat", "800", "montserrat-latin-800-normal.woff2", LAT],
  ["Montserrat", "900", "montserrat-cyrillic-900-normal.woff2", CYR], ["Montserrat", "900", "montserrat-latin-900-normal.woff2", LAT],
  ["Rubik", "900", "rubik-cyrillic-900-normal.woff2", CYR], ["Rubik", "900", "rubik-latin-900-normal.woff2", LAT],
];
if (typeof document !== "undefined") {
  const h = delayRender("local fonts");
  Promise.all(faces.map(([fam, weight, fn, ur]) => {
    const ff = new FontFace(fam, `url(${staticFile("fonts/" + fn)})`, { weight, unicodeRange: ur });
    return ff.load().then((l) => { document.fonts.add(l); });
  })).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
