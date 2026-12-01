# What If You Stopped Sleeping?

- **Файл:** `what-if-you-stopped-sleeping-720p.mp4`: 6:22, 1280×720, 27 МБ. Озвучка Qwen3-TTS (голос aiden), музыка и звуки.
- **Сценарий, факты с источниками, оценка критика и упаковка:** `scripts/2026-12-01-what-if-you-stopped-sleeping.md`
- **Проект:** `production/no-sleep/` (кит `_kit`, 38 сцен)
- **Пересобрать:** в `production/no-sleep/` выполнить `SPK=aiden python3 scripts/tts.py`, затем `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py`, затем `bash scripts/render_chunks.sh`
