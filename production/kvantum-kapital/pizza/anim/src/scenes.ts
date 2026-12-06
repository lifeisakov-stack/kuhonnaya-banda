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
  /* 0 G  отдал за 2 пиццы миллиард. Сам. */ { cam: "W", f: "smug", z: "neutral", gf: "raise", year: null, panel: { t: "price", from: 41, to: 1e9, q: true }, chart: 2, fx: ["punch"], sfx: ["boom"] },
  /* 1 Z  Миллиард? За пиццу?! */           { cam: "Z", z: "shock", f: "smug", gz: "shrug", fx: ["shake"] },
  /* 2 G  май 2010, форум, 10 000 BTC */     { cam: "F", f: "happy", z: "neutral", gf: "point", year: "2010", panel: { t: "fact", title: "10 000 BTC = 🍕🍕", sub: "форум, 22 мая 2010", subColor: "#f7931a" }, chart: 0, sfx: ["coin"] },
  /* 3 Z  Десять тысяч?! */                  { cam: "Z", z: "shock", f: "neutral", gz: "raise" },
  /* 4 G  ~40$, меньше цента */              { cam: "W", f: "neutral", z: "shock", panel: cards(["10 000 BTC", "в 2010", "≈ $41", "grey"], ["1 BTC", "стоил", "< 1¢", "grey"]) },
  /* 5 Z  нормальная сделка, вкусная */      { cam: "Z", z: "happy", f: "neutral", pz: "pizza", gz: "raise" },
  /* 6 G  дек 2024 — 100 000$ */             { cam: "F", f: "sly", z: "neutral", year: "2024", panel: { t: "btc", from: 0.004, to: 100000 }, chart: 2, sfx: ["coin"] },
  /* 7 Z  10 000 × 100 000 = … */            { cam: "Z", z: "worried", f: "sly", pz: "calc", gz: "hold", panel: { t: "fact", title: "10 000 × $100 000 = ?", sub: "считаем…", subColor: "#f7931a" }, sfx: ["riser"] },
  /* 8 G  Миллиард. За две пиццы. */         { cam: "W", f: "smug", z: "shock", panel: { t: "billion", sub: "за две пиццы" }, fx: ["flash", "shake", "punch"], sfx: ["boom", "cash"] },
  /* 9 Z  никогда не продал! */              { cam: "Z", z: "happy", f: "neutral", gz: "raise" },
  /* 10 G 2018 −84%, 2022 −77% */            { cam: "F", f: "neutral", z: "worried", year: "2022", red: true, panel: cards(["BTC 2018", "падение", "−84%", "red"], ["BTC 2022", "падение", "−77%", "red"]), chart: 3, fx: ["shake"], sfx: ["boom"] },
  /* 11 Z испугался и продал */              { cam: "Z", z: "sad", f: "neutral", gz: "shrug" },
  /* 12 G купить легко, держать трудно */    { cam: "W", f: "neutral", z: "worried", gf: "point", year: null, red: false, panel: cards(["КУПИТЬ", "биткоин", "ЛЕГКО", "green"], ["НЕ ПРОДАТЬ", "в падение", "ТРУДНО", "red"]) },
  /* 13 G 22 мая — День биткоин-пиццы */     { cam: "F", f: "happy", z: "happy", panel: { t: "fact", title: "BITCOIN PIZZA DAY 🍕", sub: "каждый год 22 мая", subColor: "#f7931a" }, chart: 1 },
  /* 14 Z потерял миллиард — и праздник? */  { cam: "Z", z: "happy", f: "neutral", gz: "shrug" },
  /* 15 G самая дорогая пицца */             { cam: "F", f: "smug", z: "shock", panel: { t: "price", from: 20, to: 5e8, label: "ОДНА ПИЦЦА (2024)" }, sfx: ["cash"] },
  /* 16 Z а ты бы продал? */                 { cam: "Z", z: "sly", f: "neutral", gz: "point", panel: { t: "fact", title: "А ТЫ БЫ ПРОДАЛ?", sub: "биткоины за пиццу 🍕", subColor: "#2f7be5" }, fx: ["punch"] },
  /* 17 G пиши в комментариях */             { cam: "W", f: "happy", z: "happy", gf: "wave", gz: "wave", panel: { t: "fact", title: "ПИШИ В КОММЕНТАРИЯХ", sub: "продал бы или держал?", subColor: "#2f7be5" } },
];
