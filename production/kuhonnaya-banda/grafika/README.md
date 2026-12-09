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

Запуск на чистом сервере: `apt-get install -y librsvg2-bin fonts-open-sans && pip install soundfile scipy pillow numpy`.
Пути к озвучке и рабочей папке — переменные `KB_AUDIO` и `KB_WORK` (по умолчанию /home/claude/...).

## Длинные серии 16:9 (с «Операции „Пузя“», 09.12.2026)
- `mir169.py` — мир 1920x1080: `kitchen_bg(mode)` (eve | night | pre | dawn) с окном, снегом, часами, мусоровозом за окном; Палыч стоит справа на полу (`pal()`);
  гигантский пол `floor_view/floor_bg` (панорама 6200 px: столешница с полотенцем, ножки стола, мышь, док пылесоса, прихожая, ботинок, ведро с педалью);
  обрыв столешницы `cliff_bg` (высокий мир 1920x2400), ведро изнутри `bin_inside_bg`; свет `night_light`, `letterbox`, `vignette`, `hud` (таймер), `title_text`, `confetti`.
- `zvuk169.py` — музыка `music169` (epic, adventure, chase, triumph, warm, dawn, sad, night, sneak, play, drama) с реверберацией и шумы (hum пылесоса, boing, gulp, hiccup, truck…).
- `operaciya_puzya.py` — серия: фабрики планов `KL` (реплика на кухне) и `KS` (немой план), `floor_shot`, `chapter` (карточка главы), движок `build` для 16:9
  (уникальные кадры → rsvg параллельно → ffmpeg). Ключи: `--preview` (по кадру из середины каждого плана), `--scale 0.5`, `--only i:j`.
- В `geroi.py` добавлены `robot_vacuum` (Гудзилла), `baby_sponge`, `face(..., tear=…)`, `puzya(..., bald=True)`, `subtitle(..., maxw=…)`.

Сборка: `KB_AUDIO=<папка с O01.wav…> KB_WORK=<work> python3 operaciya_puzya.py` (6 мин ≈ 11 тыс. кадров, ~30 мин на 4 ядрах).

### Уроки прогона
- `pip install qwen-tts` ставит torchaudio с CUDA → `OSError _torchaudio.so`. Лечится: `pip install "torch==2.11.*" --index-url https://download.pytorch.org/whl/cpu`
  и `pip install --force-reinstall --no-deps "torchaudio==2.11.0" --index-url https://download.pytorch.org/whl/cpu`; плюс `apt-get install sox`.
- faster-whisper падает на `av.open(metadata_errors)` — подавайте ему numpy-массив 16 кГц вместо пути к файлу.
- Whisper слышит «ссорьтесь» как «сортись» — это не брак дубля. Короткие крики («Он нас съест!») он не распознаёт; переозвучивать стоит только тогда, когда ошибка слышна на слух.
- Двойной дубль на все 80 реплик — ~70 мин CPU. Быстрее так: первый дубль на всё, потом Whisper, потом второй SEED только для слабых реплик.
