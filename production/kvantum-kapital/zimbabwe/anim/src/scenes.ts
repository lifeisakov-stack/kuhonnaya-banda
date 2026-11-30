import type { Mood, Gesture, Prop } from "./Kid";
import type { Panel } from "./ui";

/** Per-line staging. Fields left undefined keep the previous line's value (year, red, panel, chart). */
export type Beat = {
  cam: "W" | "Z" | "F";
  z?: Mood; f?: Mood; gz?: Gesture; gf?: Gesture; pz?: Prop; pf?: Prop;
  year?: string | null; red?: boolean; panel?: Panel; chart?: number;
};

const cards = (a: [string, string, string, "blue" | "green" | "red" | "grey"], b: [string, string, string, "blue" | "green" | "red" | "grey"]): Panel =>
  ({ t: "cards", a: { title: a[0], tag: a[1], value: a[2], color: a[3] }, b: { title: b[0], tag: b[1], value: b[2], color: b[3] } });

export const BEATS: Beat[] = [
  /* 0 F  Спорим… триллионером… хлеб */ { cam: "W", f: "smug", z: "neutral", gf: "raise", year: null, panel: { t: "tag", head: "ВОПРОС", text: "100 трлн = хлеб?" }, chart: 0 },
  /* 1 Z  Триллионер? Где? */            { cam: "Z", z: "shock", f: "smug", gz: "shrug" },
  /* 2 F  Зимбабве */                    { cam: "F", f: "happy", z: "neutral", panel: { t: "tag", head: "СТРАНА", text: "ЗИМБАБВЕ" } },
  /* 3 Z  сафари и водопады? */          { cam: "Z", z: "happy", f: "neutral", gz: "chin" },
  /* 4 F  житницей Африки */             { cam: "W", f: "happy", z: "neutral", gf: "point", panel: { t: "fact", title: "ХЛЕБНАЯ КОРЗИНА АФРИКИ", sub: "так называли страну", subColor: "#2f7be5" } },
  /* 5 F  2000 забирать землю */         { cam: "F", f: "neutral", z: "worried", year: "2000", panel: { t: "fact", title: "ЗЕМЛЮ ЗАБИРАЮТ", sub: "новые хозяева — без опыта и техники" } },
  /* 6 Z  поля опустели? */              { cam: "Z", z: "worried", f: "neutral", year: "2001", panel: cards(["УРОЖАЙ", "поля", "DOWN", "red"], ["ДОХОДЫ", "страны", "FLAT", "grey"]) },
  /* 7 F  Урожай рухнул */               { cam: "F", f: "neutral", z: "sad", gf: "shrug", year: "2003", panel: cards(["УРОЖАЙ", "поля", "DOWN", "red"], ["ДОХОДЫ", "страны", "DOWN", "red"]) },
  /* 8 Z  напечатайте ещё! */            { cam: "Z", z: "happy", f: "neutral", gz: "raise" },
  /* 9 F  Так и сделали */               { cam: "W", f: "sly", z: "neutral", year: "2005", panel: cards(["ДЕНЬГИ", "печать", "UP", "blue"], ["ТОВАРЫ", "еда", "DOWN", "red"]), chart: 1 },
  /* 10 Z зачеркните нули */             { cam: "Z", z: "happy", f: "neutral", gz: "point" },
  /* 11 F зачеркнули три */              { cam: "W", f: "smug", z: "shock", year: "2006", panel: cards(["НУЛИ", "купюра", "−3", "green"], ["ЦЕНЫ", "снова", "UP", "red"]) },
  /* 12 F 2008 каждые сутки */           { cam: "F", f: "neutral", z: "worried", year: "2008", red: true, panel: cards(["ЦЕНЫ", "рост", "×2", "red"], ["КАЖДЫЕ", "в пике", "~24 ч", "red"]), chart: 2 },
  /* 13 Z Каждые сутки?! */              { cam: "Z", z: "shock", f: "neutral" },
  /* 14 F кофе */                        { cam: "W", f: "neutral", z: "shock", pf: "cup", gf: "hold", panel: { t: "coffee" } },
  /* 15 Z тратить сразу */               { cam: "Z", z: "worried", f: "neutral", gz: "wave", panel: cards(["ЦЕНЫ", "в пике", "×2", "red"], ["ЗАРПЛАТА", "→ магазин", "СРАЗУ", "grey"]) },
  /* 16 F так и делали */                { cam: "F", f: "neutral", z: "worried" },
  /* 17 Z купюру побольше! */            { cam: "Z", z: "happy", f: "sly", gz: "raise", panel: cards(["ЦЕНЫ", "в пике", "×2", "red"], ["КУПЮРА", "нужна", "БОЛЬШЕ", "grey"]) },
  /* 18 F Напечатали */                  { cam: "W", f: "smug", z: "shock", year: "2009", red: false, panel: { t: "note" } },
  /* 19 Z 14 нулей */                    { cam: "Z", z: "shock", f: "smug", pz: "calc", gz: "hold", panel: { t: "note", zeros: true } },
  /* 20 F отказались, доллары */         { cam: "F", f: "neutral", z: "neutral", gf: "wave", panel: cards(["ВАЛЮТА", "своя", "Z$ ✕", "red"], ["ТЕПЕРЬ", "доллары", "US$", "green"]) },
  /* 21 F 2015 35 квадриллионов */       { cam: "F", f: "smug", z: "shock", year: "2015", panel: { t: "fact", title: "35 000 000 000 000 000 Z$", sub: "= 1 доллар США", subColor: "#22b573" } },
  /* 22 Z все сбережения… */             { cam: "Z", z: "sad", f: "neutral" },
  /* 23 F сувенир */                     { cam: "W", f: "neutral", z: "sad", gf: "point", panel: { t: "note", sub: "СУВЕНИР ДЛЯ ТУРИСТОВ" } },
  /* 24 F деньги = доверие */            { cam: "F", f: "neutral", z: "neutral", year: null, panel: { t: "fact", title: "ДЕНЬГИ = ДОВЕРИЕ", big: true, sub: "его не напечатаешь" } },
  /* 25 Z а моя страна? */               { cam: "Z", z: "sly", f: "neutral", panel: { t: "fact", title: "А ТВОЯ СТРАНА?", sub: "может быть следующей?", subColor: "#2f7be5" } },
  /* 26 F пиши в комментариях */         { cam: "W", f: "happy", z: "happy", gf: "wave", gz: "wave", panel: { t: "fact", title: "ПИШИ В КОММЕНТАРИЯХ", sub: "что думаешь?", subColor: "#2f7be5" } },
];

