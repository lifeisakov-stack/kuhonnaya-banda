# _kit — стартовый набор для каждого ролика (стандарт качества v3)

Сделан по итогам Last Man on Earth v3. Каждый новый анимированный ролик начинается **отсюда**, а не с нуля:

```bash
bash production/_kit/new_video.sh <slug>      # → production/<slug>/ c установленным Remotion, шрифтом и зерном
```

## Что внутри
Стиль v2 (после правки «не похоже на референсы»): белые головы с тёмно-синей обводкой, тело-яйцо с карманом/пуговицами, тонкие руки с белыми шариками-кистями, длинные ноги; рисованные текстуры (кирпич, доски, металл, ткань); мягкий свет с лиловыми тенями; глубина резкости; растворения 7 кадров между планами; субтитры Nunito 900 68px на 64% высоты; **никаких HUD-наклеек** — цифры и схемы живут в мире (табло, меловая доска).
| Файл | Что даёт |
|---|---|
| `src/three/toon.tsx` | `<M c o map geo shadow>` — Lambert + обводка INK, `Lights` (солнце с мягкими тенями + лиловый отражённый), easing |
| `src/three/tex.ts` | `tex('brick'|'planks'|'panel'|'corrugated'|'concrete'|'carpet'|'fabric'|'plastic'|'water'|'paint'|'tarmac', [rx,ry], color)`, `canvasTex` для вывесок |
| `src/three/Char.tsx` | персонаж v2: глаза (dot/wide/closed/happy/angry/worried/side/bored/tiny), рты, шапки (hair, helmet, pilot, hardhat, cowboy, spiky), наряды (hoodie, uniform, suit, coat, pilot), `gaze`, `talk`, сидячая поза |
| `src/three/world.tsx` | `Sky`/`Cumulus`, `JetV2`, `CabinV2`, `HangarV2`, `TankV2`, `CounterBoard`, `Chalkboard`, `Room`, `Desk`, `Kitchen`, реквизит (`CupV2`, `Magnifier`, `Wrench`, `ChipBagV2`, `PanelClose`), эффекты (`Burst`, `Puffs`, `Motes`, `Sparks`, `Crack`) |
| `src/three/props.tsx` | `Cam` (ключи камеры), старые наборы v1 |
| `src/three/Short.tsx` | `Stage` (`dof=[x,y,z]` — фокус, тени, виньетка), `Parts` (растворения; `'cut'`/`'whip'`), субтитры Nunito |
| `scripts/fast_audio.py` | вырезка пауз + ускорение озвучки → `timings.json`, `words.json` |
| `scripts/bed.py` | процедурная музыка + SFX → `public/bed.wav` |
| `scripts/stills3d.mjs` | QA-кадры и контактные листы |
| `scripts/bench.mjs` | замер с/кадр по диапазонам (`R=0-10 SCALE=0.6667`) |
| `scripts/render3d.sh [N]` | N параллельных процессов (каждый concurrency=1 — иначе кадры бьются плитками), 720p сразу (`--scale=0.6667`), склейка + звук → `out/short_720.mp4` |
