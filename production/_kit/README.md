# _kit — стартовый набор для каждого ролика (стандарт качества v3)

Сделан по итогам Last Man on Earth v3. Каждый новый анимированный ролик начинается **отсюда**, а не с нуля:

```bash
bash production/_kit/new_video.sh <slug>      # → production/<slug>/ c установленным Remotion, шрифтом и зерном
```

## Что внутри
| Файл | Что даёт |
|---|---|
| `src/lib/Person.tsx` | Риг персонажа: `Person`, `Hero` (красное худи, «ёжик»), `Woman` (по `seed`: причёска, цвет, платье или брюки). Ноги на IK с коленями и ботинками; руки из двух частей с рукавами и кистями; худи, платье, халат, каска, кепка, корона, шарф; глаза с радужкой и плавным морганием, брови, нос, 6 ртов; дыхание, наклон головы. Позы рук: `down up wave hold cheer point forward bat hips run`; предметы: `cup coffee phone clipboard`; `walk`, `run`, `facing`, `look`, `old`, `skin` (статуя). |
| `src/lib/InBed.tsx` | Человек лежит в кровати: голова на подушке, одеяло по форме тела и «дышит», рука поверх, Z-Z-Z. `eyes="closed" \| "normal" \| "wide"`. |
| `src/lib/World.tsx` | `Sky` (облака плывут, звёзды мерцают), `Cloud`, `Moon`, `Sun`, `Buildings`, `Ground`, `Road` (бегущая разметка), `Car` (`truck`, колёса крутятся по x), `StreetLamp`, `Room`, `Window`, `Bed`, `Door`, `Table`, `Plant`, `Palm`, `Lamp`, `TV`, `Plane`, `Globe`, `Spot`; HUD: `Badge`, `BigText`, `Counter` (не уезжают при наезде камеры). |
| `src/lib/Tech.tsx` | Гаджеты (из «Internet Dies»): `BigPhone` (телефон крупно в руке, экран — children), `StatusBar`, `WifiIcon`/`Bars` (с `off`), `Spinner`, `Notif`, `Bubble`, `CardTerminal`, `ATM`, `Radio` (`ham`), `Antenna`, `ServerRack`, `Shelves` (`fill` 0..1), `NetMap` (`alive` 0..1 — сеть гаснет/оживает), `Banknote`, `CreditCard`, `Wallet`, `Coin`, `Sign`, `Newspaper`, `Note`, `BlueDot`, `Speech` (облачко реплики, строки через `|`), `TypeLine` (печатающийся текст). |
| `src/lib/Crowd.tsx` | Толпа из `Woman` в несколько рядов с глубиной. |
| `src/camera.ts` | Камера на сцену `[t, cx, cy, zoom, 'c'?]`, `cu()`/`ms()` для крупных/средних планов, переходы `whip/zoom/flash/cut`, тряска, леттербокс, цветокор `GRADE`. |
| `src/Video.tsx` | Сборка: сцены по `timings.json`, переходы, пост (цветокор, блик, пыль, виньетка, зерно), озвучка, музыка и SFX. |
| `src/CharSheet.tsx` | Лист персонажей для проверки дизайна одним кадром. |
| `script.json` | Реплики: `id`, `text`; опционально `spk` (второй голос для реплики персонажа, напр. `ryan` + `ins` «old man»), `extra` (доп. секунды сцены), `mood` (`calm`/`tense`/`quiet`), `sfx` (`[["knock"\|"scratch"\|"rise"\|"wind"\|"chime"\|"heli", доля_сцены]]`), `ins`/`seed` для TTS. |

## Конвейер (команды из папки проекта)
```bash
SPK=aiden nohup python3 scripts/tts.py > tts.log 2>&1 &   # озвучка Qwen3-TTS на CPU (~5× медленнее реального времени)
python3 scripts/verify_asr.py                            # Whisper сверяет каждую реплику со сценарием (BAD < 0.8)
python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py
node scripts/stills_multi.mjs 0.15,0.5,0.85              # QA-кадры всех сцен → stills/
npx remotion still src/index.ts CharSheet stills/cs.png  # лист персонажей
SCALE=0.6667 nohup bash scripts/render_chunks.sh > render.log 2>&1 &  # → сразу 1280×720 (вдвое быстрее), + out/video_720p.mp4
```
Установка TTS в новой сессии: `pip install torch --index-url https://download.pytorch.org/whl/cpu && pip install qwen-tts soundfile faster-whisper`, затем `pip install --force-reinstall --no-deps torchaudio --index-url https://download.pytorch.org/whl/cpu`.

## Правила качества (обязательно)
1. **Глубина:** кто ближе к зрителю, у того больше Y ног и scale, и он рисуется позже. Один ряд — один Y. Никто не стоит на чужой голове.
2. **Проёмы и костюмы:** персонаж в окне или костюме обрезается `clipPath` или рисуется до оболочки.
3. **Предметы в руках** ставятся в точку кисти; флаги и таблички — на свою стойку, не из головы.
4. **Лежачие** — только через `InBed` (или по его образцу): лицо к зрителю, одеяло по форме тела.
5. **Ничего не статично:** камера с 2–4 склейками на сцену, облака и машины едут, персонажи дышат и моргают.
6. **Перед рендером** — QA-кадры всех сцен глазами + `CharSheet`. После рендера — тайлы `ffmpeg -vf fps=1/13,scale=384:-1,tile=6x6` и `volumedetect`.
7. **Пользователю** отправлять `out/video_720p.mp4` (~30 МБ): файл на 200 МБ с телефона не скачивается. Если и он не открывается — две части по ~16 МБ.
8. Пока идёт TTS, не гонять стиллы и рендер: они делят 4 CPU.

Полный пример проекта на этом наборе — `production/last-man/`.

## Уроки «Internet Dies» (07.12.2026)
- Облачко `Speech` над головой на крупном плане `cu()` уходит за верх кадра: для сцен с репликой брать zoom ≤ 2.2 и центр ~на 150 px выше головы.
- `LETTERBOX` закрывает плашки `Badge` на y≈110 — леттербокс только в сценах без верхних плашек.
- Предметы на «столе» перед персонажами ставить ниже линии плеч (y ног − 100·scale), иначе закрывают лицо.
- QA-кадры можно гонять и во время TTS (50 с на 62 сцены) — замедление TTS заметно только на эту минуту.
