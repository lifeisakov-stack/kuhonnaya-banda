# What If the Internet Died Tomorrow? — Wake Up Tomorrow

- **Файл:** `what-if-the-internet-died-tomorrow-720p.mp4` — 8:41, 1280×720, 43 МБ, −15,5 LUFS. Голоса Qwen3-TTS (диктор aiden; Фрэнк и «автоответ оператора» — ryan), музыка и звуки процедурные.
- **Сценарий, источники, оценка:** `scripts/2026-12-07-wake-up-tomorrow-internet-dies.md`
- **Упаковка (названия, обложки, описание с главами, теги, Shorts):** `upload.md`
- **Проект:** `production/internet-dies/` (кит `_kit`; сцены `src/scenes/A|B|C.tsx`, камера `src/camera.ts`, реплики `script.json`)
- **Пересобрать:** в `production/internet-dies/` → `SPK=aiden python3 scripts/tts.py` → `python3 scripts/verify_asr.py` → `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py` → `SCALE=0.6667 bash scripts/render_chunks.sh` → loudnorm −14.
