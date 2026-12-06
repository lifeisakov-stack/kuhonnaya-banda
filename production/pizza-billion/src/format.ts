// Output frame format. Scene space stays 1920x1080 (all kit props are drawn for it);
// the camera shows a SW x SH window into it, scaled by KS so the full scene height fills the frame.
// Horizontal (YouTube): SW=1920, SH=1080. Vertical (Shorts/Reels): SW=1080, SH=1920.
export const SW = 1080;
export const SH = 1920;
export const KS = SH / 1080;
