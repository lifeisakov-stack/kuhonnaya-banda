# What If You Were the Last Man on Earth?

- **Файл:** `last-man-on-earth-720p.mp4` — 6:57, 1280×720, 32 МБ, озвучка (Qwen3-TTS, голос aiden) + музыка + звуки
- **Версия:** v3 (30.11.2026): новые персонажи и окружение, лежачая поза в кровати, исправлены наложения людей
- **Проект и исходники:** `production/last-man/` (сцены, камера, `script.json`), набор — `production/_kit/`
- **Пересобрать:** в `production/last-man/` → `python3 tts_all.py` → `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py` → `bash scripts/render_chunks.sh`
- 1080p-версия (~195 МБ) в git не помещается (лимит GitHub 100 МБ на файл) — рендерится заново командой выше.
