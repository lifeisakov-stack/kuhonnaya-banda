# Пицца за миллиард долларов — Shorts для Quantum Capital

- **Файл:** `pizza-billion-shorts-720p.mp4` — 1:18, вертикаль 720×1280 (9:16), ~8 МБ, русская озвучка (Qwen3-TTS: VoiceDesign → клон), музыка, звуки, субтитры по словам, счётчик «ЦЕНА 2 ПИЦЦ».
- **Сюжет:** 22 мая 2010 Ласло Ханеч отдал 10 000 BTC за две пиццы (~$41); в декабре 2024 они стоили $1 млрд.
- **Сценарий, источники, упаковка (название, описание, закреп):** `scripts/2026-12-06-pizza-billion.md`
- **Проект:** `production/pizza-billion/` (сцены `src/scenes/index.tsx`, камера `src/camera.ts`, `script.json`).
- **Пересобрать:** в `production/pizza-billion/` → `python3 tts_ru.py` → `python3 scripts/words.py` → `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py` → `bash scripts/render_chunks.sh`.
