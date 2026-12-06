# Кухонная банда — «Пароль от Wi-Fi» (Shorts)

- **Файл:** `kuhonnaya-banda-wifi.mp4` — 0:33, 1080×1920 (9:16), 5,6 МБ, голоса героев (клоны Qwen3-TTS) + звуки
- **Сценарий:** `scripts/2026-12-04-kuhonnaya-banda-wifi.md` (оценка script-critic 4,7)
- **Исходники:** серия `wifi()` в `production/kuhonnaya-banda/grafika/episodes.py`, реплики — `production/kuhonnaya-banda/wifi_lines.json`
- **Пересобрать** (из `production/kuhonnaya-banda/`):
  ```bash
  python3 ozvuchka_lokalno.py wifi_lines.json /tmp/kb/audio
  cd grafika && KB_AUDIO=/tmp/kb/audio KB_WORK=/tmp/kb/work python3 episodes.py wifi
  ```
- **Пост:** Кто сменил пароль от Wi-Fi? 🔐🧀 А у вас дома кто главный по интернету? #кухоннаябанда #wifi #мультик #shorts
