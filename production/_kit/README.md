# _kit — стартовый набор для каждого ролика (стандарт качества v3)

Сделан по итогам Last Man on Earth v3. Каждый новый анимированный ролик начинается **отсюда**, а не с нуля:

```bash
bash production/_kit/new_video.sh <slug>      # → production/<slug>/ c установленным Remotion, шрифтом и зерном
```

## Что внутри
| Файл | Что даёт |
|---|---|
| `src/lib/Person.tsx` | Риг персонажа: `Person`, `Hero` (красное худи, «ёжик»), `Woman` (по `seed`: причёска, цвет, платье или брюки). Ноги на IK с коленями и ботинками; руки из двух частей с рукавами и кистями; худи, платье, халат, каска, кепка, корона, шарф; глаза с радужкой и плавным морганием, брови, нос, 6 ртов; дыхание, наклон головы. Позы рук: `down up wave hold cheer point forward bat hips run`; предметы: `cup coffee phone clipboard sandwich can torch tomato`; `walk`, `run`, `facing`, `look`, `old`, `skin` (статуя). |
| `src/lib/InBed.tsx` | Человек лежит в кровати: голова на подушке, одеяло по форме тела и «дышит», рука поверх, Z-Z-Z. `eyes="closed" \| "normal" \| "wide"`. |
| `src/lib/World.tsx` | `Sky` (облака плывут, звёзды мерцают), `Cloud`, `Moon`, `Sun`, `Buildings`, `Ground`, `Road` (бегущая разметка), `Car` (`truck`, колёса крутятся по x), `StreetLamp`, `Room`, `Window`, `Bed`, `Door`, `Table`, `Plant`, `Palm`, `Lamp`, `TV`, `Plane`, `Globe`, `Spot`; HUD: `Badge`, `BigText`, `Counter` (не уезжают при наезде камеры). |
| `src/lib/Cosmos.tsx` | Космос и холодный мир (из sun-gone): `Space`, `Stars`, `BigSun` (`gone` — исчезает в пунктир), `Park` (`dark`), `NightCity` (`frost`, `moon`), `Snow` (`label` — хлопья N₂/O₂), `Thermo` (HUD-термометр), `StoryClock`, `DarkGlobe`, `ICELAND`, `Steam`, `Greenhouse`, `Mountains`, `XMark`/`Check`, `Label`, `Photon`. |
| `src/lib/Crowd.tsx` | Толпа из `Woman` в несколько рядов с глубиной. |
| `src/lib/Romance.tsx` | Диалоги и романтика: `Bubble` (облачко мысли или реплики с печатающимся текстом, хвост к голове говорящего), `Hearts` (летящие сердечки), `Link` (розовая «телепатическая» волна между головами), `Clock` (HUD-таймер обратного отсчёта TIME LEFT, краснеет за 3 ч до конца), `ElevatorBack` + `ElevatorDoors` (кабина лифта с открывающимися дверями и табло этажа; людей рисовать между ними), `Railing` (перила крыши), `Rewind` (VHS-перемотка). |
| `Person.tsx`: `Mia`, `talk`, `lashes`, `lips` | `Mia` — героиня (длинные рыжие волны, ресницы, помада, розовое платье). У любого персонажа `talk` — рот открывается в ритме речи (ставить на всё время реплики), `lashes` — ресницы и подводка, `lips="#цвет"` — помада. |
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
**Несколько голосов (диалоги):** пример — `scripts/tts_multi.py` + `scripts/post_fx.py` (пример — `production/crush-thoughts/`, в `script.json` у реплики поле `spk`). Рецепт: (1) `voice_design_f.py` — 2–3 пробы голоса через VoiceDesign по описанию (пол, возраст, тембр, «not high, not squeaky»), (2) выбрать по `ana.py` (медиана F0: мужской диктор ~100 Гц, приятный женский ~230 Гц; выше 280 Гц звучит пискляво) и Whisper (`asr_cand.py`), (3) все реплики клонировать моделью `Qwen3-TTS-12Hz-1.7B-Base` из выбранной пробы (`create_voice_clone_prompt` один раз на голос), так тембр одинаковый во всех сценах. Внутренний голос — CustomVoice `ryan` + реверберация в `post_fx.py`, там же выравнивается громкость и добавляется пауза `pre` (с) перед репликой. SFX в `script.json`: `heart`, `ding`, `sting`, `record` (+ старые); настроение `love` — мягкие maj7 без барабанов.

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
