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
  /* 0 F  Спорим… +74% от слова */        { cam: "W", f: "smug", z: "neutral", gf: "raise", year: null, panel: { t: "tag", head: "ВОПРОС", text: "+ слово = +74%?" }, chart: 0 },
  /* 1 Z  От одного слова? Какого? */      { cam: "Z", z: "shock", f: "smug", gz: "shrug" },
  /* 2 F  Точка ком */                     { cam: "F", f: "happy", z: "neutral", gf: "raise", panel: { t: "tag", head: "СЛОВО", text: ".COM" } },
  /* 3 F  Конец 90-х, кусочек будущего */  { cam: "W", f: "happy", z: "happy", gf: "point", year: "1998", panel: cards(["NASDAQ", "индекс", "UP", "blue"], ["ПРИБЫЛЬ", "компаний", "FLAT", "grey"]), chart: 1 },
  /* 4 F  Дописал .com → +74% */          { cam: "F", f: "sly", z: "shock", year: "1999", panel: { t: "fact", title: "+74% ЗА 10 ДНЕЙ", sub: "только от нового названия", subColor: "#22b573" } },
  /* 5 Z  Я бы всё вложил! */              { cam: "Z", z: "happy", f: "neutral", gz: "raise" },
  /* 6 F  Насдак ×5 */                     { cam: "W", f: "neutral", z: "happy", gf: "shrug", year: "2000", panel: cards(["NASDAQ", "с 1995", "×5", "blue"], ["ПРИБЫЛЬ", "компаний", "FLAT", "grey"]), chart: 2 },
  /* 7 Z  много зарабатывали? */           { cam: "Z", z: "happy", f: "neutral", gz: "chin" },
  /* 8 F  вообще ничего */                 { cam: "F", f: "smug", z: "shock", panel: cards(["ПРИБЫЛЬ", "у многих", "0", "red"], ["РЕКЛАМА", "траты", "UP", "blue"]) },
  /* 9 F  пузырь лопнул −78% */            { cam: "F", f: "neutral", z: "worried", year: "2000", red: true, panel: cards(["NASDAQ", "до 2002", "−78%", "red"], ["ПУЗЫРЬ", "март 2000", "ЛОПНУЛ", "red"]), chart: 3 },
  /* 10 Z всё продать! */                  { cam: "Z", z: "worried", f: "neutral", gz: "wave", year: "2001" },
  /* 11 F даже Амазон −90% */              { cam: "W", f: "sly", z: "shock", gf: "point", panel: cards(["AMAZON", "акции", "−90%", "red"], ["NASDAQ", "до 2002", "−78%", "red"]) },
  /* 12 F рекорд только в 2015 */          { cam: "F", f: "neutral", z: "worried", year: "2015", red: false, panel: cards(["РЕКОРД", "NASDAQ", "2000", "blue"], ["ВЕРНУЛСЯ", "только в", "2015", "red"]), chart: 4 },
  /* 13 Z 15 лет?! А Амазон? */            { cam: "Z", z: "shock", f: "neutral", gz: "shrug" },
  /* 14 F одна из самых дорогих */         { cam: "F", f: "smug", z: "shock", year: null, panel: cards(["AMAZON", "сегодня", "UP", "green"], ["В МИРЕ", "по цене", "ТОП", "green"]), chart: 1 },
  /* 15 Z интернет не пузырь? */           { cam: "Z", z: "shock", f: "neutral", gz: "chin" },
  /* 16 F пузырём была цена */             { cam: "W", f: "neutral", z: "worried", gf: "point", panel: { t: "fact", title: "ПУЗЫРЬ = ЦЕНА", sub: "а не технология", big: true } },
  /* 17 F идея ≠ покупка */                { cam: "F", f: "neutral", z: "neutral", panel: { t: "fact", title: "ИДЕЯ ≠ ПОКУПКА", big: true, sub: "хорошая идея — ещё не хорошая покупка", subColor: "#2f7be5" } },
  /* 18 Z а нейросети? */                  { cam: "Z", z: "sly", f: "neutral", gz: "point", panel: { t: "fact", title: "А ИИ СЕЙЧАС?", sub: "новый «.com»?", subColor: "#2f7be5" } },
  /* 19 F пиши в комментариях */           { cam: "W", f: "happy", z: "happy", gf: "wave", gz: "wave", panel: { t: "fact", title: "ПИШИ В КОММЕНТАРИЯХ", sub: "что думаешь?", subColor: "#2f7be5" } },
];
