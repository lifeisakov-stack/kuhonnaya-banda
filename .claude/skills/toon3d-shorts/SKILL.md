---
name: toon3d-shorts
description: Делает вертикальные 3D-мультяшные Shorts (55–75 с) в стиле вирусных роликов «загадка → объяснение» (Segment Zero style, разбор v11–v15) — от темы до готового mp4 — с командой агентов-проверяющих на каждом этапе. Используй, когда просят «сделай шортс», «3D-ролик как те», «повтори/превзойди эти видео», «короткое видео с объяснением», «почему X? ролик».
---

# 3D-тун Shorts с агентами-проверяющими

Эталон стиля и формулы: `analysis/2026-12-01-3d-toon-shorts.md`, паттерны: `pattern-library.md` §14.
Рабочий пример: `production/comet-windows/` (самолёт Comet, EN).

## Конвейер (каждый этап закрывает свой агент)

| # | Этап | Кто делает | Кто проверяет (`.claude/agents/`) | Порог |
|---|---|---|---|---|
| 1 | Тема: парадокс с проверяемым ответом за 15 с, вечная, понятна во всём мире | ты | — | можно ли сказать «Почему X, если Y?» |
| 2 | Сценарий 200–260 слов (EN), реплики `s01…` по 1 картинке | ты | `shorts-fact-checker` + `shorts-retention-critic` **параллельно, в фоне** | 0 блокеров у фактчекера, среднее ≥ 4.3 |
| 3 | Озвучка + ускорение | `scripts/tts.py` → `scripts/fast_audio.py` | `shorts-audio-qa` (после рендера) | 200–260 слов/мин, ASR ≥ 0.85 |
| 4 | Шоты `src/shots.tsx` | ты | `shorts-visual-qa` по `stills/sheet_*.jpg` | нет P0/P1 |
| 5 | Рендер → `видео/<название>/` 720p | `scripts/render3d.sh` | `shorts-visual-qa` + `shorts-audio-qa` | — |

Агенты, созданные в текущей сессии, вызываются через `Agent(subagent_type="general-purpose")` с промптом «Ты агент из `.claude/agents/<имя>.md`, прочитай его и следуй». В новых сессиях — напрямую по имени.

## Формула сценария (не нарушать)
Парадокс в первой фразе (первое слово уже сюжет) → «Imagine you're…» до 5 с → 3–4 шага эскалации → вопрос вслух на 40–55 % → «You see,» + бытовая аналогия (пакет, телефон, шланг) → механизм в 2–3 фразы → поворот «а на самом деле» (лучше всего — сломать популярный миф) → финальная фраза-обрыв, зеркалящая первую. Без CTA. Предложения ≤ 15 слов.

## Старт проекта
```bash
bash production/_kit/new_video.sh <slug> && cd production/<slug>
cp ../comet-windows/src/Root.tsx src/ && cp -r ../comet-windows/src/three src/    # если кит ещё без src/three
# script.json: [{"id":"s01","text":"...","sfx":[["boom",0.7]]}, ...]
SPK=aiden nohup python3 scripts/tts.py > tts.log 2>&1 &     # Qwen3-TTS, ~5× медленнее реального времени
python3 scripts/fast_audio.py 1.22                          # паузы > 0,15 с вырезать, темп ×1.22 → timings.json + words.json (субтитры)
python3 scripts/bed.py                                      # музыка + SFX из "sfx" в script.json → public/bed.wav
node scripts/stills3d.mjs 45                                # QA-кадры → stills/sheet_*.jpg
bash scripts/render3d.sh                                    # → out/short_1080.mp4 + out/short_720.mp4
```

## Библиотека `src/three/`
- `toon.tsx` — `<M c o>` меш с тун-заливкой (3 тона) и обводкой (inverted hull в шейдере), `Lights`, easing.
- `Char.tsx` — персонаж: голова-шар с плоским лицом (`eyes`: dot wide closed happy angry worried side; `mouth`: smile o flat grin frown open teeth smirk), тело-фасоль, ноги-палки; `pose` stand/walk/run/sit; `arms` пресеты или `[вперёд, в сторону, локоть]`; `hat` hair/hairBlack/helmet/pilot/hardhat/cowboy; `coat`, `glasses`, `moustache`, `sweat`, `hold`.
- `props.tsx` — `Cam` (ключи `[t, pos, lookAt, fov]`, дубль t = склейка), `Jet`, `CloudSea`, `Cabin`/`Seat`, `Tank`, `HatchPanel`, `ChipBag`, `Hangar`, `Floor`, `Cup`, `Clipboard`.
- `Schematic.tsx` — вставка-«чертёж» на кремовой сетке: линии силы вокруг выреза (`round`/`square`/`notch`) с горячими точками.
- `Short.tsx` — сборка: строка сценария = шот, `Parts` = склейки внутри шота, `Stage` (ThreeCanvas с `flat`), HUD `Tag`/`Counter`/`Stamp`/`Flash`, субтитры по одному слову (центр, 56 % высоты), зерно, виньетка.

## Правила качества
1. **`flat` у ThreeCanvas обязателен:** тон-маппинг ACES по умолчанию делает белое серым.
2. Хуки времени (`useCurrentFrame`) — только на верхнем уровне компонента шота или render-функции `Parts` (её оборачивает `Render`). **Никаких компонентов, объявленных внутри render**: они пересоздают 3D-сцену каждый кадр.
3. Кадр 9:16: горизонтальный угол обзора при fov 40 всего ~23°. Длинные объекты (самолёт, бак) снимай с 3/4 и издалека (расстояние ≈ 2× длины).
4. Новая композиция каждые 2,5–3 с: 2–3 части в `Parts` на реплику + наезд камеры.
5. HUD — в верхней трети (10–20 %), субтитры на 56 %, лица не в полосе субтитров.
6. Рендер только с `--gl=swangle` (в облаке нет GPU), браузер `/opt/pw-browsers/chromium`.
7. Факты: картинка тоже утверждение. Если фактчекер говорит «миф», не рисуй миф (окна Comet 1 были со скруглёнными углами).

## Уроки прогонов
- 2026-12-01, comet-windows: фактчекер поймал популярный миф («квадратные окна») ещё до озвучки. Без него ролик повторил бы ошибку. Qwen3-TTS даёт ~150 слов/мин с паузами, поэтому нужен `fast_audio.py` (вырезка пауз + ×1.22 → ~200 слов/мин). Скачивание модели HF иногда отдаёт 429 — просто перезапусти.
