# Painted assets (local, free, CPU)
Model: SimianLuo/LCM_Dreamshaper_v7 (SD1.5 + LCM, CreativeML OpenRAIL-M), diffusers, 4 CPU cores.
- Backgrounds: `python3 -I g.py plates.txt 2` (912×512, ~35 s each) → pick variant → upscale 1920×1080 → `remotion/public/gen/plates/<name>.jpg`.
  Picks used: uw_open=uw_cold_0, uw_reef=uw_reef_0, uw_surface=uw_reef_1, uw_deep=uw_deep_1, beach_night=beach_night_0 (graded darker/bluer), beach_sunset=beach_sunset_1, sea_day=sea_day_1, sea_coast=sea_coast_1, aerial=aerial_0, lab=lab_0.
- Animals: SD draws broken anatomy, so sprites are the exact vector animals (`npx remotion still Sprite --props='{"kind":"shark"}'`) painted over with img2img (strength 0.45–0.5), alpha from the vector render: `python3 -I paint_all.py <spr_dir> remotion/public/gen` (~4 min each at 1536×864).
- Animation: `src/painted.tsx` strip-warps the sprite with the same travelling wave as the vector body.
