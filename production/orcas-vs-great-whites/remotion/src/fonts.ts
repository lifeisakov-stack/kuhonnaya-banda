import { continueRender, delayRender } from "remotion";
// @ts-expect-error font asset import handled by Remotion's webpack config
import anton from "./fonts/Anton.ttf";

if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  new FontFace("Anton", `url(${anton})`).load().then((l) => { document.fonts.add(l); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); });
}
export const EPIC = "'Anton', 'Inter Display', sans-serif";
