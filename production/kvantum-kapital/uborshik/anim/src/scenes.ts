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
  /* 0 G  дед с булавкой — 8 млн */        { cam: "W", f: "sly", z: "neutral", gf: "raise", year: null, panel: { t: "price", from: 3, to: 8000000, label: "ОСТАВИЛ ПОСЛЕ СЕБЯ", icon: "mop" }, chart: 1, red: false, fx: ["punch"], sfx: ["boom", "riser"] },
  /* 1 Z  банк ограбил?! */                { cam: "Z", z: "shock", f: "sly", gz: "raise", fx: ["shake", "flash"], sfx: ["boom", "cash"] },
  /* 2 G  хуже. уборщиком */               { cam: "F", f: "smug", z: "shock", gf: "point", panel: { t: "fact", title: "ПРОФЕССИЯ: УБОРЩИК", sub: "куртка на булавке", subColor: "#e5483b", big: true }, fx: ["punch"], sfx: ["boom"] },
  /* 3 Z  дайте швабру! */                 { cam: "Z", z: "happy", f: "neutral", gz: "raise", pz: "mop", panel: { t: "none" }, fx: ["shake"], sfx: ["coin"] },
  /* 4 G  Рональд Рид, заправка, полы */   { cam: "W", f: "neutral", z: "neutral", gf: "point", pz: "none", year: "ВЕРМОНТ", panel: cards(["ЗАПРАВКА", "механик", "25 ЛЕТ", "grey"], ["МАГАЗИН", "уборщик", "ПОЛЫ", "grey"]) },
  /* 5 Z  клад под полом? */               { cam: "Z", z: "sly", f: "neutral", gz: "chin" },
  /* 6 G  акции и не продавал */           { cam: "F", f: "happy", z: "neutral", gf: "raise", panel: cards(["ПОКУПАЛ", "надёжные компании", "АКЦИИ", "blue"], ["ПРОДАВАЛ", "почти никогда", "→→→", "grey"]), chart: 1, sfx: ["coin"] },
  /* 7 Z  дивиденды на тачку? */           { cam: "Z", z: "happy", f: "neutral", gz: "wave" },
  /* 8 G  подержанная Тойота, реинвест */  { cam: "W", f: "neutral", z: "worried", gf: "point", panel: cards(["МАШИНА", "подержанная", "ТОЙОТА", "grey"], ["ДИВИДЕНДЫ", "снова в акции", "↑↑↑", "green"]), chart: 4, sfx: ["cash"] },
  /* 9 Z  скукота, x10 за неделю */        { cam: "Z", z: "smug", f: "worried", gz: "raise", sfx: ["riser"] },
  /* 10 G банкир, особняк */               { cam: "F", f: "sly", z: "happy", gf: "raise", year: null, panel: { t: "fact", title: "БАНКИР MERRILL LYNCH", sub: "особняк · 2 лифта · 2 бассейна", subColor: "#2f7be5" }, chart: 2, fx: ["punch"], sfx: ["cash"] },
  /* 11 Z  вот это жизнь! */               { cam: "Z", z: "happy", f: "sly", gz: "raise", pz: "money", sfx: ["coin"] },
  /* 12 G 2010 банкротство */              { cam: "W", f: "worried", z: "shock", pz: "none", year: "2010", red: true, panel: { t: "fact", title: "БАНКРОТСТВО", sub: "спасал особняк от долгов", subColor: "#e5483b", big: true }, chart: 3, fx: ["flash", "shake", "punch"], sfx: ["boom"] },
  /* 13 Z уборщик богаче банкира?! */      { cam: "Z", z: "shock", f: "neutral", gz: "shrug", year: null, red: false, panel: cards(["УБОРЩИК", "Рональд Рид", "$8 МЛН", "green"], ["БАНКИР", "Merrill Lynch", "БАНКРОТ", "red"]), fx: ["shake"] },
  /* 14 G не зарплата, а не тратишь */     { cam: "F", f: "smug", z: "worried", gf: "point", panel: { t: "fact", title: "НЕ ЗАРПЛАТА", sub: "а сколько ты НЕ тратишь + время", subColor: "#22b573" }, chart: 4 },
  /* 15 G 6 из 8 больнице и библиотеке */  { cam: "W", f: "happy", z: "shock", gf: "raise", panel: cards(["БОЛЬНИЦЕ", "завещал", "$4,8 МЛН", "blue"], ["БИБЛИОТЕКЕ", "завещал", "$1,2 МЛН", "blue"]), sfx: ["coin"] },
  /* 16 Z святой? а у меня? */             { cam: "Z", z: "worried", f: "neutral", gz: "chin", fx: ["punch"] },
  /* 17 G пиши в комментариях */           { cam: "W", f: "happy", z: "happy", gf: "wave", gz: "wave", panel: { t: "fact", title: "ПИШИ В КОММЕНТАРИЯХ", sub: "сколько ты откладываешь в месяц?", subColor: "#2f7be5" } },
];
