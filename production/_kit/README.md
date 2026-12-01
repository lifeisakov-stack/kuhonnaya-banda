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
| `src/lib/Crowd.tsx` | Толпа из `Woman` в несколько рядов с глубиной. |
| `src/camera.ts` | Камера на сцену `[t, cx, cy, zoom, 'c'?]`, `cu()`/`ms()` для крупных/средних планов, переходы `whip/zoom/flash/cut`, тряска, леттербокс, цветокор `GRADE`. |
| `src/Video.tsx` | Сборка: сцены по `timings.json`, переходы, пост (цветокор, блик, пыль, виньетка, зерно), озвучка, музыка и SFX. |
| `src/CharSheet.tsx` | Лист персонажей для проверки дизайна одним кадром. |
| `script.json` | Реплики: `id`, `text`; опционально `extra` (доп. секунды сцены), `mood` (`calm`/`tense`/`quiet`), `sfx` (`[["knock"\|"scratch"\|"rise"\|"wind"\|"chime"\|"heli", доля_сцены]]`), `ins`/`seed` для TTS. |

## Конвейер (команды из папки проекта)
```bash
SPK=aiden nohup python3 scripts/tts.py > tts.log 2>&1 &   # озвучка Qwen3-TTS на CPU (~5× медленнее реального времени)
python3 scripts/verify_asr.py                            # Whisper сверяет каждую реплику со сценарием (BAD < 0.8)
python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py
node scripts/stills_multi.mjs 0.15,0.5,0.85              # QA-кадры всех сцен → stills/
npx remotion still src/index.ts CharSheet stills/cs.png  # лист персонажей
nohup bash scripts/render_chunks.sh > render.log 2>&1 &  # → out/video_raw.mp4 + out/video_720p.mp4 (для телефона)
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

## 3D-тун Shorts (вертикаль 1080×1920) — `src/three/`
Стиль вирусных роликов v11–v14 (разбор `analysis/2026-12-01-3d-toon-shorts.md`). Старт: `bash production/_kit/new_video.sh <slug> --3d`. Полный порядок работы и агенты-проверяющие — в скилле `.claude/skills/toon3d-shorts/SKILL.md`, пример — `production/comet-windows/`.
| Файл | Что даёт |
|---|---|
| `src/three/toon.tsx` | `<M c o>` — тун-заливка в 3 тона + чёрная обводка (inverted hull), `Lights`, easing |
| `src/three/Char.tsx` | персонаж: голова-шар с плоским лицом, тело-фасоль, ноги-палки; эмоции, позы, шляпы, халат, очки, предмет в руке |
| `src/three/props.tsx` | `Cam` (ключи камеры, склейки), `Jet`, `CloudSea`, `Cabin`, `Seat`, `Tank`, `HatchPanel`, `ChipBag`, `Hangar`, `Floor` |
| `src/three/Schematic.tsx` | «чертёж» на кремовой сетке: линии силы вокруг выреза |
| `src/three/Short.tsx` | сборка, `Parts` (склейки), `Stage`, HUD (`Tag`, `Counter`, `Stamp`, `Flash`), субтитры по слову |
| `scripts/fast_audio.py` | вырезка пауз + ускорение озвучки → `timings.json`, `words.json` |
| `scripts/bed.py` | процедурная музыка + SFX → `public/bed.wav` |
| `scripts/stills3d.mjs` | QA-кадры и контактные листы |
| `scripts/render3d.sh` | рендер `--gl=swangle` → `out/short_720.mp4` |
