import type { Mood, Gesture, Prop } from "./Kid";
import type { Panel } from "./ui";

/** Per-line staging. Fields left undefined keep the previous line's value (year, red, panel, chart). */
export type Beat = {
  cam: "W" | "Z" | "F";
  z?: Mood; f?: Mood; gz?: Gesture; gf?: Gesture; pz?: Prop; pf?: Prop;
  year?: string | null; red?: boolean; panel?: Panel; chart?: number;
  /** эффекты кадра: shake — тряска, flash — белая вспышка, punch — удар зумом */
  fx?: ("shake" | "flash" | "punch")[];
  /** звуки: cash — касса, riser — нарастание на всю реплику, boom — удар, coin — монета */
  sfx?: ("cash" | "riser" | "boom" | "coin")[];
};

const cards = (a: [string, string, string, "blue" | "green" | "red" | "grey"], b: [string, string, string, "blue" | "green" | "red" | "grey"]): Panel =>
  ({ t: "cards", a: { title: a[0], tag: a[1], value: a[2], color: a[3] }, b: { title: b[0], tag: b[1], value: b[2], color: b[3] } });

export const BEATS: Beat[] = [
  /* 0 G  Ньютон: тяготение / акции падают */ { cam: "W", f: "smug", z: "neutral", gf: "raise", pz: "apple", year: null, panel: { t: "stock", from: 1050, to: 124, label: "1 АКЦИЯ · 1720" }, chart: 3, red: false, fx: ["punch"], sfx: ["boom"] },
  /* 1 Z  с яблоком? на бирже?! */             { cam: "Z", z: "shock", f: "smug", pz: "apple", gz: "raise", fx: ["shake"] },
  /* 2 G  1720 Лондон, Южные моря */            { cam: "F", f: "happy", z: "neutral", pz: "none", gf: "point", year: "1720", panel: { t: "fact", title: "КОМПАНИЯ ЮЖНЫХ МОРЕЙ", sub: "все скупают акции", subColor: "#2f7be5" }, chart: 1, sfx: ["coin"] },
  /* 3 Z  что делает? */                        { cam: "Z", z: "sly", f: "neutral", gz: "chin" },
  /* 4 G  богатства, растут каждую неделю */   { cam: "W", f: "neutral", z: "happy", panel: cards(["ОБЕЩАНИЕ", "торговля", "БОГАТСТВА", "blue"], ["АКЦИИ", "каждую неделю", "↑↑↑", "green"]), chart: 2 },
  /* 5 Z  я бы всё вложил */                    { cam: "Z", z: "happy", f: "neutral", gz: "raise" },
  /* 6 G  апрель продал +20 000 */              { cam: "F", f: "happy", z: "neutral", gf: "raise", panel: cards(["АПРЕЛЬ 1720", "Ньютон", "ПРОДАЛ", "grey"], ["ПРИБЫЛЬ", "около", "+£20 000", "green"]), sfx: ["cash"] },
  /* 7 Z  гений! */                             { cam: "Z", z: "happy", f: "smug", gz: "wave" },
  /* 8 G  июнь купил снова на пике */          { cam: "F", f: "sly", z: "neutral", gf: "point", panel: { t: "stock", from: 350, to: 1000, label: "ИЮНЬ 1720 · КУПИЛ СНОВА" }, chart: 2, sfx: ["coin"] },
  /* 9 Z  раз растёт — надо брать */           { cam: "Z", z: "happy", f: "worried", gz: "raise", sfx: ["riser"] },
  /* 10 G пик 1050, сентябрь обвал */          { cam: "W", f: "worried", z: "shock", panel: { t: "stock", from: 1000, to: 1050, label: "ПИК · 1 АКЦИЯ" }, fx: ["flash", "shake", "punch"], sfx: ["boom"] },
  /* 11 G к декабрю 124 */                     { cam: "F", f: "neutral", z: "shock", red: true, panel: { t: "stock", from: 1050, to: 124, label: "ДЕКАБРЬ 1720" }, chart: 3, fx: ["shake"], sfx: ["boom"] },
  /* 12 Z минус 88% */                         { cam: "Z", z: "shock", f: "neutral", gz: "shrug", panel: cards(["ПИК", "1720", "£1050", "grey"], ["ДЕКАБРЬ", "падение", "−88%", "red"]) },
  /* 13 G потерял всё + легенда */             { cam: "F", f: "sad", z: "worried", gf: "chin", panel: { t: "fact", title: "«НЕ БЕЗУМИЕ ЛЮДЕЙ»", sub: "так гласит легенда", subColor: "#e5483b" } },
  /* 14 Z я толпе не поддамся */               { cam: "Z", z: "smug", f: "neutral", gz: "raise", red: false },
  /* 15 G страх упустить выгоду */             { cam: "W", f: "sly", z: "worried", gf: "point", panel: { t: "fact", title: "СТРАХ УПУСТИТЬ ВЫГОДУ", sub: "сильнее любого ума", subColor: "#e5483b" } },
  /* 16 Z а я? */                              { cam: "Z", z: "worried", f: "neutral", gz: "chin", fx: ["punch"] },
  /* 17 G пиши в комментариях */               { cam: "W", f: "happy", z: "happy", gf: "wave", gz: "wave", year: null, panel: { t: "fact", title: "ПИШИ В КОММЕНТАРИЯХ", sub: "ты бы вернулся на пик?", subColor: "#2f7be5" } },
];
