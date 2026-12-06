# Графика «Кухонной банды»

Эталон внешности — видео серии 1 (kuhonnaya_banda_ep1.mp4). Формы героев менять нельзя.

- `geroi.py` — герои (Кипиш, Тоша, Пузя, Палыч), кухня, комната Палыча, субтитры. Кадр 1080x1920.
- `anim.py` — движок: кадры по озвучке, рот по громкости, подсветка слов, звуки, сборка MP4.
- `episodes.py` — серии «Диета», «Кто громче», «Селфи» (пример, как описывать новые).

Нужно: python3, Pillow, numpy, soundfile, scipy, rsvg-convert, ffmpeg, шрифт Open Sans.
Озвучка: `ozvuchka_lokalno.py` (Qwen3-TTS, клонирование с образцов; голос Кипиша — golosa_obrazcy/kipish.wav, вырезан из серии 1).
Капа (с серии «Новенькая») — golosa_obrazcy/kapa.wav, создан `golos_kapy.py` (VoiceDesign). `SEED=…` даёт другой дубль — делайте 2 и выбирайте по Whisper.
- Серия «Тайный Санта» (`episodes.py santa`) — ночная кухня с гирляндой, снег в окне; новогодние `garland`, `gift`, `ribbon_bow`, `santa_hat` в `geroi.py`.
- Серия «Пароль от Wi-Fi» (`episodes.py wifi`, 04.12.2026) — пример немого кадра с экраном телефона и двойного поворота в финале.

- Серия «Новенькая. Часть 2» (`episodes.py novenkaya2`, 06.12.2026) — `sugar_cube`, `smoke`, `confetti`, горелые тосты `tosha(burnt=True)`; звуки `drumroll`, `fizz`, `sip`.

Уроки прогона 06.12: torch с CPU-индекса + torchaudio с PyPI падает (ищет libcudart) — ставить torchaudio тоже с `--index-url https://download.pytorch.org/whl/cpu`; перед apt нужен `apt-get update`; шрифт из `fonts-open-sans` лежит в `/usr/share/fonts/truetype/open-sans/` — `geroi.py` теперь находит его сам. faster-whisper: подавать numpy-массив 16 кГц, а не путь (новая версия av ломает decode_audio). Генерация одной реплики Qwen3-TTS на 4 CPU — ~8–10 с.

Запуск на чистом сервере: `apt-get update && apt-get install -y librsvg2-bin fonts-open-sans sox && pip install soundfile scipy pillow numpy`.
Пути к озвучке и рабочей папке — переменные `KB_AUDIO` и `KB_WORK` (по умолчанию /home/claude/...).
