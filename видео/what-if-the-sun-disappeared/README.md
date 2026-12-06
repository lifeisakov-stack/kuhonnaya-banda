# What If the Sun Disappeared Tomorrow? — Wake Up Tomorrow #2

- **Файл:** `what-if-the-sun-disappeared-720p.mp4`: 5:48, 1280×720, 28 МБ. Озвучка Qwen3-TTS: диктор `aiden`, персонажи `serena`, `eric`, `ryan`. Также процедурная музыка и SFX.
- **1080p:** `what-if-the-sun-disappeared-1080p.mp4` — 1920×1080, 84 МБ (двухпроходное кодирование 1,75 Мбит/с, для загрузки на YouTube).
- **Хук:** «Tomorrow, at exactly twelve o'clock noon, the Sun disappears… and for 8 minutes and 20 seconds you won't notice a thing».
- **Сюжет:** Солнце исчезает → «Click», полдень становится полночью → Юпитер-призрак → хаос на улицах → Земля улетает по прямой → неделя −18 °C → бегство в Исландию → год −73 °C → воздух падает снегом → планета-бродяга → кольцо: «this light is already eight minutes old».
- **Сценарий и источники:** `scripts/2026-12-06-what-if-the-sun-disappeared.md`. **Упаковка:** `production/sun-gone/upload.md`.
- **Проект:** `production/sun-gone/` (на `production/_kit/`).
- **Пересобрать:** `SPK=aiden python3 scripts/tts.py`, затем `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py` и `bash scripts/render_chunks.sh`.
